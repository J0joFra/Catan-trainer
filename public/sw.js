// Prima la rete (versione sempre aggiornata), poi la copia locale: l'app funziona senza connessione o se il server rifiuta un file.
const V='catan-fc6db42c',F=["index.html", "app.js", "engine.js", "gen.js", "boards.js", "data.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...F])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('catan-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const font=/fonts\.(googleapis|gstatic)\.com$/.test(new URL(e.request.url).hostname);
  const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r});
  const old=()=>caches.match(e.request,{ignoreSearch:true});
  e.respondWith(font?caches.match(e.request).then(r=>r||net()):net().then(r=>r.ok||r.type==='opaque'?r:old().then(c=>c||r)).catch(old))});
