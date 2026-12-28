const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const os=require('node:os');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const root=path.resolve(__dirname,'..'),scope='/qabas-learning/';
const worker=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',
  webmanifest:'application/manifest+json',woff2:'font/woff2',webp:'image/webp',png:'image/png',svg:'image/svg+xml',pdf:'application/pdf',wasm:'application/wasm'};
let revision=1,workerRequests=0,blockDownload=false,interrupted;
const server=http.createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const name=decodeURIComponent(pathname.slice(scope.length))||'index.html';
  const file=path.resolve(root,name);
  if(!pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  if(blockDownload && name==='qabas-pwa-update.js'){
    interrupted();
    return res.writeHead(503).end();
  }
  res.writeHead(200,{'Content-Type':mime[path.extname(file).slice(1)]||'application/octet-stream','Cache-Control':'no-store'});
  if(name==='service-worker.js'){
    workerRequests++;
    return res.end(worker.replace(/^const version='[^']+'/m,`const version='qabas-auto-fixture-${revision}'`));
  }
  if(name.endsWith('.html'))return res.end(fs.readFileSync(file,'utf8').replace('<title>',`<meta name="release-fixture" content="${revision}"><title>`));
  if(name==='qabas-pwa-update.js')return res.end(fs.readFileSync(file,'utf8')+`\n/* release-fixture-${revision} */`);
  fs.createReadStream(file).pipe(res);
});

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const marker=page=>page.locator('meta[name="release-fixture"]').getAttribute('content');
const loads=page=>page.evaluate(()=>Number(sessionStorage.getItem('fixture-loads')));
const active=page=>page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:90000});
const waiting=page=>page.waitForFunction(async()=>Boolean((await navigator.serviceWorker.ready).waiting),null,{timeout:90000});
const nextRelease=(page,value)=>page.waitForFunction(value=>document.querySelector('meta[name="release-fixture"]')?.content===String(value),value,{timeout:90000});
const sampleKey='qabas-learning-attempts-v1';
const sample=JSON.stringify([{id:'timss4math',mode:'simulation',date:Date.UTC(2026,11,19),score:2,total:3,missed:[]}]);

async function setup(context,seedRole=true){
  await context.addInitScript(seedRole=>{
    if(seedRole)localStorage.setItem('qabas-roles-v1','{"role":"student"}');
    sessionStorage.setItem('fixture-loads',String(Number(sessionStorage.getItem('fixture-loads')||0)+1));
  },seedRole);
}
async function open(context,base,destination){
  const page=await context.newPage();
  await page.goto(base+destination,{waitUntil:'domcontentloaded'});
  return page;
}
async function game(context,base,file){
  const page=await open(context,base,'games/'+file);
  const help=page.locator('.game-help[open]');
  await help.getByRole('button',{name:'فهمت طريقة اللعب'}).click();
  await page.locator('#map button').first().click();
  await page.locator('#dive:not(.hidden)').waitFor();
  return page;
}
async function noEarlyReload(pages,initial){
  for(const [index,page] of pages.entries()){
    assert.equal(await marker(page),'1',page.url());
    assert.equal(await loads(page),initial[index],page.url());
    assert.equal(await page.locator('#qbUpdate').count(),0);
    assert.equal(await page.evaluate(()=>document.body.inert),false);
  }
}

async function desktop(browser,base){
  revision=1;
  const context=await browser.newContext({viewport:{width:1366,height:900}});
  await setup(context);
  try{
    const home=await open(context,base,'#qabas-guide');
    await active(home);
    assert.equal(await loads(home),1,'the first installation must not reload the page');
    await home.evaluate(({key,sample})=>{localStorage.setItem(key,sample);localStorage.setItem('qabas-appearance','dark');},{key:sampleKey,sample});
    const exam=await open(context,base,'#simulation-timss8math~term=0&count=5');
    const body=exam.locator('#challengeBody');await body.locator('.challenge-counter').waitFor();
    // Use the same real curriculum fixtures as the assessment acceptance test.
    await exam.evaluate(()=>{
      const pool=assessmentScopedPool({path:'timss8math',semester:0},'simulation');
      const plain=pool.find(q=>q.id==='0-0'),garden=pool.find(q=>q.id==='timss8math-source-g8-digital-137-17');
      if(!plain||!garden)throw Error('Missing assessment fixtures');
      Object.assign(challengeState,{questions:[plain,garden],i:0,answers:[]});drawChallenge();
    });
    await body.locator('.qb-choice-card').first().click();
    const selected=await exam.evaluate(()=>({i:challengeState.i,answers:challengeState.answers}));
    const lesson=await open(context,base,'#qb-lessons-timss4math~lesson=3-5&tool=watch');
    await lesson.locator('.qvl-focus-launch').click();
    const scene=lesson.locator('.qvl-focus-dialog[open]');await scene.waitFor();
    await scene.locator('.qvl-progress button').nth(1).click();
    const lab=await open(context,base,'#qb-labs-timss8science~review=solution');
    await lab.locator('#qabasLabReview [data-experiment]').waitFor();
    const race=await game(context,base,'bahrain-knowledge-drive.html');
    const treasure=await game(context,base,'number-treasures.html');
    const pages=[home,exam,lesson,lab,race,treasure];
    const initial=await Promise.all(pages.map(loads));

    await context.setOffline(true);revision=2;await wait(1200);
    await context.setOffline(false); // A real online event must discover the new version.
    await waiting(home);await wait(4500);
    await noEarlyReload(pages,initial);
    assert.deepEqual(await exam.evaluate(()=>({i:challengeState.i,answers:challengeState.answers})),selected);
    assert(await scene.isVisible());
    assert(await race.locator('#dive:not(.hidden)').isVisible());
    assert(await treasure.locator('#dive:not(.hidden)').isVisible());
    assert((await home.evaluate(()=>fetch('qabas-pwa-update.js').then(r=>r.text()))).endsWith('/* release-fixture-1 */'));

    await body.getByRole('button',{name:'تأكيد الإجابة'}).click();
    const finish=exam.locator('dialog.exam-finish-dialog[open]');
    if(!await finish.isVisible())await body.locator('.exam-finish-trigger').click();
    await finish.getByRole('button',{name:'تسليم الاختبار',exact:true}).click();
    await body.locator('.result-report').waitFor();
    const saved=await home.evaluate(key=>localStorage.getItem(key),sampleKey);
    assert.notEqual(saved,sample);
    await exam.goto(base+'#qabas-guide');
    await scene.locator('.qvl-focus-exit').click();
    await lesson.goto(base+'#qabas-guide');
    await lab.goto(base+'#qabas-guide');
    await race.locator('#pauseDive').click();
    await race.locator('#drivePause[open] [data-drive-save]').click();
    await race.locator('#menu:not(.hidden)').waitFor();
    await wait(3500);
    assert.equal(await marker(home),'1','the remaining active adventure must still prevent activation');
    await treasure.close();

    for(const page of pages.slice(0,-1))await nextRelease(page,2);
    const updated=pages.slice(0,-1);
    for(const [i,page] of updated.entries())assert.equal(await loads(page),initial[i]+1,page.url());
    assert.equal(await home.evaluate(key=>localStorage.getItem(key),sampleKey),saved);
    assert.equal(await home.evaluate(()=>localStorage.getItem('qabas-appearance')),'dark');
    assert((await home.evaluate(()=>fetch('qabas-pwa-update.js').then(r=>r.text()))).endsWith('/* release-fixture-2 */'));
    await wait(3500);
    for(const [i,page] of updated.entries())assert.equal(await loads(page),initial[i]+1,'no reload loop');
    await race.locator('#resume').waitFor();
    await race.locator('#resume').click();
    await race.locator('#dive:not(.hidden)').waitFor();
    await context.setOffline(true);
    await home.goto(base+'#qb-lessons-timss4math~lesson=3-5&tool=watch');
    await home.locator('.qvl-focus-dialog[open]').waitFor();
    assert.match(await home.locator('.qvl-focus-dialog .qvl-step').innerText(),/٢/);
    await home.locator('.qvl-focus-dialog .qvl-focus-exit').click();
    assert.equal(await home.evaluate(key=>localStorage.getItem(key),sampleKey),saved);
    console.log('Desktop: online discovery, exam answers, open lesson/lab, both games, shared worker, single reload and offline progress passed.');
  }finally{await context.close();}
}

async function phone(browser,base){
  revision=1;
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await setup(context,false);
  try{
    const page=await open(context,base,'');await active(page);
    if(await page.locator('[data-role-pick="student"]').isVisible())await page.locator('[data-role-pick="student"]').click();
    const initial=await loads(page);
    assert.equal(initial,1);
    await page.evaluate(({key,sample})=>localStorage.setItem(key,sample),{key:sampleKey,sample});
    revision=2;
    const requests=workerRequests;
    await wait(1200);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await nextRelease(page,2);
    assert(workerRequests>requests);
    assert.equal(await loads(page),initial+1);
    assert.equal(await page.locator('#qbUpdate').count(),0);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),sampleKey),sample);
    const cache=await page.evaluate(()=>caches.keys());
    assert(cache.some(key=>key.endsWith('qabas-auto-fixture-2')));
    assert(!cache.some(key=>key.endsWith('qabas-auto-fixture-1')));
    await page.goto(base+'index.html?timssReview=1#qabas-guide');
    await page.locator('[data-ts-home]').click();
    await page.locator('.ts-dialog [name=scope]').selectOption('math');
    await page.locator('.ts-dialog [name=set]').selectOption('2');
    await page.locator('.ts-dialog [name=mode]').selectOption('strict');
    revision=3;
    await wait(1200);
    const tab=await open(context,base,'#qabas-guide'); // Opening a second window also checks for updates.
    await nextRelease(page,3);await nextRelease(tab,3);
    assert.equal(await loads(page),initial+3);
    await page.locator('dialog[data-ts-setup][open]').waitFor();
    for(const [name,value] of Object.entries({grade:'4',scope:'math',set:'2',mode:'strict'}))
      assert.equal(await page.locator('.ts-dialog [name='+name+']').inputValue(),value);
    assert.match(await page.locator('.ts-duration').innerText(),/٣٦ دقيقة/);
    await page.click('[data-ts=close]');
    await context.setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});await page.locator('#qabasGuideCards .home-card').first().waitFor();
    assert.equal(await marker(page),'3');
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),sampleKey),sample);
    revision=4;
    await context.setOffline(false);
    await nextRelease(page,4);await nextRelease(tab,4);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),sampleKey),sample);
    console.log('Phone: focus discovery, opening another window, exactly one reload per release and offline progress passed.');
  }finally{await context.close();}
}

async function tablet(browser,base){
  revision=1;
  const context=await browser.newContext({viewport:{width:768,height:1024},isMobile:true,hasTouch:true});
  await setup(context);
  try{
    const page=await open(context,base,'?source=app#qabas-guide');
    await active(page);
    const url=page.url();
    assert.equal(await page.evaluate(async()=>(await navigator.serviceWorker.ready).updateViaCache),'none');
    assert.equal(await page.locator('[data-qabas-updated]').count(),0);
    await page.evaluate(({sampleKey,sample})=>{
      localStorage.setItem(sampleKey,sample);
      window.scrollTo(0,120);
    },{sampleKey,sample});
    await page.waitForFunction(()=>scrollY===120);
    const top=await page.evaluate(()=>scrollY);
    const before=await loads(page);
    const failed=new Promise(resolve=>{interrupted=resolve;});
    blockDownload=true;
    revision=2;
    const start=Date.now();
    await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready;
      reg.addEventListener('updatefound',()=>{window.detected=Date.now();},{once:true});
    });
    // No focus, navigation, or connectivity events: only the foreground poll can find it.
    await page.waitForFunction(()=>window.detected,null,{timeout:75000});
    const elapsed=await page.evaluate(()=>window.detected)-start;
    await Promise.race([failed,wait(15000).then(()=>{throw Error('missing failed download')})]);
    await context.setOffline(true);
    await page.waitForFunction(async()=>!(await navigator.serviceWorker.ready).installing);
    assert.equal(await marker(page),'1');
    assert.equal(await loads(page),before);
    assert((await page.evaluate(()=>fetch('qabas-pwa-update.js').then(r=>r.text()))).endsWith('/* release-fixture-1 */'));
    blockDownload=false;
    const returnTime=Date.now();
    await context.setOffline(false);
    await nextRelease(page,2);
    await page.locator('[data-qabas-updated]').waitFor();
    const recovered=Date.now()-returnTime;
    assert.equal(page.url(),url);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),sampleKey),sample);
    await wait(3400);
    assert.equal(await page.locator('[data-qabas-updated]').count(),0);
    assert.equal(await loads(page),before+1);
    assert.equal(await page.evaluate(()=>scrollY),top);
    await page.reload({waitUntil:'load'});
    assert.equal(await page.locator('[data-qabas-updated]').count(),0);
    console.log('Tablet: poll after '+elapsed+' ms, interrupted install, recovery in '+recovered+' ms, single toast, progress, URL and scroll retained',top);
  }finally{blockDownload=false;await context.close();}
}

async function installed(base){
  revision=1;
  const profileRoot=fs.realpathSync(process.env.QABAS_PWA_PROFILE_ROOT||os.tmpdir());
  const profile=fs.mkdtempSync(path.join(profileRoot,'qb-pwa-'));
  let context,cdp,manifestId,didInstall=false;
  try{
    context=await chromium.launchPersistentContext(profile,{
      executablePath:process.env.QABAS_CHROME||undefined,headless:!process.env.QABAS_HEADFUL
    });
    const warm=context.pages()[0]||await context.newPage();
    cdp=await context.newCDPSession(warm);
    cdp.on('ServiceWorker.workerErrorReported',event=>console.log('Installed-app worker error:',event.errorMessage));
    await cdp.send('ServiceWorker.enable');
    warm.on('pageerror',error=>console.log('Installed-app page error:',error.message));
    context.on('response',response=>{if(response.status()>=400)console.log('Installed-app HTTP',response.status(),response.url());});
    context.on('requestfailed',request=>console.log('Installed-app request failed',request.failure()?.errorText,request.url()));
    await warm.goto(base,{waitUntil:'domcontentloaded'});
    if(await warm.locator('[data-role-pick="student"]').isVisible())await warm.locator('[data-role-pick="student"]').click();
    try{await active(warm);}catch(error){
      console.log('Installed-app worker state:',await warm.evaluate(async()=>({url:location.href,secure:isSecureContext,
        script:document.querySelector('script[src="./qabas-pwa-update.js"]')?.src,
        registration:(await navigator.serviceWorker.getRegistration())?.installing?.state,caches:await caches.keys()})),workerRequests);
      throw error;
    }
    console.log('Installed-app test: worker active in isolated profile.');
    const manifest=await cdp.send('Page.getAppManifest');
    console.log('Installed-app manifest:',manifest.url,manifest.manifest?.id,manifest.errors,await cdp.send('Page.getInstallabilityErrors'));
    manifestId=manifest.manifest?.id||base;
    await cdp.send('PWA.install',{manifestId});
    didInstall=true;
    console.log('Installed-app test: Chrome installed the manifest.');
    await cdp.send('PWA.changeAppUserSettings',{manifestId,displayMode:'standalone'});
    const opened=context.waitForEvent('page');
    await cdp.send('PWA.launch',{manifestId,url:base+'?timssReview=1#qabas-guide'});
    const page=await opened;await page.waitForURL(url=>url.href.startsWith(base));
    await page.waitForLoadState('domcontentloaded');
    await warm.goto('about:blank');
    await page.waitForFunction(()=>matchMedia('(display-mode: standalone)').matches);
    await active(page);
    await page.evaluate(({key,sample})=>localStorage.setItem(key,sample),{key:sampleKey,sample});
    await page.locator('[data-ts-home]').click();
    await page.locator('.ts-dialog [name=grade]').selectOption('8');
    await page.locator('.ts-dialog [name=scope]').selectOption('science');
    const before=await page.evaluate(()=>performance.timeOrigin);
    revision=2;await wait(1500);
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await nextRelease(page,2);
    await page.locator('dialog[data-ts-setup][open]').waitFor();
    assert.match(await page.locator('.ts-duration').innerText(),/٤٥ دقيقة/);
    assert.equal(await page.locator('.ts-dialog [name=scope]').inputValue(),'science');
    const after=await page.evaluate(()=>performance.timeOrigin);assert(after>before);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),sampleKey),sample);
    assert.equal(await page.locator('#qbUpdate').count(),0);
    await wait(3500);assert.equal(await page.evaluate(()=>performance.timeOrigin),after);
    assert.equal(await page.evaluate(()=>matchMedia('(display-mode: standalone)').matches),true);
    await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await marker(page),'2');
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),sampleKey),sample);
    console.log('Installed Chromium PWA: actual standalone window, automatic update, one reload and offline progress passed.');
  }finally{
    if(didInstall)await cdp.send('PWA.uninstall',{manifestId}).catch(()=>{});
    if(context)await context.close();
    if(path.dirname(profile)===profileRoot&&path.basename(profile).startsWith('qb-pwa-'))
      fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200});
  }
}

async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+scope;
  const browser=process.env.QABAS_INSTALLED_ONLY?null:await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
  try{
    if(browser){await desktop(browser,base);await phone(browser,base);await tablet(browser,base);}
    if(process.env.QABAS_TEST_INSTALLED)await installed(base);
  }
  finally{if(browser)await browser.close();server.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
