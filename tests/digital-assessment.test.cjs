const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const sandbox=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'qabas-digital-items.js'),'utf8'),sandbox);
const items=JSON.parse(JSON.stringify(sandbox.QabasDigitalItems));
const digits=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));

test('new digital items are independently authored and mapped to reviewed textbook lesson pages',()=>{
  assert.equal(new Set(items.map(q=>q.id)).size,items.length);
  assert.deepEqual([...new Set(items.map(q=>q.path))].sort(),['timss4math','timss4science','timss8math','timss8science']);
  for(const q of items){
    assert(q.id.startsWith('qabas-digital-')&&q.prompt&&q.hint&&q.parts.length);
    const lesson=JSON.parse(fs.readFileSync(path.join(root,'lesson-summaries',q.path,q.lessonId+'.json'),'utf8'));
    assert.equal(lesson.status,'approved',q.id);assert.equal(lesson.references.student.reviewed,true,q.id);
    const pages=digits(lesson.references.student.pages).match(/\d+/g).map(Number);
    assert(q.page>=pages[0]&&q.page<=pages.at(-1),q.id);
    assert(['المعرفة','التطبيق','الاستدلال'].includes(q.cognitive),q.id);
    for(const part of q.parts){
      assert(part.prompt&&part.feedback,q.id);
      assert(part.number!==undefined||part.key,q.id);
      if(part.options)assert(part.options.includes(part.key),q.id);
      if(part.digital?.kind==='scale')assert(part.digital.values.includes(part.number),q.id);
      if(part.digital?.kind==='order'){
        assert.equal(part.answerRule[0],'list');
        assert.deepEqual(part.answerRule.slice(1).map(Number).sort((a,b)=>a-b),part.digital.steps.map((_,i)=>i+1));
      }
      if(part.chartIndex!==undefined){assert(q.chart.editable.includes(part.chartIndex));assert(Number(part.number)>=0&&Number(part.number)<=q.chart.maximum);}
    }
    if(q.chart){assert.equal(q.chart.labels.length,q.chart.values.length);assert.equal(q.chart.maximum%q.chart.step,0);}
  }
});

test('reading competition has exactly one integral third-place result and no official-source designation',()=>{
  const q=items.find(q=>q.id==='qabas-digital-m4-reading-teams');
  const possible=Array.from({length:11},(_,i)=>i).filter(n=>5<n&&n<7);
  assert.deepEqual(possible,[6]);assert.equal(q.parts[0].number,'6');
  assert.deepEqual(q.chart.values,[9,7,null,5]);assert.equal(q.hint,'بين أي فريقين يقع المركز الثالث؟');
  assert(!q.sourceGraph&&!q.timssPublication);
});

test('lab response model uses the same concentration formula and data as the existing lab',async()=>{
  const {evaluate}=await import('../labs/models.mjs');
  const q=items.find(q=>q.lab==='solution');
  const [volume,mass]=q.parts.map(p=>Number(p.number));
  const before=evaluate('solution',[4,200]),after=evaluate('solution',[mass,volume]);
  assert.equal(before.mass,after.mass);assert.equal(after.volume,2*before.volume);
  assert.equal(after.concentration,before.concentration/2);
});
