const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright'),assert=require('node:assert/strict');
module.exports=async base=>{
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({viewport:{width:1366,height:768},serviceWorkers:'block',hasTouch:true});
 p.setDefaultTimeout(6000);const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 const url=base+'index.html?timssReview=1#learning-hub~test';
 await p.goto(url);
 const click=a=>p.click('[data-ts="'+a+'"]');
 const open=async()=>{await p.click('button[data-ts-open]');await p.selectOption('.ts-dialog [name=mode]','strict');await click('ready')};
 const saved=()=>p.evaluate(async()=>{const {storageName}=await import('./timss-sim/local-review.mjs');return JSON.parse(localStorage.getItem(qbKey(storageName+qbLessonProfileSuffix()))||'{}')});
 const full=()=>p.waitForFunction(()=>document.fullscreenElement===document.documentElement);
 await open();
 await p.evaluate(()=>document.documentElement.requestFullscreen=async()=>{});
 await click('start');assert(!(await saved()).session);await p.evaluate(()=>delete document.documentElement.requestFullscreen);
 await click('start');await full();await p.waitForSelector('.ts-question');
 assert.equal(await p.innerText('.ts-dialog [data-notice]'),'');
 await p.click('[data-ts=go][data-value=\"5\"]');
 const pick=p.locator('.ts-choices label').first();await pick.tap();
 assert.equal((await saved()).session.parts[0].answers[5],0);
 for(const [width,height] of [[1366,768],[768,1024],[390,844],[320,568],[844,390]]){
   await p.setViewportSize({width,height});
   const info=await p.evaluate(()=>{const d=document.querySelector('.ts-dialog'),w=d.querySelector('.ts-stage');return [d.offsetWidth,d.offsetHeight,w.clientHeight,w.scrollWidth-w.clientWidth,new Set([...d.querySelectorAll('.ts-choices label')].map(x=>x.offsetTop)).size]});
   console.log(width,info);assert(info[2]>100&&info[3]<=1);
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/exam-'+width+'.png'});
 }
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
 const deadline=(await saved()).session.deadline;
 const hide=hidden=>p.evaluate(hidden=>{
   Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));
 },hidden);
 await hide(true);await hide(true);await hide(false);
 assert.equal((await saved()).session.deadline,deadline);
 assert.equal((await saved()).session.events.filter(e=>e.type==='hidden').length,1);
 assert((await saved()).session);
 await p.evaluate(()=>document.exitFullscreen());
 await p.waitForSelector('[data-ts-saved]');
 const ended=async()=>{const data=await saved();assert(!data.session);const s=data.history.find(x=>x.phase==='incomplete');assert(s);return s};
 assert.equal((await ended()).parts[0].answers[5],0);
 await p.click('.ts-dialog [data-ts-records]');
 const log=await p.textContent('.ts-records main');
 assert.match(log,/خروج من ملء الشاشة/);assert.match(log,/بسبب مخالفة/);assert.match(log,/الجزء ١/);
 await p.click('[data-dismiss]');
 await p.setViewportSize({width:1366,height:768});
 await open();await click('start');await full();
 await p.locator('.ts-question').dispatchEvent('paste',{bubbles:true,cancelable:true});
 await p.waitForSelector('[data-ts-saved]');assert((await saved()).history.some(s=>s.events.some(e=>e.type==='paste')));
 await click('close');await open();await click('start');await full();
 await click('confirm');await click('submit');await p.evaluate(()=>document.exitFullscreen());
 assert.equal((await saved()).session.phase,'break');
 await click('continue');await full();await p.waitForSelector('.ts-question');
 await p.reload();await p.waitForFunction(()=>!document.querySelector('.ts-question'));
 assert((await saved()).history.some(s=>s.events.some(e=>e.type==='page-exit'||e.type==='reload')));
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
}