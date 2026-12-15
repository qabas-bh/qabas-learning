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
export const pilots=Object.freeze({
 "timss4math|7-7":{steps:math,visual:mathSvg,mascot:"explain.webp",question:{
  prompt:'أي عملية تتحقّق من ناتج قسمة ٩٣٦ على ٣؟',
  choices:['٣١٢ × ٣','٣١٢ + ٣','٩٣٦ × ٣'],correct:0,
  explanation:'نضرب ناتج القسمة ٣١٢ في المقسوم عليه ٣، فنحصل على ٩٣٦، والباقي صفر.'
 }},
});
