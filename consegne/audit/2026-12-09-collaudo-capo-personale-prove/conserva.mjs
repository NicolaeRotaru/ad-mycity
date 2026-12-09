// Confronta: righe del quaderno PRIMA  vs  righe del quaderno DOPO + archivio (senza intestazione archivio e rimando)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const [B, A] = process.argv.slice(2);
const dirArch = join(A, "memoria-squadra/archivio");
const archivi = readdirSync(dirArch);
const nomi = [...new Set(archivi.map(f => f.replace(/-fino-al-.*$/, "")))];
for (const n of nomi) {
  const prima = readFileSync(join(B, "memoria-squadra", n + ".md"), "utf8").split("\n");
  const dopo = readFileSync(join(A, "memoria-squadra", n + ".md"), "utf8").split("\n");
  let arch = [];
  for (const f of archivi.filter(f => f.startsWith(n + "-fino-al-"))) {
    const t = readFileSync(join(dirArch, f), "utf8").split("\n");
    // togli frontmatter + titolo + nota + riga vuota (12 righe di testaArchivio)
    const i = t.findIndex((r, k) => k > 0 && r === "---");
    arch.push(...t.slice(i + 4));
  }
  const conta = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) || 0) + 1); return m; };
  const mp = conta(prima), md = conta([...dopo.filter(r => !r.startsWith("> 📦 Storia archiviata:")), ...arch]);
  const persi = [], extra = [];
  for (const [r, c] of mp) { const d = md.get(r) || 0; if (d < c) persi.push([r, c - d]); }
  for (const [r, c] of md) { const p = mp.get(r) || 0; if (c > p) extra.push([r, c - p]); }
  const nonVuoti = (xs) => xs.filter(([r]) => r.trim() !== "");
  console.log(`== ${n}: prima ${prima.length} righe, dopo ${dopo.length}, archivio ${arch.length}`);
  console.log(`   perse (non vuote): ${nonVuoti(persi).length}  perse vuote: ${persi.length - nonVuoti(persi).length}  in piu (non vuote): ${nonVuoti(extra).length}`);
  for (const [r, c] of nonVuoti(persi).slice(0, 5)) console.log(`   - PERSA x${c}: ${r.slice(0, 140)}`);
  for (const [r, c] of nonVuoti(extra).slice(0, 5)) console.log(`   + IN PIU x${c}: ${r.slice(0, 140)}`);
}
