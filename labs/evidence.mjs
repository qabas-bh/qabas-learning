// Evidence requirements for investigations with explicitly controlled variables.
// Activities that explore cases without a fixed comparison retain two distinct readings.
import {evaluate} from './models.mjs';
import {energyForTemperature,waterState} from './water-state.mjs';

const rules={
  place:[1], 'place-millions':[1], cells:[0], volume:[2], linear:[1],
  'rectangle-perimeter':[0], 'cube-measure':[2], 'equal-fractions':[1],
  'pressure-area':[1], 'power-tiles':[1], 'scientific-notation':[1],
  'surface-friction':[0], 'slope-intercept':[1], pythagoras:[0,1],
  'sequence-step':[2], 'uniform-motion':[1], 'constant-acceleration':[0,1],
  'powers-of-ten':[1], 'fractions-of-whole':[1], 'fraction-numberline':[0],
  'cross-products':[1], 'matter-properties':[1], 'kite-diagonals':[0,1],
  'pyramid-surface':[1], 'partial-sums-properties':[3], 'divide-tens':[2],
  'polygon-similarity':[0], 'soil-infiltration':[0], 'runoff-path':[0],
  'transform-tiles':[0], 'line-ray-segment':[0], 'slope-rise-run':[1],
  'linear-relation':[0], 'addition-function':[0], 'product-function':[2],
  'expression-sentence':[2], 'translate-additive':[2], 'translate-multiplicative':[2],
  'display-choice':[1], 'sample-predict':[1], 'exact-or-estimate':[2]
};
const controlled=(a,b,axis)=>a.length===b.length&&a[axis]!==b[axis]&&a.every((value,i)=>i===axis||value===b[i]);
const doubled=(a,b,axis)=>controlled(a,b,axis)&&Math.max(a[axis],b[axis])===2*Math.min(a[axis],b[axis]);
const oneStep=(a,b,axis)=>controlled(a,b,axis)&&Math.abs(a[axis]-b[axis])===1;
const includes=(a,b,axis,value)=>a[axis]===value||b[axis]===value;
const waterPhase=reading=>waterState(reading[1]??energyForTemperature(reading[0])).phase;
const roundingMidpoint=reading=>reading[0]%(10**reading[1])===5*10**(reading[1]-1);
const special={
  area:(a,b)=>evaluate('area',a)?.area!==evaluate('area',b)?.area,
  water:(a,b)=>waterPhase(a)!==waterPhase(b),
  place:(a,b)=>controlled(a,b,1)&&a[0]!==0,
  'place-millions':(a,b)=>controlled(a,b,1)&&a[0]!==0,
  'scientific-notation':(a,b)=>oneStep(a,b,1),
  'round-wholes':(a,b)=>controlled(a,b,0)&&(roundingMidpoint(a)||roundingMidpoint(b)),
  'probability-bag':(a,b)=>Math.sign(a[0]-4)!==Math.sign(b[0]-4),
  solution:(a,b)=>doubled(a,b,1),
  'equal-fractions':(a,b)=>doubled(a,b,1),
  'direct-variation':(a,b)=>doubled(a,b,1),
  'drawing-scale':(a,b)=>doubled(a,b,0),
  'count-outcomes':(a,b)=>doubled(a,b,1),
  'circle-measures':(a,b)=>doubled(a,b,0),
  'measure-sphere':(a,b)=>doubled(a,b,0),
  'rectangle-perimeter':(a,b)=>oneStep(a,b,0),
  'cube-measure':(a,b)=>oneStep(a,b,2),
  volume:(a,b)=>oneStep(a,b,2),
  planets:(a,b)=>includes(a,b,0,3)&&includes(a,b,0,4),
  digestion:(a,b)=>a[0]!==b[0]&&includes(a,b,0,3),
  'food-chain':(a,b)=>includes(a,b,0,1)&&includes(a,b,0,2),
  'classify-angle':(a,b)=>a[0]!==b[0]&&includes(a,b,0,90),
  'ph-scale':(a,b)=>Math.sign(a[0]-7)!==Math.sign(b[0]-7),
  'plant-light':(a,b)=>controlled(a,b,0)&&a[1]===1&&a[2]===1,
  'runoff-path':(a,b)=>controlled(a,b,0)&&a[1]===1,
  'work-energy':(a,b)=>controlled(a,b,1)&&includes(a,b,1,0),
  'two-step-balance':(a,b)=>controlled(a,b,3)&&[a,b].some(v=>{const x=evaluate('two-step-balance',v);return x?.left===x?.right}),
  'both-sides':(a,b)=>controlled(a,b,3)&&[a,b].some(v=>{const x=evaluate('both-sides',v);return x?.left===x?.right}),
  'construct-square':(a,b)=>controlled(a,b,1)&&includes(a,b,1,2),
  'construct-rectangle':(a,b)=>controlled(a,b,2)&&includes(a,b,2,2),
  'construct-triangle':(a,b)=>controlled(a,b,3)&&includes(a,b,3,2)
};
export function evidencePair(id,readings){
  if(!Array.isArray(readings))return null;
  for(let i=0;i<readings.length;i++)for(let j=i+1;j<readings.length;j++){
    const a=readings[i],b=readings[j];
    if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length||!a.length)continue;
    if(special[id]){
      if(special[id](a,b))return [i,j];
    }else if(rules[id]){
      if(rules[id].some(axis=>controlled(a,b,axis)))return [i,j];
    }else if(a.some((value,k)=>value!==b[k]))return [i,j];
  }
  return null;
}
export function evidenceGuidance(id){
  if(id==='solution')return 'ثبّت كتلة السكر، وسجّل قراءة أخرى يكون فيها حجم المحلول ضعف الحجم الأول.';
  if(id==='area')return 'قارن مستطيلين لهما المحيط نفسه ومساحتان مختلفتان.';
  if(id==='water')return 'سخّن الماء أو برّده حتى تلاحظ تغيّر حالته، ثم سجّل القراءة.';
  if(id==='round-wholes')return 'ثبّت منزلة التقريب، وجرّب عددًا في منتصف المسافة بين قيمتين.';
  if(id==='probability-bag')return 'غيّر عدد الكرات حتى تتغير فئة احتمال السحب.';
  if(id==='cells')return 'قارن العينتين عند درجة التكبير نفسها.';
  if(['direct-variation','drawing-scale','count-outcomes','circle-measures','measure-sphere','equal-fractions'].includes(id))return 'قارن القراءة بقراءة يتضاعف فيها المقدار المطلوب في هدف التجربة.';
  if(id==='planets')return 'سجّل متوسط بُعد الأرض والمريخ.';
  if(id==='digestion')return 'تتبّع المسار حتى الأمعاء الدقيقة وقارن وظيفتها بمحطة أخرى.';
  if(id==='food-chain')return 'سجّل الجرادة والضفدع لتتبّع انتقال الطاقة.';
  if(id==='classify-angle')return 'سجّل الزاوية القائمة وزاويةً أخرى للمقارنة.';
  if(id==='ph-scale')return 'انتقل إلى فئة مختلفة على تدريج الرقم الهيدروجيني.';
  if(id==='plant-light')return 'ثبّت الماء وثاني أكسيد الكربون، وقارن وجود الضوء بغيابه.';
  if(id==='work-energy')return 'ثبّت القوة وقارن حركة الجسم بحالة عدم تحرّكه.';
  if(id==='runoff-path')return 'أبقِ المطر هاطلًا وقارن مسارَي الماء.';
  if(['two-step-balance','both-sides'].includes(id))return 'ثبّت المعادلة وجرّب قيمة لس تجعل طرفيها متساويين.';
  if(id.startsWith('construct-'))return 'ثبّت القياسات وتابع خطوات الإنشاء حتى يكتمل الشكل.';
  if(rules[id]||special[id])return 'ثبّت الإعدادات الأخرى وغيّر العامل المطلوب في هدف التجربة، ثم سجّل القراءة.';
  return 'سجّل قراءة أخرى بإعدادات مختلفة.';
}
const ar=value=>new Intl.NumberFormat('ar-BH',{numberingSystem:'arab',useGrouping:false}).format(value);
export const solutionComparison=Object.freeze({
  prompt:'عند مضاعفة حجم محلول السكر مع ثبات كتلته، كيف يتغيّر التركيز؟',
  answers:['ينخفض إلى النصف','يتضاعف','يبقى ثابتًا'],correct:0,
  feedback:'عند ثبات كتلة السكر ومضاعفة حجم المحلول، يصبح التركيز نصف قيمته الأولى.'
});
export function solutionPrompt(readings){
  const pair=evidencePair('solution',readings);
  if(!pair)return solutionComparison.prompt;
  const [a,b]=pair.map(i=>readings[i]).sort((x,y)=>x[1]-y[1]);
  return 'في قراءتيك، بقيت كتلة السكر '+ar(a[0])+' غ، وزاد حجم المحلول من '+ar(a[1])+' مل إلى '+ar(b[1])+' مل. كيف تغيّر التركيز؟';
}
