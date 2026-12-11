#!/usr/bin/env node
// 👁️ SENTINELLA DATI — gli OCCHI a costo zero della macchina (veglia in tempo reale).
//
// L'IDEA (vincolo di Nicola): la macchina deve guardare TUTTO ogni 1-5 minuti SENZA bruciare token,
// e accendere il cervello (il motore AI del worker) SOLO quando trova davvero qualcosa da fare.
//
//   OCCHI (questo script)  = Node puro su REST → 0 token. Gira ogni 1-5 min via systemd timer.
//   CERVELLO (worker.sh)   = motore AI premium → brucia token. È già acceso (Restart=always) ma
//                            dorme a 5s finché la coda `lavori` è vuota. Si sveglia SOLO quando
//                            questa sentinella gli ACCODA un lavoro perché una soglia è scattata.
//
// Così la macchina è "sveglia" 24/7 a costo ~0, e il modello premium parte solo sull'evento reale.
//
// 10 SENTINELLE, due gruppi (scelta di Nicola: 5 per la MACCHINA + 5 per le AZIONI):
//   🧠 MACCHINA (auto-analisi di sé):   worker morto · sensori ciechi · salute architettura bassa ·
//                                       radiografia di sé vecchia · volano dell'apprendimento fermo
//   💼 AZIONI (business/marketplace):    ordine pagato senza payout (🔴) · calo ordini · recensione ≤2★ ·
//                                       negozio LIVE fermo 14g · carrello abbandonato da recuperare
//
// COSA FA A OGNI TICK (deterministico, sola lettura):
//   1) Kill-switch (PAUSA Pannello o pausa propria) → no-op.
//   2) Legge lo stato reale via REST + i JSON di auto-coscienza — best-effort: dato non leggibile →
//      la regola si salta, MAI numeri inventati né falsi allarmi.
//   3) Valuta le 10 soglie in modo deterministico.
//   4) DEDUP + COOLDOWN (per-regola): un evento già segnalato NON riaccende l'AI ogni minuto. Doppio
//      dedup lato DB (non accoda se un lavoro identico è già in coda) → resiste al riavvio/checkout.
//   5) TETTO DI SPESA (default 8/giorno, 3/ora) sul VOLUME. I 🔴 lo bypassano: sono CONTROLLI, non
//      volume («sotto budget si taglia il volume, mai i controlli»).
//   6) Accoda in `lavori` un lavoro di ANALISI/PROPOSTA mirato (tipo=analisi). ⛔ MAI esegui-azione:
//      la sentinella NON fa partire azioni reali 🔴 da sola. Nicola firma le azioni reali.
//      Alcuni segnali (es. worker morto) sono SOLO-ALLERTA: avvisano e basta, non accodano nulla.
//   7) Battito + (opz.) ping Telegram sui 🔴 nuovi. Aggiorna la propria memoria e il Pannello.
//
// COLORE 🟢: sola lettura + accoda solo lavori di ANALISI (reversibili) + scrive solo la propria
//            memoria. (Attivare il timer sul VPS = 🔴 Nicola.)
//
// USO:
//   node cervello/sentinella-dati.mjs            -> DRY-RUN: mostra cosa accoderebbe, NON accoda
//   node cervello/sentinella-dati.mjs --live     -> accoda davvero (è la modalità del timer)
//   node cervello/sentinella-dati.mjs --json     -> output JSON
//   SENTINELLA_DATI_LIVE=1 ...                    -> come --live (per il .service)
//
// ENV: SUPABASE_URL + SUPABASE_SERVICE_KEY (MEMORIA: legge impostazioni/lavori, accoda) ·
//      MARKETPLACE_SUPABASE_URL + MARKETPLACE_SUPABASE_KEY (marketplace, SOLA LETTURA) ·
//      opz TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID · tuning SENTINELLA_DATI_* (vedi sotto).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { queryOrdiniInRitardo } from "./ordini-in-ritardo.mjs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { scriviJsonAtomico, scriviTestoAtomico } from "./scrivi-json.mjs";
import { giorniDa } from "./fonte-numero.mjs"; // AR-280: i giorni si contano da un timestamp, in un posto solo
import { pathToFileURL } from "node:url";
import { AD_ROOT, nowPiacenza, stampSegnale } from "./git-github.mjs";
// AR-363: una misura ha una scadenza · AR-337: e chi non l'ha potuta prendere non la cancella
import { conservaSeCieco, misuraScaduta } from "./misura-o-cieco.mjs";
import { consegnaAllerta, vaSegnataComeData, refertoConsegna, vivoMaNonProduce } from "./consegna-allerta.mjs";
import { fileMemoria, fileMemoriaDaLeggere } from "./casa-memoria.mjs";
// AR-215/286/578/592/595: quanto è vecchio un referto, e a che età smette di valere
import {
  STANTIO,
  etaReferto,
  giriConsecutivi,
  oreDaTimbroDiReferto,
  timbraReferto,
  verdettoBattito,
  verdettoSquadra,
} from "./eta-referto.mjs";
// Cantiere dell'11/12 — i sensori che non arrivavano a Nicola: contestazioni carta (AR-128), referto
// del sito che invecchia (AR-192), occhio guasto senza card (AR-588), contatore che sale muto (AR-748).
import { eventiDispute, leggiDisputeStripe, statoDispute } from "./dispute-stripe.mjs";
import { cecitaOrfane, eventoCecitaOrfana, eventoRefertoSito, REFERTO_SITO_MAX_GG, ripetizioni } from "./regole-sensori.mjs";

const LIVE = process.argv.includes("--live") || process.env.SENTINELLA_DATI_LIVE === "1";
const JSON_MODE = process.argv.includes("--json");

const MEM_URL = process.env.SUPABASE_URL?.trim();
const MEM_KEY = process.env.SUPABASE_SERVICE_KEY?.trim();
const MK_URL = process.env.MARKETPLACE_SUPABASE_URL?.trim();
const MK_KEY = process.env.MARKETPLACE_SUPABASE_KEY?.trim();

const COOLDOWN_ORE = Number(process.env.SENTINELLA_DATI_COOLDOWN_ORE || 6);
const MAX_GIORNO = Number(process.env.SENTINELLA_DATI_MAX_GIORNO || 8);
const MAX_ORA = Number(process.env.SENTINELLA_DATI_MAX_ORA || 3);
const CALO_MIN_BASE = Number(process.env.SENTINELLA_DATI_CALO_MIN_BASE || 3);
// AR-366 — oltre quanti minuti senza UN LAVORO CHIUSO BENE si suona, a battito fresco e coda piena.
// Sta sopra la durata del lavoro piu' lungo (un giro puo' prendere 45 minuti) piu' un margine: sotto
// quella soglia si suonerebbe mentre il cervello sta davvero lavorando, e un allarme che grida su una
// macchina sana e' un allarme che qualcuno spegne.
const WORKER_MUTO_MIN = Number(process.env.WORKER_MUTO_MIN || 90);
const WORKER_MORTO_MIN = Number(process.env.SENTINELLA_DATI_WORKER_MORTO_MIN || 3);
const SALUTE_MIN = Number(process.env.SENTINELLA_DATI_SALUTE_MIN || 60);
const RADIOGRAFIA_MAX_GG = Number(process.env.SENTINELLA_DATI_RADIOGRAFIA_MAX_GG || 10);
const VOLANO_MIN = Number(process.env.SENTINELLA_DATI_VOLANO_MIN || 0.05);
/**
 * AR-363 — DOPO QUANTO UNA MISURA DEI SENSORI SMETTE DI VALERE.
 *
 * `stato: "ok"` in sensori-cecita.json è l'esito dell'ULTIMA MISURA RIUSCITA, non dell'ultima misura.
 * Nel modello dati un sensore aveva uno stato e nessuna scadenza: per ogni consumatore «non misurato
 * da 36 ore» e «misurato adesso e va bene» erano lo stesso identico valore. È nato dentro il giro,
 * dove il file era sempre appena riscritto e la freschezza la garantiva il contesto — ma la
 * sentinella lo legge da un timer PROPRIO, che gira anche quando il giro è morto. Cioè proprio nel
 * guasto che deve far vedere, questo registro le racconta la giornata di ieri.
 *
 * 180 minuti = una volta e mezza la cadenza del battito (2h): sotto quella soglia un ritardo è
 * normale, sopra vuol dire che il giro non sta più riscrivendo niente.
 */
const SENSORI_STANTII_MIN = Number(process.env.SENTINELLA_DATI_SENSORI_STANTII_MIN || 180);

const VAULT = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza");
// Sovrascrivibile SOLO per provare la sentinella su uno stato finto (AR-284/AR-337: che una misura
// cieca calpesti i numeri veri va DIMOSTRATO facendolo accadere, e non si può farlo accadere sullo
// stato che il Pannello mostra a Nicola).
const STATE_PATH = process.env.SENTINELLA_DATI_STATE_FILE || join(VAULT, "sentinella-dati.json");
const CECITA_PATH = join(VAULT, "sensori-cecita.json");
const STORICO_PATH = join(VAULT, "storico-salute.json");
const RADIOGRAFIA_PATH = join(VAULT, "auto-radiografia.json");
const RADIOGRAFIA_SITO_PATH = join(VAULT, "radiografia-marketplace.json"); // AR-192: il referto del PRODOTTO
const APPRENDIMENTO_PATH = join(VAULT, "apprendimento.json");
const CASSA_RUNWAY_PATH = join(VAULT, "cassa-runway.json"); // AR-035: la sentinella M6 LEGGE il file del sensore-cassa
const FONTI_SALUTE_PATH = join(AD_ROOT, "cervello/fonti-salute.json"); // AR-036: consumatore fonti web
const REGISTRO_FATTI_PATH = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/registro-fatti.json"); // AR-102: fonte unica
const CASSA_SCONOSCIUTO_GIRI = Number(process.env.SENTINELLA_DATI_CASSA_SCONOSCIUTO_GIRI || 5);
// AR-578 · AR-592 · AR-594/AR-195 — i referti di cui questi occhi guardano l'ETÀ, non il contenuto.
const SALUTE_PATH = join(VAULT, "salute.json");
const CADENZE_PATH = join(VAULT, "esito-cadenze.json");
const CHIUSURA_LOOP_PATH = join(VAULT, "chiusura-loop.json");
/** Il checkup gira mattina e sera: 26 ore sono un giro saltato, non un ritardo. */
const CHECKUP_SCADUTO_ORE = Number(process.env.SENTINELLA_DATI_CHECKUP_ORE || 26);
/** La cadenza più lenta del ritmo è settimanale, ma le quotidiane devono uscire ogni giorno: 30h. */
const CADENZE_FINESTRA_ORE = Number(process.env.SENTINELLA_DATI_CADENZE_ORE || 30);

// ---------- util ----------
function readJson(path, fallback = {}) {
  if (!existsSync(path)) return fallback;
  try { return JSON.parse(readFileSync(path, "utf8")); } catch { return fallback; }
}
// AR-296 — la scrittura passa dal writer atomico condiviso: `writeFileSync` non è atomico, e un
// processo che muore a metà (kill del servizio, riavvio del VPS) lascia sul disco un JSON troncato che
// al giro dopo non si parsa più — «memoria bloccata da un file rotto». Questa funzione era
// copiaincollata in cinque file; ora è una sola, in cervello/scrivi-json.mjs.
function writeJson(path, data) {
  scriviJsonAtomico(path, data);
}
const isoFa = (ms) => new Date(Date.now() - ms).toISOString();
const oreMs = (h) => h * 3600 * 1000;

// Negozi in "attesa concordata" con Nicola (es. Pane Quotidiano): non sono churn, la sentinella
// negozio_fermo non deve allertare su di loro. Fonte unica: registro-fatti.json (AR-102), fatto
// "negozi.attesa-concordata" — nessun id hardcoded nel codice.
function negoziAttesaConcordataIds() {
  const registro = readJson(REGISTRO_FATTI_PATH, { fatti: [] });
  const fatto = (registro.fatti || []).find((f) => f.id === "negozi.attesa-concordata");
  const ids = String(fatto?.valore || "").match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi) || [];
  return new Set(ids.map((id) => id.toLowerCase()));
}

// Ore trascorse da una data "AAAA-MM-GG HH:MM" (fuso Piacenza) o ISO.
//
// L'offset era scritto a mano (`+02:00`): vero da fine marzo a fine ottobre, falso di un'ora tutto
// l'inverno — la malattia censita `ora-legale-scolpita`. Chi l'ha scritto stava lavorando d'estate,
// e d'estate non poteva accorgersene. Adesso il conto passa dall'orologio di casa
// (`ora-piacenza.mjs`), che sa da solo quando scatta il cambio d'ora.
//
// `Infinity` quando la data non si legge: qui vuol dire «vecchissima», e ogni chiamante lo usa per
// far scattare la guardia — mai per dire che va bene.
function oreDa(dataStr) {
  if (!dataStr) return Infinity;
  const ore = oreDaTimbroDiReferto(dataStr, Date.now());
  return ore === null ? Infinity : ore;
}

function memHeaders() {
  return { apikey: MEM_KEY, Authorization: `Bearer ${MEM_KEY}`, "Content-Type": "application/json" };
}

// Conteggio esatto via PostgREST (Prefer count=exact + Range 0-0 → Content-Range "0-0/N").
async function conta(url, key, tableAndQuery) {
  try {
    const sep = tableAndQuery.includes("?") ? "&" : "?";
    const res = await fetch(`${url}/rest/v1/${tableAndQuery}${sep}select=id`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: "count=exact", Range: "0-0" },
    });
    if (!res.ok) return null;
    const cr = res.headers.get("content-range"); // "0-0/123"
    const tot = cr && cr.includes("/") ? Number(cr.split("/")[1]) : null;
    return Number.isFinite(tot) ? tot : null;
  } catch { return null; }
}

async function fetchRows(url, key, tableAndQuery) {
  try {
    const res = await fetch(`${url}/rest/v1/${tableAndQuery}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

async function ultimoTs(url, key, table, col = "created_at") {
  const arr = await fetchRows(url, key, `${table}?select=${col}&order=${col}.desc&limit=1`);
  return arr?.[0]?.[col] || null;
}

async function leggiImpostazione(chiave) {
  if (!MEM_URL || !MEM_KEY) return null;
  const arr = await fetchRows(MEM_URL, MEM_KEY, `impostazioni?select=valore&chiave=eq.${encodeURIComponent(chiave)}&limit=1`);
  return arr?.[0]?.valore ?? null;
}

// ---------- lettura stato reale (0 token) ----------
// Esportata per la stessa ragione di `valutaRegole` (AR-445): una prova deve poter ESEGUIRE la
// lettura vera dei referti su disco. Senza chiavi la parte marketplace resta a `null` — è cieca e lo
// dice — mentre la parte macchina (età dei referti, cadenze, quaderni) si legge sempre, ovunque.
export async function leggiStatoReale(state) {
  const s = {
    // business
    ordini_tot: null, ultimo_ordine: null, ordini_24h: null, ordini_prev7d: null,
    pagati_senza_payout: null, recensioni_basse: null, recensione_ultima: null,
    negozi_fermi: null, carrelli_da_recuperare: null,
    ordini_slot_scaduto: null, // AR-071: ordini oltre lo slot promesso (expected_delivery scaduto, delivered_at nullo)
    dati_leggibili: false,
    // macchina
    worker_ultimo: null, worker_eta_min: null, lavori_in_corso: null,
    lavoro_riuscito_ultimo: null, lavoro_riuscito_eta_min: null, lavori_in_attesa: null,
    sensori_max_ciechi: 0, salute_voto: null, radiografia_ore: null, volano_tasso: null,
    // AR-035: cassa/runway (rischio esistenziale n.1) — la sentinella deve LEGGERE cassa-runway.json
    runway_mesi: null, runway_stato: null, runway_soglia: null, giri_sconosciuto: null,
    // AR-036: fonti web (sentinella-fonti.mjs → fonti-salute.json)
    fonti_allerta_critico: null,
    fonti_cieco: null, // AR-860: il sensore delle fonti non ha potuto guardare (⚪, non «tutto bene»)
    dispute: null, // AR-128: le contestazioni carta — non_configurato | sano | allerta | cieco
    referto_sito: null, // AR-192: età del referto del sito (radiografia del marketplace)
    occhi_guasti_orfani: [], // AR-588: sensori ciechi da tanti giri senza nessuna card in coda
  };

  // ===== BUSINESS (marketplace, sola lettura) =====
  if (MK_URL && MK_KEY) {
    s.ordini_tot = await conta(MK_URL, MK_KEY, "orders");
    s.ultimo_ordine = await ultimoTs(MK_URL, MK_KEY, "orders");
    s.ordini_24h = await conta(MK_URL, MK_KEY, `orders?created_at=gte.${isoFa(oreMs(24))}`);
    s.ordini_prev7d = await conta(MK_URL, MK_KEY, `orders?created_at=gte.${isoFa(oreMs(24 * 8))}&created_at=lt.${isoFa(oreMs(24))}`);
    s.dati_leggibili = s.ordini_tot !== null;

    // Ordine pagato (carta) ma senza payout dopo 24h: money stuck. COD escluso (flusso diverso:
    // il payout avviene dopo la rimessa del contante, "AWAITING_REMITTANCE" è NORMALE, non un errore).
    // Uso payout_at IS NULL (colonna definitiva) invece dell'enum payout_status → zero falsi allarmi.
    s.pagati_senza_payout = await conta(
      MK_URL, MK_KEY,
      `orders?payment_status=eq.PAID&payment_method=neq.cod&payout_at=is.null&created_at=lt.${isoFa(oreMs(24))}`
    );

    // Recensioni ≤2★ nuove (product reviews + store reviews), solo dopo l'ultima vista.
    const dopo = state.ultima_recensione_vista;
    if (dopo) {
      const filtro = `&created_at=gt.${encodeURIComponent(dopo)}`;
      const r1 = await conta(MK_URL, MK_KEY, `reviews?rating=lte.2${filtro}`);
      const r2 = await conta(MK_URL, MK_KEY, `store_reviews?rating=lte.2${filtro}`);
      s.recensioni_basse = (r1 || 0) + (r2 || 0);
    } else {
      s.recensioni_basse = 0; // primo giro: fisso la baseline (sotto), non sparo sullo storico
    }
    // timestamp dell'ultima recensione bassa in assoluto (per avanzare la baseline)
    const ultimaLow = await fetchRows(MK_URL, MK_KEY, `reviews?rating=lte.2&select=created_at&order=created_at.desc&limit=1`);
    const ultimaLowStore = await fetchRows(MK_URL, MK_KEY, `store_reviews?rating=lte.2&select=created_at&order=created_at.desc&limit=1`);
    s.recensione_ultima = [ultimaLow?.[0]?.created_at, ultimaLowStore?.[0]?.created_at].filter(Boolean).sort().pop() || null;

    // Negozio LIVE fermo da 14g: seller approvati (>14g fa) con 0 ordini negli ultimi 14 giorni.
    const sellers = await fetchRows(MK_URL, MK_KEY, `profiles?role=eq.seller&approval_status=eq.approved&select=id,store_name,created_at`);
    if (Array.isArray(sellers)) {
      const recenti = await fetchRows(MK_URL, MK_KEY, `orders?created_at=gte.${isoFa(oreMs(24 * 14))}&select=seller_id`);
      const attivi = new Set((recenti || []).map((o) => o.seller_id).filter(Boolean));
      const inAttesaConcordata = negoziAttesaConcordataIds();
      s.negozi_fermi = sellers
        .filter((v) => oreDa(v.created_at) > 24 * 14)   // approvato da più di 14g
        .filter((v) => !attivi.has(v.id))
        .filter((v) => !inAttesaConcordata.has(String(v.id).toLowerCase())) // attesa concordata ≠ churn
        .map((v) => ({ id: v.id, nome: v.store_name || v.id }));
    }

    // Carrelli abbandonati da recuperare: non recuperati, email non ancora inviata, fermi da >4h.
    s.carrelli_da_recuperare = await conta(
      MK_URL, MK_KEY,
      `abandoned_carts?recovered=is.false&recovery_email_sent_at=is.null&last_activity=lt.${isoFa(oreMs(4))}`
    );

    // AR-071 — Puntualità consegne (promessa core del modello Glovo): ordini con lo slot promesso
    // già scaduto (expected_delivery superato) ma non ancora consegnati (delivered_at nullo). È lo
    // stato OPERATIVO/temporale dell'ordine, non quello contabile: prima invisibile ai sensori.
    s.ordini_slot_scaduto = await conta(MK_URL, MK_KEY, queryOrdiniInRitardo(new Date().toISOString()));
  }

  // AR-128 — le contestazioni carta. Fuori dal blocco del marketplace di proposito: dipendono dalla
  // chiave Stripe, non da quella del database. Senza chiave lo stato è «non_configurato», mai «sano».
  s.dispute = statoDispute(await leggiDisputeStripe({ chiave: process.env.STRIPE_SECRET_KEY }));

  // ===== MACCHINA (auto-coscienza: sola lettura di ciò che il cervello già scrive) =====
  // worker morto: battito worker:ultimo troppo vecchio E nessun lavoro in_corso (se ne ha uno, è vivo ma occupato).
  s.worker_ultimo = await leggiImpostazione("worker:ultimo");
  if (s.worker_ultimo) {
    const t = new Date(s.worker_ultimo).getTime();
    s.worker_eta_min = Number.isNaN(t) ? null : Math.round((Date.now() - t) / 60000);
  }
  s.lavori_in_corso = await conta(MEM_URL, MEM_KEY, "lavori?stato=eq.in_corso");

  // AR-366 — l'ALTRO segnale: non «sono acceso» ma «ho chiuso un lavoro bene». Il worker lo timbra
  // solo dopo un esito `fatto`, quindi un processo su col motore AI giu' NON lo aggiorna. Insieme
  // alla coda in attesa e' quello che distingue «fermo» da «riposo».
  s.lavoro_riuscito_ultimo = await leggiImpostazione("worker:ultimo:lavoro-riuscito");
  if (s.lavoro_riuscito_ultimo) {
    const tl = new Date(s.lavoro_riuscito_ultimo).getTime();
    s.lavoro_riuscito_eta_min = Number.isNaN(tl) ? null : Math.round((Date.now() - tl) / 60000);
  }
  s.lavori_in_attesa = await conta(MEM_URL, MEM_KEY, "lavori?stato=eq.in_attesa");

  const cecita = readJson(CECITA_PATH, {});
  // M2: solo fonti-di-verità dati (max_giri_ciechi_dati), non mani n8n / MCP / uptime.
  s.sensori_max_ciechi = Number(
    cecita.meta?.max_giri_ciechi_dati ?? cecita.meta?.max_giri_ciechi ?? 0
  );
  // AR-363 — quanti minuti ha la misura. `null` quando il file non esiste: lì è un'altra storia
  // (nessun sensore ha mai scritto), e M2-bis non deve accusare una macchina appena nata.
  s.sensori_eta_min = cecita.aggiornato ? misuraScaduta(cecita.aggiornato, SENSORI_STANTII_MIN).eta_min : null;
  s.sensori_stantii = Boolean(cecita.aggiornato) && misuraScaduta(cecita.aggiornato, SENSORI_STANTII_MIN).stantia;
  // AR-588 — gli occhi guasti da tanti giri che nessuna card in coda nomina. M2 qui sopra guarda solo
  // i sensori «dati» (l'uptime del sito per classe non c'entra), e il guardiano dei sensori spenti li
  // scartava dicendo «li vede la sentinella cecità»: così il sito in 503 da 103 giri non lo vedeva nessuno.
  {
    const relCoda = "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md";
    const pCoda = fileMemoriaDaLeggere(relCoda, { env: process.env, esiste: existsSync });
    const testoCoda = existsSync(pCoda) ? readFileSync(pCoda, "utf8") : "";
    s.occhi_guasti_orfani = cecitaOrfane(cecita.sensori || {}, testoCoda, { aggiornato: cecita.aggiornato });
  }

  const storico = readJson(STORICO_PATH, {});
  const serie = Array.isArray(storico.serie) ? storico.serie : [];
  const ultimoSnap = serie.length ? serie[serie.length - 1] : null;
  s.salute_voto = ultimoSnap ? Number(ultimoSnap.voto_salute ?? null) : null;

  const rad = readJson(RADIOGRAFIA_PATH, {});
  s.radiografia_ore = rad.data ? oreDa(rad.data) : null;
  // AR-192 — la gemella sul prodotto: il referto del sito ha la sua scadenza (14 giorni).
  s.referto_sito = etaReferto({
    dato: readJson(RADIOGRAFIA_SITO_PATH, null),
    scadenzaOre: REFERTO_SITO_MAX_GG * 24,
    adessoMs: Date.now(),
    nome: "Il referto del sito",
  });

  const sonda = rad.sonda || {};
  // Firma dello stato DECIDIBILE (ID dei difetti 'aperti-davvero', scritta dalla sonda): serve
  // a svegliare salute_bassa SOLO quando c'è qualcosa di NUOVO da decidere, non a ogni giro su
  // pending-merge/bloccanti-umani già in coda. Preferisci l'ultimo snapshot storico (durevole sul
  // ramo della memoria, main), poi la sonda in radiografia; null se nessuna delle due l'ha ancora scritta.
  const firmaSnap = ultimoSnap && ultimoSnap.firma != null ? ultimoSnap.firma : sonda.salute_firma;
  s.salute_firma = firmaSnap != null ? String(firmaSnap) : null;
  s.salute_provvisorio = typeof sonda.voto_provvisorio === "number" ? sonda.voto_provvisorio : null;
  s.salute_pending_merge = typeof sonda.pending_merge === "number" ? sonda.pending_merge : null;
  s.salute_aperti_davvero = typeof sonda.aperti_davvero === "number" ? sonda.aperti_davvero : null;
  s.salute_bloccanti_umani = typeof sonda.bloccanti_umani === "number" ? sonda.bloccanti_umani : null;
  const appr = readJson(APPRENDIMENTO_PATH, {});
  // AR-051: meta.tasso_applicazione è calcolato da tasso-lezioni.mjs (fonte deterministica).
  // sonda.tasso_applicazione è una COPIA in auto-radiografia.json — può restare stantia se il giro
  // non ha ancora ricalcolato. Preferiamo meta per evitare falsi allarmi "volano fermo".
  const tasso = typeof appr.meta?.tasso_applicazione === "number"
    ? appr.meta.tasso_applicazione
    : (typeof sonda.tasso_applicazione === "number" ? sonda.tasso_applicazione : null);
  s.volano_tasso = tasso;

  // AR-035 — cassa/runway: leggo cassa-runway.json (scritto da sensore-cassa.mjs). Chiude il buco
  // "sensore senza consumatore": il file esiste da tempo ma nessuna sentinella lo leggeva.
  const cassa = readJson(CASSA_RUNWAY_PATH, {});
  s.runway_mesi = typeof cassa.runway_mesi === "number" ? cassa.runway_mesi : null;
  s.runway_stato = typeof cassa.stato === "string" ? cassa.stato : null;
  s.runway_soglia = typeof cassa.soglia_allerta_mesi === "number" ? cassa.soglia_allerta_mesi : null;
  s.giri_sconosciuto = typeof cassa.giri_sconosciuto === "number" ? cassa.giri_sconosciuto : null;

  const fonti = readJson(FONTI_SALUTE_PATH, {});
  s.fonti_allerta_critico = Array.isArray(fonti.allerta_peso_critico) && fonti.allerta_peso_critico.length
    ? fonti.allerta_peso_critico
    : null;
  // AR-860 — il ⚪ del sensore delle fonti non si perde piu'. Quando sentinella-fonti non trova il suo
  // radar scrive {ok:false, errore} SENZA il campo allerta_peso_critico: la riga qui sopra diventa
  // null, M8 non scatta, e il risultato non e' un falso allarme ma SILENZIO. Cioe' il giorno in cui
  // il radar sparisce nessuno sa piu' se le fonti web sono vive — e nessuno se ne accorge, perche'
  // «nessuna fonte morta» e «non ho guardato nessuna fonte» erano lo stesso identico dato.
  // ⚠️ NON basta `ok === false`, e ci sono cascato scrivendo questa riga la prima volta: quel campo
  // vale `morteCritiche.length === 0`, quindi diventa false anche quando il sensore ha guardato
  // benissimo e ha TROVATO fonti morte. Con quella versione il ⚪ si sarebbe acceso su un ❌ vero, e
  // avrebbe suonato insieme a M8 per la stessa cosa. La domanda giusta non e' «hai trovato un
  // problema?» ma «hai misurato?»: `fonti_totali` esiste solo se le fonti le ha contate davvero.
  s.fonti_cieco = fonti.ok === false && typeof fonti.fonti_totali !== "number"
    ? String(fonti.errore || "motivo non dichiarato")
    : null;

  // ═══ L'ETÀ DEI REFERTI (AR-578 · AR-592 · AR-594 · AR-195) ═══
  // Gli occhi guardano ogni minuto e finora non guardavano MAI l'orologio dei file che leggono.
  // Da qui in giù non si legge cosa c'è scritto dentro un referto: si legge DA QUANTO c'è scritto.
  const adessoMs = Date.now();

  // AR-578 — il referto del checkup. È l'organo che dovrebbe accorgersi dei guasti: se si ferma lui,
  // il primo a saperlo è Nicola a occhio. Misurato il 13/8: fermo da 45 ore mentre gli altri file
  // della stessa cartella si aggiornavano ogni sera — quindi non è il canale di pubblicazione, è
  // proprio il checkup che non gira. Il verdetto arriva dal modulo: fresco · stantio · non visto.
  const checkup = etaReferto({
    dato: readJson(SALUTE_PATH, null),
    scadenzaOre: CHECKUP_SCADUTO_ORE,
    adessoMs,
    nome: "Il referto del checkup",
  });
  s.checkup_stato = checkup.stato;
  s.checkup_ore = checkup.eta_ore;
  s.checkup_perche = checkup.perche;
  // Il PONTE verso il VPS: un referto che c'è ma non porta la sezione del server è un referto che
  // da lassù non ha mai visto niente. Vuoto ≠ assente, e nessuno dei due è un verde.
  const saluteDoc = readJson(SALUTE_PATH, {});
  s.checkup_ponte_vps = Boolean(saluteDoc?.ultime?.vps && Object.keys(saluteDoc.ultime.vps).length);

  // AR-592 — il battito delle cadenze. Non «la sveglia è carica» ma «qualcuno si è alzato».
  const cadenze = readJson(CADENZE_PATH, {});
  const battito = verdettoBattito(cadenze.cadenze, { adessoMs, finestraOre: CADENZE_FINESTRA_ORE });
  s.battito_stato = battito.stato;
  s.battito_perche = battito.perche;
  s.battito_firma = battito.firma;
  s.battito_ferme = (battito.ferme || []).map((r) => r.nome);
  s.battito_fallite = (battito.fallite || []).map((r) => r.nome);
  s.battito_ore = battito.ore_fermo ?? null;

  // AR-194 e AR-595 — la squadra come numero. La sonda dei quaderni scrive da mesi che 72 senior su
  // 120 non hanno mai consegnato niente: il dato era esposto e nessuna soglia lo guardava, perché la
  // macchina sorveglia i suoi organi e i suoi numeri ma non la propria forza-lavoro.
  const quaderni = readJson(CHIUSURA_LOOP_PATH, null);
  s.quaderni_stato = etaReferto({ dato: quaderni, scadenzaOre: 48, adessoMs, nome: "I quaderni dei senior" }).stato;
  // Il contatore dei giri consecutivi vive nello stato della sentinella e si calcola PRIMA del
  // verdetto: una soglia che scatta al primo giro storto si impara a ignorare, tre di fila sono una
  // tendenza. Si azzera da solo appena l'utilizzo rientra — così un recupero non resta «in castigo».
  const primaLettura = verdettoSquadra({ totale: quaderni?.totale, vuoti: quaderni?.vuoti, fermi: quaderni?.fermi });
  s.senior_giri_sotto = giriConsecutivi(state?.senior_giri_sotto, primaLettura.utilizzo !== null && primaLettura.utilizzo < 0.5);
  const squadra = verdettoSquadra({
    totale: quaderni?.totale,
    vuoti: quaderni?.vuoti,
    fermi: quaderni?.fermi,
    sottoDaGiri: s.senior_giri_sotto,
  });
  s.senior_totale = squadra.totale;
  s.senior_mai_usati = squadra.maiUsati;
  s.senior_fermi = squadra.fermi;
  s.senior_utilizzo = squadra.utilizzo;
  s.senior_quota_fermi = squadra.quotaFermi;
  s.senior_scatta = squadra.scattaUtilizzo;
  s.senior_perche = squadra.perche;

  return s;
}

// ---------- le REGOLE (soglie deterministiche → evento per il cervello) ----------
// evento: { ambito, chiave, colore, reparto, titolo, firma, prompt, cooldownOre?, soloAllerta? }
// AR-445 — esportata perché una prova la possa ESEGUIRE: finché la decisione stava chiusa dentro il
// programma, l unico modo di provarla era far girare la sentinella vera contro il database vero.
export function valutaRegole(s, state) {
  const eventi = [];

  // ══════════ 🧠 MACCHINA (5) ══════════

  // M1 — Worker morto: il cervello non batte da troppo e non sta lavorando. SOLO-ALLERTA (accodare
  //      sarebbe inutile: nessuno eseguirebbe il job). systemd lo riavvia; l'allerta avvisa Nicola.
  if (s.worker_eta_min !== null && s.worker_eta_min > WORKER_MORTO_MIN && (s.lavori_in_corso || 0) === 0) {
    eventi.push({
      ambito: "macchina", chiave: "worker_morto", colore: "🔴", reparto: "devops-sre", soloAllerta: true,
      cooldownOre: 0.25,
      titolo: `Worker fermo da ${s.worker_eta_min} min (nessun lavoro in corso)`,
      firma: String(s.worker_ultimo),
      prompt: `Il worker AD non batte da ${s.worker_eta_min} minuti e non ha lavori in corso: il cervello è probabilmente giù. systemd dovrebbe riavviarlo (Restart=always) — se non torna, controlla mycity-worker.service sul VPS.`,
    });
  }

  // M1b — VIVO MA NON PRODUCE (AR-366). E' il guasto piu' probabile di questa macchina, ed e' quello
  //       che M1 per costruzione NON puo' vedere: processo su, motore AI giu'. Il battito continua,
  //       `worker_eta_min` resta 0, e M1 tace. Questa regola legge l'ALTRO segnale — l'ultimo lavoro
  //       chiuso bene — e suona solo se c'e' anche qualcosa in coda: senza lavoro da fare, non
  //       produrre non e' un guasto, e' riposo. Un allarme che grida di notte lo spegne qualcuno.
  {
    const v = vivoMaNonProduce({
      battitoMin: s.worker_eta_min,
      lavoroRiuscitoMin: s.lavoro_riuscito_eta_min,
      inAttesa: s.lavori_in_attesa || 0,
      sogliaMin: WORKER_MUTO_MIN,
    });
    if (v.allerta) {
      eventi.push({
        ambito: "macchina", chiave: "worker_vivo_ma_muto", colore: "🔴", reparto: "devops-sre", soloAllerta: true,
        cooldownOre: 0.5,
        titolo: `Il cervello è acceso ma non finisce più niente da ${s.lavoro_riuscito_eta_min ?? "sempre"} min`,
        firma: String(s.lavoro_riuscito_ultimo || "mai"),
        prompt: `Il worker batte (quindi il processo è vivo e systemd non lo riavvierà), ma ${v.perche}. Il caso tipico è il motore AI giù mentre il processo resta su: controlla la quota, le chiavi e i log di mycity-worker.service sul VPS.`,
      });
    }
  }

  // M2 — Sensori dati ciechi ≥3 giri. dedupPersistente + firma stabile (AR-114, come cassa_sconosciuta
  // sotto): la firma NON è il numero di giri (cresce ad ogni giro → il dedup non scattava mai e la
  // stessa diagnosi veniva riaccodata a ripetizione — 39 volte in 5 giorni, verificato nel DB).
  if (s.sensori_max_ciechi >= 3) {
    eventi.push({
      ambito: "macchina", chiave: "sensori_ciechi", colore: "🟡", reparto: "AD",
      dedupPersistente: true,
      titolo: `Sensore dati cieco da ${s.sensori_max_ciechi} giri`,
      firma: "cieco",
      prompt: `Sentinella macchina 🧠 — SENSORE CIECO: almeno un sensore dati è cieco da ${s.sensori_max_ciechi} giri (sensori-cecita.json). Controlla il .env sul VPS e riprova la connessione. Finché è cieco NON scrivere numeri nuovi come fatti: usa la baseline di STATO + la sezione Gap.`,
    });
  }

  // M2-bis — AR-363: i sensori non li ha PIÙ RIMISURATI nessuno.
  //
  // M2 qui sopra suona quando un sensore è cieco: cioè quando qualcuno ha provato e non ci è
  // riuscito. Questo caso è l'opposto e nessuno lo copriva — non prova più nessuno, e l'ultimo `ok`
  // resta scritto lì, vero per sempre. È l'assenza di misura letta come rassicurazione, applicata al
  // tempo invece che al numero: e siccome il registro smette di aggiornarsi proprio quando il giro
  // muore, il silenzio arriva esattamente nel guasto peggiore.
  //
  // La firma è la FASCIA d'età, non i minuti: coi minuti cambierebbe ogni volta e il dedup non
  // scatterebbe mai — l'errore già pagato da M2 e da cassa_sconosciuta (AR-114).
  if (s.sensori_stantii && s.sensori_eta_min !== null) {
    const ore = Math.floor(s.sensori_eta_min / 60);
    const fascia = ore < 6 ? "3-6h" : ore < 24 ? "6-24h" : ore < 72 ? "1-3gg" : "oltre 3gg";
    eventi.push({
      ambito: "macchina", chiave: "sensori_stantii", colore: "🔴", reparto: "devops-sre",
      dedupPersistente: true,
      titolo: `Nessuno controlla gli occhi della macchina da ${ore} ore`,
      firma: fascia,
      prompt: `Sentinella macchina 🧠 — SENSORI FERMI: il registro dei sensori (sensori-cecita.json) non viene riscritto da ${ore} ore, oltre il limite di ${Math.round(SENSORI_STANTII_MIN / 60)} ore. Il suo «ok» è l'esito dell'ULTIMA MISURA RIUSCITA, non dell'ultima misura: chi lo legge sta guardando una fotografia vecchia e la scambia per lo stato di adesso. Vuol dire che il giro non sta più girando, o che gira e non arriva a riscrivere. Controlla mycity-giro.timer e i log del worker sul VPS. Finché è così NON dare per buono nessun numero preso da quel registro.`,
    });
  }

  // M2-ter — AR-588: un occhio GUASTO (cieco, non spento) da tanti giri e nessuna card che ne parli.
  // Non conta la classe del sensore: il sito dei negozi in 503 non è un sensore «dati», e proprio per
  // questo M2 non lo vedeva. La decisione sta in regole-sensori.mjs, dove una prova la esegue.
  {
    const ev = eventoCecitaOrfana(s.occhi_guasti_orfani);
    if (ev) eventi.push(ev);
  }

  // M3 — Salute architettura bassa (voto < 60). Dedup su firma di STATO DECIDIBILE per curare
  //      l'alert-fatigue: la sonda distingue i difetti (a) aperti-davvero da (b) chiusi-in-codice-
  //      in-attesa-di-merge e (c) bloccanti umani già in AZIONI-IN-ATTESA. Se resta bassa SOLO per
  //      (b)+(c) — firma vuota — NON c'è nulla di NUOVO da decidere: non svegliare il cervello.
  //      Altrimenti sveglia UNA volta e ripeti solo se la firma cambia (dedupPersistente = niente
  //      re-fire a ogni giro/scadenza cooldown su condizione invariata e già accodata).
  if (typeof s.salute_voto === "number" && s.salute_voto < SALUTE_MIN) {
    const firmaNota = s.salute_firma != null;               // la sonda ha già scritto la firma?
    const nienteDaDecidere = firmaNota && s.salute_firma.length === 0;
    if (!nienteDaDecidere) {
      const ctx = s.salute_provvisorio != null
        ? ` Provvisorio 'pending-merge' ${s.salute_provvisorio}/100: ${s.salute_aperti_davvero ?? "?"} difetti aperti-davvero (da lavorare), ${s.salute_pending_merge ?? "?"} già chiusi-in-codice in attesa di merge+deploy, ${s.salute_bloccanti_umani ?? "?"} bloccanti che dipendono da Nicola (già in AZIONI-IN-ATTESA).`
        : "";
      eventi.push({
        ambito: "macchina", chiave: "salute_bassa", colore: "🟡", reparto: "AD",
        cooldownOre: 24, dedupPersistente: true,
        titolo: `Voto salute architettura ${s.salute_voto} (< ${SALUTE_MIN})`,
        // firma = stato decidibile (ID dei difetti (a)), NON il voto: il merge dei pending non ri-sveglia.
        firma: firmaNota ? s.salute_firma : String(s.salute_voto),
        prompt: `Sentinella macchina 🧠 — SALUTE BASSA: il voto salute dell'architettura è ${s.salute_voto} (< ${SALUTE_MIN}).${ctx} Concentrati sui difetti aperti-davvero: portali alla radice nel cantiere (o esegui la radiografia completa, .claude/workflows/auto-radiografia.js) e mostra a Nicola i bloccanti per impatto sulla crescita. I fix già in codice si accreditano al merge+deploy: non serve rifare l'analisi finché lo stato non cambia.`,
      });
    }
  }

  // M4 — Radiografia di sé vecchia (> 10 giorni).
  if (typeof s.radiografia_ore === "number" && s.radiografia_ore > RADIOGRAFIA_MAX_GG * 24) {
    const gg = Math.round(s.radiografia_ore / 24);
    eventi.push({
      ambito: "macchina", chiave: "radiografia_vecchia", colore: "🟡", reparto: "AD", cooldownOre: 24,
      titolo: `Ultima radiografia di sé ${gg} giorni fa (> ${RADIOGRAFIA_MAX_GG})`,
      firma: `${gg}`,
      prompt: `Sentinella macchina 🧠 — AUTO-RADIOGRAFIA SCADUTA: sono passati ${gg} giorni dall'ultima radiografia completa di te stessa. Eseguila (.claude/workflows/auto-radiografia.js) e aggiorna cantiere + storico salute + lettera a Nicola.`,
    });
  }

  // M5 — Volano dell'apprendimento fermo (tasso_applicazione lezioni < 0.3).
  if (typeof s.volano_tasso === "number" && s.volano_tasso < VOLANO_MIN) {
    eventi.push({
      ambito: "macchina", chiave: "volano_fermo", colore: "🟡", reparto: "AD", cooldownOre: 24,
      titolo: `Volano fermo: tasso applicazione lezioni ${s.volano_tasso} (< ${VOLANO_MIN})`,
      firma: String(s.volano_tasso),
      prompt: `Sentinella macchina 🧠 — VOLANO FERMO: il tasso di applicazione delle lezioni è ${s.volano_tasso} (< ${VOLANO_MIN}): il loop impara ma non applica. Radiografati per capire perché le lezioni non diventano azioni e rimetti in moto la chiusura del loop.`,
    });
  }

  // M5b — AR-192: la gemella di M5 sul PRODOTTO. Il referto del sito oltre 14 giorni (o illeggibile)
  // accoda il rilancio della radiografia del marketplace, invece di restare una fotografia che invecchia.
  {
    const ev = eventoRefertoSito(s.referto_sito);
    if (ev) eventi.push(ev);
  }

  // M6 — Cassa/runway critico (AR-035): rischio esistenziale n.1. Legge cassa-runway.json (sensore-cassa).
  //      🔴 finanza quando lo stato è "critico" (runway < soglia di allerta) → soldi, esistenza dell'azienda.
  if (s.runway_stato === "critico" && typeof s.runway_mesi === "number") {
    const soglia = s.runway_soglia ?? 3;
    eventi.push({
      ambito: "macchina", chiave: "cassa_runway_critico", colore: "🔴", reparto: "finanza", cooldownOre: 12,
      titolo: `Runway cassa ${s.runway_mesi} mesi (< ${soglia}): rischio esistenziale`,
      firma: String(s.runway_mesi),
      prompt: `Sentinella macchina 🧠 — CASSA/RUNWAY CRITICO: il runway è ${s.runway_mesi} mesi, sotto la soglia di allerta (${soglia} mesi) — dato da cassa-runway.json (sensore-cassa). È il rischio esistenziale n.1. Rivedi con finanza cassa disponibile e burn mensile, prepara il piano (taglio burn / incasso / fundraising) e porta a Nicola le opzioni con la raccomandazione. NON muovere denaro da solo.`,
    });
  }

  // M6b — Sensore-cassa cieco da N giri (runway 'sconosciuto', AR-039): replica M2 sul sensore-cassa.
  // dedupPersistente era già impostato ma NON funzionava (AR-114): la firma era il numero di giri, che
  // cambia ad ogni giro, quindi "stessa firma" non era mai vero e la diagnosi si riaccodava ogni volta
  // (76 volte in 9 giorni, verificato nel DB). Fix: firma stabile ("cieco"), il titolo tiene il conteggio.
  if (
    s.runway_stato === "sconosciuto"
    && typeof s.giri_sconosciuto === "number"
    && s.giri_sconosciuto >= CASSA_SCONOSCIUTO_GIRI
  ) {
    // AR-748 — con la firma fissa «cieco» il contatore è passato da 256 a 406 giri senza un solo
    // evento: un numero che sale non lo legge nessuno. Adesso la firma è la SOGLIA di ripetizione
    // (5, 10, 25, 50, 100, poi ogni cento): fra due soglie il dedup tace, passata una soglia l'evento
    // torna con parole diverse. Mai a ogni giro (sarebbe rumore), mai una volta sola a vita.
    const rip = ripetizioni(s.giri_sconosciuto);
    eventi.push({
      ambito: "macchina", chiave: "cassa_sconosciuta", colore: "🟡", reparto: "finanza", cooldownOre: 24,
      dedupPersistente: true,
      titolo: rip.tono === "cronica"
        ? `Il conto dei mesi di cassa manca da ${s.giri_sconosciuto} giri: proponi a Nicola la stima da confermare`
        : `Sensore-cassa cieco da ${s.giri_sconosciuto} giri (runway sconosciuto)`,
      firma: `cieco:${rip.soglia}`,
      prompt: `Sentinella macchina 🧠 — SENSORE-CASSA CIECO: runway 'sconosciuto' da ${s.giri_sconosciuto} giri (cassa-runway.json). ${rip.frase} ${rip.tono === "cronica"
        ? "Non ripetere la stessa diagnosi: sensore-cassa.mjs calcola già il burn stimato da voci con fonte (burn_stimato in cassa-runway.json) e accoda a Nicola la domanda con la stima pronta — controlla che la card sia in coda e che la stima sia giusta."
        : "Verifica: Stripe spesso GIÀ ok (cassa letta); blocco tipico = burn mensile mai dichiarato."} Prepara diagnosi per Nicola (consegne/finanza/) — NON muovere denaro da solo.`,
    });
  }

  // M8b — Sensore delle fonti CIECO (AR-860): stessa forma di M6b per la cassa. Un sensore che non
  // ha potuto guardare non e' un sensore che ha guardato e non ha trovato niente. Firma stabile
  // ("cieco") perche' il motivo puo' cambiare parole e la diagnosi non deve riaccodarsi ogni giro.
  if (s.fonti_cieco) {
    eventi.push({
      ambito: "macchina", chiave: "fonti_cieco", colore: "🟡", reparto: "intelligence", cooldownOre: 24,
      dedupPersistente: true,
      titolo: "Il sensore delle fonti web non riesce a guardare",
      firma: "cieco",
      prompt: `Sentinella macchina 🧠 — SENSORE FONTI CIECO: fonti-salute.json dice ok:false (${s.fonti_cieco}). Finche' e' cosi', «nessuna fonte morta» NON vuol dire che le fonti stiano bene: vuol dire che nessuno le ha guardate. Ripara cervello/radar-fonti.json (o l'accesso a quel file) e rilancia node cervello/sentinella-fonti.mjs finche' esce 0.`,
    });
  }

  // M8 — Fonte web peso≥4 morta (AR-036): legge fonti-salute.json (sentinella-fonti.mjs).
  if (Array.isArray(s.fonti_allerta_critico) && s.fonti_allerta_critico.length > 0) {
    const ids = s.fonti_allerta_critico.map((x) => x.id).join(",");
    eventi.push({
      ambito: "macchina", chiave: "fonti_web_morte", colore: "🟡", reparto: "intelligence", cooldownOre: 12,
      dedupPersistente: true,
      titolo: `${s.fonti_allerta_critico.length} fonte/i web critica/e morta/e`,
      firma: ids,
      prompt: `Sentinella macchina 🧠 — FONTI WEB MORTE: fonti-salute.json segnala ${s.fonti_allerta_critico.length} fonte/i peso≥4 morte da ≥3 controlli (${ids}). Verifica URL/DNS, aggiorna radar-fonti.json se la fonte è cambiata, e prepara un piano per non spendere token su intelligence a vuoto.`,
    });
  }

  // M7 — REST cieco ORA (AR-037): MK_URL/KEY sono CONFIGURATE ma le letture REST del marketplace
  //      falliscono in tempo reale (s.dati_leggibili === false). Gli "occhi" ogni minuto vedono il REST
  //      giù: non restano muti né aspettano il giro (timer lento) — allertano SUBITO. SOLO-ALLERTA con
  //      cooldown corto: avvisa e basta, non ha senso accodare un'analisi se i dati non si leggono.
  if (MK_URL && MK_KEY && s.dati_leggibili === false) {
    eventi.push({
      ambito: "macchina", chiave: "rest_cieco", colore: "🔴", reparto: "AD", soloAllerta: true, cooldownOre: 0.5,
      titolo: "REST marketplace cieco ORA (credenziali presenti, letture fallite)",
      firma: giornoDa(new Date().toISOString()) + "H" + new Date().getHours(),
      prompt: `Sentinella macchina 🧠 — REST CIECO ORA: MARKETPLACE_SUPABASE_URL/KEY sono configurate ma le letture REST del marketplace falliscono in questo momento (dati_leggibili=false). Gli occhi sono ciechi sul business proprio ora. Controlla subito connettività/credenziali/rate-limit del Supabase marketplace. Finché è cieco NON scrivere numeri nuovi come fatti (usa baseline STATO + Gap).`,
    });
  }

  // M9 — AR-578: IL REFERTO DEL CHECKUP È FERMO.
  //
  // Il manuale dice che il checkup gira da solo sul VPS mattina e sera e che «un referto vecchio è
  // un rosso». Il 13/8 il referto pubblicato era fermo da 45 ore mentre `coerenza-fatti.json`, nella
  // stessa cartella, era di poche ore prima: quindi non è il canale di pubblicazione a essere rotto,
  // è proprio il checkup che non gira o non scrive. L'organo che dovrebbe accorgersi dei guasti era
  // spento e nulla lo segnalava — cioè il modo di fallire che il checkup doveva eliminare.
  //
  // La firma è la FASCIA in giorni e non le ore (AR-114: coi minuti il dedup non scatterebbe mai).
  if (s.checkup_stato === STANTIO || s.checkup_stato === "non_visto") {
    const gg = s.checkup_ore != null ? Math.floor(s.checkup_ore / 24) : null;
    eventi.push({
      ambito: "macchina", chiave: "checkup_fermo", colore: "🔴", reparto: "devops-sre", cooldownOre: 12,
      dedupPersistente: true,
      titolo: s.checkup_ore != null
        ? `Nessuno visita la macchina da ${Math.round(s.checkup_ore)} ore`
        : "Il referto della visita non c'è o non si legge",
      firma: `checkup-${gg ?? "assente"}`,
      prompt: `Sentinella macchina 🧠 — CHECKUP FERMO: ${s.checkup_perche}. Il checkup dovrebbe girare da solo sul VPS mattina e sera e pubblicare il referto in auto-coscienza/salute.json${s.checkup_ponte_vps ? "" : ", e la sezione del VPS è vuota: da lassù non si sta visitando nessuno"}. Controlla mycity-salute (timer e servizio) sul VPS e rilancia \`node cervello/salute.mjs --vps\`. Finché è fermo, nessun verde di quel referto vale: è la fotografia di ieri.`,
    });
  }

  // M10 — AR-592: IL BATTITO È FERMO, E QUESTA È UNA RICADUTA.
  //
  // Sei cadenze su sei uscite male, la più vecchia da tre giorni, e in coda azioni nessuna card
  // nuova: Nicola non aveva modo di saperlo dal Pannello. Un guasto identico (31/7–4/8) era già
  // stato chiuso il 4/8 con la frase «il server è tornato a pubblicare» — chiusura con una frase,
  // nessun freno montato. Questa regola È il freno che mancava.
  //
  // E la firma porta dentro l'EPISODIO (da quando dura), non solo la gravità: senza, l'anti-spam di
  // casa avrebbe zittito proprio la ricaduta, perché uno stesso guasto che torna produce la stessa
  // firma di prima. La difesa contro l'alert-fatigue non deve diventare il modo in cui una ricaduta
  // resta muta.
  if (s.battito_stato === STANTIO) {
    const fermi = [...(s.battito_ferme || []), ...(s.battito_fallite || [])];
    eventi.push({
      ambito: "macchina", chiave: "battito_fermo", colore: "🔴", reparto: "devops-sre", cooldownOre: 6,
      dedupPersistente: true,
      titolo: s.battito_ore
        ? `Il ritmo della macchina è fermo da ${Math.round(s.battito_ore / 24)} giorni`
        : "Le cadenze escono male: il ritmo della macchina si sta rompendo",
      firma: String(s.battito_firma ?? "battito"),
      prompt: `Sentinella macchina 🧠 — BATTITO FERMO: ${s.battito_perche}. Senza battito la macchina non propone mosse, non aggiorna i numeri e non riempie la coda da firmare: l'azienda digitale è spenta e il proprietario non riceve nessun segnale che lo sia. Cadenze coinvolte: ${fermi.join(", ") || "—"}. Controlla i timer del ritmo sul VPS (mycity-ritmo-*.timer, mycity-giro.timer) e i log del worker, poi porta a Nicola in AZIONI-IN-ATTESA una card che dica da quando è fermo e cosa l'ha fermato. ⚠️ È già successo dal 31/7 al 4/8 e fu chiuso con una frase: questa volta la chiusura vale solo con un freno che possa diventare rosso da solo.`,
    });
  }

  // M11 — AR-194: TRE QUINTI DELL'ORGANIGRAMMA NON HA MAI CONSEGNATO NIENTE.
  //
  // Il dato esisteva (utilizzo reale 0,4) ed era solo ESPOSTO, mai collegato a una soglia: la
  // macchina sorveglia i suoi organi e i suoi numeri, ma non la propria forza-lavoro. 73 mandati con
  // un owner che non ha mai lavorato una volta danno l'illusione della copertura — la mappa dice che
  // ogni mandato ha un responsabile, e per tre quinti nessuno sa se quel responsabile funziona.
  //
  // Non scatta al primo giro: tre giri consecutivi sotto il 50%. E resta 🟡 con la proposta a
  // Nicola, perché l'organigramma non si tocca da soli.
  if (s.senior_scatta) {
    eventi.push({
      ambito: "macchina", chiave: "senior_mai_usati", colore: "🟡", reparto: "people-talent", cooldownOre: 48,
      dedupPersistente: true,
      titolo: `${s.senior_mai_usati} senior su ${s.senior_totale} non hanno mai consegnato niente`,
      firma: `utilizzo-${Math.round((s.senior_utilizzo ?? 0) * 20)}`, // fascia del 5%: il rumore non ri-sveglia
      prompt: `Sentinella macchina 🧠 — SQUADRA FERMA: ${s.senior_perche}, e siamo sotto la soglia da ${s.senior_giri_sotto} giri di fila. Con prompt-engineer prepara UNA proposta 🟡 per Nicola che scelga fra due strade: (a) attivare i 5 mandati più vicini al primo ordine pagato, con un lavoro vero ciascuno entro la settimana; (b) mettere in letargo dichiarato quelli fuori fase, con la data di risveglio scritta. Non toccare l'organigramma da sola: la firma è di Nicola.`,
    });
  }

  // M12 — AR-595: I QUADERNI DEI SENIOR SONO FERMI QUASI TUTTI.
  //
  // Diverso da M11 e va detto: M11 conta chi non ha MAI consegnato, questo conta chi non lascia una
  // riga da più di una settimana — 105 su 120, con 72 mai scritti. La forcing-function
  // dell'apprendimento («dopo ogni lavoro lascia una riga atteso→reale») è decorativa per l'87% del
  // roster. Il segnale esisteva già: il suo consumatore era il giro, che era fermo. Qui il
  // consumatore è la sentinella, che gira col suo timer anche quando il giro è morto.
  if (s.senior_quota_fermi !== null && s.senior_quota_fermi > 0.5) {
    const fascia = Math.round(s.senior_quota_fermi * 10) / 10;
    eventi.push({
      ambito: "macchina", chiave: "quaderni_fermi", colore: "🟡", reparto: "AD", cooldownOre: 48,
      dedupPersistente: true,
      titolo: `${s.senior_fermi} quaderni su ${s.senior_totale} senza una riga fresca`,
      firma: `fermi-${fascia}${s.quaderni_stato === STANTIO ? "-sonda-vecchia" : ""}`,
      prompt: `Sentinella macchina 🧠 — LOOP APERTO: ${s.senior_fermi} quaderni su ${s.senior_totale} non hanno una riga di esito da oltre una settimana e ${s.senior_mai_usati} non ne hanno mai avuta una. La calibrazione atteso→reale — il modo in cui i senior imparano dai propri errori — non ha materia prima. Due mosse concrete: ① dichiara dormienti i ruoli mai attivati invece di contarli malati ogni sera (\`node cervello/letargo.mjs\`), ② per i reparti che hanno davvero lavorato, chiudi il loro loop con \`node cervello/chiusura-loop.mjs registra …\`.${s.quaderni_stato === STANTIO ? " ⚠️ E la sonda che misura tutto questo è a sua volta vecchia: prima rilanciala, poi decidi." : ""}`,
    });
  }

  // ══════════ 💼 AZIONI (5) ══════════

  // A1 — Ordine pagato (carta) senza payout dopo 24h → 🔴 soldi fermi.
  if (s.pagati_senza_payout !== null && s.pagati_senza_payout > 0) {
    eventi.push({
      ambito: "azioni", chiave: "ordini_senza_payout", colore: "🔴", reparto: "finanza",
      titolo: `${s.pagati_senza_payout} ordini pagati (carta) senza payout da >24h`,
      firma: String(s.pagati_senza_payout),
      prompt: `Sentinella azioni 💼 — PAYOUT FERMO: ci sono ${s.pagati_senza_payout} ordini pagati con carta (payment_status=PAID) senza payout al negozio da oltre 24h (payout_at nullo). Verifica su Stripe/DB quali negozi e importi. Prepara la proposta di payout (negozio, importo, riferimento) e accodala in AZIONI-IN-ATTESA per la firma di Nicola. NON eseguire il pagamento.`,
    });
  }

  // A1b — AR-128: contestazioni carta (dispute Stripe) che aspettano una risposta. Va all'agente
  // `dispute` come lavoro di analisi (dossier prove + bozza di risposta), mai come azione: rispondere
  // a Stripe lo firma Nicola. Senza chiave lo stato è «non_configurato» e nessun evento finge salute.
  for (const ev of eventiDispute(s.dispute)) eventi.push(ev);

  // A2 — Calo ordini −30% vs media 7g (con guardia anti-falso-positivo allo start-up).
  if (s.ordini_24h !== null && s.ordini_prev7d !== null) {
    const mediaGiorno = s.ordini_prev7d / 7;
    if (mediaGiorno >= CALO_MIN_BASE && s.ordini_24h < 0.7 * mediaGiorno) {
      const pct = Math.round((1 - s.ordini_24h / mediaGiorno) * 100);
      eventi.push({
        ambito: "azioni", chiave: "calo_ordini", colore: "🟢", reparto: "analista",
        titolo: `Ordini 24h ${s.ordini_24h} vs media 7g ${mediaGiorno.toFixed(1)}/gg (−${pct}%)`,
        firma: `${s.ordini_24h}/${mediaGiorno.toFixed(1)}`,
        prompt: `Sentinella azioni 💼 — CALO ORDINI: ultime 24h ${s.ordini_24h} ordini vs media ${mediaGiorno.toFixed(1)}/giorno negli ultimi 7g (−${pct}%). Indaga la causa sui dati reali (categorie/negozi/ore, meteo/eventi, funnel) e scrivi un mini-briefing con la mossa n.1. Se serve un'azione 🔴, preparala e accodala in AZIONI-IN-ATTESA — non eseguirla.`,
      });
    }
  }

  // A2-bis — AR-280: NESSUN ORDINE DA N GIORNI. `s.ultimo_ordine` veniva letto alla riga 174 e non
  // usato da nessuna regola: gli occhi guardavano il database ogni cinque minuti e non fiatavano da un
  // mese. La causa è che A2 qui sopra è una VARIAZIONE PERCENTUALE su una media — un modello copiato da
  // un marketplace con volume, dove il rischio è il calo. Qui il rischio è l'ASSENZA: con zero ordini
  // `mediaGiorno` è 0, la guardia `>= CALO_MIN_BASE` non passa, e il fatto più grave del business non
  // produce nessun segnale. Una media di zero non cala mai.
  //
  // La soglia sale a scalini (7 → 14 → 30 → 60 → 90 giorni) e la firma È lo scalino: così l'allarme
  // suona UNA volta per traguardo invece di riaccodarsi a ogni giro (la lezione di AR-114, già pagata
  // in questo stesso file con 39 diagnosi ripetute in 5 giorni). Un allarme che si ripete identico
  // all'infinito è indistinguibile dal silenzio.
  if (s.ultimo_ordine) {
    const giorniSenzaOrdini = giorniDa(s.ultimo_ordine, Date.now());
    const SCALINI = [90, 60, 30, 14, 7];
    const scalino = giorniSenzaOrdini == null ? null : SCALINI.find((g) => giorniSenzaOrdini >= g) ?? null;
    if (scalino != null) {
      eventi.push({
        ambito: "azioni", chiave: "nessun_ordine", colore: "🔴", reparto: "vendite",
        dedupPersistente: true,
        titolo: `Nessun ordine da ${giorniSenzaOrdini} giorni`,
        firma: `scalino-${scalino}`,
        prompt: `Sentinella azioni 💼 — MARKETPLACE FERMO: l'ultimo ordine risale a ${giorniSenzaOrdini} giorni fa (${s.ultimo_ordine}), traguardo dei ${scalino} giorni superato. È il fatto più grave del business e finora nessuna regola lo guardava: A2 misura il CALO su una media, e una media di zero non cala mai. Porta a Nicola la mossa n.1 per il 1° ordine pagato (oggi: ordine di test su Pane Quotidiano, ~5€) e accodala in AZIONI-IN-ATTESA — non eseguire acquisti da solo.`,
      });
    }
  }

  // A3 — Recensione ≤2★ nuova.
  if (s.recensioni_basse !== null && s.recensioni_basse > 0) {
    eventi.push({
      ambito: "azioni", chiave: "recensione_bassa", colore: "🟡", reparto: "customer-success",
      titolo: `${s.recensioni_basse} recensioni ≤2★ nuove`,
      firma: `${s.recensioni_basse}@${s.recensione_ultima || "?"}`,
      prompt: `Sentinella azioni 💼 — RECENSIONE BASSA: sono arrivate ${s.recensioni_basse} recensioni ≤2★. Leggi cosa dicono, prepara la bozza di risposta pubblica + il recupero del cliente e accoda l'invio in AZIONI-IN-ATTESA (non inviare da solo). Avvisa l'AD se emerge un problema ricorrente su prodotto/negozio.`,
    });
  }

  // A4 — Negozio LIVE fermo da 14 giorni.
  if (Array.isArray(s.negozi_fermi) && s.negozi_fermi.length > 0) {
    const nomi = s.negozi_fermi.map((n) => n.nome).slice(0, 5).join(", ");
    eventi.push({
      ambito: "azioni", chiave: "negozio_fermo", colore: "🟡", reparto: "account-negozi", cooldownOre: 24,
      titolo: `${s.negozi_fermi.length} negozi LIVE fermi da 14g: ${nomi}`,
      firma: s.negozi_fermi.map((n) => n.id).sort().join(","),
      prompt: `Sentinella azioni 💼 — NEGOZIO FERMO: ${s.negozi_fermi.length} negozi LIVE con 0 ordini negli ultimi 14 giorni (${nomi}). Prepara un check-in personalizzato anti-churn per ciascuno (health score, cosa manca, upsell catalogo) e accodalo. Se serve contattarli, prepara il messaggio pronto in AZIONI-IN-ATTESA.`,
    });
  }

  // A5 — Carrelli abbandonati da recuperare (>4h, email non ancora inviata).
  if (s.carrelli_da_recuperare !== null && s.carrelli_da_recuperare > 0) {
    eventi.push({
      ambito: "azioni", chiave: "carrello_abbandonato", colore: "🟡", reparto: "crm-lifecycle", cooldownOre: 12,
      titolo: `${s.carrelli_da_recuperare} carrelli abbandonati da recuperare (>4h)`,
      firma: String(s.carrelli_da_recuperare),
      prompt: `Sentinella azioni 💼 — CARRELLI ABBANDONATI: ${s.carrelli_da_recuperare} carrelli fermi da oltre 4h, email di recupero non ancora inviata. Prepara l'email di recupero (con l'incentivo giusto) e accodala in AZIONI-IN-ATTESA per la firma — non inviarla da solo (tocca clienti reali).`,
    });
  }

  // A6 — Puntualità consegne (AR-071): ordini oltre lo slot promesso (expected_delivery scaduto) non
  //      ancora consegnati (delivered_at nullo) → è la promessa core del modello Glovo che si sta
  //      rompendo. 🟡 operations: avvisa prima che il cliente si accorga del ritardo.
  if (s.ordini_slot_scaduto !== null && s.ordini_slot_scaduto > 0) {
    eventi.push({
      ambito: "azioni", chiave: "consegne_in_ritardo", colore: "🟡", reparto: "operations", cooldownOre: 6,
      titolo: `${s.ordini_slot_scaduto} ordini oltre lo slot promesso (in ritardo, non consegnati)`,
      firma: String(s.ordini_slot_scaduto),
      prompt: `Sentinella azioni 💼 — CONSEGNE IN RITARDO: ci sono ${s.ordini_slot_scaduto} ordini con lo slot di consegna scaduto (expected_delivery superato) e delivered_at ancora nullo: la puntualità — la promessa core del modello Glovo — si sta rompendo. Verifica con operations lo stato di ritiro/consegna di ciascun ordine, avvisa subito il cliente e recupera il ritardo. Alimenta il KPI puntualità. Se serve un rimborso/gesto commerciale, preparalo e accodalo in AZIONI-IN-ATTESA per la firma — non eseguirlo da solo.`,
    });
  }

  return eventi;
}

// ---------- dedup / cooldown / tetto ----------
function giornoDa(quando) { return String(quando).slice(0, 10); }

function valutaCooldown(ev, state) {
  const r = state.regole[ev.chiave] || {};
  const cd = typeof ev.cooldownOre === "number" ? ev.cooldownOre : COOLDOWN_ORE;
  if (r.ultima_firma === ev.firma) {
    // dedupPersistente: stessa firma = stesso stato → NON ri-scattare MAI finché lo stato non
    // cambia (nessun re-fire alla scadenza del cooldown). È la cura all'alert-fatigue su una
    // condizione invariata e già interamente in coda (es. salute_bassa da soli pending-merge).
    if (ev.dedupPersistente) return { ok: false, motivo: "stato invariato (dedup su firma)" };
    if (r.ultimo_accodato_iso) {
      const dt = Date.now() - new Date(r.ultimo_accodato_iso).getTime();
      if (dt < oreMs(cd)) return { ok: false, motivo: `cooldown (${cd}h, stessa firma)` };
    }
  }
  return { ok: true };
}

function sottoTetto(state, quando) {
  const oggi = giornoDa(quando);
  const g = state.accodati_giorno || { giorno: oggi, n: 0 };
  const nGiorno = g.giorno === oggi ? g.n : 0;
  const unOraFa = Date.now() - oreMs(1);
  const nOra = (state.accodati_ts || []).filter((t) => new Date(t).getTime() >= unOraFa).length;
  if (nGiorno >= MAX_GIORNO) return { ok: false, motivo: `tetto giorno raggiunto (${MAX_GIORNO})` };
  if (nOra >= MAX_ORA) return { ok: false, motivo: `tetto ora raggiunto (${MAX_ORA})` };
  return { ok: true };
}

// Non accodare se un lavoro identico (stessa chiave) è già in coda/in corso (dedup lato DB).
async function giaInCoda(chiave) {
  if (!MEM_URL || !MEM_KEY) return false;
  const marker = encodeURIComponent(`key=${chiave}`);
  const arr = await fetchRows(MEM_URL, MEM_KEY, `lavori?select=id&stato=in.(in_attesa,in_corso)&richiesta=like.*${marker}*&limit=1`);
  return Array.isArray(arr) && arr.length > 0;
}

async function accodaLavoro(ev) {
  const richiesta = `${ev.prompt}\n\n[sentinella-dati key=${ev.chiave} firma=${ev.firma}]`;
  const res = await fetch(`${MEM_URL}/rest/v1/lavori`, {
    method: "POST",
    headers: { ...memHeaders(), Prefer: "return=representation" },
    body: JSON.stringify({ stato: "in_attesa", tipo: "analisi", richiesta, esperto: ev.reparto || "" }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 160)}`);
  const arr = await res.json().catch(() => []);
  return arr?.[0]?.id || "?";
}

/**
 * I CANALI VERI, in cascata. Il primo NON PUO' MANCARE (AR-365).
 *
 * `AZIONI-IN-ATTESA.md` e' un file nella memoria dell'AD e il Pannello lo legge per riempire «Da
 * approvare»: e' la cosa che Nicola guarda davvero. Telegram viene dopo, e puo' non esserci — ma se
 * non c'e' lo dice, invece di uscire muto.
 */
export function canaliAllerta() {
  return [
    {
      nome: "card in AZIONI-IN-ATTESA",
      manda: async (ev) => scriviCardAllerta(ev),
    },
    {
      nome: "telegram",
      manda: async (ev) => {
        const tok = process.env.TELEGRAM_BOT_TOKEN?.trim();
        const chat = process.env.TELEGRAM_CHAT_ID?.trim();
        if (!tok || !chat) throw new Error("non configurato: manca il token o la chat");
        const r = await fetch(`https://api.telegram.org/bot${tok}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chat, text: `🔴 MyCity — ${ev.titolo}\n${ev.prompt}`.slice(0, 3500) }),
          // AR-439 — un'attesa senza tetto. Se Telegram non risponde, senza questo la sentinella
          // resta appesa e non arriva mai al canale che invece funziona: sarebbe di nuovo un'allerta
          // che non parte, cioe' esattamente il difetto che questo lotto ripara.
          signal: AbortSignal.timeout(8000),
        });
        if (!r.ok) throw new Error(`telegram ha risposto ${r.status}`);
      },
    },
  ];
}

/** Scrive la card dell'allerta in coda. Se non riesce, LANCIA: un canale muto e' il difetto. */
function scriviCardAllerta(ev) {
  // AR-668/AR-446 — il percorso della memoria si CHIEDE alla porta, non si calcola con un join.
  // Ci ero cascata scrivendo questa funzione, ed e' la terza volta oggi che scavalco una porta unica
  // mentre curo proprio quella malattia. La porta serve a una cosa concreta: un test che vuole
  // provare questa scrittura deve poterla deviare in una sabbiera, altrimenti l'unico modo di
  // provarla e' scrivere davvero nella coda vera di Nicola.
  const via = fileMemoria("MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md");
  const ora = nowIsoMinuti();
  const blocco = [
    "",
    `## 🔴 ${ev.titolo}`,
    `- Quando: ${ora}`,
    `- Reparto: ${ev.reparto || "devops-sre"}`,
    `- Cosa cambia: ${ev.prompt}`,
    `- Se va bene: la macchina torna a lavorare e questa card sparisce da sola al controllo dopo.`,
    "",
  ].join("\n");
  const prima = readFileSync(fileMemoriaDaLeggere("MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md", { esiste: existsSync }), "utf8");
  if (prima.includes(`## 🔴 ${ev.titolo}`)) return; // gia' in coda: consegnata lo stesso
  // La penna e' quella condivisa (AR-639): scrive in modo atomico e rispetta il freno della sola
  // lettura. Un writeFileSync crudo qui dentro sarebbe il cinquantesimo scrittore che salta il freno
  // — e il cricchetto che conta quegli scrittori me l'ha fatto notare mentre lo aggiungevo.
  scriviTestoAtomico(via, prima + blocco);
}

/** L'ora al minuto, come la vuole la memoria (AAAA-MM-GG HH:MM). */
function nowIsoMinuti() {
  return new Date().toISOString().slice(0, 16).replace("T", " ");
}

async function pingTelegram(testo) {
  const tok = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chat = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!tok || !chat) return;
  await fetch(`https://api.telegram.org/bot${tok}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: testo.slice(0, 3500) }),
  }).catch(() => {});
}

// ---------- main ----------
async function main() {
  const quando = nowPiacenza();

  if (!MEM_URL || !MEM_KEY) {
    const msg = "SUPABASE_URL/SERVICE_KEY (memoria) assenti: sentinella-dati no-op.";
    if (JSON_MODE) console.log(JSON.stringify({ esito: "skip", motivo: msg, quando }));
    else console.log(`⏭️  ${msg}`);
    process.exit(0);
  }

  const pausa = await leggiImpostazione("pausa");
  const pausaSent = await leggiImpostazione("sentinella-dati:pausa");
  if (pausa === "on" || pausaSent === "on") {
    await stampSegnale("sentinella-dati", "ok", `in pausa (${pausa === "on" ? "AD" : "sentinella"}) · ${quando}`);
    if (JSON_MODE) console.log(JSON.stringify({ esito: "pausa", quando }));
    else console.log(`⏸️  Sentinella dati in pausa (${quando}).`);
    process.exit(0);
  }

  const state = readJson(STATE_PATH, {
    _cosa_e: "👁️ SENTINELLA DATI: stato per dedup/cooldown/tetto delle 10 sentinelle (5 macchina + 5 azioni) che svegliano il cervello. Scritto da cervello/sentinella-dati.mjs.",
    aggiornato: quando, regole: {},
    accodati_giorno: { giorno: giornoDa(quando), n: 0 }, accodati_ts: [],
    ultima_recensione_vista: null, tick: 0, storia: [],
  });
  state.regole = state.regole || {};

  // AR-051: ricalcola meta.tasso_applicazione PRIMA di leggere lo stato — altrimenti volano_fermo
  // scatta su un tasso stantio (il tick girava solo DOPO valutaRegole, troppo tardi).
  try {
    execFileSync("node", [join(AD_ROOT, "cervello/tick-auto-coscienza-leggero.mjs")], {
      cwd: AD_ROOT,
      stdio: "ignore",
    });
  } catch {
    /* non bloccare la sentinella */
  }

  const s = await leggiStatoReale(state);
  const eventi = valutaRegole(s, state);

  const accodati = [], allertati = [], saltati = [];
  const nowIso = new Date().toISOString();

  for (const ev of eventi) {
    // 1) dedup/cooldown (per-regola). Vale anche per i 🔴: niente spam sullo stesso identico stato.
    const c = valutaCooldown(ev, state);
    if (!c.ok) { saltati.push({ chiave: ev.chiave, motivo: c.motivo }); continue; }

    // 2) SOLO-ALLERTA (es. worker morto): non accoda nulla, avvisa e registra il dedup.
    if (ev.soloAllerta) {
      if (LIVE) {
        // AR-365 — «emessa» non e' «consegnata». Prima qui si pingava Telegram (che se non e'
        // configurato esce muto) e la riga dopo scriveva comunque «data»: da quel momento il dedup
        // la considerava mandata e non ci riprovava piu'. La macchina e' rimasta morta 36 ore cosi'.
        // Adesso comanda la RICEVUTA: se nessun canale ha ricevuto, non si scrive niente e al giro
        // dopo si riprova.
        const esito = await consegnaAllerta(ev, canaliAllerta());
        console.log(refertoConsegna(ev, esito));
        if (vaSegnataComeData(esito)) {
          state.regole[ev.chiave] = { ultima_firma: ev.firma, ultimo_accodato: quando, ultimo_accodato_iso: nowIso, colore: ev.colore, soloAllerta: true, consegnata_a: esito.riusciti };
        }
      }
      allertati.push(ev);
      continue;
    }

    // 3) tetto di spesa — solo sul VOLUME (eventi non-🔴). I 🔴 sono CONTROLLI: passano sempre.
    if (ev.colore !== "🔴") {
      const t = sottoTetto(state, quando);
      if (!t.ok) { saltati.push({ chiave: ev.chiave, motivo: t.motivo }); continue; }
    }

    // 4) dedup lato DB (resiste al riavvio/checkout pulito)
    if (await giaInCoda(ev.chiave)) { saltati.push({ chiave: ev.chiave, motivo: "già in coda" }); continue; }

    if (!LIVE) { accodati.push({ ...ev, job: "(dry-run)" }); continue; }

    try {
      const jobId = await accodaLavoro(ev);
      state.regole[ev.chiave] = { ultima_firma: ev.firma, ultimo_accodato: quando, ultimo_accodato_iso: nowIso, ultimo_job: jobId, colore: ev.colore, ambito: ev.ambito };
      const oggi = giornoDa(quando);
      const g = state.accodati_giorno || { giorno: oggi, n: 0 };
      state.accodati_giorno = g.giorno === oggi ? { giorno: oggi, n: g.n + 1 } : { giorno: oggi, n: 1 };
      state.accodati_ts = [...(state.accodati_ts || []), nowIso].slice(-50);
      accodati.push({ ...ev, job: jobId });
      // AR-128 — la coda dei lavori la legge solo il worker, e un worker spento non la legge. Per gli
      // eventi con una scadenza vera (le contestazioni carta) la card in coda è il canale che arriva
      // a Nicola: si scrive anche quella, con la stessa ricevuta degli avvisi.
      if (ev.ancheCard) {
        const esito = await consegnaAllerta(ev, canaliAllerta());
        console.log(refertoConsegna(ev, esito));
      }
    } catch (e) {
      saltati.push({ chiave: ev.chiave, motivo: `accodamento fallito: ${(e.message || e).toString().slice(0, 120)}` });
    }
  }

  // memoria del tick
  if (s.recensione_ultima) state.ultima_recensione_vista = s.recensione_ultima;
  else if (!state.ultima_recensione_vista) state.ultima_recensione_vista = nowIso; // baseline primo giro
  state.tick = (state.tick || 0) + 1;
  state.aggiornato = quando;
  // AR-286 — DA QUALE COMPUTER VIENE QUESTA MISURA. Il file lo leggono la visita, il Pannello e la
  // prossima sessione: senza il timbro, una misura scritta da una sessione cloud (che il marketplace
  // non lo vede affatto) e una scritta dal VPS sono indistinguibili anche a posteriori — non si può
  // fare un post-mortem né dire da quando uno stato è falso. Nel timbro finiscono i NOMI delle chiavi
  // presenti, mai i valori, e la SCADENZA sta accanto al dato: chi legge non deve più sapersela.
  state.timbro = timbraReferto({
    quando,
    scadenzaOre: SENSORI_STANTII_MIN / 60,
    scrittoDa: "cervello/sentinella-dati.mjs",
    env: process.env,
    chiavi: ["SUPABASE_URL", "SUPABASE_SERVICE_KEY", "MARKETPLACE_SUPABASE_URL", "MARKETPLACE_SUPABASE_KEY"],
  });
  // Il contatore dei giri sotto soglia sull'utilizzo dei senior (AR-194): vive qui perché una
  // tendenza si misura solo se qualcuno si ricorda dei giri prima.
  state.senior_giri_sotto = s.senior_giri_sotto ?? 0;

  // AR-337 — QUESTO FILE TIENE DUE GENERI DI STATO, E UNA GUARDIA SOLA NON PUÒ SERVIRLI ENTRAMBI.
  //
  // Dentro `sentinella-dati.json` convivono ① ciò che si MISURA DA FUORI (ordini, payout fermi,
  // recensioni: si vede solo da dove ci sono MARKETPLACE_SUPABASE_URL/KEY) e ② ciò che la sentinella
  // RICORDA DI SÉ (tick, cosa ha già accodato, storia: si sa sempre, ovunque). Prima l'intero
  // `ultimo_stato` si riscriveva comunque: da una sessione senza chiavi i campi del business
  // tornavano `null` e il file condiviso — quello che il Pannello mostra a Nicola — perdeva i numeri
  // che il VPS aveva misurato davvero.
  //
  // La guardia secca «se sei cieco non scrivere niente» qui NON va bene, ed è il motivo per cui
  // questo difetto non si è chiuso con AR-281: bloccando tutta la scrittura si perderebbe anche la
  // memoria anti-doppione (`accodati_ts`, `regole`, `tick`), e la sentinella ri-accoderebbe le stesse
  // card a ogni tick. Si curerebbe una bugia creandone una peggiore.
  //
  // Quindi il taglio passa DENTRO la scrittura: i campi misurati da fuori restano di chi li ha
  // misurati (marcati `non_misurato_in_questo_ambiente`, così nessuno li legge come freschi), la
  // memoria di sé continua a scriversi sempre. I campi macchina qui sotto — worker, sensori, salute,
  // radiografia, volano — si leggono da file locali e restano veri anche senza chiavi: quelli si
  // aggiornano comunque.
  const CAMPI_DAL_MARKETPLACE = [
    "dati_leggibili", "ordini_tot", "ordini_24h", "pagati_senza_payout",
    "recensioni_basse", "negozi_fermi", "carrelli",
  ];
  state.ultimo_stato = conservaSeCieco(
    state.ultimo_stato,
    {
      quando, dati_leggibili: s.dati_leggibili,
      ordini_tot: s.ordini_tot, ordini_24h: s.ordini_24h, pagati_senza_payout: s.pagati_senza_payout,
      recensioni_basse: s.recensioni_basse, negozi_fermi: (s.negozi_fermi || []).length, carrelli: s.carrelli_da_recuperare,
      worker_eta_min: s.worker_eta_min, sensori_max_ciechi: s.sensori_max_ciechi, salute_voto: s.salute_voto,
      radiografia_gg: s.radiografia_ore != null ? Math.round(s.radiografia_ore / 24) : null, volano_tasso: s.volano_tasso,
    },
    {
      misurato: Boolean(MK_URL && MK_KEY),
      campi: CAMPI_DAL_MARKETPLACE,
      quando,
      motivo: "MARKETPLACE_SUPABASE_URL/KEY assenti da questa sessione: i numeri del business non li ho potuti leggere da qui, questi sono di chi li ha misurati",
    },
  );
  state.storia = (state.storia || []).slice(-99);
  const nAccodati = accodati.filter((a) => a.job && a.job !== "(dry-run)").length;
  state.storia.push({ quando, eventi: eventi.length, accodati: nAccodati, allertati: allertati.length });
  writeJson(STATE_PATH, state);

  // battito per il Pannello (gli occhi sono svegli anche quando non accodano nulla)
  const rossi = [...accodati, ...allertati].some((a) => a.colore === "🔴");
  await stampSegnale("sentinella-dati", rossi ? "warn" : "ok",
    `${eventi.length} eventi · ${nAccodati} accodati · ${allertati.length} allerte · ${saltati.length} saltati${s.dati_leggibili ? "" : " · dati ciechi"} · ${quando}`);
  // AR-119 — il confine della firma: queste sono le chiavi che la sentinella tocca, e nessuna è una
  // firma. La chiave di servizio potrebbe scriverne altre: il guardiano `cervello/firma-check.mjs`
  // legge questa dichiarazione e fallisce se qualcuno ci aggiunge `azione:<id>:firma`.
  const CHIAVI_SCRITTE = ["sentinella-dati:ultimo", "sentinella:", "coda:"];
  void CHIAVI_SCRITTE;
  await fetch(`${MEM_URL}/rest/v1/impostazioni?on_conflict=chiave`, {
    method: "POST",
    headers: { ...memHeaders(), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ chiave: "sentinella-dati:ultimo", valore: quando, updated_at: nowIso }),
  }).catch(() => {});

  // ping Telegram sui 🔴 appena ACCODATI (le allerte solo-allerta hanno già pingato sopra)
  const rossiNuovi = accodati.filter((a) => a.colore === "🔴" && a.job && a.job !== "(dry-run)");
  if (rossiNuovi.length) {
    await pingTelegram(`🔴 MyCity — la sentinella ha trovato ${rossiNuovi.length} cose da decidere:\n` +
      rossiNuovi.map((a) => `• ${a.titolo}`).join("\n") + `\nL'AD sta preparando la proposta nel Pannello.`);
  }

  const out = {
    esito: "ok", quando, live: LIVE, dati_leggibili: s.dati_leggibili,
    eventi: eventi.length, accodati, allertati, saltati,
    tetto: { max_giorno: MAX_GIORNO, max_ora: MAX_ORA, oggi: state.accodati_giorno },
    stato_reale: s,
  };

  if (JSON_MODE) {
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log(`\n👁️  SENTINELLA DATI — ${quando} ${LIVE ? "(LIVE)" : "(DRY-RUN)"}`);
    console.log(`   🧠 macchina: worker ${s.worker_eta_min ?? "?"}min · sensori ciechi ${s.sensori_max_ciechi} · salute ${s.salute_voto ?? "?"} · radiografia ${s.radiografia_ore != null ? Math.round(s.radiografia_ore / 24) + "gg" : "?"} · volano ${s.volano_tasso ?? "?"}`);
    console.log(`   💳 contestazioni carta: ${s.dispute?.stato ?? "?"} — ${s.dispute?.perche ?? ""}`);
    console.log(`   💼 azioni: ${s.dati_leggibili ? `ordini ${s.ordini_tot} · payout-fermi ${s.pagati_senza_payout} · rec≤2★ ${s.recensioni_basse} · negozi-fermi ${(s.negozi_fermi || []).length} · carrelli ${s.carrelli_da_recuperare}` : "⛔ dati non leggibili (REST cieco)"}`);
    if (!eventi.length) console.log(`   ✅ Nessun evento oltre soglia. Cervello a riposo (0 token).`);
    for (const a of accodati) console.log(`   ${a.colore} ${a.ambito === "macchina" ? "🧠" : "💼"} ACCODATO [${a.reparto}] ${a.titolo} → job ${a.job}`);
    for (const a of allertati) console.log(`   ${a.colore} 🚨 ALLERTA (solo avviso) ${a.titolo}`);
    for (const sk of saltati) console.log(`   ⏭️  saltato ${sk.chiave}: ${sk.motivo}`);
  }

  process.exit(0);
}

// AR-445 — il programma parte solo se lanciato, non al solo essere importato: chi importa questo file
// per provarne una funzione non deve ritrovarsi la sentinella intera girata sul database vivo.
if (import.meta.url === pathToFileURL(process.argv[1] || "").href)
main().catch(async (e) => {
  console.error("ERRORE sentinella-dati:", e.message || e);
  await stampSegnale("sentinella-dati", "errore", `crash: ${(e.message || e).toString().slice(0, 160)}`);
  process.exit(1);
});
