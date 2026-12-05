// Le prove della scheda e dei soldi: una per ogni difetto S1-S13 del secondo collaudo (4/12/2026, lente «la scheda e i soldi»).
// Ognuna diventa rossa se il difetto torna. Si lanciano a mano:  node --test creativi/generatore/test/scheda.test.mjs
// Non accendono nessuna scheda vera: ComfyUI è il finto (prova/comfy_finto.py), il server dei modelli è locale, vastai è un finto.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, mkdirSync, readdirSync, chmodSync, statSync } from 'node:fs';
import { join, dirname, delimiter } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { preparaLavoro, improntaScena } from '../lib/lavoro.mjs';
import { preventivo, leggiTetto, minutiConcessi, controllaMinuti, controllaPrezzoOra, MARGINE_MINUTI } from '../lib/conto.mjs';
import { MODELLI } from '../lib/modelli.mjs';
import { scriviLavoro } from '../genera.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..');
const GENERA = join(RADICE, 'genera.mjs');
const ESEMPIO = join(RADICE, 'esempi', 'pane-quotidiano.json');
const BASE = mkdtempSync(join(tmpdir(), 'scheda-'));
const piano = () => JSON.parse(readFileSync(ESEMPIO, 'utf8'));
const python = (codice, ...args) => spawnSync('python3', ['-c', codice, ...args], { encoding: 'utf8', timeout: 300_000 });
const haCv2 = python('import cv2, numpy').status === 0;
const senzaCv2 = haCv2 ? false : 'manca OpenCV (cv2): il giudice gira solo dove c\'è';
const ffmpegVero = execFileSync('sh', ['-c', 'command -v ffmpeg'], { encoding: 'utf8' }).trim();
const guardiani = [];
after(() => {
  for (const srv of vastAperti) srv.close();
  for (const pid of guardiani) { try { process.kill(pid, 'SIGKILL'); } catch { /* già finito */ } }
  rmSync(BASE, { recursive: true, force: true });
});

// --- attrezzi -----------------------------------------------------------------------------------------------------
/** Un lavoro piccolo: la sola scena «pane», senza passaggio pieno (`eroe` per averlo). */
function lavoroPiccolo(nome, { tetto = 5, varianti = 2, eroe = false, ritocca } = {}) {
  const p = piano();
  p.varianti = varianti;
  p.scene = [{ ...p.scene[0], eroe }];
  if (ritocca) ritocca(p);
  const L = preparaLavoro(p, { tetto });
  const cartella = join(BASE, nome);
  scriviLavoro(L, cartella, dirname(ESEMPIO));
  return { L, cartella, p };
}
const leggiLavoro = (cartella) => JSON.parse(readFileSync(join(cartella, 'lavoro.json'), 'utf8'));
const scriviLavoroJson = (cartella, f) => { const L = leggiLavoro(cartella); f(L); writeFileSync(join(cartella, 'lavoro.json'), JSON.stringify(L, null, 2)); };
const esitoDi = (cartella) => JSON.parse(readFileSync(join(cartella, 'esito.json'), 'utf8'));
const ESEGUI = (cartella) => join(cartella, 'scheda', 'esegui.py');

/** Il guardiano finto: basta un file con un processo vivo (il nostro). Il guardiano vero si prova a parte. */
const conGuardianoFinto = (cartella) => writeFileSync(join(cartella, 'guardiano.json'), JSON.stringify({ pid: process.pid }));

/** esegui.py sul percorso vero (con tetto e prezzo), contro il ComfyUI finto. */
function eseguiVero(cartella, url, comfy, ...extra) {
  conGuardianoFinto(cartella);
  return spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--comfy', comfy, '--url', url,
    '--salta-scarico', '--pausa', '0.1', ...(extra.includes('--prezzo-ora') ? [] : ['--prezzo-ora', '0.45']), ...extra,
  ], { cwd: cartella, encoding: 'utf8', timeout: 600_000, env: ambiente() });
}
let PATH_EXTRA = '';
const ambiente = () => ({ ...process.env, PATH: PATH_EXTRA ? `${PATH_EXTRA}${delimiter}${process.env.PATH}` : process.env.PATH });
const conPath = (dir, fai) => { PATH_EXTRA = dir; try { return fai(); } finally { PATH_EXTRA = ''; } };

/** esegui.py con `--solo-controlli`: solo i conti, in JSON. */
function controlli(cartella, ...extra) {
  const r = spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--solo-controlli', ...extra], { cwd: cartella, encoding: 'utf8' });
  return { status: r.status, err: r.stderr, dati: r.status === 0 ? JSON.parse(r.stdout) : null };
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
    const stato = async () => (await fetch(`${url}/prova`)).json();
    return await fai(url, comfy, stato);
  } finally {
    servizio.kill();
  }
}

/** Un comando asincrono (per i test che hanno un server nello stesso processo: spawnSync lo bloccherebbe). */
function lancia(cmd, args, opz = {}) {
  return new Promise((ok) => {
    const f = spawn(cmd, args, opz);
    let out = '', err = '';
    f.stdout?.on('data', (d) => { out += d; });
    f.stderr?.on('data', (d) => { err += d; });
    f.on('close', (status, segnale) => ok({ status, segnale, stdout: out, stderr: err }));
  });
}
const aspetta = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Un vast.ai finto in ascolto (http): registra ogni richiesta («METODO percorso Authorization») e risponde come gli si dice.
 *  Il guardiano lo chiama con il SUO client vero (urllib), come farebbe con vast.ai: non c'è più un programma finto che risponde sempre «uscita 0»
 *  (quarto collaudo, R1: il vastai finto «echo; exit 0» nascondeva che il programma vero, senza -y, scrive «Aborted.» e non distrugge niente). */
const vastAperti = [];
async function vastFinto({ risposta = () => [200, { success: true }] } = {}) {
  const richieste = [];
  const srv = http.createServer((q, r) => {
    richieste.push(`${q.method} ${q.url} ${q.headers.authorization}`);
    const [codice, corpo] = risposta(richieste.length);
    r.writeHead(codice, { 'Content-Type': 'application/json' });
    r.end(typeof corpo === 'string' ? corpo : JSON.stringify(corpo));
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  vastAperti.push(srv);
  return { api: `http://127.0.0.1:${srv.address().port}/api/v0`, chiamate: () => richieste.slice() };
}
const DELETE_123 = 'DELETE /api/v0/instances/123/ Bearer chiave-finta';

/** Un ffmpeg finto nel PATH di esegui.py: lento o rotto solo quando deve ingrandire, normale altrimenti. */
function ffmpegFinto(nome, comportamento) {
  const dir = join(BASE, nome);
  mkdirSync(dir, { recursive: true });
  const azione = comportamento === 'lento' ? 'sleep 30; exit 0' : 'echo "ffmpeg finto che non ce la fa" >&2; exit 1';
  writeFileSync(join(dir, 'ffmpeg'), `#!/bin/sh\ncase "$*" in *scale=1080:1920*) ${azione};; esac\nexec ${ffmpegVero} "$@"\n`);
  chmodSync(join(dir, 'ffmpeg'), 0o755);
  return dir;
}

// ======================================================================================================================
// S3 · il prezzo all'ora e i numeri del lavoro
// ======================================================================================================================
describe('S3 · il prezzo all\'ora e i numeri: finiti, plausibili, obbligatori', () => {
  test('un prezzo non valido ferma la scheda prima di partire (uscita 2, nessun esito.json)', () => {
    const { cartella } = lavoroPiccolo('s3-prezzi');
    for (const prezzo of ['NaN', 'nan', 'inf', '0', '1e-9', '0.0075', '-1', '50']) {
      const r = spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--prezzo-ora', prezzo, '--url', 'http://127.0.0.1:9'], { cwd: cartella, encoding: 'utf8' });
      assert.equal(r.status, 2, `prezzo ${prezzo}: ${r.stdout}${r.stderr}`);
      assert.equal(existsSync(join(cartella, 'esito.json')), false, `prezzo ${prezzo}: ha scritto un esito`);
    }
    // «0x10» e le parole non sono nemmeno numeri per la riga di comando
    for (const prezzo of ['0x10', 'abc']) {
      assert.equal(spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--prezzo-ora', prezzo], { cwd: cartella }).status, 2);
    }
  });

  test('senza --prezzo-ora non parte: niente ripiego in silenzio sui 0,45 del preventivo', () => {
    const { cartella } = lavoroPiccolo('s3-senza-prezzo');
    const r = spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--url', 'http://127.0.0.1:9'], { cwd: cartella, encoding: 'utf8' });
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /prezzo/);
    assert.equal(existsSync(join(cartella, 'esito.json')), false);
  });

  test('i minuti concessi sono quelli del tetto, del prezzo vero, tolti traffico, preparazione e chiusura (stesso conto di conto.mjs)', () => {
    const { L, cartella } = lavoroPiccolo('s3-minuti', { tetto: 5 });
    for (const prezzo of [0.45, 0.9, 1.5]) {
      const c = controlli(cartella, '--prezzo-ora', String(prezzo));
      assert.equal(c.status, 0, c.err);
      const atteso = minutiConcessi(5, prezzo, L.preventivo.costoTraffico);
      assert.ok(Math.abs(c.dati.minuti_tetto - atteso) < 0.01, `a ${prezzo} $/ora: ${c.dati.minuti_tetto} invece di ${atteso}`);
      assert.ok(Math.abs(c.dati.minuti - atteso) < 0.01);
    }
    // un freno più stretto vale, e vale anche fuori dalla prova finta; 0 e NaN non sono un freno: si rifiutano
    assert.equal(controlli(cartella, '--prezzo-ora', '0.45', '--max-minuti', '7').dati.minuti, 7);
    assert.equal(controlli(cartella, '--prezzo-ora', '0.45', '--max-minuti', '0').status, 2);
    assert.equal(controlli(cartella, '--prezzo-ora', '0.45', '--max-minuti', 'nan').status, 2);
    assert.equal(controlli(cartella, '--prezzo-ora', '0.45', '--max-minuti', '-3').status, 2);
  });

  test('esito.json non contiene mai NaN: è JSON che Node legge (allow_nan=False)', () => {
    const p = join(BASE, 's3-nan.json');
    const r = python(`
import sys; sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))})
import esegui
e = esegui.Esito(sys.argv[1]); e.d['minuti_concessi'] = float('nan'); e.d['x'] = [float('inf')]; e.salva()
`, p);
    assert.equal(r.status, 0, r.stderr);
    const testo = readFileSync(p, 'utf8');
    assert.doesNotMatch(testo, /NaN|Infinity/);
    assert.equal(JSON.parse(testo).minuti_concessi, null);
  });
});

// ======================================================================================================================
// S11 · la scheda ricontrolla i numeri del lavoro
// ======================================================================================================================
describe('S11 · la scheda è l\'ultima difesa: ricontrolla tetto, traffico, orologio e prova finta', () => {
  test('un lavoro.json ritoccato a mano non passa: tetto enorme, traffico negativo o NaN, orologio negativo', () => {
    const casi = {
      'tetto 1000': (L) => { L.tetto = 1000; },
      'tetto stringa': (L) => { L.tetto = '2.5'; },
      'tetto 0': (L) => { L.tetto = 0; },
      'traffico -100': (L) => { L.preventivo.costoTraffico = -100; },
      'preparazione -1e6': (L) => { L.orologio.preparazione_s = -1e6; },
      'chiusura enorme': (L) => { L.orologio.chiusura_s = 1e9; },
      'minutiEsegui mancano': (L) => { delete L.preventivo.minutiEsegui; },
    };
    for (const [nome, f] of Object.entries(casi)) {
      const { cartella } = lavoroPiccolo(`s11-${nome.replace(/\W+/g, '-')}`);
      scriviLavoroJson(cartella, f);
      const c = controlli(cartella, '--prezzo-ora', '0.45');
      assert.equal(c.status, 2, `${nome}: ${JSON.stringify(c.dati)}`);
    }
    // NaN scritto come lo scrive Python (non è JSON, ma esegui.py lo leggerebbe): non passa
    const { cartella } = lavoroPiccolo('s11-nan');
    writeFileSync(join(cartella, 'lavoro.json'), readFileSync(join(cartella, 'lavoro.json'), 'utf8').replace(/"costoTraffico": [\d.]+/, '"costoTraffico": NaN'));
    assert.equal(controlli(cartella, '--prezzo-ora', '0.45').status, 2);
  });

  test('--prova-finta non salta il tetto quando c\'è, e vale solo col ComfyUI finto', async () => {
    const { cartella } = lavoroPiccolo('s11-finta-tetto');
    scriviLavoroJson(cartella, (L) => { L.tetto = 1000; });
    const r = spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--salta-scarico', '--prova-finta', '--url', 'http://127.0.0.1:9'], { cwd: cartella, encoding: 'utf8' });
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /massimo/);
    // un ComfyUI che non è il finto (qui un server che dice «linux») non è un posto dove si salta il tetto
    const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify({ system: { os: 'linux' }, devices: [] })); });
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    try {
      const { cartella: c2 } = lavoroPiccolo('s11-finta-vero', { tetto: null });
      const rr = await lancia('python3', [ESEGUI(c2), '--lavoro', join(c2, 'lavoro.json'), '--salta-scarico', '--prova-finta', '--max-minuti', '1',
        '--url', `http://127.0.0.1:${server.address().port}`], { cwd: c2 });
      assert.equal(rr.status, 2, rr.stdout + rr.stderr);
      assert.match(rr.stderr, /finto/);
      assert.equal(existsSync(join(c2, 'esito.json')), false);
    } finally { server.close(); }
  });

  test('la prova finta ha un freno suo: --max-minuti troppo grande si taglia', () => {
    const { cartella } = lavoroPiccolo('s11-finta-freno', { tetto: null });
    const c = controlli(cartella, '--salta-scarico', '--prova-finta', '--max-minuti', '1e9');
    assert.equal(c.status, 0, c.err);
    assert.ok(c.dati.minuti <= 240, `${c.dati.minuti}`);
    assert.equal(controlli(cartella, '--salta-scarico', '--prova-finta', '--max-minuti', '5').dati.minuti, 5, 'il freno della prova finta non vale');
    assert.equal(controlli(cartella, '--salta-scarico', '--prova-finta').dati.minuti, 90);
    assert.equal(controlli(cartella, '--salta-scarico', '--prova-finta', '--max-minuti', '0').status, 2);
  });

  test('il comando prepara: «0x10» e «1e3» non sono un tetto', () => {
    assert.ok(Number.isNaN(leggiTetto('0x10')));
    assert.ok(Number.isNaN(leggiTetto('1e3')));
    assert.ok(Number.isNaN(leggiTetto('Infinity')));
    assert.ok(Number.isNaN(leggiTetto('-2')));
    assert.equal(leggiTetto('2,5'), 2.5);
    const cartella = join(BASE, 's11-prepara-esadecimale');
    const r = spawnSync(process.execPath, [GENERA, 'prepara', ESEMPIO, '--tetto', '0x10', '--cartella', cartella], { encoding: 'utf8' });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.equal(existsSync(join(cartella, 'lavoro.json')), false);
  });
});

// ======================================================================================================================
// S6 · la scheda non parte se sa che non finirà
// ======================================================================================================================
describe('S6 · il lavoro stimato ci sta nei minuti del tetto, al prezzo vero, con un margine', () => {
  test('tetto uguale al preventivo (margine zero) o prezzo vero più alto: la scheda non parte (uscita 2) prima di toccare ComfyUI', () => {
    const { L, cartella } = lavoroPiccolo('s6-conti', { tetto: 5 });
    const tot = L.preventivo.totale;
    scriviLavoroJson(cartella, (x) => { x.tetto = tot; });
    let c = controlli(cartella, '--prezzo-ora', '0.45');
    assert.equal(c.status, 2, 'tetto uguale al preventivo: margine zero, non deve partire');
    assert.match(c.err, /alza il tetto/);
    scriviLavoroJson(cartella, (x) => { x.tetto = +(tot * 1.6).toFixed(2); });
    c = controlli(cartella, '--prezzo-ora', '0.45');
    assert.equal(c.status, 0, c.err);
    c = controlli(cartella, '--prezzo-ora', '1.5');
    assert.equal(c.status, 2, 'a un prezzo più alto lo stesso lavoro non ci sta');
    assert.match(c.err, /minuti/);
    // e lo stesso con il comando completo: uscita 2, ComfyUI mai chiamato (l'indirizzo non esiste)
    const r = spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--prezzo-ora', '1.5', '--url', 'http://127.0.0.1:9', '--salta-scarico'], { cwd: cartella, encoding: 'utf8' });
    assert.equal(r.status, 2);
    assert.equal(existsSync(join(cartella, 'esito.json')), false);
  });

  test('il comando prepara dà lo stesso verdetto: tetto uguale al preventivo, o un prezzo che non ci sta, non si prepara', () => {
    const prev = preparaLavoro(piano()).preventivo;
    const run = (...a) => spawnSync(process.execPath, [GENERA, 'prepara', ESEMPIO, ...a], { encoding: 'utf8' });
    let cartella = join(BASE, 's6-prepara-margine-zero');
    let r = run('--tetto', String(prev.totale), '--cartella', cartella);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /alza il tetto/);
    assert.equal(existsSync(join(cartella, 'lavoro.json')), false);
    cartella = join(BASE, 's6-prepara-prezzo-alto');
    r = run('--tetto', '2.5', '--prezzo-ora', '2', '--cartella', cartella);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    r = run('--tetto', '2.5', '--prezzo-ora', 'NaN', '--cartella', cartella);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    cartella = join(BASE, 's6-prepara-ok');
    r = run('--tetto', '2.5', '--prezzo-ora', '0.55', '--cartella', cartella);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(leggiLavoro(cartella).scheda.prezzoOra, 0.55, 'il preventivo si fa al prezzo della scheda che si noleggia');
    assert.match(r.stdout, /SI SPEGNE DA SOLA SOLO SE/, 'avviso grosso sullo spegnimento');
  });

  test('il margine e i conti sono gli stessi in JavaScript e in Python', () => {
    const r = python(`import sys; sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))}); import esegui; print(esegui.MARGINE_MINUTI, esegui.TETTO_MASSIMO, esegui.PREZZO_ORA_MIN, esegui.PREZZO_ORA_MAX)`);
    assert.equal(r.stdout.trim(), `${MARGINE_MINUTI} 20.0 0.05 10.0`);
    const { L, cartella } = lavoroPiccolo('s6-parita', { tetto: 5 });
    const tetto = +(L.preventivo.totale * 1.3).toFixed(2);
    scriviLavoroJson(cartella, (x) => { x.tetto = tetto; });
    const esiti = [];
    for (const prezzo of [0.45, 0.6, 0.9, 1.2, 2]) {
      const c = controlli(cartella, '--prezzo-ora', String(prezzo));
      const js = controllaMinuti(L.preventivo, tetto, prezzo);
      assert.equal(c.status === 0, js === null, `a ${prezzo}: python ${c.status}, js ${js}`);
      esiti.push(c.status === 0);
    }
    assert.ok(esiti.includes(true) && esiti.includes(false), 'la prova deve attraversare il confine');
    assert.equal(controllaPrezzoOra(NaN) === null, false);
    assert.equal(controllaPrezzoOra(0.45), null);
  });
});

// ======================================================================================================================
// S8 · il giudizio sta nell'orologio, nel preventivo e nell'esito
// ======================================================================================================================
describe('S8 · il giudizio si paga: nel preventivo, dentro l\'orologio, misurato', () => {
  test('il preventivo conta il giudizio: più clip da giudicare, più minuti', () => {
    const base = { clipVeloci: 3, clipPiene: 0, immagini: 0, ingrandimenti: 3, gb: 10 };
    assert.ok(preventivo({ ...base, giudizi: 30 }).minutiEsegui > preventivo(base).minutiEsegui);
    const L = preparaLavoro(piano());
    assert.ok(L.preventivo.minutiGiudizio >= 1, JSON.stringify(L.preventivo));
    assert.equal(L.clip.length + L.clip_piene.length, 12);
  });

  test('il giudizio guarda l\'orologio fra una clip e l\'altra e si ferma a tempo finito', () => {
    const r = python(`
import sys, time, types
sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))})
import esegui
lento = types.ModuleType('giudice')
chiamate = []
def giudica(p, **k):
    chiamate.append(p); time.sleep(0.4); return {'voto': 90, 'motivi': [], 'misure': {'secondi_guardati': 2.0}}
lento.giudica = giudica
sys.modules['giudice'] = lento
import tempfile, os
d = tempfile.mkdtemp(); u = os.path.join(d, 'uscite'); os.makedirs(os.path.join(u, 'pane'))
e = esegui.Esito(os.path.join(d, 'esito.json'))
for v in (1, 2, 3, 4):
    open(os.path.join(u, 'pane', f'v{v}.mp4'), 'w').write('x'); e.d['clip'][f'pane/v{v}'] = {'seme': v}
fine = time.time() + 0.6
try:
    esegui.giudica_scena(u, 'pane', {'camera': 'ferma', 'persone': False, 'secondi': 2, 'da': 0}, e, lambda: fine - time.time())
    print('NIENTE')
except esegui.TempoFinito:
    print('TEMPO', len(chiamate), e.d['secondi'].get('giudizio'))
`);
    assert.equal(r.status, 0, r.stderr);
    const [parola, n, secondi] = r.stdout.trim().split(' ');
    assert.equal(parola, 'TEMPO', r.stdout);
    assert.ok(Number(n) <= 2, `ha giudicato ${n} clip su 4 dopo la scadenza`);
    assert.ok(Number(secondi) > 0, 'il tempo del giudizio non è misurato');
  });

  test('esito.json dice quanti secondi ha preso il giudizio', { skip: senzaCv2 }, async () => {
    const { cartella } = lavoroPiccolo('s8-misura');
    await conFinto([], async (url, comfy) => {
      const r = eseguiVero(cartella, url, comfy);
      assert.equal(r.status, 0, r.stdout + r.stderr);
      assert.ok(esitoDi(cartella).secondi.giudizio > 0, JSON.stringify(esitoDi(cartella).secondi));
    });
  });
});

// ======================================================================================================================
// S5 · dopo una caduta esito.json dice la verità
// ======================================================================================================================
describe('S5 · una caduta, un Ctrl-C o un SIGTERM lasciano un esito vero, con uscita 3', { skip: senzaCv2 }, () => {
  test('dopo un giro buono, un giro che cade non lascia «uscita 0, tutto bene»', async () => {
    const { cartella } = lavoroPiccolo('s5-caduta');
    await conFinto([], async (url, comfy) => {
      const r1 = eseguiVero(cartella, url, comfy);
      assert.equal(r1.status, 0, r1.stdout + r1.stderr);
      assert.equal(esitoDi(cartella).uscita, 0);
      // un ingresso che non esiste: il giro cade subito dopo l'avvio
      scriviLavoroJson(cartella, (L) => { L.ingressi = [{ da: 'x.png', come: 'non-esiste.png' }]; });
      const r2 = eseguiVero(cartella, url, comfy);
      assert.equal(r2.status, 3, r2.stdout + r2.stderr);
      const e = esitoDi(cartella);
      assert.equal(e.stato, 'caduta');
      assert.notEqual(e.uscita, 0, 'esito.json dice ancora «uscita 0» del giro prima');
      assert.equal(e.uscita, 3);
      assert.equal(e.finito, false);
      assert.equal(e.completo, false);
      assert.match(e.errore, /FileNotFoundError|non-esiste/);
      assert.equal(typeof e.minuti_totali, 'number');
    });
  });

  test('a tempo finito la scheda ferma davvero ComfyUI (arriva /interrupt) e lo scrive: stato tempo_finito, uscita 1', async () => {
    const { cartella } = lavoroPiccolo('s5-tempo-finito');
    await conFinto(['--lento', '3'], async (url, comfy, stato) => {
      const t0 = Date.now();
      const r = eseguiVero(cartella, url, comfy, '--max-minuti', '0.06');
      assert.equal(r.status, 1, r.stdout + r.stderr);
      assert.ok(Date.now() - t0 < 60_000);
      assert.ok((await stato()).interrotti >= 1, 'ComfyUI non è stato fermato allo scadere del tempo');
      const e = esitoDi(cartella);
      assert.equal(e.stato, 'tempo_finito');
      assert.equal(e.tempo_finito, true);
      assert.equal(e.finito, false);
    });
  });

  for (const segnale of ['SIGINT', 'SIGTERM']) {
    test(`${segnale} durante una clip: ferma anche ComfyUI, scrive l'esito e esce 3`, async () => {
      const { cartella } = lavoroPiccolo(`s5-${segnale}`);
      await conFinto(['--lento', '20'], async (url, comfy, stato) => {
        conGuardianoFinto(cartella);
        const f = spawn('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--comfy', comfy, '--url', url, '--salta-scarico',
          '--pausa', '0.1', '--prezzo-ora', '0.45'], { cwd: cartella, stdio: 'ignore' });
        const chiuso = new Promise((ok) => f.on('close', (code, sig) => ok({ code, sig })));
        for (let i = 0; i < 100 && (await stato()).ricevuti < 1; i++) await aspetta(100);
        assert.ok((await stato()).ricevuti >= 1, 'il grafo non è mai partito');
        const t0 = Date.now();
        f.kill(segnale);
        const { code } = await chiuso;
        assert.equal(code, 3);
        assert.ok(Date.now() - t0 < 10_000, 'ci ha messo troppo a fermarsi');
        assert.ok((await stato()).interrotti >= 1, 'ComfyUI non è stato fermato: finirebbe la clip e la pagheresti due volte');
        const e = esitoDi(cartella);
        assert.equal(e.stato, 'interrotta');
        assert.equal(e.uscita, 3);
        assert.equal(e.finito, false);
      });
    });
  }
});

// ======================================================================================================================
// S9 · ComfyUI bloccata: si smette
// ======================================================================================================================
describe('S9 · con ComfyUI bloccata o che sbaglia sempre uguale la scheda si ferma, non prova tutto', { skip: senzaCv2 }, () => {
  test('un grafo che non finisce nell\'attesa massima: un solo grafo provato, stato comfy_bloccata, uscita 3', async () => {
    const { cartella } = lavoroPiccolo('s9-bloccata');
    await conFinto(['--lento', '600'], async (url, comfy, stato) => {
      const t0 = Date.now();
      const r = eseguiVero(cartella, url, comfy, '--attesa-max', '3');
      assert.equal(r.status, 3, r.stdout + r.stderr);
      assert.ok(Date.now() - t0 < 30_000);
      const s = await stato();
      assert.equal(s.ricevuti, 1, `ha provato ${s.ricevuti} grafi invece di fermarsi al primo`);
      assert.ok(s.interrotti >= 1);
      assert.equal(esitoDi(cartella).stato, 'comfy_bloccata');
    });
  });

  test('tre errori uguali di fila fermano il giro invece di pagare ogni variante', async () => {
    const { cartella } = lavoroPiccolo('s9-uguali', { varianti: 5 });
    await conFinto(['--errore-ogni', '1'], async (url, comfy, stato) => {
      const r = eseguiVero(cartella, url, comfy);
      assert.equal(r.status, 3, r.stdout + r.stderr);
      const s = await stato();
      assert.equal(s.ricevuti, 1 + 3, `grafi provati: ${s.ricevuti} (l'immagine e tre clip, poi basta)`);
      assert.equal(esitoDi(cartella).stato, 'comfy_bloccata');
    });
  });

  test('l\'attesa per grafo del lavoro è circa tre volte la stima del pezzo', () => {
    const L = preparaLavoro(piano());
    for (const c of L.clip) assert.ok(c.attesa_max >= 300 && c.attesa_max <= 1500, `clip veloce ${c.attesa_max}`);
    for (const c of L.clip_piene) assert.ok(c.attesa_max > 1200 && c.attesa_max <= 4000, `clip piena ${c.attesa_max}`);
  });
});

// ======================================================================================================================
// S7 · ingrandimento di riserva (ffmpeg)
// ======================================================================================================================
describe('S7 · ffmpeg di riserva: il suo tempo, e se fallisce la scheda non cade', () => {
  const chiamaIngrandisci = (shimDir, secondi) => conPath(shimDir, () => spawnSync('python3', ['-c', `
import sys, time, os, tempfile
sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))})
import esegui
d = tempfile.mkdtemp(); ingresso = os.path.join(d, 'i.mp4'); open(ingresso, 'w').write('x')
t0 = time.time()
try:
    esegui.ingrandisci(d, ingresso, os.path.join(d, 'o.mp4'), {'lato_corto': 1080, 'gruppo': 33, 'modello': 'm'}, time.time() + ${secondi})
    print('FINITO')
except esegui.TempoFinito:
    print('TEMPO', round(time.time() - t0, 1))
except esegui.ErroreScena as e:
    print('ERRORE-SCENA', round(time.time() - t0, 1))
`], { encoding: 'utf8', env: ambiente(), timeout: 60_000 }));

  test('ffmpeg riceve il tempo che resta: allo scadere è TempoFinito, in tempo', () => {
    const r = chiamaIngrandisci(ffmpegFinto('s7-lento', 'lento'), 2);
    assert.equal(r.status, 0, r.stderr);
    const [parola, secondi] = r.stdout.trim().split(' ');
    assert.equal(parola, 'TEMPO', r.stdout + r.stderr);
    assert.ok(Number(secondi) < 6, `ci ha messo ${secondi} s invece di fermarsi dopo 2`);
  });

  test('un ffmpeg che fallisce è un errore della scena, non una caduta', () => {
    const r = chiamaIngrandisci(ffmpegFinto('s7-rotto-unit', 'rotto'), 20);
    assert.equal(r.stdout.trim().split(' ')[0], 'ERRORE-SCENA', r.stdout + r.stderr);
  });

  test('con ffmpeg rotto la scena resta «buona, non ingrandita», è incompleta, esce 1 e non cade', { skip: senzaCv2 }, async () => {
    const { cartella } = lavoroPiccolo('s7-rotto');
    const shim = ffmpegFinto('s7-rotto', 'rotto');
    await conFinto(['--difetto-ogni', '1000003'], async (url, comfy) => {
      const r = conPath(shim, () => eseguiVero(cartella, url, comfy));
      assert.equal(r.status, 1, r.stdout + r.stderr);
      assert.doesNotMatch(r.stderr, /Traceback/);
      const e = esitoDi(cartella);
      assert.equal(e.stato, 'concluso');
      assert.equal(e.scene.pane.stato, 'buona');
      assert.deepEqual(e.incompleto.map((x) => x.scena), ['pane'], 'una scena buona ma non ingrandita deve risultare incompleta');
      assert.equal(e.completo, false);
    });
  });

  // freno 3a di lancia.mjs (collaudo del 5/12, S3): la prova corta deve far girare l'ingrandimento anche se la sua scena è da rifare,
  // perché lancia.mjs scrive prova-corta-ok.json solo se l'ingrandimento è stato fatto. Fuori dalla prova corta resta la regola G1.
  test('nella prova corta («prova_corta» in lavoro.json) la vincitrice si ingrandisce anche sotto soglia; fuori dalla prova no', { skip: senzaCv2 }, async () => {
    const { cartella: corta } = lavoroPiccolo('s3-prova-corta', { varianti: 1 });
    const { cartella: normale } = lavoroPiccolo('s3-non-prova', { varianti: 1 });
    scriviLavoroJson(corta, (L) => { L.giudizio.soglia = 101; L.prova_corta = true; });
    scriviLavoroJson(normale, (L) => { L.giudizio.soglia = 101; });
    await conFinto(['--difetto-ogni', '1000003'], async (url, comfy) => {
      const r1 = eseguiVero(corta, url, comfy);
      assert.equal(r1.status, 1, r1.stdout + r1.stderr);
      const e1 = esitoDi(corta);
      assert.equal(e1.scene.pane.stato, 'da_rifare');
      assert.ok(e1.scene.pane.ingrandita, `la prova corta deve ingrandire anche sotto soglia: ${JSON.stringify(e1.scene.pane)}`);
      const r2 = eseguiVero(normale, url, comfy);
      assert.equal(r2.status, 1, r2.stdout + r2.stderr);
      const e2 = esitoDi(normale);
      assert.equal(e2.scene.pane.stato, 'da_rifare');
      assert.equal(e2.scene.pane.ingrandita, undefined, 'fuori dalla prova corta una scena da rifare non si ingrandisce (G1)');
    });
  });
});

// ======================================================================================================================
// S4 · lo scarico dei modelli
// ======================================================================================================================
describe('S4 · scarico dei modelli: dentro l\'orologio, controllato prima di spostarlo, mai un file troncato', () => {
  const CORPO = Buffer.alloc(1_000_000).map((_, i) => i % 251);
  /** Un server di modelli. `lento`: 50 kB ogni 250 ms. `tronca`: la prima volta dichiara tutto e si ferma al 95%. */
  async function serverModelli({ lento = false, tronca = false } = {}) {
    const richieste = [];
    const server = http.createServer(async (req, res) => {
      const range = req.headers.range;
      richieste.push(range || '');
      const da = range ? Number(/bytes=(\d+)-/.exec(range)[1]) : 0;
      if (range && da >= CORPO.length) { res.writeHead(416, { 'Content-Range': `bytes */${CORPO.length}` }); return res.end(); }
      if (range && range === 'bytes=0-0') { res.writeHead(206, { 'Content-Range': `bytes 0-0/${CORPO.length}`, 'Content-Length': 1 }); return res.end(CORPO.subarray(0, 1)); }
      const corpo = CORPO.subarray(da);
      if (range) res.writeHead(206, { 'Content-Length': corpo.length, 'Content-Range': `bytes ${da}-${CORPO.length - 1}/${CORPO.length}` });
      else res.writeHead(200, { 'Content-Length': corpo.length });
      if (lento) {
        for (let i = 0; i < corpo.length; i += 50_000) { if (res.destroyed) return; res.write(corpo.subarray(i, i + 50_000)); await aspetta(250); }
        return res.end();
      }
      if (tronca && !range) { res.write(corpo.subarray(0, 999_000)); await aspetta(100); return res.socket.destroySoon(); }
      res.end(corpo);
    });
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
    return { server, url: `http://127.0.0.1:${server.address().port}/modello.safetensors`, richieste };
  }
  const scaricaCon = (url, cartella, scadenzaSecondi, extra = '') => lancia('python3', ['-I', '-c', `
import sys, time, os, json
sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))})
import esegui
m = {'file': 'modello.safetensors', 'cartella': 'diffusion_models', 'url': sys.argv[1]}
e = esegui.Esito(os.path.join(sys.argv[2], 'esito.json'))
t0 = time.time()
${extra}
try:
    esegui.scarica([m], sys.argv[2], e, time.time() + ${scadenzaSecondi})
    print('OK', round(time.time() - t0, 1))
except esegui.TempoFinito:
    print('TEMPO', round(time.time() - t0, 1))
except esegui.ErroreScarico as x:
    print('TRONCATO', round(time.time() - t0, 1))
`, url, cartella]);
  const ultima = (r) => r.stdout.trim().split('\n').pop().split(' ');
  const percorso = (cartella) => join(cartella, 'models', 'diffusion_models', 'modello.safetensors');

  test('A · uno scarico lento si ferma allo scadere dei minuti, non quando finisce il file', async () => {
    const { server, url } = await serverModelli({ lento: true });
    try {
      const cartella = join(BASE, 's4-a'); mkdirSync(cartella, { recursive: true });
      const r = await scaricaCon(url, cartella, 1.5);
      assert.equal(ultima(r)[0], 'TEMPO', r.stdout + r.stderr);
      assert.ok(Number(ultima(r)[1]) < 4, `si è fermato dopo ${r.stdout}`);
      assert.equal(existsSync(percorso(cartella)), false);
    } finally { server.close(); }
  });

  test('B · un file troncato (99,9%: sopra qualunque soglia) non si accetta e non resta al suo posto; al giro dopo si riprende da dove era', async () => {
    const { server, url, richieste } = await serverModelli({ tronca: true });
    try {
      const cartella = join(BASE, 's4-b'); mkdirSync(cartella, { recursive: true });
      let r = await scaricaCon(url, cartella, 30);
      assert.equal(ultima(r)[0], 'TRONCATO', r.stdout + r.stderr);
      assert.equal(existsSync(percorso(cartella)), false, 'il file troncato è stato messo al suo posto');
      const parziale = statSync(percorso(cartella) + '.part').size;
      assert.ok(parziale > 0 && parziale <= 999_000, `il pezzo scaricato è ${parziale} byte`);
      r = await scaricaCon(url, cartella, 30);
      assert.equal(ultima(r)[0], 'OK', r.stdout + r.stderr);
      assert.equal(statSync(percorso(cartella)).size, CORPO.length);
      assert.ok(readFileSync(percorso(cartella)).equals(CORPO), 'il file ripreso non è uguale all\'originale');
      assert.equal(existsSync(percorso(cartella) + '.part'), false);
      assert.ok(richieste.includes(`bytes=${parziale}-`), `non ha ripreso con Range: ${JSON.stringify(richieste)}`);
    } finally { server.close(); }
  });

  test('C · un file già al suo posto ma più corto del vero (come lasciava la soglia del 97%) si riscarica, e quello vecchio si tiene', async () => {
    const { server, url } = await serverModelli();
    try {
      const cartella = join(BASE, 's4-c'); mkdirSync(dirname(percorso(cartella)), { recursive: true });
      writeFileSync(percorso(cartella), Buffer.alloc(980_000, 7));  // 98%: sopra la vecchia soglia
      const r = await scaricaCon(url, cartella, 30);
      assert.equal(ultima(r)[0], 'OK', r.stdout + r.stderr);
      assert.equal(statSync(percorso(cartella)).size, CORPO.length);
      assert.ok(existsSync(percorso(cartella) + '.sbagliato'), 'il file vecchio è stato cancellato invece di essere messo da parte');
    } finally { server.close(); }
  });

  test('un file già intero non si riscarica', async () => {
    const { server, url, richieste } = await serverModelli();
    try {
      const cartella = join(BASE, 's4-d'); mkdirSync(dirname(percorso(cartella)), { recursive: true });
      writeFileSync(percorso(cartella), CORPO);
      const r = await scaricaCon(url, cartella, 30);
      assert.equal(ultima(r)[0], 'OK', r.stdout + r.stderr);
      assert.ok(richieste.every((x) => x === 'bytes=0-0'), `ha riscaricato: ${JSON.stringify(richieste)}`);
    } finally { server.close(); }
  });

  test('i pesi del catalogo sono dichiarati in GiB e i GB decimali ne derivano (7% di differenza)', () => {
    const w = MODELLI.wan_alto;
    assert.equal(w.gib, 13.31);
    assert.ok(Math.abs(w.gb - 14.292) < 0.001, `${w.gb}`);
    assert.ok(w.byte_circa > 14.2e9 && w.byte_circa < 14.3e9);
    for (const m of Object.values(MODELLI)) assert.ok(Math.abs(m.gb / m.gib - 1.0737) < 0.001, m.file);
  });
});

// ======================================================================================================================
// S1 · rifare un lavoro cambiato rigenera; contratto impronta/giudicato
// ======================================================================================================================
describe('S1 · la ripartenza è legata all\'impronta: un lavoro cambiato si rifà, il vecchio si archivia', () => {
  test('l\'impronta di una scena cambia con prompt, seme, immagine, secondi, da e camera, e solo con quelli', () => {
    const imp = (f) => { const p = piano(); f?.(p); return preparaLavoro(p).giudizio.scene.pane.impronta; };
    const base = imp();
    assert.match(base, /^[0-9a-f]{16}$/);
    assert.equal(imp(), base, 'lo stesso piano deve dare la stessa impronta');
    const cambia = {
      'prompt': (p) => { p.scene[0].prompt += ', slow'; },
      'prompt dell\'immagine': (p) => { p.scene[0].immagine_prompt += ' tilted'; },
      'secondi': (p) => { p.scene[0].secondi = 2.5; },
      'camera': (p) => { p.scene[0].camera = 'dall-alto'; },
      'da': (p) => { p.scene[0].da = 0.5; },
      'id del piano (e quindi i semi)': (p) => { p.id += '-bis'; },
      'foto di partenza': (p) => { p.scene[0].immagine = 'riprese/pane.png'; },
    };
    for (const [nome, f] of Object.entries(cambia)) assert.notEqual(imp(f), base, `${nome} non cambia l'impronta`);
    // quello che non tocca le clip della scena non la cambia: la scritta, le altre scene
    assert.equal(imp((p) => { p.scene[0].scritta = 'Un\'altra scritta'; }), base);
    assert.equal(imp((p) => { p.scene[1].secondi = 3; }), base);
  });

  test('lavoro cambiato nella stessa cartella: le clip si rigenerano, le vecchie vanno in archivio, l\'esito porta l\'impronta nuova', { skip: senzaCv2 }, async () => {
    const A = lavoroPiccolo('s1-stale');
    await conFinto([], async (url, comfy, stato) => {
      const r1 = eseguiVero(A.cartella, url, comfy);
      assert.equal(r1.status, 0, r1.stdout + r1.stderr);
      const e1 = esitoDi(A.cartella);
      const prima = (await stato()).ricevuti;
      // stessa cartella, prompt cambiato
      const B = lavoroPiccolo('s1-stale-bis', { ritocca: (p) => { p.scene[0].prompt = 'a baker slowly slices the loaf, warm morning light'; } });
      assert.notEqual(B.L.giudizio.scene.pane.impronta, A.L.giudizio.scene.pane.impronta);
      // solo lavoro.json, come quando sulla scheda arriva un lavoro nuovo: scriviLavoro (N6) archivierebbe già lui
      // esito e uscite in archivio-<data>/, e qui si prova l'archivio di esegui.py, scena per scena
      writeFileSync(join(A.cartella, 'lavoro.json'), JSON.stringify(B.L, null, 2));
      const r2 = eseguiVero(A.cartella, url, comfy);
      assert.equal(r2.status, 0, r2.stdout + r2.stderr);
      const e2 = esitoDi(A.cartella);
      assert.ok((await stato()).ricevuti > prima, 'nessuna clip rigenerata: la clip del prompt vecchio esce come buona');
      assert.ok(e2.secondi.clip > e1.secondi.clip);
      assert.equal(e2.scene.pane.impronta, B.L.giudizio.scene.pane.impronta);
      assert.notEqual(e2.scene.pane.impronta, e1.scene.pane.impronta);
      // le vecchie non si cancellano: stanno in archivio
      const arch = join(A.cartella, 'uscite', 'pane', 'archivio');
      assert.ok(existsSync(arch), 'niente archivio');
      const archiviate = readdirSync(arch).flatMap((d) => readdirSync(join(arch, d)));
      assert.ok(archiviate.includes('v1.mp4') && archiviate.includes('vincitrice.mp4'), JSON.stringify(archiviate));
      assert.ok(e2.archiviate.length >= 2);
    });
  });

  test('un esito vecchio, senza impronta, non vale: le clip si rifanno', { skip: senzaCv2 }, async () => {
    const { cartella } = lavoroPiccolo('s1-senza-impronta');
    await conFinto([], async (url, comfy, stato) => {
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
      const prima = (await stato()).ricevuti;
      const e = esitoDi(cartella);
      delete e.impronte;
      for (const v of Object.values(e.clip)) delete v.impronta;
      writeFileSync(join(cartella, 'esito.json'), JSON.stringify(e));
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
      assert.ok((await stato()).ricevuti > prima, 'ha tenuto clip fatte senza sapere con cosa');
    });
  });

  test('un grafo ritoccato a mano in lavoro.json (impronta di scena uguale) non si salta: la clip si rifà', { skip: senzaCv2 }, async () => {
    const { cartella } = lavoroPiccolo('s1-grafo-ritoccato');
    await conFinto([], async (url, comfy, stato) => {
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
      const prima = (await stato()).ricevuti;
      scriviLavoroJson(cartella, (L) => {
        const nodo = Object.values(L.clip[0].grafo).find((n) => n.class_type === 'CLIPTextEncode');
        nodo.inputs.text += ', ritoccato a mano';
      });
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
      assert.ok((await stato()).ricevuti > prima, 'ha tenuto una clip fatta con un grafo diverso');
    });
  });

  test('stesso lavoro, rilanciato: non rifà niente (e il contratto: impronta e finestra giudicata nell\'esito)', { skip: senzaCv2 }, async () => {
    const { L, cartella } = lavoroPiccolo('s1-contratto');
    await conFinto([], async (url, comfy, stato) => {
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
      const prima = (await stato()).ricevuti;
      const e1 = esitoDi(cartella);
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
      assert.equal((await stato()).ricevuti, prima, 'il secondo giro ha generato di nuovo');
      const e = esitoDi(cartella);
      assert.deepEqual(e.secondi, e1.secondi);
      // il contratto con lib/montaggio.mjs: esito.scene[id].impronta === lavoro.giudizio.scene[id].impronta
      assert.equal(e.scene.pane.impronta, L.giudizio.scene.pane.impronta);
      assert.equal(e.scene.pane.impronta, leggiLavoro(cartella).giudizio.scene.pane.impronta);
      // e la finestra che il giudice ha guardato davvero
      assert.equal(e.scene.pane.giudicato.inizio, 0);
      assert.ok(e.scene.pane.giudicato.secondi > 0 && e.scene.pane.giudicato.secondi <= 2.4, JSON.stringify(e.scene.pane.giudicato));
    });
  });

  test('il giudice vota solo le varianti di questo lavoro, non i v*.mp4 che trova nella cartella', async () => {
    const r = python(`
import sys, os, tempfile, types
sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))})
import esegui
visti = []
f = types.ModuleType('giudice'); f.giudica = lambda p, **k: (visti.append(os.path.basename(p)), {'voto': 80, 'motivi': [], 'misure': {'secondi_guardati': 2}})[1]
sys.modules['giudice'] = f
d = tempfile.mkdtemp(); u = os.path.join(d, 'uscite'); os.makedirs(os.path.join(u, 'pane'))
for v in (1, 2, 9): open(os.path.join(u, 'pane', f'v{v}.mp4'), 'w').write('x')
e = esegui.Esito(os.path.join(d, 'esito.json'))
e.d['clip'] = {'pane/v1': {'seme': 1}, 'pane/v2': {'seme': 2, 'errore': 'x'}}
esegui.giudica_scena(u, 'pane', {'camera': 'ferma', 'persone': False, 'secondi': 2, 'da': 0}, e, lambda: 100)
print(visti)
`);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), "['v1.mp4']");
  });
});

// ======================================================================================================================
// S10 · il lavoro pagato non si rifà
// ======================================================================================================================
describe('S10 · piena, ingrandita e immagini chiave non si perdono; i modelli si scaricano solo se servono', () => {
  test('a · una variante che riesce al secondo giro, con la stessa vincitrice: l\'ingrandimento non si rifà', { skip: senzaCv2 }, async () => {
    const { L, cartella } = lavoroPiccolo('s10-a');
    const [s1, s2] = L.clip.map((c) => c.seme);
    const n = [7, 11, 13, 17].find((k) => s1 % k !== s2 % k);
    const senzaDifetti = ['--difetto-ogni', '1000003'];
    await conFinto(['--errore-ogni', String(n), '--errore-resto', String(s2 % n), ...senzaDifetti], async (url, comfy) => {
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
    });
    const e1 = esitoDi(cartella);
    assert.ok(e1.clip['pane/v2'].errore, 'la prova doveva far fallire v2');
    assert.equal(e1.scene.pane.vincitrice, 'v1.mp4');
    await conFinto(senzaDifetti, async (url, comfy) => {
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
    });
    const e2 = esitoDi(cartella);
    assert.equal(e2.scene.pane.voti.length, 2, 'la scena non è stata rigiudicata con la nuova variante');
    assert.equal(e2.scene.pane.vincitrice, 'v1.mp4');
    assert.equal(e2.scene.pane.ingrandita_da, 'v1.mp4', 'si è perso ingrandita_da');
    assert.ok(e2.scene.pane.ingrandita, 'si è perso ingrandita');
    assert.equal(e2.secondi.ingrandimento, e1.secondi.ingrandimento, 'l\'ingrandimento è stato rifatto');
  });

  test('piena e ingrandita sopravvivono a un nuovo giudizio con la stessa vincitrice veloce', () => {
    const r = python(`
import sys, os, tempfile, types, json
sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))})
import esegui
f = types.ModuleType('giudice'); f.giudica = lambda p, **k: {'voto': 80, 'motivi': ['m'], 'misure': {'secondi_guardati': 2}}
sys.modules['giudice'] = f
d = tempfile.mkdtemp(); u = os.path.join(d, 'uscite'); os.makedirs(os.path.join(u, 'pane'))
for v in (1, 2): open(os.path.join(u, 'pane', f'v{v}.mp4'), 'w').write('x')
e = esegui.Esito(os.path.join(d, 'esito.json'))
e.d['clip'] = {'pane/v1': {'seme': 1}, 'pane/v2': {'seme': 2}}
e.d['scene']['pane'] = {'voti': [{'file': 'v1.mp4'}], 'vincitrice': 'v1_piena.mp4', 'vincitrice_veloce': 'v1.mp4', 'voto': 95, 'motivi': ['p'],
                        'piena': {'file': 'v1_piena.mp4', 'voto': 95}, 'ingrandita': 'seedvr2', 'ingrandita_da': 'v1_piena.mp4'}
esegui.giudica_scena(u, 'pane', {'camera': 'ferma', 'persone': False, 'secondi': 2, 'da': 0}, e, lambda: 100)
s = e.d['scene']['pane']
print(json.dumps({k: s.get(k) for k in ('vincitrice', 'voto', 'ingrandita', 'ingrandita_da')}), 'piena' in s, len(s['voti']))
`);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), '{"vincitrice": "v1_piena.mp4", "voto": 95, "ingrandita": "seedvr2", "ingrandita_da": "v1_piena.mp4"} True 2');
  });

  test('b · su una scheda nuova (ComfyUI vuoto) l\'immagine chiave si ricopia da uscite/, non si rigenera', { skip: senzaCv2 }, async () => {
    const { cartella } = lavoroPiccolo('s10-b');
    await conFinto([], async (url, comfy) => { assert.equal(eseguiVero(cartella, url, comfy).status, 0); });
    const e1 = esitoDi(cartella);
    await conFinto([], async (url, comfy, stato) => {
      assert.equal(eseguiVero(cartella, url, comfy).status, 0);
      assert.equal((await stato()).ricevuti, 0, 'su una scheda nuova ha rigenerato qualcosa che aveva già');
      const inizio = leggiLavoro(cartella).immagini[0].come;
      assert.ok(existsSync(join(comfy, 'input', inizio)), 'l\'immagine chiave non è stata ricopiata nel ComfyUI nuovo');
    });
    assert.deepEqual(esitoDi(cartella).secondi, e1.secondi);
  });

  test('c · si scaricano solo i modelli dei pezzi che mancano', () => {
    const { cartella } = lavoroPiccolo('s10-c', { eroe: true });
    const r = python(`
import sys, os, json
sys.path.insert(0, ${JSON.stringify(join(RADICE, 'scheda'))})
import esegui
L = json.load(open(sys.argv[1] + '/lavoro.json'))
e = esegui.Esito(sys.argv[1] + '/esito.json')
ing = sys.argv[1] + '/input'; usc = sys.argv[1] + '/uscite'; os.makedirs(ing, exist_ok=True); os.makedirs(usc + '/pane', exist_ok=True)
nomi = lambda: sorted(m['chiave'] for m in esegui.modelli_necessari(L, e, ing, usc))
tutti = nomi()
# immagine fatta: niente Qwen
im = L['immagini'][0]
open(os.path.join(ing, im['come']), 'w').write('x')
e.d['immagini']['pane'] = {'secondi': 1, 'impronta': esegui.impronta_grafo(im['grafo'])}
senza_qwen = nomi()
# clip veloci fatte: niente LoRA
for c in L['clip']:
    open(esegui.percorso_clip(usc, c), 'w').write('x'); e.d['clip'][f"pane/v{c['variante']}"] = {'seme': 1, 'impronta': esegui.impronta_grafo(c['grafo'])}
solo_piena = nomi()
# piena fatta: niente
e.d['scene']['pane'] = {'piena': {'voto': 90}}
niente = nomi()
print(json.dumps([len(tutti), senza_qwen, solo_piena, niente]))
`, cartella);
    assert.equal(r.status, 0, r.stderr);
    const [n, senzaQwen, soloPiena, niente] = JSON.parse(r.stdout);
    assert.equal(n, 10);
    assert.ok(senzaQwen.every((k) => !k.startsWith('qwen_')) && senzaQwen.includes('wan_alto') && senzaQwen.includes('wan_lora_alto'));
    assert.deepEqual(soloPiena, ['wan_alto', 'wan_basso', 'wan_testo', 'wan_vae']);
    assert.deepEqual(niente, []);
  });
});

// ======================================================================================================================
// S2 · il guardiano spegne la scheda
// ======================================================================================================================
describe('S2 · il guardiano spegne la scheda a minuti finiti, anche se esegui.py cade', () => {
  /** Prepara la cartella e accende avvia.sh fino al guardiano (SOLO_GUARDIANO), con il tempo che manca allo scadere. */
  async function accendi(nome, { secondiAllaFine, vastai, ambienteExtra = {}, lavoro } = {}) {
    const { L, cartella } = lavoro ?? lavoroPiccolo(nome, { tetto: 5 });
    const pagato = ((5 - L.preventivo.costoTraffico) / 0.45) * 3600;
    const acceso = Math.floor(Date.now() / 1000) - Math.floor(pagato - secondiAllaFine);
    const env = { ...process.env, LAVORO: cartella, PREZZO_ORA: '0.45', SOLO_GUARDIANO: '1', ACCESO_ALLE: String(acceso), MARGINE_S: '0', RIPROVA_S: '0.3', ...ambienteExtra };
    if (vastai) { env.VAST_API = vastai.api; env.CONTAINER_ID = '123'; env.CONTAINER_API_KEY = 'chiave-finta'; }
    const r = await lancia('bash', [join(cartella, 'scheda', 'avvia.sh')], { cwd: cartella, env });
    if (existsSync(join(cartella, 'guardiano.json'))) guardiani.push(JSON.parse(readFileSync(join(cartella, 'guardiano.json'), 'utf8')).pid);
    return { r, cartella };
  }

  test('senza la possibilità di spegnere, avvia.sh NON parte (uscita 3) e dice il comando per spegnere a mano', async () => {
    const { r, cartella } = await accendi('s2-senza-chiave', { secondiAllaFine: 100 });
    assert.equal(r.status, 3, r.stdout + r.stderr);
    assert.match(r.stderr, /vastai destroy instance/); // terzo collaudo, L2: si distrugge, non si ferma (una scheda ferma paga il disco)
    assert.match(r.stderr, /NON SI PUÒ SPEGNERE DA SOLA/);
    assert.equal(existsSync(join(cartella, 'guardiano.json')), false);
  });

  test('senza prezzo all\'ora avvia.sh non parte', async () => {
    const { r } = await accendi('s2-senza-prezzo', { secondiAllaFine: 100, ambienteExtra: { PREZZO_ORA: '' } });
    assert.equal(r.status, 2, r.stdout + r.stderr);
  });

  test('con la chiave dell\'istanza il guardiano si accende, non spegne prima del tempo e distrugge allo scadere con la DELETE diretta su vast.ai', async () => {
    const vastai = await vastFinto();
    const { r, cartella } = await accendi('s2-spegne', { secondiAllaFine: 4, vastai });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const g = JSON.parse(readFileSync(join(cartella, 'guardiano.json'), 'utf8'));
    process.kill(g.pid, 0);  // vivo
    await aspetta(1500);
    assert.deepEqual(vastai.chiamate(), [], 'ha spento prima del tempo');
    for (let i = 0; i < 80 && vastai.chiamate().length === 0; i++) await aspetta(100);
    assert.deepEqual(vastai.chiamate(), [DELETE_123] /* R1: DELETE diretta con la chiave dell'istanza, la stessa del ponte */);
  });

  test('se esegui.py viene ucciso (kill -9) il guardiano spegne lo stesso', { skip: senzaCv2 }, async () => {
    const vastai = await vastFinto();
    const { r, cartella } = await accendi('s2-kill', { secondiAllaFine: 7, vastai });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    await conFinto(['--lento', '30'], async (url, comfy, stato) => {
      const f = spawn('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--comfy', comfy, '--url', url, '--salta-scarico',
        '--pausa', '0.1', '--prezzo-ora', '0.45'], { cwd: cartella, stdio: 'ignore' });  // il guardiano vero è vivo: esegui lo controlla
      for (let i = 0; i < 100 && (await stato()).ricevuti < 1; i++) await aspetta(100);
      f.kill('SIGKILL');
      assert.deepEqual(vastai.chiamate(), []);
      for (let i = 0; i < 120 && vastai.chiamate().length === 0; i++) await aspetta(100);
      assert.deepEqual(vastai.chiamate(), [DELETE_123]);
    });
  });

  /** Un guardiano già scaduto, con le chiavi dell'istanza, contro il vast.ai finto: ritorna il processo e il file dell'ultima difesa. */
  function guardianoScaduto(nome, vast, extra = []) {
    const { cartella, L } = lavoroPiccolo(nome, { tetto: 5 });
    const difesa = join(BASE, nome + '-difesa-fatta');
    const pagato = ((5 - L.preventivo.costoTraffico) / 0.45) * 3600;
    const f = spawn('python3', [ESEGUI(cartella), '--guardiano', '--lavoro', join(cartella, 'lavoro.json'), '--prezzo-ora', '0.45', '--margine-s', '0', '--riprova-s', '0.2',
      '--acceso-alle', String(Date.now() / 1000 - pagato + 1), '--ultima-difesa', `touch ${difesa}`, ...extra],
    { env: { ...process.env, VAST_API: vast.api, CONTAINER_ID: '123', CONTAINER_API_KEY: 'chiave-finta' }, stdio: 'ignore' });
    guardiani.push(f.pid);
    return { f, difesa, fine: new Promise((ok) => f.on('close', (c) => ok(c))) };
  }

  test('R1 · una risposta 200 con success falso NON conta come distrutta: riprova, e dopo tre volte usa l\'ultima difesa', async () => {
    const vast = await vastFinto({ risposta: () => [200, { success: false, msg: 'no' }] });
    const { f, difesa } = guardianoScaduto('s2-difesa', vast);
    for (let i = 0; i < 100 && !existsSync(difesa); i++) await aspetta(100);
    assert.ok(existsSync(difesa), 'l\'ultima difesa non è scattata');
    assert.ok(vast.chiamate().length >= 3, `vast.ai chiamato ${vast.chiamate().length} volte`);
    assert.equal(f.exitCode, null, 'il guardiano non deve uscire finché la scheda non è distrutta');
    f.kill('SIGKILL');
  });

  test('R1 · rifiuti (500) e poi success vero: il guardiano riprova, distrugge, esce 0 e NON usa l\'ultima difesa', async () => {
    const vast = await vastFinto({ risposta: (n) => (n <= 2 ? [500, { error: 'boom' }] : [200, { success: true }]) });
    const { difesa, fine } = guardianoScaduto('s2-riprova', vast);
    assert.equal(await fine, 0);
    assert.equal(vast.chiamate().length, 3);
    assert.equal(existsSync(difesa), false);
  });

  test('R1/N1 · un 404 NON conta come distrutta (il guardiano gira DENTRO il contenitore: l\'istanza c\'è, è un errore da riprovare); un 200 che non è JSON neanche', async () => {
    const vast = await vastFinto({ risposta: () => [404, { error: 'no such instance' }] });
    const g404 = guardianoScaduto('s2-404', vast);
    for (let i = 0; i < 100 && !existsSync(g404.difesa); i++) await aspetta(100);
    assert.ok(existsSync(g404.difesa), 'un 404 non è una distruzione: deve riprovare fino all\'ultima difesa');
    assert.equal(g404.f.exitCode, null);
    g404.f.kill('SIGKILL');
    const html = await vastFinto({ risposta: () => [200, '<html>ok</html>'] });
    const { f, difesa } = guardianoScaduto('s2-html', html);
    for (let i = 0; i < 100 && !existsSync(difesa); i++) await aspetta(100);
    assert.ok(existsSync(difesa), 'un 200 senza JSON non è una distruzione: deve riprovare fino all\'ultima difesa');
    f.kill('SIGKILL');
  });

  test('esegui.py non lavora se il guardiano non è acceso (uscita 2)', async () => {
    const { cartella } = lavoroPiccolo('s2-senza-guardiano');
    await conFinto([], async (url, comfy) => {
      const r = spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--comfy', comfy, '--url', url, '--salta-scarico', '--prezzo-ora', '0.45'], { cwd: cartella, encoding: 'utf8' });
      assert.equal(r.status, 2, r.stdout + r.stderr);
      assert.match(r.stderr, /guardiano/);
      assert.equal(existsSync(join(cartella, 'esito.json')), false);
      // un guardiano morto non vale: un pid che non esiste
      writeFileSync(join(cartella, 'guardiano.json'), JSON.stringify({ pid: 2 ** 22 + 12345 }));
      const r2 = spawnSync('python3', [ESEGUI(cartella), '--lavoro', join(cartella, 'lavoro.json'), '--comfy', comfy, '--url', url, '--salta-scarico', '--prezzo-ora', '0.45'], { cwd: cartella, encoding: 'utf8' });
      assert.equal(r2.status, 2);
    });
  });

  test('il guardiano non si accende con numeri senza senso (prezzo NaN): non resta un guardiano a metà', async () => {
    const { cartella } = lavoroPiccolo('s2-guardiano-nan');
    const r = await lancia('python3', [ESEGUI(cartella), '--guardiano', '--lavoro', join(cartella, 'lavoro.json'), '--prezzo-ora', 'nan'], { cwd: cartella });
    assert.equal(r.status, 2);
    assert.equal(existsSync(join(cartella, 'guardiano.json')), false);
  });
});
