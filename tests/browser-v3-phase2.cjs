const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),mount='/qabas-learning/';
const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json',webp:'image/webp',png:'image/png',woff2:'font/woff2'};
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,decodeURIComponent(pathname.slice(mount.length))||'index.html');
  if(!pathname.startsWith(mount)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
const widths=[[320,568],[360,740],[390,844],[412,915],[768,1024],[1024,768],[1363,936],[1440,900]];
async function open(browser,viewport,theme,role='student'){
  const context=await browser.newContext({viewport,colorScheme:theme,serviceWorkers:'block',reducedMotion:'reduce'});
  await context.addInitScript(({role,theme})=>{
    localStorage.setItem('qabas-roles-v1',JSON.stringify({role}));
    localStorage.setItem('qabas-appearance',theme);
  },{role,theme});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.stack));
  return {context,page,errors};
}
async function setup(browser,base){
  const {context,page,errors}=await open(browser,{width:390,height:844},'light');
  try{
    for(const grade of [4,8])for(const subject of ['math','science']){
      const route='#grade'+grade+'-'+subject+'-bank~intent=simulation';
      await page.goto(base+route);
      const bank=page.locator('.assessment-simplified');
      await bank.waitFor();
      const customization=bank.locator('.assessment-customization');
      assert.equal(await customization.getAttribute('open'),null);
      assert.equal(await bank.locator('[data-assessment-mode]').count(),1);
      await bank.locator('#grade4QuestionLimit').selectOption('4');
      await customization.locator('summary').click();
      const chapter=bank.locator('select[id$=Chapter]');
      await chapter.selectOption({index:1});
      const saved=await page.evaluate(()=>assessmentScopeFromFields(document.querySelector('.assessment-bank').dataset.bankPath));
      assert(saved.chapter);
      await page.goto(base+'#qabas-guide');
      await bank.waitFor({state:'detached'});
      await page.goto(base+route);
      await bank.waitFor();
      assert.equal(await chapter.inputValue(),saved.chapter);
      assert.equal(await bank.locator('#grade4QuestionLimit').inputValue(),String(saved.count));
      await page.reload();
      await bank.waitFor();
      assert.equal(await chapter.inputValue(),saved.chapter);
      await bank.getByRole('button',{name:'ابدأ الاختبار',exact:true}).click();
      await page.locator('#challengeBody .challenge-counter').waitFor();
      assert.equal(await page.evaluate(()=>challengeState.questions.length),saved.count);
      await page.locator('.exam-options > summary').click();
      await page.locator('.exam-cancel-trigger').click();
      await page.locator('.exam-cancel-confirm').click();
      await bank.waitFor();
      if(await customization.getAttribute('open')===null)await customization.locator('summary').click();
      await bank.getByRole('button',{name:'إعادة ضبط التخصيص'}).click();
      await page.waitForFunction(()=>document.querySelector('.assessment-simplified select[id$=Chapter]')?.value==='');
      console.log('setup remembered and started',grade,subject);
    }
    const profileBank=page.locator('.assessment-simplified');
    const visitProfile=async name=>{
      await page.evaluate(name=>QabasPdfName.saveProfile({name,section:'ثامن/١'}),name);
      await page.goto(base+'#qabas-guide');
      await profileBank.waitFor({state:'detached'});
      await page.goto(base+'#grade8-math-bank~intent=simulation');
      await profileBank.waitFor();
    };
    await visitProfile('طالب اختبار أول');
    await profileBank.locator('#grade4QuestionLimit').selectOption('3');
    await visitProfile('طالب اختبار ثان');
    assert.equal(await profileBank.locator('#grade4QuestionLimit').inputValue(),'10');
    await visitProfile('طالب اختبار أول');
    assert.equal(await profileBank.locator('#grade4QuestionLimit').inputValue(),'3');
    await page.evaluate(()=>QabasPrivacyData.clear('all'));
    assert(await page.evaluate(()=>QabasRoles.storage.keys().every(key=>!key.startsWith('qabas-next-v1-assessment-preferences:'))));
    console.log('profile-specific preferences and privacy reset passed');
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
  const teacher=await open(browser,{width:1363,height:936},'dark','teacher');
  try{
    await teacher.page.goto(base+'#grade8-math-bank~intent=simulation');
    await teacher.page.locator('.assessment-customization > summary').click();
    assert(await teacher.page.locator('.assessment-advanced-filters > summary').isVisible());
    assert(await teacher.page.getByRole('button',{name:'الاختبار الورقي',exact:true}).isVisible());
    assert(await teacher.page.getByRole('button',{name:'إنشاء ورقة عمل',exact:true}).isVisible());
    assert.deepEqual(teacher.errors,[]);
  }finally{await teacher.context.close();}
}
async function question(browser,base,width,height,theme){
  const {context,page,errors}=await open(browser,{width,height},theme);
  try{
    await page.goto(base+'#simulation-timss8math~term=0&count=5');
    const body=page.locator('#challengeBody');
    await body.locator('.challenge-counter').waitFor();
    await page.evaluate(()=>{
      const pool=assessmentScopedPool({path:'timss8math',semester:0},'simulation');
      const garden=pool.find(q=>q.id==='timss8math-source-g8-digital-137-17');
      const plain=pool.find(q=>q.id==='0-0');
      assertFixture(garden,plain);
      Object.assign(challengeState,{questions:[plain,garden],i:0,answers:[]});drawChallenge();
      function assertFixture(...questions){if(questions.some(q=>!q))throw Error('Missing curriculum fixture');}
    });
    assert.equal(await body.locator('.challenge-previous').count(),0);
    assert.equal(await page.locator('[data-exam-follow-up]').isVisible(),false);
    assert.equal(await body.locator('.exam-review-metadata').count(),0);
    const selected=body.locator('.qb-choice-card').first();
    await selected.click();
    await body.getByRole('button',{name:'تأكيد الإجابة'}).click();
    assert.equal(await page.evaluate(()=>challengeState.i),1);
    await body.getByRole('button',{name:'السؤال السابق'}).click();
    assert.equal(await selected.getAttribute('aria-pressed'),'true');
    await body.getByRole('button',{name:'تأكيد الإجابة'}).click();
    await body.locator('[data-activity-focus]').click();
    await page.evaluate(()=>document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
    const geometry=await page.evaluate(()=>({bottom:document.querySelector('#challengeBody .qb-choice-card').getBoundingClientRect().bottom,
      viewport:innerHeight,overflow:document.scrollingElement.scrollWidth-innerWidth,scroll:document.scrollingElement.scrollHeight}));
    assert.equal(geometry.overflow,0);
    if(width===1363)assert(geometry.bottom<=height,JSON.stringify(geometry));
    await body.getByRole('button',{name:'تكبير الرسم'}).click();
    await page.locator('.qvisual-viewer[open]').waitFor();
    await page.getByRole('button',{name:'أغلق الرسم'}).click();
    assert(await body.getByRole('button',{name:'إنهاء التركيز'}).isVisible());
    await body.getByRole('button',{name:'إنهاء التركيز'}).click();
    assert.equal(await page.locator('body').getAttribute('data-activity-focused'),null);
    assert(await page.locator('#detailView > .detail-head').isVisible());
    if(width===390||width===1363){
      const calc=body.locator('.math8-calculator');
      await calc.locator('summary').click();
      for(const [operation,left,right,expected] of [['add','−١٢٫٥','٣','-9.5'],['subtract','٥','٧','-2'],['multiply','−٣','٤','-12'],['divide','١٢','٣','4'],['root','٨١','','9']]){
        await calc.locator('[name=operation]').selectOption(operation);
        await calc.locator('[name=left]').fill(left);
        if(operation!=='root')await calc.locator('[name=right]').fill(right);
        await calc.getByRole('button',{name:'احسب'}).click();
        const actual=await calc.locator('output').innerText();
        assert.equal(actual.replace(/[\u061c\u200e\u200f]/g,'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace('٫','.').replace('−','-'),expected);
      }
    }
    await body.locator('.qb-choice-card').first().click();
    await body.getByRole('button',{name:'تخطَّ السؤال'}).click();
    const skip=page.locator('dialog.qabas-action-dialog[open]');
    await skip.getByRole('button',{name:'تخطّي السؤال',exact:true}).click();
    const final=page.locator('dialog.exam-finish-dialog[open]');
    await final.getByRole('button',{name:'تسليم الاختبار',exact:true}).click();
    await body.locator('.result-report').waitFor();
    assert(await page.locator('[data-exam-follow-up]').isVisible());
    assert.equal(await body.locator('.exam-review-metadata').count(),2);
    assert.deepEqual(errors,[]);
    console.log(width,height,theme,JSON.stringify(geometry));
  }finally{await context.close();}
}
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
  const base='http://127.0.0.1:'+server.address().port+mount;
  try{
    await setup(browser,base);
    for(const [width,height] of widths)for(const theme of ['light','dark'])await question(browser,base,width,height,theme);
  }finally{await browser.close();server.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1});
