const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const B = 'http://127.0.0.1:3125';
const F = '/home/user/ad-mycity/consegne/audit/2026-11-28-collaudo-menu-account-foto';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(B + '/about', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 3000 }).catch(() => {});
  await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle' }).catch(() => {});
  await page.evaluate(() => { const b = document.querySelector('[data-zz="apri-tu"]'); if (b) b.style.display = 'none'; });
  const txt = () => page.evaluate(() => { const m = document.querySelector('#main-content'); const r = [...document.querySelectorAll('button[aria-haspopup="dialog"]')].find((x) => x.textContent.includes('Menu')); return `${location.pathname} | riquadro: ${r ? r.querySelector('span.min-w-0 > span:nth-child(2)')?.textContent : '-'} | ${(m?.innerText || '').replace(/\s+/g, ' ').slice(0, 70)}`; });
  for (const h of ['/favorites', '/orders', '/favorites']) {
    await page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' }).click();
    await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
    await page.locator(`[role="dialog"] a[href="${h}"]`).click();
    await page.waitForFunction((x) => location.pathname === x && !history.state?.__overlay, h, { timeout: 90000 }).catch(() => {});
    await page.waitForTimeout(1500);
    console.log('andata  ', await txt());
  }
  await page.evaluate(() => { const b = document.querySelector('[data-zz="apri-tu"]'); if (b) b.style.display = 'none'; });
  await page.screenshot({ path: `${F}/ricollaudo-menu-360-dopo-tre-voci.png` });
  for (let i = 0; i < 4; i++) {
    await page.evaluate(() => history.back()); await page.waitForTimeout(1800);
    console.log('Indietro', await txt());
    if (i === 2) { await page.evaluate(() => { const b = document.querySelector('[data-zz="apri-tu"]'); if (b) b.style.display = 'none'; }); await page.screenshot({ path: `${F}/ricollaudo-menu-360-terzo-indietro.png` }); }
  }
  await browser.close();
})();
