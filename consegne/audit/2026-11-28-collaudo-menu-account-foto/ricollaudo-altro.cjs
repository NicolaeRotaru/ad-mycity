const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const B = 'http://127.0.0.1:3125';
const F = '/home/user/ad-mycity/consegne/audit/2026-11-28-collaudo-menu-account-foto';
const log = (...a) => console.log(...a);
let fail = 0; const ok = (c, m) => { if (!c) fail++; log((c ? 'OK   ' : 'FAIL ') + m); };
const st = (page) => page.evaluate(() => ({ p: location.pathname, len: history.length, ov: !!history.state?.__overlay, y: Math.round(scrollY), dlg: !!document.querySelector('[role="dialog"][aria-modal="true"]') }));
async function back(page, meta, max = 6) { const s = []; for (let i = 0; i < max; i++) { await page.evaluate(() => history.back()); await page.waitForTimeout(1600); const x = await st(page); s.push(x.p + (x.ov ? '{__overlay}' : '')); if (x.p === meta) break; } return s; }
(async () => {
  const browser = await chromium.launch();
  const opt = { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };

  // A. Demo: riquadro a 360 px con nome lungo e nome corto
  log('\n===== A. demo a 360 px');
  let ctx = await browser.newContext(opt);
  let page = await ctx.newPage();
  for (const [pag, tag] of [['/zz-demo', 'nome-lungo'], ['/zz-demo-corto', 'nome-corto']]) {
    await page.goto(B + pag, { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
    await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const m = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button[aria-haspopup="dialog"]')].find((x) => x.textContent.includes('Menu'));
      if (!b) return null;
      const sopra = b.querySelector('span.min-w-0 > span');
      const cs = getComputedStyle(sopra);
      const r = b.getBoundingClientRect();
      return { altezza: Math.round(r.height), larghezza: Math.round(r.width), sopraAlt: Math.round(sopra.getBoundingClientRect().height), lineHeight: cs.lineHeight, tagliato: sopra.scrollWidth > sopra.clientWidth, testo: sopra.textContent, ellissi: cs.textOverflow, ws: cs.whiteSpace, titolo: b.querySelector('span.min-w-0 > span:nth-child(2)')?.textContent };
    });
    log(`     ${tag}:`, JSON.stringify(m));
    if (m) {
      ok(m.sopraAlt <= Math.ceil(parseFloat(m.lineHeight)) + 1, `${tag}: sopratitolo su una riga (alto ${m.sopraAlt} px, interlinea ${m.lineHeight})`);
      ok(Math.abs(m.altezza - 72) <= 2, `${tag}: riquadro alto ~72 px (misurati ${m.altezza})`);
    } else ok(false, `${tag}: riquadro non trovato`);
    const loc = page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' });
    await loc.screenshot({ path: `${F}/ricollaudo-demo-360-${tag}-riquadro.png` }).catch(() => {});
    await page.screenshot({ path: `${F}/ricollaudo-demo-360-${tag}.png` });
  }
  // A2. Demo: una voce dal menu, poi Indietro
  log('\n===== A2. demo: /about → /zz-demo → voce «Abbonamento» dal menu → Indietro');
  await page.goto(B + '/about', { waitUntil: 'networkidle' }).catch(() => {});
  await page.goto(B + '/zz-demo', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(800);
  await page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' }).click();
  await page.waitForSelector('[role="dialog"]');
  await page.waitForTimeout(400);
  await page.locator('[role="dialog"] a[href="/preventivo/ABC123/abbonamento"]').click();
  await page.waitForFunction(() => location.pathname === '/preventivo/ABC123/abbonamento' && !history.state?.__overlay, null, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const sA2 = await st(page);
  const txtA2 = await page.evaluate(() => (document.querySelector('#main-content')?.innerText || document.body.innerText).replace(/\s+/g, ' ').slice(0, 160));
  log('     arrivato:', JSON.stringify(sA2), JSON.stringify(txtA2));
  const rA2 = await back(page, '/about');
  log('     Indietro:', rA2.join(' → '));
  ok(rA2.length === 2, `demo: 2 Indietro per tornare a /about (misurati ${rA2.length})`);
  await ctx.close();

  // B. Pannello «Tu» aperto da una pagina lunga e scorsa: la pagina nuova parte dall'alto? e l'Indietro?
  log('\n===== B. «Tu» da /about scorsa a 1500 px → /favorites → Indietro');
  ctx = await browser.newContext(opt);
  page = await ctx.newPage();
  await page.goto(B + '/lists', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  await page.goto(B + '/about', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 3000 }).catch(() => {});
  await page.evaluate(() => scrollTo(0, 1500));
  await page.waitForTimeout(800);
  const yPrima = (await st(page)).y;
  await page.locator('button[data-zz="apri-tu"]').click();
  await page.waitForSelector('[role="dialog"][aria-label="Menu account"]');
  await page.waitForTimeout(400);
  await page.locator('[role="dialog"][aria-label="Menu account"] a[href="/favorites"]').click();
  await page.waitForFunction(() => location.pathname === '/favorites' && !history.state?.__overlay, null, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(2000);
  const sB = await st(page);
  const bodyOv = await page.evaluate(() => document.body.style.overflow);
  log('     /about scorsa a', yPrima, '→ su /favorites:', JSON.stringify(sB), 'body.overflow=', JSON.stringify(bodyOv));
  ok(sB.y === 0, `la pagina scelta parte dall'alto (scrollY=${sB.y})`);
  ok(bodyOv === '', 'lo scorrimento della pagina non resta bloccato');
  await page.evaluate(() => history.back()); await page.waitForTimeout(2000);
  const sB2 = await st(page);
  log('     un Indietro →', JSON.stringify(sB2));
  ok(sB2.p === '/about', `un Indietro riporta a /about (arrivato ${sB2.p})`);
  log('     posizione ritrovata su /about dopo Indietro: scrollY =', sB2.y, '(prima era', yPrima + ')');
  await ctx.close();

  // C. Doppio tocco veloce su una voce del menu dell'account
  log('\n===== C. doppio tocco veloce su «Ordini» nel menu dell\'account');
  ctx = await browser.newContext(opt);
  page = await ctx.newPage();
  await page.goto(B + '/about', { waitUntil: 'networkidle' }).catch(() => {});
  await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 3000 }).catch(() => {});
  await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(800);
  await page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' }).click();
  await page.waitForSelector('[role="dialog"]');
  await page.waitForTimeout(400);
  await page.locator('[role="dialog"] a[href="/orders"]').dblclick().catch((e) => log('     dblclick:', String(e).slice(0, 100)));
  await page.waitForFunction(() => location.pathname === '/orders' && !history.state?.__overlay, null, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const sC = await st(page);
  log('     dopo:', JSON.stringify(sC));
  const rC = await back(page, '/about');
  log('     Indietro:', rC.join(' → '));
  ok(rC.length === 2, `doppio tocco: 2 Indietro per tornare a /about (misurati ${rC.length})`);
  await ctx.close();

  log(`\nTOTALE FAIL: ${fail}`);
  await browser.close();
})();
