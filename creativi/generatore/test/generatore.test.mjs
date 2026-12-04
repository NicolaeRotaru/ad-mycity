// Le prove del generatore di video. Girano senza scheda e senza spendere niente:
//   node --test creativi/generatore/test/generatore.test.mjs
// La più lunga (qualche minuto) è la prova finta da cima a fondo: un ComfyUI finto che sbaglia apposta una variante su tre,
// il giudice che la deve scartare, il montaggio e il controllo della forma che deve uscire verde.
// Le prove segnate «G1»…«G19» vengono dal collaudo indipendente del 4/12/2026: ognuna diventa rossa se il difetto torna.
// Cosa queste prove NON dicono: se i modelli veri girano sulla scheda vera. Quello lo dice solo la prima prova firmata.
import { test, describe, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { controllaPiano } from '../lib/piano.mjs';
import { preparaLavoro, seme } from '../lib/lavoro.mjs';
import { controllaGrafo } from '../lib/comfy.mjs';
import { controllaTetto, preventivo, leggiTetto, minutiConcessi, TETTO_MASSIMO } from '../lib/conto.mjs';
import { aCapo, filtroVideo, filtroAudio, controllaPromosse, controllaFile, verdeForma, ZONA_SICURA, FORMATO, FONT } from '../lib/montaggio.mjs';
import { scriviLavoro } from '../genera.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..');
const GENERA = join(RADICE, 'genera.mjs');
const ESEMPIO = join(RADICE, 'esempi', 'pane-quotidiano.json');
const BASE = mkdtempSync(join(tmpdir(), 'generatore-'));
after(() => rmSync(BASE, { recursive: true, force: true }));
const piano = () => JSON.parse(readFileSync(ESEMPIO, 'utf8'));
const genera = (...args) => spawnSync(process.execPath, [GENERA, ...args], { encoding: 'utf8', timeout: 900_000 });
const python = (codice, ...args) => spawnSync('python3', ['-c', codice, ...args], { encoding: 'utf8', timeout: 300_000 });
const ff = (...args) => execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args]);
const haCv2 = python('import cv2, numpy').status === 0;
const senzaCv2 = haCv2 ? false : 'manca OpenCV (cv2): il giudice gira solo dove c\'è';

describe('il controllo del piano', () => {
  test('il piano d\'esempio passa senza errori', () => {
    assert.deepEqual(controllaPiano(piano()).errori, []);
  });

  // ogni errore che ferma il generatore: la riga che lo fa nascere e la parola che il messaggio deve contenere
  const casi = [
    ['gancio', (p) => { p.scene[0].secondi = 3; }, /gancio/],
    ['durata', (p) => { p.scene = p.scene.slice(0, 2); }, /durata/],
    ['obiettivi', (p) => { p.scene[0].prompt += ', 35mm f/2'; }, /obiettivi/],
    ['obiettivi scritti in altro modo (G12)', (p) => { p.scene[0].prompt += ', shot at f2.8 with an 85-mm'; }, /obiettivi/],
    ['negazione', (p) => { p.scene[0].prompt += ', without people'; }, /negazione/],
    ['negazioni nascoste (G12)', (p) => { p.scene[0].prompt += ', nobody in the shop'; }, /negazione/],
    ['negazione con n\'t (G12)', (p) => { p.scene[2].prompt += ", don't show hands"; }, /negazione/],
    ['«text»', (p) => { p.scene[0].immagine_prompt += ' with text'; }, /text/],
    ['parole che chiamano le scritte (G12)', (p) => { p.scene[0].immagine_prompt += ', lettering on the wall'; }, /letter/],
    ['due azioni', (p) => { p.scene[0].prompt += ', then the camera turns'; }, /un'azione/],
    ['due azioni dette con «afterwards» (G12)', (p) => { p.scene[0].prompt += ', afterwards the camera turns'; }, /un'azione/],
    ['consenso', (p) => { p.scene[0].persone = true; }, /consenso/],
    ['consenso sulla ripresa vera (G8)', (p) => { p.scene[1].persone = true; }, /consenso/],
    ['ripresa vera senza dire se ci sono persone (G8)', (p) => { delete p.scene[1].persone; }, /persone/],
    ['persone fra virgolette (G8)', (p) => { p.scene[0].persone = 'true'; }, /persone vuole true o false/],
    ['camera', (p) => { p.scene[0].camera = 'giro-della-morte'; }, /camera/],
    ['camera presa dal prototipo (G11)', (p) => { p.scene[0].camera = 'constructor'; }, /camera/],
    ['id ripetuto', (p) => { p.scene[1].id = p.scene[0].id; }, /id ripetuto/],
    ['id numero (G10)', (p) => { p.scene[0].id = 1; }, /id/],
    ['id che esce dalla cartella (G10)', (p) => { p.scene[0].id = '../fuori'; }, /id/],
    ['ripresa', (p) => { delete p.scene[1].video; }, /ripresa/],
    ['secondi fra virgolette (G6)', (p) => { p.scene[0].secondi = '2'; }, /secondi vuole un numero/],
    ['da fra virgolette (G6)', (p) => { p.scene[1].da = '1'; }, /da vuole un numero/],
    ['clip generata oltre 4 s (G6)', (p) => { p.scene[2].secondi = 4.5; }, /troppi/],
    ['varianti a parole (G11)', (p) => { p.varianti = 'tre'; }, /varianti/],
    ['varianti non intere (G11)', (p) => { p.varianti = 2.5; }, /varianti/],
    ['varianti fuori misura (G11)', (p) => { p.varianti = 0; }, /varianti/],
    ['eroe fra virgolette (G11)', (p) => { p.scene[0].eroe = 'false'; }, /eroe/],
    ['percorso che esce dalla cartella (G11)', (p) => { p.scene[1].video = '../../segreto.mp4'; }, /relativo/],
    ['foto in un formato che non si legge (G11)', (p) => { p.scene[0].immagine = 'foto/pane.heic'; }, /png/],
    ['prompt che non è un testo (G11)', (p) => { p.scene[0].prompt = ['pane']; }, /prompt/],
    ['scena vuota (G11)', (p) => { p.scene[2] = null; }, /non è un oggetto/],
    ['scritta troppo lunga, detta prima di spendere (G13)', (p) => { p.scene[0].scritta = 'Il pane di stamattina appena sfornato dal nostro forno a legna'; }, /troppo lunga/],
    ['parola che esce dai bordi (G13)', (p) => { p.scene[4].scritta = 'www.mycity.it/panequotidianoapiacenza'; }, /esce dal fotogramma/],
    ['nessun suono (G14)', (p) => { delete p.musica; p.scene.forEach((s) => delete s.suono); }, /audio/],
    ['suono della ripresa su una scena generata', (p) => { p.scene[0].suono = 'ripresa'; }, /ripresa/],
  ];
  for (const [nome, guasta, motivo] of casi) {
    test(`ferma il piano: ${nome}`, () => {
      const p = piano(); guasta(p);
      const { errori } = controllaPiano(p);
      assert.ok(errori.some((e) => motivo.test(e)), `nessun errore «${motivo}» per «${nome}»: ${JSON.stringify(errori)}`);
    });
  }

  test('non ferma il piano per niente: «next to» è un posto, non un dopo', () => {
    const p = piano(); p.scene[4].prompt += ', the knife next to the board';
    assert.deepEqual(controllaPiano(p).errori, []);
  });

  test('un piano rotto non fa cadere il controllo: lo dice', () => {
    for (const rotto of [null, [], { scene: [null, 3, 'x'] }]) assert.ok(controllaPiano(rotto).errori.length > 0);
  });
});

describe('il lavoro per la scheda', () => {
  const lavoro = preparaLavoro(piano(), { tetto: 5 });

  test('tre varianti veloci per ogni scena generata, il passaggio pieno solo sulla scena eroe', () => {
    assert.equal(lavoro.clip.length, 9);
    assert.equal(lavoro.immagini.length, 3);
    assert.deepEqual([...new Set(lavoro.clip_piene.map((c) => c.scena))], ['pane']);
  });

  test('le clip veloci hanno la LoRA a 4 passi, le piene no e fanno 20 passi; una scena da 2 s fa 53 fotogrammi (G18)', () => {
    const tipi = (g) => Object.values(g).map((n) => n.class_type);
    const passi = (g) => Object.values(g).find((n) => n.class_type === 'KSamplerAdvanced').inputs.steps;
    const pane = lavoro.clip.find((c) => c.scena === 'pane');
    assert.ok(tipi(pane.grafo).includes('LoraLoaderModelOnly'));
    assert.equal(passi(pane.grafo), 4);
    for (const c of lavoro.clip_piene) { assert.ok(!tipi(c.grafo).includes('LoraLoaderModelOnly')); assert.equal(passi(c.grafo), 20); }
    assert.equal(pane.grafo['13'].inputs.length, 53);
  });

  test('il giudizio sa quanti secondi della clip vanno nel reel (G3)', () => {
    // dal collaudo bis (S1) ogni scena porta anche la sua impronta: la prova vera sta in test/scheda.test.mjs
    const { impronta, ...resto } = lavoro.giudizio.scene.pane;
    assert.deepEqual(resto, { camera: 'avanti-lento', persone: false, secondi: 2, da: 0 });
    assert.match(impronta, /^[0-9a-f]{16}$/);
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

  test('il ComfyUI finto ferma i grafi che quello vero rifiuterebbe (G18)', () => {
    const g = lavoro.clip[0].grafo;
    const guasti = {
      'RIFE senza dtype': (x) => { delete x['17'].inputs.dtype; },
      'RIFE con un modello che non esiste': (x) => { x['17'].inputs.ckpt_name = 'rife999.pth'; },
      'tipo del testo che non esiste': (x) => { x['1'].inputs.type = 'wan22'; },
      'positivo e negativo scambiati': (x) => { x['14'].inputs.positive = ['13', 1]; x['14'].inputs.negative = ['13', 0]; },
      'formato del video che non esiste': (x) => { x['19'].inputs.format = 'mp4v'; },
      'campionatore che non esiste': (x) => { x['14'].inputs.sampler_name = 'eulero'; },
      'collegamento del tipo sbagliato': (x) => { x['14'].inputs.latent_image = ['13', 0]; },
    };
    const grafi = Object.values(guasti).map((guasta) => { const x = structuredClone(g); guasta(x); return x; });
    const f = join(BASE, 'grafi-rotti.json');
    writeFileSync(f, JSON.stringify(grafi));
    const r = python('import sys, json; sys.path.insert(0, sys.argv[1]); from comfy_finto import controlla\n'
      + 'print(json.dumps([bool(controlla(g)) for g in json.load(open(sys.argv[2]))]))', join(RADICE, 'prova'), f);
    assert.equal(r.status, 0, r.stderr);
    const presi = JSON.parse(r.stdout);
    Object.keys(guasti).forEach((nome, i) => assert.ok(presi[i], `il finto non vede: ${nome}`));
  });
});

describe('il conto e il tetto', () => {
  const prev = preparaLavoro(piano()).preventivo;

  test('il preventivo del piano d\'esempio è quello scritto qui (G18): cambia solo se si cambiano le stime', () => {
    // 0,89 / 64 / 0,41 prima del collaudo bis: ora il preventivo conta il giudizio (S8) e i GB decimali (S4)
    assert.equal(prev.totale, 0.94);
    assert.equal(prev.minuti, 66);
    assert.equal(prev.costoTraffico, 0.44);
  });

  test('senza tetto, o con un tetto sotto il preventivo, non si parte', () => {
    assert.match(controllaTetto(prev, undefined), /tetto/);
    assert.match(controllaTetto(prev, 0), /tetto/);
    assert.match(controllaTetto(prev, prev.totale - 0.01), /supera/);
    assert.equal(controllaTetto(prev, prev.totale), null);
  });

  test('un tetto infinito o enorme non passa; la virgola italiana sì (G17)', () => {
    assert.match(controllaTetto(prev, Infinity), /massimo/);
    assert.match(controllaTetto(prev, 1e308), /massimo/);
    assert.match(controllaTetto(prev, TETTO_MASSIMO + 1), /massimo/);
    assert.equal(leggiTetto('2,5'), 2.5);
    assert.ok(Number.isNaN(leggiTetto('')));
    assert.ok(Number.isNaN(leggiTetto('abc')));
  });

  test('i minuti che il tetto concede bastano per il lavoro stimato, se il preventivo sta sotto il tetto (G5)', () => {
    const L = preparaLavoro(piano(), { tetto: prev.totale });
    assert.ok(minutiConcessi(prev.totale, L.scheda.prezzoOra, prev.costoTraffico) >= prev.minutiEsegui - 1);
  });

  test('più varianti, o una scena più lunga, costano di più (G6)', () => {
    const p6 = piano(); p6.varianti = 6;
    assert.ok(preparaLavoro(p6).preventivo.totale > prev.totale);
    const lunga = piano(); lunga.scene[2].secondi = 4;
    assert.ok(preparaLavoro(lunga).preventivo.totale > prev.totale);
    const zero = preventivo({ clipVeloci: 0, clipPiene: 0, immagini: 0, ingrandimenti: 0, gb: 0 });
    assert.ok(zero.totale >= 0 && zero.totale < prev.totale);
  });

  test('il comando prepara non scrive niente senza tetto, e prepara tutto col tetto', () => {
    const senza = join(BASE, 'senza-tetto');
    const r = genera('prepara', ESEMPIO, '--cartella', senza);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.equal(existsSync(join(senza, 'lavoro.json')), false);
    const infinito = join(BASE, 'tetto-infinito');
    assert.equal(genera('prepara', ESEMPIO, '--tetto', 'Infinity', '--cartella', infinito).status, 1);
    assert.equal(existsSync(join(infinito, 'lavoro.json')), false);
    const con = join(BASE, 'con-tetto');
    const r2 = genera('prepara', ESEMPIO, '--tetto', '2,5', '--cartella', con);
    assert.equal(r2.status, 0, r2.stdout + r2.stderr);
    for (const f of ['lavoro.json', 'COME-SI-LANCIA.txt', 'scheda/avvia.sh', 'scheda/esegui.py', 'giudice/giudice.py']) {
      assert.ok(existsSync(join(con, f)), `manca ${f}`);
    }
    assert.equal(JSON.parse(readFileSync(join(con, 'lavoro.json'), 'utf8')).tetto, 2.5);
  });

  test('uso sbagliato: uscita 2', () => {
    assert.equal(genera().status, 2);
    assert.equal(genera('vola', ESEMPIO).status, 2);
    assert.equal(genera('monta', ESEMPIO).status, 2);
  });
});

// --- la scheda (esegui.py) contro il ComfyUI finto ------------------------------------------------------------------
/** Un lavoro piccolo: la sola scena «pane», due varianti, senza passaggio pieno. */
function lavoroPiccolo(nome, { tetto = 5 } = {}) {
  const p = piano();
  p.varianti = 2;
  p.scene = [{ ...p.scene[0], eroe: false }];
  const L = preparaLavoro(p, { tetto });
  const cartella = join(BASE, nome);
  scriviLavoro(L, cartella, dirname(ESEMPIO));
  return { L, cartella };
}

async function conFinto(args, fai) {
  const porta = 8900 + Math.floor(Math.random() * 600);
  const comfy = join(BASE, `comfy-${porta}`);
  const servizio = spawn('python3', [join(RADICE, 'prova', 'comfy_finto.py'), '--comfy', comfy, '--porta', String(porta), ...args], { stdio: 'ignore' });
  try {
    const url = `http://127.0.0.1:${porta}`;
    for (let i = 0; i < 200; i++) {
      try { if ((await fetch(`${url}/system_stats`)).ok) break; } catch { /* non ancora */ }
      await new Promise((ok) => setTimeout(ok, 100));
    }
    return await fai(url, comfy);
  } finally {
    servizio.kill();
  }
}

const esegui = (cartella, url, comfy, ...extra) => spawnSync('python3', [join(cartella, 'scheda', 'esegui.py'), '--lavoro', join(cartella, 'lavoro.json'),
  '--comfy', comfy, '--url', url, '--salta-scarico', '--pausa', '0.1', ...extra], { cwd: cartella, encoding: 'utf8', timeout: 600_000 });
const esitoDi = (cartella) => JSON.parse(readFileSync(join(cartella, 'esito.json'), 'utf8'));

describe('la scheda: il tetto prima di tutto (G5)', () => {
  test('senza tetto non parte (uscita 2) e non tocca niente', () => {
    const { cartella } = lavoroPiccolo('scheda-senza-tetto', { tetto: null });
    const r = esegui(cartella, 'http://127.0.0.1:9', join(BASE, 'nessuno'));
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /tetto/);
    assert.equal(existsSync(join(cartella, 'esito.json')), false);
  });

  test('con il preventivo sopra il tetto non parte (uscita 2)', () => {
    const { L, cartella } = lavoroPiccolo('scheda-tetto-basso', { tetto: 0.01 });
    assert.ok(L.preventivo.totale > 0.01);
    const r = esegui(cartella, 'http://127.0.0.1:9', join(BASE, 'nessuno'));
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /supera/);
  });

  test('la scappatoia della prova finta non vale se si scaricano i modelli veri', () => {
    const { cartella } = lavoroPiccolo('scheda-finta-scarico', { tetto: null });
    const r = spawnSync('python3', [join(cartella, 'scheda', 'esegui.py'), '--lavoro', join(cartella, 'lavoro.json'), '--prova-finta'], { cwd: cartella, encoding: 'utf8' });
    assert.equal(r.status, 2, r.stdout + r.stderr);
  });
});

describe('la scheda contro il ComfyUI finto', { skip: senzaCv2 }, () => {
  test('quando il tempo concesso finisce si ferma, ferma ComfyUI e lo dice: uscita 1, «finito» falso (G5)', async () => {
    const { cartella } = lavoroPiccolo('scheda-orologio');
    await conFinto(['--lento', '3'], async (url, comfy) => {
      const t0 = Date.now();
      const r = esegui(cartella, url, comfy, '--prova-finta', '--max-minuti', '0.06');
      assert.equal(r.status, 1, r.stdout + r.stderr);
      assert.ok(Date.now() - t0 < 60_000, 'non si è fermata in tempo');
      const e = esitoDi(cartella);
      assert.equal(e.finito, false);
      assert.equal(e.tempo_finito, true);
      assert.deepEqual(e.incompleto.map((x) => x.scena), ['pane']);
    });
  });

  test('una variante che fallisce non ferma il giro: si prova la successiva e si giudica quello che c\'è (G9)', async () => {
    const { L, cartella } = lavoroPiccolo('scheda-errore');
    const [s1, s2] = L.clip.map((c) => c.seme);
    const n = [7, 11, 13, 17].find((k) => s1 % k !== s2 % k);
    await conFinto(['--errore-ogni', String(n), '--errore-resto', String(s1 % n), '--difetto-ogni', '1000003'], async (url, comfy) => {
      const r = esegui(cartella, url, comfy, '--prova-finta');
      const e = esitoDi(cartella);
      assert.ok(e.clip['pane/v1'].errore, JSON.stringify(e.clip));
      assert.ok(existsSync(join(cartella, 'uscite', 'pane', 'v2.mp4')));
      assert.equal(e.scene.pane.vincitrice_veloce, 'v2.mp4');
      assert.equal(r.status, e.scene.pane.stato === 'buona' ? 0 : 1, r.stdout + r.stderr);
    });
  });

  test('tutte le varianti sbagliate: scena da rifare, uscita 1, niente ingrandimento, e il montaggio la rifiuta (G1)', async () => {
    const { cartella } = lavoroPiccolo('scheda-tutte-sbagliate');
    await conFinto(['--difetto-ogni', '1'], async (url, comfy) => {
      const r = esegui(cartella, url, comfy, '--prova-finta');
      assert.equal(r.status, 1, r.stdout + r.stderr);
      const e = esitoDi(cartella);
      assert.equal(e.scene.pane.stato, 'da_rifare');
      assert.equal(existsSync(join(cartella, 'uscite', 'pane', 'vincitrice.mp4')), false);
      const p = piano(); p.scene = [p.scene[0]];
      assert.ok(controllaPromosse(p, e).some((x) => x.includes('--accetta-da-rifare pane')));
      assert.deepEqual(controllaPromosse(p, e, ['pane']), []);
    });
  });

  test('due giri di fila: il secondo esce 0, tiene la vincitrice e non rifà niente (G7)', async () => {
    const { cartella } = lavoroPiccolo('scheda-due-giri');
    await conFinto([], async (url, comfy) => {
      const r1 = esegui(cartella, url, comfy, '--prova-finta');
      assert.equal(r1.status, 0, r1.stdout + r1.stderr);
      const e1 = esitoDi(cartella);
      const r2 = esegui(cartella, url, comfy, '--prova-finta');
      assert.equal(r2.status, 0, r2.stdout + r2.stderr);
      const e2 = esitoDi(cartella);
      assert.equal(e2.scene.pane.vincitrice, e1.scene.pane.vincitrice);
      assert.equal(e2.scene.pane.ingrandita_da, e1.scene.pane.vincitrice);
      assert.deepEqual(e2.secondi, e1.secondi, 'il secondo giro ha rifatto qualcosa');
      assert.equal(e2.finito, true);
      // il giudice ha guardato solo il pezzo che va nel reel: 2 s più il margine (G3)
      for (const v of e2.scene.pane.voti) assert.ok(v.misure.secondi_guardati <= 2.4, JSON.stringify(v.misure));
    });
  });
});

describe('il giudice delle clip', { skip: senzaCv2 }, () => {
  const foto = join(BASE, 'foto.png');
  const Z = "zoompan=z='1+0.0015*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=720x1280:fps=16";
  const clip = (nome, filtro = '', ingressi = []) => {
    const f = join(BASE, nome);
    if (ingressi.length) ff('-loop', '1', '-i', foto, ...ingressi, '-filter_complex', filtro, '-frames:v', '49', '-pix_fmt', 'yuv420p', f);
    else ff('-loop', '1', '-i', foto, '-vf', filtro || Z, '-frames:v', '49', '-pix_fmt', 'yuv420p', f);
    return f;
  };
  const dissolvenza = (nome, durata) => clip(nome, `[0]${Z}[b];[b][1]overlay=x=216:y=512:shortest=1`,
    ['-f', 'lavfi', '-i', `color=white:s=288x230:r=16:d=4,format=rgba,fade=t=in:st=0.5:d=${durata}:alpha=1`]);
  let voti;
  before(() => {
    ff('-ss', '6', '-i', join(RADICE, '..', 'studio-social', 'test', 'oro', '2026-12-19-virale.mp4'), '-frames:v', '1', '-vf', 'scale=720:1280', foto);
    const clips = [
      ['pulita', clip('pulita.mp4'), 'avanti-lento', null],
      ['grossa', clip('grossa.mp4', `${Z},drawbox=x=iw*0.3:y=ih*0.4:w=iw*0.4:h=ih*0.15:color=white:t=fill:enable='gte(t,1.5)'`), 'avanti-lento', null],
      ['piccola', clip('piccola.mp4', `${Z},drawbox=x=iw*0.42:y=ih*0.45:w=iw*0.16:h=ih*0.08:color=white:t=fill:enable='gte(t,1.0)'`), 'avanti-lento', null],
      ['lenta', dissolvenza('lenta.mp4', 2), 'avanti-lento', null],
      ['mezzo', dissolvenza('mezzo.mp4', 0.5), 'avanti-lento', null],
      ['panoramica', clip('panoramica.mp4', "scale=1440:1280,crop=720:1280:x='720*(1-cos(PI*min(t/3\\,1)))/2':y=0,fps=16"), 'panoramica-destra', null],
      ['ferma', clip('ferma.mp4', 'fps=16'), 'avanti-lento', null],
      ['sfarfallio', clip('sfarfallio.mp4', `${Z},eq=brightness='0.05*mod(n\\,2)':eval=frame`), 'avanti-lento', null],
      ['coda', clip('coda.mp4', `${Z},drawbox=x=iw*0.3:y=ih*0.4:w=iw*0.4:h=ih*0.15:color=white:t=fill:enable='gte(t,2.4)'`), 'avanti-lento', 2],
      ['dentro', join(BASE, 'piccola.mp4'), 'avanti-lento', 2],
    ];
    const r = python('import sys, json; sys.path.insert(0, sys.argv[1]); from giudice import giudica\n'
      + 'spec = json.loads(sys.argv[2])\nprint(json.dumps({n: giudica(f, camera=c, secondi=s) for n, f, c, s in spec}))',
      join(RADICE, 'giudice'), JSON.stringify(clips));
    assert.equal(r.status, 0, r.stderr);
    voti = JSON.parse(r.stdout);
  });
  const sotto = (n) => assert.ok(voti[n].voto < 60, `${n}: ${voti[n].voto} · ${voti[n].motivi.join('; ')}`);
  const sopra = (n) => assert.ok(voti[n].voto >= 60, `${n}: ${voti[n].voto} · ${voti[n].motivi.join('; ')}`);

  test('una clip con qualcosa che compare dal nulla prende meno di una clip pulita', () => {
    assert.ok(voti.pulita.voto > voti.grossa.voto, `pulita ${voti.pulita.voto}, sporca ${voti.grossa.voto}`);
    assert.ok(voti.grossa.motivi.some((m) => m.includes('compare')), voti.grossa.motivi.join('; '));
    sotto('grossa');
  });

  test('anche un difetto piccolo (1,4% dell\'immagine) toglie punti (G18)', () => {
    assert.ok(voti.piccola.voto < 100 && voti.piccola.motivi.some((m) => m.includes('compare')), voti.piccola.motivi.join('; '));
  });

  test('un oggetto che compare piano, in dissolvenza, viene bocciato; una panoramica no (G2)', () => {
    sotto('lenta'); sotto('mezzo'); sopra('panoramica'); sopra('pulita');
  });

  test('una clip ferma e una che sfarfalla finiscono sotto la soglia (G15)', () => {
    sotto('ferma'); sotto('sfarfallio');
  });

  test('il difetto nella coda che il montaggio taglia non conta (G3)', () => {
    assert.ok(voti.coda.voto > voti.dentro.voto, `coda ${voti.coda.voto}, dentro ${voti.dentro.voto}`);
  });
});

describe('il montaggio', () => {
  test('le scritte vanno a capo da sole, al massimo tre righe, e una parola troppo lunga si ferma (G13)', () => {
    assert.equal(aCapo('Scegli la fascia: te lo portiamo noi'), 'Scegli la fascia:\nte lo portiamo noi');
    assert.throws(() => aCapo('una scritta davvero troppo lunga per stare dentro un reel senza coprire tutto'));
    assert.throws(() => aCapo('www.mycity.it/panequotidianoapiacenza'), /esce dal fotogramma/);
  });

  test('le scritte stanno nella zona sicura: mai nel 14% alto né nel 30% basso (G18: i numeri sono scritti qui)', () => {
    assert.equal(ZONA_SICURA.alto, 0.14);
    assert.equal(ZONA_SICURA.basso, 0.30);
    const f = filtroVideo([{ scena: { secondi: 2 }, da: 0 }], ['scritta.txt']);
    assert.ok(f.includes('y=max(269\\,1344-text_h)'), f);
  });

  test('le scritte si disegnano come sono scritte: «%» non sparisce (G4)', { skip: existsSync(FONT) ? false : `manca il font ${FONT}` }, () => {
    const conFiligrana = filtroVideo([{ scena: { secondi: 1 }, da: 0 }], ['scritta.txt'], 'filigrana.txt');
    assert.equal(conFiligrana.match(/expansion=none/g)?.length, 2, conFiligrana);
    const f = filtroVideo([{ scena: { secondi: 1 }, da: 0 }], ['scritta.txt']).replace(/\[v\]$/, ',format=gray[v]');
    const dir = join(BASE, 'scritte');
    mkdirSync(dir, { recursive: true });
    const pixel = (testo) => {
      writeFileSync(join(dir, 'scritta.txt'), testo);
      const out = execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=black:s=${FORMATO.w}x${FORMATO.h}:r=30:d=1`,
        '-filter_complex', f, '-map', '[v]', '-frames:v', '1', '-f', 'rawvideo', '-'], { cwd: dir, maxBuffer: 64 << 20 });
      return out.filter((x) => x > 200).length;
    };
    assert.ok(pixel('Sconto 20%') > 1000, 'la scritta col «%» è sparita');
    assert.ok(pixel('Pane al 100% italiano') > 1000, 'la scritta col «%» è sparita');
  });

  test('i suoni partono sul taglio della loro scena; la musica scende sotto la voce (G18)', () => {
    const p = piano();
    const pezzi = p.scene.map((s) => ({ scena: s, file: `/x/${s.id}.mp4`, da: Number(s.da ?? 0) }));
    const a = filtroAudio(p, pezzi, '/x');
    assert.ok(a.rami.some((r) => r.includes('adelay=2000|2000')), a.rami.join('\n'));   // mani: dopo i 2 s del pane
    assert.ok(a.rami.some((r) => r.includes('adelay=7500|7500')), a.rami.join('\n'));   // vetrina: dopo 2 + 3 + 2,5 s
    assert.ok(a.rami.some((r) => r.includes('volume=0.8')));
    const conVoce = filtroAudio({ ...p, voce: 'audio/voce.wav' }, pezzi, '/x');
    assert.ok(conVoce.rami.some((r) => r.includes('volume=0.22')));
  });

  test('una scena generata entra nel reel solo se il giudice l\'ha promossa, o se la si accetta per nome (G1)', () => {
    const p = piano();
    const buona = { scene: { pane: { stato: 'buona' }, verdura: { stato: 'buona' }, tagliere: { stato: 'buona' } } };
    assert.deepEqual(controllaPromosse(p, buona), []);
    assert.ok(controllaPromosse(p, null).some((x) => x.includes('esito.json')));
    const bocciata = structuredClone(buona); bocciata.scene.verdura = { stato: 'da_rifare', voto: 40, vincitrice: 'v1.mp4', motivi: ['qualcosa compare'] };
    assert.ok(controllaPromosse(p, bocciata).some((x) => x.startsWith('scena verdura')));
    assert.deepEqual(controllaPromosse(p, bocciata, ['verdura']), []);
    const mancante = structuredClone(buona); mancante.scene.tagliere = { stato: 'mancante' };
    assert.ok(controllaPromosse(p, mancante, ['tagliere']).length > 0, 'una scena senza clip non si può accettare');
    assert.ok(controllaPromosse(p, buona, ['mani']).length > 0, 'si accetta solo una scena generata');
  });

  test('una ripresa più corta di quello che si chiede, o muta col suono della ripresa, si ferma prima di montare (G14)', () => {
    const dir = join(BASE, 'riprese'); mkdirSync(join(dir, 'riprese'), { recursive: true });
    ff('-f', 'lavfi', '-i', 'testsrc=s=320x568:r=30:d=2', '-pix_fmt', 'yuv420p', join(dir, 'riprese', 'mani-al-lavoro.mp4'));
    const p = piano();
    const { errori } = controllaFile(p, dir);
    assert.ok(errori.some((e) => e.startsWith('scena mani') && e.includes('dura')), errori.join('\n'));
    assert.ok(errori.some((e) => e.startsWith('scena mani') && e.includes('audio')), errori.join('\n'));
    const prima = controllaFile(p, join(BASE, 'non-esiste'));
    assert.equal(prima.errori.length, 0);
    assert.ok(prima.avvisi.some((a) => a.includes('manca la ripresa')));
    assert.ok(controllaFile(p, join(BASE, 'non-esiste'), { mancantiSonoErrori: true }).errori.length > 0);
  });

  test('la forma è verde solo se il controllo ha guardato davvero il reel (G16)', () => {
    assert.equal(verdeForma(0, null).verde, false);
    assert.equal(verdeForma(0, { rossi: [] }).verde, false);
    assert.equal(verdeForma(1, { misure: {} }).verde, false);
    assert.equal(verdeForma(0, { misure: {} }).verde, true);
  });
});

// Il montaggio vuole che l'esito sia legato al lavoro (N6): lavoro.json deve portare giudizio.scene[id].impronta e la scheda
// riportarla nell'esito. Finché il lavoro.mjs / esegui.py / comfy_finto.py di chi li cura non lo fanno, questa prova non può girare.
const senzaImpronta = preparaLavoro(piano()).giudizio.scene.pane?.impronta ? false : 'in attesa: lavoro.json non ha ancora giudizio.scene[id].impronta (contratto N6 con lavoro.mjs / esegui.py)';

describe('la prova finta, da cima a fondo', { skip: senzaCv2 || senzaImpronta }, () => {
  test('il giudice scarta le varianti sbagliate e il reel montato esce verde', () => {
    const cartella = join(BASE, 'prova-finta');
    const r = genera('prova-finta', ESEMPIO, '--cartella', cartella);
    assert.equal(r.status, 0, (r.stdout + r.stderr).slice(-3000));
    const lavoro = JSON.parse(readFileSync(join(cartella, 'lavoro.json'), 'utf8'));
    const esito = JSON.parse(readFileSync(join(cartella, 'esito.json'), 'utf8'));
    // il ComfyUI finto sbaglia apposta le clip veloci col seme divisibile per 3, a turno di colpo o in dissolvenza
    for (const [scena, s] of Object.entries(esito.scene)) {
      const sbagliate = lavoro.clip.filter((c) => c.scena === scena && c.seme % 3 === 0).map((c) => `v${c.variante}.mp4`);
      assert.ok(!sbagliate.includes(s.vincitrice_veloce), `${scena}: ha vinto ${s.vincitrice_veloce}, che era sbagliata apposta`);
      for (const v of s.voti.filter((x) => sbagliate.includes(x.file))) assert.ok(v.voto < 60, `${scena}/${v.file}: ${v.voto}`);
    }
    const referto = JSON.parse(readFileSync(join(cartella, 'referto-prova-finta.json'), 'utf8'));
    assert.equal(referto.verde, true);
    assert.deepEqual(referto.controllo.rossi, []);
    assert.equal(referto.controllo.misure.risoluzione, '1080×1920');
    // il guasto del 4/12: audio tagliato a 2 s. Il margine è di 0,1 s: la misura «dove finisce l'audio che si sente» cade a 11,98 s su
    // 12 su questa macchina anche col codice di prima (commit 3726758db), per la dissolvenza della musica
    assert.ok(Math.abs(referto.controllo.misure.durataAudio - referto.controllo.misure.durata) <= 0.1, `${referto.controllo.misure.durataAudio} contro ${referto.controllo.misure.durata}`);
  });
});
