const test=require('node:test'), assert=require('node:assert/strict');
const data={...require('../docs/timss-2027/cognition/decisions.json')};
Object.assign(data,require('../docs/timss-2027/cognition/individual.json'));
const summary=require('../docs/timss-2027/cognition/summary.json');
const taxonomy={
 math:[['Recall','Identify','Order','Compute'],['Formulate','Implement','Represent'],['Analyze','Integrate','Generalize','Justify']],
 science:[['Recognize','Describe','Provide Examples'],['Compare / Contrast / Classify','Relate','Use Models','Interpret Information','Explain'],['Predict','Design','Analyze / Synthesize','Draw Conclusions','Evaluate','Justify','Generalize']]
};
test('2027 mappings use subject-specific processes and printed framework pages',()=>{
 for(const [key,d] of Object.entries(data)){
  const subject=key.split(':')[0].slice(6),i=['المعرفة','التطبيق','الاستدلال'].indexOf(d.alignment);
  assert.ok(taxonomy[subject][i]?.includes(d.operation),key);
  assert.equal(d.frameworkPage,(subject==='math'?16:47)+Number(i===2));
  assert.ok(d.why&&d.digest);
  if(d.original)assert.ok(d.code&&d.page);
 }
});
test('original cycle is not overwritten by alignment or prior inventory',()=>{
 const find=code=>Object.values(data).find(d=>d.code===code);
 assert.equal(find('M041107').original,'التطبيق');
 assert.equal(find('M032477').original,'المعرفة');
 assert.equal(find('M032477').alignment,'التطبيق');
 assert.equal(find('S031275').original,'التطبيق');
});
test('coverage reconciles without counting pending as reviewed',()=>{
 for(const r of summary){
  for(const counts of [r.before,r.proposed,[r.original,r.practice],[r.translated,r.adapted,r.local,r.pending]])
   assert.equal(counts.reduce((a,b)=>a+b),r.questions);
  assert.equal(new Set(Object.keys(data).filter(k=>k.startsWith(r.course+':')).map(k=>k.split('#')[0])).size,r.questions-r.pending+r.partial);
  assert.equal(Object.keys(data).filter(k=>k.startsWith(r.course+':')).length,r.items-r.pendingUnits);
 }
 assert.equal(summary.reduce((a,r)=>a+r.items,0),2589);
});
