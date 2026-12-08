const V='scancount-v3';
const FILES=['./','index.html','manifest.webmanifest','icon-512.png','html5-qrcode.min.js','tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js','eng.traineddata.gz'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const isPage=e.request.mode==='navigate';
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r});
    if(isPage)return net.catch(()=>hit||caches.match('index.html'));
    return hit||net;
  }));
});
self.addEventListener('message',async e=>{
  if(e.data!=='check')return;
  const c=await caches.open(V);const ok=(await Promise.all(FILES.map(f=>c.match(f)))).every(Boolean);
  if(ok&&e.source)e.source.postMessage('cached');
});
