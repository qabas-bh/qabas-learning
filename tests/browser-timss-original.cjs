const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
async function run(base){
 assert.equal(new URL(base).hostname,'127.0.0.1');
 const browser=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await browser.newPage({serviceWorkers:'block'});
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 await p.goto(base+'index.html?timssReview=1#learning-hub~test');
 await p.click('[data-ts-open]');await p.waitForSelector('.ts-dialog [name=set]');
 const audit=await p.evaluate(async()=>{
   const m=await import('./timss-sim/local-review.mjs');await m.bankReady;
   const {numbers}=await import('./timss-sim/released-numbers.mjs');
   const {default:blueprint}=await import('./timss-sim/blueprint-data.mjs');
   const engine=await import('./timss-sim/session.mjs');
   const classifier=QabasQuestionSources;
   const check=(value,message)=>{if(!value)throw Error(message)};
   const weights=new Map(),summary=[],excluded=new Map(),used=new Set(),numbersUsed=new Set();
   for(const grade of [4,8])for(const scope of ['math','science','both']){
     const subjects=scope==='both'?['math','science']:[scope];
     const length=Math.min(...subjects.map(s=>blueprint[s+grade].forms.length));
     for(let set=1;set<=length;set++)for(const mode of ['training','strict']){
       const cfg={grade,scope,set,mode},rows=m.partsFor(cfg).flat();
       check(rows.length===subjects.length*20,JSON.stringify(cfg));
       const cats=rows.map(q=>classifier.classify(q));
       check(cats.every(c=>c==='original')&&rows.every(m.originalItem),'not original');
       const s=engine.startReview(cfg,crypto.randomUUID(),1);
       check(engine.validate(s),'invalid session');
       if(mode==='training'){
         summary.push([grade,scope,set,rows.length,cats.filter(x=>x==='original').length,cats.filter(x=>x==='practice').length,cats.filter(x=>!['practice','original'].includes(x)).length,'100%']);
         if(scope!=='both')for(const q of rows){
           used.add(q.localId);weights.set(q.localId,q.points);
           if(q.cycle){check(!numbersUsed.has(q.id),'duplicate number');numbersUsed.add(q.id)}
         }
       }
     }
     if(scope!=='both')for(const layout of [1,2,3])for(let set=1;set<=30;set++){
       const cfg={grade,scope,layout,set,mode:'training'},items=m.archivedParts(cfg).flat();
       for(const q of items.filter(q=>!m.originalItem(q))){
         check(!m.partsFor(cfg).length,'retired form exposed');
         const id=q.localId;
         const found=excluded.get(id)||[grade,scope,id,m.sourceClass(q),[]];
         found[4].push(layout+':'+set);excluded.set(id,found);
       }
     }
   }
   check(numbers.length===30&&numbersUsed.size===30&&numbers.every(q=>classifier.classify(q)==='original'&&classifier.verifiedPublication(q)?.itemId===q.id),'evidence');
   check([...excluded.keys()].every(id=>!used.has(id)),'retired ID in live bank');
   const practice=assessmentScopedPool({path:'timss4math',semester:0},'paper').find(q=>q.id==='timss4math-source-memo1-add-9');
   check(practice?.sourceType==='official'&&classifier.classify(practice)==='practice'&&!m.originalItem(practice),'legacy official');
   const bad={...numbers[0],prompt:'changed'};
   const {confirmedNumber}=await import('./timss-sim/released-numbers.mjs');
   check(!await confirmedNumber(bad,async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')),'edited translation');
   const cfg={grade:4,scope:'both',mode:'strict',set:1};
   const s=engine.startReview(cfg,crypto.randomUUID(),1000);
   const item=m.partsFor(cfg)[1][0];
   const historical=structuredClone(s);
   historical.phase='incomplete';historical.parts[0].closed=1200;
   const saved=JSON.stringify(s);
   for(const category of ['practice','review',undefined]){
     globalThis.QabasQuestionSources={...classifier,classify:q=>q.id===item.localId?category:classifier.classify(q)};
     check(!m.partsFor(cfg).length&&!m.localItems(4,'science',1),'unsafe load');
     check(m.partsFor({...cfg,scope:'math'}).length===1,'unrelated model');
     check(!engine.validate(s)&&engine.validate(historical),'resume or history');
     check(engine.advance(s,{type:'select',value:1,part:0,index:0},1200)===s,'active');
     let blocked=false;try{engine.startReview(cfg,'new',2000)}catch{blocked=true}
     check(blocked&&JSON.stringify(s)===saved,'start or saved answers');
   }
   globalThis.QabasQuestionSources=undefined;
   check(!m.partsFor(cfg).length,'missing classifier');
   globalThis.QabasQuestionSources=classifier;
   check(!m.originalItem({...item,sourceType:'official',timssPublication:{relationship:'adapted'}}),'official bypass');
   check(!m.originalItem({id:'missing',sourceType:'official'}),'unknown');
   check(engine.validate(s),'restored');
   return {weights:[...weights],summary,excluded:[...excluded.values()].map(r=>[...r.slice(0,4),r[4].join(' | ')]),unique:used.size};
 });
 assert.equal(audit.unique,479);assert.equal(audit.summary.length,52);
 for(const [file,rows] of [['original-forms',[['الصف','النطاق','النموذج','العدد','أصلية','تدريبية','غير مصنفة','الأصالة'],...audit.summary]],['retired-items',[['الصف','المادة','معرف البند','سبب الاستبعاد','التخطيط:النموذج'],...audit.excluded]]]){
   const path='docs/timss-2027/'+file+'.csv',csv=rows.map(r=>r.join(',')).join('\n')+'\n';
   if(process.env.QABAS_WRITE_AUDIT==='1')fs.writeFileSync(path,'\ufeff'+csv);
   else assert.equal(fs.readFileSync(path,'utf8').replace(/^\ufeff/,'').replaceAll('\r\n','\n'),csv);
 }
const evidence=new Map();
 for(const line of fs.readFileSync('docs/timss-2027/cycle-weights.csv','utf8').trim().split(/\r?\n/).slice(1)){
   const cells=Array.from(line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g),m=>m[1].replaceAll('""','"'));
   if(cells.length!==16)throw Error('Malformed cycle record '+cells[0]);
   if(evidence.has(cells[0]))throw Error('Duplicate evidence '+cells[0]);
   evidence.set(cells[0],cells);
 }
 const missing=[];
 for(const [id,points] of audit.weights){
   const row=evidence.get(id);
   if(!row||!row[3]||!row[4]||!row[5]||Number(row[6])!==points||!row[7])missing.push(id);
 }
 console.log('cycle references',audit.weights.length-missing.length,'unresolved',missing.length);
 if(process.env.QABAS_REQUIRE_CYCLE==='1')assert.equal(missing.length,0,'Cycle or original score evidence missing for '+missing.length+' items: '+missing.slice(0,5).join(', '));
 // Persist a previously valid attempt, then withdraw one source before reopening.
 await p.click('.ts-dialog [data-ts=close]');
 const prior=await p.evaluate(async()=>{
   const {storageName,partsFor}=await import('./timss-sim/local-review.mjs');
   const {startReview,advance}=await import('./timss-sim/session.mjs');
   const cfg={grade:4,scope:'math',mode:'training',set:1};
   const old=startReview(cfg,crypto.randomUUID(),Date.now());
   const session=advance(old,{type:'select',part:0,index:0,value:'٣'},Date.now());
   if(session.parts[0].answers[0]!=='٣')throw Error('fixture edit');
   const key=qbKey(storageName+qbLessonProfileSuffix());
   localStorage.setItem(key,JSON.stringify({version:1,history:[],session}));
   return {key,session,id:partsFor(cfg)[0][0].localId};
 });
 await p.reload();
 await p.waitForSelector('.ts-question');
 await p.evaluate(id=>{
   const real=QabasQuestionSources;
   globalThis.QabasQuestionSources={...real,classify:q=>q.id===id?'practice':real.classify(q)};
 },prior.id);
 await p.click('[data-ts=go][data-value="1"]');
 assert.equal(await p.locator('.ts-question input[name=free]').inputValue(),'٣');
 // Reopen with the classification change present at bank load.
 await p.route('**/qabas-question-source.js*',async route=>{
   const response=await route.fetch();
   const body=(await response.text())+'\n;{const real=QabasQuestionSources;globalThis.QabasQuestionSources={...real,classify:q=>q.id==='+JSON.stringify(prior.id)+'?"practice":real.classify(q)}}';
   await route.fulfill({response,body});
 });
 await p.reload();await p.click('button[data-ts-open]');await p.waitForSelector('.ts-dialog [name=set]');
 assert.equal(await p.locator('.ts-question').count(),0);
 assert.equal(await p.locator('.ts-dialog [name=set] option[value="1"]').count(),0);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),prior.key);
 assert.deepEqual((await read()).session.parts[0].answers,prior.session.parts[0].answers);
 const retained=(await read()).session;
 await p.selectOption('.ts-dialog [name=scope]','science');
 await p.click('[data-ts=ready]');await p.click('[data-ts=start]');await p.waitForSelector('.ts-question');
 assert.deepEqual((await read()).suspended,[retained]);
 console.log('PASS original',audit.summary.length,audit.unique,audit.excluded.length);
 }finally{await browser.close()}
}
module.exports=run;
if(require.main===module){
 const server=require('./serve-timss-local.cjs');
 run('http://127.0.0.1:8712/qabas-learning/').catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
}
