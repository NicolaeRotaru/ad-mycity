// Il posto del motore fermo con 3, 4, 5, 6, 8 senior, e i motori che entrano in 28 giorni.
// Uso: node turno-motori.mjs <copia-del-repo>   (sola lettura)
import { join } from "node:path";
const R = process.argv[2];
const { turnoDelGiro } = await import(join(R, "cervello/turno-senior.mjs"));
const giorni = (n) => Array.from({ length: n }, (_, i) => new Date(Date.parse("2026-12-09T00:00:00Z") + i * 864e5).toISOString().slice(0, 10));
for (const q of [3, 4, 5, 6, 8]) {
  let senzaFermo = 0;
  for (const g of giorni(60)) { const { turno, copertura } = turnoDelGiro({ radice: R, oggi: g, quanti: q }); if (copertura.motoriFermi > 0 && !turno.some((v) => v.motivo === "motore-fermo")) senzaFermo++; }
  console.log(`quanti=${q}: giorni con motori fermi ma senza il posto «motore-fermo»: ${senzaFermo} su 60`);
}
const conta = {};
for (const g of giorni(28)) for (const v of turnoDelGiro({ radice: R, oggi: g }).turno) if (v.motore) conta[v.key] = (conta[v.key] || 0) + 1;
console.log(`motori diversi in turno in 28 giorni (6 senior): ${Object.keys(conta).length} →`, JSON.stringify(conta));
