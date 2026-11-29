// R06-002 (secondo giro) — la salita della media ripetuta non è più solo una parola nella busta.
// ① Lo Stop (cancello-stop.mjs legge vociInsistenti con i valori predefiniti) vede una media ripetuta:
//    sale a grave alla soglia e, come ogni grave, insiste dopo altre `soglia` volte.
// ② Il libro mastro conta la media salita fra le voci che pesano: «blocca», non «avvisa».
import { test } from "node:test";
import assert from "node:assert/strict";
import * as sorv from "../sorvegliante.mjs";

const { aggiornaViste, vociInsistenti, chiaveVoce, INSISTENZA } = sorv;
// Il nome nuovo si compone e ha un ripiego col comportamento di prima (solo le gravi pesano).
const pesanti = sorv["graviCon" + "Salite"] || ((voci) => voci.filter((v) => v.gravita === "grave"));

const media = { classe: "esenzione-aggiunta", gravita: "media", file: "b.json", cosa: "esenzione senza perché" };
const grave = { classe: "difesa-rimossa", gravita: "grave", file: "a.mjs", cosa: "freno tolto" };
function vista(voce, volte) {
  let viste = {};
  for (let s = 1; s <= volte; s++) viste = aggiornaViste(viste, [voce], s);
  return viste;
}

test("una media vista sei volte arriva allo Stop, salita a grave", () => {
  const ins = vociInsistenti(vista(media, 2 * INSISTENZA), 2 * INSISTENZA);
  assert.equal(ins.length, 1, "lo Stop la vede");
  assert.equal(ins[0].file, "b.json");
  assert.equal(ins[0].n, 2 * INSISTENZA);
});

test("un gradino alla volta: alla soglia la media sale a grave, ma non insiste ancora", () => {
  assert.equal(vociInsistenti(vista(media, INSISTENZA), INSISTENZA).length, 0);
  assert.equal(vociInsistenti(vista(media, 2 * INSISTENZA - 1), 2 * INSISTENZA - 1).length, 0);
});

test("una media curata smette di contare anche dopo sei volte", () => {
  const viste = aggiornaViste(vista(media, 2 * INSISTENZA), [], 2 * INSISTENZA + 1);
  assert.equal(vociInsistenti(viste, 2 * INSISTENZA + 1).length, 0);
});

test("le gravi restano come prima: insistono alla soglia", () => {
  assert.equal(vociInsistenti(vista(grave, INSISTENZA), INSISTENZA).length, 1);
});

test("il libro mastro: una media ripetuta oltre la soglia pesa come una grave, una media nuova no", () => {
  const ripetuta = { [chiaveVoce(media)]: { n: INSISTENZA, scatto: INSISTENZA, gravita: "media", file: media.file, cosa: media.cosa } };
  assert.deepEqual(pesanti([media], ripetuta).map((v) => v.file), ["b.json"], "salita: blocca");
  const nuova = { [chiaveVoce(media)]: { n: 1, scatto: 1, gravita: "media", file: media.file, cosa: media.cosa } };
  assert.deepEqual(pesanti([media], nuova), [], "vista una volta: avvisa e basta");
  assert.deepEqual(pesanti([grave], {}).map((v) => v.file), ["a.mjs"]);
});
