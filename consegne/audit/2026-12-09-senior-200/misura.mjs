#!/usr/bin/env node
// Misura i corpi scritti con lo stesso metro del guardiano dello stampo (cervello/mansionario-misure.mjs).
// Uso: node consegne/audit/2026-12-09-senior-200/misura.mjs [nome …]   (senza nomi: tutti i corpi presenti)
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { difettiSostanza, misureMansionario } from "../../../cervello/mansionario-misure.mjs";
const QUI = dirname(fileURLToPath(import.meta.url));
const nomi = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(join(QUI, "corpi")).map((f) => f.replace(/\.md$/, ""));
let rossi = 0;
for (const n of nomi) {
  const t = readFileSync(join(QUI, "corpi", `${n}.md`), "utf8");
  const d = difettiSostanza(t);
  if (d.length) { rossi++; const m = misureMansionario(t); console.log(`❌ ${n}: ${d.join(", ")} — loop: ${m.loop.perche ?? ""}`); }
}
console.log(`${nomi.length - rossi} su ${nomi.length} passano il metro dello stampo`);
process.exit(rossi ? 1 : 0);
