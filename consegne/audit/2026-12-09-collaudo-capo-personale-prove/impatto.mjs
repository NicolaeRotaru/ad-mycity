import { join } from "node:path";
const [A, oggi = "2026-12-09"] = process.argv.slice(2);
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const sr = await import(join(A, "cervello/scorecard-rubrica.mjs"));
const ps = await import(join(A, "cervello/prompt-senior.mjs"));
const senior = ps.elencoSenior(A);
let veri = 0, gonfiati = [], tot = 0;
for (const k of senior) {
  const rec = pg.esitiDi(pg.storiaDi(k, A)).slice(0, pg.ULTIMI);
  for (const e of rec) {
    tot++;
    if (!e.impatto) continue;
    veri++;
    // togli i numeri che non sono un impatto: codici di difetto, PR, numeri di card, anni, lotti, versioni, voti
    const pulito = e.atteso.replace(/\b(AR|PR|SQL|R|D|L)-?\s?#?\d+[a-z]?\b/gi, "").replace(/#\d+/g, "").replace(/\b20\d\d\b/g, "").replace(/\b(lotto|fase|onda|giro|sprint|versione|v)\s?\d+\b/gi, "").replace(/\b[VCAKIME][1-5]\b/g, "").replace(/\b\d{1,2}\s+(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\b/gi, "");
    if (!/\d/.test(pulito)) gonfiati.push(`${k}: «${e.atteso.slice(0, 110)}»`);
  }
}
console.log(`impatto dichiarato: ${veri} su ${tot}; di questi, il numero è solo un codice/PR/anno/data a parole/lotto in ${gonfiati.length}`);
for (const g of gonfiati.slice(0, 14)) console.log("  " + g);
console.log("\nCasi limite della funzione:");
for (const s of ["entro il 9 dicembre", "PR #1234 unita", "chiude AR-128", "lotto 3 verde", "dicembre 2026", "2026-12-09T10:00", "zero errori", "nessun negozio perso", "dimezza i tempi", "V4 su tutti gli assi", "3 negozi", "la pagina regge al 100%"]) console.log(`  ${JSON.stringify(s)} → ${sr.impattoDichiarato(s)}`);
