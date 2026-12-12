// Undicesimo collaudo: lo stile della casa nei .md (vault, consegne, quaderni, creativi; con CON_AGENTI=1 anche i 201
// mansionari). Tre conti:
//  ① quante volte un senior con la @ viene dopo «e/ed/o/oppure/poi/più/and» o la virgola, e quante di quelle sono
//    seguite dal punto «·» o dal trattino lungo (la forma che oggi taglia ancora il lavoro): stampa quelle righe;
//  ② parola per parola, con «+» e «&», quante volte un senior viene dopo la parola, e in quanti file c'è «+ @senior»;
//  ③ dopo un segno forte («;», «·», « —»), quante volte il senior è in prosa e quante nella forma del modello.
// Uso: W=<worktree> [CON_AGENTI=1] node consegne/audit/2026-12-12-collaudo-colleghi-r11-conta.mjs
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
const W = process.env.W;
if (!W) throw new Error("serve W=<worktree>");
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
const radici = ["MyCity-Vault", "consegne", "memoria-squadra", "creativi"].concat(process.env.CON_AGENTI ? [".claude/agents"] : []).map((r) => join(W, r)).filter((r) => existsSync(r));
const files = [];
// I referti dei collaudi dei colleghi si lasciano fuori: citano i casi di prova, non sono lo stile della casa.
const giro = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); const s = statSync(p); if (s.isDirectory()) giro(p); else if (e.endsWith(".md") && !e.includes("collaudo-colleghi")) files.push(p); } };
radici.forEach(giro);
const NOME = String.raw`@([a-z0-9][a-z0-9-]*[a-z0-9])(?![a-z0-9-])`;
const FORMA_DOPO = String.raw`([.,;!?)\]*_]*\s*(?:·|[—–]\s))?`;
const RE1 = new RegExp(String.raw`(?:(?:^|\s)(e|ed|poi|o|oppure|più|and)\s+|(,)\s*)${NOME}${FORMA_DOPO}`, "gi");
const RE2 = new RegExp(String.raw`(?:^|\s)(e|ed|o|oppure|poi|più|and|\+|&)\s+${NOME}`, "gim");
const RE3 = new RegExp(String.raw`(;|·|\s[—–])\s*${NOME}${FORMA_DOPO}`, "g");
const uno = { file: files.length, occorrenze: 0, seguite_da_punto: 0, seguite_da_trattino: 0 };
const righe = [];
const parola = {};
const fileConPiu = new Set();
const forte = {};
for (const f of files) {
  const testo = readFileSync(f, "utf8");
  for (const riga of testo.split("\n")) {
    for (const m of riga.matchAll(RE1)) {
      if (!parco.has(m[3].toLowerCase())) continue;
      uno.occorrenze++;
      if (!m[4]) continue;
      if (m[4].includes("·")) uno.seguite_da_punto++; else uno.seguite_da_trattino++;
      righe.push(`${f.slice(W.length + 1)}: …${riga.slice(Math.max(0, m.index - 70), m.index + m[0].length + 50).trim()}…`);
    }
    for (const m of riga.matchAll(RE3)) {
      if (!parco.has(m[2].toLowerCase())) continue;
      const k = `«${m[1].trim()}» ${m[3] ? "forma" : "prosa"}`;
      forte[k] = (forte[k] || 0) + 1;
    }
  }
  for (const m of testo.matchAll(RE2)) {
    if (!parco.has(m[2].toLowerCase())) continue;
    const k = m[1].toLowerCase();
    parola[k] = (parola[k] || 0) + 1;
    if (k === "+") fileConPiu.add(f);
  }
}
console.log("①", uno);
for (const r of righe) console.log("   -", r);
console.log("② parola per parola:", parola, "· file con «+ @senior»:", fileConPiu.size);
console.log("③ dopo un segno forte:", forte);
