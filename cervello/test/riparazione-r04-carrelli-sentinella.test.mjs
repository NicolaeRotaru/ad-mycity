import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import { existsSync } from "node:fs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = join(REPO, "pannello/src");
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === "next/server") return { url: "data:text/javascript,export const NextResponse = { json: (o) => o };", shortCircuit: true };
    if (spec === "next/headers") return { url: "data:text/javascript,export const cookies = async () => ({ get: () => undefined });", shortCircuit: true };
    if (spec.startsWith("@/")) {
      const base = join(SRC, spec.slice(2));
      for (const e of [".ts", ".tsx", "/index.ts", ""]) if (existsSync(base + e)) return { url: pathToFileURL(base + e).href, shortCircuit: true };
    }
    try { return next(spec, ctx); } catch (e) {
      if (e?.code !== "ERR_MODULE_NOT_FOUND" && e?.code !== "ERR_UNSUPPORTED_DIR_IMPORT") throw e;
      for (const x of spec.startsWith(".") ? [".ts", ".tsx", "/index.ts"] : [".js", ".mjs"]) { try { return next(spec + x, ctx); } catch {} }
      throw e;
    }
  },
});
process.env.MARKETPLACE_SUPABASE_URL = "https://finto.supabase.test";
process.env.MARKETPLACE_SUPABASE_KEY = "chiave-finta";
delete process.env.PANNELLO_DEMO;

// Con la lettura dei carrelli tagliata dal tetto, `carrelli` deve restare un NUMERO VERO (il conto
// del database, con gli stessi filtri della lettura normale): se esce vuoto, la sentinella e
// l'allarme lo leggono come 0 e con 25.000 carrelli abbandonati tacciono.

const COLONNE = {
  orders: ["total_price", "payment_status", "delivery_status", "created_at", "delivered_at", "user_id"],
  profiles: ["role", "created_at"],
  store_reviews: ["rating"],
  abandoned_carts: ["user_id", "cart_data", "cart_total", "last_activity", "recovery_email_sent_at", "recovered", "recovered_at"],
};
// Finto PostgREST che rispetta i filtri come il vero: `recovered=not.is.true`, `last_activity=gte.`,
// `limit`, un tetto del server (`maxRighe`, come il max-rows di Supabase) e il Content-Range con il
// totale quando si chiede `count=exact` (`senzaTotale` lo rende «*», come un conto non disponibile).
function fintoDatabase(dati, opz = {}) {
  const chieste = [];
  globalThis.fetch = async (url, init) => {
    const u = new URL(String(url));
    const tabella = u.pathname.split("/").pop();
    const prefer = (init?.headers || {}).Prefer;
    chieste.push({ tabella, qs: decodeURIComponent(u.search) });
    const select = (u.searchParams.get("select") || "").split(",").filter(Boolean);
    const male = select.filter((c) => !(COLONNE[tabella] || []).includes(c));
    if (male.length) return new Response(JSON.stringify({ code: "42703", message: `column ${tabella}.${male[0]} does not exist` }), { status: 400 });
    let righe = dati[tabella] || [];
    if (u.searchParams.get("recovered") === "not.is.true") righe = righe.filter((r) => r.recovered !== true);
    const gte = u.searchParams.get("last_activity");
    if (gte?.startsWith("gte.")) righe = righe.filter((r) => Date.parse(r.last_activity) >= Date.parse(gte.slice(4)));
    const totale = righe.length;
    const limite = Math.min(Number(u.searchParams.get("limit") || Infinity), opz.maxRighe ?? Infinity);
    const pagina = righe.slice(0, limite).map((r) => Object.fromEntries(select.map((c) => [c, r[c]])));
    const intest = { "content-type": "application/json" };
    if (prefer === "count=exact") {
      const dove = pagina.length ? `0-${pagina.length - 1}` : "*";
      intest["content-range"] = `${dove}/${opz.senzaTotale ? "*" : totale}`;
    }
    return new Response(JSON.stringify(pagina), { status: 200, headers: intest });
  };
  return chieste;
}

console.error = () => {};
const { getMetriche, leggiCarrelli } = await import(pathToFileURL(join(SRC, "lib/marketplace-db.ts")).href);
const { azioniDaSentinelle } = await import(pathToFileURL(join(SRC, "lib/sentinelle.ts")).href);
const { GET: alertGET } = await import(pathToFileURL(join(SRC, "app/api/alert/route.ts")).href);

const GIORNO = 86400000;
const fa = (g) => new Date(Date.now() - g * GIORNO).toISOString();
// `abb` carrelli abbandonati e `rec` recuperati; `vecchi` abbandonati fuori dalla settimana.
function carrelli(abb, rec, vecchi = 0) {
  const out = [];
  for (let i = 0; i < abb; i++) out.push({ recovered: i % 2 ? false : null, last_activity: fa(1), recovered_at: null });
  for (let i = 0; i < rec; i++) out.push({ recovered: true, last_activity: fa(2), recovered_at: fa(1) });
  for (let i = 0; i < vecchi; i++) out.push({ recovered: false, last_activity: fa(20), recovered_at: null });
  return out;
}
const carrelliDi = (chieste) => chieste.filter((c) => c.tabella === "abandoned_carts");

test("25.000 carrelli (20.000 abbandonati), lettura tagliata: il numero e' 20000 e sentinella e allarme scattano", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(20000, 5000) });
  const m = await getMetriche();
  assert.equal(m.connected, true);
  assert.equal(m.carrelli_troncato, true);
  assert.equal(m.carrelli, 20000);
  const s = azioniDaSentinelle(m).find((a) => a.id === "S-carrelli");
  assert.ok(s, "la sentinella dei carrelli deve scattare");
  assert.match(s.titolo, /20000/);
  const r = await alertGET();
  const a = (r.alert || []).find((x) => x.id === "S-carrelli");
  assert.ok(a, "l'allarme dei carrelli deve scattare");
  assert.match(a.titolo, /20000/);
});

test("sotto le diecimila righe le due strade danno lo stesso numero (righe contate e conto del database)", async () => {
  const dati = { orders: [], abandoned_carts: carrelli(200, 100) };
  fintoDatabase(dati);
  const intera = await getMetriche();
  assert.equal(intera.carrelli_troncato, false);
  // Stessi dati, ma il server taglia a 100 righe: si passa dalla domanda di solo conto.
  const chieste = fintoDatabase(dati, { maxRighe: 100 });
  const tagliata = await getMetriche();
  assert.equal(tagliata.carrelli_troncato, true);
  assert.equal(intera.carrelli, 200);
  assert.equal(tagliata.carrelli, intera.carrelli);
  assert.ok(carrelliDi(chieste).some((c) => /recovered=not\.is\.true/.test(c.qs) && /limit=1(&|$)/.test(c.qs)));
});

test("la domanda di solo conto usa la stessa finestra di tempo della lettura", async () => {
  const daMs = Date.now() - 7 * GIORNO;
  const dati = { abandoned_carts: carrelli(150, 50, 400) };
  fintoDatabase(dati);
  const intera = await leggiCarrelli({ daMs });
  const chieste = fintoDatabase(dati, { maxRighe: 100 });
  const tagliata = await leggiCarrelli({ daMs });
  assert.equal(intera.troncato, false);
  assert.equal(tagliata.troncato, true);
  assert.equal(intera.abbandonatiTotale, 150); // i 400 vecchi stanno fuori dalla finestra
  assert.equal(tagliata.abbandonatiTotale, 150);
  const finestra = (qs) => /last_activity=gte\.([^&]+)/.exec(qs)?.[1];
  const [lettura, ...resto] = carrelliDi(chieste);
  const conto = resto.find((c) => /limit=1(&|$)/.test(c.qs));
  assert.ok(conto, "deve partire la domanda di solo conto");
  assert.equal(finestra(conto.qs), finestra(lettura.qs));
});

test("se il database non da' il totale («*») il numero resta vuoto: non misurato, non zero", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(10000, 0) }, { senzaTotale: true });
  const m = await getMetriche();
  assert.equal(m.carrelli_troncato, true);
  assert.equal(m.carrelli, undefined);
});
