import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { aChi, maiuscola, ruoloDi, SENIOR, STANZE, stanzaSemplice } from "./ufficio/ruoli.ts";
import { STANZA_AD } from "./ufficio/caccia.ts";

const squadra = JSON.parse(readFileSync(new URL("./ufficio/squadra.json", import.meta.url), "utf8")) as { stanze: { titolo: string; membri: { nome: string }[] }[] };
const agenti = readdirSync(new URL("../../../.claude/agents/", import.meta.url)).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));

test("ogni senior della squadra ha il suo mestiere in parole semplici", () => {
  const nomi = new Set([...squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome)), ...agenti]);
  assert.ok(nomi.size >= 200, `la squadra letta ha ${nomi.size} nomi: la lettura è sbagliata`);
  const senza = [...nomi].filter((n) => !Object.hasOwn(SENIOR, n));
  assert.deepEqual(senza, [], `senza mestiere in ruoli.json: ${senza.join(", ")}`);
  assert.equal(ruoloDi("AD"), "l'AD");
});

test("ogni stanza, e la Direzione dell'AD, ha il suo nome in italiano semplice", () => {
  // «Legale» resta «Legale»: conta che la stanza sia nell'elenco, non che il nome cambi.
  const senza = [...squadra.stanze.map((s) => s.titolo), STANZA_AD].filter((t) => !Object.hasOwn(STANZE, t));
  assert.deepEqual(senza, [], `stanze senza nome semplice: ${senza.join(", ")}`);
  assert.equal(stanzaSemplice("Engineering"), "Tecnica del sito");
  // Una stanza nuova, non ancora tradotta, si legge col suo nome: non sparisce.
  assert.equal(stanzaSemplice("Stanza nuova"), "Stanza nuova");
});

test("i mestieri si leggono a voce: niente nomi in sigla o in inglese", () => {
  const male = Object.entries(SENIOR).filter(([, r]) => /[-_]|\b(dev|ops|lead|manager|engineer|designer|copywriter|staff)\b/i.test(r) || r.length > 75 || r.trim() !== r);
  assert.deepEqual(male, []);
});

test("«a» davanti al mestiere diventa la preposizione giusta", () => {
  assert.equal(aChi("l'esperto della privacy"), "all'esperto della privacy");
  assert.equal(aChi("il grafico"), "al grafico");
  assert.equal(aChi("lo statistico"), "allo statistico");
  assert.equal(aChi("la segreteria"), "alla segreteria");
  assert.equal(aChi("chi tiene le scadenze"), "a chi tiene le scadenze");
  assert.equal(aChi("l'AD"), "all'AD");
  assert.equal(aChi("dpo"), "a dpo");
  assert.equal(maiuscola("l'esperto della privacy"), "L'esperto della privacy");
  assert.equal(maiuscola(""), "");
});
