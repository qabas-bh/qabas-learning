const test=require('node:test');
const assert=require('node:assert/strict');
const engine=import('../timss-sim/session.mjs');
const plans=[
  [4,'math',{'الأعداد':10,'الهندسة والقياس':6,'البيانات':4},[8,8,4]],
  [4,'science',{'علوم الحياة':9,'العلوم الفيزيائية':7,'علوم الأرض':4},[7,8,5]],
  [8,'math',{'الأعداد':6,'الجبر':6,'الهندسة والقياس':4,'البيانات والاحتمال':4},[7,8,5]],
  [8,'science',{'الأحياء':7,'الكيمياء':4,'الفيزياء':5,'علوم الأرض':4},[7,7,6]]
];
for(const [grade,subject,domains,cognitive] of plans){
  test('qb27 blueprint and scoring '+subject+grade,async()=>{
    const {banks,score,advance,createPractice,validate}=await engine;
    const rows=banks[grade][subject];
    const points=(field,value)=>rows.reduce((n,q)=>n+(q[field]===value?q.points:0),0);
    for(const [domain,n] of Object.entries(domains))assert.equal(points('domain',domain),n);
    assert.deepEqual(['المعرفة','التطبيق','الاستدلال'].map(v=>points('cognitive',v)),cognitive);
    assert(rows.some(q=>q.type==='order'));
    assert.equal(rows.length,20);
    for(const wrong of [false,true]){
      let s=createPractice({grade,scope:subject,mode:'training'},'id',0);
      for(const [i,q] of rows.entries()){
        assert.equal(q.subject,subject);assert.equal(q.grade,grade);
        assert.equal(s.parts[0].ids[i],q.id);
        assert.equal(q.id,'qb27-'+subject+grade+'-'+String(i+1).padStart(2,'0'));
        assert.match(q.lessonId,/^\d+-\d+$/);
        assert(q.lesson&&q.skill&&q.explanation&&q.origin==='قَبَس، تأليف');
        assert.equal(new Set(q.options).size,q.type==='number'?0:4);
        if(q.type==='choice')assert(q.options[q.answer]);assert.equal(q.points,1);
        for(const row of q.table||[])assert.equal(row.length,q.table[0].length);
        for(const text of [q.prompt,...q.options,...(q.table||[]).flat(),q.explanation]){
          assert(text.trim());assert.doesNotMatch(text,/[<>0-9&]/);
        }
        s=advance(s,{type:'go',part:0,value:i},1);
        s=advance(s,{type:'select',part:0,index:i,value:!wrong?q.answer:q.type==='order'?'0123':q.type==='number'?q.answer+1:(q.answer+1)%4},2);
        assert(validate(s));assert.equal(score(s),null);
      }
      assert.equal(score(advance(s,{type:'submit',part:0},3)),wrong?0:20);
      s.parts[0].ids.reverse();assert(!validate(s));
    }
  });
}
test('legacy form retains its own questions, limits and deadline',async()=>{
  const {createPractice,questions,advance,score,validate}=await engine;
  const s=createPractice({grade:4,scope:'math',mode:'strict'},'legacy',0,'demo-1');
  assert(validate(s));assert.equal(questions(s).length,3);
  assert.equal(advance(s,{type:'select',index:0,part:0,value:3},1),s);
  const saved=advance(s,{type:'select',index:0,part:0,value:0},1);
  assert.equal(score(advance(saved,{type:'tick'},2160000)),1);
});

test('review preserves the complete qb27-1 presentation and scoring on resume',async()=>{
  const {createPractice,questions,validate,advance,score}=await engine;
  const {createHash}=require('node:crypto');
  const hashes=[
    '31013fad01f31ba4db7de18f48bf44690b44c1de61d3cc952e58e0e841619026',
    '6f7367218ecf52f0f90f569e8ef6ba6e5dd9d8caab92719c9934e7fb7a1a068d',
    '44c773773e3ed3b599405162c7e64092c41897864d209d2b608a0d2a6a827221',
    '743a95e9744f7935076435dd8d5506e374f39a1cc1265991d8a506753382213a'
  ];
  for(const [grade,scope] of plans){
    let s=createPractice({grade,scope,mode:'training'},'old',1,'qb27-1');
    const form=questions(s);
    assert.equal(createHash('sha256').update(JSON.stringify(form)).digest('hex'),hashes.shift());
    for(const [index,q] of form.entries()){
      s=advance(s,{type:'go',part:0,value:index},2);
      s=advance(s,{type:'select',part:0,index,value:q[2]},3);
    }
    s=JSON.parse(JSON.stringify(s));
    assert(validate(s));
    assert.equal(score(advance(s,{type:'submit',part:0},4)),20);
  }
});
test('reviewed curriculum links, arithmetic and individual ledger',async()=>{
  const {banks}=await engine;
  const ledger=require('node:fs').readFileSync(require('node:path').join(__dirname,'../docs/timss-2027/item-review.md'),'utf8');
  for(const [grade,scope] of plans)for(const q of banks[grade][scope]){
    assert.equal(ledger.split('|'+q.id+'|'+q.lessonId+' · '+q.skill+'|').length,2);
  }
  assert.equal(banks[4].math[5].answer,23*3);
  assert.equal(banks[8].math[16].lessonId,'10-4');
  assert.equal(banks[8].math[16].answer,20-4);
  const steam=banks[4].science[14];
  assert.match(steam.options[steam.answer],/بخار الماء في الهواء/);
});
