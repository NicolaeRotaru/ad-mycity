const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 3480 } });
 const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => console.log('log:', m.text().slice(0,300)));
 await p.goto('file://' + process.cwd() + '/harness5.html'); await p.waitForTimeout(800);
 await p.screenshot({ path: 'shots/harness5.png', fullPage: true }); console.log('errors', errs); await b.close(); })();
