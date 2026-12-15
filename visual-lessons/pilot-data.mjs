import {mathVisualOrder} from './math-layout.mjs';
const math=[
['لنقسم ٩٣٦ على ٣','نريد توزيع ٩٣٦ بالتساوي على ٣ مجموعات. نكتب المقسوم داخل رمز القسمة، والمقسوم عليه خارجه.','في هذا المثال نبدأ بمنزلة المئات؛ لأن ٩ أكبر من ٣.'],
['اقسم المئات','٩ مئات ÷ ٣ = ٣ مئات. اكتب ٣ فوق منزلة المئات.','اقسم، ثم اضرب، ثم اطرح، ثم قارن الباقي بالمقسوم عليه، ثم أنزل الرقم التالي.'],
['اضرب ثم اطرح','٣ × ٣ = ٩. نكتب ٩ تحت المئات ثم نطرح: ٩ − ٩ = ٠.','قارن: الباقي ٠ أقل من المقسوم عليه ٣.'],
['أنزل رقم العشرات','أنزل ٣ من منزلة العشرات بجانب الصفر. أصبح لدينا ٣ عشرات.','حافظ على محاذاة المنازل.'],
['اقسم العشرات','٣ عشرات ÷ ٣ = ١ عشرة. اكتب ١ فوق منزلة العشرات.','نكرر خطوات القسمة.'],
['اضرب ثم اطرح','١ × ٣ = ٣، ثم ٣ − ٣ = ٠.','قارن: الباقي ٠ أقل من المقسوم عليه ٣.'],
['أنزل رقم الآحاد','أنزل ٦ من منزلة الآحاد. أصبح لدينا ٦ آحاد.','ننتقل إلى آخر منزلة.'],
['اقسم الآحاد','٦ ÷ ٣ = ٢. اكتب ٢ فوق منزلة الآحاد.','اكتب الناتج في المنزلة الصحيحة.'],
['اضرب ثم اطرح','٢ × ٣ = ٦، ثم ٦ − ٦ = ٠.','قارن: الباقي ٠ أقل من المقسوم عليه ٣. انتهت القسمة.'],
['تحقّق من الناتج','ناتج القسمة ٣١٢، والباقي ٠. نتحقّق بالضرب: ٣١٢ × ٣ = ٩٣٦.','(ناتج القسمة × المقسوم عليه) + الباقي = المقسوم.']];
const science=[
['ما الخلية؟','الخلية أصغر وحدة في بناء المخلوق الحي.','تتكوّن المخلوقات الحية من خلية واحدة أو خلايا عديدة.'],
['الغشاء الخلوي','يوجد في الخلية النباتية والحيوانية، وينظّم مرور المواد إلى الخلية ومنها.','الغشاء يحيط بمحتويات الخلية.'],
['السيتوبلازم','مادة شبه سائلة توجد فيها أجزاء الخلية الداخلية.','يوجد في الخليتين.'],
['النواة','تتحكّم النواة في أنشطة الخلية.','توجد النواة في النموذجين النباتي والحيواني المعروضين.'],
['الفجوة العصارية','تخزّن الفجوة العصارية الماء والغذاء والفضلات.','تأمّل اختلاف حجم الفجوات في النموذجين.'],
['الجدار الخلوي','يوجد خارج الغشاء في الخلية النباتية، ويساعد على دعمها وحمايتها.','لا يوجد جدار خلوي في الخلية الحيوانية.'],
['البلاستيدات الخضراء','تحتوي البلاستيدات الخضراء على مادة الكلوروفيل، وتساعد النبات على صنع غذائه باستعمال ضوء الشمس.','لا توجد في الخلية الحيوانية.'],
['الميتوكندريا','تُزوّد الميتوكندريا الخلية بالطاقة اللازمة من الغذاء.','لاحظ الميتوكندريا في النموذجين النباتي والحيواني.'],
['قارن بين الخليتين','تشترك الخليتان في الغشاء الخلوي والسيتوبلازم والنواة والميتوكندريا. وتتميز الخلية النباتية بجدار خلوي، وتوجد البلاستيدات الخضراء في خلاياها الخضراء.','حدّد أوجه الشبه والاختلاف.'],
['النسيج والعضو والجهاز','تتعاون خلايا متشابهة لأداء وظيفة فتكوّن نسيجًا، وتتكوّن الأعضاء من أنسجة، وتعمل أعضاء معًا في جهاز.','الخلية ← النسيج ← العضو ← الجهاز.']];

function txt(x,y,t,fill='',size=39){return `<text class="mathnum" x="${x}" y="${y}" style="${fill?'fill:'+fill+';':''}font-size:${size}px" direction="ltr">${t}</text>`}
function line(x1,y1,x2,y2,c='#50675a'){return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`}
function highlight(x,y,w=48,h=47){return `<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="10" fill="#f4dfa9"/>`}
const focus=(active,body)=>`<g data-qvl-focus="${active?'active':'context'}">${body}</g>`;
function mathSvg(s){
 let a='<svg viewBox="0 0 440 345" role="img" aria-label="خطوات القسمة المطولة ٩٣٦ على ٣" direction="ltr">';
 const reveal=(step,body)=>{if(s>=step)a+=focus(s===step,body)};
 const arrow=(x,y)=>`<path d="M${x} 111 V${y} l-6 -8 m6 8 l6 -8" stroke="#b38a43" stroke-width="2.5" fill="none"/>`;
 a+=focus(false,`<text class="tiny" x="185" y="12">مئات</text><text class="tiny" x="245" y="12">عشرات</text><text class="tiny" x="305" y="12">آحاد</text>`);
 reveal(0,`<path d="M150 113 V63 H337" stroke="#285e4b" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`+txt(112,90,'٣')+highlight(185,90)+txt(185,90,'٩')+txt(245,90,'٣')+txt(305,90,'٦'));
 reveal(1,highlight(185,37)+txt(185,37,'٣','#285e4b'));
 reveal(2,highlight(185,137)+highlight(185,179,48,30)+txt(185,137,'٩','#9a6a25',34)+txt(143,137,'−','#62736b',25)+line(157,158,205,158)+txt(185,179,'٠','',31));
 reveal(3,arrow(245,155)+highlight(245,179,48,33)+txt(245,179,'٣','#285e4b',31));
 reveal(4,highlight(245,37)+txt(245,37,'١','#285e4b'));
 reveal(5,highlight(245,211,48,31)+highlight(245,248,48,28)+txt(245,211,'٣','#9a6a25',31)+txt(205,211,'−','#62736b',22)+line(219,228,265,228)+txt(245,248,'٠','',29));
 reveal(6,arrow(305,222)+highlight(305,248,48,30)+txt(305,248,'٦','#285e4b',29));
 reveal(7,highlight(305,37)+txt(305,37,'٢','#285e4b'));
 reveal(8,highlight(305,278,48,30)+highlight(305,313,48,30)+txt(305,278,'٦','#9a6a25',28)+txt(265,278,'−','#62736b',22)+line(279,293,325,293)+txt(305,313,'٠','#285e4b',28));
 reveal(9,`<rect x="8" y="257" width="144" height="65" rx="12" fill="#f4dfa9" stroke="#b38a43"/><text x="80" y="278" class="tiny">التحقق</text><text x="80" y="303" class="tiny" style="font-size:17px;font-weight:bold" direction="ltr" unicode-bidi="bidi-override" data-qvl-math="rtl" aria-label="٣١٢ × ٣ = ٩٣٦">${mathVisualOrder('٣١٢ × ٣ = ٩٣٦')}</text>`);
 return a+'</svg>'
}
const partNames={mem:'الغشاء الخلوي',cyto:'السيتوبلازم',nuc:'النواة',vac:'الفجوة العصارية',wall:'الجدار الخلوي',chl:'البلاستيدات الخضراء',mito:'الميتوكندريا'};
function cellSvg(s){if(s===9){return `<svg viewBox="0 0 570 335" role="img" aria-label="مستويات التنظيم: خلية ثم نسيج ثم عضو ثم جهاز"><g data-qvl-focus="active"><g stroke="#82652f" stroke-width="1.5" fill="#fff8e7"><rect x="435" y="82" width="120" height="150" rx="15"/><rect x="292" y="82" width="120" height="150" rx="15"/><rect x="149" y="82" width="120" height="150" rx="15"/><rect x="6" y="82" width="120" height="150" rx="15"/></g><g fill="#a981b9" stroke="#684b8e" stroke-width="2"><ellipse cx="495" cy="145" rx="34" ry="17"/>${[0,1,2,3].map(i=>`<ellipse cx="352" cy="${116+i*20}" rx="35" ry="8"/>`).join('')}</g><g fill="#e8a195" stroke="#9b5148" stroke-width="2"><path d="M210 113 C185 85 165 130 210 181 C255 130 235 85 210 113 Z"/><path d="M66 113 C48 94 34 124 66 155 C98 124 84 94 66 113 Z"/><path d="M66 154v29m0-15l-24 12m24-12l24 12" fill="none" stroke-width="5"/></g><g class="svglabel" text-anchor="middle" font-weight="bold"><text x="495" y="212">خلية</text><text x="352" y="212">نسيج</text><text x="209" y="212">عضو</text><text x="66" y="212">جهاز</text></g><g stroke="#23776e" stroke-width="3" fill="none">${[423,280,137].map(x=>`<path d="M${x+8} 153h-16m6-6l-6 6 6 6"/>`).join('')}</g></g></svg>`;}const chosen=['','mem','cyto','nuc','vac','wall','chl','mito',''][s];const active=p=>chosen===p||(s===8&&['wall','chl'].includes(p));const op=p=>active(p)?'active':'context';const cls=p=>active(p)?'cellpart hot':'cellpart';let z='<svg viewBox="0 0 570 335" role="img" aria-label="نموذج تعليمي للخلية النباتية والخلية الحيوانية" direction="ltr">';z+=`<g data-qvl-focus="${s===0?'active':'context'}"><text x="148" y="29" text-anchor="middle" class="svglabel" font-weight="bold">الخلية النباتية</text><text x="425" y="29" text-anchor="middle" class="svglabel" font-weight="bold">الخلية الحيوانية</text></g>`;
z+=`<g data-qvl-focus="${op('wall')}" class="${cls('wall')}"><rect x="30" y="51" width="237" height="230" rx="36" fill="#a4bc6e" stroke="#52723d" stroke-width="9"/></g><g data-qvl-focus="${op('cyto')}" class="${cls('cyto')}"><rect x="43" y="64" width="211" height="204" rx="27" fill="#e9efb5"/><ellipse cx="425" cy="165" rx="115" ry="108" fill="#f7e2c3"/></g><g data-qvl-focus="${op('mem')}" class="${cls('mem')}"><rect x="43" y="64" width="211" height="204" rx="27" fill="none" stroke="#44986a" stroke-width="5"/><ellipse cx="425" cy="165" rx="115" ry="108" fill="none" stroke="#bc8354" stroke-width="5"/></g>`;
z+=`<g data-qvl-focus="${op('vac')}" class="${cls('vac')}"><rect x="87" y="91" width="117" height="145" rx="39" fill="#a5d9e1" stroke="#5298a6" stroke-width="2.5"/><ellipse cx="467" cy="102" rx="17" ry="13" fill="#b6dce7" stroke="#5298a6" stroke-width="2"/><ellipse cx="369" cy="208" rx="14" ry="11" fill="#b6dce7" stroke="#5298a6" stroke-width="2"/></g>`;
z+=`<g data-qvl-focus="${op('nuc')}" class="${cls('nuc')}"><ellipse cx="77" cy="192" rx="23" ry="29" fill="#9a7ebc" stroke="#684b8e" stroke-width="2.5"/><circle cx="77" cy="191" r="9" fill="#67458e"/><ellipse cx="425" cy="162" rx="35" ry="39" fill="#ad94cb" stroke="#684b8e" stroke-width="3"/><circle cx="425" cy="162" r="12" fill="#67458e"/></g>`;
z+=`<g data-qvl-focus="${op('chl')}" class="${cls('chl')}">`;for(let [x,y,r] of [[75,85,-25],[222,112,50],[228,211,-30],[134,249,0],[62,138,75]])z+=`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="21" ry="10" fill="#4f9c58" stroke="#27713f" stroke-width="2"/><path d="M-12 -4 h24 M-12 0 h24 M-12 4 h24" stroke="#b7dc90" stroke-width="1.5"/></g>`;z+='</g>';
z+=`<g data-qvl-focus="${op('mito')}" class="${cls('mito')}">`;for(let [x,y,r] of [[385,97,30],[489,199,-40],[422,237,0],[348,153,80],[477,145,70],[207,247,0]])z+=`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="16" ry="8" fill="#e6aa78" stroke="#b77b50" stroke-width="1.5"/><path d="M-10 0 q4 -9 8 0 t8 0" stroke="#a56b44" fill="none" stroke-width="1.5"/></g>`;z+='</g>';
if(chosen){z+=`<g data-qvl-focus="active"><rect x="135" y="292" width="300" height="33" rx="13" fill="#f3e5bf"/><text x="285" y="314" text-anchor="middle" class="svglabel" font-weight="bold">${partNames[chosen]}</text></g>`;}else z+=`<g data-qvl-focus="context"><text x="285" y="315" text-anchor="middle" class="svglabel" style="font-size:12px">رسم توضيحي مبسّط، غير مقيَّس</text></g>`;return z+'</svg>'}

export const pilots=Object.freeze({
 "timss4math|7-7":{steps:math,visual:mathSvg,mascot:"explain.webp",question:{
  prompt:'أي عملية تتحقّق من ناتج قسمة ٩٣٦ على ٣؟',
  choices:['٣١٢ × ٣','٣١٢ + ٣','٩٣٦ × ٣'],correct:0,
  explanation:'نضرب ناتج القسمة ٣١٢ في المقسوم عليه ٣، فنحصل على ٩٣٦، والباقي صفر.'
 }},
 "timss4science|1-1":{steps:science,visual:cellSvg,mascot:"experiment.webp",question:{
  prompt:'أي جزء يميّز الخلية النباتية في النموذج المعروض؟',
  choices:['النواة','الجدار الخلوي','الغشاء الخلوي'],correct:1,
  explanation:'الجدار الخلوي يدعم الخلية النباتية ويحميها، ولا يوجد في الخلية الحيوانية.'
 }}
});
