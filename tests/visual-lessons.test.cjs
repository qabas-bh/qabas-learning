const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
test('visual lesson inventory matches the existing summary library and does not expose planned entries',async()=>{
 const inv=JSON.parse(fs.readFileSync(path.join(root,'visual-lessons/inventory.json'),'utf8'));
 const {lessons}=await import('../visual-lessons/manifest.mjs');assert.equal(inv.length,222);
 assert.equal(new Set(inv.map(x=>x.path+'|'+x.skill)).size,222);
 for(const e of inv){assert.ok(fs.existsSync(path.join(root,'lesson-summaries',e.path,e.skill+'.json')));assert.equal(Boolean(lessons[e.path+'|'+e.skill]),e.status==='pilot')}
});
test('the two pilots preserve ten valid contiguous step timings and have visual content',async()=>{
 const {lessons,validRanges}=await import('../visual-lessons/manifest.mjs');const {pilots}=await import('../visual-lessons/pilot-data.mjs');
 assert.equal(Object.keys(lessons).length,2);
 for(const [k,e] of Object.entries(lessons)){const p=pilots[k];assert.equal(p.steps.length,10);assert.ok(validRanges(e,p.steps.length));for(let i=0;i<10;i++)assert.match(p.visual(i),/<svg/)}
});
test('stable media sources require HTTPS and override temporary preview; preview can be disabled',async()=>{
 const {lessons,audioSource}=await import('../visual-lessons/manifest.mjs');const e=lessons['timss4math|7-7'];
 assert.equal(audioSource(e,{baseUrl:null,allowTemporaryPreview:false}),null);
 assert.equal(audioSource(e,{baseUrl:null,allowTemporaryPreview:true}).temporary,true);
 assert.deepEqual(audioSource(e,{baseUrl:'https://media.example.org/',allowTemporaryPreview:false}),{url:'https://media.example.org/visual-lessons/v1/timss4math/7-7.mp3',temporary:false});
 for(const baseUrl of ['http://example.org','https://secret@example.org','https://example.org/?token=abc'])assert.equal(audioSource(e,{baseUrl}),null);
 assert.equal(audioSource({...e,objectKey:'../student-data.mp3'},{baseUrl:'https://media.example.org'}),null);
});
test('audio URLs are not precached by the service worker',()=>{
 const sw=fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
 assert.match(sw,/visual-lessons\/\x27\+file/);assert.doesNotMatch(sw,/v3b\.fal\.media|visual-lessons\/v1\/.*\.mp3/);
});

test('the R2 pilot configuration resolves both uploaded objects without fal fallback',async()=>{
 const {mediaConfig}=await import('../visual-lessons/media-config.mjs');const {lessons,audioSource}=await import('../visual-lessons/manifest.mjs');
 assert.equal(mediaConfig.allowTemporaryPreview,false);
 assert.equal(audioSource(lessons['timss4math|7-7']).url,"https://pub-27e32f300be44afc914cef9dd1d43f3f.r2.dev/%D9%82%D8%A8%D8%B3/visual-lessons/v1/timss4math/7-7.mp3");
 assert.equal(audioSource(lessons['timss4science|1-1']).url,"https://pub-27e32f300be44afc914cef9dd1d43f3f.r2.dev/%D9%82%D8%A8%D8%B3/visual-lessons/v1/timss4science/1-1.mp3");
});
