const server=require('./serve-timss-local.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await require(process.env.QABAS_PLAYWRIGHT||'playwright').chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({serviceWorkers:'block'});
 await p.goto('http://127.0.0.1:8712/qabas-learning/');
 const rows=await p.evaluate(async()=>{
 const m=await import('./timss-sim/local-review.mjs');await m.bankReady;
 return ['timss4math','timss4science','timss8math','timss8science'].flatMap(path=>assessmentScopedPool({path,semester:0},'paper').map(q=>{
 const parts=assessmentCompound(q)?.parts||[];
 const root=document.createElement('div');
 const spec=responseFields(q);
 if(parts.length||spec){
   root.innerHTML=math4Interaction(q,'','');
   const keys=Array.from(root.querySelectorAll(parts.length?'[data-part-key]':'[data-response-id]'),el=>el.dataset.partKey||el.dataset.responseId);
   if(new Set(keys).size!==(parts.length||spec.names.length))throw Error('missing field '+q.id);
   if(parts.length&&[...root.querySelectorAll('[data-assessment-part]')].some(f=>!f.querySelector('input,textarea,select,button')))throw Error('missing control '+q.id);
 }
 const markup=assessmentInteractivePrompt(q);
 root.innerHTML=markup;
 const renderedFractions=root.querySelectorAll('.math4-fraction').length,renderedPowers=root.querySelectorAll('.qb-power').length;
 const t=[q.prompt,...(q.options||[]),...parts.map(x=>x.prompt)].join(' ');
 return {path,renderedFractions,renderedPowers,fields:spec?.names.length||0,chart:!!assessmentCompound(q)?.chart,table:!!q.table,manual:assessmentRequiresReview(q),id:q.id,source:QabasQuestionSources.classify(q),tool:parts.length?'compound':q.digitalItem?.type||q.answerRule?.[0]||q.type||(q.options?'choice':'written'),parts:parts.length,image:!!(q.sourceQuestionImage||q.sourceGraph?.src),gradeable:assessmentCanGrade(q),fraction:/[٠-٩0-9]\/\d|[٠-٩0-9]\/[٠-٩]/.test(t),power:/[²³⁴⁵⁶⁷⁸⁹⁰¹^]/.test(t)};
 }));
 });
 for(const path of new Set(rows.map(r=>r.path))){
 const a=rows.filter(r=>r.path===path);console.log(path,a.length,new Set(a.map(r=>r.id)).size,...['parts','image','gradeable','fraction','power'].map(k=>a.filter(x=>x[k]).length))}
 if(process.env.AUDIT)fs.writeFileSync(process.env.AUDIT,JSON.stringify(rows,null,1));
  assert.equal(new Set(rows.map(r=>r.path+":"+r.id)).size,rows.length);
 assert.equal(await p.evaluate(()=>{
 const q={id:'qa',grade:4,subject:'رياضيات',answerRule:['fraction','1/2']};
 const el=document.createElement('div');
 el.innerHTML=math4Interaction(q,'','');
 const fields=el.querySelectorAll('[data-response-id]');
 if(fields.length!==2||fields[0].dataset.responseId===fields[1].dataset.responseId)return 'ids';
 const button=document.createElement('button');button.id='qa-button';document.body.append(button);
 for(const [a,b,correct] of [['٢','٤',true],['1','2',true],['1','0',false],['','٢',false],['١','',false],['','',false],['1','3',false]]){
 fields[0].value=a;fields[1].value=b;
 const saved=JSON.parse(JSON.stringify(math4Entered(el,true)));
 if(math4Check(q.answerRule,saved)!==correct)return 'grade '+saved;
 fields.forEach(f=>f.value='');qbFillInput(el,q,saved,button.id);
 if(fields[0].value!==a||fields[1].value!==b)return 'restore '+saved;
 }
 button.remove();return 'ok';
 }),'ok');
 const images=await p.evaluate(async()=>{
 const pool=['timss4math','timss4science','timss8math','timss8science'].flatMap(path=>assessmentScopedPool({path,semester:0},'paper'));
 const urls=[...new Set(pool.flatMap(q=>[q.sourceQuestionImage,q.sourceGraph?.src]).filter(Boolean))];
 const results=[];
 async function worker(){
   while(urls.length){
     const src=urls.pop(),img=new Image();
     img.src=src;
     try{await img.decode();results.push([src,img.naturalWidth,img.naturalHeight])}catch{results.push([src,0,0])}
   }
 }
 await Promise.all(Array.from({length:5},worker));
 return results;
 });
 console.log('images',images.length,'broken',images.filter(x=>!x[1]).length);
 assert.deepEqual(images.filter(x=>!x[1]),[]);
 if(process.env.SHOTS){
 const html=await p.evaluate(()=>['١/٢','٣ ٢/٥','س² + ٣س^١٢','١٢/١/٢٠٢٧','٢^−٣','(٢س³)⁴','(−٣)²','١٥ سم²'].map(x=>'<p>'+math4ReadMarkup({grade:8,subject:'رياضيات'},x)+'</p>').join(''));
 const bytes=await p.evaluate(async h=>{
 const node=document.createElement('section');node.innerHTML=h;
 const pdf=await QabasReportPdf.documentPdf(node,{title:'مراجعة العرض الرياضي',timss:false});
 return Array.from(new Uint8Array(await pdf.arrayBuffer()));
 },html);
 fs.writeFileSync(process.env.SHOTS+'-vector.pdf',Buffer.from(bytes));
 await p.evaluate(h=>document.body.innerHTML='<main dir="rtl" style="font-size:24px;padding:18px">'+h+'</main>',html);
 for(const width of [390,820,1366]){
 await p.setViewportSize({width,height:900});
 await p.screenshot({path:process.env.SHOTS+width+'.png'});
 }
 await p.pdf({path:process.env.SHOTS+'.pdf',format:'A4'});
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());


