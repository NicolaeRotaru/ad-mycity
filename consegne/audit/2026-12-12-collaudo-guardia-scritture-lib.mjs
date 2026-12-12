// Collaudo AR-1516 — si lancia dalla radice della copia: node consegne/audit/2026-12-12-collaudo-guardia-scritture-lib.mjs non serve da solo, lo importano gli altri.
// Ricostruisce `sottoGuardia` della suite usando la GUARDIA_SRC vera, estratta dal file di prova.
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const REPO = process.cwd();
const src = readFileSync(join(REPO, "cervello/test/i-senior-chiamano-i-colleghi.test.mjs"), "utf8");
const inizio = src.indexOf("const GUARDIA_SRC = `") + "const GUARDIA_SRC = `".length;
const fine = src.indexOf("`;\n", inizio);
export const GUARDIA_SRC = new Function("return `" + src.slice(inizio, fine) + "`")();
export const CARTELLA = mkdtempSync(join(tmpdir(), "collaudo-guardia-"));
writeFileSync(join(CARTELLA, "guardia.mjs"), GUARDIA_SRC);
process.on("exit", () => rmSync(CARTELLA, { recursive: true, force: true }));
let n = 0;
export function sottoGuardia(scriptAbs, argomenti, { env, vietati, finti = {}, input } = {}) {
  const log = join(CARTELLA, `tentativi-${++n}.txt`);
  writeFileSync(log, "");
  const r = spawnSync(process.execPath, [scriptAbs, ...argomenti], {
    cwd: REPO, encoding: "utf8", input, timeout: 60_000,
    env: {
      ...env,
      NODE_OPTIONS: `${env.NODE_OPTIONS ?? ""} --import=${pathToFileURL(join(CARTELLA, "guardia.mjs")).href}`.trim(),
      MYCITY_PROVA_VIETATI: JSON.stringify(vietati.map((v) => join(REPO, v))),
      MYCITY_PROVA_FINTI: JSON.stringify(Object.fromEntries(Object.entries(finti).map(([k, v]) => [join(REPO, k), v]))),
      MYCITY_PROVA_LOG: log,
    },
  });
  return { ...r, tentativi: readFileSync(log, "utf8").split("\n").filter(Boolean) };
}
export const ENV = { ...process.env };
for (const k of ["MYCITY_CAPO", "MYCITY_TETTO_COLLEGHI", "MYCITY_CORSA"]) delete ENV[k];
export const dentroCapo = { ...ENV, MYCITY_CAPO: "designer" };
export const fuoriCapo = { ...ENV };
