// Ricalcolo a mano: esiti degli ultimi 30 giorni secondo la pagella vs tutte e tre le forme che la potatura riconosce.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const [A, oggi = "2026-12-09"] = process.argv.slice(2);
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
const p = pg.pagellaSquadra({ radice: A, oggi });
const lim = new Date(Date.parse(oggi + "T00:00:00Z") - 30 * 864e5).toISOString().slice(0, 10);
let diff = 0;
for (const s of p.schede) {
  const t = pg.storiaDi(s.key, A);
  const tutte = t.split("\n").map((r) => pq.dataEsito(r)).filter(Boolean);
  const n30 = tutte.filter((d) => d >= lim).length;
  const ult = tutte.sort().at(-1) || null;
  if (n30 !== s.esiti30 || ult !== s.ultimo) { diff++; console.log(`${s.key.padEnd(22)} pagella: ultimo ${s.ultimo} esiti30 ${s.esiti30} problemi ${JSON.stringify(s.problemi)} | tutte le forme: ultimo ${ult} esiti30 ${n30}`); }
}
console.log("conEsito30 pagella:", p.squadra.conEsito30, "su", p.squadra.senior, "· maiUnEsito:", p.squadra.maiUnEsito, "· quotaAD:", JSON.stringify(p.squadra.quotaAD), "· impatto:", JSON.stringify(p.squadra.impatto));
console.log("senior con conto diverso:", diff);
