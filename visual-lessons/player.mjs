import {published,visualKey,hasVisualLesson} from './catalog.mjs';
import {mathRuns,mathTokens,rtlSign} from './math-layout.mjs';
export {hasVisualLesson};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x};
// Sentence stops next to numerals look like Arabic zero. Keep decimal separators.
export const cleanNumberStops=text=>text.replace(/([٠-٩۰-۹0-9])\.(?=\s|$)/gu,(_,digit,offset,whole)=>digit+(whole.slice(offset+2).trim()?'؛':''));
export const focusCopy=Object.freeze({
 'timss4math|1-1':['٤٠٧٢٦٣',['دورة الآحاد','دورة الألوف'],'قيمته ٧٠٠٠','٣ + ٦٠ + ٢٠٠ + ٧٠٠٠ + ٤٠٠٠٠٠','أربعمئة وسبعة آلاف ومئتان وثلاثة وستون','٨ في عشرات الألوف'],
 'timss4math|1-2':['٣٠٤٢١٠٦',['دورة الآحاد','دورة الألوف','دورة الملايين'],'قيمته ٤٠٠٠٠','٦ + ١٠٠ + ٢٠٠٠ + ٤٠٠٠٠ + ٣٠٠٠٠٠٠','٧٠٠٤٠٢٠'],
 'timss4math|1-3':['خمس تذاكر، وثمن الواحدة ٨ دنانير','الجمع المتكرر أو الضرب','٥ × ٨ = ٤٠','أقسم ٤٠ على ٥'],
 'timss4math|1-4':['٤٢٠٠ يقع يمين ٣٧٠٠','رقم مئات الألوف متساوٍ','عشرات الألوف ٢','٨ أكبر من ٦','٥٢٨٤٠٠ أكبر من ٥٢٦٩٠٠'],
 'timss4math|1-5':['٣٢٥٠٠ و٣٢٨٠٠ و٣١٩٠٠','٣١٩٠٠ أصغر','رقم المئات ٨ أكبر من ٥','٣٢٨٠٠، ثم ٣٢٥٠٠، ثم ٣١٩٠٠','٤٣٠٠ و٤٨٠٠ و٥٠٠٠'],
 'timss4math|1-6':['أقرب ألف','رقم المئات ٧','نزيد ٤ إلى ٥','٤٧٦٢ أقرب إلى ٥٠٠٠','العشرات: ٤'],
 'timss4math|1-7':['٦ دنانير في الأسبوع','أزيد ٦ في كل أسبوع','بعد ثلاثة أسابيع ١٨ دينارًا','أربعة أسابيع تبلغ ٢٤ دينارًا','وآحاده ٢'],
 'timss4math|7-7':['٩٣٦ بالتساوي على ٣ مجموعات','اكتب ٣ فوق منزلة المئات','٩ − ٩ = ٠','أنزل ٣ من منزلة العشرات','اكتب ١ فوق منزلة العشرات','٣ − ٣ = ٠','أنزل ٦ من منزلة الآحاد','اكتب ٢ فوق منزلة الآحاد','٦ − ٦ = ٠','٣١٢ × ٣ = ٩٣٦'],
 'timss4science|1-1':['أصغر وحدة في بناء المخلوق الحي','ينظّم مرور المواد','مادة شبه سائلة','تتحكّم النواة في أنشطة الخلية','الماء والغذاء والفضلات','دعمها وحمايتها','صنع غذائه باستعمال ضوء الشمس','بالطاقة اللازمة من الغذاء','بجدار خلوي، وتوجد البلاستيدات الخضراء','فتكوّن نسيجًا، وتتكوّن الأعضاء من أنسجة، وتعمل أعضاء معًا في جهاز'],
 'timss4science|1-2':['ست ممالك','يصنع كثير من النباتات غذاءه','لا يصنع غذاءه كالنبات الأخضر','بعدم وجود نواة محاطة بغشاء','لا تكفي صفة واحدة'],
 'timss8math|1-1':['٤ دنانير ثابتة وديناران لكل زيارة','أنظّم عدد الزيارات وتكلفة كل خيار في جدول','الأول ١٠ دنانير، والثاني ١١ دينارًا','كلا الخيارين يكلف ١٢ دينارًا','الأول ١٤ والثاني ١٣ دينارًا'],
 'timss8science|1-1':['الماء مذيب والملح مذاب','جسيمات الملح المتجمعة','فتنفصل وتنتشر في الماء','توزّع الأيونات بانتظام','أقصى كمية من المذاب تذوب']
});
// A lesson goal tells the learner what they should be able to do; each cue gives them
// one concrete action to perform while following the current visual focus.
export const lessonGuide=Object.freeze({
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
 'اقرأ الكميات الثلاث، وقارن من أكبر منزلة.',
 'حدّد العمود الذي يمثّل أصغر عدد.',
 'قارن العددين الباقيين وحدّد الأكبر.',
 'اقرأ الترتيب الملوّن من الأكبر إلى الأصغر.',
 'تتبّع الأعداد على الخط من اليسار إلى اليمين.'
 ],targets:[[0,1,2],[0],[0],[0],[0,1,2]]},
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
 'timss4science|1-1':{goal:'تعرّف أجزاء الخلية النباتية والحيوانية ووظائفها، وقارن بينهما، ورتّب مستويات التنظيم في المخلوق الحي',cues:[
 'تأمّل النموذجين، وحدّد أيهما خلية نباتية وأيهما خلية حيوانية.',
 'تتبّع الغشاء المحيط بمحتويات الخليتين وحدّد وظيفته.',
 'انظر إلى المادة التي توجد فيها أجزاء الخلية، وسمِّها.',
 'ابحث عن النواة في النموذجين، واربطها بالتحكّم في أنشطة الخلية.',
 'قارن حجم الفجوات في الخليتين، وحدّد وظيفتها.',
 'ابحث عن الجدار الخارجي في الخلية النباتية، ولاحظ غيابه في الحيوانية.',
 'لاحظ البلاستيدات الخضراء واربطها بعملية صنع الغذاء.',
 'حدّد الميتوكندريا في النموذجين واربطها بالطاقة.',
 'قارن أجزاء الخليتين وحدّد ما يميّز الخلية النباتية.',
 'تتبّع مستويات التنظيم من الخلية إلى الجهاز بالترتيب.'
 ],targets:[['0:0','0:1'],['0:0','0:1'],['0:0','0:1'],['0:0','0:2'],['0:0','0:1'],['0:0'],['0:0','0:2'],['0:5','0:0'],['0:0','1:0'],['0:0:0','0:0:1','0:0:2','0:0:3']]},
 'timss4science|1-2':{goal:'صنّف أمثلة من المخلوقات الحية ضمن الممالك الست بالاعتماد على صفاتها',cues:[
 'تأمّل الممالك الست، وتعرّف أسماءها.',
 'قارن طريقة حصول النباتات والحيوانات على الغذاء.',
 'حدّد مملكة المشروم، وفسّر لماذا لا يُعد نباتًا أخضر.',
 'قارن المجموعات المجهرية بحسب وجود نواة محاطة بغشاء.',
 'استخدم عدد الخلايا والنواة وطريقة التغذّي للتصنيف.'
 ],targets:[[0],[0,1],[0],[0,1,2],[0]]},
 'timss8math|1-1':{goal:'قارن تكلفة خيارين للزيارات، وحدّد عدد الزيارات الذي تتساوى عنده التكلفتان، باستعمال خطوات حل المسألة',cues:[
 'حدّد المبلغ الثابت وتكلفة كل زيارة في كلا الخيارين.',
 'تعرّف أعمدة الجدول، وحدّد كيف ستحسب التكلفة.',
 'قارن التكلفتين عند ثلاث زيارات وحدّد الخيار الأوفر.',
 'اقرأ تكلفة الخيارين عند أربع زيارات ولاحظ العلاقة بينهما.',
 'قارن التكلفتين عند خمس زيارات وتحقّق من تغيّر الخيار الأوفر.'
 ],targets:[[0,1],[0,1,2],[0,1,2],[0,1,2],[0,1,2]]},
 'timss8science|1-1':{goal:'ميّز بين المذيب والمذاب، وفسّر الذوبان وتكوّن المحلول المتجانس، وعرّف الذوبانية',cues:[
 'حدّد المذيب والمذاب في النموذج، ولا تخلط بينهما.',
 'لاحظ مكان جسيمات الملح قبل الذوبان.',
 'تتبّع انتقال جسيمات المذاب وانتشارها بين جزيئات الماء.',
 'لاحظ توزيع جسيمات المذاب، وفسّر تجانس المحلول.',
 'ابحث عن الجزء الذي لا يذوب، واربطه بمفهوم الذوبانية.'
 ],targets:[[0,2],[0],[0,1],[0,1],[0]]}
});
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
// Place the mascot in a reserved lane, never across the diagram's content. The
// pointer ends at the edge of the actual current focus (not a hard-coded screen pixel).
const clamp=(n,min,max)=>Math.max(min,Math.min(Math.max(min,max),n));
export function guidePosition(width,height,diagram,target,size){
 const cx=target.x+target.width/2,cy=target.y+target.height/2;
 const side=diagram.x>=size+3&&cx<diagram.x+diagram.width*.55&&cy<diagram.y+diagram.height*.78;
 let x,y;
 if(side){x=Math.max(0,diagram.x-size-4);y=clamp(cy-size*.38,0,diagram.y+diagram.height-size)}
 else{x=clamp(cx-size*.72,0,width-size);y=clamp(diagram.y+diagram.height+19,0,height-size)}
 const flip=!side&&cx<x+size*.42;
 // The original Qabas teacher pose points up/right with a stick.
 const start={x:x+size*(flip ? .22 : .78),y:y+size*.27};
 const dx=start.x-cx,dy=start.y-cy;
 const scale=Math.min(1,1/Math.max(Math.abs(dx)/(target.width/2+4),Math.abs(dy)/(target.height/2+4),.001));
 const end={x:cx+dx*scale,y:cy+dy*scale};
 return {x,y,flip,start,end,lane:side?'side':'bottom'};
}
function makeGuide(canvas,diagram,sprite,pointer){
 let current=null,stops=[],position=0,timer=null,flight=null,appear=null,lastSize='',stopped=false;
 const usable=()=>typeof diagram.querySelectorAll==='function'&&typeof canvas.getBoundingClientRect==='function';
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 const relative=(r,c)=>({x:r.left-c.left,y:r.top-c.top,width:r.width,height:r.height});
 function layout(animate=false){
   if(!usable()||!stops.length)return false;
   const c=canvas.getBoundingClientRect(),d=diagram.getBoundingClientRect();
   if(c.width<10||c.height<10)return false;
   sprite.hidden=false;const size=sprite.offsetWidth;if(!size){sprite.hidden=true;return false}
   const focus=[...diagram.querySelectorAll('[data-qvl-focus="active"]')];
   const path=String(stops[position]).split(':').map(Number);
   let selected=focus[path[0]]||focus[0];if(!selected)return false;
   for(const child of path.slice(1))selected=selected.children[child]||selected;
   // A living cell's active group can include both cells. Aim at an actual organelle
   // within that group rather than the empty gap between the models.
   const part=path.length===1&&selected.classList.contains('cellpart')?selected.firstElementChild:null;
   const box=(part||selected).getBoundingClientRect();
   if(box.width<1||box.height<1)return false;
   const next=guidePosition(c.width,c.height,relative(d,c),relative(box,c),size);
   const old=current||{x:next.x,y:Math.min(c.height-size,next.y+6),lane:next.lane};
   flight?.cancel();appear?.cancel();
   sprite.style.transform=`translate(${next.x}px,${next.y}px)`;
   sprite.setAttribute('data-direction',next.flip?'left':'right');
   canvas.setAttribute('data-guide-target',String(stops[position]));
   const dx=next.end.x-next.start.x,dy=next.end.y-next.start.y,length=Math.hypot(dx,dy);
   pointer.style.width=`${Math.max(0,length)}px`;
   pointer.style.transform=`translate(${next.start.x}px,${next.start.y}px) rotate(${Math.atan2(dy,dx)}rad)`;
   sprite.hidden=false;pointer.hidden=length<8;
   current=next;lastSize=`${Math.round(c.width)}:${Math.round(c.height)}`;
   if(animate&&!reduced()&&typeof sprite.animate==='function'){
     const tr=(x,y,sx=1,sy=1)=>`translate(${x}px,${y}px) scale(${sx},${sy})`;
     const bottomSafe=d.bottom-c.top+3;
     const midX=(old.x+next.x)/2,midY=(old.y+next.y)/2-Math.min(17,size*.19);
     let keyframes;
     if(old.lane!==next.lane){
       // Travel around the bottom-left corner rather than leaping across the numbers.
       const cornerX=Math.max(0,d.left-c.left-size-4),cornerY=Math.max(bottomSafe,next.lane==='bottom'?next.y:old.y);
       keyframes=[{transform:tr(old.x,old.y),offset:0},
         {transform:tr(cornerX,cornerY),offset:.48},
         {transform:tr(next.x,next.y,1.04,.96),offset:.86},
         {transform:tr(next.x,next.y),offset:1}];
     }else{
       const safeY=next.lane==='bottom'?Math.max(bottomSafe,midY):Math.max(0,midY);
       keyframes=[{transform:tr(old.x,old.y,1,.94),offset:0},
         {transform:tr(midX,safeY,.96,1.04),offset:.52},
         {transform:tr(next.x,next.y,1.04,.95),offset:.83},
         {transform:tr(next.x,next.y),offset:1}];
     }
     flight=sprite.animate(keyframes,{duration:780,easing:'cubic-bezier(.18,.72,.3,1)'});
     appear=pointer.animate([{opacity:0,offset:0},{opacity:0,offset:.72},{opacity:1,offset:1}],{duration:950,easing:'ease-out'});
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
 function show(targets){pause();stops=targets||[0];position=0;stopped=false;visit()}
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
   if(!usable())return;const c=canvas.getBoundingClientRect(),key=`${Math.round(c.width)}:${Math.round(c.height)}`;
   if(key!==lastSize){const wasHidden=!current;if(wasHidden&&!stopped)visit();else layout(false)}
 }):null;
 observer?.observe(canvas);
 return {show,pause,dispose(){pause();observer?.disconnect()}};
}
// A learner controls the pace by default. Auto mode allows extra reading time for longer steps.
export const stepDuration=step=>Math.min(16000,Math.max(7500,2200+step.join(' ').trim().split(/\s+/u).length*340));
export function mountVisualLesson(host,path,skill){
 const pilot=published[visualKey(path,skill)];
 if(!pilot){host.textContent='لم يُعتمد شرح مرئي لهذا الدرس بعد.';return {stop(){},dispose(){}}}
 const guideData=lessonGuide[visualKey(path,skill)];
 const objective=el('div','qvl-goal'),goalLabel=el('strong','','المطلوب منك'),goalText=el('p','qvl-goal-text');
 renderText(goalText,guideData.goal);
 const status=el('span','qvl-status','تابع الخطوات بالسرعة التي تناسبك');
 objective.append(goalLabel,goalText,status);
 const stage=el('div','qvl-stage'),visual=el('div','qvl-visual qvl-guide-canvas'),diagram=el('div','qvl-diagram'),copy=el('div','qvl-copy'),stepLabel=el('p','qvl-step'),title=el('h4',''),description=el('p',''),tip=el('p','qvl-tip');
 const cue=el('div','qvl-cue'),cueLabel=el('strong','','مهمتك الآن'),cueText=el('p','');cue.append(cueLabel,cueText);
 const sprite=el('div','qvl-guide-sprite'),mascot=el('img','qvl-mascot'),pointer=el('div','qvl-guide-pointer');
 // Reuse Qabas' existing pointing pose to preserve identity and work offline.
 mascot.src=new URL('../assets/visual-v2/mascot/explain.webp',import.meta.url);mascot.alt='';mascot.decoding='async';
 sprite.append(mascot);sprite.setAttribute('aria-hidden','true');pointer.setAttribute('aria-hidden','true');sprite.hidden=true;pointer.hidden=true;
 visual.append(diagram,pointer,sprite);
 const guide=makeGuide(visual,diagram,sprite,pointer);
 copy.append(stepLabel,title,cue,description,tip);stage.append(objective,visual,copy);
 const controls=el('div','qvl-controls q-workspace-actions'),progress=el('div','qvl-progress');
 progress.setAttribute('aria-label','خطوات الشرح');
 stepLabel.setAttribute('aria-live','polite');
 const makeButton=(label,handler,primary=false)=>{const b=el('button','btn '+(primary?'primary':'secondary'),label);b.type='button';b.addEventListener('click',handler);return b};
 let index=0,running=false,timer=null,disposed=false,attempted=false;
 const prev=makeButton('السابق',()=>select(index-1)),next=makeButton('التالي',()=>select(index+1),true),auto=makeButton('تشغيل تلقائي',()=>running?stop():start()),restart=makeButton('من البداية',()=>{resetCheck();select(0)});
 auto.setAttribute('aria-pressed','false');controls.append(prev,next,auto,restart);
 const check=el('section','learning-box qvl-check');
 let feedback=null,answerButtons=[];
 if(pilot.question){
   const {prompt,choices,correct,explanation}=pilot.question;
   feedback=el('p','qvl-feedback');feedback.setAttribute('role','status');
   const answers=el('div','q-workspace-actions qvl-answers');
   choices.forEach((label,i)=>{
     const b=makeButton(cleanNumberStops(label),()=>{
       if(attempted)return;
       answerButtons.forEach(x=>{x.classList.remove('qvl-wrong','qvl-correct');x.removeAttribute('aria-pressed')});
       b.classList.add(i===correct?'qvl-correct':'qvl-wrong');b.setAttribute('aria-pressed','true');
       if(i===correct){attempted=true;answerButtons.forEach(x=>x.disabled=true);renderText(feedback,'أحسنت! '+explanation)}
       else feedback.textContent='جرّب مرة أخرى بعد مراجعة الخطوة.';
     });b.dir=mathTokens(label).length===1?'ltr':'rtl';renderText(b,label);
     answerButtons.push(b);answers.append(b);
   });
   const retry=makeButton('أعد المحاولة',()=>resetCheck());
   const questionText=el('p','');renderText(questionText,prompt);check.append(el('h4','','تحقّق من فهمك'),questionText,answers,feedback,retry);
 }
 const dots=pilot.steps.map((_,i)=>{const b=makeButton(ar(i+1),()=>select(i));b.setAttribute('aria-label','الخطوة '+ar(i+1));progress.append(b);return b});
 function resetCheck(){attempted=false;answerButtons.forEach(x=>{x.disabled=false;x.classList.remove('qvl-wrong','qvl-correct');x.removeAttribute('aria-pressed')});if(feedback)feedback.textContent=''}
 function render(){
   const d=pilot.steps[index];stepLabel.textContent='الخطوة '+ar(index+1)+' من '+ar(pilot.steps.length);
   title.textContent=cleanNumberStops(d[0]);renderText(cueText,guideData.cues[index]);renderText(description,d[1],focusCopy[visualKey(path,skill)]?.[index]);renderText(tip,d[2]);tip.hidden=!d[2];
   diagram.innerHTML=pilot.visual(index);diagram.firstElementChild?.classList.add('qvl-reveal');guide.show(guideData.targets[index]);
   prev.disabled=index===0;next.disabled=index===pilot.steps.length-1;check.hidden=!pilot.question||!next.disabled;
   dots.forEach((b,i)=>b.setAttribute('aria-current',i===index?'step':'false'));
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
   if(index===pilot.steps.length-1){index=0;resetCheck();render()}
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
 host.replaceChildren(stage,progress,controls,check);render();
 return {stop,dispose};
}
