const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const directory=path.resolve(__dirname,'../docs/timss-2027/cognition');
const decisions={...require(path.join(directory,'decisions.json')),...require(path.join(directory,'individual.json'))};
const expected={
 math4:[14,[8,8,4],[10,6,4]], science4:[9,[7,8,5],[9,7,4]],
 math8:[5,[7,8,5],[6,6,4,4]], science8:[10,[7,7,6],[7,4,5,4]]
};
for(const [key,[sets,cognition,domains]] of Object.entries(expected)){
 test(key+' new forms match both axes and the reviewed task classifications',async()=>{
  const {default:plans}=await import('../timss-sim/blueprint-data.mjs');
  const {items,forms}=plans[key];
  const course='timss'+key.at(-1)+key.slice(0,-1);
  assert.equal(forms.length,sets);
  assert.equal(new Set(items.map(([id])=>id)).size,items.length);
  assert.equal(new Set(forms.flat()).size,items.length);
  assert.equal(new Set(forms.map(f=>[...f].sort().join(','))).size,sets);
  for(const [id,c] of items){
    const k=course+':'+id;
    const reviews=Object.keys(decisions).filter(x=>x===k||x.startsWith(k+'#')).map(x=>decisions[x]);
    assert.ok(reviews.length,id);
    for(const d of reviews)assert.equal(d.alignment,['المعرفة','التطبيق','الاستدلال'][c],id);
  }
  for(const ids of forms){
    assert.equal(ids.length,20);
    assert.equal(new Set(ids).size,20);
    const rows=ids.map(index=>items[index]);
    for(const [axis,target] of [[1,cognition],[2,domains]])
      assert.deepEqual(target.map((_,i)=>rows.filter(r=>r[axis]===i).length),target);
  }
 });
}
