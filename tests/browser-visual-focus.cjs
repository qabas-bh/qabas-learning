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
 aspect:q('.qvl-diagram svg').viewBox.baseVal.width/q('.qvl-diagram svg').viewBox.baseVal.height,svg:[svg.width,svg.height,svg.top,svg.bottom],canvas:[canvas.top,canvas.bottom],guide:[guide.top,guide.bottom],copy:[copy.top,copy.bottom],goal:[goal.top,goal.bottom],view:[view.top,view.bottom],height:innerHeight};
 });
}
function fits(d,label){
 assert.ok(d.max<=2,label+' stage overflows vertically: '+JSON.stringify(d));
 assert.ok(d.wide<=2,label+' stage overflows horizontally: '+JSON.stringify(d));
 assert.ok(d.svg[0]>300&&d.svg[1]>Math.min(140,500/d.aspect),label+' illustration too small: '+JSON.stringify(d));
 for(const [name,start,end] of [['diagram',d.svg[2],d.svg[3]],['canvas',...d.canvas],['guide',...d.guide],['copy',...d.copy],['goal',...d.goal]])assert.ok(start>=d.view[0]-2&&end<=d.navTop+2,label+' '+name+' outside teaching area: '+JSON.stringify(d));
 assert.ok(Math.abs(d.navBottom-d.height)<=2,label+' controls not fixed');
}
async function pointing(page,label){
 const state=await page.evaluate(()=>{
  const q=s=>document.querySelector(s),r=e=>e.getBoundingClientRect(),sprite=q('.qvl-guide-sprite'),halo=q('.qvl-guide-halo'),pointer=q('.qvl-guide-pointer'),target=q('.qvl-diagram [data-qvl-pointing="true"]'),overlay=q('.qvl-guide-overlay');
  if(!target||halo.hidden||sprite.hidden)return {missing:true};
  const a=r(sprite),t=r(target),h=r(halo),o=r(overlay);
  const overlap=(a,b)=>a.left<b.right-.5&&a.right>b.left+.5&&a.top<b.bottom-.5&&a.bottom>b.top+.5;
  const leaves=[...document.querySelectorAll('.qvl-diagram svg rect,.qvl-diagram svg text,.qvl-diagram svg image,.qvl-diagram svg path,.qvl-diagram svg line,.qvl-diagram svg circle,.qvl-diagram svg ellipse,.qvl-diagram svg polygon,.qvl-diagram svg polyline,.qvl-diagram svg use')].filter(e=>!e.closest('defs,clipPath,mask,marker,pattern')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden');
  const covered=leaves.filter(e=>overlap(a,r(e))).map(e=>e.tagName+':'+e.textContent).slice(0,4);
  let gap=null;
  if(!pointer.hidden){const m=new DOMMatrix(getComputedStyle(pointer).transform),w=parseFloat(pointer.style.width),x=o.left+m.e+w*m.a,y=o.top+m.f+w*m.b;
   gap=Math.hypot(Math.max(t.left-x,0,x-t.right),Math.max(t.top-y,0,y-t.bottom));}
  return {missing:false,kind:overlay.dataset.guidePlacement,covered,gap,ring:[h.left-t.left,h.top-t.top,h.right-t.right,h.bottom-t.bottom],target:target.textContent};
 });
 assert.equal(state.missing,false,label+' no teaching target');
 assert.deepEqual(state.covered,[],label+' mascot covers content: '+JSON.stringify(state));
 assert.ok(state.ring.every(n=>Math.abs(n)<=4),label+' outline does not align '+JSON.stringify(state));
 assert.ok(state.gap===null||state.gap<=12,label+' arrow does not reach target '+JSON.stringify(state));
 return state;
}
async function singleAnswerLabels(page,course,lesson){
 const report=await page.evaluate(async({course,lesson})=>{
  const base=new URL('./visual-lessons/',location.href),{published}=await import(new URL('catalog.mjs',base));
  const {cleanNumberStops}=await import(new URL('player.mjs',base)),{mathRuns,mathTokens,rtlSign}=await import(new URL('math-layout.mjs',base));
  const canonical=text=>{
   const cleaned=cleanNumberStops(text);
   return Array.from(mathRuns(cleaned)).reverse().reduce((out,match)=>{
    const parts=mathTokens(match[0]);
    return parts.length>1?out.slice(0,match.index)+parts.map((token,i)=>i%2?rtlSign(token):token).join('')+out.slice(match.index+match[0].length):out;
   },cleaned).replace(/\s+/gu,'');
  };
  const choices=published[course+'|'+lesson].question.choices;
  return [...document.querySelectorAll('.qvl-focus-scroll>.qvl-check .qvl-answers button')].map((button,i)=>{
   const label=button.querySelector('.qvl-answer-label');
   const nums=[...label.querySelectorAll('.qvl-number')].map(e=>({text:e.textContent,x:e.getBoundingClientRect().left,y:e.getBoundingClientRect().top}));
   return {expected:canonical(choices[i]),displayed:button.innerText.replace(/\s+/gu,''),label:label.textContent.replace(/\s+/gu,''),raw:[...button.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).length,children:button.children.length,nums};
  });
 },{course,lesson});
 assert.ok(report.length>=2);
 for(const r of report){
  assert.equal(r.raw,0,course+' '+lesson+' raw duplicate text');
  assert.equal(r.children,2);
  assert.equal(r.displayed,r.expected,course+' '+lesson+' rendered answer must appear exactly once');
  assert.equal(r.label,r.expected);
  if(course==='timss4math'&&lesson==='1-5'){
   assert.equal(r.nums.length,3);
   for(let i=1;i<r.nums.length;i++)if(Math.abs(r.nums[i].y-r.nums[i-1].y)<2)assert.ok(r.nums[i].x<r.nums[i-1].x,'number sequence not right-to-left');
  }
 }
}
async function semanticColors(page,theme='light'){
 const css=loc=>loc.evaluate(e=>{const s=getComputedStyle(e);return {bg:s.backgroundColor,color:s.color,opacity:s.opacity,filter:s.filter}});
 const controls=page.locator('.qvl-focus-nav .qvl-controls'),dots=page.locator('.qvl-focus-nav .qvl-progress button');
 const check=page.locator('.qvl-focus-scroll>.qvl-check'),answers=check.locator('.qvl-answers button');
 const colors=theme==='dark'?{correct:'rgb(33, 106, 69)',wrong:'rgb(81, 44, 42)',current:'rgb(40, 111, 99)'}:{correct:'rgb(23, 107, 66)',wrong:'rgb(253, 229, 226)',current:'rgb(23, 100, 91)'};
 assert.equal((await css(dots.last())).bg,colors.current,'current step not visibly filled');
 const actions=await Promise.all([0,2,3].map(i=>css(controls.locator('button').nth(i))));
 assert.equal(new Set(actions.map(x=>x.bg)).size,3,'navigation uses undifferentiated backgrounds');
 // Wrong answer stays enabled for retry and explicitly communicates the outcome.
 await answers.nth(0).click();await settle(page);
 assert.equal(await answers.nth(0).getAttribute('data-qvl-answer'),'wrong');
 assert.equal((await css(answers.nth(0))).bg,colors.wrong,'wrong answer is not red');
 assert.equal(await answers.nth(0).locator('.qvl-answer-mark').textContent(),'×');
 assert.equal(await check.locator('.qvl-feedback').getAttribute('data-qvl-result'),'wrong');
 // Correct answer remains visibly green even though all choices are locked.
 await answers.nth(1).click();await settle(page);
 assert.equal(await answers.nth(1).isDisabled(),true);
 assert.equal((await css(answers.nth(1))).bg,colors.correct,'correct answer has lost green when disabled');
 assert.equal((await css(answers.nth(1))).opacity,'1');
 assert.equal((await css(answers.nth(1))).filter,'none');
 assert.equal(await answers.nth(1).locator('.qvl-answer-mark').textContent(),'✓');
 assert.equal(await check.locator('.qvl-feedback').getAttribute('data-qvl-result'),'correct');
 assert.equal((await css(controls.locator('[data-qvl-action="next"]'))).bg,colors.correct);
 await check.locator('[data-qvl-action="retry"]').click();await settle(page);
 assert.equal(await answers.nth(1).getAttribute('data-qvl-answer'),null);
 assert.equal(await answers.nth(1).isDisabled(),false);
 assert.equal(await check.locator('.qvl-feedback').getAttribute('data-qvl-result'),null);
 console.log('Correct/wrong answers, disabled success, retry and semantic navigation colors verified in '+theme+' mode');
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
// The browser's SVG text client rect includes the font's entire line box, which
// may overlap even when the actual Arabic glyphs are safely separated. Measure
// true ink extents using the browser's own shaping/font and the SVG transform.
function installInkAudit(){
 window.__qvlInkRects=svg=>{
  const ctx=document.createElement('canvas').getContext('2d');
  return [...svg.querySelectorAll('text')].filter(e=>e.textContent.trim()).map(e=>{
   const style=getComputedStyle(e),matrix=e.getScreenCTM(),fallback=e.getBoundingClientRect();
   if(!matrix||e.children.length||e.x.baseVal.numberOfItems!==1||e.y.baseVal.numberOfItems!==1||e.hasAttribute('textLength'))return{label:e.textContent,b:fallback};
   ctx.font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
   ctx.direction=style.direction;
   ctx.textAlign=style.textAnchor==='middle'?'center':style.textAnchor==='end'?'end':'start';
   ctx.textBaseline=style.dominantBaseline==='middle'?'middle':style.dominantBaseline==='hanging'?'hanging':'alphabetic';
   const m=ctx.measureText(e.textContent),x=e.x.baseVal.getItem(0).value,y=e.y.baseVal.getItem(0).value;
   if(!Number.isFinite(m.actualBoundingBoxAscent))return{label:e.textContent,b:fallback};
   const pts=[[x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent],[x+m.actualBoundingBoxRight,y-m.actualBoundingBoxAscent],[x-m.actualBoundingBoxLeft,y+m.actualBoundingBoxDescent],[x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent]].map(([a,b])=>new DOMPoint(a,b).matrixTransform(matrix));
   return {label:e.textContent,b:{left:Math.min(...pts.map(p=>p.x)),right:Math.max(...pts.map(p=>p.x)),top:Math.min(...pts.map(p=>p.y)),bottom:Math.max(...pts.map(p=>p.y))}};
  });
 };
}
// Measure all authored scenes at their native 600px width before navigation to
// report every overlapping label in one run, rather than one failure per run.
async function auditNewLabels(page){
 const bad=await page.evaluate(async()=>{
  const base=new URL('./visual-lessons/',location.href);
  const {published}=await import(new URL('catalog.mjs',base));
  const probe=document.createElement('div');probe.className='qvl-visual qvl-diagram';probe.style.cssText='position:fixed;left:0;top:0;width:600px!important;height:auto!important;visibility:hidden;contain:none!important;';
  document.querySelector('.qvl-focus-dialog[open]').append(probe);
  const issues=[];
  try{for(const [k,p] of Object.entries(published))for(let i=0;i<p.steps.length;i++){
   probe.innerHTML=p.visual(i);
   const svg=probe.querySelector('svg');svg.style.cssText='width:600px!important;height:auto!important;max-width:none!important;max-height:none!important;';
   const labels=window.__qvlInkRects(svg);
   for(let a=0;a<labels.length;a++)for(let b=a+1;b<labels.length;b++){
    const x=labels[a].b,y=labels[b].b;
    if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>3&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>3)issues.push([k,i+1,labels[a].label,labels[b].label]);
   }
  }}finally{probe.remove()}
  return issues;
 });
 return bad;
}
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+scope;
 const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
 const labelProblems=[],layoutProblems=[];
 try{
  for(const viewport of [{width:1363,height:936},{width:1277,height:629},{width:1024,height:600}]){
   const context=await browser.newContext({viewport,serviceWorkers:'block',reducedMotion:'reduce'});
   await context.addInitScript(installInkAudit);
   await context.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
   try{
    const page=await context.newPage();
    const newLessons=viewport.width===1277?[[8,6],[9,11],[10,8],[11,9],[12,11]].flatMap(([chapter,count])=>Array.from({length:count},(_,i)=>chapter+'-'+(i+1))):['8-1','9-4','9-10','10-3','10-8','11-4','12-1','12-10','12-11'];
    const scienceNew=viewport.width===1277?Array.from({length:16},(_,i)=>(3+Math.floor(i/2))+'-'+(i%2+1)):['3-2','4-1','5-1','6-2','7-1','8-1','9-1','10-1'];
    const science8New=viewport.width===1277?Array.from({length:18},(_,i)=>(2+Math.floor(i/2))+'-'+(i%2+1)):['2-1','3-2','4-1','5-2','6-1','7-2','8-2','9-2','10-2'];
    const rationalNew=viewport.width===1277?Array.from({length:9},(_,i)=>'2-'+(i+1)):['2-2','2-4','2-8','2-9'];
    const rootsNew=viewport.width===1277?Array.from({length:6},(_,i)=>'3-'+(i+1)):['3-1','3-5','3-6'];
    const ratiosNew=viewport.width===1277?[...Array.from({length:7},(_,i)=>'4-'+(i+1)),...Array.from({length:6},(_,i)=>'5-'+(i+1))]:['4-2','4-4','4-6','5-1','5-5','5-6'];
    const geometry8New=viewport.width===1277?Array.from({length:8},(_,i)=>'6-'+(i+1)):['6-1','6-3','6-4','6-7','6-8'];
    const measurementNew=viewport.width===1277?Array.from({length:10},(_,i)=>'7-'+(i+1)):['7-1','7-5','7-6','7-8','7-9','7-10'];
    const algebraNew=viewport.width===1277?[[8,7],[9,12],[10,8],[11,5]].flatMap(([chapter,count])=>Array.from({length:count},(_,i)=>chapter+'-'+(i+1))):['8-1','8-2','8-6','8-7','9-1','9-4','9-7','9-8','9-12','10-2','10-3','10-5','10-6','11-1','11-2','11-4','11-5'];
    for(const [course,lesson] of (viewport.width===1277?require('../visual-lessons/inventory.json').filter(x=>x.status==='published').map(x=>[x.path,x.skill]):[['timss4math','1-5'],['timss4science','2-2'],['timss4science','1-2'],['timss4math','7-7'],['timss8science','1-1'],['timss4math','4-4'],['timss4math','5-6'],['timss4math','6-4'],['timss4math','7-8'],...newLessons.map(lesson=>['timss4math',lesson]),...scienceNew.map(lesson=>['timss4science',lesson]),...science8New.map(lesson=>['timss8science',lesson]),...rationalNew.map(lesson=>['timss8math',lesson]),...rootsNew.map(lesson=>['timss8math',lesson]),...ratiosNew.map(lesson=>['timss8math',lesson]),...geometry8New.map(lesson=>['timss8math',lesson]),...measurementNew.map(lesson=>['timss8math',lesson]),...algebraNew.map(lesson=>['timss8math',lesson])])){
     await openLesson(page,base,course,lesson);
     if(viewport.width===1363&&lesson==='1-5'){const bad=await auditNewLabels(page);labelProblems.push(...bad.map(x=>['native',...x]));console.log('Native scene label audit: '+bad.length+' ink overlaps');if(bad.length)console.log(JSON.stringify(bad));}
     const dots=page.locator('.qvl-focus-nav .qvl-progress button');
     const count=await dots.count();
     assert.ok(count>2);
     const initial=await layout(page);
     for(let i=0;i<count;i++){
      await dots.nth(i).click();await settle(page);
      const d=await layout(page);try{fits(d,viewport.width+'x'+viewport.height+' '+course+' '+lesson+' step '+(i+1));}catch(e){layoutProblems.push(e.message)}
      assert.equal(d.top,initial.top);assert.equal(d.outer,initial.outer);
      let focus;try{focus=await pointing(page,course+' '+lesson+' step '+(i+1));}catch(e){layoutProblems.push(e.message)}
      {
       const overlaps=await page.evaluate(()=>{
        const text=window.__qvlInkRects(document.querySelector('.qvl-diagram svg')).map(({label,b})=>({label,rect:b}));
        const bad=[];for(let a=0;a<text.length;a++)for(let b=a+1;b<text.length;b++){const x=text[a].rect,y=text[b].rect;const w=Math.min(x.right,y.right)-Math.max(x.left,y.left),h=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);if(w>2&&h>2)bad.push([text[a].label,text[b].label]);}
        return bad.slice(0,5);
       });
       if(overlaps.length)labelProblems.push([viewport.width,lesson,i+1,overlaps]);
      }
      if(course==='timss4math'&&lesson==='1-5'&&focus){
       if(i===2)assert.equal(focus.target.trim(),'٥');
       if(i===0||i===4){
        assert.equal(focus.target.trim(),i===0?'٣١٩٠٠':'٤٣٠٠');
        const line=await page.evaluate(()=>{
         const svg=document.querySelector('.qvl-diagram svg');
         const markers=[...svg.querySelectorAll('g[data-qvl-focus="active"] text')].map(t=>t.getBoundingClientRect());
         const circles=[...svg.querySelectorAll('circle')].map(c=>c.getBoundingClientRect().left+c.getBoundingClientRect().width/2);
         return {ratio:(circles[1]-circles[0])/(circles[2]-circles[1]),separated:markers.every((r,j)=>!j||markers[j-1].right<r.left)};
        });
        assert.ok(line.separated,'number-line labels overlap');
        assert.ok(Math.abs(line.ratio-(i===0?2:2.5))<.02,'number-line distances not proportional');
       }
      }
      assert.equal(await dots.nth(i).getAttribute('aria-current'),'step');
     }
     await page.locator('.qvl-focus-nav .qvl-controls button').nth(1).click();
     assert.equal(await page.locator('.qvl-focus-scroll>.qvl-stage').isVisible(),false);
     assert.equal(await page.locator('.qvl-focus-scroll>.qvl-check').isVisible(),true);
     await singleAnswerLabels(page,course,lesson);
     if(course==='timss4math'&&lesson==='1-5')await semanticColors(page);
     await dots.nth(1).click();await settle(page);try{fits(await layout(page),'return from question '+course+' '+lesson);await pointing(page,'return from question '+course+' '+lesson);}catch(e){layoutProblems.push(e.message)}
     await page.locator('.qvl-focus-exit').click();
    }
    console.log('Fits landscape '+viewport.width+'x'+viewport.height+'; exact teaching targets, no mascot overlap, stable steps and separate quiz passed');
   }finally{await context.close()}
  }
  if(layoutProblems.length)console.log('Layout issues: '+JSON.stringify(layoutProblems));
  if(labelProblems.length)console.log('Label issues: '+JSON.stringify(labelProblems));
  assert.deepEqual(layoutProblems,[],'Layout problems across all lessons');
  assert.deepEqual(labelProblems,[],'Overlapping SVG labels across all lessons');
  const mobile=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true});
  try{
   await mobile.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
   const page=await mobile.newPage();await openLesson(page,base,'timss4science','2-2');
   const stage=page.locator('.qvl-focus-scroll');
   await stage.evaluate(e=>e.scrollTop=Math.min(100,e.scrollHeight-e.clientHeight));
   const before=await layout(page);
   await page.locator('.qvl-focus-nav .qvl-progress button').nth(2).click();await settle(page);
   const after=await layout(page);await pointing(page,'portrait teaching target');
   assert.equal(after.top,Math.min(before.top,after.max));assert.equal(after.outer,before.outer);
   console.log('Portrait preserves the scroll position when changing steps');
   await page.emulateMedia({reducedMotion:'no-preference'});
   await openLesson(page,base,'timss4math','1-5');
   await page.locator('.qvl-focus-nav .qvl-progress button').nth(2).click();
   await settle(page);
   assert.equal((await pointing(page,'first hundreds digit')).target.trim(),'٥');
   await page.waitForFunction(()=>document.querySelector('.qvl-guide-canvas')?.getAttribute('data-guide-target')==='1');
   await settle(page);
   assert.equal((await pointing(page,'second hundreds digit')).target.trim(),'٨');
   await page.evaluate(()=>document.documentElement.setAttribute('data-theme','dark'));
   await page.locator('.qvl-focus-nav .qvl-progress button').last().click();
   await page.locator('.qvl-focus-nav .qvl-controls button').nth(1).click();
   await settle(page);await singleAnswerLabels(page,'timss4math','1-5');await semanticColors(page,'dark');
  }finally{await mobile.close()}
 }finally{await browser.close();await new Promise(r=>server.close(r))}
}
run().catch(e=>{console.error(e);process.exitCode=1;server.close()});
