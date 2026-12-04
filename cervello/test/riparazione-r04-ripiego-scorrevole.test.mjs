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

// La memoria del ripiego «manca la migrazione 148» si accende solo quando la domanda precisa e'
// PARTITA ed e' stata RIFIUTATA per la colonna che manca. Non quando la sonda e' saltata (la
// Cabina legge ogni 60 secondi: la memoria scivolerebbe per sempre) e non su un 500 passeggero.

const COLONNE = {
  orders: ["total_price", "payment_status", "delivery_status", "created_at", "delivered_at", "user_id"],
  profiles: ["role", "created_at"],
  store_reviews: ["rating"],
  abandoned_carts: ["user_id", "cart_data", "cart_total", "last_activity", "recovery_email_sent_at", "recovered", "recovered_at"],
};
// Finto PostgREST. `stato.con148` dice se la colonna recovered_at c'e' (si cambia a meta' prova);
// `stato.guasti500` quante domande PRECISE (con recovered_at) rispondono 500 prima di tornare buone.
function fintoDatabase(dati, stato) {
  const precise = [];
  globalThis.fetch = async (url) => {
    const u = new URL(String(url));
    const tabella = u.pathname.split("/").pop();
    const select = (u.searchParams.get("select") || "").split(",").filter(Boolean);
    if (tabella === "abandoned_carts" && select.includes("recovered_at")) {
      precise.push(Date.now());
      if (stato.guasti500 > 0) {
        stato.guasti500--;
        return new Response(JSON.stringify({ message: "upstream timeout" }), { status: 500 });
      }
    }
    const ok = tabella === "abandoned_carts" && !stato.con148 ? COLONNE.abandoned_carts.filter((c) => c !== "recovered_at") : COLONNE[tabella] || [];
    const male = select.filter((c) => !ok.includes(c));
    if (male.length) return new Response(JSON.stringify({ code: "42703", message: `column ${tabella}.${male[0]} does not exist` }), { status: 400 });
    const righe = (dati[tabella] || []).map((r) => Object.fromEntries(select.map((c) => [c, r[c]])));
    return new Response(JSON.stringify(righe), { status: 200, headers: { "content-type": "application/json" } });
  };
  return precise;
}

console.error = () => {};
const { getMetriche } = await import(pathToFileURL(join(SRC, "lib/marketplace-db.ts")).href);
const MIN = 60 * 1000;
const realeNow = Date.now;
// Ogni caso parte molte ore dopo il precedente: la memoria (10 minuti) del caso prima e' scaduta.
let giro = 0;
let INIZIO = 0;
let ora = 0;
test.beforeEach(() => { INIZIO = Date.parse("2026-11-20T12:00:00.000Z") + giro++ * 6 * 3600000; ora = INIZIO; Date.now = () => ora; });
test.afterEach(() => { Date.now = realeNow; });
const carrelli = () => [
  { recovered: false, last_activity: new Date(INIZIO - 2 * 86400000).toISOString(), recovered_at: null },
  { recovered: true, last_activity: new Date(INIZIO - 3 * 86400000).toISOString(), recovered_at: new Date(INIZIO - 86400000).toISOString() },
];

test("Cabina aperta che legge ogni minuto senza la 148: dopo dieci minuti la domanda precisa si riprova", async () => {
  const stato = { con148: false, guasti500: 0 };
  const precise = fintoDatabase({ abandoned_carts: carrelli() }, stato);
  let ultima;
  for (let m = 0; m <= 12; m++) {
    ora = INIZIO + m * MIN;
    if (m === 5) stato.con148 = true; // Nicola applica la migrazione 148 a Cabina aperta
    ultima = await getMetriche();
  }
  // Minuto 0: sonda rifiutata (manca la colonna); minuti 1-9 saltata; minuto 10: la memoria e'
  // scaduta e si riprova (da li' la 148 c'e' e la domanda precisa riesce a ogni lettura).
  const minuti = precise.map((t) => (t - INIZIO) / MIN);
  assert.deepEqual(minuti.filter((m) => m < 10), [0]);
  assert.equal(minuti.includes(10), true);
  // E la 148 applicata si vede: i recuperi tornano un numero invece di «—».
  assert.equal(ultima.carrelli_recuperati_7g, 1);
});

test("un 500 passeggero della domanda precisa non spegne la sonda: la lettura dopo la riprova", async () => {
  const stato = { con148: true, guasti500: 1 };
  const precise = fintoDatabase({ abandoned_carts: carrelli() }, stato);
  const prima = await getMetriche();
  assert.equal(prima.carrelli_recuperati_7g, undefined); // il guasto vale per questa lettura sola
  ora = INIZIO + 1 * MIN;
  const dopo = await getMetriche();
  assert.equal(precise.length, 2);
  assert.equal(dopo.carrelli_recuperati_7g, 1);
});
