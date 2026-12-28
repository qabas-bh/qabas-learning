const test=require('node:test');
const assert=require('node:assert/strict');

test('science illustrations follow the actual controls',async()=>{
  const {expansion}=await import('../labs/expansion-models.mjs');
  const {expansionVisual}=await import('../labs/expansion-visuals.mjs');
  const scene=(id,...values)=>expansionVisual(expansion[id].run(...values),null,String);
  for(let hour=0;hour<24;hour++){
    const markup=scene('earth-rotation',hour);
    assert.equal(markup.split('rotate('+(12-hour)*15+'deg)').length,3);
  }
  for(let i=0;i<4;i++){
    for(let j=1;j<=3;j++){
      const markup=scene('body-systems',i,j);
      assert.ok(markup.includes('data-lit="true"'));
      assert.ok(markup.includes('data-value="'+j+'" aria-pressed="true"'));
    }
  }
  for(const [id,count] of [['food-chain',4],['life-stages',5],['balanced-food',3]]){
    const scenes=Array.from({length:count},(_,i)=>scene(id,i));
    assert.equal(new Set(scenes).size,count);
    for(const markup of scenes)assert.doesNotMatch(markup,/NaN|undefined/);
  }
});
