// Monta il video sponsorizzato «Piacenza resta accesa», versione A.
// Uso (da questa cartella): node monta.mjs apertura1|apertura3 [--voce A|C] [--prova] [--out file.mp4]
//        node monta.mjs parlato [--prova]: la voce parlata in una tirata sola (4/12, la più umana); il video segue la voce,
//        ogni inquadratura parte sulla sua frase (voci/mc-2026-12-07-campagna-parlato/battute.json, fatto da prove-voce/parlato.py)
//        node monta.mjs vero --parlato --clip <cartella uscite>: lo stesso sopra le clip vere
//        --voce A|C: la voce umana scelta da Nicola il 4/12 (senza: la voce Kokoro di prima); le inquadrature si allungano quanto serve alla voce
//        node monta.mjs vero --clip <cartella uscite> [--prova] [--out file.mp4]   (scritte trasparenti sopra le clip vere)
// Serve: Playwright (PLAYWRIGHT_PATH se non è nel path), ffmpeg, e le voci già registrate.
// Non modifica il motore: usa solo illustrazioni-mycity.js (le vie) e le voci/musica già nella cartella studio-social.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const QUI = dirname(fileURLToPath(import.meta.url));
const STUDIO = resolve(QUI, '../../../../../creativi/studio-social');
const nome = process.argv[2];
if (!['apertura1', 'apertura3', 'vero', 'parlato'].includes(nome)) { console.error('Uso: node monta.mjs apertura1|apertura3|parlato [--prova] [--out file.mp4]\n     node monta.mjs vero --clip <cartella uscite> [--prova] [--out file.mp4]'); process.exit(2); }
const VERO = nome === 'vero';
const PROVA = process.argv.includes('--prova');
const oi = process.argv.indexOf('--out');
const ci = process.argv.indexOf('--clip');
const CLIP = ci > 0 ? resolve(process.argv[ci + 1]) : null;
if (VERO && !CLIP) { console.error('Manca --clip <cartella con <scena>/vincitrice.mp4>'); process.exit(2); }
const SEGNAPOSTO = !!CLIP && /segnaposto/.test(CLIP);
const vi = process.argv.indexOf('--voce');
const VOCE = vi > 0 ? process.argv[vi + 1] : null;
if (VOCE && !['A', 'C'].includes(VOCE)) { console.error('--voce vuole A o C'); process.exit(2); }
const PARLATO = nome === 'parlato' || process.argv.includes('--parlato');
if (PARLATO && VOCE) { console.error('--voce e la voce parlata non vanno insieme'); process.exit(2); }
const SUFFISSO = VOCE ? '-voce' + VOCE : (PARLATO && VERO ? '-parlato' : '');
const VERSIONE = PARLATO ? 'parlato' : VERO ? 'apertura1' : nome;
const USCITA = resolve(oi > 0 ? process.argv[oi + 1] : join(QUI, (VERO ? (SEGNAPOSTO ? 'lancio-A-vero-segnaposto' : 'lancio-A-vero') : nome === 'parlato' ? 'lancio-A-parlato' : nome === 'apertura1' ? 'lancio-A-apertura1' : 'lancio-A-apertura3') + SUFFISSO + '.mp4'));

// ——— Quale clip sta sotto ogni inquadratura (versione vera) ———
// scena = id della clip; ss = da dove parte (s); v = velocità (1 normale, 0,8 più lenta); z = ingrandimento; px/py = dove ritagliare (0 sinistra/alto … 1 destra/basso); flip = specchio
const SCENE = ['portico', 'gennaio', 'serranda', 'bottega', 'telefono', 'sacchetto', 'banco', 'vetrina'];
const SOTTO = {
  via1:       { scena: 'portico',   ss: 0.0, v: 1.0 },
  via2:       { scena: 'portico',   ss: 0.9, v: 0.9, z: 1.25, px: 0.5, py: 0.3, spegni: true }, // taglio con avvicinamento: le luci VERE della clip si spengono qui, sui tre «clac» (vedi spegniLuci)
  calendario: { scena: 'gennaio',   ss: 0.0, v: 1.0 },
  strada:     { scena: 'gennaio',   ss: 1.0, v: 0.9, z: 1.3, px: 0.7, py: 0.5 },
  serranda1:  { scena: 'serranda',  ss: 0.0, v: 1.0 },
  negozio:    { scena: 'serranda',  ss: 1.3, v: 1.0 },
  via3:       { scena: 'portico',   ss: 0.4, v: 0.85, z: 1.3, px: 0.3, py: 0.4 },
  via4:       { scena: 'telefono',  ss: 0.0, v: 1.0 },
  luna:       { scena: 'bottega',   ss: 0.0, v: 1.0 },
  zero:       { scena: 'banco',     ss: 0.0, v: 0.8 },
  dieci:      { scena: 'bottega',   ss: 1.0, v: 0.9, z: 1.25, px: 0.5, py: 0.6 },
  sacchetto:  { scena: 'sacchetto', ss: 0.0, v: 1.0 },
  pagina:     { scena: 'banco',     ss: 0.9, v: 0.9, z: 1.25, px: 0.3, py: 0.5, flip: true },
  pacco:      { scena: 'sacchetto', ss: 1.0, v: 0.9, z: 1.2, px: 0.6, py: 0.5 },
  clienti:    { scena: 'telefono',  ss: 0.7, v: 0.8, z: 1.15, px: 0.5, py: 0.5 },
  via5:       { scena: 'vetrina',   ss: 0.2, v: 0.8 },
  chat:       { scena: 'telefono',  ss: 1.3, v: 1.0, z: 1.3, px: 0.5, py: 0.7 },
};

// Le luci della clip vera si spengono in tre gruppi, uno per «clac» (5/12/2026: le tre ombre rotonde disegnate per il segnaposto
// cadevano sul soffitto dietro la scritta, e la camera della clip vera avanza, quindi una maschera ferma scivolerebbe via).
// Si spegne fotogramma per fotogramma ciò che è luminoso e caldo: il cielo nebbioso è azzurro (Cb ~145) e resta, le lampadine,
// la lanterna e la vetrina hanno Cb < 130. La maschera è sfumata così si spegne anche l'alone, e le lampadine restano vetro grigio.
// Zone in pixel sull'inquadratura 1080×1920 già ritagliata: 1 = fili e lanterna in alto, 2 = la colonna con la ghirlanda,
// 3 = la vetrina a destra. I lampioni lontani nella nebbia restano accesi: spenti diventavano macchie scure. Tarate su portico/v1 del 5/12.
const spegniLuci = (k, L) => {
  const on = (S) => { const g2 = `between(X*${S},640,899)*gte(Y*${S},600)`, g3 = `gte(X*${S},900)*gte(Y*${S},760)`;
    return `(clip((T-${L[0]})/0.06,0,1)*lt(Y*${S},960)*(1-${g2})*(1-${g3})+clip((T-${L[1]})/0.06,0,1)*${g2}+clip((T-${L[2]})/0.06,0,1)*${g3})`; };
  const ml = `255*clip((134-cb(X/2,Y/2))/10,0,1)*clip((lum(X,Y)-150)/40,0,1)*${on(1)}`, mc = `255*clip((134-cb(X,Y))/10,0,1)*clip((lum(2*X,2*Y)-150)/40,0,1)*${on(2)}`;
  return `,split=3[la${k}][lb${k}][lc${k}];[lb${k}]lutyuv=y='val*0.42+14':u='128+(val-128)*0.45':v='128+(val-128)*0.45'[ld${k}];`
    + `[lc${k}]geq=lum='${ml}':cb='${mc}':cr='${mc}',gblur=sigma=5,lutyuv=y='min(255,val*4)':u='min(255,val*4)':v='min(255,val*4)'[lm${k}];[la${k}][ld${k}][lm${k}]maskedmerge`;
};

const TMP = join(QUI, '_tmp-' + nome + (SEGNAPOSTO ? '-sp' : '') + (PARLATO && VERO ? '-parlato' : '')); mkdirSync(TMP, { recursive: true });
const FPS = 30;
const VO = join(STUDIO, 'voci/mc-2026-12-07-campagna' + (VOCE ? '-voce' + VOCE : ''));
const FILE = { f0: `${VO}/0.mp3`, f1: `${VO}/1.mp3`, f2: `${VO}/2.mp3`, f3: `${VO}/3.mp3`, f4: `${VO}/4.mp3`, f5: `${VO}/5.mp3`, f6: `${VO}/6.mp3`, f7: `${VO}/7.mp3`,
  intera: join(STUDIO, 'voci/mc-2026-12-07-campagna-parlato/intera.mp3'),
  n0: join(QUI, 'voci-apertura3/0.mp3'), n1: join(QUI, 'voci-apertura3/1.mp3'), f5b: join(QUI, 'voci-apertura3/5-solo-consegne.mp3') };
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-nostdin', '-loglevel', 'error', ...a], { maxBuffer: 1 << 28 });
const misura = (f, filtro) => { try { execFileSync('ffmpeg', ['-nostdin', '-i', f, '-af', filtro, '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw e; } };
const lufs = (f) => { const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${f}" -af ebur128 -f null - 2>&1 | tail -12`]).toString(); return Number(r.match(/I:\s+(-?[\d.]+) LUFS/)[1]); };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(QUI, 'montaggio.html')).href);
await page.evaluate(async () => { await Promise.all(['800 50px Fraunces', '900 50px Fraunces', '800 50px Inter', '700 50px Inter'].map((x) => document.fonts.load(x))); await document.fonts.ready; });
if (VERO) await page.evaluate(() => window.setVero(true));
let piano = await page.evaluate((n) => window.versione(n), VERSIONE);
if (PARLATO) {
  // Il video segue la voce: ogni inquadratura comincia 0,1 s prima della sua frase (il taglio un attimo prima della parola si legge meglio).
  // via2 parte prima di «queste» perché il primo taglio deve cadere entro 2,5 s; le tre vetrine si spengono su «si spengono».
  const B = JSON.parse(readFileSync(join(dirname(FILE.intera), 'battute.json'), 'utf8')).battute;
  const quando = (chi) => { for (const b of B) { if (b.punti && chi in b.punti) return b.punti[chi]; if (b.testo.startsWith(chi)) return b.t; } throw new Error('Nella voce parlata manca: ' + chi); };
  const AGGANCI = [['via1', null], ['via2', 'queste', -0.45], ['serranda1', 'Però'], ['negozio', 'la alzi'], ['via3', 'con MyCity'], ['via4', 'ordinarti'], ['luna', 'anche'],
    ['zero', 'Entrare'], ['dieci', 'Paghi'], ['sacchetto', 'solo'], ['pagina', 'La pagina'], ['pacco', 'e le consegne'], ['clienti', 'E i clienti'], ['via5', 'La tua vetrina'], ['chat', 'Scrivici']];
  const t0 = AGGANCI.map(([, chi, anticipo]) => (chi ? quando(chi) + (anticipo ?? -0.1) : 0));
  const fine = B[B.length - 1].fine + 0.9; // la voce finisce, il marchio resta ancora un respiro
  const durate = Object.fromEntries(AGGANCI.map(([id], i) => [id, +((i + 1 < t0.length ? t0[i + 1] : fine) - t0[i]).toFixed(3)]));
  const via2 = t0[1], spegni = quando('si spengono');
  const luciVia2 = [0.07, 0.25, 0.43].map((r) => +(spegni + r - via2).toFixed(3));
  if (Object.values(durate).some((d) => d < 0.6)) throw new Error('Un\'inquadratura verrebbe più corta di 0,6 s: ' + JSON.stringify(durate));
  piano = await page.evaluate(([n, a, l]) => window.versione(n, a, l), [VERSIONE, durate, luciVia2]);
  console.log('voce parlata: inquadrature', durate, 'luci via2', luciVia2);
}
if (VOCE) {
  // ogni voce deve finire prima che parta la successiva, con 0,25 s d'aria: se non ci sta, si allungano in proporzione
  // le inquadrature fra il suo aggancio e quello dopo. Mai accorciare e mai accelerare la voce (Nicola: «si mangia le parole»).
  const durataFile = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
  const voci = [...piano.voci].sort((a, b) => a.t - b.t), allunga = {};
  voci.forEach((v, i) => {
    const fine = i + 1 < voci.length ? voci[i + 1].t : piano.durata;
    const aggancio = piano.shots.findLast((s) => s.t0 <= v.t + 1e-6);
    const tratto = piano.shots.filter((s) => s.t0 >= aggancio.t0 - 1e-6 && s.t0 < fine - 1e-6);
    const spazio = fine - v.t, serve = durataFile(FILE[v.file]) + 0.25;
    if (serve > spazio) { const k = (serve - spazio) / tratto.reduce((a, s) => a + s.d, 0); for (const s of tratto) allunga[s.id] = +(s.d * (1 + k)).toFixed(3); }
  });
  if (Object.keys(allunga).length) { piano = await page.evaluate(([n, a]) => window.versione(n, a), [VERSIONE, allunga]); console.log('voce ' + VOCE + ': inquadrature allungate', allunga); }
}
const D = piano.durata;
console.log(`${nome}: ${piano.shots.length} inquadrature, ${D.toFixed(2)} s`);

// controllo clip (versione vera): tutte e 8 devono esserci
const clipDi = (sc) => join(CLIP, sc, 'vincitrice.mp4');
if (VERO) {
  const mancano = SCENE.filter((sc) => !existsSync(clipDi(sc)));
  if (mancano.length) { console.error('Clip mancanti in ' + CLIP + ': ' + mancano.join(', ')); await browser.close(); process.exit(1); }
  for (const sc of SCENE) {
    const r = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'csv=p=0', clipDi(sc)]).toString().trim().split(/\s+/).join(' ');
    console.log(`clip ${sc}: ${r}`);
    const dur = Number(r.split(/[ ,]/).pop());
    if (dur && dur < 2.4) console.warn(`  attenzione: ${sc} dura meno di 2,4 s, l'ultimo fotogramma verrà tenuto fermo`);
  }
}
if (PROVA) {
  for (const s of piano.shots) { await page.evaluate((t) => window.render(t), s.t0 + Math.min(s.d - 0.05, 0.9)); await page.screenshot({ path: join(TMP, `p-${String(piano.shots.indexOf(s) + 1).padStart(2, '0')}.png`), omitBackground: VERO }); }
  await browser.close(); process.exit(0);
}

// ——— Audio: voci agganciate alle inquadrature, musica vera sotto (voce 7 dB sopra), un fruscio su ogni taglio ———
const voce = join(TMP, 'voce.wav'), mus = join(TMP, 'musica.wav'), fru = join(TMP, 'fruscii.wav'), mix = join(TMP, 'mix.wav');
{
  const ing = []; const fl = [];
  piano.voci.forEach((v, i) => { ing.push('-i', FILE[v.file]); fl.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(v.t * 1000)}:all=1[v${i}]`); });
  ff(...ing, '-filter_complex', `${fl.join(';')};${piano.voci.map((_, i) => `[v${i}]`).join('')}amix=inputs=${piano.voci.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, '-map', '[o]', '-t', D.toFixed(3), voce);
  ff('-ss', '6', '-t', D.toFixed(3), '-i', join(STUDIO, 'musica-vera/caldo.mp3'), '-af', `aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.3,afade=t=out:st=${(D - 1.0).toFixed(2)}:d=1.0`, mus);
  // fruscio: rumore filtrato di 0,14 s che finisce sul taglio e dà l'accento
  const tagli = piano.shots.slice(1).map((s) => s.t0);
  const ing2 = []; const fl2 = [];
  tagli.forEach((t, i) => { ing2.push('-f', 'lavfi', '-t', '0.16', '-i', 'anoisesrc=color=pink:amplitude=0.9:sample_rate=48000:seed=' + (i + 3)); fl2.push(`[${i}:a]highpass=f=700,lowpass=f=7500,aformat=channel_layouts=stereo,afade=t=in:d=0.1,afade=t=out:st=0.1:d=0.06,adelay=${Math.max(0, Math.round((t - 0.12) * 1000))}:all=1[w${i}]`); });
  ff(...ing2, '-filter_complex', `${fl2.join(';')};${tagli.map((_, i) => `[w${i}]`).join('')}amix=inputs=${tagli.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, '-map', '[o]', '-t', D.toFixed(3), fru);
  // «clac» di ogni vetrina che si spegne: un colpo secco (toc grave + scatto), breve
  const cl = piano.clac || [];
  if (cl.length) {
    const i3 = [], f3 = [];
    cl.forEach((t, i) => { i3.push('-f', 'lavfi', '-t', '0.12', '-i', `aevalsrc=sin(2*PI*170*t)*exp(-55*t)*0.9+(random(0)-0.5)*exp(-120*t)*1.2:s=48000:d=0.12`); f3.push(`[${i}:a]aformat=channel_layouts=stereo,adelay=${Math.round(t * 1000)}:all=1[c${i}]`); });
    ff(...i3, '-filter_complex', `${f3.join(';')};${cl.map((_, i) => `[c${i}]`).join('')}amix=inputs=${cl.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, '-map', '[o]', '-t', D.toFixed(3), join(TMP, 'clac.wav'));
  } else ff('-f', 'lavfi', '-t', D.toFixed(3), '-i', 'anullsrc=r=48000:cl=stereo', join(TMP, 'clac.wav'));
  const lv = lufs(voce), lm = lufs(mus), lf = lufs(fru);
  // musica = voce − 7 dB ; fruscii = voce − 13 dB (restano un accento, non un rumore).
  // Voce parlata: musica − 10 e fruscii − 15, perché una voce viva si sente nei respiri e nelle pause, e la musica alta li copre.
  const gm = (lv - (PARLATO ? 10 : 7)) - lm, gf = (lv - (PARLATO ? 15 : 13)) - lf;
  console.log(`LUFS voce ${lv} musica ${lm} fruscii ${lf} → guadagni ${gm.toFixed(1)} / ${gf.toFixed(1)} dB`);
  ff('-i', voce, '-i', mus, '-i', fru, '-i', join(TMP, 'clac.wav'), '-filter_complex', `[1:a]volume=${gm.toFixed(2)}dB[m];[2:a]volume=${gf.toFixed(2)}dB[f];[3:a]volume=-9dB[c];[0:a][m][f][c]amix=inputs=4:normalize=0:duration=first[o]`, '-map', '[o]', mix);
}
// loudnorm a due passaggi (−14 LUFS, picco ≤ −1,5 dBTP) e un limitatore di sicurezza
const norm = (() => {
  const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${mix}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1`]).toString();
  return JSON.parse(r.slice(r.lastIndexOf('{')));
})();
const wav = join(TMP, 'finale.wav');
ff('-i', mix, '-af', `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${norm.input_i}:measured_TP=${norm.input_tp}:measured_LRA=${norm.input_lra}:measured_thresh=${norm.input_thresh}:offset=${norm.target_offset}:linear=true,alimiter=limit=0.85:level=false,apad=whole_dur=${D}`, '-ar', '48000', '-t', D.toFixed(3), wav);

// ——— Video: un fotogramma alla volta, ffmpeg li mette insieme (H.264, 30 fps, sotto i 6 MB) ———
let a;
if (!VERO) {
  a = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-i', wav, '-map', '0:v', '-map', '1:a',
    '-c:a', 'aac', '-b:a', '128k', '-t', D.toFixed(3), '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '23', '-maxrate', '1800k', '-bufsize', '3600k', '-preset', 'medium', '-movflags', '+faststart', USCITA];
} else {
  // Versione vera: ogni inquadratura = un pezzo di clip (ritaglio verticale, velocità, taglio); sopra, lo strato delle scritte in PNG trasparente.
  const ing = []; const fl = []; const IDX = {};
  SCENE.forEach((sc, i) => { IDX[sc] = i; ing.push('-i', clipDi(sc)); });
  piano.shots.forEach((sh, k) => {
    const c = SOTTO[sh.id]; if (!c) throw new Error('Manca la clip per ' + sh.id);
    const z = c.z || 1, px = c.px ?? 0.5, py = c.py ?? 0.5, v = c.v || 1;
    // la scena si ripete (split) perché lo stesso ingresso serve a più inquadrature
    fl.push(`[${IDX[c.scena]}:v]trim=start=${c.ss},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=4,setpts=PTS/${v},fps=${FPS},trim=duration=${sh.d.toFixed(3)},setpts=PTS-STARTPTS,`
      + `scale=${Math.ceil(1080 * z / 2) * 2}:${Math.ceil(1920 * z / 2) * 2}:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)*${px}:(ih-1920)*${py},${c.flip ? 'hflip,' : ''}setsar=1,format=yuv420p${c.spegni && piano.clac?.length === 3 ? spegniLuci(k, piano.clac.map((t) => +(t - sh.t0).toFixed(3))) : ''}[s${k}]`);
  });
  // ogni ingresso è usato più volte: lo si moltiplica con split
  const usi = SCENE.map((sc) => piano.shots.filter((x) => SOTTO[x.id].scena === sc).length);
  // una scena che questa versione non usa (la parlata salta «gennaio») resta fuori dal grafo: split=0 ffmpeg lo rifiuta (uscita 222)
  const pre = SCENE.map((sc, i) => `[${i}:v]split=${usi[i]}${Array.from({ length: usi[i] }, (_, j) => `[i${i}_${j}]`).join('')}`).filter((_, i) => usi[i] > 0);
  const cont = SCENE.map(() => 0);
  const fl2 = fl.map((riga, k) => { const sc = SOTTO[piano.shots[k].id].scena; const i = IDX[sc]; return riga.replace(`[${i}:v]`, `[i${i}_${cont[i]++}]`); });
  const grafo = [...pre, ...fl2, `${piano.shots.map((_, k) => `[s${k}]`).join('')}concat=n=${piano.shots.length}:v=1:a=0[bg]`, `[bg][${SCENE.length}:v]overlay=0:0:format=auto:shortest=1,format=yuv420p[o]`].join(';');
  writeFileSync(join(TMP, 'grafo.txt'), grafo);
  a = ['-y', '-loglevel', 'error', ...ing, '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-', '-i', wav, '-filter_complex_script', join(TMP, 'grafo.txt'), '-map', '[o]', '-map', `${SCENE.length + 1}:a`,
    '-c:a', 'aac', '-b:a', '128k', '-t', D.toFixed(3), '-r', String(FPS), '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '21', '-maxrate', '4500k', '-bufsize', '9000k', '-preset', 'medium', '-movflags', '+faststart', USCITA];
}
const enc = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] });
const fatto = new Promise((r, j) => enc.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg ' + c)))));
const n = Math.round(D * FPS);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.render(t), i / FPS);
  const buf = VERO ? await page.screenshot({ type: 'png', omitBackground: true }) : await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
}
enc.stdin.end(); await fatto; await browser.close();
rmSync(TMP, { recursive: true, force: true });
console.log('fatto →', USCITA);
