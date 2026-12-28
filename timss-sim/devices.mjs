// The question definition, never the answer key or a DOM attribute, grants tools.
// CMEC field script pp. 11–12: straight lines on pictures or grids.
// Local item mappings are recorded in docs/timss-2027/tool-permissions.csv.
const verifiedLineItems=new Set([
  'timss4math-source-memo2-spatial-3',
  'timss4math-source-memo2-spatial-4',
  'timss4math-source-memo2-spatial-13',
  'timss4math-source-memo2-spatial-14',
  'timss4math-source-memo2-measure-14',
  'timss4math-source-memo2-measure-15',
  'timss4math-source-memo2-fractions-19',
  'timss4math-source-memo2-shapes-25',
  'timss4math-source-memo2-measure-16',
  'timss4math-source-memo2-shapes-27',
  'timss4math-source-memo2-shapes-26',
  'timss4math-source-memo2-spatial-1',
  'timss4math-source-memo2-shapes-28',
  'timss4math-source-memo2-spatial-2'
]);
const numberRules=new Set(['number','simple-rational','range','decimal-between','g8-equivalent','g8-unit']);
export function permissions(grade,subject,item){
 const valid=[4,8].includes(grade)&&['math','science'].includes(subject)&&
   (!item||(item.grade===grade&&item.subject===subject));
 return {
   calculator:valid&&grade===8,
   pad:valid&&(item?.type==='number'||(item?.type==='short-answer'&&numberRules.has(item.answerRule?.[0]))),
   ruler:false,protractor:false,plot:valid&&grade===4&&subject==='math'&&item?.type==='written'&&verifiedLineItems.has(item.id)&&
     item.graph==='./assets/assessment-questions/'+item.id+'.webp'
 };
}
const ar=s=>String(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]).replaceAll('.','٫').replaceAll('-','−');
const latin=s=>s.replace(/[٠-٩۰-۹]/g,d=>d.charCodeAt(0)%16).replaceAll('٫','.').replaceAll('−','-');
export function calculatorButton(enabled){
 return enabled?'<button type="button" data-calculator aria-label="آلة حاسبة" aria-expanded="false"><svg width="24" height="26" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="1" width="18" height="24" rx="4"/><path d="M6 8h12M7 13h2m2 0h2m2 0h2M7 18h2m2 0h2m2 0h2"/></svg></button>':'';
}
const key=(v,label=ar(v))=>'<button type="button" data-key="'+v+'">'+label+'</button>';
export function calculate(left,op,right){
 const a=Number(left),b=Number(right);
 if(!Number.isFinite(a)||left==null||String(left).trim()==='')return null;
 if(op==='√')return a<0?null:Math.sqrt(a);
 if(right==null||String(right).trim()===''||!Number.isFinite(b))return null;
 const result=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:op==='÷'&&b?a/b:NaN;
 return Number.isFinite(result)?Number(result.toPrecision(14)):null;
}
function calculator(box){
 let left='',op='',entry='',done=false;
 const output=box.querySelector('output');
 box.querySelector('[data-keys]').innerHTML=['C','⌫','√','÷','7','8','9','×','4','5','6','−','1','2','3','+','±','0','.','='].map(k=>key(k)).join('');
 return k=>{
   if(k==='C'){left=op=entry='';done=false}
   else if(k==='⌫'){entry=entry.slice(0,-1);done=false}
   else if(/^[0-9.]$/.test(k)){
     if(done)entry='';
     done=false;
     if(entry.length>=14||k==='.'&&entry.includes('.'))return;
     if(k==='.'&&(!entry||entry==='-'))entry+='0';
     entry+=k;
   }else if(k==='±'||(k==='−'&&!entry)){
     entry=entry.startsWith('-')?entry.slice(1):'-'+entry;
   }else if(['+','−','×','÷'].includes(k)){
     if(op||!entry||entry==='-')return;
     left=entry;op=k;entry='';done=false;
   }else if(k==='='||k==='√'){
     if(k==='√'?!!op:!op)return;
     const n=k==='√'?calculate(entry,k):calculate(left,op,entry);
     left=op='';done=true;entry=n===null?'':String(n);
     if(n===null){output.textContent='غير معرّف';return}
   }else return;
   output.textContent=ar(left+op+entry)||'٠';
 };
}
function numberPad(box,field){
 const output=box.querySelector('output');
 box.querySelector('[data-keys]').innerHTML=['7','8','9','⌫','4','5','6','±','1','2','3','/','0','.','ok'].map(k=>key(k,k==='/'?'كسر':k==='ok'?'تأكيد':ar(k))).join('');
 let pos=0;
 function draw(){
   const values=latin(field.value).split('/').slice(0,2);
   pos=Math.min(pos,values.length-1);
   output.replaceChildren();
   values.forEach((v,i)=>{
     const b=document.createElement('button');b.type='button';b.dataset.key='part'+i;
     b.textContent=ar(v)||'□';b.setAttribute('aria-label',values.length===1?'العدد':i?'المقام':'البسط');
     b.setAttribute('aria-pressed',String(i===pos));output.append(b);
   });
 }
 field.addEventListener('input',draw,{signal:box.dispose.signal});draw();
 return k=>{
   const values=latin(field.value).split('/');
   if(k==='part0'||k==='part1'){pos=+k.at(-1);draw();return}
   if(k==='/'){
     if(values.length===2){pos=1;draw();return}
     if(values[0].includes('.'))return;
     values.push('');pos=values[0]?1:0;
   }else if(k==='⌫'){
     if(!values[pos]&&pos){values.pop();pos=0}
     else values[pos]=values[pos].slice(0,-1);
   }else if(k==='±'||k==='−'){
     values[0]=values[0].startsWith('-')?values[0].slice(1):'-'+values[0];
   }else if(k==='.'&&values.length===1&&!values[0].includes('.')){
     values[0]+=(!values[0]||values[0]==='-'?'0':'')+'.';
   }else if(/^\d$/.test(k))values[pos]+=k;
   else return;
   const next=values.join('/');
   if(next.length>field.maxLength&&field.maxLength>0)return;
   field.value=ar(next);field.dispatchEvent(new Event('input',{bubbles:true}));draw();
 };
}
function movable(box){
 const handle=box.querySelector('strong');
 let from;
 handle.onpointerdown=e=>{
   const r=box.getBoundingClientRect();
   from=[e.clientX,e.clientY,r.left,r.top,parseFloat(box.style.left)||0,parseFloat(box.style.top)||0];
   handle.setPointerCapture(e.pointerId);
 };
 handle.onpointermove=e=>{
   if(!from)return;
   const [x,y,l,t,ox,oy]=from;
   const bounds=box.closest('dialog').getBoundingClientRect();
   const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
   box.style.left=ox+clamp(e.clientX-x,bounds.left-l,bounds.right-l-box.offsetWidth)+'px';
   box.style.top=oy+clamp(e.clientY-y,bounds.top-t,bounds.bottom-t-box.offsetHeight)+'px';
 };
 handle.onlostpointercapture=()=>from=null;
}
export function bindDevices(root,policy,practice){
 const trigger=root.querySelector('[data-calculator]');
 const field=practice?root.querySelector('[data-number]'):policy.pad?root.querySelector('.ts-question input[name=numeric],.ts-question input[name=free]'):null;
 const stage=root.querySelector('.ts-stage');
 let box;
 const close=()=>{
   box?.dispose.abort();box?.remove();box=null;
   trigger?.setAttribute('aria-expanded','false');
   root.classList.remove('ts-device-open');
 };
 function open(calc){
   if(calc?!policy.calculator:!field)return;
   if(box?.dataset.kind===(calc?'calc':'pad')){if(calc)close();return}
   close();
   box=document.createElement('section');box.className='ts-device';box.tabIndex=-1;
   box.dispose=new AbortController();box.dataset.kind=calc?'calc':'pad';
   const label=calc?'الآلة الحاسبة':'لوحة الأرقام';
   box.setAttribute('aria-label',label);
   box.innerHTML='<header><strong>'+label+'</strong><button type="button" data-key="close" aria-label="إغلاق">×</button></header><output dir="ltr" aria-live="polite">٠</output><div data-keys dir="ltr"></div>';
   if(stage){root.classList.add('ts-device-open');stage.after(box)}
   else (calc?trigger.parentElement:field.closest('label')).after(box);
   if(calc)trigger.setAttribute('aria-expanded','true');
   else movable(box);
   const press=calc?calculator(box):numberPad(box,field);
   function act(k){
     if(k==='close'||k==='ok'){close();if(calc)trigger.focus();return}
     press(k);
   }
   box.onclick=e=>{const k=e.target.closest('[data-key]')?.dataset.key;if(k)act(k)};
   box.onkeydown=e=>{
     if(e.key==='Enter'&&e.target.matches('button'))return;
     const k=({'Escape':'close','Enter':calc?'=':'ok','Backspace':'⌫','Delete':calc?'C':'⌫','*':'×','/':calc?'÷':'/','-':'−',',':'.','r':'√'})[e.key]||latin(e.key);
     if(k.length!==1&&k!=='close'&&k!=='ok')return;
     if(e.key===' '||e.ctrlKey||e.metaKey)return;
     e.preventDefault();e.stopPropagation();act(k);
   };
   if(calc)box.focus();else field.scrollIntoView({block:'nearest'});
 }
 if(trigger&&policy.calculator)trigger.onclick=()=>open(true);
 if(field){
   field.inputMode='none';field.dir='ltr';
   field.addEventListener('keydown',e=>{if(box?.dataset.kind==='pad'&&['Escape','Enter'].includes(e.key)){e.preventDefault();e.stopPropagation();close()}});
   field.onfocus=field.onclick=()=>open(false);
   if(!practice){
     const preview=document.createElement('div');
     preview.className='ts-fraction';preview.dir='ltr';field.closest('label').after(preview);
     const refresh=()=>{
       preview.replaceChildren();
       if(!/^-?\d+\/\d+$/.test(latin(field.value)))return;
       for(const part of field.value.split('/')){
         const span=document.createElement('span');span.textContent=ar(part);preview.append(span);
       }
     };
     field.addEventListener('input',refresh);refresh();
   }
 }
}
