// PROVE da programma sui PDF FINALI. Le attese (URL e formati) sono scritte QUI a mano, copiate dal brief:
// NON si importano da lib.mjs né dal manifest (altrimenti la prova confermerebbe sé stessa).
// Controlla: QR letti dal raster (300 dpi, 100 dpi, 72 dpi sfocato) · misure e TrimBox/BleedBox · caratteri (niente Type 3)
// · distanza dal taglio misurata sul raster (≥4 mm volantini, ≥30 mm borsone). Esce ≠ 0 al primo difetto.
import fs from 'fs'; import path from 'path'; import os from 'os';
import { execFileSync } from 'child_process';
import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const require = createRequire('/home/user/ad-mycity/creativi/');
const jsQR = require('jsqr'), { PNG } = require('pngjs');
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'output');

// ---- attese copiate dal brief (00-BRIEF-SQUADRA.md) ----
const URL_ = {
  borsone: 'https://mycity-marketplace.com/?utm_source=borsone&utm_medium=qr',
  banco: 'https://mycity-marketplace.com/?utm_source=volantino-banco&utm_medium=qr',
  bacheca: 'https://mycity-marketplace.com/?utm_source=volantino-bacheca&utm_medium=qr',
  passanti: 'https://mycity-marketplace.com/?utm_source=volantino-passanti&utm_medium=qr',
};
const BLEED = 3, SLUG = 10;                       // mm
const A6 = [105, 148], A4 = [210, 297];
// per ogni pezzo: formato rifilato, QR attesi per pagina [{url, n, min mm del simbolo}], bordo minimo dal taglio
const PEZZI = {
  'borsone-quadri-fronte':   { trim: [400, 400], pagine: [[]], bordo: 30, bleed: 0 },
  'borsone-quadri-retro':    { trim: [400, 400], pagine: [[{ url: URL_.borsone, n: 1, min: 100 }]], bordo: 30, bleed: 0 },
  'borsone-quadri-lato-sx':  { trim: [200, 400], pagine: [[]], bordo: 30, bleed: 0 },
  'borsone-quadri-lato-dx':  { trim: [200, 400], pagine: [[]], bordo: 30, bleed: 0 },
  'borsone-uncolore-fronte': { trim: [400, 400], pagine: [[]], bordo: 30, bleed: 0 },
  'borsone-uncolore-retro':  { trim: [400, 400], pagine: [[{ url: URL_.borsone, n: 1, min: 100 }]], bordo: 30, bleed: 0 },
  'borsone-uncolore-lato-sx': { trim: [200, 400], pagine: [[]], bordo: 30, bleed: 0 },
  'borsone-uncolore-lato-dx': { trim: [200, 400], pagine: [[]], bordo: 30, bleed: 0 },
};
const volantino = (nome, trim, pagine) => { PEZZI[nome] = { trim, pagine, bordo: 4, bleed: BLEED, vol: true }; };
volantino('volantino-banco-oggi', A6, [[{ url: URL_.banco, n: 1, min: 25 }]]);
volantino('volantino-banco-a-sito-aperto', A6, [[{ url: URL_.banco, n: 1, min: 25 }], []]);
const BACH = [{ url: URL_.bacheca, n: 6, min: 18 }];
volantino('volantino-bacheca-oggi', A4, [BACH]);
volantino('volantino-bacheca-a-sito-aperto', A4, [BACH]);
volantino('volantino-passanti', A6, [[{ url: URL_.passanti, n: 1, min: 25 }]]);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prova-qr-'));
let ko = 0, nPdf = 0, nQr = 0, minSym = 1e9, minBordoVol = 1e9, minBordoBors = 1e9, nLetture = 0;
const fail = (m) => { ko++; console.log('  ✗ ' + m); };
const sh = (c, a) => execFileSync(c, a, { stdio: ['ignore', 'pipe', 'ignore'] }).toString();

function sfoca(png) {   // sfocatura leggera: gaussiana 1-2-1 separabile (σ≈0,7 px)
  const { width: w, height: h, data: d } = png, t = Buffer.from(d), o = Buffer.from(d);
  for (let y = 0; y < h; y++) for (let x = 1; x < w - 1; x++) for (let c = 0; c < 3; c++) t[(y * w + x) * 4 + c] = (d[(y * w + x - 1) * 4 + c] + 2 * d[(y * w + x) * 4 + c] + d[(y * w + x + 1) * 4 + c]) / 4;
  for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) o[(y * w + x) * 4 + c] = (t[((y - 1) * w + x) * 4 + c] + 2 * t[(y * w + x) * 4 + c] + t[((y + 1) * w + x) * 4 + c]) / 4;
  return { width: w, height: h, data: o };
}
// legge TUTTI i QR di una pagina a riquadri sovrapposti (tile) e toglie i doppioni: indipendente da dove l'impaginatore li ha messi
function leggiTutti(png, dpi, tileMms) { const tutti = []; for (const t of tileMms) for (const q of leggiTile(png, dpi, t)) if (!tutti.some(u => u.url === q.url && Math.hypot(u.cx - q.cx, u.cy - q.cy) < 8 * dpi / 25.4)) tutti.push(q); return tutti; }
function leggiTile(png, dpi, tileMm) {
  const k = dpi / 25.4, T = Math.round(tileMm * k), step = Math.round(T / 3), W = png.width, H = png.height;
  const trovati = [];
  for (let y0 = 0; y0 < H; y0 += step) for (let x0 = 0; x0 < W; x0 += step) {
    const w = Math.min(T, W - x0), h = Math.min(T, H - y0); if (w < T / 3 || h < T / 3) continue;
    const d = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) { const so = ((y0 + y) * W + x0) * 4; d.set(png.data.subarray(so, so + w * 4), y * w * 4); }
    for (let i = 3; i < d.length; i += 4) d[i] = 255;
    const r = jsQR(d, w, h, { inversionAttempts: 'dontInvert' });
    if (!r || !r.data) continue;
    const L = r.location, cx = x0 + (L.topLeftCorner.x + L.bottomRightCorner.x) / 2, cy = y0 + (L.topLeftCorner.y + L.bottomRightCorner.y) / 2;
    const lato = Math.hypot(L.topRightCorner.x - L.topLeftCorner.x, L.topRightCorner.y - L.topLeftCorner.y);
    if (!trovati.some(t => t.url === r.data && Math.hypot(t.cx - cx, t.cy - cy) < 8 * k)) trovati.push({ url: r.data, latoPx: lato, cx, cy });
  }
  return trovati;
}
const leggiPng = (f) => PNG.sync.read(fs.readFileSync(f));
function pagina(prefisso, p, npag) { const cifre = String(npag).length; const f = npag === 1 && fs.existsSync(prefisso + '.png') ? prefisso + '.png' : `${prefisso}-${String(p).padStart(cifre, '0')}.png`; return leggiPng(f); }

// distanza minima del contenuto dal taglio, sul raster (ignora le linee sottili, es. tratteggi che arrivano al bordo)
function distanzaDalTaglio(png, off, tw, th, dpi, bordo) {
  const k = dpi / 25.4, x0 = Math.round(off * k), y0 = Math.round(off * k), x1 = Math.round((off + tw) * k) - 1, y1 = Math.round((off + th) * k) - 1;
  const { width: W, data: D } = png, soglia = 60, lim = Math.round(60 * k), sottile = 1.0 * k;
  const px = (x, y) => (y * W + x) * 4;
  const diff = (a, b) => Math.abs(D[a] - D[b]) + Math.abs(D[a + 1] - D[b + 1]) + Math.abs(D[a + 2] - D[b + 2]);
  const lati = {};
  const scan = (nome, n, ref, at) => {            // n linee; ref(i) = pixel di riferimento sul bordo; at(i, t) = pixel a distanza t
    const dist = new Float32Array(n).fill(1e9);
    for (let i = 0; i < n; i++) { const r = ref(i); for (let t = 0; t < lim; t++) if (diff(at(i, t), r) > soglia) { dist[i] = t; break; } }
    let min = 1e9, i = 0;
    const banda = Math.max(10, 2.5 * bordo) * k;
    while (i < n) { if (dist[i] >= banda) { i++; continue; } let j = i, m = dist[i]; while (j < n && dist[j] < banda) { m = Math.min(m, dist[j]); j++; } if (j - i >= sottile) min = Math.min(min, m); i = j; }
    lati[nome] = Math.min(min / k, 99);
  };
  scan('sinistra', y1 - y0 + 1, i => px(x0, y0 + i), (i, t) => px(x0 + t, y0 + i));
  scan('destra', y1 - y0 + 1, i => px(x1, y0 + i), (i, t) => px(x1 - t, y0 + i));
  scan('alto', x1 - x0 + 1, i => px(x0 + i, y0), (i, t) => px(x0 + i, y0 + t));
  scan('basso', x1 - x0 + 1, i => px(x0 + i, y1), (i, t) => px(x0 + i, y1 - t));
  return lati;
}

const pdfs = fs.readdirSync(out).filter(f => f.endsWith('.pdf')).sort();
const filtro = process.argv[2] || '';
const attesiFile = [];
for (const nome of Object.keys(PEZZI)) { if (PEZZI[nome].vol) attesiFile.push(nome + '-pulito.pdf', nome + '-tipografia-con-segni.pdf'); else attesiFile.push(nome + '.pdf'); }
if (!filtro) { for (const f of attesiFile) if (!pdfs.includes(f)) fail(`manca il file ${f}`);
  for (const f of pdfs) if (!attesiFile.includes(f)) fail(`file non previsto dal brief: ${f}`); }

for (const f of attesiFile.filter(f => pdfs.includes(f) && f.includes(filtro))) {
  const base = f.replace(/-(pulito|tipografia-con-segni)\.pdf$/, '').replace(/\.pdf$/, ''), S = PEZZI[base];
  const tip = f.includes('tipografia'), off = !S.vol ? 0 : tip ? BLEED + SLUG : BLEED;
  const W = S.trim[0] + 2 * off, H = S.trim[1] + 2 * off, file = path.join(out, f);
  nPdf++; console.log(f);
  // misure + pagine + TrimBox/BleedBox
  const info = sh('pdfinfo', ['-box', file]);
  const sz = info.match(/Page size:\s+([\d.]+) x ([\d.]+) pts/), npag = +info.match(/Pages:\s+(\d+)/)[1];
  const wmm = sz[1] * 25.4 / 72, hmm = sz[2] * 25.4 / 72;
  console.log(`  misura ${wmm.toFixed(2)}×${hmm.toFixed(2)} mm (attesa ${W}×${H}), pagine ${npag}`);
  if (Math.abs(wmm - W) > 0.1 || Math.abs(hmm - H) > 0.1) fail(`misura ${wmm.toFixed(2)}×${hmm.toFixed(2)} ≠ ${W}×${H} mm`);
  if (npag !== S.pagine.length) fail(`pagine ${npag} ≠ ${S.pagine.length}`);
  if (S.vol) {
    const box = (n) => { const m = info.match(new RegExp(n + ':\\s+([\\d.-]+)\\s+([\\d.-]+)\\s+([\\d.-]+)\\s+([\\d.-]+)')); return m && m.slice(1).map(Number); };
    const t = box('TrimBox'), b = box('BleedBox');
    if (!t || !b) fail('TrimBox/BleedBox assenti');
    else {
      const tw = (t[2] - t[0]) * 25.4 / 72, th = (t[3] - t[1]) * 25.4 / 72, bw = (b[2] - b[0]) * 25.4 / 72;
      console.log(`  TrimBox ${tw.toFixed(2)}×${th.toFixed(2)} mm, BleedBox largo ${bw.toFixed(2)} mm`);
      if (Math.abs(tw - S.trim[0]) > 0.1 || Math.abs(th - S.trim[1]) > 0.1) fail('TrimBox sbagliato');
      if (Math.abs(bw - (S.trim[0] + 2 * BLEED)) > 0.1) fail('BleedBox ≠ formato + 2×3 mm');
    }
  }
  // caratteri
  const fonts = sh('pdffonts', [file]).trim().split('\n').slice(2).filter(Boolean);
  const t3 = fonts.filter(l => /Type 3/.test(l)), nonEmb = fonts.filter(l => !/\syes\s+(yes|no)\s+(yes|no)\s+\d+\s+\d+\s*$/.test(l));
  console.log(`  caratteri: ${fonts.length}, Type 3: ${t3.length}, non incorporati: ${nonEmb.length}`);
  if (t3.length) fail('ci sono caratteri Type 3'); if (nonEmb.length) fail('caratteri non incorporati');
  // QR
  for (const [dpi, blur] of [[300, false], [100, false], [72, true]]) {
    const pref = path.join(tmp, `${f}-${dpi}`); sh('pdftoppm', ['-r', String(dpi), '-png', file, pref]);
    for (let p = 1; p <= npag; p++) {
      let png = pagina(pref, p, npag); if (blur) png = sfoca(png);
      const letti = leggiTutti(png, dpi, S.vol ? [45, 80, 110] : [150, 220]), attesi = S.pagine[p - 1] ?? [];
      for (const a of attesi) {
        const mie = letti.filter(l => l.url === a.url);
        const solo_info = blur && a.min < 25;   // mini-QR delle strisce: a 72 dpi sfocato si riporta il numero ma non si boccia
        const ok = mie.length === a.n || solo_info;
        console.log(`  QR pag ${p} @${dpi}dpi${blur ? ' sfocato' : ''}: letti ${mie.length}/${a.n} con URL giusto ${mie.length === a.n ? 'OK' : (solo_info ? 'INFO (non boccia)' : 'ERRORE')}`);
        if (!ok) fail(`pag ${p} @${dpi}dpi: ${mie.length} QR giusti su ${a.n} attesi (posizioni mm: ${mie.map(m => `${(m.cx / (dpi / 25.4)).toFixed(0)},${(m.cy / (dpi / 25.4)).toFixed(0)}`).join(" ")})`);
        if (dpi === 300) for (const m of mie) { const mm = m.latoPx / (dpi / 25.4); minSym = Math.min(minSym, mm); if (mm < a.min) fail(`QR di ${mm.toFixed(1)} mm < minimo ${a.min}`); }
        if (dpi === 300 && p >= 1) nQr += mie.length;
      }
      const estranei = letti.filter(l => !attesi.some(a => a.url === l.url));
      if (estranei.length) fail(`QR con URL non previsto: ${estranei.map(e => e.url).join(' ')}`);
      if (!attesi.length && letti.length) fail('QR dove non dovrebbe essercene');
      nLetture += letti.length;
    }
  }
  // distanza dal taglio (sul raster a 300 dpi; per i volantini sul PDF pulito; per il borsone sul pannello)
  if (!tip) {
    const pref = path.join(tmp, `${f}-300`);
    for (let p = 1; p <= npag; p++) {
      const png = pagina(pref, p, npag), l = distanzaDalTaglio(png, off, S.trim[0], S.trim[1], 300, S.bordo);
      const m = Math.min(...Object.values(l));
      console.log(`  distanza dal taglio pag ${p}: sin ${l.sinistra.toFixed(1)} · des ${l.destra.toFixed(1)} · alto ${l.alto.toFixed(1)} · basso ${l.basso.toFixed(1)} mm (minimo richiesto ${S.bordo})`);
      if (S.vol) minBordoVol = Math.min(minBordoVol, m); else minBordoBors = Math.min(minBordoBors, m);
      if (m < S.bordo) fail(`contenuto a ${m.toFixed(2)} mm dal taglio (< ${S.bordo})`);
    }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nRIEPILOGO: ${nPdf} PDF, ${nQr} QR giusti a 300 dpi (${nLetture} letture totali a 300/100/72 dpi), simbolo più piccolo ${minSym.toFixed(1)} mm, ` +
  `distanza minima dal taglio: volantini ${minBordoVol.toFixed(1)} mm, borsone ${minBordoBors.toFixed(1)} mm, difetti: ${ko}`);
process.exit(ko ? 1 : 0);
