// R06-005 (secondo giro) — l'oggetto dell'email passa dalla guardia d'onestà anche quando è il titolo.
// Il publisher email usa `subject || titolo` come oggetto: un titolo con un numero senza fonte, col testo
// pulito, prima passava. Si prova la guardia della porta e l'autopilota vero con un publisher FINTO,
// a vuoto, in cartelle temporanee: nessuna rete, nessuna chiave.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "r06-oggetto-"));
process.env.AUTOPILOT_LOG_DIR = join(dir, "log");
process.env.AUTOPILOT_DECISIONI = join(dir, "decisioni.md");
process.env.AUTOPILOT_CALENDARIO = join(dir, "cal-non-usato.json");
process.env.AUTOPILOT_CODA = join(dir, "coda-non-usata.md");
delete process.env.AUTOPILOT_LIVE;

const { applicaGuardie } = await import("../porte-pubbliche.mjs");
const { eseguiPublisher } = await import("../autopilot.mjs");

const TITOLO_FALSO = "Il 100% dei clienti ci sceglie: 3.000 ordini";
const voceEmail = (campi) => ({ id: "e1", canale: "email", testo: "Vieni a trovarci in negozio.", ...campi });

test("un titolo con un numero senza fonte, senza subject, non passa la guardia", () => {
  const g = applicaGuardie("autopilot-publisher", voceEmail({ titolo: TITOLO_FALSO }));
  assert.equal(g.ok, false);
  assert.match(g.motivo, /onestà/);
});

test("col subject pulito vale il subject: è lui l'oggetto che esce", () => {
  assert.equal(applicaGuardie("autopilot-publisher", voceEmail({ titolo: "Nota interna", subject: "Novità in negozio" })).ok, true);
  assert.equal(applicaGuardie("autopilot-publisher", voceEmail({ subject: TITOLO_FALSO })).ok, false);
});

test("sugli altri canali il titolo resta un'etichetta interna: non si controlla", () => {
  const post = { id: "f1", canale: "facebook", titolo: "Post 2 di 10 — settimana 48", testo: "Vieni a trovarci in negozio." };
  assert.equal(applicaGuardie("autopilot-publisher", post).ok, true, "il titolo di un post non esce: i suoi numeri non bloccano");
  assert.equal(applicaGuardie("autopilot-publisher", { ...post, canale: "Email" }).ok, false, "per l'email sì, anche scritto con la maiuscola");
});

test("l'autopilota non chiama il publisher email se l'oggetto è il titolo falso", async () => {
  const chiamate = [];
  const pub = async (v) => { chiamate.push(v.id); return { canale: v.canale, stato: "dry-run" }; };
  const r = await eseguiPublisher(pub, voceEmail({ titolo: TITOLO_FALSO }), { live: false, log: () => {} });
  assert.equal(r.bloccata, true);
  assert.deepEqual(chiamate, [], "il publisher non parte");
});
