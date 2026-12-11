#!/usr/bin/env node
// LE PORTE DA CUI N8N FA DA OROLOGIO ALL'UFFICIO, MONTATE DAVVERO (collaudo del 10/12/2026).
//
// Il server dell'AD è spento dal 24/11. I flussi n8n chiamano tre rotte del Pannello:
//   POST /api/ufficio/turno   → una volta a settimana scrive UN compito per l'AD: il turno dei senior (28b);
//   POST /api/ufficio/orfani  → ogni 15 minuti chiude in «errore» i compiti dell'ufficio rimasti senza risposta (28b);
//   POST /api/ufficio/sveglia → ogni 15 minuti (28c) e quando un segnale scatta (21) sveglia i senior con un lavoro vero.
// Sono senza login (n8n non è un browser) e le difende il segreto dei compiti. La lettura della sveglia per la pagina,
// GET /api/ufficio/sveglie, invece chiede il login.
//
// Perché questa prova esiste. Il primo collaudo le aveva provate solo leggendone il testo, e otto difetti
// rimessi a mano passavano verdi: la porta senza il rifiuto, il segreto letto dalla variabile sbagliata,
// la coda illeggibile che faceva partire il turno lo stesso, la prova che scriveva davvero, la soglia dell'ora
// cambiata, la scrittura che ignorava l'ultimo cambio della riga. Qui le rotte VERE girano con il vero
// `store.ts`, un database finto che capisce i filtri dell'indirizzo come Supabase, e un n8n finto.
//
// Si esegue con: node cervello/test/porte-n8n-dell-ufficio.test.mjs
// Serve `npm --prefix pannello ci` (le rotte importano `next`): il cancello e test-cervello lo fanno prima.

import { registerHooks } from "node:module";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { after, mock, test } from "node:test";
import assert from "node:assert/strict";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");
const SRC = join(REPO, "pannello/src");

// Il caricatore: le due regole del bundler di Next (l'alias `@/` e le estensioni sottintese), e il JSON della
// squadra importato come lo importa Next. Come in c1-atto-una-volta-sola.
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith("@/")) {
      const base = join(SRC, spec.slice(2));
      for (const e of [".ts", ".tsx", "/index.ts", ""]) {
        const p = base + e;
        if (!existsSync(p)) continue;
        const url = pathToFileURL(p).href;
        if (p.endsWith(".json")) return { url, format: "json", importAttributes: { type: "json" }, shortCircuit: true };
        return { url, shortCircuit: true };
      }
    }
    try {
      return next(spec, ctx);
    } catch (errore) {
      const code = errore?.code;
      if (code !== "ERR_MODULE_NOT_FOUND" && code !== "ERR_UNSUPPORTED_DIR_IMPORT") throw errore;
      const codini = spec.startsWith(".") ? [".ts", ".tsx", "/index.ts"] : [".js", ".mjs"];
      for (const x of codini) {
        try {
          return next(spec + x, ctx);
        } catch {
          /* provo il prossimo */
        }
      }
      throw errore;
    }
  },
});

const SEGRETO = "s".repeat(40);
// L'ambiente si imposta PRIMA di importare: store.ts legge indirizzo e chiave quando si carica.
process.env.SUPABASE_URL = "https://memoria.finta.test";
process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
process.env.N8N_COMPITI_URL = "https://n8n.finto.test/webhook/mycity-compito-ufficio";
process.env.N8N_COMPITI_SEGRETO = SEGRETO;

// ── Il database finto: una tabella `lavori` in memoria che capisce i filtri di Supabase ─────────────────────────────
let righe = [];
let chiamate = [];
let n8n = { status: 200, corpo: { ok: true }, lancia: null };
let dbGiu = false;
let primaDellaScrittura = null;

const comeLike = (modello, s) =>
  new RegExp("^" + modello.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$", "s").test(s);

/** Una condizione «colonna.operatore.valore» su una riga, come la legge PostgREST dentro and/or. */
function vale(x, cond) {
  const [col, op, ...resto] = cond.split(".");
  const val = resto.join(".");
  if (op === "eq") return String(x[col]) === val;
  if (op === "neq") return String(x[col]) !== val;
  if (op === "like") return comeLike(val, String(x[col] ?? ""));
  throw new Error(`condizione che il finto non conosce: ${cond}`);
}

function filtra(params) {
  let r = righe.slice();
  for (const [k, v] of params) {
    // «or» (le righe dei compiti con PRESO/CHIUSO/TROVATO, lette dalla caccia) non restringe: il finto dà tutte le
    // righe, e la caccia le rilegge una per una. Un di più non cambia niente: un di meno nasconderebbe un lavoro affidato.
    if (["select", "order", "limit", "or"].includes(k)) continue;
    // «not.and=(a,b)»: fuori le righe per cui valgono tutte e due (terzo collaudo, m-C: le sveglie in errore).
    if (k === "not.and") {
      const condizioni = v.replace(/^\(|\)$/g, "").split(",");
      r = r.filter((x) => !condizioni.every((c) => vale(x, c)));
      continue;
    }
    const punto = v.indexOf(".");
    const op = v.slice(0, punto);
    const val = v.slice(punto + 1);
    if (op === "eq") r = r.filter((x) => String(x[k]) === val);
    else if (op === "in") {
      const ammessi = val.replace(/^\(|\)$/g, "").split(",");
      r = r.filter((x) => ammessi.includes(x[k]));
    } else if (op === "like") r = r.filter((x) => comeLike(val, String(x[k] ?? "")));
    else if (op === "not") {
      // «not.like.…» (le tracce della prova fuori dalle ultime mosse dell'Ufficio, 11/12/2026)
      const [op2, ...resto] = val.split(".");
      if (op2 !== "like") throw new Error(`filtro che il finto non conosce: ${k}=${v}`);
      r = r.filter((x) => !comeLike(resto.join("."), String(x[k] ?? "")));
    } else if (op === "lt") r = r.filter((x) => Date.parse(x[k]) < Date.parse(val));
    else if (op === "gte") r = r.filter((x) => Date.parse(x[k]) >= Date.parse(val));
    else throw new Error(`filtro che il finto non conosce: ${k}=${v}`);
  }
  const ordine = params.get("order");
  if (ordine) {
    const [c, verso] = ordine.split(".");
    r.sort((a, b) => (a[c] < b[c] ? -1 : a[c] > b[c] ? 1 : 0) * (verso === "desc" ? -1 : 1));
  }
  const limite = params.get("limit");
  return limite ? r.slice(0, Number(limite)) : r;
}

// Una lettura dà le colonne chieste e basta, come il PostgREST vero: una lettura «a dieta» senza `richiesta` non
// riconosce né il turno né i compiti dell'ufficio, e la prova deve vederlo (collaudo del 10/12, minore 1).
function soloColonne(params, r) {
  const sel = params.get("select");
  if (!sel || sel === "*") return r;
  const colonne = sel.split(",");
  return r.map((x) => Object.fromEntries(colonne.map((c) => [c, x[c] ?? null])));
}

const risposta = (status, j) => new Response(JSON.stringify(j), { status, headers: { "content-type": "application/json" } });

globalThis.fetch = async (indirizzo, opts = {}) => {
  const u = new URL(String(indirizzo));
  const metodo = (opts.method || "GET").toUpperCase();
  const corpo = opts.body ? JSON.parse(String(opts.body)) : null;
  chiamate.push({ host: u.hostname, metodo, url: String(indirizzo), corpo, header: opts.headers ?? {} });
  if (u.hostname === "n8n.finto.test") {
    if (n8n.lancia) throw new Error(n8n.lancia);
    return risposta(n8n.status, n8n.corpo);
  }
  if (dbGiu) return risposta(500, { message: "il database è giù" });
  if (metodo === "GET") {
    // «Prefer: count=exact» (i conti dell'Ufficio): il totale senza il limite va nell'intestazione content-range.
    if (String(opts.headers?.Prefer ?? "") === "count=exact") {
      const senza = new URLSearchParams(u.searchParams);
      senza.delete("limit");
      const tutte = filtra(senza);
      return new Response(JSON.stringify(soloColonne(u.searchParams, tutte.slice(0, 1))), { status: 200, headers: { "content-type": "application/json", "content-range": `0-0/${tutte.length}` } });
    }
    return risposta(200, soloColonne(u.searchParams, filtra(u.searchParams)));
  }
  if (metodo === "POST") {
    const ora = new Date().toISOString();
    const riga = { id: randomUUID(), created_at: ora, updated_at: ora, risultato: null, ...corpo };
    righe.push(riga);
    return risposta(201, [riga]);
  }
  if (metodo === "PATCH") {
    if (primaDellaScrittura) {
      const f = primaDellaScrittura;
      primaDellaScrittura = null;
      f();
    }
    const toccate = filtra(u.searchParams);
    for (const x of toccate) Object.assign(x, corpo);
    return risposta(200, toccate);
  }
  throw new Error(`metodo che il finto non conosce: ${metodo}`);
};

const { NextRequest } = await import(pathToFileURL(join(REPO, "pannello/node_modules/next/server.js")).href);
const turno = await import(join(SRC, "app/api/ufficio/turno/route.ts"));
const orfaniRotta = await import(join(SRC, "app/api/ufficio/orfani/route.ts"));
const { preparaTurno, MINUTI_ORFANO, INIZIO_MOTIVO_ORFANO } = await import(join(SRC, "lib/ufficio/turno.ts"));
const svegliaRotta = await import(join(SRC, "app/api/ufficio/sveglia/route.ts"));
const sveglieRotta = await import(join(SRC, "app/api/ufficio/sveglie/route.ts"));
const ufficioRotta = await import(join(SRC, "app/api/ufficio/route.ts"));
const { AVVISO, INIZIO_NON_PARTITA, LIMITE_RIGHE, MARCA_PROVA, MOTIVO, TESTA_SVEGLIA, eSveglia, eTracciaProva, leggiChiavi, chiaveSegnale } = await import(join(SRC, "lib/ufficio/sveglia.ts"));
const { COOKIE_ACCESSO, creaSessione } = await import(join(SRC, "lib/accesso.ts"));
const { rigaTrovato } = await import(join(SRC, "lib/ufficio/caccia.ts"));

function da_capo() {
  righe = [];
  chiamate = [];
  n8n = { status: 200, corpo: { ok: true }, lancia: null };
  dbGiu = false;
  primaDellaScrittura = null;
  process.env.N8N_COMPITI_SEGRETO = SEGRETO;
  delete process.env.PANNELLO_TOKEN;
}

async function chiama(rotta, percorso, corpo, header = { "x-mycity-segreto": SEGRETO }) {
  const req = new NextRequest(`https://pannello.finto.test${percorso}`, {
    method: "POST",
    headers: header,
    body: corpo === undefined ? undefined : typeof corpo === "string" ? corpo : JSON.stringify(corpo),
  });
  const res = await rotta.POST(req);
  return { status: res.status, j: await res.json() };
}
const alTurno = (corpo, header) => chiama(turno, "/api/ufficio/turno", corpo, header);
const agliOrfani = (corpo, header) => chiama(orfaniRotta, "/api/ufficio/orfani", corpo, header);
const allaSveglia = (corpo, header) => chiama(svegliaRotta, "/api/ufficio/sveglia", corpo, header);
const scritture = () => chiamate.filter((c) => c.host !== "n8n.finto.test" && c.metodo !== "GET");
/** Le scritture della prova: solo righe nate già chiuse con la testa della traccia (terzo collaudo, G1 della lente B). */
const soloTracce = () => scritture().every((c) => c.metodo === "POST" && c.corpo?.stato === "annullato" && eTracciaProva(c.corpo?.richiesta));
const versoN8n = () => chiamate.filter((c) => c.host === "n8n.finto.test");

const MIN = 60_000;
const fa = (minuti) => new Date(Date.now() - minuti * MIN).toISOString();
const compitoUfficio = (chi = "seo") =>
  `[ufficio] Compito di Nicola per «${chi}» · dato dall'ufficio del Pannello il 10/12/2026 alle 06:00.\n\nIl compito:\nfai x`;
const riga = (o) => ({ id: randomUUID(), created_at: fa(300), updated_at: fa(300), stato: "in_corso", richiesta: compitoUfficio(), risultato: null, ...o });

// ── Le porte chiuse: senza il segreto giusto, nessuno tocca la coda ──────────────────────────────────────────────────
for (const [nome, chiamaLa] of [
  ["il turno", alTurno],
  ["gli orfani", agliOrfani],
  ["la sveglia", allaSveglia],
]) {
  test(`${nome}: senza il segreto giusto risponde 401 e non tocca né la coda né n8n`, async () => {
    da_capo();
    righe = [riga({ updated_at: fa(200) })];
    process.env.PANNELLO_TOKEN = "p".repeat(40);
    const casi = [
      {},
      { "x-mycity-segreto": "t".repeat(40) },
      { authorization: `Bearer ${SEGRETO}` },
      { "x-mycity-token": SEGRETO },
      // la chiave delle altre rotte del Pannello non apre queste porte
      { "x-mycity-segreto": "p".repeat(40) },
    ];
    for (const header of casi) {
      const r = await chiamaLa({ prova: false }, header);
      assert.equal(r.status, 401, `con ${JSON.stringify(Object.keys(header))} doveva rifiutare`);
      assert.equal(r.j.ok, false);
    }
    assert.equal(chiamate.length, 0, "il rifiuto arriva prima di leggere o scrivere qualcosa");
    assert.equal(righe[0].stato, "in_corso");
  });

  test(`${nome}: senza segreto configurato la porta non esiste (503), anche se chi chiama ne porta uno`, async () => {
    da_capo();
    process.env.N8N_COMPITI_SEGRETO = "";
    const r = await chiamaLa({ prova: false }, { "x-mycity-segreto": "" });
    assert.equal(r.status, 503);
    process.env.N8N_COMPITI_SEGRETO = "corto";
    assert.equal((await chiamaLa({ prova: false }, { "x-mycity-segreto": "corto" })).status, 503);
    assert.equal(chiamate.length, 0);
  });
}

// ── Il turno ──────────────────────────────────────────────────────────────────────────────────────────────────────────
test("il turno in prova (corpo vuoto, prova vera, o «false» scritto come testo) non scrive e non chiama n8n", async () => {
  for (const corpo of [undefined, "", {}, { prova: true }, { prova: "false" }, { quanti: 2 }]) {
    da_capo();
    const r = await alTurno(corpo);
    assert.equal(r.status, 200, JSON.stringify(corpo));
    assert.equal(r.j.prova, true, `corpo ${JSON.stringify(corpo)}: doveva restare una prova`);
    assert.match(r.j.richiesta, /^\[ufficio\] Compito di Nicola per «AD» · turno dei senior partito da solo da n8n /);
    assert.equal(scritture().length, 0, "in prova non si scrive nella coda");
    assert.equal(versoN8n().length, 0, "in prova n8n non riceve niente");
    assert.equal(righe.length, 0);
  }
});

test("il turno vero scrive UN compito per l'AD, lo manda a n8n con la fonte «turno» e lo segna in corso", async () => {
  da_capo();
  const r = await alTurno({ prova: false, quanti: 3, convoca: "seo" });
  assert.equal(r.status, 200);
  assert.equal(r.j.via, "ad");
  assert.equal(righe.length, 1, "un turno, una riga");
  const [scritta] = righe;
  assert.equal(r.j.id, scritta.id);
  assert.equal(scritta.stato, "in_corso");
  assert.ok(!scritta.esperto, "è un compito per l'AD, non per un senior");
  assert.match(scritta.richiesta, /node cervello\/turno-senior\.mjs --json --quanti 3 --convoca seo/);
  const inviati = versoN8n();
  assert.equal(inviati.length, 1, "un solo invio: un secondo sarebbe un secondo lavoro dell'AD");
  assert.equal(inviati[0].corpo.fonte, "turno");
  assert.equal(inviati[0].corpo.lavoro_id, scritta.id);
  assert.equal(inviati[0].header["x-mycity-segreto"], SEGRETO);
});

test("un secondo turno nelle 20 ore risponde «già» e non scrive niente", async () => {
  da_capo();
  await alTurno({ prova: false });
  const prima = chiamate.length;
  const r = await alTurno({ prova: false });
  assert.equal(r.status, 200);
  assert.equal(r.j.gia, true);
  assert.equal(r.j.id, righe[0].id);
  assert.equal(righe.length, 1);
  assert.equal(chiamate.slice(prima).filter((c) => c.metodo !== "GET").length, 0, "il secondo non scrive e non chiama n8n");
});

test("il turno di 10 ore fa ferma il secondo anche dietro 45 compiti dati a mano dopo (collaudo del 10/12)", async () => {
  da_capo();
  const vecchio = riga({ created_at: fa(600), updated_at: fa(560), stato: "fatto", richiesta: preparaTurno(4, [], new Date(Date.now() - 600 * MIN)) });
  righe = [vecchio, ...Array.from({ length: 45 }, (_, i) => riga({ created_at: fa(500 - i), updated_at: fa(500 - i), stato: "fatto" }))];
  const r = await alTurno({ prova: false });
  assert.equal(r.j.gia, true, "quaranta compiti in un giorno non fanno sparire il turno di stamattina");
  assert.equal(r.j.id, vecchio.id);
  assert.equal(righe.length, 46);
  assert.equal(versoN8n().length, 0);
});

test("un turno finito in errore, o più vecchio di 20 ore, non ferma quello nuovo", async () => {
  for (const vecchio of [
    riga({ created_at: fa(180), stato: "errore", richiesta: preparaTurno(4, [], new Date(Date.now() - 180 * MIN)) }),
    riga({ created_at: fa(21 * 60), stato: "fatto", richiesta: preparaTurno(4, [], new Date(Date.now() - 21 * 60 * MIN)) }),
  ]) {
    da_capo();
    righe = [vecchio];
    const r = await alTurno({ prova: false });
    assert.equal(r.j.via, "ad", `con un turno ${vecchio.stato} delle ${vecchio.created_at} doveva partire`);
    assert.equal(righe.length, 2);
  }
});

test("un turno in errore più recente non nasconde quello buono di stamattina", async () => {
  da_capo();
  const buono = riga({ created_at: fa(600), updated_at: fa(560), stato: "fatto", richiesta: preparaTurno(4, [], new Date(Date.now() - 600 * MIN)) });
  const rotto = riga({ created_at: fa(120), updated_at: fa(119), stato: "errore", richiesta: preparaTurno(4, [], new Date(Date.now() - 120 * MIN)) });
  righe = [buono, rotto];
  const r = await alTurno({ prova: false });
  assert.equal(r.j.gia, true, "il turno di stamattina è andato: quello rotto dopo non ne fa partire un terzo");
  assert.equal(r.j.id, buono.id);
  assert.equal(versoN8n().length, 0);
});

test("se la coda non si legge il turno non parte: 503, nessuna riga, nessun invio", async () => {
  da_capo();
  dbGiu = true;
  const r = await alTurno({ prova: false });
  assert.equal(r.status, 503);
  assert.equal(scritture().length, 0);
  assert.equal(versoN8n().length, 0);
});

test("n8n che non risponde: la riga resta in coda (la chiuderà il giro degli orfani); n8n che rifiuta: errore", async () => {
  da_capo();
  n8n.lancia = "fetch failed";
  const incerto = await alTurno({ prova: false });
  assert.equal(incerto.j.via, "incerto");
  assert.equal(righe[0].stato, "in_attesa", "non si sa se n8n l'ha preso: non si dichiara niente");

  da_capo();
  n8n = { status: 404, corpo: { errore: "flusso spento" }, lancia: null };
  const rifiutato = await alTurno({ prova: false });
  assert.equal(rifiutato.status, 502);
  assert.equal(righe[0].stato, "errore");
  assert.match(righe[0].risultato, /non è partito/);
});

test("un corpo storto si rifiuta (400) senza scrivere", async () => {
  da_capo();
  for (const corpo of ["{non è json", JSON.stringify([1, 2]), JSON.stringify({ quanti: 9 }), JSON.stringify({ convoca: ["fornaio"] })]) {
    const r = await alTurno(corpo);
    assert.equal(r.status, 400, corpo);
  }
  assert.equal(scritture().length, 0);
});

// ── Gli orfani ────────────────────────────────────────────────────────────────────────────────────────────────────────
// Le soglie scritte in minuti, non lette dal codice: un compito vero può restare aperto fino a circa 38 minuti (i 30 che
// n8n aspetta la routine, più i tentativi e i 3 minuti di attesa del ritorno). L'ora è il margine scelto il 9/12.
function codaConOrfani() {
  assert.equal(MINUTI_ORFANO, 60, "la soglia è un'ora: se cambia, cambiano anche le righe qui sotto");
  return [
    riga({ id: "a-30", updated_at: fa(30) }),
    riga({ id: "a-40", updated_at: fa(40) }),
    riga({ id: "a-59", updated_at: fa(59) }),
    riga({ id: "a-61", updated_at: fa(61) }),
    riga({ id: "a-90", updated_at: fa(90), stato: "in_attesa" }),
    riga({ id: "fatto", updated_at: fa(400), stato: "fatto" }),
    riga({ id: "non-ufficio", updated_at: fa(400), stato: "in_attesa", richiesta: "PLAYBOOK Recensioni: rispondi alle tre di ieri" }),
  ];
}

test("gli orfani in prova (corpo vuoto, prova vera, «false» scritto) li elencano senza chiuderli", async () => {
  for (const corpo of [undefined, {}, { prova: true }, { prova: "false" }, { prova: 0 }, { prova: "" }, { prova: null }]) {
    da_capo();
    righe = codaConOrfani();
    const r = await agliOrfani(corpo);
    assert.equal(r.status, 200);
    assert.equal(r.j.prova, true, `corpo ${JSON.stringify(corpo)}: doveva restare una prova`);
    assert.deepEqual(r.j.orfani.map((o) => o.id).sort(), ["a-61", "a-90"]);
    assert.equal(scritture().length, 0, "in prova non si chiude niente");
  }
});

test("gli orfani veri chiudono solo i compiti dell'ufficio fermi da più di un'ora, col motivo", async () => {
  da_capo();
  righe = codaConOrfani();
  const r = await agliOrfani({ prova: false });
  assert.equal(r.status, 200);
  assert.equal(r.j.ok, true);
  assert.deepEqual(r.j.chiusi.map((o) => o.id).sort(), ["a-61", "a-90"]);
  const stato = Object.fromEntries(righe.map((x) => [x.id, x.stato]));
  assert.deepEqual(stato, { "a-30": "in_corso", "a-40": "in_corso", "a-59": "in_corso", "a-61": "errore", "a-90": "errore", fatto: "fatto", "non-ufficio": "in_attesa" });
  const chiuso = righe.find((x) => x.id === "a-61");
  assert.match(chiuso.risultato, /ridallo dall'ufficio/);
  assert.ok(chiuso.risultato.startsWith(INIZIO_MOTIVO_ORFANO + " "), "il battito dell'Ufficio riconosce l'orfano da queste parole");
});

test("una risposta arrivata fra la lettura e la scrittura non viene coperta dall'errore", async () => {
  // L'AD risponde proprio adesso, o pochi minuti prima che la riga si scriva: il flusso 28 la cambia, e resta sua.
  // Con «fa(5)» la soglia della scrittura deve essere un'ora fa, non «adesso» (collaudo del 10/12, minore 2).
  for (const quando of [() => new Date().toISOString(), () => fa(5)]) {
    da_capo();
    righe = [riga({ id: "in-arrivo", updated_at: fa(75) })];
    primaDellaScrittura = () => {
      righe[0].updated_at = quando();
      righe[0].risultato = "La risposta vera dell'AD";
    };
    const r = await agliOrfani({ prova: false });
    assert.equal(r.j.chiusi.length, 0);
    assert.equal(righe[0].stato, "in_corso");
    assert.equal(righe[0].risultato, "La risposta vera dell'AD");
  }
});

test("un compito chiuso dalla risposta dell'AD prima della scrittura resta com'è", async () => {
  da_capo();
  righe = [riga({ id: "appena-fatto", updated_at: fa(75) })];
  primaDellaScrittura = () => {
    righe[0].stato = "fatto";
  };
  const r = await agliOrfani({ prova: false });
  assert.equal(r.j.chiusi.length, 0);
  assert.equal(righe[0].stato, "fatto");
});

test("se la coda non si legge gli orfani rispondono 503 e non scrivono", async () => {
  da_capo();
  righe = codaConOrfani();
  dbGiu = true;
  const r = await agliOrfani({ prova: false });
  assert.equal(r.status, 503);
  assert.equal(scritture().length, 0);
});

// ── La sveglia dei senior ─────────────────────────────────────────────────────────────────────────────────────────────
// La caccia legge il registro dei lavori trovati dal disco (senza OBSIDIAN_* il vault è la cartella MyCity-Vault accanto
// a dove gira il processo): la prova gira in una casa finta, così il registro vero del vault non cambia l'esito.
// Il marketplace non è collegato (nessuna MARKETPLACE_SUPABASE_*): la caccia lo dice «non letto».
const CASA = join(mkdtempSync(join(tmpdir(), "sveglia-")), "casa");
mkdirSync(join(CASA, "MyCity-Vault", "90-Memoria-AI"), { recursive: true });
// M8 del collaudo: la casa finta si toglie alla fine (prima restava una cartella in /tmp a ogni giro).
after(() => {
  process.chdir(REPO);
  rmSync(dirname(CASA), { recursive: true, force: true });
});
function casaFinta(registro = "", giriNotizia = null, sala = null) {
  writeFileSync(join(CASA, "MyCity-Vault", "90-Memoria-AI", "LAVORI-TROVATI.md"), registro);
  const salaFile = join(CASA, "MyCity-Vault", "90-Memoria-AI", "SALA-OPERATIVA.md");
  if (sala == null) rmSync(salaFile, { force: true });
  else writeFileSync(salaFile, sala);
  const verbale = join(CASA, "MyCity-Vault", "90-Memoria-AI", "giri-della-notizia.json");
  if (giriNotizia == null) rmSync(verbale, { force: true });
  else writeFileSync(verbale, JSON.stringify(giriNotizia));
  process.chdir(CASA);
}
/** «AAAA-MM-GG HH:MM» all'ora di Piacenza, come lo scrive cervello/notizia.mjs. */
function oraDiPiacenza(ms) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}
const ROSSO_F1 = { id: "ordini-fermi", colore: "🔴", firma: "ordini-fermi:ordine-101", titolo: "1 ordine fermo da più di 3 ore" };

test("la sveglia in prova (corpo vuoto, prova vera, «false» scritto) non fa partire niente e non chiama n8n: scrive al più la sua traccia, già chiusa", async () => {
  for (const corpo of [undefined, "", {}, { prova: true }, { prova: "false" }, { segnali: [ROSSO_F1] }, { prova: 0, segnali: [ROSSO_F1] }]) {
    da_capo();
    casaFinta();
    const r = await allaSveglia(corpo);
    assert.equal(r.status, 200, JSON.stringify(corpo));
    assert.equal(r.j.prova, true, `corpo ${JSON.stringify(corpo)}: doveva restare una prova`);
    assert.ok(soloTracce(), "in prova si scrive solo la traccia, nata già chiusa");
    assert.equal(versoN8n().length, 0, "in prova n8n non riceve niente");
    const conDecisione = r.j.scelti.length > 0;
    assert.equal(righe.length, conDecisione ? 1 : 0, "una traccia per una decisione, nessuna senza");
    assert.ok(righe.every((x) => x.stato === "annullato" && !eSveglia(x.richiesta)), "la traccia non è una sveglia");
  }
  da_capo();
  casaFinta();
  const conSegnale = await allaSveglia({ segnali: [ROSSO_F1] });
  assert.deepEqual(conSegnale.j.scelti.map((x) => x.senior), ["operations"], "in prova dice chi sveglierebbe");
  assert.ok(eSveglia(conSegnale.j.richiesta));
  assert.deepEqual(conSegnale.j.conti, { ultime_24_ore: 0, rossi_24_ore: 0, ultima_ora: 0 });
  assert.ok(conSegnale.j.avvisi.length === 0, "con un segnale l'avviso del marketplace non serve");
  const vuota = await allaSveglia({});
  assert.deepEqual(vuota.j.avvisi, ["dati del marketplace non letti"]);
});

test("la sveglia vera scrive UNA riga, la manda al 28 con la fonte «sveglia» e la segna in corso; la seconda volta niente", async () => {
  da_capo();
  casaFinta();
  const r = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  assert.equal(r.j.via, "ad");
  assert.equal(righe.length, 1, "una sveglia, una riga");
  const [scritta] = righe;
  assert.equal(r.j.id, scritta.id);
  assert.equal(scritta.stato, "in_corso");
  assert.ok(!scritta.esperto, "è un compito per l'AD");
  assert.ok(eSveglia(scritta.richiesta));
  assert.ok(scritta.richiesta.startsWith("[ufficio] Sveglia dei senior per «AD» · partita da sola il "), "la riga si intesta alla sveglia, non a Nicola");
  assert.deepEqual(leggiChiavi(scritta.richiesta), [chiaveSegnale("ordini-fermi", ROSSO_F1.firma)]);
  const inviati = versoN8n();
  assert.equal(inviati.length, 1, "un solo invio");
  assert.equal(inviati[0].corpo.fonte, "sveglia");
  assert.equal(inviati[0].corpo.chi, "AD");
  assert.equal(inviati[0].corpo.lavoro_id, scritta.id);
  assert.equal(inviati[0].header["x-mycity-segreto"], SEGRETO);
  // Lo stesso segnale un attimo dopo (n8n che riprova, o il 21 e il 28c insieme): niente, e nessuna scrittura.
  const prima = chiamate.length;
  const due = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(due.status, 200);
  assert.equal(due.j.niente, true);
  assert.equal(due.j.scartati[0].motivo, "già svegliato per lo stesso problema");
  assert.equal(due.j.conti.ultime_24_ore, 1);
  assert.equal(righe.length, 1);
  assert.equal(chiamate.slice(prima).filter((c) => c.metodo !== "GET").length, 0, "la seconda non scrive e non chiama n8n");
});

test("la sveglia vera senza nessuno da svegliare risponde «niente» e non scrive", async () => {
  da_capo();
  casaFinta();
  for (const corpo of [{ prova: false }, { prova: false, segnali: [{ ...ROSSO_F1, id: "payout-fermo" }] }, { prova: false, segnali: [{ ...ROSSO_F1, id: "segnale-inventato" }] }]) {
    const r = await allaSveglia(corpo);
    assert.equal(r.status, 200);
    assert.equal(r.j.niente, true, JSON.stringify(corpo));
  }
  assert.equal(scritture().length, 0);
  assert.equal(versoN8n().length, 0);
});

// 10:30 a Piacenza del 10/12: le prove con un giallo non dipendono dall'ora in cui girano (di notte il giallo tace).
const MATTINA = Date.parse("2026-12-10T09:30:00Z");

test("un passaggio della Sala sveglia chi lo riceve una volta: col segno nel compito, il giro dopo è già affidato; il lavoro che il senior ha registrato per sé non lo sveglia", async () => {
  da_capo();
  mock.timers.enable({ apis: ["Date"], now: MATTINA });
  try {
    const { riga: rigaRegistro, id: suo } = rigaTrovato({
      senior: "customer-success",
      titolo: "Richiama il cliente che ha lasciato una stella",
      perche: "Una recensione da 1 stella su 5 arrivata ieri (database del sito, letto il 10/12)",
      colore: "rosso",
      quando: "2026-12-10 09:00",
      roster: new Set(["customer-success"]),
    });
    const sala = "# Sala\n\n<!-- La squadra scrive qui sotto -->\n- 2026-12-10 10:00 · @operations · PASSO-A · @customer-success — avvisa il cliente dell'ordine ripartito: arriva domani\n";
    casaFinta(`# Lavori trovati\n\n${rigaRegistro}\n`, null, sala);
    const r = await allaSveglia({ prova: false });
    assert.equal(r.status, 200, JSON.stringify(r.j));
    assert.deepEqual(r.j.scelti.map((x) => [x.senior, x.motivo]), [["customer-success", "passaggio caduto nel vuoto"]]);
    assert.ok(r.j.scartati.some((x) => x.chiave === `t:${suo}` && x.motivo === MOTIVO.trovatoreIgnoto), "il lavoro del registro col suo nome non la sveglia: non si sa chi l'ha trovato");
    const segno = r.j.scelti[0].chiave.slice(2);
    assert.equal(righe.length, 1);
    assert.ok(righe[0].richiesta.includes(`(lavoro trovato ${segno})`), "il segno in chiaro: la casella lo vede affidato");
    const due = await allaSveglia({ prova: false });
    assert.equal(due.j.niente, true, "il passaggio ora è affidato alla sveglia aperta: non si risveglia");
    assert.equal(righe.length, 1);
  } finally {
    mock.timers.reset();
  }
});

test("G1-bis · lo scenario A3: il senior registra il suo lavoro durante la sveglia, la PR si unisce, il giro dopo niente; un segnale giallo vero dopo passa", async () => {
  da_capo();
  mock.timers.enable({ apis: ["Date"], now: MATTINA });
  try {
    casaFinta();
    const primo = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(primo.j.via, "ad");
    // Durante la sveglia (10:30-10:50) operations registra il suo lavoro con lavori-trovati.mjs, come gli dice il suo
    // mansionario, e la risposta ricopia lo stesso TROVATO.
    const titolo = "Controlla gli altri ordini di Pane Quotidiano";
    const perche = "2 ordini di ieri senza conferma di consegna (database del sito, letto il 10/12)";
    const { riga: rigaRegistro, id } = rigaTrovato({ senior: "operations", titolo, perche, colore: "giallo", quando: "2026-12-10 10:35", roster: new Set(["operations"]) });
    Object.assign(righe[0], { stato: "fatto", updated_at: "2026-12-10T09:50:00.000Z", risultato: `Fatto.\nTROVATO: @operations · giallo · ${titolo} — ${perche}` });
    // Nicola unisce la PR: la riga arriva nel registro su main. Il giro dopo, alle 11:45.
    casaFinta(`# Lavori trovati\n\n${rigaRegistro}\n`);
    mock.timers.setTime(Date.parse("2026-12-10T10:45:00Z"));
    const dopo = await allaSveglia({ prova: false });
    assert.equal(dopo.status, 200, JSON.stringify(dopo.j).slice(0, 300));
    assert.equal(dopo.j.niente, true, "nessuna sveglia per il lavoro che il senior ha trovato da sé");
    // la riga del registro e la riga TROVATO della sveglia hanno lo stesso segno: la fonte della sveglia ferma tutto
    assert.ok(dopo.j.scartati.some((x) => x.chiave === `t:${id}` && x.motivo === MOTIVO.trovatoDaSveglia), JSON.stringify(dopo.j.scartati));
    assert.equal(righe.length, 1);
    // Un segnale giallo vero che arriva dopo passa.
    mock.timers.setTime(Date.parse("2026-12-10T10:50:00Z"));
    const vero = await allaSveglia({ prova: false, segnali: [{ id: "consegne-in-ritardo", colore: "🟡", firma: "consegne:2", titolo: "2 ordini oltre lo slot promesso" }] });
    assert.equal(vero.j.via, "ad", JSON.stringify(vero.j).slice(0, 300));
    assert.deepEqual(vero.j.scelti.map((x) => x.senior), ["operations"]);
    assert.equal(righe.length, 2);
  } finally {
    mock.timers.reset();
  }
});

test("G1-bis · un compito normale di operations: «TROVATO @crm-lifecycle» sveglia crm-lifecycle, anche con la riga del registro uguale; «TROVATO @operations» non sveglia operations", async () => {
  const titolo = "Prepara il messaggio per i clienti del carrello fermo";
  const perche = "3 carrelli fermi da ieri (database del sito, letto il 10/12)";
  const compitoDi = (chi) =>
    riga({
      created_at: "2026-12-10T08:00:00.000Z",
      updated_at: "2026-12-10T09:00:00.000Z",
      stato: "fatto",
      richiesta: "[ufficio] Compito di Nicola per «operations» (stanza Operazioni) · dato dall'ufficio del Pannello il 10/12/2026 alle 09:00.\n\nIl compito:\nGuarda le consegne di dicembre.",
      risultato: `Fatto.\nTROVATO: @${chi} · giallo · ${titolo} — ${perche}`,
    });
  da_capo();
  mock.timers.enable({ apis: ["Date"], now: MATTINA });
  try {
    const { riga: rigaRegistro, id } = rigaTrovato({ senior: "crm-lifecycle", titolo, perche, colore: "giallo", quando: "2026-12-10 09:30", roster: new Set(["crm-lifecycle"]) });
    casaFinta(`# Lavori trovati\n\n${rigaRegistro}\n`);
    righe.push(compitoDi("crm-lifecycle"));
    const alCollega = await allaSveglia({ prova: false });
    assert.equal(alCollega.j.via, "ad", JSON.stringify(alCollega.j).slice(0, 400));
    assert.deepEqual(alCollega.j.scelti.map((x) => [x.senior, x.chiave]), [["crm-lifecycle", `t:${id}`]]);

    da_capo();
    casaFinta();
    righe.push(compitoDi("operations"));
    const suo = await allaSveglia({ prova: false });
    assert.equal(suo.j.niente, true, JSON.stringify(suo.j).slice(0, 400));
    assert.ok(suo.j.scartati.some((x) => x.senior === "operations" && x.motivo === MOTIVO.trovatoDaLui), JSON.stringify(suo.j.scartati));
    assert.equal(righe.length, 1, "nessuna sveglia scritta");
  } finally {
    mock.timers.reset();
  }
});

test("la giunta della notizia: un senior svegliato da una notizia un'ora fa non si risveglia per un giallo, per un rosso sì", async () => {
  da_capo();
  casaFinta("", { giri: [{ quando: oraDiPiacenza(Date.now() - 60 * MIN), svegliati: [{ senior: "operations" }] }] });
  const giallo = await allaSveglia({ segnali: [{ id: "consegne-in-ritardo", colore: "🟡", firma: "consegne:1", titolo: "1 ordine oltre lo slot" }] });
  assert.equal(giallo.j.scelti.length, 0);
  assert.equal(giallo.j.scartati[0].motivo, "già svegliato da una notizia meno di 6 ore fa");
  const rosso = await allaSveglia({ segnali: [ROSSO_F1] });
  assert.deepEqual(rosso.j.scelti.map((x) => x.senior), ["operations"]);
  // il verbale rotto non frena nessuno
  casaFinta("", "{rotto");
  writeFileSync(join(CASA, "MyCity-Vault", "90-Memoria-AI", "giri-della-notizia.json"), "{rotto");
  const dopo = await allaSveglia({ segnali: [{ id: "consegne-in-ritardo", colore: "🟡", firma: "consegne:1", titolo: "1 ordine oltre lo slot" }] });
  assert.notEqual(dopo.j.scartati[0]?.motivo, "già svegliato da una notizia meno di 6 ore fa");
  assert.ok(soloTracce(), "tutto in prova: al più le tracce");
});

test("se la coda non si legge la sveglia non parte: 503, nessuna riga, nessun invio", async () => {
  da_capo();
  casaFinta();
  dbGiu = true;
  const r = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(r.status, 503);
  assert.equal(scritture().length, 0);
  assert.equal(versoN8n().length, 0);
});

test("n8n che rifiuta: la riga va in errore «La sveglia non è partita», ferma lo stesso problema per un'ora e non conta nei tetti; n8n muto: resta in coda e conta", async () => {
  da_capo();
  casaFinta();
  n8n = { status: 404, corpo: { errore: "flusso spento" }, lancia: null };
  const rifiutata = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(rifiutata.status, 502);
  assert.equal(righe[0].stato, "errore");
  assert.ok(righe[0].risultato.startsWith(INIZIO_NON_PARTITA), righe[0].risultato);
  assert.ok(righe[0].richiesta.startsWith(TESTA_SVEGLIA), "nella coda la riga dice «Sveglia dei senior», non «Compito di Nicola»");
  // D2: subito dopo la stessa chiave è ferma. La risposta ripete lo stesso codice e le stesse parole del rifiuto: il 28c
  // ricorda il guasto per codice e parole, e così non scrive a Nicola «tornata a funzionare» a ogni giro fermo.
  n8n = { status: 200, corpo: { ok: true }, lancia: null };
  const ferma = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(ferma.status, 502);
  assert.equal(ferma.j.error, rifiutata.j.error);
  assert.equal(ferma.j.scartati[0].motivo, MOTIVO.nonPartitaDaPoco);
  assert.ok(Date.parse(ferma.j.riprovo_dopo) > Date.now() + 55 * MIN, "riprova fra un'ora");
  assert.equal(righe.length, 1, "nessuna riga nuova");
  assert.equal(versoN8n().length, 1, "e nessun invio nuovo");
  // un'ora dopo si riprova, e la riga rifiutata non conta nei tetti
  righe[0].created_at = fa(61);
  righe[0].updated_at = fa(61);
  const dopo = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(dopo.j.via, "ad", "passata l'ora, una sveglia mai partita non blocca più la stessa chiave");
  assert.equal(dopo.j.conti.ultime_24_ore, 0, "e non conta nei tetti");
  assert.equal(righe.length, 2);

  da_capo();
  casaFinta();
  n8n.lancia = "fetch failed";
  const incerta = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(incerta.j.via, "incerto");
  assert.equal(righe[0].stato, "in_attesa", "non si sa se n8n l'ha presa: non si dichiara niente");
  n8n.lancia = null;
  const ancora = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(ancora.j.niente, true, "una sveglia forse partita conta: nel dubbio non se ne dà un'altra");
});

test("m3 · una sveglia rifiutata 2 ore fa e nessuno da svegliare: 200 «niente», non 502 (N30 del ricollaudo)", async () => {
  da_capo();
  casaFinta();
  n8n = { status: 404, corpo: { errore: "flusso spento" }, lancia: null };
  await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(righe[0].stato, "errore");
  // un giro senza candidati poco dopo il rifiuto: niente da fermare, quindi niente 502
  const vuoto = await allaSveglia({ prova: false });
  assert.equal(vuoto.status, 200, JSON.stringify(vuoto.j));
  assert.equal(vuoto.j.niente, true);
  // e due ore dopo, con n8n sano, lo stesso
  righe[0].created_at = fa(120);
  righe[0].updated_at = fa(120);
  n8n = { status: 200, corpo: { ok: true }, lancia: null };
  const dopo = await allaSveglia({ prova: false });
  assert.equal(dopo.status, 200, JSON.stringify(dopo.j));
  assert.equal(dopo.j.niente, true);
  assert.equal(dopo.j.ok, true);
});

test("m2 · dopo un 502 di n8n il rosso aspetta un giro solo; dopo un 404, un'ora", async () => {
  da_capo();
  casaFinta();
  n8n = { status: 502, corpo: { errore: "riavvio" }, lancia: null };
  const rifiutata = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(rifiutata.status, 502);
  n8n = { status: 200, corpo: { ok: true }, lancia: null };
  righe[0].created_at = fa(8);
  const presto = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(presto.status, 502, "8 minuti dopo il rosso è ancora fermo");
  assert.ok(Math.abs(Date.parse(presto.j.riprovo_dopo) - (Date.parse(righe[0].created_at) + 14 * MIN)) < 2_000, presto.j.riprovo_dopo);
  righe[0].created_at = fa(15);
  const giro = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(giro.j.via, "ad", "al giro dopo, 15 minuti più tardi, il rosso parte");

  da_capo();
  casaFinta();
  n8n = { status: 404, corpo: { errore: "flusso spento" }, lancia: null };
  await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  n8n = { status: 200, corpo: { ok: true }, lancia: null };
  righe[0].created_at = fa(15);
  const spento = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(spento.status, 502, "dopo un 404 il rosso aspetta l'ora intera");
  assert.equal(righe.length, 1);
});

test("m2 · con più candidati fermi dopo un 502, riprovo_dopo è il primo che torna libero: il rosso al giro dopo, non il giallo fra un'ora", async () => {
  da_capo();
  mock.timers.enable({ apis: ["Date"], now: MATTINA });
  try {
    casaFinta();
    const GIALLO_C = { id: "carrelli", colore: "🟡", firma: "carrelli:1", titolo: "3 carrelli abbandonati da ieri" };
    n8n = { status: 502, corpo: { errore: "riavvio" }, lancia: null };
    const rifiutata = await allaSveglia({ prova: false, segnali: [GIALLO_C, ROSSO_F1] });
    assert.equal(rifiutata.status, 502);
    n8n = { status: 200, corpo: { ok: true }, lancia: null };
    mock.timers.setTime(MATTINA + 8 * MIN);
    const presto = await allaSveglia({ prova: false, segnali: [GIALLO_C, ROSSO_F1] });
    assert.equal(presto.status, 502);
    const fermi = presto.j.scartati.filter((s) => s.motivo === MOTIVO.nonPartitaDaPoco);
    assert.deepEqual(fermi.map((s) => s.fino).sort(), [new Date(MATTINA + 14 * MIN).toISOString(), new Date(MATTINA + 60 * MIN).toISOString()]);
    assert.equal(presto.j.riprovo_dopo, new Date(MATTINA + 14 * MIN).toISOString());
  } finally {
    mock.timers.reset();
  }
});

test("m2 della seconda lente · i compiti di Nicola che parlano della «Sveglia dei senior» non rubano i posti del riquadro", async () => {
  da_capo();
  casaFinta();
  const sveglia = (i) => ({ ...riga({ created_at: fa(600 + i), updated_at: fa(600 + i), stato: "fatto" }), richiesta: `${TESTA_SVEGLIA} il 10/12/2026 alle 01:00.\n\nIl compito:\nx\n\nSenior della sveglia: operations=rosso\nChiavi della sveglia: s:ordini-fermi:0000000${i}` });
  for (let i = 0; i < 3; i++) righe.push(sveglia(i));
  for (let i = 0; i < 10; i++) {
    righe.push(riga({ created_at: fa(10 + i), updated_at: fa(10 + i), stato: "fatto", richiesta: `[ufficio] Compito di Nicola per «AD» · dato dall'ufficio del Pannello il 10/12/2026 alle 11:00.\n\nIl compito:\nperché la Sveglia dei senior stanotte non ha svegliato operations? (${i})` }));
  }
  const password = "p".repeat(24);
  process.env.PANNELLO_PASSWORD = password;
  try {
    const cookie = await creaSessione(password, Date.now());
    const req = new NextRequest("https://pannello.finto.test/api/ufficio/sveglie", { method: "GET", headers: { cookie: `${COOKIE_ACCESSO}=${cookie}` } });
    const j = await (await sveglieRotta.GET(req)).json();
    assert.equal(j.ultime.length, 3, "le tre sveglie, tutte");
    assert.deepEqual(j.conti, { ultime_24_ore: 3, rossi_24_ore: 3, ultima_ora: 0 });
    // Le letture della coda cercano le parole della testa intera, e solo caratteri ASCII stampabili (terzo ritocco):
    // «, » e · il Supabase vero non li ha mai visti. Il riquadro legge due volte (i conti e le ultime), la sveglia una.
    const likeDelleSveglie = () =>
      chiamate.filter((c) => c.metodo === "GET" && new URL(c.url).searchParams.get("richiesta")?.includes("Sveglia")).map((c) => new URL(c.url).searchParams.get("richiesta"));
    const controlla = (letture, quante) => {
      assert.equal(letture.length, quante, JSON.stringify(letture));
      for (const like of letture) {
        assert.match(like, /^[\x20-\x7e]+$/, `un carattere non ASCII nel like: ${like}`);
        assert.equal(like, "like.[ufficio]*Sveglia*dei*senior*per*AD*partita*da*sola*");
      }
    };
    controlla(likeDelleSveglie(), 2);
    chiamate = [];
    await allaSveglia({ segnali: [ROSSO_F1] });
    controlla(likeDelleSveglie(), 1);
  } finally {
    delete process.env.PANNELLO_PASSWORD;
  }
});

test("D2 · col 28 che risponde 502 per 8 giri di fila: al massimo una riga, un invio, e lo stesso guasto detto con le stesse parole", async () => {
  da_capo();
  casaFinta();
  n8n = { status: 502, corpo: { errore: "flusso in manutenzione" }, lancia: null };
  const esiti = [];
  for (let i = 0; i < 8; i++) esiti.push(await allaSveglia({ prova: false, segnali: [ROSSO_F1] }));
  assert.ok(righe.length <= 2, `righe nella coda: ${righe.length}`);
  assert.equal(righe.length, 1);
  assert.equal(versoN8n().length, 1);
  assert.deepEqual([...new Set(esiti.map((e) => e.status))], [502]);
  assert.equal(new Set(esiti.map((e) => e.j.error)).size, 1, "lo stesso guasto, con le stesse parole");
  // un altro problema intanto prova a partire (e scrive la sua riga sola)
  const altro = await allaSveglia({ prova: false, segnali: [{ id: "carrelli", colore: "🔴", firma: "carrelli:9", titolo: "9 carrelli fermi" }] });
  assert.equal(altro.status, 502);
  assert.equal(righe.length, 2);
});

test("B6 · con 200 righe di sveglia nelle ultime 24 ore la sveglia non parte (503); con 199 legge e decide", async () => {
  da_capo();
  casaFinta();
  const sveglia = (i) => riga({ created_at: fa(30 + i), updated_at: fa(30 + i), stato: "fatto", richiesta: `${TESTA_SVEGLIA} il 10/12/2026 alle 06:00.\n\nIl compito:\nprova` });
  righe = Array.from({ length: LIMITE_RIGHE }, (_, i) => sveglia(i));
  const piena = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(piena.status, 503, JSON.stringify(piena.j).slice(0, 200));
  assert.equal(scritture().length, 0);
  assert.equal(versoN8n().length, 0);
  righe = righe.slice(1);
  const quasi = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.notEqual(quasi.status, 503);
  assert.equal(quasi.j.niente, true, "199 sveglie senza la riga dei senior contano il massimo: tetti pieni");
});

test("G1 · due giri con la risposta in mezzo: il TROVATO scritto nella risposta di una sveglia non sveglia nessuno, un segnale vero dopo sì", async () => {
  da_capo();
  casaFinta();
  const primo = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  assert.equal(primo.j.via, "ad");
  assert.equal(righe.length, 1);
  // La risposta dell'AD arriva (come la scrive il 28): chiude con un TROVATO col nome del senior, rosso apposta, così
  // nemmeno il silenzio di notte o il tetto del giorno lo fermerebbero se la regola mancasse.
  Object.assign(righe[0], {
    stato: "fatto",
    updated_at: new Date().toISOString(),
    risultato: "Ho ricontrollato l'ordine fermo: era già partito.\nTROVATO: @operations · rosso · Ricontrolla gli ordini del sabato sera — 3 ordini su 12 fermi più di 3 ore (registro ordini di novembre)",
  });
  const secondo = await allaSveglia({ prova: false });
  assert.equal(secondo.status, 200, JSON.stringify(secondo.j).slice(0, 300));
  assert.equal(secondo.j.niente, true, "nessuna sveglia da quel TROVATO");
  assert.ok(secondo.j.scartati.some((x) => x.senior === "operations" && x.motivo === MOTIVO.trovatoDaSveglia), JSON.stringify(secondo.j.scartati));
  assert.equal(righe.length, 1);
  assert.equal(versoN8n().length, 1);
  const vero = await allaSveglia({ prova: false, segnali: [{ id: "carrelli", colore: "🔴", firma: "carrelli:4", titolo: "4 carrelli fermi da ieri" }] });
  assert.equal(vero.j.via, "ad", JSON.stringify(vero.j).slice(0, 300));
  assert.deepEqual(vero.j.scelti.map((x) => x.senior), ["crm-lifecycle"]);
  assert.equal(righe.length, 2);
});

test("M2 e B7 · la sveglia delle 23:50 vale ancora alle 00:10: la rotta legge le ultime 24 ore, non dalla mezzanotte", async () => {
  da_capo();
  casaFinta();
  // 23:50 a Piacenza del 10/12 = 22:50 di Greenwich. Si ferma solo l'orologio di Date: i tempi d'attesa restano veri.
  mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-10T22:50:00Z") });
  try {
    const prima = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(prima.j.via, "ad");
    assert.equal(righe[0].created_at, "2026-12-10T22:50:00.000Z");
    mock.timers.setTime(Date.parse("2026-12-10T23:10:00Z"));
    const prima_lettura = chiamate.length;
    const dopo = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(dopo.j.niente, true, "alle 00:10 la stessa chiave è ancora ferma");
    assert.equal(dopo.j.scartati[0].motivo, MOTIVO.stessoProblema);
    assert.deepEqual(dopo.j.conti, { ultime_24_ore: 1, rossi_24_ore: 1, ultima_ora: 1 });
    const lettura = chiamate.slice(prima_lettura).find((c) => c.metodo === "GET" && new URL(c.url).searchParams.get("richiesta")?.includes("Sveglia"));
    assert.equal(new URL(lettura.url).searchParams.get("created_at"), "gte.2026-12-09T23:10:00.000Z", "la coda si legge dalle 00:10 di ieri");
    assert.equal(righe.length, 1);
  } finally {
    mock.timers.reset();
  }
});

test("M1 · due chiamate insieme nella stessa istanza: la seconda aspetta la prima e vede la sua riga", async () => {
  da_capo();
  casaFinta();
  // La prima lettura della coda fotografa il database subito ma risponde 100 ms dopo: è il caso peggiore, in cui la
  // seconda chiamata farebbe in tempo a leggere e scrivere mentre la prima aspetta. Senza la fila le righe sarebbero 2.
  const fetchVero = globalThis.fetch;
  let lente = 1;
  globalThis.fetch = async (indirizzo, opts = {}) => {
    const u = new URL(String(indirizzo));
    const eLaCoda = u.hostname === "memoria.finta.test" && (opts.method || "GET") === "GET" && String(u.searchParams.get("richiesta") || "").includes("Sveglia");
    if (eLaCoda && lente-- > 0) {
      const foto = await fetchVero(indirizzo, opts);
      await new Promise((ok) => setTimeout(ok, 100));
      return foto;
    }
    return fetchVero(indirizzo, opts);
  };
  try {
    const [a, b] = await Promise.all([allaSveglia({ prova: false, segnali: [ROSSO_F1] }), allaSveglia({ prova: false, segnali: [ROSSO_F1] })]);
    assert.equal(righe.length, 1, "una sveglia sola");
    assert.equal(versoN8n().length, 1);
    assert.equal(a.j.via, "ad");
    assert.equal(b.j.niente, true);
    assert.equal(b.j.scartati[0].motivo, MOTIVO.stessoProblema);
  } finally {
    globalThis.fetch = fetchVero;
  }
});

test("un corpo storto si rifiuta (400) senza scrivere", async () => {
  da_capo();
  casaFinta();
  const tanti = Array.from({ length: 21 }, (_, i) => ({ ...ROSSO_F1, firma: `f${i}` }));
  for (const corpo of [
    "{non è json",
    JSON.stringify([1, 2]),
    JSON.stringify({ segnali: tanti, prova: false }),
    JSON.stringify({ segnali: [{ ...ROSSO_F1, colore: "blu" }], prova: false }),
    JSON.stringify({ senior: ["fornaio"], prova: false }),
  ]) {
    const r = await allaSveglia(corpo);
    assert.equal(r.status, 400, corpo.slice(0, 80));
  }
  assert.equal(chiamate.length, 0, "il rifiuto arriva prima di leggere o scrivere qualcosa");
});

test("la lettura delle sveglie per la pagina chiede il login: senza, 401 e nessuna lettura", async () => {
  da_capo();
  const req = new NextRequest("https://pannello.finto.test/api/ufficio/sveglie", { method: "GET", headers: { "x-mycity-segreto": SEGRETO } });
  const res = await sveglieRotta.GET(req);
  assert.equal(res.status, 401);
  assert.equal((await res.json()).login, true);
  assert.equal(chiamate.length, 0, "senza login non legge nemmeno la coda");
});

test("la lettura delle sveglie per la pagina, col login: i conti delle ultime 24 ore e le ultime sveglie", async () => {
  da_capo();
  casaFinta();
  await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
  // una sveglia di 23 ore fa conta ancora; una di 25 ore fa no
  const vecchia = (ore) => ({ ...righe[0], id: randomUUID(), created_at: fa(ore * 60), updated_at: fa(ore * 60) });
  righe.push(vecchia(23), vecchia(25));
  const password = "p".repeat(24);
  process.env.PANNELLO_PASSWORD = password;
  try {
    const cookie = await creaSessione(password, Date.now());
    const req = new NextRequest("https://pannello.finto.test/api/ufficio/sveglie", { method: "GET", headers: { cookie: `${COOKIE_ACCESSO}=${cookie}` } });
    const res = await sveglieRotta.GET(req);
    assert.equal(res.status, 200);
    const j = await res.json();
    assert.deepEqual(j.conti, { ultime_24_ore: 2, rossi_24_ore: 2, ultima_ora: 1 });
    assert.equal(j.ultime.length, 3);
    assert.equal(j.tetti.massimo, 7);
  } finally {
    delete process.env.PANNELLO_PASSWORD;
  }
});

// ── Terzo collaudo del 10/12/2026 ─────────────────────────────────────────────────────────────────────────────────────

async function leggiRiquadro() {
  const password = "p".repeat(24);
  process.env.PANNELLO_PASSWORD = password;
  try {
    const cookie = await creaSessione(password, Date.now());
    const req = new NextRequest("https://pannello.finto.test/api/ufficio/sveglie", { method: "GET", headers: { cookie: `${COOKIE_ACCESSO}=${cookie}` } });
    const res = await sveglieRotta.GET(req);
    assert.equal(res.status, 200);
    return await res.json();
  } finally {
    delete process.env.PANNELLO_PASSWORD;
  }
}

test("G1 della lente B · in prova ogni decisione diversa lascia una traccia nel riquadro, una sola in 8 giri uguali; il 28 e gli orfani del 28b non la toccano; in vero non conta", async () => {
  da_capo();
  mock.timers.enable({ apis: ["Date"], now: MATTINA });
  try {
    casaFinta();
    for (let giro = 0; giro < 8; giro++) {
      mock.timers.setTime(MATTINA + giro * 15 * MIN);
      const r = await allaSveglia({ segnali: [ROSSO_F1] });
      assert.equal(r.status, 200, JSON.stringify(r.j).slice(0, 300));
      if (giro === 0) {
        assert.deepEqual(r.j.scelti.map((x) => x.senior), ["operations"]);
        assert.equal(r.j.traccia.scritta, true);
      } else {
        assert.equal(r.j.scelti.length, 0, `giro ${giro}: la stessa decisione non si riscrive`);
        assert.equal(r.j.scartati[0].motivo, MOTIVO.stessoProblema);
        assert.equal(r.j.traccia, null);
      }
    }
    assert.equal(righe.length, 1, "una traccia per otto giri con la stessa decisione");
    const [traccia] = righe;
    assert.equal(traccia.stato, "annullato", "nata già chiusa: mai «in_attesa», nessun lavoratore la prende");
    assert.ok(traccia.richiesta.startsWith(`${MARCA_PROVA} `) && !traccia.richiesta.startsWith("[ufficio]"));
    assert.match(traccia.risultato, /^In prova: avrei svegliato operations \(rosso\): segnale della sentinella, «1 ordine fermo da più di 3 ore»\./);
    assert.ok(soloTracce(), "nessuna PATCH, nessuna riga in coda");
    assert.equal(versoN8n().length, 0, "il 28 non riceve niente");
    // una decisione diversa, due ore dopo: un giallo di crm-lifecycle
    mock.timers.setTime(MATTINA + 125 * MIN);
    const giallo = await allaSveglia({ segnali: [{ id: "carrelli", colore: "🟡", firma: "carrelli:1", titolo: "3 carrelli abbandonati da ieri" }] });
    assert.deepEqual(giallo.j.scelti.map((x) => x.senior), ["crm-lifecycle"]);
    assert.equal(righe.length, 2);
    // il riquadro le mostra, con l'ora, il senior e il motivo; e non le conta come sveglie vere
    const j = await leggiRiquadro();
    assert.equal(j.prove.length, 2);
    assert.match(j.prove[0].righe[0], /^In prova: avrei svegliato crm-lifecycle \(giallo\): segnale della sentinella/);
    assert.match(j.prove[1].ora, /^10\/12\/2026/);
    assert.deepEqual([j.ultime.length, j.conti], [0, { ultime_24_ore: 0, rossi_24_ore: 0, ultima_ora: 0 }]);
    assert.ok(!("guasto_aperto" in j), "le tracce non aprono un guasto");
    // il giro degli orfani del 28b, in vero, con le tracce ferme da ore: non le vede e non le tocca
    mock.timers.setTime(MATTINA + 5 * 60 * MIN);
    const prima = JSON.stringify(righe);
    const orfani = await agliOrfani({ prova: false });
    assert.equal(orfani.status, 200);
    assert.equal(orfani.j.aperti, 0);
    assert.equal(JSON.stringify(righe), prima, "le tracce restano come sono");
    // in vero le tracce non contano né nei tetti né nei freni: lo stesso rosso sveglia davvero operations
    const vero = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(vero.j.via, "ad", JSON.stringify(vero.j).slice(0, 300));
    assert.deepEqual(vero.j.conti, { ultime_24_ore: 0, rossi_24_ore: 0, ultima_ora: 0 });
  } finally {
    mock.timers.reset();
  }
});

test("G2 della lente B · col 28 che rifiuta e la caccia senza candidati, la risposta al 28c porta guasto_aperto { da, motivo } con le parole del 502; sparisce appena una sveglia vera parte; le tracce non lo toccano", async () => {
  da_capo();
  mock.timers.enable({ apis: ["Date"], now: MATTINA });
  try {
    casaFinta();
    n8n = { status: 404, corpo: { message: "The requested webhook is not registered." }, lancia: null };
    const dal21 = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(dal21.status, 502);
    const g = dal21.j.guasto_aperto;
    assert.deepEqual(Object.keys(g).sort(), ["da", "motivo"]);
    assert.equal(g.motivo, dal21.j.error, "le stesse parole del 502");
    assert.match(g.motivo, /^la sveglia non è partita: n8n ha risposto 404/);
    assert.equal(g.da, new Date(MATTINA).toISOString());
    // il 28c, senza segnali e con la caccia vuota: 200 «niente», ma col guasto
    mock.timers.setTime(MATTINA + 7 * MIN);
    const dal28c = await allaSveglia({ prova: false });
    assert.equal(dal28c.status, 200);
    assert.equal(dal28c.j.niente, true);
    assert.deepEqual(dal28c.j.guasto_aperto, g);
    // una traccia della prova scritta adesso non chiude il guasto
    const prova = await allaSveglia({ segnali: [{ id: "carrelli", colore: "🟡", firma: "carrelli:1", titolo: "3 carrelli abbandonati da ieri" }] });
    assert.equal(prova.j.traccia.scritta, true);
    assert.deepEqual(prova.j.guasto_aperto, g, "anche la prova lo dice");
    assert.deepEqual((await allaSveglia({ prova: false })).j.guasto_aperto, g, "la traccia non chiude il guasto");
    // il 21 un quarto d'ora dopo: fermo dal controllo 2b, 502 col guasto
    mock.timers.setTime(MATTINA + 15 * MIN);
    const fermo = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(fermo.status, 502);
    assert.deepEqual(fermo.j.guasto_aperto, g);
    // un'ora dopo il 28 rifiuta di nuovo: il guasto resta aperto dalla prima
    mock.timers.setTime(MATTINA + 61 * MIN);
    const ancora = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(ancora.status, 502);
    assert.deepEqual(ancora.j.guasto_aperto, g);
    // il riquadro dell'Ufficio dice lo stesso guasto, con le stesse parole
    assert.deepEqual((await leggiRiquadro()).guasto_aperto, g, "il riquadro mostra il guasto aperto");
    // il 28 torna: la sveglia vera parte, e il campo sparisce già da questa risposta
    n8n = { status: 200, corpo: { ok: true }, lancia: null };
    mock.timers.setTime(MATTINA + 122 * MIN);
    const parte = await allaSveglia({ prova: false, segnali: [ROSSO_F1] });
    assert.equal(parte.j.via, "ad", JSON.stringify(parte.j).slice(0, 300));
    assert.ok(!("guasto_aperto" in parte.j));
    assert.ok(!("guasto_aperto" in (await allaSveglia({ prova: false })).j));
    assert.ok(!("guasto_aperto" in (await leggiRiquadro())));
  } finally {
    mock.timers.reset();
  }
});

test("G1 della lente B · se le tracce di prima non si leggono, la traccia nuova non si scrive (non si saprebbe se c'è già) e la risposta lo dice", async () => {
  da_capo();
  casaFinta();
  const fetchVero = globalThis.fetch;
  globalThis.fetch = async (indirizzo, opts = {}) => {
    const u = new URL(String(indirizzo));
    const leTracce = u.hostname === "memoria.finta.test" && (opts.method || "GET") === "GET" && String(u.searchParams.get("richiesta") || "").startsWith(`like.${MARCA_PROVA}`);
    if (leTracce) return new Response(JSON.stringify({ message: "il database è giù" }), { status: 500, headers: { "content-type": "application/json" } });
    return fetchVero(indirizzo, opts);
  };
  try {
    const a = await allaSveglia({ segnali: [ROSSO_F1] });
    assert.equal(a.status, 200);
    assert.ok(a.j.scelti.length > 0, "c'è una decisione");
    assert.equal(a.j.traccia.scritta, false);
    assert.match(a.j.traccia.motivo, /non si leggono/);
    assert.equal(scritture().length, 0, "nessuna riga scritta");
    assert.equal(versoN8n().length, 0);
  } finally {
    globalThis.fetch = fetchVero;
  }
});

test("G1 della lente B · le tracce della prova non entrano nelle ultime mosse dell'Ufficio né nel conto degli annullati", async () => {
  da_capo();
  casaFinta();
  const prova = await allaSveglia({ segnali: [ROSSO_F1] });
  assert.equal(prova.j.traccia.scritta, true);
  // un lavoro annullato vero accanto, perché il conto e le mosse si vedano funzionare
  const ora = new Date().toISOString();
  righe.push({ id: randomUUID(), created_at: ora, updated_at: ora, stato: "annullato", tipo: "annullato-a-mano", esperto: "", richiesta: "Un lavoro annullato a mano", risultato: "" });
  const password = "p".repeat(24);
  process.env.PANNELLO_PASSWORD = password;
  try {
    const cookie = await creaSessione(password, Date.now());
    const res = await ufficioRotta.GET(new NextRequest("https://pannello.finto.test/api/ufficio", { method: "GET", headers: { cookie: `${COOKIE_ACCESSO}=${cookie}` } }));
    assert.equal(res.status, 200);
    const j = await res.json();
    assert.equal(j.fonti.lavori, true);
    assert.equal(j.coda.annullati_7g, 1, "conta l'annullato vero, non la traccia");
    const mosse = j.eventi.filter((e) => e.fonte === "lavori").map((e) => e.testo);
    assert.equal(mosse.length, 2, JSON.stringify(mosse));
    assert.ok(mosse.every((t) => t.includes("annullato-a-mano")), JSON.stringify(mosse));
  } finally {
    delete process.env.PANNELLO_PASSWORD;
  }
});

test("m-C · quattro giorni di sveglie non partite non spingono fuori dalla lettura della caccia la sveglia vera di prima: il passaggio già gestito resta gestito", async () => {
  da_capo();
  mock.timers.enable({ apis: ["Date"], now: MATTINA });
  try {
    casaFinta("", null, `# Sala\n\n<!-- La squadra scrive qui sotto -->\n- 2026-12-10 08:00 · @operations · PASSO-A · @customer-success — avvisa il cliente dell'ordine ripartito\n`);
    const primo = await allaSveglia({ prova: false });
    assert.deepEqual(primo.j.scelti.map((x) => x.senior), ["customer-success"]);
    Object.assign(righe[0], { stato: "fatto", risultato: "Fatto: il cliente è avvisato." });
    // poi il 28 resta rotto per 4 giorni e mezzo: 432 sveglie non partite, più nuove della sveglia vera
    for (let i = 0; i < 432; i++) {
      const t = new Date(MATTINA + 60 * MIN + i * 15 * MIN).toISOString();
      righe.push(riga({ created_at: t, updated_at: t, stato: "errore", risultato: `${INIZIO_NON_PARTITA}: n8n ha risposto 500.`, richiesta: `${TESTA_SVEGLIA} il 10/12/2026 alle 11:30.\n\nIl compito:\nx\n\nSenior della sveglia: operations=rosso\nChiavi della sveglia: s:ordini-fermi:0000abcd` }));
    }
    mock.timers.setTime(MATTINA + 5 * 24 * 60 * MIN);
    const dopo = await allaSveglia({ prova: false });
    assert.equal(dopo.j.niente, true, JSON.stringify(dopo.j).slice(0, 400));
    assert.ok(!dopo.j.scelti?.some((x) => x.senior === "customer-success"), "il passaggio gestito cinque giorni fa non torna «nuovo»");
    const lunga = chiamate.find((c) => c.metodo === "GET" && new URL(c.url).searchParams.has("not.and"));
    assert.equal(new URL(lunga.url).searchParams.get("not.and"), "(stato.eq.errore,richiesta.like.[ufficio]*Sveglia*dei*senior*per*AD*partita*da*sola*)");
  } finally {
    mock.timers.reset();
  }
});

test("m-C · la lettura dei compiti arrivata a 400: l'avviso lo dice e il passaggio non sveglia; con 399 sì", async () => {
  for (const quanti of [400, 399]) {
    da_capo();
    mock.timers.enable({ apis: ["Date"], now: MATTINA });
    try {
      casaFinta("", null, `# Sala\n\n<!-- La squadra scrive qui sotto -->\n- 2026-12-10 08:00 · @operations · PASSO-A · @customer-success — avvisa il cliente dell'ordine ripartito\n`);
      for (let i = 0; i < quanti; i++) righe.push(riga({ created_at: fa(60 + i * 30), updated_at: fa(60 + i * 30), stato: "fatto", richiesta: compitoUfficio("AD") }));
      const r = await allaSveglia({ prova: false });
      if (quanti === 400) {
        assert.ok(r.j.avvisi.includes(AVVISO.compitiAlLimite), JSON.stringify(r.j.avvisi));
        assert.equal(r.j.niente, true);
      } else {
        assert.ok(!r.j.avvisi.includes(AVVISO.compitiAlLimite));
        assert.deepEqual(r.j.scelti.map((x) => x.senior), ["customer-success"]);
      }
    } finally {
      mock.timers.reset();
    }
  }
});
