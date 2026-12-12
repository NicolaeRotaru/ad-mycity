// Nono collaudo, lente A: le prove che mancano. Ognuna è ROSSA sul codice di a1a9ee6cf. Exit 1 se una fallisce.
// Uso: W=<worktree> node consegne/audit/2026-12-12-collaudo-colleghi-r9-uccidi.mjs   (senza W usa la cartella ../.. di questo file)
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const W = process.env.W || resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const C = await import(W + "/cervello/colleghi.mjs");
const parco = C.leggiParco(W + "/.claude/agents");
const leggi = (t) => C.estraiRichieste(t, { da: "ai-video", parco, tetto: 8 });
let ko = 0;
const caso = (nome, fn) => { try { fn(); console.log("ok   ", nome); } catch (e) { ko++; console.log("ROSSO", nome, "→", String(e.message).split("\n")[0].slice(0, 200)); } };

// GRAVE (nato in a685a033d, riparazione 4): una @ che non è un senior, seguita dal punto «·» o dal trattino lungo dentro
// il lavoro chiesto, taglia il lavoro e la consegna IN SILENZIO. Il collega si sveglia con mezzo incarico e consegna «qui».
// Criterio onesto: o il lavoro arriva intero al collega, o la riga è fra le scartate con un avviso.
for (const [riga, senior, pezzo, consegna] of [
  ["🤝 CHIEDO A: @finanza · ricontrolla il margine del bundle e passalo a @ad · consegne/finanza/bundle.md", "finanza", "@ad", "consegne/finanza/bundle.md"],
  ["🤝 CHIEDO A: @copywriter-campagne · didascalia per il post di @panequotidiano · consegne/post.md", "copywriter-campagne", "@panequotidiano", "consegne/post.md"],
  ["🤝 CHIEDO A: @content-social · reel per il profilo @mycity054 · creativi/reel-sabato.mp4", "content-social", "@mycity054", "creativi/reel-sabato.mp4"],
  ["🤝 CHIEDO A: @designer — copertina per il post di @panequotidiano — creativi/copertina.png", "designer", "@panequotidiano", "creativi/copertina.png"],
  ["🤝 CHIEDO A: @copywriter-campagne · testo del volantino, poi fallo vedere a @legale · consegne/volantino.md", "copywriter-campagne", "@legale", "consegne/volantino.md"],
])
  caso(`G1 ${riga.slice(13, 75)}…: il lavoro arriva intero o la riga ha un avviso`, () => {
    const r = leggi(`${riga}\n🙋 SERVE DA NICOLA: niente`);
    const v = r.valide.find((x) => x.senior === senior);
    const intero = v && v.cosa.includes(pezzo) && v.consegna === consegna;
    const avvisata = r.scartate.some((s) => s.riga === riga);
    assert.ok(intero || avvisata, `si sveglia @${v?.senior} con cosa=${JSON.stringify(v?.cosa)} consegna=${JSON.stringify(v?.consegna)} · scartate=${r.scartate.length}`);
  });
// GRAVE, seconda faccia (stessa riparazione): l'ultima voce di un elenco con la virgola è il nome di un senior → il lavoro
// si tronca lì e la consegna sparisce; l'avviso che esce parla d'altro («@prenotazioni sta sulla riga…»).
for (const [riga, senior, consegna] of [
  ["🤝 CHIEDO A: @copywriter-campagne · testo della pagina con orari, prezzi, prenotazioni · consegne/pagina.md", "copywriter-campagne", "consegne/pagina.md"],
  ["🤝 CHIEDO A: @designer · banner per la home: sconti, novità, vendite · creativi/banner.png", "designer", "creativi/banner.png"],
])
  caso(`G1b ${riga.slice(13, 75)}…: la consegna resta quella scritta`, () => {
    const v = leggi(riga).valide.find((x) => x.senior === senior);
    assert.equal(v?.consegna, consegna, `cosa=${JSON.stringify(v?.cosa)} consegna=${JSON.stringify(v?.consegna)}`);
  });

// GRAVE 2 (ereditato, la prova instabile dell'ottavo giro): il lanciatore segna il capo sul posto PRIMA di montare i
// gestori dei segnali. Un SIGTERM che arriva lì in mezzo uccide il lanciatore col comportamento di default: il posto non
// si libera e il capo resta orfano. Per renderlo ripetibile si allarga la finestra di 500 ms su una copia temporanea del
// modulo, subito dopo la riga che segna il posto. Col codice giusto (gestori montati prima) la pausa non cambia niente.
await (async () => {
  const { spawn } = await import("node:child_process");
  const { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const nome = "G2 il lanciatore fermato appena il posto ricorda il capo libera il posto (finestra allargata a 500 ms)";
  const punto = "    segnaIlCapoSulPosto(posto, p.pid);\n";
  const sorgente = readFileSync(W + "/cervello/colleghi.mjs", "utf8");
  if (sorgente.split(punto).length !== 2) { ko++; console.log("CIECO", nome, "→ non trovo la riga che segna il capo sul posto: riscrivi il punto della pausa"); return; }
  const copia = join(W, "cervello", `_collaudo-r9-finestra-${process.pid}.mjs`);
  const sabbia = mkdtempSync(join(tmpdir(), "collaudo-r9-"));
  writeFileSync(copia, sorgente.replace(punto, punto + "    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);\n"));
  writeFileSync(join(sabbia, "claude"), "#!/bin/sh\nexec sleep 30\n", { mode: 0o755 });
  const registro = join(sabbia, "registro.json");
  writeFileSync(registro, JSON.stringify({ fatti: [{ id: C.TETTO_ID, valore: "fino a 3 colleghi per lavoro" }] }));
  const env = { ...process.env, PATH: `${sabbia}:${process.env.PATH}`, TMPDIR: sabbia, COERENZA_FATTI_REGISTRO: registro };
  for (const k of ["MYCITY_CAPO", "MYCITY_CORSA", "MYCITY_TETTO_COLLEGHI"]) delete env[k];
  const posto = join(sabbia, "mycity-capo", "capo-al-lavoro.json");
  const leggiPosto = () => { try { return JSON.parse(readFileSync(posto, "utf8")); } catch { return null; } };
  const lanciatore = spawn(process.execPath, [copia, "capo", "designer", "una locandina"], { env, stdio: "ignore" });
  const chiuso = new Promise((ok) => lanciatore.on("close", ok));
  let figlio = null;
  try {
    for (let t = 0; t < 600 && !(figlio = leggiPosto()?.figlio); t++) await new Promise((ok) => setTimeout(ok, 5));
    if (!figlio) throw new Error("il capo non è mai partito");
    lanciatore.kill("SIGTERM");
    await chiuso;
    for (let t = 0; t < 50 && leggiPosto() !== null; t++) await new Promise((ok) => setTimeout(ok, 100));
    assert.equal(leggiPosto(), null, "il lanciatore è morto senza liberare il posto");
    console.log("ok   ", nome);
  } catch (e) { ko++; console.log("ROSSO", nome, "→", String(e.message).split("\n")[0].slice(0, 160)); }
  finally {
    try { if (figlio) process.kill(figlio, "SIGKILL"); } catch { /* già fermo */ }
    try { lanciatore.kill("SIGKILL"); } catch { /* già fermo */ }
    rmSync(copia, { force: true });
    rmSync(sabbia, { recursive: true, force: true });
  }
})();

// MINORI del lettore
caso("m1 una riga che comincia e finisce con tre apici («```npm test```») non apre un blocco: la richiesta sotto si legge", () => {
  const r = leggi("Ho lanciato:\n```node cervello/x.mjs```\n\n🤝 CHIEDO A: @correttore-bozze · rileggi la guida · consegne/guida.md");
  assert.deepEqual(r.valide.map((v) => v.senior), ["correttore-bozze"], JSON.stringify(r.scartate.map((s) => s.motivo.slice(0, 40))));
});
caso("m2 il blocco a quattro apici con dentro tre apici: l'esempio non sveglia", () => {
  const r = leggi("````md\n```\n🤝 CHIEDO A: @designer · copertina · creativi/c.png\n```\n````\n🤝 CHIEDO A: @correttore-bozze · rileggi · consegne/g.md");
  assert.deepEqual(r.valide.map((v) => v.senior), ["correttore-bozze"], JSON.stringify(r.valide.map((v) => v.senior)));
});
caso("m3 il secondo collega col nome sbagliato sulla stessa riga («, @legale · rivedi i claim») non sparisce in silenzio", () => {
  const riga = "🤝 CHIEDO A: @copywriter-campagne · testo del volantino · consegne/v.md, @legale · rivedi i claim · consegne/legale/v.md";
  const r = leggi(riga);
  assert.ok(r.scartate.some((s) => s.riga === riga), JSON.stringify(r));
});
caso("m4 fuori dalla chiusura «- @«finanza» · margine» ha un avviso", () => {
  const r = leggi("🤝 CHIEDO A: nessuno\n🙋 SERVE DA NICOLA: niente\n\nDettagli tecnici\n- @«finanza» · ricontrolla il margine");
  assert.ok(r.scartate.length > 0, JSON.stringify(r));
});
caso("m5 «🤝 CHIEDO A: — nessuno» non è uno scarto (rumore nato con la riparazione 6)", () => {
  const r = leggi("🤝 CHIEDO A: — nessuno");
  assert.equal(r.scartate.length, 0, JSON.stringify(r.scartate));
});

// MINORI del freno
for (const c of ['flock -n /tmp/giro.lock grep -c "claude -p" cervello/giro.sh', 'flock -n /tmp/giro.lock node cervello/giro.mjs\ngrep -c "claude -p" cervello/giro.sh'])
  caso(`f- il freno lascia passare ${JSON.stringify(c)}`, () => assert.equal(C.lanciaUnCapo(c), false, C.partiEseguite(c)));
for (const c of ["screen -dmS lavoro claude -p x", "screen -S lavoro -X stuff 'claude -p x\\n'"])
  caso(`f+ il freno ferma ${JSON.stringify(c)}`, () => assert.equal(C.lanciaUnCapo(c), true, C.partiEseguite(c)));
console.log(`\n${ko} rossi`);
process.exit(ko ? 1 : 0);
