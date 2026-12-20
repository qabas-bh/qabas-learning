import {grade8AlgebraCopy,grade8AlgebraGuide} from './batch-grade8-algebra.mjs';
import {grade8DataCopy,grade8DataGuide} from './batch-grade8-data-probability.mjs';
import {grade8MeasurementCopy,grade8MeasurementGuide} from './batch-grade8-measurement.mjs';
import {grade8GeometryCopy,grade8GeometryGuide} from './batch-grade8-geometry.mjs';
import {grade8RatiosCopy,grade8RatiosGuide} from './batch-grade8-ratios.mjs';
import {grade8RootsCopy,grade8RootsGuide} from './batch-grade8-roots.mjs';
import {grade8RationalCopy,grade8RationalGuide} from './batch-grade8-rational.mjs';
import {grade8ScienceCopy,grade8ScienceGuide} from './batch-grade8-science.mjs';
import {grade4ScienceCopy,grade4ScienceGuide} from './batch-grade4-science.mjs';
import {geometryCopy,geometryGuide} from './batch-geometry.mjs';
import {fractionCopy,fractionGuide} from './batch-fractions.mjs';
import {arithmeticCopy,arithmeticGuide} from './batch-arithmetic.mjs';
import {reviewedCopy,reviewedGuides} from './review-refinements.mjs';
import {published,visualKey,hasVisualLesson} from './catalog.mjs';
import {scienceFocusCopy,scienceGuide} from './science-data.mjs';
import {batchMathCopy,batchMathGuide} from './batch-math.mjs';
import {batchScienceCopy,batchScienceGuide} from './batch-science.mjs';
import {mathRuns,mathTokens,rtlSign} from './math-layout.mjs';
export {hasVisualLesson};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x};
// Sentence stops next to numerals look like Arabic zero. Keep decimal separators.
export const cleanNumberStops=text=>text.replace(/([٠-٩۰-۹0-9])\.(?=\s|$)/gu,(_,digit,offset,whole)=>digit+(whole.slice(offset+2).trim()?'؛':''));
export const focusCopy=Object.freeze(reviewedCopy({
 'timss4math|1-1':['٤٠٧٢٦٣',['دورة الآحاد','دورة الألوف'],'قيمته ٧٠٠٠','٣ + ٦٠ + ٢٠٠ + ٧٠٠٠ + ٤٠٠٠٠٠','أربعمئة وسبعة آلاف ومئتان وثلاثة وستون','٨ في عشرات الألوف'],
 'timss4math|1-2':['٣٠٤٢١٠٦',['دورة الآحاد','دورة الألوف','دورة الملايين'],'قيمته ٤٠٠٠٠','٦ + ١٠٠ + ٢٠٠٠ + ٤٠٠٠٠ + ٣٠٠٠٠٠٠','٧٠٠٤٠٢٠'],
 'timss4math|1-3':['خمس تذاكر، وثمن الواحدة ٨ دنانير','الجمع المتكرر أو الضرب','٥ × ٨ = ٤٠','أقسم ٤٠ على ٥'],
 'timss4math|1-4':['٤٢٠٠ يقع يمين ٣٧٠٠','رقم مئات الألوف متساوٍ','عشرات الألوف ٢','٨ أكبر من ٦','٥٢٨٤٠٠ أكبر من ٥٢٦٩٠٠'],
 'timss4math|1-5':['٣٢٥٠٠ و٣٢٨٠٠ و٣١٩٠٠','٣١٩٠٠ أصغر','رقم المئات ٨ أكبر من ٥','٣٢٨٠٠، ثم ٣٢٥٠٠، ثم ٣١٩٠٠','٤٣٠٠ و٤٨٠٠ و٥٠٠٠'],
 'timss4math|1-6':['أقرب ألف','رقم المئات ٧','نزيد ٤ إلى ٥','٤٧٦٢ أقرب إلى ٥٠٠٠','العشرات: ٤'],
 'timss4math|1-7':['٦ دنانير في الأسبوع','أزيد ٦ في كل أسبوع','بعد ثلاثة أسابيع ١٨ دينارًا','أربعة أسابيع تبلغ ٢٤ دينارًا','وآحاده ٢'],
 'timss4math|7-7':['٩٣٦ بالتساوي على ٣ مجموعات','اكتب ٣ فوق منزلة المئات','٩ − ٩ = ٠','أنزل ٣ من منزلة العشرات','اكتب ١ فوق منزلة العشرات','٣ − ٣ = ٠','أنزل ٦ من منزلة الآحاد','اكتب ٢ فوق منزلة الآحاد','٦ − ٦ = ٠','٣١٢ × ٣ = ٩٣٦'],
 'timss8math|1-1':['٤ دنانير ثابتة وديناران لكل زيارة','أنظّم عدد الزيارات وتكلفة كل خيار في جدول','الأول ١٠ دنانير، والثاني ١١ دينارًا','كلا الخيارين يكلف ١٢ دينارًا','الأول ١٤ والثاني ١٣ دينارًا'],
 ...scienceFocusCopy,...batchMathCopy,...batchScienceCopy,...arithmeticCopy,...geometryCopy,...fractionCopy,...grade4ScienceCopy,...grade8ScienceCopy,...grade8RationalCopy,...grade8RootsCopy,...grade8RatiosCopy,...grade8GeometryCopy,...grade8MeasurementCopy,...grade8AlgebraCopy,...grade8DataCopy
}));
// A lesson goal tells the learner what they should be able to do; each cue gives them
// one concrete action to perform while following the current visual focus.
export const lessonGuide=Object.freeze(reviewedGuides({
 'timss4math|1-1':{goal:'حدّد القيمة المنزلية لأرقام العدد ٤٠٧٢٦٣، واكتبه بالصورتين التحليلية واللفظية',cues:[
 'اقرأ العدد الملوّن، ثم تتبّع أرقامه من اليمين إلى اليسار.',
 'ابدأ بدورة الآحاد، ثم انتقل إلى دورة الألوف وحدّد المنازل في كل دورة.',
 'ابحث عن الرقم ٧ في الجدول، واربط منزلته بقيمته.',
 'ابدأ بالآحاد، ثم العشرات فالمئات، وتابع حتى مئات الألوف.',
 'اقرأ العدد بالكلمات، ثم قارنه بالصورة القياسية.',
 'ابحث عن الرقم ٨ في العدد الجديد، وحدّد منزلته وقيمته.'
 ],targets:[[0],[0,1],[0,1],[0],[0],[0]]},
 'timss4math|1-2':{goal:'اقرأ عددًا ضمن الملايين، وحدّد القيمة المنزلية لأرقامه، واكتبه بالصورتين التحليلية والقياسية',cues:[
 'انظر إلى منزلة الملايين في أقصى اليسار، وحدّد الرقم فيها.',
 'تتبّع الدورات الثلاث بدءًا من اليمين، واقرأ كل دورة مع اسمها.',
 'حدّد موقع الرقم ٤، ثم اربط المنزلة بقيمتها.',
 'ابدأ بالآحاد وتابع نحو المنازل الأكبر حتى الملايين، وتجاوز القيم الصفرية.',
 'اقرأ العدد بالكلمات، ثم طابقه مع العدد القياسي الملوّن.'
 ],targets:[[0],[0,1,2],[0,1],[0],[0]]},
 'timss4math|1-3':{goal:'احسب ثمن خمس تذاكر، ثمن الواحدة ٨ دنانير، باستعمال خطوات حل المسألة الأربع',cues:[
 'عدّ التذاكر، وحدّد ثمن الواحدة والمطلوب إيجاده.',
 'لاحظ تكرار الثمن في التعبير، واختر عملية مناسبة.',
 'اتبع عملية الضرب إلى أن تجد الثمن الكلي.',
 'تحقّق من الثمن الكلي بالقسمة على عدد التذاكر.'
 ],targets:[[1,5],[0],[0],[0]]},
 'timss4math|1-4':{goal:'قارن عددين كليين باستعمال خط الأعداد والقيمة المنزلية، ثم حدّد العدد الأكبر',cues:[
 'انظر إلى موقع العدد الملوّن بالنسبة إلى العدد الآخر.',
 'قارن رقمي مئات الألوف في الصفين.',
 'انتقل إلى عشرات الألوف وقارن الرقمين.',
 'ابحث عن أول رقمين مختلفين، وقارن قيمتيهما.',
 'اقرأ جملة المقارنة وحدّد العدد الأكبر.'
 ],targets:[[0],[0,1],[0,1],[0,1],[0]]},
 'timss4math|1-5':{goal:'رتّب الأعداد الكلية ترتيبًا تصاعديًا وتنازليًا باستعمال القيمة المنزلية وخط الأعداد',cues:[
 'اقرأ الأعداد الثلاثة على الخط ولاحظ المسافة بين كل عددين.',
 'قارن الأرقام في منزلة آحاد الألوف؛ حدّد الرقم الأصغر.',
 'ركّز على رقمي المئات ٥ و٨ في العددين الباقيين؛ حدّد الأكبر.',
 'اقرأ الترتيب الملوّن من الأكبر إلى الأصغر.',
 'تتبّع الأعداد على الخط من اليسار إلى اليمين.'
 ],targets:[['0:3','1:3','2:3'],[0,1,2],[0,1],[0],['0:3','1:3','2:3']]},
 'timss4math|1-6':{goal:'قرّب العدد ٤٧٦٢ إلى أقرب ألف، وتحقّق من الناتج بخط الأعداد، ثم قرّب عددًا إلى أقرب مئة',cues:[
 'حدّد منزلة الألوف في العدد الملوّن.',
 'انظر إلى رقم المئات، وحدّد هل هو أقل من ٥ أم يساويها أو يزيد عليها.',
 'تتبّع تغيّر رقم الألوف ووضع الأصفار، واقرأ الناتج.',
 'لاحظ المسافة بين العدد والألف الأقرب إليه.',
 'حدّد رقم العشرات في المثال الجديد، ثم تحقّق من التقريب.'
 ],targets:[[0],[0],[0],[0,1],[0,1]]},
 'timss4math|1-7':{goal:'أوجد عدد الأسابيع اللازمة لادخار ٢٤ دينارًا بمقدار ٦ دنانير أسبوعيًا، مستخدمًا جدولًا أو خطة مناسبة',cues:[
 'حدّد المبلغ المدّخر في الأسبوع والهدف المطلوب.',
 'تتبّع الزيادة الثابتة بين صفوف الجدول.',
 'اقرأ الصف الجديد، وواصل النمط حتى تقترب من الهدف.',
 'طابق المبلغ المطلوب مع عدد الأسابيع في الصف الملوّن.',
 'حدّد العدد الذي يحقّق جميع الشروط على خط الأعداد.'
 ],targets:[[0,1],[0,1],[0,1],[0,1],[0]]},
 'timss4math|7-7':{goal:'اقسم ٩٣٦ على ٣ باستعمال القسمة المطوّلة، ثم تحقّق من الناتج بالضرب',cues:[
 'حدّد المقسوم والمقسوم عليه، ثم ابدأ بمنزلة المئات.',
 'اقسم المئات على ٣، واكتب الناتج فوق منزلة المئات.',
 'اضرب الناتج في المقسوم عليه، ثم اطرح وقارن الباقي.',
 'أنزل رقم العشرات إلى جوار الباقي، وانتبه لمحاذاة المنازل.',
 'اقسم العشرات على ٣، واكتب الناتج في منزلة العشرات.',
 'اضرب ثم اطرح، وتحقّق من أن الباقي أقل من المقسوم عليه.',
 'تتبّع السهم وأنزل رقم الآحاد.',
 'اقسم الآحاد على ٣، واكتب الناتج في منزلة الآحاد.',
 'أتمّ الضرب والطرح، وحدّد الباقي النهائي.',
 'اقرأ ناتج القسمة وتحقّق منه بعملية الضرب.'
 ],targets:[['0:1','0:2'],[0],[0],[0],[0],[0],[0],[0],[0],[0]]},
 'timss8math|1-1':{goal:'قارن تكلفة خيارين للزيارات، وحدّد عدد الزيارات الذي تتساوى عنده التكلفتان، باستعمال خطوات حل المسألة',cues:[
 'حدّد المبلغ الثابت وتكلفة كل زيارة في كلا الخيارين.',
 'تعرّف أعمدة الجدول، وحدّد كيف ستحسب التكلفة.',
 'قارن التكلفتين عند ثلاث زيارات وحدّد الخيار الأوفر.',
 'اقرأ تكلفة الخيارين عند أربع زيارات ولاحظ العلاقة بينهما.',
 'قارن التكلفتين عند خمس زيارات وتحقّق من تغيّر الخيار الأوفر.'
 ],targets:[[0,1],[0,1,2],[0,1,2],[0,1,2],[0,1,2]]},
 ...scienceGuide,...batchMathGuide,...batchScienceGuide,...arithmeticGuide,...geometryGuide,...fractionGuide,...grade4ScienceGuide,...grade8ScienceGuide,...grade8RationalGuide,...grade8RootsGuide,...grade8RatiosGuide,...grade8GeometryGuide,...grade8MeasurementGuide,...grade8AlgebraGuide,...grade8DataGuide
}));
// Flex keeps the logical token order right-to-left. Each numeral/sign is isolated,
// so individual multi-digit numbers and decimal digits are never reversed.
function appendBidi(target,text){
 let end=0;
 for(const match of mathRuns(text)){
  if(match.index>end)target.append(text.slice(end,match.index));
  const value=match[0],parts=mathTokens(value);
  if(parts.length>1){
   const formula=el('span','qvl-math-expression');formula.dir='rtl';formula.setAttribute('role','math');formula.setAttribute('aria-label',value);
   parts.forEach((part,i)=>{const token=el('bdi','qvl-math-token'+(i%2?' qvl-math-sign':' qvl-number'),i%2?rtlSign(part):part);token.dir='ltr';formula.append(token)});
   target.append(formula);
  }else{const b=el('bdi','qvl-number',value);b.dir='ltr';target.append(b)}
  end=match.index+value.length
 }
 if(end<text.length)target.append(text.slice(end))
}
function renderText(target,text,highlight=''){
 text=cleanNumberStops(text);target.replaceChildren();
 const phrases=(Array.isArray(highlight)?highlight:[highlight]).filter(Boolean).map(cleanNumberStops);
 const matches=phrases.map(phrase=>({phrase,at:text.indexOf(phrase)})).filter(x=>x.at>=0).sort((a,b)=>a.at-b.at);
 let end=0;
 for(const {phrase,at} of matches){
  if(at<end)continue;
  appendBidi(target,text.slice(end,at));
  const kind=mathTokens(phrase).length>1?' qvl-emphasis-expression':phrase.trim().split(/\s+/u).length<=2?' qvl-emphasis-short':'';
  const mark=el('mark','qvl-emphasis'+kind);appendBidi(mark,phrase);target.append(mark);end=at+phrase.length
 }
 appendBidi(target,text.slice(end));
}
// Keep a reserved lane as a fallback, but let the mascot stand close to the
// current teaching point whenever there is real empty space in the illustration.
const clamp=(n,min,max)=>Math.max(min,Math.min(Math.max(min,max),n));
const right=r=>r.x+r.width,bottom=r=>r.y+r.height;
const pad=(r,n)=>({x:r.x-n,y:r.y-n,width:r.width+n*2,height:r.height+n*2});
const overlaps=(a,b)=>a.x<right(b)&&right(a)>b.x&&a.y<bottom(b)&&bottom(a)>b.y;
const inside=(r,w,h,inset=0)=>r.x>=inset&&r.y>=inset&&right(r)<=w-inset&&bottom(r)<=h-inset;
// Segment/rectangle intersection (including zero-width SVG strokes, padded by callers).
export function crossesRect(a,b,r){
 let lo=0,hi=1;
 for(const [v,d,min,max] of [[a.x,b.x-a.x,r.x,right(r)],[a.y,b.y-a.y,r.y,bottom(r)]]){
  if(Math.abs(d)<1e-8){if(v<min||v>max)return false;continue}
  const t1=(min-v)/d,t2=(max-v)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));
  if(lo>hi)return false;
 }
 return true;
}
function edgePoint(start,target,gap=5){
 const cx=target.x+target.width/2,cy=target.y+target.height/2,dx=start.x-cx,dy=start.y-cy;
 const k=1/Math.max(Math.abs(dx)/(target.width/2+gap),Math.abs(dy)/(target.height/2+gap),1e-8);
 return {x:cx+dx*Math.min(1,k),y:cy+dy*Math.min(1,k)}
}
// Coordinates are physical CSS pixels relative to the overlay (independent of RTL).
// A mascot candidate must not cover any drawing or caption; its pointer must not
// cross any SVG leaf. If no clear line exists, use a small local pointer and
// anchor the mascot in its reserved lane. The exact target is always outlined.
export function guidePlacement(width,height,target,size,lane,obstacles){
 const cx=target.x+target.width/2,cy=target.y+target.height/2;
 const blocked=obstacles.map(r=>pad(r,3));
 const safeSprite=(x,y)=>inside({x,y,width:size,height:size},width,height,3)&&!blocked.some(r=>overlaps({x,y,width:size,height:size},r))&&!overlaps({x,y,width:size,height:size},pad(target,7));
 const safeLine=(start,end)=>Math.hypot(start.x-end.x,start.y-end.y)>=9&&!blocked.some(r=>crossesRect(start,end,r));
 const choices=[];
 function offer(x,y,kind){
  x=clamp(x,3,width-size-3);y=clamp(y,3,height-size-3);
  if(!safeSprite(x,y))return;
  for(const flip of [cx<x+size/2,cx>=x+size/2]){
   const start={x:x+size*(flip?.22:.78),y:y+size*.27},end=edgePoint(start,target);
   if(!safeLine(start,end))continue;
   // Prefer facing the teaching point and standing close to it.
   const score=Math.hypot(cx-(x+size/2),cy-(y+size/2))+(flip!==(cx<x+size/2)?size*.8:0);
   choices.push({x,y,flip,start,end,kind,score});
  }
 }
 for(const gap of [16,30,52,78]){
  for(const y of [cy-size*.4,target.y-size*.22,bottom(target)-size*.75]){
   offer(target.x-size-gap,y,'near');offer(right(target)+gap,y,'near');
  }
  for(const x of [cx-size*.5,target.x-size*.4,right(target)-size*.6]){
   offer(x,target.y-size-gap,'near');offer(x,bottom(target)+gap,'near');
  }
 }
 const lx=clamp(cx-size/2,lane.x+3,right(lane)-size-3),ly=clamp(cy-size*.4,lane.y+3,bottom(lane)-size-3);
 offer(lx,ly,'lane');
 choices.sort((a,b)=>a.score-b.score);
 if(choices.length)return choices[0];
 // Crowded scenes: nothing crosses educational content. Put a short arrow at
 // an unobstructed edge of the particular target instead of pointing into empty space.
 for(const [x,y,dx,dy] of [[cx,target.y,0,-1],[cx,bottom(target),0,1],[target.x,cy,-1,0],[right(target),cy,1,0]]){
  const end={x:x+dx*5,y:y+dy*5},start={x:x+dx*24,y:y+dy*24};
  if(inside({x:start.x,y:start.y,width:0,height:0},width,height,4)&&safeLine(start,end))
   return {x:lx,y:ly,flip:cx<lx+size/2,start,end,kind:'local'};
 }
 return {x:lx,y:ly,flip:cx<lx+size/2,start:null,end:null,kind:'outline'};
}
function makeGuide(lane,diagram,overlay,sprite,pointer,halo){
 let current=null,pointed=null,stops=[],position=0,timer=null,flight=null,appear=null,lastSize='',stopped=false;
 const usable=()=>typeof diagram.querySelectorAll==='function'&&typeof overlay.getBoundingClientRect==='function';
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 const relative=(r,c)=>({x:r.left-c.left,y:r.top-c.top,width:r.width,height:r.height});
 const hide=()=>{sprite.hidden=true;pointer.hidden=true;halo.hidden=true;lastSize=''};
 function layout(animate=false){
   if(!usable()||!stops.length)return false;
   const c=overlay.getBoundingClientRect(),d=diagram.getBoundingClientRect(),l=lane.getBoundingClientRect();
   if(c.width<10||c.height<10||d.height<1){hide();return false}
   sprite.hidden=false;const size=sprite.offsetWidth;
   if(!size||c.width<size||c.height<size){hide();return false}
   const focus=[...diagram.querySelectorAll('[data-qvl-focus="active"]')];
   const path=String(stops[position]).split(':').map(Number);
   let selected=focus[path[0]]||focus[0];if(!selected){hide();return false}
   for(const child of path.slice(1))selected=selected.children[child]||selected;
   const part=path.length===1&&selected.classList.contains('cellpart')?selected.firstElementChild:null;
   const targetElement=part||selected,raw=relative(targetElement.getBoundingClientRect(),c);
   if(raw.width<1&&raw.height<1){hide();return false}
   const target=pad(raw,2);
   // SVG leaf bounds include text, images, shapes and even dimmed context.
   // Conservatively reserve their entire rectangles, never just opaque pixels.
   const obstacles=[...diagram.querySelectorAll('svg rect,svg text,svg image,svg path,svg line,svg circle,svg ellipse,svg polygon,svg polyline,svg use')]
    .filter(e=>!e.closest('defs,clipPath,mask,marker,pattern')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden')
    .map(e=>relative(e.getBoundingClientRect(),c)).filter(r=>r.width>0||r.height>0);
   const next=guidePlacement(c.width,c.height,target,size,relative(l,c),obstacles);
   pointed?.removeAttribute('data-qvl-pointing');pointed=targetElement;pointed.setAttribute('data-qvl-pointing','true');
   flight?.cancel();appear?.cancel();
   sprite.style.transform=`translate(${next.x}px,${next.y}px)`;
   sprite.setAttribute('data-direction',next.flip?'left':'right');
   overlay.setAttribute('data-guide-placement',next.kind);
   lane.setAttribute('data-guide-target',String(stops[position]));
   lane.parentElement?.setAttribute('data-guide-target',String(stops[position]));
   halo.style.left=`${target.x}px`;halo.style.top=`${target.y}px`;halo.style.width=`${target.width}px`;halo.style.height=`${target.height}px`;
   halo.hidden=false;
   if(next.start&&next.end){
     const dx=next.end.x-next.start.x,dy=next.end.y-next.start.y,length=Math.hypot(dx,dy);
     pointer.style.width=`${length}px`;pointer.style.transform=`translate(${next.start.x}px,${next.start.y}px) rotate(${Math.atan2(dy,dx)}rad)`;
     pointer.hidden=false;
   }else pointer.hidden=true;
   sprite.hidden=false;
   const last=current;current=next;lastSize=`${Math.round(c.width)}:${Math.round(c.height)}:${Math.round(d.width)}:${Math.round(d.height)}`;
   if(animate&&!reduced()&&typeof sprite.animate==='function'){
     // Never fly across an illustration. Fade into the next verified clear spot.
     if(!last||Math.hypot(last.x-next.x,last.y-next.y)>3)
      flight=sprite.animate([{opacity:.1},{opacity:1}],{duration:360,easing:'ease-out'});
     appear=halo.animate([{opacity:.25},{opacity:1}],{duration:350,easing:'ease-out'});
   }
   return true;
 }
 function pause(){
   if(timer!==null)window.clearTimeout(timer);timer=null;stopped=true;
   flight?.cancel();appear?.cancel();
 }
 function visit(){
   if(stopped||!layout(true))return;
   if(position+1<stops.length&&!reduced())timer=window.setTimeout(()=>{timer=null;position++;visit()},1850);
 }
 function show(targets){pause();stops=targets||[0];position=0;stopped=false;lastSize='';visit();refresh()}
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
   if(!usable())return;const c=overlay.getBoundingClientRect(),d=diagram.getBoundingClientRect(),key=`${Math.round(c.width)}:${Math.round(c.height)}:${Math.round(d.width)}:${Math.round(d.height)}`;
   if(key!==lastSize||sprite.hidden){if(sprite.hidden&&!stopped&&timer===null)visit();else layout(false)}
 }):null;
 observer?.observe(overlay);observer?.observe(diagram);observer?.observe(lane);
 // Fonts and animated laboratory shapes can settle after initial geometry.
 let disposed=false,refreshFrame=0;
 function refresh(){
   if(disposed||!usable())return;
   if(typeof window.requestAnimationFrame==='function'){
     if(refreshFrame)return;refreshFrame=window.requestAnimationFrame(()=>{refreshFrame=0;if(!disposed){if(sprite.hidden&&!stopped&&timer===null)visit();else layout(false)}});
   }else layout(false);
 }
 diagram.addEventListener('animationend',refresh);
 document.fonts?.ready?.then(refresh);
 return {show,pause,dispose(){disposed=true;pause();observer?.disconnect();diagram.removeEventListener('animationend',refresh);if(refreshFrame)window.cancelAnimationFrame?.(refreshFrame)}};
}
// A learner controls the pace by default. Auto mode allows extra reading time for longer steps.
export const stepDuration=step=>Math.min(16000,Math.max(7500,2200+step.join(' ').trim().split(/\s+/u).length*340));
export function mountVisualLesson(host,path,skill,{focusMode=false,resume,onProgress}={}){
 const pilot=published[visualKey(path,skill)];
 if(!pilot){host.textContent='لم يُعتمد شرح مرئي لهذا الدرس بعد.';return {stop(){},dispose(){}}}
 const guideData=lessonGuide[visualKey(path,skill)];
 const objective=el('div','qvl-goal'),goalLabel=el('strong','','المطلوب منك'),goalText=el('p','qvl-goal-text');
 renderText(goalText,guideData.goal);
 const status=el('span','qvl-status','تابع الخطوات بالسرعة التي تناسبك');
 objective.append(goalLabel,goalText,status);
 const stage=el('div','qvl-stage'),visual=el('div','qvl-visual qvl-guide-canvas'),diagram=el('div','qvl-diagram'),copy=el('div','qvl-copy'),stepLabel=el('p','qvl-step'),title=el('h4',''),description=el('p',''),tip=el('p','qvl-tip');
 const cue=el('div','qvl-cue'),cueLabel=el('strong','','مهمتك الآن'),cueText=el('p','');cue.append(cueLabel,cueText);
 const lane=el('div','qvl-guide-lane'),overlay=el('div','qvl-guide-overlay'),sprite=el('div','qvl-guide-sprite'),mascot=el('img','qvl-mascot'),pointer=el('div','qvl-guide-pointer'),halo=el('div','qvl-guide-halo');
 // Reuse Qabas' existing pointing pose to preserve identity and work offline.
 mascot.src=new URL('../assets/visual-v2/mascot/explain.webp',import.meta.url);mascot.alt='';mascot.decoding='async';
 sprite.append(mascot);overlay.setAttribute('aria-hidden','true');sprite.hidden=true;pointer.hidden=true;halo.hidden=true;
 overlay.append(halo,pointer,sprite);visual.append(diagram,lane,overlay);
 const guide=makeGuide(lane,diagram,overlay,sprite,pointer,halo);
 copy.append(stepLabel,title,cue,description,tip);stage.append(objective,visual,copy);
 const controls=el('div','qvl-controls q-workspace-actions'),progress=el('div','qvl-progress');
 progress.setAttribute('aria-label','خطوات الشرح');
 stepLabel.setAttribute('aria-live','polite');
 const makeButton=(label,handler,primary=false)=>{const b=el('button','btn '+(primary?'primary':'secondary'),label);b.type='button';b.addEventListener('click',handler);return b};
 const version=JSON.stringify(pilot.steps)+JSON.stringify(pilot.question?.choices);
 const validResume=resume?.version===version&&Number.isInteger(resume.index)&&resume.index>=0&&resume.index<pilot.steps.length;
 let index=validResume?resume.index:0,running=false,timer=null,disposed=false,attempted=false,checking=false;
 const visited=new Set();
 const prev=makeButton('السابق',()=>checking?select(index):select(index-1)),next=makeButton('التالي',()=>{if(focusMode&&index===pilot.steps.length-1&&pilot.question)showCheck();else select(index+1)},true),auto=makeButton('تشغيل تلقائي',()=>running?stop():start()),restart=makeButton('من البداية',()=>{visited.clear();resetCheck();select(0)});
 [[prev,'previous'],[next,'next'],[auto,'auto'],[restart,'restart']].forEach(([button,action])=>button.setAttribute('data-qvl-action',action));
 auto.setAttribute('aria-pressed','false');controls.append(prev,next,auto,restart);
 const check=el('section','learning-box qvl-check');
 const scrollArea=focusMode?el('div','qvl-focus-scroll'):null,nav=focusMode?el('div','qvl-focus-nav'):null;
 let feedback=null,answerButtons=[],answerMarks=[],retry=null,chosen=null;
 function saveProgress(){onProgress?.({version,index,total:pilot.steps.length,checking,chosen,complete:attempted});}
 if(pilot.question){
   const {prompt,choices,correct,explanation}=pilot.question;
   feedback=el('p','qvl-feedback');feedback.setAttribute('role','status');
   const answers=el('div','q-workspace-actions qvl-answers');
   choices.forEach((label,i)=>{
     const mark=el('span','qvl-answer-mark');mark.setAttribute('aria-hidden','true');mark.hidden=true;
     const b=makeButton('',()=>{
       if(attempted)return;
       clearAnswerStates();chosen=i;
       const correctChoice=i===correct,result=correctChoice?'correct':'wrong';
       b.classList.add(correctChoice?'qvl-correct':'qvl-wrong');
       b.setAttribute('aria-pressed','true');b.setAttribute('data-qvl-answer',result);
       b.setAttribute('aria-label',cleanNumberStops(label)+' — '+(correctChoice?'إجابة صحيحة':'إجابة غير صحيحة'));
       mark.textContent=correctChoice?'✓':'×';mark.hidden=false;
       feedback.setAttribute('data-qvl-result',result);
       retry.hidden=false;
       if(correctChoice){
         attempted=true;answerButtons.forEach(x=>x.disabled=true);
         renderText(feedback,'إجابة صحيحة! أحسنت! '+explanation);
         if(checking){next.setAttribute('data-qvl-result','correct');next.textContent='تمّ التحقّق ✓'}
       }else renderText(feedback,'إجابة غير صحيحة. جرّب مجددًا. '+(globalThis.QabasLearningFeedback?.hint(pilot.question,{selected:i,grade:Number(path[5])})||pilot.question.hints?.[i]||'راجع المعطيات والمطلوب.'));
       saveProgress();
     });b.dir=mathTokens(label).length===1?'ltr':'rtl';const answerLabel=el('span','qvl-answer-label');renderText(answerLabel,label);b.replaceChildren(answerLabel,mark);
     answerMarks.push(mark);answerButtons.push(b);answers.append(b);
   });
   retry=makeButton('أعد المحاولة',()=>resetCheck());retry.setAttribute('data-qvl-action','retry');retry.hidden=true;
   const questionText=el('p',''),checkHeading=el('h4','','تحقّق من فهمك');checkHeading.tabIndex=-1;renderText(questionText,prompt);check.append(checkHeading);
   if(pilot.question.visual){
     const givens=el('div','qvl-check-visual');givens.innerHTML=pilot.question.visual().replace(/ data-qvl-focus="(?:active|context)"/g,'');check.append(givens);
   }
   check.append(questionText,answers,feedback,retry);
 }
 const dots=pilot.steps.map((_,i)=>{const b=makeButton(ar(i+1),()=>select(i));b.setAttribute('aria-label','الخطوة '+ar(i+1));progress.append(b);return b});
 function clearAnswerStates(){
   answerButtons.forEach((x,i)=>{x.classList.remove('qvl-wrong','qvl-correct');x.removeAttribute('aria-pressed');x.removeAttribute('aria-label');x.removeAttribute('data-qvl-answer');answerMarks[i].hidden=true;answerMarks[i].textContent=''});
 }
 function resetCheck(){
   attempted=false;chosen=null;if(retry)retry.hidden=true;clearAnswerStates();answerButtons.forEach(x=>x.disabled=false);
   if(feedback){feedback.textContent='';feedback.removeAttribute('data-qvl-result')}
   next.removeAttribute('data-qvl-result');if(checking)next.textContent='تحقّق من فهمك';saveProgress();
 }
 function showCheck(){
   stop();checking=true;stage.hidden=true;check.hidden=false;next.disabled=true;prev.disabled=false;
   if(attempted){next.setAttribute('data-qvl-result','correct');next.textContent='تمّ التحقّق ✓'}
   saveProgress();check.querySelector('h4')?.focus({preventScroll:true});
 }
 // Bring only the active pill into view on an overflowing horizontal strip.
 // Never call scrollIntoView on the step: it also scrolls the page ancestors.
 function revealDot(){
   if(!progress.getBoundingClientRect||!dots[index].getBoundingClientRect||!progress.scrollBy)return;
   const strip=progress.getBoundingClientRect(),dot=dots[index].getBoundingClientRect();
   const delta=dot.left<strip.left?dot.left-strip.left:dot.right>strip.right?dot.right-strip.right:0;
   if(delta)progress.scrollBy({left:delta,top:0,behavior:'instant'});
 }
 function render(){
   checking=false;const last=index===pilot.steps.length-1;
   // Hide the quiz before measuring the revealed stage; otherwise both grid
   // children briefly share the viewport and Qabas can be measured as hidden.
   check.hidden=focusMode||!pilot.question||!last;stage.hidden=false;next.removeAttribute('data-qvl-result');visited.add(index);
   const d=pilot.steps[index];stepLabel.textContent='الخطوة '+ar(index+1)+' من '+ar(pilot.steps.length);
   title.textContent=cleanNumberStops(d[0]);renderText(cueText,guideData.cues[index]);renderText(description,d[1],focusCopy[visualKey(path,skill)]?.[index]);renderText(tip,d[2]);tip.hidden=!d[2];
   diagram.innerHTML=pilot.visual(index);diagram.firstElementChild?.classList.add('qvl-reveal');
   if(focusMode){
     const box=diagram.firstElementChild?.getAttribute?.('viewBox')?.trim().split(/\s+/).map(Number);
     if(box?.length===4&&box[2]>0&&box[3]>0)diagram.style?.setProperty('--qvl-aspect',String(box[2]/box[3]));
   }
   guide.show(guideData.targets[index]);
   prev.disabled=index===0;next.disabled=last&&(!focusMode||!pilot.question);
   next.textContent=focusMode&&last&&pilot.question?'تحقّق من فهمك':'التالي';
   dots.forEach((b,i)=>{b.setAttribute('aria-current',i===index?'step':'false');b.setAttribute('data-qvl-step',i===index?'current':visited.has(i)?'visited':'upcoming')});
   if(focusMode)revealDot();saveProgress();
 }
 function stop(){
   if(timer!==null)clearTimeout(timer);timer=null;running=false;guide.pause();
   auto.textContent='تشغيل تلقائي';auto.setAttribute('aria-pressed','false');
   status.textContent=index===pilot.steps.length-1?'أكمل التحقق من فهمك':'تابع الخطوات بالسرعة التي تناسبك';
 }
 function select(i){if(disposed||i<0||i>=pilot.steps.length)return;index=i;stop();render()}
 function schedule(){
   if(!running||disposed)return;
   timer=setTimeout(()=>{
     timer=null;if(!running||disposed)return;
     if(index>=pilot.steps.length-1){stop();return}
     index++;render();schedule();
   },stepDuration([...pilot.steps[index],guideData.cues[index]]));
 }
 function start(){
   if(disposed)return;stop();
   if(index===pilot.steps.length-1){index=0;visited.clear();resetCheck();render()}
   running=true;auto.textContent='إيقاف مؤقت';auto.setAttribute('aria-pressed','true');status.textContent='التشغيل التلقائي';guide.show(guideData.targets[index]);schedule();
 }
 function dispose(){
   if(disposed)return;disposed=true;stop();guide.dispose();observer.disconnect();
   window.removeEventListener('pagehide',dispose);document.removeEventListener('visibilitychange',visibility);
 }
 function visibility(){if(document.hidden)stop()}
 const observer=new MutationObserver(()=>{if(!host.isConnected)dispose()});
 observer.observe(document.body,{childList:true,subtree:true});window.addEventListener('pagehide',dispose,{once:true});
 document.addEventListener('visibilitychange',visibility);
 if(focusMode){scrollArea.append(stage,check);nav.append(progress,controls);host.replaceChildren(scrollArea,nav)}
 else host.replaceChildren(stage,progress,controls,check);
 render();
 if(validResume&&resume.checking&&pilot.question&&focusMode&&index===pilot.steps.length-1){showCheck();if(Number.isInteger(resume.chosen)&&answerButtons[resume.chosen])answerButtons[resume.chosen].click();}
 return {stop,dispose,refresh(){if(!disposed&&!checking)guide.show(guideData.targets[index])}};
}

// Native modal presentation: the whole viewport belongs to the lesson. No
// browser chrome takeover is required, so the same flow works on touch devices.
export function mountVisualFocus(entry,path,skill,lessonTitle,options={}){
 const id='qvl-focus-'+path+'-'+skill;
 const trigger=el('button','qvl-focus-launch');trigger.type='button';
 trigger.setAttribute('aria-label','شاهد وتعلّم');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',id);trigger.setAttribute('aria-expanded','false');
 const portrait=el('img','qvl-launch-mascot');portrait.src=new URL('../assets/visual-v2/mascot/explain.webp',import.meta.url);portrait.alt='';portrait.decoding='async';
 const launchCopy=el('span','qvl-launch-copy'),launchTitle=el('strong','qvl-launch-title','شاهد وتعلّم'),launchHint=el('span','qvl-launch-hint','شرح مرئي تفاعلي خطوة بخطوة');
 launchCopy.append(launchTitle,launchHint);
 const play=el('span','qvl-launch-play');play.setAttribute('aria-hidden','true');
 trigger.append(portrait,launchCopy,play);
 const dialog=el('dialog','qvl-details qvl-focus-dialog');dialog.id=id;dialog.setAttribute('aria-labelledby',id+'-title');dialog.setAttribute('aria-modal','true');
 const header=el('header','qvl-focus-header'),heading=el('h2','qvl-focus-heading',lessonTitle);heading.id=id+'-title';
 const exit=el('button','btn secondary qvl-focus-exit','الخروج من الشرح');exit.type='button';
 const holder=el('div','qvl-focus-holder');holder.setAttribute('aria-label','الشرح المرئي');
 header.append(heading,exit);dialog.append(header,holder);entry.replaceChildren(trigger,dialog);
 let mounted=null,active=false;
 const focusTrigger=()=>{if(entry.isConnected)trigger.focus({preventScroll:true})};
 function finish(){
   if(!active)return;
   active=false;mounted?.stop();trigger.setAttribute('aria-expanded','false');focusTrigger();
 }
 function close(){
   if(typeof dialog.close==='function'&&dialog.open)dialog.close();
   else dialog.removeAttribute('open');
   finish();
 }
 function open(){
   if(active)return;
   if(typeof dialog.showModal==='function')dialog.showModal();
   else dialog.setAttribute('open','');
   active=true;trigger.setAttribute('aria-expanded','true');
   if(!mounted){
     try{mounted=mountVisualLesson(holder,path,skill,{...options,focusMode:true})}
     catch{holder.replaceChildren(el('p','qvl-notice','تعذّر فتح الشرح المرئي. اخرج من الشرح وحاول مجددًا.'))}
   }else mounted.refresh();
   exit.focus({preventScroll:true});
 }
 trigger.addEventListener('click',open);exit.addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('close',finish);
 // Older browsers without showModal still get an accessible fixed overlay.
 // The native modal provides keyboard containment itself on current browsers.
 dialog.addEventListener('keydown',e=>{
   if(typeof dialog.showModal==='function')return;
   if(e.key==='Escape'){e.preventDefault();close();return}
   if(e.key!=='Tab')return;
   const buttons=[...dialog.querySelectorAll('button:not([disabled]),a[href]')].filter(b=>b.getClientRects().length);
   const first=buttons[0],last=buttons[buttons.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
 });
 return {open,close};
}
