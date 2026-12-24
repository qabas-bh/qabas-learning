// No fixture or network interception. Use an isolated loopback copy.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const keys={"4":{"math":[2,2,3,3,0,0,2,1,2,1,1,3,2,1,1,0,3,3,2,1],"science":[3,1,3,1,2,1,2,0,3,2,2,2,3,2,0,0,1,1,2,2]},"8":{"math":[0,2,3,1,2,3,1,3,3,0,1,3,3,1,2,2,0,1,1000,8],"science":[3,3,3,2,3,0,2,0,3,2,1,3,2,0,3,1,3,1,3,2]}};
const counts={"math4":[4,4,4,4,4,4,4,3,4,4,4,4,4,4,4,4,4,4,4,4],"science4":[4,4,4,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],"math8":[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],"science8":[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4]};
async function run(base){
 assert.equal(new URL(base).hostname,'127.0.0.1');
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 for(const grade of [4,8])for(const scope of ['both','math','science'])for(const mode of ['training','strict']){
  const width=mode==='strict'?1363:scope==='math'?768:390;
  const p=await b.newPage({viewport:{width,height:900},serviceWorkers:'block',hasTouch:width<1000});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
  await p.addInitScript(()=>{localStorage.setItem('qabas-roles-v1','{"role":"student"}');
    if(!localStorage.getItem('qabas-next-v1-timss-demo'))localStorage.setItem('qabas-next-v1-timss-demo','old')});
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('qabas-next-v1-timss-demo:local-bank80')));
  const click=a=>p.click('.ts-dialog [data-ts="'+a+'"]');
  const shot=n=>process.env.SHOTS&&p.screenshot({path:process.env.SHOTS+'/local-'+grade+'-'+mode+'-'+n+'.png'});
  await p.goto(base+'index.html?timssReview=1#learning-hub~test');
  await p.click('[data-ts-open]');
  for(const [k,v] of Object.entries({grade,scope,mode}))await p.selectOption('.ts-dialog [name='+k+']',String(v));
  if(scope==='both')await shot('setup');
  await click('ready');await click('start');
  const subjects=scope==='both'?['math','science']:[scope];
  let total=0;
  for(const [part,subject] of subjects.entries()){
    const seq=keys[grade][subject];
    const s=(await saved()).session;
    assert.equal(s.part,part);assert.equal(s.parts[part].answers.length,seq.length);
    assert.equal(s.deadline-(part?s.parts[part].started:s.started),60000*(scope==='both'?(grade===4?36:45):seq.length*2));
    for(const [index,value] of seq.entries()){
      if(grade===8&&subject==='math'&&index>=18){
        await p.fill('.ts-question [name=numeric]',String(value).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]));
        if(index<seq.length-1)await click('next');
        continue;
      }
      assert.equal(await p.locator('.ts-question [name=response]').count(),counts[subject+grade][index]);
      assert.equal(await p.locator('.ts-dialog [data-ts-records]').count(),0);
      if(await p.locator('.ts-question .ts-pulse').count())await p.waitForFunction(()=>document.querySelector('.ts-pulse')?.naturalWidth>0);
      if(!index&&scope==='both')await shot(subject);
      assert(await p.locator('.ts-dialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      const choice=p.locator('.ts-question input[name=response]').nth(value);
      await choice.check();
      if(!index&&!part&&mode==='training'&&scope==='both'){
        await p.reload();await choice.waitFor();assert(await choice.isChecked());assert.equal((await saved()).session.deadline,s.deadline);
      }
      if(index<seq.length-1)await click('next');
    }
    total+=seq.length;
    await click('review');await click('confirm');await click('submit');
    if(!part&&scope==='both'){
      assert.equal((await saved()).session.phase,'break');
      assert.equal(await p.locator('.ts-dialog [data-ts-records]').count(),0);
      await click('continue');
    }
  }
  await p.waitForSelector('.ts-dialog [data-ts-records]');
  const data=await saved();assert.equal(data.session,null);assert.equal(data.history.length,1);
  const result=await p.evaluate(async s=>(await import('./timss-sim/assessment.mjs')).report(s),data.history[0]);
  assert.equal(result.points,total);assert.equal(result.max,total);
  await p.click('.ts-dialog [data-ts-records]');await p.waitForSelector('.ts-records h3');
  assert((await p.textContent('.ts-records')).replace(/[٠-٩]/g,ch=>ch.charCodeAt(0)-1632).includes(result.rows[0].q.id));
  if(scope==='both')await shot('report');
  assert.equal(await p.evaluate(()=>localStorage.getItem('qabas-next-v1-timss-demo')),'old');
  if(scope==='both'&&mode==='training'){
    const checks=await p.evaluate(async()=>{
      const {assemble}=await import('./timss-sim/local-review.mjs');
      const {available}=await import('./timss-sim/official.mjs');
      const pool=assessmentScopedPool({path:'timss4math',semester:0},'paper');
      const verify=QabasQuestionSources.verifiedPublication;
      const target=pool.find(q=>q.timssPublication?.itemId==='M041010');
      const results=[];
      for(const patch of [{prompt:'altered'},{answer:0},{sourceType:'practice'},{timssPublication:null}]){
        const changed=pool.map(q=>q===target?{...q,...patch}:q);
        try{await assemble(4,'math',changed,verify);results.push(false)}catch{results.push(true)}
      }
      return [results,available({grade:4,scope:'both',mode:'training'})];
    });
    assert.deepEqual(checks,[[true,true,true,true],[]]);
  }
  assert.deepEqual(errors,[]);await p.close();console.log('PASS',grade,scope,mode,width,total);
 }
 const p=await b.newPage({serviceWorkers:'block'});p.setDefaultTimeout(5000);
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 const url=base+'index.html?timssReview=1#learning-hub~test';
 await p.route('**/timss8science-source-guide-62-3-graph.webp',route=>route.fulfill({body:'invalid'}));
 await p.goto(url);await p.click('[data-ts-open]');
 await p.selectOption('.ts-dialog [name=grade]','8');
 assert.match(await p.innerText('[data-length]'),/تعذّر/);
 await p.selectOption('.ts-dialog [name=grade]','4');
 await p.selectOption('.ts-dialog [name=scope]','science');
 const click=x=>p.click('.ts-dialog [data-ts='+x+']');
 await click('ready');await click('start');
 await p.locator('.ts-question input[name=response]').first().check();
 await click('review');await click('confirm');await click('submit');
 await p.click('.ts-dialog [data-ts-records]');
 await p.waitForSelector('.ts-records article a');
 const text=await p.innerText('.ts-records');assert.match(text,/خاطئة ١/);assert.match(text,/متروكة ١٩/);
 assert.equal(await p.locator('.ts-records article a').count(),20);
 await p.locator('.ts-records article a').first().click();await p.waitForURL(/qb-lessons-timss4science~lesson=/);
 console.log('PASS tamper checks, isolation, incorrect, skipped, lesson');
 }finally{await b.close()}
}
module.exports=run;
if(require.main===module)run(process.argv[2]);
