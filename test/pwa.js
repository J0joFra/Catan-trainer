const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const T={html:'text/html',js:'text/javascript',png:'image/png',webmanifest:'application/manifest+json'};
const s=http.createServer((q,r)=>{const f=__dirname+'/../public'+(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]});r.end(fs.readFileSync(f))}).listen(8123);
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:780}}),p=await c.newPage(),e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('http://localhost:8123/',{waitUntil:'domcontentloaded'});await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(500);
const cdp=await c.newCDPSession(p),m=await cdp.send('Page.getAppManifest'),i=await cdp.send('Page.getInstallabilityErrors');console.log('manifest',m.errors,'installabile',JSON.stringify(i.installabilityErrors));
await p.click('[data-a=inst]');console.log((await p.innerText('#sh')).replace(/\s+/g,' '));await p.click('#sh [data-a=x]');
s.close();s.closeAllConnections();await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(400);await p.click('nav a[href="#partita"]');await p.click('[data-a=t]');console.log('offline',await p.$$eval('#b-ma polygon',x=>x.length),e);await b.close()})();
