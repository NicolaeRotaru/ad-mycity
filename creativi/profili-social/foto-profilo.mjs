// Foto profilo di MyCity per Instagram, Facebook e TikTok: l'icona del sito (assets/mycity-icona.svg) a tutto quadrato,
// senza angoli arrotondati, perché le app ritagliano un cerchio. 1080×1080 PNG.
// Uso, da questa cartella:  PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright node foto-profilo.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const svg = readFileSync(new URL('../studio-social/assets/mycity-icona.svg', import.meta.url), 'utf8')
  .replace(/<rect width="512" height="512" rx="96"/, '<rect width="512" height="512"');
if (svg.includes('rx="96"')) throw new Error('angoli arrotondati ancora presenti');
const html = `<html><body style="margin:0">${svg.replace('<svg ', '<svg width="1080" height="1080" ')}</body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
await p.setContent(html);
await p.screenshot({ path: 'mycity-foto-profilo.png', clip: { x: 0, y: 0, width: 1080, height: 1080 } });
// anteprima col ritaglio a cerchio, come la mostrano le app
await p.setContent(`<html><body style="margin:0;background:#111;display:grid;place-items:center;height:1080px"><div style="width:640px;height:640px;border-radius:50%;overflow:hidden">${svg.replace('<svg ', '<svg width="640" height="640" ')}</div></body></html>`);
await p.screenshot({ path: 'anteprima-cerchio.png' });
await b.close();
console.log('scritte mycity-foto-profilo.png e anteprima-cerchio.png');
