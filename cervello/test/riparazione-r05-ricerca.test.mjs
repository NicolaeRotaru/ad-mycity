// R05: la ricerca della frase spezzata e il suo costo. Si prova il comportamento, non una parola nel file.
import test from "node:test";
import assert from "node:assert/strict";
import { posizioni, comeRegola, appiattisci } from "../spazzata-frase.mjs";

test("una frase spezzata con la parola di mezzo ripetuta viene trovata", () => {
  // La prima «due» porta a un vicolo cieco (la «quattro» e' troppo lontana dalla prima «tre»),
  // la seconda «due» e' ancora dentro la finestra della «uno» e porta fino in fondo.
  const testo = "uno due tre " + "x".repeat(23) + " due " + "x".repeat(35) + " tre " + "x".repeat(35) + " quattro";
  const trovate = posizioni(appiattisci(testo), comeRegola("uno due tre quattro"));
  assert.deepEqual(trovate, [0], "la ricerca non torna indietro sulla parola ripetuta e perde il posto");
});

test("una frase che non c'e' non viene inventata", () => {
  const testo = "uno due tre " + "x".repeat(60) + " quattro";
  assert.deepEqual(posizioni(appiattisci(testo), comeRegola("uno due tre quattro")), []);
});
