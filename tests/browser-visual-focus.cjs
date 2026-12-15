/** Regression check for the immersive visual lesson, using the real site CSS. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),scope='/qabas-learning/';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const {pathname}=new URL(req.url,'http://localhost');
 const file=path.resolve(root,decodeURIComponent(pathname.slice(scope.length))||'index.html');
 if(!pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
async function settle(page){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}
async function layout(page){
 return page.evaluate(()=>{
 const q=s=>document.querySelector(s),rect=s=>q(s).getBoundingClientRect();
 const area=q('.qvl-focus-scroll'),svg=rect('.qvl-diagram svg'),canvas=rect('.qvl-guide-canvas'),guide=rect('.qvl-guide-sprite'),copy=rect('.qvl-copy'),nav=rect('.qvl-focus-nav'),goal=rect('.qvl-goal'),view=rect('.qvl-focus-scroll');
 return {top:area.scrollTop,max:area.scrollHeight-area.clientHeight,wide:area.scrollWidth-area.clientWidth,outer:document.scrollingElement.scrollTop,navTop:nav.top,navBottom:nav.bottom,
 svg:[svg.width,svg.height,svg.top,svg.bottom],canvas:[canvas.top,canvas.bottom],guide:[guide.top,guide.bottom],copy:[copy.top,copy.bottom],goal:[goal.top,goal.bottom],view:[view.top,view.bottom],height:innerHeight};
 });
}
function fits(d,label){
 assert.ok(d.max<=2,label+' stage overflows vertically: '+JSON.stringify(d));
 assert.ok(d.wide<=2,label+' stage overflows horizontally: '+JSON.stringify(d));
 assert.ok(d.svg[0]>300&&d.svg[1]>140,label+' illustration too small: '+JSON.stringify(d));
 for(const [name,start,end] of [['diagram',d.svg[2],d.svg[3]],['canvas',...d.canvas],['guide',...d.guide],['copy',...d.copy],['goal',...d.goal]])assert.ok(start>=d.view[0]-2&&end<=d.navTop+2,label+' '+name+' outside teaching area: '+JSON.stringify(d));
 assert.ok(Math.abs(d.navBottom-d.height)<=2,label+' controls not fixed');
}
async function openLesson(page,base,course,lesson){
 const url=base+'#qb-lessons-'+course+'~learn='+lesson;
 await page.goto(url);
 const dialog=page.locator('#qvl-focus-'+course+'-'+lesson);
 await dialog.waitFor({state:'attached'});
 await dialog.locator('..').locator('.qvl-focus-launch').click();
 await page.locator('.qvl-focus-dialog[open] .qvl-diagram svg').waitFor({state:'visible'});
 await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
 await settle(page);
}
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+scope;
 const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
 try{
  for(const viewport of [{width:1363,height:936},{width:1277,height:629},{width:1024,height:600}]){
   const context=await browser.newContext({viewport,serviceWorkers:'block',reducedMotion:'reduce'});
   await context.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
   try{
    const page=await context.newPage();
    for(const [course,lesson] of [['timss4science','2-2'],['timss4science','1-2'],['timss4math','7-7'],['timss8science','1-1'],['timss4math','4-4'],['timss4math','5-6'],['timss4math','6-4'],['timss4math','7-8']]){
     await openLesson(page,base,course,lesson);
     const dots=page.locator('.qvl-focus-nav .qvl-progress button');
     const count=await dots.count();
     assert.ok(count>2);
     const initial=await layout(page);
     for(let i=0;i<count;i++){
      await dots.nth(i).click();await settle(page);
      const d=await layout(page);fits(d,viewport.width+'x'+viewport.height+' '+course+' '+lesson+' step '+(i+1));
      assert.equal(d.top,initial.top);assert.equal(d.outer,initial.outer);
      assert.equal(await dots.nth(i).getAttribute('aria-current'),'step');
     }
     await page.locator('.qvl-focus-nav .qvl-controls button').nth(1).click();
     assert.equal(await page.locator('.qvl-focus-scroll>.qvl-stage').isVisible(),false);
     assert.equal(await page.locator('.qvl-focus-scroll>.qvl-check').isVisible(),true);
     await dots.nth(1).click();await settle(page);fits(await layout(page),'return from question');
     await page.locator('.qvl-focus-exit').click();
    }
    console.log('Fits landscape '+viewport.width+'x'+viewport.height+' with no vertical jump; all checked steps and separate quiz passed');
   }finally{await context.close()}
  }
  const mobile=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true});
  try{
   await mobile.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
   const page=await mobile.newPage();await openLesson(page,base,'timss4science','2-2');
   const stage=page.locator('.qvl-focus-scroll');
   await stage.evaluate(e=>e.scrollTop=Math.min(100,e.scrollHeight-e.clientHeight));
   const before=await layout(page);
   await page.locator('.qvl-focus-nav .qvl-progress button').nth(2).click();await settle(page);
   const after=await layout(page);
   assert.equal(after.top,Math.min(before.top,after.max));assert.equal(after.outer,before.outer);
   console.log('Portrait preserves the scroll position when changing steps');
  }finally{await mobile.close()}
 }finally{await browser.close();await new Promise(r=>server.close(r))}
}
run().catch(e=>{console.error(e);process.exitCode=1;server.close()});
