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

test("una voce accodata gialla e poi resa rossa si riaccoda col colore nuovo", async () => {
  const s = scenario([voce("v-peggiora", "giallo")]);
  await giro(true, s.opz);
  cambia(s.calendario, "v-peggiora", { colore: "rosso" });
  const r2 = await giro(true, s.opz);
  assert.equal(r2.accodate, 1, "la versione nuova arriva a Nicola");
  assert.equal(blocchi(s.coda), 2);
  assert.deepEqual(s.chiamate, []);
});
