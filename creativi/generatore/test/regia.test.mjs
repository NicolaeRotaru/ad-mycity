// Prove della regia dei video AI (11/12/2026): lib/regia.mjs, regia.mjs e suono/colonna-regia.py.
// Ogni regola ha il suo caso rosso, e l'esempio della skill deve restare verde sia per la regia sia per il generatore.
// La colonna si prova su DUE piani con tagli diversi: una musica coi tagli scritti a mano passerebbe sul primo
// e cadrebbe sul secondo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { controllaRegia, tagli, valoreScritta, MECCANISMI } from '../lib/regia.mjs';
import { controllaPiano } from '../lib/piano.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..');
const ESEMPIO = join(RADICE, 'esempi', 'regia-al-contrario.json');
const base = () => JSON.parse(readFileSync(ESEMPIO, 'utf8'));
const errori = (p) => controllaRegia(p).errori;
const avvisi = (p) => controllaRegia(p).avvisi;
const ha = (lista, pezzo) => lista.some((e) => e.includes(pezzo));

test('l\'esempio della skill è verde per la regia e per il generatore', () => {
  assert.deepEqual(errori(base()), []);
  assert.deepEqual(controllaPiano(base()).errori, []);
});

test('senza regia è rosso', () => {
  const p = base(); delete p.regia;
  assert.ok(ha(errori(p), 'regia: manca'));
});

test('il meccanismo deve stare nel menu', () => {
  const p = base(); p.regia.meccanismo = 'colpo-di-scena';
  assert.ok(ha(errori(p), 'regia.meccanismo'));
  for (const m of Object.keys(MECCANISMI)) {
    const q = base(); q.regia.meccanismo = m;
    assert.ok(!ha(errori(q), 'regia.meccanismo'), m);
  }
});

test('la logline: una frase fra 8 e 30 parole', () => {
  const corta = base(); corta.regia.logline = 'Il pane al contrario.';
  assert.ok(ha(errori(corta), 'sono poche'));
  const lunga = base(); lunga.regia.logline = Array(31).fill('parola').join(' ');
  assert.ok(ha(errori(lunga), 'sono troppe'));
  const manca = base(); delete manca.regia.logline;
  assert.ok(ha(errori(manca), 'regia.logline: manca'));
});

test('la bibbia del look: lo stesso stile in ogni immagine chiave generata', () => {
  const p = base();
  p.scene[3].immagine_prompt = 'an old iron bakery oven door, cinematic, warm light';
  const e = errori(p);
  assert.ok(ha(e, 'non è identico'));
  assert.ok(ha(e, 'forno'));
  const corto = base(); corto.regia.stile = 'warm cinematic look';
  assert.ok(ha(errori(corto), 'bibbia del look'));
  // la virgola o lo spazio in più non contano: conta la frase
  const spazi = base(); spazi.scene[0].immagine_prompt = spazi.scene[0].immagine_prompt.replace(', cinematic', ',   cinematic');
  assert.deepEqual(errori(spazi), []);
});

test('la svolta: esiste, non è la prima, comincia dopo il 55% del filmato', () => {
  const prima = base(); prima.regia.svolta = 'sacchetto';
  assert.ok(ha(errori(prima), 'è la prima scena'));
  const presto = base(); presto.regia.svolta = 'teglia'; // comincia a 5,0 s su 22,2
  assert.ok(ha(errori(presto), 'Prima del 55%'));
  const tardi = base(); tardi.regia.svolta = 'lampadina'; // 16,2 s su 22,2: va bene
  assert.ok(!ha(errori(tardi), 'regia.svolta'));
  const nessuna = base(); nessuna.regia.svolta = 'cantina';
  assert.ok(ha(errori(nessuna), 'non è l\'id di una scena'));
});

test('un concetto chiesto a una foto sola è un avviso sulla svolta', () => {
  const p = base();
  p.scene[7].immagine_prompt = p.scene[7].immagine_prompt.replace('the closed rolling metal door', 'a miniature dollhouse bakery');
  assert.ok(ha(avvisi(p), 'chiede un concetto'));
  assert.ok(!ha(avvisi(base()), 'chiede un concetto'));
});

test('la rima: nell\'anello torna alla prima scena, altrimenti è un avviso', () => {
  const anello = base(); anello.regia.meccanismo = 'anello'; anello.regia.rima = 'forno';
  assert.ok(ha(errori(anello), 'nell\'anello il finale torna alla prima scena'));
  const anelloOk = base(); anelloOk.regia.meccanismo = 'anello';
  assert.ok(!ha(errori(anelloOk), 'regia.rima'));
  const altra = base(); altra.regia.rima = 'forno';
  assert.ok(ha(avvisi(altra), 'non la prima scena'));
  const senza = base(); delete senza.regia.rima;
  assert.ok(ha(avvisi(senza), 'rima: manca'));
});

test('al contrario e conto alla rovescia: gli orari scendono sempre', () => {
  const sale = base(); sale.scene[4].scritta = '06:00'; // dopo 05:45
  assert.ok(ha(errori(sale), 'non scende'));
  const uguale = base(); uguale.scene[4].scritta = '05:45';
  assert.ok(ha(errori(uguale), 'non scende'));
  const manca = base(); delete manca.scene[2].scritta;
  assert.ok(ha(errori(manca), 'Manca o non si legge in teglia'));
  const conto = base(); conto.regia.meccanismo = 'conto-alla-rovescia';
  conto.scene.forEach((s, i) => { s.scritta = String(conto.scene.length - 1 - i); });
  assert.deepEqual(errori(conto), []);
  const nonZero = base(); nonZero.regia.meccanismo = 'conto-alla-rovescia';
  nonZero.scene.forEach((s, i) => { s.scritta = String(conto.scene.length - i); });
  assert.ok(ha(avvisi(nonZero), 'non arriva a zero'));
  assert.equal(valoreScritta('03:17'), 197);
  assert.equal(valoreScritta('5'), 5);
  assert.equal(valoreScritta('Sono le 4'), null);
});

test('le camere: tutte uguali è rosso, tre di fila è un avviso', () => {
  const uguali = base(); uguali.scene.forEach((s) => { s.camera = 'ferma'; });
  assert.ok(ha(errori(uguali), 'Alterna almeno due movimenti'));
  const fila = base(); ['forno', 'impasto', 'farina'].forEach((id) => { fila.scene.find((s) => s.id === id).camera = 'ferma'; });
  assert.ok(ha(avvisi(fila), 'di fila la stessa camera'));
});

test('più persone in scena è rosso, anche in italiano', () => {
  for (const frase of ['four friends laughing at the counter', 'a group at the bakery', 'two young women by the window', 'un gruppo di amici al banco']) {
    const p = base(); p.scene[1].prompt = frase;
    assert.ok(ha(errori(p), 'più persone in scena'), frase);
  }
});

test('senza musica né voce è rosso', () => {
  const p = base(); delete p.musica;
  assert.ok(ha(errori(p), 'colonna: manca la musica'));
});

test('i tagli: inizio, fine e totale', () => {
  const t = tagli(base());
  assert.equal(t.totale, 22.2);
  assert.deepEqual(t.tagli, [2.2, 5, 7.8, 10.6, 13.4, 16.2, 19]);
  assert.deepEqual(t.scene[7], { id: 'serranda', inizio: 19, fine: 22.2 });
});

test('il comando: 0 verde, 1 rosso, 2 file che non si apre', () => {
  const dir = mkdtempSync(join(tmpdir(), 'regia-'));
  try {
    const rotto = base(); delete rotto.regia;
    writeFileSync(join(dir, 'rotto.json'), JSON.stringify(rotto));
    const lancia = (...a) => spawnSync(process.execPath, [join(RADICE, 'regia.mjs'), ...a], { encoding: 'utf8' });
    assert.equal(lancia('controlla', ESEMPIO).status, 0);
    assert.equal(lancia('controlla', join(dir, 'rotto.json')).status, 1);
    assert.equal(lancia('controlla', join(dir, 'non-c-e.json')).status, 2);
    assert.equal(lancia('sbagliato', ESEMPIO).status, 2);
    const j = JSON.parse(lancia('tagli', ESEMPIO, '--json').stdout);
    assert.equal(j.totale, 22.2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// La colonna: su ogni taglio il suono sale (nota rovesciata che si chiude sul taglio + colpo sordo).
// Si misura l'energia in [taglio − 0,05 s, taglio + 0,15 s] contro la mediana del brano a finestre di 0,2 s.
const MISURA = `
import json, sys, wave
import numpy as np
w = wave.open(sys.argv[1]); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').reshape(-1, 2)[:, 0] / 32767
p = json.load(open(sys.argv[2])); c = np.cumsum([s['secondi'] for s in p['scene']])
rms = lambda a, b: float(np.sqrt(np.mean(x[int(a * sr):int(b * sr)] ** 2)))
med = float(np.median([rms(i * 0.2, i * 0.2 + 0.2) for i in range(int(len(x) / sr / 0.2) - 1)]))
print(json.dumps({'durata': len(x) / sr, 'totale': float(c[-1]), 'rapporti': [rms(k - 0.05, k + 0.15) / med for k in c[:-1]]}))
`;

function colonna(piano, umore) {
  const dir = mkdtempSync(join(tmpdir(), 'colonna-'));
  try {
    const fp = join(dir, 'piano.json'), wav = join(dir, 'm.wav');
    writeFileSync(fp, JSON.stringify(piano));
    const a = ['-I', join(RADICE, 'suono', 'colonna-regia.py'), fp, wav, ...(umore ? ['--umore', umore] : [])];
    const r = spawnSync('python3', a, { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const m = spawnSync('python3', ['-I', '-c', MISURA, wav, fp], { encoding: 'utf8' });
    assert.equal(m.status, 0, m.stderr);
    return JSON.parse(m.stdout);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

function sincronizzata(m) {
  assert.ok(Math.abs(m.durata - (m.totale + 4)) < 0.05, `durata ${m.durata} invece di ${m.totale + 4}`);
  const forti = m.rapporti.filter((r) => r >= 1.4).length;
  assert.ok(forti >= Math.ceil(0.8 * m.rapporti.length), `sui tagli il suono sale solo ${forti} volte su ${m.rapporti.length}: ${m.rapporti.map((r) => r.toFixed(2))}`);
}

test('la colonna cade sui tagli dell\'esempio, in tutti e due gli umori', () => {
  sincronizzata(colonna(base()));
  sincronizzata(colonna(base(), 'caldo'));
});

test('la colonna segue i tagli di un piano diverso (niente tagli scritti a mano)', () => {
  const p = base();
  const durate = [1.8, 3.1, 2.4, 3.4, 2.0, 2.9, 3.3, 2.6];
  p.scene.forEach((s, i) => { s.secondi = durate[i]; });
  sincronizzata(colonna(p));
});
