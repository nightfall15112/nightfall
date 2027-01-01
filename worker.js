const version='nightfall-web-v1';
const path=s=>new URL(s,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(version);
  await c.addAll(['index.html','icon.png','manifest.json'].map(path));
  await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const list=[path(''),path('index.html'),path('icon.png'),path('manifest.json')];
  if(!list.includes(e.request.url))return;
  e.respondWith((async()=>{
    const c=await caches.open(version);
    return await c.match(e.request.mode==='navigate'?path('index.html'):e.request)||fetch(e.request)
  })())
});
