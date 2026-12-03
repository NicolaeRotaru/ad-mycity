// VOLANTINI: banco (A6) · bacheca (A4 + 5 strisce a strappo) · passanti (A6). Testi ESATTI da 01-strategia-e-testi.md.
import fs from 'fs'; import path from 'path';
import { C, SITO, QR_URL, fontFace, qrSvg, wordmark, renderi, AQUI } from './lib.mjs';

export const STAMPA = { abbondanza: 3, slug: 10, ecl: 'Q' };   // mm
const B = STAMPA.abbondanza, S = STAMPA.slug;
const CLAIM = 'La tua città in un click';
const pt = (x) => (x * 0.3528).toFixed(3) + 'mm';

const css = `${fontFace}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter',sans-serif;color:${C.inchiostro};-webkit-font-smoothing:antialiased}
.pg{position:relative;overflow:hidden;page-break-after:always;break-after:page}
.pg:last-child{page-break-after:auto;break-after:auto}
.trim{position:absolute;overflow:visible}
.fr{text-wrap:balance;font-family:'Fraunces',serif;font-weight:800;letter-spacing:-0.02em}
.occh{font-weight:800;text-transform:uppercase;letter-spacing:.09em}
.punti{list-style:none} .punti li{display:flex;align-items:center;gap:2.4mm;font-weight:700}
.punti li::before{content:'';flex:none;width:2.6mm;height:2.6mm;border-radius:50%;background:${C.oliva}}
.qrbox{display:block} .qrbox svg{display:block;width:100%;height:100%}
.url{font-weight:700;letter-spacing:.01em;white-space:nowrap}
.foot{font-weight:600;letter-spacing:.02em}
`;

function qr(key, symbolMm, dark = C.inchiostro, light = C.panna) {
  const q = qrSvg(QR_URL[key], { ecl: STAMPA.ecl, dark, light });
  const tot = (symbolMm / q.n) * q.total;
  return { tot, n: q.n, html: `<div class="qrbox" data-qr="${key}" data-url="${QR_URL[key]}" data-quiet="${q.quiet}" data-n="${q.n}" style="width:${tot.toFixed(2)}mm;height:${tot.toFixed(2)}mm">${q.svg}</div>` };
}
const wm = (w, my, city) => { const r = wordmark('#000', '#000').ratio; return wordmark(my, city, `width:${w}mm;height:${(w / r).toFixed(2)}mm;display:block`).svg; };

// ---------- BANCO A6 ----------
function bancoFronte() {
  const q = qr('banco', 31);
  return { bg: C.panna, html: `
  <div style="position:absolute;left:-${B}mm;top:-${B}mm;right:-${B}mm;height:${58 + B}mm;background:${C.terracotta}"></div>
  <div style="position:absolute;left:8mm;right:8mm;top:7mm">
    <div class="occh" style="font-size:${pt(8.5)};color:${C.senapeChiaro}">Questa attività è su MyCity</div>
    <div class="fr" style="font-size:${pt(25)};line-height:1.04;color:${C.bianco};margin-top:3mm">Le attività che conosci, a portata di telefono</div>
  </div>
  <div style="position:absolute;left:8mm;right:8mm;top:64mm">
    <div style="font-size:${pt(10.5)};line-height:1.35">Su MyCity trovi le attività della tua città.</div>
    <ul class="punti" style="margin-top:3.5mm;font-size:${pt(10.5)};display:grid;gap:2mm"><li>Botteghe, bar e ristoranti</li><li>Artigiani e servizi alla persona</li><li>Tutti di Piacenza</li></ul>
  </div>
  <div style="position:absolute;left:4.5mm;bottom:11mm;display:flex;align-items:flex-end;gap:3mm">
    <div style="display:flex;flex-direction:column;align-items:center">${q.html}<div class="url" style="font-size:${pt(8.5)};margin-top:1mm;color:${C.terracotta}">${SITO}</div></div>
    <div class="fr" style="font-size:${pt(13)};line-height:1.15;color:${C.terracotta};width:42mm;padding-bottom:9mm">Inquadra il QR e dai un'occhiata</div>
  </div>
  <div class="foot" style="position:absolute;left:8mm;right:8mm;bottom:4.5mm;font-size:${pt(8)};color:${C.inchiostro}">${CLAIM}</div>` };
}
function bancoRetro() {
  const item = (n, t) => `<div style="display:flex;gap:3.5mm;align-items:flex-start"><div class="fr" style="flex:none;width:9mm;height:9mm;border-radius:50%;background:${C.terracotta};color:${C.bianco};font-size:${pt(13)};display:flex;align-items:center;justify-content:center;letter-spacing:0">${n}</div><div style="font-size:${pt(10.5)};line-height:1.35;font-weight:600;padding-top:.6mm">${t}</div></div>`;
  return { bg: C.panna, html: `
  <div style="position:absolute;left:-${B}mm;top:-${B}mm;right:-${B}mm;height:${50 + B}mm;background:${C.terracotta}"></div>
  <div style="position:absolute;left:8mm;right:8mm;top:7mm">
    <div class="occh" style="font-size:${pt(8.5)};color:${C.senapeChiaro}">Come funziona</div>
    <div class="fr" style="font-size:${pt(26)};line-height:1.04;color:${C.bianco};margin-top:3mm">A casa tua o in negozio</div>
  </div>
  <div style="position:absolute;left:8mm;right:8mm;top:57mm">
    <div style="font-size:${pt(10.5)};line-height:1.35">Scegli dal telefono: ti portiamo la spesa o passi tu.</div>
    <div style="margin-top:6mm;display:grid;gap:5mm">${item(1, 'Consegna a casa: 3 €, dalle 7:30 alle 21:00, fino a 5 km dal negozio, in bici')}${item(2, 'Ritiro in negozio: gratis')}${item(3, 'Se ti arriva a casa, paghi alla consegna, anche in contanti')}</div>
  </div>
  <div style="position:absolute;left:8mm;right:8mm;bottom:5mm;display:flex;justify-content:space-between;align-items:center"><div class="foot" style="font-size:${pt(8)}">${CLAIM}</div><div style="width:18mm">${wm(18, C.senape, C.inchiostro)}</div></div>` };
}

// ---------- PASSANTI A6 ----------
function passanti() {
  const q = qr('passanti', 33);
  return { bg: C.terracotta, html: `
  <div style="position:absolute;left:8mm;right:8mm;top:8mm">
    <div class="occh" style="font-size:${pt(8.5)};color:${C.senapeChiaro}">Per chi vive a Piacenza</div>
    <div class="fr" style="font-size:${pt(34)};line-height:1.0;color:${C.bianco};margin-top:3.5mm">Scopri chi lavora vicino a te</div>
    <div style="font-size:${pt(11)};line-height:1.35;color:${C.panna};margin-top:4.5mm">Le attività della tua città, su un sito solo.</div>
    <ul class="punti" style="margin-top:4mm;font-size:${pt(10.5)};display:grid;gap:2mm;color:${C.bianco}"><li>Botteghe, bar e ristoranti</li><li>Artigiani e servizi alla persona</li></ul>
  </div>
  <div style="position:absolute;left:4.5mm;bottom:12mm;display:flex;align-items:flex-end;gap:3mm">
    <div style="display:flex;flex-direction:column;align-items:center">${q.html}<div class="url" style="font-size:${pt(8.5)};margin-top:1.2mm;color:${C.panna}">${SITO}</div></div>
    <div class="fr" style="font-size:${pt(16)};line-height:1.1;color:${C.senapeChiaro};width:40mm;padding-bottom:12mm">Inquadra e scopri</div>
  </div>
  <div class="foot" style="position:absolute;left:8mm;right:8mm;bottom:5mm;font-size:${pt(8)};color:${C.panna}">${CLAIM}</div>
  <style>.punti li::before{background:${C.senapeChiaro}}</style>` };
}

// ---------- BACHECA A4 ----------
function bacheca(punto3) {
  const q = qr('bacheca', 58);
  const mini = qr('bacheca', 28);
  const striscia = (i) => `<div style="position:relative;width:42mm;height:70mm;${i ? `border-left:0.35mm dashed ${C.inchiostro};` : ''}display:flex;flex-direction:column;align-items:center;padding:4.2mm 0 4.6mm;text-align:center">
     <div style="font-weight:800;font-size:${pt(8)};letter-spacing:.01em;color:${C.terracotta}">Strappa e porta con te</div>
     <div style="margin-top:3mm;width:21mm">${wm(21, C.senape, C.inchiostro)}</div>
     <div style="font-weight:600;font-size:${pt(8)};margin-top:1.4mm;line-height:1.2">Le attività di Piacenza</div>
     <div style="margin-top:auto;display:flex;flex-direction:column;align-items:center">${mini.html.replace('data-qr="bacheca"', `data-qr="bacheca-striscia-${i + 1}"`)}<div class="url" style="font-size:${pt(8)};margin-top:.6mm;font-weight:700">${SITO}</div></div></div>`;
  return { bg: C.panna, html: `
  <div style="position:absolute;left:-${B}mm;top:-${B}mm;right:-${B}mm;height:${88 + B}mm;background:${C.terracotta}"></div>
  <div style="position:absolute;left:12mm;right:12mm;top:11mm">
    <div class="occh" style="font-size:${pt(13)};color:${C.senapeChiaro}">Dalla tua città</div>
    <div class="fr" style="font-size:${pt(66)};line-height:.98;color:${C.bianco};margin-top:4mm">Scopri le attività di Piacenza</div>
  </div>
  <div style="position:absolute;left:12mm;top:104mm;width:108mm">
    <div style="font-size:${pt(16)};line-height:1.3;font-weight:500">Botteghe, bar, ristoranti, artigiani e servizi su un sito solo.</div>
    <ul class="punti" style="margin-top:7mm;font-size:${pt(16)};display:grid;gap:4mm"><li>Botteghe, bar e ristoranti</li><li>Artigiani e servizi alla persona</li><li>${punto3}</li></ul>
  </div>
  <div style="position:absolute;right:8mm;top:99mm;display:flex;flex-direction:column;align-items:center;width:${q.tot}mm">
    ${q.html}
    <div class="fr" style="font-size:${pt(15)};line-height:1.1;color:${C.terracotta};text-align:center;margin-top:3mm">Inquadra il QR con la fotocamera</div>
    <div class="url" style="font-size:${pt(11)};margin-top:2mm;color:${C.inchiostro}">${SITO}</div>
  </div>
  <div class="foot" style="position:absolute;left:12mm;bottom:78mm;font-size:${pt(10)};color:${C.inchiostro}">${CLAIM}</div>
  <div style="position:absolute;left:0;right:0;bottom:0;height:70mm;display:flex;border-top:0.35mm dashed ${C.inchiostro};background:${C.panna}">${[0, 1, 2, 3, 4].map(striscia).join('')}</div>` };
}

const PEZZI = [
  { id: 'volantino-banco-oggi', w: 105, h: 148, lati: [['fronte', bancoFronte()]] },
  { id: 'volantino-banco-a-sito-aperto', w: 105, h: 148, lati: [['fronte', bancoFronte()], ['retro', bancoRetro()]] },
  { id: 'volantino-bacheca-oggi', w: 210, h: 297, lati: [['fronte', bacheca('Tutti di Piacenza')]] },
  { id: 'volantino-bacheca-a-sito-aperto', w: 210, h: 297, lati: [['fronte', bacheca('Consegna a casa o ritiro gratis')]] },
  { id: 'volantino-passanti', w: 105, h: 148, lati: [['fronte', passanti()]] },
];

// modalità: 'pulito' (taglio + 3 mm abbondanza) · 'tip' (+ segni di taglio) · 'prev' (solo area rifilata)
function doc(p, mode) {
  const off = mode === 'prev' ? 0 : mode === 'pulito' ? B : B + S, extra = mode === 'prev' ? 0 : 2 * off;
  const W = p.w + extra, H = p.h + extra;
  const marks = (mode === 'tip') ? (() => { const g = 4, L = 5, k = off; const xs = [k, k + p.w], ys = [k, k + p.h]; let d = '';
      for (const x of xs) for (const [y, dir] of [[k, -1], [k + p.h, 1]]) d += `M${x} ${y + dir * g}v${dir * L}`;
      for (const y of ys) for (const [x, dir] of [[k, -1], [k + p.w, 1]]) d += `M${x + dir * g} ${y}h${dir * L}`;
      return `<svg style="position:absolute;left:0;top:0" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><path d="${d}" stroke="#000" stroke-width=".25" fill="none"/></svg>`; })() : '';
  const pages = p.lati.map(([, l]) => `<div class="pg" style="width:${W}mm;height:${H}mm;background:${mode === 'tip' ? '#fff' : l.bg}">
     ${mode === 'tip' ? `<div style="position:absolute;left:${S}mm;top:${S}mm;width:${p.w + 2 * B}mm;height:${p.h + 2 * B}mm;background:${l.bg}"></div>` : ''}
     <div class="trim" style="left:${off}mm;top:${off}mm;width:${p.w}mm;height:${p.h}mm">${l.html}</div>${marks}</div>`).join('');
  return { W, H, html: `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${p.id}</title><style>@page{size:${W}mm ${H}mm;margin:0} html,body{width:${W}mm}${css}</style></head><body>${pages}</body></html>` };
}

export async function creaVolantini(browser, out, manifest) {
  const sorg = path.join(AQUI, 'sorgenti');
  for (const p of PEZZI) {
    for (const mode of ['tip', 'pulito']) {
      const d = doc(p, mode), base = `${p.id}-${mode === 'tip' ? 'tipografia-con-segni' : 'pulito'}`, html = path.join(sorg, base + '.html');
      fs.writeFileSync(html, d.html);
      const boxes = await renderi(browser, html, { pdf: path.join(out, base + '.pdf'), wmm: d.W, hmm: d.H, pdfOpts: { pageRanges: '' } });
      manifest.push({ pdf: base + '.pdf', mm: [d.W, d.H], pagine: p.lati.length, trimmm: [p.w, p.h], qrs: boxes.map(b => ({ ...b, pagina: Math.floor((b.y + 0.01) / d.H), y: b.y % d.H })) });
    }
    const d = doc(p, 'prev'), html = path.join(sorg, p.id + '-anteprima.html'); fs.writeFileSync(html, d.html);
    const page = await browser.newPage({ viewport: { width: Math.ceil(p.w * 3.7795), height: Math.ceil(p.h * 3.7795) }, deviceScaleFactor: 2 });
    await page.goto('file://' + html); await page.evaluate(() => document.fonts.ready);
    const els = await page.$$('.pg');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(out, `${p.id}-${p.lati[i][0]}.png`) });
    await page.close();
  }
}
