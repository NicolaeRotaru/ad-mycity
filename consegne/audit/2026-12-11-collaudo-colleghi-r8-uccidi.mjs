// Ottavo collaudo, lente A: le prove che mancano. Ognuna è ROSSA sul codice di 2025d1e55. Exit 1 se una fallisce.
// Uso: W=<worktree> node consegne/audit/2026-12-11-collaudo-colleghi-r8-uccidi.mjs   (senza W usa la cartella di questo file)
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const W = process.env.W || resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
const leggi = (t) => C.estraiRichieste(t, { da: "ai-video", parco, tetto: 8 });
const val = (r) => r.valide.map((v) => v.senior);
let ko = 0;
const caso = (nome, fn) => { try { fn(); console.log("ok   ", nome); } catch (e) { ko++; console.log("ROSSO", nome, "→", String(e.message).split("\n")[0].slice(0, 170)); } };

// GRAVE — il lettore salta per aria su una riga «CHIEDO A» col @ scritto male, e perde anche la richiesta giusta sopra
for (const storta of ["@<finanza> · <ricontrolla il margine> · <consegne/finanza/m.md>", "@ finanza · ricontrolla il margine · consegne/finanza/m.md", "(@ finanza · ricontrolla il margine)", "@`finanza` · ricontrolla il margine · consegne/finanza/m.md", "@[finanza] · ricontrolla il margine"])
  caso(`G  «🤝 CHIEDO A: ${storta.slice(0, 22)}…» sotto una richiesta giusta: designer si sveglia, la riga storta è un avviso`, () => {
    const r = leggi(`🤝 CHIEDO A: @designer · copertina 1080x1350 · creativi/copertina.png\n🤝 CHIEDO A: ${storta}\n🙋 SERVE DA NICOLA: niente`);
    assert.deepEqual(val(r), ["designer"], JSON.stringify(val(r)));
    assert.ok(r.scartate.some((s) => s.riga.includes("finanza")), JSON.stringify(r.scartate));
  });

// MINORI del lettore
caso("m1 dopo i «Dettagli tecnici», «- serve anche @finanza: controlla il margine» è un avviso", () => {
  const r = leggi("🤝 CHIEDO A: nessuno\n🙋 SERVE DA NICOLA: niente\n\n**Dettagli tecnici**\n- per lo sconto serve anche @finanza: controlla il margine · consegne/finanza/m.md");
  assert.ok(r.scartate.some((s) => s.riga.includes("@finanza")), JSON.stringify(r));
});
caso("m2 «Se avanza tempo:» dopo la riga vuota, poi «- finanza · ricontrolla…» senza @: è un avviso", () => {
  const r = leggi("🤝 CHIEDO A: @designer · copertina · creativi/copertina.png\n\nSe avanza tempo:\n- finanza · ricontrolla il margine dopo lo sconto · consegne/finanza/m.md\n🙋 SERVE DA NICOLA: niente");
  assert.ok(r.scartate.some((s) => /finanza/.test(s.riga)), JSON.stringify(r));
});
caso("m3 una riga d'esempio dentro un blocco di codice non sveglia nessuno", () => {
  const r = leggi("Ho aggiunto la riga di chiusura al mansionario. Esempio:\n\n```\n🤝 CHIEDO A: @designer · copertina 1080x1350 · creativi/copertina.png\n```\n\n🤝 CHIEDO A: @correttore-bozze · rileggi la guida · consegne/guida.md\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(val(r), ["correttore-bozze"], JSON.stringify(val(r)));
});
caso("m4 «@designer · copertina · c.png e @finanza · margine»: il secondo collega non finisce nella consegna del primo", () => {
  const r = leggi("🤝 CHIEDO A: @designer · copertina · creativi/c.png e @finanza · margine · consegne/m.md");
  assert.equal(r.valide[0]?.consegna, "creativi/c.png", JSON.stringify(r.valide[0]?.consegna));
});

// MINORI del freno: falsi stop su comandi che non lanciano niente
for (const c of ['screen -ls; grep -rn "claude -p" cervello/', 'flock -n /tmp/l.lock node cervello/giro.mjs && echo "claude -p finito"', 'watch -n 5 pgrep -af "claude -p"', "cat > nota.md <<'FINE-NOTA'\nclaude -p x\nFINE-NOTA"])
  caso(`f- il freno lascia passare ${JSON.stringify(c)}`, () => assert.equal(C.lanciaUnCapo(c), false, C.partiEseguite(c)));
// MINORI del freno: una forma vicina a quelle chiuse in questo giro
for (const c of ["flock -w 10 /tmp/l claude -p x"])
  caso(`f+ il freno ferma ${JSON.stringify(c)}`, () => assert.equal(C.lanciaUnCapo(c), true, C.partiEseguite(c)));
console.log(`\n${ko} rossi`);
process.exit(ko ? 1 : 0);
