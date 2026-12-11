/**
 * Il riquadro «Payout ai negozi» diceva 62,54 € già pagati. Erano 0 €.
 *
 * IL DIFETTO (letto nel codice e nel database l'11/12/2026 22:27 UTC). La classificazione
 * cercava parole dentro `payout_status` con `/paid|complet|transfer|remit|success|done|settl/i`.
 * `AWAITING_REMITTANCE` («in attesa dei contanti dal fattorino») contiene «remit» e veniva
 * contato come bonifico fatto. «paid» prendeva anche «UNPAID».
 *
 * I 6 ordini qui sotto sono quelli reali di quel momento, senza id né dati personali: tutti in
 * contrassegno, payment_status PENDING, payout_status AWAITING_REMITTANCE, nessun payout_at,
 * nessun bonifico Stripe, nessuno consegnato (1 annullato, 2 pronti, 3 nuovi). Quale importo
 * sia «pronto» e quale «nuovo» non è registrato qui: l'abbinamento è indifferente al conto.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { classificaPayout, riepilogaPayout } from "./payout-stato.ts";

const reale = (seller_payout_cents: number, delivery_status: string) => ({
  payment_method: "cod",
  payment_status: "PENDING",
  payout_status: "AWAITING_REMITTANCE",
  payout_at: null,
  stripe_transfer_id: null,
  delivery_status,
  seller_payout_cents,
  refunded_amount_cents: 0,
  cash_collected_cents: 0,
});

const ORDINI_REALI_11_12 = [
  reale(1165, "CANCELED"),
  reale(715, "READY"),
  reale(981, "READY"),
  reale(981, "NEW"),
  reale(1062, "NEW"),
  reale(1350, "NEW"),
];

test("i 6 ordini reali dell'11/12: zero euro pagati ai negozi, non 62,54", () => {
  const r = riepilogaPayout(ORDINI_REALI_11_12);
  assert.equal(r.euro_completati, 0);
  assert.equal(r.completati, 0);
  assert.equal(r.ordini_con_incasso, 6);
});

test("l'ordine annullato non deve niente al negozio: in attesa restano 5 ordini, 50,89 €", () => {
  const r = riepilogaPayout(ORDINI_REALI_11_12);
  assert.equal(r.in_attesa, 5);
  assert.equal(r.euro_in_attesa, 50.89); // 715 + 981 + 981 + 1062 + 1350 = 5089 centesimi
  assert.equal(r.non_dovuti, 1);
  assert.equal(r.falliti, 0);
});

test("AWAITING_REMITTANCE è in attesa dei contanti, non un pagamento", () => {
  assert.equal(classificaPayout(reale(715, "READY")), "in_attesa");
});

test("un bonifico TRANSFERRED da 1000 centesimi conta 10 € pagati", () => {
  const r = riepilogaPayout([{ payment_status: "PAID", payout_status: "TRANSFERRED", seller_payout_cents: 1000 }]);
  assert.equal(r.completati, 1);
  assert.equal(r.euro_completati, 10);
  assert.equal(r.in_attesa, 0);
});

test("il bonifico fatto a mano (PAID_MANUALLY) conta come pagato", () => {
  const o = { payment_status: "PENDING", payout_status: "PAID_MANUALLY", seller_payout_cents: 500 };
  assert.equal(classificaPayout(o), "pagato");
  assert.equal(riepilogaPayout([o]).euro_completati, 5);
});

test("CASH_IN_STORE: il negozio ha incassato da solo, non è un bonifico di MyCity", () => {
  const r = riepilogaPayout([{ payment_status: "PENDING", payout_status: "CASH_IN_STORE", seller_payout_cents: 800 }]);
  assert.equal(r.euro_completati, 0);
  assert.equal(r.completati, 0);
  assert.equal(r.incassati_in_negozio, 1);
  assert.equal(r.euro_incassati_in_negozio, 8);
});

test("uno stato inventato («UNPAID») non è mai un pagamento: finisce in attesa", () => {
  const o = { payment_status: "PENDING", payout_status: "UNPAID", seller_payout_cents: 300 };
  assert.equal(classificaPayout(o), "in_attesa");
  const r = riepilogaPayout([o]);
  assert.equal(r.euro_completati, 0);
  assert.equal(r.euro_in_attesa, 3);
});

test("falliti e non dovuti finiscono nella loro casella, non tra i pagati", () => {
  assert.equal(classificaPayout({ payout_status: "FAILED", seller_payout_cents: 100 }), "fallito");
  assert.equal(classificaPayout({ payout_status: "REVERSAL_FAILED", seller_payout_cents: 100 }), "fallito");
  assert.equal(classificaPayout({ payout_status: "REFUNDED", seller_payout_cents: 100 }), "non_dovuto");
  assert.equal(classificaPayout({ payout_status: "REVERSED", seller_payout_cents: 100 }), "non_dovuto");
  assert.equal(classificaPayout({ payout_status: null, seller_payout_cents: 100 }), "in_attesa");
});

test("un bonifico partito resta pagato anche se l'ordine poi è annullato: i soldi sono usciti", () => {
  assert.equal(classificaPayout({ payout_status: "TRANSFERRED", delivery_status: "CANCELED", seller_payout_cents: 100 }), "pagato");
});

test("il riquadro «Payout ai negozi» nella Home non dichiara Stripe come fonte", () => {
  const qui = dirname(fileURLToPath(import.meta.url));
  const pagina = readFileSync(join(qui, "..", "app", "page.tsx"), "utf8");
  const riga = pagina.split("\n").find((l) => l.includes('label: "Payout ai negozi"'));
  assert.ok(riga, "la riga del riquadro «Payout ai negozi» non si trova in page.tsx");
  assert.doesNotMatch(riga, /fonte:\s*"Stripe/);
});
