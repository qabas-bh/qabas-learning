// Additional, independently authored scenes for concepts in the approved lesson objectives.
// The same authored step supplies the goal/cue/focus and the actual scene.
const C={ink:'#153f45',gold:'#b38a43',hot:'#f4dfa9',cream:'#fff8e7',line:'#9ab7ad',teal:'#23776e',blue:'#83bdd4',red:'#c95846'};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=(x,y,v,s=21,b=true)=>`<text x="${x}" y="${y}" dominant-baseline="middle" text-anchor="middle" direction="rtl" unicode-bidi="embed" fill="${C.ink}" font-size="${s}" font-weight="${b?700:500}">${esc(v)}</text>`;
const terms=(y,items,size=24)=>{const widths=items.map(v=>Math.max(31,v.length*size*.57+16)),total=widths.reduce((a,b)=>a+b,0);let x=300+total/2;return items.map((v,i)=>{x-=widths[i];return t(x+widths[i]/2,y,v,size)}).join('')};
const r=(x,y,w,h,fill=C.cream,stroke=C.gold,rx=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const p=(d,stroke=C.teal,fill='none',w=3)=>`<path d="${d}" stroke="${stroke}" fill="${fill}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const f=(hot,b)=>`<g data-qvl-focus="${hot?'active':'context'}">${b}</g>`;
const svg=(label,b,foot)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 330" role="img" aria-label="${esc(label)}">${b}${f(false,r(20,281,560,42,'#fffdf4',C.line)+t(300,302,foot,18))}</svg>`;
const photo=(file,x,y,w,h,label)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" href="${esc(new URL('./science-photos/'+file+'.webp',import.meta.url).href)}"><title>${esc(label)}</title></image>`;
const credits=()=>`<a href="${esc(new URL('./science-photo-credits.html',import.meta.url).href)}" target="_blank" rel="noopener noreferrer"><text x="300" y="273" text-anchor="middle" font-size="12" fill="${C.teal}" text-decoration="underline">مصادر الصور وتراخيصها</text></a>`;
const arrow=(x,y,X,Y)=>{const a=Math.atan2(Y-y,X-x),n=10;return p(`M${x} ${y}L${X} ${Y}M${X-n*Math.cos(a-.6)} ${Y-n*Math.sin(a-.6)}L${X} ${Y}L${X-n*Math.cos(a+.6)} ${Y-n*Math.sin(a+.6)}`,C.teal)};
const note=(title,desc,tip,cue,phrase,scene)=>({title,desc,tip,cue,phrase,scene});
const cards=(items,foot)=>svg(foot,items.map(([name,sub,art],i)=>{let x=15+(2-i)*195;return f(true,r(x,36,180,224)+art(x+90)+t(x+90,207,name,20)+t(x+90,237,sub,16))}).join(''),foot);
function biome(){let b='';for(const [x,name,sub,img,amount] of [[310,'الصحراء','أمطار قليلة','camel',1],[20,'الغابة المطيرة','أمطار غزيرة','fern',5]]){b+=f(true,r(x,20,270,242)+photo(img,x+15,35,240,116,name)+t(x+135,173,name,22)+t(x+135,201,sub,18)+Array.from({length:5},(_,i)=>r(x+33+i*42,221,31,17,i<amount?C.blue:'#f6f5ee',C.line,4)).join(''))}return svg('مقارنة بيئتين من المناطق الحيوية',b+credits(),'الرسوم البيانية للأمطار نسبية وليست قياسات')}
function network(){const card=(n,x,y,label)=>f(true,r(x,y,147,112)+photo(n,x+9,y+5,129,75,label)+t(x+73,y+94,label,17));
 return svg('شبكة تربط سلسلتين غذائيتين',card('plant',435,78,'نبات')+card('grasshopper',226,78,'جرادة')+
 card('frog',18,13,'ضفدع')+card('sparrow',18,148,'عصفور')+
 f(true,arrow(431,134,377,134)+arrow(222,126,169,70)+arrow(222,146,169,202))+credits(),'الأسهم من الغذاء إلى المخلوق الذي يأكله')}
function pyramid(){return svg('هرم الطاقة',f(true,p('M205 182H395L467 259H133Z',C.gold,'#f4dfa9')+t(300,228,'المنتجات',21))+f(true,p('M248 109H352L395 175H205Z',C.gold,'#f8eabf')+t(300,145,'مستهلكات أولية',18))+f(true,p('M300 21L351 102H249Z',C.gold,'#fff2d4')+t(300,75,'ثانوية',17))+f(false,arrow(512,250,512,52)+t(544,152,'أقل',19)),'تقلّ الطاقة المتاحة في المستويات الأعلى')}
function wave(kind){if(kind==='reflection')return svg('ارتداد موجة عند حاجز',f(false,r(32,30,536,235,'#f3f8f6',C.line)+p('M300 42V254',C.ink,'none',6)+p('M80 151H300',C.line,'none',2)+t(447,143,'حاجز',23))+f(true,arrow(94,69,292,149)+arrow(292,156,94,236)+t(116,40,'موجة ساقطة',18)+t(116,255,'موجة منعكسة',18)),'الانعكاس: ارتداد الموجة عند سطح');
 if(kind==='refraction')return svg('انكسار موجة بين وسطين',f(false,r(32,25,536,123,'#eef6f7',C.line,0)+r(32,148,536,117,'#c9e0e8',C.line,0)+p('M300 38V255',C.line,'none',2)+t(492,56,'وسط أول',18)+t(492,235,'وسط ثانٍ',18))+f(true,arrow(112,40,300,148)+arrow(300,148,361,253)+t(111,226,'تغيّر الاتجاه',18)),'عند دخول وسط بسرعة مختلفة قد يتغير اتجاه الموجة');
 return svg('حيود موجة عند فتحة',f(false,p('M300 20V108 M300 158V267',C.ink,'none',9)+t(300,133,'فتحة',17))+f(true,[60,108,156,204,252].map(x=>p(`M${x} 56V210`,C.teal,'none',2)).join('')+[36,74,112,150,194].map(rad=>p(`M300 ${133-rad}A${rad} ${rad} 0 0 1 300 ${133+rad}`,C.teal,'none',2)).filter((_,i)=>i<3).join('')+arrow(12,133,48,133)+t(148,235,'موجات مستوية',18)+t(450,252,'انتشار بعد الفتحة',18)),'الحيود: انحناء الموجات حول الحواجز أو الفتحات')}
function muscle(){return cards([['هيكلية','إرادية غالبًا',x=>p(`M${x-60} 120Q${x} 56 ${x+60} 120Q${x} 184 ${x-60} 120Z`,C.red,'#edb3aa')+Array.from({length:6},(_,i)=>p(`M${x-42+i*16} 106v28`,C.red,'none',2)).join('')],['ملساء','لا إرادية',x=>[-30,0,30].map(y=>p(`M${x-59} ${120+y}Q${x} ${95+y} ${x+59} ${120+y}Q${x} ${145+y} ${x-59} ${120+y}Z`,C.red,'#edb3aa',2)).join('')],['قلبية','لا إرادية',x=>p(`M${x} 162C${x-117} 74 ${x-17} 49 ${x} 96C${x+17} 49 ${x+117} 74 ${x} 162Z`,C.red,'#edb3aa',2)]],'نماذج توضيحية لأشكال العضلات ووظائفها')}
function prism(total){let b='';const cell=(x,y,w,h,txt,hot)=>f(hot,r(x,y,w,h,hot?C.hot:C.cream,hot?C.gold:C.line,0)+t(x+w/2,y+h/2,txt,18));b+=cell(64,10,120,60,'١٨ سم²',total)+cell(64,70,120,80,'٢٤ سم²',!total)+cell(184,70,60,80,'١٢ سم²',!total)+cell(244,70,120,80,'٢٤ سم²',!total)+cell(364,70,60,80,'١٢ سم²',!total)+cell(244,150,120,60,'١٨ سم²',total);
 b+=f(true,r(75,225,450,45)+terms(247,total?['٧٢','+','٣٦','=','١٠٨ سم²']:['٢٤','+','١٢','+','٢٤','+','١٢','=','٧٢ سم²'],20));
 return svg('شبكة منشور مستطيل أبعاده ٦ و٣ و٤ سم',b,total?'المساحة الكلية تشمل القاعدتين':'المساحة الجانبية: مجموع مساحات الأوجه الجانبية')}
function row(y,label,hot){return f(hot,r(75,y,450,60,hot?C.hot:C.cream,hot?C.gold:C.line)+(Array.isArray(label)?terms(y+30,label,24):t(300,y+30,label,25)))}
function equations(identity){return svg(identity?'معادلة لها حلول غير منتهية':'معادلة ليس لها حل',row(20,identity?['٢س','+','٤','=','٢س','+','٤']:['٣س','+','٢','=','٣س','+','٨'],false)+row(104,identity?['٤','=','٤']:['٢','=','٨'],true)+row(188,identity?'كل عدد حقيقي حل':'لا يوجد حل',true),identity?'بعد حذف المتغير: مساواة صحيحة دائمًا':'بعد حذف المتغير: مساواة مستحيلة')}
function powers(negative){return svg(negative?'قوة بأس سالب':'قوة بأس صفر',f(true,r(75,30,450,60,C.hot)+t(306,63,'٢',29)+t(278,44,negative?'−٣':'٠',17))+row(112,negative?'مقلوب ٢³':['٢³','÷','٢³'],true)+(negative?f(true,r(75,194,450,60,C.hot)+t(300,206,'١',18)+p('M282 224H318',C.ink,'none',2)+t(300,242,'٨',18)):row(194,'١',true)),'الأساس يجب ألا يساوي صفرًا')}
const additions={
 'timss4science|6-1':{goal:'ميّز عوامل النظام البيئي والجماعة والمجتمع، وقارن المناطق الحيوية',steps:[
  note('المناطق الحيوية','تختلف المناطق الحيوية في المناخ، ومنها كمية الأمطار، وفي المخلوقات التي تعيش فيها','الصحراء جافة والغابة المطيرة غزيرة الأمطار','قارن مقدار المطر والصور في البطاقتين','كمية الأمطار',biome)]},
 'timss4science|6-2':{goal:'تتبّع انتقال الطاقة في سلسلة وشبكة غذائية، وفسّر هرم الطاقة ودور المحللات',steps:[
  note('الشبكة الغذائية','قد تتغذى الضفادع والعصافير على الجراد؛ فتتشابك سلسلتان لتكوّنا شبكة غذائية','تتصل سلاسل غذائية كثيرة في البيئة','ابدأ بالنبات ثم تتبّع المسارين بعد الجرادة','شبكة غذائية',network),
  note('هرم الطاقة','تقلّ الطاقة المتاحة كلما انتقلنا إلى مستوى غذائي أعلى في الهرم','تمثل مساحة الطبقات مقدار الطاقة نسبيًا','قارن عرض طبقات الهرم من أسفل إلى أعلى','تقلّ الطاقة المتاحة',pyramid)]},
 'timss8science|6-1':{goal:'ميّز أنواع الموجات وخواصها، واحسب سرعتها، وفسّر انعكاسها وانكسارها وحيودها',steps:[
  note('انعكاس الموجات','عندما تصطدم موجة بسطح قد ترتد عنه، وهذا هو انعكاس الموجة','مثل انعكاس الصوت في الصدى','تتبّع سهم الموجة الساقطة ثم المرتدة','انعكاس الموجة',()=>wave('reflection')),
  note('انكسار الموجات','إذا دخلت الموجة وسطًا مختلفًا بسرعة مختلفة، فقد يتغيّر اتجاه انتشارها بالانكسار','عند السقوط العمودي يتغير مقدار السرعة دون اتجاه المسار','تتبّع السهم عند الحد الفاصل بين الوسطين','يتغيّر اتجاه انتشارها',()=>wave('refraction')),
  note('حيود الموجات','تنحني الموجات حول حافة حاجز أو تنتشر بعد مرورها عبر فتحة، وهذا هو الحيود','يزداد وضوح الحيود حين تقارب الفتحة الطول الموجي','قارن شكل جبهات الموجات قبل الفتحة وبعدها','الحيود',()=>wave('diffraction'))]},
 'timss8science|7-1':{goal:'اربط الجلد بوظائفه، وميّز أنواع العضلات وكيف تنتج الحركة',steps:[
  note('أنواع العضلات','الهيكلية تحرّك العظام، والملساء تحرّك الأعضاء الداخلية، والقلبية تنقبض في القلب','العضلات الملساء والقلبية لا إرادية','قارن نوع الحركة ووظيفة كل عضلة','الملساء تحرّك الأعضاء الداخلية',muscle)]},
 'timss8math|7-8':{goal:'احسب المساحتين الجانبية والكلية لسطحي الأسطوانة والمنشور',steps:[
  note('مساحة المنشور الجانبية','في منشور مستطيل أبعاده ٦ و٣ و٤ سم، مساحة أوجهه الجانبية الأربعة تساوي ٧٢ سم²','محيط القاعدة × الارتفاع','اجمع مساحات المستطيلات الجانبية الأربعة','٧٢ سم²',()=>prism(false)),
  note('مساحة المنشور الكلية','مساحة القاعدتين ٣٦ سم²؛ نضيفها إلى الجانبية فنحصل على ١٠٨ سم²','المساحة الكلية = الجانبية + مساحتي القاعدتين','حدّد القاعدتين ثم اقرأ المجموع','١٠٨ سم²',()=>prism(true))]},
 'timss8math|8-4':{goal:'حلّ المعادلات ذات المتغير في الطرفين، وميّز عدد حلولها',steps:[
  note('حلول غير منتهية','نطرح ٢س من الطرفين فيتبقى ٤ = ٤؛ المعادلة صحيحة لكل قيمة حقيقية لس','هذه معادلة متطابقة','قارن الطرفين بعد حذف ٢س','صحيحة لكل قيمة حقيقية',()=>equations(true)),
  note('لا حل','نطرح ٣س من الطرفين فيتبقى ٢ = ٨، وهي مساواة خاطئة؛ فلا يوجد حل','لا تعني إزالة المتغير دائمًا وجود حل','اقرأ المساواة بعد حذف ٣س','فلا يوجد حل',()=>equations(false))]},
 'timss8math|2-8':{goal:'ميّز الأس والأساس، واحسب القوى ذات الأسس الصحيحة مع مراعاة الأقواس',steps:[
  note('الأس صفر','العدد غير الصفري المرفوع للأس صفر يساوي ١، مثل ٢⁰ = ١','٢³ ÷ ٢³ = ١ لأن البسط والمقام متساويان','اقرأ الأس صفر ثم ناتج القسمة','يساوي ١',()=>powers(false)),
  note('الأس السالب','القوة ذات الأس السالب تساوي مقلوب القوة ذات الأس الموجب؛ ٢⁻³ تساوي ثُمنًا','الأساس غير صفري','تتبّع القوة ثم مقلوبها','مقلوب القوة',()=>powers(true))]}
};
export function reviewedLessons(original){return Object.fromEntries(Object.entries(original).map(([k,p])=>{const a=additions[k];if(!a)return [k,p];return [k,{...p,steps:[...p.steps,...a.steps.map(x=>[x.title,x.desc,x.tip])],visual:i=>i<p.steps.length?p.visual(i):a.steps[i-p.steps.length].scene()}]}))}
export function reviewedGuides(original){return Object.fromEntries(Object.entries(original).map(([k,g])=>{const a=additions[k];if(!a)return [k,g];return [k,{goal:a.goal,cues:[...g.cues,...a.steps.map(x=>x.cue)],targets:[...g.targets,...a.steps.map(x=>{const n=(x.scene().match(/data-qvl-focus="active"/g)||[]).length;return n<=3?Array.from({length:n},(_,i)=>i):[0,Math.floor(n/2),n-1]})]}]}))}
export function reviewedCopy(original){return Object.fromEntries(Object.entries(original).map(([k,c])=>[k,additions[k]?[...c,...additions[k].steps.map(x=>x.phrase)]:c]))}
