// BORSONE — misure parametriche (mm). Cambia qui quando arrivano le misure vere del fornitore.
import fs from 'fs'; import path from 'path';
import { C, SITO, QR_URL, fontFace, qrSvg, wordmark, renderi, AQUI } from './lib.mjs';

export const MISURE = {
  fronteW: 400, fronteH: 400,   // pannello fronte e retro
  latoW: 200, latoH: 400,       // soffietti
  margine: 30,                  // sicurezza dai bordi e dalle cuciture
  qrLato: 120,                  // lato del simbolo QR (senza zona di rispetto), minimo 100
};
const M = MISURE;

// Due versioni: quadricromia (borsone terracotta, stampa piena) e UN colore (terracotta su borsone naturale)
const V = {
  quadri:   { bg: C.terracotta, ink: C.panna, my: C.senapeChiaro, city: C.bianco, plate: C.panna, qrDark: C.inchiostro, accent: C.senapeChiaro, url: C.panna, prev: C.terracotta },
  uncolore: { bg: null,         ink: C.terracotta, my: C.terracotta, city: C.terracotta, plate: null, qrDark: C.terracotta, accent: C.terracotta, url: C.terracotta, prev: '#F1E9D8' },
};

const cssBase = `${fontFace}
  *{box-sizing:border-box;margin:0;padding:0}
  .faccia{position:relative;overflow:hidden}
  .sicura{position:absolute;inset:${M.margine}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .claim{font-family:'Fraunces',serif;font-weight:800;font-size:50mm;line-height:1.0;letter-spacing:-0.6mm}
  .piastra{margin-top:20mm;display:flex}
  .piastra svg{display:block}
  .url{margin-top:11mm;font-family:'Inter',sans-serif;font-weight:700;font-size:19mm;letter-spacing:0.2mm}`;
const cssVar = (vn) => { const v = V[vn]; return `
  .${vn}.faccia{${v.bg ? `background:${v.bg};` : ''}}
  .${vn} .claim{color:${v.ink}} .${vn} .claim em{font-style:normal;color:${v.accent}}
  .${vn} .piastra{${v.plate ? `background:${v.plate};border-radius:8mm;` : ''}}
  .${vn} .url{color:${v.url}}`; };

export function facce(vn) {
  const v = V[vn];
  const ratio = wordmark('#000', '#000').ratio;
  const logo = (w) => wordmark(v.my, v.city, `width:${w}mm;height:${(w / ratio).toFixed(2)}mm;display:block`).svg;
  const q = qrSvg(QR_URL.borsone, { ecl: 'H', dark: v.qrDark });
  const lato_q = (M.qrLato / q.n) * q.total;
  return {
    // FRONTE (proposta): logo grande nell'area sicura
    fronte: `<div class="sicura">${logo(M.fronteW - 2 * M.margine)}</div>`,
    // LATO: logo MyCity
    lato: `<div class="sicura">${logo(M.latoW - 2 * M.margine)}</div>`,
    // RETRO: claim, QR (su piastra chiara se il borsone è colorato), indirizzo in chiaro
    retro: `<div class="sicura"><div class="claim">La tua città<br>in un <em>click</em></div>
      <div class="piastra" data-qr="borsone" data-url="${QR_URL.borsone}" data-quiet="${q.quiet}" data-n="${q.n}" style="width:${lato_q.toFixed(2)}mm;height:${lato_q.toFixed(2)}mm">${q.svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>
      <div class="url">${SITO}</div></div>`,
    qr: { n: q.n, modulo: M.qrLato / q.n, plate: lato_q },
  };
}

export async function creaBorsone(browser, out, manifest) {
  const sorg = path.join(AQUI, 'sorgenti'); const all = {};
  for (const vn of Object.keys(V)) {
    const f = (all[vn] = facce(vn));
    for (const [nome, body, w, h] of [['fronte', f.fronte, M.fronteW, M.fronteH], ['retro', f.retro, M.fronteW, M.fronteH], ['lato', f.lato, M.latoW, M.latoH]]) {
      const base = `borsone-${vn}-${nome}`, html = path.join(sorg, base + '.html');
      fs.writeFileSync(html, `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${base}</title><style>@page{size:${w}mm ${h}mm;margin:0} html,body{width:${w}mm;height:${h}mm;overflow:hidden}${cssBase}${cssVar(vn)}</style></head><body><div class="faccia ${vn}" style="width:${w}mm;height:${h}mm">${body}</div></body></html>`);
      const qrs = await renderi(browser, html, { pdf: path.join(out, base + '.pdf'), png: path.join(out, base + '.png'), wmm: w, hmm: h,
        cssPng: v0(vn) });
      manifest.push({ pdf: base + '.pdf', mm: [w, h], qrs: qrs.map(r => ({ ...r })) });
    }
  }
  function v0(vn) { return vn === 'uncolore' ? `.faccia{background:${V.uncolore.prev} !important}` : ''; }
  // ANTEPRIMA D'INSIEME
  const z = 0.2;
  const box = (vn, w, h, body, et) => `<div><div class="cart" style="width:${w * z}mm;height:${h * z}mm"><div style="zoom:${z}"><div class="faccia ${vn}" style="width:${w}mm;height:${h}mm;background:${V[vn].prev}">${body}<div style="position:absolute;inset:${M.margine}mm;border:1.2mm dashed rgba(0,0,0,.3)"></div></div></div></div><div class="et">${et}</div></div>`;
  const riga = (vn, t) => `<h2>${t}</h2><div class="riga">${box(vn, M.fronteW, M.fronteH, all[vn].fronte, 'FRONTE (proposta)<br>40×40 cm')}${box(vn, M.latoW, M.latoH, all[vn].lato, 'LATO (soffietto)<br>20×40 cm')}${box(vn, M.fronteW, M.fronteH, all[vn].retro, 'RETRO<br>40×40 cm')}${box(vn, M.latoW, M.latoH, all[vn].lato, 'LATO (soffietto)<br>20×40 cm')}</div>`;
  const html = path.join(sorg, 'borsone-insieme.html');
  fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>${cssBase}${cssVar('quadri')}${cssVar('uncolore')}
   body{background:#E7E1D6;font-family:'Inter';color:#2C2A28;padding:8mm;width:330mm}
   h1{font:800 9mm 'Fraunces'} p{font-size:3.4mm;margin:1mm 0 3mm} h2{font:700 5mm 'Fraunces';margin:6mm 0 3mm}
   .riga{display:flex;gap:6mm;align-items:flex-start} .et{font-size:3mm;margin-top:2mm;text-align:center} .cart{box-shadow:0 1mm 3mm rgba(0,0,0,.25);overflow:hidden;position:relative} .cart>div{position:absolute;left:0;top:0}
   </style></head><body><h1>Borsone della spesa — anteprima d'insieme</h1>
   <p>Il tratteggio è l'area sicura (3 cm dai bordi e dalle cuciture) e NON si stampa. Il fronte è una proposta: Nicola non l'ha ancora scelto. Il retro e i lati sono come da specifica.</p>
   ${riga('quadri', 'Versione 1 — quadricromia, borsone terracotta')}${riga('uncolore', 'Versione 2 — un colore solo: terracotta su borsone naturale (serigrafia)')}</body></html>`);
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await page.goto('file://' + html); await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, 'borsone-anteprima-insieme.png'), fullPage: true }); await page.close();
}
