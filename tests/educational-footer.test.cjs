const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname,'..','qabas-footer.js'),'utf8');
function footer() {
  const sandbox = {
    document:{
      createElement:()=>({}),
      head:{append(){}},
      addEventListener(){}
    }
  };
  vm.runInNewContext(source,sandbox);
  return sandbox.QabasFooter;
}

test('keeps the exact approved institutional credit in the shared footer',()=>{
  const expected='المعهد الديني الجعفري | إعداد: أ. خليل إبراهيم إسماعيل';
  const rules=footer();
  assert.equal(rules.credit,expected);
  assert.equal(rules.markup().replace(/<[^>]*>/g,''),expected);
});

test('uses the concise approved preparation text in the site footer',()=>{
  let init,markup;
  const inline={textContent:'إعداد: أ. خليل إبراهيم إسماعيل'};
  const document={createElement:()=>({}),head:{append(){}},body:{classList:{add(){}}},
    addEventListener(name,callback){if(name==='DOMContentLoaded')init=callback;},
    querySelector(){return {insertAdjacentHTML(position,html){assert.equal(position,'afterbegin');markup=html;}};},
    querySelectorAll:selector=>selector==='[data-qabas-preparation]'?[inline]:[]};
  vm.runInNewContext(source,{document});init();
  assert.equal(markup.replace(/<[^>]*>/g,''),'إعداد معلم مادة الرياضيات: أ. خليل إبراهيم إسماعيل');
  assert.equal(inline.textContent,'');
});

test('field kits use the shared screen footer and preserve the institutional print credit',()=>{
  const fragments={};
  let init;
  const element={hasAttribute:name=>name==='data-qabas-document-footer',
    insertAdjacentHTML(position,html){fragments[position]=html;}};
  const document={createElement:()=>({}),head:{append(){}},body:{classList:{add(){}}},
    addEventListener(name,callback){if(name==='DOMContentLoaded')init=callback;},
    querySelector:()=>element,querySelectorAll:()=>[]};
  vm.runInNewContext(source,{document});init();
  assert.equal(fragments.afterbegin.replace(/<[^>]*>/g,''),'إعداد معلم مادة الرياضيات: أ. خليل إبراهيم إسماعيل');
  assert.equal(fragments.beforeend.replace(/<[^>]*>/g,''),footer().credit);
  for(const file of ['qabas-v7-field-kit.html','qabas-v9-field-kit.html']){
    const html=fs.readFileSync(path.join(__dirname,'../docs',file),'utf8');
    assert.match(html,/href="\.\.\/qabas-footer\.css\?/);
    assert.match(html,/src="\.\.\/qabas-footer\.js\?/);
    assert.match(html,/<footer class="qabas-site-footer" data-qabas-document-footer><\/footer>/);
  }
});

test('positions the institutional credit and the folio independently on an A4 export',()=>{
  const rules=footer();
  const calls=[];
  const context={
    save(){},restore(){},
    measureText(text){return {width:text.length*8};},
    fillRect(x,y,w,h){calls.push({x,y,w,h,color:this.fillStyle});},
    fillText(text,x,y){calls.push({text,x,y,color:this.fillStyle});}
  };
  rules.drawPage(context,{width:1240,height:1754,margin:80,index:1,count:4});
  const [line,institute,divider,label,author,folio]=calls;
  assert.deepEqual([line.x,line.w,line.color],[80,1080,'#C99C48']);
  assert.equal(divider.color,line.color);
  assert(institute.x>divider.x&&divider.x>label.x&&label.x>author.x&&author.x>folio.x);
  assert.equal(institute.text,'المعهد الديني الجعفري');
  assert.equal(author.text,'أ. خليل إبراهيم إسماعيل');
  assert.equal(folio.text,'صفحة ٢ من ٤');
  assert.match(rules.nativeRules('qabas-flow'),/المعهد الديني الجعفري.*إعداد: أ\. خليل إبراهيم إسماعيل/);
});
