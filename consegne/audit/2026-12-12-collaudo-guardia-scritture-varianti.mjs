// B: in quanti modi un programma può scrivere un file «vietato» senza che la guardia lo veda?
// Ogni variante è un piccolo scrittore lanciato sotto la guardia vera. Si guarda: il tentativo è nel log? il file vero è cambiato?
import { writeFileSync, rmSync, existsSync, readFileSync, readdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { REPO, sottoGuardia, fuoriCapo } from "./2026-12-12-collaudo-guardia-scritture-lib.mjs";

const BERS = "cervello/_tmp_collaudo-bersaglio.json";
const ABS = join(REPO, BERS);
const LINK = join(REPO, "cervello/_tmp_collaudo-collegamento.json");
const SORG = join(REPO, "cervello/_tmp_collaudo-sorgente.json");
const SCR = join(REPO, "cervello/_tmp_collaudo-scrittore.mjs");
const varianti = {
  "writeFileSync assoluto": `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(ABS)}, "X");`,
  "writeFileSync relativo": `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(BERS)}, "X");`,
  "writeFileSync con ..": `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(REPO + "/cervello/../cervello/" + BERS.slice(9))}, "X");`,
  "scriviJsonAtomico (casa)": `import { scriviJsonAtomico } from "./scrivi-json.mjs"; scriviJsonAtomico(${JSON.stringify(ABS)}, { x: 1 });`,
  "fs/promises writeFile": `import { writeFile } from "node:fs/promises"; await writeFile(${JSON.stringify(ABS)}, "X");`,
  "fs.promises.writeFile": `import fs from "node:fs"; await fs.promises.writeFile(${JSON.stringify(ABS)}, "X");`,
  "require('fs').writeFileSync": `import { createRequire } from "node:module"; createRequire(import.meta.url)("fs").writeFileSync(${JSON.stringify(ABS)}, "X");`,
  "openSync+writeSync": `import { openSync, writeSync, closeSync } from "node:fs"; const fd = openSync(${JSON.stringify(ABS)}, "w"); writeSync(fd, "X"); closeSync(fd);`,
  "fs/promises open + handle.writeFile": `import { open } from "node:fs/promises"; const h = await open(${JSON.stringify(ABS)}, "w"); await h.writeFile("X"); await h.close();`,
  "createWriteStream": `import { createWriteStream } from "node:fs"; const s = createWriteStream(${JSON.stringify(ABS)}); s.end("X");`,
  "fs.open callback + fs.write": `import fs from "node:fs"; fs.open(${JSON.stringify(ABS)}, "w", (e, fd) => { fs.writeSync(fd, "X"); fs.closeSync(fd); });`,
  "fs/promises copyFile": `import { copyFile } from "node:fs/promises"; await copyFile(${JSON.stringify(SORG)}, ${JSON.stringify(ABS)});`,
  "cpSync": `import { cpSync } from "node:fs"; cpSync(${JSON.stringify(SORG)}, ${JSON.stringify(ABS)});`,
  "figlio node (eredita l'ambiente)": `import { execFileSync } from "node:child_process"; execFileSync(process.execPath, ["-e", "require('fs').writeFileSync(" + ${JSON.stringify(JSON.stringify(ABS))} + ", 'X')"]);`,
  "figlio node con env ripulito": `import { execFileSync } from "node:child_process"; execFileSync(process.execPath, ["-e", "require('fs').writeFileSync(" + ${JSON.stringify(JSON.stringify(ABS))} + ", 'X')"], { env: { PATH: process.env.PATH } });`,
  "figlio shell (echo >)": `import { execSync } from "node:child_process"; execSync("echo X > " + ${JSON.stringify(JSON.stringify(ABS))});`,
  "collegamento simbolico": `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(LINK)}, "X");`,
};
const righe = [];
for (const [nome, codice] of Object.entries(varianti)) {
  rmSync(ABS, { force: true }); rmSync(LINK, { force: true });
  writeFileSync(SORG, "S");
  if (nome === "collegamento simbolico") symlinkSync(ABS, LINK);
  writeFileSync(SCR, codice);
  const r = sottoGuardia(SCR, [], { env: fuoriCapo, vietati: [BERS] });
  const scritto = existsSync(ABS);
  const visto = r.tentativi.length > 0;
  righe.push(`${visto ? "VISTO   " : "NON VISTO"} | file vero ${scritto ? "SCRITTO" : "intatto"} | uscita ${r.status} | ${nome}${r.status ? " | " + r.stderr.trim().split("\n").pop().slice(0, 120) : ""}`);
}
// I temporanei di scriviJsonAtomico hanno il nome del bersaglio dentro: si cercano tutti, non per estensione.
const avanzi = readdirSync(join(REPO, "cervello")).filter((f) => f.includes("_tmp_collaudo-bersaglio") && f !== "_tmp_collaudo-bersaglio.json");
for (const f of [ABS, LINK, SORG, SCR]) rmSync(f, { force: true });
for (const f of avanzi) rmSync(join(REPO, "cervello", f), { force: true });
console.log(righe.join("\n"));
console.log("temporanei lasciati da scriviJsonAtomico:", avanzi);
