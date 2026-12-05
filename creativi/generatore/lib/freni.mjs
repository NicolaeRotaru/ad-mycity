// I freni di spesa del generatore su vast.ai: la prova corta prima del lancio lungo (3a) e il registro delle spese col tetto totale (3b).
// Li usa lancia.mjs; le prove sono in cervello/test/freni-vast.test.mjs (girano nella CI) e in test/lancia.test.mjs.
//
// PERCHÉ ESISTE. Il 5/12/2026 il generatore era provato solo su un ComfyUI finto (73 + 44 prove verdi). Sulla scheda vera i primi
// sei tentativi del lancio lungo si sono fermati ognuno su un guasto nuovo, che il finto non poteva vedere: la porta dell'host, il
// registro perso, il compilatore C, la memoria della RTX 5090, il ModelPatcher di torch 2.7, il file rife426.pth. Ogni tentativo era
// un lancio da 24 clip: circa 1,48 $ prima del settimo, quello riuscito (1,32 $). Una prova corta, una foto e una clip, li avrebbe
// visti tutti e sei per pochi centesimi l'uno (lezione L-2026-1205-10).
// Poi i conti non tornavano: la somma delle voci scritte a mano faceva 2,72 $, il credito diceva 2,80 $. Le voci erano lette dieci
// secondi dopo la distruzione, e vast.ai addebita a scatti: gli ultimi centesimi arrivano dopo, fra un noleggio e l'altro
// (lezione L-2026-1205-07). Ricontato sul registro ricostruito: 2,61 $ di voci lette subito, 2,80 $ dal credito.
//
// COSA CONTROLLA.
//  3a · Un lancio lungo (più di 2 clip o più di 2 immagini) parte solo se `prova-corta-ok.json` dice che una prova corta è riuscita
//       sulla STESSA configurazione: stessa immagine docker, porta e modo del noleggio; stessi commit di ComfyUI e dei nodi; stessi
//       script della scheda; ogni file di modello e ogni tipo di nodo del lancio lungo già aperti dalla prova; clip non più lunghe
//       e scheda con almeno il 95% della memoria video di quella della prova. E la prova deve avere la sua riga nel registro.
//  3b · Ogni noleggio scrive due righe nel registro append-only `registro-spese.jsonl` (aperto, chiuso): ora di Piacenza, scheda,
//       motivo, credito letto prima e dopo, costo dal credito. La spesa della sessione si conta dalla CATENA delle letture del credito
//       (ogni discesa fra una lettura e la successiva), mai sommando le voci. Prima di ogni lancio: spesa della sessione + tetto di
//       questo lancio ≤ tetto firmato. Dopo un tentativo fallito o interrotto serve una firma nuova (`--firma`).
//
// Le funzioni sono pure, salvo quelle che dicono nel nome che leggono o scrivono un file (leggi…, aggiungiRiga, scriviProva, configurazione
// che legge gli script). Niente rete, niente chiavi.
import { readFileSync, existsSync, appendFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, basename } from 'node:path';
import { timbroOra, giornoPiacenza } from '../../../cervello/ora-piacenza.mjs';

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
/** Gli script che finiscono sulla scheda: lancio.sh, ponte.py e sonda.py li carica lancia.mjs; avvia.sh, esegui.py e giudice.py stanno nel pacco. */
export const SCRIPT_SCHEDA = ['scheda/avvia.sh', 'scheda/lancio.sh', 'scheda/esegui.py', 'scheda/ponte.py', 'scheda/sonda.py', 'giudice/giudice.py'];
/** Il credito nei registri ha due decimali: una salita sotto il centesimo è un arrotondamento, non una ricarica. */
const RUMORE_CREDITO = 0.01;
const RE_MODELLO = /\.(safetensors|pth|pt|ckpt|bin|gguf|onnx)$/i;

export const sha = (x) => createHash('sha256').update(x).digest('hex');
const finito = (x) => typeof x === 'number' && Number.isFinite(x);
const dl = (x) => `${Number(x).toFixed(2)} $`;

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
 * Tutto quello che cambia fra un tentativo e l'altro e che solo la scheda vera può dire se funziona.
 * I sei guasti del 5/12 cadono qui dentro: porta e immagine (noleggio), compilatore C e ModelPatcher (avvia.sh, lancio.sh),
 * memoria (fotogrammi e risoluzione, più la scheda: vedi differenzeDallaProva), rife426.pth (file di modello nei grafi).
 * @param {object} L  lavoro.json
 * @param {{dir:string, noleggio?:object}} o  dir = la cartella del generatore, da cui si leggono gli script che vanno sulla scheda
 */
export function configurazione(L, { dir, noleggio = NOLEGGIO }) {
  const nodi = new Set();
  const modelli = new Set((L?.modelli?.fissi || []).map((m) => m.file));
  let fotogrammi = 0;
  for (const g of [...(L?.immagini || []), ...(L?.clip || []), ...(L?.clip_piene || [])]) {
    for (const n of Object.values(g?.grafo || {})) {
      if (!n || typeof n !== 'object') continue;
      if (n.class_type) nodi.add(n.class_type);
      for (const v of Object.values(n.inputs || {})) if (typeof v === 'string' && RE_MODELLO.test(v)) modelli.add(v);
      if (n.class_type === 'WanImageToVideo' || n.class_type === 'WanFirstLastFrameToVideo') fotogrammi = Math.max(fotogrammi, Number(n.inputs?.length) || 0);
    }
  }
  const script = {};
  for (const f of SCRIPT_SCHEDA) { try { script[f] = sha(readFileSync(join(dir, f))); } catch { script[f] = null; } }
  const programmi = Object.fromEntries(Object.entries(L?.programmi || {}).map(([k, v]) => [k, v?.commit ?? null]).sort(([a], [b]) => a.localeCompare(b)));
  return {
    immagine: noleggio.immagine, porta: noleggio.porta, runtype: noleggio.runtype, programmi, script,
    risoluzione: L?.risoluzione_generazione ?? null, fotogrammi_max: fotogrammi, modelli: [...modelli].sort(), nodi: [...nodi].sort(),
  };
}
export const improntaDi = (conf) => sha(JSON.stringify(conf)).slice(0, 16);

/** Cosa separa la configurazione di adesso da quella della prova corta. Elenco vuoto = la prova vale (la memoria la guarda memoriaDallaProva). */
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
  const maiAperti = (attuale.modelli || []).filter((m) => !(c.modelli || []).includes(m));
  if (maiAperti.length) d.push(`file di modello mai aperti dalla prova corta: ${maiAperti.join(', ')}`);
  const nodiNuovi = (attuale.nodi || []).filter((m) => !(c.nodi || []).includes(m));
  if (nodiNuovi.length) d.push(`tipi di nodo ComfyUI mai fatti girare dalla prova corta: ${nodiNuovi.join(', ')}`);
  return d;
}
/**
 * La memoria: il lancio lungo noleggia una scheda qualsiasi da almeno --min-vram GB, e la prova vale solo per schede grandi quasi
 * come la sua (il quarto tentativo è caduto su una RTX 5090 da 32 GB dove la 6000 Ada da 49 GB reggeva). null = va bene.
 */
export function memoriaDallaProva(prova, minVramGb) {
  const memProva = Number(prova?.scheda?.gpu_ram_mb);
  if (!(memProva > 0)) return 'la prova corta non dice quanta memoria video aveva la scheda: va rifatta';
  if (!(minVramGb * 1000 >= QUOTA_MEMORIA * memProva)) return `--min-vram ${minVramGb} può dare una scheda con meno memoria di quella della prova corta (${(memProva / 1000).toFixed(1)} GB): usa almeno --min-vram ${Math.ceil((QUOTA_MEMORIA * memProva) / 1000)}, oppure rifai la prova corta con --min-vram ${minVramGb}`;
  return null;
}

/** Il giro sulla scheda è riuscito? E, se il lavoro è corto, vale come prova corta (una foto e una clip fatte davvero)? */
export function valutaGiro({ uscitaLavoro, esito, L }) {
  const e = esito || {};
  const riuscito = (uscitaLavoro === 0 || uscitaLavoro === 1) && e.stato === 'concluso';
  const fatti = (m) => Object.values(m || {}).filter((x) => x && typeof x === 'object' && !x.errore && Number(x.secondi) > 0).length;
  const immagini = fatti(e.immagini), clip = fatti(e.clip);
  let provaCorta = false, perche = null;
  if (!eCorto(L)) perche = 'non è un lavoro corto';
  else if (!riuscito) perche = `il lavoro sulla scheda non è finito bene (uscita ${uscitaLavoro ?? 'nessuna'}, stato ${e.stato ?? 'sconosciuto'})`;
  else if (!(L?.immagini?.length >= 1)) perche = 'il lavoro non genera nessuna foto: i modelli delle foto non si aprono (scegli una scena senza «immagine»)';
  else if (!(L?.clip?.length >= 1)) perche = 'il lavoro non genera nessuna clip';
  else if (immagini < 1) perche = 'esito.json non ha nessuna foto fatta senza errori';
  else if (clip < 1) perche = 'esito.json non ha nessuna clip fatta senza errori';
  else provaCorta = true;
  return { riuscito, provaCorta, perche, immagini, clip, causa: riuscito ? null : `uscita ${uscitaLavoro ?? 'nessuna'}, stato ${e.stato ?? 'sconosciuto'}${e.errore ? `: ${String(e.errore).slice(0, 160)}` : ''}` };
}

// ---------- il registro delle spese ----------
/** Legge il registro. Una riga che non si legge non si salta in silenzio: si conta, e chi decide si ferma. */
export function leggiRegistro(file) {
  if (!existsSync(file)) return { righe: [], illeggibili: [], esiste: false };
  const righe = [], illeggibili = [];
  readFileSync(file, 'utf8').split('\n').forEach((t, i) => {
    if (!t.trim()) return;
    try {
      const r = JSON.parse(t);
      if (!r || typeof r !== 'object' || typeof r.tipo !== 'string') throw new Error('senza tipo');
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
export function rigaFirma(tettoTotale, nota, { nuovaSessione = false, righe = [], adesso = new Date() } = {}) {
  const quando = timbroOra(adesso);
  const prima = righe.filter((r) => r.tipo === 'firma').at(-1);
  // senza --nuova-sessione la firma CONTINUA la sessione di prima: le spese già fatte restano contate (è il lato prudente)
  const nuova = nuovaSessione || !prima;
  return { tipo: 'firma', quando, tetto_totale: tettoTotale, da: nuova ? quando : (prima.da || prima.quando), nota, ...(nuova ? { nuova_sessione: true } : {}) };
}

/** Le letture del credito, nell'ordine in cui sono avvenute (l'ordine del file: è append-only). */
export function letture(righe) {
  const aperti = new Set(), out = [];
  for (const r of righe) {
    if (r.tipo === 'lettura' && finito(r.credito)) out.push({ quando: r.quando, credito: r.credito, cosa: r.nota || 'lettura del credito' });
    else if (r.tipo === 'noleggio' && r.fase === 'aperto') {
      aperti.add(r.lancio);
      if (finito(r.credito_prima)) out.push({ quando: r.quando, credito: r.credito_prima, cosa: `prima di ${r.lancio}` });
    } else if (r.tipo === 'noleggio') {
      if (!aperti.has(r.lancio) && finito(r.credito_prima)) out.push({ quando: r.inizio || r.quando, credito: r.credito_prima, cosa: `prima di ${r.lancio}` });
      if (finito(r.credito_dopo)) out.push({ quando: r.quando, credito: r.credito_dopo, cosa: `dopo ${r.lancio}` });
    }
  }
  return out;
}
/** La spesa dalla catena del credito: la somma delle DISCESE fra letture successive. Una salita è una ricarica e non conta. */
export function catena(lett) {
  let speso = 0;
  const ricariche = [];
  for (let i = 1; i < lett.length; i++) {
    const giu = lett[i - 1].credito - lett[i].credito;
    if (giu >= 0) speso += giu;
    else if (-giu >= RUMORE_CREDITO) ricariche.push({ quando: lett[i].quando, piu: -giu });
  }
  return { speso, ricariche, da: lett[0]?.credito ?? null, a: lett.at(-1)?.credito ?? null, n: lett.length };
}

/**
 * Il conto della sessione (dall'ultima firma) e del giorno. `creditoAdesso`, se c'è, chiude la catena con la lettura di adesso:
 * così entrano anche i centesimi che vast.ai addebita dopo la chiusura dell'ultimo noleggio.
 */
export function contaSpese(righe, { creditoAdesso = null, oggi = giornoPiacenza() } = {}) {
  // La sessione parte dalla prima firma, o dall'ultima firma con nuova_sessione; le firme in mezzo la continuano. Si decide per
  // POSIZIONE nel file (è append-only), non per ora: le ore hanno il minuto come grana, e una sessione nuova firmata nello stesso
  // minuto della chiusura di un noleggio se lo porterebbe dentro.
  let firma = null, iFirma = -1, iInizio = -1;
  righe.forEach((r, i) => { if (r.tipo === 'firma') { if (!firma || r.nuova_sessione === true) iInizio = i; firma = r; iFirma = i; } });
  const da = firma ? righe[iInizio].quando : null;
  const delPeriodo = (filtro) => righe.filter((r) => r.tipo !== 'firma' && filtro(r));
  const nSess = firma ? righe.slice(iInizio + 1).filter((r) => r.tipo !== 'firma') : [];
  const lettSess = letture(nSess);
  if (finito(creditoAdesso) && lettSess.length) lettSess.push({ quando: timbroOra(), credito: creditoAdesso, cosa: 'adesso' });
  const sessione = catena(lettSess);
  const noleggiSess = nSess.filter((r) => r.tipo === 'noleggio' && r.fase !== 'aperto');
  const sommaVoci = noleggiSess.reduce((s, r) => s + (finito(r.costo) ? r.costo : 0), 0);
  const giorno = catena(letture(delPeriodo((r) => String(r.quando).startsWith(oggi))));
  // i tentativi dopo l'ultima firma, nell'ordine del file: un fallito, o un aperto senza chiusura (programma ucciso), chiede una firma nuova
  const dopoFirma = iFirma >= 0 ? righe.slice(iFirma + 1) : righe;
  const chiusi = new Set(dopoFirma.filter((r) => r.tipo === 'noleggio' && r.fase !== 'aperto').map((r) => r.lancio));
  const falliti = dopoFirma.filter((r) => r.tipo === 'noleggio' && ((r.fase !== 'aperto' && r.esito === 'fallito') || (r.fase === 'aperto' && !chiusi.has(r.lancio))));
  return { firma, da, sessione, sommaVoci, noleggiSess, giorno, oggi, falliti, resta: firma ? firma.tetto_totale - sessione.speso : null };
}

/** Le righe da dire a Nicola dopo ogni spesa (e con --spese). Il numero vero è quello dal credito. */
export function righeConto(conto, { file, dettaglio = false } = {}) {
  const r = [];
  if (!conto.firma) { r.push(`⚪ Nessuna firma nel registro delle spese${file ? ` (${file})` : ''}: non so a che tetto riferire la spesa.`); return r; }
  const f = conto.firma;
  r.push(`Firma in vigore: ${dl(f.tetto_totale)} in tutto (${f.quando}${f.nota ? `, «${String(f.nota).slice(0, 120)}»` : ''}); le spese si contano dal ${conto.da}.`);
  if (dettaglio) for (const n of conto.noleggiSess) {
    r.push(`  · ${n.inizio ? `${n.inizio} → ` : ''}${n.quando} · ${n.scheda?.gpu || 'nessuna scheda'}${n.scheda?.istanza ? ` (istanza ${n.scheda.istanza})` : ''} · ${n.motivo || '?'} · ${finito(n.costo) ? dl(n.costo) : 'costo non letto'} · ${n.esito}${n.causa ? ` (${String(n.causa).slice(0, 90)})` : ''}${n.ricostruita ? ' · ricostruita' : ''}`);
  }
  const s = conto.sessione;
  if (!s.n) { r.push('⚪ Nessuna lettura del credito dopo la firma: spesa della sessione non misurata (non vuol dire zero).'); return r; }
  r.push(`Somma delle voci (credito letto subito dopo ogni noleggio): ${dl(conto.sommaVoci)} su ${conto.noleggiSess.length} noleggi.`);
  r.push(`SPESA DELLA SESSIONE, DAL CREDITO: ${dl(s.speso)} (da ${s.da.toFixed(4)} a ${s.a.toFixed(4)} $, ${s.n} letture). È il numero da dire a Nicola.`);
  const scarto = s.speso - conto.sommaVoci;
  if (scarto >= 0.005) r.push(`La differenza (${dl(scarto)}) è addebitata da vast.ai dopo le letture di chiusura, fra un noleggio e l'altro: vale il credito.`);
  if (s.ricariche.length) r.push(`⚠️ Il credito è salito ${s.ricariche.length} volta/e (ricarica?): ${s.ricariche.map((x) => `+${dl(x.piu)} alle ${x.quando}`).join(', ')}. Quei tratti non entrano nella spesa: ricontrolla su console.vast.ai.`);
  r.push(`Restano ${dl(conto.resta)} della firma da ${dl(f.tetto_totale)}.`);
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

/**
 * Tutti i freni prima di un lancio con --via. Elenco vuoto = può partire.
 * @returns {{motivi:string[], conto:object, lungo:boolean}}
 */
export function freniDiSpesa({ registro, creditoAdesso, tetto, L, attuale, prova, erroreProva, minVramGb, oggi }) {
  const motivi = [];
  if (registro.illeggibili.length) motivi.push(`il registro delle spese ha ${registro.illeggibili.length} righe che non si leggono (righe ${registro.illeggibili.slice(0, 5).join(', ')}): non so quanto è stato speso. Sistemalo a mano, archiviando la copia, prima di spendere.`);
  const conto = contaSpese(registro.righe, { creditoAdesso, oggi });
  if (!conto.firma) motivi.push('nel registro delle spese non c\'è nessuna firma: prima di noleggiare serve il tetto totale firmato da Nicola, scritto con «node lancia.mjs --firma <dollari> --nota "<la sua frase, con data e ora>"».');
  else {
    const f = conto.falliti.at(-1);
    if (f) motivi.push(`l'ultimo tentativo dopo la firma del ${conto.firma.quando} ${f.fase === 'aperto' ? `(${f.quando}, ${f.lavoro || '?'}) non ha la riga di chiusura: il programma è morto prima di chiudere, e conta come fallito` : `(${f.quando}, ${f.lavoro || '?'}) è fallito: ${String(f.causa || 'causa non scritta').slice(0, 160)}`}. Dopo un tentativo fallito non si riparte da soli: serve una firma nuova di Nicola («node lancia.mjs --firma <dollari> --nota "…"»).`);
    const speso = conto.sessione.speso;
    if (!(speso + tetto <= conto.firma.tetto_totale + 1e-9)) {
      const resta = Math.max(0, Math.floor((conto.firma.tetto_totale - speso) * 100) / 100);
      motivi.push(`speso finora ${dl(speso)} (dal credito, dal ${conto.da}) + questo lancio fino a ${dl(tetto)} = ${dl(speso + tetto)}: oltre la firma di ${dl(conto.firma.tetto_totale)}. Puoi lanciare con --tetto ${resta} al massimo, oppure chiedere a Nicola una firma più alta.`);
    }
  }
  const lungo = !eCorto(L);
  let rifaiProva = false; // se c'è da fare (o rifare) la prova corta, chi stampa il rifiuto aggiunge il suo comando
  if (lungo) {
    const p = quantiPezzi(L);
    const intro = `è un lancio lungo (${p.clip} clip, ${p.immagini} immagini) e`;
    if (!prova) { rifaiProva = true; motivi.push(`${intro} manca la prova corta riuscita sulla stessa configurazione: ${erroreProva || 'nessuna prova'}.`); }
    else {
      const giusta = improntaDi(prova.configurazione || {}) === prova.impronta;
      const riga = registro.righe.find((r) => r.tipo === 'noleggio' && r.fase !== 'aperto' && r.lancio === prova.lancio && r.esito === 'riuscito' && r.prova_corta_ok === true && r.impronta === prova.impronta);
      if (!giusta || !riga) { rifaiProva = true; motivi.push(`${intro} la prova corta in mano non ha la sua riga «riuscita» nel registro delle spese (lancio ${prova.lancio ?? '?'}): non la considero.`); }
      else {
        const d = differenzeDallaProva(attuale, prova);
        if (d.length) { rifaiProva = true; motivi.push(`${intro} dalla prova corta del ${prova.quando} è cambiato qualcosa, quindi va rifatta:\n     - ${d.join('\n     - ')}`); }
        const m = memoriaDallaProva(prova, minVramGb);
        if (m) motivi.push(`${intro} ${m}.`);
      }
    }
  }
  return { motivi, conto, lungo, rifaiProva };
}
export { timbroOra, giornoPiacenza };
