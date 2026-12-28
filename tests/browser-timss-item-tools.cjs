const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
module.exports=async base=>{
 assert.equal(new URL(base).hostname,'127.0.0.1');
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({viewport:{width:1024,height:880},serviceWorkers:'block'});
 p.setDefaultTimeout(6000);
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 await p.goto(base+'index.html?timssReview=1#learning-hub~test');
 await p.click('[data-ts-open]');await p.waitForSelector('.ts-dialog [name=set]');
 const result=await p.evaluate(async()=>{
   const {localItems,bankReady}=await import('./timss-sim/local-review.mjs');
   const {permissions}=await import('./timss-sim/devices.mjs');
   const {startReview,advance,validate}=await import('./timss-sim/session.mjs');
   await bankReady;
   const all=new Set(),lines=new Set(),current=new Set();
   for(const grade of [4,8])for(const subject of ['math','science'])for(const layout of [1,2,3,4])
   for(let set=1;set<=30;set++)for(const q of localItems(grade,subject,set,layout)||[]){
     const policy=permissions(grade,subject,q);
     if(policy.ruler||policy.protractor)throw Error(q.id);
     all.add(q.localId||q.id);
     if(policy.plot){
       lines.add(q.id);if(layout===4)current.add(q.id);
       if(grade!==4||subject!=='math'||q.type!=='written'||permissions(grade,subject,{...q,graph:'other'}).plot)throw Error(q.id);
     }
   }
   for(const layout of [1,2]){
     let s=startReview({grade:4,scope:'math',mode:'training',set:14,layout},crypto.randomUUID(),1000);
     const act=(type,value,t)=>advance(s,{type,value,index:s.index,part:s.part},t);
     s=act('go',13,1001);
     if(s.parts[0].ids[13]!=='timss4math-source-memo1-data-1')throw Error('order');
     s=act('select','إجابة محفوظة',1002);
     s=JSON.parse(JSON.stringify(s));
     if(!validate(s)||s.parts[0].answers[13]!=='إجابة محفوظة')throw Error('restore');
     if(act('select',{text:'',lines:['1,2 3,4']},1003)!==s)throw Error('ink bypass');
   }
   const active=startReview({grade:4,scope:'math',mode:'training',set:6,layout:4},crypto.randomUUID(),1000);
   if(advance(active,{type:'select',index:0,part:0,value:{text:'',lines:['1,2 3,4 5,6']}},1001)!==active)throw Error('freehand bypass');
   return [all.size,lines.size,current.size];
 });
 console.log('items, lines, current lines',result);
 assert.deepEqual(result,[762,14,11]);
 await p.selectOption('.ts-dialog [name=scope]','math');
 await p.selectOption('.ts-dialog [name=set]','6');
 await p.click('[data-ts=ready]');await p.click('[data-ts=start]');
 await p.click('[data-pen]');
 const svg=p.locator('.ts-question [data-ink]');
 await svg.scrollIntoViewIfNeeded();
 const r=await svg.boundingBox();
 const draw=async()=>{await p.mouse.move(r.x+15,r.y+15);await p.mouse.down();await p.mouse.move(r.x+110,r.y+55,{steps:6});await p.mouse.up()};
 await draw();await draw();await p.click('[data-undo]');
 const line=svg.locator('polyline');
 const points=await line.getAttribute('points');
 assert.equal(points.split(' ').length,2);
 await p.reload();await p.waitForSelector('[data-pen]');
 assert.equal(await line.getAttribute('points'),points);
 await p.click('[data-erase-lines]');assert.equal(await line.count(),0);
 await p.click('[data-ts=go][data-value="8"]');assert.equal(await p.locator('[data-pen]').count(),0);
 }finally{await b.close()}
};
