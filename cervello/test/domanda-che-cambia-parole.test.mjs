#!/usr/bin/env node
// 🔁 AR-748 — il contatore di cecità della cassa è passato da 256 a 406 giri senza un solo evento:
// la firma della sentinella era fissa («cieco»), quindi il dedup taceva per sempre, e il testo
// della richiesta era lo stesso al giro 5 e al giro 400. Adesso il testo cambia con le ripetizioni:
// fra due soglie resta identico (niente rumore), passata una soglia cambia parole (un evento nuovo).
//
// Si esegue la sentinella vera (valutaRegole) e la coda della domanda sul burn, coi numeri della
// scheda: 256 e 406.

import { test } from "node:test";
import assert from "node:assert/strict";
import { ripetizioni } from "../regole-sensori.mjs";
import { MARCA_CARD_BURN, codaConDomandaBurn } from "../sensore-cassa.mjs";
import { valutaRegole } from "../sentinella-dati.mjs";

const eventoCassa = (giri) =>
  valutaRegole({ runway_stato: "sconosciuto", giri_sconosciuto: giri }, {}).find((e) => e.chiave === "cassa_sconosciuta");

test("da 256 a 406 giri la sentinella produce un evento nuovo, con parole nuove", () => {
  const a = eventoCassa(256);
  const b = eventoCassa(406);
  assert.ok(a && b, "la regola della cassa cieca non scatta");
  assert.notEqual(a.firma, b.firma, "stessa firma: il dedup persistente non lascia passare niente, come prima");
  assert.equal(a.dedupPersistente, true, "fra due soglie il dedup deve continuare a tacere");
});

test("fra due soglie la firma resta uguale: niente evento a ogni giro", () => {
  assert.equal(eventoCassa(256).firma, eventoCassa(299).firma);
  assert.equal(eventoCassa(11).firma, eventoCassa(24).firma);
});

test("il tono cambia con le ripetizioni: 5 giri non si dicono come 400", () => {
  const poco = ripetizioni(5);
  const tanto = ripetizioni(406);
  assert.equal(poco.tono, "prima");
  assert.equal(tanto.tono, "cronica");
  assert.notEqual(poco.frase, tanto.frase);
  assert.match(tanto.frase, /406 giri/);
  assert.match(tanto.frase, /scorciatoia/, "dopo cento giri la stessa domanda non serve: si propone una via d'uscita");
  assert.equal(ripetizioni(4).soglia, 0, "sotto la prima soglia non c'è niente da dire");
});

test("le soglie non tornano indietro e non si ripetono", () => {
  let prima = -1;
  for (let g = 0; g <= 1000; g++) {
    const s = ripetizioni(g).soglia;
    assert.ok(s >= prima, `a ${g} giri la soglia è scesa (${prima} → ${s})`);
    prima = s;
  }
});

test("la card della domanda: una sola, riscritta solo quando la soglia cambia, con lo stesso numero", () => {
  const dati = (giri) => ({ numeroNuovo: 412, stima: { eur_mese: 302, voci: [{ nome: "Claude", eur_mese: 200 }] }, giri, mancanteDal: "2026-09-01 11:46", giorniSenza: 100, adesso: "2026-12-11 10:40" });
  const coda0 = "# Coda\n\n### 🟡 #1 — Un'altra card\n\ntesto\n";
  const a = codaConDomandaBurn(coda0, dati(256));
  assert.equal(a.azione, "nuova");
  assert.ok(a.testo.includes("### 🟡 #1 — Un'altra card"), "le altre card restano");

  const b = codaConDomandaBurn(a.testo, dati(280));
  assert.equal(b.azione, "invariata", "stessa soglia: nessuna riscrittura, nessun rumore nel diff");

  const c = codaConDomandaBurn(a.testo, dati(406));
  assert.equal(c.azione, "rinfrescata");
  assert.equal(c.testo.split(MARCA_CARD_BURN).length - 1, 1, "una card sola");
  assert.match(c.testo, /### 🟡 #412 — /, "il numero della card non cambia quando si rinfresca");
  assert.match(c.testo, /406 giri/);
  assert.ok(!/256 giri/.test(c.testo), "il testo vecchio non resta accanto al nuovo");
  assert.ok(c.testo.includes("### 🟡 #1 — Un'altra card"), "rinfrescando non si mangia la card dopo");
});
