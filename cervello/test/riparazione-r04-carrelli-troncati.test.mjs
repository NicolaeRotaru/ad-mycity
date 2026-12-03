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

const { getMetriche } = await import(pathToFileURL(join(SRC, "lib/marketplace-db.ts")).href);
const carrelli = (n) => Array.from({ length: n }, () => ({ recovered: false, last_activity: ISO(1), recovered_at: null }));

test("diecimila righe e un Content-Range da 25000: la Cabina non dice 10000 come totale", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(10000) }, { contentRange: { abandoned_carts: "0-9999/25000" } });
  const m = await getMetriche();
  assert.equal(m.connected, true);
  assert.notEqual(m.carrelli, 10000);
  // Il totale lo da' il conto del database (qui ogni domanda sui carrelli dichiara 25000), non le righe.
  assert.equal(m.carrelli, 25000);
  assert.equal(m.carrelli_7g, undefined);
  assert.equal(m.carrelli_troncato, true);
});

test("diecimila righe senza dichiarazione del totale: sospetto, quindi «non so»", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(10000) });
  const m = await getMetriche();
  assert.equal(m.carrelli, undefined);
  assert.equal(m.carrelli_troncato, true);
});

test("diecimila righe che sono TUTTE (Content-Range /10000): il conto vale", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(10000) }, { contentRange: { abandoned_carts: "0-9999/10000" } });
  const m = await getMetriche();
  assert.equal(m.carrelli, 10000);
  assert.equal(m.carrelli_troncato, false);
});

test("poche righe: il conto esce e il segnale e' spento", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(3) });
  const m = await getMetriche();
  assert.equal(m.carrelli, 3);
  assert.equal(m.carrelli_troncato, false);
});

test("la domanda dei carrelli chiede il totale al database", async () => {
  const chieste = fintoDatabase({ orders: [], abandoned_carts: carrelli(1) });
  await getMetriche();
  assert.ok(chieste.filter((c) => c.tabella === "abandoned_carts").every((c) => c.prefer === "count=exact"));
});
