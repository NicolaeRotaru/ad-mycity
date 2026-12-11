// Classifica le voci lavorabili del perimetro secondo la storia nel registro (regola 1 e 2 del 5/12). Uso: node <questo> <cartella>/perimetro.json <registro>. Scrive classi.json accanto.
import fs from "node:fs";
const [,, perimetroPath, registroPath] = process.argv;
const per = JSON.parse(fs.readFileSync(perimetroPath, "utf8"));
const reg = JSON.parse(fs.readFileSync(registroPath, "utf8")).problemi;
const norm = s => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
const byKey = new Map();
for (const x of reg) byKey.set(`${x.dimensione}|${norm(x.titolo)}`, x);
const esitoDi = v => {
  if (v && typeof v === "object") return { esito: v.esito || "?", collaudo: v.collaudo || v.controllo || "", testo: JSON.stringify(v) };
  const s = String(v); const m = s.match(/«([a-z_]+)»/); return { esito: m ? m[1] : "?", collaudo: /rompe_altro|non_regge|bocciat/.test(s) ? "bocciato" : "", testo: s };
};
const gruppi = {}; const flag = { prova_comune: 0, migrazione: 0, diff_scritta: 0 }; const out = [];
let trovate = 0;
for (const v of per.lavorabili) {
  const x = byKey.get(v.chiave); if (!x) { (gruppi.non_trovata ||= []).push(v.chiave); continue; } trovate++;
  const storia = Object.keys(x).filter(k => /^riparazione/.test(k)).map(k => ({ k, ...esitoDi(x[k]) }));
  const veri = storia.filter(s => !["non_fatto", "senza_referto", "rimandata_giro3", "?"].includes(s.esito));
  const falliti = new Set(storia.filter(s => s.esito === "parziale" || (s.esito === "riparato" && /rompe|non_regge|bocciat|rosso|parziale/.test(s.collaudo))).map(s => s.testo.slice(0, 200))).size;
  const altrui = storia.filter(s => s.esito === "serve_file_altrui");
  const conDiff = altrui.some(s => /diff|@@|riga|righe|sostitu|aggiung/i.test(s.testo));
  const tutto = storia.map(s => s.testo).join(" ");
  const pc = /prova comune|prove comuni|prove_comuni/i.test(tutto); const mig = /migrazion/i.test(tutto) && /vietat|serve una migrazione|richiede una migrazione|migrazione nuova/i.test(tutto);
  let g;
  if (storia.length === 0) g = "A_mai_toccata";
  else if (falliti >= 1) g = "D_un_tentativo_fallito";
  else if (altrui.length) g = conDiff ? "B_file_altrui_con_diff" : "B2_file_altrui_senza_diff";
  else if (veri.length === 0) g = "C_toccata_mai_lavorata";
  else g = "E_altro:" + veri.map(s => s.esito).join("+");
  (gruppi[g] ||= []).push(v.chiave);
  if (pc) flag.prova_comune++; if (mig) flag.migrazione++; if (conDiff) flag.diff_scritta++;
  out.push({ chiave: v.chiave, gravita: v.gravita, dimensione: v.dimensione, gruppo: g, n_storia: storia.length, falliti, prova_comune: pc, migrazione: mig, file: v.file });
}
const sum = {}; for (const [g, l] of Object.entries(gruppi)) { const k = g.startsWith("E_") ? "E_altro" : g; sum[k] = (sum[k] || 0) + l.length; }
console.log("trovate", trovate, "su", per.lavorabili.length); console.log(sum); console.log(flag);
const eDett = Object.entries(gruppi).filter(([g]) => g.startsWith("E_")).map(([g, l]) => [g, l.length]).sort((a, b) => b[1] - a[1]).slice(0, 12); console.log(eDett);
const perGrav = {}; for (const o of out) { const k = o.gruppo.startsWith("E_") ? "E_altro" : o.gruppo; perGrav[k + "|" + o.gravita] = (perGrav[k + "|" + o.gravita] || 0) + 1; } console.log(perGrav);
fs.writeFileSync(perimetroPath.replace(/perimetro\.json$/, "classi.json"), JSON.stringify(out, null, 0));
