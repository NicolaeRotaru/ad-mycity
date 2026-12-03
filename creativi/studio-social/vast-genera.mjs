// Foto, voci e clip video dei contenuti social, fatte su una scheda noleggiata su vast.ai con modelli gratuiti.
// Decisione di Nicola del 3/12/2026: «Tutto su vast.ai». L'AI Gateway non si usa più per i contenuti.
//
// Uso (da questa cartella, nei contenitori cloud con NODE_USE_ENV_PROXY=1):
//   node vast-genera.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json \
//                        --calendario ../../consegne/social/sdg/calendario-30-giorni.json --da 2026-12-17 --a 2026-12-30 \
//                        [--solo foto,voci,clip] [--max-foto N] [--max-voci N] [--max-clip N] [--passi 40]
//                        [--clip-per-reel 2] [--min-vram 46] [--max-prezzo 1] [--max-ore 3] [--tetto 5] [--credito-minimo 6] [--via]
//                        [--voce-motore qwen3] [--rifai-voci] [--prese-voce 3] [--min-disco 200] [--min-ram 90]
//   --voce-motore qwen3 = voce disegnata a parole (Qwen3-TTS, Apache 2.0), letta DI FILA e tagliata per scena con Whisper;
//   --rifai-voci rifà anche le voci già fatte (le vecchie vanno in voci-archiviate/, non si cancellano).
//   Senza --via fa solo il preventivo: cosa farebbe, quale scheda, quanto costa all'ora. Con --via noleggia davvero (🔴, spesa).
//   --prova = 3 foto, 1 voce e 1 clip (la foto della clip fra le tre).
//
// Come escono i file. Il contenitore dell'AD non raggiunge gli IP delle schede (il proxy li rifiuta), n8n sì.
// Sulla scheda gira vast/ponte.py, un server minuscolo con un percorso segreto nuovo a ogni noleggio.
// Il flusso n8n «AD · Ponte vast.ai» (Oyo8uRqRuJg2hdXB) riceve da qui {url, dati}, lo inoltra alla scheda e rimanda la risposta.
// Sulla scheda non c'è nessuna chiave: solo il segreto del percorso, che non apre nessun servizio.
//
// Sicurezza dei soldi: legge il credito prima e dopo; scheda da ≥ 48 GB ≤ --max-prezzo $/h e reliability2 ≥ 0,98; distrugge la macchina
// alla fine, anche in caso di errore o di Ctrl-C; si ferma da solo dopo --max-ore; ricontrolla che non resti nessuna macchina.
//
// Uscite (uguali a genera-foto.mjs e genera-voce.mjs, così rendi.mjs non cambia):
//   foto-ai/<id>.jpg + foto-ai/registro.json · voci/<reel>/<n>.mp3 + durate.json · video-ai/<id>/f0001.jpg… (30 fps) + clip.mp4
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, renameSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const DIR = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const args = (k) => argv.flatMap((a, i) => (a === '--' + k ? [argv[i + 1]] : []));
const ha = (k) => argv.includes('--' + k);
const PROVA = ha('prova');
const CAL = args('calendario').map((c) => resolve(c));
const DA = arg('da', '0000'), A = arg('a', '9999');
const SOLO = (arg('solo', 'foto,voci,clip')).split(',');
const MAXF = Number(arg('max-foto', PROVA ? 3 : 1e9)), MAXV = Number(arg('max-voci', PROVA ? 1 : 1e9)), MAXC = Number(arg('max-clip', PROVA ? 1 : 1e9));
const PASSI = Number(arg('passi', 30));
// 81 fotogrammi a 24 al secondo = 3,4 s: ogni frase dei reel dura circa 3 s (misurato il 3/12), e la clip costa ~0,6 volte quella da 5 s
const FOTOGRAMMI = Number(arg('fotogrammi', 81));
const VOCE_MOTORE = arg('voce-motore', 'kokoro'); // kokoro | qwen3 (voce disegnata a parole, letta di fila: più umana)
const RIFAI_VOCI = argv.includes('--rifai-voci'); // rifà le voci già fatte: le vecchie si ARCHIVIANO in voci-archiviate/
const MIN_DISCO = Number(arg('min-disco', 200)), MIN_RAM = Number(arg('min-ram', 90)); // GB: per un lavoro di sole voci bastano 60 e 16
const MIN_VRAM = Number(arg('min-vram', 46)); // GB: Qwen-Image (20 miliardi di parametri) vuole una scheda da 48 GB
const CLIP_PER_REEL = Number(arg('clip-per-reel', 2)); // Nicola, 3/12 verso le 18:40: «16 clip», cioè gancio e finale di ogni reel virale
const CREDITO_MIN = Number(arg('credito-minimo', 0)); // il credito sotto cui non si scende (10 $ iniziali − 4 $ = 6)
const MAX_PREZZO = Number(arg('max-prezzo', 1));
const MAX_ORE = Number(arg('max-ore', 3));
const TETTO = Number(arg('tetto', 5)); // spesa massima di questo lavoro (Nicola, 3/12: 5 $)
const VIA = ha('via');
// --riprendi <id>: si aggancia a una macchina già accesa che sta lavorando (stesso calendario), senza noleggiare né ricaricare.
// Serve quando il programma che l'ha noleggiata va fermato (es. per cambiare il freno) senza distruggere la macchina
// e senza ripagare il download dei modelli. --prima = credito all'inizio del noleggio, --gb-scaricati = GB già scaricati.
const RIPRENDI = arg('riprendi', null);
// Più schede in parallelo (Nicola, 3/12 ~21:35: «più veloce»): --inverti fa le foto dalla fine dell'elenco, così due schede
// si incontrano a metà; --parte k/n prende solo una parte delle clip (la k-esima di n), così n schede si dividono le clip.
const INVERTI = ha('inverti');
// filtri sulle clip (espressioni regolari sull'id): servono a dare a una scheda le clip che dipendono dalle foto che rifà lei
const CLIP_FILTRO = arg('clip-filtro', null), CLIP_ESCLUDI = arg('clip-escludi', null);
const [PARTE_K, PARTE_N] = (arg('parte', '1/1')).split('/').map(Number);
const IMMAGINE = 'pytorch/pytorch:2.7.1-cuda12.8-cudnn9-runtime';
const PONTE = 'https://n8n-shdy.sliplane.app/webhook/vast-ponte-335bdc829bd5d8d43ed6cde9';
const VAST = 'https://console.vast.ai/api/v0';
const VOCE = { mycity: 'if_sara', sdg: 'im_nicola' }; // Kokoro: voce femminile per MyCity, maschile per SDG
// Qwen3-TTS: la voce si DISEGNA con una descrizione (nessuna persona vera clonata) e una frase di prova;
// poi la stessa voce legge i reel. Misurato il 3/12: Kokoro prendeva 3-4 su 10 di naturalezza da Gemini.
const PERSONA = {
  mycity: { istruzione: 'Female, early thirties, native Italian from northern Italy (Emilia), warm and slightly husky mid-low voice. She talks casually to a friend, like a voice message: relaxed conversational rhythm, small natural breaths and short pauses, a smile in her voice, a light touch of playful irony. Not a radio announcer, not an advertisement, not reading a script.',
    frase: 'Allora, ti devo raccontare una cosa. Sabato mattina ero lì in macchina, giravo in tondo… e la mia amica? Aveva già fatto tutto dal divano. Pazzesco, no?' },
  sdg: { istruzione: 'Male, mid thirties, native Italian from northern Italy, warm baritone voice. He talks casually and confidently, like explaining something to a friend over coffee: natural rhythm, small breaths, a relaxed smile in the voice. Not a radio announcer, not an advertisement.',
    frase: 'Guarda, te lo dico in due parole. Una foto fatta bene vale più di dieci post buttati lì. E si vede subito, eh.' },
};
const STILE = {
  mycity: 'Editorial documentary photograph, natural warm light, terracotta, ochre and olive tones, gentle film grain, true-to-life textures, shot on full-frame camera. Emilia-Romagna small historic town mood, winter.',
  sdg: 'Cinematic editorial photograph, modern creative-agency mood, deep blacks, soft practical lights with subtle violet and lime accents, true-to-life textures, shot on full-frame camera.',
};
const VIETATO = 'No text, no letters, no logos, no watermark, no readable signs, no recognizable real landmark, no identifiable faces.';
// Trappola del 3/12 sera: Qwen-Image sa scrivere, e scriveva DENTRO le foto i pezzi del prompt («No readable», «50mm f/8»).
// Per lui il prompt si ripulisce dalle negazioni e dall'obiettivo, e si descrive in positivo quello che si vuole.
const POSITIVO = 'Unbranded objects, blank labels and plain surfaces; people only as hands cropped at the wrists or tiny distant figures seen from behind.';
const pulisci = (t) => t.replace(/\b\d{2,3}\s?mm\b/gi, '').replace(/f\/\d+(\.\d+)?/gi, '').replace(/(^|[,.]\s*)(no|without)\b[^,.]*/gi, '$1').replace(/\s*,\s*(,\s*)+/g, ', ').replace(/\s*\.\s*(\.\s*)+/g, '. ').replace(/[,\s]+\./g, '.').trim();
const ora = () => new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' });
const log = (...m) => console.log(`[${ora()}]`, ...m);
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- 1. il lavoro, dal calendario ----------
const voci = CAL.flatMap((c) => JSON.parse(readFileSync(c, 'utf8'))).filter((v) => v.giorno >= DA && v.giorno <= A);
let clip = [];
if (SOLO.includes('clip')) for (const v of voci) for (const c of v.video_ai || []) {
  if (existsSync(join(DIR, 'video-ai', c.id, 'f0001.jpg'))) continue;
  // solo alcune clip per reel, distribuite dal gancio al finale (con 2: la prima e l'ultima)
  const tutte = v.video_ai, k = tutte.indexOf(c);
  const scelte = CLIP_PER_REEL >= tutte.length ? tutte.map((_, i) => i) : CLIP_PER_REEL <= 1 ? [0] : Array.from({ length: CLIP_PER_REEL }, (_, i) => Math.round((i * (tutte.length - 1)) / (CLIP_PER_REEL - 1)));
  if (!scelte.includes(k)) continue;
  if (CLIP_FILTRO && !new RegExp(CLIP_FILTRO).test(c.id)) continue;
  if (CLIP_ESCLUDI && new RegExp(CLIP_ESCLUDI).test(c.id)) continue;
  clip.push({ id: c.id, prompt: c.prompt.replace(/,?\s*5 seconds/i, ''), voce: v.id, marchio: v.marchio });
}
clip = clip.filter((_, i) => i % PARTE_N === PARTE_K - 1).slice(0, MAXC);
const servonoPerClip = new Set(clip.map((c) => c.id));
let foto = [];
if (SOLO.includes('foto') || clip.length) for (const v of voci) for (const f of v.foto_ai || []) {
  if (existsSync(join(DIR, 'foto-ai', `${f.id}.jpg`))) continue;
  if (!SOLO.includes('foto') && !servonoPerClip.has(f.id)) continue;
  const formato = f.formato === '4:5' ? '4:5' : f.formato === '1:1' ? '1:1' : '9:16';
  // misure vicine a quelle su cui Qwen-Image è allenato (multipli di 16); poi si porta a 1080 di larghezza
  const [w, h] = formato === '9:16' ? [1024, 1824] : formato === '4:5' ? [1088, 1360] : [1328, 1328];
  foto.push({ id: f.id, w, h, formato, voce: v.id, marchio: v.marchio, prompt: `${pulisci(f.prompt)} ${STILE[v.marchio] || STILE.mycity} ${POSITIVO}` });
}
// prima le foto che servono alle clip (una clip parte dalla sua foto)
foto.sort((a, b) => servonoPerClip.has(b.id) - servonoPerClip.has(a.id));
foto = foto.slice(0, Math.max(MAXF, [...servonoPerClip].filter((id) => foto.some((f) => f.id === id)).length));
if (INVERTI) foto.reverse();
let reel = [];
if (SOLO.includes('voci')) for (const v of voci) {
  if (v.formato !== 'reel' || !(v.scene || []).some((s) => s.voce) || (!RIFAI_VOCI && existsSync(join(DIR, 'voci', v.id, 'durate.json')))) continue;
  reel.push({ id: v.id, frasi: v.scene.map((s) => s.voce || ''), voce: VOCE[v.marchio] || 'if_sara', persona: PERSONA[v.marchio] ? v.marchio : 'mycity', tono: v.voce_tono || '' });
}
reel = reel.slice(0, MAXV);
// foto già fatte che servono alle clip: si caricano sulla scheda
const daCaricare = clip.filter((c) => !foto.some((f) => f.id === c.id) && existsSync(join(DIR, 'foto-ai', `${c.id}.jpg`))).map((c) => c.id);
const lavoro = {
  foto: foto.map(({ id, w, h, prompt }) => ({ id, w, h, prompt })),
  voci: reel,
  voce_motore: VOCE_MOTORE,
  voce_stile: arg('voce-stile', 'copia'), // copia (una voce di prova, poi copiata) | disegno (ogni reel col suo tono)
  persone: VOCE_MOTORE === 'qwen3' ? Object.fromEntries([...new Set(reel.map((r) => r.persona))].map((n) => [n, PERSONA[n]])) : undefined,
  prese_voce: Number(arg('prese-voce', 3)),
  clip: clip.map(({ id, prompt }) => ({ id, prompt })),
  opzioni_clip: { w: 704, h: 1280, fotogrammi: FOTOGRAMMI, passi: PASSI, guida: 5.0 },
};
log(`Lavoro: ${foto.length} foto, ${reel.length} reel con voce (${reel.reduce((a, r) => a + r.frasi.filter(Boolean).length, 0)} frasi), ${clip.length} clip.`);
if (!foto.length && !reel.length && !clip.length) { log('Niente da fare.'); process.exit(0); }

// ---------- 2. vast.ai ----------
async function vast(metodo, percorso, corpo) {
  const r = await fetch(percorso.startsWith('http') ? percorso : VAST + percorso, {
    method: metodo, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer il-proxy-mette-quella-vera' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { testo: t.slice(0, 300) }; }
  if (!r.ok) throw new Error(`vast ${metodo} ${percorso}: ${r.status} ${t.slice(0, 300)}`);
  return j;
}
// le schede (machine_id) che si sono spente da sole non si noleggiano più
const FILE_SCARTATE = join(DIR, 'vast', 'schede-scartate.json');
const leggiScartate = () => { try { return JSON.parse(readFileSync(FILE_SCARTATE, 'utf8')); } catch { return {}; } };
function segnaScartata(o, motivo) {
  const x = leggiScartate();
  x[o.machine_id] = { gpu: o.gpu_name, luogo: o.geolocation, motivo: String(motivo).slice(0, 200), quando: ora() };
  writeFileSync(FILE_SCARTATE, JSON.stringify(x, null, 1));
}
// più programmi possono scaricare insieme: il registro si rilegge prima di ogni scrittura e si scrive per sostituzione
function aggiornaRegistro(file, chiave, voce) {
  let r = {};
  try { r = JSON.parse(readFileSync(file, 'utf8')); } catch { /* nuovo */ }
  r[chiave] = voce;
  writeFileSync(file + '.tmp' + process.pid, JSON.stringify(r, null, 1));
  renameSync(file + '.tmp' + process.pid, file);
}
const credito = async () => (await vast('GET', '/users/current/')).credit;
async function offerte() {
  const q = {
    gpu_ram: { gte: MIN_VRAM * 1000 }, num_gpus: { eq: 1 }, rentable: { eq: true }, rented: { eq: false }, reliability2: { gte: 0.98 },
    // inet_down ≥ 1000: 58 GB di Qwen-Image, con meno di 1 Gbit/s il download costa più del lavoro
    direct_port_count: { gte: 1 }, inet_down: { gte: 1000 }, disk_space: { gte: MIN_DISCO }, cpu_ram: { gte: MIN_RAM * 1000 },
    cuda_max_good: { gte: 12.8 }, dph_total: { lte: MAX_PREZZO }, type: 'on-demand', order: [['dph_total', 'asc']],
  };
  const j = await vast('GET', `/bundles/?q=${encodeURIComponent(JSON.stringify(q))}`);
  // niente host in Cina, Hong Kong e Russia: lì Hugging Face è lento o bloccato
  // solo schede da lavoro note: le GB10 (DGX Spark) hanno un processore ARM e l'immagine x86 non ci gira; le CMP sono schede da mining strozzate
  const scartate = leggiScartate();
  return (j.offers || []).filter((o) => !/\b(CN|HK|RU)\b/.test(o.geolocation || '') && /RTX PRO|L40|A40|A6000|6000Ada|5880Ada|A100|H100|RTX 3090|RTX 4090|RTX 5090|RTX A5000|RTX 4080/.test(o.gpu_name || '') && !/CMP/.test(o.gpu_name || '') && !scartate[o.machine_id]);
}

let prima = await credito();
if (RIPRENDI && arg('prima', null)) prima = Number(arg('prima'));
log(`Credito vast.ai prima: ${prima.toFixed(2)} $ (tetto di questo lavoro: ${TETTO} $)`);
const lista = RIPRENDI ? [] : await offerte();
if (!RIPRENDI && !lista.length) { log('Nessuna scheda adatta sotto il prezzo massimo.'); process.exit(1); }
// Trappola pagata il 3/12 (1,13 $ su una prova da 1,17): molti proprietari fanno pagare il download a gigabyte
// (inet_down_cost, in $ per GB). I modelli pesano ~94 GB: la scheda si sceglie sul costo TOTALE, ore più download.
const GB_MODELLI = RIPRENDI ? Number(arg('gb-scaricati', 94)) : (foto.length ? 58 : 0) + (clip.length ? 35 : 0) + (reel.length ? (VOCE_MOTORE === 'qwen3' ? 11 : 1) : 0);
// tempi misurati il 3/12 sulla RTX 6000 Ada: foto ~60 s con offload (~25 s attesi con il modello fisso sulla scheda),
// clip 470 s a 40 passi e 121 fotogrammi; preparazione e download ~10 min
const oreLavoro = (foto.length * 25 + reel.length * (VOCE_MOTORE === 'qwen3' ? 120 : 15) + clip.length * PASSI * 12 * Math.pow(FOTOGRAMMI / 121, 1.2)) / 3600;
// velocità rispetto alla RTX 6000 Ada (misurata): le schede Ampere (A40, A6000) vanno circa a metà. Stime, non misure.
const VELOCITA = [[/H100/, 2], [/A100/, 1.2], [/L40S/, 1.1], [/6000Ada|RTX PRO 6000/, 1], [/RTX PRO 5000|5880Ada|L40\b/, 0.9], [/A40|A6000/, 0.55]];
const velocita = (o) => (VELOCITA.find(([r]) => r.test(o.gpu_name || '')) || [null, 0.5])[1];
const oreDi = (o) => oreLavoro / velocita(o) + 10 / 60;
const banda = (o) => (o.inet_down_cost || 0) * GB_MODELLI;
const costoTot = (o) => oreDi(o) * o.dph_total + banda(o);
lista.sort((a, b) => costoTot(a) - costoTot(b));
let sc = lista[0];
let istanza = null;
if (RIPRENDI) {
  istanza = (await vast('GET', `/instances/${RIPRENDI}/`)).instances || {};
  if (istanza.actual_status !== 'running') { log(`La macchina ${RIPRENDI} non è accesa (${istanza.actual_status}): niente da riprendere.`); process.exit(1); }
  sc = { id: RIPRENDI, gpu_name: istanza.gpu_name, dph_total: istanza.dph_total, reliability2: istanza.reliability2 || 0, geolocation: istanza.geolocation,
    machine_id: istanza.machine_id, inet_down_cost: Number(arg('costo-download', istanza.inet_down_cost ?? 0)) };
}
const stimaOre = oreDi(sc);
log(`Scheda: ${sc.gpu_name}, ${sc.dph_total.toFixed(3)} $/h + download ${(sc.inet_down_cost || 0).toFixed(4)} $/GB, affidabilità ${sc.reliability2.toFixed(3)}, ${sc.geolocation}, offerta ${sc.id}`);
log(`Durata stimata: ${stimaOre.toFixed(1)} h · scheda ${(stimaOre * sc.dph_total).toFixed(2)} $ + download di ${GB_MODELLI} GB ${banda(sc).toFixed(2)} $ = circa ${costoTot(sc).toFixed(2)} $ (tetto ore: ${MAX_ORE}).`);
if (!VIA) { log('Solo preventivo: aggiungi --via per noleggiare (spesa vera, serve la firma di Nicola).'); process.exit(0); }
if (costoTot(sc) > TETTO) { log('La stima supera il tetto: non noleggio.'); process.exit(1); }
if (CREDITO_MIN && prima - costoTot(sc) < CREDITO_MIN) { log(`La stima porterebbe il credito sotto ${CREDITO_MIN} $: non noleggio.`); process.exit(1); }

let S = randomBytes(16).toString('hex');
const PORTA = 8080;
const pontePy = gzipSync(readFileSync(join(DIR, 'vast', 'ponte.py'))).toString('base64');
const onstart = `mkdir -p /work && echo '${pontePy}' | base64 -d | gunzip > /work/ponte.py && cd /work && PONTE_SEGRETO=${S} nohup python3 ponte.py ${PORTA} > /work/ponte.log 2>&1 &`;

let id = null;
let finito = false;
async function distruggi(motivo) {
  if (!id || finito) return;
  finito = true;
  log(`Distruggo la macchina ${id} (${motivo})…`);
  for (let k = 1; k <= 5; k++) {
    try { await vast('DELETE', `/instances/${id}/`); log('Distrutta.'); break; } catch (e) { log(`tentativo ${k} fallito: ${e.message}`); await dorme(5000); }
  }
}
process.on('SIGINT', async () => { await distruggi('interrotto a mano'); process.exit(130); });
process.on('SIGTERM', async () => { await distruggi('fermato'); process.exit(143); });

// Trappola pagata il 3/12: con quattro schede insieme il ponte n8n a volte risponde vuoto anche se la scheda è viva.
// Ogni chiamata si riprova fino a 3 volte prima di arrendersi (caricare due volte lo stesso file non fa danni).
async function ponte(percorso, dati = null, binario = false) {
  for (let k = 1; ; k++) {
    try { return await ponteUna(percorso, dati, binario); } catch (e) { if (k >= 3) throw e; await dorme(k * 8000); }
  }
}
async function ponteUna(percorso, dati = null, binario = false) {
  const r = await fetch(PONTE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: `${base}/${S}/${percorso}`, dati }) });
  if (!r.ok) throw new Error(`ponte ${percorso}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  const buf = Buffer.from(await r.arrayBuffer());
  // Trappola pagata il 3/12: se la scheda non risponde, n8n chiude con 200 e corpo VUOTO. Vuoto = errore, sempre.
  if (!buf.length) throw new Error(`ponte ${percorso}: risposta vuota (la scheda non risponde o il ponte è fallito)`);
  if (binario) return buf;
  const j = JSON.parse(buf.toString('utf8'));
  if (j.errore) throw new Error(`ponte ${percorso}: ${j.errore}`);
  return j;
}

let base = '';
// in ripresa il tempo (e quindi la spesa) si conta dall'accensione vera della macchina
const t0 = RIPRENDI && istanza?.start_date ? istanza.start_date * 1000 : Date.now();
const misure = { avvio_s: null, modelli_e_lavoro_s: null };
try {
 if (RIPRENDI) {
  id = RIPRENDI;
  S = ((istanza.onstart || '').match(/PONTE_SEGRETO=([a-f0-9]+)/) || [])[1];
  const p = istanza.ports?.[`${PORTA}/tcp`]?.[0]?.HostPort;
  if (!S || !p) throw new Error('non trovo il segreto o la porta della macchina da riprendere');
  base = `http://${istanza.public_ipaddr.trim()}:${p}`;
  log(`Riprendo la macchina ${id} (${sc.gpu_name}, ${sc.dph_total.toFixed(3)} $/h), accesa da ${Math.round((Date.now() - t0) / 60000)} min.`);
 } else {
  // le offerte economiche spariscono in pochi secondi: si prova la successiva, fino a 5
  for (const o of lista.slice(0, 5)) {
    try {
      const r = await vast('PUT', `/asks/${o.id}/`, {
        client_id: 'me', image: IMMAGINE, disk: MIN_DISCO, label: 'mycity-social', runtype: 'ssh_direc ssh_proxy',
        env: { [`-p ${PORTA}:${PORTA}`]: '1' }, onstart,
      });
      if (r.new_contract) { id = r.new_contract; sc = o; break; }
    } catch (e) { if (!/no_such_ask|not available/.test(e.message)) throw e; log(`offerta ${o.id} già presa, provo la prossima`); }
  }
  if (!id) throw new Error('nessuna delle prime 5 offerte era ancora libera');
  log(`Scheda presa: ${sc.gpu_name}, ${sc.dph_total.toFixed(3)} $/h, ${sc.geolocation}.`);
  log(`Noleggiata: macchina ${id}. Aspetto che si accenda…`);
  // ---------- 3. accensione ----------
  for (;;) {
    if (Date.now() - t0 > 25 * 60e3) throw new Error('non si è accesa in 25 minuti');
    await dorme(15000);
    const i = (await vast('GET', `/instances/${id}/`)).instances || {};
    const p = i.ports?.[`${PORTA}/tcp`]?.[0]?.HostPort;
    if (i.actual_status === 'running' && i.public_ipaddr && p) {
      base = `http://${i.public_ipaddr.trim()}:${p}`;
      try { const s0 = await ponte('stato'); if ('lanciato' in s0) break; } catch { /* il server non risponde ancora */ }
    }
    // Trappola pagata il 3/12: durante il caricamento status_msg elenca i pacchetti installati («liberror-perl»…),
    // quindi la parola «error» dentro il messaggio non vuol dire niente: conta solo lo stato o un messaggio che COMINCIA con Error.
    if (/^(error|exited)/.test(i.actual_status || '') || /^\s*error\b/i.test(i.status_msg || '')) throw new Error(`stato ${i.actual_status}: ${i.status_msg}`);
  }
  misure.avvio_s = Math.round((Date.now() - t0) / 1000);
  log(`Accesa in ${misure.avvio_s} s. Carico il lavoro.`);
  for (const nome of ['avvia.sh', 'lavoro.py']) await ponte(`carica/${nome}`, readFileSync(join(DIR, 'vast', nome)).toString('base64'));
  await ponte('carica/lavoro.json', Buffer.from(JSON.stringify(lavoro)).toString('base64'));
  for (const fid of daCaricare) await ponte(`carica/img-${fid}.jpg`, readFileSync(join(DIR, 'foto-ai', `${fid}.jpg`)).toString('base64'));
  if (!(await ponte('esegui')).ok) throw new Error('la scheda non ha avviato il lavoro');
  await dorme(20000);
  const s1 = await ponte('stato');
  if (/No such file/.test(s1.registro || '')) throw new Error('i file non sono arrivati sulla scheda: ' + s1.registro.slice(-300));
 }
  const t1 = Date.now();

  // ---------- 4. avanzamento e scarico a mano a mano ----------
  const presi = { foto: new Set(), voci: new Set(), clip: new Set() };
  const reg = existsSync(join(DIR, 'foto-ai', 'registro.json')) ? JSON.parse(readFileSync(join(DIR, 'foto-ai', 'registro.json'), 'utf8')) : {};
  const regV = existsSync(join(DIR, 'video-ai', 'registro.json')) ? JSON.parse(readFileSync(join(DIR, 'video-ai', 'registro.json'), 'utf8')) : {};
  let ultimoAvanzamento = Date.now(), ultimoRegistro = Date.now(), firma = '';
  let st = {};
  for (;;) {
    await dorme(30000);
    const spesoOre = (Date.now() - t0) / 3600e3;
    if (spesoOre > MAX_ORE) throw new Error(`superato il tetto di ${MAX_ORE} ore`);
    const speso = spesoOre * sc.dph_total + banda(sc);
    // il margine è 0,2 $ sui lavori grandi, un quarto del tetto sui piccoli (con --tetto 0.2 si fermava subito: 4/12)
    if (speso > TETTO - Math.min(0.2, TETTO * 0.25)) throw new Error('vicino al tetto di spesa');
    // il credito VERO vede anche le altre schede accese in parallelo (vast.ai lo scala a scatti, quindi si tiene un margine)
    const vero = await credito().catch(() => null);
    if (CREDITO_MIN && vero !== null && vero < CREDITO_MIN + 0.15) throw new Error(`credito vero ${vero.toFixed(2)} $: vicino al minimo (${CREDITO_MIN} $)`);
    if (CREDITO_MIN && prima - speso < CREDITO_MIN + 0.2) throw new Error(`vicino al credito minimo (${CREDITO_MIN} $)`);
    let risposta;
    try { risposta = await ponte('stato'); } catch (e) {
      log('stato non letto:', e.message);
      // Trappola pagata il 3/12: la scheda A6000 di Florida si è spenta da sola («exited») e il programma aspettava 30 minuti.
      // Se la scheda non risponde, si guarda subito lo stato vero su vast.ai.
      const i = (await vast('GET', `/instances/${id}/`).catch(() => ({}))).instances || {};
      if (i.actual_status && i.actual_status !== 'running') {
        segnaScartata(sc, `${i.actual_status}: ${i.status_msg || ''}`);
        throw new Error(`la scheda si è spenta da sola (${i.actual_status}, ${i.intended_status || ''}): la segno fra le scartate`);
      }
      continue;
    }
    st = risposta.stato || {};
    const f = st.fatti || { foto: [], voci: [], clip: [] };
    const nuovaFirma = JSON.stringify([st.fase, f.foto.length, f.voci.length, f.clip.length]);
    if (nuovaFirma !== firma) { firma = nuovaFirma; ultimoAvanzamento = Date.now(); ultimoRegistro = Date.now(); log(`fase: ${st.fase || '(prepara)'} · foto ${f.foto.length} · voci ${f.voci.length} · clip ${f.clip.length}`); }
    else if (Date.now() - ultimoRegistro > 5 * 60e3) { ultimoRegistro = Date.now(); log(`ancora qui (modelli scaricati: ${st.modelli_gb ?? '?'} GB, disco libero ${st.disco_libero_gb ?? '?'} GB); ultime righe del registro:\n` +(risposta.registro || '').trim().split('\n').slice(-3).join('\n')); }
    // scarico subito quello che è pronto: se la macchina cade, il fatto resta
    for (const fid of f.foto.filter((x) => !presi.foto.has(x))) {
      const fo = foto.find((x) => x.id === fid);
      if (!fo || existsSync(join(DIR, 'foto-ai', `${fid}.jpg`))) { presi.foto.add(fid); continue; } // già scaricata (in ripresa, o da un'altra scheda)
      const [W, H] = fo.formato === '4:5' ? [1080, 1350] : fo.formato === '1:1' ? [1080, 1080] : [1080, 1920];
      mkdirSync(join(DIR, 'foto-ai'), { recursive: true });
      const grezza = join(DIR, 'foto-ai', `_${fid}.jpg`);
      writeFileSync(grezza, await ponte(`file/foto/${fid}.jpg`, null, true));
      execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', grezza, '-vf', `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}`, '-q:v', '2', join(DIR, 'foto-ai', `${fid}.jpg`)]);
      rmSync(grezza);
      aggiornaRegistro(join(DIR, 'foto-ai', 'registro.json'), fid, { modello: st.foto_veloce ? 'Qwen/Qwen-Image + lightx2v/Qwen-Image-Lightning 8 passi (vast.ai)' : 'Qwen/Qwen-Image (vast.ai)', formato: fo.formato, voce: fo.voce, marchio: fo.marchio, prompt: fo.prompt, creata: new Date().toISOString() });
      presi.foto.add(fid);
    }
    for (const rid of f.voci.filter((x) => !presi.voci.has(x))) {
      const r = reel.find((x) => x.id === rid);
      if (!r) { presi.voci.add(rid); continue; }
      const cart = join(DIR, 'voci', rid);
      // non si cancella niente: la voce vecchia va in archivio prima che arrivi la nuova
      if (existsSync(join(cart, 'durate.json'))) {
        mkdirSync(join(DIR, 'voci-archiviate'), { recursive: true });
        const vecchio = JSON.parse(readFileSync(join(cart, 'durate.json'), 'utf8')).modello || '';
        renameSync(cart, join(DIR, 'voci-archiviate', `${rid}-${/Kokoro/.test(vecchio) ? 'kokoro' : 'vecchia'}-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}`));
      }
      mkdirSync(cart, { recursive: true });
      let metodo = null;
      if (VOCE_MOTORE === 'qwen3') {
        try { metodo = JSON.parse((await ponte(`file/voci/${rid}/metodo.json`, null, true)).toString()); } catch { /* è un di più */ }
        if (!existsSync(join(DIR, 'voci', `_riferimento-${r.persona}.mp3`))) try {
          const rw = join(DIR, 'voci', `_riferimento-${r.persona}.wav`);
          writeFileSync(rw, await ponte(`file/voci/_riferimento-${r.persona}.wav`, null, true));
          execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', rw, '-ar', '44100', '-b:a', '128k', rw.replace(/\.wav$/, '.mp3')]);
          rmSync(rw);
        } catch { /* la voce di prova serve solo per ascoltarla */ }
      }
      const durate = [];
      for (const [k, frase] of r.frasi.entries()) {
        if (!frase) { durate.push(0); continue; }
        const wav = join(cart, `_${k}.wav`);
        writeFileSync(wav, await ponte(`file/voci/${rid}/${k}.wav`, null, true));
        execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', wav, '-ar', '44100', '-b:a', '128k', join(cart, `${k}.mp3`)]);
        rmSync(wav);
        const d = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(cart, `${k}.mp3`)]).toString());
        if (!(d > 0.3)) throw new Error(`voce ${rid}/${k} vuota o rotta (durata ${d})`);
        durate.push(Number(d.toFixed(3)));
      }
      const modello = VOCE_MOTORE === 'qwen3' ? (arg('voce-stile', 'copia') === 'disegno' ? `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign (vast.ai), voce disegnata «${r.persona}» col tono del reel` : `Qwen/Qwen3-TTS-12Hz-1.7B (VoiceDesign + Base, vast.ai), voce disegnata «${r.persona}»`) : `hexgrad/Kokoro-82M (vast.ai), voce ${r.voce}`;
      writeFileSync(join(cart, 'durate.json'), JSON.stringify({ modello, durate, testi: r.frasi, ...(metodo ? { metodo } : {}) }, null, 1));
      presi.voci.add(rid);
      log(`✓ voce ${rid}: ${durate.reduce((a, b) => a + b, 0).toFixed(1)} s`);
    }
    for (const cid of f.clip.filter((x) => !presi.clip.has(x))) {
      const c = clip.find((x) => x.id === cid);
      if (!c) { presi.clip.add(cid); continue; } // in ripresa: già scaricata prima
      const cart = join(DIR, 'video-ai', cid);
      mkdirSync(cart, { recursive: true });
      writeFileSync(join(cart, 'clip.mp4'), await ponte(`file/clip/${cid}.mp4`, null, true));
      execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', join(cart, 'clip.mp4'), '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30', '-q:v', '3', join(cart, 'f%04d.jpg')]);
      aggiornaRegistro(join(DIR, 'video-ai', 'registro.json'), cid, { modello: 'Wan-AI/Wan2.2-TI2V-5B (vast.ai)', prompt: c.prompt, voce: c.voce, marchio: c.marchio, passi: PASSI, fotogrammi: FOTOGRAMMI, creata: new Date().toISOString() });
      presi.clip.add(cid);
      log(`✓ clip ${cid}`);
    }
    if (st.finito) break;
    // lavoro.py cattura gli errori dei singoli pezzi; un Traceback nel registro vuol dire che si è fermato tutto
    if (/Traceback|LAVORO FALLITO|ERROR: |\w+Error: /.test(risposta.registro || '')) throw new Error('il lavoro sulla scheda si è fermato:\n' + risposta.registro.slice(-1500));
    if (Date.now() - ultimoAvanzamento > 30 * 60e3) throw new Error('nessun avanzamento da 30 minuti:\n' + (risposta.registro || '').slice(-1500));
  }
  misure.modelli_e_lavoro_s = Math.round((Date.now() - t1) / 1000);
  try { writeFileSync(join(DIR, 'vast', 'ultima-misura.json'), JSON.stringify({ data: ora(), scheda: { gpu: sc.gpu_name, dph: sc.dph_total, luogo: sc.geolocation }, misure, tempi_sulla_scheda: st.tempi, licenze: st.licenze, errori: st.errori, fatti: { foto: presi.foto.size, voci: presi.voci.size, clip: presi.clip.size } }, null, 1)); } catch { /* la misura è un di più */ }
  if (st.errori?.length) log('Errori sulla scheda:', JSON.stringify(st.errori).slice(0, 1500));
  log(`Fatto: ${presi.foto.size} foto, ${presi.voci.size} voci, ${presi.clip.size} clip. Licenze: ${JSON.stringify(st.licenze)}`);
} catch (e) {
  log('FERMO:', e.message);
  process.exitCode = 1;
} finally {
  await distruggi('lotto finito');
  await dorme(10000);
  try {
    const rimaste = (await vast('GET', 'https://console.vast.ai/api/v1/instances/')).instances || [];
    log(rimaste.length ? `ATTENZIONE: restano ${rimaste.length} macchine: ${rimaste.map((i) => i.id).join(', ')}` : 'Nessuna macchina rimasta accesa.');
  } catch (e) { log('Elenco macchine non letto:', e.message); }
  const dopo = await credito().catch(() => NaN);
  log(`Credito dopo: ${dopo.toFixed(2)} $ (prima ${prima.toFixed(2)} $, spesi ${(prima - dopo).toFixed(2)} $; vast.ai addebita a scatti, ricontrolla fra qualche minuto). Tempo totale ${Math.round((Date.now() - t0) / 60000)} min.`);
}
