// Run node tests/build-offline-lessons.cjs after editing approved summaries.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const inventory=require('../visual-lessons/inventory.json');
const root=path.resolve(__dirname,'..','lesson-summaries');
function packs(){
  const groups=new Map();
  for(const {path:course,skill,status} of inventory){
    if(status!=='published') continue;
    const row=JSON.parse(fs.readFileSync(path.join(root,course,skill+'.json'),'utf8'));
    assert.equal(row.status,'approved');
    assert.equal(row.path,course);
    assert.equal(row.skill,skill);
    assert.ok(row.references.student.reviewed && row.references.student.pages);
    if(!groups.has(course))groups.set(course,{});
    const entries=groups.get(course);
    assert.ok(!Object.hasOwn(entries,skill));
    entries[skill]=row;
  }
  return [...groups].map(([course,entries])=>({
    file:path.join(root,'offline-'+course+'.json'),body:JSON.stringify(entries)+'\n'
  }));
}
module.exports=packs;
if(require.main===module)for(const {file,body} of packs())fs.writeFileSync(file,body);
