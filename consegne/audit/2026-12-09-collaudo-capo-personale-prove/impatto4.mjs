import { join } from "node:path";
const [A] = process.argv.slice(2);
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const ps = await import(join(A, "cervello/prompt-senior.mjs"));
const sr = await import(join(A, "cervello/scorecard-rubrica.mjs"));
let tot = 0, a = 0, b = 0;
const senior = new Map();
for (const k of ps.elencoSenior(A)) for (const e of pg.esitiDi(pg.storiaDi(k, A)).slice(0, pg.ULTIMI)) {
  tot++; if (e.impatto) a++;
  const at2 = ((e.riga.match(/·\s*atteso:?\s+(.*?)(?:\s*→|\s*·\s*reale|$)/i) || [])[1] || "").trim();
  if (sr.impattoDichiarato(at2)) b++;
  if (!e.impatto && sr.impattoDichiarato(at2)) senior.set(k, (senior.get(k) || 0) + 1);
}
console.log(`impatto con la regola della pagella: ${a} su ${tot} (${Math.round(a / tot * 100)}%) · leggendo anche «atteso:» ${b} su ${tot} (${Math.round(b / tot * 100)}%)`);
console.log("senior penalizzati:", JSON.stringify([...senior]));
