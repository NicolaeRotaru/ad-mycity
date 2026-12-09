#!/usr/bin/env node
// Misura i corpi dei senior del 9/12 con lo stesso metro del guardiano dello stampo (cervello/mansionario-misure.mjs).
// Il corpo si legge dal file del senior in .claude/agents/: dalla SCHEDA MESTIERE fino a prima della parte comune.
// Uso: node consegne/audit/2026-12-09-senior-200/misura.mjs [nome …]   (senza nomi: tutti i senior delle specifiche)
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { difettiSostanza, misureMansionario } from "../../../cervello/mansionario-misure.mjs";
const QUI = dirname(fileURLToPath(import.meta.url));
const AGENTI = join(QUI, "..", "..", "..", ".claude", "agents");
const spec = JSON.parse(readFileSync(join(QUI, "specifiche.json"), "utf8"));
const nomi = process.argv.slice(2).length ? process.argv.slice(2) : spec.senior.map((x) => x.n);
let rossi = 0;
for (const n of nomi) {
  const f = readFileSync(join(AGENTI, `${n}.md`), "utf8");
  const a = f.indexOf("## 🎓 SCHEDA MESTIERE"), b = f.indexOf("## ⚙️ Come AGISCI", a);
  if (a < 0 || b < 0) { rossi++; console.log(`❌ ${n}: nel file mancano la SCHEDA MESTIERE o la parte comune`); continue; }
  const t = f.slice(a, b);
  const d = difettiSostanza(t);
  if (d.length) { rossi++; const m = misureMansionario(t); console.log(`❌ ${n}: ${d.join(", ")} — loop: ${m.loop.perche ?? ""}`); }
}
console.log(`${nomi.length - rossi} su ${nomi.length} passano il metro dello stampo`);
process.exit(rossi ? 1 : 0);
