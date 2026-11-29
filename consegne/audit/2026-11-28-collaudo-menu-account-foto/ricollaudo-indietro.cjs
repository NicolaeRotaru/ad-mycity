// Ricollaudo lente B — tasto Indietro dopo una voce del menu (MenuSezioni dentro AccountShell, o pannello «Tu»).
// Uso: node ricollaudo-indietro.cjs menu|tu
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const B = 'http://127.0.0.1:3125' /* next dev sulla copia, vedi referto */;
const F = '/home/user/ad-mycity/consegne/audit/2026-11-28-collaudo-menu-account-foto';
const MODO = process.argv[2] || 'menu';
const log = (...a) => console.log(...a);
let fail = 0;
const ok = (c, m) => { if (!c) fail++; log((c ? 'OK   ' : 'FAIL ') + m); };

const sel = MODO === 'menu'
  ? { apri: 'button[aria-haspopup="dialog"]:has-text("Menu")', dialogo: '[role="dialog"][aria-label="Menu account"]', chiudi: 'button[aria-label="Chiudi il menu"]' }
  : { apri: 'button[data-zz="apri-tu"]', dialogo: '[role="dialog"][aria-label="Menu account"]', chiudi: 'button[aria-label="Chiudi"]' };

async function st(page) {
  return page.evaluate(() => ({ p: location.pathname, len: history.length, ov: !!(history.state && history.state.__overlay), dlg: !!document.querySelector('[role="dialog"][aria-modal="true"]') }));
}
const fmt = (s) => `${s.p}${s.ov ? '{__overlay}' : ''}`;

async function apri(page) {
  await page.locator(sel.apri).first().click({ timeout: 60000 });
  await page.waitForSelector(sel.dialogo, { timeout: 10000 });
  await page.waitForTimeout(400);
}
async function scegli(page, href) {
  await apri(page);
  await page.locator(`${sel.dialogo} a[href="${href}"]`).first().click();
  await page.waitForURL('**' + href, { timeout: 90000 }).catch(() => {});
  await page.waitForFunction((h) => location.pathname === h && !history.state?.__overlay, href, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500);
}
async function indietroFino(page, meta, max = 9) {
  const seq = [];
  for (let i = 0; i < max; i++) {
    await page.evaluate(() => history.back());
    await page.waitForTimeout(1600);
    const s = await st(page);
    seq.push(fmt(s));
    if (s.p === meta) break;
  }
  return seq;
}
async function partenza(ctx, pag = '/zz-collaudo') {
  const page = await ctx.newPage();
  await page.goto(B + '/about', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 4000 }).catch(() => {});
  await page.goto(B + pag, { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(1200);
  return page;
}
async function testoMain(page) {
  return page.evaluate(() => (document.querySelector('#main-content')?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400));
}

(async () => {
  const browser = await chromium.launch();
  const ctxOpt = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
  const errori = [];
  const nuovoCtx = async () => { const c = await browser.newContext(ctxOpt); c.on('page', (p) => { p.on('pageerror', (e) => errori.push(String(e).slice(0, 200))); }); return c; };

  // ── 1. Il percorso del difetto: /about → pagina → tre voci → Indietro fino a /about
  log(`\n===== [${MODO}] 1. /about → /zz-collaudo → /favorites → /orders → /favorites (dal ${MODO})`);
  let ctx = await nuovoCtx();
  let page = await partenza(ctx);
  const andata = [fmt(await st(page)) + ` len=${(await st(page)).len}`];
  for (const h of ['/favorites', '/orders', '/favorites']) { await scegli(page, h); const s = await st(page); andata.push(`${fmt(s)} len=${s.len} dlg=${s.dlg}`); }
  log('     andata:', andata.join(' → '));
  const lenDopo = (await st(page)).len;
  // contenuto vero dopo replace = stesso testo di un caricamento diretto?
  const txtMenu = await testoMain(page);
  await page.screenshot({ path: `${F}/ricollaudo-${MODO}-1-dopo-tre-voci.png` });
  const ritorno = await indietroFino(page, '/about');
  log(`     Indietro premuto ${ritorno.length} volte: ${ritorno.join(' → ')}`);
  ok(ritorno.length === 4, `servono 4 Indietro per tornare a /about (misurati ${ritorno.length}); history.length dopo l'andata = ${lenDopo}`);
  ok(ritorno.join(',') === '/orders,/favorites,/zz-collaudo,/about', 'sequenza /orders → /favorites → /zz-collaudo → /about');
  ok(!ritorno.some((u) => u.includes('__overlay')), 'nessuna voce {__overlay} attraversata al ritorno');
  // Avanti
  const avanti = [];
  for (let i = 0; i < 4; i++) { await page.evaluate(() => history.forward()); await page.waitForTimeout(1600); avanti.push(fmt(await st(page))); }
  log('     Avanti ×4 da /about:', avanti.join(' → '));
  ok(avanti.join(',') === '/zz-collaudo,/favorites,/orders,/favorites', 'Avanti ripercorre /zz-collaudo → /favorites → /orders → /favorites');
  const txtAvanti = await testoMain(page);
  const dlgAvanti = (await st(page)).dlg;
  ok(!dlgAvanti, 'dopo gli Avanti nessun pannello si riapre da solo');
  // controllo contenuto: caricamento diretto di /favorites
  const p2 = await ctx.newPage();
  await p2.goto(B + '/favorites', { waitUntil: 'networkidle', timeout: 120000 }).catch(() => {});
  await p2.waitForTimeout(1500);
  const txtDiretto = await testoMain(p2);
  log('     /favorites via menu  :', JSON.stringify(txtMenu.slice(0, 160)));
  log('     /favorites diretto   :', JSON.stringify(txtDiretto.slice(0, 160)));
  log('     /favorites via Avanti:', JSON.stringify(txtAvanti.slice(0, 160)));
  ok(txtMenu.length > 40 && txtMenu === txtDiretto, 'dopo replace la pagina ha lo stesso contenuto del caricamento diretto (non bianca)');
  await ctx.close();

  // ── 2a. La voce dove sei
  log(`\n===== [${MODO}] 2a. voce dove sei (su /favorites raggiunto dal ${MODO}, tocco su Preferiti)`);
  ctx = await nuovoCtx();
  page = await partenza(ctx);
  await scegli(page, '/favorites');
  const prima = await st(page);
  await apri(page);
  await page.locator(`${sel.dialogo} a[href="/favorites"]`).first().click();
  await page.waitForTimeout(2000);
  const dopo = await st(page);
  log('     prima:', JSON.stringify(prima), ' dopo:', JSON.stringify(dopo));
  ok(!dopo.dlg && dopo.p === '/favorites', 'il pannello si chiude e resta su /favorites');
  ok(!dopo.ov, 'la voce corrente non è {__overlay}');
  const r2a = await indietroFino(page, '/about');
  log(`     Indietro premuto ${r2a.length} volte: ${r2a.join(' → ')}`);
  ok(r2a.length === 2, `dopo il tocco sulla voce dove sei servono ancora 2 Indietro (/zz-collaudo, /about) — misurati ${r2a.length}`);
  await ctx.close();

  // ── 2b. Apri, chiudi con X, poi scegli una voce (con pausa umana e subito)
  for (const pausa of [700, 0]) {
    log(`\n===== [${MODO}] 2b. apri → X → (pausa ${pausa} ms) → apri → /orders`);
    ctx = await nuovoCtx();
    page = await partenza(ctx);
    await apri(page);
    await page.locator(`${sel.dialogo} ${sel.chiudi}`).click();
    if (pausa) await page.waitForTimeout(pausa);
    await scegli(page, '/orders');
    const s = await st(page);
    log('     dopo:', JSON.stringify(s));
    ok(s.p === '/orders' && !s.dlg, 'arrivato su /orders col pannello chiuso');
    const r = await indietroFino(page, '/about');
    log(`     Indietro premuto ${r.length} volte: ${r.join(' → ')}`);
    ok(r.length === 2, `servono 2 Indietro (misurati ${r.length})`);
    await ctx.close();
  }

  // ── 2c. Apri, chiudi con Indietro, riapri, scegli
  log(`\n===== [${MODO}] 2c. apri → Indietro (chiude) → apri → /orders`);
  ctx = await nuovoCtx();
  page = await partenza(ctx);
  await apri(page);
  await page.evaluate(() => history.back());
  await page.waitForTimeout(1200);
  const sc = await st(page);
  ok(!sc.dlg && sc.p === '/zz-collaudo', 'Indietro col pannello aperto chiude e resta sulla pagina');
  await scegli(page, '/orders');
  const r2c = await indietroFino(page, '/about');
  log(`     Indietro premuto ${r2c.length} volte: ${r2c.join(' → ')}`);
  ok(r2c.length === 2, `servono 2 Indietro (misurati ${r2c.length})`);
  // Avanti dopo un Indietro: deve portare a /orders, senza pannello
  await page.evaluate(() => history.forward()); await page.waitForTimeout(1600);
  const f1 = await st(page);
  await page.evaluate(() => history.forward()); await page.waitForTimeout(1600);
  const f2 = await st(page);
  log('     Avanti ×2 da /about:', fmt(f1), '→', fmt(f2), 'dialogo:', f2.dlg);
  ok(fmt(f1) === '/zz-collaudo' && fmt(f2) === '/orders' && !f2.dlg, 'Avanti ripercorre /zz-collaudo → /orders senza riaprire il pannello');
  await ctx.close();

  // ── 2d. Ctrl-clic su una voce: nuova scheda; la scheda di partenza non si rompe
  log(`\n===== [${MODO}] 2d. ctrl-clic su /orders`);
  ctx = await browser.newContext({ viewport: { width: 360, height: 740 } }); // senza isMobile: il ctrl-clic è da computer
  page = await partenza(ctx);
  await apri(page);
  const lenPrima = (await st(page)).len;
  const [nuova] = await Promise.all([
    ctx.waitForEvent('page', { timeout: 20000 }).catch(() => null),
    page.locator(`${sel.dialogo} a[href="/orders"]`).first().click({ modifiers: ['Control'] }),
  ]);
  await page.waitForTimeout(1500);
  const sd = await st(page);
  log('     scheda di partenza dopo ctrl-clic:', JSON.stringify(sd), 'len prima', lenPrima);
  ok(sd.p === '/zz-collaudo', 'la scheda di partenza resta su /zz-collaudo');
  ok(sd.len === lenPrima, 'la cronologia della scheda di partenza non cambia');
  if (nuova) {
    await nuova.waitForLoadState('networkidle', { timeout: 120000 }).catch(() => {});
    await nuova.waitForTimeout(1500);
    const nu = await nuova.evaluate(() => location.pathname);
    const nt = (await testoMain(nuova)).slice(0, 120);
    log('     nuova scheda:', nu, JSON.stringify(nt));
    ok(nu === '/orders' && nt.length > 20, 'la nuova scheda apre /orders con contenuto');
  } else ok(false, 'il ctrl-clic non ha aperto una nuova scheda');
  // la scheda di partenza: il pannello è ancora aperto? chiudilo con X e verifica 1 Indietro → /about
  const ancoraAperto = sd.dlg;
  log('     pannello ancora aperto nella scheda di partenza:', ancoraAperto);
  if (ancoraAperto) { await page.locator(`${sel.dialogo} ${sel.chiudi}`).click(); await page.waitForTimeout(800); }
  const r2d = await indietroFino(page, '/about', 4);
  log(`     poi Indietro: ${r2d.join(' → ')}`);
  ok(r2d.length === 1, `dopo la chiusura basta 1 Indietro (misurati ${r2d.length})`);
  // e se dopo il ctrl-clic si sceglie una voce normale?
  await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(800);
  await apri(page);
  const [nuova2] = await Promise.all([
    ctx.waitForEvent('page', { timeout: 20000 }).catch(() => null),
    page.locator(`${sel.dialogo} a[href="/orders"]`).first().click({ modifiers: ['Control'] }),
  ]);
  if (nuova2) await nuova2.close();
  await page.waitForTimeout(800);
  await page.locator(`${sel.dialogo} a[href="/favorites"]`).first().click();
  await page.waitForFunction(() => location.pathname === '/favorites' && !history.state?.__overlay, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const r2d2 = await indietroFino(page, '/about', 6);
  log(`     ctrl-clic poi tocco su Preferiti, poi Indietro: ${r2d2.join(' → ')}`);
  ok(r2d2.length === 2, `servono 2 Indietro (/zz-collaudo, /about) — misurati ${r2d2.length}`);
  await ctx.close();

  log('\nerrori di pagina (senza quelli del database finto):', errori.filter((e) => !/59999|Failed to fetch|fetch failed|supabase/i.test(e)).slice(0, 6));
  log(`\nTOTALE FAIL [${MODO}]: ${fail}`);
  await browser.close();
})();
