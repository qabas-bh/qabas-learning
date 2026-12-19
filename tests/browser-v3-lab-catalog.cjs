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
async function run(){
 const {catalog}=await import('../labs/catalog.mjs');
 const {controls}=await import('../labs/models.mjs');
 const {evidencePair}=await import('../labs/evidence.mjs');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+scope;
 const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 let passed=0;const failures=[];
 try{
  const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce',serviceWorkers:'block'});
  await context.addInitScript(()=>localStorage.setItem('qabas-roles-v1',JSON.stringify({role:'student'})));
  const page=await context.newPage();
  for(const lab of catalog){
   try{
    await page.goto(base+'#qb-labs-'+lab.path+'~review='+lab.id);
    const content=page.locator('#qabasLabReview');
    await content.getByRole('heading',{name:lab.title,exact:true}).waitFor({timeout:5000});
    const go=content.locator('[data-go="2"]'),capture=content.locator('[data-capture]');
    await go.waitFor({timeout:5000});
    assert.equal(await go.isDisabled(),true);
    const spec=controls[lab.id],initial=spec.map(c=>c[4]),samples=[initial];
    spec.forEach((c,i)=>{for(let n=c[1];n<=c[2];n+=c[3]){const v=initial.slice();v[i]=n;samples.push(v);}});
    const pair=evidencePair(lab.id,samples);assert.ok(pair);
    for(const index of pair){
     await content.locator('[data-lab-setting]').evaluateAll((inputs,values)=>{
      inputs.forEach((input,i)=>input.value=values[i]);
      inputs.forEach(input=>input.dispatchEvent(new Event('input',{bubbles:true})));
      inputs.at(-1).dispatchEvent(new Event('change',{bubbles:true}));
     },samples[index]);
     if(await capture.isVisible())await capture.click({timeout:5000});
    }
    assert.equal(await go.isDisabled(),false);
    await go.evaluate(button=>button.click());
    await content.locator('[data-panel="2"]').waitFor({timeout:5000});
    passed++;
   }catch(error){failures.push([lab.id,error.message]);console.error(lab.id,error.message.split('\n')[0]);}
   if((passed+failures.length)%25===0)console.log('Checked '+(passed+failures.length)+'/'+catalog.length);
  }
  console.log(JSON.stringify({passed,failed:failures.length,failures},null,2));
  assert.equal(failures.length,0);
 }finally{await browser.close();server.close();}
}
run().catch(error=>{console.error(error);process.exit(1)});
