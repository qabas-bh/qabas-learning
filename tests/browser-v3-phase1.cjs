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
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+scope;
 const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
  for(const [width,height,theme] of [[390,844,'light'],[820,1180,'dark'],[1366,768,'light']]){
   const context=await browser.newContext({viewport:{width,height},colorScheme:theme,serviceWorkers:'block'});
   await context.addInitScript(theme=>{
    localStorage.setItem('qabas-roles-v1',JSON.stringify({role:'student'}));
    localStorage.setItem('qabas-appearance',theme);
   },theme);
   const page=await context.newPage();
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'#qb-lessons-timss4math~lesson=3-5&tool=watch');
   await page.locator('.qvl-focus-launch').click();
   const dots=page.locator('.qvl-focus-nav .qvl-progress button'),next=page.locator('.qvl-focus-nav [data-qvl-action=next]');
   await dots.last().click();await next.click();
   const quiz=page.locator('.qvl-focus-scroll>.qvl-check'),answers=quiz.locator('.qvl-answers button');
   assert.equal(await quiz.locator('.qvl-check-visual svg').count(),1);
   assert.equal(await quiz.locator('[data-qvl-focus]').count(),0);
   assert.equal(await quiz.locator('[data-qvl-action=retry]').isVisible(),false);
   assert.match(await quiz.locator('.qvl-check-visual').textContent(),/خيالية/);
   assert.doesNotMatch(await quiz.locator('.qvl-check-visual').textContent(),/=/);
   await answers.nth(2).click();
   assert.match(await quiz.locator('.qvl-feedback').textContent(),/المجموع أم عن الفرق/);
   await answers.nth(0).click();
   assert.match(await quiz.locator('.qvl-feedback').textContent(),/ارتفاعي العمودين/);
   assert.equal(await quiz.locator('[data-qvl-action=retry]').isVisible(),true);
   if(process.env.QABAS_PHASE_SHOTS)await page.screenshot({path:path.join(process.env.QABAS_PHASE_SHOTS,'feedback-'+width+'.png')});
   await page.locator('.qvl-focus-exit').click();
   const saved=await page.evaluate(()=>qbLessonResume());
   assert.equal(saved.tool,'watch');assert.equal(saved.visual.checking,true);
   await page.goto(base+'#qabas-guide');
   const resume=page.getByRole('button',{name:'متابعة الدرس',exact:true});
   await resume.click();
   await quiz.waitFor({state:'visible'});
   assert.equal(await answers.nth(0).getAttribute('data-qvl-answer'),'wrong');
   await answers.nth(1).click();
   assert.equal(await answers.nth(1).getAttribute('data-qvl-answer'),'correct');
   await page.reload();await quiz.waitFor({state:'visible'});
   assert.equal(await answers.nth(1).getAttribute('data-qvl-answer'),'correct');
   await page.locator('.qvl-focus-exit').click();
   await page.evaluate(()=>{
    QabasPdfName.saveProfile({name:'طالب تجريبي ألف',section:'٤/١'});
    qbSaveLessonResume({path:'timss4math',skill:'3-5',tool:'watch',step:2});
    QabasPdfName.saveProfile({name:'طالب تجريبي باء',section:'٤/١'});
   });
   assert.equal(await page.evaluate(()=>qbLessonResume()),null);
   await page.evaluate(()=>QabasPdfName.saveProfile({name:'طالب تجريبي ألف',section:'٤/١'}));
   assert.equal(await page.evaluate(()=>qbLessonResume().step),2);
   await page.evaluate(()=>QabasPdfName.saveProfile({}));
   assert.equal(await page.evaluate(()=>qbLessonResume().visual.chosen),1);
   await page.goto(base+'#qb-labs-timss8science~review=solution');
   const lab=page.locator('#qabasLabReview'),go=lab.locator('[data-go="2"]');
   await go.waitFor();assert.equal(await go.isDisabled(),true);
   await lab.getByRole('button',{name:'زد ١٠٠ مل',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('[data-log]')?.children.length>=2);
   assert.equal(await go.isDisabled(),true);
   assert.match(await lab.locator('[data-evidence-guidance]').textContent(),/ضعف الحجم/);
   if(process.env.QABAS_PHASE_SHOTS)await page.screenshot({path:path.join(process.env.QABAS_PHASE_SHOTS,'lab-insufficient-'+width+'.png')});
   await lab.getByRole('button',{name:'زد ١٠٠ مل',exact:true}).click();
   await page.waitForFunction(()=>!document.querySelector('[data-go="2"]')?.disabled);
   await go.click();
   assert.match(await lab.locator('[data-verify] legend').textContent(),/٢٠٠ مل إلى ٤٠٠ مل/);
   assert.match(await lab.locator('[data-verify] legend').textContent(),/٤ غ/);
   if(process.env.QABAS_PHASE_SHOTS)await page.screenshot({path:path.join(process.env.QABAS_PHASE_SHOTS,'lab-conclusion-'+width+'.png')});
   await lab.locator('[data-verify] .q-lab-choice').first().click();
   await lab.locator('[data-verify] button[type=submit]').click();
   assert.match(await lab.locator('[data-learning-result]').textContent(),/أحسنت/);
   const reportAudit=await page.evaluate(async()=>{
    const row=qbRead('lab-history',[]).find(row=>row.lab==='solution');
    const {createLabReport}=await import('./labs/report.mjs');
    const normalized=QabasProgress.collect().data.labHistory.find(row=>row.lab==='solution');
    const report=createLabReport('solution',row.report,'full').source.textContent;
    return {version:row.report.evidenceVersion,normalized:normalized.report.evidenceVersion,
      evidence:qbLabAssessmentRows('timss8science',[row])[0]?.item,report};
   });
   assert.equal(reportAudit.version,1);assert.equal(reportAudit.normalized,1);
   assert.equal(reportAudit.evidence,'live-lab-check-solution-comparison');
   assert.match(reportAudit.report,/٢٠٠ مل إلى ٤٠٠ مل/);
   await page.goto(base+'#progress');
   const reports=page.getByRole('tab',{name:'تقاريري',exact:true});
   await reports.waitFor();
   const celebration=page.locator('.qprofile-dialog[open]');
   if(await celebration.isVisible())await celebration.getByRole('button',{name:'واصل رحلتك'}).click();
   await reports.click();
   await page.getByText('إنجازات المختبرات',{exact:true}).waitFor();
   await page.goto(base+'#qb-lessons-timss4math~lesson=3-5&tool=solve');
   await page.locator('[data-lesson-step-target="4"]').click();
   await page.locator('[data-companion-study="guided"]').click();
   const guided=page.locator('#qbStudy button.qb-choice-card');
   await guided.first().waitFor();
   let correct=await page.evaluate(()=>qbStudy.q.answer);
   const beforeGuided=await page.evaluate(()=>qbStoredEvidence().filter(row=>row.origin==='guided'&&row.item===qbStudy.q.id).length);
   await guided.nth((correct+1)%await guided.count()).click();
   await page.locator('#qbSubmitStudy').click();
   assert.match(await page.locator('#qbStudyFeedback').textContent(),/حاول مرة أخرى/);
   assert.equal(await guided.nth(correct).isDisabled(),false);
   assert.equal(await page.evaluate(()=>qbStoredEvidence().filter(row=>row.origin==='guided'&&row.item===qbStudy.q.id).length),beforeGuided+1);
   await page.reload();
   await guided.first().waitFor();
   assert.equal(await page.evaluate(()=>qbStudy.firstAttemptRecorded),true);
   correct=await page.evaluate(()=>qbStudy.q.answer);
   await guided.nth(correct).click();
   await page.locator('#qbSubmitStudy').click();
   assert.equal(await page.evaluate(()=>qbStudy.done),true);
   assert.equal(await page.evaluate(()=>qbStoredEvidence().filter(row=>row.origin==='guided'&&row.item===qbStudy.q.id).length),beforeGuided+1);
   await page.goto(base+'#simulation-timss4science~term=1&count=5');
   const examChoices=page.locator('#challengeBody button.qb-choice-card');
   await page.locator('#challengeBody .challenge-counter').waitFor();
   for(let i=0;i<4&&!await examChoices.count();i++){await page.getByRole('button',{name:'تخطَّ السؤال',exact:true}).click();}
   assert.ok(await examChoices.count(),'simulation needs a choice item');
   await examChoices.first().click();
   assert.equal((await page.locator('#challengeFeedback').textContent()).trim(),'');
   assert.deepEqual(errors,[]);
   console.log('quiz, tailored hints, resume and concentration evidence verified at '+width+' '+theme);
   await context.close();
  }
 }finally{await browser.close();server.close();}
}
run().catch(error=>{console.error(error);process.exit(1)});
