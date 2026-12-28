const test=require('node:test'), assert=require('node:assert/strict');
globalThis.document={currentScript:{src:'https://localhost/qabas-print.js'},documentElement:{style:{setProperty(){}}}};
globalThis.window={addEventListener(){}};
globalThis.QabasStudyName={transform:(s,f)=>f(s)};
require('../qabas-print.js');
const {cognitiveSummary,cognitiveTable}=QabasPrint;
test('compound items keep question number and exclude pending points',()=>{
 const rows=[{number:5,cognitive:'المعرفة',parts:[{status:'correct',points:2,max:2},{status:'unverified',points:0,max:4},{status:'wrong',points:0,max:1}]},
 {number:6,cognitive:'المعرفة',status:'partial',points:1,max:3}];
 const [a,b,c]=cognitiveSummary(rows);
 assert.deepEqual([a.questions,a.items,a.correct,a.wrong,a.pending,a.partial,a.points,a.max,a.rate],[2,4,1,1,1,1,3,6,50]);
 assert.deepEqual(a.numbers,[5,6]);
 assert.deepEqual([b.rate,c.rate],[null,null]);
});
test('pending, omitted, unmeasured and unknown are distinct',()=>{
 const rows=[{cognitive:'التطبيق',status:'review',points:null,max:2},{cognitive:'المعرفة',empty:true,max:1},{cognitive:'unknown',correct:true}];
 const [a,b,c]=cognitiveSummary(rows);
 assert.deepEqual([a.empty,a.rate,b.pending,b.wrong,b.rate,c.questions],[1,0,1,0,null,0]);
 assert.match(cognitiveTable(rows),/Knowing.*Applying.*Reasoning.*لم يُقَس في هذه المحاولة/);
 assert.equal(cognitiveTable([{correct:false}]),'');
});
test('learner companion exercises use explicit domains across all lessons',()=>{
 const fs=require('node:fs'),root=require('node:path').resolve(__dirname,'../lesson-summaries');
 let count=0;
 for(const file of fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.json'))){
  const {practice}=JSON.parse(fs.readFileSync(root+'/'+file));
  for(const q of practice||[]){assert.ok(['المعرفة','التطبيق','الاستدلال'].includes(q.domain),file);count++}
 }
 assert.ok(count>=666);
});

test('weighted bilingual part domains keep unknown, cancelled and pending marks out of the denominator',()=>{
 const rows=[{number:7,cognitive:'المعرفة',parts:[
  {cognitiveDomain:'Knowing',points:2,max:2,status:'correct'},
  {cognition:'Applying',points:1,max:3,status:'partial'},
  {cognitive:'التطبيق',points:0,max:4,status:'pending'},
  {cognitive:'Reasoning',max:2,status:'unanswered'},
  {cognitive:'unknown',points:1,max:1,status:'correct'},
  {cancelled:true,status:'correct',max:3,points:3}]},
  {number:8,cognitive:'applying',possible:1,points:1,status:'correct'}];
 const [k,a,r]=cognitiveSummary(rows);
 assert.deepEqual([k.points,k.max,a.points,a.max,a.rate,a.items,a.pending,a.partial,r.empty,r.rate],[2,2,2,4,50,3,1,1,1,0]);
 assert.deepEqual(a.numbers,[7,8]);
 assert.match(cognitiveTable(rows),/٥٠٪ · للمصحّح فقط/);
});
test('history retains pending and skipped rows without giving mastery credit',()=>{
 require('../qabas-mastery.js');
 const rows=[{item:'a',date:1,correct:true},{item:'a',date:2,empty:true,max:2},
  {item:'b',unverified:true,max:4},{item:'c',correct:false,hint:true}].map(r=>({...r,cognitive:'المعرفة'}));
 const model=QabasMastery.performance(rows,'timss4math',{history:true});
 const [g]=cognitiveSummary(model.cognition[0].evidence);
 assert.deepEqual([g.questions,g.empty,g.pending,g.max,g.points],[2,1,1,2,0]);
 assert.equal(QabasMastery.assessment(rows).n,1);
});
test('suggestions prioritise attempted errors and escape skill labels',()=>{
 const html=cognitiveTable([{number:1,cognitive:'التطبيق',empty:true,max:1,lessonId:'1-1'},
  {number:2,cognitive:'التطبيق',points:0,max:1,skill:'<test>',lessonId:'1-2'}]);
 assert.match(html,/&lt;test&gt;.*٢/);
 assert.doesNotMatch(html,/<test>/);
});
