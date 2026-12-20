(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext || !/^https?:$/.test(location.protocol)) return;

  const workers=navigator.serviceWorker;
  const workerUrl=new URL('service-worker.js',document.currentScript.src);
  const editedFields=new Set();
  const observedWorkers=new WeakSet();
  let registration, connecting, checking, previousController=workers.controller;
  let initialRetries=0;
  let lastCheck=0, lastRequest=0, lastInteraction=Date.now();
  let held=null, holdTimer, pendingReload=false, reloading=false, printing=false;

  const visible=node=>Boolean(node?.isConnected && node.getClientRects().length);
  const hasVisible=selector=>[...document.querySelectorAll(selector)].some(visible);
  const isBusy=()=>{
    if (document.readyState==='loading' || printing || Date.now()-lastInteraction<1200) return true;
    if (window.QabasPwaActivityBusy?.()) return true;
    if (hasVisible('dialog[open], #qbJourney, [data-experiment], #math4Question[data-question], .worksheet, #dive:not(.hidden), #play:not(.hidden), #result:not(.hidden), [aria-busy="true"]')) return true;
    if (document.body?.matches('.qprint-active,.qb-print,.print-worksheet')) return true;
    for (const field of editedFields) {
      if (!field.isConnected) editedFields.delete(field);
      else if (visible(field)) return true;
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

  function reloadWhenSafe() {
    if (!pendingReload || reloading || (!held && isBusy())) return;
    reloading=true;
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
      holdTimer=setTimeout(()=>release(message.id),30000);
    }
  });

  workers.addEventListener('controllerchange',()=>{
    const controller=workers.controller;
    if (controller && previousController && controller!==previousController) pendingReload=true;
    if (controller) initialRetries=0;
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

  function checkForUpdate() {
    if (!registration) { connect(); return; }
    requestActivation();
    if (registration.installing || registration.waiting || checking || navigator.onLine===false || Date.now()-lastCheck<1000) return;
    lastCheck=Date.now();
    checking=registration.update().catch(()=>{}).finally(()=>{
      checking=null;
      requestActivation();
    });
  }

  function retryRegistration() {
    registration=null;
    if (navigator.onLine!==false && initialRetries<2) {
      initialRetries++;
      setTimeout(checkForUpdate,2000);
    }
  }

  function observeInstallation(worker) {
    if (!worker || observedWorkers.has(worker)) return;
    observedWorkers.add(worker);
    worker.addEventListener('statechange',()=>{
      if (worker.state==='redundant' && !registration?.active && !registration?.waiting) retryRegistration();
      else requestActivation();
    });
  }

  function connect() {
    if (connecting || registration) return;
    connecting=workers.register(workerUrl).catch(()=>workers.getRegistration()).then(value=>{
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
    checkForUpdate();
  });
  window.addEventListener('online',checkForUpdate);
  document.addEventListener('visibilitychange',()=>{
    if (document.visibilityState==='visible') checkForUpdate();
  });

  connect();
  setInterval(()=>{
    if (registration?.waiting || pendingReload) requestActivation();
  },2000);
})();
