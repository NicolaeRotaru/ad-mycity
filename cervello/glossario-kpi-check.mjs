#!/usr/bin/env node
// 📖 glossario-kpi-check.mjs — ogni numero che il codice consegna come KPI ha la sua riga nel glossario?
//
// ─────────────────────────────────────────────────────────────────────────────
// PERCHÉ ESISTE (AR-962, 15/11/2026)
// ─────────────────────────────────────────────────────────────────────────────
// La lista dei documenti di governo (documenti-di-governo.mjs) dava al glossario dei KPI un'ATTESA
// datata invece di un guardiano: «il controllo giusto confronta i KPI scritti nel codice con quelli
// definiti qui, e quel confronto va costruito». L'attesa è scaduta il 30/9, è stata spostata al 15/11,
// ed è scaduta di nuovo: dalle 01:00 del 15/11 la CI era rossa per tutti. Nicola ha scelto di
// costruire il controllo, non di spostare la data.
//
// La malattia sotto è quella di AR-282 sulla cassa: un KPI nato dentro uno script, con la formula che
// vive solo nel codice e non passa mai da una definizione condivisa. Un numero sbagliato per
// definizione, così, è indistinguibile da un numero giusto.
//
// ─────────────────────────────────────────────────────────────────────────────
// COME MISURA — tre pezzi, e nessuno cerca parole nei file del codice
// ─────────────────────────────────────────────────────────────────────────────
//   ① IL REGISTRO (cervello/kpi-registro.json). Ogni KPI con nome, file e funzione che lo calcola,
//      i campi con cui esce, le vetrine da cui esce, e la riga del glossario che lo definisce. Il
//      legame col glossario è il campo `glossario`, confrontato per UGUAGLIANZA con il termine in
//      grassetto della prima colonna di una tabella del glossario (scorciatoia 22: il legame è un
//      campo apposta, non un prefisso o una frase).
//   ② LE VETRINE. I punti dove il codice consegna i numeri a Nicola. Ognuna si ESEGUE: la rotta vera
//      /api/metriche del Pannello contro un database finto, le metriche della demo, e il documento
//      della cassa costruito dalla funzione pura del sensore (documentoCassa) con valori finti, senza
//      lanciare il sensore. I campi che escono davvero sono l'appiglio strutturale: un campo nuovo
//      aggiunto nel codice compare da solo nell'uscita, senza che nessuno lo dichiari (scorciatoia 1:
//      misura, non chiedere).
//   ③ IL CONFRONTO, in una funzione pura (`verificaGlossarioKpi` in cervello/glossario-kpi.mjs) che la
//      prova esegue su dati finti.
//
// Uscita: 0 = ogni KPI del registro ha la sua riga, e nessun numero esce fuori registro · 1 = no ·
// 2 = cieco (una vetrina non si è potuta eseguire, o registro e glossario non si leggono).
//
// ─────────────────────────────────────────────────────────────────────────────
// ⚠️ COSA NON PROVA, detto una volta qui e ripetuto nel registro
// ─────────────────────────────────────────────────────────────────────────────
// · Che la definizione nel glossario sia GIUSTA. Prova che la riga c'è e non è vuota. Se la formula
//   scritta lì e quella del codice divergono, lo vede una persona, non questo controllo.
// · Le vetrine che il registro non nomina. Il Pannello ha altre rotte di numeri (/api/metriche/funnel,
//   /trend, /retention, /negozi, /payout, /cassa, /unit, /acquisizione, le stelle polari) e il cervello
//   altri script: lì un KPI nuovo non lo vede nessuno. Il perimetro è scritto nel registro, col numero.
// · Le uscite chiuse sono le strade di node: fs, child_process, worker_threads, http, https, http2, net,
//   tls, dgram, dns, fetch, WebSocket e process.loadEnvFile. Un modulo nativo o process.binding le
//   aggirerebbero: il codice delle vetrine di oggi non ne usa, e il Pannello gira senza node_modules.
// · Un ramo nuovo della rotta acceso da una fonte che il database finto non conosce: quel campo non
//   esce nella prova. I rami di oggi sì, e un campo del registro che smette di uscire è rosso
//   («fantasma»), quindi il banco finto non può accecarsi in silenzio sui rami che conosce.
//
// 🟢 Sola lettura, e non per promessa: prima di eseguire una riga del codice che misura, il guardiano
// toglie dall'ambiente ogni variabile che non sia innocua e chiude le uscite (vedi «LE USCITE CHIUSE»
// qui sotto). Leggere un file .env, scrivere su disco, lanciare un programma e andare in rete danno
// un errore; il codice delle vetrine parla solo col fetch finto, che risponde a tre indirizzi finti.
// Nessun effetto all'import: parte solo dalla riga di comando.
//
// ─────────────────────────────────────────────────────────────────────────────
// IL RITORNO DEI CONTENUTI (AR-193, 29/11/2026)
// ─────────────────────────────────────────────────────────────────────────────
// Un numero può avere la sua definizione ed essere comunque vuoto, perché nessuno lo alimenta. Il
// caso misurato: cinque canali di pubblicazione (cervello/publishers/) e nessun risultato letto. Il
// KPI del reparto contenuti («post pubblicati / reach») ha la riga nel glossario, ma un post uscito
// non tornava mai indietro come dato. Per questo il guardiano legge anche il calendario editoriale:
// ogni voce «pubblicato» deve portare il riferimento del contenuto uscito (`riferimento`, l'id che il
// canale ha dato al post) e, passate 24 ore, almeno una lettura del risultato (`risultati`, righe
// con `letto_il`), e passati 7 giorni una lettura fatta dopo i 7 giorni. Se no, è rosso.
// Oggi nessuna voce è uscita davvero, quindi non c'è niente da leggere e il controllo tace: diventa
// rosso al primo contenuto che esce senza ritorno, non prima.
//
// ─────────────────────────────────────────────────────────────────────────────
// LA FONTE DEL DATO (AR-193 (a), 11/12/2026)
// ─────────────────────────────────────────────────────────────────────────────
// Il controllo verificava che ogni KPI AVESSE una definizione, non che qualcosa lo ALIMENTASSE: la
// macchina controllava la presenza dei numeri, non la loro alimentazione. Ora ogni KPI del registro
// porta il campo `fonte` — da dove arriva il dato: `{ tipo, dove }`, o un elenco di questi — e il
// guardiano lo legge. I tipi ammessi sono in TIPI_DI_FONTE. Una fonte che il guardiano può MISURARE
// (una tabella del marketplace o della memoria, PostHog) si confronta con quello che la vetrina del
// cruscotto legge davvero dal database finto: dichiarare una tabella che il codice non legge è rosso.
// Il debito ereditato: il 2026-12-11 nessuno dei 42 KPI aveva la fonte. Un rosso secco su 42 righe
// avrebbe tenuto il guardiano rosso a ogni giro per un debito che nessun lotto di codice può pagare
// da solo (la fonte giusta la conferma chi conosce il dato) — e un guardiano sempre rosso si spegne.
// Allora: i 42 sono un elenco fisso (KPI_SENZA_FONTE_EREDITATI) che può solo scendere. Un KPI NUOVO
// senza fonte è rosso subito; un KPI dell'elenco che riceve la fonte, o che esce dal registro, è
// rosso finché non lo si toglie dall'elenco: così il tetto scende e non risale.
//
// Uso:  node cervello/glossario-kpi-check.mjs          · rapporto leggibile
//       node cervello/glossario-kpi-check.mjs --json   · lo stesso, in JSON
// Per le prove: KPI_REGISTRO_FILE, GLOSSARIO_KPI_FILE, KPI_PANNELLO_SRC (una copia di pannello/src),
// CALENDARIO_EDITORIALE_FILE (un calendario finto).

import fs, { existsSync, readFileSync, realpathSync } from "node:fs";
import childProcess from "node:child_process";
import dgram from "node:dgram";
import dns from "node:dns";
import http from "node:http";
import http2 from "node:http2";
import https from "node:https";
import { syncBuiltinESMExports } from "node:module";
import net from "node:net";
import tls from "node:tls";
import workerThreads from "node:worker_threads";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { DOCUMENTI } from "./documenti-di-governo.mjs";
// La regola sta in un modulo puro: la prova la esegue su dati finti senza far partire questo file.
import { terminiDelGlossario, verificaGlossarioKpi } from "./glossario-kpi.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..");

// ═════════════════════════════════════════════════════════════════════════════
// LE USCITE CHIUSE — prima di eseguire una riga del codice che misura (collaudo del 15/11)
// ═════════════════════════════════════════════════════════════════════════════
// La prima versione LANCIAVA cervello/sensore-cassa.mjs con un ambiente finto, e prometteva «senza
// chiavi non scrive». Ma il sensore importava git-github.mjs, che appena caricato legge da solo
// cervello/vps/.env: sul server lì ci sono la chiave Stripe e quella del database. Così, a ogni giro,
// il guardiano riscriveva cassa-runway.json con la cassa finta (900 €, runway 1,8 mesi: col saldo
// Stripe vero a zero, «critico») e mandava una POST al database del Pannello, stampando ✅.
//
// La regola che ne esce: un guardiano MISURA e basta, e non perché promette di non avere effetti,
// ma perché non li PUÒ avere. Prima delle vetrine:
//   · toglie dall'ambiente ogni variabile che non sia innocua. Sul server il giro gira con le chiavi
//     nell'ambiente (systemd le legge dal .env), e il codice del Pannello legge process.env;
//   · chiude quattro uscite: leggere un file .env, scrivere su disco, lanciare un programma, andare
//     in rete. Chi ci prova riceve un errore; una vetrina che va in errore è cieca (esce 2), non verde.
// Il fetch finto del Pannello resta: risponde solo ai suoi tre indirizzi .invalid.

/** Le sole variabili d'ambiente che il guardiano tiene: nessuna è una chiave. */
const AMBIENTE_INNOCUO = /^(PATH|HOME|USER|LOGNAME|SHELL|TMPDIR|TMP|TEMP|TZ|LANG|LANGUAGE|LC_[A-Z_]+|TERM|NO_COLOR|FORCE_COLOR)$/;
/** Un file di chiavi: `.env`, `.env.local`, `cervello/vps/.env`… */
const FILE_DI_CHIAVI = /(^|[\\/])\.env(\.[^\\/]*)?$/;

/** Le funzioni che hanno un effetto fuori dal processo, per uscita. Ognuna, chiamata, dà un errore. */
const USCITE = [
  ["scrivere su disco", fs, ["writeFileSync", "writeFile", "appendFileSync", "appendFile", "mkdirSync", "mkdir", "mkdtempSync", "mkdtemp", "rmSync", "rm", "rmdirSync", "rmdir", "unlinkSync", "unlink", "renameSync", "rename", "copyFileSync", "copyFile", "cpSync", "cp", "symlinkSync", "symlink", "linkSync", "link", "truncateSync", "truncate", "chmodSync", "chmod", "chownSync", "chown", "utimesSync", "utimes", "createWriteStream"]],
  ["scrivere su disco", fs.promises, ["writeFile", "appendFile", "mkdir", "mkdtemp", "rm", "rmdir", "unlink", "rename", "copyFile", "cp", "symlink", "link", "truncate", "chmod", "chown", "utimes"]],
  ["lanciare un programma", childProcess, ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"]],
  ["lanciare un programma", workerThreads, ["Worker"]],
  ["andare in rete", http, ["request", "get"]],
  ["andare in rete", https, ["request", "get"]],
  ["andare in rete", http2, ["connect"]],
  ["andare in rete", net, ["connect", "createConnection"]],
  ["andare in rete", net.Socket.prototype, ["connect"]],
  ["andare in rete", tls, ["connect"]],
  ["andare in rete", dgram, ["createSocket"]],
  ["andare in rete", dns, ["lookup", "lookupService", "resolve", "resolve4", "resolve6", "resolveAny", "resolveCname", "resolveMx", "resolveNs", "resolveSrv", "resolveTxt", "reverse"]],
  ["andare in rete", dns.promises, ["lookup", "lookupService", "resolve", "resolve4", "resolve6", "resolveAny", "resolveCname", "resolveMx", "resolveNs", "resolveSrv", "resolveTxt", "reverse"]],
  // node legge un .env anche da solo, senza passare da fs: anche questa strada si chiude.
  ["leggere un file di chiavi", process, ["loadEnvFile"]],
];

/** Chiude le uscite per tutto il processo. Solo da main: importare questo file non tocca niente. */
function chiudiLeUscite() {
  for (const k of Object.keys(process.env)) if (!AMBIENTE_INNOCUO.test(k)) delete process.env[k];
  const rifiuto = (cosa, nome) =>
    function rifiutata() {
      throw new Error(`il guardiano del glossario non può ${cosa} (${nome}): misura e basta (AR-962)`);
    };
  for (const [cosa, modulo, nomi] of USCITE) for (const nome of nomi) if (typeof modulo[nome] === "function") modulo[nome] = rifiuto(cosa, nome);

  // Leggere si può, tranne i file di chiavi. Aprire un file si può, ma solo in lettura.
  const percorsoDi = (p) => (p instanceof URL ? fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : typeof p === "string" ? p : "");
  const leggeChiavi = (p) => FILE_DI_CHIAVI.test(percorsoDi(p));
  const { O_WRONLY, O_RDWR, O_CREAT, O_APPEND, O_TRUNC } = fs.constants;
  const scrive = (b) => (typeof b === "number" ? (b & (O_WRONLY | O_RDWR | O_CREAT | O_APPEND | O_TRUNC)) !== 0 : typeof b === "string" && /[wa+]/.test(b));
  const sorveglia = (modulo, nome, bandieraDi) => {
    const vera = modulo[nome];
    if (typeof vera !== "function") return;
    modulo[nome] = function (p, ...resto) {
      if (leggeChiavi(p)) throw new Error(`il guardiano del glossario non legge i file di chiavi (${percorsoDi(p)}): AR-962`);
      if (scrive(bandieraDi(resto))) return rifiuto("scrivere su disco", nome)();
      return vera.call(this, p, ...resto);
    };
  };
  const opzione = (k) => (resto) => (resto[0] && typeof resto[0] === "object" ? resto[0][k] : undefined);
  for (const m of [fs, fs.promises]) {
    sorveglia(m, "readFile", opzione("flag"));
    sorveglia(m, "open", (resto) => resto[0]);
  }
  sorveglia(fs, "readFileSync", opzione("flag"));
  sorveglia(fs, "openSync", (resto) => resto[0]);
  sorveglia(fs, "createReadStream", opzione("flags"));

  globalThis.fetch = rifiuto("andare in rete", "fetch"); // montaPannello lo sostituisce col fetch finto
  globalThis.WebSocket = rifiuto("andare in rete", "WebSocket");
  // Chi ha importato `{ writeFileSync } from "node:fs"` vede la versione chiusa anche lui.
  syncBuiltinESMExports();
}

// ═════════════════════════════════════════════════════════════════════════════
// LE MISURE — quello che tocca il disco e il codice vero. Parte solo dalla riga di comando.
// ═════════════════════════════════════════════════════════════════════════════

const HOST_MARKETPLACE = "https://marketplace.finto.invalid";
const HOST_MEMORIA = "https://memoria.finto.invalid";
const HOST_POSTHOG = "https://posthog.finto.invalid";

/**
 * Il database finto: poche righe, ma una per ogni ramo che la rotta conosce (ordini pagati,
 * consegnati, annullati, rimborsati, con payout; clienti con riordino e con invito; un carrello
 * perso e uno recuperato; un prodotto esaurito e uno mai venduto). Con tutte le fonti collegate,
 * ogni blocco della rotta scrive i suoi campi.
 */
function databaseFinto(adessoMs) {
  const ora = new Date(adessoMs).toISOString();
  const ieri = new Date(adessoMs - 86400000).toISOString();
  const ordine = (id, utente, prezzo, extra) => ({
    id, user_id: utente, seller_id: "n1", total_price: prezzo, payment_status: "PAID", delivery_status: "DELIVERED",
    created_at: ieri, delivered_at: ora, application_fee_cents: prezzo * 12, delivery_fee_cents: 200, payment_method: "card",
    seller_payout_cents: prezzo * 88, payout_status: "paid", payout_at: ora, refunded_amount_cents: 0, cash_collected_cents: 0, ...extra,
  });
  return {
    orders: [
      ordine("o1", "c1", 30),
      ordine("o2", "c1", 20, { created_at: ora, delivery_status: "PENDING", delivered_at: null, payout_status: null, payout_at: null, refunded_amount_cents: 500 }),
      ordine("o3", "c2", 15, { created_at: ora, delivery_status: "CANCELED", delivered_at: null, payout_status: "failed", payout_at: null }),
    ],
    profiles: [
      { id: "c1", role: "buyer", created_at: ora, store_name: null, referred_by: null },
      { id: "c2", role: "buyer", created_at: ora, store_name: null, referred_by: "c1" },
      { id: "n1", role: "seller", created_at: ora, store_name: "Bottega finta", referred_by: null },
    ],
    abandoned_carts: [
      { user_id: "c2", recovered: false, last_activity: ora, recovered_at: null },
      { user_id: "c1", recovered: true, last_activity: ora, recovered_at: ora },
    ],
    store_reviews: [{ store_id: "n1", rating: 5 }],
    products: [
      { id: "p1", name: "Pane", category_id: "k1", status: "active", stock: 0, price: 3 },
      { id: "p2", name: "Focaccia", category_id: "k1", status: "active", stock: 5, price: 4 },
    ],
    order_items: [{ order_id: "o1", product_id: "p1", quantity: 2 }],
    categories: [{ id: "k1", name: "Forno" }],
  };
}

/**
 * I valori finti da cui si costruisce il documento della cassa: banca 1000 €, payout dovuti 100 €,
 * burn 500 €/mese, Stripe senza chiave. Servono a far uscire numeri, non null.
 */
const CASSA_FINTA = () => ({ quando: "1970-01-01 00:00", stripe: { eur: null, nota: "il guardiano non legge Stripe" }, bancaEur: "1000", payoutDovutiEur: "100", burnRaw: "500", giriPrecedenti: 0, presa: null, adessoMs: Date.now() });

const IMPOSTAZIONI_FINTE = { cassa_attuale: "10000", burn_mensile: "2000", commissione: "12", costo_fisso: "1500", fee_consegna_cliente: "2", costo_consegna: "3" };

/** Le fonti che le vetrine hanno letto davvero dal fetch finto (AR-193): «tipo:dove». */
const FONTI_LETTE = new Set();

/** Il fetch finto: risponde solo ai tre indirizzi finti, e solo in lettura dove si legge. */
function fetchFinto(db, impostazioni) {
  return async (input, init = {}) => {
    const u = new URL(typeof input === "string" ? input : input?.url ?? String(input));
    const metodo = String(init.method || input?.method || "GET").toUpperCase();
    const json = (corpo, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json" } });
    if (u.origin === HOST_MARKETPLACE || u.origin === HOST_MEMORIA) {
      if (metodo !== "GET") return json({ message: "il guardiano legge soltanto" }, 405);
      const tabella = u.pathname.split("/").pop();
      FONTI_LETTE.add(`${u.origin === HOST_MEMORIA ? "supabase-memoria" : "supabase-marketplace"}:${tabella}`);
      if (u.origin === HOST_MEMORIA) {
        if (tabella !== "impostazioni") return json([]);
        const chiave = String(u.searchParams.get("chiave") || "").replace(/^eq\./, "");
        return json(Object.hasOwn(impostazioni, chiave) ? [{ valore: impostazioni[chiave] }] : []);
      }
      const colonne = String(u.searchParams.get("select") || "").split(",").filter(Boolean);
      return json((db[tabella] || []).map((r) => Object.fromEntries(colonne.map((c) => [c, r[c] ?? null]))));
    }
    if (u.origin === HOST_POSTHOG) {
      FONTI_LETTE.add("posthog");
      return json({ results: [[42]] });
    }
    throw new Error(`rete vietata nel guardiano del glossario: ${u.origin}`);
  };
}

/** Come le prove del Pannello: `@/` porta in pannello/src, e i due moduli di Next si sostituiscono. */
async function montaPannello(src) {
  const { registerHooks } = await import("node:module");
  if (typeof registerHooks !== "function") {
    throw new Error("questo node non ha module.registerHooks (serve il 22.15 o più nuovo): le vetrine del Pannello non si possono eseguire");
  }
  registerHooks({
    resolve(spec, ctx, next) {
      if (spec === "next/server") return { url: "data:text/javascript,export const NextResponse = { json: (o) => o };", shortCircuit: true };
      if (spec === "next/headers") return { url: "data:text/javascript,export const cookies = async () => ({ get: () => undefined });", shortCircuit: true };
      if (spec.startsWith("@/")) {
        const base = join(src, spec.slice(2));
        for (const e of [".ts", ".tsx", "/index.ts", ""]) if (existsSync(base + e)) return { url: pathToFileURL(base + e).href, shortCircuit: true };
      }
      try {
        return next(spec, ctx);
      } catch (e) {
        if (e?.code !== "ERR_MODULE_NOT_FOUND" && e?.code !== "ERR_UNSUPPORTED_DIR_IMPORT") throw e;
        for (const x of spec.startsWith(".") ? [".ts", ".tsx", "/index.ts"] : [".js", ".mjs"]) {
          try {
            return next(spec + x, ctx);
          } catch {}
        }
        throw e;
      }
    },
  });
  // Le env si leggono all'import dei moduli: vanno messe PRIMA. Indirizzi `.invalid`, che non
  // esistono per costruzione, e un fetch che li serve lui.
  process.env.MARKETPLACE_SUPABASE_URL = HOST_MARKETPLACE;
  process.env.MARKETPLACE_SUPABASE_KEY = "chiave-finta";
  process.env.SUPABASE_URL = HOST_MEMORIA;
  process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
  process.env.POSTHOG_HOST = HOST_POSTHOG;
  process.env.POSTHOG_PROJECT_ID = "1";
  process.env.POSTHOG_API_KEY = "chiave-finta";
  delete process.env.PANNELLO_DEMO;
  globalThis.fetch = fetchFinto(databaseFinto(Date.now()), IMPOSTAZIONI_FINTE);
}

/** Quello che arriverebbe a chi chiede: la risposta passa dal JSON, come quella vera. */
const comeJson = (o) => JSON.parse(JSON.stringify(o ?? null));

/**
 * Come si esegue ogni vetrina. La chiave è l'id della vetrina nel registro: una vetrina del registro
 * senza esecutore è cieca, non verde.
 */
const ESECUTORI = {
  async cruscotto({ src }) {
    const rotta = await import(pathToFileURL(join(src, "app/api/metriche/route.ts")).href);
    return comeJson(await rotta.GET());
  },
  async "cruscotto-demo"({ src }) {
    const demo = await import(pathToFileURL(join(src, "lib/demo.ts")).href);
    return comeJson(demo.metricheDemo());
  },
  async "cassa-runway"() {
    // Il documento che il sensore scriverebbe, dalla sua funzione pura. Il sensore NON si lancia: il
    // suo main legge le chiavi del server e, con le chiavi, scrive cassa-runway.json e manda un
    // segnale al database. L'uscita non passa dal JSON: un campo che vale undefined è un campo lo stesso.
    const { documentoCassa } = await import("./sensore-cassa.mjs");
    const { doc } = documentoCassa(CASSA_FINTA());
    return doc;
  },
};

const rel = (p) => relative(REPO, p).split(sep).join("/");

// ═════════════════════════════════════════════════════════════════════════════
// IL RITORNO DEI CONTENUTI (AR-193) — la regola, pura: chi chiama legge il calendario e passa le voci.
// ═════════════════════════════════════════════════════════════════════════════

/** Entro quante ore dall'uscita va letto il primo risultato, e dopo quante il secondo (7 giorni). */
export const ORE_PRIMA_LETTURA = 24;
export const ORE_SECONDA_LETTURA = 24 * 7;
const ORA_MS = 3_600_000;

/**
 * Le voci del calendario uscite davvero senza un ritorno. PURA.
 *
 * Per ogni voce con `stato: "pubblicato"`:
 *   · senza `riferimento` (l'id del contenuto uscito) il risultato non si potrà mai leggere → rosso;
 *   · passate le prime ore senza nessuna lettura in `risultati` → rosso;
 *   · passati i 7 giorni senza una lettura fatta dopo i 7 giorni → rosso.
 * Una data d'uscita che non si legge vale come «vecchia»: il dubbio non spegne il controllo.
 *
 * @returns {{pubblicate: number, problemi: Array<{tipo: string, id: string, canale: string, messaggio: string}>}}
 */
export function pubblicazioniSenzaRitorno({ voci = [], adessoMs = Date.now(), orePrima = ORE_PRIMA_LETTURA, oreSeconda = ORE_SECONDA_LETTURA } = {}) {
  const problemi = [];
  let pubblicate = 0;
  for (const v of Array.isArray(voci) ? voci : []) {
    if (!v || typeof v !== "object" || v.stato !== "pubblicato") continue;
    pubblicate++;
    const id = String(v.id ?? "").trim() || "(senza id)";
    const canale = String(v.canale ?? "").trim() || "(canale non scritto)";
    const no = (tipo, perche) => problemi.push({ tipo, id, canale, messaggio: `«${id}» è uscito su ${canale} ${perche}` });

    if (!String(v.riferimento ?? "").trim()) {
      no("senza-riferimento", "senza il riferimento del contenuto uscito: il suo risultato non si potrà mai leggere");
    }
    const uscitoMs = Date.parse(String(v.pubblicatoIl ?? ""));
    const oreDaUscita = Number.isFinite(uscitoMs) ? (adessoMs - uscitoMs) / ORA_MS : Infinity;
    const quando = Number.isFinite(uscitoMs) ? `${Math.floor(oreDaUscita)} ore fa` : "in una data che non si legge";
    const letture = (Array.isArray(v.risultati) ? v.risultati : []).map((r) => Date.parse(String(r?.letto_il ?? ""))).filter(Number.isFinite);
    if (oreDaUscita >= orePrima && letture.length === 0) {
      no("mai-letto", `${quando}, e il suo risultato non è mai stato letto: la prima lettura va fatta entro ${orePrima} ore`);
    } else if (oreDaUscita >= oreSeconda && !letture.some((l) => l - uscitoMs >= oreSeconda * ORA_MS)) {
      no("mai-letto", `${quando}, e manca la lettura del risultato dopo ${oreSeconda / 24} giorni`);
    }
  }
  return { pubblicate, problemi };
}

// ═════════════════════════════════════════════════════════════════════════════
// LA FONTE DEL DATO (AR-193 (a)) — la regola, pura.
// ═════════════════════════════════════════════════════════════════════════════

/** I tipi di fonte che il guardiano sa leggere, e cosa vuole in `dove`. */
export const TIPI_DI_FONTE = Object.freeze({
  "supabase-marketplace": "una tabella del database del marketplace (dove = la tabella, es. orders)",
  "supabase-memoria": "una tabella della memoria del Pannello (dove = la tabella, es. impostazioni)",
  posthog: "le visite misurate da PostHog (dove = l'evento, es. $pageview)",
  stripe: "un dato letto da Stripe (dove = l'oggetto, es. balance)",
  dichiarazione: "un valore scritto a mano da Nicola (dove = la variabile o l'impostazione, es. CASSA_BANCA_EUR)",
  derivato: "calcolato da altri KPI del registro (dove = i loro id, separati da virgola)",
  "calendario-editoriale": "un campo del calendario editoriale (dove = il campo, es. risultati)",
  "metriche-canale": "le metriche lette da un canale social dopo la pubblicazione (dove = il canale)",
});

/** Le fonti che il guardiano può confrontare con le letture vere della vetrina del cruscotto. */
const CHIAVE_MISURABILE = {
  "supabase-marketplace": (dove) => `supabase-marketplace:${dove}`,
  "supabase-memoria": (dove) => `supabase-memoria:${dove}`,
  posthog: () => "posthog",
};

/**
 * Il debito ereditato: i KPI che il 2026-12-11 erano nel registro senza fonte. L'elenco SCENDE e non
 * risale: un id si toglie quando il KPI riceve la sua fonte o esce dal registro (il guardiano lo
 * pretende), e non se ne aggiungono — un KPI nuovo nasce con la fonte.
 */
export const KPI_SENZA_FONTE_EREDITATI = Object.freeze([
  "ordini", "incasso", "scontrino-medio", "nuovi-clienti", "clienti-totali", "clienti-attivi",
  "clienti-dormienti", "carrelli", "carrelli-finestra", "carrelli-recuperati", "negozi", "nuovi-negozi",
  "consegne-in-corso", "consegne-completate", "tempo-consegna", "problemi", "ordini-annullati",
  "recensione-media", "recensioni-totali", "visite", "conversione", "tasso-riordino", "ltv",
  "ordini-per-cliente", "giorni-secondo-ordine", "clienti-paganti", "salute-negozi", "catalogo",
  "payout-negozi", "rimborsi", "nuovi-clienti-acquisizione", "referral", "ricavo-commissioni",
  "margine-per-ordine", "picco-ordini", "cassa-pannello", "burn-pannello", "runway-pannello", "break-even",
  "cassa-disponibile-sensore", "burn-sensore", "runway-sensore"
]);

/**
 * Ogni KPI del registro ha una fonte del dato leggibile? PURA.
 *   · senza `fonte`: se è nel debito ereditato conta nel debito, se no è rosso («senza-fonte»);
 *   · `fonte` che non si legge (tipo sconosciuto, `dove` vuoto, un derivato che rinvia a un KPI che
 *     non c'è) → rosso («fonte-illeggibile»), anche se ereditato: una fonte finta è peggio di nessuna;
 *   · una fonte misurabile che la vetrina del cruscotto non ha letto → rosso («fonte-mai-letta»).
 *     Il confronto si fa solo se `fontiLette` c'è (la vetrina è stata eseguita);
 *   · un id del debito che ha la fonte, o che non è più nel registro → rosso («tetto-da-abbassare»).
 * @returns {{problemi: Array<{tipo: string, kpi: string, messaggio: string}>, debito: string[], tetto: number}}
 */
export function fontiDeiKpi({ registro, fontiLette = null, ereditati = KPI_SENZA_FONTE_EREDITATI } = {}) {
  const problemi = [];
  const debito = [];
  const kpi = Array.isArray(registro?.kpi) ? registro.kpi : [];
  const ids = new Set(kpi.map((k) => String(k?.id ?? "")));
  const eredi = new Set(ereditati);
  const lette = fontiLette ? new Set(fontiLette) : null;
  const no = (tipo, id, messaggio) => problemi.push({ tipo, kpi: id, messaggio });
  for (const k of kpi) {
    const id = String(k?.id ?? "").trim() || "(senza id)";
    const f = k?.fonte;
    if (f === undefined || f === null || f === "" || (Array.isArray(f) && f.length === 0)) {
      if (eredi.has(id)) debito.push(id);
      else no("senza-fonte", id, `il KPI «${id}» non dice da dove arriva il suo dato (campo \`fonte\`): un numero senza alimentazione è un numero di facciata`);
      continue;
    }
    const fonti = Array.isArray(f) ? f : [f];
    let leggibile = true;
    for (const x of fonti) {
      const tipo = String(x?.tipo ?? "").trim();
      const dove = String(x?.dove ?? "").trim();
      if (!Object.hasOwn(TIPI_DI_FONTE, tipo) || !dove) {
        leggibile = false;
        no("fonte-illeggibile", id, `la fonte del KPI «${id}» non si legge (${JSON.stringify(x)}): vuole { tipo, dove }, con tipo fra ${Object.keys(TIPI_DI_FONTE).join(", ")}`);
        continue;
      }
      if (tipo === "derivato") {
        const fuori = dove.split(",").map((s) => s.trim()).filter((s) => s && !ids.has(s));
        if (fuori.length || !dove.split(",").some((s) => s.trim())) {
          leggibile = false;
          no("fonte-illeggibile", id, `il KPI «${id}» si dice calcolato da KPI che il registro non ha: ${fuori.join(", ") || "(nessuno)"}`);
        }
        continue;
      }
      const misura = CHIAVE_MISURABILE[tipo];
      if (misura && lette && (k.esposizioni || []).includes("cruscotto") && !lette.has(misura(dove))) {
        no("fonte-mai-letta", id, `il KPI «${id}» dichiara come fonte ${tipo} «${dove}», ma la vetrina del cruscotto non l'ha mai letta: la dichiarazione non corrisponde al codice`);
      }
    }
    if (leggibile && eredi.has(id)) {
      no("tetto-da-abbassare", id, `il KPI «${id}» ha adesso la sua fonte: toglilo da KPI_SENZA_FONTE_EREDITATI in cervello/glossario-kpi-check.mjs, così il debito scende e non può risalire`);
    }
  }
  for (const id of eredi) {
    if (!ids.has(id)) no("tetto-da-abbassare", id, `il KPI «${id}» non è più nel registro: toglilo da KPI_SENZA_FONTE_EREDITATI, o un KPI nuovo con quel nome nascerebbe senza fonte senza che nessuno lo veda`);
  }
  return { problemi, debito, tetto: eredi.size };
}

/** Il calendario editoriale letto dal disco, giudicato con la regola qui sopra. Un calendario che non si legge è cieco. */
function misuraRitorno(fileCalendario, adessoMs) {
  let dati;
  try {
    dati = JSON.parse(readFileSync(fileCalendario, "utf8"));
  } catch (e) {
    return { ok: false, perche: `il calendario editoriale non si legge (${rel(fileCalendario)}): ${e?.message || e}` };
  }
  if (!dati || !Array.isArray(dati.voci)) return { ok: false, perche: `il calendario editoriale (${rel(fileCalendario)}) non ha l'elenco «voci»: non so cosa è uscito` };
  return { ok: true, ...pubblicazioniSenzaRitorno({ voci: dati.voci, adessoMs }) };
}

/** Il percorso di un modulo del registro: quelli del Pannello seguono la copia, se c'è. */
function percorsoModulo(file, src) {
  const f = String(file).replace(/^\.\//, "");
  return f.startsWith("pannello/src/") ? join(src, f.slice("pannello/src/".length)) : join(REPO, f);
}

async function misura({ registro, src }) {
  const esposti = {};
  let pannelloPronto = null;
  const pannello = async () => {
    if (pannelloPronto === null) {
      try {
        await montaPannello(src);
        pannelloPronto = { ok: true };
      } catch (e) {
        pannelloPronto = { ok: false, perche: e?.message || String(e) };
      }
    }
    return pannelloPronto;
  };
  await pannello(); // prima di ogni import: le env si leggono al caricamento dei moduli

  for (const e of registro.esposizioni || []) {
    const esegui = ESECUTORI[e?.id];
    if (!esegui) {
      esposti[e?.id] = { ok: false, perche: "il guardiano non sa come eseguire questa vetrina: aggiungi il suo esecutore" };
      continue;
    }
    const p = await pannello();
    if (!p.ok && e.id !== "cassa-runway") {
      esposti[e.id] = { ok: false, perche: p.perche };
      continue;
    }
    try {
      const uscita = await esegui({ src });
      esposti[e.id] = uscita && typeof uscita === "object" && !Array.isArray(uscita) ? { ok: true, campi: uscita } : { ok: false, perche: "l'uscita non è un oggetto" };
    } catch (err) {
      esposti[e.id] = { ok: false, perche: `eseguita, ma è andata in errore: ${err?.message || err}` };
    }
  }

  const puntatori = {};
  const moduli = new Map();
  for (const k of registro.kpi || []) {
    if (!k?.file || !k?.funzione) continue;
    const chiave = `${k.file}#${k.funzione}`;
    if (puntatori[chiave]) continue;
    const percorso = percorsoModulo(k.file, src);
    if (!existsSync(percorso)) {
      puntatori[chiave] = { ok: true, esiste: false };
      continue;
    }
    if (/\.tsx?$/.test(percorso) && !(await pannello()).ok) {
      puntatori[chiave] = { ok: false, perche: (await pannello()).perche };
      continue;
    }
    try {
      if (!moduli.has(percorso)) moduli.set(percorso, await import(pathToFileURL(percorso).href));
      puntatori[chiave] = { ok: true, esiste: typeof moduli.get(percorso)[k.funzione] === "function" };
    } catch (err) {
      puntatori[chiave] = { ok: false, perche: `${k.file} non si importa: ${err?.message || err}` };
    }
  }
  return { esposti, puntatori };
}

function stampa(r, file) {
  const testa =
    r.esito === 0 ? "✅ GLOSSARIO DEI KPI: ogni KPI del registro ha la sua riga, nessun numero esce fuori registro, e nessun contenuto è uscito senza ritorno"
    : r.esito === 1 ? `🔴 GLOSSARIO DEI KPI: ${r.problemi.length} problem${r.problemi.length === 1 ? "a" : "i"}`
    : "⚪ GLOSSARIO DEI KPI: cieco — non ho potuto misurare tutto, e questo NON è un verde";
  console.log(testa);
  const uscite = r.conti.pubblicazioni == null ? "" : ` · ${r.conti.pubblicazioni} contenuti usciti dal calendario`;
  console.log(`   registro ${file.registro} · glossario ${file.glossario} · ${r.conti.kpi} KPI · ${r.conti.vetrine_misurate} vetrine su ${r.conti.vetrine} · ${r.conti.campi_esposti} campi consegnati · ${r.conti.termini_glossario} righe nel glossario${uscite}`);
  if (r.conti.tetto_senza_fonte != null) {
    console.log(`   fonte del dato (AR-193): ${r.conti.kpi_senza_fonte} KPI su ${r.conti.kpi} senza fonte — debito ereditato, tetto ${r.conti.tetto_senza_fonte}: scende e non risale, e un KPI nuovo nasce con la fonte`);
  }
  for (const p of r.problemi) console.log(`   🔴 [${p.tipo}] ${p.messaggio}`);
  // Lo stesso perché in più punti si dice una volta. Da cieco, col Pannello che non si monta, erano 43
  // righe e 40 dicevano la stessa cosa: nel log del giro le ultime coprivano il verdetto.
  const perPerche = new Map();
  for (const c of r.ciechi) perPerche.set(c.perche, [...(perPerche.get(c.perche) || []), c.dove]);
  for (const [perche, dove] of perPerche) {
    const dove3 = dove.length === 1 ? dove[0] : `${dove.length} punti (${dove.slice(0, 3).join(", ")}${dove.length > 3 ? ` e altri ${dove.length - 3}` : ""})`;
    console.log(`   ⚪ ${dove3}: ${perche}`);
  }
  if (r.esito === 1 && r.problemi.some((p) => p.tipo !== "senza-ritorno")) {
    console.log("   Cosa fare: ogni numero che esce va nel registro (cervello/kpi-registro.json) con la sua riga nel glossario;");
    console.log("   la riga nuova del glossario la conferma Nicola. Un campo che non è un numero va fra i non_kpi, col perché.");
  }
  if (r.problemi.some((p) => ["senza-fonte", "fonte-illeggibile", "fonte-mai-letta", "tetto-da-abbassare"].includes(p.tipo))) {
    console.log("   Cosa fare per la fonte del dato: nel registro ogni KPI vuole `fonte: { tipo, dove }` (i tipi sono in TIPI_DI_FONTE);");
    console.log("   quando un KPI del debito riceve la fonte, il suo id esce da KPI_SENZA_FONTE_EREDITATI nello stesso lavoro.");
  }
  if (r.problemi.some((p) => p.tipo === "senza-ritorno")) {
    console.log("   Cosa fare per i contenuti usciti: la voce del calendario vuole il suo `riferimento` e le letture del risultato in `risultati` (AR-193).");
  }
}

async function main() {
  const JSON_MODE = process.argv.includes("--json");
  const fileRegistro = process.env.KPI_REGISTRO_FILE || join(QUI, "kpi-registro.json");
  const voce = DOCUMENTI.find((d) => d.id === "glossario-kpi");
  const fileGlossario = process.env.GLOSSARIO_KPI_FILE || join(REPO, voce?.documento || "MyCity-Vault/07-Agenti/GLOSSARIO-KPI.md");
  const src = process.env.KPI_PANNELLO_SRC || join(REPO, "pannello/src");
  const fileCalendario = process.env.CALENDARIO_EDITORIALE_FILE || join(QUI, "calendario-editoriale.json");
  const file = { registro: rel(fileRegistro), glossario: rel(fileGlossario), pannello: rel(src), calendario: rel(fileCalendario) };
  // Lette le tre porte delle prove, l'ambiente si svuota e le uscite si chiudono: da qui in poi gira
  // anche codice che non è di questo file.
  chiudiLeUscite();

  const cieco = (perche) => {
    const r = { esito: 2, problemi: [], ciechi: [{ dove: "ingresso", perche }], conti: { kpi: 0, vetrine: 0, vetrine_misurate: 0, campi_esposti: 0, termini_glossario: 0 } };
    if (JSON_MODE) console.log(JSON.stringify({ ...r, ...file }, null, 2));
    else stampa(r, file);
    process.exit(2);
  };

  let registro;
  try {
    registro = JSON.parse(readFileSync(fileRegistro, "utf8"));
  } catch (e) {
    return cieco(`il registro dei KPI non si legge (${file.registro}): ${e?.message || e}`);
  }
  let testoGlossario;
  try {
    testoGlossario = readFileSync(fileGlossario, "utf8");
  } catch (e) {
    return cieco(`il glossario non si legge (${file.glossario}): ${e?.message || e}`);
  }

  const { esposti, puntatori } = await misura({ registro, src });
  const r = verificaGlossarioKpi({ registro, termini: terminiDelGlossario(testoGlossario), esposti, puntatori, vetrineNote: Object.keys(ESECUTORI) });

  // AR-193 (a): ogni KPI dice da dove arriva il suo dato, e le fonti misurabili si confrontano con
  // quello che la vetrina del cruscotto ha letto davvero.
  const fonti = fontiDeiKpi({ registro, fontiLette: esposti.cruscotto?.ok ? [...FONTI_LETTE] : null });
  for (const p of fonti.problemi) r.problemi.push(p);
  r.conti.kpi_senza_fonte = fonti.debito.length;
  r.conti.tetto_senza_fonte = fonti.tetto;
  r.fonti = { debito: fonti.debito, tetto: fonti.tetto };

  // AR-193: un contenuto uscito senza ritorno è un KPI che nessuno alimenta.
  const ritorno = misuraRitorno(fileCalendario, Date.now());
  if (ritorno.ok) {
    for (const p of ritorno.problemi) r.problemi.push({ tipo: "senza-ritorno", messaggio: p.messaggio, voce: p.id, canale: p.canale, motivo: p.tipo });
    r.conti.pubblicazioni = ritorno.pubblicate;
  } else {
    r.ciechi.push({ dove: "calendario editoriale", perche: ritorno.perche });
    r.conti.pubblicazioni = null;
  }
  r.esito = r.problemi.length ? 1 : r.ciechi.length ? 2 : 0;

  if (JSON_MODE) {
    const campi = Object.fromEntries(Object.entries(esposti).map(([id, m]) => [id, m.ok ? Object.keys(m.campi) : null]));
    console.log(JSON.stringify({ ...r, ...file, campi_consegnati: campi }, null, 2));
  } else {
    stampa(r, file);
  }
  process.exit(r.esito);
}

// Importarlo non deve farlo girare (AR-445), anche lanciato da un collegamento simbolico (AR-965).
function lanciatoDallaRigaDiComando() {
  const arg = process.argv[1];
  if (!arg) return false;
  try {
    return realpathSync(arg) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return import.meta.url === pathToFileURL(arg).href;
  }
}
if (lanciatoDallaRigaDiComando()) {
  // Un errore che nessuno ha previsto è uno strumento rotto, non un KPI senza definizione: esce 2
  // (cieco), non l'1 che node darebbe da solo. Il giro sul 2 dice «ripara lo strumento» (AR-322);
  // sull'1 direbbe al motore una cosa falsa sul contenuto.
  const cieco = (e) => {
    console.error(`⚪ GLOSSARIO DEI KPI: errore imprevisto, quindi cieco e non rosso (AR-322): ${e?.message || e}`);
    process.exit(2);
  };
  process.on("unhandledRejection", cieco);
  main().catch(cieco);
}
