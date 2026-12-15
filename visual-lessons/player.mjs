import {published,visualKey,hasVisualLesson} from './catalog.mjs';
export {hasVisualLesson};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x};
// Sentence stops next to numerals look like Arabic zero. Keep decimal separators.
export const cleanNumberStops=text=>text.replace(/([٠-٩۰-۹0-9])\.(?=\s|$)/gu,(_,digit,offset,whole)=>digit+(whole.slice(offset+2).trim()?'؛':''));
export const focusCopy=Object.freeze({
 'timss4math|1-1':['٤٠٧٢٦٣','دورة الآحاد','قيمته ٧٠٠٠','٤٠٠٠٠٠ + ٧٠٠٠ + ٢٠٠ + ٦٠ + ٣','أربعمئة وسبعة آلاف ومئتان وثلاثة وستون','٨ في عشرات الألوف'],
 'timss4math|1-2':['٣٠٤٢١٠٦','٣ في الملايين، و٠٤٢ في الألوف، و١٠٦ في الآحاد','قيمته ٤٠٠٠٠','٣٠٠٠٠٠٠ + ٤٠٠٠٠ + ٢٠٠٠ + ١٠٠ + ٦','٧٠٠٤٠٢٠'],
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
function appendBidi(target,text){
 const pattern=/[٠-٩۰-۹0-9]+(?:[.٫٬,][٠-٩۰-۹0-9]+)*(?:\s*[+×÷−=≈<>]\s*[٠-٩۰-۹0-9]+(?:[.٫٬,][٠-٩۰-۹0-9]+)*)*/gu;
 let end=0;for(const match of text.matchAll(pattern)){if(match.index>end)target.append(text.slice(end,match.index));const b=el('bdi','qvl-number',match[0]);b.dir='ltr';target.append(b);end=match.index+match[0].length}if(end<text.length)target.append(text.slice(end))
}
function renderText(target,text,highlight=''){
 text=cleanNumberStops(text);highlight=cleanNumberStops(highlight);target.replaceChildren();
 const at=highlight?text.indexOf(highlight):-1;
 if(at<0){appendBidi(target,text);return}
 appendBidi(target,text.slice(0,at));const mark=el('mark','qvl-emphasis');appendBidi(mark,highlight);target.append(mark);appendBidi(target,text.slice(at+highlight.length));
}
// A learner controls the pace by default. Auto mode allows extra reading time for longer steps.
export const stepDuration=step=>Math.min(16000,Math.max(7500,2200+step.join(' ').trim().split(/\s+/u).length*340));
export function mountVisualLesson(host,path,skill){
 const pilot=published[visualKey(path,skill)];
 if(!pilot){host.textContent='لم يُعتمد شرح مرئي لهذا الدرس بعد.';return {stop(){},dispose(){}}}
 const speaker=el('div','qvl-speaker'),mascot=el('img','qvl-mascot');
 mascot.src=new URL('../assets/visual-v2/mascot/'+pilot.mascot,import.meta.url);mascot.alt='';mascot.loading='lazy';
 const speakerText=el('div','qvl-speaker-text'),speakerTitle=el('strong','','تعلّم مع قَبَس'),status=el('span','qvl-status','تابع الخطوات بالسرعة التي تناسبك');
 speakerText.append(speakerTitle,status);speaker.append(mascot,speakerText);
 const stage=el('div','qvl-stage'),visual=el('div','qvl-visual'),copy=el('div','qvl-copy'),stepLabel=el('p','qvl-step'),title=el('h4',''),description=el('p',''),tip=el('p','qvl-tip');
 copy.append(speaker,stepLabel,title,description,tip);stage.append(visual,copy);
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
       if(i===correct){attempted=true;answerButtons.forEach(x=>x.disabled=true);feedback.textContent='أحسنت! '+cleanNumberStops(explanation)}
       else feedback.textContent='جرّب مرة أخرى بعد مراجعة الخطوة.';
     });b.dir=/^[\d٠-٩\s+×÷−=.,]+$/u.test(label)?'ltr':'auto';
     answerButtons.push(b);answers.append(b);
   });
   const retry=makeButton('أعد المحاولة',()=>resetCheck());
   check.append(el('h4','','تحقّق من فهمك'),el('p','',cleanNumberStops(prompt)),answers,feedback,retry);
 }
 const dots=pilot.steps.map((_,i)=>{const b=makeButton(ar(i+1),()=>select(i));b.setAttribute('aria-label','الخطوة '+ar(i+1));progress.append(b);return b});
 function resetCheck(){attempted=false;answerButtons.forEach(x=>{x.disabled=false;x.classList.remove('qvl-wrong','qvl-correct');x.removeAttribute('aria-pressed')});if(feedback)feedback.textContent=''}
 function render(){
   const d=pilot.steps[index];stepLabel.textContent='الخطوة '+ar(index+1)+' من '+ar(pilot.steps.length);
   title.textContent=cleanNumberStops(d[0]);renderText(description,d[1],focusCopy[visualKey(path,skill)]?.[index]);renderText(tip,d[2]);tip.hidden=!d[2];
   visual.innerHTML=pilot.visual(index);visual.firstElementChild?.classList.add('qvl-reveal');
   prev.disabled=index===0;next.disabled=index===pilot.steps.length-1;check.hidden=!pilot.question||!next.disabled;
   dots.forEach((b,i)=>b.setAttribute('aria-current',i===index?'step':'false'));
 }
 function stop(){
   if(timer!==null)clearTimeout(timer);timer=null;running=false;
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
   },stepDuration(pilot.steps[index]));
 }
 function start(){
   if(disposed)return;stop();
   if(index===pilot.steps.length-1){index=0;resetCheck();render()}
   running=true;auto.textContent='إيقاف مؤقت';auto.setAttribute('aria-pressed','true');status.textContent='التشغيل التلقائي';schedule();
 }
 function dispose(){
   if(disposed)return;disposed=true;stop();observer.disconnect();
   window.removeEventListener('pagehide',dispose);document.removeEventListener('visibilitychange',visibility);
 }
 function visibility(){if(document.hidden)stop()}
 const observer=new MutationObserver(()=>{if(!host.isConnected)dispose()});
 observer.observe(document.body,{childList:true,subtree:true});window.addEventListener('pagehide',dispose,{once:true});
 document.addEventListener('visibilitychange',visibility);
 host.replaceChildren(stage,progress,controls,check);render();
 return {stop,dispose};
}
