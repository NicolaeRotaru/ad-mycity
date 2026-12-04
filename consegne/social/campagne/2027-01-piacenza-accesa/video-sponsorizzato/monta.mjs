// Monta il video sponsorizzato «Piacenza resta accesa», versione A.
// Uso (da questa cartella): node monta.mjs apertura1|apertura3 [--prova] [--out file.mp4]
// Serve: Playwright (PLAYWRIGHT_PATH se non è nel path), ffmpeg, e le voci già registrate.
// Non modifica il motore: usa solo illustrazioni-mycity.js (le vie) e le voci/musica già nella cartella studio-social.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const QUI = dirname(fileURLToPath(import.meta.url));
const STUDIO = resolve(QUI, '../../../../../creativi/studio-social');
const nome = process.argv[2];
if (!['apertura1', 'apertura3'].includes(nome)) { console.error('Uso: node monta.mjs apertura1|apertura3 [--prova] [--out file.mp4]'); process.exit(2); }
const PROVA = process.argv.includes('--prova');
const oi = process.argv.indexOf('--out');
const USCITA = resolve(oi > 0 ? process.argv[oi + 1] : join(QUI, nome === 'apertura1' ? 'lancio-A-apertura1.mp4' : 'lancio-A-apertura3.mp4'));
const TMP = join(QUI, '_tmp-' + nome); mkdirSync(TMP, { recursive: true });
const FPS = 30;
const VO = join(STUDIO, 'voci/mc-2026-12-07-campagna');
const FILE = { f0: `${VO}/0.mp3`, f1: `${VO}/1.mp3`, f2: `${VO}/2.mp3`, f3: `${VO}/3.mp3`, f4: `${VO}/4.mp3`, f5: `${VO}/5.mp3`, f6: `${VO}/6.mp3`, f7: `${VO}/7.mp3`,
  n0: join(QUI, 'voci-apertura3/0.mp3'), n1: join(QUI, 'voci-apertura3/1.mp3'), f5b: join(QUI, 'voci-apertura3/5-solo-consegne.mp3') };
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-nostdin', '-loglevel', 'error', ...a], { maxBuffer: 1 << 28 });
const misura = (f, filtro) => { try { execFileSync('ffmpeg', ['-nostdin', '-i', f, '-af', filtro, '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw e; } };
const lufs = (f) => { const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -i "${f}" -af ebur128 -f null - 2>&1 | tail -12`]).toString(); return Number(r.match(/I:\s+(-?[\d.]+) LUFS/)[1]); };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(QUI, 'montaggio.html')).href);
await page.evaluate(async () => { await Promise.all(['800 50px Fraunces', '900 50px Fraunces', '800 50px Inter', '700 50px Inter'].map((x) => document.fonts.load(x))); await document.fonts.ready; });
const piano = await page.evaluate((n) => window.versione(n), nome);
const D = piano.durata;
console.log(`${nome}: ${piano.shots.length} inquadrature, ${D.toFixed(2)} s`);

if (PROVA) {
  for (const s of piano.shots) { await page.evaluate((t) => window.render(t), s.t0 + Math.min(s.d - 0.05, 0.9)); await page.screenshot({ path: join(TMP, `p-${String(piano.shots.indexOf(s) + 1).padStart(2, '0')}.png`) }); }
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
  // musica = voce − 7 dB ; fruscii = voce − 13 dB (restano un accento, non un rumore)
  const gm = (lv - 7) - lm, gf = (lv - 13) - lf;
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
const a = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-i', wav, '-map', '0:v', '-map', '1:a',
  '-c:a', 'aac', '-b:a', '128k', '-t', D.toFixed(3), '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '23', '-maxrate', '1800k', '-bufsize', '3600k', '-preset', 'medium', '-movflags', '+faststart', USCITA];
const enc = spawn('ffmpeg', a, { stdio: ['pipe', 'inherit', 'inherit'] });
const fatto = new Promise((r, j) => enc.on('close', (c) => (c === 0 ? r() : j(new Error('ffmpeg ' + c)))));
const n = Math.round(D * FPS);
for (let i = 0; i < n; i++) {
  await page.evaluate((t) => window.render(t), i / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
}
enc.stdin.end(); await fatto; await browser.close();
rmSync(TMP, { recursive: true, force: true });
console.log('fatto →', USCITA);
