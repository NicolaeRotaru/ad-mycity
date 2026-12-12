// Undicesimo collaudo, lente A: il grave del decimo nelle varianti scomode, e quello che resta intorno.
// Exit 1 se un caso del grave del decimo (NATO r10) è rosso. Stampa a parte, senza farli contare nell'uscita,
// gli ereditati (EREDITATO, col giro da cui vengono), i nati in 2f6a15c9f che non bloccano (NATO-MIN), le regole che
// la suite non tiene (REGOLA) e i minori.
// Uso: W=<worktree> [MODULO=cervello/_r11_nono.mjs] node consegne/audit/2026-12-12-collaudo-colleghi-r11-uccidi.mjs
import assert from "node:assert/strict";
const W = process.env.W;
if (!W) throw new Error("serve W=<worktree>");
const C = await import(W + "/" + (process.env.MODULO || "cervello/colleghi.mjs")); // MODULO=cervello/_r11_nono.mjs per confrontare
const parco = C.leggiParco(W + "/.claude/agents");
const leggi = (t) => C.estraiRichieste(`🤝 CHIEDO A: ${t}\n🙋 SERVE DA NICOLA: niente`, { da: "ai-video", parco, tetto: 8 });
const conti = { "NATO r10": 0, EREDITATO: 0, "NATO-MIN": 0, REGOLA: 0, MINORE: 0 };
const caso = (tipo, nome, fn) => {
  try { fn(); console.log("ok      ", tipo.padEnd(9), nome); }
  catch (e) { conti[tipo]++; console.log("ROSSO   ", tipo.padEnd(9), nome, "→", String(e.message).split("\n")[0].slice(0, 200)); }
};
const intera = (riga, senior, cosa, consegna) => () => {
  const v = leggi(riga).valide.find((x) => x.senior === senior);
  assert.ok(v && v.cosa === cosa && v.consegna === consegna, `cosa=${JSON.stringify(v?.cosa)} consegna=${JSON.stringify(v?.consegna)}`);
};

// IL GRAVE DEL DECIMO, varianti scomode: due colleghi in prosa con «e/ed/o/oppure/poi/più», la virgola, il grassetto,
// la punteggiatura dopo il secondo nome, il modello col trattino lungo. Il lavoro e la consegna devono arrivare interi.
const P = "testo della promo da far vedere a";
for (const [riga, cosa, consegna] of [
  [`@copywriter-campagne · ${P} @legale-privacy e @claim-pubblicitari, entro venerdì · consegne/promo.md`, `${P} @legale-privacy e @claim-pubblicitari, entro venerdì`, "consegne/promo.md"],
  [`@copywriter-campagne · ${P} **@legale-privacy** e **@claim-pubblicitari** entro venerdì · consegne/promo.md`, `${P} @legale-privacy e @claim-pubblicitari entro venerdì`, "consegne/promo.md"],
  ["@finanza · il margine come deciso con @cro e @growth-monetizzazione: serve sabato · consegne/finanza/m.md", "il margine come deciso con @cro e @growth-monetizzazione: serve sabato", "consegne/finanza/m.md"],
  [`@copywriter-campagne · ${P} @legale-privacy ed @claim-pubblicitari (entro venerdì) · consegne/promo.md`, `${P} @legale-privacy ed @claim-pubblicitari (entro venerdì)`, "consegne/promo.md"],
  ["@legale-privacy · i claim chiesti da @cro oppure @growth-monetizzazione. Servono sabato · consegne/legale/c.md", "i claim chiesti da @cro oppure @growth-monetizzazione. Servono sabato", "consegne/legale/c.md"],
  ["@designer · locandina per @cro e poi @content-social la pubblica · creativi/l.png", "locandina per @cro e poi @content-social la pubblica", "creativi/l.png"],
  ["@designer · banner coerente con @brand-identity, @cro e @content-social entro sabato · creativi/b.png", "banner coerente con @brand-identity, @cro e @content-social entro sabato", "creativi/b.png"],
  ["@designer — locandina per @cro e @content-social entro sabato — creativi/l.png", "locandina per @cro e @content-social entro sabato", "creativi/l.png"],
  [`@copywriter-campagne · ${P} @legale-privacy e @claim-pubblicitari entro venerdì · \`consegne/promo.md\``, `${P} @legale-privacy e @claim-pubblicitari entro venerdì`, "`consegne/promo.md`"],
  ["@finanza · il margine per @cro più @seo entro venerdì · consegne/finanza/m.md", "il margine per @cro più @seo entro venerdì", "consegne/finanza/m.md"],
  // «+» fra due senior è la forma più usata nella casa: 116 volte nei .md fuori dai mansionari, contro 71 «e» (r11-conta)
  ["@finanza · parere sull'IVA dei buoni da chiedere a @legale-privacy + @contabilita entro venerdì · consegne/finanza/iva.md", "parere sull'IVA dei buoni da chiedere a @legale-privacy + @contabilita entro venerdì", "consegne/finanza/iva.md"],
  ["@designer · banner per la home, testo di @copywriter-campagne & @cro da rispettare · creativi/banner.png", "banner per la home, testo di @copywriter-campagne & @cro da rispettare", "creativi/banner.png"],
]) caso("NATO r10", riga.slice(0, 90), intera(riga, riga.slice(1, riga.search(/\s[·—]/)), cosa, consegna));

// EREDITATI DAL NONO (m9 allargato): il secondo nome subito prima di «·» o di «—», quando dopo non c'è un percorso nudo.
// SOLO_CONSEGNA conosce solo «· consegne/x.md» fino alla fine della riga.
const M9 = `@copywriter-campagne · ${P} @legale-privacy e @claim-pubblicitari`;
for (const [consegna, nota] of [
  ["consegne/promo.md entro venerdì", "la scadenza dopo il percorso"],
  ["in consegne/promo.md", "«in» davanti al percorso"],
  ["da restituire a questa chat.", "la forma dell'unica richiesta vera nel repo"],
  ["consegne/promo.md (bozza)", "una parentesi dopo il percorso"],
]) caso("EREDITATO", `m9 (dal nono) · ${nota}`, intera(`${M9} · ${consegna}`, "copywriter-campagne", `${P} @legale-privacy e @claim-pubblicitari`, consegna));
caso("EREDITATO", "m9 (dal nono) · il trattino lungo di un inciso dopo il secondo nome",
  intera("@finanza · il margine con @cro e @growth-monetizzazione — serve per sabato · consegne/finanza/m.md", "finanza", "il margine con @cro e @growth-monetizzazione — serve per sabato", "consegne/finanza/m.md"));
caso("EREDITATO", "m8 (dal nono) · due profili prima della consegna con la scadenza",
  intera("@designer · copertina per @panequotidiano e @mycity054 · creativi/c.png entro sabato", "designer", "copertina per @panequotidiano e @mycity054", "creativi/c.png entro sabato"));

// EREDITATI DALL'OTTAVO: dopo «—» o «;» in prosa un senior taglia sempre, e l'unico avviso dice «si ignora».
for (const [riga, cosa] of [
  ["@finanza · ricontrolla il margine — @cro lo vuole entro venerdì · consegne/finanza/m.md", "ricontrolla il margine — @cro lo vuole entro venerdì"],
  ["@finanza · ricontrolla il margine; @cro lo vuole entro venerdì · consegne/finanza/m.md", "ricontrolla il margine; @cro lo vuole entro venerdì"],
]) caso("EREDITATO", `dall'ottavo · ${riga.slice(30, 60)}`, intera(riga, "finanza", cosa, "consegne/finanza/m.md"));

// NATI IN 2f6a15c9f, minori: SOLO_CONSEGNA guarda anche dopo la consegna del primo, e un lavoro di una parola sola
// con «/» o un punto sembra un percorso. La consegna del primo si storpia; c'è l'avviso «una riga per collega».
caso("NATO-MIN", "la seconda richiesta dopo la consegna del primo, col lavoro che sembra un percorso",
  intera("@designer · copertina · creativi/c.png e @tech · cervello/colleghi.mjs", "designer", "copertina", "creativi/c.png"));
caso("NATO-MIN", "la seconda richiesta dopo una virgola, col lavoro «A/B»",
  intera("@finanza · margine del bundle, @cro · A/B", "finanza", "margine del bundle", ""));

// REGOLE che il codice rispetta e la suite non tiene (le mutazioni verdi U14, U17, U19, U20): qui diventano rosse.
const conConsegna = (riga, senior, cosa, consegna) => intera(riga, senior, cosa, consegna);
caso("REGOLA", "U14 · la parentesi chiusa dopo un file senza cartella", conConsegna("(@copywriter-campagne · testo da far vedere a @legale-privacy e @dpo · promo.md)", "copywriter-campagne", "testo da far vedere a @legale-privacy e @dpo", "promo.md"));
caso("REGOLA", "U17 · dopo «·» un senior fuori forma chiude il lavoro", conConsegna("@designer · copertina · creativi/c.png · @content-social la pubblica", "designer", "copertina", "creativi/c.png"));
caso("REGOLA", "U19 · «o» davanti alla seconda richiesta nella forma", conConsegna("@designer · copertina o @copywriter-campagne · didascalia · consegne/d.md", "designer", "copertina", ""));
caso("REGOLA", "U20 · «+» davanti alla seconda richiesta nella forma", conConsegna("@designer · copertina + @copywriter-campagne · didascalia · consegne/d.md", "designer", "copertina", ""));

// MINORI: «nessuno» scritto in altri modi dà un avviso (rumore, non silenzio). 25 forme provate.
for (const t of ["nessuno per ora", "n/d", "N/D", "nd", "non necessario", "zero", "-", "nessun aiuto necessario", "no grazie", "no, grazie", "niente.", "Nessuno 🙂", "nessuno — ho fatto tutto io", "non richiesto", "nessuno (ho fatto da solo)", "N.A.", "n. a.", "n.d.", "nulla da chiedere", "/", "nope.", "non ne ho bisogno", "—", "nessuna", "nada"])
  caso("MINORE", `«🤝 CHIEDO A: ${t}» non dà avvisi`, () => { const r = leggi(t); assert.deepEqual([r.valide.length, r.scartate.length], [0, 0], JSON.stringify(r.scartate.map((s) => s.motivo.slice(0, 60)))); });

console.log(`\nnati r10 rossi ${conti["NATO r10"]} · ereditati rossi ${conti.EREDITATO} · nati minori rossi ${conti["NATO-MIN"]} · regole rosse ${conti.REGOLA} · minori rossi ${conti.MINORE}`);
process.exitCode = conti["NATO r10"] ? 1 : 0;
