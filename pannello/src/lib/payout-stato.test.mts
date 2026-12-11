// La prova di lib/payout-stato.ts: il riquadro «Payout ai negozi» conta come pagato solo un bonifico vero.
// Il caso del 10/12/2026: 6 ordini di Pane Quotidiano in contanti, nessuno consegnato, uno annullato — la Home
// diceva 62,54 € pagati, i bonifici fatti erano 0 €.
import test from "node:test";
import assert from "node:assert/strict";
import { casellaPayout } from "./payout-stato.ts";

test("in attesa dei contanti dal fattorino non è un bonifico fatto", () => {
  assert.equal(casellaPayout({ payout_status: "AWAITING_REMITTANCE", delivery_status: "NEW" }), "non_ancora_dovuto");
  assert.equal(casellaPayout({ payout_status: "AWAITING_REMITTANCE", delivery_status: "READY" }), "non_ancora_dovuto");
  // Consegnato: i soldi sono in mano al fattorino e il negozio li deve ricevere.
  assert.equal(casellaPayout({ payout_status: "AWAITING_REMITTANCE", delivery_status: "DELIVERED" }), "dovuto");
});

test("l'ordine annullato esce dal conto", () => {
  assert.equal(casellaPayout({ payout_status: "AWAITING_REMITTANCE", delivery_status: "CANCELED" }), "annullato");
  assert.equal(casellaPayout({ payout_status: "HELD", delivery_status: "DELIVERED", canceled_at: "2026-06-24T10:00:00Z" }), "annullato");
});

test("versato solo col bonifico vero: Stripe o il lunedì a mano", () => {
  assert.equal(casellaPayout({ payout_status: "TRANSFERRED", delivery_status: "DELIVERED" }), "versato");
  assert.equal(casellaPayout({ payout_status: "PAID_MANUALLY", delivery_status: "DELIVERED" }), "versato");
  assert.equal(casellaPayout({ payout_status: null, payout_at: "2026-12-01T09:00:00Z", delivery_status: "DELIVERED" }), "versato");
  assert.equal(casellaPayout({ payout_status: "HELD", delivery_status: "DELIVERED" }), "dovuto");
  assert.equal(casellaPayout({ payout_status: "PROCESSING", delivery_status: "DELIVERED" }), "dovuto");
});

test("ripreso dal negozio è un rimborso, la ripresa fallita è un errore", () => {
  assert.equal(casellaPayout({ payout_status: "REVERSED", delivery_status: "DELIVERED" }), "rimborsato");
  assert.equal(casellaPayout({ payout_status: "REFUNDED", delivery_status: "CANCELED" }), "rimborsato");
  assert.equal(casellaPayout({ payout_status: "REVERSAL_FAILED", delivery_status: "DELIVERED" }), "fallito");
  assert.equal(casellaPayout({ payout_status: "FAILED", delivery_status: "DELIVERED" }), "fallito");
});

test("il ritiro pagato al banco non aspetta nessun bonifico", () => {
  assert.equal(casellaPayout({ payout_status: "CASH_IN_STORE", delivery_status: "DELIVERED" }), "al_banco");
});

test("i 6 ordini veri del 10/12: 0 € versati, 50,89 € non ancora dovuti, l'annullato fuori", () => {
  const ordini = [
    { payout_status: "AWAITING_REMITTANCE", delivery_status: "CANCELED", canceled_at: "2026-06-24T12:00:00Z", seller_payout_cents: 1165 },
    { payout_status: "AWAITING_REMITTANCE", delivery_status: "READY", seller_payout_cents: 715 },
    { payout_status: "AWAITING_REMITTANCE", delivery_status: "NEW", seller_payout_cents: 981 },
    { payout_status: "AWAITING_REMITTANCE", delivery_status: "READY", seller_payout_cents: 981 },
    { payout_status: "AWAITING_REMITTANCE", delivery_status: "NEW", seller_payout_cents: 1062 },
    { payout_status: "AWAITING_REMITTANCE", delivery_status: "NEW", seller_payout_cents: 1350 },
  ];
  const somma = (c: string) => ordini.filter((o) => casellaPayout(o) === c).reduce((s, o) => s + o.seller_payout_cents, 0);
  assert.equal(somma("versato"), 0);
  assert.equal(somma("non_ancora_dovuto"), 5089);
  assert.equal(somma("annullato"), 1165);
  assert.equal(somma("dovuto"), 0);
});
