import {report} from './assessment.mjs';
import {bindWorkshop,workshop} from './workshop.mjs';
import {approvedMinutes,available,allowedSession,startSession} from './official.mjs';
import {entry,archive} from './reports.mjs';
function mountReportEntries(){
  window.QabasSimReports=entry;
  document.querySelectorAll('[data-ts-placeholder]').forEach(el=>el.outerHTML=entry(el.dataset.tsPlaceholder));
}
if(preview)bankReady.then(mountReportEntries);else mountReportEntries;
import {bindInk,sheet,bankReady,preview,storageName,partsFor,reviewMinutes,reviewEdition} from './local-review.mjs';
import {startReview,active,advance,minutes,questions,score,edition,banks,subjects,validate} from './session.mjs';

const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const clock=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>ar(String(n).padStart(2,'0'))).join(':');
const button=(action,text,cls='')=>`<button type="button" data-ts="${action}" class="${cls}">${text}</button>`;
const title='محاكاة تيمز';
const slot=()=>qbKey(storageName+qbLessonProfileSuffix());
const storage=QabasRoles.storage;
let dialog,key,state,screen,interval,owner=false,release,dirty=false,notice='',ownedFullscreen=false;
let config={grade:4,scope:'both',mode:'training'};
const current=()=>QabasRoles.role==='student'&&key===slot();
const find=selector=>dialog.querySelector(selector);
function refreshEntry(){
  if(QabasRoles.role!=='student')return;
  let resume=false;
  try{resume=!!resumable(read(slot()).session)}catch{}
  document.querySelectorAll('[data-ts-resume]').forEach(el=>el.hidden=!resume);
}
function read(source=key){
  const raw=storage.getItem(source);
  if(raw===null)return {version:1,history:[],session:null};
  const data=JSON.parse(raw);
  if(data.version!==1||!Array.isArray(data.history)||(data.session!==null&&(!validate(data.session)||!active(data.session))))throw Error('version');
  return data;
}
function persist(next,previous){
  if(!owner||!current()||!QabasPrivacyData.canWrite(key))throw Error('profile');
  const data=read();
  if(previous?(data.session?.id!==previous.id||data.session.revision!==previous.revision):data.session!==null)throw Error('stale');
  if(active(next))data.session=next;
  else {
    if(data.history.some(x=>x.id===next.id))throw Error('duplicate');
    data.history.push(next);
    data.session=null;
  }
  const raw=JSON.stringify(data);
  storage.setItem(key,raw);
  if(storage.getItem(key)!==raw)throw Error('storage');
}
function save(next){
  if(next===state)return false;
  try{persist(next,state);state=next;dirty=false;return true}
  catch{
    dirty=next;
    screen='error';
    dialog.innerHTML='<h2>تعذّر حفظ المحاولة</h2><p>تحقّق من الملف ومساحة التخزين. لن نكتب فوق سجل آخر. يستمر الوقت أثناء استعادة الحفظ.</p>'+button('retry','إعادة الحفظ');
    return false;
  }
}
function dispatch(type,value,index){
  if(!state||dirty)return false;
  const prior=state;
  const next=advance(state,{type,value,index,part:state.part},Date.now());
  if(!save(next))return false;
  if(state.phase!==prior.phase){
    notice='';render(state.phase);return false;
  }
  return true;
}
function tick(){
  if(!dirty&&state?.phase==='answer'){
    if(!current()){closeView();return}
    dispatch('tick');
    const timer=find('time');
    if(timer&&state.deadline>Date.now()&&state.deadline-Date.now()<=60000&&dialog.dataset.warned!==String(state.deadline)){dialog.dataset.warned=String(state.deadline);warn('بقيت دقيقة أو أقل.')}
    if(timer)timer.textContent=clock(Math.max(0,state.deadline-Date.now()));
  }
}
function warn(text){
  notice=text;
  const el=find('[data-notice]');
  if(el)el.textContent=text;
}
function fullscreen(){
  if(!document.documentElement.requestFullscreen||!document.fullscreenEnabled)return '';
  return button('fullscreen',document.fullscreenElement?'إنهاء ملء الشاشة':'ملء الشاشة');
}
function tools(grade){
  return '<div class="ts-tools">'+fullscreen()+(grade===8?math8Calculator():'')+'</div>';
}
function options(name,list){
  return '<select name="'+name+'">'+Object.entries(list).map(([k,v])=>'<option value="'+k+'" '+(String(config[name])===k?'selected':'')+'>'+v+'</option>').join('')+'</select>';
}
const readyToStart=()=>preview?partsFor(config).length>0:available(config).length>0;
const resumable=s=>preview?s?.edition===reviewEdition&&validate(s):allowedSession(s);
function setup(){
  return `<div class="ts-intro"><img src="./assets/visual-v2/mascot/analyse.webp" alt=""><div><h2>اختبر جاهزيتك للاختبار الدولي</h2>
    <p>${preview?'نموذج تدريبي من بنك قَبَس. لا يمثّل اختبارًا دوليًا أو درجة دولية.':'شرط إتاحة النموذج أن تكون ١٠٠٪ من أسئلته أصلية منشورة ومصرّحًا باستخدامها.'}</p></div></div>
    <label>الصف${options('grade',{4:'الرابع',8:'الثامن'})}</label>
    <label>النطاق${options('scope',{both:preview?'الرياضيات والعلوم':'شاملة · الرياضيات والعلوم',math:preview?'الرياضيات':'تشخيصية · الرياضيات',science:preview?'العلوم':'تشخيصية · العلوم'})}</label>
    ${preview?'<label>النموذج<select name="set"></select></label>':""}
    <label>النمط${options('mode',{training:'تدريبي',strict:'صارم'})}</label>
    <div data-length aria-live="polite" aria-atomic="true"></div><div class="ts-actions">${button('ready','فحص الجاهزية وتجربة الأدوات','primary')}${button('close','رجوع')}</div>`;
}
function refreshSets(){
  const select=find('[name=set]');
  if(!select)return;
  const labels={1:'النموذج الأساسي'};
  for(let set=2;set<=14;set++)if(partsFor({...config,set}).length)labels[set]='النموذج '+ar(set);
  if(!labels[config.set])config.set=1;
  select.outerHTML=options('set',labels);
}
function instructions(){
  let ok=true;
  try{
    const probe=key+'-probe-'+crypto.randomUUID();
    storage.setItem(probe,'1');
    const valid=storage.getItem(probe)==='1';
    storage.removeItem(probe);
    ok=valid&&current()&&QabasPrivacyData.canWrite(key)&&!!window.structuredClone;
  }catch{ok=false}
  const strict=config.mode==='strict';
  return `<h2>فحص الجاهزية</h2><p>${ok?'جاهز · الحفظ المحلي وقفل المحاولة متاحان':'تعذّر التحقق من الحفظ المحلي. راجع إعدادات المتصفح.'}</p>
  <p>${navigator.onLine?'المتصفح متصل':'المتصفح دون اتصال'} · ${document.fullscreenEnabled?'ملء الشاشة اختياري':'ملء الشاشة غير متاح على هذا الجهاز'}</p>
  ${lengthText()}
  <p class="ts-policy"><b>سياسة قَبَس التجريبية · ${strict?'صارم':'تدريبي'}</b><br>
  ${strict?'إذا بقيت صفحة الحل مخفية ٥ ثوانٍ متصلة، بما فيها تبديل التبويب أو قفل الشاشة، تُحفظ الإجابات وتنتهي المحاولة غير مكتملة. يُفحص الوقت عند العودة أيضًا.':'عند إخفاء الصفحة يظهر تنبيه لدى العودة ويستمر الوقت، حتى إن أغلقت المتصفح.'}
  الخروج من ملء الشاشة وحده تنبيه فقط. قد لا يميّز المتصفح سبب الإخفاء. لا يسري الرصد أثناء الاستراحة.</p>
  <h3>جرّب الأدوات قبل البدء</h3>${tools(config.grade)}${workshop()}
  <fieldset><legend>جرّب تحديد اختيار وتغييره</legend><label><input type="radio" name="try"> أ</label><label><input type="radio" name="try"> ب</label></fieldset>
  <div class="ts-actions">${ok&&readyToStart()?button('start','ابدأ','primary'):''}${button('setup','تعديل الإعدادات')}${button('close','رجوع')}</div>`;
}
function lengthText(){
  const parts=preview?partsFor(config):null;
  if(parts&&!parts.length)return 'تعذّر التحقق من بنود هذا النطاق. البدء معطّل.';
  const both=config.scope==='both';
  const duration=preview?reviewMinutes(config):both?minutes(config.grade):approvedMinutes(config);
  const note=parts?parts.map(list=>subjects[list[0].subject]+' · '+ar(list.length)).join('، ')+' · نقطة محلية لكل إجابة صحيحة.':
    available(config).length?'':'لا يتوفر نموذج مستوفٍ لشروط التوثيق والإذن حاليًا. يمكنك تجربة الأدوات.';
  if(!duration)return note;
  const perPart=ar(duration)+' دقيقة';
  return `<section class="ts-duration" dir="rtl">
    <strong><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>مدة الاختبار</strong>
    ${both?`<div class="ts-parts"><span>الجزء الأول<b>${perPart}</b></span><small>استراحة</small><span>الجزء الثاني<b>${perPart}</b></span></div>`:'<div>اختبار مادة واحدة · '+subjects[config.scope]+'</div>'}
    <strong>إجمالي زمن الإجابة <b>${ar(duration*(both?2:1))} دقيقة</b></strong>
    ${both?'<small>الاستراحة خارج زمن الإجابة</small>':''}
  </section>${note?'<p>'+note+'</p>':''}`;
}
function stimulus(rows){
  if(!rows)return '';
  const body=rows.map((row,i)=>'<tr>'+row.map((v,j)=>i&&j?'<td>'+v+'</td>':'<th scope="'+(i?'row':'col')+'">'+v+'</th>').join('')+'</tr>').join('');
  return '<div class="ts-data"><table aria-label="معطيات السؤال">'+body+'</table></div>';
}
const escapeText=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function controls(type,choices,i,value){
  if(type==='multiple-select')return '<p>اختر كل الإجابات المناسبة.</p>'+choices.map(v=>'<label><input type="checkbox" name="multi" data-index="'+i+'" value="'+escapeText(v)+'" '+((value||'').split('؛').includes(v)?'checked':'')+'>'+escapeText(v)+'</label>').join('');
  if(type==='written')return '<label>إجابتك لمراجعة المعلم<textarea name="free" data-index="'+i+'" rows="4" maxlength="2000">'+escapeText(value?.text??value??'')+'</textarea></label>';
  if(type==='short-answer')return '<label>اكتب الإجابة<input name="free" data-index="'+i+'" maxlength="120" autocomplete="off" value="'+escapeText(value||'')+'"></label>';
  if(type==='number')return '<label>إجابة عددية<input name="numeric" data-index="'+i+'" dir="ltr" inputmode="numeric" maxlength="8" autocomplete="off" value="'+(value===null?'':ar(value))+'"></label>';
  if(type==='order'){
    const order=value||'0123';
    return '<p>استخدم السهمين أو اسحب العنصر إلى موضعه. الترتيب من الأعلى إلى الأسفل.</p><ol class="ts-order">'+
      [...order].map((k,n)=>'<li draggable="true" data-row="'+n+'"><span>'+ar(n+1)+' · '+choices[k]+'</span>'+
      (n?'<button type="button" data-ts="up" aria-label="رفع '+choices[k]+'">↑</button>':'')+
      (n<3?'<button type="button" data-ts="down" aria-label="خفض '+choices[k]+'">↓</button>':'')+'</li>').join('')+
      '</ol>'+button('accept-order','اعتماد الترتيب المعروض')+button('clear-order','مسح الترتيب');
  }
  return choices.map((v,k)=>'<label><input type="radio" name="response" data-index="'+i+'" value="'+k+'" '+(value===k?'checked':'')+'><span class="ts-letter">'+('أبجدهوز'[k]||ar(k+1))+'</span>'+v+'</label>').join('');
}
function move(from,to){
  const i=state.index;
  const a=[...(state.parts[state.part].answers[i]||'0123')];
  a.splice(to,0,a.splice(from,1)[0]);
  if(dispatch('select',a.join(''),i))render('answer');
}
function centerNav(){
  const el=dialog?.querySelector('nav [aria-current=step]');
  if(el){
    const nav=el.parentElement;
    nav.scrollLeft+=el.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-el.offsetWidth)/2;
  }
}
function panel(){
  const s=state,p=s.parts[s.part],a=p.answers,i=s.index,[prompt,choices,,table,type,graph]=questions(s)[i];
  const done=a.filter(x=>x!==null).length;
  const review=screen==='review';
  const nav=a.map((v,k)=>`<button type="button" data-ts="go" data-value="${k}" aria-current="${!review&&i===k?'step':'false'}" aria-label="السؤال ${ar(k+1)} · ${v===null?'دون إجابة':'تمت الإجابة'}" class="${v===null?'':'done'}">${ar(k+1)}${v===null?'':' •'}</button>`).join('');
  return `<div class="ts-line"><strong>${subjects[p.subject]} · الجزء ${ar(s.part+1)} من ${ar(s.parts.length)}</strong><time role="timer" aria-label="الوقت المتبقي"></time></div>
    <progress aria-label="الأسئلة المجاب عنها" value="${done}" max="${a.length}"></progress>
    <div class="ts-line"><nav aria-label="أسئلة الجزء">${nav}</nav><span>أجبت عن ${ar(done)} من ${ar(a.length)}</span></div>
    ${tools(s.grade)}
    ${review?`<h2>مراجعة الجزء</h2><p>${done===a.length?'أجبت عن جميع الأسئلة.':'أسئلة دون إجابة'}</p>${a.map((v,k)=>v===null?`<button data-ts="go" data-value="${k}">السؤال ${ar(k+1)}</button>`:'').join('')}`:
    `<fieldset class="ts-question"><legend>السؤال ${ar(i+1)} · ${prompt}</legend>
    ${type==='written'&&graph?sheet(graph,a[i],true):graph?'<img class="ts-pulse" src="'+graph+'" alt="الرسم المرافق للسؤال">':''}${stimulus(table)}
    ${controls(type,choices,i,a[i])}</fieldset>`}
    <div class="ts-actions">${review?button('answer','العودة للأسئلة'):(i?button('previous','السابق'):'')+(i<a.length-1?button('next','التالي','primary'):'')+button('review','مراجعة الجزء')}
    ${button('confirm','تسليم الجزء',review?'primary':'')}${button('stop-check','إنهاء المحاولة','stop')}</div>`;
}
function render(next){
  screen=next;
  const s=state;
  let body='';
  switch(next){
    case 'setup':body=setup()+entry();break;
    case 'ready':body=instructions();break;
    case 'answer':case 'review':body=panel();break;
    case 'confirm':case 'stop-check':{
      const remaining=s.parts[s.part].answers.filter(x=>x===null).length;
      const stop=next==='stop-check';
      body='<time role="timer"></time><h2>'+(stop?'إنهاء المحاولة غير مكتملة؟':'تسليم الجزء نهائيًا؟')+'</h2><p>عدد الأسئلة دون إجابة '+ar(remaining)+' · لن تتمكن من تعديل الإجابات بعد التأكيد.</p>'+
        button(stop?'stop':'submit',stop?'تأكيد الإنهاء':'تأكيد التسليم',stop?'stop':'primary')+button('review','مراجعة الأسئلة');break}
    case 'break':body='<h2>استراحة بين الجزأين</h2><p>'+(s.parts[0].reason==='time'?'انتهى الوقت وسُلّم الجزء الأول.':'حُفظ الجزء الأول.')+' لا يمكنك العودة إليه. يبدأ مؤقت العلوم عند المتابعة.</p>'+button('continue','ابدأ الجزء الثاني','primary');break;
    case 'incomplete':case 'complete':{
      const count=s.parts.flatMap(p=>p.answers).filter(v=>v!==null).length;
      const earned=score(s),pending=preview&&next==='complete'?report(s)?.pending||0:0;
      const maximum=s.parts.reduce((n,p)=>n+(s.edition===edition?banks[s.grade][p.subject].reduce((sum,q)=>sum+q.points,0):p.answers.length),0);
      body=next==='complete'?'<h2>'+(preview?'اكتملت المحاكاة':'اكتملت المحاكاة')+'</h2><p>نقاط التدريب · '+ar(earned)+' من '+ar(maximum-pending)+(pending?' · بانتظار مراجعة المعلم '+ar(pending):'')+'</p>':
        '<h2>محاولة غير مكتملة</h2><p>'+(s.parts[s.part].reason==='departure'?'انتهت المحاولة لأن الصفحة بقيت مخفية وفق السياسة المعلنة.':'أنهيت المحاولة قبل إكمالها.')+'</p>';
      body+='<p>حُفظت الإجابات محليًا · عدد الإجابات المسجّلة '+ar(count)+' · لم تتغيّر مؤشرات تقدّمك.</p>'+button('close','العودة إلى أختبر نفسي','primary')+entry();break}
  }
  dialog.innerHTML='<div class="ts-brand"><b>'+title+'</b><span>'+(preview?'تدريب قَبَس':s&&s.edition!==edition?'النموذج السابق':'قَبَس ٢٠٢٧')+'</span></div><div data-notice role="status"></div>'+body;
  dialog.toggleAttribute('data-ts-saved',next==='complete'||next==='incomplete');
  if(next==='setup'){refreshSets();find('[data-length]').innerHTML=lengthText();}
  let lines=state?.parts[state.part].answers[state.index]?.lines||[];
  const text=find('.ts-question textarea');
  if(text){
    text.ink=lines;
    bindInk(dialog,current=>{text.ink=current;changed({target:text})});
  }
  bindWorkshop(dialog);
  warn(notice);dialog.scrollTop=0;
  centerNav();dialog.focus({preventScroll:true});
  tick();
}
window.QabasTimssBusy=()=>!!dirty||active(state);
function closeView(){
  clearInterval(interval);
  if(ownedFullscreen&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  ownedFullscreen=false;
  dialog?.close();dialog?.remove();dialog=null;
  state=null;dirty=false;notice='';owner=false;release?.();refreshEntry();
}
function visibility(){
  if(state?.phase!=='answer')return;
  if(document.hidden)dispatch('hidden');
  else if(dispatch('visible'))warn('عُدت إلى المحاكاة. استمر المؤقت أثناء غيابك.');
}
async function changeSize(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else{await document.documentElement.requestFullscreen();ownedFullscreen=true}
  }catch{if(dialog){dispatch('technical');warn('تعذّر ملء الشاشة. يمكنك المتابعة.')}}
}
function action(e){
  const b=e.target.closest('[data-ts]');
  if(!b)return;
  const a=b.dataset.ts;
  switch(a){
    case 'close':if(!window.QabasTimssBusy())closeView();break;
    case 'fullscreen':changeSize();break;
    case 'up':case 'down':{
      const n=Number(b.closest('li').dataset.row);
      move(n,n+(a==='up'?-1:1));break;
    }
    case 'accept-order':move(0,0);break;
    case 'clear-order':if(dispatch('select',null,state.index))render('answer');break;
    case 'setup':case 'ready':case 'review':case 'answer':case 'confirm':case 'stop-check':render(a);break;
    case 'start':if(screen==='ready'&&!state&&readyToStart()&&save((preview?startReview:startSession)(config,crypto.randomUUID(),Date.now())))render('answer');break;
    case 'submit':case 'stop':case 'continue':dispatch(a);break;
    case 'retry':if(dirty&&save(dirty)){render(state.phase);visibility()}break;
    case 'go':case 'previous':case 'next':
      if(dispatch('go',a==='go'?Number(b.dataset.value):state.index+(a==='previous'?-1:1)))render('answer');break;
  }
}
function changed({target:t}){
  let input=t.value;
  if(t.name==='numeric'){
    const raw=t.value.replace(/[٠-٩۰-۹]/g,c=>c.charCodeAt(0)%16);
    if(/[^0-9]/.test(raw)){
      const previous=state.parts[state.part].answers[state.index];
      t.value=previous===null?'':ar(previous);
      warn('اكتب العدد بالأرقام فقط. لم يُحفظ الإدخال الأخير.');
      return;
    }
    if(notice.startsWith('اكتب العدد'))warn('');
    input=raw;t.value=ar(raw);
  }
  if(t.name==='multi')input=Array.from(dialog.querySelectorAll('[name=multi]:checked'),el=>el.value).join('؛');
  const response=t.ink?.length?{text:input,lines:t.ink}:input.trim()===''?null:['free','multi'].includes(t.name)?input:+input;
  if(['response','numeric','free','multi'].includes(t.name)&&dispatch('select',response,+t.dataset.index)){
    const k=state.index;
    const nav=find('nav').children[k];
    nav.classList.toggle('done',response!==null);nav.textContent=ar(k+1)+(response!==null?' •':'');
    nav.ariaLabel='السؤال '+ar(k+1)+(response!==null?' · تمت الإجابة':' · دون إجابة');
    const done=state.parts[state.part].answers.filter(x=>x!==null).length;
    find('progress').value=done;
    find('nav + span').textContent='أجبت عن '+ar(done)+' من '+ar(questions(state).length);
  }else if(screen==='setup'&&t.matches('select')){
    config[t.name]=['grade','set'].includes(t.name)?+t.value:t.value;
    {refreshSets();find('[data-length]').innerHTML=lengthText();}
  }
}
function openView(){
  if(dialog||QabasRoles.role!=='student')return;
  key=slot();
  dialog=document.createElement('dialog');
  dialog.className='ts-dialog';dialog.setAttribute('aria-label',title);
  dialog.addEventListener('click',action);
  dialog.addEventListener('change',e=>{if(!['numeric','free'].includes(e.target.name))changed(e)});
  dialog.addEventListener('input',e=>{if(['numeric','free'].includes(e.target.name))changed(e)});
  let dragged;
  dialog.addEventListener('dragstart',e=>{dragged=e.target.closest('[data-row]')});
  dialog.addEventListener('dragover',e=>{if(dragged&&e.target.closest('[data-row]'))e.preventDefault()});
  dialog.addEventListener('drop',e=>{
    e.preventDefault();
    const dest=e.target.closest('[data-row]');
    if(dest&&dragged?.isConnected)move(+dragged.dataset.row,+dest.dataset.row);
    dragged=null;
  });
  dialog.addEventListener('dragend',()=>dragged=null);
  dialog.addEventListener('cancel',e=>{
    e.preventDefault();
    if(!window.QabasTimssBusy())closeView();
    else if(!dirty&&state.phase==='answer')render('stop-check');
  });
  document.body.append(dialog);dialog.showModal();
  const ref=dialog;
  const fail=text=>{if(dialog===ref)dialog.innerHTML='<p>'+text+'</p>'+button('close','رجوع')};
  if(!navigator.locks)return fail('استخدم متصفحًا يدعم قفل المحاولة عبر اتصال آمن.');
  navigator.locks.request(key,{ifAvailable:true},async lock=>{
    if(ref!==dialog)return;
    if(!lock)return fail('المحاولة مفتوحة في تبويب آخر.');
    owner=true;
    try{state=read().session}catch{return fail('تعذّر قراءة المحاولة. احتفظنا بالسجل دون تغيير.')}
    const hold=new Promise(resolve=>release=resolve);
    // Preserve retired sessions byte-for-byte, without resuming authored items.
    if(state&&!resumable(state)){state=null;notice='تعذّر استئناف النموذج التدريبي السابق. بقيت الإجابات محفوظة على الجهاز.'}
    render(state?.phase||'setup');visibility();
    interval=setInterval(tick,250);
    await hold;
  }).catch(()=>fail('تعذّر فتح المحاكاة بأمان.'));
}
document.addEventListener('click',e=>{
  if(preview&&e.target.closest('[data-grade-sim]'))import('./teacher-review.mjs').then(m=>m.openTeacher());
  if(e.target.closest('[data-ts-open],[data-ts-home]'))bankReady.then(openView);
  const b=e.target.closest('[data-ts-records]');
  if(b&&!window.QabasTimssBusy()){
    if(dialog)closeView();
    archive(b.dataset.tsRecords);
  }
});
document.addEventListener('visibilitychange',visibility);
window.addEventListener('resize',centerNav);
document.addEventListener('fullscreenchange',()=>{
  if(!dialog)return;
  const b=find('[data-ts="fullscreen"]');
  if(b)b.outerHTML=fullscreen();
  if(!document.fullscreenElement){
    ownedFullscreen=false;
    if(dispatch('fullscreen-exit'))warn('خرجت من ملء الشاشة. يستمر الوقت.');
  }
});
window.addEventListener('offline',()=>{if(dispatch('technical'))warn('انقطع الاتصال. يستمر الحفظ على هذا الجهاز.')});
window.addEventListener('pagehide',()=>{if(dialog){dispatch('hidden');closeView()}});
document.addEventListener('qabas-guide-ready',()=>bankReady.then(refreshEntry));
window.addEventListener('storage',event=>{if(event.key===slot())bankReady.then(refreshEntry)});
bankReady.then(refreshEntry);
async function resumeOnShow(){await bankReady;
  if(QabasRoles.role!=='student'||!document.querySelector('[data-ts-open]'))return;
  try{key=slot();if(resumable(read().session))openView()}catch{}
}
window.addEventListener('pageshow',resumeOnShow);
if(document.readyState==='complete')resumeOnShow();
QabasPrivacyData.onReset(closeView);
