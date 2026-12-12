// Decimo collaudo: confronta il lettore di oggi (a2f9da5c1) con quello del nono (a1a9ee6cf) e dell'ottavo (2025d1e55)
// su righe «CHIEDO A» scritte come le scrive un senior. Prima si mettono le due copie vecchie:
//   git show a1a9ee6cf:cervello/colleghi.mjs > cervello/_r10_vecchio.mjs; git show 2025d1e55:cervello/colleghi.mjs > cervello/_r10_r8.mjs
// Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r10-sonda.mjs ["riga" ...]   (poi si tolgono le due copie)
const W = process.env.W;
const versioni = { oggi: W + "/cervello/colleghi.mjs", nono: W + "/cervello/_r10_vecchio.mjs", ottavo: W + "/cervello/_r10_r8.mjs" };
const C = {};
for (const [k, p] of Object.entries(versioni)) { try { C[k] = await import(p); } catch (e) { console.log("manca", k, e.message); } }
const parco = C.oggi.leggiParco(W + "/.claude/agents");
const righe = process.argv.slice(2).length ? process.argv.slice(2) : [
  "🤝 CHIEDO A: @copywriter-campagne · testo della promo come concordato con @finanza e @cro · consegne/promo.md",
  "🤝 CHIEDO A: @copywriter-campagne · testo della promo, da far vedere a @legale-privacy e @claim-pubblicitari entro venerdì · consegne/promo.md",
  "🤝 CHIEDO A: @designer · copertina coerente con il testo di @copywriter-campagne e @content-social · creativi/c.png",
  "🤝 CHIEDO A: @finanza · ricontrolla il margine del bundle prima che @cro e @growth-monetizzazione lo mettano in pagina · consegne/finanza/bundle.md",
  "🤝 CHIEDO A: @legale-privacy · rivedi i claim del volantino scritto da @copywriter-campagne o @ai-copywriter · consegne/legale/volantino.md",
  "🤝 CHIEDO A: @designer · locandina per sabato, poi @content-social la pubblica · creativi/locandina.png",
  "🤝 CHIEDO A: @finanza · margine del bundle; serve per @cro · consegne/finanza/bundle.md",
  "🤝 CHIEDO A: @designer · banner per la home, come lo vuole @cro · creativi/banner.png",
];
for (const r of righe) {
  console.log("\n" + r);
  for (const [k, M] of Object.entries(C)) {
    const x = M.estraiRichieste(r, { da: "ai-video", parco, tetto: 8 });
    console.log(`  ${k.padEnd(6)} valide=${JSON.stringify(x.valide.map((v) => [v.senior, v.cosa, v.consegna]))}`);
    for (const s of x.scartate) console.log(`         avviso: ${s.motivo.slice(0, 150)}`);
  }
}
