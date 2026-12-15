// Original science models and documented genuine photographs. No external media
// load is necessary when learning; attribution links are provided separately.
const C={ink:'#153f45',gold:'#b38a43',hot:'#f4dfa9',cream:'#fff8e7',line:'#9ab7ad',gray:'#f6f9f5',green:'#23776e',blue:'#83bdd4'};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=(x,y,v,size=20,bold=false,fill=C.ink)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" direction="rtl" unicode-bidi="embed" fill="${fill}" font-size="${size}" font-weight="${bold?700:500}">${esc(v)}</text>`;
const rect=(x,y,w,h,fill=C.gray,stroke=C.line,rx=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const line=(x,y,X,Y,stroke=C.green,w=2)=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
const path=(d,stroke,fill='none',w=2)=>`<path d="${d}" stroke="${stroke}" fill="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle=(x,y,r,fill,stroke=fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const focus=(hot,body)=>`<g data-qvl-focus="${hot?'active':'context'}">${body}</g>`;
const svg=(label,body,h=340)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const info=(x,y,w,h,v,hot,size=19)=>focus(hot,rect(x,y,w,h,hot?C.hot:C.cream,hot?C.gold:C.line)+tx(x+w/2,y+h/2,v,size,true));
const url=n=>new URL('./science-photos/'+n+'.webp',import.meta.url).href;
const credits=(y)=>`<a href="${esc(new URL('./science-photo-credits.html',import.meta.url).href)}" target="_blank" rel="noopener noreferrer"><text x="300" y="${y}" text-anchor="middle" font-size="14" fill="#23776e" text-decoration="underline">مصادر الصور وتراخيصها</text></a>`;
const photo=(n,x,y,w,h,label)=>`<image class="qvl-kingdom-photo" x="${x}" y="${y}" width="${w}" height="${h}" href="${esc(url(n))}" preserveAspectRatio="xMidYMid meet"><title>${esc(label)}</title></image>`;
function photoCard(n,label,trait,x,y,w,h,hot){
 return focus(hot,rect(x,y,w,h,hot?C.cream:C.gray,hot?C.gold:C.line,10)+photo(n,x+7,y+7,w-14,h-63,label)+tx(x+w/2,y+h-43,label,21,true)+tx(x+w/2,y+h-18,trait,16,true));
}
// Root and stem transport are shown as a schematic next to the actual photo;
// animated arrows show direction of water movement, not flow speed.
function plantParts(stage){
 const hot=stage===0?'root':stage===1?'stem':'leaf',active=v=>v===hot;
 let b=focus(false,rect(12,12,260,286,C.gray,C.line)+tx(142,28,'صورة حقيقية',18,true)+photo(stage===0?'roots':stage===1?'seedling':'plant',22,48,240,207,'نبات دوار الشمس')+tx(142,277,stage===0?'جذور دوّار الشمس':stage===1?'بادرة دوّار الشمس':'دوّار الشمس',19,true));
 b+=focus(false,rect(285,12,302,286,C.cream,C.line)+tx(436,29,'نموذج يوضح الأجزاء',18,true)+rect(302,210,267,70,'#d9bb95','#a58a68',5));
 b+=focus(active('root'),path('M430 209 Q414 238 394 264 M430 209 Q429 239 446 268 M430 225 Q454 236 481 252 M415 233 Q392 239 374 250','#8e6944','none',6)+tx(505,265,'الجذور',17,true));
 b+=focus(active('stem'),path('M430 210 Q432 153 428 85','#397d4a','none',12)+tx(510,176,'الساق',18,true));
 b+=focus(active('leaf'),path('M428 107 Q392 63 347 83 Q353 124 428 130Z','#39834f','#8fbd6d',2)+path('M431 145 Q463 94 516 107 Q512 149 431 167Z','#39834f','#8fbd6d',2)+tx(503,85,'الأوراق',18,true));
 if(stage===0||stage===1){
  const d=stage===0?'M383 260 Q410 249 430 210':'M430 206 L430 110';
  b+=focus(true,`<path class="qvl-water-flow" d="${d}" stroke="#1677a0" stroke-width="5" fill="none" stroke-dasharray="8 7" stroke-linecap="round"/>`+(stage===0?path('M422 222L430 210L434 225','#1677a0','none',3):path('M423 123L430 110L437 123','#1677a0','none',3)));
  b+=info(292,309,280,43,stage===0?'امتصاص الماء':'نقل الماء إلى الأوراق',true,18);
 }else{
  b+=focus(true,circle(543,52,18,'#efc862','#c49c34')+line(528,65,503,96,'#c49c34',3)+path('M502 84 L503 96 L515 92','#c49c34','none',3));
  b+=info(292,309,280,43,'الضوء والماء وثاني أكسيد الكربون',true,15);
 }
 b+=credits(370);return svg('أجزاء النبات ووظائفها بالصورة والنموذج',b,384)
}
function plantGroups(stage){
 const entries=[['plant','دوّار الشمس','وعائي؛ يتكاثر بالبذور'],['fern','السرخس','وعائي؛ يتكاثر بالأبواغ'],['moss','الحزازيات','لاوعائية؛ تتكاثر بالأبواغ']];
 let b='';entries.forEach(([n,label,trait],i)=>b+=photoCard(n,label,trait,13+(2-i)*194,18,188,230,stage===0?i<2:i===2));
 b+=info(43,264,514,46,stage===0?'نباتات وعائية ولها أوعية نقل':'الحزازيات ليس لها أوعية نقل',true,21)+credits(333);
 return svg('صور حقيقية لمجموعات النباتات',b,346)
}
function animals(stage){
 const entries=[['fish','سمكة','فقارية'],['jellyfish','قنديل البحر','لافقاري'],['sparrow','عصفور','فقاري؛ له ريش'],['bat','خفاش','فقاري؛ ثديي']];
 let b='';entries.forEach(([n,label,trait],i)=>{let hot=stage===0?i<2:stage===1?i===0:stage===2?i===1:stage===3?i>=2:i===0||i===2||i===3;
  b+=photoCard(n,label,stage===0&&i<2?'يعيش في الماء':trait,18+(1-i%2)*287,10+Math.floor(i/2)*214,277,205,hot)
 });b+=info(44,440,512,43,['التشابه في البيئة ليس دليلًا كافيًا','السمكة لها عمود فقري','قنديل البحر لا عمود فقري له','كلاهما يطير؛ يختلفان في صفات أخرى','العمود الفقري معيار التصنيف'][stage],true,21)+credits(507);
 return svg('صور حقيقية لحيوانات فقارية ولافقارية',b,520)
}
const phColors=['#c6453f','#db6c48','#e78a47','#edb857','#efcb60','#e9dc77','#b9cf7b','#75bc8b','#6faeb5','#649ace','#6282c7','#796fba','#9064ad','#98549d','#834689'];
function phScale(stage){
 const xs=i=>30+i*36;let b=focus(false,tx(300,22,'تدرّج الرقم الهيدروجيني (pH)',22,true));
 for(let i=0;i<=14;i++){const hot=stage===0||stage===1&&i===3||stage===2&&i===7||stage===3&&i===10;b+=focus(hot,rect(xs(i),85,34,65,phColors[i],'#5a6d6b',3)+tx(xs(i)+17,167,String(i).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),16,true))}
 b+=focus(stage===0||stage===1,line(31,198,280,198,'#bd5940',3)+tx(155,221,'حمضي: أقل من ٧',19,true));
 b+=focus(stage===0||stage===2,line(283,198,315,198,'#478b66',3)+tx(300,250,'متعادل',18,true));
 b+=focus(stage===0||stage===3,line(318,198,568,198,'#7364b0',3)+tx(443,221,'قاعدي: أكبر من ٧',19,true));
 if(stage>0){const v=[0,3,7,10][stage],x=xs(v)+17;b+=focus(true,path(`M${x-8} 66L${x} 80L${x+8} 66`,C.gold,C.hot,3));}
 return svg('مقياس الرقم الهيدروجيني وتصنيف العينات',b,275)
}
function litmus(kind){
 // Move the paper into the liquid before revealing its changed immersed tip.
 const blue='#427cba',red='#c94c4b',isBase=kind==='base',isNeutral=kind==='neutral';
 const initial=isBase?red:blue,final=isBase?blue:red;
 const before=isBase?'حمراء':'زرقاء',after=isBase?'الأزرق':'الأحمر';
 const sample=isNeutral?'متعادل':isBase?'قاعدي':'حمضي';
 const cup=rect(335,95,220,162,'#fcfdf9','#82a4a1',15)+rect(345,150,200,96,'#d7ebf1','#b2d3dc',10);
 const strip=(x,y,h,color)=>rect(x,y,38,h,color,'#546b76',4);
 let b=focus(false,tx(445,25,'محلول '+sample,23,true)+cup);
 if(isNeutral){
  b+=focus(true,strip(88,75,125,blue)+strip(174,75,125,red)+tx(150,260,'ورقتان قبل الغمر',19,true));
  b+=focus(true,`<g class="qvl-litmus-dip">${strip(391,110,90,blue)}${strip(461,110,90,red)}</g>`+tx(445,280,'لا يتغيّر اللونان',20,true));
  b+=info(32,302,536,44,'لا يغيّر المحلول المتعادل لون الورقتين',true,20);
 }else{
  b+=focus(true,strip(130,75,135,initial)+tx(150,260,'ورقة '+before+' قبل الغمر',19,true));
  b+=focus(true,`<g class="qvl-litmus-dip">${strip(426,110,90,initial)}<rect class="qvl-litmus-change ${isBase?'qvl-litmus-blue':'qvl-litmus-red'}" x="427" y="150" width="36" height="49" rx="3" fill="${final}"/></g>`+tx(445,280,'تتحول إلى '+after,20,true));
  b+=info(32,302,536,44,isBase?'تغيّر الأحمر إلى الأزرق يدل على قاعدة':'تغيّر الأزرق إلى الأحمر يدل على حمض',true,21);
 }
 return svg('محاكاة لنتيجة كاشف تبّاع الشمس في محلول '+sample,b,358)
}
function neutral(){
 let b=info(332,38,228,77,'محلول حمضي',true,24)+info(40,38,228,77,'محلول قاعدي',true,24)+focus(false,tx(300,77,'+',28,true)+path('M300 125L300 180 M288 164L300 180L312 164',C.green,'none',4));
 b+=info(87,195,426,58,'ماء وملح (في مثال التعادل)',true,23);
 return svg('نموذج مبسط لتفاعل التعادل',b,270)
}
const s=(title,desc,tip,cue,phrase,visual)=>({title,desc,tip,cue,phrase,visual});
const q=(prompt,choices,correct,explanation)=>({prompt,choices,correct,explanation});
const lessons={},guide={},copy={};
function add(key,goal,steps,question){
 lessons[key]={steps:steps.map(x=>[x.title,x.desc,x.tip]),visual:i=>steps[i].visual(),question,mascot:'experiment.webp'};
 guide[key]={goal,cues:steps.map(x=>x.cue),targets:steps.map(x=>Array.from({length:Math.min(3,(x.visual().match(/data-qvl-focus="active"/g)||[]).length)},(_,i)=>i))};
 copy[key]=steps.map(x=>x.phrase)
}
add('timss4science|2-1','تعرّف أجزاء النبات ووظائفها، وقارن بين النباتات الوعائية واللاوعائية وطرق التكاثر',[
 s('الجذور','الجذر يثبّت النبات في التربة ويمتص الماء والأملاح','الصورة الحقيقية والنموذج يوضحان الجذور','لاحظ الجذور الحقيقية، ثم تتبّع سهم الماء في النموذج.','يمتص الماء والأملاح',()=>plantParts(0)),
 s('الساق','تدعم الساق النبات وتنقل الماء والمواد بين أجزائه','يتحرك الماء من الجذور نحو الأوراق','تتبّع حركة سهم الماء على الساق.','تنقل الماء والمواد',()=>plantParts(1)),
 s('الأوراق','تستخدم الأوراق الخضراء الضوء والماء وثاني أكسيد الكربون لصنع الغذاء','الرسم يوضح عملية لا نراها مباشرة','لاحظ اتجاه الضوء إلى الورقة وحدّد وظيفتها.','لصنع الغذاء',()=>plantParts(2)),
 s('النباتات الوعائية','دوّار الشمس والسرخس وعائيان؛ للأول بذور وللثاني أبواغ','وجود أوعية النقل لا يعني أن النبات يتكاثر بالبذور','قارن الصورتين الملوّنتين وطريقة تكاثر كل نبات.','للأول بذور وللثاني أبواغ',()=>plantGroups(0)),
 s('النباتات اللاوعائية','الحزازيات نباتات لاوعائية؛ ليس لها أوعية نقل','تختلف عن دوّار الشمس والسرخس في البنية','لاحظ صورة الحزازيات وحدّد الصفة التي تميّزها.','ليس لها أوعية نقل',()=>plantGroups(1))
],q('أي جزء يثبّت النبات ويمتص الماء من التربة؟',['الزهرة','الجذر','الورقة'],1,'يمتد الجذر في التربة ويمتص الماء والأملاح'));
add('timss4science|2-2','صنّف الحيوانات إلى فقاريات ولافقاريات اعتمادًا على وجود العمود الفقري لا على البيئة وحدها',[
 s('أقارن حيوانين','تعيش السمكة وقنديل البحر في الماء، لكنهما ليسا من المجموعة نفسها','البيئة وحدها ليست صفة كافية للتصنيف','تأمّل صورتي الحيوانين اللذين يعيشان في الماء.','ليسا من المجموعة نفسها',()=>animals(0)),
 s('السمكة','للسمكة عمود فقري؛ فهي من الفقاريات','لا يمكن رؤية العمود الفقري من الصورة الخارجية وحدها','حدّد السمكة واقرأ صفة التصنيف المكتوبة.','عمود فقري',()=>animals(1)),
 s('قنديل البحر','قنديل البحر من اللاسعات ولا عمود فقري له','ينتمي إلى اللافقاريات','قارن صفة قنديل البحر بصفة السمكة.','لا عمود فقري له',()=>animals(2)),
 s('العصفور والخفاش','العصفور له ريش، والخفاش ثديي يرضع صغاره؛ وكلاهما فقاري','الطيران لا يكفي لتحديد مجموعة الحيوان','قارن الطيور والثدييات في الصورتين الملوّنتين.','وكلاهما فقاري',()=>animals(3)),
 s('معيار التصنيف','السمكة والعصفور والخفاش فقاريات، وقنديل البحر لافقاري','وجود العمود الفقري هو المعيار المستخدم','حدّد الحيوانات الفقارية واستبعد قنديل البحر.','فقاريات، وقنديل البحر لافقاري',()=>animals(4))
],q('أي الحيوانات الآتية لافقاري؟',['سمكة','خفاش','قنديل البحر'],2,'قنديل البحر ليس له عمود فقري'));
add('timss8science|1-2','صنّف المحاليل المائية من قراءة الرقم الهيدروجيني، وفسّر نتيجة الكاشف وفكرة التعادل',[
 s('اقرأ المقياس','الرقم الهيدروجيني يبيّن حمضية المحلول المائي أو قاعديته','في التصنيف المدرسي ٧ نقطة التعادل','تتبّع التدريج من ٠ إلى ١٤ وحدّد ٧.','حمضية المحلول المائي أو قاعديته',()=>phScale(0)),
 s('محلول حمضي','قراءة ٣ أصغر من ٧؛ تدل على محلول حمضي','القراءة في المجال الأقل من ٧','حدّد ٣ وقارن موقعها بالعدد ٧.','قراءة ٣ أصغر من ٧',()=>phScale(1)),
 s('محلول متعادل','قراءة ٧ تدل على محلول متعادل في التصنيف المدرسي','المتعادل يقع بين المجالين','حدّد القيمة ٧ في منتصف المقياس.','محلول متعادل',()=>phScale(2)),
 s('محلول قاعدي','قراءة ١٠ أكبر من ٧؛ تدل على محلول قاعدي','القيم الأعلى من ٧ في المجال القاعدي','حدّد ١٠ داخل المجال القاعدي.','قراءة ١٠ أكبر من ٧',()=>phScale(3)),
 s('الكاشف في محلول حمضي','تغيّر ورقة تبّاع الشمس الزرقاء إلى الأحمر يدل على محلول حمضي','هذه محاكاة؛ الحمض لا يغيّر لون الورقة الحمراء','راقب غمر الورقة الزرقاء وتغيّر لون الجزء المغمور.','الزرقاء إلى الأحمر',()=>litmus('acid')),
 s('الكاشف في محلول قاعدي','تغيّر ورقة تبّاع الشمس الحمراء إلى الأزرق يدل على محلول قاعدي','هذه محاكاة؛ القاعدة لا تغيّر لون الورقة الزرقاء','راقب غمر الورقة الحمراء وتغيّر لون الجزء المغمور.','الحمراء إلى الأزرق',()=>litmus('base')),
 s('الكاشف في محلول متعادل','في المحلول المتعادل لا يتغيّر لون ورقتي تبّاع الشمس الحمراء والزرقاء','اختبار الورقتين أفضل من اختبار لون واحد لا يتغيّر','راقب غمر الورقتين وقارن لونيهما قبل الغمر وبعده.','لا يتغيّر لون ورقتي',()=>litmus('neutral')),
 s('التعادل','عند تفاعل حمض وقاعدة ينتج في الأمثلة المدرسية ماء وملح','لا يعني خلط أي كميتين حصول التعادل التام دائمًا','تتبّع النموذج من المتفاعلات إلى النواتج.','ماء وملح',neutral)
],q('تحوّلت ورقة تبّاع الشمس الحمراء إلى زرقاء، فكيف تصنّف المحلول؟',['حمضي','متعادل','قاعدي'],2,'يحوّل المحلول القاعدي ورقة تبّاع الشمس الحمراء إلى زرقاء'));
guide['timss8science|1-2'].targets[0]=[15,16,17];
export const batchScience=Object.freeze(lessons);
export const batchScienceGuide=Object.freeze(guide);
export const batchScienceCopy=Object.freeze(copy);
