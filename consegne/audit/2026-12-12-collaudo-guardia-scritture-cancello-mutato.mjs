// A: il cancello di stop SENZA la riga del capo, in un albero pulito (il difetto già committato): la guardia lo vede?
import { readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { REPO, sottoGuardia, dentroCapo } from "./2026-12-12-collaudo-guardia-scritture-lib.mjs";
const riga = "  if (hook && dentroUnCapo()) process.exit(0);";
const orig = readFileSync(join(REPO, "cervello/cancello-stop.mjs"), "utf8");
if (orig.split(riga).length !== 2) throw new Error("riga non unica");
const copia = join(REPO, "cervello/_tmp_collaudo-cancello-stop-mutato.mjs");
writeFileSync(copia, orig.replace(riga, ""));
try {
  const vietati = ["cervello/_tmp_intento-turno.json", "cervello/_tmp_stop-ancora.json"];
  const s = sottoGuardia(copia, ["--hook"], { env: dentroCapo, vietati, input: "{}" });
  console.log("uscita", s.status, "| stdout:", JSON.stringify(s.stdout.trim().slice(0, 200)), "| stderr:", JSON.stringify(s.stderr.trim().slice(0, 300)));
  console.log("tentativi:", s.tentativi);
  console.log("ancora vera creata?", existsSync(join(REPO, "cervello/_tmp_stop-ancora.json")));
} finally { rmSync(copia, { force: true }); }
