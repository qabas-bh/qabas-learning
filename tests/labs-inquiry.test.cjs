const {test}=require('node:test');
const assert=require('node:assert/strict');

test('a change of controls alone is not evidence of the requested contrast',async()=>{
  const {evidencePair,evidenceGuidance}=await import('../labs/evidence.mjs');
  for(const [id,first,miss,hit] of [
    ['lens-focus',[6,3],[6,4],[6,6]],
    ['earth-rotation',[12],[13],[0]],
    ['body-systems',[1,2],[0,3],[2,3]],
    ['blood-flow',[0],[3],[1]],
    ['direction-of-heat',[40,25],[35,20],[40,45]],
    ['percentage-change',[80,100],[50,80],[50,70]],
    ['square-root',[4],[5],[8]],
    ['histogram-bins',[19],[18],[20]],
    ['classify-triangle',[5,5,6],[6,5,6],[5,5,5]],
    ['division-remainder',[17,4],[18,4],[16,4]],
    ['factor-arrays',[24,6],[24,4],[24,5]],
    ['inequality-line',[2,0],[2,2],[2,1]],
    ['whole-add',[248,175],[248,179],[248,171]],
    ['whole-subtract',[352,167],[352,163],[352,161]],
    ['guess-check-grade4',[1,16],[0,16],[2,16]],
    ['guess-check-grade8',[2,29],[5,29],[6,29]]
  ]){
    assert.equal(evidencePair(id,[first,miss]),null,id);
    assert.deepEqual(evidencePair(id,[first,miss,hit]),[0,2],id);
    assert.deepEqual(evidencePair(id,[hit,first]),[0,1],id);
    assert(evidenceGuidance(id).length>10);
  }
  assert.equal(evidencePair('solution',[[4,50],[4,100]]),null);
  assert.equal(evidencePair('area',[[0],[1]]),null);
  assert.equal(evidencePair('unknown',[[0],[1]]),null);
});

test('all quantitative comparisons keep a common zero and the scale is independent of order',async()=>{
  const {controls,evaluate}=await import('../labs/models.mjs');
  const {comparisonSeries}=await import('../labs/comparison.mjs');
  let count=0;
  for(const [id,spec] of Object.entries(controls)){
    const states=[1,2].map(i=>evaluate(id,spec.map(c=>c[i])));
    const series=comparisonSeries(id,states);
    if(!series)continue;
    count++;
    assert(series.widths.every(x=>x>=0&&x<=100),id);
    assert.deepEqual(series.widths,comparisonSeries(id,states.reverse()).widths.reverse(),id);
    if(Math.max(...series.values)>0)assert.equal(Math.max(...series.widths),100,id);
  }
  assert.equal(count,26);
  assert.deepEqual(comparisonSeries('solution',[[4,200],[4,400]].map(v=>evaluate('solution',v))).widths,[100,50]);
  assert.deepEqual(comparisonSeries('work-energy',[{work:0},{work:0}]).widths,[0,0]);
});

test('the lens projects all rays onto even the most distant screen and thermal snapshots conserve the sum',async()=>{
  const {evaluate}=await import('../labs/models.mjs');
  const {visual}=await import('../labs/visuals.mjs');
  for(let f=2;f<=10;f++)for(let x=1;x<=11;x++){
    const r=evaluate('lens-focus',[f,x]);
    const svg=visual('lens-focus',r,{});
    assert.equal((svg.match(/<circle /g)||[]).length,f===x?1:3);
    assert(Math.abs(r.gap-3*Math.abs(x-f)/f)<1e-10);
    const rays=[...svg.matchAll(/H106 L([\d.]+) ([\d.]+)/g)];
    assert.equal(rays.length,3);
    for(const [,end,y] of rays)assert(+end===106+16*x&&+y>=31&&+y<=137);
  }
  for(let t=0;t<=4;t++){
    const {hot,cool}=evaluate('heat-contact',[t]);
    assert.equal(hot+cool,80);
    assert.equal(hot-cool,40/2**t);
  }
});

test('comparison quantities agree with reference relations across every selectable input',async()=>{
  const {controls,evaluate}=await import('../labs/models.mjs');
  const {comparisonSeries}=await import('../labs/comparison.mjs');
  const products=(a,b)=>a*b;
  const reference={
    area:w=>w*(8-w), solution:(g,ml)=>1000*g/ml, wave:f=>12/f, volume:(a,b,h)=>a*b*h,
    'rectangle-perimeter':(a,b)=>2*(a+b), 'square-root':s=>s*s, pythagoras:Math.hypot,
    'circle-measures':r=>Math.PI*r*r, 'sequence-step':(a,d,i)=>a+d*(i-1),
    'direct-variation':products, 'pressure-area':(force,cm2)=>force*1e4/cm2,
    'uniform-motion':products, 'constant-acceleration':products, 'power-tiles':Math.pow,
    'direction-of-heat':(a,b)=>Math.abs(b-a), 'surface-friction':(i,v)=>v*v/2**(i+1),
    'heat-contact':t=>40/2**t, 'lens-focus':(f,x)=>3*Math.abs(f-x)/f,
    'work-energy':products, 'lunar-phases':i=>[0,15,50,85,100,85,50,15][i],
    'sound-pitch':f=>f/100, 'kite-diagonals':(a,b)=>a*b/2, 'pyramid-surface':(a,h)=>a*(a+2*h),
    'measure-sphere':r=>4*Math.PI*r*r, 'polygon-interior':s=>(s-2)*180,
    'air-altitude':m=>101.325*(1-0.0065*m/288.15)**5.25588
  };
  for(const [id,expected] of Object.entries(reference)){
    function check(args){
      const spec=controls[id][args.length];
      if(spec){
        for(let v=spec[1];v<=spec[2];v+=spec[3])check([...args,v]);
        return;
      }
      const state=evaluate(id,args);
      const {values:[actual],widths}=comparisonSeries(id,[state,state]);
      assert(Math.abs(actual-expected(...args))<(id==='air-altitude'?0.2:1e-8),id+' '+args+' '+actual);
      assert(widths.every(w=>Math.abs(w-(actual?100:0))<1e-8));
    }
    check([]);
  }
});
