const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),scope='/qabas-learning/';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 if(disconnected)return res.writeHead(503).end();
 if(req.url.includes('lesson-summaries/timss'))individual++;
 const {pathname}=new URL(req.url,'http://localhost');
 const file=path.resolve(root,decodeURIComponent(pathname.slice(scope.length))||'index.html');
 if(!pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});

let disconnected=false,individual=0;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+scope;
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
 try{
  const ctx=await b.newContext({reducedMotion:'reduce'});
  const p=await ctx.newPage();
  await p.goto(base);
  await p.evaluate(async()=>{
   localStorage.setItem('qabas-roles-v1','{"role":"student"}');
   localStorage.setItem('qa-progress','saved');
   await navigator.serviceWorker.register('service-worker.js');
  });
  await p.waitForFunction(async()=> (await navigator.serviceWorker.getRegistration())?.active?.state==='activated',null,{timeout:150000});
  assert.equal(individual,0);
  disconnected=true;
  await ctx.setOffline(true);
  await p.close();
  const page=await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('requestfailed',r=>console.log('failed',r.url().slice(-90)));
  assert((await page.goto(base)).fromServiceWorker());
  const counts={},times=[];
  let steps=0;
  for(const {path:course,skill,status} of require('../visual-lessons/inventory.json')){
   if(status!=='published')continue;
   const start=Date.now();
   await page.goto(base+'#qb-lessons-'+course+'~learn='+skill);
   const dialog=page.locator('#qvl-focus-'+course+'-'+skill);
   await dialog.locator('..').locator('.qvl-focus-launch').click();
   await page.locator('.qvl-focus-dialog[open] .qvl-diagram svg').waitFor({state:'visible'});
   times.push(Date.now()-start);
   steps+=await page.evaluate(async()=>{
    const dots=()=>document.querySelectorAll('.qvl-focus-nav .qvl-progress button');
    const n=dots().length;
    if(!n)throw Error('No steps');
    for(let i=0;i<n;i++){
     dots()[i].click();
     const svg=document.querySelector('.qvl-focus-dialog[open] .qvl-diagram svg');
     await Promise.all([...svg.querySelectorAll('image')].map(e=>{
      const img=new Image();img.src=e.href.baseVal;return img.decode();
     }));
    }
    return n;
   });
   counts[course]=(counts[course]||0)+1;
   if(times.length%20===0)console.log(counts,steps);
   await page.locator('.qvl-focus-exit').click();
   await page.goto(base+'#qb-labs-timss4science');
   await dialog.waitFor({state:'detached'});
  }
  await page.reload();
  assert.equal(await page.evaluate(()=>localStorage.getItem('qa-progress')),'saved');
  assert.equal(times.length,222);
  console.log({counts,steps,medianMs:times.sort((a,b)=>a-b)[111]});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
