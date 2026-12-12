// Undicesimo collaudo: confronta il lettore di oggi (2f6a15c9f) con il decimo (04ee9931a), il nono (a1a9ee6cf) e
// l'ottavo (2025d1e55) su righe «CHIEDO A» scritte come le scrive un senior. Prima si mettono le copie vecchie:
//   git show 04ee9931a:cervello/colleghi.mjs > cervello/_r11_dieci.mjs
//   git show a1a9ee6cf:cervello/colleghi.mjs > cervello/_r11_nono.mjs
//   git show 2025d1e55:cervello/colleghi.mjs > cervello/_r11_otto.mjs
// Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r11-sonda.mjs ["riga" ...]   (poi si tolgono le copie)
import { existsSync } from "node:fs";
const W = process.env.W;
if (!W) throw new Error("serve W=<worktree>");
const versioni = { oggi: "/cervello/colleghi.mjs", dieci: "/cervello/_r11_dieci.mjs", nono: "/cervello/_r11_nono.mjs", otto: "/cervello/_r11_otto.mjs" };
const C = {};
for (const [k, p] of Object.entries(versioni)) { if (existsSync(W + p)) C[k] = await import(W + p); else console.log("manca la copia", k, "(il file non c'è)"); }
const parco = C.oggi.leggiParco(W + "/.claude/agents");
const righe = process.argv.slice(2);
for (const r of righe) {
  console.log("\n" + r);
  for (const [k, M] of Object.entries(C)) {
    const x = M.estraiRichieste(`🤝 CHIEDO A: ${r}\n🙋 SERVE DA NICOLA: niente`, { da: "ai-video", parco, tetto: 8 });
    console.log(`  ${k.padEnd(6)} valide=${JSON.stringify(x.valide.map((v) => [v.senior, v.cosa, v.consegna]))}`);
    for (const s of x.scartate) console.log(`         avviso: ${s.motivo.slice(0, 170)}`);
  }
}
