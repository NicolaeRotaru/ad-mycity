// Porta un lavoro del generatore (lavori/<id>/lavoro.json) su una scheda vera noleggiata su vast.ai, e la spegne.
//
// Uso (da questa cartella; nei contenitori cloud serve NODE_USE_ENV_PROXY=1):
//   node lancia.mjs lavori/lancio-accesa --tetto 3 --credito-minimo 19 [--max-prezzo 1] [--max-ore 8] [--min-vram N] [--min-ram N] [--min-disco N] [--via]
//   Senza --via: legge il credito, cerca le schede adatte, sceglie la migliore e stampa preventivo, scheda, prezzo VERO all'ora
//   e cosa caricherebbe. Non noleggia niente, non spende niente.
//   Con --via (🔴 spesa vera, serve la firma di Nicola e il tetto in dollari): noleggia, carica, lancia, segue, scarica, DISTRUGGE.
//
// Il noleggio è il codice già provato in produzione il 3-4/12 (creativi/studio-social/vast-genera.mjs, ramo ccr-bf9b3bc6-dbtg0t):
// stessa API, stesso ponte n8n «AD · Ponte vast.ai», stesso ponte.py sulla scheda (scheda/ponte.py, identico), stessa distruzione.
//
// Sicurezza dei soldi (tutte obbligatorie):
//  · --tetto in dollari: scheda + traffico; ci si ferma e si distrugge PRIMA di superarlo (margine: il minore fra 0,2 $ e un quarto del tetto).
//    Il tetto di lavoro.json (quello che sorveglia il guardiano sulla scheda) non può essere più alto di --tetto.
//  · --credito-minimo: sotto quel credito non si scende (si controlla prima e a ogni giro, col credito vero).
//  · --max-ore (di serie 8): massimo di ore di noleggio.
//  · un solo noleggio alla volta: se vast.ai mostra già una macchina, o c'è un altro lancia.mjs, non parte.
//  · sulla scheda NON va nessuna chiave nostra: solo il segreto del percorso del ponte (nuovo a ogni noleggio).
//    CONTAINER_ID e CONTAINER_API_KEY li mette vast.ai da solo nell'istanza (chiave che può solo fermare QUELLA istanza):
//    se sulla scheda non ci fossero, scheda/lancio.sh lancia con SPEGNIMENTO_A_MANO=si, perché a distruggere è questo programma.
//  · la macchina si distrugge SEMPRE: a fine lavoro, con errore, con Ctrl-C/SIGTERM, a tetto o tempo finito; poi si controlla
//    con l'API che non ne resti nessuna e si stampa il credito prima e dopo.
//
// Per le prove (test/lancia.test.mjs): VAST_API, PONTE_URL, LANCIA_SONDA_MS, LANCIA_PAUSA_MS, LANCIA_TEMPO_X (moltiplica il tempo
// trascorso nel conto dei soldi). In produzione non si toccano.
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, renameSync, readdirSync, statSync, openSync, closeSync } from 'node:fs';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { controllaMinuti, controllaPrezzoOra, TETTO_MASSIMO } from './lib/conto.mjs';

const DIR = dirname(fileURLToPath(import.meta.url));
const ENV = process.env;
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const ha = (k) => argv.includes('--' + k);
const num = (k, d) => { const v = arg(k, undefined); return v === undefined ? d : Number(String(v).replace(',', '.')); };

const VIA = ha('via');
const TETTO = num('tetto', NaN);
const CREDITO_MIN = num('credito-minimo', NaN);
const MAX_PREZZO = num('max-prezzo', 1);
const MAX_ORE = num('max-ore', 8);
const VAST = ENV.VAST_API || 'https://console.vast.ai/api/v0';
const VAST_V1 = VAST.replace('/api/v0', '/api/v1');
const PONTE = ENV.PONTE_URL || 'https://n8n-shdy.sliplane.app/webhook/vast-ponte-335bdc829bd5d8d43ed6cde9';
const SONDA_MS = Number(ENV.LANCIA_SONDA_MS || 30000);
const PAUSA_X = Number(ENV.LANCIA_PAUSA_MS ?? 1000) / 1000; // 1 = tempi veri; nelle prove 0,001
const TEMPO_X = Number(ENV.LANCIA_TEMPO_X || 1);
const IMMAGINE = 'pytorch/pytorch:2.7.1-cuda12.8-cudnn9-runtime'; // CUDA 12.8: serve alle RTX 5090 (Blackwell)
const PORTA = 8080;
const ETICHETTA = 'mycity-generatore';
const GB_EXTRA = 4; // ComfyUI, pip, git: traffico oltre ai modelli
const ora = () => new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' });
const log = (...m) => console.log(`[${ora()}]`, ...m);
const dorme = (ms) => new Promise((r) => setTimeout(r, ms * PAUSA_X));
const dormeVero = (ms) => new Promise((r) => setTimeout(r, ms));
const fermo = (msg, codice = 2) => { console.error(`❌ ${msg}`); process.exit(codice); };

// ---------- 0. gli argomenti e il lavoro ----------
const cartella = argv[0] && !argv[0].startsWith('--') ? resolve(argv[0]) : null;
if (!cartella || !existsSync(join(cartella, 'lavoro.json'))) fermo('Uso: node lancia.mjs lavori/<id> --tetto <dollari> --credito-minimo <dollari> [--max-prezzo 1] [--via]\n   (la cartella deve avere lavoro.json: la scrive «genera.mjs prepara»)');
const L = JSON.parse(readFileSync(join(cartella, 'lavoro.json'), 'utf8'));
if (!Number.isFinite(TETTO) || TETTO <= 0 || TETTO > TETTO_MASSIMO) fermo(`manca --tetto (dollari, oltre 0 e fino a ${TETTO_MASSIMO}): nessuna scheda si accende senza un tetto firmato da Nicola`);
if (VIA && (!Number.isFinite(CREDITO_MIN) || CREDITO_MIN <= 0)) fermo('manca --credito-minimo (dollari): con --via serve il credito sotto cui non si scende');
if (!(MAX_PREZZO > 0) || !(MAX_ORE > 0)) fermo('--max-prezzo e --max-ore devono essere numeri positivi');
if (!(L.tetto > 0) || L.tetto > TETTO) fermo(`il tetto di lavoro.json (${L.tetto} $) è più alto di --tetto (${TETTO} $): il guardiano sulla scheda lavorerebbe oltre quello che hai firmato. Ripara il lavoro con «genera.mjs prepara … --tetto ${TETTO}» o alza --tetto con la firma di Nicola.`);
const PREV = L.preventivo || {};
if (!(PREV.minuti > 0) || !(PREV.minutiEsegui > 0)) fermo('lavoro.json non ha un preventivo con i minuti: ripreparalo con genera.mjs prepara');
const GB_MODELLI = (L.modelli?.gb ?? 0) + GB_EXTRA;
const piuGrosso = Math.max(0, ...(L.modelli?.fissi || []).map((m) => m.gb || 0));
// requisiti: memoria video = il modello più grosso con un margine (e non meno di 24 GB: la RTX 5090 ha 32), disco = modelli + sistema
const MIN_VRAM = num('min-vram', Math.max(24, Math.ceil(piuGrosso * 1.4)));
const MIN_DISCO = num('min-disco', Math.ceil(GB_MODELLI * 1.15 + 20));
const MIN_RAM = num('min-ram', 48);

// ---------- 1. vast.ai (stesso codice provato di vast-genera.mjs) ----------
async function vast(metodo, percorso, corpo) {
  const r = await fetch(percorso.startsWith('http') ? percorso : VAST + percorso, {
    method: metodo, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer il-proxy-mette-quella-vera' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { testo: t.slice(0, 300) }; }
  if (!r.ok) throw new Error(`vast ${metodo} ${percorso.slice(0, 60)}: ${r.status} ${t.slice(0, 300)}`);
  return j;
}
const credito = async () => (await vast('GET', '/users/current/')).credit;
const FILE_SCARTATE = join(DIR, 'schede-scartate.json');
const leggiScartate = () => { try { return JSON.parse(readFileSync(FILE_SCARTATE, 'utf8')); } catch { return {}; } };
function segnaScartata(o, motivo) {
  const x = leggiScartate();
  x[o.machine_id] = { gpu: o.gpu_name, luogo: o.geolocation, motivo: String(motivo).slice(0, 200), quando: ora() };
  writeFileSync(FILE_SCARTATE, JSON.stringify(x, null, 1));
}
async function offerte() {
  const q = {
    gpu_ram: { gte: MIN_VRAM * 1000 }, num_gpus: { eq: 1 }, rentable: { eq: true }, rented: { eq: false }, reliability2: { gte: 0.98 },
    // inet_down ≥ 1000: i modelli sono ~74 GB, con meno di 1 Gbit/s il download costa più del lavoro
    direct_port_count: { gte: 1 }, inet_down: { gte: 1000 }, disk_space: { gte: MIN_DISCO }, cpu_ram: { gte: MIN_RAM * 1000 },
    cuda_max_good: { gte: 12.8 }, dph_total: { lte: MAX_PREZZO }, type: 'on-demand', order: [['dph_total', 'asc']],
  };
  const j = await vast('GET', `/bundles/?q=${encodeURIComponent(JSON.stringify(q))}`);
  const scartate = leggiScartate();
  // niente host in Cina, Hong Kong e Russia (Hugging Face lento o bloccato); le GB10 hanno un processore ARM e le CMP sono da mining
  return (j.offers || []).filter((o) => !/\b(CN|HK|RU)\b/.test(o.geolocation || '') && /RTX PRO|L40|A40|A6000|6000Ada|5880Ada|A100|H100|RTX 3090|RTX 4090|RTX 5090|RTX A5000|RTX 4080/.test(o.gpu_name || '') && !/CMP/.test(o.gpu_name || '') && !scartate[o.machine_id]);
}
// velocità rispetto alla RTX 5090 su cui il preventivo del lavoro è fatto (STIME, non misure)
const VELOCITA = [[/H100/, 1.3], [/RTX 5090/, 1], [/RTX PRO 6000/, 1], [/6000Ada|L40S/, 0.85], [/RTX 4090/, 0.8], [/A100/, 0.8], [/RTX PRO 5000|5880Ada|L40\b/, 0.75], [/A40|A6000/, 0.45]];
const velocita = (o) => (VELOCITA.find(([r]) => r.test(o.gpu_name || '')) || [null, 0.5])[1];
const costoGb = (o) => (o.inet_down_cost || 0) * GB_MODELLI;
// costo atteso su QUESTA scheda, col suo prezzo vero (dph_total dell'offerta) e il suo traffico
function stima(o) {
  const minuti = PREV.minuti / velocita(o);
  const costoOre = (minuti / 60) * o.dph_total;
  const traffico = costoGb(o);
  return { minuti, minutiEsegui: PREV.minutiEsegui / velocita(o), costoOre, traffico, totale: costoOre + traffico };
}
const dollari = (x) => `${x.toFixed(2)} $`;

// ---------- 2. cosa si carica sulla scheda ----------
const PACCO = ['lavoro.json', 'scheda', 'giudice', 'ingressi'];
function preparaPacco() {
  const dentro = PACCO.filter((n) => existsSync(join(cartella, n)));
  for (const n of ['scheda', 'giudice']) if (!dentro.includes(n)) fermo(`nella cartella del lavoro manca ${n}/ (la scrive «genera.mjs prepara»)`);
  const tgz = execFileSync('tar', ['-czf', '-', '-C', cartella, '--exclude=__pycache__', '--exclude=*.pyc', '--exclude=esito.json', '--exclude=uscite', ...dentro], { maxBuffer: 1 << 30 });
  const elenco = execFileSync('tar', ['-tzvf', '-'], { input: tgz, encoding: 'utf8' }).trim().split('\n');
  // nessun segreto sulla scheda: si cerca nei file di testo del pacco e dei file che si caricano a parte
  const sospetto = /(sk-[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]{25,}\.[A-Za-z0-9_-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY|(api[_-]?key|secret|token|password)\s*[:=]\s*['"][A-Za-z0-9_\-+/=]{16,}['"])/i;
  const testo = execFileSync('tar', ['-xzOf', '-', '--wildcards', '--exclude=*.png', '--exclude=*.jpg', '--exclude=*.jpeg', '--exclude=*.mp4', '--exclude=*.webp'], { input: tgz, encoding: 'latin1', maxBuffer: 1 << 30 });
  const m = testo.match(sospetto);
  if (m) fermo(`il pacco da caricare sulla scheda contiene qualcosa che somiglia a una chiave («${m[0].slice(0, 12)}…»): non lo carico. Toglila e riprova.`);
  return { tgz, elenco };
}
const lettura = (p) => readFileSync(join(DIR, 'scheda', p));
function avviaSh(prezzo) {
  // il prezzo è quello VERO dell'istanza noleggiata, mai una stima; controllato qui prima di scriverlo
  const errore = controllaPrezzoOra(prezzo);
  if (errore) throw new Error(errore);
  return Buffer.from(`#!/bin/bash\nexport PREZZO_ORA=${prezzo}\nexport LAVORO_ID=${String(L.id).replace(/[^\w.-]/g, '_')}\n${lettura('lancio.sh').toString('utf8')}`);
}
const onstartDi = (S) => {
  const pontePy = gzipSync(lettura('ponte.py')).toString('base64');
  return `mkdir -p /work && echo '${pontePy}' | base64 -d | gunzip > /work/ponte.py && cd /work && PONTE_SEGRETO=${S} nohup python3 ponte.py ${PORTA} > /work/ponte.log 2>&1 &`;
};
const LIMITE_ONSTART = 4000;

// ---------- 3. preventivo e scelta della scheda (vale anche senza --via) ----------
const prima = await credito();
log(`Credito vast.ai prima: ${dollari(prima)} (tetto di questo lavoro: ${TETTO} $${Number.isFinite(CREDITO_MIN) ? `, credito minimo ${CREDITO_MIN} $` : ', credito minimo NON dato: con --via è obbligatorio'})`);
log(`Lavoro «${L.id}»: tetto scritto ${L.tetto} $, preventivo del lavoro ${PREV.totale} $ in ~${PREV.minuti} min (a ${L.scheda?.prezzoOra} $/h, traffico ${L.scheda?.prezzoGb} $/GB: scheda tipo RTX 5090).`);
log(`Cerco: ${MIN_VRAM}+ GB di memoria video, ${MIN_DISCO}+ GB di disco, ${MIN_RAM}+ GB di RAM, affidabilità ≥ 0,98, ≤ ${MAX_PREZZO} $/h, modelli da scaricare ~${GB_MODELLI.toFixed(0)} GB.`);
let lista = await offerte();
const adatte = [];
const saltate = [];
for (const o of lista) {
  const s = stima(o);
  const ora_ = controllaPrezzoOra(o.dph_total);
  const minuti = controllaMinuti({ minutiEsegui: s.minutiEsegui, costoTraffico: s.traffico }, TETTO, o.dph_total);
  if (ora_) saltate.push(`${o.id}: ${ora_}`);
  else if (s.totale > TETTO) saltate.push(`${o.id}: costerebbe ${dollari(s.totale)}, oltre il tetto`);
  else if (minuti) saltate.push(`${o.id}: ${minuti}`);
  else adatte.push({ o, s });
}
adatte.sort((a, b) => a.s.totale - b.s.totale);
log(`Schede trovate: ${lista.length}; adatte dentro il tetto: ${adatte.length}${saltate.length ? ` (scartate ${saltate.length}, per esempio: ${saltate[0]})` : ''}.`);
if (!adatte.length) { console.error('❌ Nessuna scheda adatta sotto il prezzo massimo e dentro il tetto.'); process.exit(1); }
const sc = adatte[0].o, st = adatte[0].s;
log(`SCHEDA SCELTA: ${sc.gpu_name} (${(sc.gpu_ram / 1000).toFixed(0)} GB), offerta ${sc.id}, macchina ${sc.machine_id}, ${sc.geolocation}, affidabilità ${Number(sc.reliability2).toFixed(3)}.`);
log(`PREZZO ALL'ORA: ${sc.dph_total.toFixed(3)} $/h (prezzo vero dell'offerta) + traffico ${(sc.inet_down_cost || 0).toFixed(4)} $/GB.`);
log(`PREVENTIVO su questa scheda: ~${Math.round(st.minuti)} min · scheda ${dollari(st.costoOre)} + traffico ${dollari(st.traffico)} (~${GB_MODELLI.toFixed(0)} GB) = circa ${dollari(st.totale)} su un tetto di ${TETTO} $. È una stima: i secondi per pezzo non sono ancora misurati su questa catena.`);
if (adatte[1]) log(`Seconda scelta: ${adatte[1].o.gpu_name} a ${adatte[1].o.dph_total.toFixed(3)} $/h, circa ${dollari(adatte[1].s.totale)}.`);
const { tgz, elenco } = preparaPacco();
const S0 = randomBytes(16).toString('hex');
const lunghezzaOnstart = onstartDi(S0).length;
if (lunghezzaOnstart > LIMITE_ONSTART) fermo(`l'onstart (${lunghezzaOnstart} caratteri) è più lungo del limite prudente (${LIMITE_ONSTART}): ponte.py è troppo grande`);
log(`Caricherebbe: pacco.tgz (${(tgz.length / 1e6).toFixed(2)} MB, ${elenco.length} voci: ${PACCO.join(', ')}), avvia.sh (scheda/lancio.sh con il prezzo vero), sonda.py. Il ponte ponte.py parte dall'onstart (${lunghezzaOnstart} caratteri su ${LIMITE_ONSTART}). Sulla scheda NESSUNA chiave nostra.`);
const creditoDopoStima = prima - st.totale;
if (Number.isFinite(CREDITO_MIN) && creditoDopoStima < CREDITO_MIN) {
  console.error(`❌ Non parte: il credito ${dollari(prima)} meno la stima ${dollari(st.totale)} scenderebbe sotto il minimo (${CREDITO_MIN} $).`);
  process.exit(1);
}
if (!VIA) { log('Solo preventivo: niente noleggiato, niente speso. Per noleggiare aggiungi --via (🔴 spesa vera: serve la firma di Nicola).'); process.exit(0); }

// ---------- 4. il noleggio vero ----------
// un solo noleggio alla volta: nessuna macchina già accesa su vast.ai, nessun altro lancia.mjs su questo lavoro
const elencoMacchine = async () => (await vast('GET', `${VAST_V1}/instances/`)).instances || [];
const gia = await elencoMacchine();
if (gia.length) fermo(`vast.ai mostra già ${gia.length} macchina/e accesa/e (${gia.map((i) => i.id).join(', ')}): un solo noleggio alla volta. Non noleggio.`, 1);
const FILE_BLOCCO = join(cartella, '.lancia.blocco');
try { closeSync(openSync(FILE_BLOCCO, 'wx')); } catch { fermo(`c'è già un lancio su questo lavoro (${FILE_BLOCCO}): se è un resto di un lancio caduto e vast.ai non mostra macchine, spostalo e riprova.`, 1); }
writeFileSync(FILE_BLOCCO, String(process.pid));

let S = S0;
let id = null, base = '', distrutta = false, chiusa = false, interrotto = false;
let istanza = {}, prezzoVero = sc.dph_total, costoGbVero = sc.inet_down_cost || 0, costoUpVero = sc.inet_up_cost || 0, gbSu = 0;
let t0 = Date.now();
const secondiScorsi = () => ((Date.now() - t0) / 1000) * TEMPO_X;

async function distruggi(motivo) {
  if (!id || distrutta) return;
  distrutta = true;
  log(`Distruggo la macchina ${id} (${motivo})…`);
  for (let k = 1; k <= 5; k++) {
    try { await vast('DELETE', `/instances/${id}/`); log('Distrutta.'); return; } catch (e) { log(`tentativo ${k} fallito: ${e.message}`); await dorme(5000); }
  }
  log(`❌ NON RIESCO A DISTRUGGERE LA MACCHINA ${id}: toglila a mano da console.vast.ai.`);
}
// controllo finale: nessuna istanza deve restare; se restasse una con la nostra etichetta si distrugge
async function chiusura() {
  if (chiusa) return;
  chiusa = true;
  await dorme(10000);
  try {
    let rimaste = await elencoMacchine();
    if (rimaste.length) {
      log(`ATTENZIONE: restano ${rimaste.length} macchine: ${rimaste.map((i) => `${i.id} (${i.label || 'senza etichetta'})`).join(', ')}`);
      for (const i of rimaste.filter((x) => x.id === id || x.label === ETICHETTA)) { try { await vast('DELETE', `/instances/${i.id}/`); log(`distrutta anche ${i.id}`); } catch (e) { log(`non riesco a distruggere ${i.id}: ${e.message}`); } }
      await dorme(5000);
      rimaste = await elencoMacchine();
    }
    log(rimaste.length ? `ATTENZIONE: restano ${rimaste.length} macchine accese: ${rimaste.map((i) => i.id).join(', ')}. CONTROLLA console.vast.ai.` : 'Nessuna macchina rimasta accesa.');
    if (rimaste.length) process.exitCode = 4;
  } catch (e) { log('Elenco macchine non letto:', e.message); process.exitCode = 4; }
  const dopo = await credito().catch(() => NaN);
  log(`Credito dopo: ${Number.isFinite(dopo) ? dollari(dopo) : '?'} (prima ${dollari(prima)}, spesi ${Number.isFinite(dopo) ? dollari(prima - dopo) : '?'}; vast.ai addebita a scatti, ricontrolla fra qualche minuto). Tempo totale ${Math.round((Date.now() - t0) / 60000)} min.`);
  try { rmSync(FILE_BLOCCO, { force: true }); } catch { /* resta il blocco: lo si vede */ }
}
async function interrompi(nome, codice) {
  if (interrotto) return;
  interrotto = true;
  log(`${nome}: fermo tutto.`);
  await distruggi(nome === 'SIGINT' ? 'interrotto a mano (Ctrl-C)' : 'fermato (SIGTERM)');
  await chiusura();
  process.exit(codice);
}
process.on('SIGINT', () => interrompi('SIGINT', 130));
process.on('SIGTERM', () => interrompi('SIGTERM', 143));

// il ponte n8n: ogni chiamata si riprova fino a 3 volte (risposta vuota = errore, trappola del 3/12)
async function ponte(percorso, dati = null, binario = false) {
  for (let k = 1; ; k++) {
    try { return await ponteUna(percorso, dati, binario); } catch (e) { if (k >= 3 || distrutta) throw e; await dorme(k * 8000); }
  }
}
async function ponteUna(percorso, dati, binario) {
  const r = await fetch(PONTE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: `${base}/${S}/${percorso}`, dati }) });
  if (!r.ok) throw new Error(`ponte ${percorso}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (!buf.length) throw new Error(`ponte ${percorso}: risposta vuota (la scheda non risponde o il ponte è fallito)`);
  if (binario) return buf;
  const j = JSON.parse(buf.toString('utf8'));
  if (j.errore) throw new Error(`ponte ${percorso}: ${j.errore}`);
  return j;
}

// ---------- 5. scaricare quello che è pronto ----------
const presi = new Map(); // percorso sulla scheda → byte presi
function destinazione(p) { // p è relativo a /work/out
  if (p === 'lavoro/esito.json') return join(cartella, 'esito.json');
  if (p.startsWith('lavoro/uscite/')) return join(cartella, p.slice('lavoro/'.length));
  return join(cartella, 'log-scheda', basename(p));
}
async function prendi(p, byte) {
  if (presi.get(p) === byte && byte !== undefined) return;
  const dest = destinazione(p);
  const buf = await ponte(`file/${p}`, null, true);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, buf);
  gbSu += buf.length / 1e9;
  presi.set(p, byte ?? buf.length);
}
async function scarica(stato, { tutto = false, scadenzaMs = Infinity } = {}) {
  const adesso = Date.now() / 1000;
  const lista = (stato?.elenco || []).filter((f) => !f.p.includes('/archivio/') && (tutto || adesso - f.m > 20));
  for (const f of lista) {
    if (Date.now() > scadenzaMs) { log('tempo per lo scarico finito: mi fermo qui'); return; }
    try { await prendi(f.p, f.b); } catch (e) { log(`non riesco a scaricare ${f.p}: ${e.message}`); }
  }
  if (tutto) for (const p of ['lavoro/esito.json', 'esegui.log', 'avvia.log', 'registro.txt', 'comfy.log', 'guardiano.log', 'sonda.log']) {
    if (Date.now() > scadenzaMs) return;
    try { await prendi(p, undefined); } catch { /* non tutti i file ci sono sempre */ }
  }
}
function archiviaVecchi() {
  const marca = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  for (const n of ['esito.json', 'uscite']) {
    const p = join(cartella, n);
    if (existsSync(p) && (n === 'esito.json' || readdirSync(p).length)) renameSync(p, join(cartella, n === 'esito.json' ? `esito-prima-${marca}.json` : `uscite-prima-${marca}`)); // non si cancella: si archivia
  }
}

// ---------- 6. il giro ----------
let uscitaLavoro = null;
let ultimoStato = null;
try {
  archiviaVecchi();
  // le offerte economiche spariscono in pochi secondi: si prova la successiva, fino a 5
  for (const { o } of adatte.slice(0, 5)) {
    if (interrotto) break;
    try {
      const r = await vast('PUT', `/asks/${o.id}/`, {
        client_id: 'me', image: IMMAGINE, disk: MIN_DISCO, label: ETICHETTA, runtype: 'ssh_direc ssh_proxy',
        env: { [`-p ${PORTA}:${PORTA}`]: '1' }, onstart: onstartDi(S),
      });
      if (r.new_contract) { id = r.new_contract; costoGbVero = o.inet_down_cost || 0; costoUpVero = o.inet_up_cost || 0; prezzoVero = o.dph_total; break; }
    } catch (e) { if (!/no_such_ask|not available/.test(e.message)) throw e; log(`offerta ${o.id} già presa, provo la prossima`); }
  }
  if (!id) throw new Error('nessuna delle prime 5 offerte era ancora libera');
  t0 = Date.now();
  if (interrotto) throw new Error('interrotto durante il noleggio');
  log(`Noleggiata: macchina ${id}. Aspetto che si accenda…`);
  for (;;) {
    if (interrotto) throw new Error('interrotto');
    if (Date.now() - t0 > 25 * 60e3 / PAUSA_X) throw new Error('non si è accesa in 25 minuti');
    await dorme(15000);
    istanza = (await vast('GET', `/instances/${id}/`)).instances || {};
    const p = istanza.ports?.[`${PORTA}/tcp`]?.[0]?.HostPort;
    if (istanza.actual_status === 'running' && istanza.public_ipaddr && p) {
      base = `http://${String(istanza.public_ipaddr).trim()}:${p}`;
      try { const s0 = await ponte('stato'); if ('lanciato' in s0) break; } catch { /* il server non risponde ancora */ }
    }
    if (/^(error|exited)/.test(istanza.actual_status || '') || /^\s*error\b/i.test(istanza.status_msg || '')) throw new Error(`stato ${istanza.actual_status}: ${istanza.status_msg}`);
  }
  // il prezzo VERO è quello dell'istanza noleggiata (può differire dall'offerta: spazio, banda), mai una stima
  if (Number.isFinite(Number(istanza.dph_total)) && Number(istanza.dph_total) > 0) prezzoVero = Number(istanza.dph_total);
  costoGbVero = Number.isFinite(Number(istanza.inet_down_cost)) ? Number(istanza.inet_down_cost) : costoGbVero;
  log(`Accesa in ${Math.round((Date.now() - t0) / 1000)} s. PREZZO VERO: ${prezzoVero.toFixed(3)} $/h (offerta: ${sc.dph_total.toFixed(3)} $/h), traffico ${costoGbVero.toFixed(4)} $/GB.`);
  if (prezzoVero > MAX_PREZZO * 1.25) throw new Error(`il prezzo vero (${prezzoVero} $/h) supera di troppo il massimo (${MAX_PREZZO} $/h)`);
  const errPrezzo = controllaPrezzoOra(prezzoVero);
  if (errPrezzo) throw new Error(errPrezzo);
  const errMinuti = controllaMinuti({ minutiEsegui: PREV.minutiEsegui / velocita(sc), costoTraffico: costoGbVero * GB_MODELLI }, TETTO, prezzoVero);
  if (errMinuti) throw new Error(`al prezzo vero: ${errMinuti}`);
  const speso0 = () => (secondiScorsi() / 3600) * prezzoVero + costoGbVero * GB_MODELLI + costoUpVero * gbSu;
  const margine = Math.min(0.2, TETTO * 0.25);

  await ponte('carica/avvia.sh', avviaSh(prezzoVero).toString('base64'));
  await ponte('carica/sonda.py', lettura('sonda.py').toString('base64'));
  await ponte('carica/pacco.tgz', tgz.toString('base64'));
  if (!(await ponte('esegui')).ok) throw new Error('la scheda non ha avviato il lavoro');
  log('Lavoro lanciato sulla scheda (avvia.sh col prezzo vero, poi esegui.py).');

  let firma = '', ultimoRegistro = Date.now();
  for (;;) {
    await dormeVero(SONDA_MS * PAUSA_X);
    if (interrotto) throw new Error('interrotto');
    if (secondiScorsi() / 3600 > MAX_ORE) throw new Error(`superato il massimo di ${MAX_ORE} ore`);
    const speso = speso0();
    if (speso > TETTO - margine) { log(`Speso circa ${dollari(speso)} su ${TETTO} $: mi fermo prima del tetto.`); throw Object.assign(new Error('vicino al tetto di spesa'), { scarica: true }); }
    // il credito VERO vede anche le altre schede accese (vast.ai lo scala a scatti, quindi si tiene un margine)
    const vero = await credito().catch(() => null);
    if (vero !== null && vero < CREDITO_MIN + 0.15) throw Object.assign(new Error(`credito vero ${vero.toFixed(2)} $: vicino al minimo (${CREDITO_MIN} $)`), { scarica: true });
    if (prima - speso < CREDITO_MIN + 0.2) throw Object.assign(new Error(`vicino al credito minimo (${CREDITO_MIN} $)`), { scarica: true });
    let r;
    try { r = await ponte('stato'); } catch (e) {
      log('stato non letto:', e.message);
      // se la scheda non risponde si guarda subito lo stato vero su vast.ai (trappola del 3/12: una A6000 «exited» e 30 minuti persi)
      const i = (await vast('GET', `/instances/${id}/`).catch(() => ({}))).instances || {};
      if (i.actual_status && i.actual_status !== 'running') { segnaScartata(sc, `${i.actual_status}: ${i.status_msg || ''}`); throw new Error(`la scheda si è spenta da sola (${i.actual_status}): la segno fra le scartate`); }
      continue;
    }
    const s = r.stato || {};
    ultimoStato = s;
    const nuova = JSON.stringify([s.esito?.stato, s.esito?.scene, (s.elenco || []).length, s.fine?.uscita]);
    if (nuova !== firma) {
      firma = nuova; ultimoRegistro = Date.now();
      log(`stato: ${s.esito?.stato || '(prepara)'} · scene ${JSON.stringify(s.esito?.scene || {})} · file pronti ${(s.elenco || []).length} · speso ~${dollari(speso)}`);
    } else if (Date.now() - ultimoRegistro > 5 * 60e3 * PAUSA_X) {
      ultimoRegistro = Date.now();
      log(`ancora qui (speso ~${dollari(speso)}, disco libero ${s.disco_libero_gb ?? '?'} GB); ultime righe:\n${(r.registro || '').trim().split('\n').slice(-3).join('\n')}`);
    }
    await scarica(s); // a mano a mano: se la macchina cade, il fatto resta
    if (s.fine) { uscitaLavoro = s.fine.uscita; break; }
  }
  log(`Il lavoro è finito sulla scheda (uscita ${uscitaLavoro}${ultimoStato?.spegnimento ? `; spegnimento: ${ultimoStato.spegnimento}` : ''}). Scarico tutto.`);
  await scarica(ultimoStato, { tutto: true });
  const stFinale = await ponte('stato').then((x) => x.stato).catch(() => null);
  if (stFinale) await scarica(stFinale, { tutto: true });
  log(`Scaricati ${presi.size} file in ${cartella}.`);
  process.exitCode = uscitaLavoro === 0 ? 0 : uscitaLavoro === 1 ? 1 : 3;
} catch (e) {
  log('FERMO:', e.message);
  process.exitCode = 3;
  // fermi per tetto, credito o ore: si prova a portare a casa quello che c'è, per pochi minuti e prima di distruggere
  if (e.scarica && id && !distrutta && !interrotto) {
    try { log('Scarico quello che c\'è (al massimo 3 minuti).'); await scarica(ultimoStato || (await ponte('stato')).stato, { tutto: true, scadenzaMs: Date.now() + 180000 * PAUSA_X }); } catch (e2) { log('scarico non riuscito:', e2.message); }
  }
} finally {
  if (!interrotto) { await distruggi('lavoro finito o fermato'); await chiusura(); }
}
