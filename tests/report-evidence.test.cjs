const test=require('node:test'),assert=require('node:assert/strict');
require('../qabas-report-export.js');
test('legacy evidence preserves unknown and weighted scores',()=>{
 const rows=QabasReportExport.saved({},[{}, {points:1,max:2},{points:2,max:2},{empty:true}]).items;
 assert.deepEqual(rows.map(r=>r.status),['unverified','partial','correct','empty']);
});
test('lab retry cannot replace independent inference',()=>{
 const r=QabasReportExport.lab({responses:[0,1],firstCorrect:1,retryCorrect:1});
 assert.deepEqual([r.points,r.possible,r.items[1].hints],[0,1,1]);
 assert.equal(QabasReportExport.lab({responses:[0]}).items[0].status,'unverified');
});
test('pending is neither zero nor transferable as final',async()=>{
 const {indicators,transferRows}=await import('../timss-sim/assessment.mjs');
 const pending={status:'review',max:2,points:null};
 assert.equal(indicators([pending]).rate,null);
 assert.equal(indicators([pending,{points:1,max:2,status:'partial'}]).rate,50);
 assert.deepEqual(transferRows({phase:'complete'},{pending:2}),[]);
});
