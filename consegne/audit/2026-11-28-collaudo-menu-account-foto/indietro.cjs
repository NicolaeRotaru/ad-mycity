const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const B = 'http://127.0.0.1:3124';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  await page.goto(B + '/about', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 4000 }).catch(() => {});
  const percorso = [];
  for (const dove of ['/favorites', '/orders', '/favorites']) {
    await page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' }).click({ timeout: 60000 });
    await page.waitForSelector('[role="dialog"]');
    await page.locator(`[role="dialog"] a[href="${dove}"]`).click();
    await page.waitForURL('**' + dove, { timeout: 90000 }).catch(() => {});
    await page.waitForTimeout(2500);
    percorso.push(new URL(page.url()).pathname);
  }
  console.log('andata col menu:', percorso.join(' → '), '| history.length =', await page.evaluate(() => history.length));
  const ritorno = [];
  for (let i = 0; i < 7; i++) {
    await page.evaluate(() => history.back());
    await page.waitForTimeout(1800);
    const u = new URL(page.url()).pathname;
    ritorno.push(u);
    if (u === '/about') break;
  }
  console.log('Indietro premuto ' + ritorno.length + ' volte:', ritorno.join(' → '));
  await browser.close();
})();
