const test=require('node:test'),assert=require('node:assert/strict');
const ready=Promise.all(['session','assessment','practice','reports'].map(name=>import('../timss-sim/'+name+'.mjs')));
test('TIMSS exact optional numerical equivalence, missing, zero and invalid denominator',async()=>{
  const [,{mark}]=await ready;
  const q={type:'number',answer:'1/2',points:1,rubric:{equivalent:true}};
  for(const v of ['٠٫٥','٢/٤','0.50'])assert.equal(mark(q,v).status,'correct');
  for(const v of ['1/0',0,'0.500001'])assert.equal(mark(q,v).status,'wrong');
  assert.equal(mark({...q,rubric:{}},'2/4').status,'wrong');
  assert.equal(mark(q,null).status,'blank');
});
test('TIMSS matching, cells, drag targets and geometry use individual criteria',async()=>{
  const [,{mark}]=await ready;
  for(const type of ['match','table','drag']){
    const q={type,points:3,rubric:{criteria:[{key:'a',answer:'b',points:2},{key:'c',answer:1,points:1}]}};
    assert.equal(mark(q,{a:'b'}).points,2);
    assert.equal(mark(q,{a:'b'}).status,'partial');
    assert.equal(mark(q,{a:'b',c:1}).status,'correct');
    assert.equal(mark(q,{}).status,'blank');
  }
  const q={type:'drawing',points:1,rubric:{criteria:[{key:'A',x:1,y:1,radius:1,points:1}]}};
  assert.equal(mark(q,{A:{x:1,y:2}}).status,'correct');
  assert.equal(mark(q,{A:{x:1,y:3}}).status,'wrong');
  assert.equal(mark({...q,rubric:{}},'freehand').status,'review');
});
test('TIMSS written exemplars score only known responses and pending points stay pending',async()=>{
  const [,{mark,total}]=await ready;
  const q={type:'written',points:2,rubric:{examples:[{text:'تبخر',points:1},{text:'تبخر الماء بفعل الحرارة',points:2}]}};
  assert.equal(mark(q,'تبخر').status,'partial');
  assert.equal(mark(q,'تبخر الماء بفعل الحرارة').status,'correct');
  const r=mark(q,'اكتسبت الجسيمات طاقة');
  assert.equal(r.points,null);assert.equal(r.status,'review');assert.equal(total([r]).pending,2);
});
test('All 80 rubrics, 160 distinct targeted prompts and lesson/lab joins',async t=>{
  const [{banks,createPractice,advance,score},{report,groups},{exercise},{routes}]=await ready;
  const {catalog}=await import('../labs/catalog.mjs');
  const tasks=new Set();let labCount=0;
  for(const grade of [4,8]){
    let s=createPractice({grade,scope:'both',mode:'training'},'sample',100);
    for(const [i,p] of s.parts.entries()){
      if(i)s=advance(s,{type:'continue',part:0},5100);
      for(const [j,q] of banks[grade][p.subject].entries()){
        s.parts[i].answers[j]=q.answer;
        const {lesson,lab}=routes(q);
        assert.equal(lesson,'#qb-lessons-timss'+grade+p.subject+'~lesson='+q.lessonId);
        if(lab){
          labCount++;
          assert(catalog.some(l=>lab==='#qb-labs-'+l.path+'~review='+l.id&&l.path==='timss'+grade+p.subject&&l.lesson===q.lessonId));
        }
        for(const stage of [0,1]){
          const x=exercise(q.id,stage);
          assert(x.prompt&&x.options[x.answer]&&x.options[0]!==x.options[1]);
          assert.notEqual(x.prompt,q.prompt);tasks.add(x.prompt);
        }
      }
      s=advance(s,{type:'submit',part:i},i?7100:1100);
      if(!i)assert.equal(report(s),null);
    }
    const r=report(s);assert.equal(r.elapsed,3000);assert.equal(score(s),40);assert.equal(r.points,40);
    assert.equal(groups(r.rows,'cognitive').length,3);
  }
  assert.equal(tasks.size,160);t.diagnostic('lab links '+labCount);
});
test('TIMSS excludes cancelled, unfinished and unattempted from repeat errors',async()=>{
  const [{createPractice,advance},{report,plan}]=await ready;
  const start=n=>createPractice({grade:4,mode:'training',scope:'math'},String(n),n);
  const finish=(n,type)=>{const s=start(n);s.parts[0].answers[1]=1;return advance(s,{type,part:0},n+10)};
  const cancelled=finish(10,'stop'),first=finish(30,'submit'),now=finish(50,'submit');
  assert.equal(report(cancelled),null);assert.equal(report(start(90)),null);
  const list=plan(now,[cancelled,first,now]);
  assert.equal(list[0].repeats,1);assert.equal(list[1].repeats,0);
});
test('Every reviewed task has a matching prompt, key, explanation and student reference',async()=>{
  const [{banks},,{exercise}]=await ready;
  const rows=require('node:fs').readFileSync(require.resolve('../docs/timss-2027/practice-review.md'),'utf8').split(/\r?\n/).filter(s=>s.startsWith('|qb27'));
  assert.equal(rows.length,160);
  for(const q of Object.values(banks).flatMap(b=>Object.values(b).flat())) {
    for(const stage of [0,1]){
      const id=q.id+'-'+'AB'[stage];
      const row=rows.find(s=>s.startsWith('|'+id+' '));
      const x=exercise(q.id,stage);
      assert.ok(row && x.explanation && row.includes(x.prompt) && row.includes('**'+x.options[x.answer]+'**') && row.includes(x.explanation),id);
      assert.match(row,/edunet\.bh.*#p=\d+/);
      assert.match(row,/#page=\d+|دون دليل مطابق/);
    }
  }
});
test('Old responses retain the original task and key across review revisions',async()=>{
  const [,,{exercise}]=await ready;
  const old=exercise('qb27-math4-07',0,1),current=exercise('qb27-math4-07',0);
  assert.match(old.prompt,/سيارات/);
  assert.equal(old.options[old.answer],'٤');
  assert.equal(current.options[current.answer],'٣');
  assert.equal(old.explanation,'');
});
