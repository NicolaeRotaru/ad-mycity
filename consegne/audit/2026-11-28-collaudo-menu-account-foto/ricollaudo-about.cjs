const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const B = 'http://127.0.0.1:3125';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  const t = () => page.evaluate(() => location.pathname + ' | ' + (document.querySelector('#main-content')?.innerText || '').replace(/\s+/g, ' ').slice(0, 80));
  await page.goto(B + '/about', { waitUntil: 'networkidle', timeout: 180000 }).catch(() => {});
  console.log('diretto, networkidle:', await t());
  await page.getByRole('button', { name: 'Rifiuta tutto' }).click({ timeout: 4000 }).catch(() => {});
  // Indietro dopo una navigazione con link normale (senza menu): /about → /zz-collaudo con goto, poi back
  await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle' }).catch(() => {});
  await page.evaluate(() => history.back());
  for (const ms of [1800, 4000, 8000]) { await page.waitForTimeout(ms === 1800 ? 1800 : ms - 1800); console.log(`Indietro senza menu, ${ms} ms:`, await t()); }
  // con il menu
  await page.goto(B + '/zz-collaudo', { waitUntil: 'networkidle' }).catch(() => {});
  await page.locator('button[aria-haspopup="dialog"]', { hasText: 'Menu' }).click();
  await page.waitForSelector('[role="dialog"]'); await page.waitForTimeout(400);
  await page.locator('[role="dialog"] a[href="/orders"]').click();
  await page.waitForFunction(() => location.pathname === '/orders' && !history.state?.__overlay, null, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(1500);
  await page.evaluate(() => history.back()); await page.waitForTimeout(1500);
  await page.evaluate(() => history.back());
  for (const ms of [1800, 4000, 8000]) { await page.waitForTimeout(ms === 1800 ? 1800 : ms - 1800); console.log(`Indietro dopo il menu, ${ms} ms:`, await t()); }
  await browser.close();
})();
