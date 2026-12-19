const {test}=require('node:test');
const assert=require('node:assert/strict');

test('all visual lessons retain valid choices; authored quiz figures show neutral givens',async()=>{
  const {published}=await import('../visual-lessons/catalog.mjs');
  assert.equal(Object.keys(published).length,222);
  const expected=['timss4math|3-1','timss4math|3-5','timss4math|3-6','timss4math|3-7','timss4math|3-9','timss8math|1-1','timss8math|1-5','timss4science|1-1'];
  for(const key of expected){
    const q=published[key].question;
    assert.equal(typeof q.visual,'function',key);
    const visual=q.visual();
    assert.match(visual,/<svg/);
    assert.doesNotMatch(visual,/data-qvl-focus="active"[^>]*>.*(?:١٢ − ٤ = ٨|٨ − ٨ = ٠|١٤ − ٦ = ٨)/);
  }
  assert.match(published['timss4math|3-5'].question.visual(),/خيالية/);
  assert.match(published['timss4math|3-5'].question.hints[2],/المجموع أم عن الفرق/);
  assert.match(published['timss4math|2-3'].question.prompt,/١٩٦.*٣٠٧/);
});
test('lab evidence gates are attainable for all 222 catalog entries',async()=>{
  const {catalog}=await import('../labs/catalog.mjs');
  const {controls}=await import('../labs/models.mjs');
  const {evidencePair,solutionPrompt}=await import('../labs/evidence.mjs');
  assert.equal(catalog.length,222);
  for(const lab of catalog){
    const spec=controls[lab.id],initial=spec.map(c=>c[4]),samples=[initial];
    for(const [i,c] of spec.entries())for(let n=c[1];n<=c[2];n+=c[3]){
      const v=initial.slice();v[i]=n;samples.push(v);
    }
    assert.equal(evidencePair(lab.id,[initial]),null,lab.id);
    assert.equal(evidencePair(lab.id,[initial,initial]),null,lab.id);
    assert.ok(evidencePair(lab.id,samples),lab.id);
  }
  assert.equal(evidencePair('solution',[[4,200],[4,300]]),null);
  assert.equal(evidencePair('solution',[[4,200],[5,400]]),null);
  assert.deepEqual(evidencePair('solution',[[4,200],[4,300],[4,400]]),[0,2]);
  assert.match(solutionPrompt([[3,100],[3,200]]),/٣ غ.*١٠٠ مل إلى ٢٠٠ مل/);
  assert.equal(evidencePair('volume',[[4,3,2],[5,3,3]]),null);
  assert.deepEqual(evidencePair('volume',[[4,3,2],[4,3,3]]),[0,1]);
  assert.equal(evidencePair('plant-light',[[1,1,1],[0,0,1]]),null);
  assert.deepEqual(evidencePair('plant-light',[[1,1,1],[0,1,1]]),[0,1]);
  assert.equal(evidencePair('planets',[[1],[2]]),null);
  assert.deepEqual(evidencePair('planets',[[3],[4]]),[0,1]);
});
