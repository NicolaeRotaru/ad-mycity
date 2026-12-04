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
  quadri:   { bg: C.terracotta, ink: C.panna, my: C.senapeChiaro, city: C.bianco, plate: C.panna, qrDark: C.inchiostro, accent: C.senape, url: C.panna, prev: C.terracotta },
  uncolore: { bg: null,         ink: C.terracotta, my: C.terracotta, city: C.terracotta, plate: null, qrDark: C.terracotta, accent: C.terracotta, url: C.terracotta, prev: '#F1E9D8' },
};

const cssBase = `${fontFace}
  *{box-sizing:border-box;margin:0;padding:0}
  .faccia{position:relative;overflow:hidden}
  .sicura{position:absolute;inset:${M.margine}mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
  .claim{font-family:'Fraunces',serif;font-weight:800;font-size:50mm;line-height:1.0;letter-spacing:-0.6mm}
  .piastra{margin-top:20mm;display:flex;padding:2.5mm}
  .piastra svg{display:block}
  .url{margin-top:11mm;font-family:'Inter',sans-serif;font-weight:700;font-size:19mm;letter-spacing:0.2mm}`;
const cssVar = (vn) => { const v = V[vn]; return `
  .${vn}.faccia{${v.bg ? `background:${v.bg};` : ''}}
  .${vn} .claim{color:${v.ink}} .${vn} .claim em{font-style:normal;color:${v.accent}}
  .${vn} .piastra{${v.plate ? `background:${v.plate};border-radius:8mm;` : ''}}
  .${vn} .url{color:${v.url}}`; };

const WM0 = wordmark('#000', '#000');
const SEAM = 100;   // piega del soffietto a 10 cm dalla cucitura col fronte

export function facce(vn) {
  const v = V[vn];
  const logo = (w) => wordmark(v.my, v.city, `width:${w}mm;height:${(w / WM0.ratio).toFixed(2)}mm;display:block`).svg;
  const q = qrSvg(QR_URL.borsone, { ecl: 'H', dark: v.qrDark });
  const lato_q = (M.qrLato / q.n) * q.total;
  // FRONTE (proposta): logo 26 cm + «PIACENZA» (maiuscole alte 18 mm, spaziatura +25%, 25 mm sotto il fondo della y); gruppo 15 mm sopra il centro
  const wmW = 260, wmH = wmW / WM0.ratio, cap = 18, gap = 25, fs = cap / 0.727;
  const gTop = M.fronteH / 2 - 15 - (wmH + gap + cap) / 2;
  const capTop = gTop + wmH + gap;
  const colPiac = vn === 'quadri' ? C.panna : C.terracotta;
  const fronte = `<div style="position:absolute;left:${(M.fronteW - wmW) / 2}mm;top:${gTop.toFixed(2)}mm;width:${wmW}mm">${logo(wmW)}</div>
    <div style="position:absolute;left:0;right:0;top:${(capTop - 0.1368 * fs).toFixed(2)}mm;text-align:center;font-family:'Inter';font-weight:700;font-size:${fs.toFixed(2)}mm;line-height:1;letter-spacing:.25em;padding-left:.25em;color:${colPiac}">PIACENZA</div>`;
  // LATO: wordmark ruotato 90° antiorario, alto 5 cm (M → fondo della y), lungo ~17 cm, tutto sulla metà vicina al fronte:
  // lettere da 3,5 a 8,5 cm dalla cucitura col fronte (1,5 cm liberi prima della piega), centro verticale a 18 cm dall'alto.
  const lH = 50, lW = lH * WM0.ratio;
  const latoPer = (lato) => { const cx = lato === 'sx' ? 60 : M.latoW - 60;
    return `<div style="position:absolute;left:${(cx - lH / 2).toFixed(2)}mm;top:${(180 - lW / 2).toFixed(2)}mm;width:${lH}mm;height:${lW.toFixed(2)}mm"><div style="position:absolute;left:${(lH / 2 - lW / 2).toFixed(2)}mm;top:${(lW / 2 - lH / 2).toFixed(2)}mm;width:${lW.toFixed(2)}mm;height:${lH}mm;transform:rotate(-90deg);transform-origin:50% 50%">${logo(lW)}</div></div>`; };
  return {
    fronte, latoSx: latoPer('sx'), latoDx: latoPer('dx'),
    retro: `<div class="sicura"><div class="claim">La tua città<br>in un <em>click</em></div>
      <div class="piastra" style="width:${(lato_q + 5).toFixed(2)}mm;height:${(lato_q + 5).toFixed(2)}mm"><div data-qr="borsone" data-url="${QR_URL.borsone}" data-quiet="${q.quiet}" data-n="${q.n}" style="width:${lato_q.toFixed(2)}mm;height:${lato_q.toFixed(2)}mm">${q.svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></div>
      <div class="url">${SITO}</div></div>`,
    qr: { n: q.n, modulo: M.qrLato / q.n, plate: lato_q },
    lW,
  };
}

export async function creaBorsone(browser, out, manifest) {
  const sorg = path.join(AQUI, 'sorgenti'); const all = {};
  for (const vn of Object.keys(V)) {
    const f = (all[vn] = facce(vn));
    for (const [nome, body, w, h] of [['fronte', f.fronte, M.fronteW, M.fronteH], ['retro', f.retro, M.fronteW, M.fronteH], ['lato-sx', f.latoSx, M.latoW, M.latoH], ['lato-dx', f.latoDx, M.latoW, M.latoH]]) {
      const base = `borsone-${vn}-${nome}`, html = path.join(sorg, base + '.html');
      fs.writeFileSync(html, `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${base}</title><style>@page{size:${w}mm ${h}mm;margin:0} html,body{width:${w}mm;height:${h}mm;overflow:hidden}${cssBase}${cssVar(vn)}</style></head><body><div class="faccia ${vn}" style="width:${w}mm;height:${h}mm">${body}</div></body></html>`);
      const qrs = await renderi(browser, html, { pdf: path.join(out, base + '.pdf'), png: path.join(out, base + '.png'), wmm: w, hmm: h,
        cssPng: v0(vn) });
      manifest.push({ pdf: base + '.pdf', mm: [w, h], qrs: qrs.map(r => ({ ...r })) });
    }
  }
  function v0(vn) { return vn === 'uncolore' ? `.faccia{background:${V.uncolore.prev} !important}` : ''; }
  // ANTEPRIMA D'INSIEME: prima la versione a un colore (consigliata), poi la quattro colori
  const z = 0.2;
  const box = (vn, w, h, body, et, piega) => `<div><div class="cart" style="width:${w * z}mm;height:${h * z}mm"><div style="zoom:${z}"><div class="faccia ${vn}" style="width:${w}mm;height:${h}mm;background:${V[vn].prev}">${body}<div style="position:absolute;inset:${M.margine}mm;border:1.2mm dashed rgba(0,0,0,.3)"></div>${piega !== undefined ? `<div style="position:absolute;top:0;bottom:0;left:${piega}mm;border-left:1.2mm dashed rgba(0,0,0,.55)"></div>` : ''}</div></div></div><div class="et">${et}</div></div>`;
  const riga = (vn, t, nota) => `<h2>${t}</h2><p>${nota}</p><div class="riga">${box(vn, M.fronteW, M.fronteH, all[vn].fronte, 'FRONTE (proposta)<br>40×40 cm')}${box(vn, M.latoW, M.latoH, all[vn].latoSx, 'LATO sinistro (soffietto)<br>20×40 cm · cucitura col fronte a sinistra', SEAM)}${box(vn, M.fronteW, M.fronteH, all[vn].retro, 'RETRO<br>40×40 cm')}${box(vn, M.latoW, M.latoH, all[vn].latoDx, 'LATO destro (soffietto)<br>20×40 cm · cucitura col fronte a destra', M.latoW - SEAM)}</div>`;
  const html = path.join(sorg, 'borsone-insieme.html');
  fs.writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>${cssBase}${cssVar('quadri')}${cssVar('uncolore')}
   body{background:#E7E1D6;font-family:'Inter';color:#2C2A28;padding:8mm;width:330mm}
   h1{font:800 9mm 'Fraunces'} p{font-size:3.4mm;margin:1mm 0 3mm} h2{font:700 5mm 'Fraunces';margin:6mm 0 1mm}
   .riga{display:flex;gap:6mm;align-items:flex-start} .et{font-size:3mm;margin-top:2mm;text-align:center;max-width:90mm} .cart{box-shadow:0 1mm 3mm rgba(0,0,0,.25);overflow:hidden;position:relative} .cart>div{position:absolute;left:0;top:0}
   </style></head><body><h1>Borsone della spesa — anteprima d'insieme</h1>
   <p>Tratteggio leggero = area sicura (3 cm dai bordi e dalle cuciture); tratteggio scuro sui lati = piega del soffietto a 10 cm. Nessuno dei due si stampa. Il fronte è una proposta: Nicola non l'ha ancora scelto. Retro e lati sono come da specifica.</p>
   ${riga('uncolore', 'Versione 1 — un colore solo: terracotta su borsone naturale (serigrafia) — versione consigliata', 'Il QR è scuro su chiaro e legge meglio; costa meno.')}${riga('quadri', 'Versione 2 — quadricromia, borsone terracotta', 'Solo se la tela è tinta nel terracotta del marchio.')}</body></html>`);
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await page.goto('file://' + html); await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, 'borsone-anteprima-insieme.png'), fullPage: true }); await page.close();
}
