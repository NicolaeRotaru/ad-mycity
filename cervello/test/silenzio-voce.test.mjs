// Prova di prove-voce/silenzio.py (6/12/2026 sera): il secondo di silenzio vero dentro la voce del reel di lancio.
// Diventa rossa se il silenzio non allunga davvero la voce, se le battute dopo non si spostano della stessa quantità,
// se manca la battuta scritta che il montaggio aggancia, o se il programma accetta di metterlo due volte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const PROG = join(QUI, '../../consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/silenzio.py');
const durata = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

function cartella() {
  const d = mkdtempSync(join(tmpdir(), 'silenzio-'));
  // 3 s di «voce» finta: un tono da 0 a 1 s, pausa da 1 a 1,3 s, un tono da 1,3 a 3 s
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', "aevalsrc='if(lt(t,1)+gte(t,1.3),0.3*sin(2*PI*220*t),0)':s=48000:d=3", '-b:a', '192k', join(d, 'intera.mp3')]);
  writeFileSync(join(d, 'battute.json'), JSON.stringify({ durata: 3, battute: [
    { testo: 'tranne una.', t: 0, fine: 1 },
    { testo: 'Ma tu la serranda la alzi lo stesso!', t: 1.3, fine: 3, punti: { 'la alzi': 2 } },
  ] }));
  const cop = join(d, 'copione.json');
  writeFileSync(cop, JSON.stringify({ frasi: ['tranne una.', 'Ma tu la serranda la alzi lo stesso!'], silenzio: { dopo: 'tranne una.', totale: 1.05, scritta: 'Arriva il mese vuoto.' } }));
  return { d, cop };
}

test('il silenzio allunga la voce e sposta le battute dopo della stessa quantità', () => {
  const { d, cop } = cartella();
  const prima = durata(join(d, 'intera.mp3'));
  const r = spawnSync('python3', ['-I', PROG, d, cop], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const dopo = durata(join(d, 'intera.mp3'));
  assert.ok(Math.abs(dopo - prima - 0.75) < 0.06, `la voce doveva crescere di 0,75 s, è cresciuta di ${(dopo - prima).toFixed(3)}`);
  const B = JSON.parse(readFileSync(join(d, 'battute.json'), 'utf8')).battute;
  assert.equal(B.length, 3);
  assert.equal(B[1].testo, 'Arriva il mese vuoto.');
  assert.equal(B[1].scritta, true);
  assert.ok(B[1].t > 1 && B[1].fine < B[2].t, 'la battuta scritta deve stare dentro il silenzio');
  assert.equal(B[2].t, 2.05);
  assert.equal(B[2].punti['la alzi'], 2.75);
});

test('il silenzio non si mette due volte', () => {
  const { d, cop } = cartella();
  assert.equal(spawnSync('python3', ['-I', PROG, d, cop]).status, 0);
  const r = spawnSync('python3', ['-I', PROG, d, cop], { encoding: 'utf8' });
  assert.equal(r.status, 2);
});

test('una pausa già più lunga del totale non si accorcia di nascosto', () => {
  const { d, cop } = cartella();
  const c = JSON.parse(readFileSync(cop, 'utf8')); c.silenzio.totale = 0.2; writeFileSync(cop, JSON.stringify(c));
  assert.equal(spawnSync('python3', ['-I', PROG, d, cop]).status, 2);
});
