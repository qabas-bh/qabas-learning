const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const read=name=>readFileSync(path.join(__dirname,'../docs/timss-2027',name+'.csv'),'utf8').replace(/^\uFEFF/,'');
const csv=txt=>txt.trimEnd().split(/\r?\n/).map(line=>line.slice(1,-1).split('","').map(v=>v.replaceAll('""','"')));
test('cycle audit accounts for every prior item without imputing missing weights',()=>{
 const [header,...rows]=csv(read('cycle-weights'));
 assert.ok(rows.every(r=>r.length===header.length));
 const previous=rows.filter(r=>r[10]==='غير مثبت');
 assert.equal(previous.length,434);
 assert.equal(previous.filter(r=>r[6]==='1').length,54);
 assert.equal(previous.filter(r=>r[6]==='2').length,6);
 const pending=previous.filter(r=>r[6]==='غير مثبت');
 assert.equal(pending.length,374);
 assert.ok(pending.every(r=>r[11]&&r[12]&&!r[7]));
 const active=new Set(csv(read('weighted-forms')).slice(1).map(r=>r[3]));
 for(const r of rows){
   if(r[6]==='2')assert.ok(!active.has(r[0]),r[0]);
   if(r[6]!=='غير مثبت')assert.ok(r[3]&&r[4]&&r[7].includes('!'),r[0]);
 }
});
test('thirty unique Grade 8 released IDs, reviewed keys and balanced number topics',async()=>{
 const {numbers,replacements}=await import('../timss-sim/released-numbers.mjs');
 assert.equal(numbers.length,30);
 assert.equal(new Set(numbers.map(q=>q.prompt)).size,30);
 const seen=new Set();
 for(const form of replacements.math8){
   const ids=Object.values(form).filter(x=>typeof x==='string');
   assert.equal(ids.length,6);
   const topics={};
   for(const id of ids){
     assert.ok(!seen.has(id));seen.add(id);
     const q=numbers.find(x=>x.id===id);
     assert.equal(q.points,1);
     assert.ok(q.cell&&q.page>0&&q.options[q.answer]&&q.explanation);
     topics[q.topic]=(topics[q.topic]||0)+1;
   }
   assert.deepEqual(Object.values(topics),[2,2,2]);
 }
 assert.equal(seen.size,30);
 assert.equal(numbers.map(q=>'ABCDE'[q.answer]).join(''),'CDD DCC AA D B A D A C D B A B C D B A C B D B B D D B'.replaceAll(' ',''));
});
