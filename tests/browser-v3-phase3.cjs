const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const root=path.resolve(__dirname,'..'),mount='/qabas-learning/';
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',
  webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',pdf:'application/pdf',
  webmanifest:'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(!pathname.startsWith(mount))return res.writeHead(404).end();
  const file=path.resolve(root,decodeURIComponent(pathname.slice(mount.length))||'index.html');
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file).slice(1)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
const expected={
  student:['timss4','timss8','learning-hub~learn','games','learning-hub~test','learning-hub~labs','daily','mastery','timss'],
  teacher:['qb-teacher','learning-hub~assessment-tools','qb-teacher-worksheet','learning-hub~banks','qb-teacher~import',
    'qb-teacher~class','qb-teacher~interventions','timss4','timss8','games','learning-hub~labs','teachers'],
  parent:['progress','guide','timss4','timss8','progress-transfer','timss']
};
const secondary={
  student:['progress-transfer','story','install','privacy','qb-settings'],
  teacher:['timss','progress-transfer','story','install','privacy','qb-settings'],
  parent:['story','install','privacy','qb-settings']
};
const shots=process.env.QABAS_PHASE3_SHOTS;

async function contextFor(browser,role,width,height,theme,serviceWorkers='block'){
  const ctx=await browser.newContext({viewport:{width,height},colorScheme:theme,serviceWorkers,hasTouch:width<781});
  await ctx.addInitScript(({role,theme})=>{
    if(!localStorage.getItem('qabas-roles-v1'))localStorage.setItem('qabas-roles-v1',JSON.stringify({role}));
    if(!localStorage.getItem('qabas-appearance'))localStorage.setItem('qabas-appearance',theme);
  },{role,theme});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.stack||e.message));
  return {ctx,page,errors};
}
async function visitHome(page,base){
  await page.goto(base+'#qabas-guide');
  await page.locator('#homeView:not(.hide) #qabasGuideCards .home-card').first().waitFor();
}
async function chooseService(page,route,mobile){
  if(mobile){
    await page.locator('.qabas-mobile-tabs').getByRole('button',{name:'المزيد',exact:true}).click();
    await page.locator('#qabasMobileMore [data-more-destination="'+route+'"]').click();
    await page.locator('#qabasMobileMore').waitFor({state:'hidden'});
  }else{
    const services=page.locator('.qabas-guide-services');
    if(await services.getAttribute('open')===null)await services.locator('summary').click();
    await services.locator('[data-qabas-destination="'+route+'"]').click();
  }
}
async function verifyDestinations(page,base,role,mobile){
  for(const route of [...expected[role],...secondary[role],'school-help']){
    await visitHome(page,base);
    if(expected[role].includes(route))await page.locator('.home-card[data-qabas-destination="'+route+'"]').click();
    else await chooseService(page,route,mobile);
    if(route==='install'){
      const dialog=page.locator('.qabas-install-guide[open]');
      await dialog.waitFor();
      await dialog.getByRole('button',{name:'إغلاق دليل التثبيت',exact:true}).click();
    }else{
      await page.waitForURL(url=>url.hash==='#'+route);
      await page.locator('#detailView.active h2').waitFor();
      assert.equal(await page.locator('#detailView').getByRole('heading',{name:'اختيار المسار المناسب',exact:true}).count(),0,route);
    }
  }
  console.log(role,mobile?'phone':'desktop','all',expected[role].length+secondary[role].length+1,'destinations');
}
async function layout(browser,base,width,height,theme,role){
  const {ctx,page,errors}=await contextFor(browser,role,width,height,theme);
  try{
    await visitHome(page,base);
    await page.evaluate(()=>document.fonts.ready);
    const cards=page.locator('#qabasGuideCards .home-card');
    assert.deepEqual(await cards.evaluateAll(els=>els.map(el=>el.dataset.qabasDestination)),expected[role]);
    assert.equal(await page.locator('.qabas-guide-services [data-qabas-destination]').count(),secondary[role].length+1);
    if(role==='teacher'){
      const first=await cards.first().boundingBox(),second=await cards.nth(1).boundingBox();
      assert(first.width>second.width*1.8&&first.y+first.height<=second.y+1,'featured teacher card');
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    const mobile=width<=780;
    if(mobile){
      assert.equal(await page.locator('.qabas-guide-services').isVisible(),false);
      const tabs=page.locator('.qabas-mobile-tabs');
      await tabs.waitFor();
      assert(await tabs.evaluate(bar=>[...bar.children].every(button=>{
        const label=button.lastElementChild;
        return button.clientWidth>=44&&button.clientHeight>=44&&label.scrollWidth<=button.clientWidth+1&&
          label.getBoundingClientRect().height<=parseFloat(getComputedStyle(label).lineHeight)+2;
      })));
      await tabs.getByRole('button',{name:'المزيد',exact:true}).click();
      const more=page.locator('#qabasMobileMore');
      await more.waitFor();
      assert.equal(await more.locator('.qabas-mobile-more-grid button:visible').count(),secondary[role].length+3);
      assert.equal(await more.locator('.qabas-mobile-more-shortcuts').getAttribute('open'),null);
      for(const route of secondary[role])assert(await more.locator('[data-more-destination="'+route+'"]').isVisible());
      await more.locator('.qabas-mobile-more-shortcuts > summary').click();
      assert(await more.locator('.qabas-mobile-more-shortcuts button:visible').count()>0);
      await more.getByRole('button',{name:'إغلاق',exact:true}).click();
      await more.waitFor({state:'hidden'});
    }else{
      const service=page.locator('.qabas-guide-services');
      assert.equal(await service.getAttribute('open'),null);
      await service.locator('summary').click();
      assert.equal(await service.locator('[data-qabas-destination]:visible').count(),secondary[role].length+1);
      await service.locator('summary').click();
    }
    if((width===390&&theme==='light')||(width===1363&&theme==='dark'))await verifyDestinations(page,base,role,mobile);
    assert.deepEqual(errors,[]);
    console.log('layout',role,width,height,theme,expected[role].length);
  }finally{await ctx.close();}
}
async function learnerFlow(browser,base,width,height){
  const {ctx,page,errors}=await contextFor(browser,'student',width,height,'light');
  try{
    await visitHome(page,base);
    const next=page.locator('#qabasGuideNext [data-next-activity]');
    assert.equal(await next.getAttribute('data-next-activity'),'explore');
    assert.match(await next.innerText(),/لنكتشف ما تعرفه في ٥ دقائق/);
    assert.equal(await next.getByRole('button',{name:'ابدأ التشخيص'}).count(),1);
    await next.locator('select').selectOption('timss4math');
    await next.getByRole('button',{name:'ابدأ التشخيص'}).click();
    await page.locator('#qmdPlanner').waitFor();
    assert.match(page.url(),/qb-diagnostic-timss4math/);

    await page.goto(base+'#qb-lessons-timss4math~lesson=3-5&tool=watch');
    const journey=page.locator('#qbJourney');
    await journey.waitFor();
    assert.deepEqual(await journey.locator('[data-companion-group] strong').allTextContents(),['تعلّم مع قَبَس','طبّق وتعلّم','تدرّب وأتقن']);
    assert.equal(await journey.locator('[data-companion-tool=diagnostic]').count(),0);
    assert.equal(await journey.locator('[data-next-activity=explore]').getByRole('button',{name:'ابدأ التشخيص'}).count(),1);
    await journey.locator('.qvl-focus-launch').click();
    const dialog=page.locator('.qvl-focus-dialog[open]');
    await dialog.waitFor();
    await dialog.locator('.qvl-progress button').nth(2).click();
    const total=await dialog.locator('.qvl-progress button').count();
    await dialog.locator('.qvl-focus-exit').click();
    await visitHome(page,base);
    assert.equal(await next.getAttribute('data-next-activity'),'lesson-resume');
    assert.match(await next.innerText(),/الخطوة ٣ من/);
    if(shots)await next.screenshot({path:path.join(shots,'after-resume-'+width+'.png')});
    await next.getByRole('button',{name:'متابعة الدرس'}).click();
    await dialog.waitFor();
    assert.equal(await dialog.locator('.qvl-progress [aria-current=step]').count(),1);
    assert.match(await dialog.locator('.qvl-step').innerText(),/٣/);
    await dialog.locator('.qvl-focus-exit').click();

    // A saved assessment takes precedence over a lesson in another subject.
    await page.goto(base+'#simulation-timss8science~term=0&count=3');
    const counter=page.locator('#challengeBody .challenge-counter');
    await counter.waitFor();
    await page.getByRole('button',{name:'تخطَّ السؤال',exact:true}).click();
    const current=await counter.textContent();
    await page.evaluate(()=>goPage('qabas-guide'));
    await page.getByRole('button',{name:'مغادرة الاختبار',exact:true}).click();
    await next.waitFor();
    assert.equal(await next.getAttribute('data-next-activity'),'resume');
    assert.equal(await next.locator('.qperf-next-main > button').count(),1);
    const choices=next.locator('details');
    assert.equal(await choices.getAttribute('open'),null);
    await choices.locator('summary').click();
    const alternative=choices.getByRole('button',{name:'متابعة الدرس'});
    assert(await alternative.isVisible());
    assert.equal(await alternative.getAttribute('data-action-priority'),'secondary');
    if(shots)await next.screenshot({path:path.join(shots,'after-resume-alternatives-'+width+'.png')});
    await next.getByRole('button',{name:'استأنف الاختبار الإلكتروني',exact:true}).click();
    await counter.waitFor();
    assert.equal(await counter.textContent(),current);
    await page.locator('.exam-options > summary').click();
    await page.locator('.exam-cancel-trigger').click();
    await page.locator('.exam-cancel-confirm').click();
    await visitHome(page,base);
    assert.equal(await next.getAttribute('data-next-activity'),'lesson-resume');

    // A completed visual lesson gives way to actual review evidence.
    await next.getByRole('button',{name:'متابعة الدرس'}).click();
    await dialog.waitFor();
    await dialog.locator('.qvl-progress button').nth(total-1).click();
    await dialog.locator('[data-qvl-action=next]').click();
    await dialog.locator('.qvl-answers button').nth(1).click();
    assert.equal(await dialog.locator('.qvl-feedback').getAttribute('data-qvl-result'),'correct');
    await dialog.locator('.qvl-focus-exit').click();
    assert.equal(await page.evaluate(()=>qbLessonResume().complete),true);
    await page.evaluate(()=>{
      const path='timss4math',id='m4-2-2-estimate-review-1';
      const q=qbAssessmentQuestion(path,id)||assessmentSkillsPool({path,semester:0},'simulation').find(q=>q.id===id);
      if(!q)throw Error('Missing test item');
      qbRecord(path,q,(q.answer+1)%q.options.length,'diagnostic',Date.now()-3*86400000);
      qbWrite('last-subject','timss8science');
    });
    await visitHome(page,base);
    assert.equal(await next.getAttribute('data-next-activity'),'due');
    assert.match(await next.innerText(),/تقدير المجموع والفرق/);
    const before=await page.evaluate(()=>JSON.stringify(qbStoredEvidence()));
    await page.locator('[data-role-choose]').click();
    await page.locator('[data-role-pick=parent]').click();
    await visitHome(page,base);
    assert.equal(await page.locator('#qabasGuideNext [data-next-activity]').count(),0);
    await page.locator('[data-role-choose]').click();
    await page.locator('[data-role-pick=student]').click();
    await visitHome(page,base);
    assert.equal(await page.evaluate(()=>JSON.stringify(qbStoredEvidence())),before);
    assert.equal(await next.getAttribute('data-next-activity'),'due');

    // Two independent errors in one skill warrant support before diagnosis elsewhere.
    await page.evaluate(()=>{
      const path='timss4math';
      const items=assessmentSkillsPool({path,semester:0},'simulation').filter(q=>qbSkill(q)==='2-2'&&q.options?.length&&!q.answerRule);
      const picked=[];
      for(const q of items){
        if(picked.some(p=>practiceQuestionKey(p)===practiceQuestionKey(q)||QabasMastery.aliases(p).some(a=>QabasMastery.aliases(q).includes(a))))continue;
        picked.push(q);
        if(picked.length===2)break;
      }
      if(picked.length!==2)throw Error('No two independent fixtures');
      qbWrite('reviews',{});
      qbWrite('evidence',[]);
      for(const q of picked)qbRecord(path,q,(q.answer+1)%q.options.length,'diagnostic',Date.now());
      qbWrite('last-subject','timss8science');
    });
    await page.reload();
    await next.waitFor();
    assert.equal(await next.getAttribute('data-next-activity'),'examples');
    assert.match(await next.innerText(),/تقدير المجموع والفرق/);
    assert.deepEqual(errors,[]);
    console.log('learner priority, completion, actual resume, review, support and role isolation',width);
  }finally{await ctx.close();}
}
async function offline(browser,base){
  const {ctx,page,errors}=await contextFor(browser,'student',390,844,'dark','allow');
  try{
    await page.goto(base+'#qb-lessons-timss4math~lesson=3-5&tool=watch');
    await page.locator('.qvl-focus-launch').click();
    const lesson=page.locator('.qvl-focus-dialog[open]');
    await lesson.locator('.qvl-progress button').nth(2).click();
    await lesson.locator('.qvl-focus-exit').click();
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:120000});
    const version=/^const version='([^']+)'/m.exec(fs.readFileSync(path.join(root,'service-worker.js'),'utf8'))[1];
    assert((await page.evaluate(()=>caches.keys())).some(key=>key.endsWith(version)));
    await ctx.setOffline(true);
    await page.goto(base+'?source=app#qabas-guide');
    const next=page.locator('#qabasGuideNext [data-next-activity=lesson-resume]');
    await next.waitFor();
    assert.match(await next.innerText(),/الخطوة ٣/);
    await page.locator('.qabas-mobile-tabs').getByRole('button',{name:'المزيد',exact:true}).click();
    await page.locator('#qabasMobileMore [data-more-destination="privacy"]').click();
    await page.locator('#detailView.active h2').waitFor();
    await visitHome(page,base+'?source=app');
    await next.getByRole('button',{name:'متابعة الدرس'}).click();
    await lesson.waitFor();
    assert.match(await lesson.locator('.qvl-step').innerText(),/٣/);
    assert.deepEqual(errors,[]);
    console.log('Service Worker, offline More services, and offline lesson position retained');
  }finally{await ctx.close();}
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+mount;
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
  try{
    if(!process.env.QABAS_PHASE3_ONLY_FLOW){
      for(const [width,height] of [[320,568],[390,844],[768,1024],[1363,936]])
        for(const theme of ['light','dark'])for(const role of Object.keys(expected))
          await layout(browser,base,width,height,theme,role);
    }
    for(const [width,height] of [[390,844],[1363,936]])await learnerFlow(browser,base,width,height);
    await offline(browser,base);
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
