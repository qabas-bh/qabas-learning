const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
async function run(u){require('node:assert/strict').equal(new URL(u).hostname,'127.0.0.1');const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
try{
let total=0;const p=await b.newPage({serviceWorkers:'block'});p.setDefaultTimeout(5000);
await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
await p.goto(u+'index.html?timssReview=1#learning-hub~test');
for(const [grade,scope,count,width] of [[4,'math',13,390],[4,'science',8,768],[8,'math',4,1363],[8,'science',9,360]]){
await p.setViewportSize({width,height:850});
for(let set=2;set<=count+1;set++){
await p.click('[data-ts-open]');
for(let [k,v] of Object.entries({grade,scope,set}))await p.selectOption('.ts-dialog [name='+k+']',String(v));
const action=a=>p.click('.ts-dialog [data-ts='+a+']');await action('ready');await action('start');
await p.waitForSelector('.ts-question');
let n=await p.evaluate(async()=>{
const d=document.querySelector('.ts-dialog'),count=d.querySelectorAll('nav button').length;
for(let i=0;i<count;i++){
 d.querySelector('nav button[data-value="'+i+'"]').click();
 const q=d.querySelector('.ts-question');
 if(!q.querySelector('input,textarea'))throw Error('no control');
 if(q.querySelector('img'))await q.querySelector('img').decode();
 if(d.scrollWidth>d.clientWidth+1)throw Error('overflow '+q.innerText.slice(0,55));
}
return count});
total+=n;if(set===2&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/expanded-'+grade+scope+'.png'});
await action('review');await action('confirm');await action('submit');await action('close')
}
console.log(grade,scope,total)}
require('node:assert/strict').equal(total,649);
}finally{await b.close()}}
module.exports=run;
