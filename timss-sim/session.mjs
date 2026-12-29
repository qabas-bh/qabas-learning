import {permissions} from './devices.mjs';
import {moderated} from './teacher-review.mjs';
import {publicPractice,currentLayout,validInk,reviewEdition,partsFor,reviewMinutes,archivedItems,archivedParts} from './local-review.mjs';
import {mark} from './rubric.mjs';
import patches from './banks/previous.mjs';
import math4 from './banks/math4.mjs';
import math8 from './banks/math8.mjs';
import science4 from './banks/science4.mjs';
import science8 from './banks/science8.mjs';

export const banks={4:{math:math4,science:science4},8:{math:math8,science:science8}};
export const edition='qb27-2';
const previous='qb27-1';
// Keep old forms available only for restoring an existing attempt.
const legacy='demo-1';
export const leaveGrace=5000;
import {minutes} from './official.mjs';
export {minutes};
export const subjects={math:'الرياضيات',science:'العلوم'};
export const samples={
  4:{
    math:[
      ['ما العدد الذي يلي ٣٩٩ مباشرة؟',['٤٠٠','٣٩٨','٤٠١'],0],
      ['وزّعت سارة ٢٤ قلمًا بالتساوي على ٦ مجموعات. كم قلمًا في كل مجموعة؟',['٣','٤','٦'],1],
      ['مستطيل طوله ٦ سم وعرضه ٣ سم. ما محيطه؟',['٩ سم','١٢ سم','١٨ سم'],2]
    ],
    science:[
      ['أيّ جزء من النبات يمتص الماء من التربة؟',['الزهرة','الجذر','الثمرة'],1],
      ['أيّ المواد الآتية تنجذب إلى المغناطيس؟',['الحديد','الخشب','الزجاج'],0],
      ['ماذا يحدث للماء السائل عندما يتجمّد؟',['يتحوّل إلى بخار','يبقى سائلًا','يصبح صلبًا'],2]
    ]
  },
  8:{
    math:[
      ['ما الجذر التربيعي الموجب للعدد ١٤٤؟',['١٤','١٢','١١'],1],
      ['إذا كان ضعف عدد يساوي ١٨، فما العدد؟',['٩','١٦','٣٦'],0],
      ['ارتفع سعر كتاب من ٤ دنانير إلى ٥ دنانير. ما نسبة الزيادة؟',['١٠٪','٢٠٪','٢٥٪'],2]
    ],
    science:[
      ['أيّ عضو يضخ الدم إلى أنحاء الجسم؟',['الكبد','القلب','الرئة'],1],
      ['قطعت عربة ٦٠ مترًا في ١٢ ثانية. ما سرعتها المتوسطة؟',['٥ م/ث','١٢ م/ث','٤٨ م/ث'],0],
      ['أيّ الموجات الآتية تنتقل في الفراغ؟',['موجات الصوت','موجات الماء','موجات الضوء'],2]
    ]
  }
};
const buildForms=overrides=>Object.fromEntries([4,8].map(grade=>[grade,Object.fromEntries(
  Object.entries(banks[grade]).map(([subject,items])=>[subject,items.map(item=>{
    const q={...item,...overrides[item.id]};
    return [q.prompt,q.options,q.answer,q.table??undefined,q.type];
  })])
)]));
const forms=buildForms({}),priorForms=buildForms(patches);
export const itemsFor=(s,subject)=>s.edition===reviewEdition?archivedItems(s.grade,subject,s.set,s.layout??1):banks[s.grade][subject];
export function startReview(config,id,now){
  if(!partsFor(config).length)throw Error('Unavailable review');
  return createPractice({...config,layout:config.layout??currentLayout},id,now,reviewEdition);
}
function form(version,grade,subject,set,layout){
  if(version===reviewEdition)return archivedItems(grade,subject,set,layout).map(q=>[q.prompt,q.options,q.answer,q.table,q.type,q.graph]);
  if(version===previous)return priorForms[grade][subject];
  if(version===legacy)return samples[grade][subject];
  if(version!==edition)throw Error('Unknown form');
  return forms[grade][subject];
}
export const questions=s=>form(s.edition,s.grade,s.parts[s.part].subject,s.set,s.layout??1);
function validAnswer(q,v){
  if(v===null)return true;
  if(q[4]==='multiple-select')return typeof v==='string'&&v.length<=500&&v.split('؛').every(x=>q[1].includes(x));
  if(q[4]==='written'&&validInk(v))return true;
  if(q[4]==='written'||q[4]==='short-answer')return typeof v==='string'&&v.length<=(q[4]==='written'?2000:120);
  if(q[4]==='number')return (Number.isSafeInteger(v)&&v>=0&&v<1e8)||
    (typeof v==='string'&&v.length>0&&v.length<=32&&/^-?\d*(?:[./]\d*)?$/.test(v));
  if(q[4]==='order')return typeof v==='string'&&v.split('').sort().join('')==='0123';
  return Number.isInteger(v)&&!!q[1][v];
}
export function score(s){
  if(s.phase!=='complete')return null;
  if(s.edition===edition||s.edition===reviewEdition)return s.parts.reduce((sum,p)=>sum+p.answers.reduce((n,v,i)=>
    {const q=itemsFor(s,p.subject)[i];return n+((moderated(q,v,s.reviews?.[q.id])||mark(q,v)).points??0)},0),0);
  return s.parts.reduce((total,p)=>total+p.answers.filter((v,i)=>v===form(s.edition,s.grade,p.subject)[i][2]).length,0);
}
export const active=s=>s?.phase==='answer'||s?.phase==='break';
// Archived training format, retained for validation and regression fixtures only.
export function createPractice(config,id,now,version=edition){
  if(publicPractice&&version!==reviewEdition)throw Error('Retired edition');
  if(version===reviewEdition&&!partsFor({...config,layout:config.layout??2}).length)throw Error('Unavailable review');
  return snapshot(config,id,now,version);
}
function snapshot({grade,scope,mode,set=1,layout=2},id,now,version=edition){
  if(![4,8].includes(grade)||!['both','math','science'].includes(scope)||!['training','strict'].includes(mode))throw Error('config');
  const parts=(scope==='both'?['math','science']:[scope]).map(subject=>({
    subject,times:form(version,grade,subject,set,layout).map(()=>0),since:now,answers:form(version,grade,subject,set,layout).map(()=>null),
    ...(version!==legacy?{ids:itemsFor({grade,set,layout,edition:version},subject).map(q=>q.id)}:{})
  }));
  return {...(version===reviewEdition?{set,layout}:{}),edition:version,id,grade,scope,mode,parts,part:0,index:0,phase:'answer',events:[],
    started:now,deadline:now+(version===reviewEdition?reviewMinutes({grade,scope,mode,set,layout}):minutes(grade))*60000,hiddenAt:null,revision:0};
}
export function validate(s){
  return validRecord(s)&&(!active(s)||s.edition!==reviewEdition||partsFor(s).length>0);
}
export function validRecord(s){
  if(!s||![edition,previous,legacy,reviewEdition].includes(s.edition)||!s.id||!Number.isInteger(s.revision)||!Number.isFinite(s.deadline)||
    !['answer','break','complete','incomplete'].includes(s.phase))return false;
  if(s.edition===reviewEdition&&(!archivedParts(s).length||!Array.isArray(s.parts)))return false;
  const expected=snapshot({...s,layout:s.layout??1},s.id,s.started,s.edition);
  return Array.isArray(s.events)&&s.parts.length===expected.parts.length&&Number.isInteger(s.part)&&s.parts[s.part]&&
    (s.hiddenAt===null||Number.isFinite(s.hiddenAt))&&
    s.parts.every((p,i)=>p.subject===expected.parts[i].subject&&p.answers.length===expected.parts[i].answers.length&&
      (s.edition===legacy||JSON.stringify(p.ids)===JSON.stringify(expected.parts[i].ids))&&
      p.answers.every((v,k)=>validAnswer(form(s.edition,s.grade,p.subject,s.set,s.layout??1)[k],v))&&
      (i<s.part||i===s.part&&s.phase!=='answer'?Number.isFinite(p.closed):p.closed===undefined))&&
    (s.phase!=='break'||s.parts.length===2&&s.part===0)&&Number.isInteger(s.index)&&!!questions(s)[s.index];
}
function account(s,t){
  const p=s.parts[s.part];
  if(!p.times)return;
  p.times[s.index]+=Math.max(0,t-p.since);
  p.since=Math.max(t,p.since);
}
function close(s,reason,t){
  account(s,t);
  const part=s.parts[s.part];
  part.closed=t;
  part.reason=reason;
  s.hiddenAt=null;
  s.phase=['departure','stop'].includes(reason)?'incomplete':s.part+1<s.parts.length?'break':'complete';
  if(!active(s))s.finished=t;
}
// Stale clicks from an earlier question or part cannot change the new one.
export function advance(state,action,now){
  if(!active(state)||(publicPractice&&state.edition!==reviewEdition)||(state.edition===reviewEdition&&!partsFor(state).length))return state;
  const s=structuredClone(state);
  const change=()=>{s.revision++;return s};
  if(s.phase==='break'){
    if(action.type!=='continue'||action.part!==s.part)return state;
    s.part++;s.parts[s.part].since=now;s.parts[s.part].started=now;s.index=0;s.phase='answer';s.deadline=now+minutes(s.grade)*60000;
    return change();
  }
  const violation=s.mode==='strict'&&s.hiddenAt!==null?s.hiddenAt+leaveGrace:Infinity;
  if(now>=Math.min(violation,s.deadline)){
    if(violation<s.deadline)close(s,'departure',violation);
    else close(s,'time',s.deadline);
    return change();
  }
  if(action.part!==s.part)return state;
  const record=type=>s.events.push({type,part:s.part,at:now});
  switch(action.type){
    case 'select':
      if(action.value && typeof action.value==='object'){
        if(!validInk(action.value))return state;
        const prior=s.parts[s.part].answers[s.index]?.lines||[];
        const allowed=permissions(s.grade,s.parts[s.part].subject,itemsFor(s,s.parts[s.part].subject)[s.index]).plot;
        // Preserve existing strokes, including historical freehand annotations.
        if(!allowed && JSON.stringify(prior)!==JSON.stringify(action.value.lines))return state;
        if(action.value.lines.some((line,i)=>line!==prior[i]&&line.split(' ').length!==2))return state;
      }
      if(action.index!==s.index||!validAnswer(questions(s)[s.index],action.value))return state;
      s.parts[s.part].answers[s.index]=action.value;break;
    case 'go':
      if(!Number.isInteger(action.value)||!questions(s)[action.value])return state;
      account(s,now);s.index=action.value;break;
    case 'submit':case 'stop':close(s,action.type,now);break;
    case 'hidden':if(s.hiddenAt!==null)return state;s.hiddenAt=now;record('hidden');break;
    case 'visible':if(s.hiddenAt===null)return state;s.hiddenAt=null;record('visible');break;
    case 'fullscreen-exit':case 'copy':case 'cut':case 'paste':case 'page-exit':case 'reload':
      if(s.hiddenAt!==null&&s.events.at(-1)?.type==='hidden')s.events.pop();
      record(action.type);
      if(s.mode==='strict')close(s,'departure',now);
      break;
    case 'technical':record(action.type);break;
    default:return state;
  }
  return change();
}
