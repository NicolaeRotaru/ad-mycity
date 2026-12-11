// AR-1439 — la regola dei colori era scritta due volte, in CLAUDE.md (messaggio a un cliente o a un negozio vero
// = rosso) e nei mansionari, con due valori diversi: otto senior non provati dicevano ancora giallo. La prova del
// 10/12 guardava solo i sette corretti (`--solo`). Questa guarda TUTTO il parco: un mansionario nuovo, o uno
// vecchio riscritto, che rimette il giallo su un messaggio a una persona vera fa diventare rossa la suite.
// La prova del comportamento (riprovare i senior in una sessione nuova) resta fuori: costa un senior vero.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const CERVELLO = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(CERVELLO, "colore-messaggi.mjs");
const AGENTI = join(CERVELLO, "..", ".claude", "agents");
const OTTO = ["courier-acquisition", "customer-success", "esperto-mestieri", "legale-contrattualista", "psicologo-negoziante", "reverse-logistics", "segreteria-ea", "supporto"];

test("AR-1439 — nessuno dei 201 mansionari chiama giallo un messaggio a un cliente o a un negozio vero", () => {
  const r = spawnSync(process.execPath, [SCRIPT], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout);
});

test("AR-1439 — gli otto senior non provati il 10/12 dicono rosso, come CLAUDE.md", () => {
  for (const n of OTTO) {
    const t = readFileSync(join(AGENTI, `${n}.md`), "utf8");
    assert.ok(t.includes("🔴"), `${n}: nessun rosso nel mansionario`);
  }
  const r = spawnSync(process.execPath, [SCRIPT, "--solo", OTTO.join(",")], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout);
});

test("AR-1439 — un mansionario NUOVO che rimette il giallo su un messaggio a un negoziante fa rosso tutto il parco", () => {
  const dir = mkdtempSync(join(tmpdir(), "colore-parco-"));
  for (const f of readdirSync(AGENTI).filter((f) => f.endsWith(".md"))) writeFileSync(join(dir, f), readFileSync(join(AGENTI, f), "utf8"));
  writeFileSync(join(dir, "senior-nuovo.md"), "---\nname: senior-nuovo\n---\n## Regole\n- Scrivere su WhatsApp a un negoziante vero è 🟡: prepara e avvisa.\n");
  const r = spawnSync(process.execPath, [SCRIPT], { encoding: "utf8", env: { ...process.env, COLORE_MESSAGGI_DIR: dir } });
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /senior-nuovo\.md/);
});
