const test=require('node:test'),assert=require('node:assert/strict');
test('exact equivalent values only with explicit permission',async()=>{
 const {mark}=await import('../timss-sim/rubric.mjs');
 const q={points:2,type:'number',answer:'-1.5',rubric:{equivalent:true}};
 for(const v of ['−١ ١/٢','-۳⁄۲','-1.50'])assert.equal(mark(q,v).points,2);
 for(const v of ['-1 2/2','1/0','-1.50000000000000001',['-1.5']])assert.equal(mark(q,v).points,0);
 assert.equal(mark({...q,rubric:{}},'-3/2').points,0);
 assert.equal(mark({...q,answer:0},' ').status,'blank');
});
test('criteria only, no credit invented for intermediate values',async()=>{
 const {mark}=await import('../timss-sim/rubric.mjs');
 const q={points:3,type:'table',rubric:{criteria:[{key:'a',numeric:true,answer:'0',points:1},{key:'b',answer:'س',points:2}]}};
 for(const [v,s] of [[{},'blank'],[{a:'٠',b:''},'partial'],[{a:'1'},'wrong'],[{a:'٠',b:'س'},'correct']])assert.equal(mark(q,v).status,s);
 assert.equal(mark({...q,points:2},{a:'0'}).status,'review');
 assert.equal(mark({type:'written',points:1},{lines:[],text:''}).status,'blank');
});
