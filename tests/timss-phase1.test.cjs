const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const lines=fs.readFileSync(path.join(root,'docs/timss-2027/phase1-review.csv'),'utf8').trim().split(/\r?\n/);
const parse=line=>line.slice(1,-1).split('","').map(value=>value.replaceAll('""','"'));
const columns=parse(lines[0]);
const rows=lines.slice(1).map(line=>{
  const cells=parse(line);
  assert.equal(cells.length,columns.length);
  return Object.fromEntries(columns.map((key,index)=>[key,cells[index]]));
});

test('phase one accounts once for each suspended item and keeps paper and cumulative items out',()=>{
  assert.equal(rows.length,575);
  assert.equal(new Set(rows.map(r=>r['المسار']+'/'+r['المعرف'])).size,575);
  const totals={timss4math:[416,6,0],timss4science:[10,39,7],timss8math:[0,4,18],timss8science:[1,11,63]};
  for(const [route,expected] of Object.entries(totals)){
    const group=rows.filter(r=>r['المسار']===route);
    assert.deepEqual(['مرشح بنيويًا','ورقي فقط','تراكمي بلا ربط مباشر'].map(value=>group.filter(r=>r['القرار']===value).length),expected);
  }
  assert.equal(rows.filter(r=>r['قرار الاستخدام الآن']==='تعليق دلالي').length,13);
  for(const r of rows){
    assert.ok(r['مبرر التصنيف']&&r['المجال بعد']&&r['ملاحظة الاعتماد']);
    if(r['القرار']!=='مرشح بنيويًا'){
      assert.equal(r['قرار الاستخدام الآن'],'مستبعد من الترشيح المباشر');
      continue;
    }
    const lesson=require(path.join(root,'lesson-summaries',r['المسار'],r['الدرس']+'.json'));
    assert.equal(lesson.skill,r['الدرس']);
    assert.equal(lesson.path,r['المسار']);
    assert.equal(lesson.term,Number(r['الفصل بعد']));
    assert.equal(lesson.references.student.reviewed,true);
    assert.equal(lesson.references.student.url,r['رابط الكتاب']);
    assert.equal(lesson.references.student.pages,r['صفحات الدرس']);
  }
});
