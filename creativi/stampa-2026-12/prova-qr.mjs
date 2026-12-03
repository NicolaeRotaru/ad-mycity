// PROVE da programma sui PDF FINALI: (1) ogni QR decodificato dal PDF rasterizzato = URL del brief
// (2) misure pagina = dichiarate (3) caratteri incorporati. Esce con codice ≠ 0 al primo difetto.
import fs from 'fs'; import path from 'path'; import os from 'os';
import { execFileSync } from 'child_process';
import { createRequire } from 'module'; import { fileURLToPath } from 'url';
import { QR_URL } from './lib.mjs';
const require = createRequire('/home/user/ad-mycity/creativi/');
const jsQR = require('jsqr'), { PNG } = require('pngjs');
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'output');
const manifest = JSON.parse(fs.readFileSync(path.join(out, 'manifest.json')));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prova-qr-'));
let ko = 0, nQr = 0, nPdf = 0, minMm = 1e9;
const fail = (m) => { ko++; console.log('  ✗ ' + m); };
const attesi = new Set(Object.values(QR_URL));

function decodifica(png, box, dpi) {
  const k = dpi / 25.4, pad = 0;   // il box include già la zona di rispetto
  const x0 = Math.max(0, Math.round(box.x * k) - pad), y0 = Math.max(0, Math.round(box.y * k) - pad);
  const w = Math.round(box.w * k) + 2 * pad, h = Math.round(box.h * k) + 2 * pad;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(png.width - 1, x0 + x), sy = Math.min(png.height - 1, y0 + y);
    const i = (sy * png.width + sx) * 4, j = (y * w + x) * 4;
    data[j] = png.data[i]; data[j + 1] = png.data[i + 1]; data[j + 2] = png.data[i + 2]; data[j + 3] = 255;
  }
  return jsQR(data, w, h, { inversionAttempts: 'dontInvert' })?.data ?? null;
}

for (const m of manifest) {
  nPdf++; const file = path.join(out, m.pdf); console.log(m.pdf);
  // 2. misure
  const info = execFileSync('pdfinfo', [file]).toString();
  const sz = info.match(/Page size:\s+([\d.]+) x ([\d.]+) pts/), pages = +info.match(/Pages:\s+(\d+)/)[1];
  const wmm = sz[1] * 25.4 / 72, hmm = sz[2] * 25.4 / 72;
  const dw = Math.abs(wmm - m.mm[0]), dh = Math.abs(hmm - m.mm[1]);
  console.log(`  misura ${wmm.toFixed(2)}×${hmm.toFixed(2)} mm (dichiarata ${m.mm[0]}×${m.mm[1]}), pagine ${pages}`);
  if (dw > 0.3 || dh > 0.3) fail(`misura fuori tolleranza 0,3 mm (scarto ${dw.toFixed(2)}/${dh.toFixed(2)})`);
  if (pages !== (m.pagine ?? 1)) fail(`pagine ${pages} invece di ${m.pagine ?? 1}`);
  // 3. caratteri
  const fonts = execFileSync('pdffonts', [file]).toString().trim().split('\n').slice(2).filter(Boolean);
  const nonInc = fonts.filter(l => !/\syes\s+(yes|no)\s+(yes|no)\s+\d+/.test(l) || /\sno\s+(yes|no)\s+(yes|no)\s+\d+\s*$/.test(l));
  console.log(`  caratteri: ${fonts.length} (${fonts.length - nonInc.length} incorporati)`);
  if (nonInc.length) fail('caratteri NON incorporati: ' + nonInc.join(' | '));
  // 1. QR
  for (const dpi of [300, 100]) {
    const pref = path.join(tmp, m.pdf.replace('.pdf', '') + '-' + dpi);
    execFileSync('pdftoppm', ['-r', String(dpi), '-png', file, pref], { stdio: 'ignore' });
    const png = (p) => PNG.sync.read(fs.readFileSync(fs.readdirSync(tmp).map(f => path.join(tmp, f)).find(f => f.startsWith(pref) && f.endsWith(`-${String(p + 1).padStart(String(pages).length, '0')}.png`) || (pages === 1 && f.startsWith(pref) && f.endsWith('.png')))));
    for (const q of m.qrs) {
      const letto = decodifica(png(q.pagina ?? 0), q, dpi);
      const lato = q.w * (q.n / (q.n + 2 * q.quiet));
      if (dpi === 300) { nQr++; minMm = Math.min(minMm, lato); }
      const atteso = QR_URL[q.id.replace(/-striscia-\d+$/, '')];
      const ok = letto === atteso;
      console.log(`  QR ${q.id} @${dpi}dpi (simbolo ${lato.toFixed(1)} mm, pag ${(q.pagina ?? 0) + 1}): ${ok ? 'OK' : 'ERRORE'} ${letto ?? 'non letto'}`);
      if (!ok) fail(`QR ${q.id}: letto «${letto}», atteso «${atteso}»`);
      if (!attesi.has(letto ?? '')) fail('URL non previsto dal brief');
    }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\nRIEPILOGO: ${nPdf} PDF, ${nQr} QR decodificati (a 300 e a 100 dpi), simbolo più piccolo ${minMm.toFixed(1)} mm, difetti: ${ko}`);
process.exit(ko ? 1 : 0);
