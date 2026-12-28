const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
async function run(base){
 assert.equal(new URL(base).hostname,'127.0.0.1');
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({viewport:{width:390,height:850},serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{if(!localStorage.getItem('qabas-roles-v1'))localStorage.setItem('qabas-roles-v1','{"role":"student"}')});
 const url=base+'index.html?timssReview=1#';
 await p.goto(url+'learning-hub~test');
 const studentName='سالم أحمد عبد علي';
 await p.evaluate(name=>QabasPdfName.saveProfile({name,section:'رابع/١'}),studentName);
 const audit=await p.evaluate(async()=>{
 const {partsFor,bankReady,storageName}=await import('./timss-sim/local-review.mjs');await bankReady;
 const {startReview,advance,validate,score}=await import('./timss-sim/session.mjs');
 const {report,plan,groups}=await import('./timss-sim/assessment.mjs');
 const {criteria,packetFor,applyDecisions}=await import('./timss-sim/teacher-review.mjs');
 const inventory=[],ids=new Set(),paths=new Set(),issues=[],history=[];
 let count=0,reviewed=0;
 for(const grade of [4,8])for(const scope of ['math','science','both'])for(const mode of ['training','strict'])for(let set=1;set<=14;set++){
  const config={grade,scope,mode,set},parts=partsFor(config);if(!parts.length)continue;
  const start=Date.now()-100000;
  let s=startReview(config,crypto.randomUUID(),start),time=start;
  const act=(type,value)=>s=advance(s,{type,part:s.part,index:s.index,value},++time);
  let open=0,total=0,earned=0,actions=0;
  const decisions=[];
  for(const [pi,part] of parts.entries()){
    if(pi)act('continue');
    const content=part.map(q=>JSON.stringify([q.prompt,q.options,q.graph,q.table]));
    if(new Set(content).size!==content.length)throw Error('duplicate '+grade+scope+set);
    for(const [i,q] of part.entries()){
     if(scope!=='both'&&mode==='training'){
      if(part.filter(x=>x.localId===q.localId).length!==1||!q.skill||!q.lessonId||!q.domain||!q.cognitive||!qbLearningPath('timss'+grade+scope,q.lessonId))issues.push(q.id);
      inventory.push([grade,scope,set,i+1,q.localId,q.type,q.lessonId,q.domain,q.cognitive,q.type==='written'?criteria(q).length:0]);
      ids.add(q.localId);paths.add(grade+scope+':'+q.lessonId);
     }
     total++;
     if(i)act('go',i);
     if(q.type==='written'){
       act('select','نص تجريبي');open++;
       const scores=criteria(q).map((_,k)=>k===0?0:1);
       earned+=1-1/scores.length;actions++;
       decisions.push({id:q.id,scores,note:'راجع المطلب الأول'});
     }else if(q.type==='choice'&&i%2===0){act('select',q.answer);earned++}
     else actions++;
    }
    act('submit');
    const closed=JSON.stringify(s.parts[pi].answers);act('select',1);
    if(JSON.stringify(s.parts[pi].answers)!==closed)throw Error('closed');
  }
  s=JSON.parse(JSON.stringify(s));
  if(!validate(s)||report(s).pending!==open||plan(s,[]).length!==actions-open)throw Error('pending');
  if(open){
    const packet=await packetFor(s);
    s=await applyDecisions(s,{kind:'qb-written-1-result',digest:packet.digest,decisions});reviewed++;
  }
  const r=report(s);
  if(r.pending||r.max!==total||Math.abs(r.points-earned)>1e-7||Math.abs(score(s)-earned)>1e-7||plan(s,[]).length!==actions)throw Error('grade');
  for(const key of ['cognitive','domain','lesson','skill']){
    const rows=groups(r.rows,key);
    if(rows.reduce((n,x)=>n+x.max,0)!==total||Math.abs(rows.reduce((n,x)=>n+x.points,0)-earned)>1e-7)throw Error(key);
  }
  if(set===2&&scope==='both'&&mode==='training')history.push(s);
  count++;
 }
 localStorage.setItem(qbKey(storageName+qbLessonProfileSuffix()),JSON.stringify({version:1,session:null,history}));
 return {count,reviewed,inventory,items:ids.size,paths:paths.size,issues};
 });
 const {inventory}=audit;delete audit.inventory;
 const {default:plans}=await import('../timss-sim/blueprint-data.mjs');
 const {replacements}=await import('../timss-sim/released-numbers.mjs');
 assert.equal(inventory.length,760);
 for(const [g,sub,set,i,id] of inventory){
   const plan=plans[sub+g];
   const ref=replacements[sub+g][set-1][i-1]??plan.forms[set-1][i-1];
   assert.equal(id,typeof ref==='string'?ref:plan.items[ref][0]);
 }
 assert.equal(inventory.reduce((n,r)=>n+r[9],0),711);
 if(process.env.SHOTS){
   const csv=inventory.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\n');
   require('node:fs').writeFileSync(process.env.SHOTS+'/verified-blueprint.csv','\ufeffالصف,المادة,النموذج,الترتيب,معرف البنك,الصيغة,الدرس,المجال,التفكير,مطالب المعلم\n'+csv+'\n');
 }
 console.log(JSON.stringify(audit).slice(0,600));
 assert.equal(audit.reviewed,104);assert.equal(audit.count,104);assert.equal(audit.items,479);assert.deepEqual(audit.issues,[]);
 const key=await p.evaluate(async()=>qbKey((await import('./timss-sim/local-review.mjs')).storageName+qbLessonProfileSuffix()));
 p.setDefaultTimeout(6000);
 for(const route of ['progress','qb-map-timss4math','qb-map-timss8science']){
   console.log(route);await p.goto(url+route);await p.reload();await p.waitForSelector('[data-ts-records]',{state:'attached'});if(await p.locator('#qprofile-panel-1 [data-ts-records]').count())await p.click('[aria-controls=qprofile-panel-1]');
   await p.locator('[data-ts-records]:visible').first().click();
   await p.waitForSelector('.ts-records main h3');
   assert.equal(await p.locator('.ts-exchange').count(),1);
   assert.equal(await p.locator('.ts-records select option').count(),route==='progress'?2:1);
   assert(await p.locator('.ts-records main a[href*="qb-lessons"]').count());
   await p.click('[data-dismiss]');
 }
 const before=await p.evaluate(k=>localStorage.getItem(k),key);
 assert.ok(before);
 await p.evaluate(()=>localStorage.setItem('qabas-roles-v1','{"role":"parent"}'));
 await p.goto(url+'progress');
 await p.reload();await p.waitForSelector('[data-ts-records]',{state:'attached'});if(await p.locator('#qprofile-panel-1 [data-ts-records]').count())await p.click('[aria-controls=qprofile-panel-1]');p.setDefaultTimeout(5500);
 await p.locator('[data-ts-records]:visible').first().click();
 await p.waitForSelector('.ts-records main h3');
 assert.equal(await p.locator('.ts-records [data-send],.ts-records input,.ts-records a,.ts-records [data-ex]').count(),0);
 for(const i of ['0','1']){
   await p.selectOption('.ts-records select',i);
   assert.match(await p.textContent('.ts-records main'),/تصحيح المعلم/);
   assert.match(await p.textContent('.ts-records main'),/راجع المطلب الأول/);
 }
 await p.evaluate(()=>{window.print=()=>{window.testPrint=document.title}});
 await p.setViewportSize({width:768,height:1024});
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/family-final.png'});
 for(const button of ['brief','print']){
   const pending=p.waitForEvent('download',{timeout:160000});
   await p.click('[data-'+button+']');
   const file=await pending;
   assert.equal(file.suggestedFilename(),studentName+' - رابع-١.pdf');
   assert(require('fs').statSync(await file.path()).size>1000);
 }
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before);
 assert.deepEqual(errors,[]);
 await p.click('[data-paper]',{timeout:120000});
 await p.waitForFunction(()=>window.testPrint);
 assert.equal(await p.evaluate(()=>window.testPrint),studentName+' - رابع-١');
 assert.equal(await p.locator('#resultPrintSheet .ts-exchange,#resultPrintSheet input,#resultPrintSheet button:visible').count(),0);
 assert.match(await p.textContent('#resultPrintSheet'),/المعلم/);
 const bytes=await p.pdf({format:'A4',printBackground:true,preferCSSPageSize:true});
 assert(bytes.length>1000);
 await p.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 assert(await p.isVisible('.ts-records'));
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),before);
 console.log('PASS family read-only');
 }finally{await b.close()}
}
module.exports=run;
