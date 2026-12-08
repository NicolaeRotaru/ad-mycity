// Il montatore degli spot (8/12/2026), per qualunque cliente.
//
// Perché esiste. Nicola, 8/12/2026 00:2x, dopo gli spot di MyCity «Piacenza resta accesa»: «Adesso fanne uno uguale per il
// Tropico latino. E crea una parola o frase che posso dirti in una sessione per farti creare subito questo livello di contenuto
// video». monta.mjs della campagna è cucito su MyCity (le sue scene, i suoi colori). Questo fa lo stesso lavoro leggendo tutto da
// un file di regia: foto vere che si muovono (o clip), tagli agganciati alle frasi della voce, scritte parola per parola, il
// fruscio su ogni taglio, la musica sotto la voce, il cartello finale coi colori del marchio, il volume a −14 LUFS.
// La ricetta intera, coi passi prima e dopo, sta nella skill `ciak` (.claude/skills/ciak/SKILL.md).
//
// Uso:  node monta-spot.mjs <regia.json> --out <spot.mp4> [--prova]
//   --prova: niente video, solo due fotogrammi per inquadratura (a metà e alla fine) in <spot>-prova/, per guardare in fretta.
//
// Le regole che il montatore fa rispettare da solo (vengono dai collaudi degli spot di MyCity, 5-8/12/2026):
//   - il taglio cade nella pausa, 0,12 s prima della frase (anticipo -0.12): il fruscio non copre la prima sillaba;
//   - un'inquadratura non dura meno di 0,6 s;
//   - una scritta non anticipa la voce di più di 0,3 s;
//   - il cartello finale resta almeno 2 s dopo l'ultima parola (a video muto è l'unico punto che dice cosa fare);
//   - audio lungo uguale al video, −14 LUFS, picco vero sotto −1 dBTP.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, renameSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const QUI = dirname(fileURLToPath(import.meta.url));

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const FILE_REGIA = process.argv[2];
if (!FILE_REGIA || !existsSync(FILE_REGIA)) { console.error('Uso: node monta-spot.mjs <regia.json> --out <spot.mp4> [--prova]'); process.exit(2); }
const PROVA = process.argv.includes('--prova');
const USCITA = resolve(arg('--out') || FILE_REGIA.replace(/\.json$/, '.mp4'));
const BASE = dirname(resolve(FILE_REGIA));
const R = JSON.parse(readFileSync(FILE_REGIA, 'utf8'));
const qui = (p) => (p == null ? p : resolve(BASE, p));
const FPS = 30;
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-nostdin', '-loglevel', 'error', ...a], { maxBuffer: 1 << 28 });
const lufs = (f) => { const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${f}" -af ebur128 -f null - 2>&1 | tail -12`]).toString(); return Number(r.match(/I:\s+(-?[\d.]+) LUFS/)[1]); };
const durata = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const fr = (x) => Math.round(x * FPS) / FPS;

// ——— Il marchio: dal file cliente di studio-canva (colori, caratteri, logo) oppure scritto nella regia ———
const cli = R.cliente ? JSON.parse(readFileSync(qui(R.cliente), 'utf8')) : {};
const col = { ...(cli.colori || {}), ...(R.marchio?.colori || {}) };
for (const k of ['scuro', 'accento']) if (!col[k]) throw new Error(`Manca il colore «${k}» del marchio (cliente.colori o marchio.colori)`);
const dirFont = qui(R.cartella_font || '.');
const fontDi = (lista, fam) => (lista || []).map((f) => ({ famiglia: fam, peso: f.peso, url: pathToFileURL(join(dirFont, basename(f.file))).href }));
const font = [...fontDi(R.marchio?.font?.titoli || cli.font?.titoli, 'Titoli'), ...fontDi(R.marchio?.font?.testo || cli.font?.testo, 'Testo')];
for (const f of font) if (!existsSync(fileURLToPath(f.url))) throw new Error('Carattere mancante: ' + fileURLToPath(f.url) + ' (cartella_font nella regia)');
const logo = qui(R.logo);
const MARCHIO = { ...col, font, titoli: font.some((f) => f.famiglia === 'Titoli') ? 'Titoli' : 'serif', testo: font.some((f) => f.famiglia === 'Testo') ? 'Testo' : 'sans-serif',
  logoUrl: logo && existsSync(logo) ? pathToFileURL(logo).href : null };

// ——— La voce: intera.mp3 + battute.json (parlato.py / ritocca-voce.py / allunga-voce.py) ———
const VOCE = qui(R.voce);
const B = JSON.parse(readFileSync(join(VOCE, 'battute.json'), 'utf8')).battute;
const VDA = R.voce_da ?? 0; // la voce può partire un poco dopo l'inizio del video; sotto zero si taglia il silenzio in testa (8/12, Tropico: primo taglio entro 2,5 s)
const quando = (chi) => {
  if (typeof chi === 'number') return chi;
  if (chi.startsWith('fine:')) { const b = B.find((x) => x.testo.startsWith(chi.slice(5))); if (!b) throw new Error('Nella voce manca la frase: ' + chi.slice(5)); return b.fine + VDA; }
  for (const b of B) { if (b.punti && chi in b.punti) return b.punti[chi] + VDA; if (b.testo.startsWith(chi)) return b.t + VDA; }
  throw new Error(`Nella voce manca: «${chi}» (un punto dentro una frase va nel copione, campo "punti", poi parlato.py)`);
};

// ——— Le inquadrature: ognuna parte all'aggancio, 0,12 s prima della frase (nella pausa) ———
const fine = fr(B[B.length - 1].fine + VDA + (R.dopo_ultima ?? 2.3));
const SC = R.scene.map((s, i) => ({ ...s, t0: i === 0 ? 0 : fr(quando(s.aggancio) + (s.anticipo ?? -0.12)) }));
SC.forEach((s, i) => { s.d = +((i + 1 < SC.length ? SC[i + 1].t0 : fine) - s.t0).toFixed(4); });
for (const s of SC) {
  if (s.d < 0.6) throw new Error(`L'inquadratura «${s.id}» durerebbe ${s.d.toFixed(2)} s: sotto 0,6 s non si legge niente`);
  s.moto = { z: s.moto?.z || [1, 1.08], x: s.moto?.x || [0.5, 0.5], y: s.moto?.y || [0.5, 0.5] };
  if (s.foto) { const f = join(qui(R.foto), s.foto); if (!existsSync(f)) throw new Error('Foto mancante: ' + f); s.fotoUrl = pathToFileURL(f).href; }
  if (s.clip) { const d = join(qui(R.clip), s.clip); s.clipUrl = readdirSync(d).filter((x) => /\.jpe?g$/i.test(x)).sort().map((x) => pathToFileURL(join(d, x)).href); if (!s.clipUrl.length) throw new Error('Clip senza fotogrammi: ' + d); }
  if (s.luce) s.luce = s.luce.map(([q, v, d]) => [q == null ? -1 : quando(q) + (typeof q === 'number' ? 0 : -0.05), v, d ?? 0.35]);
  for (const o of s.scritte || []) {
    const voce = quando(o.quando ?? s.aggancio ?? 0);
    o.t = Math.max(0, +(voce + (o.anticipo ?? -0.05)).toFixed(3));
    if (voce - o.t > 0.3 + 1e-6) throw new Error(`La scritta «${o.testo}» anticipa la voce di ${(voce - o.t).toFixed(2)} s: al massimo 0,3`);
    if (o.sottoQuando) o.sottoT = +(quando(o.sottoQuando) + (o.sottoAnticipo ?? -0.05)).toFixed(3);
    if (o.fino != null) o.fino = +(quando(o.fino)).toFixed(3);
    // parole: per ogni parola (contate da 0, senza i «|») il suo aggancio sulla voce, o null per il ritmo normale
    if (o.parole) o.tw = o.parole.map((q) => (q == null ? null : +Math.max(o.t, quando(q) + (o.anticipo ?? -0.05)).toFixed(3)));
  }
}
const D = fine;
console.log(`${basename(USCITA)}: ${SC.length} inquadrature, ${D.toFixed(2)} s`);
for (const s of SC) console.log(`  ${s.t0.toFixed(2).padStart(6)}  ${s.d.toFixed(2)} s  ${s.id.padEnd(14)} ${s.foto || s.clip || (s.cartello ? 'cartello' : s.colore || '')}${(s.scritte || []).map((o) => `  «${o.testo.replace(/ \| /g, ' ')}» a ${o.t.toFixed(2)}`).join('')}`);

// ——— I fotogrammi ———
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => { console.error('Errore nella pagina:', e.message); process.exitCode = 1; });
await page.goto(pathToFileURL(join(QUI, 'spot.html')).href);
const piano = { marchio: MARCHIO, scene: SC, grana: R.grana ?? 0.05, etichetta: R.etichetta || null };
console.log('caricate', await page.evaluate((p) => window.carica(p), piano));

if (PROVA) {
  const dir = USCITA.replace(/\.mp4$/, '-prova'); mkdirSync(dir, { recursive: true });
  for (const [k, s] of SC.entries()) for (const [nome, t] of [['meta', s.t0 + s.d * 0.5], ['fine', s.t0 + s.d - 0.07]]) {
    await page.evaluate((x) => window.render(x), t); await page.screenshot({ path: join(dir, `${String(k + 1).padStart(2, '0')}-${s.id}-${nome}.jpg`), type: 'jpeg', quality: 85 }); }
  await browser.close(); console.log('prova →', dir); process.exit(process.exitCode || 0);
}

const TMP = USCITA.replace(/\.mp4$/, '-tmp'); mkdirSync(TMP, { recursive: true });
// ——— Audio: la voce intera, la musica 10 dB sotto, un fruscio su ogni taglio ———
const voce = join(TMP, 'voce.wav'), mus = join(TMP, 'musica.wav'), fru = join(TMP, 'fruscii.wav'), mix = join(TMP, 'mix.wav');
ff('-i', join(VOCE, 'intera.mp3'), '-af', `aresample=48000,aformat=channel_layouts=stereo,${VDA < 0 ? `atrim=start=${(-VDA).toFixed(3)},asetpts=PTS-STARTPTS,` : ''}afade=t=in:d=0.02,adelay=${Math.max(0, Math.round(VDA * 1000))}:all=1,apad=whole_dur=${D}`, '-t', D.toFixed(3), voce);
{
  const M = R.musica || {};
  if (!M.file || !existsSync(qui(M.file))) throw new Error('Manca la musica (musica.file nella regia)');
  // dove la voce deve restare sola (di solito la chiamata finale) la musica scende in 0,2 s e risale in 0,35 s
  const giu = (M.giu || []).map(([a, b, g]) => [quando(a) - 0.25, quando(b), g]);
  const giuMusica = giu.length ? `,volume='1${giu.map(([a, b, g]) => `-${g}*clip(min((t-${a.toFixed(3)})/0.2\\,(${(b + 0.3).toFixed(3)}-t)/0.35)\\,0\\,1)`).join('')}':eval=frame` : '';
  ff('-ss', String(M.da ?? 0), '-t', D.toFixed(3), '-i', qui(M.file), '-af', `aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.3,afade=t=out:st=${(D - 1.0).toFixed(2)}:d=0.9${giuMusica}`, mus);
  const tagli = SC.slice(1).map((s) => s.t0);
  const i2 = [], f2 = [];
  tagli.forEach((t, i) => { i2.push('-f', 'lavfi', '-t', '0.16', '-i', 'anoisesrc=color=pink:amplitude=0.9:sample_rate=48000:seed=' + (i + 3));
    f2.push(`[${i}:a]highpass=f=700,lowpass=f=7500,aformat=channel_layouts=stereo,afade=t=in:d=0.1,afade=t=out:st=0.1:d=0.06,adelay=${Math.max(0, Math.round((t - 0.12) * 1000))}:all=1[w${i}]`); });
  ff(...i2, '-filter_complex', `${f2.join(';')};${tagli.map((_, i) => `[w${i}]`).join('')}amix=inputs=${tagli.length}:normalize=0:duration=longest,apad=whole_dur=${D}[o]`, '-map', '[o]', '-t', D.toFixed(3), fru);
  const lv = lufs(voce), lm = lufs(mus), lf = lufs(fru);
  const gm = lv - (M.sotto_voce_db ?? 10) - lm, gf = lv - 15 - lf;
  console.log(`LUFS voce ${lv} musica ${lm} fruscii ${lf} → guadagni ${gm.toFixed(1)} / ${gf.toFixed(1)} dB`);
  ff('-i', voce, '-i', mus, '-i', fru, '-filter_complex', `[1:a]volume=${gm.toFixed(2)}dB[m];[2:a]volume=${gf.toFixed(2)}dB[f];[0:a][m][f]amix=inputs=3:normalize=0:duration=first[o]`, '-map', '[o]', mix);
}
const norm = (() => { const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${mix}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1`]).toString(); return JSON.parse(r.slice(r.lastIndexOf('{'))); })();
const wav = join(TMP, 'finale.wav');
ff('-i', mix, '-af', `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${norm.input_i}:measured_TP=${norm.input_tp}:measured_LRA=${norm.input_lra}:measured_thresh=${norm.input_thresh}:offset=${norm.target_offset}:linear=true,alimiter=limit=0.79:level=false,apad=whole_dur=${D}`, '-ar', '48000', '-t', D.toFixed(3), wav);

// ——— Video: un fotogramma alla volta dalla pagina, ffmpeg li mette insieme ———
const enc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-i', wav,
  '-filter_complex', '[1:a]apad[a]', '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '128k', '-t', D.toFixed(3), '-r', String(FPS),
  '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '20', '-maxrate', '4500k', '-bufsize', '9000k', '-preset', 'medium', '-movflags', '+faststart', USCITA], { stdio: ['pipe', 'inherit', 'inherit'] });
const fatto = new Promise((ok, no) => enc.on('close', (c) => (c === 0 ? ok() : no(new Error('ffmpeg ' + c)))));
const n = Math.round(D * FPS);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.render(t), i / FPS + 0.002);
  const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
  if (i % 150 === 0) console.log(`  fotogramma ${i}/${n}`);
}
enc.stdin.end(); await fatto; await browser.close();
// il picco vero si misura sul file finito: l'AAC sposta i picchi (lezione dello spot A, 6-7/12)
{
  const picco = (f) => { const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${f}" -map 0:a -af ebur128=peak=true -f null - 2>&1`]).toString();
    return Number((/Peak:\s*(-?[\d.]+) dBFS\s*$/m.exec(r.slice(r.lastIndexOf('True peak'))) || [])[1]); };
  const tp = picco(USCITA);
  if (Number.isFinite(tp) && tp > -1.2) {
    // 8/12, Tropico: abbassare tutto di 1,1 dB portava lo spot a −15,4 LUFS per un picco solo. Prima si smussano i picchi
    // (limitatore a −3 dBFS, il volume resta a −14); solo se non basta si abbassa tutto.
    const tmp = USCITA.replace(/\.mp4$/, '-tp.mp4');
    ff('-i', USCITA, '-map', '0', '-c:v', 'copy', '-af', 'alimiter=limit=0.708:level=false:attack=1:release=40', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', tmp);
    renameSync(tmp, USCITA);
    let dopo = picco(USCITA);
    if (dopo > -1.2) {
      const giu = (dopo + 1.5).toFixed(2);
      ff('-i', USCITA, '-map', '0', '-c:v', 'copy', '-af', `volume=-${giu}dB`, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', tmp);
      renameSync(tmp, USCITA); dopo = picco(USCITA);
    }
    console.log(`picco vero ${tp} → ${dopo} dBTP`);
    if (dopo > -1) throw new Error(`picco vero ${dopo} dBTP anche dopo l'abbassamento`);
  }
}
// il registro del montaggio: serve al collaudo per misurare tagli e scritte senza rileggere la regia
writeFileSync(USCITA.replace(/\.mp4$/, '.piano.json'), JSON.stringify({ regia: resolve(FILE_REGIA), voce: VOCE, voce_da: VDA, durata: D, fps: FPS,
  inquadrature: SC.map((s) => ({ id: s.id, t0: s.t0, d: s.d, foto: s.foto || s.clip || null, aggancio: s.aggancio ?? null, scritte: (s.scritte || []).map((o) => ({ testo: o.testo, t: o.t, fino: o.fino ?? null, tw: o.tw ?? null, fisso: !!o.fisso })) })) }, null, 1));
rmSync(TMP, { recursive: true, force: true });
console.log(`fatto → ${USCITA} (${durata(USCITA).toFixed(2)} s)`);
