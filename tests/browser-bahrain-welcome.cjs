const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const playwright=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const root=path.resolve(__dirname,'..'), scope='/qabas-learning/';
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript',
  '.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json',
  '.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,decodeURIComponent(pathname.slice(scope.length))||'index.html');
  if(!pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())
    return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
const scenes={
  welcome:'pearling-coast.webp',student:'pearling-coast.webp',
  teacher:'manama-innovation.webp',parent:'muharraq-lane.webp'
};
const screenshots=process.env.QABAS_WELCOME_SHOTS;
const engine=process.env.QABAS_BROWSER||'chromium';
const priorStyle=process.env.QABAS_WELCOME_BASE
  ? execFileSync('git',['show',process.env.QABAS_WELCOME_BASE+':qabas-bahrain-welcome.css'],{cwd:root})
  : null;
const viewports=[[320,568],[390,844],[820,1180],[1366,768]];

async function inspect(page,base,role,variant,theme,width,height){
  const welcome=role==='welcome';
  const element=page.locator(welcome?'#welcomeView':'#qv2-role-hero');
  const route=welcome?'qabas-roles':'qabas-guide';
  const before=variant==='before';
  const styleRoute='**/qabas-bahrain-welcome.css';
  if(before&&priorStyle) await page.route(styleRoute,route=>route.fulfill({contentType:'text/css',body:priorStyle}));
  await page.goto(base+(before?(priorStyle?'?comparison=prior':'?bahrain=off'):'')+'#'+route);
  if(before&&priorStyle) await page.unroute(styleRoute);
  await element.waitFor();
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('#qv2-role-hero img,#welcomeView .role-card img')]
      .filter(img=>img.getClientRects().length).map(img=>img.decode()));
  });
  const background=await element.evaluate(el=>getComputedStyle(el,'::before').backgroundImage);
  if(before&&!priorStyle) assert.equal(background,'none');
  else {
    assert.ok(background.includes(scenes[role]),background);
    assert.equal(await element.evaluate(el=>getComputedStyle(el).position),'relative');
    const source=await page.evaluate(async file=>{
      const image=new Image();
      image.src='./assets/visual-v2/welcome/'+file;
      await image.decode();
      return image.naturalWidth;
    },scenes[role]);
    assert.ok(source>=750);
  }
  if(!before&&!welcome){
    const bounds=await element.evaluate(el=>{
      const frame=el.getBoundingClientRect();
      const mascot=el.querySelector('.qv2-hero-art').getBoundingClientRect();
      const textLeft=Math.min(...[...el.querySelectorAll('strong,h3,p')].map(node=>{
        const range=document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().left;
      }));
      return {mascotLeft:mascot.left-frame.left,mascotRight:mascot.right-frame.left,textLeft:textLeft-frame.left,
        sceneWidth:parseFloat(getComputedStyle(el,'::before').width)};
    });
    assert.ok(bounds.mascotLeft>=bounds.sceneWidth*.70&&bounds.mascotRight<=bounds.textLeft+2,JSON.stringify(bounds));
  }
  if(screenshots){
    await page.screenshot({path:path.join(screenshots,[role,width+'x'+height,theme,variant].join('-')+'.png'),
      animations:'disabled'});
  }
  return page.evaluate(()=>{
    const selectors=['.official','#welcomeView .entry-emblem','#welcomeView .national-audience',
      '#welcomeView .role-card','#qv2-role-hero','#qv2-role-hero :is(strong,h3,p,img)',
      '[data-qabas-role-switch]','#qabasGuideCards .home-card','.qabas-mobile-tabs'];
    if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Page has horizontal overflow');
    return selectors.map(selector=>[...document.querySelectorAll(selector)].filter(el=>el.getClientRects().length).map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      const typography=getComputedStyle(el);
      const geometry=el.matches('.qv2-hero-art')?[el.offsetWidth,el.offsetHeight]:[x,y,width,height];
      return [...geometry,el.matches('img')?el.getAttribute('src'):el.innerText,typography.fontSize,typography.color];
    }));
  });
}

async function check(browser,base,role,theme,width,height){
  const touch=width<1000;
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block',reducedMotion:'reduce'});
  try{
    await context.addInitScript(({role,theme})=>{
      localStorage.setItem('qabas-appearance',theme);
      if(role!=='welcome') localStorage.setItem('qabas-roles-v1',JSON.stringify({role}));
    },{role,theme});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const before=await inspect(page,base,role,'before',theme,width,height);
    const after=await inspect(page,base,role,'after',theme,width,height);
    const label=[role,width,height,theme].join(' ');
    assert.deepEqual(after,before,label);
    assert.deepEqual(errors,[],label);
    if(role!=='welcome'){
      await page.goto(base+'#privacy');
      await page.locator('#detailView.active').waitFor();
      assert.equal(await page.locator('#qv2-role-hero').isVisible(),false);
    }
    console.log(label);
  }finally{await context.close();}
}

async function offline(browser,base){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  try{
    const page=await context.newPage();
    await page.goto(base+'#qabas-roles');
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:120000});
    const assets=['qabas-bahrain-welcome.css',...new Set(Object.values(scenes).map(file=>'assets/visual-v2/welcome/'+file))];
    const cached=await page.evaluate(paths=>Promise.all(paths.map(async file=>Boolean(await caches.match(new URL(file,location.href))))),assets);
    assert.ok(cached.every(Boolean),JSON.stringify(cached));
    await context.setOffline(true);
    await page.reload();
    await page.locator('[data-role-pick=student]').click();
    const hero=page.locator('#qv2-role-hero');
    await hero.waitFor();
    assert.match(await hero.evaluate(el=>getComputedStyle(el,'::before').backgroundImage),/pearling-coast\.webp/);
    console.log('Preview scenes are precached and load offline.');
  }finally{await context.close();}
}

(async()=>{
  if(screenshots)fs.mkdirSync(screenshots,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+scope;
  const browser=await playwright[engine].launch({executablePath:process.env.QABAS_BROWSER_EXE||process.env.QABAS_CHROME});
  try{
    for(const [width,height] of viewports)for(const theme of ['light','dark'])for(const role of Object.keys(scenes))
      await check(browser,base,role,theme,width,height);
    if(engine==='chromium') await offline(browser,base);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
