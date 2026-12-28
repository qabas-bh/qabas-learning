const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const root=path.resolve(__dirname,'..'),scope='/qabas-learning/';
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',
  webmanifest:'application/manifest+json',woff2:'font/woff2',webp:'image/webp',png:'image/png',svg:'image/svg+xml',pdf:'application/pdf',wasm:'application/wasm'};
const server=http.createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const name=decodeURIComponent(pathname.slice(scope.length))||'index.html';
  const file=path.resolve(root,name);
  if(!pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file).slice(1)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
});
;(async()=>{
server.listen(0,'127.0.0.1');await require('events').once(server,'listening')
const b=await chromium.launch({executablePath:process.env.QABAS_CHROME})
try{
const p=await b.newPage({serviceWorkers:'block'});p.setDefaultTimeout(5000)
await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'))
await p.goto('http://127.0.0.1:'+server.address().port+scope+'index.html?timssReview=1#learning-hub~test')
await p.click('[data-ts-open]')
let n=0
for(const width of [360,768,1366]){
await p.setViewportSize({width,height:860})
await p.evaluate(w=>document.documentElement.dataset.theme=w===768?'dark':'light',width)
const sel=k=>'.ts-dialog select[name='+k+']'
for(const grade of ['4','8'])for(const scope of ['both','math','science'])for(const mode of ['training','strict']){
for(const [k,v] of Object.entries({grade,scope,mode}))await p.selectOption(sel(k),v)
const sets=await p.locator(sel('set')+' option').evaluateAll(os=>os.map(o=>o.value))
assert.ok(sets.length)
for(const set of sets){
await p.selectOption(sel('set'),set)
const expected=grade==='4'?36:45
const total=expected*(scope==='both'?2:1)
if(width===360)await p.evaluate(async ({config,expected})=>{
 const {startReview,validate,advance}=await import('./timss-sim/session.mjs')
 const t=Date.now(),d=expected*60000
 let s=startReview(config,crypto.randomUUID(),t)
 const tick=(state,time)=>advance(state,{type:'tick'},time)
 function checkPart(start){
   if(!validate(s)||s.deadline!==start+d||tick(s,start+d-1).phase!=='answer')throw Error('wrong deadline')
   s=tick(s,start+d)
 }
 checkPart(t)
 if(config.scope==='both'){
   const next=t+d+600000
   if(tick(s,next).phase!=='break')throw Error('break timer')
   s=advance(s,{type:'continue',part:0},next)
   checkPart(next)
 }
 if(s.phase!=='complete')throw Error('auto submission')
},{config:{grade:+grade,scope,mode,set:+set},expected})
const check=async()=>{const card=p.locator('.ts-duration');assert.ok((await card.innerText()).includes(total.toLocaleString('ar-EG')+' دقيقة'));assert.ok(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert.equal(await card.locator('.ts-parts').count(),+(scope==='both'))}
await check();await p.click('[data-ts=ready]');await check();await p.click('[data-ts=setup]');n++
}
}
console.log(width,n)
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
