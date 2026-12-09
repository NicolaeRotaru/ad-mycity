// Pota (in memoria) ogni quaderno vero con un "oggi" futuro e confronta l'ultima data dei 4 lettori.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const [A, oggi = "2027-02-01", minimo = "20"] = process.argv.slice(2);
const ps = await import(join(A, "cervello/prompt-senior.mjs"));
const sm = await import(join(A, "cervello/stampo-metro.mjs"));
const pg = await import(join(A, "cervello/pagella-squadra.mjs"));
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
function sonda(testo) { const date = []; for (const riga of testo.split("\n")) { const t = riga.trim(); if (!t.startsWith("- ")) continue; if (/ancora vuoto|placeholder/i.test(t)) continue; const m = t.match(/(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)/); if (m) date.push(m[1]); } date.sort(); return date.length ? date[date.length - 1] : null; }
const dir = join(A, "memoria-squadra");
let cambiati = 0, potabili = 0;
for (const f of readdirSync(dir).filter(x => x.endsWith(".md") && x !== "README.md")) {
  const t = readFileSync(join(dir, f), "utf8");
  const r = pq.potatura(t, { nome: f.slice(0, -3), oggi, quando: "x", minimo: Number(minimo) });
  if (!r.cambiato) continue;
  potabili++;
  const L = (x) => [ps.ultimoEsito(x), sm.ultimoEsito(x), sonda(x), pg.esitiDi(x)[0]?.data ?? null];
  const a = L(t), b = L(r.nuovo);
  if (a.some((x, i) => x !== b[i])) { cambiati++; console.log(`${f}: prima ${JSON.stringify(a)} dopo ${JSON.stringify(b)}`); }
}
console.log(`oggi=${oggi} minimo=${minimo}: potabili ${potabili}, con data cambiata per almeno un lettore ${cambiati}`);
