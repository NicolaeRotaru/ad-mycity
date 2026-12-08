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
//  · i freni di spesa (lib/freni.mjs, nati dal 5/12: sei tentativi lunghi falliti su sei guasti nuovi, e conti che non tornavano):
//    - 3a: un lancio lungo (più di 2 clip o 2 immagini) parte solo dopo una prova corta riuscita, da meno di 48 ore, sulla STESSA
//      configurazione e su una scheda dello stesso tipo (prova-corta-ok.json, scritto da questo programma quando una prova corta fa
//      sulla scheda vera tutti i suoi pezzi: foto, clip, passaggio pieno, ingrandimento con SeedVR2);
//    - 3b: ogni noleggio scrive due righe in registro-spese.jsonl (append-only: ora di Piacenza, scheda, motivo, credito prima e
//      dopo, costo dal credito); prima di ogni lancio serve la firma di Nicola per QUESTO lavoro e non scaduta, che vale per un
//      tentativo (una prova corta e poi un lancio lungo); la spesa della sessione DAL CREDITO + --tetto + 0,05 $ di addebiti tardivi
//      deve stare nella firma, e la firma copre tutto il tentativo (anche la prova corta di prima di una sessione nuova); dopo un
//      tentativo fallito o interrotto, o una ricarica (a macchine accese o spente, anche fra la prova corta e il lancio lungo),
//      serve una firma nuova. Rifiuto = uscita 5, prima di noleggiare.
//   node lancia.mjs --firma <dollari> --lavoro <id del piano, o la cartella del lavoro> --scade "AAAA-MM-GG HH:MM" --nota "<la frase di Nicola>" [--nuova-sessione]
//                                         scrive la firma nel registro (il tetto totale della sessione; scade al più fra 7 giorni)
//   node lancia.mjs --spese               spesa della sessione e del giorno, dal credito (uscita 2 = non misurata)
//   --motivo "<perché noleggio>" con --via: va nella riga del registro (di serie: prova corta / lancio lungo del lavoro).
// Uscite: 0 lavoro riuscito · 1 non parte (credito, scheda) o scene da rifare · 2 uso sbagliato · 3 fermato · 4 una macchina resta
// accesa · 5 fermato da un freno di spesa (niente noleggiato) · 129/130/143 segnali.
//
// Per le prove (test/lancia.test.mjs): VAST_API, PONTE_URL, LANCIA_SONDA_MS, LANCIA_PAUSA_MS, LANCIA_TEMPO_X (moltiplica il tempo
// trascorso nel conto dei soldi), LANCIA_TIMEOUT_MS, LANCIA_BLOCCO, LANCIA_SCARTATE, LANCIA_PROVA_ECCEZIONE (eccezione|promessa: lancia un errore imprevisto a lavoro avviato). In produzione non si toccano.
import { mkdirSync, readFileSync, writeFileSync, appendFileSync, existsSync, rmSync, renameSync, readdirSync, lstatSync, openSync, writeSync, closeSync, constants as FS } from 'node:fs';
import { join, dirname, resolve, basename, sep, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { controllaMinuti, controllaPrezzoOra, TETTO_MASSIMO, leggiTetto } from './lib/conto.mjs';
import { NOLEGGIO, configurazione, improntaDi, eCorto, quantiPezzi, valutaGiro, leggiRegistro, aggiungiRiga, rigaFirma, contaSpese, righeConto, leggiProva, scriviProva, freniDiSpesa, timbroOra, lavoroDi, controllaScadenza, stimaProvaCorta, RUMORE_CREDITO, QUOTA_MEMORIA } from './lib/freni.mjs';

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
const IMMAGINE = NOLEGGIO.immagine; // CUDA 12.8: serve alle RTX 5090 (Blackwell). Immagine, porta e modo stanno in lib/freni.mjs: se cambiano, la prova corta va rifatta
const PORTA = NOLEGGIO.porta;
const RUNTYPE = NOLEGGIO.runtype;
const FILE_REGISTRO = ENV.LANCIA_REGISTRO_SPESE || join(DIR, 'registro-spese.jsonl'); // 3b: append-only, una riga all'apertura e una alla chiusura di ogni noleggio
const FILE_PROVA = ENV.LANCIA_PROVA_CORTA || join(DIR, 'prova-corta-ok.json'); // 3a: la scrive solo questo programma, a prova corta riuscita
const ETICHETTA = 'mycity-generatore';
const GB_EXTRA = 4; // ComfyUI, pip, git: traffico oltre ai modelli
const ora = () => new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' });
// Terzo collaudo, L1: il registro va anche su un file, e un'uscita chiusa (EPIPE) o un terminale chiuso (SIGHUP) NON fanno cadere
// il programma: è lui che deve arrivare in fondo e distruggere la macchina.
let FILE_LOG = null;
// un pid scritto nel blocco è «vivo» solo se è ancora questo programma: dopo un SIGKILL il numero può toccare a un altro processo
function pidVivo(pid) {
  try { process.kill(pid, 0); } catch (e) { if (e.code !== 'EPERM') return false; }
  // senza /proc non si può dire: si resta prudenti (vivo = nessun secondo noleggio), ma lo si scrive, perché è un «non so» e non un «sì»
  try { return /lancia/.test(readFileSync(`/proc/${pid}/cmdline`, 'latin1')); } catch (e) { log(`non riesco a leggere /proc/${pid} (${e.code || e.message}): considero vivo il lancio ${pid}`); return true; }
}
const BLOCCO = ENV.LANCIA_BLOCCO || join(DIR, '.lancia.blocco'); // uno solo per tutto il generatore: un solo noleggio alla volta
const testoDi = (m) => m.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
let byteLog = 0;
const MAX_BYTE_LOG = 50e6; // un programma che gira in tondo (prova dei mutanti, R8) non deve riempire il disco: oltre 50 MB il file smette di crescere
const log = (...m) => {
  const riga = `[${ora()}] ${testoDi(m)}`;
  try { console.log(riga); } catch { /* uscita chiusa: il registro resta sul file */ }
  if (FILE_LOG && byteLog < MAX_BYTE_LOG) {
    byteLog += riga.length + 1;
    try { appendFileSync(FILE_LOG, riga + '\n' + (byteLog >= MAX_BYTE_LOG ? '(registro troppo lungo: da qui non si scrive più su file)\n' : '')); } catch { /* disco pieno: il registro resta a video */ }
  }
};
for (const f of [process.stdout, process.stderr]) f.on('error', () => { /* EPIPE: si va avanti */ });
process.on('SIGPIPE', () => { /* ignorato */ });
const TO = (ms) => (ENV.LANCIA_TIMEOUT_MS ? Number(ENV.LANCIA_TIMEOUT_MS) : ms); // tempo massimo di ogni chiamata di rete (L8)
const dorme = (ms) => new Promise((r) => setTimeout(r, ms * PAUSA_X));
const dormeVero = (ms) => new Promise((r) => setTimeout(r, ms));
const fermo = (msg, codice = 2) => { try { console.error(`❌ ${msg}`); } catch { /* uscita chiusa */ } process.exit(codice); };

// ---------- 0. gli argomenti e il lavoro ----------
// --stato: dice da fuori a che punto è un lancio e quanto ha speso (legge il blocco, il registro e l'API; non tocca niente)
if (ha('stato')) {
  let b = null;
  try { b = JSON.parse(readFileSync(BLOCCO, 'utf8')); } catch { /* nessun blocco */ }
  const dl = (x) => `${Number(x).toFixed(2)} $`;
  if (!b || typeof b !== 'object') console.log('Nessun lancio in corso: non c\'è il file di blocco (' + BLOCCO + ').');
  else {
    const viva = pidVivo(b.pid);
    console.log(`Lancio ${viva ? 'IN CORSO' : 'MORTO (il programma non c\'è più)'} · pid ${b.pid} · partito ${b.inizio} · lavoro ${b.cartella}`);
    console.log(`Macchina: ${b.id ?? 'non ancora noleggiata'}${b.gpu ? ` (${b.gpu})` : ''} · fase: ${b.fase || '(prima del noleggio)'} · tetto ${b.tetto} $, credito di partenza ${dl(b.credito_prima)}`);
    if (b.t0 && b.prezzo) {
      const ore = ((Date.now() - b.t0) / 3600e3) * TEMPO_X;
      console.log(`Acceso da ${Math.round(ore * 60)} min a ${Number(b.prezzo).toFixed(3)} $/h: speso circa ${dl(ore * b.prezzo + (b.traffico || 0))} (scheda ${dl(ore * b.prezzo)} + traffico ${dl(b.traffico || 0)}) su un tetto di ${b.tetto} $.`);
    }
    if (!viva && b.id) console.log(`ATTENZIONE: il programma è morto e la macchina ${b.id} può essere ancora accesa. Il prossimo «lancia.mjs … --via» la distrugge per prima, oppure: vastai destroy instance ${b.id}`);
    try { console.log('Ultime righe del registro:\n' + readFileSync(b.log || join(b.cartella, 'lancia.log'), 'utf8').trim().split('\n').slice(-6).join('\n')); } catch { console.log('(registro non letto)'); }
  }
  try {
    console.log(`Credito vast.ai adesso: ${dl((await vast('GET', '/users/current/')).credit)}`);
    const m = (await vast('GET', `${VAST_V1}/instances/`)).instances || [];
    console.log(m.length ? `Macchine accese su vast.ai: ${m.map((i) => `${i.id} (${i.gpu_name || '?'}, ${i.label || 'senza etichetta'}, ${Number(i.dph_total || 0).toFixed(3)} $/h)`).join('; ')}` : 'Nessuna macchina accesa su vast.ai.');
  } catch (e) { console.log('vast.ai non letto:', e.message); }
  process.exit(0);
}
// --spese (3b): quanto è stato speso nella sessione della firma in vigore e oggi, DAL CREDITO (non sommando le voci). Solo il file:
// niente rete. Uscita 0 = conto fatto · 2 = registro assente, illeggibile, senza letture, con una ricarica nella sessione
// (⚪: non misurato non vuol dire zero) o con la spesa OLTRE LA FIRMA (chi guarda solo l'uscita deve accorgersene: terzo collaudo, R4).
if (ha('spese')) {
  const reg = leggiRegistro(FILE_REGISTRO);
  if (!reg.esiste) { console.log(`⚪ Il registro delle spese non c'è (${FILE_REGISTRO}): nessuna spesa misurata.`); process.exit(2); }
  const conto = contaSpese(reg.righe);
  console.log(`Spese su vast.ai · registro ${FILE_REGISTRO} (${reg.righe.length} righe)`);
  for (const r of righeConto(conto, { file: FILE_REGISTRO, dettaglio: true })) console.log(r);
  if (reg.illeggibili.length) console.log(`⚠️ ${reg.illeggibili.length} righe del registro non si leggono (righe ${reg.illeggibili.join(', ')}): il conto qui sopra può essere basso.`);
  process.exit(conto.firma && conto.sessione.n && !reg.illeggibili.length && !conto.ricarica && !conto.oltre ? 0 : 2);
}
// --firma (3b): scrive nel registro il tetto totale firmato da Nicola, per UN lavoro e fino a un'ora (S1 del collaudo del 5/12: una
// firma senza lavoro né scadenza era un portafoglio aperto). Vale per un tentativo: la prova corta e il lancio lungo che la seguono.
// Di serie continua la sessione di prima (le spese già fatte restano contate); --nuova-sessione la fa ripartire da zero, ma la prova
// corta che sblocca il lancio lungo resta nel conto della firma.
if (ha('firma')) {
  const tetto = leggiTetto(arg('firma'));
  const nota = arg('nota', '');
  if (!Number.isFinite(tetto) || tetto <= 0 || tetto > TETTO_MASSIMO) fermo(`--firma vuole i dollari firmati da Nicola (oltre 0 e fino a ${TETTO_MASSIMO}): «${arg('firma')}» non va`);
  if (!nota || nota.startsWith('--') || nota.trim().length < 8) fermo('--firma vuole --nota "<la frase di Nicola, con data e ora>": la firma senza la sua frase non vale');
  let lavoro = arg('lavoro', '');
  if (lavoro && !lavoro.startsWith('--') && existsSync(join(resolve(lavoro), 'lavoro.json'))) lavoro = lavoroDi(JSON.parse(readFileSync(join(resolve(lavoro), 'lavoro.json'), 'utf8')));
  // il «-corta» della prova corta lo toglie lavoroDi, una volta sola, quando --lavoro è la cartella; un id scritto a mano vale com'è (D5)
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(lavoro)) fermo(`--firma vuole --lavoro <id del piano> (o la cartella del lavoro): la firma vale per UN lavoro. «${lavoro}» non va`);
  const errScade = controllaScadenza(arg('scade', ''));
  if (errScade) fermo(errScade);
  const reg = leggiRegistro(FILE_REGISTRO);
  if (reg.illeggibili.length) fermo(`il registro ${FILE_REGISTRO} ha righe che non si leggono (${reg.illeggibili.join(', ')}): sistemalo prima di firmare`);
  aggiungiRiga(FILE_REGISTRO, rigaFirma(tetto, nota.trim(), { lavoro, scade: arg('scade'), nuovaSessione: ha('nuova-sessione'), righe: reg.righe }));
  console.log(`Firma scritta in ${FILE_REGISTRO}: ${tetto} $ in tutto, per il lavoro «${lavoro}», fino al ${arg('scade')} (ora di Piacenza). Vale per un tentativo: una prova corta e poi il lancio lungo.`);
  for (const r of righeConto(contaSpese(leggiRegistro(FILE_REGISTRO).righe), { file: FILE_REGISTRO })) console.log(r);
  process.exit(0);
}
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
// 3a: cosa cambia fra un tentativo e l'altro (immagine, commit, script della scheda, modelli, nodi, fotogrammi): la prova corta vale solo per questa
const LUNGO = !eCorto(L);
const CONFIG = configurazione(L, { dir: DIR });
const IMPRONTA = improntaDi(CONFIG);
const MOTIVO = arg('motivo', null) || `${LUNGO ? 'lancio lungo' : 'prova corta'} del lavoro «${L.id}»`;

// ---------- 1. vast.ai (stesso codice provato di vast-genera.mjs) ----------
async function vast(metodo, percorso, corpo) {
  // L8/L9: ogni chiamata ha un tempo massimo; un 429 (troppe richieste) si riprova con attese crescenti; per GET e DELETE si
  // riprovano anche gli errori di rete e i 5xx (un PUT di noleggio no: se è arrivato, la macchina c'è e la trova la chiusura).
  for (let k = 0; ; k++) {
    let r, t;
    try {
      r = await fetch(percorso.startsWith('http') ? percorso : VAST + percorso, {
        method: metodo, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer il-proxy-mette-quella-vera' },
        body: corpo ? JSON.stringify(corpo) : undefined, signal: AbortSignal.timeout(TO(60000)),
      });
      t = await r.text();
    } catch (e) {
      if (metodo !== 'PUT' && k < 3) { await dorme(3000 * 2 ** k); continue; }
      throw new Error(`vast ${metodo} ${percorso.slice(0, 60)}: ${e.message}`);
    }
    if ((r.status === 429 && k < 6) || (metodo !== 'PUT' && r.status >= 500 && k < 3)) { await dorme(Math.min(60000, 2000 * 2 ** k)); continue; }
    let j; try { j = JSON.parse(t); } catch { j = { testo: t.slice(0, 300) }; }
    if (!r.ok) throw new Error(`vast ${metodo} ${percorso.slice(0, 60)}: ${r.status} ${t.slice(0, 300)}`);
    return j;
  }
}
const credito = async () => (await vast('GET', '/users/current/')).credit;
const elencoMacchine = async () => (await vast('GET', `${VAST_V1}/instances/`)).instances || [];
const FILE_SCARTATE = ENV.LANCIA_SCARTATE || join(DIR, 'schede-scartate.json');
const leggiScartate = () => { try { return JSON.parse(readFileSync(FILE_SCARTATE, 'utf8')); } catch { return {}; } };
function segnaScartata(o, motivo) {
  const x = leggiScartate();
  x[o.machine_id] = { gpu: o.gpu_name, luogo: o.geolocation, motivo: String(motivo).slice(0, 200), quando: ora() };
  writeFileSync(FILE_SCARTATE, JSON.stringify(x, null, 1));
}
// L3: dph_total di vast.ai è calcolato con 8 GB di disco; noi ne noleggiamo MIN_DISCO. Prezzo pieno = prezzo base + disco intero all'ora
// (storage_cost è in $ per GB al mese, 720 ore). Se i campi mancano si resta su dph_total.
function prezzoPieno(o) {
  const base = Number.isFinite(o.dph_base) ? o.dph_base : o.dph_total - (o.storage_total_cost || 0);
  const disco = Number.isFinite(o.storage_cost) ? (o.storage_cost * MIN_DISCO) / 720 : (o.storage_total_cost || 0);
  return base + disco;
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
  for (const o of j.offers || []) o.pieno = prezzoPieno(o);
  return (j.offers || []).filter((o) => o.pieno <= MAX_PREZZO && !/\b(CN|HK|RU)\b/.test(o.geolocation || '') && /RTX PRO|L40|A40|A6000|6000Ada|5880Ada|A100|H100|RTX 3090|RTX 4090|RTX 5090|RTX A5000|RTX 4080/.test(o.gpu_name || '') && !/CMP/.test(o.gpu_name || '') && !scartate[o.machine_id]);
}
// velocità rispetto alla RTX 5090 su cui il preventivo del lavoro è fatto (STIME, non misure)
const VELOCITA = [[/H100/, 1.3], [/RTX 5090/, 1], [/RTX PRO 6000/, 1], [/6000Ada|L40S/, 0.85], [/RTX 4090/, 0.8], [/A100/, 0.8], [/RTX PRO 5000|5880Ada|L40\b/, 0.75], [/A40|A6000/, 0.45]];
const velocita = (o) => (VELOCITA.find(([r]) => r.test(o.gpu_name || '')) || [null, 0.5])[1];
const costoGb = (o) => (o.inet_down_cost || 0) * GB_MODELLI;
// costo atteso su QUESTA scheda, col suo prezzo vero (dph_total dell'offerta) e il suo traffico
function stima(o) {
  const minuti = PREV.minuti / velocita(o);
  const costoOre = (minuti / 60) * o.pieno;
  const traffico = costoGb(o);
  return { minuti, minutiEsegui: PREV.minutiEsegui / velocita(o), costoOre, traffico, totale: costoOre + traffico };
}
const dollari = (x) => `${x.toFixed(2)} $`;

// ---------- 2. cosa si carica sulla scheda ----------
const PACCO = ['lavoro.json', 'scheda', 'giudice', 'ingressi'];
function preparaPacco() {
  const dentro = PACCO.filter((n) => existsSync(join(cartella, n)));
  for (const n of ['scheda', 'giudice']) if (!dentro.includes(n)) fermo(`nella cartella del lavoro manca ${n}/ (la scrive «genera.mjs prepara»)`);
  // la copia degli script che va sulla scheda è quella scritta da «prepara»: se è più vecchia di quella del deposito (per esempio ha ancora
  // il guardiano che FERMA invece di distruggere) la scheda lavorerebbe con le regole vecchie. Terzo collaudo: lavori/ non sta nel deposito.
  for (const f of ['scheda/avvia.sh', 'scheda/esegui.py', 'giudice/giudice.py']) {
    const qui = join(DIR, f), li = join(cartella, f);
    const sha = (x) => { try { return createHash('sha256').update(readFileSync(x)).digest('hex'); } catch { return null; } };
    if (sha(qui) !== sha(li)) fermo(`${f} nella cartella del lavoro non è uguale a quello del generatore (copia vecchia): rifai «node genera.mjs prepara <piano> --tetto ${TETTO} --cartella ${cartella}» e rilancia.`);
  }
  const tgz = execFileSync('tar', ['-czf', '-', '-C', cartella, '--exclude=__pycache__', '--exclude=*.pyc', '--exclude=esito.json', '--exclude=uscite', ...dentro], { maxBuffer: 1 << 30 });
  const elenco = execFileSync('tar', ['-tzvf', '-'], { input: tgz, encoding: 'utf8' }).trim().split('\n');
  // nessun segreto sulla scheda: si cerca nei file di testo del pacco e dei file che si caricano a parte
  const sospetto = /(\bsk-[A-Za-z0-9_-]{16,}|\bsk_(live|test)_[A-Za-z0-9]{16,}|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}|\bAKIA[0-9A-Z]{12,}|\bxox[abprs]-[A-Za-z0-9-]{10,}|\bhf_[A-Za-z0-9]{20,}|\bre_[A-Za-z0-9]{20,}|eyJ[A-Za-z0-9_-]{25,}|-----BEGIN [A-Z ]*PRIVATE KEY|\bBearer\s+[A-Za-z0-9._~+\/=-]{16,}|\b[a-f0-9]{64}\b|(api[_-]?key|apikey|secret|token|passw(or)?d|authorization)["']?\s*[:=]\s*["']?[A-Za-z0-9_\-+\/=.]{12,})/i;
  const testo = execFileSync('tar', ['-xzOf', '-', '--wildcards', '--exclude=*.png', '--exclude=*.jpg', '--exclude=*.jpeg', '--exclude=*.mp4', '--exclude=*.webp'], { input: tgz, encoding: 'latin1', maxBuffer: 1 << 30 });
  const m = testo.match(sospetto);
  if (m) fermo(`il pacco da caricare sulla scheda contiene qualcosa che somiglia a una chiave («${m[0].slice(0, 12)}…»): non lo carico. Toglila e riprova.`);
  return { tgz, elenco };
}
const lettura = (p) => readFileSync(join(DIR, 'scheda', p));
// UN SOLO margine del guardiano, scritto qui e citato altrove (quarto collaudo, R6): secondi dopo i minuti che il tetto paga. 0 = al tetto
// ESATTO, sull'orologio del noleggio (NOLEGGIATA_ALLE) e col traffico VERO: lo stesso conto di questo programma, che si ferma 0,2 $ prima (R2).
const MARGINE_GUARDIANO_S = 0;
// Il guardiano sulla scheda scatta al tetto ESATTO (margine 0), mai oltre i dollari firmati; lancia.mjs si ferma 0,2 $ prima (da 9,6 minuti
// a prezzo 1,25 $/h a più di 15 a 0,77 $/h) e ha il tempo di scaricare e distruggere. Se muore, il guardiano chiude a 3 $, non a 3,13 (L5).
function avviaSh(prezzo, trafficoVero, noleggiataAlle) {
  // il prezzo è quello VERO dell'istanza noleggiata, mai una stima; controllato qui prima di scriverlo
  const errore = controllaPrezzoOra(prezzo);
  if (errore) throw new Error(errore);
  return Buffer.from(`#!/bin/bash\nexport PREZZO_ORA=${prezzo}\nexport TRAFFICO_VERO=${Number(trafficoVero).toFixed(4)}\nexport MARGINE_S=${MARGINE_GUARDIANO_S}\nexport NOLEGGIATA_ALLE=${Math.floor(noleggiataAlle / 1000)}\nexport LAVORO_ID=${String(L.id).replace(/[^\w.-]/g, '_')}\n${lettura('lancio.sh').toString('utf8')}`);
}
const onstartDi = (S) => {
  const pontePy = gzipSync(lettura('ponte.py')).toString('base64');
  return `mkdir -p /work && echo '${pontePy}' | base64 -d | gunzip > /work/ponte.py && cd /work && PONTE_SEGRETO=${S} nohup python3 ponte.py ${PORTA} > /work/ponte.log 2>&1 &`;
};
const LIMITE_ONSTART = 4000;

// ---------- 3. preventivo e scelta della scheda (vale anche senza --via) ----------
// L1: se un lancio precedente è morto (SIGKILL, corrente staccata) la sua macchina può essere ancora accesa. Prima di tutto si distrugge:
// quella scritta nel blocco e ogni macchina con la nostra etichetta. Il blocco di un lancio ancora vivo ferma questo.
async function pulisciOrfane() {
  let vecchio = null;
  try { const t = readFileSync(BLOCCO, 'utf8'); try { vecchio = JSON.parse(t); } catch { vecchio = null; } if (typeof vecchio !== 'object' || vecchio === null) vecchio = { pid: Number(t) }; } catch { /* nessun blocco */ }
  if (vecchio) {
    const viva = !!vecchio.pid && vecchio.pid !== process.pid && pidVivo(vecchio.pid);
    if (viva) fermo(`c'è già un lancio in corso (pid ${vecchio.pid}, blocco ${BLOCCO}): un solo lancio alla volta. Guarda: node lancia.mjs --stato`, 1);
    log(`Trovato il blocco di un lancio morto (pid ${vecchio.pid}, macchina ${vecchio.id ?? 'nessuna'}): ${vecchio.id ? 'distruggo la sua macchina prima di tutto' : 'lo archivio'}.`);
    if (vecchio.id && !(await distruggiId(vecchio.id))) fermo(`non riesco a distruggere la macchina ${vecchio.id} del lancio morto: toglila a mano (vastai destroy instance ${vecchio.id}) e riprova.`, 4);
    renameSync(BLOCCO, `${BLOCCO}.morto-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}`); // non si cancella: si archivia
  }
  for (const i of await elencoMacchine()) if (i.label === ETICHETTA) {
    log(`Trovata la macchina ${i.id} con la nostra etichetta «${ETICHETTA}» e nessun lancio vivo: la distruggo prima di tutto.`);
    if (!(await distruggiId(i.id))) fermo(`non riesco a distruggere la macchina ${i.id}: toglila a mano (vastai destroy instance ${i.id}) e riprova.`, 4);
  }
}
if (VIA) { FILE_LOG = join(cartella, 'lancia.log'); await pulisciOrfane(); }
const prima = await credito();
log(`Credito vast.ai prima: ${dollari(prima)} (tetto di questo lavoro: ${TETTO} $${Number.isFinite(CREDITO_MIN) ? `, credito minimo ${CREDITO_MIN} $` : ', credito minimo NON dato: con --via è obbligatorio'})`);
log(`Lavoro «${L.id}»: tetto scritto ${L.tetto} $, preventivo del lavoro ${PREV.totale} $ in ~${PREV.minuti} min (a ${L.scheda?.prezzoOra} $/h, traffico ${L.scheda?.prezzoGb} $/GB: scheda tipo RTX 5090).`);
log(`Cerco: ${MIN_VRAM}+ GB di memoria video, ${MIN_DISCO}+ GB di disco, ${MIN_RAM}+ GB di RAM, affidabilità ≥ 0,98, ≤ ${MAX_PREZZO} $/h, modelli da scaricare ~${GB_MODELLI.toFixed(0)} GB.`);
// 3a: il lancio lungo va su una scheda dello STESSO tipo di quella della prova corta (S11 del collaudo del 5/12: il quarto guasto
// dipendeva dal tipo di scheda, non solo dalla memoria). Le altre si scartano qui; i freni lo ricontrollano sulla scheda scelta.
const { prova: PROVA, errore: erroreProva } = leggiProva(FILE_PROVA);
const GPU_PROVA = LUNGO && typeof PROVA?.scheda?.gpu === 'string' ? PROVA.scheda.gpu : null;
let lista = await offerte();
const adatte = [];
const saltate = [];
for (const o of lista) {
  const s = stima(o);
  const ora_ = controllaPrezzoOra(o.pieno);
  const minuti = controllaMinuti({ minutiEsegui: s.minutiEsegui, costoTraffico: s.traffico }, TETTO, o.pieno);
  if (GPU_PROVA && o.gpu_name !== GPU_PROVA) saltate.push(`${o.id}: è una ${o.gpu_name}, la prova corta è girata su una ${GPU_PROVA}`);
  else if (ora_) saltate.push(`${o.id}: ${ora_}`);
  else if (s.totale > TETTO) saltate.push(`${o.id}: costerebbe ${dollari(s.totale)}, oltre il tetto`);
  else if (minuti) saltate.push(`${o.id}: ${minuti}`);
  else adatte.push({ o, s });
}
adatte.sort((a, b) => a.s.totale - b.s.totale);
log(`Schede trovate: ${lista.length}; adatte dentro il tetto: ${adatte.length}${saltate.length ? ` (scartate ${saltate.length}, per esempio: ${saltate[0]})` : ''}.`);
if (!adatte.length) { console.error(`❌ Nessuna scheda adatta sotto il prezzo massimo e dentro il tetto${GPU_PROVA ? ` dello stesso tipo della prova corta (${GPU_PROVA}): aspetta che se ne liberi una, oppure rifai la prova corta sul tipo che c'è` : ''}.`); process.exit(1); }
let sc = adatte[0].o;
const st = adatte[0].s;
log(`SCHEDA SCELTA: ${sc.gpu_name} (${(sc.gpu_ram / 1000).toFixed(0)} GB), offerta ${sc.id}, macchina ${sc.machine_id}, ${sc.geolocation}, affidabilità ${Number(sc.reliability2).toFixed(3)}.`);
log(`PREZZO ALL'ORA: ${sc.pieno.toFixed(3)} $/h (col disco da ${MIN_DISCO} GB; l'offerta dice ${sc.dph_total.toFixed(3)} $/h con 8 GB) + traffico ${(sc.inet_down_cost || 0).toFixed(4)} $/GB.`);
log(`PREVENTIVO su questa scheda: ~${Math.round(st.minuti)} min · scheda ${dollari(st.costoOre)} + traffico ${dollari(st.traffico)} (~${GB_MODELLI.toFixed(0)} GB) = circa ${dollari(st.totale)} su un tetto di ${TETTO} $. È una stima: i secondi per pezzo non sono ancora misurati su questa catena.`);
if (adatte[1]) log(`Seconda scelta: ${adatte[1].o.gpu_name} a ${adatte[1].o.pieno.toFixed(3)} $/h, circa ${dollari(adatte[1].s.totale)}.`);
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
// ---------- 3 bis. i freni di spesa (3a la prova corta, 3b il registro e il tetto totale): con --via un rifiuto esce 5, prima del noleggio ----------
// Il comando della prova corta, da stampare quando manca: il piano da cui è nato il lavoro (lavoro.json lo dice) e la scena con la clip
// più lunga IN FOTOGRAMMI (il confronto con la prova guarda quelli), a parità quella che genera la foto. Se la più lunga parte da una
// foto vera, genera.mjs ci aggiunge la foto generata di un'altra scena (collaudo del 5/12, D4: il piano misto non partiva mai).
// Senza segnaposti: o il comando vero, o la frase che dice cosa manca (collaudo del 5/12, S5).
function comandoProvaCorta() {
  let piano = typeof L.piano === 'string' && existsSync(resolve(DIR, L.piano)) ? L.piano : null;
  if (!piano) try { for (const f of readdirSync(join(DIR, 'piani'))) if (f.endsWith('.json') && JSON.parse(readFileSync(join(DIR, 'piani', f), 'utf8')).id === lavoroDi(L)) piano = `piani/${f}`; } catch { /* resta null */ }
  if (!piano) return `     Non so da che piano è nato il lavoro «${L.id}» (lavoro.json non lo dice e in piani/ non c'è un piano con quell'id): ripreparalo con genera.mjs prepara dal suo piano, poi la prova corta con --prova-corta.`;
  const conFoto = new Set((L.immagini || []).map((i) => i.scena));
  const fot = {};
  for (const c of [...(L.clip || []), ...(L.clip_piene || [])]) for (const n of Object.values(c?.grafo || {})) if (/^Wan(Image|FirstLastFrame)ToVideo$/.test(n?.class_type || '')) fot[c.scena] = Math.max(fot[c.scena] || 0, Number(n.inputs?.length) || 0);
  const scene = Object.entries(L.giudizio?.scene || {}).sort((a, b) => ((fot[b[0]] || 0) - (fot[a[0]] || 0)) || (conFoto.has(b[0]) - conFoto.has(a[0])) || ((b[1].secondi || 0) - (a[1].secondi || 0)));
  if (!scene.length) return `     Il lavoro «${L.id}» non ha scene da generare: non c'è una prova corta da fare.`;
  const dirCorta = `lavori/${lavoroDi(L)}-corta`;
  const minimo = Number.isFinite(CREDITO_MIN) ? CREDITO_MIN : Math.max(0, Math.floor(prima - 2));
  return [
    `     node genera.mjs prepara ${piano} --tetto 1 --cartella ${dirCorta} --prova-corta ${scene[0][0]}`,
    `     NODE_USE_ENV_PROXY=1 setsid nohup node lancia.mjs ${dirCorta} --tetto 1 --credito-minimo ${minimo} --min-vram ${MIN_VRAM} --via > prova-corta.log 2>&1 < /dev/null &`,
    `     (una scena con ogni passo del lancio lungo: foto, clip, passaggio pieno, giudizio, SeedVR2. Coi tempi del 5/12 costa da 0,6 a 0,75 $; il numero esatto lo stampa genera.mjs. 🔴 anche questa con la firma)`,
  ].join('\n');
}
const freni = freniDiSpesa({ registro: leggiRegistro(FILE_REGISTRO), creditoAdesso: prima, tetto: TETTO, L, attuale: CONFIG, prova: PROVA, erroreProva, minVramGb: MIN_VRAM, schedaScelta: sc });
if (freni.motivi.length) {
  const testo = `Non parte, fermato dai freni di spesa:\n${freni.motivi.map((m, i) => `  ${i + 1}. ${m}`).join('\n')}${freni.rifaiProva ? `\n   La prova corta, sulla stessa configurazione:\n${comandoProvaCorta()}` : ''}`;
  if (VIA) {
    for (const r of righeConto(freni.conto, { file: FILE_REGISTRO })) log(r);
    fermo(testo, 5);
  }
  log(`Con --via NON partirebbe. ${testo}`);
} else log(`Freni di spesa: via libera (${freni.lungo ? `lancio lungo, prova corta del ${PROVA?.quando} sulla stessa configurazione e su una ${PROVA?.scheda?.gpu}` : 'prova corta'}; firma del ${freni.conto.firma?.quando} per «${freni.conto.firma?.lavoro}», fino al ${freni.conto.firma?.scade}; impegnato sulla firma ${dollari(freni.conto.impegnato)} (speso nella sessione ${dollari(freni.conto.sessione.speso)} dal credito${freni.conto.provaFuori.length ? `, ${dollari(freni.conto.provaFuori.reduce((s, p) => s + p.costo, 0))} della prova corta di prima della sessione` : ''}) + questo lancio fino a ${TETTO} $ + 0,05 $ di addebiti tardivi ≤ firma di ${freni.conto.firma?.tetto_totale} $).`);
if (!VIA) { log('Solo preventivo: niente noleggiato, niente speso. Per noleggiare aggiungi --via (🔴 spesa vera: serve la firma di Nicola).'); process.exit(0); }

// ---------- 4. il noleggio vero ----------
// un solo noleggio alla volta: nessuna macchina già accesa su vast.ai, nessun altro lancia.mjs
const bl = { pid: process.pid, inizio: new Date().toISOString(), cartella, log: FILE_LOG, tetto: TETTO, credito_prima: prima, id: null };
function scriviBlocco(patch = {}) {
  Object.assign(bl, patch);
  try { writeFileSync(BLOCCO, JSON.stringify({ ...bl, per_distruggere_a_mano: bl.id ? `vastai destroy instance ${bl.id}  (oppure il pulsante di distruzione in console.vast.ai)` : null }, null, 1)); } catch (e) { log('blocco non scritto:', e.message); }
}
try { writeFileSync(BLOCCO, JSON.stringify({ ...bl }), { flag: 'wx' }); } catch { fermo(`non riesco a prendere il blocco ${BLOCCO} (appena preso da un altro lancio?)`, 1); }
const gia = await elencoMacchine();
if (gia.length) { rmSync(BLOCCO, { force: true }); fermo(`vast.ai mostra già ${gia.length} macchina/e accesa/e (${gia.map((i) => i.id).join(', ')}): un solo noleggio alla volta. Non noleggio.`, 1); }

// 3b: la riga «aperto» va nel registro PRIMA di chiedere la macchina: se il programma muore da qui in poi, il noleggio resta scritto
// (e conta come fallito: il prossimo lancio chiede una firma nuova). Senza registro non si noleggia.
const LANCIO = `${timbroOra().replace(/\D/g, '')}-${process.pid}`;
try {
  aggiungiRiga(FILE_REGISTRO, { tipo: 'noleggio', fase: 'aperto', lancio: LANCIO, lavoro: L.id, cartella, motivo: MOTIVO, corto: !LUNGO, pezzi: quantiPezzi(L), tetto: TETTO, preventivo: Math.round(st.totale * 100) / 100, credito_prima: prima, impronta: IMPRONTA, firma: freni.conto.firma?.quando ?? null, ...(LUNGO && PROVA?.lancio ? { prova_lancio: PROVA.lancio } : {}) });
} catch (e) { rmSync(BLOCCO, { force: true }); fermo(`non riesco a scrivere il registro delle spese ${FILE_REGISTRO} (${e.message}): senza la riga non noleggio`, 5); }
let esitoGiro = null, causaFine = null; // come è finito il giro sulla scheda (valutaGiro) e, se è caduto, perché: vanno nella riga «chiuso»

let S = S0;
let id = null, base = '', distruzione = null, chiusa = false, interrotto = false, inVolo = null;
let istanza = {}, prezzoVero = sc.pieno, costoGbVero = sc.inet_down_cost || 0, costoUpVero = sc.inet_up_cost || 0, gbSu = 0;
let t0 = Date.now();
const secondiScorsi = () => ((Date.now() - t0) / 1000) * TEMPO_X;
const speso = () => (secondiScorsi() / 3600) * prezzoVero + costoGbVero * GB_MODELLI + costoUpVero * gbSu;

// L4: la distruzione riprova per almeno 12 minuti (nominali) con attese crescenti 5, 10, 20, 40, 60, 60… secondi
async function distruggiId(daDistruggere) {
  let atteso = 0;
  for (let k = 0; ; k++) {
    try { await vast('DELETE', `/instances/${daDistruggere}/`); log(`Distrutta (${daDistruggere}).`); return true; } catch (e) {
      if (/: 404 /.test(e.message)) { log(`La macchina ${daDistruggere} non esiste più.`); return true; }
      log(`tentativo ${k + 1} di distruggere ${daDistruggere} fallito: ${e.message}`);
      if (atteso >= 720) return false;
      const d = Math.min(60, 5 * 2 ** k);
      atteso += d;
      await dorme(d * 1000);
    }
  }
}
function distruggi(motivo) {
  if (!id) return Promise.resolve();
  distruzione ??= (async () => {
    log(`Distruggo la macchina ${id} (${motivo})…`);
    if (!(await distruggiId(id))) {
      log(`❌ NON RIESCO A DISTRUGGERE LA MACCHINA ${id} (provato per ~12 minuti). TOGLILA A MANO: vastai destroy instance ${id}, oppure console.vast.ai. L'id resta scritto in ${BLOCCO}; il prossimo lancio la distrugge per primo. Sulla scheda ci sono anche il ponte (distrugge dopo 20 minuti di silenzio) e il guardiano (al tetto, più MARGINE_GUARDIANO_S).`);
      process.exitCode = 4;
      bl.nonDistrutta = true;
    }
  })();
  return distruzione;
}
// controllo finale: nessuna istanza deve restare; se restasse una con la nostra etichetta si distrugge. L'uscita dice la verità: 4 se resta una macchina.
let chiusuraP = null;
const chiusura = () => (chiusuraP ??= chiusuraVera()); // chi arriva mentre è in corso (SIGHUP durante la chiusura) aspetta la stessa, non esce a metà
async function chiusuraVera() {
  chiusa = true;
  await dorme(10000);
  let rimaste = [];
  try {
    for (let giro = 0; giro < (interrotto ? 2 : 1); giro++) { // L7: dopo un Ctrl-C si ricontrolla dopo un po', un noleggio lento può comparire tardi
      if (giro) await dorme(30000);
      rimaste = await elencoMacchine();
      for (const i of rimaste.filter((x) => x.id === id || x.label === ETICHETTA)) { log(`ATTENZIONE: resta la macchina ${i.id} (${i.label || 'senza etichetta'}): la distruggo.`); await distruggiId(i.id); }
      if (rimaste.length) { await dorme(5000); rimaste = await elencoMacchine(); }
    }
    log(rimaste.length ? `ATTENZIONE: restano ${rimaste.length} macchine accese: ${rimaste.map((i) => i.id).join(', ')}. CONTROLLA console.vast.ai.` : 'Nessuna macchina rimasta accesa.');
    if (rimaste.length) process.exitCode = 4;
  } catch (e) { log('Elenco macchine non letto:', e.message, '(non so se resta una macchina accesa: controlla console.vast.ai)'); process.exitCode = 4; }
  const dopo = await credito().catch(() => NaN);
  log(`Credito dopo: ${Number.isFinite(dopo) ? dollari(dopo) : '?'} (prima ${dollari(prima)}, spesi ${Number.isFinite(dopo) ? dollari(prima - dopo) : '?'}; vast.ai addebita a scatti, ricontrolla fra qualche minuto). Tempo totale ${Math.round((Date.now() - bl.t) / 60000)} min.`);
  // 3b: la riga «chiuso». Il costo è dal CREDITO (prima − dopo), non dalla stima del programma: la stima resta accanto, per confronto.
  // Se il credito è SALITO durante il noleggio (una ricarica) il costo non si misura: null, mai un numero negativo che abbassa la
  // spesa della sessione (S2 del collaudo del 5/12); il conto lo vede come ricarica e ferma i lanci fino a una firma nuova.
  const salito = Number.isFinite(dopo) && dopo - prima >= RUMORE_CREDITO;
  const costo = Number.isFinite(dopo) && !salito ? Math.max(0, Math.round((prima - dopo) * 1e4) / 1e4) : null;
  if (salito) log(`⚠️ Il credito è SALITO durante il noleggio (${dollari(prima)} → ${dollari(dopo)}): una ricarica? Il costo di questo noleggio non si misura dal credito. Ricontrolla su console.vast.ai; i prossimi lanci vogliono una firma nuova con --nuova-sessione.`);
  const esito = esitoGiro?.riuscito ? 'riuscito' : id ? 'fallito' : 'senza_noleggio';
  const provaOk = esito === 'riuscito' && !LUNGO && esitoGiro?.provaCorta === true;
  try {
    aggiungiRiga(FILE_REGISTRO, {
      tipo: 'noleggio', fase: 'chiuso', lancio: LANCIO, inizio: timbroOra(new Date(bl.t)), lavoro: L.id, motivo: MOTIVO, corto: !LUNGO,
      scheda: id ? { gpu: sc.gpu_name, gpu_ram_mb: sc.gpu_ram ?? null, macchina: sc.machine_id ?? null, offerta: sc.id ?? null, istanza: id, prezzo_ora: Math.round(prezzoVero * 1e4) / 1e4 } : null,
      tetto: TETTO, credito_prima: prima, credito_dopo: Number.isFinite(dopo) ? dopo : null, costo, ...(salito ? { credito_salito: true } : {}),
      stima: id ? Math.round(speso() * 1e4) / 1e4 : 0, esito, causa: esito === 'riuscito' ? null : (causaFine || esitoGiro?.causa || 'nessuna macchina noleggiata'),
      uscita: process.exitCode ?? null, impronta: IMPRONTA, prova_corta_ok: provaOk, ...(LUNGO && PROVA?.lancio ? { prova_lancio: PROVA.lancio } : {}),
    });
  } catch (e) { log(`❌ RIGA DI CHIUSURA NON SCRITTA nel registro delle spese (${e.message}): scrivila a mano, credito prima ${prima}, dopo ${dopo}.`); }
  // 3a: la prova corta vale solo se è riuscita sulla scheda vera, e solo dopo che la sua riga «riuscita» è nel registro
  if (provaOk) {
    try {
      scriviProva(FILE_PROVA, { versione: 1, quando: timbroOra(), lancio: LANCIO, lavoro: L.id, cartella, impronta: IMPRONTA, configurazione: CONFIG,
        scheda: { gpu: sc.gpu_name, gpu_ram_mb: sc.gpu_ram ?? null, macchina: sc.machine_id ?? null, istanza: id }, esito: { uscita: uscitaLavoro, immagini_fatte: esitoGiro.immagini, clip_fatte: esitoGiro.clip } });
      log(`PROVA CORTA RIUSCITA: scritta ${FILE_PROVA}. Per 48 ore il lancio lungo con questa stessa configurazione può partire (con la firma), su una ${sc.gpu_name} con --min-vram ${Math.ceil((QUOTA_MEMORIA * (sc.gpu_ram || 0)) / 1000)} o più.`);
    } catch (e) { log(`❌ prova corta riuscita ma ${FILE_PROVA} non scritto (${e.message}): il lancio lungo resterà fermo.`); }
  } else if (!LUNGO) log(`Prova corta NON riuscita${esitoGiro?.perche ? `: ${esitoGiro.perche}` : ''}. Nessuna prova scritta: il lancio lungo resta fermo.`);
  // 3b: il conto da dire a Nicola dopo ogni spesa, senza che lo chieda
  try { for (const r of righeConto(contaSpese(leggiRegistro(FILE_REGISTRO).righe), { file: FILE_REGISTRO })) log(r); } catch (e) { log('conto delle spese non fatto:', e.message); }
  if (process.exitCode !== 4 && !bl.nonDistrutta) { try { rmSync(BLOCCO, { force: true }); } catch { /* resta il blocco: lo si vede */ } } // con una macchina viva il blocco resta, con l'id
}
async function interrompi(nome, codice) {
  if (interrotto) return;
  interrotto = true;
  causaFine ??= nome;
  log(`${nome}: fermo tutto.`);
  // L7: un noleggio in volo si aspetta, poi si distrugge. Il suo errore lo gestisce anche il ramo che l'ha lanciato; qui lo si scrive e basta.
  if (inVolo) await Promise.race([inVolo.catch((e) => log('il noleggio in volo è finito con un errore:', e?.message || String(e))), dorme(60000)]);
  await distruggi(nome);
  await chiusura();
  process.exit(process.exitCode === 4 ? 4 : codice);
}
bl.t = Date.now();
process.on('SIGINT', () => interrompi('SIGINT (Ctrl-C)', 130));
process.on('SIGTERM', () => interrompi('SIGTERM', 143));
process.on('SIGHUP', () => interrompi('SIGHUP (terminale chiuso)', 129));
process.on('uncaughtException', (e) => { log('ERRORE NON PREVISTO:', e?.stack || String(e)); interrompi('errore non previsto', 3); });
process.on('unhandledRejection', (e) => { log('PROMESSA RESPINTA:', e?.stack || String(e)); interrompi('promessa respinta', 3); });

// il ponte n8n: ogni chiamata si riprova fino a 3 volte (risposta vuota = errore, trappola del 3/12) e ha un tempo massimo (L8)
async function ponte(percorso, dati = null, binario = false, { tentativi = 3, scadenzaMs = Infinity } = {}) {
  for (let k = 1; ; k++) {
    try { return await ponteUna(percorso, dati, binario, scadenzaMs); } catch (e) { if (k >= tentativi || interrotto || Date.now() > scadenzaMs) throw e; await dorme(k * 8000); }
  }
}
async function ponteUna(percorso, dati, binario, scadenzaMs) {
  const massimo = /^(file|carica)\//.test(percorso) ? 150000 : 60000;
  const ms = Math.max(1, Math.min(TO(massimo), scadenzaMs - Date.now()));
  const r = await fetch(PONTE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: `${base}/${S}/${percorso}`, dati }), signal: AbortSignal.timeout(ms) });
  if (r.status === 429) throw new Error(`ponte ${percorso}: 429 (troppe richieste)`);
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
// L10: la scheda è il computer di un terzo. Il nome di un file che manda NON decide dove si scrive: niente «..», niente percorsi
// assoluti, niente nomi strani, e lungo la strada niente collegamenti (symlink) che portino fuori dalla cartella del lavoro.
function destinazione(p) { // p è relativo a /work/out
  const pulito = typeof p === 'string' && p.length > 0 && p.length < 400 && !/[\0\\]/.test(p) && !isAbsolute(p) && p.split('/').every((x) => x && x !== '.' && x !== '..');
  if (!pulito) throw new Error(`nome di file rifiutato (esce dalla cartella del lavoro o è strano): ${JSON.stringify(String(p).slice(0, 80))}`);
  let dest;
  if (p === 'lavoro/esito.json') dest = join(cartella, 'esito.json');
  else if (p.startsWith('lavoro/uscite/')) dest = join(cartella, p.slice('lavoro/'.length));
  else dest = join(cartella, 'log-scheda', basename(p));
  if (!resolve(dest).startsWith(cartella + sep)) throw new Error(`percorso rifiutato (esce dalla cartella del lavoro): ${dest}`);
  return dest;
}
// crea le cartelle una alla volta, partendo dalla cartella del lavoro, e si ferma se una è un collegamento
function creaDentro(dir) {
  const rel = resolve(dir).slice(cartella.length + 1);
  let cur = cartella;
  for (const parte of rel ? rel.split(sep) : []) {
    cur = join(cur, parte);
    let st = null;
    try { st = lstatSync(cur); } catch { /* non c'è ancora */ }
    if (st) { if (st.isSymbolicLink() || !st.isDirectory()) throw new Error(`rifiuto di scrivere: ${cur} è un collegamento o non è una cartella`); } else mkdirSync(cur);
  }
}
function scriviSicuro(dest, buf) {
  try { if (lstatSync(dest).isSymbolicLink()) throw new Error(`rifiuto di scrivere: ${dest} è un collegamento`); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const fd = openSync(dest, FS.O_WRONLY | FS.O_CREAT | FS.O_TRUNC | (FS.O_NOFOLLOW || 0), 0o644);
  try { writeSync(fd, buf); } finally { closeSync(fd); }
}
async function prendi(p, byte, scadenzaMs = Infinity) {
  if (presi.get(p) === byte && byte !== undefined) return;
  const dest = destinazione(p);
  const buf = await ponte(`file/${p}`, null, true, scadenzaMs < Infinity ? { tentativi: 1, scadenzaMs } : {});
  creaDentro(dirname(dest));
  scriviSicuro(dest, buf);
  gbSu += buf.length / 1e9;
  presi.set(p, byte ?? buf.length);
}
const fallitiNelGiro = new Map(); // percorso → quante volte di fila non è arrivato durante il giro
// Nel giro lo scarico ha una scadenza (di serie un minuto per tutto il giro, un tentativo per file), controlla i soldi fra un file e l'altro
// con `ferma`, e un file che non arriva due giri di fila aspetta lo scarico finale (quarto collaudo, R3: ogni file appeso costava ~8 minuti alla cieca).
async function scarica(stato, { tutto = false, scadenzaMs = Infinity, ferma = null, nelGiro = false } = {}) {
  const adesso = Date.now() / 1000;
  const lista = (stato?.elenco || []).filter((f) => !f.p.includes('/archivio/') && (tutto || adesso - f.m > 20));
  for (const f of lista) {
    if (Date.now() > scadenzaMs) { log('tempo per lo scarico finito: mi fermo qui'); return; }
    if (ferma && ferma()) { log('scarico fermato: la spesa è arrivata al limite, i file che mancano li riprende lo scarico finale'); return; }
    if (nelGiro && (fallitiNelGiro.get(f.p) || 0) >= 2) continue;
    try { await prendi(f.p, f.b, scadenzaMs); fallitiNelGiro.delete(f.p); } catch (e) {
      if (nelGiro) fallitiNelGiro.set(f.p, (fallitiNelGiro.get(f.p) || 0) + 1);
      log(`non riesco a scaricare ${f.p}: ${e.message}`);
    }
  }
  if (tutto) for (const p of ['lavoro/esito.json', 'esegui.log', 'avvia.log', 'registro.txt', 'comfy.log', 'guardiano.log', 'pip.log', 'sonda.log']) {
    if (Date.now() > scadenzaMs) return;
    try { await prendi(p, undefined, scadenzaMs); } catch (e) { if (/rifiut/.test(e.message)) log(`non scarico ${p}: ${e.message}`); /* gli altri: non tutti i file ci sono sempre */ }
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
      scriviBlocco({ fase: 'noleggio', offerta_in_volo: o.id }); // se muore proprio ora, il prossimo lancio cerca per etichetta
      inVolo = vast('PUT', `/asks/${o.id}/`, {
        client_id: 'me', image: IMMAGINE, disk: MIN_DISCO, label: ETICHETTA, runtype: RUNTYPE,
        env: { [`-p ${PORTA}:${PORTA}`]: '1' }, onstart: onstartDi(S),
      });
      const r = await inVolo;
      inVolo = null;
      if (r.new_contract) {
        id = r.new_contract; sc = o; // L6: la scheda noleggiata è QUESTA, non la prima dell'elenco
        costoGbVero = o.inet_down_cost || 0; costoUpVero = o.inet_up_cost || 0; prezzoVero = o.pieno;
        scriviBlocco({ id, offerta: o.id, macchina: o.machine_id, gpu: o.gpu_name }); // da qui il prossimo lancio sa quale macchina distruggere, anche se questo muore
        break;
      }
    } catch (e) { inVolo = null; if (!/no_such_ask|not available/.test(e.message)) throw e; log(`offerta ${o.id} già presa, provo la prossima`); }
  }
  if (!id) throw new Error('nessuna delle prime 5 offerte era ancora libera');
  t0 = Date.now();
  if (interrotto) throw new Error('interrotto durante il noleggio');
  log(`Noleggiata: macchina ${id}. Aspetto che si accenda…`);
  for (let attesa = 0; ; attesa += 15) {
    if (interrotto) throw new Error('interrotto');
    if (attesa > 25 * 60 || Date.now() - t0 > 30 * 60e3) { segnaScartata(sc, 'non si è accesa in 25 minuti'); throw new Error('non si è accesa in 25 minuti (la segno fra le scartate)'); }
    await dorme(15000);
    try { istanza = (await vast('GET', `/instances/${id}/`)).instances || {}; } catch (e) { log('stato della macchina non letto:', e.message); continue; }
    const p = istanza.ports?.[`${PORTA}/tcp`]?.[0]?.HostPort;
    if (istanza.actual_status === 'running' && istanza.public_ipaddr && p) {
      base = `http://${String(istanza.public_ipaddr).trim()}:${p}`;
      try { const s0 = await ponte('stato'); if ('lanciato' in s0) break; } catch { /* il server non risponde ancora */ }
    }
    if (/^(error|exited)/.test(istanza.actual_status || '') || /^\s*error\b/i.test(istanza.status_msg || '')) { segnaScartata(sc, `${istanza.actual_status}: ${istanza.status_msg || ''}`); throw new Error(`stato ${istanza.actual_status}: ${istanza.status_msg} (la segno fra le scartate)`); }
  }
  // il prezzo VERO: il più alto fra quello pieno dell'offerta (col disco che noleggiamo) e quello dell'istanza accesa; mai una stima
  const prezzoIstanza = Number(istanza.dph_total);
  const daOfferta = sc.pieno;
  prezzoVero = Number.isFinite(prezzoIstanza) && prezzoIstanza > 0 ? Math.max(daOfferta, prezzoIstanza) : daOfferta;
  costoGbVero = Number.isFinite(Number(istanza.inet_down_cost)) ? Number(istanza.inet_down_cost) : costoGbVero;
  const trafficoVero = costoGbVero * GB_MODELLI;
  log(`Accesa in ${Math.round((Date.now() - t0) / 1000)} s. PREZZO VERO: ${prezzoVero.toFixed(4)} $/h (offerta col disco: ${daOfferta.toFixed(4)}; istanza: ${Number.isFinite(prezzoIstanza) && prezzoIstanza > 0 ? prezzoIstanza.toFixed(4) : 'non scritto da vast.ai'}), traffico ${costoGbVero.toFixed(4)} $/GB = ${trafficoVero.toFixed(2)} $.`);
  scriviBlocco({ t0, prezzo: prezzoVero, traffico: trafficoVero, tetto: TETTO, fase: 'carico' });
  if (prezzoVero > MAX_PREZZO * 1.25) throw new Error(`il prezzo vero (${prezzoVero} $/h) supera di troppo il massimo (${MAX_PREZZO} $/h)`);
  const errPrezzo = controllaPrezzoOra(prezzoVero);
  if (errPrezzo) throw new Error(errPrezzo);
  const errMinuti = controllaMinuti({ minutiEsegui: PREV.minutiEsegui / velocita(sc), costoTraffico: trafficoVero }, TETTO, prezzoVero);
  if (errMinuti) throw new Error(`al prezzo vero: ${errMinuti}`);
  const margine = Math.min(0.2, TETTO * 0.25);

  await ponte('carica/avvia.sh', avviaSh(prezzoVero, trafficoVero, t0).toString('base64'));
  await ponte('carica/sonda.py', lettura('sonda.py').toString('base64'));
  await ponte('carica/pacco.tgz', tgz.toString('base64'));
  if (!(await ponte('esegui')).ok) throw new Error('la scheda non ha avviato il lavoro');
  scriviBlocco({ fase: 'lavoro' });
  log('Lavoro lanciato sulla scheda (avvia.sh col prezzo e il traffico veri, poi esegui.py).');
  if (ENV.LANCIA_PROVA_ECCEZIONE) setTimeout(() => { if (ENV.LANCIA_PROVA_ECCEZIONE === 'promessa') Promise.reject(new Error('prova')); else throw new Error('prova'); }, 50); // solo per le prove: un errore imprevisto a lavoro avviato

  let firma = '', ultimoRegistro = Date.now(), ultimaNotizia = Date.now(), ultimoQuando = null;
  for (;;) {
    await dormeVero(SONDA_MS * PAUSA_X);
    if (interrotto) throw new Error('interrotto');
    if (secondiScorsi() / 3600 > MAX_ORE) throw new Error(`superato il massimo di ${MAX_ORE} ore`);
    const sp = speso();
    if (sp > TETTO - margine) { log(`Speso circa ${dollari(sp)} su ${TETTO} $: mi fermo prima del tetto.`); throw Object.assign(new Error('vicino al tetto di spesa'), { scarica: true }); }
    // il credito VERO vede anche le altre schede accese (vast.ai lo scala a scatti, quindi si tiene un margine)
    const vero = await credito().catch(() => null);
    if (vero !== null && vero < CREDITO_MIN + 0.15) throw Object.assign(new Error(`credito vero ${vero.toFixed(2)} $: vicino al minimo (${CREDITO_MIN} $)`), { scarica: true });
    if (prima - sp < CREDITO_MIN + 0.2) throw Object.assign(new Error(`vicino al credito minimo (${CREDITO_MIN} $)`), { scarica: true });
    // L9: se per 30 minuti la scheda non dà notizie nuove (ponte n8n morto, sonda ferma) non si paga fino al tetto per niente
    if (Date.now() - ultimaNotizia > 30 * 60e3 * PAUSA_X) throw Object.assign(new Error('nessuna notizia nuova dalla scheda da 30 minuti (ponte o sonda fermi)'), { scarica: true });
    let r;
    try { r = await ponte('stato'); } catch (e) {
      log('stato non letto:', e.message);
      // se la scheda non risponde si guarda subito lo stato vero su vast.ai (trappola del 3/12: una A6000 «exited» e 30 minuti persi)
      const i = (await vast('GET', `/instances/${id}/`).catch(() => null))?.instances;
      const scadutoGuardiano = ultimoStato?.guardiano?.scade_alle && ultimoStato.guardiano.scade_alle < Date.now() / 1000;
      if (i && !i.actual_status && !Object.keys(i).length) {
        if (scadutoGuardiano) throw new Error('la macchina non c\'è più: l\'ha distrutta il guardiano sulla scheda a tetto finito (L5: niente scheda scartata)');
        throw new Error('la macchina non esiste più su vast.ai (distrutta dal guardiano o dal ponte della scheda?)');
      }
      if (i?.actual_status && i.actual_status !== 'running') {
        if (scadutoGuardiano) throw new Error(`la scheda è ferma (${i.actual_status}) perché il guardiano ha scattato a tetto finito: NON la segno fra le scartate`);
        segnaScartata(sc, `${i.actual_status}: ${i.status_msg || ''}`); throw new Error(`la scheda si è spenta da sola (${i.actual_status}): la segno fra le scartate`);
      }
      continue;
    }
    const s = r.stato || {};
    ultimoStato = s;
    // R4: una scheda che dice «a mano» non ha nessun difensore proprio (mancano le chiavi dell'istanza): da qui in avanti dipenderebbe solo da questo programma
    if (/^a-mano/.test(String(s.spegnimento || ''))) throw Object.assign(new Error(`LA SCHEDA DICE «${s.spegnimento}»: sulla scheda NON c'è un difensore che la distrugga. Non vado avanti: scarico quello che c'è e distruggo`), { scarica: true });
    // sensore gratuito: se il guardiano doveva aver distrutto da più di 2 minuti e la scheda risponde ancora, il guardiano NON funziona
    const scadeG = s.guardiano?.scade_alle;
    if (scadeG && Date.now() / 1000 > scadeG + 120) throw Object.assign(new Error(`IL GUARDIANO SULLA SCHEDA DOVEVA GIÀ AVER DISTRUTTO (scaduto da ${Math.round((Date.now() / 1000 - scadeG) / 60)} min) MA LA SCHEDA RISPONDE ANCORA: il guardiano non funziona. Distruggo io`), { scarica: true });
    if (s.quando !== ultimoQuando) { ultimoQuando = s.quando; ultimaNotizia = Date.now(); }
    const nuova = JSON.stringify([s.esito?.stato, s.esito?.scene, (s.elenco || []).length, s.fine?.uscita]);
    if (nuova !== firma) {
      firma = nuova; ultimoRegistro = Date.now();
      log(`stato: ${s.esito?.stato || '(prepara)'} · scene ${JSON.stringify(s.esito?.scene || {})} · file pronti ${(s.elenco || []).length} · speso ~${dollari(sp)}`);
    } else if (Date.now() - ultimoRegistro > 5 * 60e3 * PAUSA_X) {
      ultimoRegistro = Date.now();
      log(`ancora qui (speso ~${dollari(sp)}, disco libero ${s.disco_libero_gb ?? '?'} GB); ultime righe:\n${(r.registro || '').trim().split('\n').slice(-3).join('\n')}`);
    }
    await scarica(s, { scadenzaMs: Date.now() + TO(60000), ferma: () => speso() > TETTO - margine, nelGiro: true }); // a mano a mano: se la macchina cade, il fatto resta
    if (s.fine) { uscitaLavoro = s.fine.uscita; break; }
  }
  log(`Il lavoro è finito sulla scheda (uscita ${uscitaLavoro}${ultimoStato?.spegnimento ? `; spegnimento: ${ultimoStato.spegnimento}` : ''}). Scarico tutto.`);
  await scarica(ultimoStato, { tutto: true, scadenzaMs: Date.now() + TO(300000) });
  const stFinale = await ponte('stato').then((x) => x.stato).catch(() => null);
  if (stFinale) await scarica(stFinale, { tutto: true, scadenzaMs: Date.now() + TO(300000) });
  log(`Scaricati ${presi.size} file in ${cartella}.`);
  process.exitCode = uscitaLavoro === 0 ? 0 : uscitaLavoro === 1 ? 1 : 3;
  // il giro è riuscito? lo dice esito.json appena scaricato (quello vecchio è stato archiviato all'inizio), altrimenti l'ultimo stato della sonda
  let esitoScheda = null;
  try { esitoScheda = JSON.parse(readFileSync(join(cartella, 'esito.json'), 'utf8')); } catch { esitoScheda = ultimoStato?.esito || null; }
  esitoGiro = valutaGiro({ uscitaLavoro, esito: esitoScheda, L });
} catch (e) {
  causaFine ??= e.message;
  log('FERMO:', e.message);
  process.exitCode = 3;
  // fermi per tetto, credito, ore o silenzio: si prova a portare a casa quello che c'è, per al massimo 3 minuti veri e prima di distruggere (L8)
  if (e.scarica && id && !distruzione && !interrotto) {
    const scadenzaMs = Date.now() + TO(180000);
    try { log('Scarico quello che c\'è (al massimo 3 minuti).'); await scarica(ultimoStato || (await ponte('stato', null, false, { tentativi: 1, scadenzaMs })).stato, { tutto: true, scadenzaMs }); } catch (e2) { log('scarico non riuscito:', e2.message); }
  }
} finally {
  if (!interrotto) { await distruggi('lavoro finito o fermato'); await chiusura(); }
}
