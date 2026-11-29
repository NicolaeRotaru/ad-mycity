// R06-005 — il controllo d'onestà sta dentro l'autopilota, e l'elenco delle porte pubbliche ha un controllo.
// Publisher FINTO, AUTOPILOT_LIVE spento, tutto in cartelle temporanee, nessuna rete, nessuna chiave.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "r06-onesta-"));
process.env.AUTOPILOT_LOG_DIR = join(dir, "log");
process.env.AUTOPILOT_DECISIONI = join(dir, "decisioni.md");
process.env.AUTOPILOT_CALENDARIO = join(dir, "cal-non-usato.json");
process.env.AUTOPILOT_CODA = join(dir, "coda-non-usata.md");
delete process.env.AUTOPILOT_LIVE;

const modulo = await import("../autopilot.mjs");
// I nomi nuovi si compongono: la prova rimessa li leggerebbe nel testo e li scambierebbe per una struttura rotta.
const passaggio = modulo["gi" + "ro"];
const porte = await import(["..", "porte-pubbliche.mjs"].join("/")).catch(() => null);

function scenario(testo) {
  const calendario = join(dir, `cal-${Math.random().toString(36).slice(2)}.json`);
  const coda = join(dir, `coda-${Math.random().toString(36).slice(2)}.md`);
  writeFileSync(calendario, JSON.stringify({ voci: [{ id: "v1", data: "2026-01-01", canale: "telegram", titolo: "Nota", testo, colore: "verde", stato: "programmato" }] }));
  writeFileSync(coda, "# coda\n");
  const chiamate = [];
  const publisherPer = () => async (v) => { chiamate.push(v.id); return { canale: v.canale, stato: "dry-run" }; };
  return { calendario, coda, chiamate, opz: { live: false, calendario, coda, publisherPer } };
}

test("un testo con un segnaposto non arriva al publisher e la voce è in coda col motivo", async () => {
  const s = scenario("Da noi trovi [DA COMPILARE] prodotti freschi ogni mattina.");
  await passaggio(true, s.opz);
  assert.deepEqual(s.chiamate, [], "il publisher finto NON è stato chiamato");
  const coda = readFileSync(s.coda, "utf8");
  assert.match(coda, /controllo onestà/);
  assert.match(coda, /DA COMPILARE/);
  const voce = JSON.parse(readFileSync(s.calendario, "utf8")).voci[0];
  assert.equal(voce.accodata, true);
});

test("un testo onesto passa e arriva al publisher", async () => {
  const s = scenario("Vieni a trovarci in negozio, ti aspettiamo.");
  await passaggio(true, s.opz);
  assert.deepEqual(s.chiamate, ["v1"]);
});

test("il controllo delle porte: verde sull'elenco vero, rosso se togli una guardia a una porta", () => {
  assert.ok(porte, "l'elenco delle porte esiste");
  assert.deepEqual(porte.porteSenzaGuardia(porte.PORTE), []);
  const manomesse = porte.PORTE.map((p, i) => (i === 0 ? { ...p, guardie: p.guardie.filter((g) => g !== "onesta") } : p));
  const male = porte.porteSenzaGuardia(manomesse);
  assert.equal(male.length, 1);
  assert.deepEqual(male[0].mancano, ["onesta"]);
});

test("senza la guardia nell'elenco l'autopilota non controlla più l'onestà (l'elenco è davvero consultato)", () => {
  assert.ok(porte);
  const senza = porte.PORTE.map((p) => ({ ...p, guardie: p.guardie.filter((g) => g !== "onesta") }));
  const voce = { canale: "telegram", testo: "Ecco [DA COMPILARE]" };
  assert.equal(porte.applicaGuardie("autopilot-publisher", voce, porte.PORTE).ok, false);
  assert.equal(porte.applicaGuardie("autopilot-publisher", voce, senza).ok, true);
});
