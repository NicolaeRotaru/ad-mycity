// Fotografa le pagine VERE di MyCity per metterle nel telefono dei reel «come funziona».
// Uso: node schermate.mjs   → assets/schermate/{home,negozi,negozio,prodotto-*}.png (larghe 390 punti, nitide ×3)
// Il banner dei cookie si chiude con «Rifiuta tutto», come farebbe chiunque.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DIR = dirname(fileURLToPath(import.meta.url));
const OUT = join(DIR, 'assets', 'schermate');
mkdirSync(OUT, { recursive: true });
const SITO = 'https://www.mycity-marketplace.com';
const PAGINE = {
  home: '/',
  negozi: '/stores',
  negozio: '/store/c0b240c0-2a86-4218-9d0f-5154f08ff929', // Pane Quotidiano, l'unico negozio vero
};
// Nella foto a pagina intera la barra fissa in basso del sito finirebbe a metà pagina, sopra i contenuti:
// prima di scattare si nascondono gli elementi fissati al bordo basso (barra di navigazione, avvisi).
// Niente prezzi dei prodotti nei contenuti (regola d'onestà; collaudo del 3/12: «5,00 €» in grande nel reel del pesto).
// Si nasconde ogni testo-foglia che contiene il simbolo dell'euro: lo spazio resta, il prezzo no.
async function nascondiPrezzi(p) {
  await p.evaluate(() => document.querySelectorAll('body *').forEach((e) => { if (!e.children.length && /€/.test(e.textContent)) e.style.visibility = 'hidden'; }));
}
async function nascondiBarre(p) {
  await p.evaluate(() => { for (const el of document.querySelectorAll('body *')) { const c = getComputedStyle(el); if ((c.position === 'fixed' || c.position === 'sticky') && c.bottom === '0px') el.style.display = 'none'; } });
}
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: 'it-IT' });
const p = await ctx.newPage();
for (const [nome, via] of Object.entries(PAGINE)) {
  await p.goto(SITO + via, { waitUntil: 'networkidle', timeout: 60000 });
  const rifiuta = p.getByRole('button', { name: /rifiuta tutto/i });
  if (await rifiuta.count()) await rifiuta.first().click().catch((e) => console.warn(`avviso dei cookie non chiuso su ${nome}: ${e.message}`));
  await p.waitForTimeout(1500);
  await nascondiBarre(p);
  await nascondiPrezzi(p);
  await p.screenshot({ path: join(OUT, `${nome}.png`), fullPage: true });
  console.log('ok', nome);
}
// i prodotti veri del negozio vero, uno per uno (id letti dal database il 2/12/2026)
const PRODOTTI = {
  'prodotto-kefir': '/product/90386a8f-f342-479b-8588-7583a4c2ef27',
  'prodotto-pesto': '/product/034d599d-fdef-4ecb-9cb3-9e7bcdb9e0e0',
  'prodotto-hummus': '/product/faa5f3ac-b696-4b79-96c1-c08814708008',
  'prodotto-pudding': '/product/e6ba0473-1f7b-4213-a98b-856fd3b12929',
};
for (const [nome, via] of Object.entries(PRODOTTI)) {
  // una pagina d'errore nel reel sarebbe peggio di nessuna pagina: si riprova fino a 4 volte, poi si salta
  let buona = false;
  for (let prova = 1; prova <= 4 && !buona; prova++) {
    await p.goto(SITO + via, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(1500 * prova);
    buona = !/Errore nel caricamento del prodotto/i.test(await p.innerText('body'));
  }
  if (!buona) { console.log('SALTATA (errore sul sito)', nome); continue; }
  await nascondiBarre(p);
  await nascondiPrezzi(p);
  await p.screenshot({ path: join(OUT, `${nome}.png`), fullPage: true });
  console.log('ok', nome);
}
await b.close();
