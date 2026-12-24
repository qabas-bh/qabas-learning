const ar=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const digits=x=>x.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace('٫','.').replace('−','-');
export function parseValue(raw){
  const [a,b,...rest]=digits(raw).split('/');
  if(rest.length||! /^-?\d+(?:\.\d+)?$/.test(a)||!Number.isFinite(+a))return null;
  if(b===undefined)return [a];
  return /^-?\d+$/.test(a)&&/^\d+$/.test(b)&& +b>0&&Number.isSafeInteger(+b)?[a,b]:null;
}
function instrument(kind){
  const angle=kind==='angle';
  let marks='';
  for(let i=0;i<=(angle?180:100);i++){
    const size=i%10===0?14:i%5===0?10:6;
    const t=angle?'rotate('+(-i)+' 120 120) translate(120 120) rotate(90)':'translate('+(20+i*2)+' 0)';
    const y=angle?-113:0;
    marks+='<g transform="'+t+'"><path stroke="currentColor" stroke-width=".6" d="M0 '+y+'v'+size+'"/>'+
      (i%10?'':'<text fill="currentColor" text-anchor="middle" y="'+(y+24)+'" font-size="8">'+ar(angle?i:i/10)+'</text>')+'</g>';
  }
  return '<svg dir="ltr" data-instrument="'+kind+'" viewBox="0 0 240 '+(angle?124:32)+'"><path fill="#ffdf86" fill-opacity=".74" stroke="currentColor" d="'+(angle?'M6 120A114 114 0 0 1 234 120Z M120 117v6':'M1 0H239V31H1Z')+'"/>'+marks+'</svg>';
}
export function workshop(){
 return '<details class="ts-work"><summary>تدريب على الأدوات خارج الاختبار</summary>'+
 '<label>عدد أو كسر <input dir="ltr" data-number aria-label="عدد أو كسر"></label><div data-pad dir="ltr">'+
 [...'١٢٣٤٥٦٧٨٩٠٫/−⌫'].map(x=>'<button type="button">'+x+'</button>').join('')+'</div><output dir="ltr" aria-live="polite"></output>'+
 '<label>الرسم <select data-shape><option>نقطة</option><option>قطعة مستقيمة</option><option>مستطيل</option><option>أعمدة</option></select></label>'+
 '<p>كل مربع وحدة واحدة. اضغط لتحديد نقطة، ثم نقطة ثانية للقطعة أو المستطيل. اسحب أداة القياس.</p>'+
 '<div class="ts-board"><svg data-grid viewBox="0 0 300 200" aria-label="شبكة رسم">'+
 Array.from({length:16},(_,i)=>'<path stroke="#89a99d" stroke-width=".5" d="M'+i*20+' 0v200M0 '+i*20+'h300"/>').join('')+'<g fill="#167964" stroke="#124a45" stroke-width="2" fill-opacity=".65"></g></svg>'+
 instrument('ruler')+instrument('angle')+'</div>'+
 '<label>أداة القياس<select data-measure><option value="">دون أداة</option><option value="ruler">مسطرة</option><option value="angle">منقلة للتدريب</option></select></label>'+
 '<label>تدوير <input type="range" min="-180" max="180" value="0"><span>٠°</span></label>'+
 '<button type="button" data-undo>تراجع</button> <button type="button" data-reset>مسح الرسم</button></details>'+
 '<details class="ts-invest"><summary>تدريب على الاستقصاء وتسجيل البيانات</summary><p>قارن عيّنتين من محلول السكر. غيّر الكتلة والحجم النهائي ثم سجّل قراءتين.</p>'+
 '<label>كتلة السكر بالغرام<select data-mass><option value="5">٥</option><option value="10">١٠</option></select></label>'+
 '<label>حجم المحلول بالملليلتر<select data-volume><option value="100">١٠٠</option><option value="200">٢٠٠</option><option value="400">٤٠٠</option></select></label>'+
 '<meter min="0" max="10"></meter><output></output><button type="button" data-log>سجّل القراءة</button><button type="button" data-clear>إعادة</button>'+
 '<table><thead><tr><th>غ</th><th>مل</th><th>غ لكل ١٠٠ مل</th></tr></thead><tbody></tbody></table>'+
 '<fieldset><legend>ما الذي غيّرته؟</legend><label><input type="checkbox"> الكتلة</label><label><input type="checkbox"> الحجم</label></fieldset><label>ماذا لاحظت؟<textarea></textarea></label></details>';
}
export function bindWorkshop(root){
 const w=root.querySelector('.ts-work');
 if(!w)return;
 const panel=root.querySelector('.ts-invest'),pick=s=>panel.querySelector(s);
 function reading(){
   const m=Number(pick('[data-mass]').value),v=Number(pick('[data-volume]').value),c=m*100/v;
   pick('meter').value=c;pick('output').textContent=ar(c).replace('.','٫')+' غ لكل ١٠٠ مل';return [m,v,c];
 }
 panel.onchange=reading;reading();
 pick('[data-log]').onclick=()=>{
   const body=pick('tbody');if(body.rows.length>=2)return;
   const row=body.insertRow();for(const v of reading())row.insertCell().textContent=ar(v).replace('.','٫');
   pick('[data-log]').disabled=body.rows.length===2;
 };
 pick('[data-clear]').onclick=()=>{pick('tbody').replaceChildren();pick('[data-log]').disabled=false;pick('textarea').value='';panel.querySelectorAll('input').forEach(x=>x.checked=false)};
 const get=s=>w.querySelector(s),field=get('[data-number]'),out=get('output');
 function show(){
   const v=parseValue(field.value);
   out.replaceChildren();
   if(!v){out.textContent=field.value?'تحقق من العدد والمقام غير الصفري':'';return}
   for(const n of v){const span=document.createElement('span');span.textContent=ar(n).replace('.','٫');out.append(span)}
 }
 field.oninput=show;
 get('[data-pad]').onclick=e=>{
   if(!e.target.matches('button'))return;
   const k=e.target.textContent,a=field.selectionStart,b=field.selectionEnd;
   field.setRangeText(k==='⌫'?'':k,k==='⌫'&&a===b?Math.max(0,a-1):a,b,'end');show();
 };
 const board=get('.ts-board'),grid=get('[data-grid]'),g=get('g'),range=get('[type=range]');
 let first,tool,drag;
 get('[data-measure]').onchange=e=>{
   tool=null;drag=null;
   for(const el of w.querySelectorAll('[data-instrument]')){
     el.style.display=el.dataset.instrument===e.target.value?'block':'none';
     if(el.style.display==='block')tool=el;
   }
   range.value=0;range.oninput();
 };
 range.oninput=()=>{
   if(tool)tool.style.transform='rotate('+range.value+'deg)';
   range.nextElementSibling.textContent=ar(range.value)+'°';
 };
 board.onpointerdown=e=>{
   if(tool?.contains(e.target)){
     drag=[e.clientX-parseFloat(getComputedStyle(tool).left),e.clientY-parseFloat(getComputedStyle(tool).top)];board.setPointerCapture(e.pointerId);return;
   }
   const r=grid.getBoundingClientRect(),snap=v=>Math.round(v/20)*20;
   const x=snap((e.clientX-r.left)*300/r.width),y=snap((e.clientY-r.top)*200/r.height);
   const type=get('[data-shape]').selectedIndex;
   if(type===3){g.insertAdjacentHTML('beforeend','<rect x="'+Math.max(0,Math.min(284,x-8))+'" y="'+y+'" width="16" height="'+(200-y)+'"/>');return}
   if(!type||!first){
     g.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="3"/>');
     if(type)first=[x,y];return;
   }
   const [a,b]=first;first=null;g.lastChild.remove();
   g.insertAdjacentHTML('beforeend','<path d="M'+a+' '+b+(type===1?'L'+x+' '+y:'H'+x+'V'+y+'H'+a+'Z')+'"/>');
 };
 board.onpointermove=e=>{
   if(!drag)return;
   tool.style.left=Math.max(-tool.clientWidth/2,Math.min(board.clientWidth-tool.clientWidth/2,e.clientX-drag[0]))+'px';
   tool.style.top=Math.max(0,Math.min(board.clientHeight-tool.clientHeight/2,e.clientY-drag[1]))+'px';
 };
 board.onlostpointercapture=()=>drag=null;
 get('[data-shape]').onchange=()=>{if(first)get('[data-undo]').click()};
 get('[data-undo]').onclick=()=>{first=null;g.lastChild?.remove()};
 get('[data-reset]').onclick=()=>{first=null;g.replaceChildren()};
}
