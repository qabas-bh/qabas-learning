const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require(process.env.QABAS_PLAYWRIGHT||'playwright');

const root=path.resolve(__dirname,'..'),scope='/qabas-learning/';
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',
  webmanifest:'application/manifest+json',woff2:'font/woff2',webp:'image/webp',png:'image/png',svg:'image/svg+xml',pdf:'application/pdf',wasm:'application/wasm'};
const server=http.createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://localhost');
  const name=decodeURIComponent(pathname.slice(scope.length))||'index.html';
  const file=path.resolve(root,name);
  if(!pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime[path.extname(file).slice(1)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
});
;(async()=>{
server.listen(0,'127.0.0.1');await require('events').once(server,'listening')
const b=await chromium.launch({executablePath:process.env.QABAS_CHROME})
try{
 const page=await b.newPage();
 await page.addInitScript(()=>localStorage.setItem("qabas-roles-v1",JSON.stringify({role:"student"})));
 await page.goto('http://127.0.0.1:'+server.address().port+scope+'index.html#simulation-timss4math~term=0&count=5');
 await page.locator('.exam-finish-trigger').waitFor();
 const banks=await page.evaluate(()=>['timss4math','timss4science','timss8math','timss8science'].map(path=>{
 const all=assessmentScopedPool({path,semester:0},'practice');
 return {path,items:all.map(q=>({id:q.id,lesson:q.lessonId,source:QabasQuestionSources.matches(q,'original')?'original':'practice',domain:QabasMastery.cognitive(q),raw:q.cognitiveDomain}))}
 }));
 for(const bank of banks){
 const missing=bank.items.filter(x=>!['المعرفة','التطبيق','الاستدلال'].includes(x.domain));
 assert.ok(bank.items.length);assert.equal(missing.length,0);
 console.log(bank.path,bank.items.length,bank.items.filter(x=>x.source==='original').length,missing.length,missing.slice(0,2));
 }
 if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,'banks.json'),JSON.stringify(banks,null,2));
 const mixed=await page.evaluate(async()=>{
  const section=document.createElement('section');
  const rows=[
   {number:1,cognitive:'المعرفة',status:'correct',points:2,max:2},
   {number:2,cognitive:'المعرفة',status:'wrong',points:0,max:1},
   {number:3,cognitive:'التطبيق',parts:[
    {status:'partial',points:1,max:2},{status:'correct',points:1,max:1}]},
   {number:4,cognitive:'الاستدلال',status:'empty',max:1},
   {number:5,cognitive:'الاستدلال',status:'review',max:2},
   {number:6,cognitive:'الاستدلال',status:'correct',points:1,max:1}];
  section.innerHTML=QabasPrint.metrics([{label:'النقاط المصحّحة',value:'٥ من ٨'},{label:'بانتظار التصحيح',value:'بند من نقطتين'}])+
    QabasPrint.cognitiveTable(rows)+'<p>السؤال الثالث من جزأين. لا تدخل نقطتا السؤال الخامس في النسبة حتى يكتمل تصحيحه.</p>';
  const values=Array.from(section.querySelectorAll('.qcog-table tbody tr'),r=>r.cells[2].textContent);
  const pdf=await QabasReportPdf.documentPdf(section,{title:'تقرير الأداء التشخيصي وخطة التعلّم',subject:'حالة تجريبية · رياضيات الصف الرابع'});
  return {values,bytes:Array.from(new Uint8Array(await pdf.arrayBuffer()))};
 });
 assert.deepEqual(mixed.values,['٢ من ٣ · ٦٦٫٦٪','٢ من ٣ · ٦٦٫٦٪','١ من ٢ · ٥٠٪ · للمصحّح فقط']);
 if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,'mixed.pdf'),Buffer.from(mixed.bytes));
 await page.close({runBeforeUnload:false});
 const daily=await b.newPage({viewport:{width:390,height:844}});
 await daily.addInitScript(()=>localStorage.setItem('qabas-roles-v1',JSON.stringify({role:'student'})));
 for(const {path:course} of banks){
  await daily.goto('http://127.0.0.1:'+server.address().port+scope+'index.html#qb-daily-'+course);
  await daily.locator('#qbStudy[data-question]').waitFor();
  const category=await daily.evaluate(course=>{
    const q=qbCatalog(course).find(q=>Array.isArray(q.options)&&Number.isInteger(q.answer)&&!q.answerRule&&!assessmentRequiresReview(q)&&!q.digitalItem);
    qbRenderStudy(course,q,'daily');
    return QabasMastery.cognitive(q);
  },course);
  assert.equal(await daily.locator('#qbStudy .qcog-table').count(),0);
  await daily.locator('#qbStudy .qb-choice-card').first().click();
  await daily.locator('#qbSubmitStudy').click();
  const rows=daily.locator('#qbStudy .qcog-table tbody tr');
  assert.equal(await rows.count(),3);
  assert.equal(await rows.filter({hasText:'لم يُقَس في هذه المحاولة'}).count(),2);
  assert.ok((await rows.filter({hasText:category}).innerText()).includes('٪'));
  if(process.env.SHOTS){
    const bytes=await daily.evaluate(async()=>Array.from(new Uint8Array(await (await QabasReportPdf.documentPdf(document.getElementById('qbStudy'),{title:'تحدّي اليوم',allowMissingArtwork:true})).arrayBuffer())));
    fs.writeFileSync(path.join(process.env.SHOTS,'daily-'+course+'.pdf'),Buffer.from(bytes));
  }
  console.log(course,'daily passed');
 }
 const teacher=await b.newPage();
 await teacher.addInitScript(()=>localStorage.setItem('qabas-roles-v1',JSON.stringify({role:'teacher'})));
 await teacher.goto('http://127.0.0.1:'+server.address().port+scope+'index.html#classes');
 for(const {path:course} of banks){
  for(const individual of [false,true]){
   const output=await teacher.evaluate(async({course,individual})=>{
    const list=assessmentScopedPool({path:course,semester:0},'practice');
    const questions=QabasMastery.levels.map(d=>list.find(q=>QabasMastery.cognitive(q)===d&&qbQuestion(course,q.id)&&!assessmentRequiresReview(q)&&q.options));
    const students=[{name:'طالب تجريبي',values:['correct','wrong','correct']},{name:'طالب تجريبي آخر',values:['wrong','correct','correct']}];
    const archive={phase:'قياس تجريبي',date:Date.now(),skills:questions.map(q=>q.lesson||q.skill),measurement:{path:course,ids:questions.map(q=>q.id)},students};
    const section=document.createElement('section');
    section.innerHTML=individual?qbClassCognition(archive,students.slice(0,1)):qbClassReport(archive,0);
    const details=section.querySelector('details');if(details)details.open=true;
    const results=[...section.querySelectorAll('.qcog-table tbody tr')].map(tr=>tr.cells[2].textContent);
    const pdf=await QabasReportPdf.documentPdf(section,{title:individual?'تقرير فردي':'تقرير جلسة التقويم الصفي',subject:subjectTitle(course)});
    return {results,bytes:Array.from(new Uint8Array(await pdf.arrayBuffer()))};
   },{course,individual});
   assert.equal(output.results.length,3);
   assert.ok(output.results[0].includes(individual?'١٠٠٪':'٥٠٪'),output.results.join(' '));
   if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,'measured-'+course+(individual?'-student':'-group')+'.pdf'),Buffer.from(output.bytes));
  }
  console.log(course,'classified teacher reports passed');
 }
}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
