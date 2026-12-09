// L'ultima data secondo i 4 lettori, prima (B) e dopo (A), per i quaderni potati.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const [B, A, oggi = "2026-12-09"] = process.argv.slice(2);
const ps = await import(join(A, "cervello/prompt-senior.mjs"));
const sm = await import(join(A, "cervello/stampo-metro.mjs"));
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
function sonda(testo) { // copia di analizzaQuaderno (chiusura-loop, non esportata)
  const date = [];
  for (const riga of testo.split("\n")) { const t = riga.trim(); if (!t.startsWith("- ")) continue; if (/ancora vuoto|placeholder/i.test(t)) continue; const m = t.match(/(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)/); if (m) date.push(m[1]); }
  date.sort(); return date.length ? date[date.length - 1] : null;
}
const lim = new Date(Date.parse(oggi + "T00:00:00Z") - 30 * 864e5).toISOString().slice(0, 10);
const nomi = process.argv[5] ? process.argv[5].split(",") : [...new Set(readdirSync(join(A, "memoria-squadra/archivio")).map(f => f.replace(/-fino-al-.*$/, "")))];
for (const n of nomi) {
  const tb = readFileSync(join(B, "memoria-squadra", n + ".md"), "utf8");
  const ta = readFileSync(join(A, "memoria-squadra", n + ".md"), "utf8");
  const r = (t) => [ps.ultimoEsito(t), sm.ultimoEsito(t), sonda(t), pg.esitiDi(t)[0]?.data ?? null];
  const rb = r(tb), ra = r(ta);
  const cnt30 = (t) => [ps.esitiRecenti(t, 1e6).filter(e => e.data >= lim).length, sm.esiti(t).filter(d => d >= lim).length];
  const diff = rb.some((x, i) => x !== ra[i]) ? "CAMBIA" : "uguale";
  console.log(`${n.padEnd(20)} prima ${JSON.stringify(rb)} dopo ${JSON.stringify(ra)} ${diff} · esiti30 prima ${cnt30(tb)} dopo ${cnt30(ta)}`);
}
