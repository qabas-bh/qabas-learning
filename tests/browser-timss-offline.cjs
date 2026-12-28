const {chromium,devices}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
async function run(base){
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 const c=await b.newContext({...devices['Pixel 7']});
 try{
 const p=await c.newPage();
 const sample='[{"id":"timss4math","score":2,"total":3}]',k='qabas-learning-attempts-v1';
 await c.addInitScript(()=>{if(!localStorage.getItem('qabas-roles-v1'))localStorage.setItem('qabas-roles-v1','{"role":"student"}')});
 await p.goto(base+'index.html'+(new URL(base).hostname==='127.0.0.1'?'?timssReview=1':'')+'#learning-hub~test',{timeout:120000});
 await p.evaluate(([k,s])=>localStorage.setItem(k,s),[k,sample]);
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:300000});
 await c.setOffline(true);await p.reload();
 const count=await p.evaluate(async()=>{
   const {bankReady,partsFor}=await import('./timss-sim/local-review.mjs');await bankReady;
   let n=0,files=0;
   for(const grade of [4,8])for(const scope of ['math','science'])for(let set=1;set<=14;set++){
     const rows=partsFor({grade,scope,set,mode:'training'}).flat();n+=rows.length;
     await Promise.all(rows.filter(q=>q.graph).map(async q=>{
       const img=new Image();img.src=q.graph;await img.decode();files++;
     }));
   }
   return [n,files];
 });
 assert.deepEqual(count,[760,431]);console.log('offline roster',count);
 const tap=a=>p.tap('.ts-dialog [data-ts="'+a+'"]');
 await p.tap('[data-ts-open]');await p.selectOption('.ts-dialog [name=grade]','8');
 await p.selectOption('.ts-dialog [name=scope]','science');await p.selectOption('.ts-dialog [name=set]','2');
 await tap('ready');await tap('start');
 await p.locator('.ts-question input[name=response]').first().tap();
 await p.tap('[data-ts=go][data-value="8"]');await p.fill('.ts-question textarea','إجابة دون اتصال');
 assert.equal(await p.locator('[data-pen]').count(),0);
 // A stored pre-update drawing must survive a reload even without an active tool.
 const storageKey=await p.evaluate(async()=>qbKey((await import('./timss-sim/local-review.mjs')).storageName+qbLessonProfileSuffix()));
 await p.addInitScript(key=>{
   const data=JSON.parse(localStorage.getItem(key));
   if(!data?.session)return;
   const s=data.session,answers=s.parts[s.part].answers;
   answers[s.index]={text:answers[s.index],lines:['20,20 90,80']};
   localStorage.setItem(key,JSON.stringify(data));
 },storageKey);
 await p.evaluate(()=>history.replaceState(history.state,'','#qabas-guide'));
 await p.reload();
 await p.waitForSelector('[data-ts-home] [data-ts-resume]');
 await p.tap('[data-ts-home]');
 await p.waitForSelector('.ts-question textarea');
 assert.equal(await p.inputValue('.ts-question textarea'),'إجابة دون اتصال');
 assert.equal(await p.locator('svg[data-ink] polyline').count(),1);
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/offline-mobile-science.png'});
 await p.tap('[data-ts=go][data-value="0"]');assert(await p.locator('.ts-question input[name=response]').first().isChecked());
 await tap('review');await tap('confirm');await tap('submit');
 await p.tap('.ts-dialog [data-ts-records]');await p.waitForSelector('.ts-records h3');
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),k),sample);
 console.log('PASS phone touch, legacy drawing, answers, report and history offline');
 }finally{await b.close()}
}
module.exports=run;
