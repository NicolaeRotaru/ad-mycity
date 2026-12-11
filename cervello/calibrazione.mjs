#!/usr/bin/env node
// 🎯 CALIBRAZIONE — il motore che CHIUDE l'anello sulla realtà (upgrade U3).
// 🟢 Sola lettura sul mondo esterno: scrive solo auto-coscienza/calibrazione.json nel vault.
//
// Trasforma il "faccio→propongo" in "prevedo→agisco→misuro→imparo": ogni mossa importante
// registra un EFFETTO PREVISTO (metrica, valore atteso, entro quando); quando l'esito è noto,
// si confronta col REALE e il reparto guadagna/perde autonomia. È ciò che rende la macchina
// capace di imparare dai RISULTATI, non solo dai propri prompt (tasso_applicazione reale).
//
// Uso:
//   node cervello/calibrazione.mjs prevedi --reparto=@growth --azione="win-back 4 carrelli" \
//        --metrica=ordini --atteso=1 --entro=2026-07-09 [--nota="..."] [--id=...]
//   node cervello/calibrazione.mjs esito   --id=<id> --reale=2 --fonte="Supabase MCP" [--nota="..."]
//   node cervello/calibrazione.mjs scadute            # marca 'scaduta' le previsioni oltre 'entro' senza esito
//   node cervello/calibrazione.mjs debito [--gate]    # previsioni fatte e mai confrontate col reale
//   node cervello/calibrazione.mjs report [--json]    # tabella per-reparto + previsioni aperte
//
// Regola "azzeccata": |reale - atteso| / max(|atteso|,1) <= tolleranza (default 0.25).
// Autonomia: punteggio >= 0.7 alta · >= 0.4 media · altrimenti bassa (min 3 previsioni chiuse).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { nonEUnaPrevisione } from "./volano-regole.mjs";
import { CAUSE_AMMESSE, conteggioReparto, fineFinestra, invarianteRotta, punteggioOnesto } from "./previsione-verificabile.mjs";
import { dirname, join } from "node:path";
import { AD_ROOT, nowPiacenza, stampSegnale } from "./git-github.mjs";
// AR-446 · AR-668 — la scrittura passa dal writer atomico condiviso, che consulta il freno della
// memoria (`cervello/casa-memoria.mjs`). È così che il percorso diventa INIETTABILE senza dare a
// questo script una variabile sua: chi lo lancia da una prova devia la radice UNA volta e la
// ereditano anche gli script che questo lancia a sua volta.
import { scriviJsonAtomico, scriviTestoAtomico } from "./scrivi-json.mjs";
// AR-446 — e la LETTURA, che è la metà che mancava. Deviare la penna mette al sicuro la memoria
// vera; non dà alla prova il potere di scegliere cosa questo comando VEDE. Finché il percorso di
// lettura restava calcolato qui dentro, l'unico modo di provare «senza il fatto northstar.consegnati
// non apro nessuna previsione» era togliere quel fatto dal registro VERO e rimetterlo in un
// `finally` — sulla fonte unica della verità, e con il ripristino affidato a un processo che può
// morire a metà.
import { fileMemoriaDaLeggere } from "./casa-memoria.mjs";
// AR-464 — la decisione «è cambiato qualcosa OLTRE l'ora?», pura e provata altrove.
import { decidiScrittura } from "./scrittura-misura.mjs";

const VAULT = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza");
const PATH = join(VAULT, "calibrazione.json");
const CECITA_PATH = join(VAULT, "sensori-cecita.json"); // AR-061
const REGISTRO_REALTA_PATH = join(VAULT, "registro-realta.json"); // AR-062
const TOLLERANZA_DEFAULT = 0.25;
export const MIN_PER_AUTONOMIA = 3;
// AR-065: campione minimo per concedere autonomia "alta" (3 esiti sono troppo pochi per fidarsi).
export const MIN_CAMPIONE_ALTA = 8;

// AR-065: lower-bound di Wilson (one-sided, z≈1.2816 → confidenza 90%) sulla proporzione di azzeccate.
// Penalizza i campioni minuscoli: con pochi esiti l'intervallo di confidenza è largo e il lower_bound
// crolla, così "ha azzeccato spesso" non basta — serve che sia SOLIDO. Evita l'autonomia "alta" al buio.
export function wilsonLowerBound(azzeccate, previsioni, z = 1.2816) {
  if (previsioni <= 0) return 0;
  const p = azzeccate / previsioni;
  const z2 = z * z;
  const denom = 1 + z2 / previsioni;
  const centro = p + z2 / (2 * previsioni);
  const margine = z * Math.sqrt((p * (1 - p) + z2 / (4 * previsioni)) / previsioni);
  return Math.max(0, (centro - margine) / denom);
}

function arg(name, def = undefined) {
  const pref = `--${name}=`;
  const a = process.argv.find((x) => x.startsWith(pref));
  return a ? a.slice(pref.length) : def;
}

/**
 * Il file da cui leggere davvero: la sabbiera se questa corsa ne ha una e ci trova la sua copia,
 * altrimenti la memoria vera. Una riga sola, e da qui in giù il percorso è INIETTATO.
 */
const daLeggere = (p) => fileMemoriaDaLeggere(p, { env: process.env, esiste: existsSync });

function readJsonSafe(percorso, fallback) {
  const path = daLeggere(percorso);
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fallback;
  }
}

// AR-062: fonti ammesse per un esito misurato ("nessun numero senza fonte").
export function fontiAmmesse() {
  const reg = readJsonSafe(REGISTRO_REALTA_PATH, {});
  const f = reg?.numeri_da_non_inventare?.fonti_ammesse;
  return Array.isArray(f) && f.length
    ? f
    : ["Supabase MCP", "Stripe MCP", "PostHog", "documento firmato", "conferma di Nicola", "chiusura-loop ESITO"];
}

// AR-061: stato di cecità dei sensori-dati + quota ciechi (>=2/3 → misura del 'reale' inaffidabile).
function statoSensori() {
  const cec = readJsonSafe(CECITA_PATH, {});
  const sensori = cec?.sensori || {};
  const chiavi = Object.keys(sensori);
  const tot = Number(cec?.meta?.sensori_totali ?? chiavi.length) || 0;
  let ciechi = 0;
  for (const k of chiavi) if (sensori[k]?.stato === "cieco") ciechi += 1;
  return { sensori, ciechi, tot, quotaCiechiAlta: tot > 0 && ciechi / tot >= 2 / 3 };
}

// AR-061 / AR-171 — da quale strumento è stata misurata questa previsione, e quello strumento vedeva?
//
// Il difetto trovato il 28/7 era più largo di come era stato scritto. Sì, la mappa cercava la chiave
// `posthog` mentre nel file dei sensori si chiama `posthog_api` (scritta a memoria invece che leggendo
// le chiavi vere). Ma il guasto grosso è che la ricerca era un `mappa[fonte]` ESATTO su un campo di
// testo libero: una fonte come «PostHog (nessun evento click_lista_attesa registrato) + registro-fatti»
// non corrispondeva a niente, cadeva nel ramo «fonte umana» e CONTAVA nel punteggio.
// Misurato sul registro reale: 41 voci chiuse su 42 stavano a `n/d` = conta — di cui 36 provenienti da
// «chiusura-loop ESITO», cioè dal quaderno che la macchina scrive da sé.
//
// Il default era rovesciato: si escludeva solo ciò che si sapeva riconoscere come cieco. Ora si include
// solo ciò che si riconosce come visto — tutto il resto è `sconosciuto` e non fa guadagnare autonomia.
// Leggere la propria memoria non è misurare la realtà: è lo stesso giudizio circolare di AR-279.

/** Fonti umane dichiarate: non vengono da un sensore, e va benissimo — un documento firmato è una misura. */
const FONTI_UMANE = [/documento firmato/i, /conferma di nicola/i, /firma di nicola/i, /intervista/i, /sopralluogo/i];

/** I sensori automatici con le chiavi VERE di sensori-cecita.json (verificate sul file, non a memoria). */
const SENSORI_PER_FONTE = [
  { re: /supabase\s*mcp|mcp\s*supabase/i, chiavi: ["mcp_supabase", "supabase_rest"] },
  { re: /stripe\s*mcp|mcp\s*stripe/i, chiavi: ["mcp_stripe", "stripe_api"] },
  { re: /posthog/i, chiavi: ["posthog_api"] },
  { re: /stripe/i, chiavi: ["stripe_api"] },
  { re: /resend/i, chiavi: ["resend_api"] },
  { re: /\bn8n\b/i, chiavi: ["n8n_health"] },
  { re: /telegram/i, chiavi: ["telegram_bot"] },
  { re: /supabase|\bREST\b/i, chiavi: ["supabase_rest"] },
];

function sensoreStatoPerFonte(fonte) {
  const f = String(fonte ?? "").trim();
  if (!f) return "sconosciuto";
  const { sensori } = statoSensori();
  const voce = SENSORI_PER_FONTE.find((s) => s.re.test(f));
  if (voce) {
    if (voce.chiavi.some((k) => sensori[k]?.stato === "ok")) return "ok";
    if (voce.chiavi.some((k) => sensori[k])) return "cieco";
    // Il sensore è nominato ma nel file non esiste: è il caso AR-171. Non è «non applicabile».
    return "sconosciuto";
  }
  if (FONTI_UMANE.some((re) => re.test(f))) return "n/d";
  return "sconosciuto";
}

function readCalibrazione() {
  const base = {
    _cosa_e:
      "🎯 CALIBRAZIONE — confronto previsto-vs-reale per reparto. Chi azzecca guadagna autonomia. La riempie cervello/calibrazione.mjs (upgrade U3, anello chiuso). Schema in cervello/auto-coscienza.md.",
    aggiornato: nowPiacenza(),
    per_reparto: [],
    registro: [],
  };
  const daQui = daLeggere(PATH);
  if (!existsSync(daQui)) return base;
  try {
    const j = JSON.parse(readFileSync(daQui, "utf8"));
    j.per_reparto = Array.isArray(j.per_reparto) ? j.per_reparto : [];
    j.registro = Array.isArray(j.registro) ? j.registro : [];
    j._cosa_e = base._cosa_e;
    return j;
  } catch {
    return base;
  }
}

// AR-044: previsioni status-quo (es. «N numeri invariati») non gonfiano l'autonomia.
const RE_PREVISIONE_BANALE = /invariati|status[- ]quo|numeri fermi|nessun camb/i;

export function isPrevisioneBanale(entry, reale) {
  if (entry.banale === true) return true;
  const testo = `${entry.azione || ""} ${entry.metrica || ""} ${entry.nota || ""}`;
  if (entry.atteso === 0 && reale === 0) return true;
  if (RE_PREVISIONE_BANALE.test(testo) && entry.atteso === reale) return true;
  return false;
}

function aggiornaNota(data) {
  const chiuse = data.registro.filter((e) => e.stato === "azzeccata" || e.stato === "mancata").length;
  const aperte = data.registro.filter((e) => e.stato === "aperta").length;
  const banali = data.registro.filter((e) => e.banale && (e.stato === "azzeccata" || e.stato === "mancata")).length;
  if (chiuse === 0 && aperte === 0) {
    data._nota = "Nessuna previsione strutturata ancora — usa calibrazione.mjs prevedi/esito.";
  } else {
    data._nota = `${chiuse} chiuse · ${aperte} aperte${banali ? ` · ${banali} banali (escluse dall'autonomia)` : ""} — registro gestito da calibrazione.mjs.`;
  }
}

// AR-181 — «da-classificare»: una previsione chiusa FUORI misura da una porta che non sa dire perché
// (il ponte da-loop, la chiusura automatica dei traguardi del piano). Non è una mancata: è una mancata
// a cui manca la causa, e `valida` (gate del giro) la ferma finché qualcuno non la classifica con
// `calibrazione.mjs classifica`. Così nessuna porta scrive una «mancata» senza perché.
export const DA_CLASSIFICARE = "da-classificare";
const STATI_VALIDI = new Set(["aperta", "scaduta", "azzeccata", "mancata", DA_CLASSIFICARE]);

// AR-040: il registro attivo accetta SOLO voci strutturate (id + stato valido). Le voci prosa vanno in registro_legacy.
function assertRegistroStrutturato(data) {
  const legacy = (data.registro || []).filter((e) => !e.id || !STATI_VALIDI.has(e.stato));
  if (legacy.length) {
    console.error(
      `❌ AR-040: ${legacy.length} voce/i legacy nel registro attivo — esegui archivia-legacy, non scrivere a mano nel JSON.`
    );
    process.exit(1);
  }
}

/**
 * L'unica penna del registro delle previsioni — e non scrive se non c'è niente di nuovo (AR-464).
 *
 * `report` e `debito` sono comandi di LETTURA e passavano di qui lo stesso: ricalcolavano i reparti,
 * riscrivevano il file, e l'unica riga diversa era `aggiornato`. Misurato qui il 15/8 lanciando
 * `calibrazione.mjs report --json` una volta sola: il file vero è comparso in `git status`. Chi lo
 * lancia per controllare il proprio lavoro si porta a casa un diff che non è suo, e la volta dopo non
 * lo lancia — un controllo che costa un diff si smette di fare, e un controllo che si smette di fare
 * è spento.
 *
 * Il confronto ignora i campi-timbro (`aggiornato` è uno di quelli), quindi una previsione vera che
 * entra o cambia stato passa come prima: si ferma soltanto la riscrittura a vuoto.
 */
function write(data) {
  assertRegistroStrutturato(data);
  data.aggiornato = nowPiacenza();
  aggiornaNota(data);
  let precedente = null;
  let leggibile = true;
  try {
    const daQui = daLeggere(PATH);
    if (existsSync(daQui)) precedente = JSON.parse(readFileSync(daQui, "utf8"));
  } catch {
    leggibile = false; // un file rotto non passa per «non c'era niente prima»: si ripara
  }
  const scelta = decidiScrittura({ misuraNuova: data, misuraVecchia: precedente, vecchiaLeggibile: leggibile });
  if (scelta.scrivi) scriviJsonAtomico(PATH, data);
}

/**
 * Nome del reparto, in una forma sola.
 *
 * Prima non abbassava le maiuscole, e nel registro convivevano `@AD` (3 previsioni) e `@ad` (6):
 * lo STESSO reparto contato due volte, con le prove spezzate a metà. Nessuna delle due metà
 * arrivava al campione minimo, quindi l'AD non poteva guadagnare autonomia nemmeno azzeccando —
 * e l'AD è l'unico reparto che la voce 2 della pagella pretende per forza.
 */
export function normReparto(r) {
  if (!r) return "";
  const s = String(r).trim().toLowerCase();
  return s.startsWith("@") ? s : `@${s}`;
}

/**
 * Un campo conta come NUMERO solo se lo è davvero.
 *
 * IL DIFETTO CHE CHIUDE (25/7). Il ponte `da-loop` prende `atteso` e `reale` dalle righe ESITO dei
 * quaderni — che per contratto sono PROSA: «atteso: trovare consegne senza recensione → reale:
 * nessuna consegna reale esiste ancora». La versione precedente cercava il primo numero ovunque
 * nella frase, quindi da
 *
 *     atteso «L-443 + Bacheca stime complete»          → -443
 *     reale  «…AD Bacheca + 4 scenari, L-443 nuova…»   →    4
 *
 * nasceva una «previsione mancata al 101%». Non era una previsione sbagliata: non era una
 * previsione. Così sono nate 36 righe su 42 (86% del registro), e la voce 2 della pagella
 * dichiarava «0 reparti su 14 sanno prevedere» misurando un'espressione regolare che leggeva male
 * il diario della macchina.
 *
 * Ora passa solo un campo che È un numero: eventualmente un comparatore davanti e UNA parola di
 * unità dietro («12%», «3 ordini», «≈4»). Tutto il resto è prosa e il ponte si limita al quaderno,
 * che è quello per cui la riga ESITO esiste.
 */
export function numeroDichiarato(s) {
  const t = String(s ?? "").trim();
  if (!t) return null;
  const m = t.match(/^[<>~≈]?\s*(-?\d+(?:[.,]\d+)?)\s*(?:%|€|[a-zà-ù]{1,12})?$/i);
  if (!m) return null;
  const n = Number(m[1].replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/**
 * Le righe che NON sono previsioni e non devono entrare nel punteggio.
 *
 * `metrica: "esito_loop"` è il marchio del ponte rotto (vedi numeroDichiarato): 36 righe su 42
 * nate pescando il primo numero di una frase di diario. Non si cancellano — la storia non si
 * riscrive — ma smettono di contare come previsioni, perché previsioni non sono mai state.
 * Il ponte corretto scrive `esito_loop_numerico`, e quelle contano.
 */
// AR-180 — la regola vive in volano-regole.mjs perché ora la usano in due (qui e sonda-volano), e
// due copie di un metro non sono un metro: è così che la sonda ha finito per contare come prova
// proprio le righe che questo modulo dichiara «previsioni non sono mai state». Ri-esportata per
// non rompere chi la importa già da qui.
export { nonEUnaPrevisione };

// Ricalcola gli aggregati per_reparto dal registro (unica fonte di verità).
function ricalcolaReparti(data) {
  const { quotaCiechiAlta } = statoSensori(); // AR-061

  // AR-358 — le righe di ogni reparto si RAGGRUPPANO qui e si CONTANO una volta sola, con
  // `conteggioReparto`. Prima questo ciclo contava a mano e aveva un `continue` a monte dei
  // contatori: le 36 righe `esito_loop` (su 42) sparivano sia da `previsioni` sia da `escluse`, e
  // la pagella mostrava «0 previsioni» per tutti e 13 i reparti senza che la somma potesse
  // denunciare la perdita. Ora l'identità previsioni + escluse + non_previsioni = righe è vera per
  // costruzione, e viaggia fino al report come campo (`righe`, `quadra`).
  //
  // AR-173/AR-172/AR-168 — la decisione «questa voce conta» resta una sola, in `contaNelPunteggio`.
  const perRep = new Map();
  for (const e of data.registro) {
    if (!e.reparto) continue;
    // Normalizzato QUI e non solo in scrittura: nel registro ci sono già righe `@AD` e righe `@ad`,
    // e senza questo resterebbero due reparti distinti con le prove spezzate a metà per sempre.
    const rep = normReparto(e.reparto);
    if (!perRep.has(rep)) perRep.set(rep, []);
    perRep.get(rep).push(e);
  }
  data.per_reparto = [...perRep.entries()].map(([reparto, voci]) => {
    const c = conteggioReparto(voci, { nonPrevisione: nonEUnaPrevisione });
    const r = { reparto, previsioni: c.previsioni, azzeccate: c.azzeccate, escluse: c.escluse, non_previsioni: c.non_previsioni, righe: c.righe, quadra: c.quadra };
    const punteggio = r.previsioni > 0 ? Number((r.azzeccate / r.previsioni).toFixed(2)) : 0;
    // AR-065: usa il lower-bound di Wilson (intervallo di confidenza 90%) invece della proporzione grezza:
    // con campione minuscolo il lower_bound è basso → niente autonomia "alta" su 3 esiti fortunati.
    const lowerBound = Number(wilsonLowerBound(r.azzeccate, r.previsioni).toFixed(2));
    let autonomia = "bassa";
    if (r.previsioni >= MIN_PER_AUTONOMIA) {
      // AR-065: soglie sul lower_bound; "alta" richiede anche un campione_minimo (MIN_CAMPIONE_ALTA),
      // sotto il quale il tetto resta "media" per penalità sul campione piccolo.
      if (lowerBound >= 0.7 && r.previsioni >= MIN_CAMPIONE_ALTA) autonomia = "alta";
      else if (lowerBound >= 0.4) autonomia = "media";
      else autonomia = "bassa";
    }
    // AR-061: con >=2/3 sensori ciechi il 'reale' è poco misurabile → cappa l'autonomia a 'media'.
    if (quotaCiechiAlta && autonomia === "alta") autonomia = "media";
    // AR-173: «0 previsioni» e «0 previsioni, 5 escluse» sono due cose diverse. La prima dice «non ha
    // mai provato», la seconda «ha provato e le prove non erano verificabili»: senza il secondo numero
    // il reparto sembra inattivo invece che non misurabile.
    // AR-358: `righe` e `non_previsioni` viaggiano fino alla Cabina. «0 previsioni» da solo è una
    // frase che si legge «il reparto non ha mai provato»; «0 previsioni su 12 righe, di cui 11 non
    // erano previsioni» dice la verità — e `quadra: false` denuncia subito una riga persa.
    return {
      reparto: r.reparto,
      previsioni: r.previsioni,
      azzeccate: r.azzeccate,
      escluse: r.escluse || 0,
      non_previsioni: r.non_previsioni || 0,
      righe: r.righe,
      quadra: r.quadra,
      punteggio,
      lower_bound: lowerBound, // AR-065: confidenza (Wilson 90%)
      autonomia,
    };
  });
  data.per_reparto.sort((a, b) => b.punteggio - a.punteggio);
}

function nuovoId(reparto) {
  const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
  return `CAL-${stamp}-${reparto.replace(/[^a-z0-9]/gi, "").slice(0, 6) || "gen"}`;
}

function cmdPrevedi(data) {
  const reparto = normReparto(arg("reparto"));
  const azione = arg("azione");
  const metrica = arg("metrica");
  const attesoRaw = arg("atteso");
  const entro = arg("entro", "");
  const nota = arg("nota", "");
  if (!reparto || !azione || !metrica || attesoRaw == null) {
    console.error(
      "❌ Servono almeno: --reparto --azione --metrica --atteso. Es:\n" +
        '   node cervello/calibrazione.mjs prevedi --reparto=@crm --azione="win-back" --metrica=ordini --atteso=1 --entro=2026-07-09'
    );
    process.exit(2);
  }
  const atteso = Number(attesoRaw);
  if (Number.isNaN(atteso)) {
    console.error(`❌ --atteso deve essere un numero (ricevuto: ${attesoRaw}).`);
    process.exit(2);
  }
  // AR-172 — il valore di partenza, preso QUANDO si apre la previsione. Senza, «prevedo 0 ordini»
  // e «prevedo che gli 0 ordini restino 0» sono la stessa riga: il filtro anti-banalità leggeva le
  // PAROLE («invariati», «status quo») e su 42 voci ne ha riconosciute 3.
  const baselineRaw = arg("baseline");
  const baseline = baselineRaw == null ? null : Number(baselineRaw);
  if (baselineRaw != null && Number.isNaN(baseline)) {
    console.error(`❌ --baseline deve essere un numero (ricevuto: ${baselineRaw}).`);
    process.exit(2);
  }
  if (baseline == null) {
    console.warn(
      "⚠️  Nessuna --baseline: senza il valore di partenza questa previsione non è giudicabile come\n" +
        "   banale, e dal 2026-07-28 «valida» la boccia. Es: --baseline=0 se oggi la metrica vale 0."
    );
  } else if (baseline === atteso) {
    console.warn(`⚠️  atteso (${atteso}) uguale alla baseline (${baseline}): stai prevedendo che il fermo resti fermo. Non conterà nel punteggio.`);
  }
  const id = arg("id") || nuovoId(reparto);
  if (data.registro.some((e) => e.id === id)) {
    console.error(`❌ id già esistente: ${id}`);
    process.exit(2);
  }
  const entry = {
    id,
    reparto,
    azione,
    metrica,
    atteso,
    baseline, // AR-172: il valore di partenza, letto ORA e non ricostruito a posteriori
    reale: null,
    entro,
    tolleranza: Number(arg("tolleranza", TOLLERANZA_DEFAULT)),
    stato: "aperta",
    scarto_pct: null,
    nota,
    creato: nowPiacenza(),
    chiuso_il: "",
  };
  data.registro.push(entry);
  ricalcolaReparti(data);
  write(data);
  console.log(`✅ Previsione registrata [${id}] ${reparto}: ${metrica} atteso ${atteso}${entro ? ` entro ${entro}` : ""}.`);
  console.log(`   Quando conosci l'esito:  node cervello/calibrazione.mjs esito --id=${id} --reale=<numero>`);
}

function valuta(atteso, reale, tolleranza) {
  const scarto = Math.abs(reale - atteso) / Math.max(Math.abs(atteso), 1);
  return { azzeccata: scarto <= tolleranza, scarto_pct: Number((scarto * 100).toFixed(1)) };
}

function cmdEsito(data) {
  const id = arg("id");
  const realeRaw = arg("reale");
  if (!id || realeRaw == null) {
    console.error("❌ Servono --id e --reale. Es: node cervello/calibrazione.mjs esito --id=CAL-... --reale=2");
    process.exit(2);
  }
  const e = data.registro.find((x) => x.id === id);
  if (!e) {
    console.error(`❌ Previsione non trovata: ${id}`);
    process.exit(2);
  }
  const reale = Number(realeRaw);
  if (Number.isNaN(reale)) {
    console.error(`❌ --reale deve essere un numero (ricevuto: ${realeRaw}).`);
    process.exit(2);
  }
  // AR-062: nessun esito senza fonte ammessa (chi conia autonomia non può auto-alimentarsi).
  const fonte = arg("fonte");
  const ammesse = fontiAmmesse();
  if (!fonte || !ammesse.includes(fonte)) {
    console.error(
      `❌ Serve --fonte tra le ammesse (nessun numero senza fonte): ${ammesse.join(" | ")}.\n` +
        `   Es: node cervello/calibrazione.mjs esito --id=${id} --reale=${realeRaw} --fonte="Supabase MCP"`
    );
    process.exit(2);
  }
  // AR-173 — la finestra che ci si è dati vale, anche quando misurare tardi farebbe comodo.
  // Misurato il 28/7: le CINQUE voci che facevano punteggio erano state chiuse tutte il 26/7 in una
  // passata di recupero, oltre la loro scadenza — compreso l'unico centro dell'AD, dichiarato
  // azzeccato NOVE giorni dopo il termine. Una previsione misurata quando fa comodo non è una
  // previsione: è una cosa che si continua a guardare finché non torna.
  const limite = fineFinestra(e.entro);
  const oltre = limite != null && Date.now() > limite;
  if (oltre && !process.argv.includes("--fuori-finestra")) {
    console.error(
      `❌ AR-173: la finestra di ${id} si è chiusa il ${String(e.entro).slice(0, 10)} — oggi è troppo tardi per dichiararne l'esito.\n` +
        "   Una misura tardiva non è un centro. Se il dato è comunque informativo chiudila con\n" +
        "   --fuori-finestra: resta a registro, dice perché, e NON conta nel punteggio."
    );
    process.exit(2);
  }
  if (oltre) {
    // AR-173, ultima clausola: una misura tardiva «salda il debito e chiede una riga di lezione».
    // Non è un obbligo tecnico — è la domanda che rende utile un ritardo invece di solo perdonarlo.
    console.warn(
      `⚠️  Chiusura FUORI FINESTRA: la scadenza era il ${String(e.entro).slice(0, 10)}. La voce entra a\n` +
        "   registro e NON fa punteggio. Prima di andare avanti, una riga sola: perché è stata misurata\n" +
        "   in ritardo — non c'era il dato, non c'era il tempo, o la finestra era irrealistica?\n" +
        `   node cervello/chiusura-loop.mjs registra ${e.reparto} "previsione ${e.id} misurata in ritardo" "<perché>" "" ""`
    );
  }
  let { azzeccata, scarto_pct } = valuta(e.atteso, reale, e.tolleranza || TOLLERANZA_DEFAULT);
  const sensoreStato = sensoreStatoPerFonte(fonte);
  // AR-061: sensore-fonte cieco → non si può chiudere "azzeccata" (over-confidence al buio).
  if (sensoreStato === "cieco" && azzeccata) {
    console.error(
      `❌ AR-061: sensore-fonte cieco per "${fonte}" — non si può confermare al buio.\n` +
        "   Prima strada: riaccendi il sensore e rimisura (node cervello/verifica-sensori.mjs).\n" +
        "   Seconda: chiudila come mancata dichiarando perché (--causa=dato).\n" +
        "   AR-170 — una verifica umana vale, ma deve dire DOVE: --fonte=\"conferma di Nicola (#card)\"\n" +
        "   oppure con la riga di DECISIONI e la sua ora. Senza il riferimento non è una misura."
    );
    process.exit(2);
  }
  // PZ-011 (piano "chiudi i loop" — diario del perché): una previsione MANCATA non si chiude senza la
  // causa. Sbagliare è ammesso; sbagliare senza capire PERCHÉ no: è la differenza tra calibrarsi e capirsi.
  //   --causa=modello  → il ragionamento era sbagliato (previsione mal costruita)
  //   --causa=dato     → il dato di partenza era sporco/mancante (sensore, definizione KPI)
  //   --causa=mondo    → è successo qualcosa di esterno/imprevedibile (evento, meteo, decisione umana)
  const CAUSE = ["modello", "dato", "mondo"];
  const causa = arg("causa");
  if (!azzeccata) {
    if (!causa || !CAUSE.includes(causa)) {
      console.error(
        `❌ Previsione MANCATA (atteso ${e.atteso}, reale ${reale}): serve --causa=${CAUSE.join("|")} (+ --causa-nota="1 riga sul perché").\n` +
          `   Es: node cervello/calibrazione.mjs esito --id=${id} --reale=${realeRaw} --fonte="${arg("fonte") || "…"}" --causa=dato --causa-nota="il sensore era cieco quel giorno"`
      );
      process.exit(2);
    }
    e.causa = causa;
    const causaNota = arg("causa-nota");
    if (causaNota) e.causa_nota = causaNota;
  }
  e.reale = reale;
  e.scarto_pct = scarto_pct;
  e.stato = azzeccata ? "azzeccata" : "mancata";
  e.fonte = fonte; // AR-062: provenienza dell'esito (mostrata nel Pannello accanto al reale)
  e.sensore_stato = sensoreStato; // AR-061: stato del sensore-fonte al momento della misura
  e.banale = isPrevisioneBanale(e, reale); // AR-044: status-quo non gonfia l'autonomia
  e.chiuso_il = nowPiacenza();
  const notaEsito = arg("nota");
  if (notaEsito) e.nota = e.nota ? `${e.nota} · esito: ${notaEsito}` : notaEsito;
  // AR-181 (c) — la porta e il guardiano usano la STESSA lista dei campi obbligatori: prima di
  // scrivere, la voce appena chiusa passa dal controllo che `valida` farà al giro. Se un giorno qui si
  // aggiunge un obbligo, lo si aggiunge in CAMPI_OBBLIGATORI e vale per tutte le porte insieme.
  const rotte = problemiVoce(e);
  if (rotte.length) {
    console.error(`❌ la voce ${id} non passerebbe il guardiano: ${rotte.join(", ")} — non la scrivo.`);
    process.exit(2);
  }
  ricalcolaReparti(data);
  write(data);
  const rep = data.per_reparto.find((r) => r.reparto === e.reparto);
  console.log(
    `${azzeccata ? "🎯 AZZECCATA" : "❌ MANCATA"} [${id}] ${e.reparto}: atteso ${e.atteso}, reale ${reale} (scarto ${scarto_pct}%).`
  );
  if (rep) console.log(`   ${e.reparto}: ${rep.azzeccate}/${rep.previsioni} azzeccate · punteggio ${rep.punteggio} · autonomia ${rep.autonomia}.`);
  console.log("   → Lezione: registra in apprendimento.json cosa ha funzionato/no (fonte: calibrazione).");
}


// ─────────────────────────────────────────────────────────────────────────────
// AR-161 — I TRAGUARDI DEL PIANO DI CRESCITA DIVENTANO PREVISIONI CHE SI CHIUDONO DA SOLE.
//
// Il piano a 12 mesi (consegne/strategia/PIANO-CRESCITA-12-MESI.md, scritto l'11/7/2026) prometteva
// 80 ordini a luglio e 3.500 a dicembre. A luglio ne sono arrivati 0, e nessuno ha mai confrontato
// piano e realtà: la macchina misurava con severità le previsioni su sé stessa e mai quelle sul
// business, che sono le uniche che pagano le bollette. Qui i dodici traguardi mensili entrano nel
// registro come previsioni datate, con la stessa struttura delle altre:
//   · `piano` le registra (una volta, per id: rilanciarlo non le duplica) e stampa piano contro reale;
//   · `scadute`, che il giro lancia a ogni passata, prova a chiuderle DA SOLE a fine mese leggendo la
//     casa unica dei fatti (registro-fatti.json). Un mancato traguardo nasce «da-classificare»: la
//     causa (modello, dato, mondo) la deve dire qualcuno, e `valida` ferma il giro finché non la dice.
//   · se il fatto non basta a misurare il mese (vecchio, o un totale da sempre maggiore di zero),
//     la voce NON si chiude con un numero inventato: diventa «scaduta» e pesa nel debito di misura.

const PIANO_PATH = join(AD_ROOT, "consegne/strategia/PIANO-CRESCITA-12-MESI.md");
const PIANO_SCRITTO_IL = "2026-07-11"; // la riga «Data: 2026-07-11» in testa al piano
const MESI_IT = { Gen: "01", Feb: "02", Mar: "03", Apr: "04", Mag: "05", Giu: "06", Lug: "07", Ago: "08", Set: "09", Ott: "10", Nov: "11", Dic: "12" };

/**
 * I traguardi mensili dalla tabella «DASHBOARD DEL PIANO» (| Lug 2026 | 1 | 80 | 2.500€ | …).
 * @param {string} md
 * @returns {{mese: string, negozi: number, ordini: number}[]}
 */
export function traguardiDalPiano(md) {
  const out = [];
  for (const riga of String(md || "").split("\n")) {
    const m = riga.match(/^\|\s*(Gen|Feb|Mar|Apr|Mag|Giu|Lug|Ago|Set|Ott|Nov|Dic)\s+(\d{4})\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|/);
    if (!m) continue;
    out.push({ mese: `${m[2]}-${MESI_IT[m[1]]}`, negozi: Number(m[3].replace(/\./g, "")), ordini: Number(m[4].replace(/\./g, "")) });
  }
  return out;
}

/** L'ultimo giorno del mese «AAAA-MM», come data «AAAA-MM-GG». */
export function ultimoGiornoDelMese(mese) {
  const [y, m] = String(mese).split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/**
 * La voce del registro per un traguardo del piano. `creato` è il momento in cui entra nel registro
 * (dopo la data-ponte: gli obblighi valgono tutti); `previsto_il` dice quando il piano l'ha promessa.
 */
export function voceDalTraguardo(t, creato) {
  return {
    id: `CAL-PIANO-${t.mese.replace("-", "")}-ordini`,
    reparto: "@ad",
    azione: `Piano di crescita 12 mesi: ${t.ordini} ordini consegnati nel mese ${t.mese} (con ${t.negozi} negozi)`,
    metrica: "ordini_consegnati_nel_mese",
    atteso: t.ordini,
    baseline: null,
    reale: null,
    entro: ultimoGiornoDelMese(t.mese),
    tolleranza: TOLLERANZA_DEFAULT,
    stato: "aperta",
    scarto_pct: null,
    nota: "AR-161: traguardo del piano di crescita, registrato come previsione. Si chiude da solo a fine mese (calibrazione.mjs scadute) se registro-fatti dice quanti ordini ci sono stati.",
    creato,
    chiuso_il: "",
    previsto_il: PIANO_SCRITTO_IL,
    fonte_previsione: "consegne/strategia/PIANO-CRESCITA-12-MESI.md",
    misura_automatica: { mese: t.mese, fatto_mese: `ordini.mese.${t.mese}`, fatto_cumulato: "northstar.consegnati" },
  };
}

/**
 * Aggiunge al registro i traguardi che mancano (per id). Pura sul registro passato.
 * @returns {any[]} le voci aggiunte
 */
export function aggiungiTraguardi(registro, traguardi, creato) {
  const ci = new Set((registro || []).map((e) => e.id));
  const nuove = traguardi.map((t) => voceDalTraguardo(t, creato)).filter((v) => !ci.has(v.id));
  registro.push(...nuove);
  return nuove;
}

const dataDelFatto = (f) => String(f?.aggiornato || f?.data || "").slice(0, 10);

/**
 * Il numero reale del mese, letto dai fatti — oppure il motivo per cui non si può.
 * Non stima mai: un fatto che non copre la fine del mese non dice niente di quel mese.
 * @param {any} voce
 * @param {any[]} fatti le voci di registro-fatti.json
 * @returns {{reale: number, fonte: string} | {reale: null, motivo: string}}
 */
export function misuraAutomatica(voce, fatti = []) {
  const m = voce?.misura_automatica;
  if (!m) return { reale: null, motivo: "nessuna misura automatica dichiarata" };
  const fine = String(voce.entro || "").slice(0, 10);
  const trova = (id) => (fatti || []).find((f) => f?.id === id);
  const delMese = trova(m.fatto_mese);
  if (delMese && Number.isFinite(Number(String(delMese.valore).trim())) && dataDelFatto(delMese) > fine) {
    return { reale: Number(String(delMese.valore).trim()), fonte: `registro-fatti ${m.fatto_mese} (aggiornato ${delMese.aggiornato || delMese.data})` };
  }
  const tot = trova(m.fatto_cumulato);
  if (!tot) return { reale: null, motivo: `manca il fatto ${m.fatto_cumulato} in registro-fatti` };
  const n = Number(String(tot.valore ?? "").trim());
  if (!Number.isFinite(n)) return { reale: null, motivo: `il fatto ${m.fatto_cumulato} non è un numero («${tot.valore}»)` };
  if (!(dataDelFatto(tot) > fine)) {
    return { reale: null, motivo: `il fatto ${m.fatto_cumulato} è del ${dataDelFatto(tot) || "?"}: non copre la fine del mese (${fine}), quindi non dice quanti ordini ci sono stati` };
  }
  if (n === 0) {
    return { reale: 0, fonte: `registro-fatti ${m.fatto_cumulato} = 0 al ${dataDelFatto(tot)}: nessun ordine consegnato da sempre, quindi nemmeno nel mese` };
  }
  return { reale: null, motivo: `il totale da sempre è ${n}: per dire quanti nel mese ${m.mese} serve il fatto ${m.fatto_mese}` };
}

/**
 * Chiude da sola una voce a misura automatica, se il mese è finito e il fatto basta.
 * Un traguardo mancato nasce «da-classificare»: la causa non la decide una formula.
 * @returns {any|null} la voce chiusa, o null se resta com'è
 */
export function chiudiDaSola(voce, fatti, adesso) {
  if (!voce?.misura_automatica || (voce.stato !== "aperta" && voce.stato !== "scaduta")) return null;
  const oggi = String(adesso || "").slice(0, 10);
  if (!voce.entro || !(voce.entro < oggi)) return null;
  const mis = misuraAutomatica(voce, fatti);
  if (mis.reale == null) return null;
  const { azzeccata, scarto_pct } = valuta(voce.atteso, mis.reale, voce.tolleranza || TOLLERANZA_DEFAULT);
  return {
    ...voce,
    reale: mis.reale,
    scarto_pct,
    stato: azzeccata ? "azzeccata" : DA_CLASSIFICARE,
    fonte: mis.fonte,
    // Leggere la propria memoria non è misurare la realtà (AR-279): la voce resta fuori dal punteggio.
    sensore_stato: "sconosciuto",
    chiuso_il: adesso,
    chiusa_da: "misura automatica dai fatti (AR-161)",
  };
}

function leggiFatti() {
  const reg = readJsonSafe(join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/registro-fatti.json"), {});
  return Array.isArray(reg?.fatti) ? reg.fatti : [];
}

function cmdPiano(data) {
  let md = "";
  try {
    md = readFileSync(PIANO_PATH, "utf8");
  } catch (e) {
    console.error(`⚪ CIECO — il piano non si legge (${e?.code || e?.message}): non registro traguardi al buio.`);
    process.exit(2);
  }
  const traguardi = traguardiDalPiano(md);
  if (traguardi.length !== 12) {
    console.error(`⚪ CIECO — nella tabella del piano ho letto ${traguardi.length} mesi invece di 12: non registro un piano a metà.`);
    process.exit(2);
  }
  const nuove = aggiungiTraguardi(data.registro, traguardi, nowPiacenza());
  if (nuove.length) {
    ricalcolaReparti(data);
    write(data);
  }
  const fatti = leggiFatti();
  console.log(`📈 PIANO contro REALE — ${traguardi.length} traguardi del piano di crescita (${nuove.length} registrati adesso)\n`);
  for (const t of traguardi) {
    const v = data.registro.find((e) => e.id === `CAL-PIANO-${t.mese.replace("-", "")}-ordini`);
    const reale = v?.reale != null ? String(v.reale) : "—";
    const perche = v?.reale == null && v?.entro < nowPiacenza().slice(0, 10) ? `  (${misuraAutomatica(v, fatti).motivo})` : "";
    console.log(`   ${t.mese}: piano ${t.ordini} ordini · reale ${reale} · ${v?.stato || "?"}${perche}`);
  }
}

function cmdScadute(data) {
  const oggi = nowPiacenza().slice(0, 10);
  let n = 0;
  // AR-161: prima di dichiarare «scaduta» una voce a misura automatica, prova a misurarla dai fatti.
  const fatti = leggiFatti();
  let chiuse = 0;
  data.registro = data.registro.map((e) => {
    const c = chiudiDaSola(e, fatti, nowPiacenza());
    if (c) chiuse += 1;
    return c || e;
  });
  if (chiuse) console.log(`📏 ${chiuse} traguardi del piano chiusi da soli dai fatti (i mancati restano «${DA_CLASSIFICARE}»: serve la causa).`);
  for (const e of data.registro) {
    if (e.stato === "aperta" && e.entro && e.entro < oggi) {
      e.stato = "scaduta";
      e.chiuso_il = nowPiacenza();
      n += 1;
    }
  }
  ricalcolaReparti(data);
  write(data);
  console.log(`⏱️  ${n} previsioni marcate 'scaduta' (oltre 'entro' senza esito). Le scadute NON contano nel punteggio: chiedono un esito o una lezione.`);
  console.log(`   Il conto di quelle mai misurate:  node cervello/calibrazione.mjs debito`);
}

// PZ-013 (piano "chiudi i loop") — SEMAFORO DINAMICO, lato proposta. Il semaforo 🟢🟡🔴 era statico;
// la calibrazione già misura chi azzecca (Wilson ≥0.7 su ≥8 esiti = autonomia "alta" GUADAGNATA).
// Questo comando trasforma quella prova in una PROPOSTA 🟡 in AZIONI-IN-ATTESA: "promuovi i 🟡 di
// routine di @reparto a 🟢". MAI auto-applicata (ogni auto-modifica è 🟡, firma Nicola); dedup in
// calibrazione.json (promozioni_proposte) così ogni reparto viene proposto UNA volta finché lo stato regge.
function cmdPromozioni(data) {
  const accoda = process.argv.includes("--accoda");
  const CODA = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md");
  ricalcolaReparti(data);
  data.promozioni_proposte = data.promozioni_proposte || {};

  const candidati = data.per_reparto.filter(
    (r) => r.autonomia === "alta" && !data.promozioni_proposte[r.reparto]
  );
  // Un reparto che perde l'autonomia "alta" esce dal registro proposte: se la riguadagna, si ripropone.
  for (const rep of Object.keys(data.promozioni_proposte)) {
    const r = data.per_reparto.find((x) => x.reparto === rep);
    if (!r || r.autonomia !== "alta") delete data.promozioni_proposte[rep];
  }

  if (!candidati.length) {
    write(data);
    console.log("🚦 Semaforo dinamico: nessun reparto NUOVO con autonomia 'alta' guadagnata — nessuna proposta.");
    return;
  }

  for (const r of candidati) {
    const quando = nowPiacenza();
    const blocco =
      `\n## 🟡 Dai più autonomia a ${r.reparto}: se lo ha dimostrato coi numeri, i suoi lavori di routine partono da soli\n` +
      `- **Data:** ${quando}\n` +
      // AR-168, ultima clausola — la card deve dire «N previsioni DICHIARATE PRIMA dell'esito», non «N righe».
      //
      // Il meccanismo era già a posto: dal lotto 16 il punteggio esclude le voci nate chiuse, quindi una
      // riga scritta a cose fatte non può gonfiare una promozione. Ma la card non lo DICEVA, e la card è
      // quello che Nicola firma: «8/8 previsioni azzeccate» e «8 previsioni aperte prima di sapere come
      // andava, su 42 righe a registro» sono due frasi che chiedono due firme diverse.
      `- **Prova (calibrazione):** ${r.azzeccate}/${r.previsioni} previsioni **dichiarate prima di conoscere l'esito** e poi azzeccate · punteggio ${r.punteggio} · confidenza Wilson ${r.lower_bound} (≥0.7 su ≥${MIN_CAMPIONE_ALTA} esiti reali = autonomia GUADAGNATA, non a simpatia).\n` +
      (r.escluse
        ? `- **Non contate:** altre ${r.escluse} voci di ${r.reparto} sono a registro ma non fanno punteggio (nate già chiuse, banali, fuori finestra o misurate da un sensore che non vedeva). Il numero sopra è al netto di quelle.\n`
        : "") +
      `- **Cosa cambia:** le azioni 🟡 di ROUTINE di ${r.reparto} (bozze, aggiornamenti interni, contenuti non pubblici) passano a 🟢 "fai e annota". I 🔴 (soldi, clienti reali, pubblicazioni) restano 🔴 con la tua firma, sempre.\n` +
      `- **Se va bene:** meno card in coda per te, il reparto lavora più veloce; al primo esito MANCATO l'autonomia riscende da sola (la calibrazione continua a misurare).\n` +
      `- **Come:** rispondi "ok promozione ${r.reparto}" — l'AD aggiorna il mansionario del senior (auto-modifica 🟡). {origine:mossa:promozione-${r.reparto.replace(/^@/, "")}}\n` +
      `- **Stato:** in attesa\n`;
    if (accoda) {
      if (!existsSync(CODA)) {
        scriviTestoAtomico(CODA, "# ⏳ AZIONI IN ATTESA (firma di Nicola)\n");
      }
      const testo = readFileSync(CODA, "utf8");
      // Anti-doppione anche cross-run: se un blocco per questo reparto è già in coda, non riaccodare.
      if (!testo.includes(`Dai più autonomia a ${r.reparto}`)) {
        scriviTestoAtomico(CODA, testo.trimEnd() + "\n" + blocco);
      }
      data.promozioni_proposte[r.reparto] = quando;
      console.log(`🚦 ${r.reparto}: autonomia ALTA guadagnata (${r.azzeccate}/${r.previsioni}, Wilson ${r.lower_bound}) → proposta 🟡 accodata per la firma.`);
    } else {
      console.log(`🚦 ${r.reparto}: candidato alla promozione (${r.azzeccate}/${r.previsioni}, Wilson ${r.lower_bound}). Con --accoda la proposta va in AZIONI-IN-ATTESA.`);
    }
  }
  write(data);
}

function cmdReport(data) {
  ricalcolaReparti(data);
  write(data);
  const aperte = data.registro.filter((e) => e.stato === "aperta");
  const scadute = data.registro.filter((e) => e.stato === "scaduta");
  // AR-173/AR-172 — il denominatore accanto al punteggio. «8 azzeccate» senza dire su quante voci e
  // quante escluse è lo stesso numero che ha permesso a questi difetti di vivere un mese: misurato il
  // 28/7, delle 8 azzeccate NESSUNA era senza difetti, e le 5 voci che facevano punteggio erano tutte
  // chiuse oltre la loro finestra.
  const onesto = punteggioOnesto(data.registro, { nonPrevisione: nonEUnaPrevisione });
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ per_reparto: data.per_reparto, onesto, aperte, scadute }, null, 2));
    return;
  }
  console.log(`\n🎯 CALIBRAZIONE — ${data.aggiornato}\n`);
  if (data.per_reparto.length === 0) {
    console.log("Nessuna previsione chiusa ancora. Registra la prima: node cervello/calibrazione.mjs prevedi ...");
  } else {
    console.log("Reparto              Azzecc/Prev  Punteggio  Autonomia");
    for (const r of data.per_reparto) {
      console.log(`${r.reparto.padEnd(20)} ${String(`${r.azzeccate}/${r.previsioni}`).padEnd(12)} ${String(r.punteggio).padEnd(10)} ${r.autonomia}`);
    }
  }
  const motivi = Object.entries(onesto.escluse).map(([m, n]) => `${n} ${m}`).join(" · ");
  console.log(
    `\nSu ${onesto.campione} voci a registro ne contano ${onesto.contano}` +
      (motivi ? ` — escluse: ${motivi}` : "") +
      "\n(una voce esclusa non è un errore in meno: è una prova che non c'era)"
  );
  console.log(`\nPrevisioni aperte: ${aperte.length}${scadute.length ? ` · scadute senza esito: ${scadute.length}` : ""}`);
  for (const e of aperte) {
    console.log(`  · [${e.id}] ${e.reparto}: ${e.metrica} atteso ${e.atteso}${e.entro ? ` entro ${e.entro}` : ""} — ${e.azione}`);
  }
}

// AR-040: sposta le voci scritte a mano (formato prosa senza id/stato) in registro_legacy,
// così il registro principale contiene SOLO voci strutturate leggibili dal motore.
function cmdArchiviaLegacy(data) {
  const legacy = data.registro.filter((e) => !e.id || !STATI_VALIDI.has(e.stato));
  const strutturate = data.registro.filter((e) => e.id && STATI_VALIDI.has(e.stato));
  if (legacy.length === 0) {
    console.log("✅ Nessuna voce legacy: il registro è già in formato strutturato.");
    return;
  }
  data.registro_legacy = [...(data.registro_legacy || []), ...legacy];
  data.registro = strutturate;
  ricalcolaReparti(data);
  write(data);
  console.log(`📦 AR-040: archiviate ${legacy.length} voci legacy in registro_legacy. Registro: ${strutturate.length} voci strutturate.`);
}

// Ponte chiusura-loop → calibrazione: un ESITO nel quaderno diventa anche un punto-dato strutturato.

function cmdDaLoop(data) {
  const reparto = normReparto(arg("reparto"));
  const azione = arg("azione") || "esito-loop";
  const attesoRaw = arg("atteso");
  const realeRaw = arg("reale");
  if (!reparto || attesoRaw == null || realeRaw == null) {
    console.error(
      "❌ da-loop serve --reparto --azione --atteso --reale. Es:\n" +
        '   node cervello/calibrazione.mjs da-loop --reparto=@vendite --azione="pitch" --atteso=1 --reale=1'
    );
    process.exit(2);
  }
  const atteso = numeroDichiarato(attesoRaw);
  const reale = numeroDichiarato(realeRaw);
  if (atteso == null || reale == null) {
    // È il caso NORMALE, non un'eccezione: le righe ESITO sono prose, e una prosa non è una
    // previsione. Prima qui si pescava il primo numero della frase e nasceva una previsione finta.
    console.log("⏭️  da-loop: atteso/reale non sono numeri dichiarati — resta solo nel quaderno (giusto così).");
    return;
  }
  const id = nuovoId(reparto);
  const fonte = "chiusura-loop ESITO";
  const { azzeccata, scarto_pct } = valuta(atteso, reale, TOLLERANZA_DEFAULT);
  const quando = nowPiacenza();

  // AR-168 — **una riga ESITO non può diventare una previsione.**
  //
  // Qui il commento diceva l'opposto del codice, e vale la pena lasciarlo a verbale: una riparazione
  // precedente aveva rinominato la metrica in `esito_loop_numerico` APPOSTA perché le righe nuove
  // contassero («sono previsioni vere e devono contare»). Ma queste righe nascono con
  // `creato === chiuso_il`, nello stesso istante: chi le scrive conosce già il risultato mentre le
  // scrive. Non è una previsione, è un verbale. Misurato il 28/7: 37 voci su 42 erano così.
  //
  // Il lotto 16 le escludeva già dal punteggio (`nata-chiusa`), ma continuavano a entrare nel
  // registro che alimenta l'autonomia — sporcandolo e facendo sembrare che ci fosse un campione.
  // Ora vanno in `osservazioni`: restano, si possono leggere, non fanno punteggio e non fingono.
  //
  // Chi vuole una previsione vera la apre PRIMA del lavoro:
  //   node cervello/chiusura-loop.mjs prevedi <reparto> "<azione>" <metrica> <atteso> <baseline> <entro>
  data.osservazioni = Array.isArray(data.osservazioni) ? data.osservazioni : [];
  // AR-181 (b) — il ponte non chiude più direttamente come «mancata»: senza una causa dichiarata
  // (--causa=modello|dato|mondo) l'esito fuori linea nasce «da-classificare», e `valida` ferma il giro
  // finché qualcuno non dice perché. Prima nascevano mancate senza perché: 30 su 34 venivano da qui.
  const causaLoop = arg("causa");
  const causaValida = CAUSE_AMMESSE.includes(String(causaLoop || ""));
  data.osservazioni.push({
    id,
    reparto,
    azione,
    metrica: "esito_loop_numerico",
    atteso,
    reale,
    entro: quando.slice(0, 10),
    tolleranza: TOLLERANZA_DEFAULT,
    stato: azzeccata ? "azzeccata" : causaValida ? "mancata" : DA_CLASSIFICARE,
    ...(!azzeccata && causaValida ? { causa: causaLoop, ...(arg("causa-nota") ? { causa_nota: arg("causa-nota") } : {}) } : {}),
    scarto_pct,
    fonte,
    sensore_stato: sensoreStatoPerFonte(fonte),
    banale: isPrevisioneBanale({ azione, metrica: "esito_loop", atteso, nota: "" }, reale),
    nota: "Osservazione dal ponte chiusura-loop.mjs registra — NON è una previsione: atteso e reale sono stati scritti nello stesso momento",
    creato: quando,
    chiuso_il: quando,
  });
  ricalcolaReparti(data);
  write(data);
  console.log(`🔗 da-loop [${id}] ${reparto}: atteso ${atteso} → reale ${reale} (${azzeccata ? "in linea" : "fuori"}) — registrata come OSSERVAZIONE, non fa punteggio.`);
  if (!azzeccata && !causaValida) {
    console.log(`   ⚠️  fuori linea senza causa: nasce «${DA_CLASSIFICARE}». Classificala in questo giro, o \`valida\` si ferma:`);
    console.log(`   node cervello/calibrazione.mjs classifica --id=${id} --causa=modello|dato|mondo --causa-nota="1 riga sul perché"`);
  }
  console.log("   Per una previsione che conta, aprila PRIMA del lavoro:");
  console.log(`   node cervello/chiusura-loop.mjs prevedi ${reparto} "${azione}" <metrica> <atteso> <baseline> <entro>`);
}

// AR-040/AR-041: apre automaticamente UNA previsione baseline @AD se il registro è vuoto.
// Legge i dati correnti dai sensori (sensori-cecita.json) per costruire la metrica.
// Usato in giro.sh PRIMA del motore, così il motore può poi chiamare `esito` al giro dopo.
/**
 * AR-172 — quanti ordini ci sono ADESSO, letto dalla casa unica dei fatti.
 *
 * Non è una stima e non è un sensore: è il fatto `northstar.consegnati`, che ha una fonte dichiarata
 * e una data. Se non c'è o non è un numero, torna null — e chi chiama non apre nessuna previsione.
 * Al buio non si dà la risposta comoda, nemmeno quando la risposta comoda è «parti da zero».
 */
function baselineOrdiniDaiFatti() {
  const reg = readJsonSafe(join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/registro-fatti.json"), {});
  const f = (reg.fatti || []).find((x) => x.id === "northstar.consegnati");
  if (!f) return null;
  const n = Number(String(f.valore ?? "").trim());
  return Number.isFinite(n) ? n : null;
}

function cmdAutoprevedi(data) {
  const strutturate = data.registro.filter((e) => e.id && (e.stato === "aperta" || e.stato === "scaduta" || e.stato === "azzeccata" || e.stato === "mancata"));
  if (strutturate.length > 0) {
    const aperte = strutturate.filter((e) => e.stato === "aperta");
    console.log(`✅ autoprevedi: ${strutturate.length} voci strutturate (${aperte.length} aperte) — nessuna nuova previsione baseline aperta.`);
    return;
  }
  // AR-172 — la previsione automatica non INVENTA più l'atteso.
  //
  // Prima apriva sempre `atteso: 1` su `ordini_totali`, senza sapere quanti ordini ci fossero.
  // Se il numero vero era già 1, la previsione nasceva azzeccata; se era 0, «1» era un desiderio
  // scritto come misura. In entrambi i casi il punteggio si nutriva di una cifra decisa a tavolino.
  //
  // La clausola del fix è precisa e va rispettata alla lettera: apre **solo** se può leggere una
  // baseline vera, e l'atteso dev'essere DIVERSO da quella — altrimenti non apre nulla e lo dice.
  // La baseline si legge dalla casa unica dei fatti (`registro-fatti.json`, AR-102), non da una
  // stima: se quel fatto non c'è, questo comando tace invece di riempire il registro di rumore.
  const baseline = baselineOrdiniDaiFatti();
  if (baseline == null) {
    console.log(
      "⏭️  autoprevedi: nessuna previsione aperta — non riesco a leggere quanti ordini ci sono adesso\n" +
        "   (manca il fatto `northstar.consegnati` in registro-fatti.json). Senza il valore di partenza\n" +
        "   una previsione non è giudicabile: meglio nessuna che una inventata."
    );
    return;
  }
  const attesoAuto = baseline + 1; // un passo avanti dal reale, non un numero deciso a tavolino
  const domani = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const reparto = "@AD";
  const id = nuovoId(reparto);
  const entry = {
    id,
    reparto,
    azione: "giro-routine-settimanale",
    metrica: "ordini_totali",
    atteso: attesoAuto,
    baseline,
    reale: null,
    entro: domani,
    tolleranza: TOLLERANZA_DEFAULT,
    stato: "aperta",
    scarto_pct: null,
    nota: "AR-040/autoprevedi: prima previsione baseline. Al giro della misurazione chiama: calibrazione.mjs esito --id=" + id + " --reale=<n> --fonte=\"Supabase MCP\"",
    creato: nowPiacenza(),
    chiuso_il: "",
  };
  data.registro.push(entry);
  ricalcolaReparti(data);
  write(data);
  console.log(`✅ autoprevedi: prima previsione aperta [${id}] @AD — ordini_totali: oggi ${baseline}, atteso ${attesoAuto} entro ${domani}.`);
  console.log(`   Al giro dopo: node cervello/calibrazione.mjs esito --id=${id} --reale=<n> --fonte="Supabase MCP"`);
}

/**
 * IL DEBITO DI MISURA: le previsioni che la macchina deve ancora confrontare col reale.
 *
 * PERCHÉ ESISTE (25/7). Ogni giro chiama `calibrazione.mjs scadute`, che marca «scaduta» tutto ciò
 * che ha superato la data senza esito — e il giro tira dritto (`|| true`). Nei fatti quello sweep
 * è un'AMNISTIA: alle 06:20 trasforma «devi ancora misurare» in «scaduta, pazienza», in silenzio.
 * Così cinque previsioni vere (ordini_totali, prospect_con_esito, click_lista_attesa, ordini_pagati
 * ×2) sono nate, sono morte e non hanno insegnato niente a nessuno.
 *
 * Prevedere senza mai misurare non è calibrazione: è oroscopo. Questa funzione dice quanto si deve.
 *
 * Due debiti diversi, perché chiedono due mosse diverse:
 *   · DOVUTE  = ancora aperte ma oltre la data → si misurano ADESSO, il numero esiste.
 *   · SCADUTE = già passate dall'amnistia, senza reale → si saldano (misura tardiva o rinuncia
 *               motivata). Restano visibili finché qualcuno non le chiude: è il punto.
 *
 * Pura sui dati: il test la prova senza toccare il disco.
 */
export function debitoDiMisura(registro = [], oggi = new Date().toISOString().slice(0, 10)) {
  const dovute = registro.filter((e) => e.stato === "aperta" && e.entro && e.entro < oggi);
  const scadute = registro.filter((e) => e.stato === "scaduta" && e.reale == null);
  return { dovute, scadute, totale: dovute.length + scadute.length };
}

function cmdDebito(data) {
  const GATE = process.argv.includes("--gate");
  const { dovute, scadute, totale } = debitoDiMisura(data.registro);

  console.log(`\n🧾 DEBITO DI MISURA — previsioni fatte e mai confrontate col reale\n`);
  if (!totale) {
    console.log(`  ✅ Nessun debito: ogni previsione è stata misurata o è ancora nei tempi.`);
    return;
  }
  if (dovute.length) {
    console.log(`  ⏰ ${dovute.length} DOVUTE (aperte oltre la data): il numero esiste, va solo letto.`);
    for (const e of dovute) {
      console.log(`     ${e.reparto} · ${e.metrica} atteso ${e.atteso} · scaduta il ${e.entro}`);
      console.log(`       node cervello/calibrazione.mjs esito --id=${e.id} --reale=<n> --fonte="Supabase MCP"`);
    }
  }
  if (scadute.length) {
    console.log(`\n  💀 ${scadute.length} SCADUTE senza reale: l'amnistia le ha archiviate, ma non hanno insegnato niente.`);
    for (const e of scadute) {
      console.log(`     ${e.reparto} · ${e.metrica} atteso ${e.atteso} · era entro ${e.entro}`);
      console.log(`       node cervello/calibrazione.mjs esito --id=${e.id} --reale=<n> --fonte="<fonte>"`);
    }
  }
  console.log(`\n  Finché questo debito non scende, la voce 2 della pagella non può salire: misura`);
  console.log(`  «sa prevedere le conseguenze delle sue mosse», e senza confronto col reale non c'è risposta.`);
  if (GATE) process.exitCode = 1;
}

// AR-061: backfill sensore_stato mancante sulle voci chiuse (es. create prima del ponte da-loop).
function cmdRipara(data) {
  let n = 0;
  for (const e of data.registro) {
    if ((e.stato === "azzeccata" || e.stato === "mancata") && !e.sensore_stato && e.fonte) {
      e.sensore_stato = sensoreStatoPerFonte(e.fonte);
      n += 1;
    }
  }
  if (n > 0) {
    ricalcolaReparti(data);
    write(data);
    console.log(`🔧 ripara: backfill sensore_stato su ${n} voce/i chiuse.`);
    return;
  }
  console.log("✅ ripara: niente da backfill.");
}

// AR-061/AR-044: guardiano registro — niente esito chiuso senza fonte+sensore_stato, niente voci legacy attive.
// AR-169/AR-170 — il taglio da cui l'invariante lega.
//
// Lo storico non si riscrive (AR-102): le 42 voci scritte prima di questa data restano com'erano,
// esenti e dichiarate tali. Il vincolo prende da qui in avanti, così il cancello nasce VERDE e
// prende la prima voce che sporca — invece di nascere rosso su 34 e venire spento entro la settimana.
const INVARIANTE_DAL = "2026-07-28";

/**
 * AR-181 (c) — I CAMPI OBBLIGATORI, IN UNA LISTA SOLA.
 *
 * Prima l'obbligo della causa viveva solo nella porta (`cmdEsito`) e il guardiano (`valida`) non la
 * chiedeva: bastava una seconda porta — il ponte da-loop, una passata di recupero, una mano sul JSON —
 * e il vincolo evaporava. Adesso la lista è qui, la legge il guardiano e la legge la porta prima di
 * scrivere: un campo che il comando pretende e il guardiano non controlla non può più esistere.
 */
export const CAMPI_OBBLIGATORI = {
  // ogni voce chiusa (azzeccata o mancata): da dove viene il numero, e com'era il sensore
  chiusa: ["fonte", "sensore_stato"],
  // ogni mancata (dopo la data-ponte): perché — una delle tre cause ammesse
  mancata: ["causa"],
};

/**
 * I problemi di UNA voce del registro, contro la lista dei campi obbligatori e l'invariante datato.
 * @param {any} e la voce
 * @param {string|null} [dal] la data-ponte: le voci create prima sono esenti dagli obblighi datati
 * @returns {string[]}
 */
export function problemiVoce(e, dal = INVARIANTE_DAL) {
  const rotte = [];
  if (!e?.id || !STATI_VALIDI.has(e.stato)) return [`voce legacy attiva (${e?.reparto || "?"}): esegui archivia-legacy`];
  if (e.stato === "azzeccata" || e.stato === "mancata") {
    for (const c of CAMPI_OBBLIGATORI.chiusa) if (!e[c]) rotte.push(`chiusa senza ${c}`);
    // AR-061: azzeccata con sensore cieco = over-confidence (come il "confermato" prosa al buio).
    if (e.stato === "azzeccata" && e.sensore_stato === "cieco") rotte.push("azzeccata con sensore-fonte cieco — ricalibra o usa fonte umana");
  }
  const esente = dal && String(e.creato || "").slice(0, 10) && String(e.creato || "").slice(0, 10) < String(dal).slice(0, 10);
  if (!esente) {
    if (e.stato === "mancata") {
      for (const c of CAMPI_OBBLIGATORI.mancata) {
        if (c === "causa" ? !CAUSE_AMMESSE.includes(String(e.causa || "")) : !e[c]) rotte.push(`mancata senza ${c} (${CAUSE_AMMESSE.join("|")})`);
      }
    }
    if (e.stato === DA_CLASSIFICARE) rotte.push(`da classificare: serve la causa (node cervello/calibrazione.mjs classifica --id=${e.id} --causa=${CAUSE_AMMESSE.join("|")})`);
    // AR-170: una fonte umana senza riferimento (l'invariante condiviso, che ha anche la causa: non la ripeto).
    for (const r of invarianteRotta(e)) if (r !== "mancata-senza-causa") rotte.push(r);
  }
  return rotte;
}

/**
 * Il verdetto del guardiano su tutto il registro, puro: niente disco, niente uscita.
 * Le osservazioni del ponte non fanno punteggio, ma una «da-classificare» lì ferma il giro lo stesso:
 * è il pezzo (b) del fix, e senza questo controllo resterebbe una promessa.
 * @param {{registro?: any[], osservazioni?: any[]}} data
 * @param {string|null} [dal]
 * @returns {{problemi: string[], esenti: string[]}}
 */
export function problemiRegistro(data, dal = INVARIANTE_DAL) {
  const problemi = [];
  const esenti = [];
  for (const e of data?.registro || []) {
    const rotte = problemiVoce(e, dal);
    if (rotte.length) problemi.push(`${e?.id || "?"}: ${rotte.join(", ")}`);
    else if (problemiVoce(e, null).length) esenti.push(e.id);
  }
  for (const o of data?.osservazioni || []) {
    if (o?.stato !== DA_CLASSIFICARE) continue;
    const creato = String(o.creato || "").slice(0, 10);
    if (dal && creato && creato < String(dal).slice(0, 10)) continue;
    problemi.push(`${o.id}: osservazione da classificare (node cervello/calibrazione.mjs classifica --id=${o.id} --causa=${CAUSE_AMMESSE.join("|")})`);
  }
  return { problemi, esenti };
}

function cmdValida(data) {
  // AR-169/AR-170/AR-181 — l'obbligo passa dalla PORTA all'INVARIANTE: chiunque abbia scritto la
  // voce (cmdEsito, il ponte, la chiusura del piano, una mano sul JSON), la regola è la stessa.
  const { problemi, esenti } = problemiRegistro(data, INVARIANTE_DAL);
  if (problemi.length) {
    console.error(`❌ valida calibrazione: ${problemi.join(" · ")}`);
    process.exit(1);
  }
  console.log("✅ valida: registro conforme (fonte+sensore_stato su chiuse, causa sulle mancate, nessuna voce da classificare).");
  // Le esenzioni si DICHIARANO. Un verde che tace su 34 voci esentate è lo stesso silenzio che ha
  // permesso a questo difetto di vivere un mese.
  if (esenti.length) {
    console.log(
      `   ℹ️  ${esenti.length} voci precedenti al ${INVARIANTE_DAL} sono esenti dall'invariante (causa/fonte verificabile):\n` +
        "      lo storico non si riscrive, ma non conta nemmeno come conforme. Le nuove sono legate."
    );
  }
}

/**
 * AR-181 — la porta per dare la causa a una voce «da-classificare» (o a una mancata senza perché).
 * Funziona sul registro e sulle osservazioni del ponte.
 */
function cmdClassifica(data) {
  const id = arg("id");
  const causa = arg("causa");
  if (!id || !CAUSE_AMMESSE.includes(String(causa || ""))) {
    console.error(`❌ Servono --id e --causa=${CAUSE_AMMESSE.join("|")} (+ --causa-nota="1 riga sul perché").`);
    process.exit(2);
  }
  const e = (data.registro || []).find((x) => x.id === id) || (data.osservazioni || []).find((x) => x.id === id);
  if (!e) {
    console.error(`❌ Voce non trovata: ${id}`);
    process.exit(2);
  }
  if (e.stato !== DA_CLASSIFICARE && !(e.stato === "mancata" && !CAUSE_AMMESSE.includes(String(e.causa || "")))) {
    console.error(`❌ ${id} è «${e.stato}»: si classificano solo le voci da classificare o le mancate senza causa.`);
    process.exit(2);
  }
  e.stato = "mancata";
  e.causa = causa;
  const nota = arg("causa-nota");
  if (nota) e.causa_nota = nota;
  e.classificata_il = nowPiacenza();
  ricalcolaReparti(data);
  write(data);
  console.log(`🏷️  ${id} classificata: mancata per causa «${causa}».`);
}

async function main() {
  const cmd = process.argv[2];
  const data = readCalibrazione();
  switch (cmd) {
    case "prevedi":
      cmdPrevedi(data);
      break;
    case "esito":
      cmdEsito(data);
      break;
    case "scadute":
      cmdScadute(data);
      break;
    case "promozioni":
      cmdPromozioni(data);
      break;
    case "archivia-legacy":
      cmdArchiviaLegacy(data);
      break;
    case "autoprevedi":
      cmdAutoprevedi(data);
      break;
    case "valida":
      cmdValida(data);
      break;
    case "classifica":
      cmdClassifica(data);
      break;
    case "piano":
      cmdPiano(data);
      break;
    case "ripara":
      cmdRipara(data);
      break;
    case "da-loop":
      cmdDaLoop(data);
      break;
    case "debito":
      cmdDebito(data);
      break;
    case "report":
    case undefined:
      cmdReport(data);
      break;
    default:
      console.error(`Comando sconosciuto: ${cmd}. Usa: prevedi | esito | scadute | debito | promozioni | archivia-legacy | autoprevedi | valida | classifica | ripara | da-loop | piano | report`);
      process.exit(2);
  }
  const chiuse = data.registro.filter((e) => e.stato === "azzeccata" || e.stato === "mancata").length;
  const azz = data.registro.filter((e) => e.stato === "azzeccata").length;
  await stampSegnale(
    "calibrazione",
    "ok",
    `${azz}/${chiuse} azzeccate · ${data.registro.filter((e) => e.stato === "aperta").length} aperte · ${nowPiacenza()}`
  );
}

// Il CLI parte solo se questo file è LANCIATO, non quando qualcuno ne importa una funzione.
// Trovato costruendo il lotto 6: senza questa guardia, `import("./calibrazione.mjs")` ESEGUE il
// comando di default e RISCRIVE calibrazione.json — un modulo che muta la memoria solo perché lo
// importi. Il fix prescritto per AR-180 diceva «sonda-volano importa nonEUnaPrevisione da
// calibrazione.mjs»: applicato alla lettera avrebbe fatto riscrivere la calibrazione a ogni sonda.
// Stessa guardia che hanno già auto-fix.mjs e prove-oneste.mjs.
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(async (e) => {
    console.error("ERRORE calibrazione:", e.message || e);
    await stampSegnale("calibrazione", "errore", `crash: ${(e.message || e).toString().slice(0, 180)}`);
    process.exit(1);
  });
}
