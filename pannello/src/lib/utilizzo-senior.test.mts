/**
 * Il conto dei senior nel Pannello non si gonfia: niente righe di nascita, niente quaderno dell'AD.
 *
 * Esegui:  node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/utilizzo-senior.test.mts
 *
 * Il 9/12/2026 il Pannello diceva 141 senior con un esito su 203 quaderni. I senior con un lavoro vero
 * erano 63 su 201: il resto era la riga di nascita, e il denominatore contava anche AD e supervisione.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcolaUtilizzo } from "./utilizzo-senior.ts";

// Com'è il file della sonda dopo la correzione: la nascita sta in `nascita`, non in `righe_esito`.
const sonda = [
  { reparto: "tech", righe_esito: 302, fermo: false, giorni_fa: 0 },
  { reparto: "abbonamenti-incassi", righe_esito: 0, nascita: true, fermo: true, giorni_fa: null },
  { reparto: "negoziatore", righe_esito: 0, nascita: true, fermo: true, giorni_fa: null },
  { reparto: "dpo", righe_esito: 0, fermo: true, giorni_fa: null },
  { reparto: "vendite", righe_esito: 48, fermo: true, giorni_fa: 99 },
  { reparto: "ad", righe_esito: 900, deroga: true, fermo: false, giorni_fa: 0 },
  { reparto: "supervisione", righe_esito: 4, deroga: true, fermo: true, giorni_fa: 20 },
];

test("chi ha solo la riga di nascita non è «con esito»: è fra i mai usati, contato a parte", () => {
  const u = calcolaUtilizzo(sonda);
  assert.equal(u.con_almeno_un_esito, 2, "solo tech e vendite hanno lavorato");
  assert.equal(u.mai_un_esito, 3);
  assert.equal(u.solo_nascita, 2, "abbonamenti-incassi e negoziatore sono nati e basta");
  assert.ok(u.dormienti_mai_usati.includes("abbonamenti-incassi"));
});

test("il denominatore sono i senior: l'AD e la supervisione non entrano nel conto", () => {
  const u = calcolaUtilizzo(sonda);
  assert.equal(u.totale_agenti, 5);
  assert.equal(u.utilizzo_reale, 0.4);
  assert.equal(u.vivi, 1, "vivo è chi ha lavorato e non è fermo: solo tech");
  assert.deepEqual(u.top_consumatori.map((t) => t.reparto), ["tech", "vendite"], "il direttore non è il primo dei senior");
});

test("un file senza quaderni dà zero, non un numero inventato", () => {
  const u = calcolaUtilizzo(undefined);
  assert.equal(u.totale_agenti, 0);
  assert.equal(u.utilizzo_reale, 0);
});
