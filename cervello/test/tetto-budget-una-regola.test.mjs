// AR-741 — la regola del tetto di spesa è UNA: la sentinella che propone lo STOP e il cancello che
// ferma l'invio devono dare lo stesso verdetto sullo stesso registro, anche nei casi di bordo.
//
// Prima le copie erano due e leggevano la soglia in modo diverso: con `"soglia_stop": 0` la
// sentinella diceva STOP e il cancello lasciava partire la spesa. Questa prova esegue le due porte
// VERE — la sentinella come la lancia il giro (processo separato, --json --dry) e il cancello come lo
// chiama l'esecutore (`repartoInStop` di consenso-azione.mjs) — e pretende lo stesso verdetto.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { repartoInStop } from "../consenso-azione.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = mkdtempSync(join(tmpdir(), "tetto-budget-"));

function sentinella(registro, nome) {
  const f = join(DIR, `${nome}.json`);
  writeFileSync(f, JSON.stringify(registro));
  const r = spawnSync(process.execPath, [join(REPO, "cervello/sentinella-budget.mjs"), "--dry", "--json", "--file", f], { encoding: "utf8" });
  assert.ok(r.stdout.trim().startsWith("{"), `la sentinella non ha risposto in JSON: ${r.stderr}`);
  const j = JSON.parse(r.stdout);
  return Object.fromEntries(j.reparti.map((x) => [x.reparto, x.stop]));
}

// [nome, registro, verdetto atteso per reparto]
const CASI = [
  ["soglia zero: ogni euro speso ferma", { soglia_stop: 0, reparti: { ads: { budget: 300, speso: 1 }, seo: { budget: 100, speso: 0 } } }, { ads: true, seo: false }],
  ["soglia al 40%", { soglia_stop: 0.4, reparti: { ads: { budget: 100, speso: 50 } } }, { ads: true }],
  ["soglia al 90%", { soglia_stop: 0.9, reparti: { ads: { budget: 100, speso: 50 } } }, { ads: false }],
  ["soglia assente: cento per cento", { reparti: { ads: { budget: 100, speso: 100 }, crm: { budget: 100, speso: 99 } } }, { ads: true, crm: false }],
  ["soglia scritta come testo: non vale, cento per cento", { soglia_stop: "0.5", reparti: { ads: { budget: 100, speso: 60 } } }, { ads: false }],
  ["budget zero e spesa vera", { soglia_stop: 1, reparti: { ads: { budget: 0, speso: 5 } } }, { ads: true }],
  ["budget zero e spesa zero non è uno sforo", { soglia_stop: 1, reparti: { ads: { budget: 0, speso: 0 } } }, { ads: false }],
];

for (const [nome, registro, atteso] of CASI) {
  test(`stessa regola nelle due porte — ${nome}`, () => {
    const dallaSentinella = sentinella(registro, nome.replace(/\W+/g, "-"));
    for (const [reparto, stop] of Object.entries(atteso)) {
      const dalCancello = repartoInStop(registro, reparto).stop;
      assert.equal(dalCancello, dallaSentinella[reparto], `${reparto}: la sentinella dice ${dallaSentinella[reparto]}, il cancello ${dalCancello} — due regole diverse`);
      assert.equal(dalCancello, stop, `${reparto}: verdetto sbagliato per «${nome}»`);
    }
  });
}

test("il cancello resta fail-closed sul registro che non si legge", () => {
  assert.equal(repartoInStop(null, "ads").stop, true);
});
