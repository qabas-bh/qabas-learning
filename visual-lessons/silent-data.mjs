import {mathVisualOrder,mathTokens} from './math-layout.mjs';
// Visual examples aligned to the platform's reviewed lesson summaries.
// Models are original schematic illustrations, not copied textbook artwork.
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors={ink:'#153f45',green:'#23776e',gold:'#b38a43',pale:'#e6f0e9',cream:'#fff8e7',line:'#9ab7ad',blue:'#87c5d5',purple:'#ae91bf'};
const tx=(x,y,v,size=20,opt={})=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" direction="${opt.dir||'rtl'}" unicode-bidi="${opt.dir==='ltr'?'bidi-override':'embed'}" fill="${opt.fill||colors.ink}" font-size="${size}" font-weight="${opt.bold?'700':'500'}" font-family="inherit"${opt.math?' data-qvl-math="rtl" aria-label="'+esc(opt.math)+'"':''}>${esc(v)}</text>`;
const mathTx=(x,y,v,size=20,opt={})=>tx(x,y,mathVisualOrder(v),size,{...opt,dir:'ltr',math:v});
const rect=(x,y,w,h,fill=colors.pale,stroke=colors.line,r=12)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const circ=(x,y,r,fill=colors.green,stroke=colors.ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const line=(x,y,a,b,stroke=colors.green,w=2)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const arrow=(x,y,a,b)=>{const angle=Math.atan2(b-y,a-x);return line(x,y,a,b,colors.green,3)+line(a,b,a-11*Math.cos(angle-.5),b-11*Math.sin(angle-.5),colors.green,3)+line(a,b,a-11*Math.cos(angle+.5),b-11*Math.sin(angle+.5),colors.green,3)};
const frame=(label,body,h=310)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
// Only the new teaching point is saturated; the surrounding model remains readable.
const focus=(active,body)=>`<g data-qvl-focus="${active?'active':'context'}">${body}</g>`;
const chip=(x,y,w,h,label,hot=false)=>rect(x,y,w,h,hot?'#f4dfa9':'#f5f9f5',hot?colors.gold:colors.line)+tx(x+w/2,y+h/2,label,24,{bold:hot,dir:'ltr'});
const equation=(label,expression)=>frame(label,focus(false,tx(300,58,label,21,{bold:true}))+focus(true,rect(42,105,516,103,colors.cream,colors.gold)+mathTx(300,157,expression,36,{bold:true})));
const placeNames=['الآحاد','العشرات','المئات','آحاد','عشرات','مئات','آحاد','عشرات','مئات'];
function placeChart(number,selected=[],mode='table',caption=''){
 const digits=String(number).split(''),len=digits.length,w=Math.min(91,564/len),left=(600-len*w)/2;let g='';
 for(let end=len-1;end>=0;){let start=Math.max(0,end-2),power=len-1-end,lab=power===0?'دورة الآحاد':power===3?'دورة الألوف':end===start?'الملايين':'دورة الملايين',hot=mode==='cycles';g+=focus(hot,rect(left+start*w+2,20,(end-start+1)*w-4,40,hot?'#f4dfa9':'#f6f8f4',hot?colors.gold:colors.line,8)+tx(left+(start+end+1)*w/2,40,lab,18,{bold:hot}));end=start-1}
 digits.forEach((d,i)=>{let power=len-1-i,x=left+i*w+2,hot=mode==='table'&&selected.includes(power);g+=focus(hot,rect(x,78,w-4,45,hot?'#f4dfa9':'#f6f8f4',hot?colors.gold:colors.line,6)+tx(x+(w-4)/2,100,placeNames[power],17,{bold:hot})+rect(x,128,w-4,82,hot?'#f4dfa9':'#fff',hot?colors.gold:colors.line,7)+tx(x+(w-4)/2,170,ar(d),40,{bold:true,dir:'ltr'}))});
 if(mode==='expanded'){
  // Start with the units and proceed toward the largest place; put the first
  // term on the right in one uninterrupted expression.
  const expression=digits.map((d,i)=>Number(d)*10**(len-1-i)).reverse().filter(Boolean).map(ar).join(' + ');
  g+=focus(true,rect(20,226,560,56,colors.cream,colors.gold)+mathTx(300,254,expression,23,{bold:true}));
  return frame('الصورة التحليلية للعدد '+ar(number)+'؛ '+expression,g,300)
 }
 if(mode==='verbal'){g+=focus(true,rect(35,226,530,80,colors.cream,colors.gold)+tx(300,248,'أربعمئة وسبعة آلاف',24,{bold:true})+tx(300,278,'ومئتان وثلاثة وستون',24,{bold:true}));return frame('الصورة اللفظية للعدد '+ar(number),g,320)}
 if(caption||mode==='read'){let text=caption||ar(number);g+=focus(true,rect(74,230,452,40,colors.cream,colors.gold,8)+(mathTokens(text).length>1?mathTx(300,250,text,23,{bold:true}):tx(300,250,text,23,{bold:true,dir:/[٠-٩]/.test(text)?'ltr':'rtl'})))}
 return frame('جدول منازل العدد '+ar(number),g,280);
}
function numberline(low,high,points,active=-1,mid=null){
 const px=n=>50+(n-low)/(high-low)*500,round=mid!==null;let s=focus(false,arrow(46,151,566,151)+line(50,151,50,140)+line(550,151,550,140)+tx(50,180,ar(low),21,{dir:'ltr'})+(round?'':tx(550,180,ar(high),21,{dir:'ltr'})));
 if(round)s+=focus(false,line(px(mid),134,px(mid),168,colors.line,2)+tx(px(mid),203,ar(mid),18,{dir:'ltr'}))+focus(true,line(px(points[0]),151,550,151,colors.gold,4)+circ(550,151,6,'#e6b54f')+tx(550,180,ar(high),21,{dir:'ltr',bold:true}));
 points.forEach((n,i)=>{let x=px(n),hot=active===-1||i===active;s+=focus(hot,line(x,151,x,hot?88:108,hot?colors.gold:colors.green,3)+circ(x,151,8,hot?'#e6b54f':'#23776e')+chip(Math.max(4,Math.min(516,x-40)),hot?42-(active===-1&&i%2?30:0):64,80,38,ar(n),hot))});
 return frame('خط الأعداد من '+ar(low)+' إلى '+ar(high),s,240);
}
function compareDigits(a,b,selected=0,result=false){
 let g='';const ds=[String(a),String(b)],w=82,start=54;ds.forEach((v,row)=>v.split('').forEach((d,i)=>{const hot=!result&&i===selected;g+=focus(hot,chip(start+i*w,45+row*85,w-6,68,ar(d),hot))}));
 if(result)g+=focus(true,rect(50,215,500,60,colors.cream,colors.gold)+mathTx(300,246,ar(a)+' > '+ar(b),36,{bold:true}));return frame('مقارنة الأرقام حسب المنزلة',g,290)
}
function tickets(stage){
 let g=focus(stage===0,tx(300,32,'٥ تذاكر دخول',24,{bold:true}));
 for(let i=0;i<5;i++){const x=20+i*116;g+=focus(stage===0,rect(x,70,104,116,stage===0?'#f4dfa9':'#fff',stage===0?colors.gold:colors.line)+tx(x+52,99,'تذكرة',17)+tx(x+52,142,'٨',34,{bold:true,dir:'ltr'})+tx(x+52,169,'دنانير',16))}
 const expr=['','٨ + ٨ + ٨ + ٨ + ٨','٥ × ٨ = ٤٠','٤٠ ÷ ٥ = ٨'][stage];if(expr)g+=focus(true,rect(50,205,500,52,colors.cream,colors.gold)+mathTx(300,231,expr,30,{bold:true}));
 return frame('خمس تذاكر ثمن كل تذكرة ثمانية دنانير',g,270)
}
function bars(vals,selected=-1,reverse=false){
 const base=215,max=Math.max(...vals);let g=focus(false,line(45,base,555,base,colors.line,2)+tx(23,base, '٠',18,{dir:'ltr'}));vals.forEach((v,i)=>{let x=82+i*170,h=150*v/max,hot=!reverse&&(selected===-1||i===selected);g+=focus(hot,rect(x,base-h,105,h,hot?'#f4dfa9':'#b3d4c7',hot?colors.gold:colors.green,7)+tx(x+52.5,base-h-17,ar(v),24,{bold:true,dir:'ltr'}))});
 if(reverse)g+=focus(true,rect(22,232,556,55,colors.cream,colors.gold)+mathTx(300,259,'٣٢٨٠٠ > ٣٢٥٠٠ > ٣١٩٠٠',27,{bold:true}));return frame('مقارنة كميات الحصاد',g,300);
}
function table(heads,rows,active=-1,label='جدول',headerFocus=false){
 const width=540/heads.length,h=49;let g='';heads.forEach((v,i)=>{let x=30+(heads.length-1-i)*width;g+=focus(headerFocus,rect(x+2,20,width-4,h,headerFocus?'#f4dfa9':'#f5f9f5',headerFocus?colors.gold:colors.line,6)+tx(x+width/2,20+h/2,v,20,{bold:true}))});
 rows.forEach((row,j)=>row.forEach((v,i)=>{let x=30+(heads.length-1-i)*width,hot=j===active;g+=focus(hot,rect(x+2,72+j*h,width-4,h-3,hot?'#f4dfa9':'#fff',hot?colors.gold:colors.line,5)+tx(x+width/2,72+j*h+(h-3)/2,v,25,{dir:'ltr',bold:hot}))}));
 return frame(label,g,Math.max(170,82+rows.length*h));
}
function kingdomIcon(i,x,y){
 if(i===0||i===1){return `<g transform="translate(${x} ${y}) rotate(-20)"><rect x="-32" y="-14" width="64" height="28" rx="14" fill="${i===0?'#b7d7c5':'#d5c0e3'}" stroke="#23776e" stroke-width="2"/><path d="M-18 0q10 -12 20 1t12 0" fill="none" stroke="#53786f" stroke-width="2"/></g>`}
 if(i===2)return `<ellipse cx="${x}" cy="${y}" rx="28" ry="22" fill="#cee4ed" stroke="#43849b" stroke-width="2"/>`+circ(x+3,y,8,colors.purple);
 if(i===3)return `<path d="M${x-28} ${y}q28 -45 56 0Z" fill="#c78a6d" stroke="#9d624b" stroke-width="2"/>`+rect(x-6,y,12,29,'#f4e4b9','#b38a43',4);
 if(i===4)return `<path d="M${x} ${y+27}v-42M${x} ${y+2}q-28 -33 -36 -10q13 25 36 10M${x} ${y-5}q28 -33 36 -10q-13 25 -36 10" fill="#88b26c" stroke="#397b4e" stroke-width="3"/>`;
 return `<ellipse cx="${x}" cy="${y+5}" rx="30" ry="18" fill="#e5ad73" stroke="#a66d3b" stroke-width="2"/>`+circ(x+28,y-11,13,'#e5ad73')+circ(x+32,y-13,2,'#153f45')+line(x-12,y+20,x-12,y+32)+line(x+12,y+20,x+12,y+32);
}
function kingdoms(selected=[],stage=0){
 const names=['البكتيريا','البكتيريا البدائية','الطلائعيات','الفطريات','النباتات','الحيوانات'];let g='';
 names.forEach((name,i)=>{const col=2-i%3,x=15+col*193,y=16+Math.floor(i/3)*132,on=selected.includes(i);g+=focus(on,rect(x,y,184,120,on?'#f4dfa9':'#f5f9f5',on?colors.gold:colors.line)+kingdomIcon(i,x+92,y+44)+tx(x+92,y+101,name,i===1?17:22,{bold:on}))});
 if(stage===0||stage===4)g+=focus(true,rect(35,280,530,42,colors.cream,colors.gold)+tx(300,302,stage===0?'ست ممالك':'عدد الخلايا • النواة • طريقة التغذّي',20,{bold:true}));return frame('ست ممالك للمخلوقات الحية – رسومات تخطيطية',g,stage===0||stage===4?335:285)
}
function mixture(stage){
 const water=Array.from({length:20},(_,i)=>[19+(i%5)*46,13+Math.floor(i/5)*34,'#4c9fc0']);
 const grains=Array.from({length:8},(_,i)=>[42+(i%4)*44,109+Math.floor(i/4)*12,i%2?'#e1a75a':'#7774b8']);
 const mixed=Array.from({length:8},(_,i)=>[31+(i%4)*55,29+Math.floor(i/4)*58,i%2?'#e1a75a':'#7774b8']);
 const cup=(x,label,salt,hot,labelHot)=>{let g=focus(false,rect(x,55,238,197,'#eef8fb','#6faebc',12)+`<path d="M${x+8} 109H${x+230}V239Q${x+230} 245 ${x+220} 245H${x+18}Q${x+8} 245 ${x+8} 239Z" fill="#b6dfeb"/>`+water.map(([a,b,c])=>circ(x+a,110+b,5,c,c)).join(''));g+=focus(hot,salt.map(([a,b,c])=>circ(x+a,110+b,6,c,c)).join(''));return g+focus(labelHot,rect(x,260,238,36,labelHot?colors.cream:'#f5f9f5',labelHot?colors.gold:colors.line,8)+tx(x+119,278,label,20,{bold:labelHot}))};
 let g=cup(342,stage===0?'الماء: المذيب':'قبل الذوبان',stage===0?[]:grains,stage===1,stage===0||stage===1)+cup(20,stage===0?'الملح: المذاب':'محلول ملحي',stage===0?grains:mixed,stage===0||stage===2||stage===3,stage===0||stage===3)+focus(stage===2,arrow(332,160,268,160));
 if(stage===3)g+=focus(true,tx(300,317,'مكوّنات المحلول موزّعة بانتظام',18,{bold:true}));
 return frame('نموذج تقريبي لجسيمات الماء والملح قبل الذوبان وبعده',g,337)
}
function lesson(steps,visual,question,mascot='explain.webp'){return {steps,visual,question,mascot}}
const q=(prompt,choices,correct,explanation)=>({prompt,choices,correct,explanation});
export const silentLessons=Object.freeze({
 'timss4math|1-1':lesson([
 ['اقرأ العدد','تأمّل العدد ٤٠٧٢٦٣ في جدول المنازل.','ابدأ من الآحاد في اليمين.'],
 ['حدّد الدورتين','دورة الآحاد: ٢٦٣\nدورة الألوف: ٤٠٧','كل دورة تتكوّن من ثلاث منازل.'],
 ['قيمة الرقم ٧','يقع ٧ في منزلة آحاد الألوف؛ قيمته ٧٠٠٠','الرقم نفسه قد تكون له قيمة مختلفة في منزلة أخرى.'],
 ['الصورة التحليلية','نجمع القيم غير الصفرية بدءًا من الآحاد:\n٣ + ٦٠ + ٢٠٠ + ٧٠٠٠ + ٤٠٠٠٠٠','الصفر يحفظ منزلة عشرات الألوف.'],
 ['الصورة اللفظية','أربعمئة وسبعة آلاف ومئتان وثلاثة وستون.','الصورة القياسية: ٤٠٧٢٦٣'],
 ['تدريب آخر','في العدد ١٨٦٤٢٩، يقع ٨ في عشرات الألوف.','حدّد القيمة المنزلية قبل الإجابة.']
 ],i=>i===5?placeChart(186429,[4]):placeChart(407263,i===2?[3]:[],['read','cycles','table','expanded','verbal'][i],i===2?'٧ × ١٠٠٠ = ٧٠٠٠':''),q('ما القيمة المنزلية للرقم ٨ في العدد ١٨٦٤٢٩؟',['٨٠٠','٨٠٠٠','٨٠٠٠٠','٨٠٠٠٠٠'],2,'الرقم ٨ يقع في عشرات الألوف؛ قيمته ٨٠٠٠٠')),
 'timss4math|1-2':lesson([
 ['دورة الملايين','اكتب العدد ٣٠٤٢١٠٦ في جدول المنازل.','نقسم الأرقام من اليمين إلى دورات من ثلاث منازل.'],
 ['حدّد الدورات','دورة الآحاد: ١٠٦\nدورة الألوف: ٠٤٢\nدورة الملايين: ٣','اقرأ كل دورة مع اسمها.'],
 ['قيمة الرقم ٤','يقع الرقم ٤ في عشرات الألوف؛ قيمته ٤٠٠٠٠','لا تتجاهل الأصفار التي تحفظ المنازل.'],
 ['الصورة التحليلية','نجمع القيم غير الصفرية بدءًا من الآحاد:\n٦ + ١٠٠ + ٢٠٠٠ + ٤٠٠٠٠ + ٣٠٠٠٠٠٠','اجمع القيم غير الصفرية فقط.'],
 ['اكتب عددًا بالكلمات','سبعة ملايين وأربعة آلاف وعشرون: ٧٠٠٤٠٢٠','الأصفار في المنازل الخالية ضرورية.']
 ],i=>i===4?placeChart(7004020,[],'read'):placeChart(3042106,i===0?[6]:i===2?[4]:[],['table','cycles','table','expanded'][i],i===2?'٤ × ١٠٠٠٠ = ٤٠٠٠٠':''),q('ما القيمة المنزلية للرقم ٤ في ٣٠٤٢١٠٦؟',['٤٠٠٠','٤٠٠٠٠','٤٠٠٠٠٠'],1,'٤ في عشرات الألوف وقيمتها ٤٠٠٠٠')),
 'timss4math|1-3':lesson([
 ['أفهم','تحتاج خمس طالبات إلى خمس تذاكر، وثمن الواحدة ٨ دنانير.','المطلوب: ثمن التذاكر جميعًا.'],
 ['أخطط','كل تذكرة ثمنها نفسه؛ أستعمل الجمع المتكرر أو الضرب.','خمس مجموعات، في كل مجموعة ٨ دنانير.'],
 ['أحل','٥ × ٨ = ٤٠ دينارًا.','اكتب وحدة الإجابة.'],
 ['أتحقق','أقسم ٤٠ على ٥ فأحصل على ٨ دنانير لكل تذكرة.','أعيد فحص الإجابة بالمعطيات.']
 ],tickets,q('في أي خطوة أختار طريقة حل المسألة؟',['أفهم','أخطط','أحل','أتحقق'],1,'في مرحلة أخطط أختار العملية أو الاستراتيجية المناسبة.')),
 'timss4math|1-4':lesson([
 ['أقارن على خط الأعداد','العدد ٤٢٠٠ يقع يمين ٣٧٠٠؛ لذلك هو أكبر.','القيم تزداد من اليسار إلى اليمين.'],
 ['أقارن من أكبر منزلة','نقارن ٥٢٨٤٠٠ و٥٢٦٩٠٠؛ رقم مئات الألوف متساوٍ.','ابدأ دائمًا من أكبر منزلة.'],
 ['انتقل إلى المنزلة التالية','رقم عشرات الألوف ٢ في العددين.','عند التساوي ننتقل منزلة واحدة إلى اليمين.'],
 ['أول اختلاف','في آحاد الألوف نجد ٨ أكبر من ٦','توقّف عند أول اختلاف.'],
 ['النتيجة','٥٢٨٤٠٠ أكبر من ٥٢٦٩٠٠','لا حاجة إلى مقارنة بقية الأرقام.']
 ],i=>i===0?numberline(3500,4500,[3700,4200],1):compareDigits(528400,526900,Math.min(i-1,2),i===4),q('أي العددين أكبر؟',['٥٢٦٩٠٠','٥٢٨٤٠٠','العددان متساويان'],1,'تتساوى مئات وعشرات الألوف، وفي آحاد الألوف ٨ أكبر من ٦')),
 'timss4math|1-5':lesson([
 ['تأمّل الكميات','لدينا ٣٢٥٠٠ و٣٢٨٠٠ و٣١٩٠٠','نريد الأكبر أولًا.'],
 ['حدد الأصغر','٣١٩٠٠ أصغر؛ فرقم آحاد الألوف ١','قارن الأعداد من أكبر منزلة.'],
 ['حدّد الأكبر','بين ٣٢٥٠٠ و٣٢٨٠٠، رقم المئات ٨ أكبر من ٥','إذن ٣٢٨٠٠ هو الأكبر.'],
 ['رتّب تنازليًا','٣٢٨٠٠، ثم ٣٢٥٠٠، ثم ٣١٩٠٠','تنازليًا يعني من الأكبر إلى الأصغر.'],
 ['رتّب تصاعديًا','ضع ٤٣٠٠ و٤٨٠٠ و٥٠٠٠ بالترتيب من اليسار إلى اليمين.','تصاعديًا يعني من الأصغر إلى الأكبر.']
 ],i=>i===4?numberline(4000,5200,[4300,4800,5000],-1):bars(i===3?[32800,32500,31900]:[32500,32800,31900],i===1?2:i===2||i===3?i===3?0:1:-1,i===3),q('أي ترتيب تصاعدي صحيح؟',['٥٠٠٠، ٤٨٠٠، ٤٣٠٠','٤٣٠٠، ٤٨٠٠، ٥٠٠٠','٤٨٠٠، ٤٣٠٠، ٥٠٠٠'],1,'التصاعدي يبدأ بالأصغر ثم الأكبر.')),
 'timss4math|1-6':lesson([
 ['حدّد المطلوب','نقرّب ٤٧٦٢ إلى أقرب ألف.','حدد الألوف ثم المنزلة الواقعة مباشرة إلى يمينها.'],
 ['انظر إلى المئات','رقم المئات ٧؛ وهو ٥ أو أكثر.','نزيد رقم الألوف واحدًا.'],
 ['اكتب الناتج','نزيد ٤ إلى ٥، ونضع أصفارًا مكان المئات والعشرات والآحاد.','٤٧٦٢ ≈ ٥٠٠٠'],
 ['تحقّق بخط الأعداد','٤٧٦٢ أقرب إلى ٥٠٠٠ من ٤٠٠٠','نقطة المنتصف هي ٤٥٠٠'],
 ['مثال آخر','لتقريب ٢١٣٤٩ إلى أقرب مئة، ننظر إلى العشرات: ٤','نبقي ٣ في المئات، والناتج ٢١٣٠٠']
 ],i=>i===0||i===1?placeChart(4762,i===0?[3]:[2],'table'):i===2?equation('إلى أقرب ألف','٤٧٦٢ ≈ ٥٠٠٠'):i===3?numberline(4000,5000,[4762],0,4500):placeChart(21349,[1],'table','٢١٣٤٩ ≈ ٢١٣٠٠'),q('ما تقريب ٤٧٦٢ إلى أقرب ألف؟',['٤٠٠٠','٤٧٠٠','٥٠٠٠'],2,'رقم المئات ٧، فنرفع الألوف إلى ٥٠٠٠')),
 'timss4math|1-7':lesson([
 ['أفهم المسألة','تدّخر سارة ٦ دنانير في الأسبوع، وهدفها ٢٤ دينارًا.','المطلوب: عدد الأسابيع.'],
 ['أختار خطة','أنظّم الادخار في جدول: أزيد ٦ في كل أسبوع.','الجدول يوضح النمط المتكرر.'],
 ['أتابع النمط','بعد أسبوعين ١٢ دينارًا، وبعد ثلاثة أسابيع ١٨ دينارًا.','استمر حتى تبلغ الهدف.'],
 ['أحل وأتحقق','بعد أربعة أسابيع تبلغ ٢٤ دينارًا.','٤ × ٦ = ٢٤'],
 ['أختار خطة أخرى','عدد من رقمين أكبر من ٥٠ وأصغر من ٦٠ وآحاده ٢','أجرّب ٥٢ وأتحقق من الشروط.']
 ],i=>i===4?numberline(50,60,[52],0):table(['الأسابيع','الدنانير'],[['١','٦'],['٢','١٢'],['٣','١٨'],['٤','٢٤']].slice(0,[1,2,3,4][i]),Math.max(0,i),'جدول الادخار'),q('إذا ادّخرت سارة ٦ دنانير كل أسبوع، فبعد كم أسبوع تبلغ ٢٤؟',['٣','٤','٥'],1,'٤ × ٦ = ٢٤ دينارًا.')),
 'timss4science|1-2':lesson([
 ['ست ممالك','يصنّف الكتاب المخلوقات الحية في ست ممالك بحسب صفاتها.','نقارن عدد الخلايا ووجود النواة وطريقة التغذي.'],
 ['النباتات والحيوانات','يصنع كثير من النباتات غذاءه باستعمال الضوء، وتحصل الحيوانات على غذائها من مخلوقات أخرى.','طريقة الحصول على الغذاء تساعدنا على التصنيف.'],
 ['الفطريات','المشروم فطر، ولا يصنع غذاءه كالنبات الأخضر.','يحصل على الغذاء من مواد في بيئته.'],
 ['مخلوقات مجهرية','تتميّز البكتيريا والبكتيريا البدائية بعدم وجود نواة محاطة بغشاء، بخلاف الطلائعيات.','قد يكون المخلوق وحيد الخلية في أكثر من مملكة.'],
 ['نقارن عدة صفات','لا تكفي صفة واحدة لتصنيف جميع المخلوقات.','قارن الصفة الخلوية وطريقة التغذّي معًا.']
 ],i=>kingdoms([[],[4,5],[3],[0,1,2],[]][i],i),q('إلى أي مملكة ينتمي المشروم؟',['النباتات','الحيوانات','الفطريات','البكتيريا'],2,'المشروم فطر يحصل على غذائه من مواد في بيئته.'),'experiment.webp'),
 'timss8math|1-1':lesson([
 ['أفهم المعطيات','الخيار الأول ٤ دنانير ثابتة وديناران لكل زيارة، والثاني ٨ دنانير ثابتة ودينار لكل زيارة.','نبحث متى تتساوى التكلفتان وأيهما أوفر بعد ذلك.'],
 ['أخطّط','أنظّم عدد الزيارات وتكلفة كل خيار في جدول.','التكلفة = المبلغ الثابت + تكلفة الزيارات.'],
 ['أحل: ثلاث زيارات','الأول ١٠ دنانير، والثاني ١١ دينارًا.','الخيار الأول أوفر عند ثلاث زيارات.'],
 ['أحل: أربع زيارات','كلا الخيارين يكلف ١٢ دينارًا.','تتساوى التكلفتان عند أربع زيارات.'],
 ['أتحقق','عند خمس زيارات، الأول ١٤ والثاني ١٣ دينارًا.','لا نعمّم نتيجة حالة واحدة على كل الحالات.']
 ],i=>i===0?frame('مقارنة معطيات خياري الزيارة',focus(true,rect(28,37,544,90,colors.cream,colors.gold)+tx(300,59,'الخيار الأول',21,{bold:true})+tx(300,98,'٤ دنانير ثابتة + ديناران لكل زيارة',23,{bold:true}))+focus(true,rect(28,143,544,90,colors.cream,colors.gold)+tx(300,165,'الخيار الثاني',21,{bold:true})+tx(300,204,'٨ دنانير ثابتة + دينار لكل زيارة',23,{bold:true})),260):table(['الزيارات','الأول','الثاني'],i<2?[['٣','؟','؟'],['٤','؟','؟'],['٥','؟','؟']]:[['٣','١٠','١١'],['٤','١٢','١٢'],['٥','١٤','١٣']].map((r,j)=>j>i-2?[r[0],'؟','؟']:r),i<2?-1:i-2,'مقارنة تكلفة خيارين',i<2),q('عند كم زيارة تتساوى التكلفتان؟',['٣ زيارات','٤ زيارات','٥ زيارات'],1,'عند ٤ زيارات: ٤ + ٢ × ٤ = ١٢، و٨ + ٤ = ١٢')),
 'timss8science|1-1':lesson([
 ['المذيب والمذاب','في محلول الماء والملح، الماء مذيب والملح مذاب.','المخلوط يضم مادتين أو أكثر.'],
 ['قبل الذوبان','لاحظ جسيمات الملح المتجمعة في الماء قبل الذوبان.','الرسم نموذج مبسّط للجسيمات.'],
 ['الذوبان','تجذب جزيئات الماء القطبية أيونات الملح، فتنفصل وتنتشر في الماء.','المذاب لم يختفِ، بل انتشر.'],
 ['محلول متجانس','توزّع الأيونات بانتظام يفسّر تجانس المحلول.','المذاب موجود حتى إن لم نره بالعين.'],
 ['الذوبانية','هي أقصى كمية من المذاب تذوب في مقدار معين من المذيب عند درجة حرارة محددة.','التحريك قد يسرّع الذوبان، لكنه ليس بالضرورة زيادة في الذوبانية.']
 ],i=>i<4?mixture(i):frame('المحلول المشبع يحتوي مقدارًا أقصى من المذاب في ظروف محددة',focus(false,rect(135,34,330,240,'#e1f2f5','#6faebc')+Array.from({length:27},(_,j)=>circ(161+(j%9)*34,83+Math.floor(j/9)*53,7,j%2?'#7774b8':'#e1a75a')).join(''))+focus(true,Array.from({length:8},(_,j)=>circ(163+j*38,252,7,'#bd9153')).join('')+tx(300,299,'مذاب زائد غير ذائب',22,{bold:true})),324),q('ما المصطلح الذي يصف المادة التي تذوب في المذيب؟',['المذيب','المخلوط غير المتجانس','المذاب','الذوبانية'],2,'المذاب هو المادة التي تذوب في المذيب.'),'experiment.webp')
});
