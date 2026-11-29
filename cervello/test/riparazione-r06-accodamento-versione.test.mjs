// R06-006 (secondo giro) — il marchio «accodata» vale solo per la stessa versione della voce.
// Una voce accodata a vuoto e poi portata a verde, o bocciata dall'onestà e poi corretta, deve uscire
// al giro dopo, come usciva prima che il marchio esistesse. Una voce rimasta identica non si riaccoda.
// Tutto in cartelle temporanee, publisher FINTO, AUTOPILOT_LIVE spento, nessuna rete, nessuna chiave.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "r06-versione-"));
process.env.AUTOPILOT_LOG_DIR = join(dir, "log");
process.env.AUTOPILOT_DECISIONI = join(dir, "decisioni.md");
process.env.AUTOPILOT_CALENDARIO = join(dir, "cal-non-usato.json");
process.env.AUTOPILOT_CODA = join(dir, "coda-non-usata.md");
delete process.env.AUTOPILOT_LIVE;

const { giro } = await import("../autopilot.mjs");

function scenario(voci) {
  const calendario = join(dir, `cal-${Math.random().toString(36).slice(2)}.json`);
  const coda = join(dir, `coda-${Math.random().toString(36).slice(2)}.md`);
  writeFileSync(calendario, JSON.stringify({ voci }, null, 2));
  writeFileSync(coda, "# coda\n");
  const chiamate = [];
  const publisherPer = () => async (v) => { chiamate.push(v.id); return { canale: v.canale, stato: "dry-run" }; };
  return { calendario, coda, chiamate, opz: { live: false, calendario, coda, publisherPer } };
}
const voce = (id, colore, testo = "Vieni a trovarci in negozio, ti aspettiamo.") =>
  ({ id, data: "2026-01-01", canale: "telegram", titolo: `Nota ${id}`, testo, colore, stato: "programmato" });
function cambia(calendario, id, campi) {
  const dati = JSON.parse(readFileSync(calendario, "utf8"));
  Object.assign(dati.voci.find((v) => v.id === id), campi);
  writeFileSync(calendario, JSON.stringify(dati, null, 2));
}
const blocchi = (coda) => (readFileSync(coda, "utf8").match(/\[AUTOPILOT\]/g) || []).length;

test("una voce gialla accodata a vuoto e poi portata a verde esce al giro dopo", async () => {
  const s = scenario([voce("v-poi-verde", "giallo")]);
  const r1 = await giro(true, s.opz);
  assert.equal(r1.accodate, 1, "al primo giro la gialla va in coda");
  assert.deepEqual(s.chiamate, [], "una gialla non arriva al publisher");

  cambia(s.calendario, "v-poi-verde", { colore: "verde" });
  const r2 = await giro(true, s.opz);
  assert.deepEqual(s.chiamate, ["v-poi-verde"], "diventata verde, il publisher viene chiamato");
  assert.equal(r2.giaInCoda, 0, "non resta fra le «già in coda»");
});

test("una voce bocciata dall'onestà e poi corretta esce al giro dopo", async () => {
  const s = scenario([voce("v-corretta", "verde", "Da noi trovi [DA COMPILARE] prodotti freschi ogni mattina.")]);
  await giro(true, s.opz);
  assert.deepEqual(s.chiamate, [], "il testo col segnaposto non arriva al publisher");
  assert.equal(blocchi(s.coda), 1, "va in coda col motivo");

  cambia(s.calendario, "v-corretta", { testo: "Da noi trovi pane fresco ogni mattina." });
  const r2 = await giro(true, s.opz);
  assert.deepEqual(s.chiamate, ["v-corretta"], "corretta, il publisher viene chiamato");
  assert.equal(r2.giaInCoda, 0);
});

test("una voce accodata e rimasta identica non si riaccoda né arriva al publisher", async () => {
  const s = scenario([voce("v-ferma", "giallo"), voce("v-bocciata", "verde", "Da noi trovi [DA COMPILARE] ogni mattina.")]);
  await giro(true, s.opz);
  assert.equal(blocchi(s.coda), 2);
  const r2 = await giro(true, s.opz);
  assert.equal(blocchi(s.coda), 2, "nessun blocco nuovo in coda");
  assert.equal(r2.giaInCoda, 2);
  assert.deepEqual(s.chiamate, []);
});

test("un cambio di colore che lascia la voce non verde non fa una card doppia", async () => {
  // gialla → rossa, e su Facebook (che vale almeno 🟡) dichiarata verde: resta da firmare, la card c'è già.
  const s = scenario([voce("v-peggiora", "giallo"), { ...voce("v-facebook", "giallo"), canale: "facebook" }]);
  await giro(true, s.opz);
  cambia(s.calendario, "v-peggiora", { colore: "rosso" });
  cambia(s.calendario, "v-facebook", { colore: "verde" });
  const r2 = await giro(true, s.opz);
  assert.equal(r2.accodate, 0, "nessuna card nuova");
  assert.equal(r2.giaInCoda, 2);
  assert.equal(blocchi(s.coda), 2);
  assert.deepEqual(s.chiamate, []);
});

test("l'impronta non dipende dal colore: una voce identica non cambia versione se cambia l'ambiente", async () => {
  // Il nome si compone e ha un ripiego che conta anche il colore (il comportamento di prima): senza la
  // correzione la prova cade su un'asserzione, non su un nome che manca.
  const mod = await import("../autopilot.mjs");
  const impronta = mod["impronta" + "Voce"] || ((v) => JSON.stringify(v));
  const base = { canale: "email", titolo: "T", testo: "Ciao", data: "2026-01-01" };
  assert.equal(impronta({ ...base, colore: "giallo" }), impronta({ ...base, colore: "rosso" }));
  assert.notEqual(impronta(base), impronta({ ...base, to: "altro@example.com" }), "il destinatario è versione");
  assert.notEqual(impronta(base), impronta({ ...base, utm: { campaign: "b" } }), "l'UTM esce nel testo: è versione");
});

test("una voce in coda che cambia testo si riaccoda, e la card nuova dice che sostituisce la vecchia", async () => {
  const s = scenario([voce("v-testo", "giallo")]);
  await giro(true, s.opz);
  cambia(s.calendario, "v-testo", { testo: "Da domani apriamo alle 8." });
  const r2 = await giro(true, s.opz);
  assert.equal(r2.accodate, 1);
  assert.match(readFileSync(s.coda, "utf8"), /sostituisce la versione accodata il/);
});
