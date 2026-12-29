const assert=require('node:assert/strict');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const fs=require('node:fs/promises');
async function run(base){
 assert.equal(new URL(base).hostname,'127.0.0.1');
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const errors=[];
 async function enter(role,route,width){
   const page=await b.newPage({serviceWorkers:'block',viewport:{width,height:900}});
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(5000);
   await page.addInitScript(role=>localStorage.setItem('qabas-roles-v1',JSON.stringify({role})),role);
   await page.goto(base+'index.html?timssReview=1#'+route);
   return page;
 }
 const p=await enter('student','learning-hub~test',390);
 const result=await p.evaluate(async()=>{
   const {bankReady,archivedParts,reviewEdition}=await import('./timss-sim/local-review.mjs');await bankReady;
   const {criteria,applyDecisions,packetFor}=await import('./timss-sim/teacher-review.mjs');
   const {report,plan}=await import('./timss-sim/assessment.mjs');
   const {score:sum}=await import('./timss-sim/session.mjs');
   let items=0,parts=0,forms=0,sample;
   for(const grade of [4,8])for(const scope of ['math','science'])for(let set=2;set<=14;set++){
     const cfg={grade,scope,set,layout:2,mode:'training'},[rows]=archivedParts(cfg);
     if(!rows)continue;
     // These historical responses predate item-specific drawing restrictions.
     const now=Date.now();
     const s={...cfg,edition:reviewEdition,id:crypto.randomUUID(),phase:'complete',started:now-1000,finished:now,
       deadline:now+10000,hiddenAt:null,index:0,part:0,revision:1,events:[],
       parts:[{subject:scope,started:now-1000,since:now,closed:now,reason:'submit',ids:rows.map(q=>q.id),
         times:rows.map(()=>10),answers:rows.map(q=>q.type==='written'?{text:'إجابة تجريبية',lines:['100,100 500,500']}:null)}]};
     const written=rows.filter(q=>q.type==='written');
     for(const q of rows){
       if(q.type==='written'){
         const scores=criteria(q);items++;parts+=scores.length;
         if(!scores.length||scores.some(c=>!c.key||String(c.key).includes('undefined')))throw Error(q.id);
       }
     }
     forms++;
     if(report(s).pending!==written.length)throw Error('pending');
     const packet=await packetFor(s);
     const decide=score=>({digest:packet.digest,kind:'qb-written-1-result',decisions:written.map(q=>({id:q.id,note:'راجع المثال',scores:criteria(q).map(()=>score)}))});
     for(const score of [0,1]){
       const reviewed=await applyDecisions(s,decide(score)),r=report(reviewed);
       if(sum(reviewed)!==r.points||r.pending||r.points!==score*written.length||plan(reviewed,[]).length!==rows.length-score*written.length)throw Error('score or plan');
       let rejected=false;try{await applyDecisions(reviewed,decide(score))}catch{rejected=true}
       if(!rejected)throw Error('replay');
     }
     for(const bad of [decide(2),{...decide(1),digest:'other'}]){
       let rejected=false;try{await applyDecisions(s,bad)}catch{rejected=true}
       if(!rejected)throw Error('bad packet');
     }
     if(!sample&&criteria(written[0]).length>1)sample=s;
   }
   localStorage.setItem('qabas-next-v1-timss-demo:local-bank80',JSON.stringify({version:1,session:null,history:[sample]}));
   (await import('./timss-sim/reports.mjs')).archive();
   return {items,parts,forms};
 });
 console.log(result);assert.equal(result.items,329);
 async function download(page,button){
   const [file]=await Promise.all([page.waitForEvent('download'),page.click(button)]);
   return {name:'exchange.json',mimeType:'application/json',buffer:await fs.readFile(await file.path())};
 }
 await p.click('.ts-exchange summary');
 const packet=await download(p,'[data-send]');
 const t=await enter('teacher','qb-teacher~import',1363);
 await t.click('[data-grade-sim]');
 await t.setInputFiles('[data-review-desk] input',packet);
 const row=t.locator('[data-row]').first();
 await row.locator('select').first().waitFor();
 assert.equal(await row.locator('polyline').count(),1);
 const marks=row.locator('select');
 for(let j=0;j<await marks.count();j++)await marks.nth(j).selectOption(j?'1':'0');
 await row.locator('textarea').fill('راجع المطلب الأول');
 await row.locator('summary').evaluate(el=>el.scrollIntoView());
 if(process.env.SHOTS)await t.screenshot({path:process.env.SHOTS+'/teacher-review.png'});
 await t.setViewportSize({width:360,height:820});if(process.env.SHOTS)await t.screenshot({path:process.env.SHOTS+'/teacher-phone.png'});
 assert(await t.locator('[data-review-desk]').evaluate(d=>d.scrollWidth<=d.clientWidth+1));const returned=await download(t,'[data-finish]');
 await p.setInputFiles('[data-return]',returned);
 await p.waitForSelector('.ts-records > [role=status]:text("حُفظ")');
 await p.reload();
 await p.evaluate(async()=>{await (await import('./timss-sim/local-review.mjs')).bankReady;(await import('./timss-sim/reports.mjs')).archive()});
 assert.match(await p.textContent('.ts-records main'),/جزئية ١/);
 assert.match(await p.textContent('.ts-records main > article'),/راجع المطلب الأول/);
 await p.click('.ts-exchange summary');
 await p.setInputFiles('[data-return]',returned);
 await p.waitForSelector('.ts-exchange [role=status]:text("تعذّر")');
 const updated=await download(p,'[data-send]');
 await t.setInputFiles('[data-review-desk] input',updated);
 await row.locator('select').first().waitFor();
 for(let j=0;j<await marks.count();j++)await marks.nth(j).selectOption('1');
 const amended=await download(t,'[data-finish]');
 await p.setInputFiles('[data-return]',amended);
 await p.waitForSelector('.ts-records main:has-text("صحيحة ١")');
 assert.doesNotMatch(await p.textContent('.ts-records main'),/راجع المطلب الأول/);
 assert.deepEqual(errors,[]);
 console.log('PASS teacher exchange, partial credit, reload, plan');
 }finally{await b.close()}
}
module.exports=run;
