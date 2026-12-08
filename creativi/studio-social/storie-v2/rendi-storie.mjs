// Storie video della rubrica «A serranda giù» (campagna «Piacenza resta accesa»), versione 2 dell'8/12/2026.
// Sotto: clip realistiche in movimento, rallentate (lento 0,8) perché le clip AI sembrino più vere, con grana e colore uguali,
// e un fermo sfocato finale. Sopra: la domanda del bottegaio in prima persona, la risposta, una prova (frase, fatti o immagine),
// l'invito «Scrivi ENTRO ↓» sopra l'adesivo link. Musica originale del deposito, −14 LUFS.
// Il primo taglio cade sulla risposta (2,4 s), poi sulla prova (6,4 s) e sul fermo dell'invito (9 s): regola della skill video-virali.
// Uso, da creativi/studio-social:
//   PLAYWRIGHT_PATH=/opt/node22/lib/node_modules/playwright node storie-v2/rendi-storie.mjs <storie.json> [--id <id>] [--out output-v2] [--prova]
// --prova: solo 3 fotogrammi (domanda, risposta, invito) per guardare l'impaginazione in pochi secondi.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const QUI = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PROVA = process.argv.includes('--prova');
const FILE = process.argv[2];
if (!FILE || !existsSync(FILE)) { console.error('Uso: node storie-v2/rendi-storie.mjs <storie.json> [--id id] [--out dir] [--prova]'); process.exit(2); }
const BASE = dirname(resolve(FILE));
const cfg = JSON.parse(readFileSync(FILE, 'utf8'));
const OUT = resolve(arg('out', join(QUI, '..', 'output-v2')));
const SOLO = arg('id', null);
const FPS = 30;
const ff = (args) => execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const percorso = (p) => resolve(BASE, p);

function sfondo(st, dest) {
  // ogni clip: dal secondo «da» per «durata», a tutto schermo 1080×1920, rallentata di «lento» (0,8 = più lenta).
  // «taglio: basso» scarta la parte alta (un mento, un'insegna inventata): «zoom» dice quanto (1,22 = toglie circa il 18%).
  // «fermo: true» = l'ultimo fotogramma della clip prima, fermo e sfocato, sotto l'invito.
  const ins = [], parti = [];
  const lentoDi = (c) => c.lento ?? st.lento ?? cfg.lento ?? 1;
  st.clip.forEach((c, i) => {
    const base = c.fermo ? st.clip[i - 1] : c;
    if (!base) throw new Error('il fermo non può essere la prima clip');
    const f = percorso(join(cfg.materiale, base.nome));
    if (!existsSync(f)) throw new Error(`manca la clip ${f}`);
    const v = lentoDi(base);
    const da = c.fermo ? (base.da ?? 0.1) + base.durata * v - 0.05 : (c.da ?? 0.1);
    ins.push('-ss', String(Math.max(0, da)), ...(c.fermo ? [] : ['-t', String(c.durata * v + 0.2)]), '-i', f);
    const zoom = base.zoom ?? (base.taglio === 'basso' ? 1.22 : 1.04);
    const y = base.taglio === 'basso' ? '(ih-1920)' : '(ih-1920)/2';
    const inquadra = `scale=${Math.round(1080 * zoom)}:${Math.round(1920 * zoom)}:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920:(iw-1080)/2:${y},setsar=1`;
    if (c.fermo) parti.push(`[${i}:v]${inquadra},trim=end_frame=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=${c.durata + 0.5},fps=${FPS},gblur=sigma=${c.sfoca ?? 14},eq=brightness=-0.06,trim=duration=${c.durata},setpts=PTS-STARTPTS[c${i}]`);
    else parti.push(`[${i}:v]setpts=PTS/${v},fps=${FPS},${inquadra},trim=duration=${c.durata},setpts=PTS-STARTPTS[c${i}]`);
  });
  const cat = st.clip.map((_, i) => `[c${i}]`).join('') + `concat=n=${st.clip.length}:v=1:a=0`;
  const grade = `eq=contrast=1.06:saturation=1.08:brightness=-0.02,vignette=PI/4.6,noise=alls=7:allf=t,format=yuv420p`;
  ff([...ins, '-filter_complex', `${parti.join(';')};${cat},${grade}[v]`, '-map', '[v]', '-t', String(st.durata), '-r', String(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', dest]);
}

async function sovrimpressione(pagina, st, dir) {
  const spec = { colori: cfg.colori, marchio: cfg.marchio, ...st }; // colori e nome dell'attività: dal file, o storia per storia
  if (spec.prova?.immagine) spec.prova = { ...spec.prova, immagine: pathToFileURL(percorso(spec.prova.immagine)).href };
  const misure = await pagina.evaluate((s) => window.prepara(s), spec);
  for (const k of ['fondo_risposta', 'fondo_sotto', 'fondo_prova']) if (misure[k] > 1300) throw new Error(`${st.id}: ${k} scende fino a ${Math.round(misure[k])} px, oltre la zona sicura (1300)`);
  if (misure.destra > 1040) throw new Error(`${st.id}: il testo arriva a ${Math.round(misure.destra)} px a destra ed esce dallo schermo (massimo 1040)`); // serranda-06, 8/12: «promettiamo.» arrivava a 1079
  // mai più di 14 parole a schermo insieme (analisi del direttore creativo, 8/12): si conta fase per fase
  const parole = (x) => String(x || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  const fasi = { 'domanda+risposta': parole(st.domanda) + parole(st.risposta), 'risposta+sotto': parole(st.risposta) + parole(st.sotto),
    'risposta+prova': parole(st.risposta) + parole(st.prova?.frase || (st.prova?.fatti || []).map((f) => f[1]).join(' ')), 'risposta+invito': parole(st.risposta) + parole(st.invito) + parole(st.invito_sotto) };
  for (const [f, n] of Object.entries(fasi)) if (n > 14) throw new Error(`${st.id}: ${n} parole a schermo nella fase ${f} (massimo 14)`);
  const T = { r: st.tempi?.risposta ?? 2.4, p: st.tempi?.prova ?? 6.5, i: st.tempi?.invito ?? 9.0 };
  const n = PROVA ? 0 : Math.round(st.durata * FPS);
  const tempi = PROVA ? [1.0, T.r + 0.6, T.r + 2.2, T.p + 0.9, st.durata - 0.3] : [...Array(n).keys()].map((f) => f / FPS);
  mkdirSync(dir, { recursive: true });
  for (let i = 0; i < tempi.length; i++) {
    await pagina.evaluate((t) => window.render(t), tempi[i]);
    await pagina.screenshot({ path: join(dir, String(i + 1).padStart(4, '0') + '.png'), omitBackground: true });
  }
  return { misure, tempi };
}

function testi(st, dir) {
  const reel = st.formato === 'reel'; // un reel del feed: stesso stampo, più tagli, con didascalia e hashtag
  const r = [`# ${st.titolo}`, '', `- **Quando:** ${st.giorno} alle ${st.ora} · **Formato:** ${reel ? 'reel' : 'storia video'} ${st.durata} s · **Dove:** ${reel ? 'Instagram e Facebook (reel), TikTok' : 'Instagram e Facebook (storia)'}`,
    reel ? `- **Copertina:** copertina.jpg (il fotogramma della risposta)` : `- **Adesivo:** ${cfg.adesivo || 'link «Scrivi ENTRO»'}`,
    `- **Etichetta AI:** accendi «Informazioni sull'AI» (Instagram) / «Contenuto generato dall'AI»: le clip sono realistiche, create con l'AI. La scritta «${st.etichetta_ai}» è già nel video.`,
    '', '## Cosa fare nell\'app', ...(st.istruzioni || []).map((x) => `- ${x}`),
    '', '## Testo a schermo', `- Domanda: «${st.domanda}»`, `- Risposta: ${st.risposta.replace(/<[^>]+>/g, '')}`, `- Sotto: ${(st.sotto || '').replace(/<[^>]+>/g, '')}`,
    `- Prova: ${st.prova?.frase ? st.prova.frase.replace(/<[^>]+>/g, '') : st.prova?.immagine ? 'immagine ' + st.prova.immagine + (st.prova.etichetta ? ` (etichetta «${st.prova.etichetta}»)` : '') : (st.prova?.fatti || []).map((f) => f[1]).join(' · ') || '—'}`,
    `- Invito: ${st.invito.replace(/<[^>]+>/g, '')} ${(st.invito_sotto || '').replace(/<[^>]+>/g, '')}`,
    ...(reel ? ['', '## Didascalia', st.didascalia || '—', '', '## Testo per TikTok', st.testo_tiktok || st.didascalia || '—', '', '## Hashtag', (st.hashtag || cfg.hashtag || []).join(' '), '', '## Primo commento', st.primo_commento || '—'] : []),
    '', '## Da confermare prima di pubblicare', ...(st.da_confermare || ['niente']).map((x) => `- ${x}`), ''];
  writeFileSync(join(dir, 'testi.md'), r.join('\n'));
}

const VID = (st) => (st.formato === 'reel' ? 'reel.mp4' : 'storia.mp4');
const storie = cfg.storie.filter((s) => !SOLO || s.id === SOLO);
if (!storie.length) { console.error('nessuna storia con questo id'); process.exit(2); }
const browser = await chromium.launch();
const pagina = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await pagina.goto(pathToFileURL(join(QUI, 'storia.html')).href);
// i caratteri si caricano solo quando servono: li carico tutti prima di misurare, se no la domanda va a capo nel posto sbagliato
await pagina.evaluate(async () => { await Promise.all(['800 92px Fraunces', '900 150px Fraunces', '700 27px Inter', '600 50px Inter', '500 24px Inter', '700 44px Inter', '800 56px "Bricolage Grotesque"', '800 34px "Bricolage Grotesque"'].map((f) => document.fonts.load(f))); await document.fonts.ready; });
let errori = 0;
for (const st of storie) {
  const t0 = Date.now();
  const dir = join(OUT, 'mycity', st.giorno, st.id);
  try {
    const somma = st.clip.reduce((a, c) => a + c.durata, 0);
    if (Math.abs(somma - st.durata) > 0.05) throw new Error(`le clip durano ${somma} s, la storia ${st.durata} s`);
    mkdirSync(dir, { recursive: true });
    const tmp = join(dir, '.lavoro'); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
    const { tempi } = await sovrimpressione(pagina, st, join(tmp, 'ov'));
    sfondo(st, join(tmp, 'sfondo.mp4'));
    if (PROVA) {
      tempi.forEach((t, i) => ff(['-ss', String(t), '-i', join(tmp, 'sfondo.mp4'), '-i', join(tmp, 'ov', String(i + 1).padStart(4, '0') + '.png'), '-filter_complex', '[0][1]overlay=0:0', '-frames:v', '1', '-q:v', '3', join(dir, `prova-${i + 1}.jpg`)]));
    } else {
      const m = cfg.musica[st.musica?.umore || 'caldo'];
      const da = st.musica?.da ?? 0;
      ff(['-i', join(tmp, 'sfondo.mp4'), '-framerate', String(FPS), '-i', join(tmp, 'ov', '%04d.png'), '-ss', String(da), '-t', String(st.durata), '-i', percorso(m),
        '-filter_complex', `[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v];[2:a]afade=t=in:d=0.25,afade=t=out:st=${st.durata - 0.9}:d=0.9,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]`,
        '-map', '[v]', '-map', '[a]', '-t', String(st.durata), '-r', String(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', join(dir, VID(st))]);
      ff(['-ss', String(st.copertina ?? (st.tempi?.risposta ?? 2.4) + 0.7), '-i', join(dir, VID(st)), '-frames:v', '1', '-q:v', '2', join(dir, st.formato === 'reel' ? 'copertina.jpg' : 'storia.jpg')]);
      if (statSync(join(dir, VID(st))).size < 50_000) throw new Error('video troppo piccolo: montaggio fallito');
    }
    testi(st, dir);
    rmSync(tmp, { recursive: true, force: true });
    console.log(`✓ ${st.id} in ${Math.round((Date.now() - t0) / 1000)} s`);
  } catch (e) { errori++; console.log(`✗ ${st.id}: ${e.message}`); }
}
await browser.close();
process.exit(errori ? 1 : 0);
