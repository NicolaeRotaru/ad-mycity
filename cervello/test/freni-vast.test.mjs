// 🧯 I FRENI DI SPESA SU VAST.AI — lancia.mjs si ferma PRIMA di noleggiare quando deve (freni 3a e 3b, firmati da Nicola il 5/12/2026).
//
// PERCHÉ ESISTE. Il generatore di video era provato solo su un ComfyUI finto (73 + 44 prove verdi). Il 5/12 sulla scheda vera i
// primi sei tentativi del lancio lungo da 24 clip si sono fermati ognuno su un guasto nuovo: la porta dell'host, il registro perso,
// il compilatore C, la memoria della RTX 5090, il ModelPatcher, il file rife426.pth. Circa 1,48 $ prima del settimo tentativo, quello
// riuscito (1,32 $): 2,80 $ su un tetto di 4. Ogni guasto si sarebbe visto con una prova corta (L-2026-1205-10). E i conti: dal
// credito 2,80 $, dalle voci lette subito dopo ogni noleggio 2,61 $; i 0,19 $ di differenza sono addebiti arrivati dopo la
// lettura di chiusura, fra un noleggio e l'altro, più un centesimo di arrotondamenti (L-2026-1205-07).
// Il collaudo indipendente del 5/12 ha bocciato la prima versione: firma senza lavoro né scadenza (S1), ricarica che abbassava la
// spesa (S2), prova corta senza passaggio pieno né SeedVR2 (S3), 19 mutanti su 22 vivi (S4), foto vere bloccate (S5). Qui c'è un caso
// per ognuno, e per ogni mutante del collaudatore. Il secondo collaudo (promossi con riserve) ha aggiunto D1, D3, D4, D5 e i due
// mutanti vivi N4 e N17; il terzo R1-R4 (le «ripartenze» dopo una ricarica a macchine spente lasciavano sforare: tolte). Hanno un
// caso ciascuno, segnato col suo nome.
//
// COSA CONTROLLA, rigiocando lancia.mjs vero contro un vast.ai e un ponte n8n finti, più le funzioni di lib/freni.mjs una per una:
//  3a · il lancio lungo senza prova corta non noleggia (uscita 5, zero PUT) e stampa il comando della prova corta, senza segnaposti;
//       la prova corta fa foto, clip, passaggio pieno e SeedVR2, e solo se li fa tutti scrive prova-corta-ok.json; la prova vale 48 ore,
//       per la stessa configurazione (noleggio, commit, script, risoluzione, fotogrammi, ingrandimento, modelli, nodi, impostazioni dei
//       nodi) e per una scheda dello stesso tipo con almeno il 95% della sua memoria; una prova scritta a mano non vale; un piano di
//       sole foto vere ha la sua prova corta, e un piano misto (foto vera più lunga, foto generate altrove) ha un comando che la
//       sblocca davvero; «corto» vuol dire al più 2 clip E al più 2 immagini.
//  3b · ogni noleggio scrive «aperto» e «chiuso» (ora di Piacenza, scheda, motivo, credito prima e dopo, costo DAL CREDITO); la firma
//       vale per un lavoro, fino a un'ora, per un tentativo (una prova corta e un lancio lungo); la spesa è la catena del credito e
//       con tetto e 0,05 $ di margine sta nella firma, prova corta compresa anche oltre una sessione nuova, e oltre la firma --spese
//       esce 2; una ricarica, a macchine accese o spente e anche sotto 1 $, rende la spesa non misurabile e ferma tutto fino a una
//       firma con --nuova-sessione; un lancio senza macchina non consuma la firma; la firma non vale per un nome che allunga il suo;
//       dopo un fallito o un programma ucciso, anche il primo dopo la firma, serve una firma nuova; soldi scritti come testo o righe
//       senza tipo fermano il lancio; il registro vero ricostruito dai log del 5/12 dà 2,80 $ dal credito e 2,61 $ di voci.
//
// Come gira: copia il generatore (con cervello/ora-piacenza.mjs, che importa) in una cartella temporanea e lancia da lì. I file veri
// del generatore (registro-spese.jsonl, prova-corta-ok.json) non si toccano mai, nemmeno sotto mutazione: il programma ricava i suoi
// percorsi da dove sta, e sta nella copia (scorciatoie, voce 35). Nessuna rete vera, nessuna spesa, nessuna chiave.
// Uso: node --test cervello/test/freni-vast.test.mjs   · uscita 0 = tutte verdi, 1 = almeno una rossa.
//
// SENZA FFMPEG NON SI GUARDA (7/12/2026). La preparazione dei piani legge le foto con ffprobe (lib/montaggio.mjs): sulle macchine
// della suite del cervello ffmpeg non c'è, e 10 casi su 17 erano rossi per l'attrezzo, non per i freni. Come voce-presenza-vera,
// quando manca ffmpeg o ffprobe il file si dichiara NON ESEGUITO per intero («1..0 # SKIP», ⚪), mai verde. Gira davvero nelle
// prove di creativi (test-creativi.yml), che installano ffmpeg e dove quella forma è rossa.
import { test, describe, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, mkdirSync, cpSync, rmSync, readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as F from '../../creativi/generatore/lib/freni.mjs';
import { timbroOra, msDaTimbro } from '../ora-piacenza.mjs';

const manca = ['ffmpeg', 'ffprobe'].find((b) => spawnSync(b, ['-version'], { encoding: 'utf8' }).status !== 0);
if (manca) {
  console.log(`1..0 # SKIP manca ${manca}: lancia.mjs e genera.mjs veri NON sono stati provati (i piani si preparano leggendo le foto con ffprobe)`);
  process.exit(0);
}

const AD = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GEN = join(AD, 'creativi', 'generatore');
const PIANO = 'piani/lancio-piacenza-accesa.json';
const RADICI = [];
const VIVI = new Set();
const fra = (ore) => timbroOra(new Date(Date.now() + ore * 3600e3));
const DOMANI = fra(24);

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
function prepara(gen, nome, extra = [], piano = PIANO) {
  const r = spawnSync(process.execPath, [join(gen, 'genera.mjs'), 'prepara', join(gen, piano), '--cartella', join(gen, 'lavori', nome), ...extra], { encoding: 'utf8' });
  assert.equal(r.status, 0, `prepara ${nome} non è riuscito:\n${r.stdout}${r.stderr}`);
  return join(gen, 'lavori', nome);
}
const preparaCorto = (gen, nome = 'corto') => prepara(gen, nome, ['--tetto', '1', '--prova-corta', 'portico']);
const preparaLungo = (gen, nome = 'lungo') => prepara(gen, nome, ['--tetto', '3']);
const leggiL = (cartella) => JSON.parse(readFileSync(join(cartella, 'lavoro.json'), 'utf8'));
const registro = (gen) => (existsSync(join(gen, 'registro-spese.jsonl')) ? readFileSync(join(gen, 'registro-spese.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map((r) => JSON.parse(r)) : []);
const scriviRegistro = (gen, righe) => writeFileSync(join(gen, 'registro-spese.jsonl'), righe.map((x) => JSON.stringify(x)).join('\n') + '\n');

// ---- vast.ai e il ponte n8n finti, in un server solo ----
// L'esito di una prova corta riuscita: la foto, la clip, il passaggio pieno e l'ingrandimento con SeedVR2 della scena portico.
const ESITO_BUONO = { stato: 'concluso', finito: true, uscita: 0, immagini: { portico: { secondi: 41.2 } }, clip: { 'portico/v1': { secondi: 182.5 } },
  scene: { portico: { stato: 'buona', voto: 80, vincitrice: 'v1_piena.mp4', piena: { file: 'v1_piena.mp4', voto: 80 }, ingrandita: 'seedvr2', ingrandita_da: 'v1_piena.mp4' } } };
const conScena = (patch) => ({ ...ESITO_BUONO, scene: { portico: { ...ESITO_BUONO.scene.portico, ...patch } } });
/** L'esito riuscito di un lavoro qualunque: ogni foto, ogni clip, il passaggio pieno e SeedVR2 su ogni scena giudicata. */
function esitoDi(L) {
  const e = { stato: 'concluso', finito: true, uscita: 0, immagini: {}, clip: {}, scene: {} };
  for (const im of L.immagini || []) e.immagini[im.scena] = { secondi: 41.2 };
  for (const c of L.clip || []) e.clip[`${c.scena}/v${c.variante}`] = { secondi: 182.5 };
  for (const c of L.clip_piene || []) (e.scene[c.scena] ||= {}).piena = { file: `v${c.variante}_piena.mp4`, voto: 70 };
  for (const sc of Object.keys(L.giudizio?.scene || {})) Object.assign(e.scene[sc] ||= {}, { stato: 'buona', voto: 70, vincitrice: 'v1.mp4', ingrandita: 'seedvr2' });
  return e;
}
const PNG_1PX = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a5e90000000049454e44ae426082', 'hex');
let server, porta, S;
const offerta = (o = {}) => ({ id: 1, machine_id: 7, gpu_name: S.gpuName, gpu_ram: S.gpuRam, dph_total: 0.4, inet_down_cost: 0.002, geolocation: 'Czechia, CZ', reliability2: 0.99, ...o });
const nuovo = (o = {}) => ({ credito: 50, costo: 0.37, ricaricaAlPut: 0, gpuRam: 32607, gpuName: 'RTX 5090', offerte: null, istanze: [], chiamate: [], polls: 0, uscita: 0, statoEsito: 'concluso', esitoJson: ESITO_BUONO, fineMai: false, ...o });
const leggiCorpo = (req) => new Promise((ok) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => ok(Buffer.concat(c).toString())); });
const json = (res, x, codice = 200) => { res.writeHead(codice, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(x)); };
before(async () => {
  server = http.createServer(async (req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    const corpo = await leggiCorpo(req);
    S.chiamate.push(`${req.method} ${p}`);
    if (p === '/api/v0/users/current/') return json(res, { credit: S.credito });
    if (p === '/api/v0/bundles/') return json(res, { offers: S.offerte || [offerta()] });
    if (p === '/api/v1/instances/') return json(res, { instances: S.istanze });
    if (req.method === 'PUT' && p.startsWith('/api/v0/asks/')) {
      S.istanze.push({ id: 999, label: JSON.parse(corpo).label, dph_total: 0.4, inet_down_cost: 0.002, actual_status: 'running', public_ipaddr: '127.0.0.1', ports: { '8080/tcp': [{ HostPort: String(porta) }] } });
      S.credito = Math.round((S.credito + S.ricaricaAlPut) * 1e4) / 1e4; // una ricarica di Nicola mentre la scheda lavora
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
  for (const k of ['VAST_API_KEY', 'LANCIA_REGISTRO_SPESE', 'LANCIA_PROVA_CORTA', 'LANCIA_BLOCCO', 'LANCIA_SCARTATE', 'LANCIA_TEMPO_X', 'NODE_TEST_CONTEXT']) delete env[k];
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
/** La firma di Nicola: per un lavoro, con la sua scadenza e la sua frase. */
const firma = (gen, { dollari = '20', lavoro = 'lancio-accesa', scade = DOMANI, nota = 'firma della prova, 5/12 21:00', extra = [] } = {}) =>
  lancia(gen, ['--firma', dollari, '--lavoro', lavoro, '--scade', scade, '--nota', nota, ...extra]);
const VIA = (cartella, tetto = '3', extra = []) => [cartella, '--tetto', tetto, '--credito-minimo', '19', ...extra, '--via'];
/** Quanti motivi elenca il rifiuto: un caso che prova UN freno deve trovare quel freno da solo, non dietro un altro. */
const motivi = (u) => [...u.matchAll(/^ {2}(\d+)\. /gm)].length;
const firmaRiga = (o = {}) => ({ tipo: 'firma', quando: '2026-12-05 09:00', tetto_totale: 2, lavoro: 'lancio-accesa', scade: DOMANI, da: '2026-12-05 09:00', nota: 'Nicola alle 09:00: «2 dollari»', ...o });

describe('3a · prima del lancio lungo, una prova corta riuscita sulla stessa configurazione', () => {
  let gen, lungo, corto, credito = 50;
  before(() => { gen = copiaGeneratore(); lungo = preparaLungo(gen); corto = preparaCorto(gen); });
  // un registro solo per tutto il gruppo: il credito riparte da dove l'ha lasciato il caso di prima (una salita sarebbe una ricarica)
  beforeEach(() => { S = nuovo({ credito }); });
  afterEach(() => { credito = S.credito; });

  test('senza prova corta il lancio lungo non noleggia: uscita 5, zero PUT, e il comando della prova corta è vero, senza segnaposti', async () => {
    assert.equal((await firma(gen)).codice, 0);
    const pre = await lancia(gen, [lungo, '--tetto', '3']);
    assert.equal(pre.codice, 0, pre.uscita);
    assert.match(pre.uscita, /Con --via NON partirebbe/);
    const r = await lancia(gen, VIA(lungo));
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0, 'niente noleggio senza prova corta');
    assert.equal(motivi(r.uscita), 1, r.uscita);
    assert.match(r.uscita, /lancio lungo \(27 clip, 8 immagini\)/);
    assert.match(r.uscita, /manca la prova corta/);
    const comandi = r.uscita.split('\n').filter((x) => /node (genera|lancia)\.mjs /.test(x) && !/--firma/.test(x));
    assert.equal(comandi.length, 2, r.uscita);
    assert.match(comandi[0], /node genera\.mjs prepara piani\/lancio-piacenza-accesa\.json --tetto 1 --cartella lavori\/lancio-accesa-corta --prova-corta portico$/);
    assert.match(comandi[1], /node lancia\.mjs lavori\/lancio-accesa-corta --tetto 1 --credito-minimo 19 --min-vram 29 --via/);
    for (const c of comandi) assert.doesNotMatch(c, /<[^\s]/, `segnaposto nel comando: ${c}`);
    const senzaMinimo = await lancia(gen, [lungo, '--tetto', '3']);
    assert.match(senzaMinimo.uscita, /--credito-minimo 48 --min-vram/, 'senza --credito-minimo il comando ne propone uno vero: il credito meno 2 $');
  });

  test('la prova corta fa foto, clip, passaggio pieno e SeedVR2; riuscita scrive la prova; la firma copre la prova e UN lancio lungo, poi è consumata', async () => {
    const Lc = leggiL(corto);
    assert.deepEqual([Lc.clip.length, Lc.clip_piene.length, Lc.immagini.length], [1, 1, 1], 'la prova corta fa una foto, una clip e un passaggio pieno');
    assert.equal(Lc.prova_corta, true, 'esegui.py la riconosce e ingrandisce anche sotto soglia');
    assert.equal(F.lavoroDi(Lc), 'lancio-accesa', 'la prova corta è lo stesso lavoro del lancio lungo');
    const r = await lancia(gen, VIA(corto, '1'));
    assert.equal(r.codice, 0, r.uscita);
    assert.equal(noleggi(), 1);
    assert.ok(existsSync(join(gen, 'prova-corta-ok.json')), `la prova corta riuscita deve scrivere il file:\n${r.uscita}`);
    const prova = JSON.parse(readFileSync(join(gen, 'prova-corta-ok.json'), 'utf8'));
    assert.deepEqual([prova.scheda.gpu, prova.scheda.gpu_ram_mb], ['RTX 5090', 32607]);
    assert.ok(prova.configurazione.modelli.includes('rife49.pth') && prova.configurazione.modelli.includes('seedvr2_ema_3b_fp8_e4m3fn.safetensors') && prova.configurazione.programmi.comfyui);
    assert.equal(prova.configurazione.ingrandimento.gruppo, 33);
    assert.ok(prova.configurazione.impostazioni.some((x) => /^KSamplerAdvanced\{.*cfg=4.*steps=20/.test(x)), 'le impostazioni del passaggio pieno sono nella configurazione');
    const chiuso = registro(gen).filter((x) => x.fase === 'chiuso').at(-1);
    assert.equal(chiuso.prova_corta_ok, true);
    assert.match(r.uscita, /PROVA CORTA RIUSCITA/);
    riparti();
    const altraCorta = await lancia(gen, VIA(corto, '1'));
    assert.equal(altraCorta.codice, 5, altraCorta.uscita);
    assert.match(altraCorta.uscita, /vale per UNA prova corta/);
    riparti();
    const l = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
    assert.equal(l.codice, 0, l.uscita);
    assert.equal(noleggi(), 1, 'con la prova corta valida il lancio lungo noleggia');
    riparti();
    const ancora = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
    assert.equal(ancora.codice, 5, ancora.uscita);
    assert.equal(noleggi(), 0);
    assert.match(ancora.uscita, /già stata usata dal lancio lungo/, 'dopo il lancio lungo, riuscito o no, serve una firma nuova');
  });

  test('memoria: un --min-vram che può dare una scheda più piccola di quella della prova non parte', async () => {
    assert.equal((await firma(gen)).codice, 0);
    const r = await lancia(gen, VIA(lungo)); // di serie 29 GB; la prova era su 32,6 GB
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0);
    assert.equal(motivi(r.uscita), 1, r.uscita);
    assert.match(r.uscita, /usa almeno --min-vram 31/);
    assert.doesNotMatch(r.uscita, /genera\.mjs prepara/, 'per la memoria basta --min-vram: la prova corta non va rifatta');
  });

  test('tipo di scheda: con la prova su una RTX 5090, un\'offerta RTX 4090 della stessa memoria non si noleggia', async () => {
    assert.equal((await firma(gen)).codice, 0);
    S.offerte = [offerta({ gpu_name: 'RTX 4090' })];
    const r = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
    assert.equal(r.codice, 1, r.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r.uscita, /dello stesso tipo della prova corta \(RTX 5090\)/);
  });

  test('il lavoro cambiato dopo la prova (rife426.pth come al sesto tentativo, un commit nuovo di ComfyUI) rimanda alla prova corta', async () => {
    const rife = join(gen, 'lavori', 'lungo-rife426');
    cpSync(lungo, rife, { recursive: true });
    writeFileSync(join(rife, 'lavoro.json'), readFileSync(join(lungo, 'lavoro.json'), 'utf8').replaceAll('rife49.pth', 'rife426.pth'));
    assert.equal((await firma(gen)).codice, 0);
    const r1 = await lancia(gen, VIA(rife, '3', ['--min-vram', '31']));
    assert.equal(r1.codice, 5, r1.uscita);
    assert.equal(motivi(r1.uscita), 1, r1.uscita);
    assert.match(r1.uscita, /file di modello mai aperti dalla prova corta: rife426\.pth/);
    const commit = join(gen, 'lavori', 'lungo-commit');
    cpSync(lungo, commit, { recursive: true });
    const L = leggiL(lungo);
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
      assert.equal((await firma(gen)).codice, 0);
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

  test('i casi del collaudatore (scenarioH): risoluzione, clip da 81 fotogrammi, un nodo nuovo, l\'immagine docker «devel» danno uscita 5 e zero noleggi', async () => {
    const casi = [
      ['risoluzione', (L) => { L.risoluzione_generazione = [1080, 1920]; }, /risoluzione cambiata/],
      ['fotogrammi', (L) => { for (const x of [...L.clip, ...L.clip_piene]) x.grafo['13'].inputs.length = 81; }, /clip più lunghe di quella della prova \(81 fotogrammi contro 57\)/],
      ['nodo', (L) => { L.clip[0].grafo['13'].class_type = 'WanFirstLastFrameToVideo'; }, /tipi di nodo ComfyUI mai fatti girare dalla prova corta: WanFirstLastFrameToVideo/],
    ];
    for (const [nome, cambia, atteso] of casi) {
      const d = join(gen, 'lavori', `h-${nome}`);
      cpSync(lungo, d, { recursive: true });
      const L = leggiL(d); cambia(L); writeFileSync(join(d, 'lavoro.json'), JSON.stringify(L));
      riparti();
      assert.equal((await firma(gen)).codice, 0);
      const r = await lancia(gen, VIA(d, '3', ['--min-vram', '31']));
      assert.equal(r.codice, 5, `${nome}: ${r.uscita}`);
      assert.equal(noleggi(), 0, nome);
      assert.match(r.uscita, atteso, nome);
    }
    const fr = join(gen, 'lib', 'freni.mjs');
    const prima = readFileSync(fr, 'utf8');
    try {
      writeFileSync(fr, prima.replace("immagine: 'pytorch/pytorch:2.7.1-cuda12.8-cudnn9-runtime'", "immagine: 'pytorch/pytorch:2.7.1-cuda12.8-cudnn9-devel'"));
      riparti();
      assert.equal((await firma(gen)).codice, 0);
      const r = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
      assert.equal(r.codice, 5, r.uscita);
      assert.equal(noleggi(), 0);
      assert.match(r.uscita, /immagine del noleggio cambiato \(prova corta: pytorch\/pytorch:2\.7\.1-cuda12\.8-cudnn9-runtime, adesso: pytorch\/pytorch:2\.7\.1-cuda12\.8-cudnn9-devel\)/);
    } finally { writeFileSync(fr, prima); }
  });

  test('i casi del collaudatore (scenario C): SeedVR2 7B col gruppo 97, passaggio pieno a cfg 6 e 40 passi, RIFE a batch 8 rimandano alla prova', async () => {
    const d = join(gen, 'lavori', 'c-ritocchi');
    cpSync(lungo, d, { recursive: true });
    const L = leggiL(d);
    L.ingrandimento = { ...L.ingrandimento, modello: 'seedvr2_ema_7b_fp16.safetensors', gruppo: 97 };
    for (const cp of L.clip_piene) for (const k of ['14', '15']) Object.assign(cp.grafo[k].inputs, { cfg: 6, steps: 40 });
    for (const cv of [...L.clip, ...L.clip_piene]) cv.grafo['17'].inputs.batch_size = 8;
    writeFileSync(join(d, 'lavoro.json'), JSON.stringify(L));
    assert.equal((await firma(gen)).codice, 0);
    const r = await lancia(gen, VIA(d, '3', ['--min-vram', '31']));
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r.uscita, /ingrandimento cambiato/);
    assert.match(r.uscita, /file di modello mai aperti dalla prova corta: seedvr2_ema_7b_fp16\.safetensors/);
    assert.match(r.uscita, /impostazioni di nodo mai fatte girare dalla prova corta/);
    assert.match(r.uscita, /cfg=6/);
    assert.match(r.uscita, /batch_size=8/);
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

  test('una prova corta fallita (ComfyUI bloccato), con la clip in errore o con l\'ingrandimento ripiegato su ffmpeg non scrive la prova', async () => {
    const casi = [
      [{ uscita: 3, statoEsito: 'comfy_bloccata', esitoJson: ESITO_BLOCCATO }, 3, /Prova corta NON riuscita: il lavoro sulla scheda non è finito bene/],
      [{ uscita: 1, esitoJson: { ...ESITO_BUONO, uscita: 1, clip: { 'portico/v1': { errore: 'il grafo è fallito' } } } }, 1, /la scheda non ha fatto la clip portico\/v1/],
      [{ uscita: 0, esitoJson: conScena({ ingrandita: 'ffmpeg' }) }, 0, /l'ingrandimento di portico con SeedVR2 \(fatto con ffmpeg\)/],
    ];
    for (const [stato, codice, atteso] of casi) {
      const g = copiaGeneratore(), c = preparaCorto(g);
      assert.equal((await firma(g)).codice, 0);
      S = nuovo(stato);
      const r = await lancia(g, VIA(c, '1'));
      assert.equal(r.codice, codice, r.uscita);
      assert.equal(existsSync(join(g, 'prova-corta-ok.json')), false, `la prova non va scritta: ${r.uscita}`);
      assert.match(r.uscita, atteso);
    }
  });

  test('un piano di sole foto vere (il caso dei negozi): la prova corta si prepara, e il comando stampato è vero', async () => {
    const g = copiaGeneratore();
    const p = JSON.parse(readFileSync(join(g, PIANO), 'utf8'));
    p.id = 'negozio-foto-vere';
    const PNG1 = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a5e90000000049454e44ae426082', 'hex');
    for (const s of p.scene) if (s.tipo === 'genera') { s.immagine = `foto-${s.id}.png`; writeFileSync(join(g, 'piani', s.immagine), PNG1); }
    writeFileSync(join(g, 'piani', 'negozio-foto-vere.json'), JSON.stringify(p));
    const l = prepara(g, 'foto-vere', ['--tetto', '3'], 'piani/negozio-foto-vere.json');
    assert.equal((await firma(g, { lavoro: 'negozio-foto-vere' })).codice, 0);
    const r = await lancia(g, VIA(l, '3'));
    assert.equal(r.codice, 5, r.uscita);
    const comando = r.uscita.split('\n').find((x) => /node genera\.mjs prepara/.test(x)) || '';
    assert.match(comando, /node genera\.mjs prepara piani\/negozio-foto-vere\.json --tetto 1 --cartella lavori\/negozio-foto-vere-corta --prova-corta [a-z]+$/);
    const scena = comando.split(' ').at(-1);
    const c = prepara(g, 'foto-vere-corta', ['--tetto', '1', '--prova-corta', scena], 'piani/negozio-foto-vere.json');
    const Lc = leggiL(c);
    assert.deepEqual([Lc.immagini.length, Lc.clip.length, Lc.clip_piene.length], [0, 1, 1], 'nessuna foto da generare, una clip e il passaggio pieno');
    S.esitoJson = { stato: 'concluso', uscita: 0, immagini: {}, clip: { [`${scena}/v1`]: { secondi: 170 } }, scene: { [scena]: { stato: 'buona', voto: 70, piena: { file: 'v1_piena.mp4', voto: 70 }, ingrandita: 'seedvr2' } } };
    const rc = await lancia(g, VIA(c, '1'));
    assert.equal(rc.codice, 0, rc.uscita);
    assert.ok(existsSync(join(g, 'prova-corta-ok.json')), `una prova corta da foto vera vale:\n${rc.uscita}`);
  });

  test('un piano misto, la foto vera del negozio più lunga e le altre foto generate: il comando stampato porta a una prova che sblocca il lancio lungo (D4)', async () => {
    // il caso del secondo collaudo (n6c): «vetrina» parte dalla foto vera e dura 3,5 s (73 fotogrammi), le altre scene 57 fotogrammi
    // e la foto generata. Prima il comando diceva «--prova-corta portico» (clip più corte: la prova non sbloccava mai) e una prova su
    // «vetrina» non apriva i modelli delle foto.
    const g = copiaGeneratore();
    const p = JSON.parse(readFileSync(join(g, PIANO), 'utf8'));
    p.id = 'negozio-misto';
    const v = p.scene.find((s) => s.id === 'vetrina');
    v.immagine = 'foto-vetrina.png'; v.secondi = 3.5; writeFileSync(join(g, 'piani', v.immagine), PNG_1PX);
    writeFileSync(join(g, 'piani', 'negozio-misto.json'), JSON.stringify(p));
    const l = prepara(g, 'misto', ['--tetto', '5'], 'piani/negozio-misto.json');
    assert.equal((await firma(g, { lavoro: 'negozio-misto' })).codice, 0);
    const r = await lancia(g, VIA(l, '5'));
    assert.equal(r.codice, 5, r.uscita);
    const comando = r.uscita.split('\n').find((x) => /node genera\.mjs prepara/.test(x)) || '';
    assert.match(comando, /node genera\.mjs prepara piani\/negozio-misto\.json --tetto 1 --cartella lavori\/negozio-misto-corta --prova-corta vetrina$/, 'la scena con più fotogrammi, anche se parte da una foto vera');
    const c = prepara(g, 'misto-corta', ['--tetto', '1', '--prova-corta', 'vetrina'], 'piani/negozio-misto.json');
    const Lc = leggiL(c);
    assert.deepEqual([Lc.immagini.length, Lc.clip.length, Lc.clip_piene.length], [1, 1, 1], 'la clip di vetrina con il passaggio pieno, più la foto generata di un\'altra scena');
    assert.notEqual(Lc.immagini[0].scena, 'vetrina');
    assert.deepEqual(Object.keys(Lc.giudizio.scene), ['vetrina'], 'la scena della foto non ha clip né giudizio');
    assert.ok(F.eCorto(Lc), 'resta una prova corta');
    S.esitoJson = esitoDi(Lc);
    const rc = await lancia(g, VIA(c, '1'));
    assert.equal(rc.codice, 0, rc.uscita);
    assert.match(rc.uscita, /PROVA CORTA RIUSCITA/);
    riparti({ esitoJson: esitoDi(leggiL(l)) });
    const rl = await lancia(g, VIA(l, '5', ['--min-vram', '31']));
    assert.equal(rl.codice, 0, rl.uscita);
    assert.equal(noleggi(), 1, 'il lancio lungo parte: modelli, nodi e fotogrammi sono dentro la prova');
  });
});

describe('3a · le regole una per una (lib/freni.mjs)', () => {
  let gen, Lungo, Corto, confLungo, confCorto, prova, riga;
  before(() => {
    gen = copiaGeneratore();
    Lungo = leggiL(preparaLungo(gen)); Corto = leggiL(preparaCorto(gen));
    confLungo = F.configurazione(Lungo, { dir: gen }); confCorto = F.configurazione(Corto, { dir: gen });
    prova = { quando: timbroOra(), lancio: 'p1', impronta: F.improntaDi(confCorto), configurazione: confCorto, scheda: { gpu: 'RTX 5090', gpu_ram_mb: 32607 } };
    riga = { tipo: 'noleggio', fase: 'chiuso', lancio: 'p1', quando: timbroOra(), esito: 'riuscito', prova_corta_ok: true, impronta: prova.impronta, credito_prima: 50, credito_dopo: 49.4, costo: 0.6, corto: true };
  });
  const finto = (n, o = {}) => ({ clip: Array(n.clip || 0).fill({}), clip_piene: Array(n.piene || 0).fill({}), immagini: Array(n.immagini || 0).fill({}), ...o });

  test('«corto» vuol dire al più 2 clip (veloci + piene) E al più 2 immagini: 24 clip e 0 foto, 1 clip e 8 foto, 3 clip, 3 foto sono lunghi', () => {
    assert.equal(F.eCorto(finto({ clip: 1, piene: 1, immagini: 2 })), true);
    assert.equal(F.eCorto(finto({ clip: 24 })), false, '24 clip e 0 foto');
    assert.equal(F.eCorto(finto({ clip: 1, immagini: 8 })), false, '1 clip e 8 foto');
    assert.equal(F.eCorto(finto({ clip: 3 })), false, '3 clip');
    assert.equal(F.eCorto(finto({ clip: 1, immagini: 3 })), false, '3 foto');
    assert.equal(F.eCorto(finto({ clip: 2, piene: 1 })), false, 'le clip piene contano fra le clip');
    assert.equal(F.eCorto(Corto), true);
    assert.equal(F.eCorto(Lungo), false);
  });

  test('la configurazione del lancio lungo è dentro quella della prova corta; ogni campo cambiato si vede, uno per uno', () => {
    assert.deepEqual(F.differenzeDallaProva(confLungo, prova), [], 'il lancio lungo dello stesso piano ha la stessa configurazione della sua prova');
    const con = (patch) => F.differenzeDallaProva({ ...confLungo, ...patch }, prova).join('\n');
    assert.match(con({ immagine: 'pytorch/pytorch:2.7.1-cuda12.8-cudnn9-devel' }), /immagine del noleggio cambiato/);
    assert.match(con({ porta: 8188 }), /porta del noleggio cambiato/);
    assert.match(con({ runtype: 'jupyter' }), /runtype del noleggio cambiato/);
    assert.match(con({ risoluzione: [1080, 1920] }), /risoluzione cambiata/);
    assert.match(con({ fotogrammi_max: 81 }), /clip più lunghe/);
    assert.equal(con({ fotogrammi_max: 33 }), '', 'clip più corte della prova vanno bene');
    assert.match(con({ ingrandimento: { ...confLungo.ingrandimento, gruppo: 97 } }), /ingrandimento cambiato/);
    assert.match(con({ modelli: [...confLungo.modelli, 'rife426.pth'] }), /file di modello mai aperti dalla prova corta: rife426\.pth/);
    assert.match(con({ nodi: [...confLungo.nodi, 'WanFirstLastFrameToVideo'] }), /tipi di nodo ComfyUI mai fatti girare/);
    assert.match(con({ impostazioni: [...confLungo.impostazioni, 'RIFE VFI{batch_size=8}'] }), /impostazioni di nodo mai fatte girare dalla prova corta \(1\): RIFE VFI\{batch_size=8\}/);
    assert.match(con({ programmi: { ...confLungo.programmi, comfyui: 'abc' } }), /commit di comfyui cambiato/);
    assert.match(con({ script: { ...confLungo.script, 'scheda/sonda.py': 'x' } }), /scheda\/sonda\.py è cambiato/);
    // la configurazione stessa: il modello di SeedVR2 è fra i modelli, e cfg e passi del passaggio pieno fra le impostazioni
    const L7b = { ...Lungo, ingrandimento: { ...Lungo.ingrandimento, modello: 'seedvr2_ema_7b_fp16.safetensors' } };
    assert.ok(F.configurazione(L7b, { dir: gen }).modelli.includes('seedvr2_ema_7b_fp16.safetensors'));
    const Lcfg = JSON.parse(JSON.stringify(Lungo)); Lcfg.clip_piene[0].grafo['14'].inputs.cfg = 6;
    assert.ok(F.configurazione(Lcfg, { dir: gen }).impostazioni.some((x) => /cfg=6/.test(x)));
    const Lsemi = JSON.parse(JSON.stringify(Lungo)); Lsemi.clip[0].grafo['14'].inputs.noise_seed = 1; Lsemi.clip[0].grafo['2'].inputs.text = 'altro';
    assert.deepEqual(F.configurazione(Lsemi, { dir: gen }).impostazioni, confLungo.impostazioni, 'semi e testi non sono impostazioni');
  });

  test('la scheda: senza memoria o senza tipo la prova va rifatta; un altro tipo no; --min-vram almeno il 95% della prova', () => {
    assert.match(F.memoriaDallaProva({ scheda: { gpu: 'RTX 5090' } }, 31), /non dice quanta memoria/);
    assert.match(F.memoriaDallaProva({ scheda: { gpu_ram_mb: 32607 } }, 31), /non dice su che tipo di scheda/);
    assert.match(F.memoriaDallaProva(prova, 31, { gpu_name: 'RTX 4090' }), /è girata su una RTX 5090, il lancio lungo andrebbe su una RTX 4090/);
    assert.match(F.memoriaDallaProva(prova, 30, { gpu_name: 'RTX 5090' }), /usa almeno --min-vram 31/, '30 GB su 32,6 è sotto il 95%');
    assert.equal(F.memoriaDallaProva(prova, 31, { gpu_name: 'RTX 5090' }), null);
    assert.match(F.memoriaDallaProva({ scheda: { gpu: 'RTX PRO 6000', gpu_ram_mb: 97887 } }, 47, { gpu_name: 'RTX PRO 6000' }), /usa almeno --min-vram 93/, 'prova su 96 GB: il lungo chiede almeno 93');
  });

  test('valutaGiro: vale solo un giro finito bene che ha fatto ogni foto, clip, passaggio pieno e ingrandimento con SeedVR2', () => {
    const v = (esito, uscitaLavoro = 0, L = Corto) => F.valutaGiro({ uscitaLavoro, esito, L });
    assert.equal(v(ESITO_BUONO).provaCorta, true);
    assert.equal(v(ESITO_BUONO, 1).provaCorta, true, 'uscita 1 (scena da rifare) è un giro finito');
    assert.equal(v(ESITO_BUONO, 2).riuscito, false, 'uscita 2 non è un giro riuscito');
    assert.equal(v({ ...ESITO_BUONO, stato: 'tempo_finito' }).riuscito, false, 'senza «concluso» il giro non è riuscito');
    assert.match(v({ ...ESITO_BUONO, clip: { 'portico/v1': { secondi: 0 } } }).perche, /la clip portico\/v1/, 'una clip da 0 secondi non è fatta');
    assert.match(v({ ...ESITO_BUONO, immagini: {} }).perche, /la foto di portico/, 'il lavoro ha una foto: va fatta');
    assert.match(v(conScena({ piena: { errore: 'memoria finita' } })).perche, /il passaggio pieno di portico \(memoria finita\)/);
    assert.match(v(conScena({ piena: undefined })).perche, /il passaggio pieno di portico/);
    assert.match(v(conScena({ ingrandita: undefined })).perche, /SeedVR2 \(non fatto\)/);
    assert.match(v(conScena({ ingrandita: undefined, ingrandita_errore: 'ffmpeg non riesce' })).perche, /ffmpeg non riesce/);
    assert.equal(v(ESITO_BUONO, 0, Lungo).provaCorta, false, 'un lancio lungo non è una prova corta');
    const daFoto = { ...Corto, immagini: [] };
    assert.equal(v({ ...ESITO_BUONO, immagini: {} }, 0, daFoto).provaCorta, true, 'una scena da foto vera non ha foto da fare (S5)');
  });

  const reg = (righe) => ({ righe, illeggibili: [] });
  const base = (o = {}) => ({ registro: reg([firmaRiga({ tetto_totale: 20 }), riga]), creditoAdesso: 49.4, tetto: 3, L: Lungo, attuale: confLungo, prova, minVramGb: 31, schedaScelta: { gpu_name: 'RTX 5090' }, ...o });

  test('la prova vale con la sua riga «riuscita» e «prova_corta_ok», e con la configurazione che torna con la sua impronta', () => {
    assert.deepEqual(F.freniDiSpesa(base()).motivi, []);
    for (const [cosa, r] of [['prova_corta_ok falso', { ...riga, prova_corta_ok: false }], ['esito fallito', { ...riga, esito: 'fallito' }], ['altra impronta', { ...riga, impronta: 'x' }]]) {
      assert.match(F.freniDiSpesa(base({ registro: reg([firmaRiga({ tetto_totale: 20 }), r]) })).motivi.join('\n'), /non ha la sua riga «riuscita»/, cosa);
    }
    const gonfiata = { ...prova, configurazione: { ...confCorto, modelli: [...confCorto.modelli, 'rife426.pth'] } }; // ritoccata a mano, impronta vecchia
    assert.match(F.freniDiSpesa(base({ prova: gonfiata, attuale: { ...confLungo, modelli: [...confLungo.modelli, 'rife426.pth'] } })).motivi.join('\n'), /non ha la sua riga «riuscita»/);
  });

  test('la prova vale 48 ore', () => {
    const t = msDaTimbro(prova.quando);
    const registro3 = reg([firmaRiga({ tetto_totale: 20, scade: fra(72) }), riga]); // una firma che dura più della prova
    assert.deepEqual(F.freniDiSpesa(base({ registro: registro3, adessoMs: t + 47 * 3600e3 })).motivi, []);
    assert.match(F.freniDiSpesa(base({ registro: registro3, adessoMs: t + 49 * 3600e3 })).motivi.join('\n'), /vale 48 ore/);
  });
});

describe('3b · la firma, il registro delle spese, il conto dal credito', () => {
  test('senza firma nel registro non si noleggia: uscita 5, zero PUT, nessuna riga «aperto»', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    const r = await lancia(gen, VIA(corto, '1'));
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r.uscita, /non c'è nessuna firma/);
    assert.equal(registro(gen).filter((x) => x.tipo === 'noleggio').length, 0);
  });

  test('la firma vale per UN lavoro e fino a un\'ora: un altro lavoro, una firma scaduta o senza scadenza non partono', async () => {
    const gen = copiaGeneratore();
    const p = JSON.parse(readFileSync(join(gen, PIANO), 'utf8'));
    p.id = 'sdg-reel-natale';
    writeFileSync(join(gen, 'piani', 'sdg-reel-natale.json'), JSON.stringify(p));
    const altro = prepara(gen, 'sdg-corta', ['--tetto', '1', '--prova-corta', 'vetrina'], 'piani/sdg-reel-natale.json');
    assert.equal((await firma(gen)).codice, 0);
    const r1 = await lancia(gen, VIA(altro, '1'));
    assert.equal(r1.codice, 5, r1.uscita);
    assert.equal(motivi(r1.uscita), 1, r1.uscita);
    assert.match(r1.uscita, /vale per il lavoro «lancio-accesa», questo è «sdg-reel-natale»/);
    appendFileSync(join(gen, 'registro-spese.jsonl'), JSON.stringify(firmaRiga({ lavoro: 'sdg-reel-natale', scade: fra(-0.1), quando: fra(-1) })) + '\n');
    const r2 = await lancia(gen, VIA(altro, '1'));
    assert.equal(r2.codice, 5, r2.uscita);
    assert.match(r2.uscita, /è scaduta alle/);
    appendFileSync(join(gen, 'registro-spese.jsonl'), JSON.stringify(firmaRiga({ lavoro: 'sdg-reel-natale', scade: undefined })) + '\n');
    const r3 = await lancia(gen, VIA(altro, '1'));
    assert.equal(r3.codice, 5, r3.uscita);
    assert.match(r3.uscita, /non dice fino a quando vale/);
    assert.equal(noleggi(), 0);
    assert.equal((await firma(gen, { lavoro: 'lavori/sdg-corta' })).codice, 0, '--lavoro accetta anche la cartella');
    assert.equal(registro(gen).at(-1).lavoro, 'sdg-reel-natale', 'la cartella della prova corta vale per il suo lavoro');
    assert.equal((await lancia(gen, VIA(altro, '1'))).codice, 0);
  });

  test('un noleggio scrive «aperto» e «chiuso»: ora di Piacenza, scheda, motivo, credito prima e dopo, costo DAL CREDITO; e dice il conto da solo', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    assert.equal((await firma(gen)).codice, 0);
    const laFirma = registro(gen).at(-1);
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
    assert.equal(a.firma, laFirma.quando, 'la riga «aperto» dice quale firma l\'ha permesso');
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

  test('la spesa è la catena del credito, non la somma delle voci; spesa + tetto + 0,05 $ = firma passa, un centesimo in più no', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    // un noleggio di prima: la voce dice 0,25 $ (letta subito), ma vast.ai ha addebitato altri 5 centesimi dopo: il credito è a 50,00.
    // La firma B continua la sessione aperta dalla firma A, quindi quel noleggio conta.
    scriviRegistro(gen, [
      firmaRiga({ lavoro: 'altro', nuova_sessione: true }),
      { tipo: 'noleggio', fase: 'chiuso', lancio: 'vecchio', inizio: '2026-12-05 09:10', quando: '2026-12-05 09:40', credito_prima: 50.3, credito_dopo: 50.05, costo: 0.25, esito: 'riuscito', corto: true },
      firmaRiga({ quando: '2026-12-05 10:00', nota: 'Nicola alle 10:00: «stessi 2 dollari, per il lancio dei negozi»' }),
    ]);
    const r1 = await lancia(gen, VIA(corto, '1.66'));
    assert.equal(r1.codice, 5, r1.uscita); // 0,30 dal credito + 1,66 + 0,05 = 2,01 > 2 (con la somma delle voci sarebbe 1,96 e passerebbe)
    assert.equal(noleggi(), 0);
    assert.equal(motivi(r1.uscita), 1, r1.uscita);
    assert.match(r1.uscita, /speso finora 0\.30 \$ \(dal credito/);
    assert.match(r1.uscita, /--tetto 1\.65 al massimo/);
    const r2 = await lancia(gen, VIA(corto, '1.65')); // 0,30 + 1,65 + 0,05 = 2,00: esattamente la firma
    assert.equal(r2.codice, 0, r2.uscita);
    assert.equal(noleggi(), 1);
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 0, s.uscita);
    // catena: 50,30 → 50,05 → 50,00 (prima del noleggio nuovo) → 49,63 = 0,67 $; voci: 0,25 + 0,37 = 0,62 $; restano 2 − 0,67 − 0,05
    assert.match(s.uscita, /SPESA DELLA SESSIONE, DAL CREDITO: 0\.67 \$/);
    assert.match(s.uscita, /Somma delle voci [^\n]*: 0\.62 \$/);
    assert.match(s.uscita, /Restano 1\.28 \$ della firma da 2\.00 \$ \(tolti 0\.05 \$/);
    // una firma che continua la sessione tiene contato lo speso; --nuova-sessione la fa ripartire da zero
    assert.equal((await firma(gen, { dollari: '2', nota: 'Nicola alle 21:20: «stessa cifra»' })).codice, 0);
    assert.match((await lancia(gen, ['--spese'])).uscita, /DAL CREDITO: 0\.67 \$/);
    assert.equal((await firma(gen, { dollari: '2', nota: 'Nicola alle 21:30: «nuovo lavoro, 2 dollari»', extra: ['--nuova-sessione'] })).codice, 0);
    const nuova = await lancia(gen, ['--spese']);
    assert.equal(nuova.codice, 2, nuova.uscita);
    assert.match(nuova.uscita, /⚪ Nessuna lettura del credito dopo la firma/);
  });

  test('una ricarica durante il noleggio: costo non misurato (mai negativo), --spese ⚪, lanci fermi fino a una firma con --nuova-sessione', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen), lungo = preparaLungo(gen);
    assert.equal((await firma(gen, { dollari: '3.5' })).codice, 0);
    S = nuovo({ costo: 1.0, ricaricaAlPut: 10 }); // il noleggio costa 1 $ veri, ma Nicola ricarica 10 $ mentre la scheda lavora
    const r1 = await lancia(gen, VIA(corto, '1'));
    assert.equal(r1.codice, 0, r1.uscita);
    const ch = registro(gen).filter((x) => x.fase === 'chiuso').at(-1);
    assert.deepEqual([ch.credito_prima, ch.credito_dopo, ch.costo, ch.credito_salito], [50, 59, null, true]);
    assert.match(r1.uscita, /Il credito è SALITO durante il noleggio/);
    riparti({ costo: 1.0 });
    // senza il freno: speso 0 (la salita non conta) + 3 + 0,05 ≤ 3,5 e partirebbe; il vero è 1 + 3 = 4 $ oltre la firma
    const r2 = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
    assert.equal(r2.codice, 5, r2.uscita);
    assert.equal(noleggi(), 0);
    assert.equal(motivi(r2.uscita), 1, r2.uscita);
    assert.match(r2.uscita, /il credito è salito nella sessione \(\+9\.00 \$/);
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 2, s.uscita);
    assert.match(s.uscita, /NON MISURABILE DAL CREDITO/);
    assert.doesNotMatch(s.uscita, /Restano/);
    assert.equal((await firma(gen, { dollari: '3.5', nota: 'Nicola alle 22:00: «riparti da qui, 3,5 $»', extra: ['--nuova-sessione'] })).codice, 0);
    // la sessione nuova non cancella la prova corta che sblocca il lancio: la firma copre tutto il tentativo (D1 del secondo collaudo).
    // Il suo costo dal credito non c'è (è salito), quindi conta il suo tetto, 1 $: 0 + 1 + 3 + 0,05 = 4,05 > 3,5
    const r3 = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
    assert.equal(r3.codice, 5, r3.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r3.uscita, /\+ 1\.00 \$ della prova corta del .*fatta prima di questa sessione .*= 4\.05 \$: oltre la firma di 3\.50 \$\. Puoi lanciare con --tetto 2\.45/);
    const r4 = await lancia(gen, VIA(prepara(gen, 'lungo-245', ['--tetto', '2.45']), '2.45', ['--min-vram', '31']));
    assert.equal(r4.codice, 0, r4.uscita);
    assert.equal(noleggi(), 1);
    assert.match(r4.uscita, /Più la prova corta del .*1\.00 \$, il suo tetto/, 'il conto dopo la spesa la dice');
  });

  test('dopo un tentativo fallito, o un programma ucciso prima della chiusura (anche il primo dopo la firma), serve una firma nuova', async () => {
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    assert.equal((await firma(gen)).codice, 0);
    S.uscita = 3; S.statoEsito = 'comfy_bloccata'; S.esitoJson = ESITO_BLOCCATO;
    assert.equal((await lancia(gen, VIA(corto, '1'))).codice, 3);
    assert.equal(registro(gen).filter((x) => x.fase === 'chiuso').at(-1).esito, 'fallito', 'un noleggio caduto si scrive «fallito»');
    riparti();
    const r1 = await lancia(gen, VIA(corto, '1'));
    assert.equal(r1.codice, 5, r1.uscita);
    assert.equal(noleggi(), 0, 'dopo un fallimento il programma non riparte da solo');
    assert.match(r1.uscita, /è fallito: uscita 3, stato comfy_bloccata/);
    assert.match(r1.uscita, /serve una firma nuova di Nicola/);
    assert.equal((await firma(gen, { nota: 'Nicola alle 21:10: «riprova»' })).codice, 0);
    assert.equal((await lancia(gen, VIA(corto, '1'))).codice, 0, 'con la firma nuova riparte');
    // una firma nuova, e il PRIMO noleggio dopo di lei ucciso (SIGKILL) a lavoro avviato: resta la riga «aperto» senza «chiuso»
    assert.equal((await firma(gen, { nota: 'Nicola alle 21:40: «ancora una»' })).codice, 0);
    riparti({ fineMai: true });
    const l = lancia(gen, VIA(corto, '1'), { aspetta: true });
    for (let k = 0; k < 500 && !/Lavoro lanciato/.test(l.ora()); k++) await new Promise((ok) => setTimeout(ok, 10));
    assert.match(l.ora(), /Lavoro lanciato/);
    l.f.kill('SIGKILL'); await l.finito;
    assert.equal(registro(gen).at(-1).fase, 'aperto', 'il noleggio ucciso è il primo dopo la firma');
    riparti(); // la macchina 999 è rimasta accesa: il lancio dopo la distrugge per prima, POI il freno lo ferma
    const r2 = await lancia(gen, VIA(corto, '1'));
    assert.equal(r2.codice, 5, r2.uscita);
    assert.match(r2.uscita, /non ha la riga di chiusura/);
    assert.equal(noleggi(), 0);
    assert.ok(S.chiamate.includes('DELETE /api/v0/instances/999/'), 'la pulizia delle macchine orfane viene prima del freno');
  });

  test('firma e spese: importo, nota, lavoro o scadenza sbagliati non si scrivono; registro assente è ⚪; righe illeggibili fermano il lancio', async () => {
    const gen = copiaGeneratore();
    assert.equal((await firma(gen, { dollari: '1e3' })).codice, 2);
    assert.equal((await lancia(gen, ['--firma', '3', '--lavoro', 'lancio-accesa', '--scade', DOMANI])).codice, 2, 'la firma senza la frase di Nicola non vale');
    assert.equal((await lancia(gen, ['--firma', '3', '--scade', DOMANI, '--nota', 'Nicola alle 9: «sì»'])).codice, 2, 'la firma senza lavoro non vale');
    assert.equal((await lancia(gen, ['--firma', '3', '--lavoro', 'lancio-accesa', '--nota', 'Nicola alle 9: «sì»'])).codice, 2, 'la firma senza scadenza non vale');
    for (const scade of [fra(-1), fra(24 * 8), '2026-12-06', 'domani']) assert.equal((await firma(gen, { scade })).codice, 2, `--scade ${scade}`);
    assert.equal(existsSync(join(gen, 'registro-spese.jsonl')), false);
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 2, s.uscita);
    assert.match(s.uscita, /⚪/);
    for (const rotta of ['{"tipo":"noleggio", rotta', '{"quando":"2026-12-05 09:30","fase":"chiuso","credito_prima":50.3}', '{"tipo":"noleggio","fase":"chiuso","lancio":"x","quando":"2026-12-05 09:30","credito_prima":"50,30","credito_dopo":"49,10","costo":"1,20","esito":"riuscito"}']) {
      const g = copiaGeneratore(), c = preparaCorto(g);
      assert.equal((await firma(g)).codice, 0);
      appendFileSync(join(g, 'registro-spese.jsonl'), `${rotta}\n`);
      const r = await lancia(g, VIA(c, '1'));
      assert.equal(r.codice, 5, `${rotta}\n${r.uscita}`);
      assert.match(r.uscita, /righe che non si leggono/);
      assert.equal(noleggi(), 0);
      assert.equal((await lancia(g, ['--spese'])).codice, 2, 'il conto con una riga illeggibile non è misurato');
    }
  });

  test('leggiRegistro: soldi scritti come testo, righe senza tipo o di tipo sconosciuto sono illeggibili, mai saltate in silenzio', () => {
    const d = mkdtempSync(join(tmpdir(), 'freni-reg-')); RADICI.push(d);
    const f = join(d, 'r.jsonl');
    writeFileSync(f, [firmaRiga(), { tipo: 'lettura', quando: 'x', credito: '19,85' }, { quando: 'x', credito: 19 }, { tipo: 'spesa', quando: 'x' }, { tipo: 'firma', quando: 'x' },
      { tipo: 'noleggio', fase: 'chiuso', credito_prima: 50.3, credito_dopo: '49,10', costo: '1,20' }, { tipo: 'noleggio', fase: 'chiuso', credito_prima: 20, credito_dopo: null, costo: null }].map((x) => JSON.stringify(x)).join('\n') + '\n');
    const r = F.leggiRegistro(f);
    assert.deepEqual(r.illeggibili, [2, 3, 4, 5, 6], 'anche «49,10» nel credito dopo, con il credito prima giusto, è una riga illeggibile');
    assert.equal(r.righe.length, 2, 'una firma e un noleggio con il credito dopo non letto sono righe buone');
  });

  test('l\'uso della firma, una regola per volta: una prova corta e un lancio lungo, poi basta; il primo noleggio dopo la firma conta', () => {
    const c = (righe, corto = false) => F.controllaFirma(F.contaSpese(righe), { lavoro: 'lancio-accesa', corto }).join('\n');
    const f = firmaRiga();
    const ap = (lancio, corto) => ({ tipo: 'noleggio', fase: 'aperto', lancio, quando: '2026-12-05 10:00', lavoro: 'lancio-accesa', corto, credito_prima: 50 });
    const ch = (lancio, corto, esito = 'riuscito') => ({ tipo: 'noleggio', fase: 'chiuso', lancio, quando: '2026-12-05 10:30', lavoro: 'lancio-accesa', corto, credito_prima: 50, credito_dopo: 49.5, costo: 0.5, esito });
    assert.equal(c([f]), '');
    assert.equal(c([f, ap('a', true), ch('a', true)]), '', 'dopo la prova corta riuscita il lancio lungo può partire');
    assert.match(c([f, ap('a', true), ch('a', true)], true), /vale per UNA prova corta/);
    assert.match(c([f, ap('b', false), ch('b', false)]), /già stata usata dal lancio lungo/);
    assert.match(c([f, ap('b', false)]), /già stata usata dal lancio lungo/, 'anche mentre il lancio lungo gira');
    assert.match(c([f, ap('a', true)]), /non ha la riga di chiusura/, 'il primo noleggio dopo la firma, ucciso, conta');
    assert.match(c([f, ap('a', true), ch('a', true, 'fallito')]), /è fallito/);
    assert.equal(c([f, ap('a', true), ch('a', true, 'fallito'), firmaRiga({ quando: '2026-12-05 11:00' })]), '', 'una firma nuova dopo il fallito');
    const noCorto = { tipo: 'noleggio', fase: 'chiuso', lancio: 'z', quando: '2026-12-05 10:30', credito_prima: 50, credito_dopo: 49, costo: 1, esito: 'riuscito' };
    assert.match(c([f, noCorto]), /già stata usata dal lancio lungo/, 'un noleggio che non dice «corto» conta come lungo');
  });

  test('il conto: la catena del credito, una ricarica la rende non misurabile, il margine per gli addebiti tardivi', () => {
    const f = firmaRiga({ tetto_totale: 4 });
    const n = (prima, dopo) => ({ tipo: 'noleggio', fase: 'chiuso', lancio: `l${prima}`, quando: '2026-12-05 10:30', credito_prima: prima, credito_dopo: dopo, costo: dopo === null ? null : prima - dopo, esito: 'riuscito', corto: true });
    const k = F.contaSpese([f, n(22.6528, 22.559), n(22.559, 22.44)], { creditoAdesso: 22.40 });
    assert.ok(Math.abs(k.sessione.speso - 0.2528) < 1e-9, `catena ${k.sessione.speso}`);
    assert.ok(Math.abs(k.resta - (4 - 0.2528 - 0.05)) < 1e-9);
    const ric = F.contaSpese([f, n(50, 59)], { creditoAdesso: 59 });
    assert.equal(ric.ricarica, true);
    assert.equal(ric.sessione.speso, 0, 'una salita non è una spesa negativa');
    const fr = F.freniDiSpesa({ registro: { righe: [f, n(50, 59)], illeggibili: [] }, creditoAdesso: 59, tetto: 1, L: { clip: [{}], immagini: [] }, minVramGb: 31 });
    assert.match(fr.motivi.join('\n'), /il credito è salito nella sessione/);
    assert.equal(F.MARGINE_TARDIVO, 0.05);
  });

  test('una ricarica a macchine spente fra la prova corta e il lancio lungo ferma e chiede --nuova-sessione; con la firma nuova la prova corta resta nel conto (D1, R1)', async () => {
    // il caso del secondo collaudo (n7): firma da 4 $, prova corta da 0,70 $, poi Nicola ricarica 10 $ con nessuna macchina accesa.
    // Il terzo collaudo (R1) ha mostrato che far ripartire il conto qui lascia sforare: nel buco fra due noleggi può cadere una spesa che
    // il registro non vede, e la ricarica la copre. Quindi si ferma, come ogni salita del credito.
    const gen = copiaGeneratore(), corto = preparaCorto(gen), lungo = preparaLungo(gen);
    assert.equal((await firma(gen, { dollari: '4' })).codice, 0);
    S = nuovo({ credito: 30, costo: 0.7 });
    assert.equal((await lancia(gen, VIA(corto, '1'))).codice, 0);
    S.credito += 10;
    riparti({ costo: 2.75 });
    const r1 = await lancia(gen, VIA(lungo, '3', ['--min-vram', '31']));
    assert.equal(r1.codice, 5, r1.uscita);
    assert.equal(noleggi(), 0);
    assert.equal(motivi(r1.uscita), 1, r1.uscita);
    assert.match(r1.uscita, /il credito è salito nella sessione \(\+10\.00 \$.*Serve una firma nuova di Nicola con --nuova-sessione/);
    assert.equal((await firma(gen, { dollari: '4', nota: 'Nicola alle 01:00: «ho ricaricato, riparti con 4 $»', extra: ['--nuova-sessione'] })).codice, 0);
    // la sessione nuova non toglie la prova corta dal conto: 0,70 + 3,30 + 0,05 = 4,05 > 4
    const r2 = await lancia(gen, VIA(lungo, '3.3', ['--min-vram', '31']));
    assert.equal(r2.codice, 5, r2.uscita);
    assert.equal(noleggi(), 0);
    assert.equal(motivi(r2.uscita), 1, r2.uscita);
    assert.match(r2.uscita, /speso finora 0\.00 \$ .*\+ 0\.70 \$ della prova corta del .*fatta prima di questa sessione .*= 4\.05 \$: oltre la firma di 4\.00 \$\. Puoi lanciare con --tetto 3\.25 /);
    const r3 = await lancia(gen, VIA(lungo, '3.25', ['--min-vram', '31']));
    assert.equal(r3.codice, 0, r3.uscita);
    assert.equal(noleggi(), 1);
    assert.match(r3.uscita, /Freni di spesa: via libera .*impegnato sulla firma 0\.70 \$ \(speso nella sessione 0\.00 \$ dal credito, 0\.70 \$ della prova corta di prima della sessione\)/);
    assert.match(r3.uscita, /SPESA DELLA SESSIONE, DAL CREDITO: 2\.75 \$/);
    assert.match(r3.uscita, /Più la prova corta del .*0\.70 \$ dal credito/);
    assert.match(r3.uscita, /Restano 0\.50 \$ della firma da 4\.00 \$/, '4 − 0,70 − 2,75 − 0,05 di margine');
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 0, s.uscita);
  });

  test('ogni salita del credito ferma: durante un noleggio, fra due noleggi a macchine spente, senza sapere com\'era; anche sotto 1 $ (D1, R1-R3, N4)', () => {
    const f = firmaRiga({ tetto_totale: 4 });
    const ap = (lancio, prima) => ({ tipo: 'noleggio', fase: 'aperto', lancio, quando: '2026-12-05 10:00', lavoro: 'lancio-accesa', corto: true, credito_prima: prima });
    const ch = (lancio, prima, dopo, o = {}) => ({ tipo: 'noleggio', fase: 'chiuso', lancio, quando: '2026-12-05 10:30', lavoro: 'lancio-accesa', corto: true, credito_prima: prima, credito_dopo: dopo, costo: Math.max(0, prima - dopo), esito: 'riuscito', uscita: 0, ...o });
    const ferma = (righe, o, cosa) => { const k = F.contaSpese(righe, o); assert.equal(k.ricarica, true, cosa); return k; };
    // R1: fra due noleggi chiusi e spenti, una ricarica può coprire una spesa che il registro non vede
    ferma([f, ap('a', 12), ch('a', 12, 11.3), ap('b', 21.3), ch('b', 21.3, 18.55)], {}, 'fra due noleggi, a macchine spente');
    ferma([f, ap('a', 12), ch('a', 12, 11.3)], { creditoAdesso: 21.3 }, 'con la lettura di adesso');
    // R3: una riga «chiuso» scritta a mano, senza «uscita», non vale come «macchine spente»
    const { uscita, ...senzaUscita } = ch('a', 12, 10.5);
    ferma([f, ap('a', 12), senzaUscita], { creditoAdesso: 20 }, 'dopo una chiusura scritta a mano');
    ferma([f, ap('a', 12), ch('a', 12, 11.3, { uscita: 4 })], { creditoAdesso: 21.3 }, 'dopo una macchina rimasta accesa');
    ferma([f, ap('a', 12), ch('a', 12, 11.3), ap('b', 11.3)], { creditoAdesso: 21.3 }, 'dopo un «aperto» mai chiuso');
    ferma([f, { tipo: 'lettura', quando: '2026-12-05 09:30', credito: 12 }], { creditoAdesso: 21.3 }, 'senza sapere com\'era prima');
    ferma([f, ch('a', 12, 11.3), ch('b', 11.3, 11.8)], {}, 'dentro un noleggio ricostruito senza «aperto»');
    // N4: una ricarica piccola, 0,50 $, si vede e ferma, durante il noleggio e fra due noleggi
    const piccola = ferma([f, ap('a', 12), ch('a', 12, 12.5)], {}, '0,50 $ durante il noleggio');
    assert.ok(Math.abs(piccola.sessione.ricariche[0].piu - 0.5) < 1e-9);
    assert.equal(piccola.sessione.speso, 0, 'una salita non è una spesa negativa');
    ferma([f, ap('a', 12), ch('a', 12, 11.3)], { creditoAdesso: 11.8 }, '0,50 $ fra due noleggi');
    // sotto il centesimo è rumore
    const rumore = F.contaSpese([f, ap('a', 12), ch('a', 12, 11.3)], { creditoAdesso: 11.305 });
    assert.deepEqual([rumore.ricarica, rumore.sessione.ricariche.length], [false, 0]);
    // la ricarica ferma i lanci, prova corta o lungo che sia
    const fr = F.freniDiSpesa({ registro: { righe: [f, ap('a', 12), ch('a', 12, 11.3)], illeggibili: [] }, creditoAdesso: 21.3, tetto: 1, L: { clip: [{}], immagini: [] }, minVramGb: 31 });
    assert.match(fr.motivi.join('\n'), /il credito è salito nella sessione \(\+10\.00 \$.*--nuova-sessione/);
  });

  test('la firma copre tutto il tentativo: la prova corta fatta prima di una sessione nuova conta, una volta sola (D1)', () => {
    const f1 = firmaRiga({ tetto_totale: 4, quando: '2026-12-05 09:00' });
    const corta = { tipo: 'noleggio', fase: 'chiuso', lancio: 'pc', quando: '2026-12-05 10:30', lavoro: 'lancio-accesa-corta', corto: true, tetto: 1, credito_prima: 12, credito_dopo: 11.3, costo: 0.7, esito: 'riuscito', uscita: 0, prova_corta_ok: true };
    const f2 = firmaRiga({ tetto_totale: 4, quando: '2026-12-05 11:00', da: '2026-12-05 11:00', nuova_sessione: true });
    const lungo = { tipo: 'noleggio', fase: 'chiuso', lancio: 'L', quando: '2026-12-05 12:00', lavoro: 'lancio-accesa', corto: false, tetto: 3, credito_prima: 11.3, credito_dopo: 8.3, costo: 3, esito: 'riuscito', uscita: 0, prova_lancio: 'pc' };
    const vicino = (x, y, cosa) => assert.ok(Math.abs(x - y) < 1e-9, `${cosa}: ${x} invece di ${y}`);
    const k = F.contaSpese([f1, corta, f2], { provaLancio: 'pc' });
    assert.deepEqual(k.provaFuori.map((p) => [p.lancio, p.costo, p.misurato]), [['pc', 0.7, true]]);
    vicino(k.impegnato, 0.7, 'prima del lancio lungo'); vicino(k.resta, 3.25, 'resta');
    const freni = (righe, tetto, o = {}) => F.freniDiSpesa({ registro: { righe, illeggibili: [] }, creditoAdesso: 11.3, tetto, L: { clip: [{}, {}, {}], immagini: [] }, prova: { lancio: 'pc' }, minVramGb: 31, ...o }).motivi.join('\n');
    assert.match(freni([f1, corta, f2], 3.3), /0\.70 \$ della prova corta del 2026-12-05 10:30, fatta prima di questa sessione .*= 4\.05 \$: oltre la firma di 4\.00 \$/);
    assert.doesNotMatch(freni([f1, corta, f2], 3.25), /oltre la firma/, '0,70 + 3,25 + 0,05 = 4 sta nella firma');
    // dopo il lancio lungo la sua riga dice quale prova l'ha sbloccato: il conto la tiene anche senza provaLancio
    const dopo = F.contaSpese([f1, corta, f2, lungo]);
    vicino(dopo.impegnato, 3.7, 'dopo il lancio lungo'); vicino(dopo.resta, 0.25, 'resta');
    // un lancio lungo che spende più del suo tetto porta il tentativo sopra la firma: il conto lo dice, non scrive «Restano 0.00»
    const oltre = F.righeConto(F.contaSpese([f1, corta, f2, { ...lungo, credito_dopo: 7.85, costo: 3.45 }])).join('\n');
    assert.match(oltre, /OLTRE LA FIRMA: impegnati 4\.15 \$ su una firma da 4\.00 \$, 0\.15 \$ in più/);
    assert.doesNotMatch(oltre, /Restano/);
    // nella stessa sessione la prova è già nella catena: non si conta due volte
    const stessa = F.contaSpese([f1, corta, lungo], { provaLancio: 'pc' });
    assert.equal(stessa.provaFuori.length, 0);
    vicino(stessa.impegnato, 3.7, 'una volta sola');
    // il costo dal credito manca (il credito era salito): vale il suo tetto; senza tetto non si sa, e non si parte
    const salita = { ...corta, costo: null, credito_dopo: 12.5, credito_salito: true };
    vicino(F.contaSpese([f1, salita, f2], { provaLancio: 'pc' }).impegnato, 1, 'il tetto della prova');
    assert.match(freni([f1, { ...salita, tetto: undefined }, f2], 1), /non dice né il costo né il tetto/);
  });

  test('oltre la firma il conto lo scrive e --spese esce 2, non 0 (R4)', async () => {
    const gen = copiaGeneratore();
    const f = firmaRiga({ tetto_totale: 2.5 });
    const n = (lancio, prima, dopo) => ({ tipo: 'noleggio', fase: 'chiuso', lancio, quando: '2026-12-05 10:30', lavoro: 'lancio-accesa', corto: lancio === 'c', tetto: 1.7, credito_prima: prima, credito_dopo: dopo, costo: Math.round((prima - dopo) * 1e4) / 1e4, esito: 'riuscito', uscita: 0 });
    scriviRegistro(gen, [f, n('c', 30, 29.3), n('l', 29.3, 27.1)]); // 0,70 + 2,20 = 2,90 su 2,50: il lungo ha speso oltre il suo tetto
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 2, s.uscita);
    assert.match(s.uscita, /OLTRE LA FIRMA: impegnati 2\.90 \$ su una firma da 2\.50 \$, 0\.40 \$ in più/);
    assert.doesNotMatch(s.uscita, /Restano/);
    assert.equal(F.contaSpese([f, n('c', 30, 29.3), n('l', 29.3, 27.1)]).oltre, true);
    assert.equal(F.contaSpese([f, n('c', 30, 29.3), n('l', 29.3, 27.85)]).oltre, false, '2,15 su 2,50 non è oltre');
  });

  test('un lancio in cui vast.ai non dà nessuna macchina non consuma la firma (D3)', () => {
    const c = (righe, corto = false) => F.controllaFirma(F.contaSpese(righe), { lavoro: 'lancio-accesa', corto }).join('\n');
    const f = firmaRiga();
    const ap = (lancio, corto) => ({ tipo: 'noleggio', fase: 'aperto', lancio, quando: '2026-12-05 10:00', lavoro: 'lancio-accesa', corto, credito_prima: 50 });
    const vuoto = (lancio, corto) => ({ tipo: 'noleggio', fase: 'chiuso', lancio, quando: '2026-12-05 10:01', lavoro: 'lancio-accesa', corto, credito_prima: 50, credito_dopo: 50, costo: 0, stima: 0, esito: 'senza_noleggio', causa: 'nessuna macchina noleggiata' });
    assert.equal(c([f, ap('v', true), vuoto('v', true)], true), '', 'la prova corta si può ritentare con la stessa firma');
    assert.equal(c([f, ap('v', false), vuoto('v', false)]), '', 'il lancio lungo pure');
    assert.match(c([f, ap('v', false), vuoto('v', false), ap('b', false)]), /già stata usata dal lancio lungo/, 'un lancio lungo con la macchina, sì');
  });

  test('la firma vale per il suo lavoro e basta: non per un nome che lo allunga, e il «-corta» si toglie una volta sola (N17, D5)', async () => {
    const k = F.contaSpese([firmaRiga()]);
    assert.match(F.controllaFirma(k, { lavoro: 'lancio-accesa-natale', corto: false }).join('\n'), /vale per il lavoro «lancio-accesa», questo è «lancio-accesa-natale»/);
    assert.equal(F.controllaFirma(k, { lavoro: 'lancio-accesa', corto: false }).join('\n'), '');
    assert.equal(F.lavoroDi({ id: 'lancio-accesa-corta', prova_corta: true, prova_corta_di: 'lancio-accesa' }), 'lancio-accesa');
    assert.equal(F.lavoroDi({ id: 'lancio-accesa-corta-corta', prova_corta: true, prova_corta_di: 'lancio-accesa-corta' }), 'lancio-accesa-corta');
    assert.equal(F.lavoroDi({ id: 'x-corta', prova_corta: true }), 'x');
    assert.equal(F.lavoroDi({ id: 'altro-lavoro-corta' }), 'altro-lavoro-corta', 'un piano lungo che si chiama «-corta» resta com\'è');
    // il caso del secondo collaudo (S1-corta): un altro piano, con id «lancio-accesa-corta», e la firma di «lancio-accesa»
    const gen = copiaGeneratore();
    const p = JSON.parse(readFileSync(join(gen, PIANO), 'utf8'));
    p.id = 'lancio-accesa-corta';
    writeFileSync(join(gen, 'piani', 'altro.json'), JSON.stringify(p));
    const c = prepara(gen, 'altro-corta', ['--tetto', '1', '--prova-corta', 'portico'], 'piani/altro.json');
    assert.equal((await firma(gen)).codice, 0);
    const r = await lancia(gen, VIA(c, '1'));
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r.uscita, /vale per il lavoro «lancio-accesa», questo è «lancio-accesa-corta»/);
    // --firma scrive l'id come lo scrive chi firma; dalla cartella lo ricava lavoroDi
    const fr = await firma(gen, { lavoro: 'lancio-accesa-corta', nota: 'Nicola alle 23:00: «quello natalizio»' });
    assert.match(fr.uscita, /per il lavoro «lancio-accesa-corta»/);
    assert.equal((await firma(gen, { lavoro: c, nota: 'Nicola alle 23:01: «quello natalizio, dalla cartella»' })).codice, 0);
    assert.deepEqual(registro(gen).filter((x) => x.tipo === 'firma').map((x) => x.lavoro), ['lancio-accesa', 'lancio-accesa-corta', 'lancio-accesa-corta']);
    const r2 = await lancia(gen, VIA(c, '1'));
    assert.equal(r2.codice, 0, r2.uscita);
  });

  test('il registro vero: le righe ricostruite dai log del 5/12 danno 2,80 $ dal credito e 2,61 $ di voci, e la loro firma non vale per lanciare', async () => {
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
    const gen = copiaGeneratore(), corto = preparaCorto(gen);
    scriviRegistro(gen, vero); // solo la storia: le righe nuove di domani non cambiano questa prova
    const s = await lancia(gen, ['--spese']);
    assert.equal(s.codice, 0, s.uscita);
    assert.match(s.uscita, /SPESA DELLA SESSIONE, DAL CREDITO: 2\.80 \$/);
    assert.match(s.uscita, /Somma delle voci [^\n]*: 2\.61 \$/);
    assert.match(s.uscita, /Restano 1\.14 \$ della firma da 4\.00 \$/, '4 − 2,8049 − 0,05 di margine');
    S = nuovo({ credito: 19.8479 });
    const r = await lancia(gen, [corto, '--tetto', '1', '--credito-minimo', '18', '--via']);
    assert.equal(r.codice, 5, r.uscita);
    assert.equal(noleggi(), 0);
    assert.match(r.uscita, /non dice per quale lavoro vale/, 'la firma da 4 $ del 5/12 non è un portafoglio aperto per un lavoro nuovo');
  });
});
