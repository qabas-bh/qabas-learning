import {leaveGrace} from './session.mjs';
import {studentExchange,applyDecisions} from './teacher-review.mjs';
import {sheet,preview,storageName,reviewEdition} from './local-review.mjs';
import {edition,subjects,questions,validate} from './session.mjs';
import {groups,plan,report,statuses} from './assessment.mjs';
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
  const id=labIds[q.subject+q.grade].split(' ')[Number(q.id.slice(-2))-1];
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
function detail(r){
  const q=r.q;
  const table=q.table?'<table>'+q.table.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</table>':'';
  return '<article><b>'+subjects[q.subject]+' · '+esc(q.lesson)+' · '+esc(q.skill)+'</b><p>'+esc(q.prompt)+'</p>'+table+
    (q.type==='written'&&q.graph?sheet(esc(q.graph),r.value):q.graph?'<img class="ts-pulse" src="'+esc(q.graph)+'" alt="الرسم المرافق للسؤال">':'')+'<p>المصدر · '+(q.localId?esc(q.sourceLabel)+' · <code dir=ltr>'+esc(q.id)+'</code> · صفحة الملف '+ar(q.page):'تدريب قَبَس')+(r.ms==null?'':' · '+ar(Math.round(r.ms/1000))+' ثانية')+'</p><p>'+statuses[r.status]+(r.status==='review'?'':' · '+amount(r))+' · إجابتك '+answer(q,r.value)+'</p>'+
    (r.teacher?'<p>تصحيح المعلم · '+ar(r.teacher.earned)+' من '+ar(r.teacher.count)+' مطالب · '+r.teacher.scores.map((v,i)=>esc(assessmentPartLabels[i]||ar(i+1))+' '+ar(v)).join('، ')+' · '+esc(r.teacher.note)+'</p>':'')+
    (r.status==='review'?'معايير مراجعة المعلم · '+esc(q.rubric?.instructions||'تحتاج الإجابة إلى فحص المعلم قبل منح النقاط.'):q.type==='written'?'مرجع المعلم · '+esc(q.modelAnswer||q.rubric?.instructions):'الإجابة النموذجية '+answer(q,q.answer)+' · '+esc(q.explanation))+'</article>';
}
function breakdown(result){
  return Object.entries({cognitive:'المجالات المعرفية',domain:'مجالات المحتوى',lesson:'الدروس',skill:'المهارات'}).map(([field,name])=>
    '<details><summary>'+name+'</summary>'+['math','science'].map(subject=>{
      const list=groups(result.rows.filter(r=>r.q.subject===subject),field);
      return list.length?'<h4>'+subjects[subject]+'</h4>'+list.map(g=>'<div>'+esc(g.label)+' · '+amount(g)+' ('+ar(g.count)+' سؤال)</div>').join(''):'';
    }).join('')+'</details>').join('');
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
function view(s,a,steps){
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
  const counts=Object.entries(statuses).map(([k,v])=>v+' '+ar(result.rows.filter(r=>r.status===k).length)).join(' · ');
  const comparable=a.history.filter(x=>x.edition===s.edition&&(!(s.grade===4&&s.scope!=='math'&&[3,4].includes(s.set))||(x.layout??1)===(s.layout??1))&&(x.set||1)===(s.set||1)&&x.mode===s.mode&&x.scope===s.scope&&x.grade===s.grade&&x.finished<=s.finished).map(report).filter(r=>r&&!r.pending);
  const mean=comparable.length>1?'<p>متوسط المحاولات المكتملة المماثلة · '+ar(+(comparable.reduce((n,r)=>n+r.points,0)/comparable.length).toFixed(2))+' من '+ar(result.max)+'</p>':'';
  const sec=Math.floor(result.elapsed/1000);
  return head+'<h3>مكتملة · '+amount(result)+'</h3><p>'+partSummary+'</p><p>زمن الحل دون الاستراحة · '+ar(Math.floor(sec/60))+' د و'+ar(sec%60)+' ث</p><p>'+counts+'</p>'+mean+
    '<small>نقاط تدريبية محلية، ولا تمثّل درجات تيمز الدولية.</small>'+log(s)+breakdown(result)+
    '<details><summary>مراجعة الإجابات والتفسير</summary>'+result.rows.map(detail).join('')+'</details>'+
    (tasks.length?(local?'<h3>مهارات للمراجعة</h3>':'<h3>خطة المراجعة · '+ar(tasks.filter(r=>steps[r.q.id]?.length===2).length)+' من '+ar(tasks.length)+'</h3><p>ابدأ بالأخطاء المتكررة ثم بقية الأخطاء ثم الأسئلة المتروكة. المقارنة بين سؤالين مختلفين للمهارة نفسها، ولا تكفي للحكم على الإتقان.</p>')+tasks.map(r=>local?reviewTask(r,a.family):task(r,steps[r.q.id]||[],a.family)).join(''):result.pending?'<p>تتحدّث خطة المراجعة بعد استيراد تصحيح المعلم.</p>':'<p>لا توجد أخطاء أو أسئلة متروكة للمراجعة.</p>');
}
function printable(html,brief=false){
  const w=window.open('','_blank');
  if(!w)return window.alert('تعذّر فتح صفحة الطباعة. اسمح بفتحها ثم أعد المحاولة.');
  const d=w.document;
  d.documentElement.dir='rtl';d.documentElement.lang='ar';d.title='قَبَس · تقرير المحاكاة';
  d.body.innerHTML='<style>body{font:16px/1.7 Tahoma,sans-serif;color:#134e49}h2,h3,summary{border-bottom:1px solid #ccaa61;font-weight:bold}article,tr{break-inside:avoid}button,a{display:none}table{width:100%}</style>'+html+'<hr>المعهد الديني الجعفري | إعداد: أ. خليل إبراهيم إسماعيل';
  d.querySelectorAll('details').forEach(el=>{if(brief)el.remove();else el.open=true});
  d.querySelectorAll('button,a,.ts-exchange').forEach(x=>x.remove());
  w.focus();w.print();
}
export function archive(scope=''){
  const a=account();
  if(!a)return;
  const list=a.history.filter(s=>!scope||s.parts.some(p=>'timss'+s.grade+p.subject===scope)).reverse();
  if(!list.length)return;
  const d=document.createElement('dialog');d.className='ts-dialog ts-records';d.dir='rtl';
  d.innerHTML='<div class="ts-actions"><button data-dismiss>إغلاق</button><button data-brief>ملخص PDF</button><button data-print>تقرير مفصل PDF</button></div><label>المحاولة <select>'+list.map((s,i)=>'<option value="'+i+'">'+label(s)+(s.phase==='complete'?'':' · غير مكتملة')+'</option>').join('')+'</select></label><main></main><p role="status"></p>';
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
    if(el.closest('[data-brief]'))return printable(main.innerHTML,true);
    if(el.closest('[data-print]'))return printable(main.innerHTML);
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
