// Settimo collaudo, lente A: le prove che mancano. Ognuna è ROSSA sul codice di 8615f448b. Exit 1 se una fallisce.
import assert from "node:assert/strict";
const W = process.env.W || "/home/user/ad-mycity/.claude/worktrees/agent-a4bdf19aee3a55ed5";
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
const leggi = (t) => C.estraiRichieste(t, { da: "ai-video", parco, tetto: 8 });
const val = (r) => r.valide.map((v) => v.senior);
let ko = 0;
const caso = (nome, fn) => { try { fn(); console.log("ok   ", nome); } catch (e) { ko++; console.log("ROSSO", nome, "→", e.message.split("\n")[0].slice(0, 160)); } };
// GRAVE 1 — sveglie che il senior non voleva
caso("G1a «non serve nessuno, ho già sentito:» non sveglia chi è elencato sotto", () => {
  const r = leggi("🤝 CHIEDO A: non serve nessuno, ho già sentito:\n- @finanza · margine ok al 32%\n- @legale-privacy · claim approvato ieri\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(val(r), [], JSON.stringify(val(r)));
});
caso("G1b «- Già consultati (non serve richiamarli):» dopo la riga vuota: avviso, non sveglia (il prezzo dichiarato)", () => {
  const r = leggi("🤝 CHIEDO A: @designer · copertina 1080x1350 · creativi/copertina.png\n\n- Già consultati (non serve richiamarli):\n  - @finanza · margine ok al 32%\n\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(val(r), ["designer"], JSON.stringify(val(r)));
  assert.ok(r.scartate.some((s) => s.riga.includes("@finanza")), "finanza deve restare un avviso");
});
caso("G1c «Già consultati:» senza riga vuota (minore del sesto giro): avviso, non sveglia", () => {
  const r = leggi("🤝 CHIEDO A:\n- @designer · copertina 1080x1350 · creativi/copertina.png\nGià consultati, non serve richiamarli:\n- @finanza · margine ok al 32%\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(val(r), ["designer"], JSON.stringify(val(r)));
});
caso("G1d «per ora nessuno» + «@finanza · per conoscenza» non sveglia", () => {
  const r = leggi("🤝 CHIEDO A: per ora nessuno\n   @finanza · per conoscenza: il margine regge al 32%");
  assert.deepEqual(val(r), [], JSON.stringify(val(r)));
});
// GRAVE 2 — la richiesta vera sparisce dietro l'avviso di una citazione
caso("G2a la riga «- @finanza · …» dopo «Se avanza tempo:» è un avviso suo, anche se @finanza è citato nella prima richiesta", () => {
  const r = leggi("🤝 CHIEDO A: @designer · copertina coi prezzi che mi ha passato @finanza · creativi/copertina.png\n\nSe avanza tempo:\n- @finanza · ricontrolla il margine dopo lo sconto · consegne/finanza/margine.md\n🙋 SERVE DA NICOLA: niente");
  assert.ok(r.scartate.some((s) => s.riga.includes("ricontrolla il margine")), JSON.stringify(r.scartate.map((s) => s.riga)));
});
caso("G2b lo stesso con un ⏳ al margine in mezzo all'elenco", () => {
  const r = leggi("🤝 CHIEDO A:\n1. @designer · copertina con i numeri che ha dato @finanza · creativi/copertina.png\n⏳ entro venerdì, la stampa è lunedì\n2. @finanza · ricontrolla il margine dopo lo sconto · consegne/finanza/margine.md\n🙋 SERVE DA NICOLA: niente");
  assert.ok(r.scartate.some((s) => s.riga.includes("ricontrolla il margine")), JSON.stringify(r.scartate.map((s) => s.riga)));
});
// MINORI del lettore
caso("m1 sotto una riga piena, «- finanza: controlla il margine · m.md» al livello dell'elenco è un avviso", () => {
  const r = leggi("🤝 CHIEDO A: @designer · copertina · creativi/copertina.png\n- finanza: controlla il margine · consegne/finanza/m.md");
  assert.ok(r.scartate.some((s) => /finanza/.test(s.riga)), JSON.stringify(r));
});
caso("m2 sotto un «CHIEDO A:» vuoto, «- finanza → controlla il margine» accanto a una voce letta è un avviso", () => {
  const r = leggi("🤝 CHIEDO A:\n- @designer · copertina · creativi/copertina.png\n- finanza → controlla il margine · consegne/finanza/m.md");
  assert.ok(r.scartate.some((s) => /finanza/.test(s.riga)), JSON.stringify(r));
});
caso("m3 una richiesta nella forma del modello a metà riga dopo i «Dettagli tecnici» è un avviso", () => {
  const r = leggi("🤝 CHIEDO A: @legale-privacy · verifica il claim · consegne/marketing/claim.md\n🙋 SERVE DA NICOLA: niente\n\n**Dettagli tecnici**\n- per lo sconto serve anche @finanza · controlla il margine · consegne/finanza/margine.md");
  assert.ok(r.scartate.some((s) => s.riga.includes("@finanza")), JSON.stringify(r));
});
caso("m4 una sotto-voce «@copywriter-campagne · ha già scritto il titolo» sotto una richiesta non sveglia", () => {
  const r = leggi("🤝 CHIEDO A:\n- @designer · copertina · creativi/copertina.png\n  - @copywriter-campagne · ha già scritto il titolo, riusalo\n- @finanza · margine · consegne/finanza/m.md");
  assert.deepEqual(val(r), ["designer", "finanza"], JSON.stringify(val(r)));
});
// MINORI del freno
for (const c of ['"$(which claude)" -p x', '"$(command -v claude)" --agent tech -p x', "watch -n 60 'claude -p x'", "watch --interval 60 claude -p x", "ionice -c 3 claude -p x", 'tmux new -d "claude -p x"', 'su -c "claude -p x"', "screen -dm claude -p x", "flock /tmp/l claude -p x", "bunx @anthropic-ai/claude-code -p x", "npm exec @anthropic-ai/claude-code -- -p x", "\\claude -p x"])
  caso(`f  il freno ferma ${JSON.stringify(c)}`, () => assert.equal(C.lanciaUnCapo(c), true, C.partiEseguite(c)));
console.log(`\n${ko} rossi`);
process.exit(ko ? 1 : 0);
