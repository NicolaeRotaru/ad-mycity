import { test } from "node:test";
import assert from "node:assert/strict";
import { chiSeNeOccupa, PERCHE_AD } from "./ufficio/chat.ts";

const profili = [
  { nome: "finanza", descrizione: "Soldi, incassi e payout ai negozi.", sa_fare: ["controllare gli incassi del mese"] },
  { nome: "content-social", descrizione: "Post e reel per Instagram.", sa_fare: ["scrivere i post della settimana"] },
];

test("sotto i 3 caratteri non sceglie nessuno", () => {
  assert.equal(chiSeNeOccupa("  ok ", profili), null);
});

test("la richiesta va a chi ha quelle parole nel mansionario", () => {
  const s = chiSeNeOccupa("controlla gli incassi di novembre", profili);
  assert.equal(s?.nome, "finanza");
});

test("se nessuno sa farlo lo prende l'AD", () => {
  const s = chiSeNeOccupa("zzz qwerty xyzzy", profili);
  assert.deepEqual(s, { nome: "AD", perche: PERCHE_AD, altri: [] });
});

test("la persona toccata da Nicola vince, ma solo se esiste", () => {
  assert.equal(chiSeNeOccupa("controlla gli incassi", profili, "content-social")?.nome, "content-social");
  assert.equal(chiSeNeOccupa("controlla gli incassi", profili, "AD")?.nome, "AD");
  assert.equal(chiSeNeOccupa("controlla gli incassi", profili, "inventato")?.nome, "finanza");
});
