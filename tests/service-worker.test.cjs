const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const vm=require('node:vm');

test('installed apps store each file once and serve registered aliases offline',async()=>{
  const scope='https://example.test/qabas-learning/';
  const handlers={};
  const source=fs.readFileSync(path.join(__dirname,'..','service-worker.js'),'utf8');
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
    if(request.url===new URL('service-worker.js',scope).href){
      assert.equal(request.cache,'no-store');
      return new Response(source);
    }
    assert.equal(request.cache,'reload');
    assert(!downloaded.has(request.url));
    downloaded.add(request.url);
    if(request.url.includes('/lesson-summaries/offline-')){
      return new Response(fs.readFileSync(path.join(__dirname,'..',new URL(request.url).pathname.slice('/qabas-learning/'.length))));
    }
    return new Response('asset');
  };
  vm.runInNewContext(source,{self,caches,URL,Request,Response,fetch});
  await new Promise((resolve,reject)=>handlers.install({waitUntil(promise){promise.then(resolve,reject);}}));
  assert.equal(downloaded.size,stored.size);
  assert(stored.has(new URL('qabas-navigation.js',scope).href));
  assert(stored.has(new URL('qabas-pwa-update.js',scope).href));
  assert(!stored.has(new URL('qabas-navigation.js?v=quality-v5',scope).href));
  assert(!stored.has(new URL('index.html',scope).href));
  const graphDirectory=path.join(__dirname,'..','assets','assessment-questions');
  const graphs=fs.readdirSync(graphDirectory).filter(file=>/-graph(?:-display)?\.webp$/.test(file));
  assert(graphs.length>0,'Assessment graph inventory must be present');
  for(const graph of graphs)assert(stored.has(new URL('assets/assessment-questions/'+graph,scope).href),graph);
  const written=fs.readFileSync(path.join(__dirname,'..','docs','timss-2027','additional-forms.csv'),'utf8')
    .trim().split(/\r?\n/).slice(1).map(row=>row.split(',')).filter(row=>row[4]==='written')
    .map(row=>'assets/assessment-questions/'+row[3]+'.webp');
  assert.equal(new Set(written).size,329);
  for(const file of written){
    assert(fs.existsSync(path.join(__dirname,'..',file)),file);
    assert(stored.has(new URL(file,scope).href),file);
  }
  network=false;
  let lessons=0;
  for(const {file,body} of require('./build-offline-lessons.cjs')()){
    assert.ok(fs.readFileSync(file,'utf8').trimEnd()===body.trimEnd(),'Regenerate '+path.basename(file));
    for(const row of Object.values(JSON.parse(body))){
      const entry='lesson-summaries/'+row.path+'/'+row.skill+'.json?v=2026-12-10-lesson-concepts';
      let result;
      handlers.fetch({request:new Request(new URL(entry,scope)),respondWith(promise){result=promise;}});
      assert.deepEqual(await (await result).json(),row);
      lessons++;
    }
  }
  assert.equal(lessons,222);
  for(const entry of [...written,'timss-sim/released-numbers.mjs','timss-sim/blueprint-data.mjs','timss-sim/review-forms.mjs','timss-sim/teacher-review.mjs','index.html','qabas-navigation.js?v=quality-v5','qabas-class-report-ui.js?v=quality-v5',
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

test('an install discards its incomplete cache if deployment changes during download',async()=>{
  const source=fs.readFileSync(path.join(__dirname,'..','service-worker.js'),'utf8');
  const scope='https://example.test/qabas-learning/';
  const handlers={},deleted=[];
  const self={registration:{scope},addEventListener(name,callback){handlers[name]=callback;}};
  const caches={open:async()=>({put:async()=>{}}),delete:async name=>deleted.push(name)};
  const fetch=async request=>new Response(request.url===new URL('service-worker.js',scope).href?"const version='another-deployment';":'asset');
  vm.runInNewContext(source,{self,caches,URL,Request,fetch});
  await assert.rejects(new Promise((resolve,reject)=>handlers.install({waitUntil(promise){promise.then(resolve,reject);}})),/release changed/);
  assert.deepEqual(deleted,['qabas:'+scope+':'+/^const version='([^']+)'/m.exec(source)[1]]);
});

test('a waiting worker activates only with consent from every platform window',async()=>{
  const scope='https://example.test/qabas-learning/';
  const source=fs.readFileSync(path.join(__dirname,'..','service-worker.js'),'utf8');
  async function attempt({busy=false,newWindow=false,legacy=false}={}){
    const handlers={},messages=[];let activated=0,queries=0;
    const client=(id,ready)=>({id,url:scope+id,postMessage(message,ports){
      messages.push([id,message.type,message.announce]);
      if(ports){ports[0].postMessage(ready);ports[0].close();}
    }});
    const first=client('first',true), second=client('second',!busy);
    const self={registration:{scope},addEventListener(name,callback){handlers[name]=callback;},
      clients:{async matchAll(){return newWindow&&++queries>1?[first,second,client('new',true)]:[first,second];}},
      async skipWaiting(){activated++;}};
    vm.runInNewContext(source,{self,URL,MessageChannel,setTimeout,clearTimeout});
    await new Promise((resolve,reject)=>handlers.message({source:first,
      data:legacy?'QB_ACTIVATE':{type:'QB_UPDATE_REQUEST'},waitUntil(promise){promise.then(resolve,reject);}}));
    return {activated,messages};
  }
  const safe=await attempt();
  assert.equal(safe.activated,1);
  assert.equal(safe.messages.filter(([,type])=>type==='QB_UPDATE_COMMIT').length,2);
  assert.equal(safe.messages.filter(([,type,announce])=>type==='QB_UPDATE_COMMIT'&&announce).length,1);
  const busy=await attempt({busy:true});
  assert.equal(busy.activated,0);
  assert(!busy.messages.some(([,type])=>type==='QB_UPDATE_PREPARE'));
  const arrival=await attempt({newWindow:true});
  assert.equal(arrival.activated,0);
  assert.equal(arrival.messages.filter(([,type])=>type==='QB_UPDATE_RELEASE').length,2);
  assert.equal((await attempt({legacy:true})).activated,0);
});

test('a transient download is retried without downloading the entire release again',async()=>{
  const source=fs.readFileSync(path.join(__dirname,'..','service-worker.js'),'utf8');
  const scope='https://example.test/qabas-learning/';
  const failing=new URL('qabas-pwa-update.js',scope).href;
  for(const persistent of [false,true]){
    const handlers={},attempts=new Map(),deleted=[],writes=[];
    const self={registration:{scope},addEventListener(name,callback){handlers[name]=callback;}};
    const caches={
      open:async()=>({put:async request=>{assert.equal(deleted.length,0);writes.push(request.url);}}),
      delete:async key=>deleted.push(key)
    };
    const fetch=async request=>{
      const count=(attempts.get(request.url)||0)+1;
      attempts.set(request.url,count);
      if(request.url===failing && (persistent||count===1))return new Response('',{status:503});
      return new Response(request.url===new URL('service-worker.js',scope).href?source:'asset');
    };
    vm.runInNewContext(source,{self,caches,URL,Request,fetch,setTimeout:callback=>queueMicrotask(callback)});
    const installed=new Promise((resolve,reject)=>handlers.install({waitUntil(task){task.then(resolve,reject);}}));
    if(persistent){
      await assert.rejects(installed,/Cannot precache/);
      assert.equal(attempts.get(failing),3);
      assert.deepEqual(deleted,['qabas:'+scope+':'+source.match(/^const version='([^']+)'/)[1]]);
    }else{
      await installed;
      assert.equal(attempts.get(failing),2);
      assert.equal(writes.filter(key=>key===failing).length,1);
      assert.equal(deleted.length,0);
    }
    for(const [url,count] of attempts)if(url!==failing)assert.equal(count,1,url);
  }
});
