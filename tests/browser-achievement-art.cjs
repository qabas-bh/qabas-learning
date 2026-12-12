const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const root=path.resolve(__dirname,'..');
const prefix='/qabas-learning/';
const assets=['pearling-knowledge','discovery-compass','qabas-flame','excellence-summit','ambition-sail'];
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript',
  '.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json',
  '.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,decodeURIComponent(pathname.slice(prefix.length))||'index.html');
  if(!pathname.startsWith(prefix)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())
    return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});

const progress='index.html#progress~subject-timss4math';
const shots=process.env.QABAS_ACHIEVEMENT_SHOTS;
const devices=[[320,568],[390,844],[820,1180],[1366,768]];

function prepare(context,theme) {
  return context.addInitScript(theme=>{
    if(!localStorage.getItem('qabas-roles-v1')) localStorage.setItem('qabas-roles-v1',JSON.stringify({role:'student'}));
    localStorage.setItem('qabas-appearance',theme);
  },theme);
}

async function seedProgress(page) {
  const seeded=await page.evaluate(()=>{
    const path='timss4math';
    const start=Date.UTC(2026,10,28);
    const day=86400000;
    const attempts=[0,1].map(index=>{
      const date=start+day*index;
      const items=['one','two','three','four','five','six'].map(item=>({item:`fixture-${index?'second':'first'}-${item}`,skill:'1-1',domain:'الأعداد',
        cognitive:'المعرفة',difficulty:'متوسط',type:'اختيار من متعدد',correct:!!index,points:index,max:1}));
      return {id:path,mode:'simulation',kind:'short',date,total:items.length,score:items.length*index,missed:[],
        comparisonSession:QabasMastery.session(items,{path,term:1,source:'short',date})};
    });
    attempts.push({id:path,mode:'practice',date:start+day*2,total:1,score:1,missed:[]});
    QabasRoles.storage.setItem('qabas-learning-attempts-v1',JSON.stringify(attempts));
    const catalog=qbCatalog(path);
    const source=catalog.find(item=>qbSkill(item)&&qbEquivalentPool(path,item).length>=3);
    const skill=qbSkill(source);
    const correctIds=[...new Set(qbEquivalentPool(path,source).map(item=>item.id))].slice(0,3);
    qbWrite('reviews',{[`${path}|${skill}`]:{path,skill,source:source.id,wrongDate:start,
      due:start+day,correctIds,missedItems:[source.id],resolved:true}});
    route();
    return {sessions:attempts.slice(0,2).map(row=>row.comparisonSession),
      read:readAttempts().map(row=>({mode:row.mode,session:row.comparisonSession})),
      change:QabasMastery.trend(readAttempts().map(row=>row.comparisonSession))?.change};
  });
  assert.equal(seeded.change,100,JSON.stringify(seeded));
}

async function compare(page,container,icons,expected,label) {
  await page.evaluate(()=>document.fonts.ready);
  const measurements=()=>icons.evaluateAll(nodes=>nodes.map(node=>{
    const {x,y,width,height}=node.getBoundingClientRect();
    const frame=node.closest('.q-learning-awards,.island').getBoundingClientRect();
    return [[x-frame.x,y-frame.y,width,height].map(value=>Number(value.toFixed(2))),node.getAttribute('aria-hidden')];
  }));
  const baseline=await page.evaluate(()=>{
    document.documentElement.setAttribute('data-qabas-achievement-original','');
    return JSON.stringify(QabasReportExport.progress(QabasProgress.collect().data));
  });
  const original=await measurements();
  const text=await container.innerText();
  assert.equal(original.length,expected.length,`${label}: ${await container.innerHTML()}`);
  if(shots) await container.screenshot({path:path.join(shots,label+'-before.png')});
  await page.evaluate(()=>{document.documentElement.removeAttribute('data-qabas-achievement-original');});
  const sources=await icons.evaluateAll(async nodes=>Promise.all(nodes.map(async node=>{
    const url=getComputedStyle(node).backgroundImage.match(/^url\("(.*)"\)$/)?.[1];
    if(!url)return null;
    const img=new Image();
    img.src=url;
    await img.decode();
    return new URL(url).pathname.split('/').pop();
  })));
  assert.deepEqual(sources,expected.map(name=>name+'.webp'),label);
  assert.deepEqual(await measurements(),original,label);
  assert.equal(await container.innerText(),text);
  assert.equal(await page.evaluate(()=>JSON.stringify(QabasReportExport.progress(QabasProgress.collect().data))),baseline);
  if(shots) await container.screenshot({path:path.join(shots,label+'-after.png')});
  await page.emulateMedia({media:'print'});
  assert.ok((await icons.evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).backgroundImage)))
    .every(value=>!value.includes('achievement-badges')));
}

async function checkProgress(browser,base,width,height,theme) {
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  try {
    await prepare(context,theme);
    const page=await context.newPage();
    await page.goto(base+progress);
    const card=page.locator('.q-learning-awards');
    assert.equal(await card.count(),0);
    await seedProgress(page);
    await card.locator('summary').click();
    await compare(page,card,card.locator('li [data-qabas-art]'),assets.slice(0,4),`progress-${width}-${theme}`);
  } finally {await context.close();}
}

async function checkGame(browser,base,game,scope,width,height,theme) {
  const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block'});
  try {
    await prepare(context,theme);
    const page=await context.newPage();
    await page.goto(base+'games/'+game+'.html'+scope);
    const guide=page.locator('.game-help[open]');
    if(await guide.count()) await guide.getByRole('button',{name:'فهمت طريقة اللعب'}).click();
    const card=page.locator('#map .island').first();
    await card.waitFor();
    const stages=page.locator('#map .game-stage-done');
    assert.equal(await stages.count(),0);
    await page.evaluate(()=>{save(key(),{0:{done:true,best:100}});map();});
    assert.equal(await stages.count(),1);
    assert.equal(await stages.textContent(),'مكتملة');
    await compare(page,card,stages.locator('svg'),[assets[4]],`${game}-${scope.replace(/[^a-z0-9-]/g,'-')||'math'}`);
  } finally {await context.close();}
}

async function checkOffline(browser,base) {
  const context=await browser.newContext({viewport:{width:390,height:844}});
  try {
    await prepare(context,'light');
    const page=await context.newPage();
    await page.goto(base+progress);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:120000});
    await seedProgress(page);
    const paths=['qabas-achievement-art.css',...assets.map(name=>`assets/visual-v2/achievement-badges/${name}.webp`)];
    assert.ok(await page.evaluate(async paths=>(await Promise.all(paths.map(path=>caches.match(new URL(path,location.href))))).every(Boolean),paths));
    await context.setOffline(true);
    await page.reload();
    await page.locator('.q-learning-awards summary').click();
    assert.equal(await page.locator('.q-learning-awards li').count(),4);
    assert.match(await page.locator('.q-learning-awards [data-qabas-art=training]').evaluate(node=>getComputedStyle(node).backgroundImage),/pearling-knowledge\.webp/);
  } finally {await context.close();}
}

(async()=>{
  if(shots)fs.mkdirSync(shots,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base=process.env.QABAS_RELEASE_URL||'http://127.0.0.1:'+server.address().port+prefix;
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
  try {
    for(const [width,height] of devices)for(const theme of ['light','dark']) await checkProgress(browser,base,width,height,theme);
    const scopes=['',...[4,8].flatMap(grade=>[1,2].map(term=>`?science=timss${grade}science&term=${term}`))];
    for(const [i,scope] of scopes.entries()) for(const game of ['number-treasures','bahrain-knowledge-drive']){
      await checkGame(browser,base,game,scope,...devices[i%devices.length],i%2?'dark':'light');
    }
    await checkOffline(browser,base);
    console.log('Four earned awards, ten game routes, screen and print, and offline cache verified.');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
