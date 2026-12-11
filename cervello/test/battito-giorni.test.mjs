// Il battito dell'Ufficio: quanti esiti per giorno scrive ogni quaderno (cervello/battito-giorni.mjs).
// Esegui: node --test cervello/test/battito-giorni.test.mjs
// Dato → atteso con date vere dei quaderni. Se il conto si rompe (un giorno contato due volte, una data nel futuro
// che accende un giorno mai vissuto, un esito di tre mesi fa dentro il grafico dei 60 giorni), la prova diventa rossa.
import { test } from "node:test";
import assert from "node:assert/strict";
import { contaPerGiorno, GIORNI_BATTITO } from "../battito-giorni.mjs";

test("conta gli esiti per giorno, con o senza ora", () => {
  const out = contaPerGiorno(["2026-12-09 03:14", "2026-12-09 21:30", "2026-12-08", "2026-12-08 10:00", "2026-12-08 11:00"], "2026-12-09");
  assert.deepEqual(out, { "2026-12-09": 2, "2026-12-08": 3 });
});

test("fuori i giorni oltre la finestra e quelli nel futuro", () => {
  const out = contaPerGiorno(["2026-10-10 10:00", "2026-10-11 10:00", "2026-12-10 09:00", "2027-01-01"], "2026-12-09");
  // 60 giorni fino al 9/12 compreso: il primo è l'11/10.
  assert.deepEqual(out, { "2026-10-11": 1 });
  assert.equal(GIORNI_BATTITO, 60);
});

test("le righe senza data leggibile non contano, e un oggi rotto non accende niente", () => {
  assert.deepEqual(contaPerGiorno(["ieri", "", "2026-13-40x"], "2026-12-09"), {});
  assert.deepEqual(contaPerGiorno(["2026-12-09"], "non è un giorno"), {});
});

test("la finestra segue il cambio dell'ora legale senza perdere un giorno", () => {
  // Il 25/10/2026 l'Italia torna all'ora solare: la finestra di 60 giorni che lo attraversa resta di 60 giorni.
  const date = [];
  for (let i = 0; i < 70; i++) date.push(new Date(Date.UTC(2026, 9, 1) + i * 86400000).toISOString().slice(0, 10));
  const out = contaPerGiorno(date, "2026-11-29");
  assert.equal(Object.keys(out).length, 60);
  assert.equal(Object.keys(out).sort()[0], "2026-10-01");
});
