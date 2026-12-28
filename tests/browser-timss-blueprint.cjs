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
 const counts=await p.evaluate(async()=>{
 const {partsFor}=await import('./timss-sim/local-review.mjs');
 const {startReview,advance,validate}=await import('./timss-sim/session.mjs');
 const {criteria,packetFor,applyDecisions}=await import("./timss-sim/teacher-review.mjs");
 const {bySubject,mark,report}=await import('./timss-sim/assessment.mjs');
 const {assignments}=await import('./timss-sim/review-forms.mjs');
 const ids=new Set(),counts={forms:0,combined:0,images:0},issues=[];
 function sample(q){
  if(q.type==='written')return 'إجابة للمراجعة';
  if(q.type==='choice')return q.answer;
  if(q.type==='number')return q.answer;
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
 for(let set=1;set<=size+1;set++)for(const mode of ['training','strict']){
 const cfg={grade,scope,set,mode},parts=partsFor(cfg);
 let s=startReview(cfg,crypto.randomUUID(),1000),t=1000,pending=0,total=0;
 const act=(type,value)=>{s=advance(s,{type,value,index:s.index,part:s.part},++t)};
 for(const [pi,questions] of parts.entries()){
 if(pi)act('continue');
 if(s.layout!==4||questions.length!==20||new Set(questions.map(q=>q.localId)).size!==20)throw Error('layout');
 if(scope!=='both')await Promise.all(questions.filter(q=>q.graph).map(async q=>{
 const im=new Image();im.src=q.graph;await im.decode();counts.images++;
 }));
 for(const [index,q] of questions.entries()){
 const value=sample(q),written=q.type==='written';
 if(scope!=='both'){
 ids.add(q.id);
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
 const expected={math4:[[8,8,4],[10,6,4]],science4:[[7,8,5],[9,7,4]],math8:[[7,8,5],[6,6,4,4]],science8:[[7,7,6],[7,4,5,4]]};
 for(const g of bySubject(r.rows,grade)){
   const actual=[g.cognitive,g.domain].map(axis=>axis.map(v=>v.max));
   if(JSON.stringify(actual)!==JSON.stringify(expected[g.subject+grade]))throw Error(JSON.stringify(actual));
 }
 if(pending){
  const packet=await packetFor(s);
  const decisions=r.rows.filter(x=>x.status==='review').map(({q})=>({id:q.id,scores:criteria(q).map(()=>1),note:''}));
  const done=await applyDecisions(s,{kind:'qb-written-1-result',digest:packet.digest,decisions});
  if(report(done).points!==total||report(done).pending)throw Error('teacher');
 }
 for(const layout of [1,2,3]){
   if(partsFor({...cfg,layout}).length){
     const old=startReview({...cfg,layout},crypto.randomUUID(),1);
     if(!validate(JSON.parse(JSON.stringify(old))))throw Error('old attempt');
   }
 }
 counts[scope==='both'?'combined':'forms']++;
 }}
 return {counts,issues};
 });
 console.log(JSON.stringify(counts).slice(0,1200));
 assert.deepEqual(counts.issues,[]);
 assert.equal(counts.counts.forms,76);
 assert.equal(counts.counts.combined,28);
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
module.exports=run;
if(require.main===module){
 const server=require('./serve-timss-local.cjs');
 server.listen(8712,'127.0.0.1',()=>run('http://127.0.0.1:8712/qabas-learning/').catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()));
}
