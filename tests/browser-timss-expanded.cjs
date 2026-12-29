const assert=require('node:assert/strict');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
async function run(base){
 assert.equal(new URL(base).hostname,'127.0.0.1');
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 await p.goto(base+'index.html?timssReview=1#learning-hub~test');
 await p.click('[data-ts-open]');
 await p.waitForSelector('.ts-dialog [name=set]');
 const auditArchive=()=>p.evaluate(async()=>{
 const {partsFor,archivedParts,reviewEdition}=await import('./timss-sim/local-review.mjs');
 const {startReview,advance,validate}=await import('./timss-sim/session.mjs');
 const {mark,report}=await import('./timss-sim/assessment.mjs');
 const {assignments}=await import('./timss-sim/review-forms.mjs');
 const ids=new Set(),counts={forms:0,combined:0,images:0},issues=[];
 function sample(q){
  if(q.type==='written')return 'إجابة للمراجعة';
  if(q.type==='choice')return q.answer;
  const [kind,...k]=q.answerRule;
  switch(kind){
   case 'linear':return k[1]+k[0]+(+k[2]>=0?'+':'')+k[2];
   case 'equation-difference':return k[2]+'+'+k[0]+'='+k[1];
   case 'list':return k.join('، ');
   case 'any-list':return k[0].join('، ');
   case 'g8-unit':return k[0]+' '+(k[1]||'');
   case 'g8-choices':return k.join('؛').replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
   case 'mask':case 'decimal-between':case 'increasing-mask':case 'g8-simple-algebraic-fraction':return k.at(-1);
   default:return k[0];
  }
 }
 for(const grade of [4,8])for(const scope of ['math','science','both']){
 const size=scope==='both'?Math.min(...['math','science'].map(k=>assignments[k+grade].length)):assignments[scope+grade].length;
 for(let set=2;set<=size+1;set++){
 const cfg={grade,scope,set,layout:2,mode:'training'},parts=archivedParts(cfg),retired=!partsFor(cfg).length;
 if(!parts.length)throw Error(scope+grade+" set "+set);let s=retired?{
   ...cfg,id:crypto.randomUUID(),edition:reviewEdition,started:1000,deadline:999999,finished:2000,
   hiddenAt:null,revision:1,events:[],part:parts.length-1,index:0,phase:'complete',
   parts:parts.map(items=>({subject:items[0].subject,ids:items.map(q=>q.id),closed:2000,
     answers:items.map(sample),times:items.map(()=>1),started:1000,since:1000}))
 }:startReview(cfg,crypto.randomUUID(),1000),t=1000,pending=0,total=0;
 const act=(type,value)=>{if(retired)return;s=advance(s,{type,value,index:s.index,part:s.part},++t)};
 for(const [pi,questions] of parts.entries()){
 if(pi)act('continue');
 if(scope!=='both')await Promise.all(questions.filter(q=>q.graph).map(async q=>{
 const im=new Image();im.src=q.graph;await im.decode();counts.images++;
 }));
 for(const [index,q] of questions.entries()){
 const value=sample(q),written=q.type==='written';
 if(scope!=='both'){
 if(ids.has(q.id))throw Error(q.id);ids.add(q.id);
 counts[q.type]=(counts[q.type]||0)+1;
 if(mark(q,null).status!=='blank')throw Error(q.id);
 if(!written&&mark(q,q.type==='choice'?(value+1)%q.options.length:'خطأ').status!=='wrong')throw Error('wrong '+q.id);
 }
 if(index)act('go',index);
 act('select',value);
 if(s.parts[pi].answers[index]!==value||mark(q,value).status!==(written?'review':'correct'))issues.push([q.id,value,mark(q,value).status]);
 pending+=Number(written);total++;
 }
 act('submit');
 }
 s=JSON.parse(JSON.stringify(s));
 if(!validate(s))throw Error('restore '+scope+grade+set);
 const r=report(s);
 if(!issues.length&&(r.pending!==pending||r.max!==total||r.points!==total-pending))throw Error('report');
 counts[scope==='both'?'combined':'forms']++;
 }}
 return {counts,issues};
 });
 const click=x=>p.click('.ts-dialog [data-ts="'+x+'"]',{timeout:5000});
 const jump=i=>p.click('.ts-dialog [data-ts=go][data-value="'+i+'"]',{timeout:5000});
 await p.selectOption('.ts-dialog [name=scope]','math');
 await p.selectOption('.ts-dialog [name=set]','6');
 await click('ready');await click('start');
 await jump(15);
 const multi=p.locator('.ts-question input[name=multi]');
 for(const i of [2,4,5,8,10,11])await multi.nth(i).check();
 await jump(13);await p.fill('.ts-question input[name=free]','٣');
 await jump(8);await p.fill('.ts-question textarea','محاولة <b>١</b>');
 const svg=p.locator('.ts-question [data-ink]');
 await svg.scrollIntoViewIfNeeded();
 const box=await svg.boundingBox();
 await p.click('[data-magnify]');
 assert((await svg.boundingBox()).width>box.width);
 await p.click('[data-magnify]');
 assert.equal(await p.locator('[data-pen]').count(),0);
 // A stored pre-update drawing must survive a reload even without an active tool.
 const storageKey=await p.evaluate(async()=>qbKey((await import('./timss-sim/local-review.mjs')).storageName+qbLessonProfileSuffix()));
 await p.addInitScript(key=>{
   const data=JSON.parse(localStorage.getItem(key));
   if(!data?.session)return;
   const s=data.session,answers=s.parts[s.part].answers;
   answers[s.index]={text:answers[s.index],lines:['20,20 90,80']};
   localStorage.setItem(key,JSON.stringify(data));
 },storageKey);
 await p.reload();
 await p.waitForSelector('.ts-question textarea',{timeout:5000});
 assert.equal(await svg.locator('polyline').count(),1);
 assert.equal(await p.inputValue('.ts-question textarea'),'محاولة <b>١</b>');
 assert(await p.locator('.ts-question').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await jump(15);assert.equal(await p.locator('.ts-question :checked').count(),6);
 await jump(13);assert.equal(await p.inputValue('.ts-question input[name=free]'),'٣');
 await click('review');await click('confirm');await click('submit');
 await p.click('.ts-dialog [data-ts-records]');
 await p.waitForSelector('.ts-records h3');
 assert.equal(await p.locator('.ts-records polyline').count(),1);
 const text=await p.textContent('.ts-records');
 assert.match(text,/صحيحة ٢/);assert.match(text,/بانتظار مراجعة المعلم ١/);
 assert.match(text,/خاطئة ٠/);assert.match(text,/محاولة <b>١<\/b>/);
 assert.deepEqual(errors,[]);
 console.log('PASS expanded UI, reload and pending grade');
 const counts=await auditArchive();
 assert.deepEqual(counts.issues,[]);
 assert.deepEqual(counts.counts,{forms:34,combined:12,images:421,choice:218,written:329,'short-answer':93,'multiple-select':9});
 }finally{await b.close()}
}
module.exports=run;
