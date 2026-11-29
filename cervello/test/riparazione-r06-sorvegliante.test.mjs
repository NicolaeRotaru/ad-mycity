#!/usr/bin/env node
// Il sorvegliante ripeteva la stessa voce grave identica a ogni strumento (524 volte in una sessione):
// il contatore «già detto N volte» c'era, ma N non cambiava niente. Qui si esegue la busta vera con un
// registro costruito dalla funzione vera (`aggiornaViste`), e si misura la GRAVITÀ della riga della voce,
// non il testo: oltre la soglia la voce ripetuta diventa una riga sola, sale di un gradino e nomina il
// comando. Nessun file toccato: il battito vero non si legge e non si scrive.

import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const S = await import(join(QUI, "..", "sorvegliante.mjs"));

const GRAVE = { classe: "prova-accecata", gravita: "grave", file: "cervello/x.mjs", riga: null, cosa: "la mutazione di Z non trova più il suo pezzo", domanda: "l'hai spostato o rimosso?" };
const MEDIA = { classe: "esenzione-aggiunta", gravita: "media", file: "cervello/y.json", riga: 4, cosa: "esenzione nuova" };

/** Il registro del battito dopo che la stessa voce è stata vista `n` volte, uno scatto per volta. */
function vistaNVolte(voce, n) {
  let viste = {};
  for (let s = 1; s <= n; s++) viste = S.aggiornaViste(viste, [voce], s);
  return viste;
}

function contesto(voci, viste) {
  const b = S.bustaPerIlModello(voci, 1, viste);
  assert.ok(b, "con una voce grave o media la busta non può essere nulla");
  return JSON.parse(b).hookSpecificOutput.additionalContext;
}

/** Il gradino di gravità con cui la busta presenta la voce: 1 avviso, 2 grave, 3 insistente. 0 = assente. */
const GRADINI = [["🛑", 3], ["❌", 2], ["⚠️", 1]];
function gradino(ctx, voce) {
  const riga = ctx.split("\n").find((r) => r.includes(voce.classe) && r.includes(voce.file));
  if (!riga) return 0;
  const g = GRADINI.find(([segno]) => riga.trimStart().startsWith(segno));
  return g ? g[1] : -1;
}

test("la stessa voce grave vista molte volte sale di gravità rispetto a vista una volta", () => {
  const una = contesto([GRAVE], vistaNVolte(GRAVE, 1));
  const tante = contesto([GRAVE], vistaNVolte(GRAVE, 524));
  assert.notEqual(tante, una, "la busta della ventesima ripetizione non può essere uguale a quella della prima");
  assert.equal(gradino(una, GRAVE), 2, "vista una volta è una voce grave");
  assert.equal(gradino(tante, GRAVE), 3, "ripetuta oltre la soglia sale di un gradino: da grave a insistente");
});

test("la voce ripetuta diventa una riga sola che nomina il comando, non il testo intero ristampato", () => {
  const tante = contesto([GRAVE], vistaNVolte(GRAVE, 10));
  const righeVoce = tante.split("\n").filter((r) => r.includes(GRAVE.classe) || r.includes(GRAVE.domanda));
  assert.equal(righeVoce.length, 1, "una riga di riassunto, non voce + domanda ristampate");
  assert.ok(!tante.includes(GRAVE.domanda), "la domanda intera non si ristampa a ogni strumento");
  assert.match(righeVoce[0], /node cervello\/sorvegliante\.mjs/, "la riga nomina il comando per risolverla");
  assert.match(righeVoce[0], /10 volte/, "e dice quante volte");
});

test("una media ripetuta sale a grave", () => {
  assert.equal(gradino(contesto([MEDIA], vistaNVolte(MEDIA, 1)), MEDIA), 1);
  assert.equal(gradino(contesto([MEDIA], vistaNVolte(MEDIA, 6)), MEDIA), 2);
});

test("sotto la soglia non sale niente: la seconda volta può essere lo stesso lavoro ancora in corso", () => {
  const due = contesto([GRAVE], vistaNVolte(GRAVE, 2));
  assert.equal(gradino(due, GRAVE), 2);
  assert.ok(due.includes(GRAVE.domanda), "sotto la soglia la voce resta intera");
});

test("le voci ripetute non rubano i quattro posti alle voci gravi appena nate", () => {
  const fresche = Array.from({ length: 4 }, (_, i) => ({ ...GRAVE, classe: "gate-orfano", file: `f${i}.md`, cosa: `gate ${i}`, domanda: `quale ${i}?` }));
  const viste = vistaNVolte(GRAVE, 30);
  const ctx = contesto([GRAVE, ...fresche], viste);
  for (const f of fresche) assert.ok(ctx.includes(f.domanda), `la voce nuova su ${f.file} arriva intera`);
  assert.ok(!/e altre \d+ voci gravi/.test(ctx), "nessuna voce nuova tagliata per far posto a una vecchia");
  assert.equal(gradino(ctx, GRAVE), 3);
});
