// Decimo collaudo, lente A: le prove che mancano alla suite. Exit 1 se un caso NATO in a2f9da5c1 è rosso.
// Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r10-uccidi.mjs   (senza W usa la cartella ../.. di questo file)
// Accanto ai casi nati oggi stampa, senza farli contare nell'uscita, quelli ereditati (EREDITATO) e i minori (MINORE).
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const W = process.env.W || resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
const leggi = (t) => C.estraiRichieste(t, { da: "ai-video", parco, tetto: 8 });
const conti = { NATO: 0, EREDITATO: 0, MINORE: 0 };
const caso = (tipo, nome, fn) => {
  try { fn(); console.log("ok      ", tipo.padEnd(9), nome); }
  catch (e) { conti[tipo]++; console.log("ROSSO   ", tipo.padEnd(9), nome, "→", String(e.message).split("\n")[0].slice(0, 220)); }
};

// GRAVE NATO IN a2f9da5c1: due senior nominati in prosa dentro il lavoro chiesto, uniti da «e», «o», «poi».
// Il nuovo taglio di `unAltro` taglia su ogni @senior dopo una di quelle parole, anche fuori dalla forma del modello:
// il collega si sveglia con mezzo incarico e la consegna vuota («rispondi qui»), e l'unico avviso dice
// «… è nominato ma non è chiesto … se è solo citato, questo avviso si ignora». Sul codice del nono giro (a1a9ee6cf)
// e dell'ottavo (2025d1e55) queste righe arrivavano intere. È lo stile della casa: «@x e @y» in prosa, 191 volte nei .md.
// Criterio: la consegna scritta arriva, e il pezzo dopo il secondo nome resta nel lavoro.
for (const [riga, senior, coda, consegna] of [
  ["@copywriter-campagne · testo della promo da far vedere a @legale-privacy e @claim-pubblicitari entro venerdì · consegne/promo.md", "copywriter-campagne", "entro venerdì", "consegne/promo.md"],
  ["@finanza · ricontrolla il margine del bundle prima che @cro e @growth-monetizzazione lo mettano in pagina · consegne/finanza/bundle.md", "finanza", "lo mettano in pagina", "consegne/finanza/bundle.md"],
  ["@designer · locandina per sabato, poi @content-social la pubblica · creativi/locandina.png", "designer", "la pubblica", "creativi/locandina.png"],
  ["@legale-privacy · rivedi i claim come chiesto da @cro o @growth-monetizzazione in riunione · consegne/legale/claim.md", "legale-privacy", "in riunione", "consegne/legale/claim.md"],
  ["@copywriter-campagne · testo per i negozi, rivisto da @correttore-bozze e @claim-pubblicitari prima della stampa · consegne/testo-negozi.md", "copywriter-campagne", "prima della stampa", "consegne/testo-negozi.md"],
])
  caso("NATO", `G1 ${riga.slice(0, 70)}…`, () => {
    const v = leggi(`🤝 CHIEDO A: ${riga}\n🙋 SERVE DA NICOLA: niente`).valide.find((x) => x.senior === senior);
    assert.ok(v && v.consegna === consegna && v.cosa.includes(coda), `cosa=${JSON.stringify(v?.cosa)} consegna=${JSON.stringify(v?.consegna)}`);
  });

// STESSA FORMA, EREDITATA: la virgola prima della @senior in prosa (c'è dall'ottavo giro; 266 volte nei .md della casa),
// e il secondo nome subito prima della consegna (dal nono).
for (const [riga, senior, coda, consegna] of [
  ["@copywriter-campagne · testo della promo, da far vedere a @legale-privacy, @claim-pubblicitari e @finanza entro venerdì · consegne/promo.md", "copywriter-campagne", "entro venerdì", "consegne/promo.md"],
  ["@designer · banner coi colori decisi con @brand-identity, @cro ha già il testo · creativi/banner.png", "designer", "ha già il testo", "creativi/banner.png"],
  // dal nono giro (a1a9ee6cf): il secondo nome subito prima della consegna sembra una seconda richiesta; c'è l'avviso
  // «una riga per collega», ma la consegna si perde
  ["@security · controlla la registrazione prima del via, la guardano anche @legale-privacy e @dpo · consegne/security/registrazione.md", "security", "@dpo", "consegne/security/registrazione.md"],
])
  caso("EREDITATO", `G1v ${riga.slice(0, 70)}…`, () => {
    const v = leggi(`🤝 CHIEDO A: ${riga}`).valide.find((x) => x.senior === senior);
    assert.ok(v && v.consegna === consegna && v.cosa.includes(coda), `cosa=${JSON.stringify(v?.cosa)} consegna=${JSON.stringify(v?.consegna)}`);
  });

// MINORI del lettore: rumore (un avviso che non serve), non silenzi
for (const t of ["nulla", "nessun collega serve", "n.a.", "nessuna, grazie", "nope", "non mi serve nessuno"])
  caso("MINORE", `m «🤝 CHIEDO A: ${t}» non è uno scarto`, () => assert.equal(leggi(`🤝 CHIEDO A: ${t}`).scartate.length, 0, JSON.stringify(leggi(`🤝 CHIEDO A: ${t}`).scartate.map((s) => s.motivo.slice(0, 60)))));

// MINORI del freno: un capo che lancia Claude da Bash invece dello strumento Agent
for (const c of [String.raw`screen -S lavoro -X stuff $'claude -p x\n'`, String.raw`screen -r lavoro -X stuff 'claude -p x\n'`, String.raw`screen -x lavoro -X stuff 'claude -p x\n'`, "tmux send -t lavoro 'claude -p x' Enter", "setsid -f claude -p x"])
  caso("MINORE", `f+ il freno ferma ${JSON.stringify(c)}`, () => assert.equal(C.lanciaUnCapo(c), true, C.partiEseguite(c)));

console.log(`\nnati rossi ${conti.NATO} · ereditati rossi ${conti.EREDITATO} · minori rossi ${conti.MINORE}`);
process.exit(conti.NATO ? 1 : 0);
