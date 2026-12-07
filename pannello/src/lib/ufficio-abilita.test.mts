/**
 * «Chi lo sa fare?»: dalla richiesta di Nicola ai senior giusti. Esegui:
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-abilita.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chiSaFare, radice, radici, tocca, type ProfiloSenior } from "./ufficio/abilita.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const squadra = JSON.parse(readFileSync(join(QUI, "ufficio", "squadra.json"), "utf8"));
const tutti: ProfiloSenior[] = squadra.stanze.flatMap((s: { membri: ProfiloSenior[] }) => s.membri);
const primi = (q: string, n = 5) => chiSaFare(q, tutti, n).map((c) => c.nome);

test("la radice toglie la desinenza: singolare e plurale si trovano, parole diverse no", () => {
  assert.equal(radice("negozio"), radice("negozi"));
  assert.equal(radice("bando"), radice("bandi"));
  assert.equal(radice("fornaio"), radice("fornai"));
  assert.equal(radice("Città"), "citt");
  assert.notEqual(radice("fornaio"), radice("fornitore"));
  assert.equal(radice("re"), "re"); // sotto le 3 lettere resta intera
  // le parole vuote non contano
  assert.deepEqual(radici("fammi il QR per la vetrina"), ["qr", "vetrin"]);
});

test("l'inizio di una parola più lunga vale solo da 6 lettere", () => {
  assert.ok(tocca("fattur", "fatturazion"));
  assert.ok(!tocca("comun", "comunicat"));
  assert.ok(tocca("comun", "comun"));
});

test("su dati finti: vince chi ha la frase nelle richieste, poi le competenze, poi la descrizione", () => {
  const finti: ProfiloSenior[] = [
    { nome: "descrive", descrizione: "Parla anche di volantini.", richieste: [], sa_fare: [] },
    { nome: "competente", descrizione: "Grafica.", sa_fare: ["volantini"], richieste: [] },
    { nome: "richiesto", descrizione: "Grafica.", sa_fare: [], richieste: ["fammi il volantino"] },
    { nome: "estraneo", descrizione: "Contratti.", sa_fare: ["contratti"], richieste: ["negozia il contratto"] },
  ];
  const r = chiSaFare("un volantino per il fornaio", finti);
  assert.deepEqual(
    r.map((c) => c.nome),
    ["richiesto", "competente", "descrive"],
  );
  assert.equal(r[0].perche, "fammi il volantino"); // il perché è la frase del suo mansionario
  assert.ok(r[0].punti > r[1].punti && r[1].punti > r[2].punti);
  assert.deepEqual(chiSaFare("   ", finti), []);
  assert.deepEqual(chiSaFare("il di per", finti), []); // solo parole vuote: nessuno
  assert.equal(chiSaFare("volantino", finti, 1).length, 1);
});

test("una parola rara pesa più di una che dicono tutti", () => {
  const finti: ProfiloSenior[] = [
    { nome: "a", descrizione: "x", richieste: ["quanto costa"], sa_fare: [] },
    { nome: "b", descrizione: "x", richieste: ["quanto vale"], sa_fare: [] },
    { nome: "c", descrizione: "x", richieste: ["quanto rende"], sa_fare: ["reel"] },
    { nome: "d", descrizione: "x", richieste: ["un reel"], sa_fare: [] },
  ];
  // «quanto» lo dicono in tre, «reel» in due: d (solo reel, nelle richieste) batte a e b (solo quanto)
  const r = chiSaFare("quanto un reel", finti);
  assert.equal(r[0].nome, "c");
  assert.ok(r.findIndex((x) => x.nome === "d") < r.findIndex((x) => x.nome === "a"));
});

test("sulla squadra vera le richieste di tutti i giorni arrivano al senior giusto", () => {
  assert.equal(primi("fammi il QR per la vetrina")[0], "designer");
  assert.equal(primi("trova la causa di questo bug")[0], "tech");
  assert.equal(primi("negozia il contratto con un fornitore")[0], "legale-contrattualista");
  assert.ok(primi("scrivi la domanda del bando").includes("grant-writer"));
  assert.ok(primi("un reel per Pane Quotidiano").includes("ai-video"));
  assert.ok(primi("vendite").includes("vendite")); // anche il nome da solo
});

// Le richieste su cui il collaudo del 7/12/2026 ha visto sbagliare la ricerca, più quelle del mandato.
// Per ognuna: chi deve stare fra i primi 5 (almeno uno dei nomi dell'elenco).
const CASI_VERI: [string, string[]][] = [
  ["devo fare la fattura", ["contabilita"]],
  ["devi preparare il bilancio", ["commercialista"]],
  ["devo scrivere un post", ["content-social"]],
  ["il sito è lento", ["devops-sre", "tech"]],
  ["il sito non si apre dal telefono", ["tech", "devops-sre", "mobile-app", "frontend-dev"]],
  ["trovami nuovi negozi da far entrare", ["vendite"]],
  ["voglio aprire una srl", ["notaio"]],
  ["pagare meno tasse", ["commercialista"]],
  ["un bando per le botteghe", ["grant-writer"]],
  ["un contratto con un fornitore", ["legale-contrattualista"]],
  ["mi servono rider", ["courier-acquisition"]],
  ["la privacy è a posto?", ["dpo"]],
  ["i prezzi delle consegne", ["pricing-scientist"]],
  ["un post su Instagram", ["content-social"]],
  ["un reel per il fornaio", ["ai-video"]],
  ["un QR code per la vetrina", ["designer"]],
  ["c'è un bug nel carrello", ["tech"]],
  ["i numeri della settimana", ["analista"]],
];

test("le richieste vere trovano il senior giusto fra i primi 5, e i verbi di chi chiede non contano", () => {
  const profili: ProfiloSenior[] = squadra.stanze.flatMap((s: { membri: ProfiloSenior[] }) => s.membri);
  const sbagliate = CASI_VERI.flatMap(([r, attesi]) => {
    const primi = chiSaFare(r, profili, 5).map((c) => c.nome);
    return attesi.some((a) => primi.includes(a)) ? [] : [`«${r}» → ${primi.join(", ") || "nessuno"} (atteso ${attesi.join(" o ")})`];
  });
  assert.deepEqual(sbagliate, []);
  // «devo» non è più il nome di backend-dev; «a posto» non è un post Instagram.
  for (const r of ["devo fare la fattura", "devo chiamare un negozio", "devo scrivere un post"])
    assert.ok(!chiSaFare(r, profili, 5).some((c) => /-dev$/.test(c.nome)), r);
  assert.ok(!chiSaFare("la privacy è a posto?", profili, 5).some((c) => c.nome === "content-social"));
});
