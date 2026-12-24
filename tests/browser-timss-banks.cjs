const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
async function run(url){
  const {banks}=await import('../timss-sim/session.mjs');
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
  try{
    const p=await browser.newPage({serviceWorkers:'block'});
    p.setDefaultTimeout(4500);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
    await require('./timss-fixture.cjs')(p.context());
    await p.goto(url+'index.html#learning-hub~test');
    const click=a=>p.click('[data-ts="'+a+'"]');
    for(const grade of [4,8]){
      await p.click('[data-ts-open]');
      await p.selectOption('[name=grade]',String(grade));
      await click('ready');await click('start');
      for(const subject of ['math','science']){
        let captured=false;
        if(subject==='science')await click('continue');
        for(const [i,q] of banks[grade][subject].entries()){
          for(const width of [320,1363]){
            await p.setViewportSize({width,height:width===320?760:936});
            const el=p.locator('.ts-dialog');
            assert(await el.evaluate(n=>n.scrollWidth<=n.clientWidth),q.id+' overflow '+width);
            assert((await el.innerText()).includes(q.prompt),q.id);
            assert.equal(await el.locator('[name=response]').count(),q.type==='choice'?4:0);
            assert.equal(await el.locator('table tr').count(),q.table?.length||0);
            assert(!(await el.innerText()).includes(q.explanation));
            if(q.table&&!captured&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+subject+grade+'-'+width+'.png'});
          }
          if(q.table)captured=true;
          if(q.type==='choice')await p.locator('[name=response]').nth(q.answer).check();
          if(q.type==='number'){
            const digits=String(q.answer).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
            await p.fill('[name=numeric]','١٫٢');
            assert.equal(await p.inputValue('[name=numeric]'),'');
            await p.fill('[name=numeric]',digits);
            if(i===4){
              await p.reload();assert.equal(await p.inputValue('[name=numeric]'),digits);
            }
          }
          if(q.type==='order'){
            await p.click('[data-ts=down]');
            await p.click('[data-ts=up]');
            await click('clear-order');
            const seq=[0,1,2,3];
            for(const [k,v] of [...q.answer].entries()){
              const j=seq.indexOf(+v);
              if(j===k)continue;
              await p.locator('[data-row]').nth(j).dragTo(p.locator('[data-row]').nth(k));
              seq.splice(k,0,seq.splice(j,1)[0]);
            }
            await p.reload();await p.waitForSelector('[data-row]');
            if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+subject+grade+'-order.png'});
          }
          if(i!==19)await click('next');
        }
        await click('confirm');await click('submit');
        console.log('PASS',grade,subject);
      }
      assert.match(await p.innerText('.ts-dialog'),/٤٠ من ٤٠/);
      await click('close');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
module.exports=run;
if(require.main===module)run(process.argv[2]);
