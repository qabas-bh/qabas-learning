import {moderated} from './teacher-review.mjs';
import {reviewEdition} from './local-review.mjs';
import {itemsFor,edition,validate,minutes} from './session.mjs';

import {mark} from './rubric.mjs';
export {mark,statuses} from './rubric.mjs';
export function report(s){
  if(s?.phase!=='complete'||![edition,reviewEdition].includes(s.edition)||!validate(s)||s.part!==s.parts.length-1)return null;
  const rows=s.parts.flatMap(p=>itemsFor(s,p.subject).map((q,i)=>({
    q,ms:p.times?.[i],value:p.answers[i],...(moderated(q,p.answers[i],s.reviews?.[q.id])||mark(q,p.answers[i])),timed:p.reason==='time'
  })));
  let elapsed=0;
  for(const [i,p] of s.parts.entries()){
    const start=i===0?s.started:p.started??s.deadline-minutes(s.grade)*60000;
    elapsed+=Math.max(0,p.closed-start);
  }
  return {rows,elapsed,...total(rows)};
}
export function total(rows){
  return rows.reduce((a,r)=>{a.points+=r.points??0;a.max+=r.max;if(r.status==='review')a.pending+=r.max;return a},{points:0,max:0,pending:0});
}
export function groups(rows,field){
  const map=new Map();
  for(const r of rows){
    const k=r.q[field];
    if(!map.has(k))map.set(k,[]);
    map.get(k).push(r);
  }
  return [...map].map(([label,items])=>({label,count:items.length,...total(items)}));
}
export function plan(s,history){
  const result=report(s);
  if(!result)return [];
  const prior=history.filter(a=>a.id!==s.id&&a.finished<=s.started&&a.grade===s.grade)
    .flatMap(a=>report(a)?.rows||[]);
  return result.rows.filter(r=>['wrong','partial','blank'].includes(r.status)).map(r=>{
    const repeats=r.status==='blank'?0:prior.filter(p=>p.q.id===r.q.id&&['wrong','partial'].includes(p.status)).length;
    return {...r,repeats,reason:r.teacher?[r.teacher.note,'راجع المطالب التالية',...r.teacher.missed].filter(Boolean).join(' · '):(r.status==='blank'?
      (r.timed?'انتهى الوقت وبقي السؤال فارغًا. جرّبه دون مؤقت.':'لا إجابة مسجّلة. تحقّق من وضوح السؤال وسهولة الأداة.'):
      r.q.id==='qb27-math4-02'&&r.value===2?'قد يكون التقريب إلى العشرات بدل المئات. حدّد المنزلة المطلوبة أولًا.':
      r.q.id==='qb27-math4-02'&&r.value===3?'قارن رقم العشرات بخمسة قبل اختيار المئة الأقرب.':
      r.q.type==='order'?'تدرّب على نقل العناصر ثم راجع الترتيب.':repeats?'تكرر الخطأ في هذا البند. راجع الفكرة ثم جرّب مثالًا مختلفًا.':'راجع طريقة الحل. لا تكفي إجابة واحدة لتحديد السبب.')};
  }).sort((a,b)=>b.repeats-a.repeats||Number(a.status==='blank')-Number(b.status==='blank'));
}
