const test=require('node:test'),assert=require('node:assert/strict');
test('calculator primitives and excluded operations',async()=>{
 const {calculate}=await import('../timss-sim/devices.mjs');
 for(const [a,op,b,v] of [[0,'+',3,3],[0.1,'+',0.2,0.3],[7,'−',10,-3],[-3,'×',4,-12],[8,'÷',4,2],[9,'√',null,3],[-1,'√',null,null],[3,'÷',0,null],[2,'^',3,null]])assert.equal(calculate(a,op,b),v);
});
test('grade, subject and item gates',async()=>{
 const {permissions}=await import('../timss-sim/devices.mjs');
 for(const grade of [4,8])for(const subject of ['math','science']){
 const q={grade,subject,type:'number'};
 assert.deepEqual(permissions(grade,subject,q),{calculator:grade===8,pad:true,plot:false,ruler:false,protractor:false});
 assert(!permissions(grade,subject,{...q,type:'choice'}).pad);
 assert(!permissions(grade,subject,{...q,grade:12-grade}).calculator);
 assert(!permissions(grade,subject,{...q,type:'written',graph:'unverified.png'}).plot);
 }
});
