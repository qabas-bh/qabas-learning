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
 const cfg={grade,scope,set,mode:'training'},parts=partsFor(cfg);
 let s=startReview(cfg,crypto.randomUUID(),1000),t=1000,pending=0,total=0;
 const act=(type,value)=>{s=advance(s,{type,value,index:s.index,part:s.part},++t)};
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
 console.log(JSON.stringify(counts).slice(0,1200));
 assert.deepEqual(counts.issues,[]);
 assert.deepEqual(counts.counts,{forms:34,combined:12,images:421,choice:218,written:329,'short-answer':93,'multiple-select':9});
 const click=x=>p.click('.ts-dialog [data-ts="'+x+'"]',{timeout:5000});
 const jump=i=>p.click('.ts-dialog [data-ts=go][data-value="'+i+'"]',{timeout:5000});
 await p.selectOption('.ts-dialog [name=scope]','math');
 await p.selectOption('.ts-dialog [name=set]','10');
 await click('ready');await click('start');
 await jump(4);
 const multi=p.locator('.ts-question input[name=multi]');
 for(const i of [2,4,5,8,10,11])await multi.nth(i).check();
 await jump(7);await p.fill('.ts-question input[name=free]','١٤');
 await jump(10);await p.fill('.ts-question textarea','محاولة <b>١</b>');
 await p.click('[data-pen]');
 const svg=p.locator('.ts-question [data-ink]');
 await svg.scrollIntoViewIfNeeded();
 const box=await svg.boundingBox();
 await p.mouse.move(box.x+8,box.y+10);await p.mouse.down();
 await p.mouse.move(box.x+50,box.y+20,{steps:6});await p.mouse.up();
 await p.waitForFunction(()=>localStorage.getItem('qabas-next-v1-timss-demo:local-bank80').includes('"lines"'),null,{timeout:3000});
 const points=await svg.locator('polyline').getAttribute('points');
 await p.click('[data-magnify]');
 assert((await svg.boundingBox()).width>box.width);
 assert.equal(await svg.locator('polyline').getAttribute('points'),points);
 await p.click('[data-magnify]');
 await p.reload();
 await p.waitForSelector('.ts-question textarea',{timeout:5000});
 assert.equal(await svg.locator('polyline').count(),1);
 assert.equal(await p.inputValue('.ts-question textarea'),'محاولة <b>١</b>');
 assert(await p.locator('.ts-question').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 await jump(4);assert.equal(await p.locator('.ts-question :checked').count(),6);
 await jump(7);assert.equal(await p.inputValue('.ts-question input[name=free]'),'١٤');
 await click('review');await click('confirm');await click('submit');
 await p.click('.ts-dialog [data-ts-records]');
 await p.waitForSelector('.ts-records h3');
 assert.equal(await p.locator('.ts-records polyline').count(),1);
 const text=await p.textContent('.ts-records');
 assert.match(text,/صحيحة ٢/);assert.match(text,/بانتظار مراجعة المعلم ١/);
 assert.match(text,/خاطئة ٠/);assert.match(text,/محاولة <b>١<\/b>/);
 assert.deepEqual(errors,[]);
 console.log('PASS expanded UI, reload and pending grade');
 }finally{await b.close()}
}
module.exports=run;
