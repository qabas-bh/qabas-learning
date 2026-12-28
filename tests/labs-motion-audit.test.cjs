const test=require('node:test');
const assert=require('node:assert/strict');

test('Lab timelines agree with readings at start, intermediate frames, stop and beyond',async()=>{
  const {evaluate,controls}=await import('../labs/models.mjs');
  const {movingLabs,motionAt}=await import('../labs/motion-timeline.mjs');
  for(const id of movingLabs){
    const [[,lo,hi,step],[,min,max,inc]]=controls[id];
    for(let x=lo;x<=hi;x+=step)for(let y=min;y<=max;y+=inc){
      const r=evaluate(id,[x,y]);
      const stop=id==='surface-friction'?2*r.meters/y:y;
      for(const fraction of [0,.25,.5,.75,1,1.5]){
        const t=Math.min(1,fraction)*stop;
        const frame=motionAt(id,r,fraction*stop);
        const initial=id==='surface-friction'?y:id==='uniform-motion'?x:0;
        const speed=id==='surface-friction'?y*(1-t/stop):id==='uniform-motion'?x:x*t;
        assert.equal(frame.speed,speed);
        assert.equal(frame.distance,t*(initial+speed)/2);
      }
    }
  }
});
test('Lab work, thermal balance, wave speed and closed cylinder geometry',async()=>{
  const {evaluate}=await import('../labs/models.mjs');
  for(let f=2;f<=12;f+=2)for(let d=0;d<=6;d++)assert.equal(evaluate('work-energy',[f,d]).work,f*d);
  for(let i=0;i<=4;i++){
    const {hot,cool}=evaluate('heat-contact',[i]);
    assert.equal(hot+cool,80);
    assert.equal(hot-cool,40/2**i);
  }
  for(let f=1;f<=6;f++)assert.equal(evaluate('wave',[f]).wavelength*f,12);
  for(let r=2;r<=5;r++)for(let h=2;h<=6;h++)
    assert.ok(Math.abs(evaluate('surface-net',[r,h,1]).area-2*Math.PI*r*(r+h))<1e-9);
});

test('Leaf impression requires comparison of blade and exposed imprint, not burial or another specimen',async()=>{
  const {evaluate}=await import('../labs/models.mjs');
  const {evidencePair}=await import('../labs/evidence.mjs');
  for(let a=0;a<5;a++)for(let b=0;b<5;b++){
    assert.equal(evaluate('fossil-imprint',[a]).phase,a);
    assert.equal(Boolean(evidencePair('fossil-imprint',[[a],[b]])),Math.min(a,b)===0&&Math.max(a,b)===3);
  }
});
