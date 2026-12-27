const test=require('node:test'),assert=require('node:assert/strict');
const moduleReady=import('../timss-sim/session.mjs');
for(const grade of [4,8])for(const scope of ['math','science','both']){
  test('demo deadline and restore '+grade+' '+scope,async()=>{
    const {createPractice,validate,advance}=await moduleReady;
    const s=createPractice({grade,scope,mode:'training'},'a',100);
    assert.equal(s.deadline,100+(grade===4?36:45)*60000);
    const copy=JSON.parse(JSON.stringify(s));
    assert(validate(copy));
    assert.equal(advance(copy,{type:'tick'},s.deadline-1),copy);
    const closed=advance(copy,{type:'select',index:0,value:1,part:0},s.deadline);
    assert.equal(closed.phase,scope==='both'?'break':'complete');
    assert.equal(closed.parts[0].answers[0],null);
    assert.equal(advance(closed,{type:'submit',part:0},s.deadline+2),closed);
    assert(validate(closed));
  });
}
test('sealed parts and stale events',async()=>{
  const {createPractice,advance,validate}=await moduleReady;
  const s=createPractice({grade:8,scope:'both',mode:'strict'},'b',1);
  const pause=advance(s,{type:'submit',part:0},2);
  assert.equal(advance(pause,{type:'hidden',part:0},3),pause);
  const next=advance(pause,{type:'continue',part:0},4000000);
  assert(validate(next));assert.equal(next.deadline,6700000);
  for(const type of ['select','submit','continue','stop','go'])
    assert.equal(advance(next,{type,part:0,index:0,value:2},4000001),next);
});
test('strict grace and expiry precedence',async()=>{
  const {createPractice,advance}=await moduleReady;
  const s=createPractice({grade:4,scope:'science',mode:'strict'},'c',1);
  const hidden=t=>advance(s,{type:'hidden',part:0},t);
  const back=(s,t)=>advance(s,{type:'visible',part:0},t);
  assert.equal(back(hidden(100),5099).phase,'answer');
  assert.equal(back(hidden(100),5100).phase,'incomplete');
  assert.equal(back(hidden(s.deadline-100),s.deadline+6000).parts[0].reason,'time');
  assert.equal(back(hidden(100),s.deadline+6000).parts[0].reason,'departure');
});

test('strict interruptions preserve marks, timing and one terminal event',async()=>{
 const {advance,createPractice,validate}=await moduleReady;
 for(const type of ['copy','cut','paste','fullscreen-exit','page-exit','reload']){
  const initial=createPractice({grade:8,mode:'strict',scope:'both'},'strict',100);
  const apply=(s,type,t)=>advance(s,{type,part:0,index:0,value:1},t);
  const saved=apply(initial,'select',200);
  const hidden=apply(saved,'hidden',300);
  const stopped=apply(hidden,type,400);
  assert.equal(stopped.phase,'incomplete');assert(validate(stopped));
  assert.equal(stopped.parts[0].answers[0],1);
  assert.equal(stopped.deadline,initial.deadline);
  assert.deepEqual(stopped.events,[{type,part:0,at:400}]);
  assert.equal(apply(stopped,'page-exit',410),stopped);
  const pause=apply(saved,'submit',500);
  assert.equal(apply(pause,type,600),pause);
 }
});
