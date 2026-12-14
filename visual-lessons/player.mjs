import {pilots} from './pilot-data.mjs';
import {lessons,lessonKey,audioSource,validRanges} from './manifest.mjs';
import {prepareAudio} from './audio-cache.mjs';
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x};
export function mountVisualLesson(host,path,skill){
 const key=lessonKey(path,skill),entry=lessons[key],pilot=pilots[key];
 if(!entry||!pilot||!validRanges(entry,pilot.steps.length)){host.textContent='لم يُعتمد شرح مرئي لهذا الدرس بعد.';return {stop(){}}}
 const source=audioSource(entry), audio=new Audio();audio.preload='none';
 const speaker=el('div','qvl-speaker'), mascot=el('img','qvl-mascot');
 mascot.src=new URL('../assets/visual-v2/mascot/'+pilot.mascot,import.meta.url);mascot.alt='';mascot.loading='lazy';
 const speakerText=el('div','qvl-speaker-text'),speakerTitle=el('strong','', 'قَبَس يشرح لك'),status=el('span','qvl-status','تابع الخطوة معي');
 speakerText.append(speakerTitle,status);speaker.append(mascot,speakerText);
 const notice=el('p','qvl-notice',source?.temporary?'معاينة تطويرية: الصوت يُحمّل من رابط مؤقت.':source?'':'التسجيل الدائم غير متوفر بعد. يمكنك متابعة الشرح بصريًا.');
 notice.hidden=!notice.textContent;notice.setAttribute('role','status');
 const stage=el('div','qvl-stage'),visual=el('div','qvl-visual'),copy=el('div','qvl-copy'),stepLabel=el('p','qvl-step'),title=el('h4',''),description=el('p',''),tip=el('p','qvl-tip');copy.append(speaker,stepLabel,title,description,tip);stage.append(visual,copy);
 const controls=el('div','qvl-controls q-workspace-actions'),progress=el('div','qvl-progress');progress.setAttribute('aria-label','خطوات الشرح');
 const makeButton=(label,handler,primary=false)=>{const b=el('button','btn '+(primary?'primary':'secondary'),label);b.type='button';b.addEventListener('click',handler);return b};
 let index=0,run=false,serial=0,frame=0,timer=0,controller=null,prepared=null,active=false,disposed=false;
 function setSpeaking(on){speaker.classList.toggle('is-speaking',on);status.textContent=on?'أشرح لك الآن…':'تابع الخطوة معي'}
 function message(t){notice.textContent=t;notice.hidden=!t}
 const play=makeButton('تشغيل الشرح',()=>active?stop():start(false),true),auto=makeButton('تشغيل متتابع',()=>active?stop():start(true)),prev=makeButton('السابق',()=>select(index-1)),next=makeButton('التالي',()=>select(index+1)),restart=makeButton('من البداية',()=>select(0));
 controls.append(play,auto,prev,next,restart);
 const check=el('section','learning-box');
 if(pilot.question){
   const {prompt,choices,correct,explanation}=pilot.question;
   const feedback=el('p','');feedback.setAttribute('role','status');
   const answers=el('div','q-workspace-actions');
   choices.forEach((label,i)=>{
     const button=makeButton(label,()=>{
       feedback.textContent=i===correct?'صحيح. '+explanation:'جرّب مرة أخرى. بأي عملية نعكس القسمة؟';
     });
     button.dir='ltr';
     answers.append(button);
   });
   check.append(el('h4','','تحقّق من فهمك'),el('p','',prompt),answers,feedback);
 }
 const dots=pilot.steps.map((_,i)=>{const b=makeButton(ar(i+1),()=>select(i));b.setAttribute('aria-label','الخطوة '+ar(i+1));progress.append(b);return b});
 function render(){const d=pilot.steps[index];stepLabel.textContent='الخطوة '+ar(index+1)+' من '+ar(pilot.steps.length);title.textContent=d[0];description.textContent=d[1];tip.textContent=d[2];visual.innerHTML=pilot.visual(index);prev.disabled=index===0;next.disabled=index===pilot.steps.length-1;check.hidden=!pilot.question||!next.disabled;dots.forEach((b,i)=>b.setAttribute('aria-current',i===index?'step':'false'))}
 function stop(){serial++;active=false;run=false;controller?.abort();controller=null;cancelAnimationFrame(frame);clearTimeout(timer);audio.onplaying=audio.onwaiting=audio.onpause=audio.ontimeupdate=audio.onended=audio.onerror=audio.onloadedmetadata=audio.onseeked=null;audio.pause();setSpeaking(false);play.textContent='تشغيل الشرح';auto.textContent='تشغيل متتابع'}
 function select(i){if(i<0||i>=pilot.steps.length)return;stop();index=i;render()}
 async function start(sequence){if(disposed||!source){message('التسجيل غير متوفر. تابع الخطوات بصريًا.');return}
   stop();active=true;run=sequence;const id=serial;const range=entry.ranges[index];play.textContent='إيقاف الشرح';auto.textContent='إيقاف الشرح';controller=new AbortController();
   try{
    // Preload only after the student's play gesture, never on page load.
    audio.preload='auto';
    if(!prepared){const p=await prepareAudio(source,controller.signal);if(id!==serial||disposed){if(p.object)URL.revokeObjectURL(p.url);return}prepared=p;audio.src=p.url}
    if(id!==serial||disposed)return;
    const live=()=>id===serial&&active&&!disposed;
    let done=false;
    const finish=()=>{if(!live()||done)return;done=true;const advance=run&&index+1<pilot.steps.length;stop();if(advance){index++;render();timer=setTimeout(()=>start(true),650)}};
    const tick=()=>{if(!live()||done)return;if(audio.currentTime>=range[1]-0.025)return finish();if(!audio.paused)frame=requestAnimationFrame(tick)};
    const fail=()=>{if(live()){stop();message('تعذّر تشغيل الصوت. تحقّق من الاتصال أو اضغط تشغيل مرة أخرى.')}};
    audio.onplaying=()=>{if(!live())return;if(audio.currentTime<range[0]-0.08){audio.currentTime=range[0];return}setSpeaking(true);cancelAnimationFrame(frame);tick()};
    audio.onwaiting=()=>setSpeaking(false);audio.onpause=()=>setSpeaking(false);audio.ontimeupdate=()=>{if(live()&&audio.currentTime>=range[1]-0.025)finish()};audio.onended=finish;audio.onerror=fail;
    const begin=()=>{if(!live())return;try{audio.currentTime=range[0];audio.play().catch(fail)}catch{fail()}};
    if(audio.readyState>=1)begin();else{audio.onloadedmetadata=begin;audio.load()}
    if(!source.temporary)message('');
   }catch{if(id===serial&&!disposed){stop();message('تعذّر فتح التسجيل. اضغط تشغيل مرة أخرى.')}}
 }
 function dispose(){if(disposed)return;disposed=true;stop();observer.disconnect();window.removeEventListener('pagehide',dispose);audio.removeAttribute('src');audio.load();if(prepared?.object)URL.revokeObjectURL(prepared.url)}
 const observer=new MutationObserver(()=>{if(!host.isConnected)dispose()});observer.observe(document.body,{childList:true,subtree:true});window.addEventListener('pagehide',dispose,{once:true});
 host.replaceChildren(notice,stage,progress,controls,check);render();
 if(!source){play.disabled=auto.disabled=true}
 return {stop,dispose};
}
