// Офлайн: сразу отдаём сохранённую копию, а свежую подгружаем к следующему запуску.
const CACHE='artel-iphone-1';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('artel-iphone-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const fresh=fetch(e.request).then(r=>{if(r.ok&&!r.redirected)return c.put(e.request,r.clone()).then(()=>r);return r});
    if(hit){e.waitUntil(fresh.catch(()=>{}));return hit}
    return fresh;
  }));
});
