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

test("la ricerca della parola dopo non scandisce oltre la finestra: i caratteri scanditi crescono col file", () => {
  // Si contano (in modo deterministico, niente cronometro) i caratteri che indexOf attraversa.
  // Il file e' fatto di tante «a» e la frase cerca una «zzz» che non c'e': senza finestra ogni «a»
  // scandisce fino a fine file (quadrato), con la finestra ne scandisce una manciata.
  const piatto = "a ".repeat(10000);
  const lunghezza = piatto.length;
  const originale = String.prototype.indexOf;
  let scanditi = 0;
  String.prototype.indexOf = function (cerca, da = 0) {
    const r = originale.call(this, cerca, da);
    scanditi += r < 0 ? this.length - da : r - da + String(cerca).length;
    return r;
  };
  let trovate;
  try { trovate = posizioni(piatto, ["a", "zzz"]); } finally { String.prototype.indexOf = originale; }
  assert.deepEqual(trovate, []);
  assert.ok(scanditi < 60 * lunghezza, `scanditi ${scanditi} caratteri su un file da ${lunghezza}: ${(scanditi / lunghezza).toFixed(0)} volte il file, e' il quadrato`);
});
