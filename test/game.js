// Avvisi, pausa dopo i piazzamenti, scambi a carte, simulazioni e lezioni animate.
const { chromium } = require('playwright'), path = require('path'), tmp = require('os').tmpdir() + '/';
(async () => {
  const b = await chromium.launch(), errs = [];
  const start = async (w, h, x) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage();
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '../public/index.html') + '#' + x, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(150);
    const shot = n => p.screenshot({ path: tmp + 'g-' + w + '-' + n + '.png' });
    const fit = async n => {
      const r = await p.evaluate(() => {
        const v = [...document.querySelectorAll('.bd')].filter(x => x.getBoundingClientRect().height).pop();
        const d = [...document.querySelectorAll('.dock')].filter(x => x.getBoundingClientRect().height).pop();
        return {
          bd: v && v.clientHeight, cut: d ? d.scrollHeight - d.clientHeight : 0,
          wide: [...document.querySelectorAll('#app *')].filter(x => x.offsetParent && !x.closest('svg') && !x.closest('.ev') && x.getBoundingClientRect().right > innerWidth + 1).length,
          bad: /undefined|NaN|\bnull\b/.test(document.querySelector('#app').innerText)
        };
      });
      if (r.bd < 200 || r.cut > 1 || r.wide || r.bad) errs.push(w + ' ' + n + ' ' + JSON.stringify(r));
    };
    return { p, shot, fit };
  };

  const match = async (w, h) => {
    const { p, shot, fit } = await start(w, h, 'partita');
    const pick = async (k, i) => {
      await p.waitForSelector('#b-ma .tg[data-k=' + k + ']', { timeout: 20000 });
      const l = await p.$$('#b-ma .tg[data-k=' + k + ']');
      await l[Math.floor(l.length * i)].press('Enter'); await p.waitForTimeout(40);
    };
    await p.click('[data-a=t]');
    for (const i of [0.2, 0.5]) { await pick('v', i); await pick('e', 0); }
    await p.waitForSelector('#sh [data-a=redo]', { timeout: 20000 }); await fit('pausa'); await shot('pausa');
    const save = () => p.evaluate(() => localStorage['catan-match']);
    const t1 = await save(); await p.waitForTimeout(1500);
    if (t1 !== await save()) errs.push('la partita non si ferma');
    await p.click('#sh [data-a=film]'); await p.waitForTimeout(300); await fit('confronto'); await shot('film1');
    for (let i = 0; i < 40 && await p.$('#p-fi [data-a=fn]'); i++) { await p.click('#p-fi [data-a=fn]'); if (i % 4 === 0) await fit('passo'); }
    await p.waitForTimeout(3500); await fit('fine confronto'); await shot('film2');
    if (await p.$('#t-fi [data-a=fl][data-x="1"]')) await p.click('#t-fi [data-a=fl][data-x="1"]');
    await p.click('#t-fi [data-a=fx]'); await p.click('#sh [data-a=go]');
    let dice = false, trade = false, offer = false;
    for (let k = 0; k < 150 && !(dice && trade && offer); k++) {
      const has = s => p.$(s);
      if (!dice && await has('#ev-ma .dc')) { await p.waitForTimeout(750); await shot('dadi'); await fit('dadi'); dice = true; }
      if (await has('#p-ma [data-a=yes]')) { if (!offer) { await shot('offerta'); await fit('offerta'); } offer = true; await p.click('#p-ma [data-a=no]'); }
      else if (await has('#p-ma [data-a=roll]:not(:disabled)')) await p.click('#p-ma [data-a=roll]');
      else if (await has('#p-ma [data-a=trade]:not(:disabled)')) {
        if (!trade) {
          await p.click('#p-ma [data-a=trade]');
          const g = await has('#sh [data-a="g+"]:not(:disabled)');
          if (g) { await g.click(); await p.click('#sh [data-a="w+"]:not(:disabled)'); await fit('scambio'); await p.click('#sh [data-a=ask]'); await shot('scambio'); trade = true; }
          await p.click('#sh [data-a=x]');
        }
        await p.click('#p-ma [data-a=end]');
      } else if (await has('#b-ma .tg[data-k=h]')) await pick('h', 0.5);
      else if (await has('#p-ma [data-a=steal]')) await p.click('#p-ma [data-a=steal]');
      else await p.mouse.click(4, 200); // tocco sul tabellone: salta l'attesa
      await p.waitForTimeout(50);
    }
    console.log(w, { dice, trade, offer });
  };

  const lessons = async (w, h) => {
    const { p, shot, fit } = await start(w, h, 'strategie');
    await shot('guida');
    for (let l = 0; l < 5; l++) {
      await p.click('[data-a=les][data-x="' + l + '"]'); let n = 0, q = 0;
      while (n++ < 130) {
        const a = await p.$('#p-fi [data-a=fa]');
        if (a) { q++; if (q === 1 || q === 4) await shot('dom' + l + q); await fit('domanda'); await a.click(); if (q === 1) await shot('ris' + l); await fit('risposta'); }
        if (!await p.$('#p-fi [data-a=fn]')) break;
        await p.click('#p-fi [data-a=fn]'); if (n % 9 === 0) await fit('lezione ' + l);
      }
      const t = await p.innerText('#p-fi .cap');
      console.log(w, l, n + ' passi', q + ' domande', t.replace(/\s+/g, ' '));
      if (!/Vinci con/.test(t)) errs.push('lezione ' + l);
      if (!l) await shot('fine');
      await p.click('#t-fi [data-a=fx]');
    }
  };
  const sizes = [[360, 640], [390, 780]];
  await Promise.all([...sizes.map(x => match(...x)), ...sizes.map(x => lessons(...x))].map(x => x.catch(e => errs.push(e.message.slice(0, 500)))));
  console.log('errori', [...new Set(errs)]);
  await b.close();
})();
