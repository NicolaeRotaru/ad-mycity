const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const B = 'http://127.0.0.1:3124';
const F = '/tmp/claude-0/-home-user/7dde61b4-fa63-55d6-bd2a-97d6b19eacc7/scratchpad/collaudo-out/foto';
const log = (...a) => console.log(...a);
const ok = (cond, msg) => log((cond ? 'OK   ' : 'FAIL ') + msg);

async function stato(page) {
  return page.evaluate(() => {
    const b = Array.from(document.querySelectorAll('button[aria-haspopup="dialog"]')).find((x) => x.textContent.includes('Menu'));
    const d = document.querySelector('[role="dialog"][aria-modal="true"]');
    return {
      url: location.pathname, hlen: history.length, hstate: JSON.stringify(history.state && Object.keys(history.state)),
      expanded: b && b.getAttribute('aria-expanded'), controls: b && b.getAttribute('aria-controls'),
      controlsEsiste: !!(b && b.getAttribute('aria-controls') && document.getElementById(b.getAttribute('aria-controls'))),
      dialog: !!d, active: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim().slice(0, 40)),
      activeInDialog: !!(d && d.contains(document.activeElement)), activeIsButton: document.activeElement === b,
      bodyOverflow: document.body.style.overflow,
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  for (const [w, h] of [[360, 740], [412, 860]]) {
    log(`\n===== TELEFONO ${w}x${h}`);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    const errori = [];
    page.on('pageerror', (e) => errori.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errori.push('console: ' + m.text().slice(0, 160)); });
    await page.goto(B + '/about', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
    await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const btn = page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' });
    ok(await btn.isVisible(), 'il riquadro Menu si vede');
    const nome = await btn.evaluate((b) => b.textContent.replace(/\s+/g, ' ').trim());
    log('     nome accessibile del pulsante (testo):', JSON.stringify(nome));
    // coperto da qualcosa?
    const coperto = await btn.evaluate((b) => { const r = b.getBoundingClientRect(); const pts = [[r.left + 10, r.top + r.height / 2], [r.left + r.width / 2, r.top + r.height / 2], [r.right - 10, r.top + r.height / 2]]; return pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return b.contains(e) ? 'pulsante' : (e && (e.tagName + '.' + String(e.className).slice(0, 60))); }); });
    log('     cosa c\'è sopra il riquadro chiuso (3 punti):', coperto.join(' | '));
    let s = await stato(page); log('     prima:', JSON.stringify(s));
    ok(s.expanded === 'false', 'aria-expanded=false da chiuso');
    await page.screenshot({ path: `${F}/${w}-1-chiuso.png` });

    // APRI
    const hPrima = s.hlen;
    await btn.click();
    await page.waitForSelector('[role="dialog"]');
    await page.waitForTimeout(600);
    s = await stato(page); log('     aperto:', JSON.stringify(s));
    ok(s.expanded === 'true', 'aria-expanded=true da aperto');
    ok(s.controlsEsiste, 'aria-controls punta a un id che esiste');
    ok(s.activeInDialog, 'il fuoco è dentro il pannello');
    ok(s.bodyOverflow === 'hidden', 'la pagina sotto è bloccata');
    const geom = await page.evaluate(() => { const d = document.querySelector('[role="dialog"]'); const r = d.getBoundingClientRect(); const p = d.children[1]; const pr = p.getBoundingClientRect(); return { dialog: [r.x, r.y, r.width, r.height], pannello: [pr.x, Math.round(pr.y), pr.width, Math.round(pr.height)], scroll: [p.scrollHeight, p.clientHeight], z: getComputedStyle(d).zIndex, anim: getComputedStyle(p).animationName }; });
    log('     geometria:', JSON.stringify(geom));
    ok(geom.dialog[0] === 0 && geom.dialog[1] === 0 && geom.dialog[2] === w && geom.dialog[3] === h, 'il velo copre tutto lo schermo (fixed non intrappolato)');
    // contesti di impilamento fra il dialogo e la radice
    const ctxs = await page.evaluate(() => { const out = []; let e = document.querySelector('[role="dialog"]').parentElement; while (e && e !== document.documentElement) { const c = getComputedStyle(e); const crea = (c.position !== 'static' && c.zIndex !== 'auto') || c.transform !== 'none' || c.filter !== 'none' || Number(c.opacity) < 1 || c.isolation === 'isolate' || c.backdropFilter !== 'none' || /transform|opacity|filter/.test(c.willChange) || c.contain.includes('paint') || c.containerType !== 'normal'; if (crea) out.push(e.tagName + '.' + String(e.className).slice(0, 50) + ` z=${c.zIndex} t=${c.transform} op=${c.opacity} ct=${c.containerType}`); e = e.parentElement; } return out; });
    log('     antenati che creano un contesto di impilamento:', ctxs.length ? ctxs.join(' || ') : 'nessuno');
    // barra in fondo e pulsante finto «Tu» (z-40, fixed, nella radice come MobileTabBar)
    const sotto = await page.evaluate((h) => { const tab = document.querySelector('nav.fixed.bottom-0, div.fixed.bottom-0, .fixed.bottom-0'); const f = document.createElement('button'); f.id = 'tu-finto'; f.style.cssText = 'position:fixed;right:16px;bottom:96px;width:56px;height:56px;z-index:40;background:red'; document.body.appendChild(f); const e1 = document.elementFromPoint(30, h - 20); const e2 = document.elementFromPoint(window.innerWidth - 44, h - 124); const d = document.querySelector('[role="dialog"]'); return { barraInFondoEsiste: !!tab, barraZ: tab && getComputedStyle(tab).zIndex, puntoBarra: d.contains(e1) ? 'pannello' : (e1.tagName + '.' + String(e1.className).slice(0, 50)), puntoTu: d.contains(e2) ? 'pannello' : (e2.id || e2.tagName) }; }, h);
    log('     sopra/sotto:', JSON.stringify(sotto));
    ok(sotto.puntoBarra === 'pannello', 'il pannello copre la barra in fondo');
    ok(sotto.puntoTu === 'pannello', 'il pannello copre il pulsante tondo «Tu» (finto, z-40)');
    await page.evaluate(() => document.getElementById('tu-finto').remove());
    await page.screenshot({ path: `${F}/${w}-2-aperto.png` });
    // scorre?
    const sc = await page.evaluate(() => { const p = document.querySelector('[role="dialog"]').children[1]; p.scrollTop = p.scrollHeight; return { top: p.scrollTop, sh: p.scrollHeight, ch: p.clientHeight }; });
    await page.waitForTimeout(300);
    const esciVisibile = await page.locator('[role="dialog"] button', { hasText: 'Esci' }).isVisible();
    const esciNelloSchermo = await page.locator('[role="dialog"] button', { hasText: 'Esci' }).evaluate((b) => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; });
    log('     scorrimento pannello:', JSON.stringify(sc), 'Esci visibile:', esciVisibile, 'nello schermo:', esciNelloSchermo);
    ok(esciNelloSchermo, 'scorrendo in fondo si arriva a «Esci»');
    await page.screenshot({ path: `${F}/${w}-3-aperto-in-fondo.png` });
    // Tab: il fuoco resta dentro
    let fuoriTab = 0;
    for (let i = 0; i < 20; i++) { await page.keyboard.press('Tab'); const dentro = await page.evaluate(() => document.querySelector('[role="dialog"]').contains(document.activeElement)); if (!dentro) fuoriTab++; }
    ok(fuoriTab === 0, `col Tab il fuoco resta nel pannello (uscite: ${fuoriTab})`);

    // CHIUDI CON X
    await page.locator('[role="dialog"] button[aria-label="Chiudi il menu"]').click();
    await page.waitForTimeout(500);
    s = await stato(page); log('     dopo X:', JSON.stringify(s));
    ok(!s.dialog, 'X chiude'); ok(s.activeIsButton, 'dopo X il fuoco torna al pulsante'); ok(s.bodyOverflow === '', 'dopo X la pagina scorre di nuovo');
    ok(s.hlen === hPrima + 1, `history.length dopo X = ${s.hlen} (prima dell'apertura ${hPrima}; +1 = voce in avanti rimasta, normale dopo un back)`);
    ok(!/__overlay/.test(s.hstate), 'dopo X la voce del pannello non è più quella corrente');

    // CHIUDI COL VELO
    await btn.click(); await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
    await page.mouse.click(w / 2, 30);
    await page.waitForTimeout(500);
    s = await stato(page); ok(!s.dialog, 'il velo chiude'); ok(s.url === '/zz-collaudo', 'il velo non cambia pagina');

    // CHIUDI CON ESC
    await btn.click(); await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    s = await stato(page); ok(!s.dialog, 'Esc chiude'); ok(s.activeIsButton, 'dopo Esc il fuoco torna al pulsante'); ok(s.url === '/zz-collaudo', 'Esc non cambia pagina');

    // CHIUDI COL TASTO INDIETRO
    await btn.click(); await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
    await page.goBack({ timeout: 5000 }).catch((e) => log('     goBack:', String(e).slice(0, 80)));
    await page.waitForTimeout(800);
    s = await stato(page); log('     dopo Indietro col pannello aperto:', JSON.stringify(s));
    ok(!s.dialog && s.url === '/zz-collaudo', 'Indietro col pannello aperto chiude il pannello e resta sulla pagina');

    // Dopo X, UN Indietro porta alla pagina di prima?
    await btn.click(); await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
    await page.locator('[role="dialog"] button[aria-label="Chiudi il menu"]').click();
    await page.waitForTimeout(600);
    await page.goBack({ timeout: 8000 }).catch((e) => log('     goBack:', String(e).slice(0, 80)));
    await page.waitForTimeout(1500);
    s = await stato(page); log('     un Indietro dopo X:', s.url);
    ok(s.url === '/about', 'dopo la chiusura con X basta UN Indietro per tornare alla pagina di prima');
    await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1000);

    // TOCCO SU UNA VOCE: router vero
    const btn2 = page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' });
    await btn2.click(); await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
    await page.locator('[role="dialog"] a[href="/favorites"]').click();
    await page.waitForURL('**/favorites', { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(2500);
    s = await stato(page); log('     dopo tocco su Preferiti:', JSON.stringify(s));
    ok(s.url === '/favorites', 'il tocco su «Preferiti» naviga davvero');
    ok(!s.dialog, 'e il pannello è chiuso');
    ok(s.bodyOverflow === '', 'e la pagina scorre (blocco tolto)');
    await page.screenshot({ path: `${F}/${w}-4-dopo-voce-preferiti.png` });
    const titoloRiquadro = await page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' }).textContent().catch(() => null);
    log('     riquadro su /favorites:', JSON.stringify(titoloRiquadro));
    // voce dove sei
    const btn3 = page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' });
    if (await btn3.count()) {
      const hp = (await stato(page)).hlen;
      await btn3.click(); await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
      const cur = await page.locator('[role="dialog"] a[aria-current="page"]').getAttribute('href').catch(() => null);
      log('     voce accesa su /favorites:', cur);
      await page.locator('[role="dialog"] a[href="/favorites"]').click();
      await page.waitForTimeout(800);
      s = await stato(page); log('     dopo tocco sulla voce dove sei:', JSON.stringify(s));
      ok(!s.dialog && s.url === '/favorites', 'il tocco sulla voce dove sei chiude e basta');
    }
    // Indietro dopo la navigazione dal menu
    await page.goBack({ timeout: 8000 }).catch(() => {}); await page.waitForTimeout(1500);
    const dopo1 = (await stato(page)).url;
    await page.goBack({ timeout: 8000 }).catch(() => {}); await page.waitForTimeout(1500);
    const dopo2 = (await stato(page)).url;
    log(`     da /favorites (raggiunto col menu): 1° Indietro → ${dopo1}, 2° Indietro → ${dopo2}`);
    log('     errori pagina:', errori.filter((e) => !/127\.0\.0\.1:59999|Failed to fetch|ERR_CONNECTION|supabase|fetch failed|Failed to load resource/i.test(e)).slice(0, 5));
    await ctx.close();
  }
  await browser.close();
})();
