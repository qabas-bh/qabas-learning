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
 const roundCheck=await page.evaluate(()=>{
   const q=assessmentScopedPool({path:'timss8math',semester:0},'practice').find(q=>q.id==='m8-7-1-2');
   return ['٧٩','79','٧٨٫٥','٧٩٫٤','٧٨٫٩','٨٠'].map(input=>math4Check(q.answerRule,input));
 });
 assert.deepEqual(roundCheck,[true,true,false,false,false,false],'nearest square centimetre');
 const banks=await page.evaluate(()=>Object.fromEntries(['timss4math','timss4science','timss8math','timss8science'].map(path=>[path,
 assessmentScopedPool({path,semester:0},'practice').map((q,i)=>{
  const row=diagItem(q,undefined,i);
  return {...q,sourceAudit:QabasQuestionSources.metadata(q),bankLabel:QabasMastery.cognitive(q),original:QabasQuestionSources.matches(q,'original'),
    compoundAudit:assessmentCompound(q),evaluated:row,instructions:assessmentInstructionMarkup(q),mediaHTML:diagMedia(q),
    canGrade:assessmentCanGrade(q)};
 })])));
 for(const q of Object.values(banks).flat().filter(q=>q.original)){
   const a=q.sourceAudit; assert.ok(a.file && Number(a.page)>0 && a.originalNumber!=null,q.id);
   if(q.id==='timss8science-source-guide-67-16')
     assert.deepEqual([a.file,a.page,a.originalNumber],['مذكرة الصف الثامن النهائي.pdf',67,16]);
 }
 const textbooks=banks.timss4science.filter(q=>q.sourceAudit.sourceFamily==='textbook');
 const hats=banks.timss4math.find(q=>q.id==='timss4math-source-memo1-data-1');
 assert.match(hats.prompt,/القبعات/);
 assert.match(hats.compoundAudit.prompt,/القبعات/);
 assert.deepEqual(hats.compoundAudit.parts.map(p=>Number(p.number)),[1,1,1,2]);
 assert.equal(textbooks.length,43);
 assert.ok(textbooks.every(q=>q.sourceAudit.file.includes('كتاب الطالب') && !q.sourceAudit.internationalItem));
 for(const [id,answer] of [['m4-9-1','١٦'],['m4-11-3','٣'],['m4-12-4','٠٫٦']]){
   const q=banks.timss4math.find(x=>x.id===id);
   const labels=q.mediaHTML.replace(/<[^>]+>/g,' ');
   assert.match(labels,/أ/);
   assert.ok(!labels.includes(answer),id+' exposes the answer');
   assert.match(q.mediaHTML,/النقطة أ/);
 }
 const ruler=banks.timss4math.find(q=>q.id==='timss4math-source-memo2-measure-3');
 assert.equal(ruler.answerRule[1],String(14-3));
 const stickers=banks.timss4math.find(q=>q.id==='timss4math-multiplication-source-160-5');
 assert.equal(stickers.options[stickers.answer],['نجمة برتقالية','شمس صفراء','وجه أحمر مبتسم','حلقة خضراء'][(39-1)%4]);
 const core=banks.timss8science.find(q=>q.id==='timss8science-g7-source-15-5');
 assert.ok(core.prompt.includes('صلبة')&&core.options[core.answer]==='اللب الداخلي');
 const out=path.resolve(process.env.QABAS_LEDGER_DIR||path.join(root,'docs/timss-2027/cognition'));
 fs.mkdirSync(out,{recursive:true});
 const auditDir=path.join(root,'docs/timss-2027/cognition');
 const decisions=JSON.parse(fs.readFileSync(path.join(auditDir,'decisions.json'),'utf8'));
 Object.assign(decisions,JSON.parse(fs.readFileSync(path.join(auditDir,'individual.json'),'utf8')));
 const labels={Knowing:'المعرفة',Applying:'التطبيق',Reasoning:'الاستدلال'};
 const ledger=[],changes=[],summary=[],seen=new Set();
 const fields=['المسار','الفصل','الدرس','المعرّف','البند','وسم البنك','تصنيف البنك السابق','مصدر التصنيف','الدورة','الرمز','العلاقة','الصفحة في PDF','الرابط','تصنيف الأصل','النسخة','مواءمة محلية','العملية','صفحة الإطار','المبرر','حالة التحقق','اعتماد مستقل','متاح للتصحيح','عنوان البند','الوزن المسجّل','عنوان الدرس في البنك','مصدر البنك كما ورد','ملف الشاهد المحلي','رابط الإطار'];
 const save=(name,rows)=>fs.writeFileSync(path.join(out,name+'.csv'),'\ufeff'+[fields,...rows].map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
 for(const [course,questions] of Object.entries(banks)){
  const count={course,questions:questions.length,items:0,original:0,practice:0,translated:0,adapted:0,local:0,pending:0,partial:0,pendingUnits:0,unscored:0,before:[0,0,0],proposed:[0,0,0]};
  for(const q of questions){
   const pub=q.timssPublication, id=course+':'+q.id;
   assert(!seen.has(id));seen.add(id);
   const parts=q.compoundAudit?.parts||[];
   const units=parts.length?parts:[null];
   const reviewed=units.map((part,i)=>{
    const key=part?id+'#'+(i+1):id;
    if(part)seen.add(key);
    const decision=decisions[key];
    if(!decision)return null;
    if(q.table||decision.tableDigest){
     assert.equal(decision.tableDigest,require('node:crypto').createHash('sha256').update(JSON.stringify([q.table,q.selection])).digest('hex'),key+' table changed');
    }
    if(decision.rubricDigest){
     assert.equal(decision.rubricDigest,require('node:crypto').createHash('sha256').update(JSON.stringify([q.rubric,q.modelAnswer])).digest('hex'),key+' rubric changed');
    }
    if(decision.mediaDigest || (q.sourceQuestionImage && decision.partDigest)){
     const bytes=fs.readFileSync(path.resolve(root,q.sourceQuestionImage||q.sourceGraph?.src));
     assert.equal(decision.mediaDigest,require('node:crypto').createHash('sha256').update(bytes).digest('hex'),key+' image changed');
    }
    if(part)assert.equal(decision.partDigest,require('node:crypto').createHash('sha256').update(JSON.stringify(part)).digest('hex'),key);
    const digest=require('node:crypto').createHash('sha256').update(JSON.stringify([q.prompt,q.options,q.answer,q.answerRule,q.explanation,q.sourceGraph?.src,q.bankLabel])).digest('hex');
    assert.equal(decision.digest,digest,id);
    if(decision.code)assert.equal(pub?.itemId,decision.code);
    return decision;
   });
   const complete=reviewed.every(Boolean);
   if(!complete&&reviewed.some(Boolean))count.partial++;
   count.pendingUnits+=reviewed.filter(d=>!d).length;
   const single=complete&&reviewed.every(x=>x.alignment===reviewed[0].alignment);
   const original=reviewed[0]?.original,aligned=single?reviewed[0].alignment:null;
   if(complete&&!single)count.mixed=(count.mixed||0)+1;
   const labelsList=Object.values(labels);
   const previous=labelsList.indexOf(q.bankLabel);
   assert(previous>=0,id);
   count.before[previous]++;count.proposed[aligned?labelsList.indexOf(aligned):previous]++;
   count[q.original?'original':'practice']++;
   count[!complete?'pending':reviewed[0]?.published?'translated':!original?'local':pub.relationship==='translation'?'translated':'adapted']++;
   if(!q.evaluated)count.unscored++;
   assert.equal(parts.length,q.evaluated?.parts?.length||0,id);
   for(const [n,part] of units.entries()){
    const decision=reviewed[n],aligned=decision?.alignment;
    count.items++;
    const result=q.evaluated?.parts?.[n];
    const source=decision?.published;
    if(source){
     assert.equal(q.answer,source.answer.charCodeAt(0)-65,id);
     assert.equal(q.options[q.answer],'أبطأ وأعرض');
    }
    const status=source?'طوبق النص والبدائل ومفتاح الأصل':!q.evaluated?'فحص المفتاح والتصحيح':!decision?part?'مراجعة مستقلة للمطلب':'مراجعة النص والمفتاح':original?'طوبقت صفحة الأصل، المواءمة محلية':'مراجعة أولية محلية';
    const row=[course,q.semester,q.lessonId,q.id,n+1,q.original?'أصلي في البنك':'تدريبي في البنك',q.bankLabel,
      source?'TIMSS '+source.year+' · ترجمة':original?'TIMSS 2011 · '+(pub.relationship==='translation'?'ترجمة':'أصل مقتبس بتعديل'):decision?'قَبَس':'سجل سابق غير متحقق',
      source?.year??pub?.year,source?.itemId??pub?.itemId,source?'translation':pub?.relationship,source?.page??decision?.page,source?source.url:decision?.page?pub.url.split('#')[0]+'#page='+decision.page:'',source?.domain??original,
      'TIMSS 2027',aligned,decision?.operation,decision?.frameworkPage,decision?.why,status,decision?.approval?.reviewer&&decision.approval.date&&(!decision.tableDigest||decision.approval.tableDigest===decision.tableDigest)&&(!decision.rubricDigest||decision.approval.rubricDigest===decision.rubricDigest)&&(!decision.mediaDigest||decision.approval.mediaDigest===decision.mediaDigest)&&(!part||decision.approval.partDigest===decision.partDigest)&&decision.approval.digest===decision.digest&&decision.approval.operation===decision.operation&&decision.approval.alignment===aligned?'معتمد':'معلّق',q.canGrade?'نعم':'لا',
      part?.prompt||q.prompt,result?.max??q.evaluated?.max,
      q.lesson,q.sourceFile||q.source,q.sourceQuestionImage||q.sourceGraph?.src,
      decision?'https://files.eric.ed.gov/fulltext/ED676227.pdf':''];
    if(decision){
     assert.ok(decision.why?.trim()&&decision.operation&&decision.frameworkPage,id);
     count.unitsByDomain??=[0,0,0];
     assert.ok(labelsList.includes(aligned),id);
     count.unitsByDomain[labelsList.indexOf(aligned)]++;
    }
    ledger.push(row);
    if(aligned&&aligned!==q.bankLabel)changes.push(row);
   }
  }
  summary.push(count);
 }
 assert.equal(Object.keys(decisions).filter(k=>!seen.has(k)).length,0);
 save('ledger',ledger);save('changes',changes);save('pending',ledger.filter(r=>!r[15]));
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
 if(process.env.QABAS_LEDGER_DIR)fs.writeFileSync(path.join(out,'bank-snapshot.json'),JSON.stringify(banks));
 console.table(summary);
 console.log(ledger.length,changes.length);
 if(process.env.QABAS_REQUIRE_DOMAIN_APPROVAL==='1'){
   assert.equal(ledger.filter(row=>!row[15]||!row[16]||!row[18]||row[20]!=='معتمد').length,0,'Missing independent sign-off');
 }
}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
