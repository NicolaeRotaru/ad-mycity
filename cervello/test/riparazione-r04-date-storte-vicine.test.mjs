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

// In «Retention» il totale degli ordini e gli ordini per cliente contano solo le righe con la data
// leggibile: tolto il cliente fantasma dal denominatore, una riga storta nel numeratore farebbe
// dire a un cliente con un ordine solo che ne ha due.

function fintoDatabase(dati) {
  globalThis.fetch = async (url) => {
    const u = new URL(String(url));
    const tabella = u.pathname.split("/").pop();
    const select = (u.searchParams.get("select") || "").split(",").filter(Boolean);
    const righe = (dati[tabella] || []).map((r) => Object.fromEntries(select.map((c) => [c, r[c]])));
    return new Response(JSON.stringify(righe), { status: 200, headers: { "content-type": "application/json" } });
  };
}
const fa = (g) => new Date(Date.parse("2026-11-20T12:00:00.000Z") - g * 86400000).toISOString();
const ord = (user_id, created_at, total_price = 100) => ({ user_id, created_at, total_price, payment_status: "PAID" });

console.error = () => {};
const { getRetention } = await import(pathToFileURL(join(SRC, "lib/marketplace-db.ts")).href);

test("un cliente con un ordine e una riga storta di un altro: un ordine valido, un ordine per cliente", async () => {
  fintoDatabase({ orders: [ord("a", fa(3)), ord("fantasma", "ieri sera")] });
  const r = await getRetention();
  assert.equal(r.connected, true);
  assert.equal(r.clienti_paganti, 1);
  assert.equal(r.ordini_validi, 1);
  assert.equal(r.ordini_per_cliente, 1);
});

test("la riga storta dello stesso cliente non gli aggiunge un ordine", async () => {
  fintoDatabase({ orders: [ord("a", fa(3)), ord("a", fa(9)), ord("a", "boh"), ord("b", fa(1))] });
  const r = await getRetention();
  assert.equal(r.clienti_paganti, 2);
  assert.equal(r.ordini_validi, 3);
  assert.equal(r.ordini_per_cliente, 1.5);
  // Il totale e' sempre la somma della distribuzione pesata (uno + 2*due), mai di piu'.
  assert.equal(r.ordini_validi, r.distribuzione.uno + 2 * r.distribuzione.due);
});
