// Le prove del generatore di video. Girano senza scheda e senza spendere niente:
//   node --test creativi/generatore/test/generatore.test.mjs
// La più lunga (qualche minuto) è la prova finta da cima a fondo: un ComfyUI finto che sbaglia apposta una variante su tre,
// il giudice che la deve scartare, il montaggio e il controllo della forma che deve uscire verde.
// Cosa queste prove NON dicono: se i modelli veri girano sulla scheda vera. Quello lo dice solo la prima prova firmata.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { controllaPiano } from '../lib/piano.mjs';
import { preparaLavoro, seme } from '../lib/lavoro.mjs';
import { controllaGrafo } from '../lib/comfy.mjs';
import { controllaTetto, preventivo } from '../lib/conto.mjs';
import { aCapo, filtroVideo, ZONA_SICURA, FORMATO } from '../lib/montaggio.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..');
const GENERA = join(RADICE, 'genera.mjs');
const ESEMPIO = join(RADICE, 'esempi', 'pane-quotidiano.json');
const BASE = mkdtempSync(join(tmpdir(), 'generatore-'));
after(() => rmSync(BASE, { recursive: true, force: true }));
const piano = () => JSON.parse(readFileSync(ESEMPIO, 'utf8'));
const genera = (...args) => spawnSync(process.execPath, [GENERA, ...args], { encoding: 'utf8', timeout: 900_000 });
const python = (codice, ...args) => spawnSync('python3', ['-c', codice, ...args], { encoding: 'utf8', timeout: 300_000 });
const haCv2 = python('import cv2, numpy').status === 0;

describe('il controllo del piano', () => {
  test('il piano d\'esempio passa senza errori', () => {
    assert.deepEqual(controllaPiano(piano()).errori, []);
  });

  // ogni errore che ferma il generatore, con la riga che lo fa nascere
  const casi = [
    ['gancio', (p) => { p.scene[0].secondi = 3; }],
    ['durata', (p) => { p.scene = p.scene.slice(0, 2); }],
    ['obiettivi', (p) => { p.scene[0].prompt += ', 35mm f/2'; }],
    ['negazione', (p) => { p.scene[0].prompt += ', without people'; }],
    ['«text»', (p) => { p.scene[0].immagine_prompt += ' with text'; }],
    ['due azioni', (p) => { p.scene[0].prompt += ', then the camera turns'; }],
    ['consenso', (p) => { p.scene[0].persone = true; }],
    ['camera', (p) => { p.scene[0].camera = 'giro-della-morte'; }],
    ['id ripetuto', (p) => { p.scene[1].id = p.scene[0].id; }],
    ['ripresa', (p) => { delete p.scene[1].video; }],
  ];
  for (const [nome, guasta] of casi) {
    test(`ferma il piano: ${nome}`, () => {
      const p = piano(); guasta(p);
      assert.ok(controllaPiano(p).errori.length > 0, `nessun errore per «${nome}»`);
    });
  }
});

describe('il lavoro per la scheda', () => {
  const lavoro = preparaLavoro(piano(), { tetto: 5 });

  test('tre varianti veloci per ogni scena generata, il passaggio pieno solo sulla scena eroe', () => {
    assert.equal(lavoro.clip.length, 9);
    assert.equal(lavoro.immagini.length, 3);
    assert.deepEqual([...new Set(lavoro.clip_piene.map((c) => c.scena))], ['pane']);
  });

  test('i semi: uguali se si rifà lo stesso lavoro, diversi fra le varianti', () => {
    const ancora = preparaLavoro(piano(), { tetto: 5 });
    assert.deepEqual(ancora.clip.map((c) => c.seme), lavoro.clip.map((c) => c.seme));
    assert.equal(new Set(lavoro.clip.map((c) => c.seme)).size, lavoro.clip.length);
    assert.equal(seme('a', 'b', 1), seme('a', 'b', 1));
    assert.notEqual(seme('a', 'b', 1), seme('a', 'b', 2));
  });

  test('ogni grafo è ben formato, per il nostro controllo e per il ComfyUI finto', () => {
    const grafi = [...lavoro.immagini, ...lavoro.clip, ...lavoro.clip_piene].map((x) => x.grafo);
    for (const g of grafi) assert.deepEqual(controllaGrafo(g), []);
    const f = join(BASE, 'grafi.json');
    writeFileSync(f, JSON.stringify(grafi));
    const r = python('import sys, json; sys.path.insert(0, sys.argv[1]); from comfy_finto import controlla\n'
      + 'errori = [e for g in json.load(open(sys.argv[2])) for e in controlla(g)]\nprint(json.dumps(errori)); sys.exit(1 if errori else 0)',
      join(RADICE, 'prova'), f);
    assert.equal(r.status, 0, r.stdout + r.stderr);
  });

  test('un grafo rotto si vede: collegamento a un nodo che non c\'è, uscita che non esiste, niente salvataggio', () => {
    const g = structuredClone(lavoro.clip[0].grafo);
    const [id, nodo] = Object.entries(g).find(([, n]) => Object.values(n.inputs || {}).some(Array.isArray));
    const [nome] = Object.entries(nodo.inputs).find(([, v]) => Array.isArray(v));
    const rotto = structuredClone(g); rotto[id].inputs[nome] = ['999', 0];
    assert.ok(controllaGrafo(rotto).length > 0);
    const uscita = structuredClone(g); uscita[id].inputs[nome] = [g[id].inputs[nome][0], 7];
    assert.ok(controllaGrafo(uscita).length > 0);
    const muto = Object.fromEntries(Object.entries(g).filter(([, n]) => !n.class_type.startsWith('Save')));
    assert.ok(controllaGrafo(muto).some((e) => e.includes('salva')));
  });
});

describe('il conto e il tetto', () => {
  const prev = preparaLavoro(piano()).preventivo;

  test('senza tetto, o con un tetto sotto il preventivo, non si parte', () => {
    assert.match(controllaTetto(prev, undefined), /tetto/);
    assert.match(controllaTetto(prev, 0), /tetto/);
    assert.match(controllaTetto(prev, prev.totale - 0.01), /supera/);
    assert.equal(controllaTetto(prev, prev.totale), null);
  });

  test('più varianti costano di più', () => {
    const p6 = piano(); p6.varianti = 6;
    assert.ok(preparaLavoro(p6).preventivo.totale > prev.totale);
    const zero = preventivo({ clipVeloci: 0, clipPiene: 0, immagini: 0, ingrandimenti: 0, gb: 0 });
    assert.ok(zero.totale >= 0 && zero.totale < prev.totale);
  });

  test('il comando prepara non scrive niente senza tetto, e prepara tutto col tetto', () => {
    const senza = join(BASE, 'senza-tetto');
    const r = genera('prepara', ESEMPIO, '--cartella', senza);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.equal(existsSync(join(senza, 'lavoro.json')), false);
    const con = join(BASE, 'con-tetto');
    const r2 = genera('prepara', ESEMPIO, '--tetto', '5', '--cartella', con);
    assert.equal(r2.status, 0, r2.stdout + r2.stderr);
    for (const f of ['lavoro.json', 'COME-SI-LANCIA.txt', 'scheda/avvia.sh', 'scheda/esegui.py', 'giudice/giudice.py']) {
      assert.ok(existsSync(join(con, f)), `manca ${f}`);
    }
    assert.equal(JSON.parse(readFileSync(join(con, 'lavoro.json'), 'utf8')).tetto, 5);
  });

  test('uso sbagliato: uscita 2', () => {
    assert.equal(genera().status, 2);
    assert.equal(genera('vola', ESEMPIO).status, 2);
    assert.equal(genera('monta', ESEMPIO).status, 2);
  });
});

describe('il giudice delle clip', { skip: haCv2 ? false : 'manca OpenCV (cv2): il giudice gira solo dove c\'è' }, () => {
  test('una clip con qualcosa che compare dal nulla prende meno di una clip pulita', () => {
    const foto = join(BASE, 'foto.png');
    execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-ss', '6', '-i', join(RADICE, '..', 'studio-social', 'test', 'oro', '2026-12-19-virale.mp4'),
      '-frames:v', '1', '-vf', 'scale=720:1280', foto]);
    const clip = (nome, extra) => {
      const f = join(BASE, nome);
      execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-loop', '1', '-i', foto, '-vf',
        `zoompan=z='1+0.0015*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=720x1280:fps=16${extra}`, '-frames:v', '49', '-pix_fmt', 'yuv420p', f]);
      return f;
    };
    const pulita = clip('pulita.mp4', '');
    const sporca = clip('sporca.mp4', ",drawbox=x=iw*0.3:y=ih*0.4:w=iw*0.4:h=ih*0.15:color=white:t=fill:enable='gte(t,1.5)'");
    const r = python('import sys, json; sys.path.insert(0, sys.argv[1]); from giudice import giudica\n'
      + 'print(json.dumps([giudica(f, camera="avanti-lento") for f in sys.argv[2:]]))', join(RADICE, 'giudice'), pulita, sporca);
    assert.equal(r.status, 0, r.stderr);
    const [a, b] = JSON.parse(r.stdout);
    assert.ok(a.voto > b.voto, `pulita ${a.voto}, sporca ${b.voto}`);
    assert.ok(b.motivi.some((m) => m.includes('compare')), b.motivi.join('; '));
  });
});

describe('il montaggio', () => {
  test('le scritte vanno a capo da sole, al massimo tre righe', () => {
    assert.equal(aCapo('Scegli la fascia: te lo portiamo noi'), 'Scegli la fascia:\nte lo portiamo noi');
    assert.throws(() => aCapo('una scritta davvero troppo lunga per stare dentro un reel senza coprire tutto'));
  });

  test('le scritte stanno nella zona sicura: mai nel 14% alto né nel 30% basso', () => {
    const f = filtroVideo([{ scena: { secondi: 2 }, da: 0 }], ['/x/scritta.txt']);
    const yMin = Math.round(FORMATO.h * ZONA_SICURA.alto), yMax = Math.round(FORMATO.h * (1 - ZONA_SICURA.basso));
    assert.ok(f.includes(`y=max(${yMin}\\,${yMax}-text_h)`), f);
  });
});

describe('la prova finta, da cima a fondo', () => {
  test('il giudice scarta le varianti sbagliate e il reel montato esce verde', () => {
    const cartella = join(BASE, 'prova-finta');
    const r = genera('prova-finta', ESEMPIO, '--cartella', cartella);
    assert.equal(r.status, 0, (r.stdout + r.stderr).slice(-3000));
    const lavoro = JSON.parse(readFileSync(join(cartella, 'lavoro.json'), 'utf8'));
    const esito = JSON.parse(readFileSync(join(cartella, 'esito.json'), 'utf8'));
    // il ComfyUI finto sbaglia apposta le clip veloci col seme divisibile per 3
    for (const [scena, s] of Object.entries(esito.scene)) {
      const sbagliate = lavoro.clip.filter((c) => c.scena === scena && c.seme % 3 === 0).map((c) => `v${c.variante}.mp4`);
      assert.ok(!sbagliate.includes(s.vincitrice), `${scena}: ha vinto ${s.vincitrice}, che era sbagliata apposta`);
      for (const v of s.voti.filter((x) => sbagliate.includes(x.file))) assert.ok(v.voto < s.voto, `${scena}/${v.file}: ${v.voto} contro ${s.voto}`);
    }
    const referto = JSON.parse(readFileSync(join(cartella, 'referto-prova-finta.json'), 'utf8'));
    assert.deepEqual(referto.controllo.rossi, []);
    assert.equal(referto.controllo.misure.risoluzione, '1080×1920');
    assert.equal(referto.controllo.misure.durataAudio, referto.controllo.misure.durata); // il guasto del 4/12: audio tagliato a 2 s
  });
});
