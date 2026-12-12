// Ottavo collaudo, lente A: le due misure del referto, rifatte da capo. Uso: W=<worktree> node <questo file>
// ① il crollo: 5000 chiusure con una seconda riga «CHIEDO A» che comincia con @ e 17 varianti dopo la chiocciola
// ② la matrice: 10 forme storte di una richiesta × 7 posti della chiusura = 70 righe: sveglie, avvisi, silenzi
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const W = process.env.W || resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
const leggi = (t) => C.estraiRichieste(t, { da: "ai-video", parco, tetto: 8 });
let seme = 11; const caso = () => { seme = (seme + 0x6d2b79f5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(caso() * a.length)];
const teste = ["🤝 CHIEDO A:", "- 🤝 CHIEDO A:", "**🤝 CHIEDO A:**", "🤝 CHIEDO A —", "6. 🤝 CHIEDO A:"];
const dopoAt = ["<finanza>", " finanza", "`finanza`", "[finanza]", "*finanza*", "_finanza_", "", "…", "—", "?", "x", "-finanza", "@finanza", "{finanza}", "'finanza'", "\"finanza\"", "finanza"];
const prefissi = ["", "(", "[", "(("];
let crolli = 0;
for (let i = 0; i < 5000; i++) {
  const t = `🤝 CHIEDO A: @designer · copertina · c.png\n${pick(teste)} ${pick(prefissi)}@${pick(dopoAt)} · ricontrolla il margine · consegne/m.md\n🙋 SERVE DA NICOLA: niente`;
  try { leggi(t); } catch { crolli++; }
}
console.log(`① crolli del lettore: ${crolli} su 5000`);
const n = "finanza", c = "ricontrolla il margine dopo lo sconto", d = "consegne/finanza/m.md";
const forme = [`- @${n} · ${c} · ${d}`, `- @${n}: ${c}`, `- @${n} - ${c}`, `- serve anche @${n}: ${c}`, `- serve anche @${n} · ${c}`, `- serve anche @${n} per ${c}`, `- ${n} · ${c} · ${d}`, `- ${n}: ${c}`, `- ${n} - ${c}`, `- ${n} → ${c}`];
const posti = {
  "sotto la riga piena": (f) => `🤝 CHIEDO A: @designer · copertina · creativi/c.png\n${f}\n🙋 SERVE DA NICOLA: niente`,
  "sotto CHIEDO vuoto": (f) => `🤝 CHIEDO A:\n- @designer · copertina · creativi/c.png\n${f}\n🙋 SERVE DA NICOLA: niente`,
  "dopo vuoto + «Se avanza tempo:»": (f) => `🤝 CHIEDO A: @designer · copertina · creativi/c.png\n\nSe avanza tempo:\n${f}\n🙋 SERVE DA NICOLA: niente`,
  "dopo «**Se avanza tempo:**»": (f) => `🤝 CHIEDO A: @designer · copertina · creativi/c.png\n**Se avanza tempo:**\n${f}\n🙋 SERVE DA NICOLA: niente`,
  "dopo la riga 🙋": (f) => `🤝 CHIEDO A: @designer · copertina · creativi/c.png\n🙋 SERVE DA NICOLA: niente\n${f}`,
  "dopo i Dettagli tecnici": (f) => `🤝 CHIEDO A: nessuno\n🙋 SERVE DA NICOLA: niente\n\n**Dettagli tecnici**\n${f}`,
  "prima della chiusura": (f) => `Ho finito il reel.\n${f}\n\n✅ FATTO: reel\n🤝 CHIEDO A: nessuno\n🙋 SERVE DA NICOLA: niente`,
};
let sveglie = 0, avvisi = 0, silenzi = 0;
for (const [nome, p] of Object.entries(posti)) {
  const celle = forme.map((f) => { const r = leggi(p(f)); if (r.valide.some((v) => v.senior === n)) { sveglie++; return "W"; } if (r.scartate.some((s) => s.riga === f)) { avvisi++; return "."; } silenzi++; return "S"; });
  console.log(`   ${celle.join(" ")}   ${nome}`);
}
console.log(`② su 70 righe storte: ${sveglie} sveglie non volute, ${avvisi} avvisi, ${silenzi} silenzi  (W sveglia · . avviso · S silenzio)`);
