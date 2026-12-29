const assert=require('node:assert/strict'),server=process.env.LIVE_QABAS?null:require(process.cwd()+'/tests/serve-timss-local.cjs');
(async()=>{
 const b=await require(process.env.QABAS_PLAYWRIGHT||'playwright').chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({serviceWorkers:'block'});
 p.setDefaultTimeout(12000);
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 await p.goto(process.env.LIVE_QABAS?'https://qabas-bh.github.io/qabas-learning/index.html#learning-hub~test':'http://127.0.0.1:8712/qabas-learning/index.html?timssReview=1#learning-hub~test');
 await p.click('[data-ts-open]');await p.waitForSelector('.ts-dialog [name=set]');
 const k=await p.evaluate(async()=>{
 const m=await import('./timss-sim/local-review.mjs'),engine=await import('./timss-sim/session.mjs');await m.bankReady;
 for(let set=1;set<=5;set++){
 const cfg={grade:8,scope:'math',set,mode:'training'};
 const k=m.partsFor(cfg).flat().findIndex(x=>x.id.endsWith('013-46'));if(k<0)continue;
 const session=engine.startReview(cfg,crypto.randomUUID(),Date.now());
 localStorage.setItem(qbKey(m.storageName+qbLessonProfileSuffix()),JSON.stringify({version:1,history:[],session}));return k;
 }
 });
 assert(k>=0);
 await p.reload();await p.waitForSelector('.ts-question');
 const go=i=>p.click('[data-ts=go][data-value="'+i+'"]');
 await go(k);
 const fields=p.locator('.qb-answer-grid [data-response-id]');
 assert.equal(await fields.count(),3);
 const field=n=>p.locator('[data-grid-index="'+n+'"] [data-response-id]');
 for(const width of [390,820,1366]){
 await p.setViewportSize({width,height:880});
 if(process.env.CAPTURE)await p.locator('.ts-question').screenshot({path:'../grid25-'+width+'.png'});
 }
 for(const [i,v] of ['٣','٠','٤'].entries())await field(i).fill(v);
 await p.reload();await p.waitForSelector('.ts-question');await go(k);
 for(const [i,v] of ['٣','٠','٤'].entries())assert.equal(await field(i).inputValue(),v);
 await field(0).fill('');await go((k+1)%20);await go(k);
 assert.equal(await field(0).inputValue(),'');assert.equal(await field(1).inputValue(),'٠');
 console.log('table pass',k);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server?.close())
