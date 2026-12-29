# Palestra di Catan

App per telefono, in italiano, per allenarsi ai tornei di Catan: piazzamenti iniziali con voto, partite e spezzoni contro bot, casi sul tabellone generati all'infinito, valutazione di ogni mossa. Funziona anche senza rete.

Progetto personale, non ufficiale e non affiliato a Catan.

- `public/engine.js` regole, bot e valutazioni
- `public/gen.js`, `public/boards.js` casi sul tabellone
- `public/data.js` domande, piano di allenamento, guida
- `public/app.js`, `public/index.html` interfaccia
- `public/sw.js` uso senza rete: se aggiungi un file, inseriscilo nell'elenco `F`

Nessuna compilazione: Vercel serve la cartella `public`. I progressi restano nel browser.

Test (serve Playwright): `node test/mobile.js` e `node test/pwa.js`.
