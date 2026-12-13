/* Qabas visual v2: no storage, grading or navigation changes. */
(() => {
 if (globalThis.location && new URLSearchParams(location.search).get('bahrain')==='off')
   document.documentElement.setAttribute('data-qabas-bahrain-off','');
 const path='./assets/visual-v2/mascot/';
 const heroes={
  student:['مرحبًا بك في قَبَس','نواصل رحلة التعلّم والتميّز','تعلّم • اكتشف • تدرّب • تطوّر'],
  teacher:['مرحبًا بك في مسار المعلم','معًا نصنع التميّز','أدوات للتعليم والتقويم ومتابعة التقدّم'],
  parent:['مرحبًا بك في مسار ولي الأمر','بشراكتك يزدهر مستقبل ابنك','تابع رحلة التعلّم وقدّم الدعم المناسب']
 };
 function image(name,cls){const i=document.createElement('img');i.className=cls;i.src=path+name+'.webp';i.alt='';i.width=384;i.height=384;i.decoding='async';i.loading='lazy';i.setAttribute('aria-hidden','true');i.addEventListener('error',()=>i.remove(),{once:true});return i}
 const roleImage=(...args)=>QabasRoles.roleImage(...args);
 function home(container,role){
   if(!container)return;
   const [greeting,headline,description]=heroes[role]||heroes.student;
   let hero=container.querySelector('#qv2-role-hero');
   if(!hero){
     hero=document.createElement('section');
     hero.id='qv2-role-hero';
     hero.className='qv2-hero qb-no-print';
     container.append(hero);
   }
   hero.dataset.qv2WelcomeRole=role;
   const copy=document.createElement('div');
   const label=document.createElement('strong');
   label.textContent=greeting;
   const title=document.createElement('h3');
   title.textContent=headline;
   const text=document.createElement('p');
   text.textContent=description;
   copy.append(label,title,text);
   hero.replaceChildren(copy,roleImage(role,'qv2-hero-art','lazy'));
 }
 function context(title,id,role,route){
   const family=role==='parent';
   const progress=family?'family':'analyse';
   const key=route.split('~')[0];
   if(/^qb-lessons-/.test(key)||/تعلّم وأتقن|تعلم وأتقن|رفيق (المتعلم|التعلّم|التعلم|المتعلّم)/.test(title))return ['learning','explain'];
   if(/^qb-labs-/.test(key)||/مختبرات/.test(title))return ['labs','experiment'];
   if(/^(?:qb-games-|science-games-)/.test(key)||id==='games'||id==='fourth-math-games'||/الألعاب التعليمية|مغامرات قَبَس/.test(title))return ['games','game'];
   if(/^(?:qb-map-|qb-parent-)|^progress$/.test(key)||/خريطة أدائي|رحلة تقدّمي|رحلة تقدّم ابني/.test(title))return ['progress',progress];
   if(id==='qb-teacher'||id==='teachers'||/رفيق المعلم|صفوفي/.test(title))return ['teacher','organise'];
   if(id==='guide')return ['family','family'];
   if(id==='timss4')return ['learning','welcome'];
   if(id==='timss8')return ['learning','read'];
   if(/لوحة التعلّم|لوحة تعلّم ابني/.test(title))return ['learning',role==='teacher'?'organise':family?'family':'read'];
   if(/^grade[48]-(math|science)-bank/.test(key))return ['assessment','read'];
   if(/^qb-diagnostic-/.test(key))return ['assessment','think'];
   if(id==='mastery'||/خطوات.*نحو الإتقان/.test(title))return ['progress','explore'];
   if(id==='training'||id==='learning-hub')return ['learning','read'];
   return [];
 }
 function heading(detail,title,id,role,route=''){
   const head=detail?.querySelector('.detail-head');if(!head)return;
   const [tone,art]=context(String(title||''),id,role,route);
   if(!art)return;
   head.classList.add('qv2-context');
   head.setAttribute('data-qv2-tone',tone);
   const grade=/timss([48])(?:math|science)?\b|^grade([48])-/.exec(route);
   if(grade)head.setAttribute('data-qv2-grade',grade[1]||grade[2]);
   head.append(image(art,'qv2-context-art'));
 }
 function gameCover(kind,icon){
   const race=kind==='drive';
   return '<span class="qv2-game-cover" data-qv2-game="'+(race?'drive':'treasures')+'" aria-hidden="true">'+
     '<span class="qabas-game-card-icon qabas-icon-tile">'+QabasIcons.html(icon)+'</span>'+
     '<img class="qv2-game-art" src="'+path+(race?'game':'explore')+'.webp" width="384" height="384" alt="" loading="lazy" decoding="async"></span>';
 }
 const poses=Object.freeze({explain:'explain',think:'think',experiment:'experiment',
   retry:'encourage',achievement:'celebrate',review:'reviewing',diagnostic:'think',extend:'explore'});
 function pose(purpose){
   const name=Object.hasOwn(poses,purpose)?poses[purpose]:null;
   return name?'<img class="qv3-pose qb-no-print" src="'+path+name+
     '.webp" width="384" height="384" alt="" loading="lazy" decoding="async">':'';
 }
 globalThis.QabasVisualV2=Object.freeze({home,heading,gameCover,pose,roleImage});
})();
