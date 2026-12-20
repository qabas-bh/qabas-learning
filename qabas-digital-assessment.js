/* Interactive response controls use the existing assessment fields and submission flow. */
(() => {
  const esc=value=>String(value??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const arabic=value=>String(value).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)]).replace(/\./g,'٫').replace(/-/g,'−');
  const svg=(body,viewBox='0 0 360 116',label='رسم تعليمي')=>`<svg viewBox="${viewBox}" dir="ltr" role="img" aria-label="${esc(label)}" fill="#173c42" font-size="16" font-family="Arial" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  // Explicit SVG presentation attributes are also consumed by the vector PDF exporter.
  function line(x1,y1,x2,y2,extra='') {
    const given=extra.includes('qdi-given'),guide=extra.includes('qdi-guide'),candidate=extra.includes('qdi-candidate'),active=extra.includes('qdi-active'),hit=extra.includes('qdi-hit-line');
    const color=hit?'none':active?'#a57315':given?'#173c42':guide||candidate?'#688b81':'#315a5d';
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${given||active?3.5:1.7}"${guide||candidate?' stroke-dasharray="5 4"':''} ${extra}/>`;
  }
  const text=(x,y,value,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" data-label-direction="${/\p{L}/u.test(value)?'rtl':'ltr'}" ${extra}>${esc(value)}</text>`;
  const point=(x,y,extra='')=>`<circle cx="${x}" cy="${y}" r="6" fill="${extra.includes('qdi-selected')?'#b98526':'#173c42'}" ${extra}/>`;
  const xAt=(i,n)=>24+312*i/(n-1);
  const anglePoint=(angle,r)=>[180+r*Math.cos(angle*Math.PI/180),156-r*Math.sin(angle*Math.PI/180)];
  function scaleDrawing(spec,value='') {
    const selected=spec.values.indexOf(value);
    if(spec.angle!==undefined){
      const ticks=spec.values.map((v,i)=>{
        const angle=Number(v),radians=angle*Math.PI/180;
        const a=anglePoint(angle,132),b=anglePoint(angle,120),label=anglePoint(angle,96);
        const t=angle===0?[288,146]:angle===180?[72,146]:angle===spec.angle?
          [label[0]+18*Math.sin(radians),label[1]-18*Math.cos(radians)+4]:[label[0],label[1]+4];
        return line(...a,...b,'class="qdi-tick"')+text(...t,arabic(v))+`<circle cx="${a[0]}" cy="${a[1]}" r="15" fill="none" class="qdi-hit" data-index="${i}"/>`;
      }).join('');
      const ray=anglePoint(spec.angle,142),mark=selected>=0?anglePoint(Number(spec.values[selected]),132):null;
      return svg(`<path d="M48 156 A132 132 0 0 1 312 156" fill="none" stroke="#315a5d" stroke-width="1.7" class="qdi-axis"/>${line(38,156,322,156,'class="qdi-axis"')}${ticks}${line(180,156,322,156,'class="qdi-given"')}${line(180,156,...ray,'class="qdi-given"')}${point(180,156,'class="qdi-origin"')}${mark?point(...mark,'class="qdi-selected"'):''}`, '0 0 360 180','زاوية ومنقلة مدرّجة من صفر إلى مئة وثمانين درجة');
    }
    const n=spec.values.length,y=spec.ruler?65:46;
    const ticks=spec.values.map((v,i)=>{
      const x=xAt(i,n),display=n>11&&i%2&&i!==n-1?'':arabic(v);
      return line(x,y-9,x,y+9,'class="qdi-tick"')+text(x,y+27,display)+`<rect x="${x-10}" y="${y-23}" width="20" height="48" fill="none" class="qdi-hit" data-index="${i}"/>`;
    }).join('');
    const ruler=spec.ruler?`<rect x="15" y="46" width="330" height="52" rx="3" fill="#f5ebcc" stroke="#a88948" class="qdi-ruler"/>${line(xAt(spec.ruler[0],n),23,xAt(spec.ruler[1],n),23,'class="qdi-given"')}${line(xAt(spec.ruler[0],n),23,xAt(spec.ruler[0],n),45,'class="qdi-guide"')}${line(xAt(spec.ruler[1],n),23,xAt(spec.ruler[1],n),45,'class="qdi-guide"')}`:'';
    return svg(`${ruler}${line(24,y,336,y,'class="qdi-axis"')}${ticks}${selected>=0?point(xAt(selected,n),y,'class="qdi-selected"'):''}${spec.unit?text(180,spec.ruler?117:109,spec.unit):''}`,spec.ruler?'0 0 360 126':'0 0 360 116',spec.ruler?'مسطرة عليها قطعة مستقيمة':'خط أعداد بتدريج منتظم');
  }
  function shapeDrawing(spec,value='') {
    if(spec.kind==='axis'){
      const paths=[['رأسي',180,14,180,146],['أفقي',40,80,320,80],['قطري',40,24,320,136]];
      return svg(`<rect x="40" y="24" width="280" height="112" fill="#e7f0ed" stroke="#315a5d" class="qdi-shape"/>${paths.map(([name,...coords])=>line(...coords,`class="qdi-candidate${name===value?' qdi-active':''}"`)+line(...coords,`class="qdi-hit-line" data-value="${name}"`)).join('')}`,'0 0 360 160','مستطيل وثلاثة خطوط مقترحة: رأسي وأفقي وقطري');
    }
    const labels=['أ','ب','ج','د'];
    return svg(labels.map((label,i)=>{const x=84+96*(i%2),y=12+62*Math.floor(i/2);return `<rect x="${x}" y="${y}" width="96" height="62" fill="${label===value?'#f7df9e':label===spec.fixed?'#a5c7b5':'#e7f0ed'}" stroke="#315a5d" class="qdi-shape${label===spec.fixed?' qdi-fixed':''}${label===value?' qdi-active':''}" data-value="${label}"/>${text(x+48,y+36,label,'pointer-events="none"')}`}).join(''),'0 0 360 148','لوحة مقسّمة إلى أربعة أجزاء متساوية');
  }
  const diagram=(spec,value)=>spec.kind==='scale'?scaleDrawing(spec,value):shapeDrawing(spec,value);
  const decode=widget=>JSON.parse(widget.dataset.digitalSpec);
  const field=widget=>widget.querySelector('[data-digital-response]');
  const selectedOrder=value=>String(value||'').split('،').filter(Boolean).map(Number);
  function render(part,id,onInput='') {
    const spec={...part.digital,options:part.options||part.digital.values||[]};
    const control=spec.kind==='order'?`<div class="qdi-order-list">${spec.steps.map((step,i)=>`<button type="button" class="btn secondary" data-digital-step="${i+1}" aria-pressed="false">${esc(step)}</button>`).join('')}</div><ol class="qdi-order-result" aria-live="polite"></ol><button type="button" class="btn secondary qdi-undo" data-digital-undo>التراجع عن آخر خطوة</button>`:
      `<div class="qdi-diagram">${diagram(spec,'')}</div><label class="qdi-select-label">اختر على الرسم أو من القائمة<select data-digital-select aria-labelledby="${id}-prompt"><option value="">اختر</option>${spec.options.map(v=>`<option value="${esc(v)}">${esc(arabic(v))}</option>`).join('')}</select></label>`;
    return `<div class="qdi-widget" data-digital-widget data-digital-spec="${esc(JSON.stringify(spec))}"><input type="hidden" id="${id}" data-digital-response oninput="${esc(onInput)}">${control}</div>`;
  }
  function restore(widget) {
    const spec=decode(widget),value=field(widget).value;
    if(spec.kind==='order'){
      const order=selectedOrder(value);
      widget.querySelector('.qdi-order-result').innerHTML=order.map(i=>`<li>${esc(spec.steps[i-1])}</li>`).join('');
      for(const b of widget.querySelectorAll('[data-digital-step]')){
        b.setAttribute('aria-pressed',String(order.includes(Number(b.dataset.digitalStep))));
        b.disabled=field(widget).disabled||order.includes(Number(b.dataset.digitalStep));
      }
      widget.querySelector('[data-digital-undo]').disabled=!order.length||field(widget).disabled;
      return;
    }
    widget.querySelector('[data-digital-select]').value=value;
    widget.querySelector('.qdi-diagram').innerHTML=diagram(spec,value);
  }
  function update(widget,value) {
    const input=field(widget);
    if(input.disabled||input.value===value)return;
    input.value=value;restore(widget);input.dispatchEvent(new Event('input',{bubbles:true}));
    const group=widget.closest('[data-digital-lab="solution"]');
    if(group)observeSolution(group);
  }
  async function observeSolution(group) {
    const values=[...group.querySelectorAll('[data-digital-response]')].map(input=>input.value);
    const output=group.querySelector('[data-digital-observation]');
    if(!output)return;
    if(values.length<2||!values[0]||!values[1]){output.textContent='';return;}
    const {evaluate}=await import('./labs/models.mjs');
    if(!group.isConnected||[...group.querySelectorAll('[data-digital-response]')].map(input=>input.value).join('|')!==values.join('|'))return;
    const original=evaluate('solution',[4,200]),trial=evaluate('solution',[Number(values[1]),Number(values[0])]);
    if(trial)output.textContent=`القراءة الأولى: ${arabic(original.concentration)} غ/لتر · القراءة الجديدة: ${arabic(Number(trial.concentration.toFixed(2)))} غ/لتر`;
  }
  function paper(part,key=false) {
    const spec={...part.digital,options:part.options||part.digital.values||[]};
    if(spec.kind==='order')return `<ol class="qdi-paper-order">${spec.steps.map((step,i)=>`<li>${arabic(i+1)}. ${esc(step)}</li>`).join('')}</ol>${key?'':`<p>اكتب ترتيب أرقام الخطوات: ${spec.steps.map(()=> '____').join(' ، ')}</p>`}`;
    const answer=key?String(part.number??part.key):'';
    return `<div class="qdi-paper-diagram">${diagram(spec,answer)}</div>${!key&&spec.kind!=='scale'?`<p>${spec.options.map(v=>`□ ${esc(v)}`).join('　')}</p>`:''}`;
  }
  function display(part,value) {
    return part.digital?.kind==='order'?selectedOrder(value).map(i=>part.digital.steps[i-1]).filter(Boolean).join(' ← '):arabic(value);
  }
  function activatePart(group,index,focus=true) {
    const fields=[...group.querySelectorAll(':scope > [data-assessment-part]')];
    if(!fields[index])return;
    fields.forEach((field,i)=>field.hidden=i!==index);
    for(const button of group.querySelectorAll('[data-digital-part-index]')){
      if(Number(button.dataset.digitalPartIndex)===index)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    }
    const visited=new Set(group.dataset.digitalVisited.split(',').map(Number));visited.add(index);
    group.dataset.digitalVisited=[...visited].join(',');
    if(focus)fields[index].querySelector('legend')?.focus({preventScroll:true});
  }
  function restoreSequence(group,values) {
    group.dataset.digitalVisited=[...new Set([0,...values.flatMap((value,index)=>value?[index]:[])])].join(',');
    const unanswered=values.findIndex(value=>!value);
    activatePart(group,unanswered<0?values.length-1:unanswered,false);
  }
  function coordinates(event,graphic) {
    const matrix=graphic.getScreenCTM();if(!matrix)return null;
    return new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  }
  function scalePick(widget,event) {
    const spec=decode(widget),graphic=widget.querySelector('svg'),p=coordinates(event,graphic);
    if(!p)return;
    const i=spec.angle!==undefined?Math.round(Math.max(0,Math.min(180,Math.atan2(156-p.y,p.x-180)*180/Math.PI))/(180/(spec.values.length-1))):Math.round((p.x-24)/312*(spec.values.length-1));
    update(widget,spec.values[Math.max(0,Math.min(spec.values.length-1,i))]);
  }
  function shapePick(widget,event) {
    const spec=decode(widget),p=coordinates(event,widget.querySelector('svg'));
    if(!p)return;
    if(spec.kind==='region'){
      const col=Math.floor((p.x-84)/96),row=Math.floor((p.y-12)/62);
      if(col>=0&&col<2&&row>=0&&row<2)update(widget,spec.options[row*2+col]);
    }else{
      const value=event.target.closest('[data-value]')?.dataset.value;
      if(value){update(widget,value);return;}
      // A short hit tolerance also supports touching labels and line intersections.
      const distances=[['رأسي',Math.abs(p.x-180)],['أفقي',Math.abs(p.y-80)],
        ['قطري',Math.abs(.4*(p.x-40)-(p.y-24))/Math.sqrt(1.16)]].sort((a,b)=>a[1]-b[1]);
      if(p.x>=34&&p.x<=326&&p.y>=8&&p.y<=152&&distances[0][1]<=12)update(widget,distances[0][0]);
    }
  }
  function chartPick(figure,event,dragIndex=null) {
    const graphic=figure.querySelector('svg'),p=graphic&&coordinates(event,graphic);
    const {maximum,count,increment,top,bottom}=JSON.parse(figure.dataset.digitalChart);
    if(!p||dragIndex===null&&(p.x<66||p.x>531||p.y<top||p.y>bottom))return null;
    const index=dragIndex??Math.min(count-1,Math.floor((p.x-66)/465*count));
    const select=figure.nextElementSibling?.querySelector(`[data-assessment-chart-input="${index}"]`);
    if(!select||select.disabled)return null;
    const val=Math.max(0,Math.min(maximum,Math.round((bottom-p.y)/(bottom-top)*maximum/increment)*increment));
    const option=[...select.options].find(o=>o.value===arabic(val));
    if(option&&select.value!==option.value){select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));}
    return index;
  }
  let drag=null;
  if(typeof document!=='undefined'){
    document.addEventListener('click',event=>{
      const confirm=event.target.closest('.qabas-confirm-answer');
      if(!confirm)return;
      const group=confirm.closest('[data-bank-question],#qbStudy,#challengeBody,#math4Question')?.querySelector('[data-digital-sequence]');
      if(!group)return;
      const visited=new Set(group.dataset.digitalVisited.split(',').map(Number));
      const pending=[...group.querySelectorAll('[data-digital-part-index]')].find(button=>!visited.has(Number(button.dataset.digitalPartIndex)));
      if(pending){event.preventDefault();event.stopImmediatePropagation();activatePart(group,Number(pending.dataset.digitalPartIndex));}
    },true);
    document.addEventListener('change',event=>{
      if(event.target.matches('[data-digital-select]'))update(event.target.closest('[data-digital-widget]'),event.target.value);
    });
    document.addEventListener('click',event=>{
      const nav=event.target.closest('[data-digital-part-index]');
      if(nav){activatePart(nav.closest('[data-digital-sequence]'),Number(nav.dataset.digitalPartIndex));return;}
      const step=event.target.closest('[data-digital-step],[data-digital-undo]');
      if(step){const widget=step.closest('[data-digital-widget]'),order=selectedOrder(field(widget).value);
        if(step.hasAttribute('data-digital-undo'))order.pop();else if(!order.includes(Number(step.dataset.digitalStep)))order.push(Number(step.dataset.digitalStep));
        update(widget,order.join('،'));return;}
      const chart=event.target.closest('[data-digital-chart-choice]');
      if(chart){const fields=chart.closest('[data-digital-chart-pair]')?.nextElementSibling;const option=[...fields?.querySelectorAll('input[type=radio]')||[]].find(input=>input.value===chart.dataset.digitalChartChoice);if(option&&!option.disabled)option.click();}
    });
    document.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      const widget=event.target.closest('.qdi-diagram')?.closest('[data-digital-widget]');
      const figure=event.target.closest('[data-digital-chart]');
      if(widget&&!field(widget).disabled){
        const spec=decode(widget);
        if(spec.kind==='scale'){scalePick(widget,event);drag={target:widget,pointer:event.pointerId,widget};widget.setPointerCapture(event.pointerId);event.preventDefault();}
        else shapePick(widget,event);
      }else if(figure&&event.target.closest('svg')){const index=chartPick(figure,event);if(index!==null){drag={target:figure,pointer:event.pointerId,figure,index};figure.setPointerCapture(event.pointerId);event.preventDefault();}}
    });
    document.addEventListener('pointermove',event=>{if(!drag||drag.pointer!==event.pointerId)return;if(drag.widget)scalePick(drag.widget,event);else chartPick(drag.figure,event,drag.index);});
    for(const name of ['pointerup','pointercancel'])document.addEventListener(name,event=>{if(drag?.pointer===event.pointerId){if(drag.target.hasPointerCapture(event.pointerId))drag.target.releasePointerCapture(event.pointerId);drag=null;}});
  }
  globalThis.QabasDigitalAssessment=Object.freeze({render,restore,paper,display,observeSolution,restoreSequence});
})();
