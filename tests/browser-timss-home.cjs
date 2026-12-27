const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
module.exports=async base=>{
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({serviceWorkers:'block',hasTouch:true});
 p.setDefaultTimeout(8000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url=base+'index.html?timssReview=1';
 await p.goto(url);
 const card=p.locator('[data-ts-home]');
 assert(!(await card.isVisible()));
 await p.tap('[data-role-pick=student]');
 await card.waitFor();
 for(const width of [320,390,768,1366])for(const theme of ['light','dark']){
 await p.setViewportSize({width,height:900});
 await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);
 assert(await card.evaluate(el=>el.nextElementSibling.matches('.home-card-grid')&&el.scrollWidth<=el.clientWidth+1&&el.querySelector('img').naturalWidth>0));
 if(process.env.SHOTS)await card.screenshot({path:process.env.SHOTS+'/home-'+width+'-'+theme+'.png'});
 const before=p.url();
 await card.tap();
 const grade=p.locator('.ts-dialog select[name=grade]');
 for(const g of ['4','8']){
 await grade.selectOption(g);assert.equal(await grade.inputValue(),g);
 }
 assert.equal(p.url(),before);
 await p.click('[data-ts=close]');
 }
 await p.click('#qabasSearchTrigger');
 for(const term of ['تيمز','TIMSS 2027','الاختبار المحاكي']){
 await p.fill('#qabasSearchInput',term);
 await p.locator('#qabasSearchResults [data-ts-open]').waitFor();
 }
 await p.click('#qabasSearchResults [data-ts-open]');
 await p.waitForSelector('.ts-dialog select[name=grade]');
 await p.click('[data-ts=close]');
 await p.goto(url+'#learning-hub~test');
 await p.click('button[data-ts-open]');
 await p.waitForSelector('.ts-dialog select[name=grade]');
 await p.click('[data-ts=close]');
 for(const role of ['teacher','parent']){
 await p.evaluate(role=>localStorage.setItem('qabas-roles-v1',JSON.stringify({role})),role);
 await p.goto(url+'#qabas-guide');await p.reload();
 await p.waitForSelector('#qabasGuideCards[data-role='+role+']');
 assert.equal(await card.count(),0);
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
}