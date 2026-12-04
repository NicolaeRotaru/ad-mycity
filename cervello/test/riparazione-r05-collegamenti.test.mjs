// R05: un collegamento (o una sottocartella che non si apre) non si salta in silenzio.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spazza } from "../spazzata-frase.mjs";

const COMANDO = join(dirname(fileURLToPath(import.meta.url)), "..", "spazzata-frase.mjs");
const FRASE = "consegna gratuita sopra i 30 euro";

function repoFinto() {
  const r = mkdtempSync(join(tmpdir(), "r05-coll-"));
  for (const c of ["app", "components", "lib", "messages"]) mkdirSync(join(r, c), { recursive: true });
  return r;
}
const uscita = (args) => {
  try { execFileSync("node", [COMANDO, ...args], { encoding: "utf8", stdio: "pipe" }); return 0; }
  catch (e) { return e.status; }
};

test("un collegamento su una sottocartella finisce fra i non letti e con --attese ferma il conto", () => {
  const r = repoFinto();
  const fuori = mkdtempSync(join(tmpdir(), "r05-fuori-"));
  writeFileSync(join(fuori, "dentro.ts"), FRASE);
  symlinkSync(fuori, join(r, "components", "condivisi"));
  try {
    const esito = spazza(r, FRASE);
    assert.ok(esito.mancanti.some((m) => m.includes("condivisi") && m.includes("collegamento")), `non detto fra i non letti: ${JSON.stringify(esito.mancanti)}`);
    assert.equal(uscita([FRASE, "--repo", r, "--attese", "0"]), 3, "verde sopra codice mai aperto");
  } finally {
    rmSync(r, { recursive: true, force: true });
    rmSync(fuori, { recursive: true, force: true });
  }
});
