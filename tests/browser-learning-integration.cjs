const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const root=path.resolve(__dirname,'..');
const scope='/qabas-learning/';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.wasm':'application/wasm','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const file=path.resolve(root,decodeURIComponent(pathname.slice(scope.length))||'index.html');
  if(!pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())
    return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});

const course='timss4math', lesson='2-2';
async function withStudyPlan(browser,base,viewport,verify){
 const context=await browser.newContext({viewport,serviceWorkers:'block'});
 try{
  await context.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
  const page=await context.newPage();
  page.on('pageerror',error=>console.error(error.message));
  await page.clock.setFixedTime(new Date('2026-12-22T08:00:00Z'));
  await page.goto(base+'#timss');
  await verify(page);
 }finally{await context.close();}
}
async function verifyGuidedPlanCompletion(browser,base){
 await withStudyPlan(browser,base,{width:390,height:844},async page=>{
  await page.evaluate(path=>{
   const started=Date.now()-qbDay;
   qbWrite('study-plans',{selected:path,[path]:{path,started,target:'2026-12-26',minutes:10}});
   QabasRoles.storage.setItem(storageKey,JSON.stringify([{id:path,kind:'skills',mode:'simulation',date:started+1000,
    score:1,total:3,assessed:[0],missed:[0],skillResults:[]}]));
  },course);
  await page.reload();
  await page.getByRole('button',{name:'ابدأ التدريب الموجّه',exact:true}).click();
  const skill=new URLSearchParams(page.url().split('~')[1]).get('learn');
  const questions=await page.evaluate(async ({course,skill})=>{
   const response=await fetch('./lesson-summaries/'+course+'/'+skill+'.json');
   return (await response.json()).practice;
  },{course,skill});
  await page.locator('[data-qlm="phase"][data-index="3"]').click();
  const form=page.locator('[data-qlm-form]');
  for(const [index,{type,answer}] of questions.entries()){
   if(type==='choice'){
    await form.locator('[data-qlm="choice"]').nth(answer).click();
    await form.locator('[data-qlm="choice"][data-index="'+answer+'"][aria-pressed="true"]').waitFor();
   }
   else await form.locator('input').fill(String(answer));
   await form.evaluate(node=>node.requestSubmit());
   assert.match(await page.locator('.qlm-stage [role=status]').last().innerText(),/^✓/);
   if(index===0&&questions.length>1){
    assert.equal(await page.evaluate(path=>Number.isFinite(qbRead('study-plans',{})[path].guidedCompletedAt),course),false);
   }
   if(index+1<questions.length)await page.locator('[data-qlm="next-question"]').click();
  }
  assert.equal(await page.evaluate(path=>qbMasteryRows(path).length,course),0);
  await page.goto(base+'#timss');
  await page.getByText('المراحل القادمة والسجل',{exact:true}).click();
  assert.match(await page.getByRole('listitem').filter({hasText:'التدريب الموجّه'}).innerText(),/مكتملة/);
  await page.getByText('تعديل الخطة',{exact:true}).click();
  await page.locator('.q-study-plan [name=minutes]').selectOption('15');
  await page.getByRole('button',{name:'حفظ الخطة'}).click();
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('[data-plan-completed]')?.textContent.includes('٢ من ٥'));
 });
 console.log('Guided practice completion survives reload and plan edits without adding assessment evidence');
}
async function verifyEarlierPlanReviewPersists(browser,base){
 await withStudyPlan(browser,base,{width:1366,height:900},async page=>{
  await page.evaluate(path=>{
   const now=Date.now();
   qbWrite('study-plans',{selected:path,[path]:{path,started:now-6*qbDay,target:'2026-12-26',minutes:10}});
   const q=qbQuestion(path,'m4-2-2-estimate-review-1');
   qbRecord(path,q,(q.answer+1)%q.options.length,'skills',now-4*qbDay);
  },course);
  const mistakeRoute=base+'#qb-mistakes-'+course+'~skill='+lesson;
  await page.goto(mistakeRoute);
  const card=page.locator('[data-review-skill="'+lesson+'"]');
  await card.locator('[data-source]').click();
  const marked=await page.evaluate(()=>({choice:qbStudy.q.answer,number:qbStudy.q.answerRule?.[1],id:qbStudy.q.id}));
  const exercise=page.locator('#qbStudy');
  if(Number.isInteger(marked.choice))await exercise.locator('.qb-choice-card').nth(marked.choice).click();
  else await exercise.locator('.math4-answer input').fill(String(marked.number));
  await exercise.locator('#qbSubmitStudy').click();
  assert.equal(await page.evaluate(({path,id})=>qbReviewRows(path)[0].correctIds.includes(id),{path:course,id:marked.id}),true);
  assert.equal(await page.evaluate(path=>qbRead('study-plans',{})[path].reviewCompletedAt===Date.now(),course),true);
  await page.goto(base+'#timss');
  const count=page.locator('[data-plan-completed]');
  assert.match(await count.innerText(),/١ من ٥/);
  // Simulate a plan saved before the completion date was stored separately.
  await page.evaluate(path=>{
   const plans=qbRead('study-plans',{});
   delete plans[path].reviewCompletedAt;
   qbWrite('study-plans',plans);
  },course);
  await page.clock.setFixedTime(new Date('2026-12-22T09:00:00Z'));
  await page.goto(mistakeRoute);
  await card.locator('[data-equivalent]').click();
  const next=await page.evaluate(()=>({choice:qbStudy.q.answer,count:qbStudy.q.options?.length,number:qbStudy.q.answerRule?.[1]}));
  if(Number.isInteger(next.choice))await exercise.locator('.qb-choice-card').nth((next.choice+1)%next.count).click();
  else await exercise.locator('.math4-answer input').fill(String(Number(next.number)+1));
  await exercise.locator('#qbSubmitStudy').click();
  assert.deepEqual(await page.evaluate(path=>qbReviewRows(path)[0].correctIds,course),[]);
  await page.goto(base+'#timss');
  await page.reload();
  await page.getByText('المراحل القادمة والسجل',{exact:true}).click();
  assert.match(await page.getByRole('listitem').filter({hasText:'مراجعة الأخطاء والمهارات السابقة'}).innerText(),/مكتملة/);
 });
 console.log('Earlier review remains complete after a new mistake starts a new review cycle');
}
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+scope;
 const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
 try{
 await verifyGuidedPlanCompletion(browser,base);
 await verifyEarlierPlanReviewPersists(browser,base);
 if(process.env.QABAS_PLAN_REGRESSIONS_ONLY)return;
 for(const [width,height,theme] of [[390,844,'light'],[768,1024,'dark'],[1366,900,'light']]){
  const context=await browser.newContext({viewport:{width,height},colorScheme:theme,serviceWorkers:'block',
    hasTouch:width<1000,reducedMotion:width===768?'reduce':'no-preference'});
  await context.addInitScript(theme=>{
    localStorage.setItem('qabas-roles-v1',JSON.stringify({role:'student'}));
    localStorage.setItem('qabas-appearance',theme);
  },theme);
  const page=await context.newPage();
  const shots=process.env.QABAS_INTEGRATION_OUT;
  await page.goto(base+'#timss');
  const plan=page.locator('.q-study-plan');
  await plan.locator('input[name="target"]').waitFor();
  const target=await plan.locator('input[name="target"]').getAttribute('min');
  await plan.locator('select[name="subject"]').selectOption(course);
  await plan.locator('input[name="target"]').fill(target);
  await plan.getByRole('button',{name:'حفظ الخطة'}).click();
  assert.match(await plan.locator('[data-plan-today]').innerText(),/ابدأ التشخيص/);
  const resources=plan.locator('[data-plan-resources]');
  await resources.locator(':scope > summary').click();
  assert.match(await resources.getByRole('button',{name:'إعداد اختبار موقّت'}).getAttribute('data-role-route'),/qb-full-timss4math/);
  const knowledge=await resources.getByRole('button',{name:'المعرفة',exact:true}).getAttribute('data-role-route');
  assert.match(decodeURIComponent(knowledge),/cognitive=المعرفة/);
  const planBefore=await page.evaluate(()=>qbRead('study-plans',{}));
  await page.evaluate(course=>{
    const plans=qbRead('study-plans',{});
    plans[course].started-=2*qbDay;
    qbWrite('study-plans',plans);
  },course);
  await page.reload();
  await plan.locator('[data-plan-today]').waitFor();
  assert.match(await plan.locator('[data-plan-today]').innerText(),/ابدأ التشخيص/);
  assert.equal(await page.evaluate(course=>qbRead('study-plans',{})[course].target,course),planBefore[course].target);
  if(shots)await plan.screenshot({path:path.join(shots,'plan-'+width+'.png')});
  await page.goto(base+'#mastery~subject='+course);
  const map=page.locator('#qabasMasteryMap');
  const layout=map.locator('[data-mastery-layout]');
  await layout.press('Enter');
  assert.equal(await layout.getAttribute('aria-pressed'),'true');
  assert.equal(await map.locator('[data-mastery-step]').count(),9);
  await layout.click();
  assert.equal(await layout.getAttribute('aria-pressed'),'false');
  if(shots)await map.screenshot({path:path.join(shots,'map-'+width+'.png')});
  await page.goto(base+'#qb-lessons-'+course+'~learn='+lesson);
  const teaching=page.locator('.qlm');
  await teaching.locator('[data-qlm="phase"][data-index="1"]').click();
  await teaching.locator('[data-qlm="play-steps"]').click();
  await teaching.locator('.qlm-rounding').waitFor();
  assert.equal(await teaching.locator('.qlm-rounding svg').count(),2);
  if(theme==='dark'){
    const contrasts=await teaching.locator('.qlm-rounding svg').evaluateAll(charts=>{
      const luminance=color=>color.match(/[\d.]+/g).slice(0,3).map(Number).map(value=>{
        const channel=value/255;
        return channel<=0.04045?channel/12.92:((channel+0.055)/1.055)**2.4;
      }).reduce((sum,channel,i)=>sum+channel*[0.2126,0.7152,0.0722][i],0);
      return charts.map(chart=>{
        const foreground=luminance(getComputedStyle(chart.querySelector('path')).stroke);
        const background=luminance(getComputedStyle(chart).backgroundColor);
        return (Math.max(foreground,background)+0.05)/(Math.min(foreground,background)+0.05);
      });
    });
    assert(contrasts.every(value=>value>=3),JSON.stringify(contrasts));
  }
  assert.equal(await teaching.locator('.qlm-round-result').count(),0);
  await teaching.locator('[data-qlm="pause-steps"]').click();
  await teaching.locator('[data-qlm="step"]').click();
  assert.match(await teaching.locator('.qlm-round-result').innerText(),/٤٢٠٠/);
  if(shots)await teaching.locator('.qlm-rounding').screenshot({path:path.join(shots,'estimate-'+width+'.png')});
  await teaching.locator('[data-qlm="reset-steps"]').click();
  assert.equal(await teaching.locator('.qlm-round-result').count(),0);
  await page.goto(base+'#qb-lessons-timss8math~learn=7-5');
  await teaching.locator('[data-qlm="phase"][data-index="1"]').click();
  await teaching.locator('.qlm-prism summary').click();
  const rotation=teaching.locator('[data-prism-angle]');
  const beforeAngle=await rotation.inputValue();
  await rotation.press('ArrowRight');
  assert.notEqual(await rotation.inputValue(),beforeAngle);
  assert.equal(await teaching.locator('.qlm-prism-solid > span').count(),6);
  if(shots)await teaching.locator('.qlm-prism').screenshot({path:path.join(shots,'prism-'+width+'.png')});
  await page.goto(base+'#qb-lessons-'+course+'~lesson='+lesson);
  assert.match(await page.locator('[data-next-activity]').innerText(),/أدلة غير كافية|لنكتشف ما تعرفه/);
  const prepared=await page.evaluate(({course,lesson})=>{
    const scope=assessmentReadScope(1,'lesson='+lesson,course);
    renderActivity('simulation',course,1,'filtered',false,scope);
    startChallenge(course,'simulation',1,'filtered',scope);
    const original=assessmentScopedPool(scope,'simulation').find(q=>q.options?.length&&q.lessonId===lesson);
    const skipped=assessmentScopedPool({path:course,semester:1,lesson:'2-1'},'simulation').find(q=>q.options?.length);
    Object.assign(challengeState,{questions:[original,skipped],answers:[],i:0});
    drawChallenge();
    return original.answer===0?1:0;
  },{course,lesson});
  const focus=page.locator('#challengeBody [data-activity-focus]');
  await (width<1000?focus.tap():focus.click());
  assert.equal(await focus.getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('header.official').isVisible(),false);
  assert.equal(await page.locator('#nextChallenge').isVisible(),true);
  await focus.press('Escape');
  assert.equal(await focus.getAttribute('aria-pressed'),'false');
  const history=await page.evaluate(({course,wrong})=>{
    const original=challengeState.questions[0];
    submitElectronicExam(challengeState,[wrong,undefined]);
    const saved=qbStoredEvidence(course);
    const answered=saved.filter(q=>!q.empty);
    return {items:answered.map(q=>q.item),source:original.id,wrong:answered[0]?.correct===false,
      omissions:saved.filter(q=>q.empty).length,attempts:readAttempts().length};
  },{course,wrong:prepared});
  assert.deepEqual(history.items,[history.source]);
  assert(history.wrong&&history.attempts===1);
  assert.equal(history.omissions,1);
  await page.getByRole('heading',{name:'خطوتي القادمة'}).waitFor();
  assert.match(await page.locator('[data-next-activity]').innerText(),/تقدير المجموع والفرق/);
  if(shots)await page.locator('[data-next-activity]').screenshot({path:path.join(shots,'next-'+width+'.png')});
  const initial=await page.evaluate(course=>{
    const [row]=qbReviewRows(course);
    return {source:row.source,skill:row.skill,corrects:row.correctIds.length};
  },course);
  assert.deepEqual(initial,{source:history.source,skill:lesson,corrects:0});
  await page.goto(base+'#qb-mistakes-'+course+'~skill='+lesson);
  const card=page.locator('[data-review-skill="'+lesson+'"]');
  await card.waitFor();
  assert.match(await card.innerText(),/اختبار إلكتروني/);
  if(shots)await page.locator('.qb-review-states').screenshot({path:path.join(shots,'mistakes-'+width+'.png')});
  await page.reload();
  await card.waitFor();
  assert.equal(await page.locator('[data-review-skill]').count(),1);
  const recovery=await page.evaluate(({course,lesson})=>{
    const [entry]=qbReviewRows(course),root=qbRead('reviews',{});
    const item=qbReviewItems(course,entry).find(q=>q.options?.length);
    if(!item)return {equivalent:false};
    const key=course+'|'+lesson;
    qbRecord(course,item,item.answer,'review',entry.wrongDate+60000);
    const early=qbReviewRows(course)[0].correctIds.length;
    const due=Date.now()-60;
    root[key]={...entry,due};
    qbWrite('reviews',root);
    qbRecord(course,item,item.answer,'review',Date.now());
    const saved=qbReviewRows(course)[0];
    return {equivalent:true,early,corrects:saved.correctIds.length,resolved:saved.resolved};
  },{course,lesson});
  assert.deepEqual(recovery,{equivalent:true,early:0,corrects:1,resolved:false});
  const closed=await page.evaluate(course=>{
    for(let i=0;i<2;i++){
      const [entry]=qbReviewRows(course);
      const item=qbReviewItems(course,entry).find(q=>q.options?.length);
      if(!item)return null;
      qbRecord(course,item,item.answer,'review',entry.due+1000);
    }
    const [entry]=qbReviewRows(course);
    return {corrects:entry.correctIds.length,resolved:entry.resolved};
  },course);
  assert.deepEqual(closed,{corrects:3,resolved:true});
  await page.goto(base+'#qb-labs-timss4math~review=place');
  const lab=page.locator('#qabasLabReview');
  await lab.locator('[data-activity-focus]').click();
  assert.equal(await lab.locator('.q-lab-workspace').isVisible(),true);
  await lab.locator('[data-activity-focus]').click();
  await lab.locator('.q-lab-place-rack button[data-value="2"]').press('Enter');
  await lab.getByRole('button',{name:'مرحلة استنتج'}).click();
  await lab.locator('[data-verify] input').nth(1).check();
  await lab.locator('[data-verify] button').click();
  await lab.locator('[data-panel="4"]').waitFor();
  await lab.locator('[data-retry-start]').click();
  await lab.locator('[data-retry] input').first().check();
  await lab.locator('[data-retry] button').click();
  assert.match(await lab.locator('[data-lab-next] button').getAttribute('data-role-route'),/learn=1-1&phase=practice/);
  await lab.locator('[data-lab-next] button').click();
  await page.waitForURL(/learn=1-1&phase=practice/);
  await page.goto(base+'#qb-mistakes-timss4math');
  const labMistake=page.locator('[data-review-skill="1-1"]');
  await labMistake.waitFor();
  await page.reload();
  await labMistake.waitFor();
  const labAnswer=await page.evaluate(course=>qbMasteryRows(course).find(row=>row.item==='live-lab-check-place'),course);
  assert.equal(labAnswer.origin,'lab');
  assert.equal(labAnswer.correct,false);
  assert.equal(labAnswer.response,'٧٠');
  await page.goto(base+'#qb-map-'+course);
  const scores=page.locator('#qbMapRows .qperf-domain bdi');
  const before=await scores.allTextContents();
  await page.locator('[data-evidence-filter="review"]').click();
  assert.deepEqual(await scores.allTextContents(),before);
  assert.equal(await page.locator('#qbMapRows .qperf-unit article').count(),1);
  assert.match(await page.locator('[data-evidence-count]').innerText(),/١ من/);
  await page.locator('[data-evidence-filter="recorded"]').click();
  assert(await page.locator('#qbMapRows .qperf-unit article').count()>=1);
  await page.locator('[data-evidence-filter=""]').click();
  assert.equal(await page.locator('[data-evidence-count]').textContent(),'');
  if(shots)await page.locator('#qbMapRows').screenshot({path:path.join(shots,'evidence-map-'+width+'.png')});
  const planned=await page.evaluate(course=>{
    const past=Date.now()-2*qbDay;
    const eligible=q=>q.options?.length>1&&Number.isInteger(q.answer)&&!q.answerRule&&!assessmentCompound(q);
    for(const list of Map.groupBy(qbCatalog(course).filter(eligible),qbSkill).values()){
      if(list.length<3)continue;
      const source=list[0];
      qbRecord(course,source,(source.answer+1)%source.options.length,'guided',past);
      if(qbReviewRows(course).filter(row=>!row.resolved&&row.due<=Date.now()).length>=3)break;
    }
    return qbReviewSessionPlan(course,qbReviewRows(course),qbMasteryBook(course),Date.now()).map(q=>q.id);
  },course);
  assert(planned.length>=2&&planned.length<=3);
  await page.goto(base+'#qb-mistakes-'+course);
  await page.locator('[data-review-session-start]').click();
  for(const [index,id] of planned.entries()){
    assert.equal(await page.locator('#qbStudy').getAttribute('data-question'),id);
    const answer=await page.evaluate(()=>qbStudy.q.answer);
    await page.locator('#qbStudy button.qb-choice-card').nth(answer).click();
    await page.locator('#qbSubmitStudy').click();
    assert.match(await page.locator('#qbStudyFeedback').innerText(),/أحسنت/);
    assert.match(await page.locator('#qbStudyFeedback img').getAttribute('src'),/explore\.webp$/);
    if(index===0&&shots)await page.locator('#qbStudy').screenshot({path:path.join(shots,'short-review-'+width+'.png')});
    await page.locator('#qbStudy').getByRole('button',{name:index===planned.length-1?'إنهاء المراجعة':'السؤال التالي'}).click();
  }
  assert.equal(await page.locator('[data-review-session-done]').textContent(),'أتممت جلسة المراجعة.');
  const completed=await page.evaluate(course=>qbReviewRows(course).flatMap(row=>row.correctIds),course);
  assert(planned.every(id=>completed.includes(id)));
  if(width===390){
    for(const course of ['timss4math','timss4science','timss8math','timss8science']){
      const {domain,route}=await page.evaluate(path=>{
        const [q]=assessmentScopedPool({path,semester:0},'simulation').filter(q=>q.contentDomain||q.domain);
        const domain=q.contentDomain||q.domain;
        return {domain,route:assessmentBankEntry(assessmentScopeBankRoute({path,semester:0,domain}),'simulation')};
      },course);
      await page.goto(base+'#'+route);
      const field=page.locator('.assessment-bank [data-assessment-filter=domain]');
      await field.waitFor({state:'attached'});
      assert.equal(await field.inputValue(),domain);
    }
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await context.close();
  console.log(width+' '+theme+' · plan, map, estimation, prism, focus, exam and lab errors, skips and 3-step review passed');
 }
 }finally{await browser.close();server.closeAllConnections();server.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1});
