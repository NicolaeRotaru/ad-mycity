// Decimo collaudo, lente A: due colleghi nominati in prosa dentro il lavoro chiesto, come scrive la casa («@x e @y»).
// Per ogni testo il generatore sa cosa ha scritto: il lavoro intero e la consegna. Conta quante volte il collega si
// sveglia con la consegna persa, e quante di quelle hanno solo l'avviso che dice «se è solo citato, si ignora».
// Uso: W=<worktree> [MODULO=cervello/_r10_vecchio.mjs] node consegne/audit/2026-12-12-collaudo-colleghi-r10-fuzz-prosa.mjs
// (la copia vecchia si mette con «git show a1a9ee6cf:cervello/colleghi.mjs > cervello/_r10_vecchio.mjs» e poi si toglie)
const W = process.env.W;
const C = await import(W + "/" + (process.env.MODULO || "cervello/colleghi.mjs"));
const parco = C.leggiParco(W + "/.claude/agents");
const nomi = [...parco.keys()].filter((n) => n !== "ai-video");
let seme = 2026; const caso = () => { seme = (seme * 1103515245 + 12345) & 0x7fffffff; return seme / 0x7fffffff; };
const pick = (a) => a[Math.floor(caso() * a.length)];
const azioni = ["testo della promo", "locandina per sabato", "margine del bundle", "claim del volantino", "copertina del reel", "scheda del negozio"];
const code = ["entro venerdì", "prima della stampa", "in riunione", "sul profilo del negozio", "per il lancio di lunedì"];
const verbi = ["la pubblica", "lo firma", "lo mette in pagina", "lo rivede", "la approva"];
const forme = {
  e: (a, b) => `${pick(azioni)} da far vedere a @${a} e @${b} ${pick(code)}`,
  o: (a, b) => `${pick(azioni)} come chiesto da @${a} o @${b} ${pick(code)}`,
  poi: (a) => `${pick(azioni)}, poi @${a} ${pick(verbi)} ${pick(code)}`,
  prima: (a, b) => `${pick(azioni)} prima che @${a} e @${b} ${pick(verbi)}`,
  virgola: (a, b, c) => `${pick(azioni)} coerente con @${a}, @${b} e @${c} ${pick(code)}`,
};
const conti = {};
for (const k of Object.keys(forme)) conti[k] = { testi: 0, persa: 0, soloIgnora: 0 };
for (let i = 0; i < 20000; i++) {
  const k = pick(Object.keys(forme));
  const chi = pick(nomi); let a, b, c; do { a = pick(nomi); b = pick(nomi); c = pick(nomi); } while (new Set([chi, a, b, c]).size < 4);
  const cosa = forme[k](a, b, c);
  const consegna = `consegne/${chi}/${i}.md`;
  const riga = `🤝 CHIEDO A: @${chi} · ${cosa} · ${consegna}`;
  const r = C.estraiRichieste(riga, { da: "ai-video", parco, tetto: 8 });
  const v = r.valide.find((x) => x.senior === chi);
  conti[k].testi++;
  if (!v || v.consegna !== consegna || v.cosa !== cosa) {
    conti[k].persa++;
    if (r.scartate.length && r.scartate.every((s) => /ma non è chiesto/.test(s.motivo) && !/^una riga per collega:/.test(s.motivo))) conti[k].soloIgnora++;
  }
}
let tot = { testi: 0, persa: 0, soloIgnora: 0 };
for (const [k, x] of Object.entries(conti)) { console.log(`${k.padEnd(8)} ${x.persa} persi su ${x.testi} · di cui con il solo avviso «si ignora»: ${x.soloIgnora}`); for (const q of Object.keys(tot)) tot[q] += x[q]; }
console.log(`totale   ${tot.persa} persi su ${tot.testi} · di cui con il solo avviso «si ignora»: ${tot.soloIgnora}`);
