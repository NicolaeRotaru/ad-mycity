import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const [A] = process.argv.slice(2);
const ps = await import(join(A, "cervello/prompt-senior.mjs"));
const pq = await import(join(A, "cervello/pota-quaderno.mjs"));
const dir = join(A, "memoria-squadra");
for (const f of readdirSync(dir).filter(x => x.endsWith(".md") && x !== "README.md")) {
  const t = readFileSync(join(dir, f), "utf8");
  const { pezzi } = pq.dividiQuaderno(t);
  const esiti = pezzi.filter(p => p.tipo === "esito");
  const ub = ps.ultimoEsito(t);
  const nonBullet = esiti.filter(p => !/^\s*[-*]\s/.test(p.righe[0]));
  const piuNuovi = ub ? esiti.filter(p => p.data > ub).length : esiti.length;
  // righe che stampo-metro conta ma pota no (dentro la zona esiti)
  const zonaRighe = pezzi.flatMap(p => p.righe);
  const stampoNonPota = zonaRighe.filter(r => /^-\s+\d{4}-\d{2}-\d{2}/.test(r) && !pq.dataEsito(r));
  const sondaNonPota = zonaRighe.filter(r => { const x = r.trim(); return x.startsWith("- ") && /\d{4}-\d{2}-\d{2}/.test(x) && !pq.dataEsito(r) && !/ancora vuoto|placeholder/i.test(x); });
  if (nonBullet.length || stampoNonPota.length || sondaNonPota.length) console.log(`${f.padEnd(28)} esiti-pota ${esiti.length} · non-elenco ${nonBullet.length} · più nuovi dell'ultimo letto dal turno ${piuNuovi} · righe che lo stampo conta e la potatura no ${stampoNonPota.length} · righe che la sonda conta e la potatura no ${sondaNonPota.length}`);
}
