// Prova di prove-voce/ritocca-voce.py (6/12/2026 notte): i ritocchi a mano sulla voce del reel di lancio.
// Diventa rossa se un taglio non accorcia della quantità giusta, se una pausa non si allunga, se le battute dopo non si
// spostano, se il volume non cambia dove deve, se si taglia dove c'è voce, se si ritocca due volte o sopra la voce di partenza.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const PROG = join(QUI, '../../consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/ritocca-voce.py');
const durata = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const livello = (f, da, per) => { // volume medio (dB) fra da e da+per
  const r = execFileSync('sh', ['-c', `ffmpeg -nostdin -ss ${da} -t ${per} -i "${f}" -af volumedetect -f null - 2>&1`]).toString();
  return Number(/mean_volume: (-?[\d.]+) dB/.exec(r)[1]);
};

// «voce» finta di 4 s: frase A 0-1,5 s con un buco muto 0,6-0,8 dentro; pausa 1,5-1,6; frase B 1,6-2,6; pausa 2,6-2,9; frase C 2,9-4
function cartella(ritocchi) {
  const d = mkdtempSync(join(tmpdir(), 'ritocca-'));
  const src = join(d, 'voce'); execFileSync('mkdir', ['-p', src]);
  const suono = "(lt(t,0.6)+between(t,0.8,1.5)+between(t,1.6,2.6)+gte(t,2.9))";
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `aevalsrc='if(${suono},0.3*sin(2*PI*220*t),0)':s=48000:d=4`, '-b:a', '192k', join(src, 'intera.mp3')]);
  writeFileSync(join(src, 'battute.json'), JSON.stringify({ durata: 4, battute: [
    { testo: 'Frase A.', t: 0, fine: 1.5, punti: { 'dopo il buco': 1.0 } },
    { testo: 'Frase B.', t: 1.6, fine: 2.6 },
    { testo: 'Frase C.', t: 2.9, fine: 4.0 },
  ] }));
  const cop = join(d, 'copione.json');
  writeFileSync(cop, JSON.stringify({ frasi: ['Frase A.', 'Frase B.', 'Frase C.'], ritocchi }));
  return { d, src, cop, out: join(d, 'uscita') };
}
const lancia = (...a) => spawnSync('python3', ['-I', PROG, ...a], { encoding: 'utf8' });

test('il taglio toglie il buco e sposta tutto quello che viene dopo', () => {
  const { src, cop, out } = cartella({ taglia: [{ frase: 'Frase A.', da: 0.62, a: 0.78 }] });
  const r = lancia(src, cop, out); assert.equal(r.status, 0, r.stderr);
  assert.ok(Math.abs(durata(join(out, 'intera.mp3')) - durata(join(src, 'intera.mp3')) + 0.16) < 0.03, 'doveva accorciarsi di 0,16 s');
  const B = JSON.parse(readFileSync(join(out, 'battute.json'), 'utf8')).battute;
  assert.equal(B[0].fine, 1.34); assert.equal(B[0].punti['dopo il buco'], 0.84); assert.equal(B[1].t, 1.44); assert.equal(B[2].fine, 3.84);
});

test('la pausa dopo una frase si allunga fino al totale, e le frasi dopo si spostano', () => {
  const { src, cop, out } = cartella({ pausa_dopo: [{ frase: 'Frase B.', totale: 0.5 }] });
  const r = lancia(src, cop, out); assert.equal(r.status, 0, r.stderr);
  const B = JSON.parse(readFileSync(join(out, 'battute.json'), 'utf8')).battute;
  assert.equal(B[1].fine, 2.6); assert.equal(B[2].t, 3.1);
  assert.ok(livello(join(out, 'intera.mp3'), 2.65, 0.4) < -60, 'la pausa allungata deve restare muta');
});

test('il volume cambia solo dove è chiesto', () => {
  const { src, cop, out } = cartella({ volume: [{ frase: 'Frase B.', da: 0.3, db: 6 }] });
  const r = lancia(src, cop, out); assert.equal(r.status, 0, r.stderr);
  const prima = livello(join(src, 'intera.mp3'), 2.1, 0.4), dopo = livello(join(out, 'intera.mp3'), 2.1, 0.4);
  assert.ok(Math.abs(dopo - prima - 6) < 0.6, `+6 dB chiesti, misurati ${(dopo - prima).toFixed(1)}`);
  assert.ok(Math.abs(livello(join(out, 'intera.mp3'), 1.65, 0.2) - livello(join(src, 'intera.mp3'), 1.65, 0.2)) < 0.6, 'l\'inizio della frase non doveva cambiare');
});

test('il punto di una parola si aggiunge alla sua frase, coi tempi giusti', () => {
  const { src, cop, out } = cartella({ taglia: [{ frase: 'Frase A.', da: 0.62, a: 0.78 }], punti: [{ frase: 'Frase B.', parola: 'bi', da: 0.5 }] });
  assert.equal(lancia(src, cop, out).status, 0);
  const B = JSON.parse(readFileSync(join(out, 'battute.json'), 'utf8')).battute;
  assert.equal(B[1].punti.bi, 1.94); // 1,44 (dopo il taglio) + 0,5
});

test('non si taglia dove c\'è voce', () => {
  const { src, cop, out } = cartella({ taglia: [{ frase: 'Frase A.', da: 0.9, a: 1.1 }] });
  assert.equal(lancia(src, cop, out).status, 2);
});

test('non si ritocca due volte, né sopra la voce di partenza, né una pausa già lunga', () => {
  const { src, cop, out } = cartella({ volume: [{ frase: 'Frase C.', db: -3 }] });
  assert.equal(lancia(src, cop, out).status, 0);
  assert.equal(lancia(out, cop, out + '2').status, 2, 'voce già ritoccata');
  assert.equal(lancia(src, cop, src).status, 2, 'uscita uguale alla partenza');
  const c = cartella({ pausa_dopo: [{ frase: 'Frase A.', totale: 0.05 }] });
  assert.equal(lancia(c.src, c.cop, c.out).status, 2, 'pausa già più lunga del totale');
});
