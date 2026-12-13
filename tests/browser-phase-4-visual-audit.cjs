const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const base=process.env.QABAS_RELEASE_URL||'http://127.0.0.1:8764/qabas-learning/';
const out=process.env.QABAS_VISUAL_AUDIT_OUT;
if(!out) throw Error('Set QABAS_VISUAL_AUDIT_OUT to an evidence directory.');
const sizes=[[320,568],[360,800],[375,812],[390,844],[414,896],[430,932],[844,390],
  [768,1024],[820,1180],[1180,820],[1366,768],[1920,1080]];
const subjects=['timss4math','timss4science','timss8math','timss8science'];
const roleRoutes={
  guest:['qabas-roles'],
  student:['qabas-guide','timss4','timss8','training','learning-hub~learn','learning-hub~test','learning-hub~labs',
    'simulation','paper-assessment','mastery','daily','games','fourth-math-games','progress','progress-transfer',
    'story','timss','timss-about','privacy','qb-settings','install','school-help',
    ...subjects.flatMap(id=>[id,`qb-lessons-${id}`,`qb-labs-${id}`,`qb-map-${id}`,`qb-diagnostic-${id}`,
      `qb-games-${id}`,`games-${id}`,`simulation-${id}`,`worksheet-${id}`,
      id.replace(/^timss([48])(math|science)$/,'grade$1-$2-bank')]),
    ...['timss4science','timss8science'].flatMap(id=>[1,2].map(term=>`science-games-${id}-s${term}`)),
    ...['number-treasures','bahrain-knowledge-drive'].flatMap(file=>['',...['timss4science','timss8science']
      .flatMap(id=>[1,2].map(term=>`?science=${id}&term=${term}`))].map(query=>`games/${file}.html${query}`))],
  teacher:['qabas-guide','teachers','qb-teacher','qb-teacher~import','qb-teacher~class','qb-teacher~interventions',
    'qb-teacher-worksheet','learning-hub~assessment-tools','learning-hub~banks','progress-transfer','privacy',...subjects],
  parent:['qabas-guide','guide','family-mastery','progress','progress~reports','progress-transfer','privacy',
    ...subjects.flatMap(id=>[id,`progress~family-${id}`])]
};

const key=(role,route)=>role+'--'+route.replace(/[^a-z0-9-]+/gi,'-');
const nextFrame=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
async function inspect(page){
  return page.evaluate(()=>{
    const visible=node=>node&&node.getClientRects().length&&getComputedStyle(node).visibility!=='hidden';
    const active=[...document.querySelectorAll('#detailView.active,#welcomeView,#homeView,.game-welcome')].find(visible);
    const headings=[...document.querySelectorAll('h1,h2,h3')].filter(visible).map(el=>el.textContent.trim()).filter(Boolean);
    const imageFailures=[...document.images].filter(img=>visible(img)&&img.complete&&!img.naturalWidth&&img.currentSrc)
      .map(img=>new URL(img.currentSrc).pathname);
    const scrolling=document.scrollingElement;
    const overflow=scrolling.scrollWidth-innerWidth;
    const protruding=overflow>1?[...document.querySelectorAll('main *,#detailView *')].filter(el=>{
      if(!visible(el))return false;
      const rect=el.getBoundingClientRect();
      return rect.width>0&&(rect.right>innerWidth+2||rect.left<-2);
    }).slice(-12).map(el=>({node:el.tagName,id:el.id,class:el.getAttribute('class'),text:el.textContent.trim().slice(0,65)})):[];
    const footer=document.querySelector('.qabas-footer-credit,.qabas-site-credit,.qabas-copyright');
    const dialogs=[...document.querySelectorAll('dialog[open]')].filter(visible)
      .map(dialog=>dialog.querySelector('h2,h3')?.textContent.trim()||dialog.className);
    return {headings:headings.slice(0,7),dialogs,theme:document.documentElement.dataset.theme,hasContent:!!active,
      viewport:[innerWidth,innerHeight],overflow,imageFailures,protruding,footer:visible(footer)?footer.textContent.trim():null};
  });
}

async function auditRole(browser,role,theme,routes){
  const context=await browser.newContext({viewport:{width:1366,height:768},serviceWorkers:'block',reducedMotion:'reduce'});
  await context.addInitScript(({role,theme})=>{
    localStorage.setItem('qabas-appearance',theme);
    if(role!=='guest') localStorage.setItem('qabas-roles-v1',JSON.stringify({role}));
  },{role,theme});
  const rows=[];
  try {
    for(const route of routes){
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      try {
        const status=await page.goto(base+(route.includes('.html')?route:'#'+route),{timeout:30000,waitUntil:'domcontentloaded'});
        await page.evaluate(()=>document.fonts.ready);
        await nextFrame(page);
        const routeState=await page.evaluate(()=>location.hash);
        const id=key(role,route)+'-'+theme;
        const help=page.locator('dialog.game-help[open]');
        let guideShot=null;
        if(await help.count()){
          await page.setViewportSize({width:390,height:844});
          guideShot=`${id}-guide.jpg`;
          await page.screenshot({path:path.join(out,guideShot),type:'jpeg',quality:70,animations:'disabled'});
          await help.getByRole('button',{name:'فهمت طريقة اللعب'}).click();
        }
        const states=[];
        for(const [width,height] of sizes){
          await page.setViewportSize({width,height});
          await nextFrame(page);
          const state=await inspect(page);
          if([320,820,1366].includes(width)||state.overflow>1){
            state.shot=`${id}-${width}.jpg`;
            await page.screenshot({path:path.join(out,state.shot),type:'jpeg',quality:70,animations:'disabled'});
          }
          states.push(state);
        }
        const row={role,route,routeState,theme,status:status?.status()??200,guideShot,states,errors:[...errors]};
        rows.push(row);
        fs.appendFileSync(path.join(out,'inventory.jsonl'),JSON.stringify(row)+'\n');
      } finally {
        await page.close();
      }
    }
    return rows;
  } finally {await context.close();}
}

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'inventory.jsonl'),'');
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
  try{
    const work=Object.entries(roleRoutes).flatMap(([role,routes])=>['light','dark'].map(theme=>[role,theme,routes]));
    const rows=(await Promise.all(work.map(args=>auditRole(browser,...args)))).flat();
    const problems=rows.filter(row=>row.status>=400||row.errors.length||row.states.some(s=>s.overflow>1||s.imageFailures.length||!s.hasContent));
    fs.writeFileSync(path.join(out,'inventory.json'),JSON.stringify({base,sizes,rows,problems},null,2));
    console.log(`${rows.length} role/theme routes, ${rows.reduce((n,row)=>n+row.states.length,0)} viewport measurements, ${problems.length} groups flagged for inspection`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
