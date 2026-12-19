// Science pilot: original explanatory schematics based on the platform's
// approved student-book summaries. Kingdom cards use licensed genuine photos;
// particle and cell diagrams remain labelled explanatory models.
const C={ink:'#153f45',gold:'#b38a43',cream:'#fff8e7',line:'#a5b5ae',water:'#b9e3ee',blue:'#6cacc3',positive:'#d69c45',negative:'#9a79be',green:'#79af85',purple:'#a487c0',orange:'#df9d70'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=(on,body,cls='')=>`<g data-qvl-focus="${on?'active':'context'}"${cls?' class="'+cls+'"':''}>${body}</g>`;
const svg=(label,body,h=340)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const text=(x,y,v,size=19,bold=false,fill=C.ink)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" direction="rtl" unicode-bidi="embed" font-size="${size}" font-weight="${bold?700:500}" fill="${fill}">${esc(v)}</text>`;
const rect=(x,y,w,h,fill=C.cream,stroke=C.line,r=10,sw=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const circle=(x,y,r,fill,stroke=fill,sw=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const ell=(x,y,rx,ry,fill,stroke,sw=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path=(d,stroke=C.ink,fill='none',sw=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const arrow=(x,y,x2,y2)=>{const a=Math.atan2(y2-y,x2-x);return path(`M${x} ${y}L${x2} ${y2}M${x2-9*Math.cos(a-.45)} ${y2-9*Math.sin(a-.45)}L${x2} ${y2}L${x2-9*Math.cos(a+.45)} ${y2-9*Math.sin(a+.45)}`,'#a17c37','none',2.5)};
const banner=(label,y=289)=>rect(36,y,528,36,C.cream,C.gold,9)+text(300,y+18,label,18,true);
const note=(label='نموذج توضيحي مبسّط، غير مقيَّس',y=334)=>f(false,text(300,y,label,12,false));
const card=(x,y,w,h,active,title,body)=>f(active,rect(x,y,w,h,active?C.cream:'#f6f8f5',active?C.gold:C.line,12)+body+text(x+w/2,y+h-18,title,18,active));
const q=(prompt,choices,correct,explanation,visual)=>({prompt,choices,correct,explanation,visual});
const step=(title,description,tip,cue,highlight,targets,visual)=>({title,description,tip,cue,highlight,targets,visual});

// CELLS — identical structures keep identical colors in both models. Plant is
// shown on the right. Wall is a thick outline, not a filled interior.
function chloroplast(x,y,r=0){return `<g transform="translate(${x} ${y}) rotate(${r})">${ell(0,0,17,8,'#72ad70','#37714c',2)}${path('M-10 -3H10M-10 0H10M-10 3H10','#d6edc2','none',1.3)}</g>`}
function mito(x,y,r=0){return `<g transform="translate(${x} ${y}) rotate(${r})">${ell(0,0,16,8,'#df9d70','#a9653e',1.8)}${path('M-10 0Q-6 -9 0 0T10 0','#985a37','none',1.5)}</g>`}
const cellPartLabels={mem:'الغشاء الخلوي',cyto:'السيتوبلازم',nuc:'النواة',vac:'الفجوة العصارية',wall:'الجدار الخلوي',chl:'البلاستيدات الخضراء',mito:'الميتوكندريا'};
function cellScene(keys=[],caption=''){
 const on=key=>keys.includes(key);const part=(key,body)=>f(on(key),body,'cellpart');
 // Names remain readable throughout. Active structures occupy distinct groups,
 // so the guide points to a structure rather than the gap between two cells.
 let g=f(on('overview'),rect(322,10,258,36,'#f6f8f5',on('overview')?C.gold:C.line,8)+text(451,28,'خلية نباتية',20,true))
       +f(on('overview'),rect(20,10,258,36,'#f6f8f5',on('overview')?C.gold:C.line,8)+text(149,28,'خلية حيوانية',20,true));
 g+=part('wall',rect(337,59,228,210,'none','#568450',26,10));
 // Liquid cytoplasm is a softly colored area; the wall and membrane are outlines.
 g+=part('cyto',rect(350,72,202,184,'#e4edc2','#e4edc2',17,1))
   +part('cyto',ell(149,164,111,98,'#e4edc2','#e4edc2',1));
 g+=part('mem',rect(349,71,204,186,'none','#378d79',18,4))
   +part('mem',ell(149,164,111,98,'none','#378d79',4));
 g+=part('vac',rect(394,89,115,137,'#a6d9ec','#5096ad',31,2))
   +part('vac',ell(199,116,14,11,'#a6d9ec','#5096ad',2)+ell(88,216,11,9,'#a6d9ec','#5096ad',2));
 g+=part('nuc',ell(371,168,21,27,C.purple,'#6b4f93',2)+circle(371,168,7,'#684e94'))
   +part('nuc',ell(150,161,31,34,C.purple,'#6b4f93',2)+circle(150,161,10,'#684e94'));
 g+=part('chl',chloroplast(374,94,-20)+chloroplast(531,105,38)+chloroplast(534,162,-32)+chloroplast(432,240,0)+chloroplast(374,228,24));
 g+=part('mito',mito(530,219,-20)+mito(478,241,12))
   +part('mito',mito(88,104,27)+mito(222,175,-24)+mito(159,239,0));
 if(caption)g+=f(true,banner(caption,287));
 return svg('مقارنة نموذج الخلية النباتية والحيوانية'+(caption?' — '+caption:''),g+note(),348);
}
function organization(){
 const vals=[['خلية عضلية',`<g transform="translate(0 0)">${ell(0,0,34,13,C.purple,'#6b4f93')}${circle(0,0,4,'#6b4f93')}</g>`],
 ['نسيج عضلي',[-20,0,20].map(y=>ell(0,y,34,7,C.purple,'#6b4f93',1.5)).join('')],
 ['عضو: القلب',path('M0 -15C-25 -46 -49 -13 0 33C49 -13 25 -46 0 -15Z','#a34e4a','#e69585',2)],
 ['جهاز الدوران',path('M0 -12C-15 -30 -31 -9 0 17C31 -9 15 -30 0 -12Z','#a34e4a','#e69585',2)+path('M0 -13V-38M0 -28Q-32 -27 -37 -3M0 -28Q32 -27 37 -3M0 15V43M0 31Q-29 29 -35 9M0 31Q29 29 35 9','#a34e4a','none',3)]];
 let g='';
 vals.forEach(([label,body],i)=>{const x=448-146*i;g+=card(x,73,135,161,true,label,`<g transform="translate(${x+67.5} 139)">${body}</g>`);if(i<3)g+=f(false,arrow(x-2,151,x-9,151))});
 return svg('مستويات التنظيم: خلية عضلية ثم نسيج عضلي ثم القلب ثم جهاز الدوران',g+f(false,text(300,268,'من الجزء الأصغر إلى الأكبر',20,true))+note(),348);
}
const cells=[
 step('ما الخلية؟','الخلية أصغر وحدة في بناء المخلوق الحي.','تتكوّن المخلوقات الحية من خلية واحدة أو خلايا عديدة.','ميّز النموذج النباتي عن الحيواني من شكلهما وأسمائهما.','أصغر وحدة في بناء المخلوق الحي',[0,1],()=>cellScene(['overview'],'نموذجان لخليتين')),
 step('الغشاء الخلوي','ينظّم الغشاء الخلوي مرور المواد إلى الخلية ومنها.','يوجد الغشاء في الخليتين.','تتبّع الخط الأخضر المحيط بمحتويات كل خلية.','مرور المواد إلى الخلية ومنها',[0,1],()=>cellScene(['mem'],'الغشاء الخلوي')),
 step('السيتوبلازم','السيتوبلازم مادة شبه سائلة توجد فيها أجزاء الخلية الداخلية.','لا تخلط بين السيتوبلازم والفجوة العصارية.','لاحظ المساحة الواقعة داخل الغشاء وحول الأجزاء الداخلية.','مادة شبه سائلة',[0,1],()=>cellScene(['cyto'],'السيتوبلازم')),
 step('النواة','تتحكّم النواة في أنشطة الخلية.','توجد النواة في النموذجين المعروضين.','ابحث عن التركيب البنفسجي في الخليتين واربطه بوظيفته.','تتحكّم النواة في أنشطة الخلية',[0,1],()=>cellScene(['nuc'],'النواة')),
 step('الفجوة العصارية','تخزّن الفجوة العصارية الماء والغذاء والفضلات.','تظهر في النموذج النباتي فجوة عصارية كبيرة.','قارن الفجوة الكبيرة في النبات بالفجوات الأصغر في الحيوان.','الماء والغذاء والفضلات',[0,1],()=>cellScene(['vac'],'الفجوة العصارية')),
 step('الجدار الخلوي','يدعم الجدار الخلوي الخلية النباتية ويحميها.','الجدار خارج الغشاء، ولا يوجد في الخلية الحيوانية.','تتبّع الحد الخارجي السميك في الخلية النباتية، ولاحظ أنه مختلف عن الغشاء.','يدعم الجدار الخلوي الخلية النباتية ويحميها',[0],()=>cellScene(['wall'],'الجدار الخلوي')),
 step('البلاستيدات الخضراء','تحتوي البلاستيدات الخضراء على الكلوروفيل، وتساعد النبات على صنع غذائه باستعمال ضوء الشمس.','توجد في خلايا النبات الخضراء، ولا توجد في الخلية الحيوانية.','لاحظ التراكيب البيضاوية الخضراء في النموذج النباتي.','صنع غذائه باستعمال ضوء الشمس',[0],()=>cellScene(['chl'],'البلاستيدات الخضراء')),
 step('الميتوكندريا','تساعد الميتوكندريا الخلية على الحصول على الطاقة من الغذاء.','توجد في النموذجين النباتي والحيواني.','لاحظ التراكيب البرتقالية ذات الطيّات في الخليتين.','الحصول على الطاقة من الغذاء',[0,1],()=>cellScene(['mito'],'الميتوكندريا')),
 step('أوجه الشبه','تشترك الخليتان المعروضتان في الغشاء والنواة والسيتوبلازم والميتوكندريا والفجوات.','اللون نفسه يميّز الجزء المشترك في النموذجين.','طابق الغشاء والنواة في الخليتين، ثم لاحظ بقية الأجزاء المشتركة.',['الغشاء والنواة','السيتوبلازم','الميتوكندريا والفجوات'],[2,3,6,7],()=>cellScene(['cyto','mem','nuc','vac','mito'],'الأجزاء المشتركة في النموذجين')),
 step('أوجه الاختلاف','تتميز الخلية النباتية في النموذج بالجدار الخلوي والبلاستيدات الخضراء.','الغشاء الخلوي ليس جدارًا خلويًا.','حدّد التركيبين اللذين يظهران في النبات ولا يظهران في الحيوان.',['بالجدار الخلوي','والبلاستيدات الخضراء'],[0,1],()=>cellScene(['wall','chl'],'الجدار الخلوي والبلاستيدات الخضراء')),
 step('مستويات التنظيم','خلايا متشابهة تتعاون لتكوّن نسيجًا، وأنسجة تكوّن عضوًا، وأعضاء تعمل معًا في جهاز.','مثال: خلية عضلية، نسيج عضلي، قلب، جهاز الدوران.','تتبّع المثال من اليمين إلى اليسار، بدءًا بالخلية وانتهاءً بالجهاز.',['نسيجًا','عضوًا','جهاز'],[0,1,2,3],organization)
];

// KINGDOMS — genuine, independently licensed photographs and micrographs.
const kingdomNames=['البكتيريا','البكتيريا البدائية','الطلائعيات','الفطريات','النباتات','الحيوانات'];
const kingdomExamples=['الإشريكية القولونية','مولِّدة للميثان','الأميبا','عيش الغراب','دوّار الشمس','الأرنب'];
const kingdomPhotos=['bacteria','archaea','protist','fungi','plant','animal'];
const photoCredits=new URL('./science-photo-credits.html',import.meta.url).href;
function kingdomScene(stage){
 const active=[[0,1,2,3,4,5],[4,5],[3],[0,1,2],[]][stage];
 const traits=stage===1?{4:'يصنع غذاءه بالضوء',5:'غذاؤه من مخلوقات أخرى'}:stage===2?{3:'غذاؤه من مواد في بيئته'}:stage===3?{0:'بلا نواة محاطة بغشاء',1:'بلا نواة محاطة بغشاء',2:'نواة محاطة بغشاء'}:{};
 let g='';const h=156;
 kingdomNames.forEach((name,i)=>{
  const x=11+(2-i%3)*195,y=8+Math.floor(i/3)*164,hot=active.includes(i),trait=traits[i]||'';
  const box=rect(x,y,188,h,hot?C.cream:'#f6f8f5',hot?C.gold:C.line,9);
  const url=new URL('./science-photos/'+kingdomPhotos[i]+'.webp',import.meta.url).href;
  const photo=`<image class="qvl-kingdom-photo" data-kingdom-photo="${kingdomPhotos[i]}" x="${x+8}" y="${y+7}" width="172" height="89" preserveAspectRatio="xMidYMid meet" href="${esc(url)}"><title>${esc(kingdomExamples[i])}</title></image>`;
  g+=f(hot,box+photo+text(x+94,y+110,name,i===1?16:18,true)+text(x+94,y+132,kingdomExamples[i],13,false)+text(x+94,y+149,trait,12,true));
 });
 if(stage===4)g+=f(true,banner('عدد الخلايا • النواة • طريقة التغذّي',332));
 else g+=f(false,text(300,348,'صور حقيقية — ليست على مقياس واحد',15,true));
 g+=`<a href="${esc(photoCredits)}" target="_blank" rel="noopener noreferrer" aria-label="مصادر الصور وتراخيصها"><text x="300" y="380" text-anchor="middle" font-size="13" fill="#23776e" text-decoration="underline">مصادر الصور وتراخيصها</text></a>`;
 return svg('ممالك المخلوقات الحية — صور حقيقية وأمثلة وصفات للتصنيف',g,392);
}
const kingdoms=[
 step('ست ممالك','يصنّف الكتاب المخلوقات الحية في ست ممالك بحسب صفاتها.','المملكة مجموعة كبيرة من المخلوقات تشترك في صفات أساسية.','لاحظ الصور الحقيقية، واقرأ اسم كل مملكة والمثال عليها.','ست ممالك',[0,1,2,3,4,5],()=>kingdomScene(0)),
 step('النباتات والحيوانات','يصنع كثير من النباتات غذاءه باستعمال الضوء. أمّا الحيوانات فتحصل على غذائها من مخلوقات أخرى.','طريقة الحصول على الغذاء إحدى صفات التصنيف.','قارن طريقة الحصول على الغذاء في البطاقتين الملوّنتين.',['باستعمال الضوء','غذائها من مخلوقات أخرى'],[0,1],()=>kingdomScene(1)),
 step('الفطريات','المشروم فطر، ويحصل على غذائه من مواد في بيئته.','لا يصنع المشروم غذاءه كما يفعل النبات الأخضر.','لاحظ المشروم وحدّد الصفة التي تميّزه عن النبات الأخضر.','يحصل على غذائه من مواد في بيئته',[0],()=>kingdomScene(2)),
 step('مخلوقات مجهرية','البكتيريا والبكتيريا البدائية بلا نواة محاطة بغشاء، بخلاف الطلائعيات.','قد تكون المخلوقات في ممالك مختلفة وحيدة الخلية، ولا يكفي شكل الصورة وحده للتصنيف.','قارن الصور المجهرية الثلاث وصفاتها المكتوبة؛ في الأميبا نواة محاطة بغشاء.',['بلا نواة محاطة بغشاء','الطلائعيات'],[0,1,2],()=>kingdomScene(3)),
 step('نقارن عدة صفات','لا تكفي صفة واحدة لتصنيف جميع المخلوقات.','قد يشترك مخلوقان في عدد الخلايا ويختلفان في صفات أخرى.','حدّد ثلاث صفات يمكن أن تساعدك في التصنيف.','لا تكفي صفة واحدة',[0],()=>kingdomScene(4))
];

// MIXTURES — observable cups and a deliberately simplified particle model.
// Blue circles: water. Orange + and purple −: the two ions of dissolved salt.
const waterDots=(x,y,w,h)=>Array.from({length:24},(_,i)=>circle(x+16+(i%6)*(w-32)/5,y+12+Math.floor(i/6)*(h-24)/3,4,'#73b7cf')).join('');
function cup(x,y,w,h,water=true){return path(`M${x} ${y}L${x+8} ${y+h-12}Q${x+8} ${y+h} ${x+21} ${y+h}H${x+w-21}Q${x+w-8} ${y+h} ${x+w-8} ${y+h-12}L${x+w} ${y}`,'#5e95a5','none',2.8)+(water?path(`M${x+5} ${y+28}H${x+w-5}L${x+w-12} ${y+h-13}Q${x+w-12} ${y+h-5} ${x+w-23} ${y+h-5}H${x+23}Q${x+12} ${y+h-5} ${x+12} ${y+h-13}Z`,'#a6d0df','#d5eef5',1.5):'')}
const ion=(x,y,positive,anim=null)=>{
 const body=circle(x,y,9,positive?C.positive:C.negative,positive?'#9a682d':'#6f5297',1.4)+text(x,y+.5,positive?'+':'−',13,true);
 return anim?`<g class="qvl-science-particle" style="--from-x:${anim[0]}px;--from-y:${anim[1]}px;--delay:${anim[2]}ms">${body}</g>`:`<g>${body}</g>`;
};
const crystal=(x,y,cols=4,rows=2)=>Array.from({length:cols*rows},(_,i)=>ion(x+(i%cols)*19,y+Math.floor(i/cols)*19,((i%cols)+Math.floor(i/cols))%2===0)).join('');
const legend=()=>f(false,circle(464,338,5,'#73b7cf')+text(408,338,'الماء',13)+ion(320,338,true)+text(267,338,'أيون موجب',13)+ion(164,338,false)+text(106,338,'أيون سالب',13),'qvl-science-legend');
function mixtureTypes(){
 const sand=Array.from({length:20},(_,i)=>circle(67+(i%10)*17,211+Math.floor(i/10)*9,4,'#a68d64')).join('');
 const right=card(310,20,275,263,true,'مخلوط متجانس',cup(352,48,190,185)+text(447,242,'ملح مذاب في الماء',17,true));
 const left=card(15,20,275,263,true,'مخلوط غير متجانس',cup(53,48,190,185)+sand+text(152,242,'رمل وماء',17,true));
 return svg('مقارنة مخلوط متجانس وغير متجانس',right+left+f(false,text(300,310,'هل تتوزّع المكوّنات بانتظام؟',17,true)),340);
}
function ingredients(){
 return svg('الماء مذيب والملح مذاب',
  f(true,cup(353,49,212,211)+text(459,284,'الماء: المذيب',22,true)+rect(340,271,236,31,'none',C.gold,7))
  +f(true,ell(145,224,106,38,'#e3e3dc','#9aaba5',2)+crystal(114,200,4,2)+text(145,284,'الملح: المذاب',22,true)+rect(27,271,236,31,'none',C.gold,7))
  +note('نموذج جسيمي مبسّط للملح، غير مقيَّس',330),344);
}
const finalIons=[[154,100],[246,85],[342,129],[443,89],[196,191],[288,238],[411,209],[474,166]];
function dissolution(stage){
 const x=99,y=35,w=402,h=240;
 let g=f(false,cup(x,y,w,h)+waterDots(x+16,y+40,w-32,h-64));
 const clustered=finalIons.map((_,i)=>[271+(i%4)*19,226+Math.floor(i/4)*19]);
 if(stage===0){g+=f(true,crystal(271,226))+f(true,banner('جسيمات الملح متجمّعة',285))}
 else{
  const ions=finalIons.map(([fx,fy],i)=>ion(fx,fy,((i%4)+Math.floor(i/4))%2===0,stage===1?[clustered[i][0]-fx,clustered[i][1]-fy,i*75]:null)).join('');
  g+=f(true,ions);
  if(stage===1)g+=f(true,banner('تتفكّك البلورة وتنتشر الأيونات',285));
  else g+=f(true,banner('أيونات موزّعة بانتظام: محلول متجانس',285));
 }
 return svg(['قبل الذوبان: الأيونات في البلورة','الذوبان: تنتشر الأيونات في الماء','محلول متجانس: أيونات موزعة بانتظام'][stage],g+legend(),354);
}
function saturation(){
 const make=(x,extra)=>{let g=cup(x,43,236,208)+waterDots(x+14,82,208,136);
  for(let i=0;i<12;i++)g+=ion(x+31+(i%4)*57,92+Math.floor(i/4)*48,((i%4)+Math.floor(i/4))%2===0);
  if(extra)g+=crystal(x+89,213,4,2);return g};
 // Equal water and temperature; both are saturated with the same amount dissolved;
 // the left has additional salt remaining as solid.
 return svg('الذوبانية: محلول مشبع وكمية زائدة غير ذائبة',
  f(false,text(300,20,'مقدار الماء ودرجة الحرارة متماثلان',18,true)+make(329,false)+text(447,281,'محلول مشبع',19,true))
  +f(false,make(35,false)+text(153,281,'محلول مشبع',19,true))
  +f(true,crystal(35+89,213,4,2)+rect(38,296,230,35,C.cream,C.gold,8)+text(153,313,'ملح زائد غير ذائب',18,true))
  +f(false,text(447,313,'لا توجد كمية زائدة',15))+note('نموذج جسيمي مبسّط',347),360);
}
function stirring(){
 // A qualitative time comparison, not a measured experiment. Equal particles,
 // temperatures and volumes; stirring changes distribution rate, not final amount.
 const model=(x,stir)=>{
  const time=stir?2400:5600;
  const sugars=Array.from({length:8},(_,i)=>{
   const fx=x+27+i%4*46,fy=118+Math.floor(i/4)*61;
   const startX=x+67+i%4*21,startY=217+Math.floor(i/4)*10;
   const fill=circle(fx,fy,5,'#d7a85a','#b48f50');
   return `<g class="qvl-stir-sugar" data-cup="${stir?'stirred':'still'}" style="--from-x:${startX-fx}px;--from-y:${startY-fy}px;--duration:${time}ms;--delay:${i*65}ms">${fill}</g>`;
  }).join('');
  const waves=stir?`<g class="qvl-stir-flow">${path(`M${x+27} 112q24 -16 49 -2t52 0t45 -2`,'#62aabf','none',2.4)}${path(`M${x+34} 168q56 27 122 -4`,'#62aabf','none',2.4)}${arrow(x+148,168,x+163,163)}</g>`:'';
  const spoon=stir?`<g transform="translate(${x+100} 165)"><g class="qvl-stir-spoon">${path('M34 -109L2 -11','#7e8e91','none',6)}${path('M34 -109L2 -11','#c7d0d1','none',2)}${ell(0,0,9,15,'#a7b5b8','#74888e',1.7)}</g></g>`:'';
  const done=`<g class="qvl-stir-done" style="--finish:${time+500}ms">${text(x+100,253,'اكتمل الذوبان',14,true,'#23776e')}${path(`M${x+39} 253l4 4 8 -9`,'#23776e','none',2.6)}</g>`;
  return cup(x,58,200,180)+waterDots(x+14,96,172,116)+sugars+waves+spoon+done;
 };
 return svg('التحريك ومعدل الذوبان: تنتشر جسيمات السكر بسرعة أكبر مع التحريك، ويذوب في النهاية المقدار نفسه في الكوبين',
  f(false,text(300,21,'مقدار السكر والماء ودرجة الحرارة متماثلة',18,true))
  +card(315,39,270,256,true,'مع التحريك: زمن أقل',model(350,true))
  +card(15,39,270,256,true,'دون تحريك: زمن أطول',model(50,false))
  +f(false,`<g class="qvl-stir-done" style="--finish:6100ms">${text(300,320,'ذاب المقدار نفسه في الكوبين',18,true)}</g>`)
  +note('محاكاة توضيحية للسرعة النسبية، لا قياس زمني فعلي',345),360);
}
const mixtures=[
 step('نوعا المخاليط','تتوزّع مكوّنات المخلوط المتجانس بانتظام، بخلاف المخلوط غير المتجانس.','ماء الملح الذائب متجانس، بينما الماء والرمل المستقر غير متجانس.','قارن ما تراه في الكوبين، وحدّد أين تتوزّع المكوّنات بانتظام.',['المخلوط المتجانس','المخلوط غير المتجانس'],[0,1],mixtureTypes),
 step('المذيب والمذاب','في محلول الماء والملح، الماء مذيب والملح مذاب.','المذاب هو المادة التي تذوب، والمذيب هو الوسط الذي تذوب فيه.','حدّد المادتين قبل خلطهما، وسمِّ وظيفة كل منهما.',['الماء مذيب','الملح مذاب'],[0,1],ingredients),
 step('قبل الذوبان','توجد أيونات الملح متجمّعة في البلورة قبل الذوبان.','الرمزان الموجب والسالب يمثّلان شحنتي الأيونين.','لاحظ ترتيب جسيمات البلورة في أسفل الكوب.','أيونات الملح متجمّعة في البلورة',[0],()=>dissolution(0)),
 step('كيف يذوب الملح؟','تجذب أطراف جزيئات الماء القطبية أيونات الملح، فتنفصل الأيونات وتنتشر في الماء.','المذاب لم يختفِ؛ بل انتشرت أيوناته في المذيب.','راقب حركة الأيونات عند انفصالها من البلورة وانتشارها.','فتنفصل الأيونات وتنتشر في الماء',[0,1],()=>dissolution(1)),
 step('محلول متجانس','توزّع الأيونات بانتظام يفسّر تجانس المحلول.','لا يلزم أن نرى المذاب بالعين حتى يكون موجودًا في المخلوط.','قارن مواضع الأيونات الآن بمواضعها قبل الذوبان.','توزّع الأيونات بانتظام',['0:0','0:7',1],()=>dissolution(2)),
 step('الذوبانية والتشبّع','الذوبانية أقصى كمية من المذاب تذوب في مقدار معيّن من المذيب عند درجة حرارة محددة.','إذا بلغ المحلول حد الذوبانية فهو مشبع؛ وقد يبقى المذاب الزائد دون ذوبان.','قارن الكوبين عند المقدار نفسه من الماء والحرارة، ولاحظ الملح الزائد في القاع.','أقصى كمية من المذاب تذوب',[0],saturation),
 step('التحريك ومعدل الذوبان','التحريك يزيد معدل الذوبان عادةً، لكنه لا يغيّر الذوبانية عند ثبات درجة الحرارة.','لقِياس الذوبانية نختبر أقصى كمية تذوب عند درجة حرارة معينة، لا الزمن فقط.','راقب الملعقة وحركة الجسيمات؛ أيّ الكوبين يكتمل فيه الذوبان أولًا؟',['معدل الذوبان','الذوبانية'],[0,1],stirring)
];

const science={
 'timss4science|1-1':{data:cells,goal:'تعرّف أجزاء الخلية النباتية والحيوانية ووظائفها، وقارن بينهما، ورتّب مستويات التنظيم في المخلوق الحي',question:q('أي تركيب يميّز الخلية النباتية في النموذج المعروض؟',['النواة','الجدار الخلوي','الغشاء الخلوي'],1,'الجدار الخلوي يدعم الخلية النباتية ويحميها، ولا يوجد في الخلية الحيوانية.',()=>cellScene())},
 'timss4science|1-2':{data:kingdoms,goal:'صنّف أمثلة من المخلوقات الحية ضمن الممالك الست باستعمال أكثر من صفة',question:q('لماذا لا يكفي عدد الخلايا وحده لتصنيف مخلوق حي مجهري؟',['لأن بعض المخلوقات وحيدة الخلية تنتمي إلى ممالك مختلفة','لأن كل المخلوقات وحيدة الخلية من المملكة نفسها','لأن جميع المخلوقات المجهرية بلا نواة'],0,'قد تكون بعض الطلائعيات وحيدة الخلية ولها نواة، بينما لا توجد نواة محاطة بغشاء في البكتيريا. لذلك نقارن أكثر من صفة.')},
 'timss8science|1-1':{data:mixtures,goal:'ميّز بين أنواع المخاليط والمذيب والمذاب، وفسّر الذوبان والتشبّع، وفرّق بين معدل الذوبان والذوبانية',question:q('ذاب المقدار نفسه من السكر في كوبين متساويين في الحرارة وكمية الماء، واستغرق الكوب المحرّك زمنًا أقل. ماذا نستنتج؟',['زاد معدل الذوبان بالتحريك','زادت الذوبانية بالضرورة','اختفى السكر من الكوب'],0,'انخفض الزمن اللازم لذوبان المقدار نفسه، فزاد معدل الذوبان. لم تختبر التجربة أقصى كمية يمكن أن تذوب.')}
};
export const scienceLessons=Object.freeze(Object.fromEntries(Object.entries(science).map(([key,{data,question}])=>[key,{steps:data.map(s=>[s.title,s.description,s.tip]),visual:i=>data[i].visual(),question,mascot:'experiment.webp'}])));
export const scienceFocusCopy=Object.freeze(Object.fromEntries(Object.entries(science).map(([key,{data}])=>[key,data.map(s=>s.highlight)])));
export const scienceGuide=Object.freeze(Object.fromEntries(Object.entries(science).map(([key,{data,goal}])=>[key,{goal,cues:data.map(s=>s.cue),targets:data.map(s=>s.targets)}])));
