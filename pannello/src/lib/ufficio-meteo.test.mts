/**
 * IL TEMPO DI PIACENZA IN PAROLE: il codice del servizio meteo diventa la parola giusta, e un codice strano non
 * diventa pioggia inventata.
 *
 * Esegui:  node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-meteo.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { tempoDaCodice } from "./ufficio/meteo.ts";

test("i codici WMO diventano parole", () => {
  assert.deepEqual(tempoDaCodice(0), { tipo: "sereno", parola: "sereno" });
  assert.equal(tempoDaCodice(3).parola, "coperto");
  assert.equal(tempoDaCodice(45).tipo, "nebbia");
  assert.equal(tempoDaCodice(53).parola, "pioviggine");
  assert.equal(tempoDaCodice(63).tipo, "pioggia");
  assert.equal(tempoDaCodice(81).tipo, "pioggia");
  assert.equal(tempoDaCodice(75).tipo, "neve");
  assert.equal(tempoDaCodice(95).tipo, "temporale");
  // Un codice che non c'è nella tabella non diventa pioggia o neve: resta «nuvoloso», senza velo sulla pianta.
  assert.equal(tempoDaCodice(42).tipo, "nuvole");
});
