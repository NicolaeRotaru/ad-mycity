const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const B = 'http://127.0.0.1:3125';
const F = '/home/user/ad-mycity/consegne/audit/2026-11-28-collaudo-menu-account-foto';
(async () => {
  const browser = await chromium.launch();
  for (const w of [360, 412]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    for (const [pag, tag] of [['/zz-demo', 'nome-lungo'], ['/zz-demo-corto', 'nome-corto']]) {
      await page.goto(B + pag, { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
      await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 3000 }).catch(() => {});
      await page.evaluate(() => { const b = document.querySelector('[data-zz="apri-tu"]'); if (b) b.style.display = 'none'; });
      await page.waitForTimeout(800);
      const loc = page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' });
      const m = await loc.evaluate((b) => { const s = b.querySelector('span.min-w-0 > span'); return { h: Math.round(b.getBoundingClientRect().height), visibile: Math.round(s.clientWidth), pieno: s.scrollWidth }; });
      console.log(w, tag, JSON.stringify(m));
      await loc.screenshot({ path: `${F}/ricollaudo-demo-${w}-${tag}-riquadro.png` });
      if (w === 360) await page.screenshot({ path: `${F}/ricollaudo-demo-360-${tag}.png` });
    }
    await ctx.close();
  }
  await browser.close();
})();
