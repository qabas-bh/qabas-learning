(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext || !/^https?:$/.test(location.protocol)) return;

  const workers=navigator.serviceWorker;
  const workerUrl=new URL('service-worker.js',document.currentScript.src);
  const editedFields=new Set();
  const observedWorkers=new WeakSet();
  let registration, connecting, checking, previousController=workers.controller;
  let failures=0, retryTimer, announce=false;
  let lastCheck=0, lastRequest=0, lastInteraction=Date.now();
  let held=null, holdTimer, pendingReload=false, reloading=false, printing=false;

  const visible=node=>Boolean(node?.isConnected && node.getClientRects().length);
  const hasVisible=selector=>[...document.querySelectorAll(selector)].some(visible);
  const isBusy=()=>{
    if (document.readyState==='loading' || printing || Date.now()-lastInteraction<1200) return true;
    if (window.QabasPwaActivityBusy?.()) return true;
    if (hasVisible('dialog[open]:not([data-ts-saved]):not([data-ts-setup]), #qbJourney, [data-experiment], #math4Question[data-question], .worksheet, #dive:not(.hidden), #play:not(.hidden), #result:not(.hidden), [aria-busy="true"]')) return true;
    if (hasVisible('dialog[open][data-ts-setup]')) {
      if (!window.QabasTimssSetup?.()) return true;
      try { sessionStorage.getItem(viewKey); } catch { return true; }
    }
    if (document.body?.matches('.qprint-active,.qb-print,.print-worksheet')) return true;
    for (const field of editedFields) {
      if (!field.isConnected) editedFields.delete(field);
      else if (visible(field) && !field.matches('dialog[data-ts-setup] select')) return true;
    }
    return false;
  };

  function release(id) {
    if (!held || held.id!==id) return;
    clearTimeout(holdTimer);
    document.body.inert=held.wasInert;
    held=null;
  }

  function hold(id) {
    held={id,wasInert:document.body.inert};
    document.body.inert=true;
    holdTimer=setTimeout(()=>release(id),6000);
  }

  // Keep only transient view state. The URL and history entry survive reload.
  const viewKey='qabas-update-view:'+workerUrl.pathname;
  function restoreView(){
    let view;
    try{
      const raw=sessionStorage.getItem(viewKey);
      if(!raw)return;
      sessionStorage.removeItem(viewKey);
      view=JSON.parse(raw);
    }catch{return;}
    if(view?.url!==location.href || Date.now()-view.time>120000)return;
    if(view.setup)window.dispatchEvent(new CustomEvent('qabas-restore-setup',{detail:view.setup}));
    const viewReady=Date.now();
    if(view.top>0)requestAnimationFrame(()=>{
      if(!scrollY && lastInteraction<=viewReady)window.scrollTo(0,view.top);
    });
    if(!view.announce)return;
    const toast=document.createElement('div');
    toast.setAttribute('role','status');
    toast.dataset.qabasUpdated='';
    toast.dir='rtl';
    toast.style.cssText='position:fixed;inset-block-start:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:10000;background:#153e45;color:#fff9ea;border:1px solid #d4b36b;border-radius:1rem;padding:.4rem .85rem;font:inherit;white-space:nowrap;pointer-events:none';
    document.body.append(toast);
    toast.textContent='تم تحديث قَبَس بنجاح';
    setTimeout(()=>toast.remove(),3000);
  }

  function reloadWhenSafe() {
    if (!pendingReload || reloading || (!held && isBusy())) return;
    reloading=true;
    try{
      sessionStorage.setItem(viewKey,JSON.stringify({url:location.href,top:scrollY,time:Date.now(),announce,setup:window.QabasTimssSetup?.()}));
    }catch{ /* Native reload still restores the current URL when storage is unavailable. */ }
    location.reload();
  }

  workers.addEventListener('message',event=>{
    const message=event.data;
    if (['QB_UPDATE_CHECK','QB_UPDATE_PREPARE'].includes(message?.type) && event.ports[0]) {
      const ready=!held && !reloading && !isBusy();
      if (ready && message.type==='QB_UPDATE_PREPARE') hold(message.id);
      event.ports[0].postMessage(ready);
      event.ports[0].close();
    } else if (message?.type==='QB_UPDATE_RELEASE') {
      release(message.id);
    } else if (message?.type==='QB_UPDATE_COMMIT' && held?.id===message.id) {
      clearTimeout(holdTimer);
      announce=message.announce===true;
      holdTimer=setTimeout(()=>release(message.id),30000);
    }
  });

  workers.addEventListener('controllerchange',()=>{
    const controller=workers.controller;
    if (controller && previousController && controller!==previousController) pendingReload=true;
    if (controller) resetRetry();
    previousController=controller;
    reloadWhenSafe();
  });

  function requestActivation() {
    reloadWhenSafe();
    const waiting=registration?.waiting;
    if (!waiting || !workers.controller || held || reloading || isBusy() || Date.now()-lastRequest<2000) return;
    lastRequest=Date.now();
    waiting.postMessage({type:'QB_UPDATE_REQUEST'});
  }

  function resetRetry(){
    clearTimeout(retryTimer);
    retryTimer=null;
    failures=0;
  }
  function retry(){
    if(retryTimer || navigator.onLine===false || reloading)return;
    const delay=Math.min(60000,2000*2**Math.min(failures++,5));
    retryTimer=setTimeout(()=>{retryTimer=null;checkForUpdate();},delay);
  }

  function checkForUpdate() {
    if (reloading) return;
    if (!registration) { connect(); return; }
    requestActivation();
    if (registration.installing || registration.waiting || checking || navigator.onLine===false || Date.now()-lastCheck<500) return;
    lastCheck=Date.now();
    // The worker script is the release marker. Ask the browser to revalidate
    // it directly rather than fetching a second, separately versioned file.
    checking=registration.update().then(()=>{
      if(!registration.installing && !registration.waiting)resetRetry();
    },retry).finally(()=>{
      checking=null;
      requestActivation();
    });
  }

  function retryRegistration() {
    registration=null;
    retry();
  }

  function observeInstallation(worker) {
    if (!worker || observedWorkers.has(worker)) return;
    observedWorkers.add(worker);
    worker.addEventListener('statechange',()=>{
      if (worker.state==='redundant') {
        // A failed upgrade leaves the old controller active. It still needs a retry.
        if(!registration?.active && !registration?.waiting)retryRegistration();
        else if(!registration.waiting)retry();
      } else {
        if(worker.state==='installed')resetRetry();
        requestActivation();
      }
    });
  }

  function connect() {
    if (connecting || registration) return;
    connecting=workers.register(workerUrl,{updateViaCache:'none'}).catch(()=>workers.getRegistration(workerUrl)).then(value=>{
      if (!value) { retryRegistration(); return; }
      registration=value;
      registration.addEventListener('updatefound',()=>{
        observeInstallation(value.installing);
      });
      observeInstallation(value.installing);
      checkForUpdate();
    }).catch(retryRegistration)
      .finally(()=>{connecting=null;});
  }

  for (const name of ['pointerdown','keydown','click','input','change']) document.addEventListener(name,()=>{
    lastInteraction=Date.now();
  },true);
  for (const name of ['input','change']) document.addEventListener(name,event=>{
    if (event.target.matches?.('input,textarea,select,[contenteditable="true"]')) editedFields.add(event.target);
  },true);
  document.addEventListener('reset',event=>{
    for (const field of editedFields) if (field.form===event.target) editedFields.delete(field);
  },true);
  window.addEventListener('hashchange',()=>{lastInteraction=Date.now();});
  window.addEventListener('beforeprint',()=>{printing=true;});
  window.addEventListener('afterprint',()=>{printing=false;});
  window.addEventListener('focus',checkForUpdate);
  window.addEventListener('pageshow',event=>{
    if (event.persisted && held) release(held.id);
    if (event.persisted && previousController && workers.controller && previousController!==workers.controller) pendingReload=true;
    checkForUpdate();
  });
  window.addEventListener('online',()=>{
    lastCheck=0;
    checkForUpdate();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.visibilityState==='visible') checkForUpdate();
  });

  if(document.readyState==='complete')restoreView();
  else window.addEventListener('load',restoreView,{once:true});
  connect();
  setInterval(()=>{
    if(document.visibilityState==='visible')checkForUpdate();
  },60000);
  setInterval(()=>{
    if (registration?.waiting || pendingReload) requestActivation();
  },2000);
})();
