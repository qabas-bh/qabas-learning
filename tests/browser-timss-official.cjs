const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
async function run(url){
 const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 for(const width of [390,768,1363]){
  const p=await browser.newPage({viewport:{width,height:900},hasTouch:width<1000,serviceWorkers:'block'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
  await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
  await p.goto(url+'index.html#learning-hub~test');
  const shot=name=>process.env.SHOTS&&p.screenshot({path:process.env.SHOTS+'/'+name+width+'.png'});
  const old=await p.evaluate(async()=>{
    const {createPractice}=await import('./timss-sim/session.mjs');
    const session=createPractice({grade:4,scope:'math',mode:'strict'},'fixture',Date.now());
    session.parts[0].answers[0]=1;
    const saved=JSON.stringify({version:1,history:[],session});
    QabasRoles.storage.setItem(qbKey('timss-demo'+qbLessonProfileSuffix()),saved);return saved;
  });
  await p.reload();await p.click('[data-ts-open]');
  assert.match(await p.innerText('[data-notice]'),/محفوظة/);
  const dialog=p.locator('.ts-dialog');
  for(const grade of ['4','8'])for(const scope of ['math','science','both'])for(const mode of ['training','strict']){
    for(const [key,value] of Object.entries({grade,scope,mode}))await dialog.locator('[name='+key+']').selectOption(value);
    assert.match(await dialog.innerText(),/لا يتوفر نموذج/);
    assert.equal(await dialog.locator('[data-ts=start]').count(),0);
  }
  await dialog.locator('[name=grade]').selectOption(width===390?'4':'8');
  await shot('gate');
  await p.click('[data-ts=ready]');
  assert.equal(await dialog.locator('[data-ts=start]').count(),0);
  await p.context().setOffline(true);
  await p.click('.ts-work summary');
  await p.fill('[data-number]','١/٠');assert.match(await p.innerText('.ts-work > output'),/المقام/);
  await p.fill('[data-number]','٣/٤');assert.equal(await p.locator('.ts-work > output span').count(),2);
  for(const type of [0,1,2,3]){
    await p.selectOption('[data-shape]',{index:type});
    await p.click('[data-grid]',{position:{x:35,y:35}});
    if(type===1||type===2)await p.click('[data-grid]',{position:{x:80,y:80}});
    assert.equal(await p.locator('[data-grid] g>*').count(),1);
    if(type===3){
      const rect=p.locator('[data-grid] rect');
      assert.equal(await rect.getAttribute('width'),'20');
      assert.equal(Number(await rect.getAttribute('x'))%20,0);
      assert.equal(Number(await rect.getAttribute('y'))+Number(await rect.getAttribute('height')),200);
    }
    await p.click('[data-undo]');assert.equal(await p.locator('[data-grid] g>*').count(),0);
  }
  assert.equal(await p.locator('[data-instrument=angle],option[value=angle]').count(),0);
  for(const kind of ['ruler']){
    await p.selectOption('[data-measure]',kind);
    await p.locator('.ts-board').scrollIntoViewIfNeeded();
    const tool=p.locator('[data-instrument='+kind+']'),box=await tool.boundingBox();
    await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
    await p.mouse.move(box.x+box.width/2+10,box.y+box.height/2+10);await p.mouse.up();
    assert.ok((await tool.boundingBox()).x>box.x);
    await p.focus('.ts-work [type=range]');await p.keyboard.press('ArrowRight');
    assert.match(await tool.evaluate(t=>t.style.transform),/1deg/);
  }
  await shot('tools');
  await p.click('.ts-work summary');await p.click('.ts-invest summary');
  await p.click('[data-log]');await p.selectOption('[data-volume]','200');await p.click('[data-log]');
  assert.equal(await p.innerText('.ts-invest tbody tr:last-child td:last-child'),'٢٫٥');
  await shot('investigation');await p.click('[data-clear]');
  assert.equal(await p.locator('.ts-invest tbody tr').count(),0);
  assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.equal(await p.evaluate(()=>QabasRoles.storage.getItem(qbKey('timss-demo'+qbLessonProfileSuffix()))),old);
  assert.deepEqual(errors,[]);await p.close();console.log('PASS gate and workshop',width);
 }
 }finally{await browser.close()}
}
module.exports=run;
if(require.main===module)run(process.argv[2]);
