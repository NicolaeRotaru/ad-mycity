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

const dormiente = (data) => ({ total_price: 30, payment_status: "PAID", delivery_status: "DELIVERED", created_at: data, user_id: "dorme" });

test("un ordine con la data illeggibile non toglie il cliente dormiente dal conto", async () => {
  fintoDatabase({ orders: [dormiente(ISO(60)), dormiente("ieri sera")], abandoned_carts: [] });
  const m = await getMetriche();
  assert.equal(m.connected, true);
  assert.equal(m.clienti_dormienti, 1);
});

test("controprova: senza la riga storta il conto e' lo stesso", async () => {
  fintoDatabase({ orders: [dormiente(ISO(60))], abandoned_carts: [] });
  assert.equal((await getMetriche()).clienti_dormienti, 1);
});

test("un cliente con un ordine recente non e' dormiente, anche con una riga storta", async () => {
  fintoDatabase({ orders: [dormiente(ISO(1)), dormiente("boh"), dormiente(null)], abandoned_carts: [] });
  assert.equal((await getMetriche()).clienti_dormienti, 0);
});
