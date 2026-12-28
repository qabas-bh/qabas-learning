// Run against a local server, optionally saving the opened comparison for each lab.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const base=process.env.QABAS_LABS_URL||'http://localhost:8731/qabas-learning/';
async function main(){
  const {catalog}=await import('../labs/catalog.mjs');
  const {controls}=await import('../labs/models.mjs');
  const {evidencePair}=await import('../labs/evidence.mjs');
  const {explanations}=await import('../labs/learn.mjs');
  const [out,prior]=process.argv.slice(2);
  if(out)fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME,args:['--disable-webgl']});
  const errors=[],rows=[];
  try{
    const context=await browser.newContext({viewport:{width:1120,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
    if(prior)await context.route(/\/labs\/[^/]+\.(css|mjs)(\?.*)?$/,route=>{
      const name=path.basename(new URL(route.request().url()).pathname);
      return route.fulfill({path:path.resolve(prior,'labs',name),contentType:name.endsWith('.css')?'text/css':'text/javascript'});
    });
    await context.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(30000);
    for(const lab of catalog){
      if(process.env.QABAS_LAB_ID&&lab.id!==process.env.QABAS_LAB_ID)continue;
      const spec=controls[lab.id],start=spec.map(c=>c[4]),samples=[start];
      spec.forEach(([,lo,hi,step],i)=>{
        for(let n=lo;n<=hi;n+=step){const v=start.slice();v[i]=n;samples.push(v);}
      });
      const pair=evidencePair(lab.id,samples).map(i=>samples[i]);
      await page.goto(base+'index.html#qb-labs-'+lab.path+'~review='+lab.id);
      const root=page.locator('[data-experiment="'+lab.id+'"]');
      await root.waitFor();
      if(!prior&&lab.id==='lens-focus'){
        const recovery=await root.evaluate(el=>{
          const find=s=>el.querySelector(s),inputs=[...el.querySelectorAll('[data-lab-setting]')];
          const record=values=>{
            inputs.forEach((input,i)=>input.value=values[i]);
            inputs.at(-1).dispatchEvent(new Event('input',{bubbles:true}));
            inputs.at(-1).dispatchEvent(new Event('change',{bubbles:true}));
            find('[data-capture]').click();
          };
          record([6,3]);
          for(let f=2;f<=10;f++)record([f,1]);
          record([6,2]);record([6,4]);record([6,6]);
          const replace=find('[data-replace-reading]');
          const blocked=find('[data-go="2"]').disabled&&!replace.hidden;
          replace.click();
          return [blocked,find('[data-log]').children.length,find('[data-go="2"]').disabled,replace.hidden];
        });
        assert.deepEqual(recovery,[true,12,false,true]);
        await page.reload();
        await root.waitFor();
      }
      await root.evaluate((el,pair)=>{
        const find=s=>el.querySelector(s),inputs=[...el.querySelectorAll('[data-lab-setting]')];
        if(!find('[data-go="2"]').disabled)throw Error('premature inference');
        for(const values of pair){
          inputs.forEach((input,i)=>input.value=values[i]);
          inputs.forEach(input=>input.dispatchEvent(new Event('input',{bubbles:true})));
          inputs.at(-1).dispatchEvent(new Event('change',{bubbles:true}));
          if(!find('[data-capture]').hidden)find('[data-capture]').click();
        }
        find('[data-go="2"]').click();
        find('[data-comparison]').open=true;
      },pair);
      const comparison=root.locator('[data-comparison]');
      await comparison.waitFor();
      if(!prior){
        const result=await comparison.evaluate(el=>{
          const selects=el.querySelectorAll('select');
          const rows=()=>[...el.querySelectorAll('[data-comparison-results] > div > span')].map(row=>row.textContent);
          const shown=rows();
          const recorded=[...selects].map(s=>document.querySelectorAll('[data-log] li > span')[s.value].textContent);
          const [a,b]=[...selects].map(s=>s.value);
          function choose(index,value){
            selects[index].value=value;
            selects[index].dispatchEvent(new Event('change'));
          }
          choose(1,a);
          const empty=!rows().length;
          choose(0,b);
          const swapped=rows();
          choose(0,a);choose(1,b);
          return {shown,recorded,empty,swapped};
        });
        assert.equal(result.shown.length,2,lab.id);
        assert.deepEqual(result.shown,result.recorded,lab.id);
        assert(result.empty,lab.id);
        assert.deepEqual(result.swapped,result.recorded.reverse(),lab.id);
      }
      if(out)await comparison.screenshot({path:path.join(out,lab.id+'.jpg'),quality:77,animations:'disabled'});
      if(!prior){
        await page.setViewportSize({width:320,height:690});
        assert(await comparison.evaluate(el=>document.documentElement.scrollWidth<=innerWidth+2&&
          [...el.querySelectorAll('[data-comparison-results] > div')].every(row=>{
            const box=row.getBoundingClientRect();
            return box.width>0&&box.left>=0&&box.right<=innerWidth+1&&row.scrollWidth<=row.clientWidth+2;
          })),lab.id+' comparison at 320px');
        await page.setViewportSize({width:1120,height:900});
        const passed=await root.evaluate((el,[correct,retry])=>{
          const find=s=>el.querySelector(s);
          const answer=(key,n)=>{
            el.querySelectorAll('[data-'+key+'] input')[n].click();
            find('[data-'+key+'] button[type=submit]').click();
          };
          answer('verify',(correct+1)%el.querySelectorAll('[data-verify] input').length);
          if(find('[data-retry-start]').hidden)return false;
          find('[data-retry-start]').click();
          answer('retry',retry);
          return !find('[data-panel="4"]').hidden&&!find('.q-lab-explanation').hidden&&document.documentElement.scrollWidth<=innerWidth+2;
        },[lab.correct,explanations[lab.id][6]]);
        assert(passed,lab.id);
        const photo=root.locator('[data-equipment-photo]');
        if(await photo.count()){
          await photo.locator('summary').click();
          await photo.locator('img').evaluate(async image=>{await image.decode();});
          assert(await photo.locator('img').isVisible(),lab.id);
        }
      }
      rows.push({id:lab.id,pair});
      if(rows.length%25===0)console.log(rows.length,lab.id);
    }
    assert.deepEqual(errors,[]);
    if(out)fs.writeFileSync(path.join(out,'pairs.json'),JSON.stringify(rows,null,2));
    console.log('PASS',rows.length);
  } finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1});
