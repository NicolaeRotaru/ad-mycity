// Trasforma le voci di un calendario social in file finiti, pronti da approvare e pubblicare.
// Uso:
//   node rendi.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json [--da 2026-12-03] [--a 2026-12-09]
//                  [--id mc-2026-12-03-feed] [--formati reel,storia,carosello,post] [--out output] [--paralleli 2] [--prova]
// Escono, per ogni voce, in <out>/<marchio>/<giorno>/<id>/:
//   reel      → reel.mp4 (con la musica originale) · reel-senza-musica.mp4 (per l'audio di tendenza nell'app) · copertina.jpg
//   storia    → storia.mp4 (6 s) · storia.jpg
//   carosello → slide-01.png … · post → post.png
//   sempre    → testi.md (didascalie, testo TikTok, hashtag, primo commento, adesivo da mettere a mano, cosa manca)
// --prova rende solo 3 fotogrammi per voce (per guardare l'impaginazione in pochi secondi).
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const DIR = dirname(fileURLToPath(import.meta.url));

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes('--' + k);
const CAL = resolve(arg('calendario', ''));
if (!existsSync(CAL)) { console.error('Manca --calendario <file.json>'); process.exit(2); }
const OUT = resolve(arg('out', join(DIR, 'output')));
const DA = arg('da', '0000'), A = arg('a', '9999'), SOLO = arg('id', null);
const FORMATI = (arg('formati', 'reel,storia,carosello,post')).split(',');
const PARALLELI = Number(arg('paralleli', 2));
const PROVA = flag('prova');
const FPS = 30;

const voci = JSON.parse(readFileSync(CAL, 'utf8'))
  .filter((v) => (!SOLO || v.id === SOLO) && v.giorno >= DA && v.giorno <= A && FORMATI.includes(v.formato));
const schermate = Object.fromEntries(['home', 'negozi', 'negozio', 'prodotto-kefir', 'prodotto-pesto', 'prodotto-hummus', 'prodotto-pudding']
  .filter((n) => existsSync(join(DIR, 'assets', 'schermate', `${n}.png`))).map((n) => [n, `assets/schermate/${n}.png`]));
const fotoAi = (voce) => Object.fromEntries((voce.foto_ai || [])
  .filter((f) => existsSync(join(DIR, 'foto-ai', `${f.id}.jpg`))).map((f) => [f.id, `foto-ai/${f.id}.jpg`]));
// Una storia senza foto sua prende una foto del contenuto del feed dello stesso giorno: le tre storie
// si legano al reel del giorno e la foto realistica c'è quasi sempre, senza generarne altre.
const TUTTE = JSON.parse(readFileSync(CAL, 'utf8'));
function fotoDelGiorno(voce, n) {
  const feed = TUTTE.find((v) => v.giorno === voce.giorno && v.marchio === voce.marchio && v.formato !== 'storia');
  const ids = Object.keys(feed ? fotoAi(feed) : {});
  return ids.length ? { id: ids[(n - 1) % ids.length], src: `foto-ai/${ids[(n - 1) % ids.length]}.jpg` } : null;
}

// usaAi: il pezzo mostra davvero una foto o un video AI. Conta anche la foto presa in prestito dal feed del giorno:
// 133 storie su 180 non hanno una foto loro e prima finivano con «non serve» pur mostrando una foto AI.
function testi(v, usaAi = Object.keys(fotoAi(v)).length > 0) {
  const st = v.storia || {};
  const righe = [
    `# ${v.titolo}`, '',
    `- **Quando:** ${v.giorno} alle ${v.ora} · **Formato:** ${v.formato} · **Dove:** ${(v.canali || []).join(', ')}`,
    `- **Pilastro:** ${v.pilastro} · **Obiettivo:** ${v.obiettivo}`,
    `- **Etichetta AI:** ${existsSync(join(DIR, 'voci', v.id, 'durate.json')) ? 'SÌ: foto e voce fatte con l\'AI. Accendi «Info AI» / «Contenuto generato dall\'AI» e lascia «voce AI» nel testo' : usaAi ? 'SÌ, accendi «Info AI» / «Contenuto generato dall\'AI»' : 'non serve: illustrazioni disegnate, nessuna foto realistica'}`,
  ];
  if (v.formato === 'storia') {
    righe.push('', '## Storia', `Testo: ${st.testo || ''}`);
    if (st.adesivo && st.adesivo !== 'nessuno') righe.push(`**Adesivo da mettere a mano nell'app:** ${st.adesivo} — «${st.adesivo_testo || ''}»${st.opzioni ? ` · opzioni: ${st.opzioni.join(' / ')}` : ''}`);
    if (v.link) righe.push(`Adesivo link: ${v.link}`);
  }
  if (v.didascalia) righe.push('', '## Didascalia (Instagram e Facebook)', v.didascalia, '', (v.hashtag || []).join(' '));
  if (v.testo_tiktok) righe.push('', '## TikTok', v.testo_tiktok, '', (v.hashtag || []).join(' '));
  if (v.primo_commento) righe.push('', '## Primo commento (Facebook)', v.primo_commento);
  if (v.link) righe.push('', `**Link:** ${v.link}`);
  if (v.da_confermare && v.da_confermare.length) righe.push('', '## Da confermare prima di pubblicare', ...v.da_confermare.map((x) => `- ${x}`));
  if (v.formato === 'reel') righe.push('', '> Due video: `reel.mp4` con la nostra musica originale; `reel-senza-musica.mp4` per mettere un audio di tendenza dall\'app (aiuta la portata).');
  return righe.join('\n') + '\n';
}

async function apri(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(join(DIR, 'stage.html')).href);
  await page.evaluate(async () => {
    const f = ['800 50px Fraunces', '900 50px Fraunces', 'italic 800 50px Fraunces', '600 50px Fraunces', '800 50px "Bricolage Grotesque"', '700 50px "Bricolage Grotesque"', '500 50px Inter', '600 50px Inter', '700 50px Inter', '800 50px Inter', '500 50px "JetBrains Mono"', '600 50px "JetBrains Mono"'];
    await Promise.all(f.map((x) => document.fonts.load(x)));
    await document.fonts.ready;
  });
  return page;
}
async function prepara(page, voce, opts) {
  const info = await page.evaluate(([v, o]) => window.prepara(v, o), [voce, opts]);
  await page.evaluate(async () => { await Promise.all([...document.images].map((i) => i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; }))); });
  // le schermate arrivano dopo la prima misura: ripreparo una volta a immagini caricate
  return page.evaluate(([v, o]) => window.prepara(v, o), [voce, opts]).then((x) => x || info);
}
const scatta = (page, h, tipo = 'jpeg') => page.screenshot({ type: tipo, quality: tipo === 'jpeg' ? 92 : undefined, clip: { x: 0, y: 0, width: 1080, height: h } });

async function video(page, voce, opts, cartella, nome, conMusica) {
  const info = await prepara(page, voce, opts);
  const durata = info.durata;
  if (PROVA) {
    for (const [k, t] of [[1, 0.9], [2, durata * 0.45], [3, durata - 0.6]].slice(0, voce.formato === 'storia' ? 1 : 3)) {
      await page.evaluate((x) => window.render(x), t);
      writeFileSync(join(cartella, `prova-${k}.jpg`), await scatta(page, 1920));
    }
    return;
  }
  let wav = null;
  if (conMusica) {
    wav = join(cartella, '_audio.wav');
    const umore = voce.musica?.umore || (voce.marchio === 'sdg' ? 'energico' : 'caldo');
    const seme = [...voce.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 997;
    // la musica vera (musica-vera/<umore>.mp3) se c'è; altrimenti quella scritta da programma
    const vicini = { ironico: ['ironico', 'caldo'], calmo: ['calmo', 'caldo'], natalizio: ['natalizio', 'caldo'], energico: ['energico', 'caldo'], caldo: ['caldo'] };
    const vera = (vicini[umore] || [umore, 'caldo']).map((u) => join(DIR, 'musica-vera', `${u}.mp3`)).find((f) => existsSync(f));
    let base = join(cartella, '_base.wav');
    if (vera) {
      const lung = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vera]).toString());
      const da = Math.max(0, ((seme * 7.3) % Math.max(1, lung - durata - 2)));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', da.toFixed(2), '-t', String(durata), '-i', vera, '-af', `afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, durata - 1.2).toFixed(2)}:d=1.2`, '-ar', '48000', '-ac', '2', base]);
    } else {
      execFileSync('python3', [join(DIR, 'musica.py'), base, String(durata), umore, String(seme), info.tagli.map((x) => x.toFixed(2)).join(',')], { stdio: 'ignore' });
    }
    // la voce narrante, frase per frase all'inizio della sua scena; la musica scende sotto la voce
    const frasi = (opts.voceFile || []).map((f, k) => (f ? { f, t: info.inizi[k] + 0.08 } : null)).filter(Boolean);
    if (frasi.length) {
      const ing = ['-y', '-loglevel', 'error', '-i', base];
      frasi.forEach((x) => ing.push('-i', x.f));
      const ritardi = frasi.map((x, k) => `[${k + 1}:a]aresample=48000,adelay=${Math.round(x.t * 1000)}|${Math.round(x.t * 1000)},volume=1.0[v${k}]`).join(';');
      const mix = `${ritardi};${frasi.map((_, k) => `[v${k}]`).join('')}amix=inputs=${frasi.length}:normalize=0:duration=longest[voce];[voce]asplit=2[voce1][voce2];[0:a]volume=0.55[mus];[mus][voce1]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[duck];[duck][voce2]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[out]`;
      execFileSync('ffmpeg', [...ing, '-filter_complex', mix, '-map', '[out]', '-ar', '48000', wav]);
    } else {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', base, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', wav]);
    }
    rmSync(base);
  }
  const file = join(cartella, `${nome}.mp4`);
  // i fotogrammi arrivano come JPEG (scatta): -c:v mjpeg lo dice a ffmpeg, che dalla 6.1 non lo indovina più dal tubo
  const a = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-'];
  // l'audio si allunga col silenzio fino alla fine del video: con -shortest un audio più corto di pochi millesimi chiudeva il video
  if (wav) a.push('-i', wav, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-c:a', 'aac', '-b:a', '160k', '-t', durata.toFixed(3));
  a.push('-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', file);
  const ff = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] });
  const fatto = new Promise((r, j) => ff.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg ' + c)))));
  let chiuso = false; ff.stdin.on('error', () => { chiuso = true; });
  const n = Math.round(durata * FPS);
  for (let i = 0; i < n && !chiuso; i++) {
    // con le clip video ogni fotogramma cambia immagine: si aspetta che sia caricata prima di fotografare
    await page.evaluate(async (x) => { window.render(x); await Promise.all([...document.images].filter((im) => !im.complete).map((im) => new Promise((r) => { im.onload = im.onerror = r; }))); }, i / FPS);
    const buf = await scatta(page, 1920);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await fatto;
  if (wav) rmSync(wav);
  return { file, durata };
}

async function lavora(page, voce) {
  const cartella = join(OUT, voce.marchio, voce.giorno, voce.id);
  mkdirSync(cartella, { recursive: true });
  // preferisci_foto (5/12/2026): una voce del calendario può chiedere che la sua foto o clip vinca sulla «grafica che spiega».
  // Serve quando una parola come «ordinano» farebbe scegliere il telefono, e senza schermate il motore ripiega sul disegno del sacchetto.
  const opts = { schermate, foto: fotoAi(voce), preferisciFoto: voce.preferisci_foto === true };
  // le clip dei video AI, già scomposte in fotogrammi da genera-video.mjs
  // Il motore chiede i fotogrammi per numero (f0001, f0002…): si contano quelli di fila, perché un buco
  // nella numerazione sarebbe un'immagine mancante a metà clip, non un fotogramma in più.
  const fotogrammi = (d) => { let n = 0; while (existsSync(join(d, `f${String(n + 1).padStart(4, '0')}.jpg`))) n++; return n; };
  opts.video = Object.fromEntries((voce.video_ai || []).map((c) => [c.id, join(DIR, 'video-ai', c.id)])
    .map(([id, d]) => [id, fotogrammi(d)]).filter(([, n]) => n > 0).map(([id, n]) => [id, { dir: `video-ai/${id}`, n }]));
  const dv = join(DIR, 'voci', voce.id, 'durate.json');
  if (voce.formato === 'reel' && existsSync(dv)) {
    const d = JSON.parse(readFileSync(dv, 'utf8'));
    opts.voce = d.durate; opts.voceFile = d.durate.map((x, k) => (x ? join(DIR, 'voci', voce.id, `${k}.mp3`) : null));
    opts.voceImpronta = JSON.stringify({ durate: d.durate, testi: d.testi || [] });
  }
  if (voce.formato === 'storia' && !voce.storia?.foto) {
    const n = Number(String(voce.id).match(/storia-(\d)/)?.[1] || 1), r = fotoDelGiorno(voce, n + 1);
    if (r) { opts.foto[r.id] = r.src; opts.fotoRiserva = r.id; }
  }
  const t0 = Date.now();
  if (voce.formato === 'reel') {
    // L'impronta della voce usata (controlla-premium.mjs la confronta con voci/<id>/durate.json) si scrive solo DOPO un
    // montaggio vero e riuscito: mai in --prova, mai se il montaggio si rompe. Quella vecchia si archivia prima di montare.
    const impronta = join(cartella, 'voce-usata.json');
    if (!PROVA && existsSync(impronta)) renameSync(impronta, join(cartella, 'voce-usata-precedente.json'));
    const r = await video(page, voce, { ...opts, formato: 'reel' }, cartella, 'reel', true);
    if (r && !PROVA && opts.voceImpronta && existsSync(r.file) && statSync(r.file).mtimeMs >= t0) writeFileSync(impronta, opts.voceImpronta);
    if (r) {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', r.file, '-an', '-c:v', 'copy', join(cartella, 'reel-senza-musica.mp4')]);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1.0', '-i', r.file, '-frames:v', '1', '-q:v', '2', join(cartella, 'copertina.jpg')]);
    }
  } else if (voce.formato === 'storia') {
    const r = await video(page, voce, { ...opts, formato: 'storia' }, cartella, 'storia', false);
    if (r) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '2.0', '-i', r.file, '-frames:v', '1', '-q:v', '2', join(cartella, 'storia.jpg')]);
  } else {
    const n = (voce.slide || []).length;
    for (let k = 0; k < n; k++) {
      await prepara(page, voce, { ...opts, formato: 'slide', indice: k });
      const nome = voce.formato === 'post' && n === 1 ? 'post.png' : `slide-${String(k + 1).padStart(2, '0')}.png`;
      writeFileSync(join(cartella, nome), await scatta(page, 1350, 'png'));
    }
  }
  writeFileSync(join(cartella, 'testi.md'), testi(voce, Object.keys(opts.foto).length > 0 || Object.keys(opts.video).length > 0));
  console.log(`✓ ${voce.id} (${voce.formato}) in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

const browser = await chromium.launch();
const coda = [...voci];
console.log(`${voci.length} voci da rendere → ${OUT}${PROVA ? ' (prova)' : ''}`);
await Promise.all(Array.from({ length: Math.min(PARALLELI, coda.length) }, async () => {
  const page = await apri(browser);
  while (coda.length) {
    const v = coda.shift();
    try { await lavora(page, v); } catch (e) { console.error(`✗ ${v.id}: ${e.message}`); }
  }
  await page.close();
}));
await browser.close();
