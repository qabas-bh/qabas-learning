import {moderated} from './teacher-review.mjs';
import {reviewEdition} from './local-review.mjs';
import {itemsFor,edition,validate,minutes} from './session.mjs';

import {mark} from './rubric.mjs';
export {mark,statuses} from './rubric.mjs';
export function report(s){
  if(s?.phase!=='complete'||![edition,reviewEdition].includes(s.edition)||!validate(s)||s.part!==s.parts.length-1)return null;
  const rows=s.parts.flatMap((p,part)=>itemsFor(s,p.subject).map((q,i)=>({
    q,part,ms:p.times?.[i],value:p.answers[i],...(moderated(q,p.answers[i],s.reviews?.[q.id])||mark(q,p.answers[i])),timed:p.reason==='time'
  })));
  let elapsed=0;const partTimes=[];
  for(const [i,p] of s.parts.entries()){
    const start=i===0?s.started:p.started??s.deadline-minutes(s.grade)*60000;
    partTimes.push(Math.max(0,p.closed-start));elapsed+=partTimes[i];
  }
  return {rows,elapsed,partTimes,...total(rows)};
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

const domains={
 math4:['الأعداد','القياس والهندسة','البيانات'],
 math8:['الأعداد','الجبر','الهندسة والقياس','البيانات والاحتمالات'],
 science4:['علوم الحياة','العلوم الفيزيائية','علوم الأرض'],
 science8:['الأحياء','الكيمياء','الفيزياء','علوم الأرض']
};
const cognition=['المعرفة','التطبيق','الاستدلال'];
export function category(q,field){
 const name=q[field];
 if(field==='cognitive')return name||cognition[q.cognitiveIndex];
 if(q.subject==='math'){
   if(q.grade===4&&name==='الهندسة والقياس')return 'القياس والهندسة';
   if(q.grade===8&&name==='الهندسة')return 'الهندسة والقياس';
   if(q.grade===8&&name==='البيانات والاحتمال')return 'البيانات والاحتمالات';
 }
 return name||domains[q.subject+q.grade]?.[q.contentIndex];
}
export function indicators(rows){
 const sums=total(rows);
 const scored=sums.max-sums.pending;
 return {...sums,count:rows.length,rate:scored>0?Math.min(100,100*sums.points/scored):null};
}
export function bySubject(rows,grade){
 return ['math','science'].map(subject=>{
   const selected=rows.filter(r=>r.q.subject===subject);
   const axis=(field,labels)=>{
     const categories=selected.map(r=>category(r.q,field)||'دون تصنيف');
     return [...new Set([...labels,...categories])].map(label=>({
       label,...indicators(selected.filter((_,i)=>categories[i]===label))
     }));
   };
   return {subject,...indicators(selected),cognitive:axis('cognitive',cognition),domain:axis('domain',domains[subject+grade])};
 }).filter(g=>g.count);
}
// Export only finalized marks, split by discipline, without raw responses or drawings.
export function transferRows(s,result){
 if(!result||result.pending||s.phase!=='complete')return [];
 return bySubject(result.rows,s.grade).map(g=>{
   const rows=result.rows.filter(r=>r.q.subject===g.subject);
   const count=status=>rows.filter(r=>r.status===status).length;
   const activity=['timss',s.edition,...(s.layout>=3?['layout'+s.layout]:[]),s.grade,s.scope,s.set||1,s.mode,s.routed?'adaptive':'base',g.subject].join('-');
   return {id:'timss-'+s.id+'-'+g.subject,kind:'exam',activity,title:'محاكاة تيمز · النموذج '+(s.set||1),
     path:'timss'+s.grade+g.subject,date:s.finished,total:rows.length,
     correct:count('correct'),wrong:count('wrong'),empty:count('blank'),points:g.points,possible:g.max,
     items:rows.map(({q,status,points,max})=>({id:q.code||q.id,skill:q.skill,lesson:q.lesson,
       content:category(q,'domain'),cognition:category(q,'cognitive'),origin:s.model?'original':'practice',
       status:status==='blank'?'empty':status,points,possible:max}))};
 });
}
