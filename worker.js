const version='nightfall-web-v10';
const path=s=>new URL(s,self.registration.scope).href;
const assets=['index.html','icon.png','manifest.json'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version);
  await Promise.all(assets.map(async file=>{
    const response=await fetch(path(file)+'?build='+version,{cache:'reload'});
    if(!response.ok)throw Error('Asset unavailable');
    if(file==='index.html'&&!(await response.clone().text()).includes(version))throw Error('Deployment still updating');
    await cache.put(path(file),response)
  }));
  await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||![path(''),...assets.map(path)].includes(req.url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    return await cache.match(req.mode==='navigate'?path('index.html'):req)||fetch(req)
  })())
});
