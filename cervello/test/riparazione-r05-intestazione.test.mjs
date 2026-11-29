// R05: l'uscita della spazzata dice la verita': la colonna del posto e il conto per frase.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const COMANDO = join(dirname(fileURLToPath(import.meta.url)), "..", "spazzata-frase.mjs");

function repoFinto() {
  const r = mkdtempSync(join(tmpdir(), "r05-int-"));
  for (const c of ["app", "components", "lib", "messages"]) mkdirSync(join(r, c), { recursive: true });
  return r;
}
const lancia = (args) => {
  try { return { uscita: 0, out: execFileSync("node", [COMANDO, ...args], { encoding: "utf8", stdio: "pipe" }) }; }
  catch (e) { return { uscita: e.status, out: String(e.stdout) + String(e.stderr) }; }
};

test("due occorrenze sulla stessa riga si distinguono per la colonna", () => {
  const r = repoFinto();
  writeFileSync(join(r, "lib", "x.ts"), 'const a = "consegna gratis";   const b = "consegna gratis";\n');
  try {
    const { out } = lancia(["consegna gratis", "--repo", r]);
    const posti = [...out.matchAll(/x\.ts:(\d+):(\d+)/g)].map((m) => `${m[1]}:${m[2]}`);
    assert.deepEqual(posti, ["1:12", "1:43"], `posti non distinguibili: ${out}`);
  } finally { rmSync(r, { recursive: true, force: true }); }
});

test("piu' frasi con un solo --attese vengono rifiutate, non misurate con un conto che vale per una", () => {
  const r = repoFinto();
  writeFileSync(join(r, "lib", "x.ts"), 'const a = "consegna gratis"; const b = "ritiro in negozio";\n');
  try {
    const { uscita } = lancia(["consegna gratis", "ritiro in negozio", "--repo", r, "--attese", "1"]);
    assert.equal(uscita, 3, "un --attese solo applicato a due frasi dava un verde o un rosso senza senso");
  } finally { rmSync(r, { recursive: true, force: true }); }
});
