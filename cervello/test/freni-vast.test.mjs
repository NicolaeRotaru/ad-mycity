// 🧯 I FRENI DI SPESA SU VAST.AI — lancia.mjs si ferma PRIMA di noleggiare quando deve (freni 3a e 3b, firmati da Nicola il 5/12/2026).
//
// PERCHÉ ESISTE. Il generatore di video era provato solo su un ComfyUI finto (73 + 44 prove verdi). Il 5/12 sulla scheda vera i
// primi sei tentativi del lancio lungo da 24 clip si sono fermati ognuno su un guasto nuovo: la porta dell'host, il registro perso,
// il compilatore C, la memoria della RTX 5090, il ModelPatcher, il file rife426.pth. Circa 1,48 $ prima del settimo tentativo, quello
// riuscito (1,32 $): 2,80 $ su un tetto di 4. Ogni guasto si sarebbe visto con una prova corta da una foto e una clip (L-2026-1205-10).
// E i conti non tornavano: le voci scritte a mano facevano 2,72 $, il credito 2,80 $, perché vast.ai addebita a scatti e le voci
// erano lette dieci secondi dopo la distruzione (L-2026-1205-07).
//
// COSA CONTROLLA, rigiocando lancia.mjs vero contro un vast.ai e un ponte n8n finti:
//  3a · il lancio lungo senza prova corta riuscita non noleggia (uscita 5, zero PUT) e stampa il comando della prova corta; la prova
//       corta riuscita scrive prova-corta-ok.json e sblocca il lancio lungo; una prova fallita, o finita senza clip, non lo scrive;
//       uno script della scheda, un file di modello (rife426.pth), un commit o una scheda con meno memoria rimandano alla prova
//       corta; una prova scritta a mano, senza la sua riga nel registro, non vale.
//  3b · ogni noleggio scrive le righe «aperto» e «chiuso» con l'ora di Piacenza, la scheda, il motivo, il credito prima e dopo e il
//       costo DAL CREDITO; la spesa della sessione è la catena del credito, non la somma delle voci, e col tetto di questo lancio
//       deve stare nella firma; senza firma, dopo un tentativo fallito o dopo un programma ucciso non si riparte; il registro vero
//       ricostruito dai log del 5/12 dà 2,80 $ dal credito e 2,61 $ di voci.
//
// Come gira: copia il generatore (con cervello/ora-piacenza.mjs, che importa) in una cartella temporanea e lancia da lì. I file veri
// del generatore (registro-spese.jsonl, prova-corta-ok.json) non si toccano mai, nemmeno sotto mutazione: il programma ricava i suoi
// percorsi da dove sta, e sta nella copia (scorciatoie, voce 35). Nessuna rete vera, nessuna spesa, nessuna chiave.
// Uso: node --test cervello/test/freni-vast.test.mjs   · uscita 0 = tutte verdi, 1 = almeno una rossa.
import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, mkdirSync, cpSync, rmSync, readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AD = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GEN = join(AD, 'creativi', 'generatore');
const PIANO = 'piani/lancio-piacenza-accesa.json';
const RADICI = [];
const VIVI = new Set();

// ---- il generatore in una copia: stessa struttura (creativi/generatore + cervello/ora-piacenza.mjs), senza lavori, prove, registri ----
function copiaGeneratore() {
  const radice = mkdtempSync(join(tmpdir(), 'freni-vast-'));
  RADICI.push(radice);
  const gen = join(radice, 'creativi', 'generatore');
  const fuori = /^\/(lavori|test|archivio-prove-corte)(\/|$)|__pycache__|\.lancia\.blocco|\.log$|^\/registro-spese\.jsonl$|^\/prova-corta-ok\.json$|^\/schede-scartate\.json$/;
  cpSync(GEN, gen, { recursive: true, filter: (s) => !fuori.test(s.slice(GEN.length)) });
  mkdirSync(join(radice, 'cervello'));
  cpSync(join(AD, 'cervello', 'ora-piacenza.mjs'), join(radice, 'cervello', 'ora-piacenza.mjs'));
  return gen;
}
function prepara(gen, nome, extra = []) {
  const r = spawnSync(process.execPath, [join(gen, 'genera.mjs'), 'prepara', join(gen, PIANO), '--cartella', join(gen, 'lavori', nome), ...extra], { encoding: 'utf8' });
  assert.equal(r.status, 0, `prepara ${nome} non è riuscito:\n${r.stdout}${r.stderr}`);
  return join(gen, 'lavori', nome);
}
const preparaCorto = (gen, nome = 'corto') => prepara(gen, nome, ['--tetto', '1', '--prova-corta', 'portico']);
const preparaLungo = (gen, nome = 'lungo') => prepara(gen, nome, ['--tetto', '3']);
const registro = (gen) => (existsSync(join(gen, 'registro-spese.jsonl')) ? readFileSync(join(gen, 'registro-spese.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((r) => JSON.parse(r)) : []);

// ---- vast.ai e il ponte n8n finti, in un server solo ----
const ESITO_BUONO = { stato: 'concluso', finito: true, uscita: 0, immagini: { portico: { secondi: 41.2 } }, clip: { 'portico/v1': { secondi: 182.5 } } };
let server, porta, S;
const nuovo = (o = {}) => ({ credito: 50, costo: 0.37, gpuRam: 32607, istanze: [], chiamate: [], polls: 0, uscita: 0, statoEsito: 'concluso', esitoJson: ESITO_BUONO, fineMai: false, ...o });
const leggiCorpo = (req) => new Promise((ok) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => ok(Buffer.concat(c).toString())); });
const json = (res, x, codice = 200) => { res.writeHead(codice, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(x)); };
before(async () => {
  server = http.createServer(async (req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    const corpo = await leggiCorpo(req);
    S.chiamate.push(`${req.method} ${p}`);
    if (p === '/api/v0/users/current/') return json(res, { credit: S.credito });
    if (p === '/api/v0/bundles/') return json(res, { offers: [{ id: 1, machine_id: 7, gpu_name: 'RTX 5090', gpu_ram: S.gpuRam, dph_total: 0.4, inet_down_cost: 0.002, geolocation: 'Czechia, CZ', reliability2: 0.99 }] });
    if (p === '/api/v1/instances/') return json(res, { instances: S.istanze });
    if (req.method === 'PUT' && p.startsWith('/api/v0/asks/')) {
      S.istanze.push({ id: 999, label: JSON.parse(corpo).label, dph_total: 0.4, inet_down_cost: 0.002, actual_status: 'running', public_ipaddr: '127.0.0.1', ports: { '8080/tcp': [{ HostPort: String(porta) }] } });
      return json(res, { success: true, new_contract: 999 });
    }
    if (/^\/api\/v0\/instances\/\d+\/$/.test(p) && req.method === 'GET') return json(res, { instances: S.istanze.find((i) => i.id === Number(p.split('/')[4])) || {} });
    if (/^\/api\/v0\/instances\/\d+\/$/.test(p) && req.method === 'DELETE') {
      const prima = S.istanze.length;
      S.istanze = S.istanze.filter((i) => i.id !== Number(p.split('/')[4]));
      if (S.istanze.length < prima) S.credito = Math.round((S.credito - S.costo) * 1e4) / 1e4; // la spesa vera la dice il credito
      return json(res, { success: true });
    }
    if (p === '/ponte') {
      const { url } = JSON.parse(corpo);
      const resto = new URL(url).pathname.split('/').slice(2).join('/');
      if (resto.startsWith('carica/') || resto === 'esegui') return json(res, { ok: true });
      if (resto === 'stato') {
        S.polls++;
        const fine = !S.fineMai && S.polls >= 2 ? { uscita: S.uscita } : null;
        return json(res, { stato: { quando: Date.now() / 1000 + S.polls, esito: { stato: fine ? S.statoEsito : 'in_corso', scene: {} }, guardiano: null, elenco: [{ p: 'lavoro/esito.json', b: 10, m: 1 }], fine, spegnimento: 'guardiano-sulla-scheda: finto' }, registro: '', lanciato: true });
      }
      if (resto.startsWith('file/')) { res.writeHead(200); return res.end(resto === 'file/lavoro/esito.json' ? JSON.stringify(S.esitoJson) : 'ciao'); }
    }
    json(res, { errore: 'no' }, 404);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  porta = server.address().port;
});
after(() => {
  for (const f of VIVI) { try { f.kill('SIGKILL'); } catch { /* già morto */ } }
  server?.close();
  for (const r of RADICI) rmSync(r, { recursive: true, force: true });
});
beforeEach(() => { S = nuovo(); });

/** lancia.mjs della copia, contro i finti. Nessuna variabile che sposti registro, prova o blocco: valgono i percorsi della copia. */
function lancia(gen, args, { aspetta = null } = {}) {
  const env = { ...process.env, NODE_USE_ENV_PROXY: '', HTTP_PROXY: '', HTTPS_PROXY: '', http_proxy: '', https_proxy: '', NO_PROXY: '127.0.0.1',
    VAST_API: `http://127.0.0.1:${porta}/api/v0`, PONTE_URL: `http://127.0.0.1:${porta}/ponte`, LANCIA_PAUSA_MS: '1', LANCIA_TIMEOUT_MS: '1500' };
  for (const k of ['LANCIA_REGISTRO_SPESE', 'LANCIA_PROVA_CORTA', 'LANCIA_BLOCCO', 'LANCIA_SCARTATE', 'LANCIA_TEMPO_X', 'NODE_TEST_CONTEXT']) delete env[k];
  const f = spawn(process.execPath, [join(gen, 'lancia.mjs'), ...args], { cwd: gen, env });
  VIVI.add(f);
  let uscita = '';
  f.stdout.on('data', (d) => { uscita += d; }); f.stderr.on('data', (d) => { uscita += d; });
  const finito = new Promise((ok) => f.on('close', (codice) => { VIVI.delete(f); ok({ codice, uscita }); }));
  if (aspetta) return { f, finito, ora: () => uscita };
  return finito;
}
const noleggi = () => S.chiamate.filter((c) => c.startsWith('PUT /api/v0/asks/')).length;
/** Un lancio nuovo sullo stesso vast.ai finto: il credito resta quello lasciato dal lancio di prima (una salita sarebbe una ricarica). */
const riparti = (o = {}) => { S = nuovo({ credito: S.credito, ...o }); };
const ESITO_BLOCCATO = { stato: 'comfy_bloccata', uscita: 3, errore: 'tre errori uguali di fila', immagini: { portico: { secondi: 40 } }, clip: {} };
const firma = (gen, dollari = '20', nota = 'firma della prova, 5/12 21:00') => lancia(gen, ['--firma', dollari, '--nota', nota]);
const VIA = (cartella, tetto = '3', extra = []) => [cartella, '--tetto', tetto, '--credito-minimo', '19', ...extra, '--via'];

describe('3a · prima del lancio lungo, una prova corta riuscita sulla stessa configurazione', () => {
  let gen, lungo, corto;
  before(() => { gen = copiaGeneratore(); lungo = preparaLungo(gen); corto = preparaCorto(gen); });

  test('senza prova corta il lancio lungo non noleggia: uscita 5, zero PUT, dice cosa manca e il comando della prova corta', async () => {
    assert.equal((await firma(gen)).codice, 0);
    const pre = await lancia(gen, [lungo, '--tetto', '3', '--credito-minimo', '19']);
    assert.equal(pre.codice, 0, pre.uscita);
    assert.match(pre.uscita, /Con --via NON partirebbe/);
    const r = await lancia(gen, VIA(lungo));
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0, 'niente noleggio senza prova corta');
    assert.match(r.uscita, /lancio lungo \(27 clip, 8 immagini\)/);
    assert.match(r.uscita, /manca la prova corta/);
    assert.match(r.uscita, /node genera\.mjs prepara piani\/lancio-piacenza-accesa\.json --tetto 1 --cartella lavori\/lancio-accesa-corta --prova-corta portico/);
    assert.match(r.uscita, /node lancia\.mjs lavori\/lancio-accesa-corta .*--via/);
  });

  test('la prova corta (una foto, una clip) è corta, riesce sulla scheda finta, scrive prova-corta-ok.json, e il lancio lungo parte', async () => {
    const Lc = JSON.parse(readFileSync(join(corto, 'lavoro.json'), 'utf8'));
    assert.deepEqual([Lc.clip.length, Lc.clip_piene.length, Lc.immagini.length], [1, 0, 1], 'la prova corta fa una foto e una clip');
    const r = await lancia(gen, VIA(corto, '1'));
    assert.equal(r.codice, 0, r.uscita);
    assert.equal(noleggi(), 1);
    assert.ok(existsSync(join(gen, 'prova-corta-ok.json')), `la prova corta riuscita deve scrivere il file:\n${r.uscita}`);
    const prova = JSON.parse(readFileSync(join(gen, 'prova-corta-ok.json'), 'utf8'));
    assert.equal(prova.scheda.gpu_ram_mb, 32607);
    assert.ok(prova.configurazione.modelli.includes('rife49.pth') && prova.configurazione.programmi.comfyui);
    const chiuso = registro(gen).filter((x) => x.fase === 'chiuso').at(-1);
    assert.equal(chiuso.prova_corta_ok, true);
    assert.match(r.uscita, /PROVA CORTA RIUSCITA/);
    riparti();
    const l = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
    assert.equal(l.codice, 0, l.uscita);
    assert.equal(noleggi(), 1, 'con la prova corta valida il lancio lungo noleggia');
  });

  test('memoria: un --min-vram che può dare una scheda più piccola di quella della prova non parte', async () => {
    const r = await lancia(gen, VIA(lungo)); // di serie 29 GB; la prova era su 32,6 GB
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r.uscita, /usa almeno --min-vram 31/);
    assert.doesNotMatch(r.uscita, /genera\.mjs prepara/, 'per la memoria basta --min-vram: la prova corta non va rifatta');
  });

  test('il lavoro cambiato dopo la prova (rife426.pth come al sesto tentativo, un commit nuovo di ComfyUI) rimanda alla prova corta', async () => {
    const rife = join(gen, 'lavori', 'lungo-rife426');
    cpSync(lungo, rife, { recursive: true });
    writeFileSync(join(rife, 'lavoro.json'), readFileSync(join(lungo, 'lavoro.json'), 'utf8').replaceAll('rife49.pth', 'rife426.pth'));
    const r1 = await lancia(gen, VIA(rife, '3', ['--min-vram', '31']));
    assert.equal(r1.codice, 5, r1.uscita);
    assert.match(r1.uscita, /file di modello mai aperti dalla prova corta: rife426\.pth/);
    const commit = join(gen, 'lavori', 'lungo-commit');
    cpSync(lungo, commit, { recursive: true });
    const L = JSON.parse(readFileSync(join(lungo, 'lavoro.json'), 'utf8'));
    L.programmi.comfyui.commit = '0000000000000000000000000000000000000000';
    writeFileSync(join(commit, 'lavoro.json'), JSON.stringify(L));
    const r2 = await lancia(gen, VIA(commit, '3', ['--min-vram', '31']));
    assert.equal(r2.codice, 5, r2.uscita);
    assert.match(r2.uscita, /commit di comfyui cambiato/);
    assert.equal(noleggi(), 0);
  });

  test('uno script della scheda cambiato dopo la prova (lancio.sh col compilatore C, avvia.sh con la memoria) rimanda alla prova corta', async () => {
    const fLancio = join(gen, 'scheda', 'lancio.sh'), fAvvia = join(gen, 'scheda', 'avvia.sh');
    const lancioPrima = readFileSync(fLancio, 'utf8'), avviaPrima = readFileSync(fAvvia, 'utf8');
    try {
      writeFileSync(fLancio, `${lancioPrima}\n# un ritocco dopo la prova corta\n`);
      const r1 = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
      assert.equal(r1.codice, 5, r1.uscita);
      assert.match(r1.uscita, /scheda\/lancio\.sh è cambiato dopo la prova corta/);
      writeFileSync(fLancio, lancioPrima);
      writeFileSync(fAvvia, `${avviaPrima}\n# un ritocco dopo la prova corta\n`);
      const rifatto = preparaLungo(gen, 'lungo-avvia'); // il pacco vuole la copia nuova di avvia.sh
      const r2 = await lancia(gen, VIA(rifatto, '3', ['--min-vram', '31']));
      assert.equal(r2.codice, 5, r2.uscita);
      assert.match(r2.uscita, /scheda\/avvia\.sh è cambiato dopo la prova corta/);
      assert.equal(noleggi(), 0);
    } finally { writeFileSync(fLancio, lancioPrima); writeFileSync(fAvvia, avviaPrima); }
  });

  test('una prova scritta a mano, senza la sua riga «riuscita» nel registro, non vale', async () => {
    const altro = copiaGeneratore();
    const lungo2 = preparaLungo(altro);
    cpSync(join(gen, 'prova-corta-ok.json'), join(altro, 'prova-corta-ok.json'));
    assert.equal((await firma(altro)).codice, 0);
    const r = await lancia(altro, VIA(lungo2, '3', ['--min-vram', '31']));
    assert.equal(r.codice, 5, r.uscita);
    assert.match(r.uscita, /non ha la sua riga «riuscita» nel registro/);
    assert.equal(noleggi(), 0);
  });

  test('una prova corta fallita (ComfyUI bloccato) non scrive la prova; una finita con la clip in errore nemmeno', async () => {
    const g1 = copiaGeneratore(), c1 = preparaCorto(g1);
    assert.equal((await firma(g1)).codice, 0);
    S.uscita = 3; S.statoEsito = 'comfy_bloccata'; S.esitoJson = ESITO_BLOCCATO;
    const r1 = await lancia(g1, VIA(c1, '1'));
    assert.equal(r1.codice, 3, r1.uscita);
    assert.equal(existsSync(join(g1, 'prova-corta-ok.json')), false, 'una prova fallita non scrive la prova');
    assert.match(r1.uscita, /Prova corta NON riuscita/);
    const g2 = copiaGeneratore(), c2 = preparaCorto(g2);
    assert.equal((await firma(g2)).codice, 0);
    S = nuovo({ uscita: 1, esitoJson: { stato: 'concluso', uscita: 1, immagini: { portico: { secondi: 40 } }, clip: { 'portico/v1': { errore: 'il grafo è fallito' } } } });
    const r2 = await lancia(g2, VIA(c2, '1'));
    assert.equal(r2.codice, 1, r2.uscita);
    assert.equal(existsSync(join(g2, 'prova-corta-ok.json')), false, 'senza una clip fatta la prova corta non vale');
    assert.match(r2.uscita, /nessuna clip fatta senza errori/);
  });
});

describe('3b · il registro delle spese, il conto dal credito e il tetto firmato', () => {
  test('senza firma nel registro non si noleggia: uscita 5, zero PUT, nessuna riga «aperto»', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    const r = await lancia(gen, VIA(corto, '1'));
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r.uscita, /non c'è nessuna firma/);
    assert.equal(registro(gen).filter((x) => x.tipo === 'noleggio').length, 0);
  });

  test('un noleggio scrive «aperto» e «chiuso»: ora di Piacenza, scheda, motivo, credito prima e dopo, costo DAL CREDITO; e dice il conto da solo', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    assert.equal((await firma(gen)).codice, 0);
    const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    const t0 = Date.now();
    const r = await lancia(gen, VIA(corto, '1', ['--motivo', 'prova del registro delle spese']));
    const minuti = new Set(); for (let t = t0 - 60e3; t <= Date.now() + 60e3; t += 30e3) minuti.add(fmt.format(new Date(t)));
    assert.equal(r.codice, 0, r.uscita);
    const n = registro(gen).filter((x) => x.tipo === 'noleggio');
    assert.deepEqual(n.map((x) => x.fase), ['aperto', 'chiuso']);
    const [a, c] = n;
    assert.equal(a.lancio, c.lancio);
    assert.equal(a.credito_prima, 50);
    assert.equal(a.motivo, 'prova del registro delle spese');
    assert.ok(minuti.has(c.quando), `ora di Piacenza attesa (una fra ${[...minuti].join(', ')}), scritto ${c.quando}`);
    assert.notEqual(c.quando, new Date().toISOString().slice(0, 16).replace('T', ' '), 'non l\'ora UTC');
    assert.equal(c.scheda.gpu, 'RTX 5090');
    assert.equal(c.scheda.istanza, 999);
    assert.equal(c.motivo, 'prova del registro delle spese');
    assert.equal(c.credito_prima, 50);
    assert.equal(c.credito_dopo, 49.63);
    assert.equal(c.costo, 0.37, 'il costo è credito prima − credito dopo');
    assert.ok(Math.abs(c.stima - 0.37) > 0.1, `la stima del programma (${c.stima}) resta accanto, ma il costo è quello del credito`);
    assert.equal(c.esito, 'riuscito');
    assert.match(r.uscita, /SPESA DELLA SESSIONE, DAL CREDITO: 0\.37 \$/, 'il conto si dice dopo ogni spesa, senza che lo si chieda');
  });

  test('la spesa della sessione è la catena del credito, non la somma delle voci: nel freno del tetto e in --spese', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    // un noleggio di prima: la voce dice 0,25 $ (letta subito), ma vast.ai ha addebitato altri 5 centesimi dopo: il credito è a 50,00
    writeFileSync(join(gen, 'registro-spese.jsonl'), [
      { tipo: 'firma', quando: '2026-12-05 09:00', tetto_totale: 2, da: '2026-12-05 09:00', nota: 'Nicola alle 09:00: «2 dollari»' },
      { tipo: 'noleggio', fase: 'chiuso', lancio: 'vecchio', inizio: '2026-12-05 09:10', quando: '2026-12-05 09:40', credito_prima: 50.3, credito_dopo: 50.05, costo: 0.25, esito: 'riuscito' },
    ].map((x) => JSON.stringify(x)).join('\n') + '\n');
    const r1 = await lancia(gen, VIA(corto, '1.75'));
    assert.equal(r1.codice, 5, r1.uscita); // 0,30 dal credito + 1,75 = 2,05 > 2 (con la somma delle voci sarebbe 2,00 e passerebbe)
    assert.equal(noleggi(), 0);
    assert.match(r1.uscita, /speso finora 0\.30 \$ \(dal credito/);
    assert.match(r1.uscita, /--tetto 1\.7 al massimo/);
    const r2 = await lancia(gen, VIA(corto, '1.7'));
    assert.equal(r2.codice, 0, r2.uscita);
    assert.equal(noleggi(), 1);
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 0, s.uscita);
    // catena: 50,30 → 50,05 → 50,00 (prima del noleggio nuovo) → 49,63 = 0,67 $; voci: 0,25 + 0,37 = 0,62 $
    assert.match(s.uscita, /SPESA DELLA SESSIONE, DAL CREDITO: 0\.67 \$/);
    assert.match(s.uscita, /Somma delle voci [^\n]*: 0\.62 \$/);
    assert.match(s.uscita, /Restano 1\.33 \$ della firma da 2\.00 \$/);
    // una firma che continua la sessione tiene contato lo speso; --nuova-sessione la fa ripartire da zero
    assert.equal((await firma(gen, '2', 'Nicola alle 21:20: «stessa cifra»')).codice, 0);
    assert.match((await lancia(gen, ['--spese'])).uscita, /DAL CREDITO: 0\.67 \$/);
    assert.equal((await lancia(gen, ['--firma', '2', '--nota', 'Nicola alle 21:30: «nuovo lavoro, 2 dollari»', '--nuova-sessione'])).codice, 0);
    const nuova = await lancia(gen, ['--spese']);
    assert.equal(nuova.codice, 2, nuova.uscita);
    assert.match(nuova.uscita, /⚪ Nessuna lettura del credito dopo la firma/);
  });

  test('dopo un tentativo fallito, o un programma ucciso prima della chiusura, non si riparte da soli: serve una firma nuova', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    assert.equal((await firma(gen)).codice, 0);
    S.uscita = 3; S.statoEsito = 'comfy_bloccata'; S.esitoJson = ESITO_BLOCCATO;
    assert.equal((await lancia(gen, VIA(corto, '1'))).codice, 3);
    riparti();
    const r1 = await lancia(gen, VIA(corto, '1'));
    assert.equal(r1.codice, 5, r1.uscita);
    assert.equal(noleggi(), 0, 'dopo un fallimento il programma non riparte da solo');
    assert.match(r1.uscita, /è fallito: uscita 3, stato comfy_bloccata/);
    assert.match(r1.uscita, /serve una firma nuova di Nicola/);
    assert.equal((await firma(gen, '20', 'Nicola alle 21:10: «riprova»')).codice, 0);
    assert.equal((await lancia(gen, VIA(corto, '1'))).codice, 0, 'con la firma nuova riparte');
    // un programma ucciso (SIGKILL) a lavoro avviato lascia la riga «aperto» senza «chiuso»
    riparti({ fineMai: true });
    const l = lancia(gen, VIA(corto, '1'), { aspetta: true });
    for (let k = 0; k < 500 && !/Lavoro lanciato/.test(l.ora()); k++) await new Promise((ok) => setTimeout(ok, 10));
    assert.match(l.ora(), /Lavoro lanciato/);
    l.f.kill('SIGKILL'); await l.finito;
    riparti(); // la macchina 999 è rimasta accesa: il lancio dopo la distrugge per prima, POI il freno lo ferma
    const r2 = await lancia(gen, VIA(corto, '1'));
    assert.equal(r2.codice, 5, r2.uscita);
    assert.match(r2.uscita, /non ha la riga di chiusura/);
    assert.equal(noleggi(), 0);
    assert.ok(S.chiamate.includes('DELETE /api/v0/instances/999/'), 'la pulizia delle macchine orfane viene prima del freno');
  });

  test('firma e spese: importo strano o nota vuota non si scrivono; registro assente è ⚪ e non verde; una riga illeggibile ferma il lancio', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    assert.equal((await firma(gen, '1e3')).codice, 2);
    assert.equal((await lancia(gen, ['--firma', '3'])).codice, 2, 'la firma senza la frase di Nicola non vale');
    assert.equal(existsSync(join(gen, 'registro-spese.jsonl')), false);
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 2, s.uscita);
    assert.match(s.uscita, /⚪/);
    assert.equal((await firma(gen)).codice, 0);
    appendFileSync(join(gen, 'registro-spese.jsonl'), '{"tipo":"noleggio", rotta\n');
    const r = await lancia(gen, VIA(corto, '1'));
    assert.equal(r.codice, 5, r.uscita);
    assert.match(r.uscita, /righe che non si leggono/);
    assert.equal(noleggi(), 0);
  });

  test('il registro vero: le righe ricostruite dai log del 5/12 danno 2,80 $ dal credito e 2,61 $ di voci (e non si riscrivono)', async () => {
    const vero = readFileSync(join(GEN, 'registro-spese.jsonl'), 'utf8').trim().split('\n').map((x) => JSON.parse(x)).filter((x) => x.ricostruita);
    const nol = vero.filter((x) => x.tipo === 'noleggio');
    assert.equal(nol.length, 8, 'la prova da 0,20 $ e i sette tentativi');
    // la catena calcolata qui, a mano, senza lib/freni.mjs: ogni discesa fra due letture successive
    const lett = [];
    for (const x of vero) { if (x.tipo === 'lettura') lett.push(x.credito); if (x.tipo === 'noleggio') lett.push(x.credito_prima, x.credito_dopo); }
    let giu = 0; for (let i = 1; i < lett.length; i++) giu += Math.max(0, lett[i - 1] - lett[i]);
    assert.ok(Math.abs(giu - 2.8049) < 0.0005, `dal credito ${giu}`);
    assert.ok(Math.abs(nol.reduce((t, x) => t + x.costo, 0) - 2.614) < 0.0005);
    assert.deepEqual(nol.map((x) => x.esito), ['riuscito', 'fallito', 'fallito', 'fallito', 'fallito', 'fallito', 'fallito', 'riuscito']);
    const gen = copiaGeneratore();
    writeFileSync(join(gen, 'registro-spese.jsonl'), vero.map((x) => JSON.stringify(x)).join('\n') + '\n'); // solo la storia: le righe nuove di domani non cambiano questa prova
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 0, s.uscita);
    assert.match(s.uscita, /SPESA DELLA SESSIONE, DAL CREDITO: 2\.80 \$/);
    assert.match(s.uscita, /Somma delle voci [^\n]*: 2\.61 \$/);
  });
});
