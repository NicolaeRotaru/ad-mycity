/**
 * IL LAVORO SCRITTO DURANTE UNA SVEGLIA NON RISVEGLIA NESSUNO — la porta che la chiusura automatica sa lanciare.
 *
 * Esegui:  node --test cervello/test/sveglia-scritto-in-sveglia.test.mjs
 *
 * Le prove vere stanno in pannello/src/lib/ufficio-sveglia.test.mts, accanto alle regole della sveglia. Quel file
 * si lancia con il caricatore dei .ts, e auto-fix accetta solo `node [--test] cervello/<script>.mjs`: senza questa
 * porta AR-1443, AR-1444 e AR-1507 resterebbero aperti in silenzio dopo il merge. Qui si lanciano SOLO i loro tre
 * casi, e si pretende che siano davvero tre: un filtro che non pesca niente direbbe verde senza aver guardato.
 *
 * AR-1443 · la riga del registro scritta durante la sveglia non risveglia il suo senior.
 * AR-1444 · la PASSO-A scritta durante la sveglia non sveglia il collega.
 * AR-1507 · con sei compiti in corso la sveglia, che è la più nuova, non cade fuori dall'elenco.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CASI = ["AR-1443", "AR-1444", "AR-1507"];

/** Dentro `node --test` il figlio riceve NODE_TEST_CONTEXT e parla al padre in un formato suo, non in TAP: si toglie. */
function senzaContestoDiTest() {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  return env;
}

test("AR-1443, AR-1444 e AR-1507 · i tre casi della sveglia girano e passano tutti e tre", () => {
  const r = spawnSync(
    process.execPath,
    ["--import", "./cervello/test/hook-ts.mjs", "--test", "--test-reporter=tap", `--test-name-pattern=^(${CASI.join("|")}) ·`, "pannello/src/lib/ufficio-sveglia.test.mts"],
    { cwd: REPO, encoding: "utf8", timeout: 120_000, env: senzaContestoDiTest() },
  );
  const out = `${r.stdout ?? ""}\n${r.stderr ?? ""}`;
  const passati = Number(/^# pass (\d+)/m.exec(out)?.[1] ?? -1);
  const falliti = Number(/^# fail (\d+)/m.exec(out)?.[1] ?? -1);
  for (const id of CASI) assert.match(out, new RegExp(`^ok \\d+ - ${id} ·`, "m"), `il caso ${id} non è passato:\n${out.slice(-2000)}`);
  assert.equal(falliti, 0, out.slice(-2000));
  assert.equal(passati, CASI.length, `attesi ${CASI.length} casi, girati ${passati}`);
  assert.equal(r.status, 0, out.slice(-2000));
});
