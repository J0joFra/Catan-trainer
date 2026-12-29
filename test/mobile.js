// Interfaccia per telefono: tutte le schermate, i pannelli e partite giocate fino in fondo.
const { chromium } = require('playwright');
const D = require('os').tmpdir() + '/';
const errs = [], K = {}, reviews = new Set();

function step() {
  const el = s => document.querySelector(s);
  const q = a => [...document.querySelectorAll('#p-ma [data-a="' + a + '"]')].filter(b => !b.disabled);
  const cl = e => { if (!e) return false; e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; };
  const any = a => a[Math.floor(Math.random() * a.length)];
  if (q('res').length) return 'over';
  if (q('yes').length) { cl(any([q('yes')[0], q('no')[0]])); return 'offer'; }
  if (el('#sh [data-a=go]')) { cl(el('#sh [data-a=go]')); el('#sh').innerHTML = ''; return 'pausa'; }
  const m = el('#p-ma .msg').innerText;
  if (/^Tocca al /.test(m)) return 'wait';
  if (q('steal').length) { cl(any(q('steal'))); return 'steal'; }
  if (q('pickr').length) { cl(any(q('pickr'))); return 'pick'; }
  if (/^Scarta/.test(m)) { cl(q('disc')[0]) || cl(any(q('d+'))); return 'disc'; }
  const tg = [...document.querySelectorAll('#b-ma .tg')];
  if (tg.length && !/^Costruisci|^Tocca a te/.test(m)) { cl(any(tg).querySelector('circle')); return 'target'; }
  if (q('roll').length) { cl(q('roll')[0]); return 'roll'; }
  const b = q('m').filter(x => x.dataset.x !== 'road' || Math.random() < 0.5);
  if (b.length) { cl(b[b.length - 1]); return b[b.length - 1].dataset.x; }
  if (q('cards').length && Math.random() < 0.6) {
    cl(q('cards')[0]);
    const p = [...document.querySelectorAll('#sh [data-a=play]')].filter(x => !x.disabled);
    if (p.length) { cl(any(p)); return 'card'; }
    cl(el('#sh [data-a=x]'));
  }
  if (q('buy').length) { cl(q('buy')[0]); return 'buy'; }
  if (q('trade').length && Math.random() < 0.6) {
    cl(q('trade')[0]);
    for (let i = 0; i < 8; i++) {
      const p = [...document.querySelectorAll('#sh [data-a="g+"], #sh [data-a="w+"]')].filter(x => !x.disabled);
      if (p.length) cl(any(p));
      const bk = el('#sh [data-a=bank]'); if (bk && !bk.disabled) { cl(bk); return 'bank'; }
      const ask = el('#sh [data-a=ask]'); if (ask && !ask.disabled) { cl(ask); const s = el('#sh [data-a=swap]'); if (s) { cl(s); return 'swap'; } }
    }
    cl(el('#sh [data-a=x]'));
  }
  cl(q('end')[0]);
  return 'end';
}

(async () => {
  const b = await chromium.launch();
  const page = async (w, h, hash, scheme) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, colorScheme: scheme || 'light' })).newPage();
    p.on('pageerror', e => errs.push(hash + ' ' + e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../public/index.html') + '#' + hash, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(300);
    return p;
  };
  const fit = async (p, n) => {
    const r = await p.evaluate(() => {
      const s = [...document.querySelectorAll('.scr')].find(x => x.offsetParent && x.offsetHeight);
      const d = s && s.querySelector('.dock'), g = s && s.querySelector('.bd');
      const wide = [...document.querySelectorAll('#app *')].filter(x => x.offsetParent && x.getBoundingClientRect().right > innerWidth + 1 && !x.closest('svg')).length;
      const txt = document.querySelector('#app').innerText;
      return { wide, dock: d ? d.scrollHeight - d.clientHeight : 0, bd: g ? g.clientHeight : 999, bad: /undefined|NaN|\bnull\b/.test(txt) ? txt.slice(0, 300) : '' };
    });
    if (r.wide) errs.push(n + ' largo ' + r.wide);
    if (r.dock > 1) errs.push(n + ' comandi tagliati ' + r.dock);
    if (r.bd < 215) errs.push(n + ' tabellone basso ' + r.bd);
    if (r.bad) errs.push(n + ' testo ' + r.bad);
  };
  const shot = (p, n) => p.screenshot({ path: D + 'n-' + n + '.png' });
  const X = p => p.click('#sh [data-a=x]');

  const tour = async (w, h, tag, scheme) => {
    const p = await page(w, h, 'piano', scheme);
    const go = async x => { await p.evaluate(v => { location.hash = v; }, x); await p.waitForTimeout(120); };
    await fit(p, tag + ' oggi'); await shot(p, tag + '-oggi');
    await p.click('[data-a=plan]'); await fit(p, 'piano'); await p.click('#ck-0-0'); await X(p);
    await p.click('[data-a=inst]'); await X(p);
    for (const x of ['strategie', 'casi', 'partita']) { await go(x); await fit(p, tag + ' ' + x); await shot(p, tag + '-' + x); }
    await go('casi'); await p.click('#p-ca [data-a=o]'); await p.click('#p-ca [data-a=why]'); await X(p); await p.click('#t-ca [data-a=kind]'); await p.click('#sh [data-a=c][data-x=brig]'); await fit(p, 'casi');
    await go('lampo');
    for (let i = 0; i < 10; i++) { await p.click('#p-la [data-a=v]'); await fit(p, 'lampo'); if (!i) { await p.click('#p-la [data-a=why]'); await fit(p, 'lampo perche'); await shot(p, tag + '-lampo'); await X(p); } await p.click('#p-la [data-a=next]'); }
    await go('piazzamento');
    await p.click('[data-a=seats]'); await p.click('#sh [data-a=series]');
    for (let s = 0; s < 4; s++) {
      for (let i = 0; i < 2; i++) {
        const n = await p.$$('#b-pl .tg[data-k=v]'); await n[Math.floor(n.length / 3)].press('Enter');
        await fit(p, tag + ' piazza'); if (!s && !i) { await p.click('#p-pl [data-a=val]'); await fit(p, 'val'); await shot(p, tag + '-val'); await X(p); }
        await (await p.$('#b-pl .tg[data-k=e]')).press('Enter');
      }
      await fit(p, tag + ' esito'); if (!s) { await shot(p, tag + '-esito'); await p.click('#p-pl [data-a=val]'); await p.click('#sh [data-a=pk][data-x="0"]'); await p.click('#sh [data-a=film]'); await fit(p, 'film'); await p.click('#t-fi [data-a=fx]'); await X(p); await p.click('#p-pl [data-a=sim]'); await p.waitForTimeout(400); await X(p); }
      await p.click('#p-pl [data-a=new]');
    }
    if (!/Serie finita/.test(await p.innerText('#sh'))) errs.push('serie');
    await X(p);
    await go('tabellone');
    for (const k of ['p1', 'p2', 'rob', 'exp', 'move', 'trade', 'count', 'prob', 'road', 'scar', 'rac']) {
      await p.click('#t-ta [data-a=kind]');
      await p.click(k === 'rac' ? '#sh [data-a=rac]' : '#sh [data-a=k][data-x=' + k + ']');
      for (let i = 0; i < 3; i++) {
        await fit(p, tag + ' ' + k); await p.click('#p-ta [data-a=o]'); await fit(p, tag + ' ' + k + ' risposta');
        if (!i) { await p.click('#p-ta [data-a=why]'); await fit(p, k + ' perche'); if (k === 'exp' || k === 'move') await shot(p, tag + '-' + k); await X(p); }
        await p.click('#p-ta [data-a=n]');
      }
    }
  };

  const match = async (w, h, sel, tag) => {
    const p = await page(w, h, 'partita');
    await p.click(sel); await p.click('#t-ma [data-a=exit]'); await p.click('#sh [data-a=fast]'); await p.click('#sh [data-a=fast]'); await X(p);
    const t0 = Date.now(); let n = 0, r;
    while (Date.now() - t0 < 50000) {
      r = await p.evaluate(step); K[r] = (K[r] || 0) + 1;
      if (r === 'over') break;
      if (r === 'wait') { await p.waitForTimeout(20); continue; }
      if (++n % 6 === 0) {
        await fit(p, tag + ' ' + r);
        await p.click('#p-ma [data-a=val]', { timeout: 300 }).then(async () => { const t = await p.innerText('#sh'); await fit(p, 'valuta'); reviews.add(t.split('Mosse precedenti')[0].replace(/\s+/g, ' ').slice(0, 330)); if (n === 30) await shot(p, tag + '-valuta'); await X(p); }).catch(() => {});
        const hb = await p.$('#p-ma [data-a=hint]:not(:disabled)'); if (hb) { await hb.click(); await fit(p, tag + ' aiuto'); if (n === 12 || n === 18) await shot(p, tag + '-aiuto'); }
      }
    }
    if (r !== 'over') errs.push(tag + ' non finita, ultimo ' + r + ', pannello ' + await p.evaluate(() => document.querySelector('#ov').hidden ? 'chiuso' : document.querySelector('#sh').innerText.slice(0, 40)));
    if (await p.isVisible('#ov')) await X(p);
    if (await p.isVisible('#ov')) errs.push(tag + ' pannello bloccato');
    await p.click('#p-ma [data-a=res]'); await p.waitForTimeout(300); await fit(p, tag + ' risultato'); await shot(p, tag + '-fine'); await X(p);
    await p.click('#p-ma [data-a=val]'); await X(p); await fit(p, tag + ' fine');
    await p.reload({ waitUntil: 'domcontentloaded' }); if (!await p.$('#p-ma [data-a=res]')) errs.push(tag + ' ripresa');
  };
  const jobs = [tour(360, 640, 's'), tour(412, 860, 'l', 'dark'), match(360, 640, '[data-a=fr][data-x=ap0]', 'ap'), match(390, 760, '[data-a=t]', 'pa'), match(360, 640, '[data-a=fr][data-x=fi]', 'fi'), match(360, 600, '[data-a=fr][data-x=me]', 'me')];
  await Promise.all(jobs.map(x => x.catch(e => errs.push(e.message.slice(300, 1100)))));
  console.log([...reviews].slice(0, 22).join('\n'));
  console.log(K, [...new Set(errs)]);
  await b.close();
})();
