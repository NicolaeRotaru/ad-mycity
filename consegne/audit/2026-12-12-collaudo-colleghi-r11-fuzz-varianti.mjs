// Undicesimo collaudo, lente A: le varianti scomode del grave del decimo (due colleghi in prosa dentro il lavoro).
// Il generatore sa cosa ha scritto (lavoro intero e consegna). Per ogni forma conta le righe perse su oggi e sulle
// versioni vecchie, se le copie ci sono (vedi la sonda r11 per come metterle). Una riga è persa se il collega chiesto
// non si sveglia, o si sveglia con un lavoro o una consegna diversi da quelli scritti.
// Uso: W=<worktree> [N=20000] [SEME=2027] node consegne/audit/2026-12-12-collaudo-colleghi-r11-fuzz-varianti.mjs
import { existsSync } from "node:fs";
const W = process.env.W;
if (!W) throw new Error("serve W=<worktree>");
const N = Number(process.env.N || 20000);
const versioni = { oggi: "/cervello/colleghi.mjs", dieci: "/cervello/_r11_dieci.mjs", nono: "/cervello/_r11_nono.mjs", otto: "/cervello/_r11_otto.mjs" };
const C = {};
for (const [k, p] of Object.entries(versioni)) if (existsSync(W + p)) C[k] = await import(W + p);
const parco = C.oggi.leggiParco(W + "/.claude/agents");
const nomi = [...parco.keys()].filter((n) => n !== "ai-video");
let seme = Number(process.env.SEME || 2027); const caso = () => { seme = (seme * 1103515245 + 12345) & 0x7fffffff; return seme / 0x7fffffff; };
const pick = (a) => a[Math.floor(caso() * a.length)];
const azioni = ["testo della promo", "locandina per sabato", "margine del bundle", "claim del volantino", "copertina del reel", "scheda del negozio"];
const code = ["entro venerdì", "prima della stampa", "in riunione", "per il lancio di lunedì"];
const verbi = ["la pubblica", "lo firma", "lo mette in pagina", "lo rivede"];
// Le forme: la prosa che un senior scrive da solo. «·» e «—» dopo il secondo nome sono il caso m9 (dal nono).
const forme = {
  "e @B, coda": (a, b) => `${pick(azioni)} da far vedere a @${a} e @${b}, ${pick(code)}`,
  "e @B. Frase": (a, b) => `${pick(azioni)} da far vedere a @${a} e @${b}. Serve ${pick(code)}`,
  "e @B (inciso)": (a, b) => `${pick(azioni)} da far vedere a @${a} e @${b} (${pick(code)})`,
  "e @B: coda": (a, b) => `${pick(azioni)} come deciso con @${a} e @${b}: ${pick(code)}`,
  "ed @B": (a, b) => `${pick(azioni)} da far vedere a @${a} ed @${b} ${pick(code)}`,
  "oppure @B": (a, b) => `${pick(azioni)} chiesto da @${a} oppure @${b} ${pick(code)}`,
  "e poi @B": (a, b) => `${pick(azioni)} per @${a} e poi @${b} ${pick(verbi)}`,
  "**@A** e **@B**": (a, b) => `${pick(azioni)} da far vedere a **@${a}** e **@${b}** ${pick(code)}`,
  "@A, @B, @C": (a, b, c) => `${pick(azioni)} da far vedere a @${a}, @${b}, @${c} ${pick(code)}`,
  "più @B": (a, b) => `${pick(azioni)} per @${a} più @${b} ${pick(code)}`,
  "& @B": (a, b) => `${pick(azioni)} per @${a} & @${b} ${pick(code)}`,
  "+ @B": (a, b) => `parere su ${pick(azioni)} da @${a} + @${b} ${pick(code)}`,
  "e @B — inciso (m9)": (a, b) => `${pick(azioni)} da far vedere a @${a} e @${b} — serve ${pick(code)}`,
};
// le consegne: il percorso nudo (il caso che SOLO_CONSEGNA conosce) e le forme che un senior scrive da solo
const consegne = [
  (chi, i) => `consegne/${chi}/${i}.md`,
  (chi, i) => `\`consegne/${chi}/${i}.md\``,
  (chi, i) => `consegne/${chi}/${i}.md entro venerdì`,
  (chi, i) => `in consegne/${chi}/${i}.md`,
  () => "da restituire a questa chat.",
];
const conti = {};
for (let i = 0; i < N; i++) {
  const k = pick(Object.keys(forme));
  const chi = pick(nomi); let a, b, c; do { a = pick(nomi); b = pick(nomi); c = pick(nomi); } while (new Set([chi, a, b, c]).size < 4);
  const cosa = forme[k](a, b, c);
  const consegna = pick(consegne)(chi, i);
  const riga = `🤝 CHIEDO A: @${chi} · ${cosa} · ${consegna}\n🙋 SERVE DA NICOLA: niente`;
  conti[k] ??= { testi: 0 };
  conti[k].testi++;
  for (const [ver, M] of Object.entries(C)) {
    const r = M.estraiRichieste(riga, { da: "ai-video", parco, tetto: 8 });
    const v = r.valide.find((x) => x.senior === chi);
    // il grassetto si toglie prima di leggere: si confronta senza «**»
    const atteso = cosa.replace(/\*\*/g, "");
    if (!v || v.cosa !== atteso || v.consegna !== consegna.replace(/\*\*/g, "")) conti[k][ver] = (conti[k][ver] || 0) + 1;
  }
}
const vers = Object.keys(C);
console.log(`forma`.padEnd(22), "testi".padStart(6), ...vers.map((v) => v.padStart(7)));
const tot = { testi: 0 };
for (const [k, x] of Object.entries(conti)) {
  console.log(k.padEnd(22), String(x.testi).padStart(6), ...vers.map((v) => String(x[v] || 0).padStart(7)));
  tot.testi += x.testi; for (const v of vers) tot[v] = (tot[v] || 0) + (x[v] || 0);
}
console.log("totale".padEnd(22), String(tot.testi).padStart(6), ...vers.map((v) => String(tot[v]).padStart(7)));
