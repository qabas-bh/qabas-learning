const test=require('node:test'),assert=require('node:assert/strict');
const rules=import('../timss-sim/official.mjs');
for(const grade of [4,8])for(const scope of ['math','science','both'])for(const mode of ['training','strict']){
 test('no unauthorised form '+[grade,scope,mode].join(' '),async()=>{
   const {available,permitted,startSession,allowedSession}=await rules;
   const {createPractice,banks}=await import('../timss-sim/session.mjs');
   const c={grade,scope,mode,items:banks[grade].math,verified:true,official:true};
   assert.deepEqual(available(c),[]);
   assert.equal(permitted(c,'M041010'),false);
   assert.throws(()=>startSession(c,'demo',0),/authorized/);
   assert.equal(allowedSession({...createPractice(c,'old',1),model:'M041010'}),false);
 });
}
test('point distribution is weighted, missing denominators are unknown',async()=>{
 const {targets,distribution}=await rules;
 for(const key in targets){
   for(const axis of targets[key])assert.equal(axis.reduce((a,b)=>a+b),100);
   assert.equal(distribution([],key)[0][0].percent,null);
   assert.equal(distribution([{points:3,cognitiveIndex:0},{points:1,cognitiveIndex:1}],key)[0][0].percent,75);
 }
});
test('fractions and Arabic negative decimals',async()=>{
 const {parseValue}=await import('../timss-sim/workshop.mjs');
 assert.deepEqual(parseValue('−٣٫٥'),['-3.5']);
 assert.deepEqual(parseValue('٣/٤'),['3','4']);
 for(const raw of ['١/٠','١/٠٠','1/2/3','e','-','3.2/2'])assert.equal(parseValue(raw),null);
});
test('per-item elapsed includes revisits but excludes breaks',async()=>{
 const {createPractice,advance}=await import('../timss-sim/session.mjs');
 let s=createPractice({grade:4,mode:'training',scope:'both'},'id',0);
 for(const [time,type,value] of [[10,'go',1],[30,'go',0],[40,'submit'],[400,'continue'],[450,'submit']])
   s=advance(s,{type,value,part:s.part},time);
 assert.deepEqual(s.parts[0].times.slice(0,2),[20,20]);
 assert.equal(s.parts[1].times[0],50);
});
