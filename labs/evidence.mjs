// Evidence requirements for investigations with explicitly controlled variables.
// Activities that explore cases without a fixed comparison retain two distinct readings.
import {evaluate,controls} from './models.mjs';
import {energyForTemperature,waterState} from './water-state.mjs';

const rules={
  place:[1], cells:[0], volume:[2], linear:[1],
  'rectangle-perimeter':[0], 'cube-measure':[2], 'equal-fractions':[1],
  'pressure-area':[1], 'power-tiles':[1], 'scientific-notation':[1],
  'slope-intercept':[1], pythagoras:[0,1],
  'uniform-motion':[1], 'constant-acceleration':[0,1],
  'fractions-of-whole':[1], 'fraction-numberline':[0],
  'cross-products':[1], 'matter-properties':[1], 'kite-diagonals':[0,1],
  'pyramid-surface':[1], 'partial-sums-properties':[3],
  'soil-infiltration':[0], 'runoff-path':[0],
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
// Compare the actual cases requested by the question. Each prompt also tells
// the learner how to recover when the first two observations are unrelated.
const spans=(a,b,x,y)=>Math.min(a[0],b[0])===x&&Math.max(a[0],b[0])===y;
const crosses=(a,b,predicate)=>predicate(a)!==predicate(b);
const testAxis=(axis,test)=>(a,b)=>controlled(a,b,axis)&&crosses(a,b,test);
const contrast=(id,key)=>(a,b)=>evaluate(id,a)[key]!==evaluate(id,b)[key];
const binEdge=(a,b)=>Math.floor(a[0]/5)!==Math.floor(b[0]/5)&&Math.max(a[0],b[0])%5===0;
const inquiry={
  'fossil-imprint':[(a,b)=>includes(a,b,0,0)&&includes(a,b,0,3),'قارن الورقة عند استقرارها بالطبعة بعد انكشافها.'],
  'square-root':[(a,b)=>doubled(a,b,0),'جرّب ضلعًا طوله ٤ وحدات وآخر طوله ٨ وحدات، وقارن المساحتين.'],
  'percentage-change':[(a,b)=>a[0]!==b[0]&&a[1]>a[0]&&a[1]-a[0]===b[1]-b[0],'جرّب زيادتين متساويتين، مثل ٨٠ إلى ١٠٠ و٤٠ إلى ٦٠.'],
  'place-millions':[(a,b)=>controlled(a,b,1)&&a[0]!==0&&a[1]+b[1]===11,'ثبّت رقمًا غير الصفر في مئات الألوف ثم انقله إلى الملايين.'],
  'division-remainder':[testAxis(0,v=>v[0]%v[1]===0),'ثبّت عدد المجموعات وجرّب قسمة بباقٍ وأخرى دون باقٍ.'],
  'factor-arrays':[testAxis(1,v=>v[0]%v[1]===0),'ثبّت عدد القطع وقارن صفوفًا مكتملة بأخرى ينقصها بعض القطع.'],
  'classify-triangle':[(a,b)=>crosses(a,b,v=>new Set(v).size===2),'قارن مثلثًا فيه ضلعان متساويان فقط بمثلث من نوع آخر.'],
  'sequence-step':[(a,b)=>oneStep(a,b,2),'ثبّت الحد الأول والفرق، وقارن حدّين متتاليين.'],
  'slope-rise-run':[(a,b)=>controlled(a,b,1)&&a[1]*b[1]<0,'ثبّت التغيّر الأفقي، وقارن ارتفاعًا بانخفاض.'],
  'powers-of-ten':[(a,b)=>controlled(a,b,1)&&includes(a,b,1,2),'ثبّت العدد وجرّب نقلتين ثم قارن بنقلة أخرى.'],
  'whole-add':[testAxis(1,v=>v[0]%10+v[1]%10>=10),'ثبّت عددًا آحاده ٨، وجرّب إضافة ١٠١ ثم ١٠٢. قارن جمع الآحاد في الحالتين.'],
  'whole-subtract':[testAxis(1,v=>v[0]%10<v[1]%10),'جرّب ٣٥٢ ناقص ١٦٧ ثم ٣٥٢ ناقص ١٦١، وقارن الآحاد.'],
  'histogram-bins':[binEdge,'قارن قراءة عند بداية فئة بقراءة من فئة أقل، مثل ١٥ و١٤.'],
  'organized-table-grade8':[binEdge,'جرّب ١٩ ثم ٢٠، وراقب سطر التكرار.'],
  'elapsed-time':[testAxis(0,v=>v[0]>=40),'قارن وقتًا قبل التاسعة بوقت عند التاسعة أو بعدها.'],
  'polygon-interior':[(a,b)=>oneStep(a,b,0),'زِد عدد الأضلاع واحدًا وقارن عدد المثلثات.'],
  'polygon-similarity':[(a,b)=>controlled(a,b,0)&&includes(a,b,0,4),'ثبّت الضلع وجرّب عامل التشابه ٢ ثم عاملًا آخر.'],
  'divide-tens':[(a,b)=>controlled(a,b,2)&&includes(a,b,2,2),'ثبّت العددين وجرّب صفرين ثم قارن بعدد آخر من الأصفار.'],
  'dilation-grid':[testAxis(0,v=>v[0]<2),'قارن عامل تمدد أقل من واحد بعامل يساوي واحدًا أو أكبر.'],
  'mirror-fold':[testAxis(1,v=>v[0]===v[1]),'ثبّت النقطة اليسرى وحرّك اليمنى حتى تختبر التطابق وعدمه.'],
  'figure-symmetry':[testAxis(1,v=>evaluate('figure-symmetry',v).isAxis),'ثبّت الشكل وقارن اتجاهًا يطابق النصفين بآخر لا يطابقهما.'],
  'function-mapping':[contrast('function-mapping','valid'),'قارن مدخلات مختلفة بحالة يتصل فيها المدخل نفسه بمخرجين مختلفين.'],
  'inequality-line':[(a,b)=>controlled(a,b,1)&&Math.floor(a[1]/2)===Math.floor(b[1]/2),'ثبّت الحد وغيّر شمول المساواة دون تغيير اتجاه المتباينة.'],
  'multiply-rational':[(a,b)=>a[0]*a[1]*b[0]*b[1]<0,'قارن حاصل ضرب موجبًا بآخر سالبًا.'],
  'surface-friction':[(a,b)=>controlled(a,b,0)&&spans(a,b,0,2),'ثبّت سرعة البداية وقارن أقلّ سطح خشونة بأكثرها خشونة.'],
  'solid-parts':[(a,b)=>spans(a,b,0,1),'قارن المكعّب بالمنشور الثلاثي.'],
  'flat-shapes':[(a,b)=>includes(a,b,0,0),'اختر الدائرة ثم قارن حدّها بحدّ مضلّع.'],
  'quadrilateral-edges':[(a,b)=>spans(a,b,0,1),'قارن المربّع بالمستطيل الأطول من عرضه.'],
  'vertical-line':[(a,b)=>controlled(a,b,1)&&includes(a,b,1,2),'ثبّت النقطة وقارن إحدى خطوات الرسم بالعمود المكتمل.'],
  'parallel-line':[(a,b)=>controlled(a,b,1)&&includes(a,b,1,2),'ثبّت المسافة وأكمل رسم المستقيم الموازي للمقارنة.'],
  'decimal-order':[(a,b)=>crosses(a,b,v=>v[0]===50&&v[1]===50),'اجعل القيمتين ٥٠ جزءًا من مئة بعد العدد ٢، ثم غيّر إحداهما.'],
  'decimal-model-plan':[contrast('decimal-model-plan','fit'),'قارن مجموعًا يتسع له الوعاء بآخر يتجاوز سعته.'],
  'guess-check-grade4':[testAxis(0,v=>evaluate('guess-check-grade4',v).total===v[1]),'ثبّت الميزانية وعدّل التخمين حتى تتساوى الكلفة والميزانية.'],
  'guess-check-grade8':[testAxis(0,v=>evaluate('guess-check-grade8',v).total===v[1]),'ثبّت المجموع المطلوب وعدّل س حتى يتحقق الهدف.'],
  'four-step-grade4':[(a,b)=>controlled(a,b,2)&&includes(a,b,2,3),'ثبّت السعرين وتابع الحل حتى خطوة التحقق.'],
  'four-step-grade8':[(a,b)=>controlled(a,b,1)&&includes(a,b,1,3),'ثبّت المسافة وتابع الحل حتى خطوة التحقق.'],
  'choose-grouping-plan':[(a,b)=>controlled(a,b,2),'ثبّت عدد الصفوف والوحدات وبدّل طريقة العمل.'],
  'choose-fraction-plan':[(a,b)=>controlled(a,b,1),'قارن طريقتي التمثيل مع تثبيت المقام.'],
  'air-altitude':[(a,b)=>includes(a,b,0,0),'قارن الضغط عند مستوى البحر بالضغط في موقع أعلى.'],
  'earth-rotation':[(a,b)=>[a,b].some(v=>v[0]>6&&v[0]<18)&&[a,b].some(v=>v[0]<6||v[0]>18),'اختر ساعة في النهار وأخرى في الليل، مثل ١٢ و٠.'],
  'direction-of-heat':[(a,b)=>Math.sign(a[0]-a[1])!==Math.sign(b[0]-b[1]),'بدّل الجسم الأعلى حرارة أو ساوِ بين درجتي الحرارة.'],
  'lens-focus':[testAxis(1,v=>v[0]===v[1]),'ثبّت العدسة، وحرّك الشاشة حتى تجتمع الأشعة عليها، ثم قارن بموضع آخر.'],
  'blood-flow':[(a,b)=>includes(a,b,0,1),'تتبّع الدم إلى الرئتين وقارن بمحطة أخرى.'],
  'body-systems':[(a,b)=>spans(a,b,1,2),'قارن محطة في جهاز التنفّس بمحطة في جهاز الدوران.'],
  'endocrine-signal':[(a,b)=>includes(a,b,0,1),'قارن حالة ارتفاع سكر الدم بحالة أخرى.'],
  'ecosystem-factors':[(a,b)=>includes(a,b,0,0),'قارن النباتات المائية بأحد العوامل غير الحية.'],
  'kingdom-evidence':[(a,b)=>spans(a,b,0,2),'قارن ورقة الإيلوديا بعيش الغراب من حيث التغذية.'],
  'habitat-adaptation':[(a,b)=>includes(a,b,0,0),'قارن الزعانف الأمامية بجزء آخر من السلحفاة.']
};

const special={
  area:(a,b)=>evaluate('area',a)?.area!==evaluate('area',b)?.area,
  water:(a,b)=>waterPhase(a)!==waterPhase(b),
  place:(a,b)=>controlled(a,b,1)&&a[0]!==0,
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
  const spec=controls[id];
  if(!Array.isArray(readings)||!Array.isArray(spec))return null;
  const valid=readings.map(v=>Array.isArray(v)&&(v.length===spec.length||id==='water'&&v.length===2&&Number.isFinite(v[1]))&&
    spec.every(([,lo,hi,step],k)=>Number.isInteger(v[k])&&v[k]>=lo&&v[k]<=hi&&(v[k]-lo)%step===0));
  for(let i=0;i<readings.length;i++)for(let j=i+1;j<readings.length;j++){
    const a=readings[i],b=readings[j];
    if(!valid[i]||!valid[j]||a.length!==b.length||a.every((x,k)=>x===b[k]))continue;
    if(inquiry[id]){
      if(inquiry[id][0](a,b))return [i,j];
      continue;
    }
    if(special[id]){
      if(special[id](a,b))return [i,j];
    }else if(rules[id]){
      if(rules[id].some(axis=>controlled(a,b,axis)))return [i,j];
    }else if(a.some((value,k)=>value!==b[k]))return [i,j];
  }
  return null;
}
export function evidenceGuidance(id){
  if(inquiry[id])return inquiry[id][1];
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
