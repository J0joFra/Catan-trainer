// Prima la rete (versione sempre aggiornata), poi la copia locale: l'app funziona anche senza connessione.
const V='catan-fc6db42c',F=["index.html", "app.js", "engine.js", "gen.js", "boards.js", "data.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...F])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('catan-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const font=/fonts\.(googleapis|gstatic)\.com$/.test(new URL(e.request.url).hostname);
  const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r});
  e.respondWith(font?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true})))});
