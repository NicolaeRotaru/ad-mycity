// AR-210 — il controllo d'onestà sorvegliava una porta sola: dall'autopilota il testo usciva senza
// passare da lì. E nessuno teneva l'elenco «quali porte toccano il pubblico e quali guardie hanno».
//
// Qui non si cerca nessuna parola nei file: si ESEGUE lo scheduler vero (cervello/autopilot.mjs) su
// un calendario finto in una cartella temporanea, con porte finte che contano le chiamate. Nessuna
// rete: le porte finte non escono di casa, e le porte vere si toccano solo in prova a secco.
//
// I casi scomodi, quelli che capitano da soli:
//   · il testo disonesto sta su un canale VERDE in LIVE — l'unico che parte senza firma;
//   · il testo disonesto sta su un canale giallo: senza guardia diventava una card «Pubblicare»
//     che Nicola firma fidandosi, invece di una card «Correggere»;
//   · una porta nuova aggiunta senza guardia: l'elenco la deve vedere, e lo scheduler non la usa.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { giro, decidiVoce } from "../autopilot.mjs";
import { PUBLISHERS, CANALI_DISPONIBILI, GUARDIE_RICHIESTE, portePriveDiGuardie, guardieMancanti, esaminaTestoPubblico } from "../publishers/index.mjs";

const DISONESTO = "Già 500 famiglie ordinano ogni settimana su MyCity.";
const ONESTO = "Il pane appena sfornato del centro storico, ora a casa tua con MyCity.";

function banco(voci) {
  const dir = mkdtempSync(join(tmpdir(), "ar210-"));
  const calendario = join(dir, "calendario.json");
  writeFileSync(calendario, JSON.stringify({ _README: "banco di prova", voci }, null, 2));
  return { dir, calendario, coda: join(dir, "coda.md"), logDir: join(dir, "log"), decisioni: join(dir, "DECISIONI.md") };
}

function portaFinta(canale) {
  const chiamate = [];
  const porta = async (voce, ctx) => {
    chiamate.push({ id: voce.id, live: ctx.live });
    return { canale, stato: ctx.live ? "inviato" : "dry-run", dettaglio: "", riferimento: `rif-${voce.id}` };
  };
  return { porta, chiamate };
}

const leggi = (f) => JSON.parse(readFileSync(f, "utf8")).voci;
const nessunaGuardiaMancante = async () => ({ prive: [] });
const consensoOk = async () => ({ live: true, motivo: "prova" });

test("AR-210 · un testo disonesto su un canale VERDE in LIVE non arriva alla mano: si accoda col motivo", async () => {
  const b = banco([{ id: "v-dis", data: "2026-01-01", canale: "telegram", titolo: "Numero inventato", testo: DISONESTO, colore: "verde", stato: "programmato" }]);
  const { porta, chiamate } = portaFinta("telegram");
  const righe = [];
  const conti = await giro({ tutto: true, live: true, ...b, porte: { telegram: porta }, cancello: consensoOk, guardie: nessunaGuardiaMancante, log: (s) => righe.push(s) });

  assert.equal(chiamate.length, 0, `la mano non doveva essere chiamata: ${JSON.stringify(chiamate)}`);
  assert.equal(conti.pubblicate, 0);
  assert.equal(conti.daCorreggere, 1, righe.join("\n"));
  const coda = readFileSync(b.coda, "utf8");
  assert.match(coda, /\[AUTOPILOT\] 🔴 Correggere "Numero inventato"/, "la card dice di correggere, non di pubblicare");
  assert.match(coda, /controllo d'onestà ha trovato/, "e porta il motivo: una card muta non si corregge");
  assert.match(coda, /500 famiglie/, "il motivo cita il pezzo di testo che viola");
  const [v] = leggi(b.calendario);
  assert.equal(v.stato, "programmato", "non è uscito: non può risultare pubblicato");
  assert.equal(v.accodata?.perche, "correggi");
});

test("AR-210 · anche in prova a secco il testo disonesto non va alla mano (nemmeno a stampare)", async () => {
  const b = banco([{ id: "v-dis2", data: "2026-01-01", canale: "telegram", testo: "Restano solo 3 posti! [NOME]", colore: "verde", stato: "programmato" }]);
  const { porta, chiamate } = portaFinta("telegram");
  await giro({ tutto: true, live: false, ...b, porte: { telegram: porta }, cancello: consensoOk, guardie: nessunaGuardiaMancante, log: () => {} });
  assert.equal(chiamate.length, 0);
  assert.match(readFileSync(b.coda, "utf8"), /Correggere/);
});

test("AR-210 · un testo disonesto su un canale giallo diventa una card «Correggere», non una «Pubblicare» da firmare", async () => {
  const b = banco([{ id: "v-fb", data: "2026-01-01", canale: "facebook", titolo: "Post gonfiato", testo: DISONESTO, colore: "giallo", stato: "programmato" }]);
  const { porta, chiamate } = portaFinta("facebook");
  await giro({ tutto: true, live: true, ...b, porte: { facebook: porta }, cancello: consensoOk, guardie: nessunaGuardiaMancante, log: () => {} });
  assert.equal(chiamate.length, 0);
  const coda = readFileSync(b.coda, "utf8");
  assert.match(coda, /Correggere "Post gonfiato"/);
  assert.doesNotMatch(coda, /Pubblicare "Post gonfiato"/, "Nicola firmerebbe un testo che il controllo boccia");
});

test("AR-210 · un testo onesto verde passa: la guardia non spegne l'autopilota", async () => {
  const b = banco([{ id: "v-ok", data: "2026-01-01", canale: "telegram", testo: ONESTO, colore: "verde", stato: "programmato" }]);
  const { porta, chiamate } = portaFinta("telegram");
  const conti = await giro({ tutto: true, live: true, ...b, porte: { telegram: porta }, cancello: consensoOk, guardie: nessunaGuardiaMancante, log: () => {} });
  assert.deepEqual(chiamate, [{ id: "v-ok", live: true }]);
  assert.equal(conti.pubblicate, 1);
  assert.equal(existsSync(b.coda), false, "niente da accodare");
});

test("AR-210 · il freno è una funzione sola, e l'onestà viene PRIMA del colore", () => {
  const porta = async () => ({});
  assert.equal(decidiVoce({ canale: "telegram", colore: "verde", testo: DISONESTO }, { porta }).azione, "correggi");
  assert.equal(decidiVoce({ canale: "facebook", colore: "giallo", testo: DISONESTO }, { porta }).azione, "correggi");
  assert.equal(decidiVoce({ canale: "facebook", colore: "giallo", testo: ONESTO }, { porta }).azione, "firma");
  assert.equal(decidiVoce({ canale: "telegram", colore: "verde", testo: ONESTO }, { porta }).azione, "invia");
  // fail-closed: una voce senza testo non si giudica, quindi non parte
  assert.equal(esaminaTestoPubblico({ canale: "telegram", testo: "" }).ok, false);
  // l'oggetto di un'email si legge anche lui
  assert.equal(esaminaTestoPubblico({ canale: "email", subject: "Già 300 clienti!", testo: ONESTO }).ok, false);
});

test("AR-210 (b) · l'elenco delle porte verso il pubblico: ognuna ha TUTTE le guardie, misurate eseguendole", async () => {
  assert.ok(CANALI_DISPONIBILI.length >= 5, "le porte sono almeno i cinque canali");
  assert.deepEqual(Object.keys(GUARDIE_RICHIESTE).sort(), ["colore-minimo", "destinatario", "onesta"]);
  const { porte, prive } = await portePriveDiGuardie();
  assert.equal(porte, CANALI_DISPONIBILI.length);
  assert.deepEqual(prive, [], `porte senza guardie: ${JSON.stringify(prive)}`);
  // E la guardia d'onestà è sulla PORTA: chi importa PUBLISHERS senza passare dall'autopilota viene fermato lo stesso.
  for (const canale of CANALI_DISPONIBILI) {
    const r = await PUBLISHERS[canale]({ id: "x", canale, testo: DISONESTO, mediaRef: "https://esempio.invalid/f.jpg" }, { live: false, log: () => {} });
    assert.equal(r.stato, "bloccato-onesta", `la porta ${canale} lascia passare un numero inventato`);
  }
});

test("AR-210 (b) · una porta aggiunta senza guardia: il controllo la vede, e lo scheduler non la usa", async () => {
  const { porta, chiamate } = portaFinta("telegram");
  const { prive } = await portePriveDiGuardie({ porte: { ...PUBLISHERS, telegram: porta } });
  assert.deepEqual(prive, [{ canale: "telegram", mancano: ["onesta"] }]);
  assert.deepEqual(await guardieMancanti("piccione", { porte: { piccione: porta } }), ["colore-minimo", "destinatario", "onesta"]);

  // Lo scheduler con le guardie VERE: la porta nuda non si usa, anche per un testo onesto.
  chiamate.length = 0;
  const b = banco([{ id: "v-nuda", data: "2026-01-01", canale: "telegram", testo: ONESTO, colore: "verde", stato: "programmato" }]);
  const righe = [];
  const conti = await giro({ tutto: true, live: true, ...b, porte: { telegram: porta }, cancello: consensoOk, log: (s) => righe.push(s) });
  assert.deepEqual(chiamate.filter((c) => c.id === "v-nuda"), [], "la porta senza guardia è stata usata");
  assert.equal(conti.saltate, 1);
  assert.match(righe.join("\n"), /priva di guardie \(onesta\)/);
});
