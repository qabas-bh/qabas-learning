const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),mount='/qabas-learning/';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.wasm':'application/wasm','.pdf':'application/pdf'};
const server=http.createServer((request,response)=>{
  const pathname=new URL(request.url,'http://localhost').pathname;
  const file=path.resolve(root,decodeURIComponent(pathname.slice(mount.length))||'index.html');
  if(!pathname.startsWith(mount)||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return response.writeHead(404).end();
  response.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(response);
});
const sizes=[[320,720],[360,800],[390,844],[412,915],[768,1024],[1024,768],[1363,936],[1440,900],[844,390]];
const out=process.env.QABAS_PHASE5_SHOTS;
async function shot(page,name){if(out)await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});}
async function seed(page){
  return page.evaluate(()=>{
    const path='timss4math',groups=new Map();
    for(const q of qbCatalog(path).filter(q=>q.options?.length>1&&Number.isInteger(q.answer))){
      const skill=QabasMastery.skill(q),items=groups.get(skill)||[];
      if(!items.some(item=>QabasMastery.aliases(item).some(alias=>QabasMastery.aliases(q).includes(alias))))items.push(q);
      groups.set(skill,items);
    }
    const candidates=[...groups].filter(([,items])=>items.length>=QabasMastery.minimum+1);
    const [,strong]=candidates[0], [weakKey,weak]=candidates[1];
    const now=Date.now();
    for(const q of strong.slice(0,QabasMastery.minimum))qbRecord(path,q,q.answer,'independent',now);
    for(const q of weak.slice(0,2))qbRecord(path,q,(q.answer+1)%q.options.length,'independent',now);
    const blank=weak[2];qbRecord(path,blank,undefined,'short',now,false,diagItem(blank,undefined,0));
    const stored=qbStoredEvidence(path),row=stored.find(item=>item.item===blank.id&&item.empty);
    const exported=QabasReportExport.saved({id:path,mode:'simulation',date:now,score:0,total:1},[row]);
    return {strength:strong[0].skill,weak:weak[0].skill,weakKey,blank:exported.items[0].status,count:stored.length};
  });
}
async function context(browser,width,height,theme,role){
  const ctx=await browser.newContext({viewport:{width,height},colorScheme:theme,serviceWorkers:'block',hasTouch:width<800});
  await ctx.addInitScript(({theme,role})=>{if(!localStorage.getItem('qabas-roles-v1'))localStorage.setItem('qabas-roles-v1',JSON.stringify({role}));localStorage.setItem('qabas-appearance',theme);},{theme,role});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  return {ctx,page,errors};
}
async function go(page,base,hash,selector){await page.goto(base+'#'+hash,{waitUntil:'domcontentloaded'});await page.locator(selector).first().waitFor();}
async function noOverflow(page){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,page.url());}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+mount;
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
  try{
    const viewports=process.env.QABAS_PHASE5_TEACHER_ONLY?[]:sizes.filter(([width])=>!process.env.QABAS_PHASE5_DESKTOP_ONLY||width>=1024);
    for(const [width,height] of viewports){
      for(const theme of ['light','dark']){
        const {ctx,page,errors}=await context(browser,width,height,theme,'student');
        try{
          await go(page,base,'qabas-guide','#qabasGuideCards .home-card');await noOverflow(page);
          await go(page,base,'progress','.qprofile');await noOverflow(page);
          assert.equal(await page.locator('#qprofile-panel-0 .qprofile-stats:visible').count(),0);
          assert.equal(await page.locator('#qprofile-panel-0 [data-next-activity]').count(),1);
          const fixture=await seed(page);assert.equal(fixture.blank,'empty');
          await page.reload();await page.locator('.qprofile-learning').waitFor();await noOverflow(page);
          const summary=page.locator('.qprofile-learning');assert.match(await summary.innerText(),/إجابات مستقلة/);
          assert.equal(await summary.getByRole('link',{name:'خريطة أدائي'}).count(),1);
          assert.equal(await page.locator('#qprofile-panel-0 [data-next-activity]').count(),1);
          assert.equal(await page.locator('#qprofile-panel-0 [data-next-activity] details').count(),0);
          if([390,1363].includes(width))await shot(page,'student-profile-'+width+'-'+theme);
          await page.getByRole('tab',{name:'رحلة تقدّمي',exact:true}).click();await noOverflow(page);
          await page.locator('#qprofile-panel-1 .qprofile-stat-details summary').click();
          assert.equal(await page.locator('#qprofile-panel-1 .qprofile-stats:visible').count(),1);
          await page.getByRole('tab',{name:'رحلة تقدّمي',exact:true}).press('Home');assert.equal(await page.getByRole('tab',{name:'نظرة عامة'}).getAttribute('aria-selected'),'true');
          await page.locator('[data-role-choose]').first().click();
          await page.locator('[data-role-pick="parent"]').click();
          await page.waitForURL('**/#qabas-guide');
          await go(page,base,'progress~family-timss4math','.family-progress.qprofile');await noOverflow(page);
          const priorities=page.locator('#qprofile-panel-1 [data-family-section="priorities"]');await priorities.waitFor();
          assert.match(await priorities.innerText(),/مهارة للمراجعة/);assert.match(await priorities.innerText(),/نشاط منزلي/);
          assert.equal(await priorities.locator('a.btn').count(),1);
          if([390,1363].includes(width))await shot(page,'family-profile-'+width+'-'+theme);
          await page.getByRole('tab',{name:'نظرة عامة',exact:true}).click();
          await page.getByLabel('عرض تقدّم الصف').selectOption('8');
          assert.match(await page.locator('#qprofile-panel-0').innerText(),/لم يُسجَّل نشاط لهذا الصف/);
          assert.equal(await page.locator('#qprofile-panel-0 .qprofile-learning').count(),0);
          await page.getByLabel('عرض تقدّم الصف').selectOption('4');
          assert.match(await page.locator('#qprofile-panel-0 .qprofile-learning').innerText(),/إجابات مستقلة/);
          await page.getByRole('tab',{name:'الأداء',exact:true}).click();
          await page.goto(base+'#progress~family-timss8science');await page.locator('.family-empty').waitFor();await noOverflow(page);
          assert.equal(await page.locator('.family-empty .family-actions a[href="#progress-transfer"]').count(),1);
          assert.equal(await page.locator('.family-panels').count(),0);
          assert.deepEqual(errors,[]);console.log('PASS',width,height,theme,'student, local family, empty scope, evidence, keyboard, skipped export');
        }finally{await ctx.close();}
      }
    }
    const {ctx,page,errors}=await context(browser,1363,936,'light','teacher');
    try{
      await go(page,base,'qabas-guide','#qabasGuideCards .home-card');
      const result=await page.evaluate(()=>{
        const path='timss4math',sciencePath='timss4science';
        const question=qbCatalog(sciencePath).find(q=>q.possibleMisconceptions&&Object.keys(q.possibleMisconceptions).length);
        const rubricQuestion=qbCatalog(path).find(q=>openRubrics[q.id]?.criteria?.length);
        const digital=qbCatalog(path).find(q=>q.digitalItem&&assessmentCompound(q)?.parts.length>1);
        assertFixture(question,rubricQuestion,digital);
        const r=assessmentRubricDetails(rubricQuestion),d=assessmentRubricDetails(digital),known=qbImportedQuestion(sciencePath,question.id);
        const item={label:'مهارة تجريبية',key:'sample',lesson:'3-5',questions:2,date:Date.now()};
        const evidence=[{item:'a',path,skill:'sample',correct:false,points:0,max:1,error:'خطأ محتمل'},{item:'b',path,skill:'sample',correct:false,points:0,max:1,error:'خطأ محتمل'}];
        const check=QabasMastery.mistakePattern(evidence,'خطأ محتمل');
        return {question:question.id,rubric:rubricQuestion.id,route:'grade4-math-bank-s'+rubricQuestion.semester+'~chapter='+rubricQuestion.chapterId+'&lesson='+rubricQuestion.lessonId,hasModel:r.includes('الإجابة النموذجية'),criteria:r.includes('صياغات مقبولة'),digital:d.includes('نقاط المطالب المستقلة'),known:Object.keys(known.misconceptions).length,check};
        function assertFixture(...items){if(items.some(item=>!item))throw new Error('Missing fixture: '+items.map(item=>item?.id).join(','));}
      });
      assert(result.hasModel&&result.criteria&&result.digital&&result.known&&result.check);assert.deepEqual(errors,[]);
      await go(page,base,result.route,`[data-bank-question="${result.rubric}"]`);
      const card=page.locator(`[data-bank-question="${result.rubric}"]`);
      if(await card.getAttribute('open')===null)await card.locator(':scope > summary').click();
      await card.locator('[data-bank-solution] > summary').click();
      await card.locator('[data-assessment-rubric] > summary').click();
      assert.match(await card.locator('[data-assessment-rubric]').innerText(),/صياغات مقبولة/);
      await shot(page,'teacher-rubric-1363-light');
      console.log('PASS teacher rubric, digital part points, local misconception mapping and repeated-error qualification');
    }finally{await ctx.close();}
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
