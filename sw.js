const CACHE='protmusis-v0.7.0'; const FILES=['./index.html','./v04-core.js','./v04-ui.js','./v05.js','./v06.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./QUIZ_CONTRACT_LT.md','./quiz.schema.json','./quiz.example.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
// No skipWaiting: an already open game keeps its version until all clients close.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('protmusis-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;if(e.request.mode==='navigate'){e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(e.request)));return}e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))});
