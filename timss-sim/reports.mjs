import {leaveGrace} from './session.mjs';
import {criteria,studentExchange,applyDecisions} from './teacher-review.mjs';
import {sheet,validInk,preview,storageName,reviewEdition} from './local-review.mjs';
import {edition,subjects,questions,validate} from './session.mjs';
import {bySubject,indicators,category,transferRows,plan,report,statuses} from './assessment.mjs';
import {exercise,practiceEdition} from './practice.mjs';

const ar=n=>String(typeof n==='number'?+n.toFixed(3):n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>new Date(n).toLocaleString('ar-BH-u-nu-arab',{dateStyle:'short',timeStyle:'short'});
const label=s=>ar(s.grade)+' · '+(subjects[s.scope]||'الرياضيات والعلوم')+' · '+fmt(s.started);
const amount=r=>r.pending?'مؤكد '+ar(r.points)+' من '+ar(r.max-r.pending)+' · قيد المراجعة '+ar(r.pending)+' · المجموع الكلي '+ar(r.max):ar(r.points)+' من '+ar(r.max);
const path=q=>'timss'+q.grade+q.subject;
const labIds={
  math4:'place round-wholes factor-arrays compare-fractions whole-subtract multiply-no-carry division-remainder add-like-fractions table-rule - classify-angle solid-match rectangle-perimeter elapsed-time capacity-scale area median-mode frequency-table frequency-table frequency-table',
  science4:'- - body-systems animal-groups food-chain habitat-adaptation balanced-food plant-light ecosystem-changes water matter-properties - work-energy heat-contact water surface-friction earth-rotation planets fossil-imprint soil-infiltration',
  math8:'square-root power-tiles percentage-change unit-rate add-rational percentage-change like-terms slope-rise-run two-step-balance sequence-step linear-system direct-variation polygon-interior circle-measures pythagoras volume center-range dice-frequency pie-sectors center-range',
  science8:'blood-flow digestion joint-motion - - blood-flow digestion solution ph-scale solution solution wave constant-acceleration uniform-motion pressure-area - light-years'
};
export function routes(q){
  const id=q.topic?null:labIds[q.subject+q.grade].split(' ')[Number(q.id.slice(-2))-1];
  return {lesson:'#qb-lessons-'+path(q)+'~lesson='+encodeURIComponent(q.lessonId),
    lab:id&&id!=='-'?'#qb-labs-'+path(q)+'~review='+id:''};
}
function account(){
  const family=QabasRoles.role==='parent';
  if(!family&&QabasRoles.role!=='student')return;
  const source=family?QabasRoles.familySource():undefined;
  const store=family?QabasRoles.familyStores[source]:QabasRoles.storage;
  const key=qbKey(storageName+qbLessonProfileSuffix(source));
  const data=JSON.parse(store.getItem(key)||'{}');
  if(!Array.isArray(data.history))return;
  const history=data.history.filter(s=>{try{return ['complete','incomplete'].includes(s.phase)&&validate(s)}catch{return false}});
  return {history,store,key,family,source};
}
export function entry(scope=''){
  try{
    if(account()?.history.some(s=>!scope||s.parts.some(p=>'timss'+s.grade+p.subject===scope)))
      return '<button class="btn secondary qb-no-print" type="button" data-ts-records="'+esc(scope)+'">'+(preview?'تقرير المحاكاة والمراجعة':'تقارير التدريب السابق وخطة المراجعة')+'</button>';
  }catch{}
  return '';
}
const events={copy:'محاولة نسخ',paste:'محاولة لصق',cut:'محاولة قص',reload:'تحديث صفحة الاختبار','page-exit':'مغادرة صفحة الاختبار',hidden:'خروج الصفحة من العرض',visible:'عودة الصفحة',technical:'حدث تقني', 'fullscreen-exit':'خروج من ملء الشاشة'};
function log(s){
  return s.events.length?'<details><summary>أحداث الجلسة · '+ar(s.events.length)+'</summary>'+s.events.map(e=>'<p>'+fmt(e.at)+' · الجزء '+ar(e.part+1)+' · '+esc(e.type==='hidden'&&s.parts[e.part]?.reason==='departure'&&s.parts[e.part].closed===e.at+leaveGrace?'استمر إخفاء الصفحة ٥ ثوانٍ':events[e.type]||'حدث')+'</p>').join('')+'</details>':'';
}
function answer(q,v){
  if(v==null)return '—';
  if(q.type==='written'&&typeof v==='string')return esc(v);
  if(q.type==='written'&&v.lines)return esc(v.text||'رسم على السؤال');
  if(typeof v==='object')return esc(ar(JSON.stringify(v)));
  if(q.type==='order')return [...v].map(i=>esc(q.options[i])).join('، ثم ');
  return esc(q.type==='choice'?q.options[v]:ar(v));
}
function reportMath(text){
 return globalThis.QabasQuestionView?.mathMarkup(text)??text;
}
function detail(r,index){
 const q=r.q;
 const table=q.table?'<table>'+q.table.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</table>':'';
 const image=!q.graph?'':q.type==='written'?sheet(esc(q.graph),r.value):'<img class="ts-pulse" src="'+esc(q.graph)+'" alt="الرسم المرافق للسؤال">';
 const source=q.kind==='released-original'?'<a href="'+esc(q.url)+'" target="_blank" rel="noopener noreferrer">TIMSS '+ar(q.cycle)+' · '+esc(q.code)+' · ص '+ar(q.sourcePage)+'</a>':
   q.localId?esc(q.sourceLabel||'بنك قَبَس')+' · <bdi>'+esc(q.id)+'</bdi>'+(q.page?' · صفحة الملف '+ar(q.page):''):'تدريب قَبَس';
 const parts=q.localId&&q.type==='written'?criteria(q):[];
 const reference=q.bookReview?.verified&&q.bookReview.page?' · ص '+ar(q.bookReview.page):'';
 const key=q.originalKey??q.answer;
 const solution=parts.length?'<ol>'+parts.map((p,i)=>'<li>'+esc(p.prompt)+' · '+esc(p.key)+(p.evidence?' — '+esc(p.evidence):'')+
    (r.teacher?' · '+ar(r.teacher.scores[i])+' من ١':'')+'</li>').join('')+'</ol>':
    '<p>الإجابة النموذجية · '+(q.modelAnswer?esc(q.modelAnswer):key!=null?answer(q,key):esc(q.rubric?.instructions||'يحدّدها المعلم وفق الدليل'))+'</p>';
 const specific=r.status==='wrong'&&q.type==='choice'?q.feedbackByOption?.[r.value]:null;
 const notes=[specific,q.explanation,...(Array.isArray(q.steps)?q.steps:[])].filter(Boolean);
 const options=q.type==='choice'?'<ol>'+q.options.map(v=>'<li>'+reportMath(esc(v))+'</li>').join('')+'</ol>':'';
 return '<article><b>'+ar(index+1)+' · '+subjects[q.subject]+' · '+esc(q.lesson||q.skill)+reference+'</b><p>'+reportMath(esc(globalThis.QabasQuestionView?.listFields(q)?QabasQuestionView.listPrompt(q.prompt):q.prompt))+'</p>'+table+image+options+
   '<small>'+esc([q.cognitive,q.domain,q.skill].filter(Boolean).join(' · '))+'</small>'+
   '<p>'+statuses[r.status]+' · '+(r.status==='review'?'الدرجة الممكنة '+ar(r.max):amount(r))+' · إجابتك '+reportMath(answer(q,r.value))+'</p>'+
   (r.teacher?'<p>تصحيح المعلم · '+ar(r.teacher.earned)+' من '+ar(r.teacher.count)+' مطالب · '+esc(r.teacher.note)+'</p>':'')+
   reportMath(solution)+[...new Set(notes)].map(t=>'<p>'+reportMath(esc(t))+'</p>').join('')+
   '<small>المصدر · '+source+(r.ms==null?'':' · '+ar(Math.round(r.ms/1000))+' ثانية')+'</small></article>';
}
const pct=g=>g.rate===null?'لم يكتمل التصحيح':QabasPrint.percent(g.rate)+(g.pending?' للمصحّح فقط':'');
function breakdown(result,grade){
 return bySubject(result.rows,grade).map(g=>{
  const axis=(title,list)=>'<details><summary>'+title+'</summary>'+QabasPrint.metrics(list.map((v,i)=>({
   label:v.label,value:v.count?pct(v):'لم يُقَس',note:v.count?amount(v):'',tone:v.count?['info','correct','reasoning','partial'][i]:'empty'
  })),'domains')+'</details>';
  return '<section class="ts-subject"><strong>'+subjects[g.subject]+' · '+amount(g)+' · '+pct(g)+'</strong>'+
   axis('المجالات المعرفية',g.cognitive)+axis('مجالات المحتوى',g.domain)+'</section>';
 }).join('');
}
function identity(s,a){
 const profile=globalThis.QabasPdfName?.profile(a.source)||{};
 const grade=s.grade===4?'الرابع':'الثامن';
 const section=profile.section?.includes(grade.slice(2))?profile.section.split('/').pop():'';
 const name=profile.name||'';
 return {name,section,grade};
}
const itemCount=q=>q.localId&&q.type==='written'?criteria(q).length:1;
function summary(s,a,result){
 const who=identity(s,a),g=indicators(result.rows);
 const colors={correct:'correct',partial:'partial',wrong:'wrong',blank:'empty',review:'empty'};
 return '<p>'+esc(who.name||'الاسم غير مسجّل')+' · الصف '+who.grade+' · الشعبة '+esc(who.section||'—')+'</p>'+
   '<div class="qreport-summary">'+QabasPrint.ring(g.rate,'info','نسبة النقاط المصحّحة')+
   '<div><h3>'+(g.pending?'نتيجة مؤقتة':'مكتملة')+' · '+amount(g)+'</h3><small>'+
   ar(g.count)+' بندًا · '+(g.pending?'النسبة للدرجات المصحّحة فقط':'النسبة المحلية')+'</small></div></div>'+
   QabasPrint.metrics(Object.entries(statuses).map(([k,label])=>({label:label+' ',value:ar(result.rows.filter(r=>r.status===k).length),tone:colors[k]})))+QabasPrint.cognitiveTable(result.rows.map((r,i)=>({...r,number:i+1,itemCount:itemCount(r.q),cognitive:category(r.q,'cognitive'),path:path(r.q),lessonId:r.q.lessonId})));
}
function task(r,steps,family){
  const {q}=r,{lab,lesson}=routes(q),done=steps.length===2;
  const ex=exercise(q.id,done?1:steps.length);
  const text=done?'انتهى التدريب الثاني':steps.length?'التدريب الثاني بسؤال مختلف':'تدريب موجّه';
  const activity=done?'<p>قبل المراجعة · '+statuses[r.status]+' ← بعد المراجعة · '+(steps[1].correct?'صحيحة':'خاطئة · راجع الشرح مع معلمك')+'</p>':
    family?'': '<p>'+ex.prompt+'</p>'+ex.options.map((o,i)=>'<button type="button" data-ex="'+q.id+'" data-stage="'+steps.length+'" data-answer="'+i+'">'+o+'</button>').join(' ');
  const feedback=steps.map((x,i)=>{const e=exercise(q.id,i,x.revision??1);return '<p>'+(i?'التدريب الثاني':'التدريب')+' · '+e.prompt+' · '+(x.correct?'صحيحة':'راجع إجابتك · الصواب '+e.options[e.answer])+(e.explanation?' · '+esc(e.explanation):'')+'</p>'}).join('');
  return '<details data-task="'+q.id+'"><summary>'+subjects[q.subject]+' · '+esc(q.skill)+' · '+text+'</summary><p>'+r.reason+(r.repeats?' محاولات سابقة بإجابة غير صحيحة عن البند · '+ar(r.repeats):'')+'</p>'+
    '<p>'+esc(q.explanation)+'</p>'+(family?'':'<div class="ts-actions"><a href="'+lesson+'">رفيق المتعلم · '+esc(q.lesson)+'</a>'+(lab?' <a href="'+lab+'">جرّب في المختبر</a>':'')+'</div>')+
    feedback+activity+'</details>';
}
function reviewTask(r,family){
  const q=r.q,lesson='#qb-lessons-'+path(q)+'~lesson='+encodeURIComponent(q.lessonId);
  return '<article><b>'+esc(q.skill)+'</b><p>'+esc(r.reason)+'</p>'+(family?'':'<a href="'+lesson+'">رفيق المتعلم · '+esc(q.lesson)+'</a>')+'</article>';
}
export function view(s,a,steps){
  const local=s.edition===reviewEdition;
  const head='<h2>قَبَس · '+(local?'محاكاة من بنك قَبَس':'سجل التدريب السابق')+'</h2><p>الصف '+label(s)+(local?' · نموذج '+ar(s.set||1):'')+' · '+(s.mode==='strict'?'صارمة':'تدريبية')+'</p>';
  if(s.phase!=='complete')return head+'<p>غير مكتملة · '+(s.parts[s.part].reason==='departure'?'محاولة غير مكتملة بسبب مخالفة':'إنهاء مبكر')+' · لا تدخل في المتوسط.</p>'+log(s);
  if(!local&&s.edition!==edition){
    const all=s.parts.flatMap((p,part)=>questions({...s,part}).map((q,i)=>p.answers[i]===q[2]));
    return head+'نموذج سابق · '+ar(all.filter(Boolean).length)+' من '+ar(all.length)+log(s);
  }
  const result=report(s);
  if(!result)return head+'تعذّر التحقق من اكتمال الأجزاء.';
  const tasks=plan(s,a.history);
  const partSummary=s.parts.map(p=>subjects[p.subject]+' · '+(p.reason==='time'?'انتهى المؤقت':'تسليم يدوي')).join('، ');

  const comparable=a.history.filter(x=>x.edition===s.edition&&(x.layout??1)===(s.layout??1)&&(x.set||1)===(s.set||1)&&x.mode===s.mode&&x.scope===s.scope&&x.grade===s.grade&&x.finished<=s.finished).map(report).filter(r=>r&&!r.pending);
  const mean=comparable.length>1?'<p>متوسط المحاولات المكتملة المماثلة · '+ar(+(comparable.reduce((n,r)=>n+r.points,0)/comparable.length).toFixed(2))+' من '+ar(result.max)+'</p>':'';
  const sec=Math.floor(result.elapsed/1000);
  return head+'<h3>مكتملة · '+amount(result)+'</h3><p>'+partSummary+'</p><p>زمن الحل دون الاستراحة · '+ar(Math.floor(sec/60))+' د و'+ar(sec%60)+' ث</p>'+mean+
    '<small>نقاط تدريبية محلية، ولا تمثّل درجات تيمز الدولية.</small>'+log(s)+summary(s,a,result)+breakdown(result,s.grade)+
    '<details><summary>مراجعة الإجابات والتفسير</summary>'+result.rows.map(detail).join('')+'</details>'+
    (tasks.length?(local?'<h3>مهارات للمراجعة</h3>':'<h3>خطة المراجعة · '+ar(tasks.filter(r=>steps[r.q.id]?.length===2).length)+' من '+ar(tasks.length)+'</h3><p>ابدأ بالأخطاء المتكررة ثم بقية الأخطاء ثم الأسئلة المتروكة. المقارنة بين سؤالين مختلفين للمهارة نفسها، ولا تكفي للحكم على الإتقان.</p>')+tasks.map(r=>local?reviewTask(r,a.family):task(r,steps[r.q.id]||[],a.family)).join(''):result.pending?'<p>تتحدّث خطة المراجعة بعد استيراد تصحيح المعلم.</p>':'<p>لا توجد أخطاء أو أسئلة متروكة للمراجعة.</p>');
}
function bucket(label,items){
 const g=indicators(items), count=status=>items.filter(r=>r.status===status).length;
 return {simulation:true,label,items,total:items.length,correct:count('correct'),wrong:count('wrong'),
   empty:count('blank'),partial:count('partial'),unverified:count('review'),points:g.points,max:g.max-g.pending,
   pending:g.pending,performancePercent:g.rate,percent:g.rate,numbers:items.map(r=>r.number)};
}
function partition(rows,key){
 const map=new Map();
 for(const row of rows){
   const label=key(row);
   if(!map.has(label))map.set(label,[]);
   map.get(label).push(row);
 }
 return Array.from(map,([label,items])=>bucket(label,items));
}
async function artwork(q,value){
 if(!q.graph||!validInk(value)||!value.lines.length)return q.graph;
 const img=new Image();img.src=q.graph;await img.decode();
 const canvas=document.createElement('canvas');
 canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
 const ctx=canvas.getContext('2d');
 ctx.drawImage(img,0,0);ctx.scale(canvas.width/1000,canvas.height/1000);
 ctx.strokeStyle='#1351bb';ctx.lineWidth=5;ctx.lineJoin=ctx.lineCap='round';
 for(const line of value.lines){
   ctx.beginPath();
   for(const point of line.trim().split(/\s+/))ctx.lineTo(...point.split(',').map(Number));
   ctx.stroke();
 }
 return canvas.toDataURL();
}
function feedback(r){
 const {q,value,teacher}=r;
 const plain=v=>{const el=document.createElement('textarea');el.innerHTML=answer(q,v);return el.value};
 const key=q.originalKey??q.answer;
 const parts=q.localId&&q.type==='written'?criteria(q):[];
 const notes=[r.status==='wrong'&&q.type==='choice'&&q.feedbackByOption?.[value],q.explanation,...(Array.isArray(q.steps)?q.steps:[]),teacher?.note].filter(Boolean);
 const lines=[['إجابة الطالب',r.status==='blank'?'لم يُجب':plain(value)],
   ['النقاط',r.status==='review'?'بانتظار تصحيح المعلم · المتاح '+ar(r.max):amount(r)]];
 for(const [i,p] of parts.entries()){
   lines.push(['المطلب '+ar(i+1),p.prompt],['الإجابة النموذجية',p.key],['التغذية الراجعة',p.evidence]);
   if(teacher)lines.push(['تقدير المعلم',ar(teacher.scores[i])+' من ١']);
 }
 if(!parts.length)lines.push(['الإجابة الصحيحة',q.modelAnswer||(key!=null?plain(key):q.rubric?.instructions)]);
 for(const note of new Set(notes))lines.push(['التغذية الراجعة',note]);
 if(q.bookReview?.verified&&q.bookReview.page)lines.push(['كتاب الطالب',q.lesson+' · ص '+ar(q.bookReview.page)]);
 return lines;
}
export async function simulationReport(s,a,brief=false){
 const result=report(s);
 if(!result){
   if(!validate(s)||!['complete','incomplete'].includes(s.phase))throw Error('Invalid record');
   return {title:'سجل محاكاة تيمز',subject:label(s),variant:brief?'مختصر':'مفصّل',exam:'سجل سابق',record:view(s,a,{}).replace('<details>','<details open>')};
 }
 const who=identity(s,a),rows=result.rows.map((r,i)=>({...r,number:i+1}));
 const banks=new Map();
 for(const row of rows){
   const q=row.q,key=path(q);
   if(!q.localId)continue;
   if(!banks.has(key))banks.set(key,new Map(assessmentScopedPool({path:key,semester:0},'paper').map(x=>[x.id,x])));
   const raw=q.topic?q:banks.get(key).get(q.localId);
   if(!raw?.lessonId||raw.lessonId!==q.lessonId)continue;
   const lesson=qbCurriculum(key).lessons.find(l=>l.id===raw.lessonId);
   if(!lesson?.chapter||raw.chapterId&&String(raw.chapterId)!==String(lesson.chapterId))continue;
   const range=[lesson.start,lesson.end];
   row.chapter=lesson.chapter;
   if(range.every(Number.isInteger)&&range[0]>0&&range[1]>=range[0]){
     row.curriculum={question:{},chapter:lesson.chapter,semester:lesson.semester,textbookPageRange:range};
   }
 }
 const chapters=partition(rows.filter(r=>r.chapter),r=>subjects[r.q.subject]+' · '+r.chapter);
 const overall=bucket('',rows);
 const axes=[['الأداء في كل جزء',s.parts.map((p,i)=>bucket('الجزء '+ar(i+1)+' · '+(subjects[p.subject]||'الرياضيات والعلوم')+' · '+ar(Math.floor(result.partTimes[i]/60000))+' د '+ar(Math.floor(result.partTimes[i]/1000)%60)+' ث',rows.filter(r=>r.part===i)))],
 ['الأداء حسب المادة',partition(rows,r=>subjects[r.q.subject])]];
 const axis=field=>bySubject(rows,s.grade).filter(g=>g.count).flatMap(g=>g[field].map(({label})=>
   bucket(subjects[g.subject]+' · '+label,rows.filter(r=>r.q.subject===g.subject&&(category(r.q,field)||'دون تصنيف')===label))));

 if(new Set(rows.map(r=>r.q.subject)).size>1)axes.push(['تفصيل المجالات حسب المادة',axis('cognitive')]);
 const skill=q=>subjects[q.subject]+' · '+(q.skill||q.lesson||q.id);
 const skills=partition(rows,r=>skill(r.q));
 const types={choice:'اختيار من متعدد',written:'إجابة كتابية أو رسم','short-answer':'إجابة قصيرة',number:'إجابة عددية',order:'ترتيب'};
 const priorities=skills.filter(g=>g.wrong+g.partial+g.empty).sort((a,b)=>b.wrong+b.partial-a.wrong-a.partial);
 const next=priorities.slice(0,3).map((g,i)=>{
   const r=g.items.find(x=>['wrong','partial','blank'].includes(x.status));
   const key=path(r.q),lesson=r.q.lessonId;
   const link=lesson&&QabasLearnMaster.lesson(key,lesson)?'#'+QabasLearnMaster.route(key,lesson,'practice'):
     lesson&&qbLearningPath(key,lesson)?.items.length?routes(r.q).lesson:'';
   return {day:i+1,label:g.label,duration:5,count:1,link,curriculum:r.curriculum,
     activity:(r.status==='blank'?'جرّب السؤال المتروك ':'أعد حل السؤال ')+ar(r.number)+(r.q.lesson?' · '+r.q.lesson:''),
     goal:r.teacher?.missed?.[0]?'فسّر إجابتك عن '+r.teacher.missed[0]:'اشرح طريقة الحل وتحقّق منها بمقارنتها بالإجابة النموذجية'};
 });
 const questions=[];
 for(const r of rows){
   const q=r.q;
   questions.push({number:r.number,itemCount:itemCount(q),points:r.points,path:path(q),lessonId:q.lessonId,skill:skill(q),domain:category(q,'domain'),cognitive:category(q,'cognitive'),
     questionType:types[q.type]||'تفاعلي',selected:r.value,max:r.max,empty:r.status==='blank',
     status:({review:'unverified',blank:'empty'})[r.status]||r.status,
     source:q.kind==='released-original'?'سؤال أصلي · TIMSS '+ar(q.cycle)+' · '+q.code+' · ص '+ar(q.sourcePage):[q.sourceLabel||'تدريب قَبَس',q.localId].filter(Boolean).join(' · '),
     question:{id:'sim-'+q.id,prompt:q.prompt,table:q.table,image:brief?null:await artwork(q,r.value),options:q.type==='choice'?q.options:null,answer:q.answer},
     feedbackLines:feedback(r).concat(r.curriculum?[['نطاق الدرس في كتاب الطالب',diagTextbookReview(r.curriculum)]]:[])});
 }
 const criteriaCount=rows.reduce((n,{q})=>n+itemCount(q),0);
 const diagnostic={events:log(s),simulation:true,criteriaCount,overall,axes,skills,rows:questions,content:axis('domain'),unmeasured:[],
   types:partition(rows,r=>types[r.q.type]||'تفاعلي'),lessons:[],chapters,mastery:{n:0},plan:next,
   notice:(result.pending?'نتيجة مؤقتة للمصحّح فقط · المعلّق '+ar(result.pending)+' من '+ar(result.max):'نسبة محلية لهذه المحاولة')+(s.model?'':' · تدريب سابق'),
   strengths:skills.filter(g=>g.correct===g.total),signs:[]};
 const title='تقرير أداء محاكاة تيمز وخطة التعلّم';
 const subject=(subjects[s.scope]||'الرياضيات والعلوم')+' · الصف '+who.grade+' · النموذج '+ar(s.set||1);
 return {diagnostic,title,subject,exam:s.mode==='strict'?'النمط الصارم':'النمط التدريبي',variant:brief?'مختصر':'مفصّل',options:{domains:true,parent:true},
   name:who.name||'—',section:'الصف '+who.grade+' '+who.section,attempt:ar(a.history?.findIndex(x=>x.id===s.id)+1||1),
   completed:s.parts.at(-1).closed,durationMs:result.elapsed,score:ar(overall.points)+' من '+ar(overall.max)};
}
async function printable(s,a,brief,dialog,print=false){
 const status=dialog.querySelector('[role=status]');
 try{
   status.textContent='جارٍ إعداد التقرير…';
   const student=QabasPdfName.profile(a.source);
   const grade=s.grade===4?'رابع':'ثامن';
   const filename={type:'تقرير محاكاة تيمز',grade,student:{
     name:student.name,section:student.section?.startsWith(grade+'/')?student.section:''
   }};
   const data=await simulationReport(s,a,brief);
   if(print){
     clearResultPrint();
     await readyResultSheet(data);
     status.textContent='';
     document.body.classList.add('print-result-report');
     const restore=()=>{clearResultPrint();dialog.style.removeProperty('display')};
     dialog.style.setProperty('display','none','important');
     if(QabasPdfName.title(window,QabasPdfName.filename(filename),restore))window.print();
     else restore();
     return;
   }
   const attempts=transferRows(s,report(s));
   const pdf=await QabasReportPdf.documentPdf(diagnosticContent(data),{title:data.title,subject:data.subject,
     reportData:attempts.length&&student?.name?{student,attempts}:undefined});
   QabasPdfName.download(pdf,filename);
   status.textContent='';
 }catch(error){if(print){clearResultPrint();dialog.style.removeProperty('display')}console.error(error);status.textContent='تعذّر إعداد التقرير. تحقق من توفر ملفات الأسئلة وحاول مرة أخرى.'}
}
export function archive(scope=''){
  const a=account();
  if(!a)return;
  const list=a.history.filter(s=>!scope||s.parts.some(p=>'timss'+s.grade+p.subject===scope)).reverse();
  if(!list.length)return;
  const d=document.createElement('dialog');d.className='ts-dialog ts-records';d.dir='rtl';
  d.innerHTML='<div class="ts-actions"><button data-dismiss>إغلاق</button><button data-brief>ملخص PDF</button><button data-paper>طباعة وحفظ PDF</button><button data-print>تقرير مفصل PDF</button></div><label>المحاولة <select>'+list.map((s,i)=>'<option value="'+i+'">'+label(s)+(s.phase==='complete'?'':' · غير مكتملة')+'</option>').join('')+'</select></label><main></main><p role="status"></p>';
  const main=d.querySelector('main'),select=d.querySelector('select');
  const current=()=>list[+select.value];
  const key=()=>a.key+':care1:'+encodeURIComponent(current().id);
  const read=()=>JSON.parse(a.store.getItem(key())||'{}');
  function draw(){
    try{
      const selected=current();
      main.innerHTML=view(selected,a,read());
      if(!a.family)studentExchange(main,selected,packet=>navigator.locks.request(a.key,async()=>{
        const raw=a.store.getItem(a.key),data=JSON.parse(raw);
        const index=data.history.findIndex(x=>x.id===selected.id);
        if(index<0||data.session)throw Error();
        const next=await applyDecisions(data.history[index],packet);
        if(!d.open||current()!==selected||QabasRoles.role!=='student'||account()?.key!==a.key||
           !QabasPrivacyData.canWrite(a.key)||a.store.getItem(a.key)!==raw||!report(next))throw Error();
        data.history[index]=next;
        a.store.setItem(a.key,JSON.stringify(data));
        a.history[a.history.indexOf(selected)]=next;
        list[+select.value]=next;draw();
        d.querySelector(':scope > [role=status]').textContent='حُفظ تصحيح المعلم وحُدّث التقرير وخطة المراجعة.';
      }));
    }
    catch{main.textContent='تعذّرت قراءة التقرير. لم يتغير السجل.'}
  }
  select.onchange=draw;
  const dismiss=()=>d.close();
  window.addEventListener('hashchange',dismiss);
  d.onclose=()=>{window.removeEventListener('hashchange',dismiss);d.remove()};
  d.onclick=async e=>{
    const el=e.target;
    if(el.closest('[data-dismiss]'))return d.close();
    const live=account();
    if(!live||live.key!==a.key||live.source!==a.source||live.family!==a.family)return d.close();
    if(el.closest('a'))return d.close();
    if(el.closest('[data-paper]'))return printable(current(),a,false,d,true);
    if(el.closest('[data-brief]'))return printable(current(),a,true,d);
    if(el.closest('[data-print]'))return printable(current(),a,false,d);
    const id=el.dataset.ex;
    if(!id||a.family)return;
    const selected=current();
    try{
      await navigator.locks.request(a.key,()=>{
        if(!d.open||selected!==current())return;
        const fresh=account();
        if(!fresh||fresh.family||a.key!==fresh.key||!fresh.history.some(s=>s.id===selected.id)||!QabasPrivacyData.canWrite(key()))throw Error();
        const steps=read(),done=steps[id]||[];
        if(done.length!==+el.dataset.stage||done.length>=2)return draw();
        const choice=+el.dataset.answer;
        steps[id]=[...done,{choice,revision:practiceEdition,correct:choice===exercise(id,done.length).answer,at:Date.now()}];
        const raw=JSON.stringify(steps);a.store.setItem(key(),raw);
        if(a.store.getItem(key())!==raw)throw Error();
        const r=plan(selected,a.history).find(x=>x.q.id===id);
        const box=el.closest('details');box.outerHTML=task(r,steps[id],false);
        const next=main.querySelector('[data-task="'+id+'"]');next.open=true;
        next.querySelector('summary').focus();
        main.querySelector('h3:last-of-type').textContent='خطة المراجعة · '+ar(Object.values(steps).filter(x=>x.length===2).length)+' من '+ar(main.querySelectorAll('[data-task]').length);
      });
    }catch{d.querySelector('[role=status]').textContent='تعذّر حفظ التدريب. تحقق من الملف ومساحة التخزين.'}
  };
  document.body.append(d);draw();d.showModal();
}
