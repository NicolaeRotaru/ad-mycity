// Decimo collaudo: conta nei .md della casa le «e/o/poi @senior» (o, con VIRGOLA=1, «, @senior») dentro una riga,
// nella forma del modello («@x ·») e fuori. Senza CON_AGENTI=1 lascia fuori i 201 mansionari.
// Uso: W=<worktree> [VIRGOLA=1] [CON_AGENTI=1] node consegne/audit/2026-12-12-collaudo-colleghi-r10-conta.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const W = process.env.W;
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
const radici = ["MyCity-Vault", "consegne", "memoria-squadra", "creativi"].concat(process.env.CON_AGENTI ? [".claude/agents"] : []).map((r) => join(W, r));
const files = [];
const giro = (d) => { let es; try { es = readdirSync(d); } catch { return; } for (const e of es) { const p = join(d, e); let s; try { s = statSync(p); } catch { continue; } if (s.isDirectory()) giro(p); else if (e.endsWith(".md")) files.push(p); } };
radici.forEach(giro);
const RE = process.env.VIRGOLA ? /()[,;]\s*@([a-z0-9][a-z0-9-]*[a-z0-9])(?![a-z0-9-])([^\n]{0,3})/gi : /(?:^|\s)(e|ed|poi|o|oppure|più|and)\s+@([a-z0-9][a-z0-9-]*[a-z0-9])(?![a-z0-9-])([^\n]{0,3})/gi;
let tot = 0, forma = 0, righe = 0; const per = {}; const esempi = [];
for (const f of files) {
  const t = readFileSync(f, "utf8");
  for (const riga of t.split("\n")) {
    let qui = false;
    for (const m of riga.matchAll(RE)) {
      const n = m[2].toLowerCase(); if (!parco.has(n)) continue;
      const f2 = /^[.,;!?)\]]*\s*(?:·|[—–]\s)/.test(m[3]);
      tot++; if (f2) forma++; else { per[m[1].toLowerCase()] = (per[m[1].toLowerCase()] || 0) + 1; qui = true; if (esempi.length < 12 && Math.random() < 0.05) esempi.push(riga.trim().slice(0, 160)); }
    }
    if (qui) righe++;
  }
}
console.log({ file: files.length, occorrenze: tot, nella_forma: forma, fuori_forma: tot - forma, righe_fuori_forma: righe, per_parola: per });
for (const e of esempi) console.log(" -", e);
