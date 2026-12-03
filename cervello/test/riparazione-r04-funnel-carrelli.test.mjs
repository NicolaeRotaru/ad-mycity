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

const { GET } = await import(pathToFileURL(join(SRC, "app/api/metriche/funnel/route.ts")).href);
// Orologio finto: «adesso» e' una data fissa passata, mai l'orologio vero.
const ADESSO = Date.parse("2026-11-20T12:00:00.000Z");
const realeNow = Date.now;
test.beforeEach(() => { Date.now = () => ADESSO; });
test.afterEach(() => { Date.now = realeNow; });
const carrelli = (n) => Array.from({ length: n }, () => ({ recovered: false, last_activity: "2026-11-19T10:00:00.000Z" }));

test("il filtro dei sette giorni e dei recuperati viaggia nella domanda al database", async () => {
  const chieste = fintoDatabase({ orders: [], abandoned_carts: carrelli(2) });
  const r = await GET();
  const c = chieste.filter((x) => x.tabella === "abandoned_carts");
  assert.equal(c.length, 1);
  const u = new URL(c[0].url);
  assert.equal(u.searchParams.get("last_activity"), "gte.2026-11-13T12:00:00.000Z");
  assert.equal(u.searchParams.get("recovered"), "not.is.true");
  assert.equal(r.carrelli_abbandonati_7g, 2);
  assert.equal(r.carrelli_misurati, true);
});

test("diecimila righe tornate = tagliato: il numero esce null e non misurato, mai 10000", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(10000) }, { contentRange: { abandoned_carts: "0-9999/25000" } });
  const r = await GET();
  assert.equal(r.carrelli_abbandonati_7g, null);
  assert.equal(r.carrelli_misurati, false);
  assert.equal(r.carrelli_troncato, true);
});

test("diecimila righe senza totale dichiarato: sospetto, null", async () => {
  fintoDatabase({ orders: [], abandoned_carts: carrelli(10000) });
  const r = await GET();
  assert.equal(r.carrelli_abbandonati_7g, null);
});

test("lettura fallita: null, non zero", async () => {
  fintoDatabase({ orders: [], abandoned_carts: [] });
  const vecchia = globalThis.fetch;
  globalThis.fetch = async (url, i) => (String(url).includes("abandoned_carts") ? new Response("{}", { status: 500 }) : vecchia(url, i));
  const r = await GET();
  assert.equal(r.carrelli_abbandonati_7g, null);
  assert.equal(r.carrelli_misurati, false);
});
