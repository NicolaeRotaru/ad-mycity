// La prova di lib/ufficio/timbra-compito.ts: il cartellino dei compiti dell'Ufficio lo timbra il Pannello.
// Il caso vero: la risposta di contabilita del 10/12/2026 alle 01:31, tornata con «Cartellino non timbrato».
// Dal 12/12 (scelta di Nicola dopo il quarto collaudo) si timbra solo dalla riga «Timbro: @nome, @nome»: i nomi cercati
// nella frase libera «Chi ci ha lavorato» timbravano anche parole del lavoro fatto («dispute», «marketing»).
import { test } from "node:test";
import assert from "node:assert/strict";
import { nomiDelTimbro, timbratureCompito, unisciTimbrature, righeCartellinoCompiti, MAX_TIMBRATURE } from "./ufficio/timbra-compito.ts";

const ROSTER = [
  "contabilita", "finanza", "commercialista", "marketing", "attribuzione-marketing", "designer", "ux-designer",
  "qa", "qa-designer", "seo", "tech", "supporto", "operations", "dispute", "prenotazioni", "analista", "legale-privacy",
];

const RISPOSTA_10_12 = [
  "## Il punto adesso",
  "Contabilita ha trovato tre lavori nel suo campo. Il marketing non c'entra.",
  "",
  "Chi ci ha lavorato: contabilita (la caccia e le tre righe), finanza e commercialista (un parere ciascuno), l'AD (lettura del database e controllo del codice).",
  "Colleghi sentiti: finanza, il numero sbagliato finisce nella card della Home; commercialista, il regime fiscale non è scritto, e il marketing non lo sa.",
  "Timbro: @contabilita, @finanza, @commercialista",
].join("\n");

test("dalla riga «Timbro:» escono i nomi, in ordine, senza doppioni", () => {
  assert.deepEqual(nomiDelTimbro(RISPOSTA_10_12, ROSTER), ["contabilita", "finanza", "commercialista"]);
  assert.deepEqual(nomiDelTimbro("Timbro: @tech @qa, @tech", ROSTER), ["tech", "qa"]);
  assert.deepEqual(nomiDelTimbro("**Timbro:** @seo, @qa-designer.", ROSTER), ["seo", "qa-designer"]);
  assert.deepEqual(nomiDelTimbro("timbro: @Tech, @QA", ROSTER), ["tech", "qa"]);
  // Come il piede della chat: anche come voce di un elenco o di una citazione, e col grassetto solo sulla parola.
  assert.deepEqual(nomiDelTimbro("- Timbro: @tech, @qa", ROSTER), ["tech", "qa"]);
  assert.deepEqual(nomiDelTimbro("> **Timbro**: @seo", ROSTER), ["seo"]);
});

test("senza la riga «Timbro:» non si timbra nessuno, qualunque cosa dica «Chi ci ha lavorato»", () => {
  const senza = RISPOSTA_10_12.split("\n").slice(0, -1).join("\n");
  assert.deepEqual(nomiDelTimbro(senza, ROSTER), []);
  assert.deepEqual(nomiDelTimbro("Chi ci ha lavorato: @contabilita, @finanza", ROSTER), []);
  assert.deepEqual(nomiDelTimbro("Fatto. Finanza ha controllato.", ROSTER), []);
});

test("una parola che non è un nome con la chiocciola annulla tutta la riga: mai un nome falso (quarto collaudo dell'11/12)", () => {
  const nulle = [
    "Timbro: @contabilita e @finanza",
    "Timbro: @contabilita — payout (da confermare), rimborsi e dispute",
    "Timbro: @supporto — risposte ai clienti, dispute e rimborsi",
    "Timbro: @seo, marketing",
    "Timbro: contabilita, finanza",
    "Timbro: @contabilita; @finanza non è servita",
    "Timbro: @contabilita (sentito @finanza)",
    "Timbro: @contabilita, @grant-writer",
    "Timbro: @contabilita, @",
    "Timbro: solo l'AD",
  ];
  for (const riga of nulle) assert.deepEqual(nomiDelTimbro(riga, ROSTER), [], riga);
});

test("la riga vuota o assente vale «nessuno», e se le righe sono due vale l'ultima", () => {
  assert.deepEqual(nomiDelTimbro("Fatto.\nTimbro:", ROSTER), []);
  assert.deepEqual(nomiDelTimbro("Timbro: @seo\naltro testo\nTimbro: @tech, @qa", ROSTER), ["tech", "qa"]);
  // «Timbro» dentro una frase non è la riga: deve cominciare la riga.
  assert.deepEqual(nomiDelTimbro("Ieri ho messo il timbro: @seo", ROSTER), []);
  // Una riga lunghissima non si guarda: senza il tetto, 80.000 spazi costavano secondi alla regola.
  const inizio = Date.now();
  assert.deepEqual(nomiDelTimbro("Timbro: @seo" + " ".repeat(80_000) + "x", ROSTER), []);
  assert.ok(Date.now() - inizio < 500, `una riga lunga ha impiegato ${Date.now() - inizio} ms`);
});

test("le timbrature di un compito: una per senior, l'esperto escluso perché lo mostra già la coda", () => {
  const quando = new Date("2026-12-10T00:39:39Z");
  const t = timbratureCompito({ id: "f21f7de0", esperto: "contabilita", risultato: RISPOSTA_10_12, quando, roster: ROSTER });
  assert.deepEqual(t.map((x) => x.senior), ["finanza", "commercialista"]);
  assert.equal(t[0].ts, "2026-12-10T00:39:39.000Z");
  assert.equal(t[0].lavoro, "f21f7de0");
  assert.equal(t[0].cosa, "ha lavorato al compito di «contabilita», dato dall'Ufficio");
  assert.ok(t.every((x) => x.cosa.length <= 160));
  // Un compito di stanza (esperto vuoto): timbrano tutti.
  const s = timbratureCompito({ id: "x", esperto: "", risultato: RISPOSTA_10_12, quando, roster: ROSTER });
  assert.deepEqual(s.map((x) => x.senior), ["contabilita", "finanza", "commercialista"]);
});

test("la stessa risposta arrivata due volte non timbra due volte, e il tetto tiene le più recenti", () => {
  const quando = new Date("2026-12-10T00:39:39Z");
  const t = timbratureCompito({ id: "a", esperto: "", risultato: "Timbro: @seo, @tech", quando, roster: ROSTER });
  const una = unisciTimbrature(null, t);
  const due = unisciTimbrature(una, t);
  assert.equal(JSON.parse(due).length, 2);
  const tante = Array.from({ length: MAX_TIMBRATURE + 5 }, (_, i) => ({ ts: quando.toISOString(), senior: "seo", cosa: "x", lavoro: `l${i}` }));
  const piena = JSON.parse(unisciTimbrature(null, tante));
  assert.equal(piena.length, MAX_TIMBRATURE);
  assert.equal(piena.at(-1).lavoro, `l${MAX_TIMBRATURE + 4}`);
});

test("un valore rovinato nella memoria non fa cadere niente", () => {
  assert.deepEqual(righeCartellinoCompiti("non è json"), []);
  assert.deepEqual(righeCartellinoCompiti(null), []);
  assert.equal(JSON.parse(unisciTimbrature("{rotto", [])).length, 0);
});

test("l'Ufficio le legge come righe del cartellino: FATTO, con l'ora piena", () => {
  const json = unisciTimbrature(null, [{ ts: "2026-12-10T00:39:39.000Z", senior: "finanza", cosa: "ha lavorato", lavoro: "a" }]);
  assert.deepEqual(righeCartellinoCompiti(json), [{ ts: "2026-12-10T00:39:39.000Z", reparto: "finanza", tipo: "FATTO", msg: "ha lavorato", fonte: "cartellino" }]);
});
