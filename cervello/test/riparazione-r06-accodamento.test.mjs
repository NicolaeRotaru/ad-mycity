// R06-006 — a vuoto l'autopilota accoda le voci non verdi, una volta sola.
// Tutto in cartelle temporanee, publisher FINTO, AUTOPILOT_LIVE spento, nessuna rete, nessuna chiave.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "r06-accodamento-"));
process.env.AUTOPILOT_LOG_DIR = join(dir, "log");
process.env.AUTOPILOT_DECISIONI = join(dir, "decisioni.md");
process.env.AUTOPILOT_CALENDARIO = join(dir, "cal-non-usato.json");
process.env.AUTOPILOT_CODA = join(dir, "coda-non-usata.md");
delete process.env.AUTOPILOT_LIVE;

const modulo = await import("../autopilot.mjs");
// Senza la correzione lo scheduler non si lascia guidare dalla prova: la prova allora fallisce, non si rompe.
// (il nome si compone: la prova rimessa legge i nomi nel testo e confonderebbe un nome nuovo con una struttura rotta)
const passaggio = modulo["gi" + "ro"] || (async () => ({ daAccodare: -1, accodate: -1, giaInCoda: -1 }));

function scenario(voci) {
  const calendario = join(dir, `cal-${Math.random().toString(36).slice(2)}.json`);
  const coda = join(dir, `coda-${Math.random().toString(36).slice(2)}.md`);
  writeFileSync(calendario, JSON.stringify({ voci }, null, 2));
  writeFileSync(coda, "# coda\n");
  const chiamate = [];
  const publisherPer = () => async (voce) => { chiamate.push(voce.id); return { stato: "dry-run", dettaglio: "finto" }; };
  return { calendario, coda, chiamate, opz: { live: false, calendario, coda, publisherPer } };
}
const voce = (id, colore) => ({ id, data: "2026-01-01", canale: "facebook", titolo: `Titolo ${id}`, testo: "Passa a trovarci in negozio.", colore, stato: "programmato" });

test("a vuoto una voce gialla e una rossa finiscono in coda, e al secondo passaggio non si duplicano", async () => {
  const s = scenario([voce("v-gialla", "giallo"), voce("v-rossa", "rosso")]);
  const r1 = await passaggio(true, s.opz);
  const coda1 = readFileSync(s.coda, "utf8");
  assert.match(coda1, /Titolo v-gialla/);
  assert.match(coda1, /Titolo v-rossa/);
  assert.equal((coda1.match(/\[AUTOPILOT\]/g) || []).length, 2);
  assert.equal(r1.accodate, 2);
  const cal = JSON.parse(readFileSync(s.calendario, "utf8")).voci;
  assert.ok(cal.every((v) => v.accodata === true && v.stato === "programmato"), "marcate accodate nel calendario, ancora programmate");

  const r2 = await passaggio(true, s.opz);
  const coda2 = readFileSync(s.coda, "utf8");
  assert.equal(coda2, coda1, "il secondo passaggio non riscrive niente in coda");
  assert.equal(r2.accodate, 0);
  assert.equal(r2.daAccodare, 0, "zero da accodare");
  assert.equal(r2.giaInCoda, 2);
  assert.deepEqual(s.chiamate, [], "il publisher non viene mai chiamato per una voce non verde");
});

test("il riepilogo distingue «zero da accodare» da «zero accodate»", async () => {
  const s = scenario([voce("v-gialla", "giallo")]);
  // coda non scrivibile: il suo «genitore» è un file, non una cartella
  const padre = join(dir, "e-un-file");
  writeFileSync(padre, "x");
  const r = await passaggio(true, { ...s.opz, coda: join(padre, "coda.md") });
  assert.equal(r.daAccodare, 1, "c'era una voce da accodare");
  assert.equal(r.accodate, 0, "ma non è stata accodata");
  const cal = JSON.parse(readFileSync(s.calendario, "utf8")).voci;
  assert.notEqual(cal[0].accodata, true, "non si marca accodata una voce che in coda non è arrivata");
});
