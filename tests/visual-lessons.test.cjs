const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const inv=JSON.parse(fs.readFileSync(path.join(root,'visual-lessons/inventory.json'),'utf8'));
test('full inventory matches the existing 222-summary library',()=>{
 assert.equal(inv.length,222);
 assert.equal(new Set(inv.map(x=>x.path+'|'+x.skill)).size,222);
 for(const e of inv)assert.ok(fs.existsSync(path.join(root,'lesson-summaries',e.path,e.skill+'.json')),e.path+' '+e.skill);
});
test('published catalogue matches inventory: all 222 curated lessons, no planned lessons remain',async()=>{
 const {published,hasVisualLesson}=await import('../visual-lessons/catalog.mjs');
 assert.equal(Object.keys(published).length,222);
 for(const e of inv)assert.equal(hasVisualLesson(e.path,e.skill),e.status==='published');
 assert.equal(hasVisualLesson('timss4math','8-1'),true);
});
test('each published lesson uses the approved curriculum summary, visual steps and a correct-index question',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const all=new Set();
 for(const [k,p] of Object.entries(published)){
   const [course,skill]=k.split('|'),data=JSON.parse(fs.readFileSync(path.join(root,'lesson-summaries',course,skill+'.json'),'utf8'));
   assert.equal(data.status,'approved');assert.equal(data.path,course);assert.equal(data.skill,skill);
   assert.equal(data.references.student.reviewed,true);
   assert.ok(p.steps.length>=4);assert.ok(p.question);assert.ok(p.question.correct>=0&&p.question.correct<p.question.choices.length);
   assert.ok(p.question.explanation);assert.ok(['explain.webp','experiment.webp'].includes(p.mascot));
   p.steps.forEach((d,i)=>{assert.equal(d.length,3);assert.ok(d.every(x=>typeof x==='string'&&x.trim()));const svg=p.visual(i);assert.match(svg,/<svg\b/);assert.doesNotMatch(svg,/undefined|NaN|<script|onload=|javascript:/);assert.match(svg,/aria-label=/);all.add(svg)});
 }
 assert.ok(all.size>40);
});
test('silent player is independent of audio, and new modules are precached',async()=>{
 const sw=fs.readFileSync(path.join(root,'service-worker.js'),'utf8'),player=fs.readFileSync(path.join(root,'visual-lessons/player.mjs'),'utf8'),app=fs.readFileSync(path.join(root,'qabas-learn-master.js'),'utf8');
 assert.doesNotMatch(player,/new Audio|audioSource|prepareAudio|speechSynthesis|\.mp3|fetch\(/);
 assert.match(app,/m\.hasVisualLesson\(path,skill\)/);
 assert.match(sw,/visual-lessons\/\x27\+file/);for(const f of ['player.mjs','catalog.mjs','pilot-data.mjs','silent-data.mjs','science-data.mjs','math-layout.mjs','batch-arithmetic.mjs','batch-geometry.mjs','batch-fractions.mjs','batch-grade4-science.mjs','batch-grade8-science.mjs','batch-grade8-rational.mjs','batch-grade8-roots.mjs','batch-grade8-ratios.mjs','batch-grade8-geometry.mjs','batch-grade8-measurement.mjs','batch-grade8-algebra.mjs','batch-grade8-data-probability.mjs'])assert.ok(sw.includes("'"+f+"'"));
 assert.doesNotMatch(sw,/v3b\.fal\.media|visual-lessons\/v1\/.*\.mp3/);
 const {stepDuration}=await import('../visual-lessons/player.mjs');
 assert.ok(stepDuration(['اقرأ','العدد',''])>=7500);
 assert.ok(stepDuration([Array(130).fill('كلمة').join(' ')])<=16000)
});
test('silent player supports manual steps, automatic play, pause, restart, quiz and cleanup',async()=>{
 const saved={};for(const k of ['document','window','MutationObserver','setTimeout','clearTimeout','Audio'])saved[k]=global[k];
 class Elem{
  constructor(tag){this.tagName=tag;this.children=[];this.events={};this.attrs={};this.className='';this._text='';this.hidden=false;this.disabled=false;this.isConnected=true;this.classList={add(){},remove(){}}}
  get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('')}
  set textContent(v){this._text=String(v);this.children=[]}
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this._text='';this.children=children}
  addEventListener(k,cb){this.events[k]=cb}
  removeEventListener(k){delete this.events[k]}
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k]}
  set innerHTML(v){this.html=v;this.children=[new Elem('svg')]}
  get firstElementChild(){return this.children[0]}
  click(){if(!this.disabled)this.events.click?.()}
  focus(){global.document.activeElement=this}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
  querySelector(tag){return this.children.find(x=>x.tagName===tag)||null}
  scrollIntoView(){this.scrolled=true}
 }
 let todo=null,created=0,documentEvents={};const fire=()=>{const cb=todo;todo=null;cb()};
 global.document={body:new Elem('body'),createElement:tag=>new Elem(tag),addEventListener:(k,cb)=>documentEvents[k]=cb,removeEventListener:k=>delete documentEvents[k],hidden:false};
 global.window={addEventListener(){},removeEventListener(){}};
 global.MutationObserver=class{observe(){}disconnect(){}};
 global.Audio=class{constructor(){created++;throw Error('Silent lessons must never construct Audio')}};
 global.setTimeout=cb=>{todo=cb;return 1};global.clearTimeout=()=>{todo=null};
 try{
 const {mountVisualLesson,mountVisualFocus}=await import('../visual-lessons/player.mjs');
 const host=new Elem('div'),m=mountVisualLesson(host,'timss4math','1-3');
 const [stage,progress,controls,check]=host.children,[prev,next,auto,restart]=controls.children;
 assert.equal(created,0);assert.equal(prev.disabled,true);assert.equal(check.hidden,true);assert.equal(progress.children[0].attrs['aria-current'],'step');assert.equal(progress.children[0].attrs['data-qvl-step'],'current');assert.equal(progress.children[1].attrs['data-qvl-step'],'upcoming');
 next.click();assert.equal(progress.children[1].attrs['aria-current'],'step');assert.equal(progress.children[0].attrs['data-qvl-step'],'visited');prev.click();assert.equal(progress.children[0].attrs['aria-current'],'step');
 auto.click();assert.equal(auto.attrs['aria-pressed'],'true');fire();assert.equal(progress.children[1].attrs['aria-current'],'step');auto.click();assert.equal(todo,null);
 progress.children[3].click();assert.equal(next.disabled,true);assert.equal(check.hidden,false);const [,,answers,feedback]=check.children;answers.children[0].click();assert.match(feedback.textContent,/جرّب/);assert.equal(answers.children[0].attrs['data-qvl-answer'],'wrong');assert.equal(answers.children[0].children[1].textContent,'×');assert.equal(feedback.attrs['data-qvl-result'],'wrong');answers.children[1].click();assert.match(feedback.textContent,/أحسنت/);assert.equal(answers.children[1].attrs['data-qvl-answer'],'correct');assert.equal(answers.children[1].children[1].textContent,'✓');assert.equal(answers.children[1].disabled,true);assert.equal(answers.children[0].attrs['data-qvl-answer'],undefined);restart.click();assert.equal(feedback.attrs['data-qvl-result'],undefined);assert.equal(progress.children[1].attrs['data-qvl-step'],'upcoming');assert.equal(progress.children[0].attrs['aria-current'],'step');
 auto.click();for(let i=0;i<4;i++){assert.ok(todo);fire()}assert.equal(todo,null);assert.equal(auto.attrs['aria-pressed'],'false');assert.equal(progress.children[3].attrs['aria-current'],'step');
 m.dispose();assert.equal(todo,null);assert.equal(documentEvents.visibilitychange,undefined);
 const second=new Elem('div'),m2=mountVisualLesson(second,'timss4math','1-1');
 const [stage2,progress2]=second.children,copy2=stage2.children[2],description2=copy2.children[3];
 progress2.children[1].click();
 assert.deepEqual(description2.children.filter(e=>e.tagName==='mark').map(e=>e.textContent),['دورة الآحاد','دورة الألوف']);
 progress2.children[3].click();
 const formula=description2.children.find(e=>e.tagName==='mark').children[0];
 assert.equal(formula.className,'qvl-math-expression');assert.equal(formula.dir,'rtl');
 assert.deepEqual(formula.children.map(e=>e.textContent),['٣','+','٦٠','+','٢٠٠','+','٧٠٠٠','+','٤٠٠٠٠٠']);
 m2.dispose();
 const entry=new Elem('section'),f=mountVisualFocus(entry,'timss4math','1-3','عنوان الدرس');
 const [launch,dialog]=entry.children,[header,holder]=dialog.children,[heading,exit]=header.children;
 assert.equal(dialog.open,undefined);assert.equal(launch.attrs['aria-haspopup'],'dialog');
 assert.equal(launch.attrs['aria-label'],'شاهد وتعلّم');assert.match(launch.textContent,/شرح مرئي تفاعلي خطوة بخطوة/);
 assert.equal(launch.children[0].tagName,'img');assert.equal(launch.children[2].className,'qvl-launch-play');
 launch.click();assert.equal(dialog.open,true);assert.equal(document.activeElement,exit);
 const [scroller,nav]=holder.children,[focusStage,focusCheck]=scroller.children,[focusProgress,focusControls]=nav.children;
 const [focusPrev,focusNext,focusAuto,focusRestart]=focusControls.children;
 scroller.scrollTop=123;focusNext.click();assert.equal(focusProgress.children[1].attrs['aria-current'],'step');assert.equal(scroller.scrollTop,123);assert.equal(focusProgress.children[1].scrolled,undefined);
 focusAuto.click();assert.ok(todo);exit.click();assert.equal(dialog.open,false);assert.equal(todo,null);assert.equal(document.activeElement,launch);
 launch.click();assert.strictEqual(holder.children[0],scroller);assert.equal(focusProgress.children[1].attrs['aria-current'],'step');
 focusProgress.children[3].click();assert.equal(focusCheck.hidden,true);assert.equal(focusStage.hidden,false);assert.equal(focusNext.disabled,false);assert.equal(scroller.scrollTop,123);assert.equal(focusProgress.children[3].scrolled,undefined);
 assert.equal(focusNext.textContent,'تحقّق من فهمك');focusNext.click();assert.equal(focusCheck.hidden,false);assert.equal(focusStage.hidden,true);assert.equal(focusCheck.scrolled,undefined);assert.equal(scroller.scrollTop,123);
 focusPrev.click();assert.equal(focusStage.hidden,false);assert.equal(focusCheck.hidden,true);assert.equal(focusProgress.children[3].attrs['aria-current'],'step');
 focusNext.click();assert.equal(focusCheck.hidden,false);
 focusCheck.children[2].children[1].click();assert.match(focusCheck.children[3].textContent,/أحسنت/);assert.equal(focusNext.attrs['data-qvl-result'],'correct');assert.equal(focusNext.disabled,true);assert.match(focusNext.textContent,/تمّ التحقّق/);
 dialog.events.cancel({preventDefault(){}});assert.equal(dialog.open,false);assert.equal(document.activeElement,launch);
 f.open();assert.match(focusCheck.children[3].textContent,/أحسنت/);f.close();
 // Every rendered answer must have exactly one label, not a raw label plus a formatted copy.
 const {published}=await import('../visual-lessons/catalog.mjs');
 const {cleanNumberStops}=await import('../visual-lessons/player.mjs');
 const {mathRuns,mathTokens,rtlSign}=await import('../visual-lessons/math-layout.mjs');
 const canonical=text=>{
  const cleaned=cleanNumberStops(text);
  return Array.from(mathRuns(cleaned)).reverse().reduce((out,match)=>{
   const parts=mathTokens(match[0]);
   return parts.length>1?out.slice(0,match.index)+parts.map((token,i)=>i%2?rtlSign(token):token).join('')+out.slice(match.index+match[0].length):out;
  },cleaned).replace(/\s+/gu,'');
 };
 let checked=0;
 for(const [key,lesson] of Object.entries(published)){
  const [course,skill]=key.split('|'),host=new Elem('div'),mounted=mountVisualLesson(host,course,skill);
  const buttons=host.children[3].children.find(e=>e.className.includes('qvl-answers')).children;
  assert.equal(buttons.length,lesson.question.choices.length,key);
  assert.equal(new Set(lesson.question.choices).size,buttons.length,key+' duplicate choices in source');
  buttons.forEach((button,i)=>{
   const label=lesson.question.choices[i];
   assert.equal(button.children.length,2,key);
   assert.equal(button.children[0].className,'qvl-answer-label',key);
   assert.equal(button.textContent.replace(/\s+/gu,''),canonical(label),key+' duplicated or altered answer '+i);
   assert.equal(button.children[1].hidden,true,key);
   checked++;
  });
  mounted.dispose();
 }
 assert.equal(checked,668);
 assert.equal(created,0);
 }finally{Object.assign(global,saved)}
});

test('all teaching steps mark only the authored focus and avoid dots next to numerals',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const {cleanNumberStops,focusCopy}=await import('../visual-lessons/player.mjs');
 let count=0;
 for(const [key,lesson] of Object.entries(published)){
  assert.equal(focusCopy[key].length,lesson.steps.length,key);
  lesson.steps.forEach((step,i)=>{
   count++;const svg=lesson.visual(i);
   assert.match(svg,/data-qvl-focus="active"/,key+' step '+i);
   for(const phrase of [].concat(focusCopy[key][i]))assert.ok(cleanNumberStops(step[1]).includes(phrase),key+' step '+i+' '+phrase);
   for(const text of step)assert.doesNotMatch(cleanNumberStops(text),/[٠-٩۰-۹0-9]\.(?=\s|$)/u);
  });
 }
 assert.equal(count,974);
 assert.equal(cleanNumberStops('الصورة القياسية: ٤٠٧٢٦٣.'),'الصورة القياسية: ٤٠٧٢٦٣');
 assert.equal(cleanNumberStops('٣.٥ و 3.5 و ٣٫٥.'),'٣.٥ و 3.5 و ٣٫٥');
 assert.equal(cleanNumberStops('الناتج ٣. نتحقق منه.'),'الناتج ٣؛ نتحقق منه.');
 const {visual}=published['timss4math|1-1'];
 const verbal=visual(4);
 assert.equal((verbal.match(/data-qvl-focus="active"/g)||[]).length,1);
 assert.match(verbal,/data-qvl-focus="active"[^]*أربعمئة وسبعة آلاف/);
 assert.equal((verbal.match(/data-qvl-focus="context"/g)||[]).length,8);
 assert.notEqual(published['timss8science|1-1'].visual(0),published['timss8science|1-1'].visual(1));
});

test('every published lesson has one explicit goal, one actionable cue and valid ordered focus targets per step',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const {lessonGuide}=await import('../visual-lessons/player.mjs');
 assert.equal(Object.keys(lessonGuide).length,222);
 for(const [key,p] of Object.entries(published)){
  const g=lessonGuide[key];assert.ok(g.goal.length>25,key);assert.equal(g.cues.length,p.steps.length,key);assert.equal(g.targets.length,p.steps.length,key);
  for(let i=0;i<p.steps.length;i++){
   assert.ok(g.cues[i].length>12,key+' '+i);assert.ok(g.targets[i].length>0);
   const count=(p.visual(i).match(/data-qvl-focus="active"/g)||[]).length;
   for(const t of g.targets[i]){const path=String(t).split(':').map(Number);assert.ok(path.every(n=>Number.isInteger(n)&&n>=0));assert.ok(path[0]<count,key+' '+i+' '+t)}
  }
 }
});
test('guide is close to the exact teaching point without obscuring any drawing or caption',async()=>{
 const {guidePlacement,crossesRect}=await import('../visual-lessons/player.mjs');
 const css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');
 const player=fs.readFileSync(path.join(root,'visual-lessons/player.mjs'),'utf8');
 assert.match(player,/overlay.append\(halo,pointer,sprite\);visual.append\(diagram,lane,overlay\)/);
 assert.match(css,/\.qvl-guide-overlay\{[^}]*pointer-events:none[^}]*overflow:hidden/);
 assert.match(css,/\.qvl-guide-lane\{[^}]*overflow:hidden[^}]*contain:paint/);
 assert.match(css,/\.qvl-guide-canvas \.qvl-diagram svg\{[^}]*height:auto;max-height:none/);
 const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
 for(const width of [340,600,940])for(const height of [290,440,750]){
  const size=64,lane={x:width-90,y:0,width:90,height},target={x:width*.35,y:height*.3,width:60,height:32};
  const obstacles=[target,{x:20,y:20,width:width*.15,height:height*.6},{x:width*.7,y:height*.3,width:40,height:60}];
  const p=guidePlacement(width,height,target,size,lane,obstacles);
  assert.ok(['near','lane','local','outline'].includes(p.kind));
  assert.ok(p.x>=0&&p.x+size<=width&&p.y>=0&&p.y+size<=height);
  for(const o of obstacles)assert.ok(!overlap({x:p.x,y:p.y,width:size,height:size},o));
  if(p.start){assert.ok(p.end);assert.ok(!obstacles.some(r=>crossesRect(p.start,p.end,r)));assert.ok(Math.abs(p.end.x-target.x)<target.width+10&&Math.abs(p.end.y-target.y)<target.height+10)}
 }
 // Crowded diagram: never point across the large foreground panel.
 const target={x:80,y:70,width:60,height:30},lane={x:310,y:0,width:90,height:250};
 const p=guidePlacement(400,250,target,64,lane,[{x:8,y:8,width:294,height:234},target]);
 assert.equal(p.kind,'outline');assert.ok(p.x>=310);assert.equal(p.end,null);
 // The reported ordering step now actually highlights the two hundreds digits.
 const {published}=await import('../visual-lessons/catalog.mjs'),{lessonGuide}=await import('../visual-lessons/player.mjs');
 const lesson=published['timss4math|1-5'],scene=lesson.visual(2);
 assert.equal((scene.match(/data-qvl-focus="active"/g)||[]).length,2);
 assert.match(scene,/data-qvl-focus="active"[^]*?>٥<\/text>/);
 assert.match(scene,/data-qvl-focus="active"[^]*?>٨<\/text>/);
 assert.deepEqual(lessonGuide['timss4math|1-5'].targets[2],[0,1]);
});
test('ordering uses a labelled linear number line with clearly proportional distances, not similar bars',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs'),{lessonGuide}=await import('../visual-lessons/player.mjs');
 const p=published['timss4math|1-5'];
 for(const [step,points,low,high] of [[0,[31900,32500,32800],31800,33000],[3,[31900,32500,32800],31800,33000],[4,[4300,4800,5000],4200,5100]]){
  const svg=p.visual(step);
  assert.match(svg,/جزء من خط الأعداد/);assert.match(svg,/كل تدريجة ٣٠٠/);
  const x=[...svg.matchAll(/<circle cx="([^"]+)" cy="129"/g)].map(m=>Number(m[1]));
  assert.equal(x.length,3);
  for(let i=0;i<3;i++)assert.ok(Math.abs(x[i]-(50+(points[i]-low)/(high-low)*500))<1e-8);
  assert.ok(Math.abs((x[1]-x[0])/(x[2]-x[1])-(points[1]-points[0])/(points[2]-points[1]))<1e-8);
  assert.ok(x[1]-x[0]>96&&x[2]-x[1]>96,'number labels must not overlap');
 }
 assert.match(p.visual(0),/الفرق ٦٠٠/);assert.match(p.visual(0),/الفرق ٣٠٠/);
 assert.match(p.visual(3),/aria-label="٣٢٨٠٠ &gt; ٣٢٥٠٠ &gt; ٣١٩٠٠"/);
 assert.deepEqual(lessonGuide['timss4math|1-5'].targets[0],['0:3','1:3','2:3']);
});
test('Arabic formulas keep each numeral intact, start at the right, and preserve comparison meaning',async()=>{
 const {mathTokens,mathVisualOrder,rtlSign}=await import('../visual-lessons/math-layout.mjs');
 assert.deepEqual(mathTokens('٧ × ١٠٠٠ = ٧٠٠٠'),['٧','×','١٠٠٠','=','٧٠٠٠']);
 assert.equal(mathVisualOrder('٧ × ١٠٠٠ = ٧٠٠٠'),'٧٠٠٠ = ١٠٠٠ × ٧');
 assert.equal(mathVisualOrder('٤٠ ÷ ٥ = ٨'),'٨ = ٥ ÷ ٤٠');
 assert.equal(mathVisualOrder('٩ − ٩ = ٠'),'٠ = ٩ − ٩');
 assert.equal(mathVisualOrder('٥٢٨٤٠٠ > ٥٢٦٩٠٠'),'٥٢٦٩٠٠ < ٥٢٨٤٠٠');
 assert.equal(rtlSign('≤'),'≥');
 assert.equal(mathVisualOrder('٣.٥ + ٢٫٥ = ٦'),'٦ = ٢٫٥ + ٣.٥');
 assert.equal(mathVisualOrder('٤٠٧٢٦٣'),'٤٠٧٢٦٣');
 const {published}=await import('../visual-lessons/catalog.mjs');
 const {focusCopy}=await import('../visual-lessons/player.mjs');
 const p=published['timss4math|1-1'];
 assert.deepEqual(focusCopy['timss4math|1-1'][1],['دورة الآحاد','دورة الألوف']);
 assert.match(p.steps[1][1],/دورة الآحاد: ٢٦٣\nدورة الألوف: ٤٠٧/);
 assert.match(p.visual(2),/data-qvl-math="rtl" aria-label="٧ × ١٠٠٠ = ٧٠٠٠">٧٠٠٠ = ١٠٠٠ × ٧<\/text>/);
 const expanded=p.visual(3);
 assert.match(p.steps[3][1],/من الآحاد:\n٣ \+ ٦٠ \+ ٢٠٠ \+ ٧٠٠٠ \+ ٤٠٠٠٠٠/);
 assert.equal((expanded.match(/data-qvl-math="rtl"/g)||[]).length,1);
 assert.match(expanded,/aria-label="٣ \+ ٦٠ \+ ٢٠٠ \+ ٧٠٠٠ \+ ٤٠٠٠٠٠">٤٠٠٠٠٠ \+ ٧٠٠٠ \+ ٢٠٠ \+ ٦٠ \+ ٣<\/text>/);
 assert.match(published['timss4math|1-2'].visual(3),/aria-label="٦ \+ ١٠٠ \+ ٢٠٠٠ \+ ٤٠٠٠٠ \+ ٣٠٠٠٠٠٠">٣٠٠٠٠٠٠ \+ ٤٠٠٠٠ \+ ٢٠٠٠ \+ ١٠٠ \+ ٦<\/text>/);
 const css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');
 assert.match(css,/text-align:right!important;text-align-last:right!important;word-spacing:normal!important/);
 assert.match(css,/\.qvl-details \.qvl-math-expression\{display:inline-flex!important;direction:rtl!important/);
});

test('science pilot: cell comparison, six kingdoms and particle animation teach distinct concepts',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const {lessonGuide}=await import('../visual-lessons/player.mjs');
 const cells=published['timss4science|1-1'],kingdoms=published['timss4science|1-2'],mix=published['timss8science|1-1'];
 assert.deepEqual([cells.steps.length,kingdoms.steps.length,mix.steps.length],[11,5,7]);
 assert.equal(cells.steps[8][0],'أوجه الشبه');assert.equal(cells.steps[9][0],'أوجه الاختلاف');
 assert.match(cells.visual(5),/data-qvl-focus="active" class="cellpart"><rect x="337"/);
 assert.match(cells.visual(10),/خلية عضلية[^]*نسيج عضلي[^]*عضو: القلب[^]*جهاز الدوران/);
 assert.equal((kingdoms.visual(0).match(/data-qvl-focus="active"/g)||[]).length,6);
 assert.match(kingdoms.visual(3),/نواة محاطة بغشاء/);
 assert.equal((mix.visual(3).match(/class="qvl-science-particle"/g)||[]).length,8);
 for(const i of [0,1,2,4,5,6])assert.doesNotMatch(mix.visual(i),/qvl-science-particle/);
 for(const sign of ['+','−'])assert.equal(mix.visual(3).split('</g>').filter(x=>x.includes('class="qvl-science-particle"')&&x.includes('>'+sign+'</text>')).length,4);
 assert.match(mix.visual(5),/ملح زائد غير ذائب/);
 assert.match(mix.question.explanation,/لم تختبر التجربة أقصى كمية/);
 assert.equal(lessonGuide['timss8science|1-1'].targets[4][0],'0:0');
 const css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');
 assert.match(css,/@keyframes qvl-ion-dispersal/);
 assert.match(css,/prefers-reduced-motion:reduce[^\n]*qvl-science-particle\{animation:none\}/);
});

test('kingdoms use six local licensed photos and preserve their placement in all five steps',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const k=published['timss4science|1-2'];
 const assets=['bacteria','archaea','protist','fungi','plant','animal'];
 const sw=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
 const credits=fs.readFileSync(path.join(root,'visual-lessons/science-photo-credits.html'),'utf8');
 const frames=[];
 for(let i=0;i<5;i++){
  const svg=k.visual(i);
  const photos=[...svg.matchAll(/<image class="qvl-kingdom-photo" data-kingdom-photo="([^"]+)" x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"[^>]+href="([^"]+)"/g)];
  assert.deepEqual(photos.map(p=>p[1]),assets);
  assert.ok(photos.every(p=>p[6].endsWith('/science-photos/'+p[1]+'.webp')));
  frames.push(photos.map(p=>p.slice(1,6)));
  assert.match(svg,/مصادر الصور وتراخيصها/);
 }
 for(const frame of frames)assert.deepEqual(frame,frames[0]);
 for(const name of assets){
  const b=fs.readFileSync(path.join(root,'visual-lessons/science-photos/'+name+'.webp'));
  assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');
  assert.ok(b.length>1000);assert.ok(credits.includes('science-photos/'+name+'.webp'));assert.ok(sw.includes("'"+name+"'"));
 }
 assert.match(credits,/CC BY-SA 3.0/);assert.match(credits,/CC BY-SA 4.0/);assert.match(credits,/CC0 1.0/);
 assert.match(sw,/science-photo-credits\.html/);
});

test('stirring comparison animates only the stirred spoon and shows equal solute counts with different rates',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const mix=published['timss8science|1-1'],svg=mix.visual(6);
 assert.equal((svg.match(/class="qvl-stir-spoon"/g)||[]).length,1);
 assert.equal((svg.match(/data-cup="stirred"[^>]+--duration:2400ms/g)||[]).length,8);
 assert.equal((svg.match(/data-cup="still"[^>]+--duration:5600ms/g)||[]).length,8);
 assert.match(svg,/--finish:2900ms/);assert.match(svg,/--finish:6100ms/);
 assert.match(svg,/ذاب المقدار نفسه في الكوبين/);
 assert.match(svg,/لا قياس زمني فعلي/);
 const css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');
 assert.match(css,/@keyframes qvl-stir-spoon/);
 assert.match(css,/prefers-reduced-motion:reduce[^\n]*qvl-stir-done\{animation:none\}/);
});

test('batch v7 integrates all 22 newly curated lessons with local science media and motion',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const {batchMath}=await import('../visual-lessons/batch-math.mjs');
 const {batchScience}=await import('../visual-lessons/batch-science.mjs');
 assert.equal(Object.keys(batchMath).length,19);assert.equal(Object.keys(batchScience).length,3);
 for(const k of [...Object.keys(batchMath),...Object.keys(batchScience)])assert.equal(inv.find(e=>e.path+'|'+e.skill===k).status,'published');
 for(const name of ['roots','seedling','fern','moss','fish','jellyfish','sparrow','bat']){
  const b=fs.readFileSync(path.join(root,'visual-lessons/science-photos/'+name+'.webp'));
  assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(b.length>1000);
  assert.ok(fs.readFileSync(path.join(root,'visual-lessons/science-photo-credits.html'),'utf8').includes('science-photos/'+name+'.webp'));
  assert.ok(fs.readFileSync(path.join(root,'service-worker.js'),'utf8').includes("'"+name+"'"));
 }
 const plants=published['timss4science|2-1'],animals=published['timss4science|2-2'],acid=published['timss8science|1-2'];
 assert.match(plants.visual(1),/qvl-water-flow/);assert.match(plants.visual(3),/fern.webp/);
 assert.match(animals.visual(0),/fish.webp/);assert.match(animals.visual(3),/bat.webp/);
 assert.match(acid.visual(4),/qvl-litmus-dip/);assert.match(acid.visual(4),/qvl-litmus-red/);
 const css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');assert.match(css,/@keyframes qvl-water-flow/);assert.match(css,/@keyframes qvl-litmus-change/);
 assert.match(css,/prefers-reduced-motion:reduce[^\n]*qvl-water-flow[^\n]*animation:none/);
});

test('litmus explicitly demonstrates acid, base and neutral with correct colors and an application question',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const l=published['timss8science|1-2'];
 assert.equal(l.steps.length,8);
 assert.match(l.steps[4][1],/الزرقاء إلى الأحمر/);
 assert.match(l.visual(4),/qvl-litmus-red"[^>]*fill="#c94c4b"/);
 assert.match(l.steps[5][1],/الحمراء إلى الأزرق/);
 assert.match(l.visual(5),/qvl-litmus-blue"[^>]*fill="#427cba"/);
 assert.match(l.steps[6][1],/لا يتغيّر لون ورقتي/);
 assert.match(l.visual(6),/qvl-litmus-dip/);
 assert.doesNotMatch(l.visual(6),/qvl-litmus-change/);
 assert.match(l.visual(6),/لا يتغيّر اللونان/);
 assert.equal(l.question.choices[l.question.correct],'قاعدي');
 const css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');
 assert.match(css,/@keyframes qvl-litmus-change\{0%,38%\{opacity:0\}/);
 assert.match(css,/prefers-reduced-motion:reduce[^\n]*qvl-litmus-change\{animation:none\}/);
});

test('visual focus fits the actual landscape stage and never scrolls ancestors when changing step',()=>{
 const app=fs.readFileSync(path.join(root,'qabas-learn-master.js'),'utf8'),player=fs.readFileSync(path.join(root,'visual-lessons/player.mjs'),'utf8'),css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');
 assert.match(app,/m\.mountVisualFocus\(panel,path,skill,course.title\)/);
 assert.match(player,/dialog.showModal\(\)/);
 assert.match(player,/dialog.addEventListener\('cancel'/);
 assert.match(player,/scrollArea.append\(stage,check\);nav.append\(progress,controls\)/);
 assert.match(css,/\.qvl-focus-dialog\[open\]\{display:flex;flex-direction:column\}/);
 assert.match(css,/\.qvl-focus-dialog\{[^}]*height:100dvh/);
 assert.match(css,/\.qvl-focus-scroll\{flex:1;min-height:0;overflow:auto/);
 assert.match(css,/\.qvl-focus-nav\{flex:none/);
 assert.match(css,/\.qvl-focus-dialog \.qvl-diagram svg\{width:100%;height:auto;max-height:none/);
 assert.match(css,/grid-template-rows:auto minmax\(0,1fr\);align-items:stretch/);
 assert.match(css,/container-type:size;container-name:qvl-diagram-fit/);
 assert.match(css,/width:min\(100%,calc\(max\(0px,100cqh - 2px\) \* var\(--qvl-aspect,1\.6\)\)\)/);
 assert.match(css,/\.qvl-focus-scroll \.qvl-guide-lane\{grid-column:2;grid-row:1;height:100%/);
 assert.match(css,/overflow-anchor:none/);
 assert.doesNotMatch(player,/\.scrollIntoView\s*\(|scrollTop\s*=/);
 assert.match(player,/progress\.scrollBy\(\{left:delta,top:0,behavior:'instant'\}\)/);
 assert.doesNotMatch(css,/\.qvl-focus-dialog \.qvl-diagram svg\{max-height:(?:clamp|240px)/);
});

test('arithmetic batch has all grade-four chapters 4–7 and distinct lesson-specific visual stages',async()=>{
 const {arithmeticLessons,arithmeticGuide}=await import('../visual-lessons/batch-arithmetic.mjs');
 assert.equal(Object.keys(arithmeticLessons).length,31);
 for(const [key,p] of Object.entries(arithmeticLessons)){
  assert.equal(inv.find(e=>e.path+'|'+e.skill===key).status,'published');
  assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,p.steps.length,key);
  assert.ok(arithmeticGuide[key].goal);
 }
 assert.match(arithmeticLessons['timss4math|5-6'].steps[1][1],/نكتب ٤ وننقل ٢/);
 assert.match(arithmeticLessons['timss4math|6-4'].steps[2][1],/٣٤ × ٢٠ = ٦٨٠/);
 assert.match(arithmeticLessons['timss4math|6-6'].steps[3][1],/٦٠٥٠ \+ ٩٠٧٥٠ = ٩٦٨٠٠/);
 assert.match(arithmeticLessons['timss4math|7-8'].steps[2][1],/أكتب ٠ في العشرات/);
 assert.match(arithmeticLessons['timss4math|7-6'].steps[2][1],/صف إضافي/);
});

test('all 45 newly authored geometry, measurement and fraction lessons complete Grade 4 mathematics',async()=>{
 const {geometryLessons}=await import('../visual-lessons/batch-geometry.mjs');
 const {fractionLessons}=await import('../visual-lessons/batch-fractions.mjs');
 const {published}=await import('../visual-lessons/catalog.mjs');
 assert.equal(Object.keys(geometryLessons).length,25);assert.equal(Object.keys(fractionLessons).length,20);
 assert.equal(Object.keys(published).filter(k=>k.startsWith('timss4math|')).length,99);
 for(const [k,v] of Object.entries({...geometryLessons,...fractionLessons})){
  assert.equal(v.steps.length,4,k);assert.equal(new Set(v.steps.map((_,i)=>v.visual(i))).size,4,k+' has repeated visual frames');
  assert.equal(inv.find(e=>e.path+'|'+e.skill===k).status,'published');
 }
 assert.equal(fractionLessons['timss4math|12-10'].question.correct,1);
 assert.match(fractionLessons['timss4math|12-11'].steps[3][1],/٤٫٤٥/);
});

test('all 16 remaining grade-four science lessons are complete, photographs local, phenomena animated and simulation-labelled',async()=>{
 const {grade4ScienceLessons}=await import('../visual-lessons/batch-grade4-science.mjs');
 const {published}=await import('../visual-lessons/catalog.mjs');
 assert.equal(Object.keys(grade4ScienceLessons).length,16);
 assert.equal(Object.keys(published).filter(k=>k.startsWith('timss4science|')).length,20);
 const svgs=Object.values(grade4ScienceLessons).flatMap(lesson=>lesson.steps.map((s,i)=>lesson.visual(i)));
 assert.equal(svgs.length,65);assert.equal(new Set(svgs).size,65);
 for(const n of ['frog','grasshopper','camel','fossil','condensation']){
   const photo=path.join(root,'visual-lessons','science-photos',n+'.webp');
   assert.ok(fs.statSync(photo).size>10000,n);
   assert.ok(svgs.some(s=>s.includes('/science-photos/'+n+'.webp')),n);
   assert.match(fs.readFileSync(path.join(root,'visual-lessons','science-photo-credits.html'),'utf8'),new RegExp('science-photos/'+n+'[.]webp'));
   assert.match(fs.readFileSync(path.join(root,'service-worker.js'),'utf8'),new RegExp("'"+n+"'"));
 }
 assert.ok(svgs.filter(s=>s.includes('qvl-sc-')).length>=10);
 const css=fs.readFileSync(path.join(root,'qabas-learn-master.css'),'utf8');
 assert.match(css,/prefers-reduced-motion:reduce[^]*qvl-sc-flow[^}]*animation:none/);
 for(const [key,lesson] of Object.entries(grade4ScienceLessons)){assert.equal(lesson.steps.length,key==='timss4science|3-2'?5:4);assert.equal(new Set(lesson.question.choices).size,3);}
 const changes=published['timss4science|3-2'];
 assert.deepEqual(changes.steps.map(([title])=>title),['الانصهار','التجمّد','التبخّر','التكثّف','تكوّن الصدأ']);
 const model=changes.visual(3);
 assert.match(model,/x1="383" y1="109" x2="217" y2="109"/);
 assert.equal((model.match(/class="qvl-sc-condense"/g)||[]).length,6);
 assert.match(model,/بخار الماء في الهواء/);
 assert.match(changes.question.choices[changes.question.correct],/بخار الماء في الهواء.*تكوّن الصدأ/);
});

test('all 18 remaining grade-eight science lessons use unique models and one valid check',async()=>{
 const {grade8ScienceLessons}=await import('../visual-lessons/batch-grade8-science.mjs');
 const {published}=await import('../visual-lessons/catalog.mjs');
 assert.equal(Object.keys(grade8ScienceLessons).length,18);
 assert.equal(Object.keys(published).filter(k=>k.startsWith('timss8science|')).length,20);
 const svgs=Object.values(grade8ScienceLessons).flatMap(lesson=>lesson.steps.map((s,i)=>lesson.visual(i)));
 assert.equal(svgs.length,72);assert.equal(new Set(svgs).size,72);
 for(const lesson of Object.values(grade8ScienceLessons)){assert.equal(lesson.steps.length,4);assert.equal(new Set(lesson.question.choices).size,3);}
 assert.match(grade8ScienceLessons['timss8science|3-2'].visual(0),/qvl-sc-breathe-down/);
 assert.match(grade8ScienceLessons['timss8science|3-2'].visual(1),/qvl-sc-breathe-up/);
 assert.match(grade8ScienceLessons['timss8science|5-1'].visual(0),/qvl-sc-vibrate/);
});

test('all nine rational-number lessons have distinct, curriculum-specific visual explanations',async()=>{
 const {grade8RationalLessons:L}=await import('../visual-lessons/batch-grade8-rational.mjs');
 assert.equal(Object.keys(L).length,9);
 for(let n=1;n<=9;n++){const p=L['timss8math|2-'+n];assert.equal(p.steps.length,4);assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,4);}
 const comparison=L['timss8math|2-2'].visual(3);
 assert.match(comparison,/&lt;/);assert.doesNotMatch(comparison,/&gt;/);
 assert.match(L['timss8math|2-9'].visual(3),/−٣/);
});

test('all six roots, real numbers and coordinate lessons use distinct visual models',async()=>{
 const {grade8RootsLessons:L}=await import('../visual-lessons/batch-grade8-roots.mjs');
 assert.equal(Object.keys(L).length,6);
 for(let n=1;n<=6;n++){const p=L['timss8math|3-'+n];assert.equal(p.steps.length,4);assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,4);}
 assert.match(L['timss8math|3-5'].visual(2),/الوتر هو الجذر الرئيس/);
 assert.match(L['timss8math|3-6'].visual(2),/شبكة مربعة/);
});

test('all thirteen ratio, proportion and percentage lessons have original focused examples',async()=>{
 const {grade8RatiosLessons:L}=await import('../visual-lessons/batch-grade8-ratios.mjs');
 assert.equal(Object.keys(L).length,13);
 for(const p of Object.values(L)){assert.equal(p.steps.length,4);assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,4);}
 assert.match(L['timss8math|4-4'].visual(3),/٣٠ م²/);
 assert.match(L['timss8math|5-6'].visual(3),/انخفاضًا ٢٠٪/);
});

test('all eight Grade 8 geometry and transformation lessons have targeted geometric scenes',async()=>{
 const {grade8GeometryLessons:L}=await import('../visual-lessons/batch-grade8-geometry.mjs');
 assert.equal(Object.keys(L).length,8);
 for(const p of Object.values(L)){assert.equal(p.steps.length,4);assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,4);}
 assert.match(L['timss8math|6-3'].visual(3),/٩٠°/);
 assert.match(L['timss8math|6-7'].visual(3),/−٣/);
});

test('all ten Grade 8 measurement lessons illustrate measured shapes, volume and nets',async()=>{
 const {grade8MeasurementLessons:L}=await import('../visual-lessons/batch-grade8-measurement.mjs');
 assert.equal(Object.keys(L).length,10);
 for(const p of Object.values(L)){assert.equal(p.steps.length,4);assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,4);}
 assert.match(L['timss8math|7-8'].visual(3),/٢٨ ط سم²/);
 assert.match(L['timss8math|7-9'].visual(3),/٩٦ سم²/);
 assert.match(L['timss8math|7-10'].visual(3),/٣٦ ط سم³/);
});

test('all Grade 8 algebra and data lessons have four focused scenes and original checks',async()=>{
 const {grade8AlgebraLessons:A}=await import('../visual-lessons/batch-grade8-algebra.mjs');
 const {grade8DataLessons:D}=await import('../visual-lessons/batch-grade8-data-probability.mjs');
 assert.equal(Object.keys(A).length,19);assert.equal(Object.keys(D).length,13);
 for(const p of Object.values({...A,...D})){assert.equal(p.steps.length,4);assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,4);assert.equal(new Set(p.question.choices).size,3);}
 assert.match(A['timss8math|8-7'].visual(2),/سالب ٤/);
 assert.match(A['timss8math|9-7'].visual(2),/١، ٢/);
 assert.match(D['timss8math|10-3'].visual(3),/٣٦٠°/);
 assert.match(D['timss8math|11-5'].visual(3),/١٢٠ طالبًا/);
 const inventory=require('../visual-lessons/inventory.json');assert.ok(inventory.every(x=>x.status==='published'));
});

test('new algebra comparison symbols are not bidi-mirrored and stem leaves stay separate',async()=>{
 const {grade8AlgebraLessons:A}=await import('../visual-lessons/batch-grade8-algebra.mjs');
 const {grade8DataLessons:D}=await import('../visual-lessons/batch-grade8-data-probability.mjs');
 assert.match(A['timss8math|8-6'].visual(0),/<text[^>]*direction="ltr"[^>]*>≤<\/text>/u);
 assert.match(A['timss8math|8-7'].visual(0),/<text[^>]*direction="ltr"[^>]*>&gt;<\/text>/u);
 assert.match(A['timss8math|8-7'].visual(1),/<text[^>]*direction="ltr"[^>]*>&lt;<\/text>/u);
 assert.match(D['timss8math|10-7'].visual(2),/١، ٤، ٤/u);
});

test('whole catalogue: student copy has Arabic-Indic numerals, unique choices, and supplemental objective-aligned scenes',async()=>{
 const {published}=await import('../visual-lessons/catalog.mjs');
 const {lessonGuide}=await import('../visual-lessons/player.mjs');
 for(const [k,p] of Object.entries(published)){
  const q=p.question;
  for(const v of [...p.steps.flat(),q.prompt,...q.choices,q.explanation,lessonGuide[k].goal,...lessonGuide[k].cues])assert.doesNotMatch(v,/[0-9]/u,k+' '+v);
  assert.equal(new Set(q.choices.map(v=>v.trim())).size,q.choices.length,k);
  assert.equal(new Set(p.steps.map((_,i)=>p.visual(i))).size,p.steps.length,k+' repeated scene');
 }
 const added={'timss4science|6-1':5,'timss4science|6-2':6,'timss8science|6-1':7,'timss8science|7-1':5,'timss8math|7-8':6,'timss8math|8-4':6,'timss8math|2-8':6};
 for(const [k,n] of Object.entries(added))assert.equal(published[k].steps.length,n,k);
 assert.match(published['timss4science|6-2'].visual(4),/grasshopper\.webp/);
 assert.match(published['timss8math|7-8'].visual(5),/١٠٨/);
});
