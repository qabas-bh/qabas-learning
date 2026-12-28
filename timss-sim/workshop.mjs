const ar=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const digits=x=>x.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace('٫','.').replace('−','-');
export function parseValue(raw){
  const [a,b,...rest]=digits(raw).split('/');
  if(rest.length||! /^-?\d+(?:\.\d+)?$/.test(a)||!Number.isFinite(+a))return null;
  if(b===undefined)return [a];
  return /^-?\d+$/.test(a)&&/^\d+$/.test(b)&& +b>0&&Number.isSafeInteger(+b)?[a,b]:null;
}
function ruler(){
 const ticks=Array.from({length:101},(_,i)=>{
   const x=20+2*i;
   return '<path stroke="currentColor" stroke-width=".6" d="M'+x+' 0v'+(i%10===0?12:i%5===0?8:5)+'"/>'+
     (i%10?'':'<text fill="currentColor" text-anchor="middle" x="'+x+'" y="23" font-size="8">'+ar(i/10)+'</text>');
 }).join('');
 return '<svg data-instrument="ruler" dir="ltr" viewBox="0 0 240 32"><rect width="240" height="32" fill="#ffdf86" fill-opacity=".8"/>'+ticks+
 '<g data-turn style="cursor:grab"><circle cx="230" cy="17" r="10" fill="#155d53"/><text x="230" y="22" text-anchor="middle" fill="white" font-size="14">↻</text></g></svg>';
}
export function workshop(){
 return '<details class="ts-work"><summary>تدريب قَبَس خارج الاختبار</summary>'+
 '<label>عدد أو كسر <input dir="ltr" data-number aria-label="عدد أو كسر"></label><output dir="ltr" aria-live="polite"></output>'+
 '<label>الرسم <select data-shape><option>نقطة</option><option>قطعة مستقيمة</option><option>مستطيل</option><option>أعمدة</option></select></label>'+
 '<p>كل مربع وحدة واحدة. اضغط لتحديد نقطة، ثم نقطة ثانية للقطعة أو المستطيل. اسحب المسطرة ودوّرها بالسهم. التدريج وحدات الشبكة، وليس سنتيمترات.</p>'+
 '<div class="ts-board"><svg data-grid viewBox="0 0 300 200" aria-label="شبكة رسم">'+
 Array.from({length:16},(_,i)=>'<path stroke="#89a99d" stroke-width=".5" d="M'+i*20+' 0v200M0 '+i*20+'h300"/>').join('')+'<g fill="#167964" stroke="#124a45" stroke-width="2" fill-opacity=".65"></g></svg>'+
 ruler()+'</div>'+
 '<label>أداة القياس<select data-measure><option value="">دون أداة</option><option value="ruler">مسطرة</option></select></label>'+
 '<label>تدوير <input type="range" min="-180" max="180" value="0"><span>٠°</span></label>'+
 '<button type="button" data-undo>تراجع</button> <button type="button" data-reset>مسح الرسم</button></details>'+
 '<details class="ts-invest"><summary>تدريب قَبَس على الاستقصاء خارج الاختبار</summary><p>قارن عيّنتين من محلول السكر. غيّر الكتلة والحجم النهائي ثم سجّل قراءتين.</p>'+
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
     if(e.target.closest('[data-turn]')){
       const r=tool.getBoundingClientRect();
       drag={x:r.left+r.width/2,y:r.top+r.height/2};
       board.setPointerCapture(e.pointerId);return;
     }
     drag=[e.clientX-parseFloat(getComputedStyle(tool).left),e.clientY-parseFloat(getComputedStyle(tool).top)];board.setPointerCapture(e.pointerId);return;
   }
   if(!grid.contains(e.target))return;
   const r=grid.getBoundingClientRect(),snap=v=>Math.round(v/20)*20;
   const x=snap((e.clientX-r.left)*300/r.width),y=snap((e.clientY-r.top)*200/r.height);
   const type=get('[data-shape]').selectedIndex;
   if(type===3){
     const left=Math.max(0,Math.min(14,Math.floor((e.clientX-r.left)*15/r.width)))*20;
     const top=Math.max(0,Math.min(200,y));
     const prior=g.querySelector('rect[x="'+left+'"]');
     if(prior)prior.remove();
     if(top<200)g.insertAdjacentHTML('beforeend','<rect x="'+left+'" y="'+top+'" width="20" height="'+(200-top)+'" stroke="none" fill-opacity="1"/>');
     return;
   }
   if(!type||!first){
     g.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="3"/>');
     if(type)first=[x,y];return;
   }
   const [a,b]=first;first=null;g.lastChild.remove();
   g.insertAdjacentHTML('beforeend','<path d="M'+a+' '+b+(type===1?'L'+x+' '+y:'H'+x+'V'+y+'H'+a+'Z')+'"/>');
 };
 board.onpointermove=e=>{
   if(!drag)return;
   if(!Array.isArray(drag)){
     range.value=Math.round(Math.atan2(e.clientY-drag.y,e.clientX-drag.x)*180/Math.PI);range.oninput();return;
   }
   tool.style.left=Math.max(-tool.clientWidth/2,Math.min(board.clientWidth-tool.clientWidth/2,e.clientX-drag[0]))+'px';
   tool.style.top=Math.max(0,Math.min(board.clientHeight-tool.clientHeight/2,e.clientY-drag[1]))+'px';
 };
 board.onlostpointercapture=()=>drag=null;
 get('[data-shape]').onchange=()=>{if(first)get('[data-undo]').click()};
 get('[data-undo]').onclick=()=>{first=null;g.lastChild?.remove()};
 get('[data-reset]').onclick=()=>{first=null;g.replaceChildren()};
}
