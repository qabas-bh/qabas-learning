const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');
module.exports=async base=>{
 const b=await chromium.launch({executablePath:process.env.QABAS_CHROME});
 try{
 const p=await b.newPage({serviceWorkers:'block'});
 p.on('pageerror',e=>console.log(e.message));
 await p.addInitScript(()=>localStorage.setItem('qabas-roles-v1','{"role":"student"}'));
 await p.goto(base+'index.html?timssReview=1#learning-hub~test');
 for(const grade of [4,8])for(const scope of ['math','science','both']){
 await p.setViewportSize({width:{math:390,science:768,both:1366}[scope],height:900});
 await p.evaluate(async({grade,scope})=>{
 const {partsFor,bankReady}=await import('./timss-sim/local-review.mjs');await bankReady;
 const {startReview,advance}=await import('./timss-sim/session.mjs');
 const {simulationReport}=await import('./timss-sim/reports.mjs');
 const {criteria}=await import('./timss-sim/teacher-review.mjs');
 QabasPdfName.saveProfile({name:'طالب قبس التجريبي',section:(grade===4?'رابع':'ثامن')+'/٢'});
 const config={grade,scope,mode:'training',set:1};
 for(let set=1;set<=14;set++){
 const all=partsFor({...config,set}).flat();
 if(all.some(q=>q.type==='choice')&&all.some(q=>q.type==='written'&&criteria(q).length>1)){config.set=set;break}
 }
 let t=Date.now()-1800000,s=startReview(config,crypto.randomUUID(),t);
 const act=(type,value)=>s=advance(s,{type,part:s.part,index:s.index,value},t+=7000);
 const reviews={};let partial=false;
 for(const [pi,part] of partsFor(config).entries()){
 if(pi)act('continue');
 for(const [i,q] of part.entries()){
 if(i)act('go',i);
 if(q.type==='written'){
 act('select','إجابة تجريبية للمراجعة');
 if(!partial&&criteria(q).length>1){
 reviews[q.id]={scores:criteria(q).map((_,k)=>k?1:0),note:'راجع المطلب الأول'};partial=true}
 }else if(i%5&&q.type==='choice')act('select',i%3?q.answer:(q.answer+1)%q.options.length);
 }
 act('submit');
 }
 s.reviews=reviews;
 const data=await simulationReport(s,{history:[s]});
 clearResultPrint();
 const sheet=await readyResultSheet(data);
 if(data.diagnostic.axes[0][1].reduce((n,g)=>n+g.total,0)!==data.diagnostic.rows.length)throw Error('Parts');
 if([...sheet.querySelectorAll('.qd-content')].some(el=>el.scrollHeight>el.clientHeight+2))throw Error('Overflow '+grade+scope);
 if(data.diagnostic.plan[0]?.link&&!sheet.querySelector('.qd-qr'))throw Error('QR');
 if(data.diagnostic.axes[0][1].some(g=>g.max+g.pending<=0))throw Error('Empty part');
 if(/undefined|NaN|Invalid Date/.test(sheet.innerText))throw Error('Text');
 document.body.classList.add('print-result-report');
 if(sheet.querySelectorAll('.qd-question:not(.continuation)').length<data.diagnostic.rows.length)throw Error('Missing rows');
 },{grade,scope});
 const bytes=await p.pdf({format:'A4',preferCSSPageSize:true,printBackground:true,path:process.env.SHOTS+'/sample-'+grade+'-'+scope+'.pdf'});
 console.log(grade,scope,bytes.length);
 await p.evaluate(()=>clearResultPrint());
 }
 }finally{await b.close()}
}