// Pezzi comuni: percorsi, colori, QR vettoriale, wordmark in tracciati, caratteri locali.
import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
const require = createRequire('/home/user/ad-mycity/creativi/');
export const QRCode = require('qrcode');
export const opentype = require('opentype.js');
export const { chromium } = require('playwright');
export const AQUI = path.dirname(fileURLToPath(import.meta.url));

export const C = { terracotta:'#C0492C', senape:'#E8A33D', senapeChiaro:'#F4BC53', oliva:'#5A7C42',
  bordeaux:'#B82A28', inchiostro:'#2C2A28', panna:'#FBF7F0', bianco:'#FFFFFF' };
export const FONT_DIR = '/home/user/mycity/app/fonts';
export const FRAUNCES_TTF = '/home/user/mycity/app/Fraunces-ExtraBold.ttf';
export const SITO = 'mycity-marketplace.com';
export const QR_URL = {
  borsone:  'https://mycity-marketplace.com/?utm_source=borsone&utm_medium=qr',
  banco:    'https://mycity-marketplace.com/?utm_source=volantino-banco&utm_medium=qr',
  bacheca:  'https://mycity-marketplace.com/?utm_source=volantino-bacheca&utm_medium=qr',
  passanti: 'https://mycity-marketplace.com/?utm_source=volantino-passanti&utm_medium=qr',
};

const INTER_DIR = '/home/user/ad-mycity/creativi/node_modules/@fontsource/inter/files';
export const fontFace = `
@font-face{font-family:'Inter';font-weight:400;font-style:normal;src:url('file://${INTER_DIR}/inter-latin-400-normal.woff2') format('woff2');}
@font-face{font-family:'Inter';font-weight:500;font-style:normal;src:url('file://${INTER_DIR}/inter-latin-500-normal.woff2') format('woff2');}
@font-face{font-family:'Inter';font-weight:600;font-style:normal;src:url('file://${INTER_DIR}/inter-latin-600-normal.woff2') format('woff2');}
@font-face{font-family:'Inter';font-weight:700;font-style:normal;src:url('file://${INTER_DIR}/inter-latin-700-normal.woff2') format('woff2');}
@font-face{font-family:'Inter';font-weight:800;font-style:normal;src:url('file://${INTER_DIR}/inter-latin-800-normal.woff2') format('woff2');}

@font-face{font-family:'Fraunces';font-weight:800;font-style:normal;src:url('file://${FONT_DIR}/fraunces-latin-800-normal.woff2') format('woff2');}
@font-face{font-family:'Fraunces';font-weight:700;font-style:normal;src:url('file://${FONT_DIR}/fraunces-latin-700-normal.woff2') format('woff2');}
@font-face{font-family:'Fraunces';font-weight:400;font-style:normal;src:url('file://${FONT_DIR}/fraunces-latin-400-normal.woff2') format('woff2');}
`;

// QR in SVG vettoriale: un solo path, zona di rispetto di 4 moduli INCLUSA nel viewBox.
export function qrSvg(url, { ecl = 'H', dark = C.inchiostro, light = null, quiet = 4, cls = '' } = {}) {
  const q = QRCode.create(url, { errorCorrectionLevel: ecl });
  const n = q.modules.size, d = q.modules.data;
  let p = '';
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (d[y * n + x]) { let s = x; while (x < n && d[y * n + x]) x++; p += `M${s + quiet} ${y + quiet}h${x - s}v1h-${x - s}z`; }
      else x++;
    }
  }
  const t = n + quiet * 2;
  return { n, total: t, quiet,
    svg: `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges">` +
      (light ? `<rect width="${t}" height="${t}" fill="${light}"/>` : '') + `<path d="${p}" fill="${dark}"/></svg>` };
}

// Wordmark «MyCity» in tracciati (Fraunces ExtraBold, spaziatura -1.5/56 em come nel logo ufficiale).
let _font;
export function wordmark(colorMy, colorCity, style = '') {
  if (!_font) { const b = fs.readFileSync(FRAUNCES_TTF); _font = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); }
  const f = _font, size = 1000, scale = size / f.unitsPerEm, ls = (-1.5 / 56) * size;
  let x = 0, prev = null; const parts = { My: [], City: [] };
  let bb = { x1: 1e9, y1: 1e9, x2: -1e9, y2: -1e9 };
  [...'MyCity'].forEach((ch, i) => {
    const g = f.charToGlyph(ch);
    if (prev) x += f.getKerningValue(prev, g) * scale;
    const p = g.getPath(x, 0, size), b = p.getBoundingBox();
    bb = { x1: Math.min(bb.x1, b.x1), y1: Math.min(bb.y1, b.y1), x2: Math.max(bb.x2, b.x2), y2: Math.max(bb.y2, b.y2) };
    parts[i < 2 ? 'My' : 'City'].push(p.toPathData(1));
    x += g.advanceWidth * scale + ls; prev = g;
  });
  const w = bb.x2 - bb.x1, h = bb.y2 - bb.y1;
  return { ratio: w / h, desc: bb.y2 / w, hOverW: h / w, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bb.x1} ${bb.y1} ${w} ${h}" style="${style}" role="img" aria-label="MyCity">` +
    `<path fill="${colorMy}" d="${parts.My.join('')}"/><path fill="${colorCity}" d="${parts.City.join('')}"/></svg>` };
}

export async function renderi(browser, htmlFile, { pdf, png, wmm, hmm, pdfOpts = {}, cssPng = '', boxes = {} }) {
  const page = await browser.newPage({ viewport: { width: Math.ceil(wmm * 3.7795), height: Math.ceil(hmm * 3.7795) }, deviceScaleFactor: 2 });
  await page.goto('file://' + htmlFile); await page.evaluate(() => document.fonts.ready);
  if (pdf) await page.pdf({ path: pdf, width: wmm + 'mm', height: hmm + 'mm', printBackground: true, pageRanges: '1', ...pdfOpts });
  if (pdf) await scatole(pdf, wmm, hmm, boxes);
  if (cssPng) await page.addStyleTag({ content: cssPng });
  if (png) await page.screenshot({ path: png, fullPage: true });
  const qrBoxes = await page.evaluate(() => [...document.querySelectorAll('[data-qr]')].map(e => { const r = e.getBoundingClientRect(); const k = 25.4 / 96; return { id: e.dataset.qr, url: e.dataset.url, x: r.x * k, y: r.y * k, w: r.width * k, h: r.height * k, quiet: +e.dataset.quiet, n: +e.dataset.n }; }));
  await page.close();
  return qrBoxes;
}

// Chromium arrotonda la pagina al pixel intero (fino a 0,26 mm in più, in basso e a destra).
// Con pdf-lib riporto MediaBox alla misura esatta in mm e, per i volantini, aggiungo TrimBox e BleedBox.
const { PDFDocument } = require('pdf-lib');
const MM = 72 / 25.4;
async function scatole(file, wmm, hmm, { trimOff = null, bleedOff = null } = {}) {
  const doc = await PDFDocument.load(fs.readFileSync(file));
  for (const pg of doc.getPages()) {
    const oh = pg.getHeight(), nw = wmm * MM, nh = hmm * MM, y0 = oh - nh;
    pg.setMediaBox(0, y0, nw, nh); pg.setCropBox(0, y0, nw, nh);
    if (trimOff !== null) {
      const b = bleedOff ?? 0;
      pg.setBleedBox(b * MM, y0 + b * MM, nw - 2 * b * MM, nh - 2 * b * MM);
      pg.setTrimBox(trimOff * MM, y0 + trimOff * MM, nw - 2 * trimOff * MM, nh - 2 * trimOff * MM);
    }
  }
  fs.writeFileSync(file, await doc.save({ useObjectStreams: false }));
}
