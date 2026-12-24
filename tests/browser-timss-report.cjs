const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
async function run(url){
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
  try{
    const p=await browser.newPage({serviceWorkers:'block',viewport:{width:1363,height:920}});
    p.setDefaultTimeout(6500);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      if(!localStorage.getItem('qabas-roles-v1'))localStorage.setItem('qabas-roles-v1','{"role":"student"}');
      window.print=()=>{};
    });
    await p.goto(url+'index.html#learning-hub~test');
    const invalid=await p.evaluate(async()=>{
      const {createPractice:create,banks,advance}=await import('./timss-sim/session.mjs');
      const start=Date.now()-900000;
      let s=create({grade:4,scope:'math',mode:'training'},'sample-1',start);
      s.parts[0].answers=banks[4].math.map(q=>q.answer);
      s.parts[0].answers[1]=2;
      s.parts[0].answers[4]=null;
      s=advance(s,{type:'submit',part:0},start+600000);
      const key=qbKey('timss-demo'+qbLessonProfileSuffix());
      QabasRoles.storage.setItem(key,JSON.stringify({version:1,session:null,history:[s]}));
      return Object.values(banks).flatMap(x=>Object.values(x).flat()).filter(q=>!qbLearningPath('timss'+q.grade+q.subject,q.lessonId)).map(q=>q.id);
    });
    assert.deepEqual(invalid,[]);
    const click=sel=>p.locator(sel).first().click();
    async function open(){
      if(await p.locator('#qprofile-panel-1 [data-ts-records]').count())await click('[aria-controls=qprofile-panel-1]');
      await click('[data-ts-records]:visible');
      await p.waitForSelector('.ts-records h3');
    }
    const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
    await click('[data-ts-open]');await open();
    assert.match(await p.innerText('.ts-records'),/١٨ من ٢٠/);
    await shot('sim-summary');
    const q='[data-task="qb27-math4-02"]';
    await click(q+' summary');
    assert.doesNotMatch(await p.innerText(q),/رقم العشرات ٣/);
    await click(q+' [data-answer="1"]');
    await click(q+' [data-answer="0"]');
    await p.locator(q+' p').filter({hasText:'بعد المراجعة'}).waitFor();
    assert.match(await p.innerText(q),/بعد المراجعة · صحيحة/);
    assert.match(await p.innerText(q),/رقم العشرات ٣/);
    await p.setViewportSize({width:390,height:844});
    await p.locator(q).scrollIntoViewIfNeeded();
    await shot('sim-after');
    assert(await p.locator('.ts-records').evaluate(n=>n.scrollWidth<=n.clientWidth));
    await p.evaluate(()=>{const open=window.open.bind(window);window.open=(...args)=>{const w=open(...args);w.print=()=>{};return w}});
    const small=p.waitForEvent('popup');
    await click('[data-brief]');
    const brief=await small;
    await brief.waitForSelector('h2');
    assert.equal(await brief.locator('details').count(),0);
    assert.match(await brief.innerText('body'),/المعهد الديني الجعفري/);
    await brief.close();
    const popup=p.waitForEvent('popup');
    await click('[data-print]');
    const print=await popup;
    await print.waitForSelector('details[open]');
    assert.match(await print.innerText('body'),/بعد المراجعة · صحيحة/);
    if(process.env.SHOTS){
      await print.evaluate(()=>document.querySelector('h2').prepend('مثال افتراضي · '));
      await print.pdf({path:process.env.SHOTS+'/sim-example.pdf',format:'A4',printBackground:true,margin:{top:'15mm',bottom:'15mm',left:'12mm',right:'12mm'}});
    }
    await print.close();
    await click(q+' a');await p.waitForURL(/qb-lessons-timss4math~lesson=1-6/);
    await p.getByText(/تقريب الأعداد الكلية/).first().waitFor({state:'visible'});
    for(const route of ['progress','qb-map-timss4math']){
      await p.goto(url+'index.html#'+route);await p.reload();await open();
      assert.match(await p.innerText('.ts-records'),/انتهى التدريب الثاني/);
      await click('[data-dismiss]');
    }
    await open();await click(q+' summary');await click(q+' a[href*="labs"]');
    await p.waitForURL(/qb-labs-timss4math~review=round-wholes/);
    await p.getByText(/تقريب/).first().waitFor({state:'visible'});
    await p.evaluate(()=>localStorage.setItem('qabas-roles-v1','{"role":"parent"}'));
    await p.goto(url+'index.html#progress');await p.reload();await open();
    assert.equal(await p.locator('[data-ex]').count(),0);
    assert.match(await p.innerText('.ts-records'),/١٨ من ٢٠/);
    assert.deepEqual(errors,[]);
    console.log('PASS: 80 lesson IDs, report, practice, second measure, print, routes, reload, read-only family');
  }finally{await browser.close()}
}
module.exports=run;
if(require.main===module)run(process.argv[2]);
