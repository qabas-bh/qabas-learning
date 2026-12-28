/* QABAS Print Design System. Document content remains local. */
(() => {
  const base = new URL('.', document.currentScript.src);
  const institution = 'وزارة التربية والتعليم | المنطقة التعليمية الرابعة | المعهد الديني الجعفري';
  const fonts = {body:'IBM Plex Sans Arabic', heading:'Noto Kufi Arabic'};
  const palette = {
    ink:'#153D50', gold:'#C99C48', muted:'#526671', academic:'#EAF2F5',
    correct:'#23776E', wrong:'#B52C3B', partial:'#795825', empty:'#56616A',
    correctBg:'#EDF6F2', wrongBg:'#FDF0F0', partialBg:'#F8F1DF', emptyBg:'#F0F2F4',
    info:'#265E87', infoBg:'#EEF5FA', reasoning:'#684A93', reasoningBg:'#F5F0FA',
    goal:'#795825', goalBg:'#FBF6E7'
  };
  const states = {
    correct:{label:'إجابة صحيحة', symbol:'✓', color:palette.correct, background:palette.correctBg},
    wrong:{label:'إجابة غير صحيحة', symbol:'✕', color:palette.wrong, background:palette.wrongBg},
    partial:{label:'إجابة صحيحة جزئيًا', symbol:'◐', color:palette.partial, background:palette.partialBg},
    empty:{label:'لم يُجب عن السؤال', symbol:'—', color:palette.empty, background:palette.emptyBg},
    incomplete:{label:'إجابة غير مكتملة', symbol:'○', color:palette.partial, background:palette.partialBg},
    unverified:{label:'تعذّر التحقق آليًا', symbol:'…', color:palette.empty, background:palette.emptyBg}
  };
  const lessonColors = Object.freeze({
    concept:{ink:palette.ink, paper:'#f4f8fa', line:'#a9c2cf'},
    example:{ink:'#155d55', paper:'#f2f8f6', line:'#a5c9bf'},
    attention:{ink:palette.goal, paper:'#fdf9ed', line:palette.gold},
    wrong:{ink:'#9d293b', paper:'#fff5f5', line:'#c98991'},
    correct:{ink:'#20654c', paper:'#f2f8f3', line:'#91bfaa'},
    practice:{ink:palette.info, paper:'#f3f8fc', line:'#a8c2d8'}
  });
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[ch]);
  const digits = value => QabasStudyName.transform(String(value),part=>part.replace(/[0-9]/g,d => '٠١٢٣٤٥٦٧٨٩'[d]));
  const timeZone='Asia/Bahrain';
  const calendar=new Intl.DateTimeFormat('ar-BH-u-ca-gregory-nu-arab',{dateStyle:'long',timeZone});
  const clock=new Intl.DateTimeFormat('ar-BH-u-ca-gregory-nu-arab',{hour:'numeric',minute:'2-digit',hour12:true,timeZone});
  const missing='غير متاح';
  const formatDate=(formatter,value)=>Number.isFinite(value)&&Math.abs(value)<=8640000000000000?formatter.format(value):missing;
  const date=value=>formatDate(calendar,value);
  const time=value=>formatDate(clock,value);
  const elapsed=(start,end)=>Number.isFinite(start)&&Number.isFinite(end)&&end>=start?end-start:null;
  function duration(value) {
    if(!Number.isFinite(value)||value<0) return missing;
    const seconds=Math.floor(value/1000), hours=Math.floor(seconds/3600);
    const units=[Math.floor(seconds/60)%60,seconds%60];
    if(hours) units.unshift(hours);
    return digits(units.map(unit=>String(unit).padStart(2,'0')).join(':'));
  }
  const isolated=value=>'\u2066'+value+'\u2069';
  const rate=value=>Number.isFinite(value)?Math.min(100,Math.max(0,value)):null;
  const percent=value=>rate(value)===null?'—':digits(String(Math.floor(rate(value)*10+1e-8)/10).replace('.','٫'))+'٪';
  const performance=value=>rate(value)===null?'empty':'info';
  const tones=['info','correct','partial','wrong','empty','reasoning','goal'];
  const tone=value=>tones.includes(value)?value:'info';
  const glyphs={date:'▦',time:'◷',duration:'◴',score:'◉',correct:'✓',partial:'◐',incomplete:'○',wrong:'✕',empty:'—',
    info:'◆',reasoning:'✦',goal:'◇'};
  const direction=(text,ltr)=>ltr?'<bdi class="qreport-number" dir="ltr">'+escape(text)+'</bdi>':escape(text);
  const timing=(completed,durationMs)=>[
    {label:'تاريخ الإكمال',value:date(completed),icon:'date'},
    {label:'وقت الإكمال',value:time(completed),icon:'time'},
    {label:'الزمن المستغرق',value:duration(durationMs),icon:'duration',ltr:Number.isFinite(durationMs)&&durationMs>=0}
  ];
  function metrics(entries,kind='') {
    const layout={timing:' qreport-timing',criteria:' qreport-criteria',domains:' qreport-domains'}[kind]||'';
    return '<dl class="qreport-metrics'+layout+'">'+entries.map(({label,value,tone:color,ltr,icon,note})=>{
      const glyph=kind==='domains'&&!icon?'':'<span aria-hidden="true">'+(glyphs[icon||tone(color)]||glyphs.info)+'</span> ';
      return '<div data-report-tone="'+tone(color)+'"><dt>'+glyph+escape(label)+'</dt><dd>'+direction(value,ltr)+'</dd>'+
        (note?'<dd class="qreport-metric-note">'+escape(note)+'</dd>':'')+'</div>';
    }).join('')+'</dl>';
  }
  function ring(value,color=performance(value),label='نسبة الأداء') {
    const amount=rate(value), valueText=percent(value), appearance=tone(color);
    return '<div class="qreport-ring" data-report-tone="'+appearance+'" data-rate="'+(amount??'')+'" data-rate-label="'+escape(label)+'">'+
      '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="none" stroke="var(--qprint-empty-bg)" stroke-width="3.5"/>'+
      (amount>0?'<circle cx="24" cy="24" r="20" fill="none" stroke="var(--report-tone)" stroke-width="3.5" pathLength="100" transform="rotate(-90 24 24)" stroke-dasharray="'+amount+' '+(100-amount)+'"/>':'')+
      '</svg><span class="qreport-sr">'+escape(label)+' </span>'+direction(valueText,true)+'</div>';
  }
  function table(title,head,rows,classes='',columnTones=[]) {
    const toneAttr=value=>tones.includes(value)?' data-report-tone="'+value+'"':'';
    const cellMarkup=(cell,index)=>{
      const {html,appearance}=cell&&typeof cell==='object'?cell:{html:cell};
      const missing=html==null||html==='—';
      const color=appearance??(missing&&columnTones[index]?'empty':columnTones[index]);
      return '<td'+toneAttr(color)+'>'+(html??'—')+'</td>';
    };
    return '<section class="qd-print-table"><h2 class="qprint-section">'+escape(title)+'</h2>'+
      '<table class="qprint-table '+escape(classes)+'"><thead><tr>'+head.map((label,index)=>
        '<th scope="col"'+toneAttr(columnTones[index])+'>'+escape(label)+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cellMarkup).join('')+'</tr>').join('')+'</tbody></table></section>';
  }
  const logo = new URL('icons/qabas-print-mark.svg',base).href;
  const timssLogo = new URL('icons/timss-2027.webp',base).href;
  function header({title, subject='', variant='', context='', first=true, timss=true}) {
    const detail = [subject,variant].filter(Boolean).join(' | ');
    const text = value => QabasStudyName.html(value,escape);
    return '<div class="qprint-header'+(first?'':' qprint-header-short')+'">'+
      '<div class="qprint-masthead"><div class="qprint-brand"><img class="qprint-logo" src="'+logo+'" alt="شعار قَبَس"><div>'+
      '<strong>قَبَس للتعلّم</strong>'+(first?'<small>'+institution+'</small>':'')+'</div></div>'+
      (timss?'<img class="qprint-timss" src="'+timssLogo+'" alt="شعار '+QabasStudyName.name+'">':'')+'</div>'+
      '<'+(first?'h1':'h2')+'>'+text(title)+'</'+(first?'h1':'h2')+'>'+
      (detail?'<p>'+text(detail)+'</p>':'')+(first&&context?'<p>'+text(context)+'</p>':'')+'</div>';
  }
  function footer() {
    return '<footer class="qprint-footer">'+QabasFooter.markup()+'<span class="qd-folio"></span></footer>';
  }
  function setPageNumbers(pages) {
    for (const [index,page] of pages.entries())
      page.querySelector('.qd-folio').textContent = 'صفحة '+digits(index+1)+' من '+digits(pages.length);
  }
  function status(key) {
    const state=states[key];
    return '<span class="qprint-status '+key+'"><span aria-hidden="true">'+state.symbol+'</span> '+state.label+'</span>';
  }
  async function ready(root) {
    const images=Array.from(root?.querySelectorAll('img') || []);
    for (const image of images) image.loading='eager';
    const resources=Promise.allSettled([
      document.fonts?.load('600 15pt "'+fonts.heading+'"','قَبَس'),
      document.fonts?.load('400 11pt "'+fonts.body+'"',QabasFooter.credit),
      document.fonts?.load('700 11pt "'+fonts.body+'"',QabasFooter.credit),
      document.fonts?.ready,
      ...images.map(image => image.decode?.()),
    ]);
    let timeout;
    try {
      await Promise.race([resources,new Promise(resolve=>{ timeout=setTimeout(resolve,3000); })]);
    } finally {
      clearTimeout(timeout);
    }
  }
  for (const [key,value] of Object.entries(palette)) {
    const property=key.replace(/[A-Z]/g,char=>'-'+char.toLowerCase());
    document.documentElement.style.setProperty('--qprint-'+property,value);
  }
  let generic;
  const printDetails=new WeakMap();
  const reportContext=(context,student)=>[context,student?.name&&'اسم الطالب: '+student.name,
    student?.section&&'الصف والشعبة: '+student.section].filter(Boolean).join(' | ');
  function documentContent(source) {
    const copy=source.cloneNode(true);
    const originals=source.querySelectorAll('textarea');
    copy.querySelectorAll('textarea').forEach((field,index)=>{
      const text=document.createElement('p');
      text.className='qprint-preserve-space';
      text.textContent=originals[index].value;
      if (!field.hidden && !field.closest('.qb-no-print, [hidden]')) field.replaceWith(text);
    });
    copy.querySelectorAll('button,form,input,textarea,select,dialog,nav,.btn,.noprint,.no-print,.app-only,.qb-no-print,.qdoc-grid,.qprint-header,.qprint-footer,.qprint-credit-fallback,.detail-head,.qd-running,.qprint-legacy-title,.result-report-fallback,[hidden]').forEach(node=>node.remove());
    return copy;
  }
  function preview(source,options) {
    if (!source) return;
    const sheet=document.createElement('article');
    sheet.lang='ar';sheet.dir='rtl';
    sheet.innerHTML=header(options);
    const content=documentContent(source);
    content.querySelectorAll('details').forEach(item=>item.open=true);
    if (content.tagName==='DETAILS') content.open=true;
    sheet.append(content);
    sheet.insertAdjacentHTML('beforeend',QabasFooter.printFallback());
    return sheet;
  }
  function prepare(source,options) {
    clear();
    const sheet=preview(source,options);
    if (!sheet) return;
    sheet.className='qprint-generic';
    if (options.landscape) sheet.classList.add('qprint-landscape');
    document.body.append(sheet);
    document.body.classList.add('qprint-active');
    generic=sheet;
    if (options.filename) printDetails.set(sheet,options.filename);
    return sheet;
  }
  async function print(source,options) {
    const sheet=prepare(source,options);
    await ready(sheet);
    if(sheet?.isConnected) QabasPdfName.print(options.filename);
  }
  function suggestPreparedName() {
    const options=printDetails.get(generic);
    if (options) QabasPdfName.title(window,QabasPdfName.filename(options));
  }
  function clear() {
    generic?.remove();
    generic=null;
    document.body.classList.remove('qprint-active');
  }
  window.addEventListener('beforeprint',suggestPreparedName);
  window.addEventListener('afterprint',clear);
  const cognitiveTitle='الأداء في المجالات المعرفية وفق TIMSS';
  const domains=['المعرفة','التطبيق','الاستدلال'];
  function cognitiveLabel(value){
    const key=String(value??'').trim().toLowerCase();
    return domains[['knowing','applying','reasoning'].indexOf(key)]||key;
  }
  function cognitiveSummary(rows){
    const groups=domains.map(label=>({label,questions:0,items:0,numbers:new Set(),points:0,max:0,
      correct:0,wrong:0,partial:0,empty:0,pending:0}));
    for(const row of rows){
      if(!row||row.invalid||row.cancelled)continue;
      const seen=new Set();
      const parts=Array.isArray(row.parts)&&row.parts.length&&row.parts.every(p=>p&&(p.max!=null||p.possible!=null||p.status)&&('points' in p||p.status||typeof p.correct==='boolean'))?row.parts:[row];
      for(const p of parts){
        if(p.invalid||p.cancelled)continue;
        const label=cognitiveLabel(p.cognitive||p.cognition||p.cognitiveDomain||row.cognitive||row.cognition||row.cognitiveDomain);
        const g=groups.find(x=>x.label===label);
        if(!g)continue;
        if(!seen.has(g)){
          seen.add(g);g.questions++;
          if(Number.isInteger(row.number)&&row.number>0)g.numbers.add(row.number);
        }
        g.items+=parts.length===1&&Number.isInteger(row.itemCount)&&row.itemCount>0?row.itemCount:1;
        const empty=p.empty||['empty','blank','omitted','unanswered'].includes(p.status);
        const max=p.max??p.possible??(typeof p.correct==='boolean'?1:null);
        const points=empty?0:p.points??(typeof p.correct==='boolean'&&max===1&&(!p.status||['correct','wrong'].includes(p.status))?Number(p.correct):null);
        if(row.unverified||p.unverified||['review','unverified','pending'].includes(p.status)||!Number.isFinite(max)||max<=0||
          !Number.isFinite(points)||points<0||points>max){g.pending+=parts.length===1&&Number.isInteger(row.itemCount)&&row.itemCount>0?row.itemCount:1;continue}
        g.points+=points;g.max+=max;
        const state=empty?'empty':points===max?'correct':points>0?'partial':'wrong';
        g[state]++;
        if(state!=='correct'&&(p.lessonId||row.lessonId)&&(!g.target||g.targetState==='empty'&&!empty)){
          g.target=p===row?row:{...row,...p};g.targetState=state;
        }
      }
    }
    return groups.map(g=>({...g,numbers:[...g.numbers],rate:g.max?100*g.points/g.max:null}));
  }
  function cognitiveTable(rows,path){
    const groups=cognitiveSummary(rows);
    if(!groups.some(g=>g.questions))return '';
    const n=v=>digits(String(+v.toFixed(3)).replace('.','٫'));
    const advice=['استرجع المعلومة المطلوبة.','اختر القاعدة وطبّقها على المعطيات.','اربط الأدلة وفسّر النتيجة.'];
    return table(cognitiveTitle,['المجال','الأسئلة والبنود','النقاط والأداء','تفصيل الإجابات'],groups.map((g,i)=>{
      const appearance=['info','goal','reasoning'][i];
      const name={html:g.label+'<br>'+['Knowing','Applying','Reasoning'][i],appearance};
      if(!g.questions)return [name,'—','لم يُقَس في هذه المحاولة','—'];
      const refs=g.numbers.length?' · أرقام الأسئلة '+g.numbers.map(n).join('، '):'';
      const fraction=g.max?n(g.points)+' من '+n(g.max)+' · '+percent(g.rate)+(g.pending?' · للمصحّح فقط':''):'بانتظار التصحيح';
      const details='صحيحة '+n(g.correct)+' · خاطئة '+n(g.wrong)+' · جزئية '+n(g.partial)+' · متروكة '+n(g.empty)+' · معلّقة '+n(g.pending);
      const t=g.target,key=t?.path||path;
      let action=g.wrong+g.partial?advice[i]:g.empty?'راجع ما تركته دون إجابة.':g.correct?'حصلت على كامل نقاط البنود المصحّحة.':'';
      if(t?.skill&&typeof t.skill==='string'&&t.skill.trim())action+=' راجع '+escape(t.skill.trim())+(Number.isInteger(t.number)?' (س '+n(t.number)+')':'')+'.';
      if(globalThis.QabasRoles?.role==='student'&&t&&key&&typeof assessmentScopeBankRoute==='function'&&typeof assessmentScopedPool==='function'&&/^timss[48](math|science)$/.test(key)&&/^\d+-\d+$/.test(t.lessonId)){
        const scope={path:key,semester:t.semester||0,lesson:t.lessonId,cognitive:g.label};
        const url=assessmentScopeBankRoute(scope);
        if(assessmentScopedPool(scope,'practice').length)action+=' <a href="#'+escape(url)+'">تدريب الدرس</a>';
      }
      return [name,n(g.questions)+' سؤال · '+n(g.items)+' بند'+refs,{html:fraction+(g.max?'<div class="qcog-track" aria-hidden="true"><span style="width:'+Math.min(100,g.rate)+'%"></span></div>':''),appearance},details+' '+action];
    }),'qcog-table');
  }
  globalThis.QabasPrint=Object.freeze({cognitiveSummary,cognitiveTable,cognitiveTitle,institution,fonts,palette,states,lessonColors,logo,timssLogo,escape,digits,
    date,time,duration,elapsed,isolated,percent,performance,timing,metrics,ring,table,tone,glyphs,
    header,footer,setPageNumbers,status,ready,reportContext,documentContent,preview,prepare,print,clear,suggestPreparedName});
})();
