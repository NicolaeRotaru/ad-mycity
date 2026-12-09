const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 374, height: 404 }, deviceScaleFactor: 2 });
 const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => console.log('log:', m.text().slice(0, 300)));
 await p.goto('file://' + process.cwd() + '/logicaTel.html'); await p.waitForTimeout(1200); await p.screenshot({ path: 'shots/t5a.png' });
 await p.evaluate(() => { VALS.affida(); }); await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/t5b.png' });
 console.log('toast', await p.evaluate(() => C.renderVals().toast)); console.log('errors', errs); await b.close(); })();
