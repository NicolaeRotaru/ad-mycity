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

const COLONNE = {
  orders: ["total_price", "payment_status", "delivery_status", "created_at", "delivered_at", "user_id"],
  profiles: ["role", "created_at"],
  store_reviews: ["rating"],
  abandoned_carts: ["user_id", "cart_data", "cart_total", "last_activity", "recovery_email_sent_at", "recovered", "recovered_at"],
};
// Finto PostgREST: rifiuta colonne che non esistono, registra ogni domanda.
// `opz.senza148` toglie recovered_at; `opz.contentRange[tabella]` aggiunge l'intestazione.
function fintoDatabase(dati, opz = {}) {
  const chieste = [];
  const colonne = { ...COLONNE };
  if (opz.senza148) colonne.abandoned_carts = colonne.abandoned_carts.filter((c) => c !== "recovered_at");
  globalThis.fetch = async (url, init) => {
    const u = new URL(String(url));
    const tabella = u.pathname.split("/").pop();
    chieste.push({ tabella, qs: u.search, url: String(url), prefer: (init?.headers || {}).Prefer });
    const select = (u.searchParams.get("select") || "").split(",").filter(Boolean);
    const ok = colonne[tabella] || [];
    const male = select.filter((c) => !ok.includes(c));
    if (male.length) return new Response(JSON.stringify({ message: `column ${tabella}.${male[0]} does not exist` }), { status: 400 });
    const righe = (dati[tabella] || []).map((r) => (r === null ? null : Object.fromEntries(select.map((c) => [c, r[c]]))));
    const intest = { "content-type": "application/json" };
    if (opz.contentRange?.[tabella]) intest["content-range"] = opz.contentRange[tabella];
    return new Response(JSON.stringify(righe), { status: 200, headers: intest });
  };
  return chieste;
}
const MS = (n) => n * 86400000;
const ISO = (g) => new Date(Date.now() - MS(g)).toISOString();

// Il finto database rifiuta la colonna che manca e il modulo lo scrive nei registri: qui non serve vederlo.
console.error = () => {};
const { getMetriche } = await import(pathToFileURL(join(SRC, "lib/marketplace-db.ts")).href);
const ADESSO = Date.parse("2026-11-20T12:00:00.000Z");
const realeNow = Date.now;
// Ogni caso parte un'ora dopo il precedente: la memoria del ripiego (10 minuti) del caso prima e' scaduta.
let giro = 0;
let INIZIO = ADESSO;
let ora = ADESSO;
test.beforeEach(() => { INIZIO = ADESSO + giro++ * 3600000; ora = INIZIO; Date.now = () => ora; });
test.afterEach(() => { Date.now = realeNow; });
const cart = [{ recovered: false, last_activity: "2026-11-19T10:00:00.000Z" }];
const suiCarrelli = (chieste) => chieste.filter((c) => c.tabella === "abandoned_carts");

test("senza la 148, due aperture della Cabina fanno 3 domande ai carrelli e non 4", async () => {
  const chieste = fintoDatabase({ orders: [], abandoned_carts: cart }, { senza148: true });
  const a = await getMetriche();
  const b = await getMetriche();
  assert.equal(suiCarrelli(chieste).length, 3);
  assert.equal(a.carrelli, 1);
  assert.equal(b.carrelli, 1);
  assert.equal(b.carrelli_recuperati_7g, undefined); // il QUANDO dei recuperi resta «non lo so»
});

test("dopo il tempo di memoria si riprova la domanda precisa (la 148 puo' essere arrivata)", async () => {
  const chieste = fintoDatabase({ orders: [], abandoned_carts: cart }, { senza148: true });
  await getMetriche();
  ora = INIZIO + 11 * 60 * 1000;
  await getMetriche();
  assert.equal(suiCarrelli(chieste).length, 4);
});

test("con la 148 applicata si fa una domanda sola per apertura e si hanno i recuperi", async () => {
  const chieste = fintoDatabase({ orders: [], abandoned_carts: cart });
  const m = await getMetriche();
  await getMetriche();
  assert.equal(suiCarrelli(chieste).length, 2);
  assert.notEqual(m.carrelli_recuperati_7g, undefined);
});

test("se anche il ripiego fallisce (rete) non si ricorda nulla: la volta dopo si riprova la precisa", async () => {
  const chieste = fintoDatabase({ orders: [], abandoned_carts: cart }, { senza148: true });
  const buona = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("rete giu'"); };
  await getMetriche();
  globalThis.fetch = buona;
  const chieste2 = fintoDatabase({ orders: [], abandoned_carts: cart }, { senza148: true });
  await getMetriche();
  assert.equal(suiCarrelli(chieste2).length, 2); // precisa (fallita) + ripiego: la sonda non era stata saltata
  void chieste;
});
