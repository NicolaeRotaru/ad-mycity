// Post e caroselli 1080×1350 dello standard «da bottega vera» (8/12/2026): foto realistiche, numero grande, domanda e
// risposta, la pagina d'esempio nel telefono come prova, l'invito finale. Un post singolo è un carosello di una slide.
// Il file JSON è un carosello solo ({id, slide:[…]}) oppure un pacchetto ({pezzi:[{id, slide:[…]}, …]}): i campi in cima
// al pacchetto (rubrica, colori, marchio, etichetta_ai, hashtag) valgono per tutti i pezzi che non li ridicono.
// Uso, da creativi/studio-social:
//   PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright node storie-v2/rendi-carosello.mjs <file.json> [--id <id>] [--out output-v2]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const QUI = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FILE = process.argv[2];
if (!FILE || !existsSync(FILE)) { console.error('Uso: node storie-v2/rendi-carosello.mjs <file.json> [--id id] [--out dir]'); process.exit(2); }
const BASE = dirname(resolve(FILE));
const cfg = JSON.parse(readFileSync(FILE, 'utf8'));
const OUT = resolve(arg('out', join(QUI, '..', 'output-v2')));
const SOLO = arg('id', null);
const { pezzi: _p, nota: _n, ...comuni } = cfg;
const pezzi = (cfg.pezzi || [cfg]).map((p) => ({ ...comuni, ...p })).filter((p) => !SOLO || p.id === SOLO);
if (!pezzi.length) { console.error('nessun pezzo con questo id'); process.exit(2); }
const url = (p) => (p ? pathToFileURL(resolve(BASE, p)).href : null);
const piatto = (t) => String(t || '').replace(/<br>/g, ' ').replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '');

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
await p.goto(pathToFileURL(join(QUI, 'carosello.html')).href);
await p.evaluate(async () => { await Promise.all(['900 104px Fraunces', '800 70px Fraunces', '500 40px Inter', '600 42px Inter', '700 26px Inter', '500 21px Inter', '800 30px "Bricolage Grotesque"'].map((f) => document.fonts.load(f))); await document.fonts.ready; });
let errori = 0;
for (const c of pezzi) {
  const dir = join(OUT, 'mycity', c.giorno, c.id);
  mkdirSync(dir, { recursive: true });
  for (const [i, s] of c.slide.entries()) {
    for (const k of ['foto', 'immagine']) if (s[k] && !existsSync(resolve(BASE, s[k]))) { console.log(`✗ ${c.id} slide ${i + 1}: manca ${s[k]}`); errori++; }
    const spec = { ...s, n: i + 1, tot: c.slide.length, rubrica: s.rubrica ?? c.rubrica, etichetta_ai: c.etichetta_ai, colori: c.colori, marchio: c.marchio, foto: url(s.foto), immagine: url(s.immagine) };
    const { fondo, cima, destra } = await p.evaluate((x) => window.slide(x), spec);
    await p.evaluate(() => Promise.all([...document.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }))));
    await p.waitForTimeout(150);
    if (fondo > 1255) { console.log(`✗ ${c.id} slide ${i + 1}: il testo scende a ${Math.round(fondo)} px e tocca il piede`); errori++; }
    if (destra > 1040) { console.log(`✗ ${c.id} slide ${i + 1}: il testo arriva a ${Math.round(destra)} px a destra ed esce dall'immagine`); errori++; }
    if (cima < 120) { console.log(`✗ ${c.id} slide ${i + 1}: il titolo sale a ${Math.round(cima)} px e tocca la rubrica`); errori++; }
    await p.screenshot({ path: join(dir, c.slide.length > 1 ? `slide-${String(i + 1).padStart(2, '0')}.png` : 'post.png') });
  }
  const formato = c.slide.length > 1 ? `carosello ${c.slide.length} slide 1080×1350` : 'post singolo 1080×1350';
  const conAI = c.slide.some((s) => s.foto || s.ai_dentro); // ai_dentro: la schermata nel telefono mostra una foto AI (post-04, collaudo 8/12)
  writeFileSync(join(dir, 'testi.md'), [`# ${c.titolo}`, '', `- **Quando:** ${c.giorno} alle ${c.ora} · **Formato:** ${formato} · **Dove:** Instagram e Facebook (feed)${c.slide.length > 1 ? ', TikTok come carosello foto' : ''}`,
    conAI ? `- **Etichetta AI:** accendi «Informazioni sull'AI»: le foto sono realistiche, create con l'AI. La scritta «${c.etichetta_ai}» è già sulle immagini.` : '- **Etichetta AI:** non serve (nessuna foto AI).',
    '', '## Didascalia', c.didascalia || '—', '', '## Testo per TikTok', c.testo_tiktok || c.didascalia || '—', '', '## Hashtag', (c.hashtag || []).join(' '), '', '## Primo commento', c.primo_commento || '—',
    '', '## Slide', ...c.slide.map((s, i) => `${i + 1}. ${piatto(s.gancio || s.domanda || s.titolo || s.grande)}${s.risposta ? ' — ' + piatto(s.risposta) : ''}${s.sotto ? ' — ' + piatto(s.sotto) : ''}`),
    '', '## Da confermare prima di pubblicare', ...(c.da_confermare || ['niente']).map((x) => `- ${x}`), ''].join('\n'));
  console.log(`✓ ${c.id}: ${c.slide.length} slide in ${dir}`);
}
await b.close();
console.log(errori ? `✗ ${errori} errori` : '✓ tutto montato');
process.exit(errori ? 1 : 0);
