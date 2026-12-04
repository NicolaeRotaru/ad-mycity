// La prova del controllo della forma virale: verde su un reel giusto, rosso con la regola giusta su ogni difetto.
// I reel veri non stanno nel deposito: qui si costruiscono reel finti con ffmpeg, in una cartella temporanea.
// Uso: node --test creativi/studio-social/test/controlla-reel.test.mjs   (servono ffmpeg e ffprobe)
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const CONTROLLO = join(QUI, '..', 'controlla-reel.mjs');
const BASE = mkdtempSync(join(tmpdir(), 'reel-'));
after(() => rmSync(BASE, { recursive: true, force: true }));

const COLORI = ['red', 'blue', 'white', 'green', 'yellow', 'purple', 'orange', 'cyan', 'magenta', 'gray'];

// L'audio è una sinusoide (deterministica: il rumore di anoisesrc cambia a ogni giro e faceva ballare i LUFS).
// L'ampiezza per un volume dato si misura una volta con ebur128 e si scala.
const AMPIEZZE = {};
function ampiezza(lufs) {
  if (AMPIEZZE[lufs]) return AMPIEZZE[lufs];
  const r = spawnSync('ffmpeg', ['-nostdin', '-f', 'lavfi', '-i', 'aevalsrc=0.1*sin(2*PI*440*t):s=48000:d=4', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  const sommario = r.stderr.slice(r.stderr.lastIndexOf('Summary:'));
  const l0 = Number(sommario.match(/I:\s+(-?[\d.]+)\s+LUFS/)[1]);
  AMPIEZZE[lufs] = 0.1 * 10 ** ((lufs - l0) / 20);
  return AMPIEZZE[lufs];
}

// un reel finto: `inquadrature` = durate in secondi di inquadrature a tinta unita diverse; l'ultima ripete il colore
// della prima (il «giro»). Audio a −14 LUFS se non si chiede altro; `picco` aggiunge un colpo vicino a 0 dBFS a 5 s.
function reel(nome, { inquadrature, w = 1080, h = 1920, lufs = -14, picco = false, silenzio = 0, nero = 0, senzaAudio = false }) {
  const f = join(BASE, `${nome}.mp4`);
  const args = ['-y', '-loglevel', 'error'];
  const pezzi = [];
  inquadrature.forEach((d, i) => {
    const colore = i === inquadrature.length - 1 ? COLORI[0] : COLORI[i % COLORI.length];
    args.push('-f', 'lavfi', '-i', `color=c=${colore}:s=${w}x${h}:d=${d}:r=10`);
    pezzi.push(`[${i}:v]`);
  });
  let catena = `${pezzi.join('')}concat=n=${inquadrature.length}:v=1:a=0[v0]`;
  if (nero > 0) catena += `;[v0]drawbox=enable='lt(t,${nero})':x=0:y=0:w=iw:h=ih:color=black:t=fill[v]`;
  else catena += ';[v0]null[v]';
  const totale = inquadrature.reduce((a, b) => a + b, 0);
  if (!senzaAudio) {
    let espr = `${ampiezza(lufs).toFixed(6)}*sin(2*PI*440*t)`;
    if (picco) espr += '+if(between(t,5,5.05),0.97*sin(2*PI*3000*t),0)';
    if (silenzio > 0) espr = `(${espr})*gte(t,${silenzio})`;
    args.push('-f', 'lavfi', '-i', `aevalsrc=exprs='${espr}':s=48000:d=${totale}`);
  }
  args.push('-filter_complex', catena, '-map', '[v]');
  if (!senzaAudio) args.push('-map', `${inquadrature.length}:a`, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000');
  args.push('-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-t', String(totale), f);
  execFileSync('ffmpeg', args);
  return f;
}

function esegui(f, ...extra) {
  const r = spawnSync('node', [CONTROLLO, f, '--json', ...extra], { encoding: 'utf8' });
  const j = r.stdout ? JSON.parse(r.stdout) : null;
  const regole = j ? j.referti[0].rossi.map((x) => x.regola) : [];
  return { code: r.status, regole, ref: j?.referti[0] };
}

const GIUSTO = [2, 2, 2, 2, 2, 2]; // 12 s, un taglio ogni 2 s

test('un reel con la forma giusta è verde', () => {
  const r = esegui(reel('giusto', { inquadrature: GIUSTO }));
  assert.equal(r.code, 0, `regole rosse inattese: ${r.regole.join(', ')}`);
  assert.deepEqual(r.regole, []);
  assert.equal(r.ref.misure.tagli.length, 5, 'deve vedere i 5 tagli');
});

test('720×1280 è rosso per la risoluzione', () => {
  const r = esegui(reel('piccolo', { inquadrature: GIUSTO, w: 720, h: 1280 }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.regole, ['risoluzione']);
});

test('un formato quadrato è rosso anche se è grande', () => {
  const r = esegui(reel('quadrato', { inquadrature: GIUSTO, w: 1920, h: 1920 }));
  assert.equal(r.code, 1);
  assert.ok(r.regole.includes('risoluzione'));
});

test('la prima inquadratura di 4,3 s (come i reel del 4/12) è rossa per il gancio', () => {
  const r = esegui(reel('gancio-lento', { inquadrature: [4.3, 2, 2, 2, 2] }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.regole, ['gancio']);
});

test('inquadrature di 3,5 s di fila sono rosse per il ritmo', () => {
  const r = esegui(reel('lento', { inquadrature: [2, 3.5, 3.5, 3.5, 3.5] }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.regole, ['ritmo']);
});

test('una ripresa unica è rossa, ma passa se è dichiarata piano sequenza', () => {
  const f = reel('ripresa-unica', { inquadrature: [12] });
  const rosso = esegui(f);
  assert.equal(rosso.code, 1);
  assert.deepEqual(rosso.regole.sort(), ['gancio', 'ritmo']);
  const dichiarato = esegui(f, '--piano-sequenza');
  assert.equal(dichiarato.code, 0, `regole rosse inattese: ${dichiarato.regole.join(', ')}`);
  assert.ok(dichiarato.ref.avvisi.some((a) => a.regola === 'piano-sequenza'));
});

test('troppo corto e troppo lungo sono rossi per la durata', () => {
  assert.deepEqual(esegui(reel('corto', { inquadrature: [2, 2, 2] })).regole, ['durata']);
  assert.deepEqual(esegui(reel('lungo', { inquadrature: Array(17).fill(2) })).regole, ['durata']);
});

test('un secondo di muto in apertura è rosso per l\'audio', () => {
  const r = esegui(reel('muto', { inquadrature: GIUSTO, silenzio: 1 }));
  assert.equal(r.code, 1);
  assert.ok(r.regole.includes('audio-subito'), `regole: ${r.regole.join(', ')}`);
});

test('senza traccia audio è rosso', () => {
  const r = esegui(reel('senza-audio', { inquadrature: GIUSTO, senzaAudio: true }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.regole, ['audio-subito']);
});

test('troppo piano (−24 LUFS) è rosso per il volume', () => {
  const r = esegui(reel('piano', { inquadrature: GIUSTO, lufs: -24 }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.regole, ['volume']);
});

test('il picco oltre −1 dBTP è rosso anche col volume medio giusto', () => {
  const r = esegui(reel('picco', { inquadrature: GIUSTO, picco: true }));
  assert.equal(r.code, 1);
  assert.ok(r.regole.includes('volume'), `regole: ${r.regole.join(', ')}`);
});

test('un secondo di nero in apertura è rosso', () => {
  const r = esegui(reel('nero', { inquadrature: GIUSTO, nero: 1 }));
  assert.equal(r.code, 1);
  assert.ok(r.regole.includes('nero'), `regole: ${r.regole.join(', ')}`);
});

test('un file che non esiste o non si apre esce con 2', () => {
  assert.equal(spawnSync('node', [CONTROLLO, join(BASE, 'non-esiste.mp4')]).status, 2);
  const rotto = join(BASE, 'rotto.mp4');
  execFileSync('bash', ['-c', `printf 'non sono un video' > '${rotto}'`]);
  assert.equal(spawnSync('node', [CONTROLLO, rotto]).status, 2);
});
