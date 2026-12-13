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
  welcome:'pearling-coast.webp',student:'pearling-panorama.webp',
  teacher:'manama-panorama.webp',parent:'muharraq-panorama.webp'
};
const screenshots=process.env.QABAS_WELCOME_SHOTS;
const engine=process.env.QABAS_BROWSER||'chromium';
const priorStyle=process.env.QABAS_WELCOME_BASE
  ? execFileSync('git',['show',process.env.QABAS_WELCOME_BASE+':qabas-bahrain-welcome.css'],{cwd:root})
  : null;
const viewports=[[320,568],[390,844],[820,1180],[844,390],[1366,768]];

async function checkContrast(element){
  const lines=await element.evaluate(el=>{
    const frame=el.getBoundingClientRect();
    return [...el.querySelectorAll('strong,h3,p')].flatMap(node=>{
      const range=document.createRange();
      range.selectNodeContents(node);
      const style=getComputedStyle(node);
      const color=style.color.match(/\d+/g).slice(0,3).map(Number);
      const size=parseFloat(style.fontSize);
      const minimum=size>=24||(size>=18.67&&Number(style.fontWeight)>=700)?3:4.5;
      return [...range.getClientRects()].map(rect=>({
        x:rect.left-frame.left,y:rect.top-frame.top,w:rect.width,h:rect.height,color,minimum
      }));
    });
  });
  const copy=element.locator('div').first();
  await copy.evaluate(el=>el.style.visibility='hidden');
  const image=await element.screenshot({animations:'disabled'});
  await copy.evaluate(el=>el.style.removeProperty('visibility'));
  const contrast=await element.evaluate(async(el,{lines,png})=>{
    const img=new Image();
    img.src='data:image/png;base64,'+png;
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.naturalWidth;
    canvas.height=img.naturalHeight;
    const context=canvas.getContext('2d');
    context.drawImage(img,0,0);
    const {data}=context.getImageData(0,0,canvas.width,canvas.height);
    const linear=c=>c<=10.31475?c/3294.6:((c/255+.055)/1.055)**2.4;
    const luminance=([r,g,b])=>.2126*linear(r)+.7152*linear(g)+.0722*linear(b);
    return lines.map(({x,y,w,h,color})=>{
      const text=luminance(color);
      let lowest=Infinity;
      for(let row=Math.round(y+h*.25);row<y+h*.75;row+=3){
        for(let col=Math.round(x+2);col<x+w-2;col+=3){
          const offset=(row*canvas.width+col)*4;
          const background=luminance(data.slice(offset,offset+3));
          lowest=Math.min(lowest,(Math.max(text,background)+.05)/(Math.min(text,background)+.05));
        }
      }
      return lowest;
    });
  },{lines,png:image.toString('base64')});
  assert.ok(contrast.every((value,index)=>value>=lines[index].minimum),
    `Rendered text contrast ${contrast.map((value,index)=>value.toFixed(2)+'/'+lines[index].minimum)}`);
}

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
  else if(!before){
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
      const scene=getComputedStyle(el,'::before');
      return {mascotLeft:mascot.left-frame.left,mascotRight:mascot.right-frame.left,textLeft:textLeft-frame.left,
        sceneWidth:parseFloat(scene.width),sceneHeight:parseFloat(scene.height),
        cardWidth:el.clientWidth,cardHeight:el.clientHeight,backgroundSize:scene.backgroundSize,mask:scene.maskImage};
    });
    assert.ok(bounds.mascotLeft>=0&&bounds.mascotRight<=bounds.textLeft+2,JSON.stringify(bounds));
    assert.ok(Math.abs(bounds.sceneWidth-bounds.cardWidth)<1&&Math.abs(bounds.sceneHeight-bounds.cardHeight)<1);
    assert.match(bounds.backgroundSize,/cover/);
    assert.equal(bounds.mask,'none');
    await checkContrast(element);
  }
  if(screenshots){
    const name=[role,width+'x'+height,theme,variant].join('-');
    await page.screenshot({path:path.join(screenshots,name+'.png'),animations:'disabled'});
    if(!welcome) await element.screenshot({path:path.join(screenshots,name+'-card.png'),animations:'disabled'});
  }
  return page.evaluate(()=>{
    const selectors=['.official','#welcomeView .entry-emblem','#welcomeView .national-audience',
      '#welcomeView .role-card','#qv2-role-hero','#qv2-role-hero :is(strong,h3,p,img)',
      '[data-qabas-role-switch]','#qabasGuideCards .home-card','.qabas-mobile-tabs'];
    if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Page has horizontal overflow');
    return selectors.map(selector=>[...document.querySelectorAll(selector)].filter(el=>el.getClientRects().length).map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      const typography=getComputedStyle(el);
      const geometry=el.matches('.qv2-hero-art')?[el.offsetWidth,el.offsetHeight]:
        [x,el.matches('.qabas-mobile-tabs')?y:y+scrollY,width,height];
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
    let signature;
    if(role!=='welcome'){
      const upper=page.locator('[data-qabas-role-top]');
      assert.equal(await upper.locator(':scope > [data-qabas-role-switch]').count(),1);
      assert.equal(await upper.locator(':scope > #qv2-role-hero').count(),1);
      assert.equal(await upper.locator('[data-student-profile]').isVisible(),role==='student');
      signature=await upper.evaluate(frame=>{
        const bounds=node=>node.getBoundingClientRect();
        const row=frame.querySelector('[data-qabas-role-switch]');
        const title=row.querySelector('.qabas-role-home-title');
        const change=row.querySelector('[data-role-choose]');
        const scene=frame.querySelector('#qv2-role-hero');
        const frameStyle=getComputedStyle(frame);
        const titleStyle=getComputedStyle(title);
        return {
          rowHeight:bounds(row).height,
          titleWidth:bounds(title).width,
          titleHeight:bounds(title).height,
          switchX:bounds(change).x-bounds(frame).x,
          heroY:bounds(scene).y-bounds(frame).y,
          heroWidth:bounds(scene).width,
          frame:frameStyle.backgroundColor+' | '+frameStyle.borderRadius,
          title:titleStyle.backgroundColor+' | '+titleStyle.fontSize
        };
      });
      await page.goto(base+'#privacy');
      await page.locator('#detailView.active').waitFor();
      assert.equal(await page.locator('#qv2-role-hero').isVisible(),false);
      assert.equal(await page.locator('[data-qabas-role-dock] > [data-qabas-role-switch]').count(),1);
    }
    console.log(label);
    return signature;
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
    for(const [role,scene] of Object.entries(scenes).filter(([role])=>role!=='welcome')){
      await page.locator('[data-role-pick="'+role+'"]').click();
      const frame=page.locator('[data-qabas-role-top]');
      const hero=frame.locator('#qv2-role-hero[data-qv2-welcome-role="'+role+'"]');
      await hero.waitFor();
      assert.ok((await hero.evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).includes(scene));
      assert.equal(await frame.locator('[data-student-profile]').isVisible(),role==='student');
      await frame.locator('[data-role-choose]').click();
    }
    console.log('All three upper interfaces and scenes load from the PWA cache.');
  }finally{await context.close();}
}

(async()=>{
  if(screenshots)fs.mkdirSync(screenshots,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+scope;
  const browser=await playwright[engine].launch({executablePath:process.env.QABAS_BROWSER_EXE||process.env.QABAS_CHROME});
  try{
    for(const [width,height] of viewports)for(const theme of ['light','dark']){
      await check(browser,base,'welcome',theme,width,height);
      const student=await check(browser,base,'student',theme,width,height);
      for(const role of ['teacher','parent']){
        const signature=await check(browser,base,role,theme,width,height);
        assert.deepEqual(signature,student,role+' '+width+' '+theme+' shared upper layout');
      }
    }
    if(engine==='chromium') await offline(browser,base);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
