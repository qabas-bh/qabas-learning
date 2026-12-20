const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),mount='/qabas-learning/',out=process.env.QABAS_PHASE4_SHOTS;
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',
  webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',pdf:'application/pdf',webmanifest:'application/manifest+json'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(!pathname.startsWith(mount))return res.writeHead(404).end();
  const file=path.resolve(root,decodeURIComponent(pathname.slice(mount.length))||'index.html');
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file).slice(1)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
const shot=async(locator,name)=>{if(out)await locator.screenshot({path:path.join(out,name+'.png')});};
const arabic=v=>String(v).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)]).replace(/\./g,'٫');
async function context(browser,width,height,theme='light',role='student',workers='block'){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<781,colorScheme:theme,serviceWorkers:workers,acceptDownloads:true});
  await ctx.addInitScript(({role,theme})=>{if(!localStorage.getItem('qabas-roles-v1'))localStorage.setItem('qabas-roles-v1',JSON.stringify({role}));localStorage.setItem('qabas-appearance',theme);},{role,theme});
  const page=await ctx.newPage(),errors=[];page.setDefaultNavigationTimeout(90000);page.setDefaultTimeout(35000);page.on('pageerror',e=>errors.push(e.message));
  return {ctx,page,errors};
}
async function itemData(page){
  return page.evaluate(()=>Object.keys(qbCurricula).flatMap(path=>digitalQuestions(path).map(q=>{
    const c=assessmentCompound(q);
    const answers=c.parts.map(part=>part.drawing?part.drawing.solutions[0].map(segment=>segment.map(p=>p.join(',')).join(':')).join(';'):
      part.digital?.kind==='order'?part.answerRule.slice(1).join('،'):String(part.number??part.key));
    const correct=gradeAssessmentParts(q,answers),empty=gradeAssessmentParts(q,[]);
    const partial=gradeAssessmentParts(q,answers.map((value,i)=>i===0?'':value));
    const scope={path,semester:q.semester,chapter:String(q.chapterId),lesson:q.lessonId,type:'digital',count:1};
    const eligible=assessmentScopedPool(scope,'simulation').some(candidate=>candidate.id===q.id)&&
      assessmentScopedPool(scope,'worksheet').some(candidate=>candidate.id===q.id)&&qbLearningPath(path,q.lessonId).items.some(candidate=>candidate.id===q.id)&&
      assessmentSkillsPool(scope,'practice').some(candidate=>candidate.id===q.id)&&!assessmentSkillsPool(scope,'games').some(candidate=>candidate.id===q.id);
    const report=diagItem(q,answers,0);
    const paper=document.createElement('template');paper.innerHTML=printWorksheetQuestion(q,0,false)+printWorksheetQuestion(q,0,true);
    const paperValid=!paper.content.querySelector('input,select,button,[data-digital-widget]')&&paper.content.querySelectorAll('[data-question]').length===2;
    return {path,id:q.id,prompt:q.prompt,semester:q.semester,lesson:q.lessonId,chapter:q.chapterId,route:assessmentScopeBankRoute(scope),scopeKey:assessmentScopeKey(scope),
      parts:c.parts,chart:c.chart,chartPair:c.chartPair,answers,source:QabasQuestionSources.classify(q),eligible,paperValid,
      correct:{status:correct.status,points:correct.points,max:correct.max},empty:empty.status,partial:{status:partial.status,points:partial.points},report:{status:report.status,points:report.points,max:report.max,type:report.questionType}};
  })));
}
async function selectChart(page,figure,part,chart,value,drag=false){
  const graphic=figure.locator('svg');await graphic.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const coord=async(v)=>graphic.evaluate((svg,{index,count,maximum,value})=>{const m=svg.getScreenCTM();const {top,bottom}=JSON.parse(svg.closest('[data-digital-chart]').dataset.digitalChart);const p=new DOMPoint(66+465*(index+.5)/count,bottom-(bottom-top)*value/maximum).matrixTransform(m);return {x:p.x,y:p.y};},{index:part.chartIndex,count:chart.labels.length,maximum:chart.maximum,value:Number(v)});
  const target=await coord(value);
  if(drag){const start=await coord(Math.max(1,Number(value)-1));await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(target.x,target.y,{steps:4});await page.mouse.up();}
  else if(page.viewportSize().width<781)await page.touchscreen.tap(target.x,target.y);else await page.mouse.click(target.x,target.y);
}
async function enter(page,area,item,answers=item.answers,{pointer=true}={}){
  const fields=area.locator('[data-assessment-part]');
  for(let i=0;i<item.parts.length;i++){
    const part=item.parts[i],value=answers[i],field=fields.nth(i);
    const nav=area.locator(`[data-digital-part-index="${i}"]`);if(await nav.count()&&!(await field.isVisible()))await nav.click();
    if(!value)continue;
    if(part.chartIndex!==undefined){
      const control=field.locator('[data-assessment-chart-input]');
      if(pointer)await selectChart(page,area.locator('[data-digital-chart]'),part,item.chart,value,i===0&&item.id.includes('adjust-column'));
      else await control.selectOption(arabic(value));
      assert.equal(await control.inputValue(),arabic(value),item.id);
    }else if(part.digital?.kind==='order'){
      for(const step of value.split('،'))await field.locator(`[data-digital-step="${step}"]`).click();
      assert.equal(await field.locator('[data-digital-response]').inputValue(),value);
    }else if(part.digital){
      const select=field.locator('[data-digital-select]');
      if(pointer&&part.digital.kind==='scale'){
        const graphic=field.locator('svg');await graphic.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        const mark=await graphic.evaluate((svg,{spec,value})=>{
          const i=spec.values.indexOf(value),rad=Number(value)*Math.PI/180;
          const x=spec.angle!==undefined?180+132*Math.cos(rad):24+312*i/(spec.values.length-1);
          const y=spec.angle!==undefined?156-132*Math.sin(rad):spec.ruler?65:46;
          const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());return {x:p.x,y:p.y};
        },{spec:part.digital,value});
        if(page.viewportSize().width<781)await page.touchscreen.tap(mark.x,mark.y);else await page.mouse.click(mark.x,mark.y);
      }else if(pointer&&['axis','region'].includes(part.digital.kind)){
        const graphic=field.locator('svg');await graphic.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        const mark=await graphic.evaluate((svg,{kind,value})=>{
          const coords=kind==='axis'?({'رأسي':[180,42],'أفقي':[80,80],'قطري':[110,52]})[value]:({'أ':[132,43],'ب':[228,43],'ج':[132,105],'د':[228,105]})[value];
          const p=new DOMPoint(...coords).matrixTransform(svg.getScreenCTM());return {x:p.x,y:p.y};
        },{kind:part.digital.kind,value});
        if(page.viewportSize().width<781)await page.touchscreen.tap(mark.x,mark.y);else await page.mouse.click(mark.x,mark.y);
      }else await select.selectOption(value);
      assert.equal(await field.locator('[data-digital-response]').inputValue(),value,item.id);
    }else if(part.drawing){
      for(const segment of part.drawing.solutions[0])for(const point of segment)
        await field.locator(`[data-drawing-point="${point.join(',')}"]`).click();
      const actual=await field.locator('[data-drawing-response]').inputValue();
      assert(await page.evaluate(({part,actual})=>gradeAssessmentDrawing(part,actual),{part,actual}),item.id);
    }else if(part.options){
      if(item.chartPair&&i===0){await area.locator(`[data-digital-chart-choice="${value}"]`).click();}
      else await field.locator('label.qb-choice-card').filter({has:page.locator('input[value="'+value+'"]')}).click();
      assert.equal(await field.locator('input:checked').inputValue(),value);
    }else await field.locator('input[type=text],textarea').fill(value);
    if(out&&item.id==='qabas-digital-s8-solution'&&page.viewportSize().width===390)await shot(area,'solution-part-'+(i+1));
  }
}
async function openBank(page,base,item){
  await page.goto(base+'#'+item.route,{waitUntil:'domcontentloaded'});const card=page.locator(`[data-bank-question="${item.id}"]`);
  await card.waitFor({state:'attached'});if(await card.getAttribute('open')===null)await card.locator(':scope > summary').click();
  await card.locator('[data-assessment-part]').first().waitFor();return card;
}
async function learning(browser,base,items){
  const {ctx,page,errors}=await context(browser,390,844);
  try{
    const item=items.find(q=>q.id==='qabas-digital-m4-reading-teams');
    await page.goto(base+'#qb-lessons-timss4math~lesson=3-5&tool=solve',{waitUntil:'domcontentloaded'});
    await page.locator('#qbJourney').waitFor();
    await page.locator('[data-lesson-step-target="4"]').click();
    await page.evaluate(id=>qbRenderStudy('timss4math',qbQuestion('timss4math',id),'guided'),item.id);
    const area=page.locator('#qbStudy');await enter(page,area,item,['5'],{pointer:false});
    await area.getByRole('button',{name:'تأكيد الإجابة'}).click();
    assert.match(await area.locator('#qbStudyFeedback').innerText(),/بين أي فريقين يقع المركز الثالث/);
    assert.equal(await page.evaluate(()=>qbStoredEvidence('timss4math').filter(row=>row.item==='qabas-digital-m4-reading-teams').length),1);
    await page.goto(base+'#qabas-guide',{waitUntil:'domcontentloaded'});
    const resume=page.locator('#qabasGuideNext [data-next-activity="lesson-resume"]');await resume.waitFor();
    await resume.getByRole('button',{name:'متابعة الدرس'}).click();await area.locator('[data-assessment-chart-input]').waitFor();
    assert.equal(await area.locator('[data-assessment-chart-input]').inputValue(),'٥');
    await enter(page,area,item,['6'],{pointer:false});await area.getByRole('button',{name:'تأكيد الإجابة'}).click();
    assert.match(await area.locator('#qbStudyFeedback').innerText(),/١ من ١/);
    assert.equal(await page.evaluate(()=>qbStoredEvidence('timss4math').filter(row=>row.item==='qabas-digital-m4-reading-teams').length),1);
    const diagnostic=await page.evaluate(()=>{
      const scope={path:'timss4math',skills:['3-5'],per:8,origin:'practice'};
      const result=QabasDiagnostics.prepare(scope,'simulation');
      return {ready:result.ready,digital:result.questions.some(q=>q.digitalItem),route:QabasDiagnostics.route(scope.path,scope.skills,'run',scope)};
    });
    assert(diagnostic.ready&&diagnostic.digital);await page.goto(base+'#'+diagnostic.route,{waitUntil:'domcontentloaded'});
    await page.locator('#challengeBody .challenge-counter').waitFor();
    assert(await page.evaluate(()=>challengeState.kind==='skills'&&challengeState.questions.some(q=>q.digitalItem)));
    assert.deepEqual(errors,[]);console.log('LEARNING: first wrong hint, saved response, resume, independent grading and skill diagnostic selection passed');
  }finally{await ctx.close();}
}
async function bankMatrix(browser,base,items,width,height,theme,all=false){
  const {ctx,page,errors}=await context(browser,width,height,theme);
  const samples=all?items:items.filter(q=>['qabas-digital-m4-reading-teams','qabas-digital-m4-fraction-line','qabas-digital-m4-ruler','qabas-digital-m8-angle','qabas-digital-m4-complete-rectangle','qabas-digital-s4-order-water','qabas-digital-s8-solution'].includes(q.id));
  try{
    for(const item of samples){
      const card=await openBank(page,base,item);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,item.id);
      assert.equal(await card.getByRole('button',{name:'تأكيد الإجابة'}).count(),1);
      if(item.id==='qabas-digital-m4-reading-teams'&&all){await enter(page,card,item,['5']);await card.getByRole('button',{name:'تأكيد الإجابة'}).click();assert.match(await card.locator('[data-open-feedback]').innerText(),/بين أي فريقين يقع المركز الثالث/);assert(!/٦ نقاط/.test(await card.locator('[data-open-feedback]').innerText()));}
      if(item.id==='qabas-digital-s8-solution'&&all){
        await card.locator('[data-digital-select]:visible').selectOption('400');await card.getByRole('button',{name:'تأكيد الإجابة'}).click();
        assert.equal(await card.locator('[data-open-feedback]').innerText(),'');
        assert.equal(await card.locator('[data-digital-part-index="1"]').getAttribute('aria-current'),'step');
      }
      if(item.id==='qabas-digital-m4-fraction-line'&&width===1363){
        const select=card.locator('[data-digital-select]');await select.focus();await select.press('ArrowDown');
        assert.equal(await card.locator('[data-digital-response]').inputValue(),'0');await select.press('Tab');
      }
      await enter(page,card,item);
      if(item.id==='qabas-digital-s8-solution')await page.waitForFunction(()=>/١٠ غ\/لتر/.test(document.querySelector('[data-bank-question="qabas-digital-s8-solution"] [data-digital-observation]')?.textContent));
      await card.getByRole('button',{name:'تأكيد الإجابة'}).click();
      const feedback=card.locator('[data-open-feedback]');assert.match(await feedback.innerText(),new RegExp('مجموع نقاط السؤال.*'+arabic(item.parts.length)+' من '+arabic(item.parts.length)),item.id);
      if(out)await shot(card,`${item.id}-${width}-${theme}`);
    }
    assert.deepEqual(errors,[]);console.log(`BANK ${width} ${theme}: ${samples.length} real item controls, confirmation and grading passed`);
  }finally{await ctx.close();}
}
async function simulation(browser,base,items){
  const {ctx,page,errors}=await context(browser,390,844);
  try{
    await page.goto(base+'#simulation-timss4math-s1~chapter=3&lesson=3-5&type=digital&count=3');
    const body=page.locator('#challengeBody');await body.locator('[data-assessment-part]').first().waitFor();
    const ids=await page.evaluate(()=>challengeState.questions.map(q=>q.id));assert.equal(ids.length,3);assert.equal(new Set(ids).size,3);assert(ids.every(id=>id.startsWith('qabas-digital-')));
    const questions=ids.map(id=>items.find(q=>q.id===id));
    const responses=questions.map(item=>item.id.endsWith('build-bars')?['0',...item.answers.slice(1)]:item.answers);
    const first=questions[0];await enter(page,body,first,responses[0],{pointer:false});await body.getByRole('button',{name:'تأكيد الإجابة'}).click();
    assert.equal(await body.locator('#challengeFeedback').innerText(),'');
    const second=questions[1];await enter(page,body,second,responses[1],{pointer:false});
    await page.reload();await body.getByRole('button',{name:'استئناف',exact:true}).click();
    assert.equal(await page.evaluate(()=>challengeState.i),1);
    assert.deepEqual(await page.evaluate(()=>math4Entered(document.getElementById('challengeBody'))),responses[1].map(arabic));
    await body.getByRole('button',{name:'السؤال السابق'}).click();
    assert.deepEqual(await page.evaluate(()=>math4Entered(document.getElementById('challengeBody'))),responses[0].map(arabic));
    await body.getByRole('button',{name:'تأكيد الإجابة'}).click();await body.getByRole('button',{name:'تأكيد الإجابة'}).click();
    const third=questions[2];await enter(page,body,third,responses[2],{pointer:false});
    await body.getByRole('button',{name:'تسليم الاختبار',exact:true}).click();
    await page.locator('.qabas-action-dialog[open] [data-accept]').click();await body.locator('.result-report').waitFor();
    const report=await page.evaluate(()=>({points:challengeState.evaluations.map(r=>r.points),max:challengeState.evaluations.map(r=>r.max),stored:readAttempts().length,evidence:qbStoredEvidence('timss4math').filter(r=>r.item.startsWith('qabas-digital-'))}));
    assert.deepEqual(report.points,report.max.map((max,i)=>max-(ids[i].endsWith('build-bars')?1:0)));assert(report.stored>0&&report.evidence.length>=3);await shot(body,'digital-exam-result');
    assert(await page.evaluate(()=>qbReviewRows('timss4math').some(row=>row.skill==='3-5')));
    const imported=await page.evaluate(async()=>{
      const attempt=QabasReportExport.assessment(challengeState,challengeState.evaluations,'اختبار تجريبي');
      const encoded=await QabasReportTransfer.encode({attempts:[attempt]},{name:'طالب تجريبي',section:'٤ أ'});
      const report=QabasReportTransfer.decode(encoded);
      const classView=QabasClassProgress.learner([{id:'fixture',attempt:report.attempts[0]}],(path,id,activity,key)=>qbImportedQuestion(path,id,null,activity,key),QabasMastery);
      return {items:report.attempts[0].items.length,observed:classView.observed.length,points:classView.observed.reduce((sum,item)=>sum+item.points,0),
        type:classView.observed[0]?.type,partial:report.attempts[0].items.some(item=>item.status==='partial')};
    });
    assert.equal(imported.items,3);assert.equal(imported.observed,3);assert.equal(imported.points,report.points.reduce((a,b)=>a+b,0));assert(imported.partial);assert.equal(imported.type,'سؤال تفاعلي');
    await page.evaluate(()=>QabasRoleUI.choose());await page.locator('[data-role-pick="parent"]').click();
    await page.goto(base+'#progress~family-timss4math');await page.locator('#detailView.active').waitFor();
    assert.equal(await page.evaluate(()=>QabasRoles.role),'parent');
    assert(await page.evaluate(()=>[...qbMasteryBook('timss4math',QabasProgress.family().collect().data).values()].flat().some(row=>row.item.startsWith('qabas-digital-'))));
    await page.getByRole('tab',{name:'التقارير',exact:true}).click();
    await page.locator('#qabasFamilyReports').waitFor();
    await shot(page.locator('#detailView'),'digital-parent-report');
    assert.deepEqual(errors,[]);console.log('SIMULATION: filtered selection, no hints, draft resume, previous, submission, partial scores, review, parent report and imported teacher evidence passed');
  }finally{await ctx.close();}
}
async function paper(browser,base,items){
  const {ctx,page,errors}=await context(browser,1024,768,'light','teacher');
  try{
    const examples=items.filter(q=>['qabas-digital-m4-reading-teams','qabas-digital-m4-ruler','qabas-digital-m4-complete-rectangle','qabas-digital-m8-angle','qabas-digital-s4-order-water','qabas-digital-s8-solution'].includes(q.id));
    await page.goto(base+'#qabas-guide');await page.locator('#qabasGuideCards .home-card').first().waitFor();
    for(const item of examples){
      const params=new URLSearchParams(item.scopeKey);params.set('search',item.prompt.slice(0,38));params.set('count','1');
      await page.goto(base+'#worksheet-'+item.path+'-s'+item.semester+'~'+params);
      const student=page.locator('.worksheet-page [data-question="'+item.id+'"]');await student.waitFor();
      await page.locator('.worksheet-key > summary').click();
      const paper=page.locator('#detailView .worksheet-questions');assert.equal(await paper.count(),2);
      assert.equal(await paper.locator('[data-digital-widget],input,select,button').count(),0);
      await shot(page.locator('#detailView'),`paper-${item.id}`);
      if(out&&['qabas-digital-m4-ruler','qabas-digital-m4-reading-teams','qabas-digital-m8-angle'].includes(item.id)){
        await page.getByRole('button',{name:'تنزيل PDF',exact:true}).click();const download=page.waitForEvent('download');
        await page.locator('.qdoc-dialog [type=submit]').click();const file=await download;
        await file.saveAs(path.join(out,`paper-${item.id}.pdf`));assert.equal(fs.readFileSync(await file.path()).subarray(0,5).toString(),'%PDF-');
      }
    }
    assert.deepEqual(errors,[]);console.log('PAPER: six digital families, static response areas and answer keys generated and printed');
  }finally{await ctx.close();}
}
async function offline(browser,base){
  const {ctx,page,errors}=await context(browser,390,844,'light','student','allow');
  try{await page.goto(base+'?source=app#qabas-guide');await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:120000});assert((await page.evaluate(()=>caches.keys())).some(key=>key.endsWith(fs.readFileSync(path.join(root,'service-worker.js'),'utf8').match(/const version='([^']+)'/)[1])));const items=await itemData(page);await ctx.setOffline(true);const item=items.find(q=>q.id==='qabas-digital-s8-solution');const card=await openBank(page,base,item);await enter(page,card,item);await card.getByRole('button',{name:'تأكيد الإجابة'}).click();assert.match(await card.locator('[data-open-feedback]').innerText(),/٣ من ٣/);assert.deepEqual(errors,[]);console.log('OFFLINE: new cached scripts and reused lab model answer successfully without connection');}finally{await ctx.close();}
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+mount;
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME||undefined});
  try{
    const {ctx,page}=await context(browser,1363,936);await page.goto(base+'#qabas-guide');await page.locator('#qabasGuideCards .home-card').first().waitFor();
    const items=await itemData(page);assert(items.length>=24);
    for(const q of items){assert(q.eligible&&q.source==='practice'&&q.paperValid,q.id);assert.deepEqual(q.correct,{status:'correct',points:q.parts.length,max:q.parts.length},q.id);assert.equal(q.empty,'empty',q.id);if(q.parts.length>1)assert.deepEqual(q.partial,{status:'partial',points:q.parts.length-1},q.id);assert.equal(q.report.type,'سؤال تفاعلي');}
    assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(QabasMastery.framework).map(([path,row])=>[path,row.cognitive]))),
      {timss4math:[40,40,20],timss4science:[35,40,25],timss8math:[35,40,25],timss8science:[35,35,30]});
    assert.equal(new Set(items.map(q=>q.id)).size,items.length);console.log('CATALOG: '+items.length+' items; curriculum, source, exact full/partial/empty grading, diagnostics, report and game exclusion');await ctx.close();
    if(!process.env.QABAS_PHASE4_ONLY_FLOW){
      if(!process.env.QABAS_PHASE4_ONLY_DESKTOP){await bankMatrix(browser,base,items,390,844,'light',true);await bankMatrix(browser,base,items,320,568,'dark');await bankMatrix(browser,base,items,768,1024,'dark');}
      await bankMatrix(browser,base,items,1363,936,'light');
    }
    if(!process.env.QABAS_PHASE4_ONLY_MATRIX){await simulation(browser,base,items);await learning(browser,base,items);await paper(browser,base,items);await offline(browser,base);}
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
