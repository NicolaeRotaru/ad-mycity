// La prova di lib/payout-stato.ts: il riquadro «Payout ai negozi» conta come pagato solo un bonifico vero.
// Il caso del 10/12/2026: 6 ordini di Pane Quotidiano in contanti, nessuno consegnato, uno annullato — la Home
// diceva 62,54 € pagati, i bonifici fatti erano 0 €. La prova chiama `riepilogoPayout`, cioè il conto che il
// riquadro mostra: rimettendo la regola vecchia (la parola «remit», niente consegna, niente annullati) diventa rossa.
import test from "node:test";
import assert from "node:assert/strict";
import { casellaPayout, riepilogoPayout } from "./payout-stato.ts";

const cod = (delivery_status: string, seller_payout_cents: number, extra: Record<string, unknown> = {}) => ({
  payment_status: "PENDING",
  payment_method: "cod",
  payout_status: "AWAITING_REMITTANCE",
  payout_at: null,
  delivery_status,
  seller_payout_cents,
  created_at: "2026-11-20T10:00:00Z",
  ...extra,
});

/** I 6 ordini veri del database del marketplace, letti l'11/12/2026. */
const ORDINI_VERI = [
  cod("CANCELED", 1165, { canceled_at: "2026-06-24T12:00:00Z", created_at: "2026-06-24T10:00:00Z" }),
  cod("READY", 715),
  cod("NEW", 981),
  cod("READY", 981),
  cod("NEW", 1062),
  cod("NEW", 1350),
];

test("i 6 ordini veri: 0 € versati, 50,89 € non ancora dovuti, l'annullato fuori", () => {
  const r = riepilogoPayout(ORDINI_VERI, Date.parse("2026-11-24T10:00:00Z")).riepilogo;
  assert.equal(r.completati, 0);
  assert.equal(r.euro_completati, 0);
  assert.equal(r.in_attesa, 0);
  assert.equal(r.euro_in_attesa, 0);
  assert.equal(r.non_ancora_dovuti, 5);
  assert.equal(r.euro_non_ancora_dovuti, 50.89);
  assert.equal(r.annullati_esclusi, 1);
  // Prima che passi una settimana dalla data degli ordini, nessun avviso.
  assert.deepEqual(riepilogoPayout(ORDINI_VERI, Date.parse("2026-11-19T10:00:00Z")).anomalie, []);
});

test("un ordine non consegnato da più di una settimana fa un avviso, come prima quando era «in attesa»", () => {
  const ordini = [cod("READY", 715, { created_at: "2026-11-13T10:00:00Z" }), cod("NEW", 1350, { created_at: "2026-12-01T10:00:00Z" })];
  const a = riepilogoPayout(ordini, Date.parse("2026-12-11T10:00:00Z")).anomalie;
  assert.equal(a.length, 1);
  assert.match(a[0].testo, /^2 ordini non consegnati da più di 7 giorni — €20,65|^2 ordini non consegnati da più di 7 giorni — €20\.65/);
  assert.deepEqual(riepilogoPayout(ordini, Date.parse("2026-11-15T10:00:00Z")).anomalie, []);
});

test("in attesa dei contanti dal fattorino non è un bonifico fatto", () => {
  for (const d of ["NEW", "READY", "ACCEPTED", "PICKED_UP", "OUT_FOR_DELIVERY"]) assert.equal(casellaPayout(cod(d, 100)), "non_ancora_dovuto", d);
  // Consegnato: i soldi sono in mano al fattorino e il negozio li deve ricevere.
  assert.equal(casellaPayout(cod("DELIVERED", 100)), "dovuto");
});

test("l'ordine annullato esce dal conto", () => {
  assert.equal(casellaPayout(cod("CANCELED", 100)), "annullato");
  assert.equal(casellaPayout({ payout_status: "HELD", delivery_status: "DELIVERED", canceled_at: "2026-06-24T10:00:00Z" }), "annullato");
});

test("versato solo col bonifico vero: Stripe o il lunedì a mano, anche scritto minuscolo", () => {
  assert.equal(casellaPayout({ payout_status: "TRANSFERRED", delivery_status: "DELIVERED" }), "versato");
  assert.equal(casellaPayout({ payout_status: "transferred", delivery_status: "DELIVERED" }), "versato");
  assert.equal(casellaPayout({ payout_status: "PAID_MANUALLY", delivery_status: "DELIVERED" }), "versato");
  // Il bonifico partito resta partito anche se poi l'ordine è annullato: come nel sito.
  assert.equal(casellaPayout({ payout_status: "TRANSFERRED", delivery_status: "CANCELED" }), "versato");
  // Una riga vecchia senza stato ma con la data del bonifico.
  assert.equal(casellaPayout({ payout_status: null, payout_at: "2026-12-01T09:00:00Z", delivery_status: "DELIVERED" }), "versato");
  for (const s of ["HELD", "PROCESSING", "PENDING", null]) assert.equal(casellaPayout({ payout_status: s, delivery_status: "DELIVERED" }), "dovuto", String(s));
});

test("la data del bonifico non basta se lo stato dice altro: il ritiro al banco con la commissione regolata", () => {
  assert.equal(casellaPayout({ payout_status: "CASH_IN_STORE", payout_at: "2026-12-01T09:00:00Z", delivery_status: "DELIVERED" }), "al_banco");
  assert.equal(casellaPayout({ payout_status: "HELD", payout_at: "2026-12-01T09:00:00Z", delivery_status: "DELIVERED" }), "dovuto");
});

test("il ritiro in negozio non aspetta nessun bonifico, nemmeno prima del ritiro", () => {
  assert.equal(casellaPayout({ payout_status: "CASH_IN_STORE", delivery_status: "DELIVERED" }), "al_banco");
  assert.equal(casellaPayout(cod("READY", 100, { pickup_in_store: true })), "al_banco");
  assert.equal(riepilogoPayout([cod("READY", 500, { pickup_in_store: true })]).riepilogo.euro_non_ancora_dovuti, 0);
  // Il ritiro pagato con la carta non è al banco: il negozio aspetta il bonifico come per una consegna.
  const carta = { payment_status: "PAID", payment_method: "card", payout_status: "PENDING_SELLER_ONBOARDING", delivery_status: "DELIVERED", pickup_in_store: true, seller_payout_cents: 1800 };
  assert.equal(casellaPayout(carta), "dovuto");
  const r = riepilogoPayout([carta]).riepilogo;
  assert.equal(r.euro_in_attesa, 18);
  assert.equal(r.al_banco, 0);
});

test("ripreso dal negozio è un rimborso; lo storno non riuscito è un bonifico partito da recuperare", () => {
  assert.equal(casellaPayout({ payout_status: "REVERSED", delivery_status: "DELIVERED" }), "rimborsato");
  assert.equal(casellaPayout({ payout_status: "REFUNDED", delivery_status: "CANCELED" }), "rimborsato");
  assert.equal(casellaPayout({ payout_status: "FAILED", delivery_status: "DELIVERED" }), "fallito");
  const r = riepilogoPayout([{ payout_status: "REVERSAL_FAILED", delivery_status: "DELIVERED", seller_payout_cents: 1000 }]);
  assert.equal(r.riepilogo.completati, 1);
  assert.equal(r.riepilogo.riprese_fallite, 1);
  assert.equal(r.riepilogo.falliti, 0);
  assert.match(r.anomalie[0].testo, /da recuperare a mano/);
});

test("gli euro sono il netto dopo gli storni, come nel sito", () => {
  const r = riepilogoPayout([
    { payout_status: "TRANSFERRED", delivery_status: "DELIVERED", seller_payout_cents: 1000, seller_payout_reversed_cents: 300 },
    { payout_status: "HELD", delivery_status: "DELIVERED", seller_payout_cents: 800, seller_payout_reversed_cents: 900 },
  ]).riepilogo;
  assert.equal(r.euro_completati, 7);
  assert.equal(r.euro_in_attesa, 0);
  assert.equal(r.in_attesa, 1);
});
