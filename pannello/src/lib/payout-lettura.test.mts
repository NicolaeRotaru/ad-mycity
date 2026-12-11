// IL RIQUADRO «PAYOUT AI NEGOZI» PROVATO DALLA LETTURA VERA (secondo collaudo dell'11/12/2026).
//
// payout-stato.test.mts prova il conto. Questa prova la strada che lo porta al Pannello: `getRiconciliazionePayout`
// chiede gli ordini al marketplace e passa le righe al conto. Il collaudo aveva rimesso la funzione vecchia, tolto
// una colonna dalla domanda e forzato «consegnato» nel passaggio: la prova del conto restava verde in tutti e tre i
// casi. Qui il marketplace finto risponde come PostgREST: dà solo le colonne chieste, e rifiuta la domanda intera
// (400) se una colonna non esiste — com'è successo coi carrelli, 1.792 errori in un giorno.
import "./caricatore-rotte.mts";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";

/** Le colonne di `orders` che la lettura usa, come le ha il database del sito (lib/database.types.ts). */
const COLONNE = new Set([
  "id", "payment_status", "payment_method", "seller_payout_cents", "seller_payout_reversed_cents", "payout_status",
  "payout_at", "delivery_status", "canceled_at", "pickup_in_store", "refunded_amount_cents", "cash_collected_cents",
  "total_price", "created_at",
]);

const cod = (delivery_status: string, seller_payout_cents: number, extra: Record<string, unknown> = {}) => ({
  payment_status: "PENDING", payment_method: "cod", payout_status: "AWAITING_REMITTANCE", payout_at: null,
  delivery_status, canceled_at: null, pickup_in_store: false, seller_payout_cents, seller_payout_reversed_cents: 0,
  refunded_amount_cents: 0, cash_collected_cents: 0, total_price: seller_payout_cents / 100, created_at: "2026-12-10T10:00:00Z",
  ...extra,
});

const ORDINI = [
  // I 6 ordini veri dell'11/12: uno annullato, cinque non consegnati, nessun contante versato dal rider.
  cod("CANCELED", 1165, { canceled_at: "2026-06-24T12:00:00Z", created_at: "2026-06-24T10:00:00Z" }),
  cod("READY", 715), cod("NEW", 981), cod("READY", 981), cod("NEW", 1062), cod("NEW", 1350),
  // Tre ordini inventati per i casi che i veri non hanno ancora.
  cod("DELIVERED", 2000, { payment_status: "PAID", payment_method: "card", payout_status: null }), // carta, consegnato, bonifico da fare
  cod("DELIVERED", 1500, { payment_status: "PAID", payment_method: "card", payout_status: "TRANSFERRED", payout_at: "2026-12-09T08:00:00Z", seller_payout_reversed_cents: 400 }),
  cod("DELIVERED", 900, { pickup_in_store: true, cash_collected_cents: 900 }), // ritiro pagato in contanti al banco
];

const viste: string[] = [];
const veroFetch = globalThis.fetch;

before(() => {
  process.env.MARKETPLACE_SUPABASE_URL = "https://marketplace.prova";
  process.env.MARKETPLACE_SUPABASE_KEY = "chiave-finta";
  globalThis.fetch = (async (indirizzo: unknown) => {
    const u = new URL(String(indirizzo));
    viste.push(u.pathname + u.search);
    if (u.pathname !== "/rest/v1/orders") return new Response("[]", { status: 200 });
    const chieste = (u.searchParams.get("select") ?? "").split(",").filter(Boolean);
    const mancante = chieste.find((c) => !COLONNE.has(c));
    if (mancante) return new Response(JSON.stringify({ message: `column orders.${mancante} does not exist` }), { status: 400 });
    const righe = ORDINI.map((o) => Object.fromEntries(chieste.map((c) => [c, (o as Record<string, unknown>)[c] ?? null])));
    return new Response(JSON.stringify(righe), { status: 200, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
});
after(() => {
  globalThis.fetch = veroFetch;
});

test("la lettura vera: conta solo il bonifico partito, toglie lo storno, lascia fuori annullati e banco", async () => {
  const { getRiconciliazionePayout } = await import("@/lib/marketplace-db");
  const r = await getRiconciliazionePayout();
  assert.equal(r.connected, true, `lettura spenta: ${r.error ?? ""}`);
  assert.ok(viste.some((v) => v.startsWith("/rest/v1/orders?")), "la lettura non ha chiesto gli ordini");
  const q = r.riepilogo;
  // Versato: solo il TRANSFERRED, 15 € meno 4 di storno.
  assert.equal(q.completati, 1);
  assert.equal(q.euro_completati, 11);
  // In attesa: solo l'ordine con carta consegnato. I contanti non consegnati non sono ancora dovuti.
  assert.equal(q.in_attesa, 1);
  assert.equal(q.euro_in_attesa, 20);
  assert.equal(q.non_ancora_dovuti, 5);
  assert.equal(q.euro_non_ancora_dovuti, 50.89);
  assert.equal(q.annullati_esclusi, 1);
  assert.equal(q.al_banco, 1);
});
