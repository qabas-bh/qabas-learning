const fs=require('fs'),http=require('http');
// Only these public documents belong to the service worker install manifest.
const offlineDocs=new Set(['docs/curriculum-icon-gallery.html','docs/curriculum-icon-audit.json',
 'docs/qabas-v7-field-kit.html','docs/qabas-v9-field-kit.html',
 'docs/QABAS-FIELD-PILOT-V9-AR.md','docs/QABAS-SCHOOL-PLAYBOOK-AR.md']);
const mime={md:'text/markdown',ttf:'font/ttf',html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',woff2:'font/woff2',webp:'image/webp',png:'image/png',svg:'image/svg+xml',jpg:'image/jpeg',pdf:'application/pdf',wasm:'application/wasm',ico:'image/x-icon',jpeg:'image/jpeg',woff:'font/woff'};
const list=new Set(require('child_process').execFileSync('git',['ls-files','-z'],{maxBuffer:12800000,encoding:'utf8'}).split('\0'));
const server=http.createServer((req,res)=>{
 const fail=()=>res.writeHead(404).end();
 try{
 if(req.headers.host!=='127.0.0.1:8712'||!['GET','HEAD'].includes(req.method))return fail();
 const u=new URL(req.url,'http://127.0.0.1:8712');
 if(!u.pathname.startsWith('/qabas-learning/'))return fail();
 const file=decodeURIComponent(u.pathname.slice('/qabas-learning/'.length))||'index.html',type=mime[file.split('.').pop()];
 if(!type||!list.has(file)||file.startsWith('.')||file.startsWith('tests/')||(file.startsWith('docs/')&&!offlineDocs.has(file))||!fs.lstatSync(file).isFile())return fail();
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'});
 fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
 }catch{return fail()}
});
module.exports=server;
server.listen(8712,'127.0.0.1',()=>console.log('http://127.0.0.1:8712/qabas-learning/index.html?timssReview=1#learning-hub~test'));
