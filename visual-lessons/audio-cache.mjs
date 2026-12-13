// Local, bounded, full-object cache. Never put temporary preview URLs into persistent storage.
const NAME='qabas-visual-audio-v1', MAX_FILE=8*1024*1024, MAX_TOTAL=24*1024*1024;
export async function prepareAudio(source,signal){
 if(source.temporary||!globalThis.caches)return {url:source.url,object:false};
 try{
  const cache=await caches.open(NAME),key=new Request(source.url,{credentials:'omit',referrerPolicy:'no-referrer'});
  let saved=await cache.match(key);
  if(saved){const blob=await saved.blob();if(blob.size>0&&blob.size<=MAX_FILE&&/^audio\//.test(blob.type))return {url:URL.createObjectURL(blob),object:true};await cache.delete(key);}
  const response=await fetch(key,{signal});
  if(!response.ok||!/^audio\//.test(response.headers.get('content-type')||''))throw Error('Invalid audio');
  const reported=Number(response.headers.get('content-length')||0);
  if(reported>MAX_FILE)return {url:source.url,object:false};
  const blob=await response.blob();if(!blob.size||blob.size>MAX_FILE)return {url:source.url,object:false};
  try{
    let total=0;const keys=await cache.keys(),sizes=[];
    for(const k of keys){const v=await cache.match(k);const size=v?Number(v.headers.get('content-length')||MAX_FILE):0;total+=size;sizes.push([k,size]);}
    for(const [k,size] of sizes){if(total+blob.size<=MAX_TOTAL)break;await cache.delete(k);total-=size}
    await cache.put(key,new Response(blob,{headers:{'content-type':blob.type,'content-length':String(blob.size)}}));
  }catch{/* quota/private mode must not prevent playback */}
  return {url:URL.createObjectURL(blob),object:true};
 }catch(e){if(signal?.aborted)throw e;return {url:source.url,object:false}}
}
