#!/usr/bin/env node
// Scrive la riga ESITO di nascita nel quaderno di ogni senior nuovo già montato, col voto che si è dato lo scrittore.
// Idempotente: salta chi ha già il quaderno. Uso: node consegne/audit/2026-12-09-senior-200/nascite.mjs
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const DIR = "consegne/audit/2026-12-09-senior-200";
const spec = JSON.parse(readFileSync(`${DIR}/specifiche.json`, "utf8")).senior;
const voti = JSON.parse(readFileSync(`${DIR}/voti.json`, "utf8"));
let fatti = 0;
for (const x of spec) {
  if (!existsSync(`.claude/agents/${x.n}.md`) || existsSync(`memoria-squadra/${x.n}.md`)) continue;
  if (!voti[x.n]) { console.log(`manca il voto di ${x.n}`); continue; }
  const tema = x.p.split(" — ")[0];
  execFileSync("node", ["cervello/chiusura-loop.mjs", "registra", x.n,
    `Nascita del senior per ${tema} (Nicola, 9/12: «Fai arrivare i senior a 200», poi «parti»)`,
    voti[x.n],
    "mansionario e kit pronti, che passano il metro dello stampo, coi fatti letti dal registro",
    "nato: mansionario, kit e quaderno; nessun lavoro vero ancora, il primo esito dirà se il mansionario regge",
    "#assunzione-2026-12-09"], { stdio: "pipe" });
  fatti++;
}
console.log(`quaderni nuovi: ${fatti}`);
