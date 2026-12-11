// AR-736 — una riga chiesta al precarico e non tornata resta muta per sempre.
//
// Il precarico dei testi nell'area Lavori segna le righe come «già chieste» PRIMA di leggerle, così non
// le richiede a ogni giro della lista (otto secondi). Il segno si toglieva solo se non tornava niente.
// Il caso che capita da solo: dieci righe chieste, otto tornate (la rotta dei dettagli salta quelle che
// nel frattempo sono sparite o che il database non ha dato in tempo). Le due mancanti restavano segnate
// e nessuno le rileggeva fino al ricaricamento della pagina.
//
// La decisione è in `idsDaRimettereInCoda` (pannello/src/lib/testi-elenco.ts), chiamata da
// `precaricaTestiDelleChat` in pannello/src/app/page.tsx. Qui si importa il .ts com'è.

import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

register("./risolvi-ts.mjs", import.meta.url);
const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { idsDaRimettereInCoda, idsDaPrecaricareInElenco } = await import(join(REPO, "pannello/src/lib/testi-elenco.ts"));

const riga = (id, extra = {}) => ({ id, tipo: "chat", stato: "completato", ...extra });

test("ne tornano otto su dieci: le due mancanti tornano in coda, le otto no", () => {
  const chiesti = Array.from({ length: 10 }, (_, i) => `l${i}`);
  const tornati = chiesti.filter((id) => id !== "l3" && id !== "l7").map((id) => riga(id, { richiesta: "ciao", risultato: "ok" }));
  assert.deepEqual(idsDaRimettereInCoda(chiesti, tornati), ["l3", "l7"]);
});

test("una riga tornata VUOTA non torna in coda: un lavoro senza testo non si richiede ogni otto secondi", () => {
  const chiesti = ["a", "b", "c"];
  const tornati = [riga("a", { richiesta: "", risultato: null }), riga("b"), riga("c", { risultato: "fatto" })];
  assert.deepEqual(idsDaRimettereInCoda(chiesti, tornati), []);
});

test("non torna niente (rete giù o risposta vuota): tornano in coda tutte, una volta sola e nell'ordine della domanda", () => {
  assert.deepEqual(idsDaRimettereInCoda(["x", "y", "x", "z"], []), ["x", "y", "z"]);
  assert.deepEqual(idsDaRimettereInCoda(["x", "y"], null), ["x", "y"]);
});

test("le righe tornate senza essere chieste e gli id rotti non contano", () => {
  const tornati = [riga("estranea"), null, { id: 42 }, { id: "" }, riga("b")];
  assert.deepEqual(idsDaRimettereInCoda(["a", "b", "", null], tornati), ["a"]);
});

test("il giro dopo: le mancanti, tolte dal segno, vengono richieste davvero; le arrivate no", () => {
  // La lista dell'elenco ha due conversazioni mute: righe che promettono un testo e non lo portano.
  const lista = [
    { id: "u1", tipo: "chat", stato: "completato", gruppo_id: "g1", titolo: "Prima chat", created_at: "2026-12-10T09:00:00Z" },
    { id: "u2", tipo: "chat", stato: "completato", gruppo_id: "g2", titolo: "Seconda chat", created_at: "2026-12-10T10:00:00Z" },
  ];
  const giaChiesti = new Set();
  const primo = idsDaPrecaricareInElenco(lista, {}, giaChiesti);
  primo.forEach((id) => giaChiesti.add(id));
  // torna solo u1
  idsDaRimettereInCoda(primo, [riga("u1", { richiesta: "ciao", risultato: "ok" })]).forEach((id) => giaChiesti.delete(id));
  const secondo = idsDaPrecaricareInElenco(lista, {}, giaChiesti);
  if (primo.length === 0) {
    // se l'elenco non riconosce queste righe come mute la prova non dice niente: meglio un rosso chiaro
    assert.fail("il banco non mette in scena righe mute: idsDaPrecaricareInElenco non ha chiesto niente");
  }
  assert.ok(secondo.includes("u2"), `la riga non tornata deve essere richiesta al giro dopo: ${JSON.stringify(secondo)}`);
  assert.ok(!secondo.includes("u1"), "la riga arrivata non si richiede");
});
