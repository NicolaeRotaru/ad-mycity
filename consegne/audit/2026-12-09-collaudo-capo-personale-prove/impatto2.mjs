import { join } from "node:path";
const [A] = process.argv.slice(2);
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const ps = await import(join(A, "cervello/prompt-senior.mjs"));
let n = 0;
for (const k of ps.elencoSenior(A)) for (const e of pg.esitiDi(pg.storiaDi(k, A)).slice(0, pg.ULTIMI)) if (!e.impatto && /\d/.test(e.atteso)) { n++; if (n <= 12) console.log(`${k}: «${e.atteso.slice(0, 120)}»`); }
console.log("esiti recenti con cifre nell'atteso ma giudicati SENZA impatto:", n);
