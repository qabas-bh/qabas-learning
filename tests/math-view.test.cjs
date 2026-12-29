const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../qabas-question-view.js');
const {mathMarkup,mathNode,listFields}=QabasQuestionView;
test('literal contexts, no fractional dates or numeric URL paths',()=>{
 for(const t of ['١٢/١/٢٠٢٧','https://example.org/1/2','ملف/١/٢.png','كم/س','م/ث','2027/01/31'])assert.equal(mathMarkup(t),t);
 assert.equal(mathMarkup('١/٢',{fractionNotation:'literal'}),'١/٢');
 assert.equal(mathMarkup('<a href="1/2">رابط</a>'),'<a href="1/2">رابط</a>');
});
test('nested powers and fraction nodes preserve structure and escape data',()=>{
 assert.equal(mathMarkup('(٢س³)⁴').match(/<sup/g).length,2);
 assert.match(mathMarkup('3/8'),/٣<\/span><span>٨/);
 assert.match(mathMarkup('س^−12'),/−١٢/);
 const h=mathNode({kind:'fraction',top:{kind:'fraction',top:'1',bottom:'2'},bottom:'<img>'});
 assert.equal(h.match(/math4-fraction/g).length,2);assert(!h.includes('<img>'));
});
test('separate requirements round trip without shifting empty values',()=>{
 const schema=listFields({id:'task',grade:8,subject:'math',answerRule:['list','1','2','3']});
 for(const v of [['','٢',''],['1','','3'],['0','2','-3']])assert.deepEqual(schema.unpack(schema.pack(v)),v);
 assert.deepEqual(schema.unpack('(١، ٢، ٣)'),['١','٢','٣']);
});
