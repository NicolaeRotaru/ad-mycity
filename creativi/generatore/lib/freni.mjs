// I freni di spesa del generatore su vast.ai: la prova corta prima del lancio lungo (3a) e il registro delle spese col tetto totale (3b).
// Li usa lancia.mjs; le prove sono in cervello/test/freni-vast.test.mjs (girano nella CI) e in test/lancia.test.mjs.
//
// PERCHÉ ESISTE. Il 5/12/2026 il generatore era provato solo su un ComfyUI finto (73 + 44 prove verdi). Sulla scheda vera i primi
// sei tentativi del lancio lungo si sono fermati ognuno su un guasto nuovo, che il finto non poteva vedere: la porta dell'host, il
// registro perso, il compilatore C, la memoria della RTX 5090, il ModelPatcher di torch 2.7, il file rife426.pth. Ogni tentativo era
// un lancio da 24 clip: circa 1,48 $ prima del settimo, quello riuscito (1,32 $). Una prova corta avrebbe visto tutti e sei i
// guasti, ognuno al costo della sua parte di scheda (lezione L-2026-1205-10).
// Poi i conti: la spesa vera, dal credito, è 2,80 $ (22,6528 → 19,8479); la somma delle voci lette subito dopo ogni noleggio fa
// 2,61 $. I 0,19 $ di differenza sono 0,18 $ addebitati da vast.ai fra un noleggio e l'altro, dopo la lettura di chiusura, più
// un centesimo di arrotondamenti delle voci (lezione L-2026-1205-07). Per questo la spesa si conta dalla catena del credito.
//
// COSA CONTROLLA.
//  3a · Un lancio lungo (più di 2 clip o più di 2 immagini) parte solo se `prova-corta-ok.json` dice che una prova corta è riuscita,
//       da meno di 48 ore, sulla STESSA configurazione: immagine docker, porta e modo del noleggio; commit di ComfyUI e dei nodi;
//       script della scheda; risoluzione; ingrandimento (SeedVR2: modello e gruppo); ogni file di modello, ogni tipo di nodo e ogni
//       impostazione di nodo (passi, cfg, batch…) del lancio lungo già fatti girare dalla prova; clip non più lunghe; e una scheda
//       dello stesso tipo con almeno il 95% della sua memoria video. La prova vale solo se ha fatto TUTTI i suoi pezzi: foto, clip,
//       passaggio pieno e ingrandimento con SeedVR2 (non il ripiego su ffmpeg). E deve avere la sua riga nel registro.
//  3b · Ogni noleggio scrive due righe nel registro append-only `registro-spese.jsonl` (aperto, chiuso): ora di Piacenza, scheda,
//       motivo, credito letto prima e dopo, costo dal credito. La spesa della sessione si conta dalla CATENA delle letture del credito
//       (ogni discesa fra una lettura e la successiva), mai sommando le voci. Prima di ogni lancio:
//       - c'è una firma di Nicola, per QUESTO lavoro (`lavoro`, dove «<id>-corta» è lo stesso lavoro), non scaduta (`scade`);
//       - la firma vale per UN tentativo: una prova corta e poi un lancio lungo. Dopo il lancio lungo, riuscito o no, è consumata;
//       - dopo un tentativo fallito o interrotto serve una firma nuova;
//       - spesa della sessione + tetto di questo lancio + 0,05 $ di addebiti tardivi ≤ tetto firmato. La firma copre TUTTO il tentativo:
//         la prova corta che sblocca il lancio lungo conta anche se sta prima di una sessione nuova (collaudo del 5/12, D1);
//       - una ricarica a macchine spente, fra un noleggio chiuso e il prossimo, non ferma: il conto riparte da lì e tiene 0,05 $ per gli
//         addebiti tardivi che può nascondere (D1). Se il credito sale con una macchina accesa, o senza saperlo, la spesa non si misura
//         più: serve una firma con --nuova-sessione;
//       - un lancio in cui vast.ai non ha dato nessuna macchina non consuma la firma (D3).
//
// Le funzioni sono pure, salvo quelle che dicono nel nome che leggono o scrivono un file (leggi…, aggiungiRiga, scriviProva, configurazione
// che legge gli script). Niente rete, niente chiavi.
import { readFileSync, existsSync, appendFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, basename } from 'node:path';
import { timbroOra, giornoPiacenza, msDaTimbro, oreDaTimbro } from '../../../cervello/ora-piacenza.mjs';

/** Come si noleggia la scheda: se cambia, la prova corta va rifatta. lancia.mjs li prende da qui. */
export const NOLEGGIO = Object.freeze({
  immagine: 'pytorch/pytorch:2.7.1-cuda12.8-cudnn9-runtime', // CUDA 12.8: serve alle RTX 5090 (Blackwell)
  porta: 8080,
  runtype: 'ssh_direc ssh_proxy',
});
export const MAX_CLIP_CORTO = 2;
export const MAX_IMMAGINI_CORTO = 2;
/** Il lancio lungo deve chiedere almeno questa quota della memoria video della scheda della prova (una 6000 Ada da 49 GB → --min-vram 47). */
export const QUOTA_MEMORIA = 0.95;
/** La prova corta vale 48 ore: su avvia.sh è bloccato solo torch, gli altri pacchetti pip e apt si risolvono il giorno del noleggio. */
export const ORE_PROVA = 48;
/** vast.ai addebita a scatti: fra un noleggio e l'altro del 5/12 sono arrivati da 0,012 a 0,05 $ dopo la lettura di chiusura. */
export const MARGINE_TARDIVO = 0.05;
/** Una firma scade al più 7 giorni dopo essere scritta: una firma «per sempre» è un portafoglio aperto. */
export const GIORNI_FIRMA_MAX = 7;
/** Gli script che finiscono sulla scheda: lancio.sh, ponte.py e sonda.py li carica lancia.mjs; avvia.sh, esegui.py e giudice.py stanno nel pacco. */
export const SCRIPT_SCHEDA = ['scheda/avvia.sh', 'scheda/lancio.sh', 'scheda/esegui.py', 'scheda/ponte.py', 'scheda/sonda.py', 'giudice/giudice.py'];
/** Il credito nei registri ha due decimali: una salita sotto il centesimo è un arrotondamento, non una ricarica. */
export const RUMORE_CREDITO = 0.01;
const RE_MODELLO = /\.(safetensors|pth|pt|ckpt|bin|gguf|onnx)$/i;
/** Gli input di un nodo che cambiano da scena a scena (testo, semi, nomi dei file) e non dicono niente di come gira la scheda.
 * `length` (i fotogrammi) ha la sua regola: più corte della prova vanno bene, più lunghe no. */
const INPUT_DI_CONTENUTO = new Set(['text', 'seed', 'noise_seed', 'filename_prefix', 'image', 'length']);
const TIMBRO = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;

export const sha = (x) => createHash('sha256').update(x).digest('hex');
const finito = (x) => typeof x === 'number' && Number.isFinite(x);
const dl = (x) => `${Number(x).toFixed(2)} $`;
const centesimiGiu = (x) => Math.max(0, Math.floor(x * 100 + 1e-6) / 100);

/** Quante clip (veloci + piene) e quante immagini fa un lavoro. */
export function quantiPezzi(L) {
  return { clip: (L?.clip?.length || 0) + (L?.clip_piene?.length || 0), immagini: L?.immagini?.length || 0 };
}
/** Corto = al più 2 clip e 2 immagini: la prova corta. Tutto il resto è un lancio lungo. */
export function eCorto(L) {
  const p = quantiPezzi(L);
  return p.clip <= MAX_CLIP_CORTO && p.immagini <= MAX_IMMAGINI_CORTO;
}
/**
 * Il lavoro a cui vale una firma: la prova corta è lo stesso lavoro del suo lancio lungo. Il «-corta» si toglie UNA volta sola, e solo
 * dall'id di una prova corta: `prova_corta_di` (scritto da genera.mjs) vale così com'è, e un piano lungo che si chiama «x-corta» resta
 * «x-corta» (collaudo del 5/12, D5: con il doppio taglio la prova corta di «lancio-accesa-corta» passava con la firma di «lancio-accesa»).
 */
export const lavoroDi = (L) => {
  if (L?.prova_corta_di) return String(L.prova_corta_di);
  const id = String(L?.id || '');
  return L?.prova_corta === true ? id.replace(/-corta$/, '') : id;
};

/** L'impostazione di un nodo: il tipo e i suoi input tecnici (passi, cfg, batch, modelli…), senza collegamenti e senza contenuto. */
function impostazione(n) {
  const v = Object.entries(n.inputs || {}).filter(([k, x]) => !INPUT_DI_CONTENUTO.has(k) && !Array.isArray(x) && (x === null || typeof x !== 'object'))
    .sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => `${k}=${JSON.stringify(x)}`);
  return `${n.class_type}{${v.join(',')}}`;
}

/**
 * Tutto quello che cambia fra un tentativo e l'altro e che solo la scheda vera può dire se funziona.
 * I sei guasti del 5/12 cadono qui dentro: porta e immagine (noleggio), compilatore C e ModelPatcher (avvia.sh, lancio.sh),
 * memoria (fotogrammi, risoluzione, impostazioni dei nodi, più la scheda: vedi memoriaDallaProva), rife426.pth (file di modello).
 * @param {object} L  lavoro.json
 * @param {{dir:string, noleggio?:object}} o  dir = la cartella del generatore, da cui si leggono gli script che vanno sulla scheda
 */
export function configurazione(L, { dir, noleggio = NOLEGGIO }) {
  const nodi = new Set(), impostazioni = new Set();
  const modelli = new Set((L?.modelli?.fissi || []).map((m) => m.file));
  if (L?.ingrandimento?.modello) modelli.add(L.ingrandimento.modello);
  let fotogrammi = 0;
  for (const g of [...(L?.immagini || []), ...(L?.clip || []), ...(L?.clip_piene || [])]) {
    for (const n of Object.values(g?.grafo || {})) {
      if (!n || typeof n !== 'object') continue;
      if (n.class_type) { nodi.add(n.class_type); impostazioni.add(impostazione(n)); }
      for (const v of Object.values(n.inputs || {})) if (typeof v === 'string' && RE_MODELLO.test(v)) modelli.add(v);
      if (n.class_type === 'WanImageToVideo' || n.class_type === 'WanFirstLastFrameToVideo') fotogrammi = Math.max(fotogrammi, Number(n.inputs?.length) || 0);
    }
  }
  const script = {};
  for (const f of SCRIPT_SCHEDA) { try { script[f] = sha(readFileSync(join(dir, f))); } catch { script[f] = null; } }
  const programmi = Object.fromEntries(Object.entries(L?.programmi || {}).map(([k, v]) => [k, v?.commit ?? null]).sort(([a], [b]) => a.localeCompare(b)));
  return {
    immagine: noleggio.immagine, porta: noleggio.porta, runtype: noleggio.runtype, programmi, script,
    risoluzione: L?.risoluzione_generazione ?? null, fotogrammi_max: fotogrammi, ingrandimento: L?.ingrandimento ?? null,
    modelli: [...modelli].sort(), nodi: [...nodi].sort(), impostazioni: [...impostazioni].sort(),
  };
}
export const improntaDi = (conf) => sha(JSON.stringify(conf)).slice(0, 16);

/** Cosa separa la configurazione di adesso da quella della prova corta. Elenco vuoto = la prova vale (la scheda la guarda memoriaDallaProva). */
export function differenzeDallaProva(attuale, prova) {
  const c = prova?.configurazione || {};
  const d = [];
  const corto = (x) => (typeof x === 'string' ? x.slice(0, 12) : String(x));
  for (const k of ['immagine', 'porta', 'runtype']) if (attuale[k] !== c[k]) d.push(`${k} del noleggio cambiato (prova corta: ${c[k] ?? 'niente'}, adesso: ${attuale[k]})`);
  for (const k of new Set([...Object.keys(attuale.programmi || {}), ...Object.keys(c.programmi || {})])) {
    if ((attuale.programmi || {})[k] !== (c.programmi || {})[k]) d.push(`commit di ${k} cambiato (prova corta: ${corto(c.programmi?.[k] ?? 'niente')}, adesso: ${corto(attuale.programmi?.[k] ?? 'niente')})`);
  }
  for (const f of SCRIPT_SCHEDA) {
    if (!attuale.script?.[f]) d.push(`${f} non si legge: non so cosa andrebbe sulla scheda`);
    else if (attuale.script[f] !== c.script?.[f]) d.push(`${f} è cambiato dopo la prova corta`);
  }
  if (JSON.stringify(attuale.risoluzione) !== JSON.stringify(c.risoluzione)) d.push(`risoluzione cambiata (prova corta: ${JSON.stringify(c.risoluzione)}, adesso: ${JSON.stringify(attuale.risoluzione)})`);
  if (!(attuale.fotogrammi_max <= (Number(c.fotogrammi_max) || 0))) d.push(`clip più lunghe di quella della prova (${attuale.fotogrammi_max} fotogrammi contro ${c.fotogrammi_max ?? 0}): servono più memoria e più tempo`);
  if (JSON.stringify(attuale.ingrandimento ?? null) !== JSON.stringify(c.ingrandimento ?? null)) d.push(`ingrandimento cambiato (prova corta: ${JSON.stringify(c.ingrandimento ?? null)}, adesso: ${JSON.stringify(attuale.ingrandimento ?? null)})`);
  const maiAperti = (attuale.modelli || []).filter((m) => !(c.modelli || []).includes(m));
  if (maiAperti.length) d.push(`file di modello mai aperti dalla prova corta: ${maiAperti.join(', ')}`);
  const nodiNuovi = (attuale.nodi || []).filter((m) => !(c.nodi || []).includes(m));
  if (nodiNuovi.length) d.push(`tipi di nodo ComfyUI mai fatti girare dalla prova corta: ${nodiNuovi.join(', ')}`);
  const impNuove = (attuale.impostazioni || []).filter((m) => !(c.impostazioni || []).includes(m));
  if (impNuove.length) d.push(`impostazioni di nodo mai fatte girare dalla prova corta (${impNuove.length}): ${impNuove.slice(0, 3).map((x) => x.slice(0, 140)).join(' · ')}`);
  return d;
}
/**
 * La scheda: il lancio lungo deve girare su una scheda dello STESSO tipo della prova (il quarto guasto del 5/12 dipendeva dal tipo:
 * una RTX 5090 da 32 GB dove la 6000 Ada da 49 GB reggeva) e chiedere almeno il 95% della sua memoria video. null = va bene.
 * @param {object} prova  prova-corta-ok.json
 * @param {number} minVramGb  il --min-vram del lancio lungo
 * @param {{gpu_name?:string}} [schedaScelta]  l'offerta scelta per il lancio lungo
 */
export function memoriaDallaProva(prova, minVramGb, schedaScelta = null) {
  const memProva = Number(prova?.scheda?.gpu_ram_mb);
  if (!(memProva > 0)) return 'la prova corta non dice quanta memoria video aveva la scheda: va rifatta';
  if (!prova?.scheda?.gpu) return 'la prova corta non dice su che tipo di scheda è girata: va rifatta';
  if (schedaScelta && schedaScelta.gpu_name !== prova.scheda.gpu) return `la prova corta è girata su una ${prova.scheda.gpu}, il lancio lungo andrebbe su una ${schedaScelta.gpu_name ?? 'scheda senza nome'}: un altro tipo di scheda può cadere dove la prova reggeva. Aspetta una ${prova.scheda.gpu} libera, oppure rifai la prova corta su quel tipo`;
  if (!(minVramGb * 1000 >= QUOTA_MEMORIA * memProva)) return `--min-vram ${minVramGb} può dare una scheda con meno memoria di quella della prova corta (${(memProva / 1000).toFixed(1)} GB): usa almeno --min-vram ${Math.ceil((QUOTA_MEMORIA * memProva) / 1000)}, oppure rifai la prova corta con --min-vram ${minVramGb}`;
  return null;
}

/**
 * Il giro sulla scheda è riuscito? E, se il lavoro è corto, vale come prova corta? Vale solo se ha fatto TUTTI i suoi pezzi:
 * ogni foto, ogni clip, ogni passaggio pieno e l'ingrandimento di ogni scena con SeedVR2. Un pezzo saltato è un passo del lancio
 * lungo che la scheda vera non ha mai fatto (collaudo del 5/12, S3). Una scena da foto vera non ha foto da fare: va bene (S5).
 */
export function valutaGiro({ uscitaLavoro, esito, L }) {
  const e = esito || {};
  const riuscito = (uscitaLavoro === 0 || uscitaLavoro === 1) && e.stato === 'concluso';
  const fatto = (x) => !!x && typeof x === 'object' && !x.errore && Number(x.secondi) > 0;
  const mancano = [];
  for (const im of L?.immagini || []) if (!fatto(e.immagini?.[im.scena])) mancano.push(`la foto di ${im.scena}`);
  for (const c of L?.clip || []) if (!fatto(e.clip?.[`${c.scena}/v${c.variante}`])) mancano.push(`la clip ${c.scena}/v${c.variante}`);
  for (const scena of new Set((L?.clip_piene || []).map((c) => c.scena))) {
    const p = e.scene?.[scena]?.piena;
    if (!(p && typeof p === 'object' && !p.errore && p.file)) mancano.push(`il passaggio pieno di ${scena}${p?.errore ? ` (${String(p.errore).slice(0, 80)})` : ''}`);
  }
  for (const scena of Object.keys(L?.giudizio?.scene || {})) {
    const s = e.scene?.[scena] || {};
    if (s.ingrandita !== 'seedvr2') mancano.push(`l'ingrandimento di ${scena} con SeedVR2 (${s.ingrandita ? `fatto con ${s.ingrandita}` : s.ingrandita_errore ? String(s.ingrandita_errore).slice(0, 80) : 'non fatto'})`);
  }
  const immagini = Object.values(e.immagini || {}).filter(fatto).length, clip = Object.values(e.clip || {}).filter(fatto).length;
  let provaCorta = false, perche = null;
  if (!eCorto(L)) perche = 'non è un lavoro corto';
  else if (!riuscito) perche = `il lavoro sulla scheda non è finito bene (uscita ${uscitaLavoro ?? 'nessuna'}, stato ${e.stato ?? 'sconosciuto'})`;
  else if (!(L?.clip?.length >= 1)) perche = 'il lavoro non genera nessuna clip';
  else if (mancano.length) perche = `la scheda non ha fatto ${mancano.join('; ')}`;
  else provaCorta = true;
  return { riuscito, provaCorta, perche, immagini, clip, causa: riuscito ? null : `uscita ${uscitaLavoro ?? 'nessuna'}, stato ${e.stato ?? 'sconosciuto'}${e.errore ? `: ${String(e.errore).slice(0, 160)}` : ''}` };
}

/**
 * Quanto costa la prova corta, coi tempi misurati il 5/12 nel settimo tentativo (RTX 6000 Ada a 0,6439 $/h, lavori/lancio-accesa:
 * esito.json e lancia.log): accesa in 169 s, ComfyUI e pacchetti ~120 s, scarico 414,1 s per 69,8 GB, prima foto 86,9 s (coi
 * modelli da caricare), clip veloce 181,1 s e clip piena 1089 s (00:18:09) a 57 fotogrammi, giudizio ~3,9 s a clip (97,8 s su 25),
 * SeedVR2 204,8 s, chiusura ~20 s. Il traffico del 5/12 è costato da 0,0026 a 0,0041 $/GB.
 */
export const TEMPI_5_12 = Object.freeze({ accensione: 169, preparazione: 120, scaricoPerGb: 414.1 / 69.803, foto: 86.9, clip: 181.1, piena: 1089, giudizio: 3.9, ingrandimento: 204.8, chiusura: 20, fotogrammi: 57, prezzoOra: 0.6439, gbMin: 0.0026, gbMax: 0.0041 });
export function stimaProvaCorta(L) {
  const t = TEMPI_5_12;
  let fotogrammi = 0;
  for (const g of [...(L?.clip || []), ...(L?.clip_piene || [])]) for (const n of Object.values(g?.grafo || {})) if (/^Wan.*ToVideo$/.test(n?.class_type || '')) fotogrammi = Math.max(fotogrammi, Number(n.inputs?.length) || 0);
  const scala = Math.max(1, fotogrammi || t.fotogrammi) / t.fotogrammi;
  const gb = L?.modelli?.gb ?? 0;
  const nScene = Object.keys(L?.giudizio?.scene || {}).length;
  const secondi = t.accensione + t.preparazione + gb * t.scaricoPerGb + (L?.immagini?.length || 0) * t.foto
    + ((L?.clip?.length || 0) * t.clip + (L?.clip_piene?.length || 0) * t.piena + nScene * t.ingrandimento) * scala
    + quantiPezzi(L).clip * t.giudizio + t.chiusura;
  const scheda = (secondi / 3600) * t.prezzoOra;
  const traffico = [(gb + 4) * t.gbMin, (gb + 4) * t.gbMax];
  const totale = [scheda + traffico[0], scheda + traffico[1]];
  return { minuti: Math.round(secondi / 60), scheda, traffico, totale,
    testo: `circa ${Math.round(secondi / 60)} minuti di scheda: ${dl(scheda)} a ${t.prezzoOra} $/h + traffico da ${dl(traffico[0])} a ${dl(traffico[1])} (~${Math.round(gb + 4)} GB) = da ${dl(totale[0])} a ${dl(totale[1])}, coi tempi misurati il 5/12` };
}

// ---------- il registro delle spese ----------
/** I campi di soldi di una riga: un numero, o null/assente se non letto. «50,30» scritto a mano è una riga illeggibile, non uno zero. */
const SOLDI = { firma: ['tetto_totale'], noleggio: ['credito_prima', 'credito_dopo', 'costo', 'stima', 'tetto', 'preventivo'], lettura: ['credito'] };
const OBBLIGATORI = { firma: ['tetto_totale'], noleggio: ['credito_prima'], lettura: ['credito'] };
/** Legge il registro. Una riga che non si legge non si salta in silenzio: si conta, e chi decide si ferma. */
export function leggiRegistro(file) {
  if (!existsSync(file)) return { righe: [], illeggibili: [], esiste: false };
  const righe = [], illeggibili = [];
  readFileSync(file, 'utf8').split('\n').forEach((t, i) => {
    if (!t.trim()) return;
    try {
      const r = JSON.parse(t);
      if (!r || typeof r !== 'object' || typeof r.tipo !== 'string') throw new Error('senza tipo');
      if (!SOLDI[r.tipo]) throw new Error(`tipo sconosciuto ${r.tipo}`);
      for (const k of SOLDI[r.tipo]) if (r[k] !== undefined && r[k] !== null && !finito(r[k])) throw new Error(`${k} non è un numero`);
      for (const k of OBBLIGATORI[r.tipo]) if (!finito(r[k])) throw new Error(`manca ${k}`);
      righe.push(r);
    } catch { illeggibili.push(i + 1); }
  });
  return { righe, illeggibili, esiste: true };
}
/** Una riga in fondo al registro. Append-only: le righe vecchie non si toccano mai. */
export function aggiungiRiga(file, riga) {
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, JSON.stringify({ quando: timbroOra(), ...riga }) + '\n');
}
/** La scadenza di una firma: un timbro di Piacenza «AAAA-MM-GG HH:MM», nel futuro, entro GIORNI_FIRMA_MAX. null = va bene. */
export function controllaScadenza(scade, adessoMs = Date.now()) {
  if (!TIMBRO.test(String(scade ?? ''))) return `--scade vuole data e ora di Piacenza, «AAAA-MM-GG HH:MM»: «${scade ?? ''}» non va`;
  const ms = msDaTimbro(scade);
  if (!Number.isFinite(ms)) return `--scade «${scade}» non è una data vera`;
  if (ms <= adessoMs) return `--scade ${scade} è già passata (adesso a Piacenza: ${timbroOra(new Date(adessoMs))})`;
  if (ms > adessoMs + GIORNI_FIRMA_MAX * 86400000) return `--scade ${scade} è oltre ${GIORNI_FIRMA_MAX} giorni: una firma vale per un tentativo, non per sempre`;
  return null;
}
export function rigaFirma(tettoTotale, nota, { lavoro, scade, nuovaSessione = false, righe = [], adesso = new Date() } = {}) {
  const quando = timbroOra(adesso);
  const prima = righe.filter((r) => r.tipo === 'firma').at(-1);
  // senza --nuova-sessione la firma CONTINUA la sessione di prima: le spese già fatte restano contate (è il lato prudente)
  const nuova = nuovaSessione || !prima;
  return { tipo: 'firma', quando, tetto_totale: tettoTotale, lavoro, scade, da: nuova ? quando : (prima.da || prima.quando), nota, ...(nuova ? { nuova_sessione: true } : {}) };
}

/**
 * Le letture del credito, nell'ordine in cui sono avvenute (l'ordine del file: è append-only). Ogni lettura dice anche `aSpente`: se
 * dalla lettura di prima a questa nessuna macchina era accesa. È vero solo dopo la chiusura di un noleggio che ha spento tutto (riga
 * «chiuso» con uscita diversa da 4) e finché non si apre il noleggio dopo; al primo giro non si sa, quindi è falso.
 * `creditoAdesso`, se c'è, chiude l'elenco con la lettura di adesso (solo se ce n'è già almeno una).
 */
export function letture(righe, creditoAdesso = null) {
  const aperti = new Set(), out = [];
  let spente = false; // da quando è stata letta l'ultima lettura, le macchine sono rimaste spente?
  const metti = (x) => { out.push({ ...x, aSpente: spente }); };
  for (const r of righe) {
    if (r.tipo === 'lettura' && finito(r.credito)) metti({ quando: r.quando, credito: r.credito, cosa: r.nota || 'lettura del credito' });
    else if (r.tipo === 'noleggio' && r.fase === 'aperto') {
      aperti.add(r.lancio);
      if (finito(r.credito_prima)) metti({ quando: r.quando, credito: r.credito_prima, cosa: `prima di ${r.lancio}`, lancio: r.lancio });
      spente = false; // da qui la macchina si noleggia
    } else if (r.tipo === 'noleggio') {
      if (!aperti.has(r.lancio) && finito(r.credito_prima)) metti({ quando: r.inizio || r.quando, credito: r.credito_prima, cosa: `prima di ${r.lancio}`, lancio: r.lancio });
      spente = false;
      if (finito(r.credito_dopo)) metti({ quando: r.quando, credito: r.credito_dopo, cosa: `dopo ${r.lancio}`, lancio: r.lancio });
      spente = r.uscita !== 4; // uscita 4 = una macchina è rimasta accesa
    }
  }
  if (finito(creditoAdesso) && out.length) metti({ quando: timbroOra(), credito: creditoAdesso, cosa: 'adesso' });
  return out;
}
/**
 * La spesa dalla catena del credito: la somma delle DISCESE fra letture successive. Una salita non è una spesa, e si divide in due:
 * - a macchine spente (dopo un noleggio chiuso e spento, prima del prossimo): una ricarica che non nasconde nessun noleggio. Il conto
 *   riparte da lì; può nascondere solo gli addebiti tardivi del noleggio prima, e per quelli contaSpese mette 0,05 $ (`ripartenze`);
 * - con una macchina accesa, o quando non si sa: una ricarica che può nascondere un costo. Il conto non regge più (`ricariche`).
 * Collaudo del 5/12, D1: prima ogni salita fermava tutto, e Nicola ricarica proprio fra un tentativo e l'altro.
 */
export function catena(lett) {
  let speso = 0;
  const ricariche = [], ripartenze = [];
  for (let i = 1; i < lett.length; i++) {
    const giu = lett[i - 1].credito - lett[i].credito;
    if (giu >= 0) speso += giu;
    else if (-giu >= RUMORE_CREDITO) (lett[i].aSpente === true ? ripartenze : ricariche).push({ quando: lett[i].quando, piu: -giu });
  }
  return { speso, ricariche, ripartenze, da: lett[0]?.credito ?? null, a: lett.at(-1)?.credito ?? null, n: lett.length };
}

/**
 * Il conto della sessione (dall'ultima firma) e del giorno. `creditoAdesso`, se c'è, chiude la catena con la lettura di adesso:
 * così entrano anche i centesimi che vast.ai addebita dopo la chiusura dell'ultimo noleggio.
 */
export function contaSpese(righe, { creditoAdesso = null, oggi = giornoPiacenza(), provaLancio = null } = {}) {
  // La sessione parte dalla prima firma, o dall'ultima firma con nuova_sessione; le firme in mezzo la continuano. Si decide per
  // POSIZIONE nel file (è append-only), non per ora: le ore hanno il minuto come grana, e una sessione nuova firmata nello stesso
  // minuto della chiusura di un noleggio se lo porterebbe dentro.
  let firma = null, iFirma = -1, iInizio = -1;
  righe.forEach((r, i) => { if (r.tipo === 'firma') { if (!firma || r.nuova_sessione === true) iInizio = i; firma = r; iFirma = i; } });
  const da = firma ? righe[iInizio].quando : null;
  const delPeriodo = (filtro) => righe.filter((r) => r.tipo !== 'firma' && filtro(r));
  const nSess = firma ? righe.slice(iInizio + 1).filter((r) => r.tipo !== 'firma') : [];
  const sessione = catena(letture(nSess, creditoAdesso));
  const noleggiSess = nSess.filter((r) => r.tipo === 'noleggio' && r.fase !== 'aperto');
  const sommaVoci = noleggiSess.reduce((s, r) => s + (finito(r.costo) ? r.costo : 0), 0);
  const giorno = catena(letture(delPeriodo((r) => String(r.quando).startsWith(oggi))));
  // i tentativi dopo l'ultima firma, nell'ordine del file: un fallito, o un aperto senza chiusura (programma ucciso), chiede una firma nuova
  const dopoFirma = iFirma >= 0 ? righe.slice(iFirma + 1) : righe;
  const nol = dopoFirma.filter((r) => r.tipo === 'noleggio');
  const chiusi = new Set(nol.filter((r) => r.fase !== 'aperto').map((r) => r.lancio));
  const falliti = nol.filter((r) => (r.fase !== 'aperto' && r.esito === 'fallito') || (r.fase === 'aperto' && !chiusi.has(r.lancio)));
  // l'uso della firma: un tentativo è una prova corta e un lancio lungo. Un noleggio che non dice «corto» conta come lungo.
  // Un lancio in cui vast.ai non ha dato nessuna macchina (esito «senza_noleggio») non ha speso e non consuma la firma (D3).
  const vuoti = new Set(nol.filter((r) => r.esito === 'senza_noleggio').map((r) => r.lancio));
  const tentativi = new Map();
  for (const r of nol) {
    if (vuoti.has(r.lancio)) continue;
    const t = tentativi.get(r.lancio) || { lancio: r.lancio, quando: r.quando, lavoro: r.lavoro, corto: true };
    if (r.corto !== true) t.corto = false;
    tentativi.set(r.lancio, t);
  }
  const lunghi = [...tentativi.values()].filter((t) => !t.corto), corte = [...tentativi.values()].filter((t) => t.corto);
  // La firma copre TUTTO il tentativo, prova corta compresa, anche quando fra la prova e il lancio lungo è partita una sessione nuova
  // (D1): la prova corta che sblocca il lancio lungo (`provaLancio` per il lancio che sta per partire, `prova_lancio` sulle righe dei
  // lanci lunghi già fatti), se è fuori dalla sessione, conta lo stesso. Il suo costo dal credito; se non c'è, il suo tetto.
  const inSess = new Set(nSess.filter((r) => r.tipo === 'noleggio').map((r) => r.lancio));
  const usate = new Set([...nSess.filter((r) => r.tipo === 'noleggio' && r.prova_lancio).map((r) => r.prova_lancio), ...(firma && provaLancio ? [provaLancio] : [])]);
  const provaFuori = [...usate].filter((l) => !inSess.has(l)).map((l) => {
    const r = righe.find((x) => x.tipo === 'noleggio' && x.fase !== 'aperto' && x.lancio === l);
    return { lancio: l, quando: r?.quando ?? null, costo: r && finito(r.costo) ? r.costo : r && finito(r.tetto) ? r.tetto : null, misurato: !!r && finito(r.costo) };
  });
  const provaIgnota = provaFuori.some((p) => p.costo === null);
  // quanto della firma è già impegnato: la catena, più 0,05 $ per ogni ricarica a macchine spente (può nascondere gli addebiti tardivi
  // del noleggio prima), più la prova corta fuori sessione
  const tardiviNascosti = sessione.ripartenze.length * MARGINE_TARDIVO;
  const impegnato = sessione.speso + tardiviNascosti + provaFuori.reduce((s, p) => s + (p.costo ?? 0), 0);
  const resta = firma ? firma.tetto_totale - impegnato - MARGINE_TARDIVO : null;
  return { firma, da, sessione, sommaVoci, noleggiSess, giorno, oggi, falliti, lunghi, corte, resta, impegnato, tardiviNascosti, provaFuori, provaIgnota, ricarica: sessione.ricariche.length > 0 };
}

/** Le righe da dire a Nicola dopo ogni spesa (e con --spese). Il numero vero è quello dal credito. */
export function righeConto(conto, { file, dettaglio = false } = {}) {
  const r = [];
  if (!conto.firma) { r.push(`⚪ Nessuna firma nel registro delle spese${file ? ` (${file})` : ''}: non so a che tetto riferire la spesa.`); return r; }
  const f = conto.firma;
  r.push(`Firma in vigore: ${dl(f.tetto_totale)} in tutto, per il lavoro «${f.lavoro ?? 'NON SCRITTO'}», scade ${f.scade ?? 'MAI SCRITTO (non vale per lanciare)'} (${f.quando}${f.nota ? `, «${String(f.nota).slice(0, 120)}»` : ''}); le spese si contano dal ${conto.da}.`);
  if (dettaglio) for (const n of conto.noleggiSess) {
    r.push(`  · ${n.inizio ? `${n.inizio} → ` : ''}${n.quando} · ${n.scheda?.gpu || 'nessuna scheda'}${n.scheda?.istanza ? ` (istanza ${n.scheda.istanza})` : ''} · ${n.motivo || '?'} · ${finito(n.costo) ? dl(n.costo) : 'costo non letto'} · ${n.esito}${n.causa ? ` (${String(n.causa).slice(0, 90)})` : ''}${n.ricostruita ? ' · ricostruita' : ''}`);
  }
  const s = conto.sessione;
  if (!s.n) { r.push('⚪ Nessuna lettura del credito dopo la firma: spesa della sessione non misurata (non vuol dire zero).'); return r; }
  r.push(`Somma delle voci (credito letto subito dopo ogni noleggio): ${dl(conto.sommaVoci)} su ${conto.noleggiSess.length} noleggi.`);
  if (conto.ricarica) {
    r.push(`⚪ SPESA DELLA SESSIONE NON MISURABILE DAL CREDITO: il credito è salito ${s.ricariche.length} volta/e (${s.ricariche.map((x) => `+${dl(x.piu)} alle ${x.quando}`).join(', ')}), una ricarica? Le discese fanno ${dl(s.speso)}, ma una ricarica durante un noleggio ne nasconde il costo. Ricontrolla su console.vast.ai; per spendere ancora serve una firma con --nuova-sessione, e il conto ripartirà dal credito letto al lancio dopo.`);
    return r;
  }
  r.push(`SPESA DELLA SESSIONE, DAL CREDITO: ${dl(s.speso)} (da ${s.da.toFixed(4)} a ${s.a.toFixed(4)} $, ${s.n} letture). È il numero da dire a Nicola.`);
  const scarto = s.speso - conto.sommaVoci;
  if (scarto >= 0.005) r.push(`La differenza (${dl(scarto)}) sono gli addebiti che vast.ai fa dopo la lettura di chiusura, fra un noleggio e l'altro, più gli arrotondamenti delle voci: vale il credito.`);
  if (s.ripartenze.length) r.push(`Il credito è salito a macchine spente (${s.ripartenze.map((x) => `+${dl(x.piu)} alle ${x.quando}`).join(', ')}): una ricarica fra un noleggio e l'altro, che non nasconde nessun noleggio. Il conto riparte da lì; per gli addebiti tardivi che può nascondere ne tengo ${dl(conto.tardiviNascosti)}.`);
  for (const p of conto.provaFuori) r.push(`Più la prova corta del ${p.quando ?? '?'} (lancio ${p.lancio}), fatta prima di questa sessione: il lancio lungo che sblocca è lo stesso tentativo, e la firma copre anche lei. ${p.costo === null ? 'Il suo costo non si legge.' : `${dl(p.costo)}${p.misurato ? ' dal credito' : ', il suo tetto: il costo dal credito non c\'è'}.`}`);
  if (conto.impegnato - s.speso >= 0.005) r.push(`Impegnato sulla firma: ${dl(conto.impegnato)}.`);
  // sopra la firma non si scrive «Restano 0.00»: lo si dice (secondo collaudo, n7: 0,70 + 3,45 = 4,15 $ su una firma da 4 $)
  if (conto.impegnato > f.tetto_totale + 0.005) r.push(`⚠️ OLTRE LA FIRMA: impegnati ${dl(conto.impegnato)} su una firma da ${dl(f.tetto_totale)}, ${dl(conto.impegnato - f.tetto_totale)} in più. Un noleggio ha speso più del suo --tetto: dillo a Nicola e guarda console.vast.ai.`);
  else r.push(`Restano ${dl(centesimiGiu(conto.resta))} della firma da ${dl(f.tetto_totale)} (tolti ${dl(MARGINE_TARDIVO)} per gli addebiti che vast.ai fa dopo la chiusura).`);
  r.push(`Oggi (${conto.oggi}): ${conto.giorno.n ? `${dl(conto.giorno.speso)} dal credito` : 'nessuna lettura'}.`);
  return r;
}

// ---------- la prova corta ----------
export function leggiProva(file) {
  if (!existsSync(file)) return { prova: null, errore: `${basename(file)} non c'è: nessuna prova corta riuscita` };
  try { return { prova: JSON.parse(readFileSync(file, 'utf8')), errore: null }; } catch (e) { return { prova: null, errore: `${basename(file)} non si legge (${e.message})` }; }
}
/** Scrive la prova; quella di prima non si cancella: va in archivio-prove-corte/ accanto. */
export function scriviProva(file, prova) {
  if (existsSync(file)) {
    const arch = join(dirname(file), 'archivio-prove-corte');
    mkdirSync(arch, { recursive: true });
    renameSync(file, join(arch, `prova-corta-ok-${new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14)}.json`));
  }
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(prova, null, 1));
  renameSync(tmp, file);
}

/** La firma vale per questo lancio? Elenco vuoto = sì. Una firma vale per un lavoro, fino a un'ora, per un tentativo (S1 del 5/12). */
export function controllaFirma(conto, { lavoro, corto, adessoMs = Date.now() }) {
  const f = conto.firma, m = [];
  const nuova = `serve una firma nuova di Nicola: «node lancia.mjs --firma <dollari> --lavoro ${lavoro} --scade "AAAA-MM-GG HH:MM" --nota "<la sua frase, con data e ora>"»`;
  if (!f.lavoro) m.push(`la firma del ${f.quando} non dice per quale lavoro vale: non vale. ${nuova}.`);
  else if (f.lavoro !== lavoro) m.push(`la firma del ${f.quando} vale per il lavoro «${f.lavoro}», questo è «${lavoro}»: ${nuova}.`);
  const scadeMs = msDaTimbro(f.scade);
  if (!Number.isFinite(scadeMs)) m.push(`la firma del ${f.quando} non dice fino a quando vale (manca «scade»): non vale. ${nuova}.`);
  else if (adessoMs > scadeMs) m.push(`la firma del ${f.quando} è scaduta alle ${f.scade}: ${nuova}.`);
  const lungo = conto.lunghi[0];
  if (lungo) m.push(`la firma del ${f.quando} è già stata usata dal lancio lungo del ${lungo.quando} (${lungo.lavoro || '?'}): vale per un tentativo solo, ${nuova}.`);
  else if (corto && conto.corte.length) m.push(`la firma del ${f.quando} vale per UNA prova corta, già fatta il ${conto.corte[0].quando}: la prossima con questa firma è il lancio lungo. Per un'altra prova corta ${nuova}.`);
  const fallito = conto.falliti.at(-1);
  if (fallito) m.push(`l'ultimo tentativo dopo la firma del ${f.quando} ${fallito.fase === 'aperto' ? `(${fallito.quando}, ${fallito.lavoro || '?'}) non ha la riga di chiusura: il programma è morto prima di chiudere, e conta come fallito` : `(${fallito.quando}, ${fallito.lavoro || '?'}) è fallito: ${String(fallito.causa || 'causa non scritta').slice(0, 160)}`}. Dopo un tentativo fallito non si riparte da soli: ${nuova}.`);
  return m;
}

/**
 * Tutti i freni prima di un lancio con --via. Elenco vuoto = può partire.
 * @param {object} o
 * @param {{righe:object[], illeggibili:number[]}} o.registro  da leggiRegistro
 * @param {number} o.creditoAdesso  il credito letto adesso su vast.ai
 * @param {number} o.tetto  il --tetto di questo lancio
 * @param {object} o.L  lavoro.json   @param {object} o.attuale  configurazione(L)   @param {object|null} o.prova  prova-corta-ok.json
 * @param {number} o.minVramGb  @param {object} [o.schedaScelta]  l'offerta scelta   @param {number} [o.adessoMs]
 * @returns {{motivi:string[], conto:object, lungo:boolean, rifaiProva:boolean}}
 */
export function freniDiSpesa({ registro, creditoAdesso, tetto, L, attuale, prova, erroreProva, minVramGb, schedaScelta = null, oggi, adessoMs = Date.now() }) {
  const motivi = [];
  if (registro.illeggibili.length) motivi.push(`il registro delle spese ha ${registro.illeggibili.length} righe che non si leggono (righe ${registro.illeggibili.slice(0, 5).join(', ')}; per esempio soldi scritti «50,30» invece di 50.3): non so quanto è stato speso. Sistemalo a mano, archiviando la copia, prima di spendere.`);
  const lungo = !eCorto(L);
  const conto = contaSpese(registro.righe, { creditoAdesso, oggi, provaLancio: lungo && prova?.lancio ? prova.lancio : null });
  const lavoro = lavoroDi(L);
  if (!conto.firma) motivi.push(`nel registro delle spese non c'è nessuna firma: prima di noleggiare serve il tetto totale firmato da Nicola, per questo lavoro e con una scadenza: «node lancia.mjs --firma <dollari> --lavoro ${lavoro} --scade "AAAA-MM-GG HH:MM" --nota "<la sua frase, con data e ora>"».`);
  else {
    motivi.push(...controllaFirma(conto, { lavoro, corto: !lungo, adessoMs }));
    const speso = conto.sessione.speso, imp = conto.impegnato;
    if (conto.ricarica) motivi.push(`il credito è salito nella sessione (${conto.sessione.ricariche.map((x) => `+${dl(x.piu)} alle ${x.quando}`).join(', ')}) con una macchina accesa, o senza sapere se lo era: una ricarica così può nascondere quanto è stato speso, e il conto dal credito non regge più. Serve una firma nuova di Nicola con --nuova-sessione: il conto ripartirà dal credito letto al prossimo lancio.`);
    else if (conto.provaIgnota) motivi.push(`la prova corta che sblocca questo lancio (lancio ${conto.provaFuori.filter((p) => p.costo === null).map((p) => p.lancio).join(', ')}) è fuori dalla sessione e la sua riga non dice né il costo né il tetto: la firma copre tutto il tentativo, prova corta compresa, e così non so quanto ne resta. Rifai la prova corta dentro questa sessione.`);
    else if (!(imp + tetto + MARGINE_TARDIVO <= conto.firma.tetto_totale + 1e-9)) {
      const resta = centesimiGiu(conto.firma.tetto_totale - imp - MARGINE_TARDIVO);
      const pezzi = [`speso finora ${dl(speso)} (dal credito, dal ${conto.da})`];
      if (conto.tardiviNascosti) pezzi.push(`${dl(conto.tardiviNascosti)} per ${conto.sessione.ripartenze.length} ricarica/e a macchine spente (possono nascondere gli addebiti tardivi del noleggio prima)`);
      for (const p of conto.provaFuori) pezzi.push(`${dl(p.costo)} della prova corta del ${p.quando ?? '?'}, fatta prima di questa sessione (la firma copre tutto il tentativo, prova corta compresa)`);
      motivi.push(`${pezzi.join(' + ')} + questo lancio fino a ${dl(tetto)} + ${dl(MARGINE_TARDIVO)} di addebiti tardivi = ${dl(imp + tetto + MARGINE_TARDIVO)}: oltre la firma di ${dl(conto.firma.tetto_totale)}. Puoi lanciare con --tetto ${resta} al massimo, oppure chiedere a Nicola una firma più alta.`);
    }
  }
  let rifaiProva = false; // se c'è da fare (o rifare) la prova corta, chi stampa il rifiuto aggiunge il suo comando
  if (lungo) {
    const p = quantiPezzi(L);
    const intro = `è un lancio lungo (${p.clip} clip, ${p.immagini} immagini) e`;
    if (!prova) { rifaiProva = true; motivi.push(`${intro} manca la prova corta riuscita sulla stessa configurazione: ${erroreProva || 'nessuna prova'}.`); }
    else {
      const giusta = improntaDi(prova.configurazione || {}) === prova.impronta;
      const riga = registro.righe.find((r) => r.tipo === 'noleggio' && r.fase !== 'aperto' && r.lancio === prova.lancio && r.esito === 'riuscito' && r.prova_corta_ok === true && r.impronta === prova.impronta);
      const ore = oreDaTimbro(prova.quando, adessoMs);
      if (!giusta || !riga) { rifaiProva = true; motivi.push(`${intro} la prova corta in mano non ha la sua riga «riuscita» nel registro delle spese (lancio ${prova.lancio ?? '?'}): non la considero.`); }
      else if (ore === null || ore > ORE_PROVA) { rifaiProva = true; motivi.push(`${intro} la prova corta è del ${prova.quando}${ore === null ? '' : `, ${Math.round(ore)} ore fa`}: vale ${ORE_PROVA} ore, perché i pacchetti pip e apt della scheda si risolvono il giorno del noleggio. Va rifatta.`); }
      else {
        const d = differenzeDallaProva(attuale, prova);
        if (d.length) { rifaiProva = true; motivi.push(`${intro} dalla prova corta del ${prova.quando} è cambiato qualcosa, quindi va rifatta:\n     - ${d.join('\n     - ')}`); }
        const m = memoriaDallaProva(prova, minVramGb, schedaScelta);
        if (m) motivi.push(`${intro} ${m}.`);
      }
    }
  }
  return { motivi, conto, lungo, rifaiProva };
}
export { timbroOra, giornoPiacenza };
