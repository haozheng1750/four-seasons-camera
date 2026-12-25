// Only this game's shell and content-addressed play assets belong in the cache.
const root=self.registration.scope;
const bucket='four-seasons:'+root;
const asset=/^m-[a-z0-9-]+-[0-9a-f]{10}\.webp$/;

self.addEventListener('install',event=>{
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>{
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||req.cache==='only-if-cached'||!req.url.startsWith(root))return;
  const file=req.url.slice(root.length);
  const home=req.mode==='navigate'&&(file===''||file==='index.html');
  if(!home&&!asset.test(file)&&!/^roll-[efghj][0-3]-[0-9a-f]{10}\.json$/.test(file))return;
  const key=home?root:req.url;
  const cache=caches.open(bucket);
  const saved=cache.then(c=>c.match(key)).catch(()=>null);
  // Clone before handing the body to the renderer, but don't block it on disk I/O.
  const update=saved.then(async hit=>{
    if(hit&&!home)return {response:hit};
    const response=await fetch(req);
    if(response.status!==200||response.redirected)return {response};
    const copy=response.clone();
    return {response,writing:cache.then(c=>c.put(key,copy))};
  });
  event.waitUntil(update.then(({writing})=>writing).catch(()=>{}));
  const fresh=update.then(({response})=>response);
  event.respondWith(saved.then(hit=>{
    if(!hit)return fresh;
    if(!home)return hit;
    // Slow or offline: show the saved memoir while an update checks in the background.
    return Promise.race([
      fresh.then(res=>res.ok?res:hit,()=>hit),
      new Promise(resolve=>setTimeout(()=>resolve(hit),550))
    ]);
  }));
});
