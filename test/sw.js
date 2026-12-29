// Se il server rifiuta i file (403), l'app si apre dalla copia locale.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const T = { html: 'text/html', js: 'text/javascript', png: 'image/png', webmanifest: 'application/manifest+json' };
let deny = false;
const s = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(__dirname, '../public', u === '/' ? 'index.html' : u); if (deny || !fs.existsSync(f)) { r.writeHead(403); return r.end('no'); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8124);
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('http://localhost:8124/', { waitUntil: 'domcontentloaded' }); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(600);
  deny = true; await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
  console.log('con server che rifiuta:', await p.$('[data-a=plan]') ? 'app aperta' : 'ERRORE'); await b.close(); s.close(); s.closeAllConnections();
})();
