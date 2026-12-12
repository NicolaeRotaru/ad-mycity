// Collaudo della guardia delle scritture (AR-1521): applica una mutazione alla volta, lancia la suite,
// stampa QUALI prove diventano rosse e il motivo (la riga dell'assert), poi rimette il file com'era.
// Uso: node consegne/audit/2026-12-12-collaudo-guardia-scritture-mutanti.mjs <file> <cerca-json> <sostituisci-json>
import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = process.cwd(); // si lancia dalla radice della copia da collaudare
const [file, cercaJ, sostJ] = process.argv.slice(2);
const cerca = JSON.parse(cercaJ);
const sost = JSON.parse(sostJ);
const abs = join(REPO, file);
const prima = readFileSync(abs, "utf8");
const n = prima.split(cerca).length - 1;
if (n !== 1) throw new Error(`la stringa cercata compare ${n} volte in ${file}`);
writeFileSync(abs, prima.replace(cerca, sost));
try {
  const r = spawnSync(process.execPath, [join(REPO, "cervello/test/i-senior-chiamano-i-colleghi.test.mjs")], { cwd: REPO, encoding: "utf8", timeout: 300_000 });
  const righe = (r.stdout + r.stderr).split("\n");
  const rosse = righe.filter((l) => /^\s*✗|^not ok|# fail/.test(l));
  console.log(`uscita ${r.status}`);
  for (const l of rosse) console.log(l);
  const motivi = righe.filter((l) => /AssertionError|tentativi|ha provato|prova sa diventare|status|Expected|actual|expected/.test(l)).slice(0, 12);
  for (const l of motivi) console.log("   " + l.slice(0, 300));
} finally {
  writeFileSync(abs, prima);
}
