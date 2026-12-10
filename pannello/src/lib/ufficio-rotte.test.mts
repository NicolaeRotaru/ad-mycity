// LE TRE ROTTE NUOVE DELL'UFFICIO, PROVATE DA FUORI (9/12/2026).
//
// Il collaudo del 9/12 le aveva trovate senza nessuna prova della squadra: la risposta intera di un compito,
// l'impronta (ETag) della lista dei compiti e il tempo di Piacenza. Qui si chiamano le rotte vere, come le
// chiama il browser, contro una memoria finta che RISPETTA i filtri: se la rotta chiede la riga sbagliata,
// la riga sbagliata arriva, e la prova lo vede.
//
// Le rotte importano `@/…` e `next/server`: il caricatore qui sotto insegna a Node le due regole che il
// bundler di Next applica da solo (la stessa strada di cervello/test/c1-atto-una-volta-sola.test.mjs).
import { registerHooks } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { existsSync } from "node:fs";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");

registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith("@/")) {
      const base = join(SRC, spec.slice(2));
      for (const e of [".ts", ".tsx", "/index.ts", ""]) {
        if (!existsSync(base + e)) continue;
        // Il bundler importa i .json senza dirlo; Node vuole l'attributo esplicito (`squadra.json`).
        const json = (base + e).endsWith(".json") ? { importAttributes: { ...ctx.importAttributes, type: "json" } } : {};
        return { url: pathToFileURL(base + e).href, shortCircuit: true, ...json };
      }
    }
    try {
      return next(spec, ctx);
    } catch (errore: any) {
      if (errore?.code !== "ERR_MODULE_NOT_FOUND" && errore?.code !== "ERR_UNSUPPORTED_DIR_IMPORT") throw errore;
      for (const x of spec.startsWith(".") ? [".ts", ".tsx", "/index.ts"] : [".js", ".mjs"]) {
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

const PASSWORD = "una-password-lunga-abbastanza-2026";
const UFF = "aaaaaaaa-1111-4111-8111-111111111111";
const ALTRO = "bbbbbbbb-2222-4222-8222-222222222222";
const LUNGA = "Il punto adesso\n\nFatto: trovato.\n\n" + "parola ".repeat(3000) + "\nFINE-VERA";
const righe: Record<string, unknown>[] = [
  { id: UFF, created_at: "2026-12-09T21:00:00Z", updated_at: "2026-12-09T21:30:00Z", stato: "fatto", tipo: "chat", richiesta: "[ufficio] Compito di Nicola per «tech»\n\nIl compito:\ntrova il bug", risultato: LUNGA, esperto: "tech" },
  { id: ALTRO, created_at: "2026-12-09T21:00:00Z", updated_at: "2026-12-09T21:30:00Z", stato: "fatto", tipo: "chat", richiesta: "Giro di perlustrazione: dati riservati", risultato: "SEGRETO del giro", esperto: "AD" },
];
const comeLike = (modello: string) => new RegExp("^" + modello.replace(/[.*+?^${}()|[\]\\]/g, (c) => (c === "*" ? ".*" : "\\" + c)) + "$", "s");
let memoriaGiu = false;
const visti: string[] = [];
let server: http.Server;

// La memoria finta: una lista di righe e i filtri di PostgREST che le rotte usano (eq., like., in.).
// Un filtro che non conosce lo ignora: allarga, non restringe, quindi non nasconde una riga di troppo.
before(async () => {
  server = http.createServer((req, res) => {
    visti.push(req.url ?? "");
    if (memoriaGiu) {
      res.statusCode = 500;
      return res.end("{}");
    }
    const u = new URL(req.url ?? "", "http://x");
    let out = righe.slice();
    for (const [k, v] of u.searchParams) {
      if (["select", "limit", "order", "offset"].includes(k)) continue;
      if (k === "or" && v.startsWith("(") && v.endsWith(")")) {
        // «oppure»: basta una condizione vera. Solo le forme che le rotte usano: eq., is.null, not.like. Come PostgREST,
        // un valore con caratteri riservati (, . : ( )) va fra virgolette; uno senza virgolette che li contiene è un errore.
        const condizioni = v.slice(1, -1).match(/(?:[^,"]|"[^"]*")+/g) ?? [];
        out = out.filter((r) =>
          condizioni.some((c) => {
            const col = c.slice(0, c.indexOf("."));
            const opGrezzo = c.slice(col.length + 1);
            const mv = /^((?:not\.)?[a-z]+\.)(.*)$/.exec(opGrezzo);
            if (!mv) throw new Error(`condizione illeggibile: ${c}`);
            let valore = mv[2];
            if (valore.startsWith('"') && valore.endsWith('"')) valore = valore.slice(1, -1);
            else if (/[,.:()]/.test(valore)) throw new Error(`valore con caratteri riservati senza virgolette: ${c}`);
            const op = mv[1] + valore;
            if (op.startsWith("eq.")) return String(r[col]) === op.slice(3);
            if (op === "is.null") return r[col] == null;
            if (op.startsWith("not.like.")) return r[col] != null && !comeLike(op.slice(9)).test(String(r[col]));
            throw new Error(`filtro «oppure» che la memoria finta non conosce: ${c}`);
          }),
        );
        continue;
      }
      if (v.startsWith("eq.")) out = out.filter((r) => String(r[k]) === v.slice(3));
      else if (v.startsWith("in.(")) {
        const ammessi = v.slice(4, -1).split(",");
        out = out.filter((r) => ammessi.includes(String(r[k])));
      } else if (v.startsWith("like.")) {
        const re = comeLike(v.slice(5));
        out = out.filter((r) => re.test(String(r[k] ?? "")));
      }
    }
    // Come PostgREST: `limit` taglia la lista. E come Supabase: oltre 1000 righe taglia da solo, in silenzio («Max rows»),
    // qualunque `limit` gli si chieda (terzo collaudo del 10/12: senza, il tetto del battito non aveva una prova).
    const limite = Number(u.searchParams.get("limit"));
    out = out.slice(0, Math.min(Number.isFinite(limite) && limite > 0 ? limite : Infinity, 1000));
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(out));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  process.env.SUPABASE_URL = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
  process.env.PANNELLO_PASSWORD = PASSWORD;
});
after(() => server.close());

async function richiesta(percorso: string, { loggato = true, ora = Date.now(), headers = {} as Record<string, string> } = {}) {
  const { NextRequest } = await import("next/server");
  const { creaSessione, COOKIE_ACCESSO } = await import("@/lib/accesso");
  const h: Record<string, string> = { ...headers };
  if (loggato) h.cookie = `${COOKIE_ACCESSO}=${await creaSessione(PASSWORD, ora)}`;
  return new NextRequest(`http://pannello.test${percorso}`, { headers: h });
}

async function risposta(id: string, loggato = true) {
  const { GET } = await import("@/app/api/ufficio/compito/risposta/route");
  const r = await GET(await richiesta(`/api/ufficio/compito/risposta?id=${encodeURIComponent(id)}`, { loggato }));
  return { status: r.status, j: await r.json().catch(() => null) };
}

// ── La risposta intera di un compito ────────────────────────────────────────────────────────────────

test("risposta: senza login 401, e la memoria non viene nemmeno letta", async () => {
  visti.length = 0;
  const r = await risposta(UFF, false);
  assert.equal(r.status, 401);
  assert.equal(visti.length, 0, visti.join(" | "));
});

// Le serrature sono due (la rotta e store.ts): togliendone una sola resta verde, togliendole tutte e due diventa rossa.
test("risposta: un id che non è un UUID dà 404 senza toccare la memoria", async () => {
  visti.length = 0;
  for (const id of ["1", "abc", "x' or 1=1", `${UFF}&richiesta=like.*`, "", `${UFF},id.neq.0`]) {
    const r = await risposta(id);
    assert.equal(r.status, 404, `id «${id}»`);
  }
  assert.equal(visti.length, 0, visti.join(" | "));
});

test("risposta: una riga che non è un compito dell'ufficio dà 404, e il suo testo non esce", async () => {
  const r = await risposta(ALTRO);
  assert.equal(r.status, 404);
  assert.ok(!JSON.stringify(r.j ?? "").includes("SEGRETO"));
});

test("risposta: il compito dell'ufficio arriva INTERO, oltre gli 8.000 caratteri della lista", async () => {
  const r = await risposta(UFF);
  assert.equal(r.status, 200);
  assert.ok(LUNGA.length > 8000);
  assert.equal(r.j.risposta, LUNGA);
  assert.equal(r.j.compito.id, UFF);
});

test("risposta: con la memoria giù è 503 (riprova), non 404 (non esiste)", async () => {
  memoriaGiu = true;
  try {
    const r = await risposta(UFF);
    assert.equal(r.status, 503);
  } finally {
    memoriaGiu = false;
  }
});

// ── L'impronta della lista dei compiti ──────────────────────────────────────────────────────────────

test("lista dei compiti: stessa impronta 304, compito cambiato 200, senza login 401 anche con l'impronta giusta", async () => {
  const { GET } = await import("@/app/api/ufficio/compito/route");
  const a = await GET(await richiesta("/api/ufficio/compito"));
  assert.equal(a.status, 200);
  const impronta = a.headers.get("ETag");
  assert.ok(impronta, "la lista porta un'impronta");
  const b = await GET(await richiesta("/api/ufficio/compito", { headers: { "if-none-match": impronta! } }));
  assert.equal(b.status, 304, "niente di nuovo: 304");

  const riga = righe[0];
  const prima = { ...riga };
  riga.risultato = LUNGA + "\nRiga aggiunta dopo.";
  riga.updated_at = "2026-12-09T21:42:00Z";
  try {
    const c = await GET(await richiesta("/api/ufficio/compito", { headers: { "if-none-match": impronta! } }));
    assert.equal(c.status, 200, "il compito è cambiato: arriva il corpo nuovo");
    assert.notEqual(c.headers.get("ETag"), impronta);
  } finally {
    Object.assign(riga, prima);
  }
  const senza = await GET(await richiesta("/api/ufficio/compito", { loggato: false, headers: { "if-none-match": impronta! } }));
  assert.equal(senza.status, 401);
});

// ── Il tempo di Piacenza ────────────────────────────────────────────────────────────────────────────
// La rotta tiene l'ultima lettura in memoria: le prove qui sotto spostano l'orologio invece di aspettare.

test("meteo: login, una lettura ogni 30 minuti, un errore ricordato 5 minuti, un dato vuoto non diventa un numero", async () => {
  const veroNow = Date.now;
  const veroFetch = globalThis.fetch;
  let ora = Date.parse("2026-12-09T21:00:00Z");
  let chiamate = 0;
  let fuori: () => Promise<Response> = async () => {
    throw new TypeError("rete");
  };
  const json = (o: unknown) => async () => new Response(JSON.stringify(o), { status: 200, headers: { "content-type": "application/json" } });
  Date.now = () => ora;
  globalThis.fetch = (async (u: unknown, o: unknown) => {
    if (String(u).includes("open-meteo")) {
      chiamate++;
      return fuori();
    }
    return veroFetch(u as RequestInfo, o as RequestInit);
  }) as typeof fetch;
  try {
    const { GET } = await import("@/app/api/ufficio/meteo/route");
    const meteo = async (loggato = true) => {
      const r = await GET(await richiesta("/api/ufficio/meteo", { loggato, ora }));
      return { status: r.status, j: await r.json() };
    };

    assert.equal((await meteo(false)).status, 401);
    assert.equal(chiamate, 0, "senza login nessuna chiamata fuori");

    assert.equal((await meteo()).j.tempo, null, "servizio giù: nessun tempo, nessun errore");
    assert.equal(chiamate, 1);
    ora += 4 * 60_000;
    await meteo();
    assert.equal(chiamate, 1, "l'errore si ricorda: dentro i 5 minuti non si richiama");

    ora += 2 * 60_000;
    fuori = json({ current: { time: "2026-12-09T22:00", weather_code: 45, temperature_2m: 3.6 } });
    const c = await meteo();
    assert.equal(chiamate, 2, "dopo 5 minuti si riprova");
    assert.deepEqual(c.j.tempo, { tipo: "nebbia", parola: "nebbia", gradi: 4, letto: "2026-12-09T22:00" });
    ora += 29 * 60_000;
    await meteo();
    assert.equal(chiamate, 2, "la lettura buona vale 30 minuti");

    ora += 2 * 60_000;
    fuori = json({ current: { time: "2026-12-09T22:31", weather_code: null, temperature_2m: null } });
    const d = await meteo();
    assert.equal(chiamate, 3);
    assert.equal(d.j.tempo, null, "un dato vuoto non diventa «sereno, 0 gradi»");

    ora += 6 * 60_000;
    fuori = json({ current: { time: "2026-12-09T22:37", weather_code: 3, temperature_2m: null } });
    const e = await meteo();
    assert.equal(e.j.tempo.gradi, null, "il cielo c'è, i gradi no: si dice il cielo e non si inventano i gradi");
  } finally {
    Date.now = veroNow;
    globalThis.fetch = veroFetch;
  }
});

// ── I lavori che il battito conta ───────────────────────────────────────────────────────────────────
// La pulizia dei compiti appesi (ramo dei senior) chiude in «errore» un compito rimasto aperto oltre l'ora: il senior
// non ha fatto niente, e nel battito diventava un giorno di lavoro. La domanda alla memoria lo lascia fuori.

test("battito: un compito appeso chiuso dalla pulizia non conta come lavoro; un errore vero e un lavoro fatto sì", async () => {
  const { leggiLavoriFinitiDal } = await import("@/lib/store");
  const { INIZIO_MOTIVO_ORFANO } = await import("@/lib/ufficio/battito");
  // La riga orfana è quella che scrive il giro dei senior, con la sua funzione: se un giorno la frase cambia lì e non
  // qui, la prova diventa rossa (collaudo del 10/12: costruita con la costante, restava verde comunque).
  const { motivoOrfano } = await import("@/lib/ufficio/turno");
  const base = { created_at: "2026-12-09T10:00:00Z", updated_at: "2026-12-09T11:30:00Z", tipo: "chat", richiesta: "[ufficio] Compito di Nicola per «seo»" };
  const nuove = [
    { ...base, id: "cccccccc-0000-4000-8000-000000000001", stato: "errore", esperto: "seo", risultato: motivoOrfano(61) },
    { ...base, id: "cccccccc-0000-4000-8000-000000000002", stato: "errore", esperto: "finanza", risultato: "Stripe non risponde: il conto non l'ho potuto leggere." },
    { ...base, id: "cccccccc-0000-4000-8000-000000000003", stato: "errore", esperto: "tech", risultato: null },
    { ...base, id: "cccccccc-0000-4000-8000-000000000004", stato: "fatto", esperto: "vendite", risultato: `Fatto. Non è «${INIZIO_MOTIVO_ORFANO}»: è arrivata.` },
  ];
  // E quaranta lavori fatti in più: la domanda deve chiedere il tetto che le si dà, non le ultime righe.
  for (let i = 0; i < 40; i++) nuove.push({ ...base, id: `dddddddd-0000-4000-8000-${String(i).padStart(12, "0")}`, stato: "fatto", esperto: "analista", risultato: "Fatto." });
  righe.push(...nuove);
  try {
    const lette = await leggiLavoriFinitiDal("2026-12-01T00:00:00.000Z", 1000);
    assert.ok(lette, "la memoria risponde");
    assert.equal(lette!.filter((r) => r.esperto === "analista").length, 40, "tutti i quaranta lavori dell'analista");
    const chi = lette!.map((r) => r.esperto).sort();
    assert.ok(!chi.includes("seo"), `il compito appeso del seo non è lavoro: ${chi.join(", ")}`);
    for (const nome of ["finanza", "tech", "vendite"]) assert.ok(chi.includes(nome), `${nome} conta: ${chi.join(", ")}`);
  } finally {
    righe.splice(righe.length - nuove.length, nuove.length);
  }
});

test("battito: se la memoria ne dà 1000, la lista è tagliata e il battito dice «non letti» invece di contare meno lavoro", async () => {
  const { leggiLavoriFinitiDal } = await import("@/lib/store");
  const { lavoriPerBattito } = await import("@/lib/ufficio/battito");
  const adesso = Date.parse("2026-12-10T00:00:00Z");
  const base = { created_at: "2026-12-09T10:00:00Z", updated_at: "2026-12-09T11:30:00Z", tipo: "chat", richiesta: "x", stato: "fatto", esperto: "analista", risultato: "Fatto." };
  const metti = (n: number) => Array.from({ length: n }, (_, i) => ({ ...base, id: `eeeeeeee-0000-4000-8000-${String(i).padStart(12, "0")}` }));
  const gia = (await lavoriPerBattito(leggiLavoriFinitiDal, adesso))?.length ?? 0; // le righe delle altre prove
  for (const [quante, attese] of [
    [999, 999],
    [1001, null],
  ] as const) {
    const nuove = metti(quante - gia);
    righe.push(...nuove);
    try {
      const lette = await lavoriPerBattito(leggiLavoriFinitiDal, adesso);
      assert.equal(lette === null ? null : lette.length, attese, `${quante} righe nella memoria`);
    } finally {
      righe.splice(righe.length - nuove.length, nuove.length);
    }
  }
});
