const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const base=process.env.QABAS_RELEASE_URL||'http://127.0.0.1:8764/qabas-learning/';
const dir=process.env.QABAS_PHASE_3_SHOTS;
const baseline=process.env.QABAS_PHASE_3_BASELINE==='1';
const devices=[[320,568],[390,844],[820,1180],[1366,768]];
const subjects=['timss4math','timss4science','timss8math','timss8science'];
const catalogs=['fourth-math-games',...['timss4science','timss8science'].flatMap(id=>[1,2].map(term=>`science-games-${id}-s${term}`))];
const files=['bahrain-knowledge-drive','number-treasures'];
const intros=files.flatMap(file=>['',...['timss4science','timss8science'].flatMap(id=>[1,2].map(term=>`?science=${id}&term=${term}`))].map(query=>`games/${file}.html${query}`));
const cases=[...['student','teacher','parent'].map(role=>[role,'#qabas-guide','#qabasGuideCards']),
  ['teacher','#learning-hub~assessment-tools','#detailView'],
  ['teacher','#qb-teacher','#detailView'],['parent','#guide','#detailView'],
  ['student','#learning-hub~learn','#detailView'],['student','#learning-hub~labs','#detailView'],
  ['student','#learning-hub~test','#detailView'],['teacher','#learning-hub~banks','#detailView'],
  ...subjects.map(id=>['student',`#${id}`,'#detailView']),
  ...subjects.map(id=>['student',`#qb-games-${id}`,'#detailView .game-card-grid']),
  ...catalogs.map(id=>['student',`#${id}`,'#detailView .game-card-grid']),
  ...subjects.map(id=>['student',`#games-${id}`,'[data-game-intro="stars"]']),
  ...intros.map(route=>['student',route,'#menu .game-welcome'])];

const imageList=['knowledge-drive','treasure-adventure','star-round','reports-import','family-report'];
const artwork=cases.filter(([,route])=>route==='#qabas-guide'||route==='#qb-games-timss4math'||
  route==='#fourth-math-games'||route==='#games-timss4math'||intros.filter(item=>!item.includes('?')).includes(route));

function snapshot(container){
  return container.evaluate(root=>{
    const frame=root.getBoundingClientRect();
    const box=node=>{
      const r=node.getBoundingClientRect();
      return [r.x-frame.x,r.y-frame.y,r.width,r.height].map(value=>Number(value.toFixed(2)));
    };
    const items=[...root.querySelectorAll('a[href],button,h1,h2,h3,.qv2-game-cover,.game-welcome-art,.home-card,.qabas-game-card')];
    return {frame:[frame.width,frame.height],items:items.filter(node=>node.getClientRects().length).map(node=>({
      tag:node.tagName,text:node.innerText,href:node.getAttribute('href'),label:node.getAttribute('aria-label'),box:box(node),
      art:[...node.querySelectorAll('[data-qabas-art],img')].map(icon=>icon.getAttribute('src')||icon.dataset.qabasArt)
    }))};
  });
}

async function verify(browser,entry,width,height,theme,shots){
  const [role,route,selector]=entry;
  const context=await browser.newContext({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,
    serviceWorkers:'block',reducedMotion:'reduce'});
  const name=[role,route.replace(/[^a-z0-9-]+/g,'-'),width,theme].join('-');
  try {
    await context.addInitScript(({role,theme})=>{
      localStorage.setItem('qabas-roles-v1',JSON.stringify({role}));
      localStorage.setItem('qabas-appearance',theme);
    },{role,theme});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+route);
    await page.evaluate(()=>document.fonts.ready);
    const help=page.locator('dialog.game-help[open]');
    if(await help.count()) await help.getByRole('button',{name:'فهمت طريقة اللعب'}).click();
    await page.mouse.move(0,0);
    await page.evaluate(()=>document.activeElement?.blur());
    const container=page.locator(selector).first();
    await container.waitFor();
    const preview=route==='#qabas-guide'&&role!=='student'
      ? container.locator(role==='teacher'?'[data-qabas-destination="qb-teacher~import"]':'[data-qabas-destination="progress~reports"]')
      : container;
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name);
    await page.evaluate(()=>document.documentElement.setAttribute('data-qabas-phase3-original',''));
    const before=await snapshot(container);
    if(dir&&shots) await preview.screenshot({path:path.join(dir,name+'-before.png'),animations:'disabled'});
    if(baseline) return {name,role,route,...before};
    await page.evaluate(()=>document.documentElement.removeAttribute('data-qabas-phase3-original'));
    await page.evaluate(async()=>{
      const paths=[...document.querySelectorAll('.qv2-game-cover,.qv2-game-art,.game-welcome-art,.game-card-grid .home-card .qabas-art,.home-card .qabas-art')].flatMap(node=>{
        return [getComputedStyle(node).content,getComputedStyle(node).backgroundImage,getComputedStyle(node,'::before').backgroundImage];
      }).flatMap(value=>[...value.matchAll(/url\("([^"]+)"\)/g)].map(match=>match[1])).filter(url=>url.includes('/phase-3-cards/'));
      await Promise.all([...new Set(paths)].map(async path=>{const image=new Image();image.src=path;await image.decode();}));
    });
    const after=await snapshot(container);
    assert.deepEqual(after,before,name);
    const shouldChange=route==='#qabas-guide'&&role!=='student'||
      catalogs.some(id=>route==='#'+id)||/^#(?:qb-)?games-timss/.test(route);
    if(shouldChange) assert.ok(await container.evaluate(root=>{
      return [root,...root.querySelectorAll('.qv2-game-cover,.qv2-game-art,.game-welcome-art,.qabas-art')].some(node=>
        getComputedStyle(node).content.includes('phase-3-cards')||getComputedStyle(node).backgroundImage.includes('phase-3-cards')||
        getComputedStyle(node,'::before').backgroundImage.includes('phase-3-cards'));
    }),name);
    if(dir&&shots) await preview.screenshot({path:path.join(dir,name+'-after.png'),animations:'disabled'});
    assert.deepEqual(errors,[],name);
    return {name,role,route,...before};
  } finally {await context.close();}
}

async function offline(browser){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  try {
    await context.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
    const page=await context.newPage();
    await page.goto(base+'#fourth-math-games');
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:120000});
    const paths=['qabas-phase-3-cards.css',...imageList.map(id=>`assets/visual-v2/phase-3-cards/${id}.webp`)];
    assert.ok(await page.evaluate(async paths=>(await Promise.all(paths.map(file=>caches.match(new URL(file,location.href))))).every(Boolean),paths));
    await context.setOffline(true);
    await page.reload();
    await page.locator('.qv2-game-cover').first().waitFor();
    assert.equal(await page.locator('.qv2-game-cover').count(),2);
  } finally {await context.close();}
}

(async()=>{
  if(dir) fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
  try {
    const inventory=[];
    const queue=cases.map(entry=>[entry,1366,768,'light',true]);
    for(const [width,height] of devices)for(const theme of ['light','dark']){
      if(width===1366&&theme==='light')continue;
      for(const entry of artwork) queue.push([entry,width,height,theme,true]);
    }
    for(let offset=0;offset<queue.length;offset+=4){
      inventory.push(...await Promise.all(queue.slice(offset,offset+4).map(args=>verify(browser,...args))));
    }
    if(dir) fs.writeFileSync(path.join(dir,'card-inventory.json'),JSON.stringify(inventory,null,2));
    if(!baseline) await offline(browser);
    console.log(`${inventory.length} screenshots/inventory cases; ${cases.length} role, catalogue and introduction routes`);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
