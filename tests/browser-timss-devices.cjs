const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
module.exports=async base=>{
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 for(const [grade,scope,width] of [[4,'math',390],[8,'math',1366],[8,'science',320],[4,'science',768]]){
 const p=await b.newPage({viewport:{width,height:850},serviceWorkers:'block',hasTouch:true});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 await p.goto(base+'index.html?timssReview=1#learning-hub~test');
 const saved=()=>p.evaluate(async()=>{const {storageName}=await import('./timss-sim/local-review.mjs');return JSON.parse(localStorage.getItem(qbKey(storageName+qbLessonProfileSuffix()))).session});
 await p.click('button[data-ts-open]');
 for(const [k,v] of Object.entries({grade,scope,set:scope==='math'&&grade===8?2:1,mode:'strict'}))await p.selectOption('.ts-dialog [name='+k+']',String(v));
 await p.click('[data-ts=ready]');
 const calc='[data-calculator]';
 assert.equal(await p.locator(calc).count(),+(grade===8));
 await p.click('[data-ts=start]');await p.waitForSelector('.ts-question');
 const go=i=>p.click('[data-ts=go][data-value="'+i+'"]');
 const key=k=>p.tap('.ts-device [data-key="'+k+'"]');
 const before=await saved(),i=grade===8&&scope==='math'?1:0;
 if(i)await go(i);
 assert.equal(await p.locator(calc).count(),+(grade===8));
 if(scope==='math'){
 await p.tap('.ts-question input:is([name=numeric],[name=free])');
 for(const k of ['/','3','part1','4','ok'])await key(k);
 assert.equal(await p.innerText('.ts-fraction').then(s=>s.replace(/\s/g,'')),'٣٤');
 await go(3);await go(i);
 assert.equal((await saved()).parts[0].answers[i],grade===8?'3/4':'٣/٤');
 }
 if(grade===8){
 await p.tap(calc);await p.keyboard.type('12/3');await p.keyboard.press('Enter');
 assert.equal(await p.innerText('.ts-device output'),'٤');
 await key('C');await key('9');await key('√');assert.equal(await p.innerText('.ts-device output'),'٣');
 await key('close');
 }
 const after=await saved();
 assert.equal(after.deadline,before.deadline);assert.equal(after.phase,'answer');
 assert(await p.evaluate(()=>!!document.fullscreenElement));assert.deepEqual(errors,[]);
 console.log('PASS devices',grade,scope,width);await p.close();
 }
 }finally{await b.close()}
};
