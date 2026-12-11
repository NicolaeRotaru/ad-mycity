// Scrive la lista delle voci che aspettano Nicola (domande e già tentate), dal perimetro. Uso: node <questo> <cartella>
import { readFileSync, writeFileSync } from "node:fs";
const [C] = process.argv.slice(2);
const per = JSON.parse(readFileSync(`${C}/perimetro.json`, "utf8"));
const reg = JSON.parse(readFileSync("MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-marketplace.json", "utf8")).problemi;
const { chiaveProblema } = await import(process.cwd() + "/cervello/referti-sito.mjs");
const pc = new Map(reg.map((p) => [chiaveProblema(p), p]));
const corto = (s, n = 260) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const righe = ["---", "tipo: lista-per-nicola", `data: ${process.env.ORA || "2026-12-11"}`, "fonte: perimetro.json della campagna, scritto da lista-per-nicola.mjs", "---", "",
  "# Le voci del sito che aspettano te", "", "Sono le voci che nessun riparatore può chiudere da solo. Una tua risposta le fa entrare in riparazione.", ""];
const gruppo = (titolo, chiavi, testo) => {
  righe.push(`## ${titolo} (${chiavi.length})`, "");
  const perDim = {}; for (const k of chiavi) (perDim[k.split("|")[0]] ||= []).push(k);
  for (const [d, ks] of Object.entries(perDim).sort((a, b) => b[1].length - a[1].length)) {
    righe.push(`### ${d} (${ks.length})`, "");
    for (const k of ks) { const p = pc.get(k) || {}; righe.push(`- **${corto(p.titolo, 160)}** (${p.severita || "?"}) — ${corto(testo(k, p))}`); }
    righe.push("");
  }
};
gruppo("Hanno una domanda per te", per.fuori.domande, (k, p) => "domanda: " + (p.domanda_per_nicola ? (typeof p.domanda_per_nicola === "string" ? p.domanda_per_nicola : JSON.stringify(p.domanda_per_nicola)) : "(non scritta)"));
gruppo("Già tentate: una campagna ha scritto che serve te, o due tentativi falliti", per.fuori.gia_tentate, (k) => "perché: " + (per.perche_gia_tentate[k] || "?"));
writeFileSync(`${C}/per-nicola.md`, righe.join("\n"));
console.log("per-nicola.md:", per.fuori.domande.length, "domande ·", per.fuori.gia_tentate.length, "già tentate");
