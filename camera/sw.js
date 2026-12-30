const CACHE='live-tv-v02';
const LOCAL=['./','./index.html','./app.js','./webm.js','./manifest.json','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(LOCAL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('live-tv-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.origin===location.origin&&u.pathname.startsWith(new URL('./',location.href).pathname)){
 e.respondWith(fetch(r).then(async response=>{if(response.ok){const c=await caches.open(CACHE);await c.put(r,response.clone())}return response}).catch(async()=>await caches.match(r)||(r.mode==='navigate'?await caches.match('./index.html'):Response.error())));return}
 if(['cdn.jsdelivr.net','storage.googleapis.com','tfhub.dev','www.kaggle.com','kaggle.com'].includes(u.hostname)&&!u.pathname.includes('ninjasdk')){
 e.respondWith(caches.match(r).then(x=>x||fetch(r).then(async res=>{if(res.ok||res.type==='opaque'){try{await(await caches.open(CACHE)).put(r,res.clone())}catch{}}return res})))
 }
});
