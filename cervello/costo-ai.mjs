#!/usr/bin/env node
// costo-ai.mjs — registra il CONSUMO della macchina (token/durata per run) e tiene un totale giornaliero.
// 🟢 Sola lettura verso l'esterno. Scrive solo costo-ai.json nel vault.
//
// Risolve AR-020: la macchina era cieca sul proprio costo. Invocato a fine giro/ritmo, accumula il consumo
// e lascia un battito + segnale così una sentinella allerta al superamento della soglia giornaliera.
//
// Uso:
//   node cervello/costo-ai.mjs --tipo=giro --durata-sec=123 [--token=45000] [--modello=claude-opus]
//   node cervello/costo-ai.mjs --json     -> stato attuale senza aggiungere nulla
//
// Exit: 0 sempre (1 solo su errore interno).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { AD_ROOT, nowPiacenza, stampSegnale } from "./git-github.mjs";
import { tokenPerGate } from "./fonte-numero.mjs";
import { msDaTimbro } from "./ora-piacenza.mjs";

const JSON_MODE = process.argv.includes("--json");
// Dove vive il registro. L'override esiste perche' una prova possa far girare il comando VERO su un
// file suo, invece di scrivere nel registro di produzione o di accontentarsi di chiamare la funzione
// pura. E' l'idioma di casa: `puntatori-scollegati.mjs` fa lo stesso con CANTIERE_FILE e TETTI_FILE.
const OUT_PATH = process.env.COSTO_AI_FILE || join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza/costo-ai.json");
const SOGLIA_DEFAULT = 2_000_000;
// Finestra rolling sessione Max/Cursor (~5h) — allineata a retry-policy.mjs MAX_ATTESA_QUOTA_MIN.
export const SESSIONE_ROLLING_MIN = Number(process.env.COSTO_SESSIONE_ROLLING_MIN || 360);

// ─────────────────────────────────────────────────────────────────────────────
// AR-442 — LA FINESTRA SCORREVOLE NON È IL GIORNO SOLARE
// ─────────────────────────────────────────────────────────────────────────────
// Il muro vero della quota è una finestra di ~6 ore che scorre, non la mezzanotte. Ma le voci su
// cui la finestra si calcolava vivevano dentro `oggi.voci`, e a mezzanotte `oggi` viene azzerato:
// alle 00:10 la macchina poteva aver bruciato l'intera quota fra le 18 e le 24 e il conto della
// finestra ripartiva da zero. Non è un errore di misura, è un errore di CONTENITORE — il numero
// giusto stava in un cassetto che si svuota da solo ogni notte.
//
// La cura è una coda CONTINUA (`voci_recenti`), potata dalla finestra e non dal calendario. Non
// sostituisce `oggi.voci` (che serve al conto giornaliero e al Pannello): le sta accanto e
// attraversa la mezzanotte.
//
// Le due funzioni sotto sono PURE ed esportate: l'istante arriva da fuori, così un test può
// metterlo alle 00:10 senza spostare l'orologio del computer. Era l'altra metà del difetto —
// una regola che si può eseguire solo facendo passare la mezzanotte non la prova nessuno.

/**
 * Le voci che cadono ancora dentro la finestra, da qualunque giorno vengano.
 * Una voce col timbro illeggibile ESCE dal conto — ma il chiamante lo viene a sapere
 * (`tokenSessioneRolling` la conta fra le `illeggibili`): un buco che abbassa la spesa in silenzio
 * è esattamente il modo in cui un freno smette di frenare.
 */
export function finestraContinua(voci, oraMs, minuti = SESSIONE_ROLLING_MIN) {
  const ora = Number(oraMs);
  const durata = Math.max(1, Number(minuti) || SESSIONE_ROLLING_MIN);
  if (!Number.isFinite(ora)) return [];
  const cutoff = ora - durata * 60 * 1000;
  return (voci || []).filter((v) => {
    const t = msDaTimbro(v?.quando);
    return Number.isFinite(t) && t >= cutoff;
  });
}

/** Token (misurati + stimati) nella finestra rolling: il vero muro è la sessione, non il giorno. */
/** Il negozio della macchina stessa: le voci nate prima di AR-838 non dicono di chi sono, ed erano tutte sue. */
export const CENTRO = "centro";

/**
 * AR-838 — QUANTO HA SPESO OGNI NEGOZIO, dentro la finestra che scorre.
 *
 * La misura e' in TOKEN, non in euro, e la ragione va detta: in casa non esiste nessun listino che
 * trasformi i token in euro. Inventarne uno sarebbe un numero senza fonte. Quindi il tetto di un
 * negozio si dichiara in token, e la conversione in euro e' un pezzo suo — che vuole un prezzo per
 * modello, cioe' un dato che oggi non abbiamo.
 *
 * Le stime NON si sommano alle misure: entrano in un conto separato. Un tetto fatto scattare da una
 * stima fermerebbe un negozio per un numero che nessuno ha misurato — e un freno che si basa su un
 * pavimento non e' un freno, e' un caso.
 */
export function spesaPerNegozio(voci, oraMs, minuti = SESSIONE_ROLLING_MIN) {
  const dentro = finestraContinua(voci, oraMs, minuti);
  const out = {};
  for (const v of dentro) {
    const id = String(v?.negozio ?? "").trim() || CENTRO;
    const t = Number(v?.token);
    if (!Number.isFinite(t) || t < 0) continue;
    if (!out[id]) out[id] = { misurato: 0, stimato: 0 };
    if (v?.stima_grezza) out[id].stimato += t;
    else out[id].misurato += t;
  }
  return out;
}

/**
 * Solo il numero su cui si frena: le misure. Le stime restano visibili accanto, non dentro.
 *
 * Uno zero NON entra, e la ragione e' la differenza fra una misura e un pavimento. Un negozio che
 * compare nel registro con sole stime ha «misurato zero», che e' vero e non dice niente: se quello
 * zero uscisse di qui, andrebbe a coprire un `speso` dichiarato a mano nelle impostazioni — cioe'
 * una conoscenza che il registro non ha (per esempio la spesa di prima della finestra). Chi non ha
 * niente di misurato semplicemente non risponde, e chi legge tiene quello che aveva.
 */
export function spesoDaFrenare(spesa) {
  const out = {};
  for (const [id, v] of Object.entries(spesa || {})) {
    const m = Number(v?.misurato) || 0;
    if (m > 0) out[id] = m;
  }
  return out;
}

export function tokenSessioneRolling(voci, oraMs, minuti = SESSIONE_ROLLING_MIN) {
  const tutte = voci || [];
  const dentro = finestraContinua(tutte, oraMs, minuti);
  // Le stime contano quanto le misure: sulla quota-sessione un numero approssimato dichiarato è
  // più onesto di uno zero (AR-144).
  const tot = dentro.reduce((s, v) => (typeof v.token === "number" && Number.isFinite(v.token) ? s + v.token : s), 0);
  const illeggibili = tutte.filter((v) => !Number.isFinite(msDaTimbro(v?.quando))).length;
  return {
    token_sessione_rolling: tot,
    runs_sessione: dentro.length,
    finestra_min: Math.max(1, Number(minuti) || SESSIONE_ROLLING_MIN),
    voci_illeggibili: illeggibili,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-746 — UNA MISURA CHE SI SCOLLEGA IN SILENZIO
// ─────────────────────────────────────────────────────────────────────────────
// I due contatori (reali e stimati) e il gate sul più alto non dicono QUANTO del conto è misurato.
// Il giorno in cui la misura vera arriva e poi si scollega, il conto torna tutto a stima e nessuno se
// ne accorge: stampare la percentuale non è frenare. Qui c'è un tetto sulla quota di run SENZA misura
// vera (stimati, o senza un numero), in `cervello/costo-misurato-tetto.json`: scende quando la
// copertura sale, non risale mai, e sopra il tetto il verdetto è rosso.

/** Dove vive il tetto. L'override serve alle prove, come COSTO_AI_FILE per il registro. */
export const TETTO_MISURA_FILE = process.env.COSTO_MISURA_TETTO_FILE || join(AD_ROOT, "cervello", "costo-misurato-tetto.json");

/** Un tetto è un numero vero: `null`, una stringa o una chiave tolta non valgono zero. */
const eTetto = (t) => typeof t === "number" && Number.isFinite(t);

/**
 * Quanti run del conto NON hanno una misura vera (stima grezza, o nessun numero), in percentuale.
 * I giri SALTATI entrano nel conto con `--token=0` (giro.sh): non hanno speso niente, quindi non sono
 * «senza misura» e restano fuori, come nella copertura (`coperturaMisura` di conto-motore.mjs).
 * Prima li contava: 2 misurati e 2 saltati davano copertura 100% e quota senza misura 50%, rosso
 * falso col tetto a 0. Un run senza nessun numero resta invece «senza misura», com'era: la copertura
 * lo ignora, ma qui è proprio il caso da vedere (oggi nessun chiamante lo registra).
 */
const saltato = (v) => v?.token !== null && v?.token !== undefined && v?.token !== "" && Number(v.token) === 0;
export function quotaSenzaMisura(voci) {
  const tutte = Array.isArray(voci) ? voci.filter(Boolean) : [];
  const contano = tutte.filter((v) => !saltato(v));
  const misurati = contano.filter((v) => Number.isFinite(Number(v?.token)) && Number(v.token) > 0 && v?.stima_grezza !== true).length;
  return {
    run: tutte.length,
    con_numero: contano.length,
    misurati,
    quota_pct: contano.length ? Math.round(((contano.length - misurati) / contano.length) * 100) : null,
  };
}

/**
 * Il giorno si giudica solo da 10 giri in su. Il tetto viene dal giorno PEGGIORE di una settimana
 * intera: confrontarci il giorno in corso col suo primo giro (100% se è una stima, all'01:00) era lo
 * stesso rosso falso, spostato dal tetto al verdetto. Sotto i 10 giri un giro solo sposta la quota di
 * più di dieci punti: il verdetto è ⚪ «troppo presto», non rosso e non verde.
 */
export const MIN_GIRI_VERDETTO = 10;

/**
 * Su quanti giorni si abbassa il tetto, e con quanti giri almeno. Un giorno solo non basta: un giorno
 * con un run solo e misurato portava il tetto a 0 per sempre, e il primo giro stimato dopo era rosso.
 *  · 7 giorni con dei giri misurabili: una settimana intera, così ci stanno i giorni feriali e il fine
 *    settimana, che hanno giri diversi;
 *  · 20 giri con un numero in tutto (circa tre al giorno): sotto, un giro solo sposta la quota di
 *    cinque punti o più;
 *  · il tetto scende alla quota del giorno PEGGIORE della finestra, non alla media: un tetto sotto un
 *    giorno normale farebbe rosso il prossimo giorno normale.
 */
export const FINESTRA_TETTO_GIORNI = 7;
export const MIN_GIRI_TETTO = 20;

/** La copertura di un giorno com'è archiviata nello storico. */
export function coperturaDelGiorno(voci) {
  const q = quotaSenzaMisura(voci);
  return { con_numero: q.con_numero, misurati: q.misurati };
}

/**
 * La quota su cui abbassare il tetto, dalla finestra di giorni (oggi + lo storico, i più recenti).
 * PURA. `quota_pct` null quando la finestra non basta: allora il tetto non si tocca.
 */
export function quotaPerAbbassare(vociOggi, storico = [], { giorni = FINESTRA_TETTO_GIORNI, minimo = MIN_GIRI_TETTO } = {}) {
  const valido = (g) => g && Number.isFinite(g.con_numero) && Number.isFinite(g.misurati) && g.con_numero > 0;
  const finestra = [coperturaDelGiorno(vociOggi), ...(Array.isArray(storico) ? storico : []).map((g) => g?.copertura)]
    .filter(valido)
    .slice(0, giorni);
  const giri = finestra.reduce((s, g) => s + g.con_numero, 0);
  const base = { giorni: finestra.length, giri, finestra_giorni: giorni, minimo_giri: minimo };
  if (finestra.length < giorni) {
    return { ...base, quota_pct: null, motivo: `servono ${giorni} giorni con dei giri misurabili, ne ho ${finestra.length}` };
  }
  if (giri < minimo) {
    return { ...base, quota_pct: null, motivo: `servono almeno ${minimo} giri con un numero in ${giorni} giorni, ne ho ${giri}` };
  }
  const quote = finestra.map((g) => Math.round(((g.con_numero - g.misurati) / g.con_numero) * 100));
  return { ...base, quota_pct: Math.max(...quote), motivo: null };
}

/**
 * Il verdetto sulla quota di run senza misura. PURA. `ok`: true sotto o al tetto, false SOPRA (frena),
 * null quando non si può dire — zero run, oppure nessun tetto leggibile (`senza_tetto`).
 */
export function verdettoQuotaStimati({ voci, tetto, minimo = MIN_GIRI_VERDETTO } = {}) {
  const q = quotaSenzaMisura(voci);
  const base = { run: q.run, misurati: q.misurati, quota_pct: q.quota_pct, tetto: eTetto(tetto) ? tetto : null };
  if (!eTetto(tetto)) {
    return { ...base, ok: null, senza_tetto: true, motivo: "nessun tetto leggibile sulla quota di run senza misura: senza un massimo non posso dire se la misura vera si è scollegata (⚪, non ✅)" };
  }
  if (q.quota_pct === null) return { ...base, ok: null, senza_tetto: false, motivo: "nessun run che conti (zero run, o solo giri saltati): niente da misurare (⚪, non ✅)" };
  if (q.con_numero < minimo) {
    return { ...base, ok: null, senza_tetto: false, motivo: `${q.con_numero} giri oggi, ne servono ${minimo} per giudicare la quota senza misura: troppo presto (⚪, non ✅)` };
  }
  if (q.quota_pct > tetto) {
    return { ...base, ok: false, senza_tetto: false, motivo: `${q.quota_pct}% dei run senza misura vera contro un tetto di ${tetto}%: la misura si è scollegata, o si registra a stima ciò che prima si misurava` };
  }
  return {
    ...base,
    ok: true,
    senza_tetto: false,
    motivo: q.quota_pct < tetto
      ? `${q.quota_pct}% dei run senza misura vera, sotto il tetto di ${tetto}%: è sceso, abbassalo con node cervello/costo-ai.mjs --abbassa-tetto-misura`
      : `${q.quota_pct}% dei run senza misura vera, esattamente al tetto`,
  };
}

/** Il tetto dopo una misura: scende e non risale. Senza un tetto leggibile torna null: non si scrive niente. */
export function tettoCheScende(tetto, quotaPct) {
  if (!eTetto(tetto)) return null;
  return typeof quotaPct === "number" && Number.isFinite(quotaPct) ? Math.min(tetto, quotaPct) : tetto;
}

/** Legge il tetto. Un file assente o senza `tetto` numerico non è un tetto zero: è un tetto che non c'è. */
export function leggiTettoMisura(percorso = TETTO_MISURA_FILE) {
  const fonte = process.env.COSTO_MISURA_TETTO_FILE ? "env COSTO_MISURA_TETTO_FILE" : "cervello/costo-misurato-tetto.json";
  try {
    const conf = JSON.parse(readFileSync(percorso, "utf8"));
    if (eTetto(conf?.tetto)) return { tetto: conf.tetto, conf, fonte, motivo: null };
    return { tetto: null, conf, fonte, motivo: "il file del tetto non ha un campo `tetto` numerico" };
  } catch (e) {
    return { tetto: null, conf: null, fonte, motivo: `non ho potuto leggere il tetto (${e?.code || e?.message || e})` };
  }
}

function getFlag(name) {
  const pref = `--${name}=`;
  const arg = process.argv.find((a) => a.startsWith(pref));
  return arg ? arg.slice(pref.length).trim() : null;
}

function vuoto() {
  return {
    _cosa_e:
      "🪙 COSTO AI — consumo della macchina (token/durata per run) e totale giornaliero (AR-020). Lo aggiorna cervello/costo-ai.mjs a fine giro/ritmo; una sentinella allerta oltre la soglia. Non misura soldi veri, misura lo sforzo. La soglia giornaliera è indicativa: il vero muro è la quota-sessione rolling (~5h, vedi sessione_rolling).",
    modello_quota: "sessione-rolling",
    sessione_rolling_min: SESSIONE_ROLLING_MIN,
    aggiornato: nowPiacenza(),
    soglia_giornaliera_token: Number(process.env.COSTO_SOGLIA_TOKEN_GIORNO || SOGLIA_DEFAULT),
    // AR-442 — il tetto della FINESTRA SCORREVOLE, scritto accanto a quello del giorno perché il
    // freno possa guardarli tutti e due. Senza dichiararlo qui, la gamba di sessione di
    // `decidiFrenoCostoDoppio` nascerebbe cieca e il difetto resterebbe intero.
    soglia_sessione_rolling_token: Number(process.env.COSTO_SOGLIA_TOKEN_SESSIONE || SOGLIA_DEFAULT),
    oggi: { data: "", runs: 0, token_totali: 0, durata_sec_totale: 0, voci: [] },
    storico_giorni: [],
  };
}

function leggi() {
  if (!existsSync(OUT_PATH)) return vuoto();
  try {
    const j = JSON.parse(readFileSync(OUT_PATH, "utf8"));
    j.oggi = j.oggi || { data: "", runs: 0, token_totali: 0, durata_sec_totale: 0, voci: [] };
    j.storico_giorni = j.storico_giorni || [];
    return j;
  } catch {
    return vuoto();
  }
}

function main() {
  const quando = nowPiacenza();
  const oggiData = quando.slice(0, 10);
  const stato = leggi();

  // AR-838 — SOLO LEGGERE: quanto ha speso ogni negozio dentro la finestra che scorre. Esce e basta,
  // senza toccare il file: chi chiede un numero non deve poterlo cambiare chiedendolo.
  if (process.argv.includes("--spesa-negozi")) {
    const spesa = spesaPerNegozio(stato.voci_recenti || stato.oggi?.voci || [], msDaTimbro(quando));
    process.stdout.write(JSON.stringify(spesoDaFrenare(spesa)) + "\n");
    return;
  }
  // AR-746 — il cricchetto: abbassa il tetto della quota senza misura alla quota di oggi, mai più su.
  // Senza un tetto leggibile si rifiuta di scrivere: ricrearlo da qui vorrebbe dire ripartire da zero
  // o da cento a scelta di chi lancia il comando, cioè un tetto che risale.
  if (process.argv.includes("--abbassa-tetto-misura")) {
    const letto = leggiTettoMisura();
    if (letto.tetto === null) {
      console.error(`⛔ non abbasso niente: ${letto.motivo}. Il tetto si rimette a mano, con un perché.`);
      process.exit(2);
    }
    // Non il giorno di oggi da solo: la finestra di giorni (quotaPerAbbassare), o niente.
    const q = quotaPerAbbassare(stato.oggi?.voci || [], stato.storico_giorni || []);
    if (q.quota_pct === null) {
      console.log(`Il tetto resta ${letto.tetto}%: ${q.motivo}. Un giorno solo non abbassa il tetto.`);
      process.exit(0);
    }
    const nuovo = tettoCheScende(letto.tetto, q.quota_pct);
    if (nuovo < letto.tetto) {
      writeFileSync(TETTO_MISURA_FILE, JSON.stringify({ ...letto.conf, tetto: nuovo, aggiornato: oggiData }, null, 2) + "\n", "utf8");
      console.log(`📉 Tetto della quota senza misura sceso da ${letto.tetto}% a ${nuovo}% (giorno peggiore di ${q.giorni} giorni, ${q.giri} giri). (Scende e non risale.)`);
    } else {
      console.log(`Il tetto resta ${letto.tetto}%: il giorno peggiore della finestra è al ${q.quota_pct}%, e un tetto non si alza mai.`);
    }
    process.exit(0);
  }
  stato.soglia_giornaliera_token = Number(process.env.COSTO_SOGLIA_TOKEN_GIORNO || stato.soglia_giornaliera_token || SOGLIA_DEFAULT);
  // AR-442 — se manca, eredita il tetto del giorno: in sei ore non si può spendere ciò che è
  // concesso in ventiquattro. Un tetto assente farebbe tornare il freno a UNA gamba sola.
  stato.soglia_sessione_rolling_token = Number(
    process.env.COSTO_SOGLIA_TOKEN_SESSIONE || stato.soglia_sessione_rolling_token || stato.soglia_giornaliera_token
  );
  if (!stato.modello_quota) stato.modello_quota = "sessione-rolling";
  if (!stato.sessione_rolling_min) stato.sessione_rolling_min = SESSIONE_ROLLING_MIN;

  // AR-442 — la coda continua nasce, la prima volta, dalle voci di oggi: nel passaggio non si
  // perde nessuna misura. Va fatto QUI, prima del cambio giorno, che azzera `oggi.voci`.
  if (!Array.isArray(stato.voci_recenti)) stato.voci_recenti = [...(stato.oggi.voci || [])];

  // Cambio giorno: archivia il vecchio "oggi" e resetta.
  // NOTA AR-442: qui si azzera il conto del GIORNO. `voci_recenti` non si tocca — è l'unico posto
  // dove la spesa delle ultime ore sopravvive alla mezzanotte, ed è quello che il freno deve
  // guardare per non dare via libera alle 00:10 su una quota bruciata alle 23:50.
  if (stato.oggi.data && stato.oggi.data !== oggiData) {
    // AR-196 — trovato applicando il fix: l'archivio di fine giornata copiava SOLO `token_totali`,
    // cioè lo zero, e buttava via `token_stimati` — l'unico numero che esiste davvero. Per questo lo
    // storico a 60 giorni mostrava «0 token» ogni singolo giorno: non era una macchina che non spende,
    // era la memoria del costo che si cancellava da sola ogni notte a mezzanotte.
    const perGateIeri = tokenPerGate(stato.oggi);
    stato.storico_giorni.unshift({
      data: stato.oggi.data,
      runs: stato.oggi.runs,
      token_totali: stato.oggi.token_totali,
      token_stimati: stato.oggi.token_stimati || 0,
      token_per_gate: perGateIeri.valore ?? 0,
      durata_sec_totale: stato.oggi.durata_sec_totale,
      // AR-746 — la copertura del giorno, per abbassare il tetto su una finestra e non su un giorno.
      copertura: coperturaDelGiorno(stato.oggi.voci),
    });
    if (stato.storico_giorni.length > 60) stato.storico_giorni = stato.storico_giorni.slice(0, 60);
    stato.oggi = { data: oggiData, runs: 0, token_totali: 0, durata_sec_totale: 0, voci: [] };
  }
  if (!stato.oggi.data) stato.oggi.data = oggiData;

  const tipo = getFlag("tipo");
  if (tipo && !JSON_MODE) {
    const durata = Number(getFlag("durata-sec") || 0) || 0;
    const tokRaw = getFlag("token");
    const token = tokRaw != null && !Number.isNaN(Number(tokRaw)) ? Number(tokRaw) : null;
    const modello = getFlag("modello");
    // AR-043: --stima = il conteggio token è una stima (non una misura reale dalla CLI).
    // Le stime finiscono in un contatore separato e NON alzano token_totali usato dai gate.
    const isStima = process.argv.includes("--stima");
    // AR-838 — DI CHI E' QUESTA SPESA. Senza questo campo il tetto per negozio ha una porta e
    // nessuno che ci passi: `statoSpesa` sa fermare una corsia che ha finito il tetto, e `speso`
    // restava zero per sempre perche' nessuno lo contava. Chi non lo dichiara e' il centro, cioe'
    // la macchina stessa: e' il caso di oggi, e va scritto, non lasciato vuoto.
    const negozio = String(getFlag("negozio") || "").trim() || CENTRO;
    const voce = { quando, tipo, negozio, durata_sec: durata, token, modello: modello || null };
    if (isStima) voce.stima_grezza = true;
    stato.oggi.voci.push(voce);
    stato.voci_recenti.push(voce); // AR-442: la stessa voce entra anche nella coda che scorre
    stato.oggi.runs += 1;
    stato.oggi.durata_sec_totale += durata;
    if (token != null && !isStima) stato.oggi.token_totali += token;
    if (isStima && token != null) {
      stato.oggi.token_stimati = (stato.oggi.token_stimati || 0) + token;
    }
  }

  stato.aggiornato = quando;
  // AR-144: nessuna chiamata da giro.sh/ritmo.sh passa MAI un token reale (sempre --stima),
  // quindi token_totali restava a 0 per costruzione e il gate non scattava mai, anche a
  // milioni di token stimati/giorno. Il gate ora guarda il PIÙ ALTO fra i due contatori:
  // se un giorno arriva un conteggio reale, non si diluisce con le stime; finché arrivano
  // solo stime (oggi sempre), sono loro a far scattare l'allarme — meglio un margine di
  // errore che un freno che non frena mai.
  //
  // AR-196: quel massimo restava una VARIABILE LOCALE, buona solo per stamparla. Chi frena davvero
  // (giro.sh) legge il file, e nel file c'era solo `token_totali` — cioè 0 per sei giorni di fila.
  // Il fix di AR-144 era atterrato nel produttore e non attraversava mai il contratto JSON fra i due.
  // Ora il numero-su-cui-si-frena è un CAMPO SCRITTO, con la sua provenienza accanto: un consumatore
  // che non lo trova sa di essere cieco, invece di leggere uno zero e credersi sotto soglia.
  const perGate = tokenPerGate(stato.oggi);
  stato.oggi.token_per_gate = perGate.valore ?? 0;
  stato.oggi.token_fonte = perGate.fonte;
  const superata = perGate.valore != null && perGate.valore > stato.soglia_giornaliera_token;
  // AR-746 — quanto di questo conto è misurato, giudicato contro il tetto e SCRITTO nel registro
  // accanto al numero su cui si frena: chi legge il file vede il verdetto, non solo i due contatori.
  const tettoMisura = leggiTettoMisura();
  stato.misura_vera = { ...verdettoQuotaStimati({ voci: stato.oggi.voci, tetto: tettoMisura.tetto }), fonte_tetto: tettoMisura.fonte, aggiornato: quando };
  // AR-442 — l'istante di adesso letto dal timbro di Piacenza (prima l'offset era +02:00 scritto a
  // mano: d'inverno la finestra si spostava di un'ora, sempre nel verso che perdona la spesa).
  const daTimbro = msDaTimbro(quando);
  const oraMs = Number.isFinite(daTimbro) ? daTimbro : Date.now();
  // La finestra si pota sulla coda CONTINUA, non su `oggi.voci`: è la riga che fa attraversare la
  // mezzanotte al conto delle ultime sei ore.
  stato.voci_recenti = finestraContinua(stato.voci_recenti, oraMs, SESSIONE_ROLLING_MIN);
  const sessione = tokenSessioneRolling(stato.voci_recenti, oraMs, SESSIONE_ROLLING_MIN);
  stato.sessione_rolling = { ...sessione, aggiornato: quando };

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(stato, null, 2) + "\n", "utf8");

  stampSegnale(
    "costo-ai",
    superata ? "warn" : "ok",
    `token oggi ${stato.oggi.token_totali} reali + ${stato.oggi.token_stimati || 0} stimati (gate su ${stato.oggi.token_per_gate}) / soglia ${stato.soglia_giornaliera_token} · ${quando}`
  ).catch(() => {});

  if (JSON_MODE) {
    console.log(JSON.stringify(stato, null, 2));
  } else {
    console.log(`\n🪙 COSTO AI — ${oggiData}\n`);
    console.log(`Runs oggi:    ${stato.oggi.runs}`);
    console.log(`Token oggi:   ${stato.oggi.token_totali} reali + ${stato.oggi.token_stimati || 0} stimati (gate su ${stato.oggi.token_per_gate}) / soglia ${stato.soglia_giornaliera_token}${superata ? "  ⚠️  SOGLIA SUPERATA" : ""}`);
    console.log(`Durata oggi:  ${stato.oggi.durata_sec_totale}s`);
    console.log(`Misura vera:  ${stato.misura_vera.ok === false ? "🔴 " : stato.misura_vera.ok === null ? "⚪ " : ""}${stato.misura_vera.motivo}`);
    console.log(`\nScritto: ${OUT_PATH}`);
  }

  process.exit(0);
}

// AR-442 — `main()` gira solo da CLI. Prima partiva anche al semplice `import`, e un file che
// SCRIVE il contatore della spesa appena qualcuno lo importa non è testabile: l'unico modo di
// provare la finestra sarebbe stato aspettare la mezzanotte vera. Ora le funzioni pure sopra si
// importano senza effetti, e il comportamento da CLI non cambia di una riga.
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  try {
    main();
  } catch (e) {
    console.error("ERRORE costo-ai:", e.message || e);
    process.exit(1);
  }
}
