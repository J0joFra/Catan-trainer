// Nei pannelli di valutazione il tabellone resta visibile per intero.
const { chromium } = require('playwright'), path = require('path'), tmp = require('os').tmpdir() + '/';
(async () => {
  const b = await chromium.launch(), errs = [];
  const run = async (w, h) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true })).newPage(); p.on('pageerror', e => errs.push(e.message));
    const go = async x => { await p.goto('file://' + path.resolve(__dirname, '../public/index.html') + '#' + x, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150); };
    const see = async n => {
      const r = await p.evaluate(() => { const s = document.querySelector('#sh').getBoundingClientRect(), g = [...document.querySelectorAll('.bd svg')].find(x => x.getBoundingClientRect().height); const q = g.getBoundingClientRect(); return { h: Math.round(q.height), over: q.bottom > s.top + 1, wide: document.documentElement.scrollWidth > innerWidth, end: s.bottom > innerHeight + 1, sh: Math.round(s.height) }; });
      console.log(w + 'x' + h, n, JSON.stringify(r)); if (r.over || r.wide || r.end || r.h < 220) errs.push(n);
      await p.screenshot({ path: tmp + 'sp-' + w + '-' + n + '.png' });
    };
    const X = async () => { await p.click('#sh [data-a=x]'); if (!await p.isVisible('.scr:not([hidden]) .dock >> visible=true')) errs.push('comandi non tornati'); };
    const pick = async (id, k, i) => { const l = await p.$$(id + ' .tg[data-k=' + k + ']'); await l[Math.floor(l.length * i)].press('Enter'); await p.waitForTimeout(60); };
    await go('piazzamento'); await pick('#b-pl', 'v', .3); await p.click('#p-pl [data-a=val]'); await see('piazza'); await X();
    await go('lampo'); await p.click('#p-la [data-a=v]'); await p.click('#p-la [data-a=why]'); await see('lampo'); await X();
    await go('tabellone'); await p.click('#p-ta [data-a=o]'); await p.click('#p-ta [data-a=why]'); await see('caso'); await X();
    await go('partita'); await p.click('[data-a=fr][data-x=ap0]'); await pick('#b-ma', 'v', .2); await p.click('#p-ma [data-a=val]'); await see('colonia'); await X();
    await pick('#b-ma', 'e', 0); await p.waitForSelector('#b-ma .tg', { timeout: 15000 }); await p.click('#p-ma [data-a=val]'); await see('strada');
    await p.click('#sh [data-a=rv]'); await see('precedente');
    if (!/>Tu</.test(await p.innerHTML('#b-ma'))) errs.push('segno Tu'); await X();
    if (/>Tu</.test(await p.innerHTML('#b-ma'))) errs.push('segno rimasto'); if (!await p.$('#b-ma .tg')) errs.push('incroci non tornati');
  };
  await Promise.all([[360, 600], [390, 780]].map(x => run(...x).catch(e => errs.push(e.message.slice(0, 300)))));
  console.log('errori', errs); await b.close();
})();
