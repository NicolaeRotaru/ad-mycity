// La prova di lib/ufficio/timbra-compito.ts: il cartellino dei compiti dell'Ufficio lo timbra il Pannello.
// Il caso vero: la risposta di contabilita del 10/12/2026 alle 01:31, tornata con «Cartellino non timbrato».
import { test } from "node:test";
import assert from "node:assert/strict";
import { chiHaLavorato, timbratureCompito, unisciTimbrature, righeCartellinoCompiti, MAX_TIMBRATURE } from "./ufficio/timbra-compito.ts";

const ROSTER = [
  "contabilita", "finanza", "commercialista", "marketing", "attribuzione-marketing", "designer", "ux-designer",
  "qa", "qa-designer", "seo", "tech", "supporto", "operations", "dispute", "prenotazioni", "analista",
];

const RISPOSTA_10_12 = [
  "## Il punto adesso",
  "Contabilita ha trovato tre lavori nel suo campo. Il marketing non c'entra.",
  "",
  "Chi ci ha lavorato: contabilita (la caccia e le tre righe), finanza e commercialista (un parere ciascuno), l'AD (lettura del database e controllo del codice).",
  "Colleghi sentiti: finanza, il numero sbagliato finisce nella card della Home; commercialista, il regime fiscale non è scritto, e il marketing non lo sa.",
  "",
  "Avvisi dell'AD:",
  "- Cartellino non timbrato e nessun file salvato: questa sessione non li conserva.",
].join("\n");

test("dalla risposta del 10/12 escono contabilita, finanza e commercialista, non il marketing citato nel parere", () => {
  assert.deepEqual(chiHaLavorato(RISPOSTA_10_12, ROSTER), ["contabilita", "finanza", "commercialista"]);
});

test("quello che sta fra parentesi è la descrizione, non un nome", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: seo (con un parere di marketing (via tech))", ROSTER), ["seo"]);
});

test("un nome intero: «qa» non vale dentro «qa-designer», e la chiocciola va bene", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: @qa-designer", ROSTER), ["qa-designer"]);
  assert.deepEqual(chiHaLavorato("**Chi ci ha lavorato:** @qa e @seo", ROSTER), ["qa", "seo"]);
});

test("una parola della squadra dentro una frase non timbra (collaudo dell'11/12)", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: tech e qa; il marketing non è stato coinvolto", ROSTER), ["tech", "qa"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: solo l'AD, senza il supporto di altri senior", ROSTER), []);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: tech, per le operations di cassa", ROSTER), ["tech"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: l'AD, sulle dispute e le prenotazioni", ROSTER), []);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: seo, con l'analista di turno", ROSTER), ["seo"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato:\n- seo: titoli scritti per il marketing\n- tech", ROSTER), ["seo", "tech"]);
});

test("un nome che contiene un altro nome vale intero", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: ux-designer, attribuzione-marketing", ROSTER), ["ux-designer", "attribuzione-marketing"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: @ux-designer e @attribuzione-marketing", ROSTER), ["ux-designer", "attribuzione-marketing"]);
});

test("maiuscole, accenti, titoli, elenchi numerati e citazioni", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: Contabilità, Finanza", ROSTER), ["contabilita", "finanza"]);
  assert.deepEqual(chiHaLavorato("## Chi ci ha lavorato\n1. seo\n2. tech", ROSTER), ["seo", "tech"]);
  assert.deepEqual(chiHaLavorato("## Chi ci ha lavorato:\n- seo", ROSTER), ["seo"]);
  assert.deepEqual(chiHaLavorato("> Chi ci ha lavorato: seo, tech", ROSTER), ["seo", "tech"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: contabilita, con il parere di finanza.", ROSTER), ["contabilita", "finanza"]);
});

test("con la chiocciola valgono solo i nomi con la chiocciola", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: @contabilita, @finanza — il marketing lo leggerà dopo", ROSTER), ["contabilita", "finanza"]);
});

test("dopo i due punti o il trattino c'è il lavoro fatto, non le persone (secondo collaudo dell'11/12)", () => {
  const casi: [string, string[]][] = [
    ["Chi ci ha lavorato: supporto: risposte ai clienti e dispute", ["supporto"]],
    ["Chi ci ha lavorato: contabilita — scadenze e dispute", ["contabilita"]],
    ["Chi ci ha lavorato: seo: titoli e marketing", ["seo"]],
    ["Chi ci ha lavorato: tech - diagnosi e analista di turno", ["tech"]],
    ["Chi ci ha lavorato: l'AD: lettura del database e operations", []],
    ["Chi ci ha lavorato: tech — diagnosi e fix; qa — collaudo", ["tech", "qa"]],
    ["Chi ci ha lavorato: tech: diagnosi, qa: verifica", ["tech", "qa"]],
    ["Chi ci ha lavorato: tech e qa: verifica", ["tech", "qa"]],
    ["Chi ci ha lavorato: qa-designer e ux-designer", ["qa-designer", "ux-designer"]],
    ["Chi ci ha lavorato:\n1. tech: diagnosi e seo\n2. qa — collaudo e dispute", ["tech", "qa"]],
  ];
  for (const [riga, attesi] of casi) assert.deepEqual(chiHaLavorato(riga, ROSTER), attesi, riga);
});

test("i modi normali di scrivere un nome: fine frase, riga vuota sotto il titolo, codice e virgolette, «solo», «sentita»", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: tech e qa. Nessun altro.", ROSTER), ["tech", "qa"]);
  assert.deepEqual(chiHaLavorato("## Chi ci ha lavorato\n\n- tech\n- qa", ROSTER), ["tech", "qa"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: `tech`, *qa*, «seo»", ROSTER), ["tech", "qa", "seo"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: solo contabilita, sentita finanza", ROSTER), ["contabilita", "finanza"]);
});

test("la chiocciola vale anche fra parentesi, e allora contano solo i nomi con la chiocciola", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: @contabilita (sentito @finanza)", ROSTER), ["contabilita", "finanza"]);
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: @tech, seo e marketing per i titoli", ROSTER), ["tech"]);
});

test("dopo il trattino anche più cose divise da virgole sono lavoro, non persone (terzo collaudo dell'11/12)", () => {
  const casi: [string, string[]][] = [
    ["Chi ci ha lavorato: contabilita — payout, rimborsi e dispute", ["contabilita"]],
    ["Chi ci ha lavorato: supporto — risposte ai clienti, dispute e rimborsi", ["supporto"]],
    ["Chi ci ha lavorato: seo — titoli, schede e marketing", ["seo"]],
    ["Chi ci ha lavorato: tech: diagnosi, prova, fix; qa: collaudo, dispute", ["tech", "qa"]],
    ["Chi ci ha lavorato: tech: diagnosi, qa: verifica, seo: titoli", ["tech", "qa", "seo"]],
    ["Chi ci ha lavorato: @contabilita — PASSO-A @supporto per la revisione", ["contabilita"]],
    ["Chi ci ha lavorato: @contabilita; @finanza non è servita", ["contabilita"]],
    ["Chi ci ha lavorato: contabilita, finanza (da sentire domani)", ["contabilita"]],
    ["Chi ci ha lavorato: @contabilita, @finanza (da sentire domani)", ["contabilita"]],
  ];
  for (const [riga, attesi] of casi) assert.deepEqual(chiHaLavorato(riga, ROSTER), attesi, riga);
});

test("la forma con l'elenco sotto", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato:\n- seo\n- tech\n\nAltro testo con finanza", ROSTER), ["seo", "tech"]);
});

test("solo l'AD, o nessuna riga: nessuna timbratura", () => {
  assert.deepEqual(chiHaLavorato("Chi ci ha lavorato: solo l'AD", ROSTER), []);
  assert.deepEqual(chiHaLavorato("Fatto. Finanza ha controllato.", ROSTER), []);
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
  const t = timbratureCompito({ id: "a", esperto: "", risultato: "Chi ci ha lavorato: seo, tech", quando, roster: ROSTER });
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
