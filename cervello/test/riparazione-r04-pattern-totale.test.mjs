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

const { getPatternOrari } = await import(pathToFileURL(join(SRC, "lib/marketplace-db.ts")).href);
const somma = (a) => a.reduce((x, y) => x + y, 0);
const ord = (created_at, payment_status = "PAID") => ({ created_at, payment_status });

test("il totale dei pattern orari e' la somma delle barre, anche con una data illeggibile", async () => {
  fintoDatabase({ orders: [ord("2026-11-02T09:15:00Z"), ord("2026-11-03T18:40:00Z"), ord("ieri sera")] });
  const p = await getPatternOrari();
  assert.equal(p.connected, true);
  assert.equal(p.totale, 2);
  assert.equal(p.totale, somma(p.per_ora));
  assert.equal(p.totale, somma(p.per_giorno));
});

test("le righe FAILED e quelle senza data restano fuori dal totale", async () => {
  fintoDatabase({ orders: [ord("2026-11-02T09:15:00Z"), ord("2026-11-02T10:00:00Z", "FAILED"), ord(null), ord("")] });
  const p = await getPatternOrari();
  assert.equal(p.totale, 1);
  assert.equal(p.totale, somma(p.per_ora));
});

test("tutte le righe storte: totale 0 e nessuna ora di punta inventata", async () => {
  fintoDatabase({ orders: [ord("boh"), ord("??")] });
  const p = await getPatternOrari();
  assert.equal(p.totale, 0);
  assert.equal(p.ora_di_punta, null);
});
