// Nono collaudo, lente A — fuzz del crollo: righe «CHIEDO A» con la @ storpiata a caso, sopra/sotto una richiesta giusta. Nessuna eccezione, la giusta letta o avvisata.
// Uso: W=<worktree> [SEME=9] node consegne/audit/2026-12-12-collaudo-colleghi-r9-fuzz-crollo.mjs
const W = process.env.W || new URL("../..", import.meta.url).pathname.replace(/\/$/, "");
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
let seed = Number(process.env.SEME || 9);
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const pezzi = ["@", "@@", "@ ", "<", ">", "[", "]", "(", ")", "`", "_", "*", "**", " ", "·", "—", "–", "-", ":", ",", ";", "finanza", "fin", "f", "Finanza", "FINANZA", "legale-privacy", "x", "1", "é", "🤝", "​", "\t", "{", "}", "«", "»", "\"", "'", "/", ".", "#", "\\", "$", "?", "!", "nessuno", "e", "poi", "~~~", "```", ">"];
const posti = ["🤝 CHIEDO A: ", "CHIEDO A: ", "- 🤝 CHIEDO A: ", "  🤝 CHIEDO A — ", "**🤝 CHIEDO A:** ", "🤝 CHIEDO A @", ""];
let n = 0, crolli = 0, perse = 0; const esempi = [];
for (let i = 0; i < 40000; i++) {
  let storta = ""; const L = 1 + Math.floor(rnd() * 9); for (let j = 0; j < L; j++) storta += pick(pezzi);
  const riga = pick(posti) + storta;
  const giusta = "🤝 CHIEDO A: @designer · copertina 1080x1350 · creativi/copertina.png";
  const sotto = pick(["", "- " + storta, "  " + storta, storta]);
  const ordine = rnd() < 0.5;
  const t = (ordine ? [giusta, riga, sotto] : [riga, sotto, giusta]).join("\n") + "\n🙋 SERVE DA NICOLA: niente";
  n++;
  try {
    const r = C.estraiRichieste(t, { da: "ai-video", parco, tetto: 8 });
    // la giusta deve essere letta, salvo che la riga storta apra un blocco di codice (allora è un avviso)
    const d = r.valide.find((v) => v.senior === "designer");
    const ok = d && d.consegna === "creativi/copertina.png" || r.scartate.some((s) => s.riga === giusta);
    if (!ok) { perse++; if (esempi.length < 8) esempi.push({ t, r: { v: r.valide, s: r.scartate } }); }
  } catch (e) { crolli++; if (esempi.length < 8) esempi.push({ t, e: e.message }); }
}
console.log(`${n} testi · crolli ${crolli} · richiesta giusta persa senza avviso ${perse}`);
for (const e of esempi) console.log(JSON.stringify(e).slice(0, 600));
