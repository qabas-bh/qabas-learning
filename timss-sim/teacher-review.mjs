import {bankReady,archivedParts,preview,reviewEdition,sheet,validInk} from './local-review.mjs';

const ar=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const check=x=>{if(!x)throw Error('invalid review')};
const teacher=()=>preview&&QabasRoles.role==='teacher';
const version='qb-written-1';
export function criteria(q){
  check(q.type==='written'&&q.localId);
  const compound=assessmentCompound(q);
  const rubric=openRubrics[q.id];
  check(compound?.parts||rubric?.model);
  const parts=compound?.parts||[{prompt:q.skill,key:rubric?.model,feedback:rubric?.feedback}];
  check(parts.length&&parts.every(p=>(p.points??1)===1));
  return parts.map((p,i)=>{
    const key=p.key??assessmentPartAnswer(p);
    check(key);
    const variants=Object.entries(p.rubricByAnswer?.choices||{}).map(([v,r])=>v+' ← '+r.model);
    return {label:assessmentPartLabels[i]||ar(i+1),prompt:math4Display(p.prompt||q.skill),key,
      evidence:[...(p.acceptedKeys||[]),...variants,...(p.rubric?.criteria||[]).map(c=>c.label),p.feedback].filter(Boolean).join(' · ')};
  });
}
function validReview(q,r){
  return r&&Array.isArray(r.scores)&&r.scores.length===criteria(q).length&&
    r.scores.every(v=>v===0||v===1)&&typeof r.note==='string'&&r.note.length<=500;
}
export function moderated(q,value,r){
  if(!r||q.type!=='written'||!q.localId||value==null||!validReview(q,r))return;
  const earned=r.scores.reduce((n,v)=>n+v,0),count=r.scores.length;
  const missed=criteria(q).filter((_,i)=>!r.scores[i]).map(c=>c.label+' · '+c.prompt);
  return {status:earned===count?'correct':earned?'partial':'wrong',points:earned/count,max:1,
    teacher:{...r,earned,count,missed}};
}
function answers(s){
  const rows=[];
  const parts=archivedParts(s);
  check(s.phase==='complete'&&s.edition===reviewEdition&&parts.length);
  parts.forEach((items,p)=>items.forEach((q,i)=>{
    const value=s.parts[p].answers[i];
    if(q.type==='written'&&value!=null)rows.push({id:q.id,value});
  }));
  return rows;
}
async function fingerprint(packet){
  const rows=resolve(packet);
  const raw=JSON.stringify([version,packet.attempt,packet.grade,packet.scope,packet.set,packet.revision,...(packet.layout>=3?[packet.layout]:[]),
    rows.map(({q,value})=>[q.id,value,criteria(q)])]);
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
function resolve(p){
  check(p.kind===version&&typeof p.attempt==='string'&&p.attempt.length<=90&&Number.isSafeInteger(p.revision)&&p.revision>=0);
  const pool=archivedParts({grade:p.grade,scope:p.scope,set:p.set,layout:p.layout??2,mode:'training'}).flat();
  check(Array.isArray(p.answers)&&p.answers.length&&p.answers.length<=pool.length);
  const ids=new Set();
  return p.answers.map(({id,value})=>{
    const q=pool.find(x=>x.id===id);
    check(q?.type==='written'&&!ids.has(id));ids.add(id);
    check(typeof value==='string'?value.trim()&&value.length<=2000:validInk(value)&&Object.keys(value).every(k=>['lines','text'].includes(k)));
    return {q,value};
  });
}
export async function packetFor(s){
  const p={kind:version,attempt:s.id,grade:s.grade,scope:s.scope,set:s.set||1,layout:s.layout??1,revision:s.reviewRevision||0,answers:answers(s)};
  return {...p,digest:await fingerprint(p)};
}
export async function applyDecisions(s,packet){
  const original=await packetFor(s);
  check(packet.kind===version+'-result'&&packet.digest===original.digest&&Array.isArray(packet.decisions)&&packet.decisions.length);
  const items=resolve(original),seen=new Set(),reviews={...s.reviews};
  for(const r of packet.decisions){
    const row=items.find(x=>x.q.id===r.id);
    check(row&&!seen.has(r.id)&&validReview(row.q,r));seen.add(r.id);
    reviews[r.id]={scores:r.scores,note:r.note.trim()};
  }
  return {...s,reviews,reviewRevision:original.revision+1};
}
function download(data,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function parse(file){
  check(file&&file.size<=5*1024*1024);
  return JSON.parse(await file.text());
}
export function studentExchange(main,s,commit){
  if(!preview||QabasRoles.role!=='student'||s.phase!=='complete'||s.edition!==reviewEdition||!answers(s).length)return;
  const box=document.createElement('details');
  box.className='ts-exchange';
  box.innerHTML='<summary>مراجعة المعلم</summary><p>يتضمن الملف إجاباتك الكتابية ورسومك فقط مع معرّفات المحاولة والأسئلة. شاركه مع معلمك إذا رغبت. استورد النتيجة من معلمك فقط، فلا يمكن التحقق من هوية المرسل.</p><button data-send>حفظ ملف الإجابات للمعلم</button><label>استيراد تصحيح المعلم <input data-return type="file" accept=".json"></label><p role="status"></p>';
  const message=t=>box.querySelector('p[role]').textContent=t;
  box.querySelector('button').onclick=async()=>{
    try{download(await packetFor(s),'qabas-answers-'+s.id.slice(0,8))}catch{message('تعذّر إعداد ملف الإجابات.')}
  };
  box.querySelector('input').onchange=async e=>{
    try{await commit(await parse(e.target.files[0]))}
    catch{message('تعذّر اعتماد الملف. تحقّق من المحاولة وإصدار التصحيح ومساحة الحفظ.')}
    e.target.value='';
  };
  main.prepend(box);
}
export async function openTeacher(){
  await bankReady;
  if(!teacher()||document.querySelector('[data-review-desk]'))return;
  const d=document.createElement('dialog');
  d.className='ts-dialog';d.dir='rtl';d.dataset.reviewDesk='';
  d.innerHTML='<button data-dismiss>إغلاق</button><h2>تصحيح محاكاة تيمز</h2><label>ملف إجابات الطالب <input type="file" accept=".json"></label><p role="status"></p><main></main>';
  const main=d.querySelector('main'),status=d.querySelector('[role=status]');
  d.querySelector('button').onclick=()=>d.close();
  const close=()=>d.close();window.addEventListener('hashchange',close);
  d.onclose=()=>{window.removeEventListener('hashchange',close);d.remove()};
  d.querySelector('input').onchange=async e=>{
    main.replaceChildren();main.oninput=null;status.textContent='';e.target.disabled=true;
    try{
      const p=await parse(e.target.files[0]);
      check(teacher()&&p.digest===await fingerprint(p));
      const rows=resolve(p);
      main.innerHTML='<p>الصف '+ar(p.grade)+' · النموذج '+ar(p.set)+' · المحاولة '+esc(p.attempt.slice(0,8))+'</p><p>راجع كل مطلب وفق دليل قَبَس. تُحسب نسبة نقاط المطالب من نقطة السؤال. اترك السؤال بلا تقدير عند تعذّر الحكم. احفظ الملف قبل الإغلاق.</p>'+
        rows.map(({q,value},i)=>'<details data-row><summary>'+ar(i+1)+' · '+esc(q.skill)+'</summary><p>'+esc(q.sourceLabel)+' · صفحة '+ar(q.page)+'</p>'+
          sheet(esc(q.graph),value)+'<p class="ts-prose">'+esc(typeof value==='string'?value:value.text)+'</p>'+
          criteria(q).map(c=>'<label><b>'+esc(c.label)+' · '+esc(c.prompt)+'</b><br>'+esc(c.key)+'<br><small>'+esc(c.evidence)+'</small><select><option value="">بانتظار التقدير</option><option value="1">١ · تحقّق المطلب</option><option value="0">٠ · لم يتحقّق</option></select></label>').join('')+
          '<label>ملاحظة للطالب<textarea maxlength="500"></textarea></label></details>').join('')+
          '<p data-progress></p><button data-finish>حفظ التصحيح للطالب</button>';
      const cards=Array.from(main.querySelectorAll('[data-row]'));
      function collect(){
        const decisions=[];let partial=false;
        cards.forEach((card,i)=>{
          const scores=Array.from(card.querySelectorAll('select'),x=>x.value);
          const note=card.querySelector('textarea').value.trim();
          if(scores.every(Boolean))decisions.push({id:rows[i].q.id,scores:scores.map(Number),note});
          else if(note||scores.some(Boolean))partial=true;
        });
        main.querySelector('[data-progress]').textContent='اكتمل تصحيح '+ar(decisions.length)+' من '+ar(rows.length);
        return {decisions,partial};
      }
      main.oninput=collect;collect();
      cards[0].open=true;
      main.querySelector('[data-finish]').onclick=()=>{
        const {decisions,partial}=collect();
        if(!teacher()||partial||!decisions.length){status.textContent='أكمل كل مطالب السؤال أو اتركه كاملًا للمراجعة.';status.scrollIntoView({block:'nearest'});return}
        download({kind:version+'-result',digest:p.digest,decisions},'qabas-review-'+p.attempt.slice(0,8));
        status.textContent='أرسل ملف التصحيح للطالب ليستورده من تقرير المحاولة.';
      };
    }catch{status.textContent='ملف الإجابات غير صالح أو لا يطابق نسخة الأسئلة.'}
    finally{e.target.disabled=false;e.target.value=''}
  };
  document.body.append(d);d.showModal();
}
