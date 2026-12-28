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

test('lab photos retain lossless WebP encoding and sufficient source pixels',()=>{
  const fs=require('node:fs'),path=require('node:path');
  const base=path.resolve(__dirname,'../labs');
  const minima={'planet-photos':1008,'cell-photos':1536,'science-photos':1200};
  const special={'indicator.webp':504,'meniscus.webp':554,'mushroom.webp':900};
  for(const [folder,min] of Object.entries(minima)){
    for(const file of fs.readdirSync(path.join(base,folder))){
      if(!file.endsWith('.webp')||file==='fossil.webp')continue;
      const data=fs.readFileSync(path.join(base,folder,file));
      assert.equal(data.toString('ascii',12,16),'VP8L',file);
      const width=1+(data.readUInt16LE(21)&0x3fff);
      assert.ok(width>=(special[file]??min),file);
    }
  }
});

test('wetland renders one selected level and keeps the field reference separate',async()=>{
  const {expansion}=await import('../labs/expansion-models.mjs');
  const {expansionVisual}=await import('../labs/expansion-visuals.mjs');
  const lab=expansion['ecosystem-changes'];
  for(const i of [0,1,2]){
    const html=expansionVisual(lab.run(i),null,String);
    assert.equal(html.match(/aria-pressed="true"/g).length,1);
    assert.ok(html.includes('data-value="'+i+'" aria-pressed="true"'));
    assert.ok(html.includes('center '+i*50+'%;opacity:1'));
    assert.match(html,/details data-visual-details[\s\S]*marsh\.webp/);
  }
});
