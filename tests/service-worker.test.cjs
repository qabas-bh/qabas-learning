const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const vm=require('node:vm');

test('installed apps store each file once and serve registered aliases offline',async()=>{
  const scope='https://example.test/qabas-learning/';
  const handlers={};
  const stored=new Map();
  const downloaded=new Set();
  const self={registration:{scope},addEventListener(name,callback){handlers[name]=callback;}};
  const caches={match:async key=>stored.get(key),open:async()=>({
    async put(request,response) {
      assert(!stored.has(request.url),'Each cache URL is written once');
      assert(response.ok);
      stored.set(request.url,response);
    }
  })};
  let network=true;
  const fetch=async request=>{
    assert(network,'Offline assets must be served by the installed worker');
    assert.equal(request.cache,'reload');
    assert(!downloaded.has(request.url));
    downloaded.add(request.url);
    return new Response('asset');
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','service-worker.js'),'utf8'),{self,caches,URL,Request,fetch});
  await new Promise((resolve,reject)=>handlers.install({waitUntil(promise){promise.then(resolve,reject);}}));
  assert.equal(downloaded.size,stored.size);
  assert(stored.has(new URL('qabas-navigation.js',scope).href));
  assert(!stored.has(new URL('qabas-navigation.js?v=quality-v5',scope).href));
  assert(!stored.has(new URL('index.html',scope).href));
  const graphDirectory=path.join(__dirname,'..','assets','assessment-questions');
  const graphs=fs.readdirSync(graphDirectory).filter(file=>/-graph(?:-display)?\.webp$/.test(file));
  assert(graphs.length>0,'Assessment graph inventory must be present');
  for(const graph of graphs)assert(stored.has(new URL('assets/assessment-questions/'+graph,scope).href),graph);
  network=false;
  for(const entry of ['index.html','qabas-navigation.js?v=quality-v5','qabas-class-report-ui.js?v=quality-v5',
    'games/bahrain-knowledge-drive.html','games/number-treasures.html','games/play-runtime.js','games/play-runtime.css?v=touch-guide',
    'qabas-science-games.js?v=play-repair','games/science.css?v=play-repair',
    'assets/assessment-questions/timss8math-source-g8-digital-137-17-graph.webp']){
    const response=await new Promise((resolve,reject)=>handlers.fetch({
      request:new Request(new URL(entry,scope)),
      respondWith(promise){promise.then(resolve,reject);}
    }));
    assert(response?.ok,entry);
  }
});
