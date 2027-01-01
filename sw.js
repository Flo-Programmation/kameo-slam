const C='kameo-v1';
const FILES=['./','index.html','app.js','data1.js','data2.js','data3.js','data4.js','payet.svg','payet-inquiete.svg','hoarau.svg','sarah.svg','icon.svg','manifest.webmanifest','https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request)))});
