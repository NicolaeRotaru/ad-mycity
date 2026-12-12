#!/usr/bin/env node
// I SENIOR CHIAMANO I COLLEGHI — Nicola, 11/12/2026: «il senior deve davvero essere in grado di chiedere ad altri
// senior di fare un lavoro … fai tutte le correzioni necessarie affinché ciò sia possibile».
//
// Cosa era rotto, misurato l'11/12 alle 17:00 prima di queste correzioni:
//   ① un senior lanciato come aiutante non ha lo strumento per lanciarne un altro (provato dal vivo sul capo dei
//      video: nessun «Agent» nell'elenco dei suoi strumenti). Poteva solo scrivere nella Sala e aspettare l'AD:
//      6 passaggi su 7 non li ha mai raccolti nessuno;
//   ② il guardiano della sola lettura vietava «Task» ma non «Agent», che è lo stesso strumento col nome nuovo:
//      un senior in sola lettura con «Agent» nel frontmatter passava muto;
//   ③ nessun senior aveva una squadra scritta: partito in cima non avrebbe saputo chi può chiamare, e nessun
//      tetto ne limitava il numero.
//
// Le domande di questo file, una per pezzo:
//   · il guardiano boccia «Agent» senza squadra e una squadra con dentro un collega dai poteri più larghi?
//   · la squadra calcolata dal mansionario lascia fuori chi ha poteri più larghi?
//   · la riga «🤝 CHIEDO A» si legge bene, e scarta se stesso, i nomi falsi, i doppioni e chi è oltre il tetto?
//   · il freno ferma la chiamata oltre il tetto ANCHE quando le chiamate arrivano tutte insieme?
//   · il tetto non risale da riga di comando, e senza il fatto nel registro il capo non parte?
//   · sul parco vero: ogni mansionario ha la regola e la riga di chiusura, ogni senior con la lista fissa ha una squadra?
//
// La prova dal vivo con Claude Code (un capo in cima che chiama un collega permesso e si vede rifiutare quello
// non permesso) non sta qui: costa soldi e chiede la rete. È nel referto del lavoro, con il comando per rifarla.

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const S = await import(join(REPO, "cervello/senior-sola-lettura.mjs"));
const C = await import(join(REPO, "cervello/colleghi.mjs"));
const SCRIPT = join(REPO, "cervello/colleghi.mjs");

const casi = [];
const prova = async (nome, fn) => {
  try { await fn(); casi.push({ nome, ok: true }); }
  catch (e) { casi.push({ nome, ok: false, err: (e.message || String(e)).split("\n")[0] }); }
};
const sabbiera = mkdtempSync(join(tmpdir(), "colleghi-"));
// La prova può girare da dentro un capo (MYCITY_CAPO, MYCITY_CORSA): non deve ereditarne il conto né la porta chiusa.
const ENV = { ...process.env };
for (const k of ["MYCITY_CAPO", "MYCITY_TETTO_COLLEGHI", "MYCITY_CORSA"]) delete ENV[k];

const KIT = S.KIT_SOLA_LETTURA.join(", ");
const senior = (nome, tools, corpo = "") => `---\nname: ${nome}\ndescription: prova\n${tools == null ? "" : `tools: ${tools}\n`}---\n\n## Da dove leggi (SOLA LETTURA)\n${corpo}\n`;
const parcoFinto = new Map([
  ["capo", senior("capo", `${KIT}, Agent(lettore, scrittore)`, "Lavoro con @lettore e **scrittore** e @libero, e con @nessuno.")],
  ["lettore", senior("lettore", KIT)],
  ["scrittore", senior("scrittore", KIT)],
  ["libero", senior("libero", null)],
  ["largo", senior("largo", `${KIT}, mcp__Supabase__execute_sql`)],
]);

// ── il guardiano della sola lettura ─────────────────────────────────────────
await prova("② «Agent» senza squadra in un senior in sola lettura è bocciato, come «Task»", () => {
  for (const t of ["Agent", "Task"]) {
    const v = S.verdettoAgente("x.md", senior("x", `${KIT}, ${t}`), parcoFinto);
    assert.equal(v.ok, false, `«${t}» deve essere bocciato: può lanciare qualsiasi senior`);
  }
});

await prova("le virgole dentro le parentesi non spezzano la lista degli strumenti", () => {
  const fm = "name: x\ntools: Read, Agent(a, b), Bash";
  assert.deepEqual(S.strumentiDichiarati(fm), ["Read", "Agent(a, b)", "Bash"]);
  assert.deepEqual(S.squadraDichiarata("Agent(a, b)"), ["a", "b"]);
  assert.deepEqual(S.squadraDichiarata("Task(a)"), ["a"]);
  assert.equal(S.squadraDichiarata("Read"), null);
});

await prova("una squadra di colleghi dentro i limiti passa", () => {
  const v = S.verdettoAgente("capo.md", parcoFinto.get("capo"), parcoFinto);
  assert.equal(v.ok, true, v.guai.join(" | "));
});

await prova("una squadra con un collega dai poteri più larghi, un nome falso o se stesso è bocciata", () => {
  for (const [dentro, perche] of [["libero", "tutti gli strumenti"], ["largo", "scrive sul database"], ["fantasma", "non esiste"], ["capo", "se stesso"]]) {
    const v = S.verdettoAgente("capo.md", senior("capo", `${KIT}, Agent(lettore, ${dentro})`), parcoFinto);
    assert.equal(v.ok, false, `«${dentro}» (${perche}) deve bocciare la squadra`);
  }
});

// ── le squadre ──────────────────────────────────────────────────────────────
await prova("la squadra calcolata tiene i nominati dentro i limiti e lascia fuori gli altri", () => {
  const s = C.squadraDi("capo", parcoFinto);
  assert.equal(s.tutti, false);
  assert.deepEqual(s.squadra, ["lettore", "scrittore"]);
  assert.deepEqual(s.fuori.map((f) => f.collega), ["libero"], "«libero» ha tutti gli strumenti: da qui si chiede all'AD");
});

await prova("conSquadra sostituisce la squadra vecchia e lascia il resto com'era", () => {
  const prima = senior("x", `${KIT}, Agent(vecchio)`);
  const dopo = C.conSquadra(prima, ["a", "b"]);
  assert.match(dopo, /, Agent\(a, b\)\n/);
  assert.doesNotMatch(dopo, /vecchio/);
  assert.equal(C.conSquadra(senior("y", null), ["a"]), senior("y", null), "chi ha tutti gli strumenti non si tocca");
});

// ── la riga 🤝 CHIEDO A ─────────────────────────────────────────────────────
await prova("estrai legge le richieste buone e scarta se stesso, nomi falsi, doppioni e chi è oltre il tetto", () => {
  const testo = [
    "✅ FATTO: la scaletta",
    "  🤝 CHIEDO A: @lettore · correggi il titolo · consegne/x.md",
    "🤝 CHIEDO A: @scrittore · scrivi la didascalia",
    "  🤝 CHIEDO A: @capo · fallo tu",
    "  🤝 CHIEDO A: @fantasma · qualcosa",
    "  🤝 CHIEDO A: @lettore · di nuovo",
    "  🤝 CHIEDO A: @<collega> · <cosa serve> · <dove consegnarlo>",
    "  🤝 CHIEDO A: nessuno",
  ].join("\n");
  const r = C.estraiRichieste(testo, { da: "capo", parco: parcoFinto, tetto: 5 });
  assert.deepEqual(r.valide.map((v) => v.senior), ["lettore", "scrittore"]);
  assert.equal(r.valide[0].consegna, "consegne/x.md");
  assert.match(r.valide[0].prompt, /@capo/);
  assert.equal(r.scartate.length, 3, JSON.stringify(r.scartate));
  const stretto = C.estraiRichieste(testo, { da: "capo", parco: parcoFinto, tetto: 1 });
  assert.deepEqual(stretto.valide.map((v) => v.senior), ["lettore"]);
  assert.ok(stretto.scartate.some((s) => /tetto/.test(s.motivo)), "la seconda richiesta va oltre il tetto di 1");
});

await prova("la riga «CHIEDO A» si legge nelle forme che i senior scrivono davvero, e nessuna si perde in silenzio", () => {
  const testo = [
    // la riga della prima corsa vera (consegne/capo-reparto/2026-12-11-17-16-copywriter-campagne.md, riga 45), col collega cambiato
    "🤝 **CHIEDO A:** @lettore · curare o dichiarare esenti le due righe `perimetro-dedotto-non-misurato` · da restituire a questa chat.",
    "**🤝 CHIEDO A:** @scrittore · la didascalia; @libero · il logo · consegne/logo.md",
    "1. 🤝 CHIEDO A: @largo — i numeri — consegne/n.md",
    "  🤝 CHIEDO A: nessuno (il resto l'ho fatto io)",
    "> 🤝 CHIEDO A: @lettore · citato da un altro testo",
    "🤝 CHIEDO A @scrittore senza i due punti",
  ].join("\n");
  const r = C.estraiRichieste(testo, { da: "capo", parco: parcoFinto, tetto: 5 });
  assert.deepEqual(r.valide.map((v) => v.senior), ["lettore", "scrittore", "largo"], JSON.stringify(r));
  assert.equal(r.valide[0].consegna, "da restituire a questa chat.");
  assert.equal(r.valide[1].cosa, "la didascalia", "il secondo collega sulla riga non entra nel lavoro del primo");
  assert.equal(r.valide[2].consegna, "consegne/n.md", "il trattino lungo separa come il punto");
  assert.equal(r.scartate.length, 3, JSON.stringify(r.scartate));
  assert.ok(r.scartate.some((s) => /una riga per collega: @libero/.test(s.motivo)), "un secondo collega sulla stessa riga è un avviso, non una sveglia");
  assert.ok(r.scartate.some((s) => /citazione/.test(s.motivo)));
  assert.ok(r.scartate.some((s) => /non so leggere/.test(s.motivo)), "una forma storta è scartata col motivo, non persa");
});

await prova("«CHIEDO A:» con i colleghi in elenco sotto non sveglia nessuno: ogni riga dell'elenco è un avviso; la prosa e «nessuno» non contano", () => {
  const testo = [
    "🤝 **CHIEDO A:**",
    "  1. @lettore · la grafica · creativi/",
    "  2. **@scrittore** · collegare n8n · consegne/",
    "- @libero — il logo — consegne/logo.md",
    "",
    "🤝 CHIEDO A:",
    "🙋 SERVE DA NICOLA: chiedo a Nicola di firmare la card",
    "🤝 CHIEDO A: (nessuno)",
    "🤝 CHIEDO A: —",
  ].join("\n");
  const r = C.estraiRichieste(testo, { da: "capo", parco: parcoFinto, tetto: 5 });
  assert.deepEqual(r.valide, [], JSON.stringify(r));
  assert.deepEqual(r.scartate.map((x) => x.riga), ["🤝 **CHIEDO A:**", "1. @lettore · la grafica · creativi/", "2. **@scrittore** · collegare n8n · consegne/", "- @libero — il logo — consegne/logo.md", "🤝 CHIEDO A:"], JSON.stringify(r.scartate));
  assert.match(r.scartate[0].motivo, /vuoto: i colleghi si scrivono sulla riga stessa/);
  assert.match(r.scartate[1].motivo, /sotto la riga «CHIEDO A» e non lo sveglio/);
});

// ── il tetto ────────────────────────────────────────────────────────────────
await prova("il tetto si legge solo nella forma «fino a N colleghi», fra 1 e 12", () => {
  const reg = (v) => ({ fatti: [{ id: C.TETTO_ID, valore: v }] });
  assert.equal(C.tettoDalRegistro(reg("chiama da solo fino a 5 colleghi per lavoro")), 5);
  assert.equal(C.tettoDalRegistro(reg("fino a 50 colleghi")), null, "un refuso non diventa un permesso");
  assert.equal(C.tettoDalRegistro({ fatti: [] }), null);
  assert.equal(C.tettoEffettivo(5, undefined), 5);
  assert.equal(C.tettoEffettivo(5, "2"), 2);
  assert.throws(() => C.tettoEffettivo(5, "6"), /più alto del registro/);
});

const registroFinto = (testo) => {
  const f = join(sabbiera, `registro-${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(f, JSON.stringify({ fatti: testo == null ? [] : [{ id: C.TETTO_ID, valore: testo }] }));
  return f;
};

await prova("senza il fatto nel registro il capo non parte (exit 2, nessun numero inventato)", () => {
  const r = spawnSync("node", [SCRIPT, "capo", "designer", "prova", "--stampa"], { encoding: "utf8", env: { ...ENV, COERENZA_FATTI_REGISTRO: registroFinto(null) } });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /tetto non si legge/);
});

await prova("il capo parte in cima col suo nome e il tetto del registro; --tetto più alto è rifiutato", () => {
  const env = { ...ENV, COERENZA_FATTI_REGISTRO: registroFinto("fino a 3 colleghi per lavoro") };
  const r = spawnSync("node", [SCRIPT, "capo", "designer", "una locandina", "--stampa"], { encoding: "utf8", env });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /MYCITY_CAPO=designer MYCITY_TETTO_COLLEGHI=3 claude --agent designer -p /);
  assert.match(r.stdout, /--settings /);
  const alto = spawnSync("node", [SCRIPT, "capo", "designer", "x", "--stampa", "--tetto", "4"], { encoding: "utf8", env });
  assert.equal(alto.status, 2);
});

await prova("le impostazioni del capo montano il freno prima di ogni Agent/Task/Bash", () => {
  const i = C.impostazioniFreno("/x/colleghi.mjs");
  const h = i.hooks.PreToolUse[0];
  assert.equal(h.matcher, "Agent|Task|Bash", "anche Bash: da dentro un capo non parte un altro capo");
  assert.ok(h.hooks[0].command.startsWith('node "/x/colleghi.mjs" freno || echo '), h.hooks[0].command);
});

// ── il freno ────────────────────────────────────────────────────────────────
await prova("il freno tace fuori da una sessione di capo, e non lascia chiamare se stesso", () => {
  assert.equal(C.decisioneFreno({ env: {}, ingresso: {}, prendiPosto: () => false }).nega, false, "una sessione dell'AD non ha tetto da qui");
  const io = C.decisioneFreno({ env: { MYCITY_CAPO: "capo", MYCITY_TETTO_COLLEGHI: "5" }, ingresso: { session_id: "s", tool_input: { subagent_type: "capo" } }, prendiPosto: () => true, tettoRegistro: 5 });
  assert.equal(io.nega, true);
  const cieco = C.decisioneFreno({ env: { MYCITY_CAPO: "capo" }, ingresso: { session_id: "s" }, prendiPosto: () => true, tettoRegistro: 5 });
  assert.equal(cieco.nega, true, "senza tetto leggibile non parte nessuna chiamata");
});

const chiamaFreno = (sessione, collega, tetto) =>
  new Promise((ok) => {
    const p = spawn("node", [SCRIPT, "freno"], { env: { ...ENV, MYCITY_CAPO: "capo", MYCITY_TETTO_COLLEGHI: String(tetto) } });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.on("close", () => ok(out.includes('"deny"')));
    p.stdin.end(JSON.stringify({ session_id: sessione, tool_name: "Agent", tool_input: { subagent_type: collega } }));
  });

await prova("il freno, con 6 chiamate che arrivano tutte insieme e un tetto di 2, ne lascia passare esattamente 2", async () => {
  const sessione = `prova-${process.pid}-${Date.now()}`;
  const esiti = await Promise.all(["a", "b", "c", "d", "e", "f"].map((c) => chiamaFreno(sessione, c, 2)));
  rmSync(join(tmpdir(), "mycity-colleghi", sessione), { recursive: true, force: true });
  assert.equal(esiti.filter((negata) => !negata).length, 2, `passate: ${esiti.filter((n) => !n).length}`);
});

// ── il freno nel dubbio nega (collaudo lente A, 11/12/2026) ─────────────────
const capoEnv = (tetto = "5", extra = {}) => ({ MYCITY_CAPO: "capo", MYCITY_TETTO_COLLEGHI: tetto, ...extra });
await prova("il freno nega quando non sa contare: errore del disco, corsa senza nome, tetto fuori misura o registro illeggibile", () => {
  const agente = { session_id: "s", tool_name: "Agent", tool_input: { subagent_type: "lettore" } };
  const rotto = C.decisioneFreno({ env: capoEnv(), ingresso: agente, prendiPosto: () => { const e = new Error("disco"); e.code = "EACCES"; throw e; }, tettoRegistro: 5 });
  assert.equal(rotto.nega, true, "un errore nel contare non diventa via libera");
  const senzaNome = C.decisioneFreno({ env: capoEnv(), ingresso: { tool_name: "Agent", tool_input: {} }, prendiPosto: () => true, tettoRegistro: 5 });
  assert.equal(senzaNome.nega, true, "senza MYCITY_CORSA né session_id non si sa a che lavoro contare");
  assert.equal(C.decisioneFreno({ env: capoEnv("50"), ingresso: agente, prendiPosto: () => true, tettoRegistro: 5 }).nega, true, "un tetto oltre il massimo non è un permesso");
  assert.equal(C.decisioneFreno({ env: capoEnv(), ingresso: agente, prendiPosto: () => true, tettoRegistro: null }).nega, true, "registro illeggibile: si ferma");
});

await prova("il tetto della corsa non supera quello del registro, e la corsa conta su MYCITY_CORSA", () => {
  const presi = [];
  const prendi = (tetto, chiave) => { presi.push([tetto, chiave]); return presi.length <= tetto; };
  const env = capoEnv("9", { MYCITY_CORSA: "corsa-1" });
  for (let i = 0; i < 4; i++) C.decisioneFreno({ env, ingresso: { session_id: "altra", tool_name: "Agent", tool_input: {} }, prendiPosto: prendi, tettoRegistro: 3 });
  assert.deepEqual(presi[0], [3, "corsa-1"], "vale il più basso fra 9 e 3, e la chiave è la corsa");
  const quarta = C.decisioneFreno({ env, ingresso: { tool_name: "Agent", tool_input: {} }, prendiPosto: prendi, tettoRegistro: 3 });
  assert.equal(quarta.nega, true);
});

await prova("il freno non conta gli strumenti che non lanciano un collega, e da dentro un capo non parte un altro capo", () => {
  let contati = 0;
  const prendi = () => { contati++; return true; };
  assert.equal(C.decisioneFreno({ env: capoEnv(), ingresso: { session_id: "s", tool_name: "TaskOutput", tool_input: {} }, prendiPosto: prendi, tettoRegistro: 5 }).nega, false);
  assert.equal(contati, 0, "TaskOutput non consuma un posto");
  for (const cmd of ["node cervello/colleghi.mjs capo designer \"x\"", "MYCITY_CAPO= node cervello/colleghi.mjs capo qa x", "cd /tmp && claude --agent designer -p ciao", "claude -p 'fai tu'"]) {
    const d = C.decisioneFreno({ env: capoEnv(), ingresso: { session_id: "s", tool_name: "Bash", tool_input: { command: cmd } }, prendiPosto: prendi, tettoRegistro: 5 });
    assert.equal(d.nega, true, `«${cmd}» deve essere fermato`);
  }
  for (const cmd of ["git status", "node cervello/colleghi.mjs estrai --da qa x.md", "node cervello/claude-costi.mjs"]) {
    assert.equal(C.decisioneFreno({ env: capoEnv(), ingresso: { session_id: "s", tool_name: "Bash", tool_input: { command: cmd } }, prendiPosto: prendi, tettoRegistro: 5 }).nega, false, `«${cmd}» deve passare`);
  }
  assert.equal(contati, 0, "nessun Bash consuma un posto");
});

await prova("dal vero: il freno col disco rotto nega invece di aprirsi, e un capo non parte da dentro un altro capo", () => {
  const finto = join(sabbiera, "non-una-cartella");
  writeFileSync(finto, "x");
  const r = spawnSync("node", [SCRIPT, "freno"], { encoding: "utf8", input: JSON.stringify({ session_id: "s", tool_name: "Agent", tool_input: { subagent_type: "lettore" } }), env: { ...ENV, MYCITY_CAPO: "capo", MYCITY_TETTO_COLLEGHI: "2", TMPDIR: finto } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /"deny"/, `col disco rotto deve negare: ${r.stdout}${r.stderr}`);
  const annidato = spawnSync("node", [SCRIPT, "capo", "designer", "x", "--stampa"], { encoding: "utf8", env: { ...ENV, MYCITY_CAPO: "qa", MYCITY_TETTO_COLLEGHI: "1" } });
  assert.equal(annidato.status, 2, annidato.stdout + annidato.stderr);
  assert.match(annidato.stderr, /già dentro il lavoro di @qa/);
});

await prova("il guardiano legge il campo tools: anche scritto a capo, in lista o fra quadre", () => {
  const fm = (campo) => `---\nname: x\ndescription: prova\n${campo}\nmodel: sonnet\n---\n\n## Da dove leggi (SOLA LETTURA)\n`;
  const forme = {
    "riga a capo": `tools: ${KIT},\n  Agent`,
    "lista sotto": `tools:\n${S.KIT_SOLA_LETTURA.map((t) => `  - ${t}`).join("\n")}\n  - Agent`,
    "quadre": `tools: [${KIT}, Agent]`,
    "virgolette": `tools: "${KIT}, Agent"`,
  };
  for (const [nome, campo] of Object.entries(forme)) {
    const v = S.verdettoAgente("x.md", fm(campo), parcoFinto);
    assert.equal(v.ok, false, `${nome}: «Agent» nudo deve essere visto (voci lette: ${v.tools?.slice(-2)})`);
  }
  const buona = S.verdettoAgente("x.md", fm(`tools: ${KIT},\n  Agent(lettore,\n  scrittore)`), parcoFinto);
  assert.equal(buona.ok, true, buona.guai.join(" | "));
  const riscritta = C.conSquadra(fm(`tools:\n  - Read\n  - Agent`), ["lettore"]);
  assert.match(riscritta, /\ntools: Read, Agent\(lettore\)\nmodel: sonnet\n/, `tutte le righe del campo riscritte: ${riscritta}`);
});

await prova("una squadra vuota, un collega con Agent nudo o con uno strumento sconosciuto non passano", () => {
  const vuota = S.verdettoAgente("x.md", senior("x", `${KIT}, Agent()`), parcoFinto);
  assert.ok(vuota.guai.some((g) => /vuota/.test(g)), vuota.guai.join(" | "));
  assert.equal(S.dentroILimiti(senior("y", `${KIT}, Agent`)).ok, false, "un collega che può lanciare chiunque non è dentro i limiti");
  assert.equal(S.dentroILimiti(senior("y", `${KIT}, mcp__ignoto__frobnica`)).ok, false, "uno strumento collegato che non si sa classificare non è dentro i limiti");
  assert.equal(S.dentroILimiti(senior("y", KIT)).ok, true);
});

await prova("se il freno si rompe fuori dalla decisione, la risposta è un rifiuto, non il via libera", () => {
  const r = C.rispostaFreno("{}", { env: capoEnv(), prendiPosto: () => true, tettoRegistro: 5, decidi: () => { throw new Error("guasto"); } });
  assert.match(r, /"deny"/);
  assert.equal(C.rispostaFreno('{"tool_name":"Bash","tool_input":{"command":"git status"}}', { env: capoEnv(), prendiPosto: () => true, tettoRegistro: 5 }), "");
});

await prova("un commento YAML nel campo tools: non nasconde lo strumento che ha prima", () => {
  const v = S.verdettoAgente("x.md", `---\nname: x\ntools: ${KIT}, Agent  # per i colleghi\n---\n\n## Da dove leggi (SOLA LETTURA)\n`, parcoFinto);
  assert.equal(v.ok, false, `«Agent» nudo col commento deve essere visto: ${v.tools?.slice(-1)}`);
});

await prova("se il programma del freno non parte (un modulo rotto), il comando montato nega lo stesso", () => {
  const rotto = join(sabbiera, "freno-rotto.mjs");
  writeFileSync(rotto, "import { nonCe } from './non-esiste.mjs';\nexport const x = (;\n");
  const cmd = C.impostazioniFreno(rotto).hooks.PreToolUse[0].hooks[0].command;
  const r = spawnSync("sh", ["-c", cmd], { encoding: "utf8", input: JSON.stringify({ session_id: "s", tool_name: "Agent", tool_input: { subagent_type: "lettore" } }), env: { ...ENV, MYCITY_CAPO: "capo", MYCITY_TETTO_COLLEGHI: "1" } });
  assert.equal(r.status, 0, r.stderr);
  const riga = r.stdout.trim().split("\n").pop();
  assert.equal(JSON.parse(riga).hookSpecificOutput.permissionDecision, "deny", r.stdout);
});

await prova("il resoconto della corsa si legge senza rileggere: la risposta grezza del capo sta sotto i dettagli tecnici", async () => {
  const { misura } = await import(join(REPO, "cervello/si-capisce.mjs"));
  const r = { chiamate: [{ collega: "lettore", esito: "partita", cosa: "titolo" }, { collega: "scrittore", esito: "rifiutata", motivo: "PreToolUse:Agent hook error: Hai già chiamato 1 colleghi (registro, squadra.tetto-colleghi)" }], costo: 0.13, token: 130000, modelli: ["piccolo", "grande"], ok: true,
    testo: "✅ FATTO: prova chiusa (claim, naming) · 🔴 bloccante · AR-123 `cervello/x.mjs` (a, (b, c))" };
  const t = C.resocontoCapo({ timbro: "2026-12-11 17:16", senior: "capo", tetto: 1, lavoro: "una prova", r, log: "/tmp/x.jsonl" });
  assert.deepEqual(misura(t).problemi.map((p) => p.cosa || p), [], "il riassunto sopra i dettagli deve passare si-capisce");
  assert.match(t, /Il freno ha fermato un'altra chiamata/);
  assert.ok(t.indexOf("**Dettagli tecnici**") < t.indexOf("✅ FATTO"), "la risposta grezza sta sotto i dettagli tecnici");
});

// ── il riassunto di una corsa ───────────────────────────────────────────────
await prova("il riassunto della corsa distingue la chiamata partita da quella rifiutata", () => {
  const righe = [
    { type: "assistant", message: { content: [{ type: "tool_use", id: "t1", name: "Agent", input: { subagent_type: "lettore", description: "titolo" } }] } },
    { type: "user", message: { content: [{ type: "tool_result", tool_use_id: "t1", content: [{ type: "text", text: "Async agent launched successfully." }] }] } },
    { type: "assistant", message: { content: [{ type: "tool_use", id: "t2", name: "Agent", input: { subagent_type: "intruso" } }] } },
    { type: "user", message: { content: [{ type: "tool_result", tool_use_id: "t2", content: "Agent type 'intruso' not found. Available agents: lettore" }] } },
    { type: "result", subtype: "success", total_cost_usd: 0.01, num_turns: 3, result: "prima", modelUsage: { piccolo: { inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4 } } },
    { type: "result", subtype: "success", total_cost_usd: 0.13, num_turns: 1, result: "fatto", modelUsage: { piccolo: { inputTokens: 10, outputTokens: 20 }, grande: { cacheCreationInputTokens: 100 } } },
  ].map((x) => JSON.stringify(x));
  const r = C.riassuntoCorsa(righe);
  assert.deepEqual(r.chiamate.map((c) => [c.collega, c.esito]), [["lettore", "partita"], ["intruso", "rifiutata"]]);
  assert.equal(r.ok, true);
  assert.equal(r.testo, "fatto");
  assert.equal(r.costo, 0.13, "il costo è cumulativo: vale l'ultimo giro, non la somma (0,14)");
  assert.equal(r.token, 130, "token di capo e colleghi insieme, dall'ultimo giro");
});

// ── il parco vero ───────────────────────────────────────────────────────────
const parco = C.leggiParco();
await prova("ogni mansionario sa chiamare un collega e chiude con la riga 🤝 CHIEDO A", () => {
  assert.ok(parco.size >= 100, `parco troppo piccolo per essere quello vero: ${parco.size}`);
  const mancano = [...parco].filter(([, t]) => { const p = C.cartaPresente(t); return !p.chiama || !p.chiedo; }).map(([n]) => n);
  assert.deepEqual(mancano, [], "node cervello/colleghi.mjs carta --applica");
});

// Le squadre scritte si controllano col guardiano (colleghi veri, dentro i limiti), NON contro quella ricalcolata
// dal corpo: una riga «chiedi a @seo» aggiunta da un'altra sessione la renderebbe rossa per tutti (collaudo lente B,
// 11/12). Il riallineamento è un avviso di `colleghi.mjs squadre`, non un rosso della suite.
await prova("sul parco vero ogni squadra scritta passa il guardiano: colleghi veri e dentro i limiti", () => {
  const colleghi = new Map([...parco]);
  const storti = [];
  let conSquadra = 0;
  for (const [n, testo] of parco) {
    if (!C.squadraScritta(testo)) continue;
    conSquadra++;
    const v = S.verdettoAgente(`${n}.md`, testo, colleghi);
    if (!v.ok) storti.push(`${n}: ${v.guai[0]}`);
  }
  assert.ok(conSquadra > 0, "nessuna squadra scritta: il guardiano non avrebbe guardato niente");
  assert.deepEqual(storti, []);
});

await prova("una riga nuova nel corpo di un mansionario non rende rossa la suite: è un avviso da riallineare", () => {
  const vm = parco.get("visual-merchandiser") + "\n- chiedi a @seo\n";
  const finto = new Map([...parco, ["visual-merchandiser", vm]]);
  const v = S.verdettoAgente("visual-merchandiser.md", vm, finto);
  assert.equal(v.ok, true, v.guai.join(" | "));
  const r = spawnSync("node", [SCRIPT, "squadre"], { encoding: "utf8", env: ENV });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /da riallineare/);
});

await prova("--applica del guardiano ripara col kit ma tiene la squadra dentro i limiti", () => {
  const rotto = senior("capo", `${KIT}, mcp__Supabase__execute_sql, Agent(lettore, libero, capo)`);
  const t = S.strumentiRiparati("capo.md", rotto, parcoFinto);
  assert.equal(t[t.length - 1], "Agent(lettore)", t.join(", "));
  assert.ok(!t.includes("mcp__Supabase__execute_sql"));
  const riscritto = S.conStrumenti(`---\nname: x\ntools:\n  - Read\n  - Agent\nmodel: sonnet\n---\n`, t);
  assert.match(riscritto, /\ntools: [^\n]*Agent\(lettore\)\nmodel: sonnet\n/, riscritto);
});

await prova("il capo dei video nomina chi serve per un reel: regista, parole, grafiche, didascalia, montaggio", () => {
  const s = C.squadraDi("ai-video", parco);
  for (const c of ["regista-virale", "copywriter-campagne", "designer", "content-social", "montatore-video", "tecnico-video-ai"]) assert.ok(s.squadra.includes(c), `manca ${c}`);
});

// ── la rete del lettore (Nicola, 11/12: «vedi tu qual è la scelta migliore, basta che risolvi tutti i problemi») ──
const leggi = (testo) => C.estraiRichieste(testo, { da: "capo", parco: parcoFinto, tetto: 5 });
const nominatiNelloScarto = (r) => new Set(r.scartate.flatMap((x) => [...`${x.riga} ${x.motivo}`.matchAll(/@([a-z0-9-]+)/g)].map((m) => m[1])));

await prova("le quattro forme che il terzo collaudo perdeva in silenzio: si sveglia solo il collega per primo sulla riga, gli altri sono avvisi (AR-1515)", () => {
  const a = leggi("  🤝 CHIEDO A: @lettore · la grafica · creativi/a.png\n               @scrittore · il testo · consegne/b.md\n  🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(a.valide.map((v) => v.senior), ["lettore"], `A: ${JSON.stringify(a)}`);
  assert.deepEqual(a.scartate.map((x) => x.riga), ["@scrittore · il testo · consegne/b.md"], `A: ${JSON.stringify(a)}`);
  const b = leggi("🤝 CHIEDO A: @lettore · la grafica · creativi/a.png\n- @scrittore · il testo · consegne/b.md");
  assert.deepEqual(b.valide.map((v) => v.senior), ["lettore"], `B: ${JSON.stringify(b)}`);
  assert.ok(nominatiNelloScarto(b).has("scrittore"), `B: ${JSON.stringify(b)}`);
  const c = leggi("🤝 CHIEDO A: @lettore · @scrittore · grafica e testo · consegne/x.md");
  assert.deepEqual(c.valide, [], `C: ${JSON.stringify(c)}`);
  for (const n of ["lettore", "scrittore"]) assert.ok(nominatiNelloScarto(c).has(n), `C: @${n} non deve sparire: ${JSON.stringify(c.scartate)}`);
  const d = leggi("🤝 CHIEDO A: @lettore · grafica · x.md · @scrittore · testo · y.md");
  assert.deepEqual(d.valide.map((v) => v.senior), ["lettore"], `D: ${JSON.stringify(d)}`);
  assert.equal(d.valide[0].consegna, "x.md", "il secondo collega non finisce nella consegna del primo");
  assert.ok(d.scartate.some((x) => /una riga per collega: @scrittore/.test(x.motivo)), `D: ${JSON.stringify(d)}`);
  const virgola = leggi("🤝 CHIEDO A: @lettore · grafica, @scrittore · testo");
  assert.deepEqual([virgola.valide.map((v) => [v.senior, v.cosa]), virgola.scartate.length], [[["lettore", "grafica"]], 1], `virgola: ${JSON.stringify(virgola)}`);
});

await prova("la rete: ogni collega vero nominato nella richiesta è letto o scartato col motivo, mai perso", () => {
  const e = leggi("🤝 CHIEDO A: nessuno, ma servirebbe @lettore");
  assert.equal(e.valide.length, 0);
  assert.ok(nominatiNelloScarto(e).has("lettore"), JSON.stringify(e));
  const f = leggi("🤝 CHIEDO A: @lettore · la grafica approvata da @scrittore · x.md");
  assert.deepEqual(f.valide.map((v) => v.senior), ["lettore"]);
  assert.ok(nominatiNelloScarto(f).has("scrittore"), "citato nel «cosa serve» di un altro: un avviso, non un silenzio");
  const t = leggi("🤝 Collaborazione: ho chiesto a @lettore la grafica");
  assert.ok(nominatiNelloScarto(t).has("lettore"), "una riga col 🤝 che nomina un collega in un'altra forma");
  const tab = leggi("| 🤝 CHIEDO A | @lettore · grafica · x.md |");
  assert.ok(nominatiNelloScarto(tab).has("lettore"), "una riga di tabella");
  // prima della richiesta la rete non guarda; dopo la chiusura guarda solo le righe che COMINCIANO con @collega
  assert.deepEqual(leggi("Ho lavorato con @lettore ieri.\n🤝 CHIEDO A: nessuno\n🙋 SERVE DA NICOLA: niente\nNota: la grafica l'ha fatta @scrittore").scartate, [], "una citazione a metà riga dopo la chiusura non è un avviso");
  assert.deepEqual(leggi("🤝 CHIEDO A: nessuno\n🙋 SERVE DA NICOLA: niente\n- @scrittore ha fatto la grafica").scartate.map((x) => x.riga), ["- @scrittore ha fatto la grafica"], "una riga che comincia con @collega, sì: potrebbe essere una richiesta staccata");
  assert.deepEqual(leggi("  🤝 CHIEDO A: @<collega> · <cosa serve> · <dove consegnarlo>").scartate, []);
  assert.deepEqual(leggi("🤝 Collaborazione: lavoro fatto da solo").scartate, []);
});

await prova("l'elenco sotto la riga è un avviso per riga; il punto dopo il nome e il trattino dopo «CHIEDO A» si leggono; il nome senza @ è un avviso", () => {
  const largo = leggi("🤝 CHIEDO A:\n\n- @lettore · grafica · x.md\n\n- @scrittore · testo · y.md\n\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(largo.valide, [], JSON.stringify(largo));
  assert.deepEqual(largo.scartate.map((x) => x.riga), ["🤝 CHIEDO A:", "- @lettore · grafica · x.md", "- @scrittore · testo · y.md"], JSON.stringify(largo));
  const senzaAt = leggi("🤝 CHIEDO A: @lettore · grafica · x.md\n- scrittore · testo · y.md");
  assert.deepEqual(senzaAt.valide.map((v) => v.senior), ["lettore"], "si legge solo la forma del modello, col @");
  assert.match(senzaAt.scartate.map((x) => x.motivo).join(" "), /«scrittore» senza @/, "il nome senza @ non si perde: è un avviso");
  assert.deepEqual(leggi("🤝 CHIEDO A: @lettore. · grafica · x.md").valide.map((v) => v.senior), ["lettore"]);
  assert.deepEqual(leggi("🤝 CHIEDO A — @lettore — grafica — x.md").valide.map((v) => v.senior), ["lettore"]);
  assert.deepEqual(leggi("🤝\uFE0F CHIEDO A: @lettore · grafica · x.md").valide.map((v) => v.senior), ["lettore"]);
});

await prova("il fuzz che sa cosa ha scritto: su 3000 testi a caso si sveglia esattamente chi è chiesto nella forma del modello, e ogni riga che deve avere un avviso lo ha", () => {
  // Gli avvisi attesi vengono da quello che il generatore SA di aver scritto, riga per riga, non dalle espressioni
  // del lettore (settimo e ottavo collaudo: il fuzz di prima copiava FORMA e la regola della @ in testa, e non
  // pretendeva mai l'avviso sotto la riga «CHIEDO A»).
  const parco = parcoFinto;
  const TETTO = 5;
  let seme = 7;
  // mulberry32: interi a 32 bit, niente perdita di precisione (il vecchio generatore ripeteva quasi la stessa sequenza)
  const caso = () => { seme = (seme + 0x6d2b79f5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (a) => a[Math.floor(caso() * a.length)];
  const nomi = ["lettore", "scrittore", "libero", "largo", "capo", "inventato"];
  const veri = new Set(["lettore", "scrittore", "libero", "largo"]); // capo è chi chiede
  // nel lavoro chiesto anche le @ che non sono colleghi e un elenco con un nome di senior (nono collaudo)
  // e due colleghi in prosa uniti da «e», «o», una virgola: il lavoro arriva intero (decimo collaudo)
  const cose = ["grafica", "il claim", "testo e logo", "nessuno sconto oltre il 10%", "passalo a @ad", "per il profilo @mycity054", "il testo; poi @ad lo firma", "orari, prezzi, lettore", "fallo vedere a @legale",
    "da far vedere a @scrittore e @largo", "per @lettore, @libero o @largo entro venerdì", "copertina per @panequotidiano e @mycity054", "il testo, poi @libero lo rilegge",
    // undicesimo collaudo: «+» e «&», la forma più usata nella casa fuori dai mansionari
    "il claim + @scrittore + @largo", "foto & @libero per il sito"];
  const teste = ["🤝 CHIEDO A:", "  🤝 CHIEDO A:", "🤝 **CHIEDO A:**", "- 🤝 CHIEDO A:", "1. 🤝 CHIEDO A:", "🤝 CHIEDO A —", "CHIEDO A:", "🤝 chiedo a:", "**🤝 CHIEDO A:**"];
  // le teste storte che dicono «CHIEDO A» hanno sempre il loro avviso; «🤝 Collaborazione:» solo se nomina un collega
  const testeStorte = [["> 🤝 CHIEDO A:", true], ["| 🤝 CHIEDO A |", true], ["🤝 Collaborazione:", false], ["🤝 CHIEDO A", true]];
  const giuste = (n, c) => [[`@${n} · ${c} · x.md`, "x.md"], [`@${n} · ${c}`, ""], [`@${n} — ${c}`, ""], [`**@${n}** · ${c}`, ""], [`_@${n}_ · ${c}`, ""], [`@${n}. · ${c}`, ""], [`@${n}) — ${c} — y.md`, "y.md"], [`(@${n} · ${c})`, ""]];
  // le forme storte, ognuna col suo intento: «nessuno» (avviso solo se cita un collega vero) o una richiesta storta
  // (avviso sempre, sotto una testa giusta); «at» dice se il generatore ha scritto il collega con la @, anche storpiata
  const storte = (n, c) => [
    ...[`${n} · ${c}`, `${n}: ${c}`, `${n} — ${c}`].map((t) => ({ t, at: false })),
    ...[`@${n}: ${c}`, `@${n} - ${c}`, `@${n}, ${c}`, `@${n}`, `@${n} ${c}`, `@${n} ·`, `la grafica la fa @${n} · x.md`, `@<${n}> · ${c}`, `@ ${n} · ${c}`, `@[${n}] · ${c}`].map((t) => ({ t, at: true })),
    { t: "", at: false }, { t: `@ · ${c}`, at: false }, { t: "@", at: false },
    ...["nessuno", "(nessuno)", "per ora nessuno"].map((t) => ({ t, nessuno: true, at: false })),
    ...[`nessuno (ho sentito @${n})`, `non serve nessuno, ho già sentito @${n}:`].map((t) => ({ t, nessuno: true, at: true })),
  ].map((x) => ({ ...x, n }));
  const pezzo = () => pick(["@" + pick(nomi), pick(nomi), "_@" + pick(nomi) + "_", "**@" + pick(nomi) + "**", "·", " · ", " — ", " - ", ":", ";", ",", "grafica", "x.md", "nessuno", "—", "**", ".", ")", "(", "#Piacenza", "⏳", "✅", "→"]);
  const inMezzo = ["   #Piacenza #NataleAPiacenza", "  ⏳ entro venerdì", "⏳ entro venerdì", "✅ FATTO: bozza", "**Dettagli tecnici**", "## Note", "Già consultati:", "Se avanza tempo:", "---", "   Serve prima di stampare.", "🙋 SERVE DA NICOLA: niente", "SERVE DA NICOLA: niente", "  - Prenotazioni: 12", "Nota: la grafica l'ha fatta @lettore"];
  const elenchi = ["- ", "* ", "• ", "1. ", "2) ", "   ", "", "  - "];
  // le righe subito sotto una riga «CHIEDO A», rientrate, che nominano un collega in prosa: il loro avviso è dovuto
  const sottoA = ["per il margine sentirei", "la foto la fa", "ho già sentito", "se serve, anche", "e poi"];
  const sottoB = ["domani", "", "(per conoscenza)", "a parte"];
  const conti = { sveglie: 0, nonLette: 0, secondo: 0, storte: 0, fuori: 0, sotto: 0 };
  for (let n = 0; n < 3000; n++) {
    const righe = [];
    const deve = []; // per ogni riga: la categoria se il generatore sa che deve avere il suo avviso
    const intento = []; // per ogni riga «CHIEDO A» giusta: il collega chiesto
    let primaEraChiedo = false;
    for (let j = 1 + Math.floor(caso() * 10); j > 0; j--) {
      const x = caso();
      const k = righe.length;
      const eraChiedo = primaEraChiedo;
      primaEraChiedo = false;
      if (eraChiedo && x < 0.3) {
        const s = pick(nomi);
        righe.push(`   ${pick(sottoA)} @${s} ${pick(sottoB)}`.trimEnd());
        if (veri.has(s)) deve[k] = "sotto";
      } else if (x < 0.3) {
        const s = pick(nomi), c = pick(cose);
        const [forma, consegna] = pick(giuste(s, c));
        let r = `${pick(teste)} ${forma}`;
        let altro = null;
        if (caso() < 0.15) { altro = pick(nomi); r += ` ; @${altro} · altro`; }
        intento[k] = { s, altro, c, consegna };
        righe.push(r);
        primaEraChiedo = true;
      } else if (x < 0.45) {
        const st = pick(storte(pick(nomi), pick(cose)));
        if (caso() < 0.5) {
          righe.push(`${pick(teste)} ${st.t}`.trimEnd());
          if (st.nessuno ? st.at && veri.has(st.n) : true) deve[k] = "storte";
        } else {
          const [testa, diceChiedo] = pick(testeStorte);
          righe.push(`${testa} ${st.t}`.trimEnd());
          if (diceChiedo || (st.at && veri.has(st.n))) deve[k] = "storte";
        }
        primaEraChiedo = true;
      } else if (x < 0.55) righe.push("");
      else if (x < 0.7) righe.push(pick(inMezzo));
      else if (x < 0.82) {
        // una richiesta nella forma del modello fuori dalla riga «CHIEDO A»: non si legge, ha sempre il suo avviso
        const s = pick(nomi);
        righe.push(`${pick(elenchi)}${pick(giuste(s, pick(cose)))[0]}`);
        if (veri.has(s)) deve[k] = "fuori";
      } else righe.push(`${pick(elenchi)}${Array.from({ length: 1 + Math.floor(caso() * 6) }, pezzo).join(" ")}`);
    }
    const testo = righe.join("\n");
    const r = leggi(testo);
    // chi deve svegliarsi, calcolato dal generatore: in ordine, senior vero, non doppione, dentro il tetto
    const attesi = [];
    const incarichi = []; // il senior, il lavoro e la consegna che il generatore ha scritto
    const lette = new Set();
    for (let k = 0; k < righe.length; k++) {
      const s = intento[k]?.s;
      if (!s) continue;
      const altro = intento[k].altro;
      if (veri.has(s) && !attesi.includes(s) && attesi.length < TETTO) {
        attesi.push(s); lette.add(k); incarichi.push([s, intento[k].c, intento[k].consegna]);
        // un secondo collega vero, o uno che non è un senior: il suo avviso è dovuto (chi chiede, «capo», no)
        if (altro && altro !== s && (veri.has(altro) || !parco.has(altro))) deve[k] = "secondo";
      }
      else deve[k] = "nonLette"; // un senior finto, se stesso, un doppione o oltre il tetto: avviso col motivo
    }
    assert.deepEqual(r.valide.map((v) => v.senior), attesi, `sveglie sbagliate in: ${JSON.stringify(testo)}\n  attesi ${attesi} · svegliati ${r.valide.map((v) => v.senior)}`);
    // non solo chi si sveglia: con quale incarico e dove consegna (nono collaudo: 0 controlli su 3000 testi)
    assert.deepEqual(r.valide.map((v) => [v.senior, v.cosa, v.consegna]), incarichi, `incarico sbagliato in: ${JSON.stringify(testo)}`);
    conti.sveglie += attesi.length;
    for (let k = 0; k < righe.length; k++) {
      if (!deve[k]) continue;
      conti[deve[k]]++;
      assert.ok(r.scartate.some((x) => x.riga === righe[k].trim()), `la riga ${JSON.stringify(righe[k])} (${deve[k]}) non ha il suo avviso in: ${JSON.stringify(testo)}\n  scarti: ${JSON.stringify(r.scartate.map((x) => x.riga))}`);
    }
  }
  // il verde deve aver guardato qualcosa: ogni conto lo fa il generatore, e ogni famiglia di righe deve esserci
  const minimi = { sveglie: 1500, nonLette: 300, secondo: 30, storte: 500, fuori: 500, sotto: 150 };
  for (const [chi, min] of Object.entries(minimi)) assert.ok(conti[chi] > min, `il fuzz ha guardato troppo poco: ${chi} ${conti[chi]} (serve più di ${min}) · ${JSON.stringify(conti)}`);
});

// Le forme vere con l'elenco sotto la riga: non si sveglia nessuno, ogni riga con un collega ha il suo avviso.
const ogniRigaAvvisata = (r, t, nome, tranne = () => false) => {
  for (const l of t.split("\n").filter((x) => /@(?:lettore|scrittore|libero)\b/.test(x) && !tranne(x))) {
    assert.ok(r.scartate.some((x) => x.riga === l.trim()), `${nome}: la riga ${JSON.stringify(l)} non ha il suo avviso: ${JSON.stringify(r.scartate)}`);
  }
};

await prova("quinto, sesto e settimo collaudo: sotto la riga «CHIEDO A» non si sveglia nessuno, in nessuna forma, e ogni riga con un collega è un avviso", () => {
  const forme = {
    hashtag: "✅ FATTO: piano del reel\n🤝 CHIEDO A:\n1. @lettore · scrivi la didascalia · consegne/social/didascalia.md\n   #Piacenza #NataleAPiacenza\n2. @scrittore · copertina 1080x1350 · creativi/copertina.png\n🙋 SERVE DA NICOLA: niente",
    scadenza: "🤝 CHIEDO A:\n- @lettore · il claim · a.md\n  ⏳ entro venerdì, la stampa è lunedì\n- @scrittore · il margine · b.md\n🙋 SERVE DA NICOLA: niente",
    numero: "🤝 CHIEDO A:\n1. @lettore · rivedi la PR · x.md\n   #412 è quella giusta\n2. @scrittore · prova sul telefono · y.md",
    approvato: "🤝 CHIEDO A:\n- @lettore · il claim · a.md\n  ✅ il testo è già approvato da Nicola\n- @scrittore · il margine · b.md",
    hashtagAlMargine: "🤝 CHIEDO A:\n1. @lettore · la didascalia · d.md\n#Piacenza #Natale\n2. @scrittore · copertina · c.png",
    staccato: "🤝 CHIEDO A:\n- @lettore · il claim · a.md\n⏳ entro venerdì\n- @scrittore · il margine · b.md",
    segnata: "🤝 CHIEDO A:\n1. ✅ @lettore · il claim · a.md\n2. @scrittore · il margine · b.md",
    urgenti: "🤝 CHIEDO A:\n**Urgenti:**\n- @lettore (entro venerdì) · il claim · a.md\n- @scrittore, il margine · b.md",
    sottoUnaVoce: "🤝 CHIEDO A:\n1. @lettore · il margine · m.md\n   - Scrittore · il dato è nel foglio vendite",
  };
  for (const [nome, t] of Object.entries(forme)) {
    const r = leggi(t);
    assert.deepEqual(r.valide, [], `${nome}: ${JSON.stringify(r)}`);
    assert.match(r.scartate[0]?.motivo ?? "", /vuoto: i colleghi si scrivono sulla riga stessa/, `${nome}: la riga vuota dice come si scrive`);
    ogniRigaAvvisata(r, t, nome);
  }
  // sotto una riga piena: si sveglia il collega della riga, le righe sotto sono avvisi
  const pienaSopra = "🤝 CHIEDO A: @lettore · la didascalia · d.md\n   #Piacenza #Natale da mettere in fondo\n   @scrittore · copertina · c.png";
  const ps = leggi(pienaSopra);
  assert.deepEqual(ps.valide.map((v) => v.senior), ["lettore"], JSON.stringify(ps));
  ogniRigaAvvisata(ps, pienaSopra, "pienaSopra", (l) => /CHIEDO/.test(l));
  // il nome senza @ non sveglia mai nessuno, ed è un avviso in ogni forma, anche coi due punti, il trattino corto, la freccia
  const senzaAt = {
    dueVirgole: "🤝 CHIEDO A:\n- lettore: il claim (a.md)\n\n- scrittore: il margine (b.md)",
    trattinoCorto: "🤝 CHIEDO A:\n\n1. lettore - il claim - a.md\n\n2. scrittore - il margine - b.md",
    sottoVoci: "🤝 CHIEDO A:\n- Per il volantino:\n  - lettore: il claim\n  - scrittore: il margine",
    freccia: "🤝 CHIEDO A:\n- lettore → il claim\n- scrittore → il margine",
    sottoRigaPiena: "🤝 CHIEDO A: @libero · il logo · l.png\n- lettore: il claim · a.md\n- scrittore: il margine · b.md",
  };
  for (const [nome, t] of Object.entries(senzaAt)) {
    const r = leggi(t);
    assert.deepEqual(r.valide.map((v) => v.senior), nome === "sottoRigaPiena" ? ["libero"] : [], `${nome}: senza @ non si sveglia nessuno`);
    for (const n of ["lettore", "scrittore"]) assert.ok(r.scartate.some((x) => x.motivo.includes(`«${n}» senza @`)), `${nome}: «${n}» è un avviso: ${JSON.stringify(r.scartate)}`);
  }
  // un'etichetta uguale al nome di un senior («Prenotazioni: 12») non sveglia: è un avviso da ignorare, ed è detto
  const etichette = leggi("🤝 CHIEDO A: @lettore · prepara il giro di sabato · g.md\n  - Scrittore: 12 per sabato, elenco in pren.csv\n  - Libero: due rider disponibili\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(etichette.valide.map((v) => v.senior), ["lettore"], JSON.stringify(etichette));
  assert.ok(etichette.scartate.length === 2 && etichette.scartate.every((x) => /se è un'etichetta, questo avviso si ignora/.test(x.motivo)), JSON.stringify(etichette.scartate));
  // «nessuno» in ogni forma non sveglia nessuno, qualunque cosa ci sia sotto (settimo collaudo, grave 1)
  for (const testa of ["nessuno", "per ora nessuno", "non serve nessuno, ho già sentito:", "niente", "(nessuno)", "—", "nessuno (ho già sentito @libero)"]) {
    const t = `🤝 CHIEDO A: ${testa}\n- @lettore · margine ok al 32%\n- @scrittore · claim approvato ieri\n   Libero: le parole chiave le ho già prese\n🙋 SERVE DA NICOLA: niente`;
    const r = leggi(t);
    assert.deepEqual(r.valide, [], `«${testa}»: ${JSON.stringify(r)}`);
    ogniRigaAvvisata(r, t, testa, (l) => /CHIEDO/.test(l) && !/@/.test(l));
  }
  const senzaAtConNessuno = leggi("🤝 CHIEDO A: scrittore · controlla che non ci sia nessuno sconto sbagliato · m.md");
  assert.ok(senzaAtConNessuno.scartate.some((x) => /«scrittore» senza @/.test(x.motivo)), `il nome senza @ con «nessuno» nel lavoro non è un «nessuno»: ${JSON.stringify(senzaAtConNessuno)}`);
  const dueVirgoleConAt = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n   @scrittore: per conoscenza, lo sconto è del 10%");
  assert.deepEqual(dueVirgoleConAt.valide.map((v) => v.senior), ["lettore"], "«@collega:» sotto la riga: avviso, non sveglia");
  assert.ok(nominatiNelloScarto(dueVirgoleConAt).has("scrittore"));
  // dopo un paragrafo, un titolo o una riga ---, la riga che comincia con @collega in qualunque forma è un avviso
  for (const stacco of ["\nSe avanza tempo:", "\n## Note", "\n---", "\n**Dettagli tecnici**", "\nSERVE DA NICOLA: niente", "\n🙋 SERVE DA NICOLA: niente", "\n- Già consultati (non serve richiamarli):", "Già consultati, non serve richiamarli:"]) {
    for (const voce of ["- @scrittore · il margine · m.md", "  - @scrittore · il margine · m.md", "@scrittore · il margine · m.md", "- @scrittore controlla il margine del volantino", "- @scrittore, per favore, il margine", "- @scrittore (entro venerdì) · il margine", "⏳ @scrittore · il margine · m.md", "- per lo sconto serve anche @scrittore · il margine · m.md"]) {
      const t = `🤝 CHIEDO A: @lettore · il claim · a.md\n${stacco}\n${voce}`;
      const r = leggi(t);
      assert.deepEqual(r.valide.map((v) => v.senior), ["lettore"], `${JSON.stringify(stacco)} + ${voce}: ${JSON.stringify(r)}`);
      assert.ok(r.scartate.some((x) => x.riga === voce.trim()), `${JSON.stringify(stacco)} + ${voce}: la riga di @scrittore persa in silenzio: ${JSON.stringify(r.scartate)}`);
    }
  }
  // settimo collaudo, grave 2: un collega citato sopra non fa sparire la sua richiesta vera più sotto
  for (const t of [
    "🤝 CHIEDO A: @lettore · copertina coi prezzi che mi ha passato @scrittore · c.png\n\nSe avanza tempo:\n- @scrittore · ricontrolla il margine dopo lo sconto · m.md\n🙋 SERVE DA NICOLA: niente",
    "🤝 CHIEDO A: @lettore · copertina coi prezzi di @scrittore · c.png\n1. @libero · il logo · l.png\n⏳ entro venerdì\n2. @scrittore · ricontrolla il margine · m.md",
  ]) {
    const r = leggi(t);
    assert.deepEqual(r.valide.map((v) => v.senior), ["lettore"], JSON.stringify(r));
    ogniRigaAvvisata(r, t, "grave 2");
    assert.ok(r.scartate.some((x) => /ricontrolla il margine/.test(x.riga)), `la richiesta vera di @scrittore ha il suo avviso: ${JSON.stringify(r.scartate)}`);
  }
  // ottavo giro (mutazioni sopravvissute): il collega citato sulla riga «CHIEDO A» e nominato sotto a metà riga ha
  // il suo avviso (R09: gli avvisi non si tolgono per nome); e una riga rientrata («   ⏳ entro venerdì») non chiude
  // la zona, sennò il collega nominato sotto a metà riga si perde (R21)
  for (const t of [
    "🤝 CHIEDO A: @lettore · copertina coi prezzi di @scrittore · c.png\n   poi servirebbe anche @scrittore per il margine nuovo",
    "🤝 CHIEDO A: @lettore · il claim · a.md\n   ⏳ entro venerdì\n   poi sentirei @scrittore per il margine",
    "🤝 CHIEDO A: @lettore · il claim · a.md\n   ✅ la bozza c'è già\n   e il parere di @scrittore sul margine",
  ]) {
    const r = leggi(t);
    assert.deepEqual(r.valide.map((v) => v.senior), ["lettore"], JSON.stringify(r));
    ogniRigaAvvisata(r, t, "ottavo giro", (l) => l.startsWith("🤝") && !/@scrittore/.test(l)); // la riga letta pulita non ha avvisi
  }
  // un collega già svegliato e chiesto ancora sotto: anche questo è un avviso, il secondo lavoro non si perde
  const ancora = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n- @lettore · anche il titolo · t.md");
  assert.deepEqual(ancora.scartate.map((x) => x.riga), ["- @lettore · anche il titolo · t.md"], JSON.stringify(ancora));
  assert.deepEqual(leggi("🤝 CHIEDO A: _@lettore_ · il claim · a.md").valide.map((v) => v.senior), ["lettore"], "il corsivo intorno al nome non cambia chi è");
  assert.deepEqual(leggi("🤝 CHIEDO A: @lettore · il claim · a.md\r\n🤝 CHIEDO A: @scrittore · il margine · b.md\r\n").valide.map((v) => v.senior), ["lettore", "scrittore"], "gli a-capo di Windows non rendono illeggibile una riga giusta");
  // e i dettagli senza nomi non fanno rumore
  assert.deepEqual(leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n- serve entro venerdì").scartate, [], "sotto una riga piena una voce senza collega è un dettaglio");
  const dopo = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n\n**Dettagli tecnici**\n- scrittore — il fix è nella PR 12\n- libero — il volantino va in stampa lunedì");
  assert.deepEqual([dopo.valide.map((v) => v.senior), dopo.scartate], [["lettore"], []], JSON.stringify(dopo));
});

await prova("quarto collaudo: l'elenco largo con le spiegazioni sotto le voci non sveglia nessuno e non perde nessuno; due righe «CHIEDO A» si leggono tutte e due", () => {
  const forme = {
    chiusura: "🤝 CHIEDO A:\n1. @lettore · verifica il claim «il pane più fresco di Piacenza» · consegne/marketing/claim.md\n   Serve prima di stampare: è una promessa misurabile.\n\n2. @scrittore · controlla che lo sconto del 10% lasci margine · consegne/marketing/margine.md\n🙋 SERVE DA NICOLA: niente",
    E: "🤝 CHIEDO A:\n\n1. @lettore · il claim · a.md\n   Serve prima di stampare i volantini.\n\n2. @scrittore · il margine · b.md\n\n🙋 SERVE DA NICOLA: niente",
    F: "🤝 CHIEDO A:\n1. @lettore · il claim · a.md\n   Serve prima di stampare i volantini.\n\n2. @scrittore · il margine · b.md\n\n🙋 SERVE DA NICOLA: niente",
    G: "🤝 CHIEDO A:\n\n- @lettore · il claim · a.md\n\n  Il claim «il pane più fresco» va provato.\n\n- @scrittore · il margine · b.md",
    H: "🤝 CHIEDO A:\n\n• @lettore · il claim · a.md\n\n• @scrittore · il margine · b.md",
    J: "🤝 CHIEDO A:\n\nDue colleghi, in quest'ordine:\n- @lettore · il claim · a.md\n- @scrittore · il margine · b.md",
  };
  for (const [nome, t] of Object.entries(forme)) {
    const r = leggi(t);
    assert.deepEqual(r.valide, [], `${nome}: ${JSON.stringify(r)}`);
    ogniRigaAvvisata(r, t, nome);
  }
  const due = "🤝 CHIEDO A: @lettore · verifica il claim · consegne/marketing/claim.md\n   Serve prima di stampare.\n\n🤝 CHIEDO A: @scrittore · controlla il margine · consegne/marketing/margine.md\n🙋 SERVE DA NICOLA: niente";
  assert.deepEqual(leggi(due).valide.map((v) => v.senior), ["lettore", "scrittore"], JSON.stringify(leggi(due)));
  assert.deepEqual(leggi(due).scartate, [], "la forma del modello non dà avvisi");
  const I = leggi("🤝 CHIEDO A: lettore · il claim · a.md, scrittore · il margine · b.md");
  assert.deepEqual(I.valide, [], "I: senza @ non si sveglia nessuno");
  assert.ok(I.scartate.length === 1 && /lettore/.test(I.scartate[0].riga) && /scrittore/.test(I.scartate[0].riga), `I: la riga è uno scarto col motivo: ${JSON.stringify(I)}`);
  // la nota dopo un paragrafo che cita un collega a metà riga non è un avviso
  const note = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n\nNote del lavoro:\n- il forno chiude alle 13\n- il cliente vuole @libero per la locandina");
  assert.deepEqual([note.valide.map((v) => v.senior), note.scartate], [["lettore"], []], JSON.stringify(note));
});

// ── il freno guarda solo i comandi che partono davvero (AR-1517) ──────────────
await prova("ottavo collaudo: la @ scritta male non fa crollare il lettore, l'esempio nel blocco di codice non sveglia, il secondo collega non finisce nel lavoro del primo", () => {
  // il modello riempito senza togliere le parentesi, lo spazio, le quadre, l'apice inverso: la richiesta giusta sopra si legge
  for (const storta of ["@<scrittore> · <il margine> · <m.md>", "@ scrittore · il margine · m.md", "(@ scrittore · il margine)", "@`scrittore` · il margine", "@[scrittore] · il margine", "@ · il margine", "@"]) {
    const t = `🤝 CHIEDO A: @lettore · copertina · c.png\n🤝 CHIEDO A: ${storta}\n🙋 SERVE DA NICOLA: niente`;
    const r = leggi(t);
    assert.deepEqual(r.valide.map((v) => v.senior), ["lettore"], `${storta}: ${JSON.stringify(r)}`);
    assert.ok(r.scartate.some((x) => x.riga === `🤝 CHIEDO A: ${storta}`), `${storta}: la riga storta ha il suo avviso: ${JSON.stringify(r.scartate)}`);
  }
  assert.ok(/attaccata al nome/.test(leggi("🤝 CHIEDO A: @<scrittore> · il margine").scartate[0]?.motivo), "il motivo dice cosa correggere");
  assert.deepEqual(leggi("🤝 CHIEDO A: (@lettore · il claim · a.md)").valide.map((v) => [v.senior, v.cosa]), [["lettore", "il claim"]], "la parentesi davanti al nome si toglie");
  // sotto la riga, il collega con la @ storpiata è un avviso come gli altri
  const sotto = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n- @<scrittore> · il margine");
  assert.deepEqual(sotto.scartate.map((x) => x.riga), ["- @<scrittore> · il margine"], JSON.stringify(sotto));
  // il blocco di codice: l'esempio non sveglia; la richiesta vera fuori si legge; la riga d'esempio è un avviso
  const guida = leggi("Esempio di chiusura:\n```\n🤝 CHIEDO A: @scrittore · copertina · c.png\n```\n🤝 CHIEDO A: @lettore · correggi i refusi · g.md");
  assert.deepEqual(guida.valide.map((v) => v.senior), ["lettore"], JSON.stringify(guida));
  assert.ok(guida.scartate.some((x) => /blocco di codice/.test(x.motivo)), JSON.stringify(guida.scartate));
  // il secondo collega unito da «e», o scritto senza @ dopo il punto e virgola: un avviso, e il suo lavoro resta suo
  for (const [riga, consegna] of [
    ["🤝 CHIEDO A: @lettore · copertina · c.png e @scrittore · margine · m.md", "c.png"],
    ["🤝 CHIEDO A: @lettore · copertina · c.png poi @scrittore · margine", "c.png"],
    ["🤝 CHIEDO A: @lettore · copertina · c.png; scrittore · margine · m.md", "c.png"],
  ]) {
    const r = leggi(riga);
    assert.deepEqual(r.valide.map((v) => [v.senior, v.consegna]), [["lettore", consegna]], `${riga}: ${JSON.stringify(r.valide)}`);
    assert.ok(r.scartate.some((x) => x.riga === riga && /scrittore/.test(x.motivo)), `${riga}: ${JSON.stringify(r.scartate)}`);
  }
  // fuori dalla chiusura: «@collega:» e il nome senza @ col punto del modello sono avvisi; il trattino lungo è un'etichetta
  const fuori = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n\n**Dettagli tecnici**\n- per lo sconto serve anche @scrittore: controlla il margine\n- scrittore · ricontrolla il margine · m.md\n- libero — il volantino va in stampa lunedì\n⏳ @scrittore ricontrolla il margine dopo lo sconto\n- ✅ scrittore · il margine va rifatto");
  assert.deepEqual(fuori.scartate.map((x) => x.riga), ["- per lo sconto serve anche @scrittore: controlla il margine", "- scrittore · ricontrolla il margine · m.md", "⏳ @scrittore ricontrolla il margine dopo lo sconto", "- ✅ scrittore · il margine va rifatto"], JSON.stringify(fuori));
  // la virgola davanti alla @ vale come «e» (decimo collaudo): chiude il lavoro del primo solo se il secondo nome è
  // nella forma del modello; senza, il lavoro arriva intero e il secondo nome ha il suo avviso
  const virgola = leggi("🤝 CHIEDO A: @lettore · copertina, @scrittore · il margine");
  assert.deepEqual(virgola.valide.map((v) => [v.senior, v.cosa]), [["lettore", "copertina"]], JSON.stringify(virgola));
  const elencoInProsa = leggi("🤝 CHIEDO A: @lettore · copertina, @scrittore il margine");
  assert.deepEqual(elencoInProsa.valide.map((v) => [v.senior, v.cosa]), [["lettore", "copertina, @scrittore il margine"]], JSON.stringify(elencoInProsa));
  assert.ok(/@scrittore/.test(elencoInProsa.scartate[0]?.motivo), JSON.stringify(elencoInProsa.scartate));
  // «nessuno» dentro il lavoro chiesto non è un «nessuno»
  assert.equal(leggi("🤝 CHIEDO A: inventato — nessuno sconto oltre il 10%").scartate.length, 1, "la richiesta storta col nome che non è un senior ha il suo avviso");
});

await prova("nono collaudo: una @ che non è un collega dentro il lavoro chiesto non lo tronca, e i recinti si leggono come nel markdown", () => {
  // la @ dell'AD, di un profilo, di un reparto scritto corto: il lavoro e la consegna arrivano interi, senza avvisi
  for (const [riga, cosa, consegna] of [
    ["@lettore · ricontrolla il margine e passalo a @ad · consegne/b.md", "ricontrolla il margine e passalo a @ad", "consegne/b.md"],
    ["@lettore · didascalia per il post di @panequotidiano · consegne/post.md", "didascalia per il post di @panequotidiano", "consegne/post.md"],
    ["@lettore · reel per il profilo @mycity054 · creativi/r.mp4", "reel per il profilo @mycity054", "creativi/r.mp4"],
    ["@lettore — copertina per il post di @panequotidiano — creativi/c.png", "copertina per il post di @panequotidiano", "creativi/c.png"],
    ["@lettore · testo del volantino, poi fallo vedere a @legale · consegne/v.md", "testo del volantino, poi fallo vedere a @legale", "consegne/v.md"],
    ["@lettore · il testo; poi @ad lo firma · consegne/t.md", "il testo; poi @ad lo firma", "consegne/t.md"],
    ["(@lettore · il claim · a.md)", "il claim", "a.md"],
  ]) {
    const r = leggi(`🤝 CHIEDO A: ${riga}`);
    assert.deepEqual([r.valide.map((v) => [v.senior, v.cosa, v.consegna]), r.scartate], [[["lettore", cosa, consegna]], []], `${riga}: ${JSON.stringify(r)}`);
  }
  // un collega vero nominato dentro il testo: il lavoro resta intero, e l'avviso dice che non lo sveglio
  const nelTesto = leggi("🤝 CHIEDO A: @lettore · testo del volantino, poi fallo vedere a @scrittore · consegne/v.md");
  assert.deepEqual(nelTesto.valide.map((v) => [v.cosa, v.consegna]), [["testo del volantino, poi fallo vedere a @scrittore", "consegne/v.md"]], JSON.stringify(nelTesto));
  assert.ok(/una riga per collega: @scrittore/.test(nelTesto.scartate[0]?.motivo), JSON.stringify(nelTesto.scartate));
  // il nome di un senior dopo una virgola è un elenco, non un taglio: il lavoro resta intero e c'è un avviso
  const elencoNomi = leggi("🤝 CHIEDO A: @lettore · testo della pagina con orari, prezzi, scrittore · consegne/p.md");
  assert.deepEqual(elencoNomi.valide.map((v) => [v.cosa, v.consegna]), [["testo della pagina con orari, prezzi, scrittore", "consegne/p.md"]], JSON.stringify(elencoNomi));
  assert.ok(/dopo una virgola/.test(elencoNomi.scartate[0]?.motivo), JSON.stringify(elencoNomi.scartate));
  // un secondo collega scritto male dopo un separatore: il lavoro del primo è suo, e il nome sbagliato ha un avviso
  const sbagliato = leggi("🤝 CHIEDO A: @lettore · il margine · consegne/v.md, @lgale · rivedi i claim · consegne/l.md");
  assert.deepEqual(sbagliato.valide.map((v) => [v.cosa, v.consegna]), [["il margine", "consegne/v.md"]], JSON.stringify(sbagliato));
  assert.ok(sbagliato.scartate.some((x) => /@lgale .*non è un senior/.test(x.motivo)), JSON.stringify(sbagliato.scartate));
  // la @ staccata dopo la virgola chiude il lavoro del primo; il nome senza @ in grassetto dopo il punto e virgola pure
  assert.deepEqual(leggi("🤝 CHIEDO A: @lettore · copertina, @ scrittore · il margine").valide.map((v) => v.cosa), ["copertina"]);
  const grassetto = leggi("🤝 CHIEDO A: @lettore · copertina · c.png; **scrittore** · margine");
  assert.deepEqual(grassetto.valide.map((v) => v.consegna), ["c.png"], JSON.stringify(grassetto));
  assert.ok(grassetto.scartate.some((x) => /scrittore/.test(x.motivo)), JSON.stringify(grassetto.scartate));
  // i recinti: ~~~ apre un blocco; tre apici aperti e chiusi su una riga no; quattro apici si chiudono solo con quattro
  const tilde = leggi("~~~\n🤝 CHIEDO A: @scrittore · copertina\n~~~\n🤝 CHIEDO A: @lettore · refusi");
  assert.deepEqual(tilde.valide.map((v) => v.senior), ["lettore"], JSON.stringify(tilde));
  assert.deepEqual(leggi("```npm test```\n🤝 CHIEDO A: @lettore · refusi").valide.map((v) => v.senior), ["lettore"]);
  const quattro = leggi("````\n```\n🤝 CHIEDO A: @scrittore · copertina\n```\n````\n🤝 CHIEDO A: @lettore · refusi");
  assert.deepEqual(quattro.valide.map((v) => v.senior), ["lettore"], JSON.stringify(quattro));
  // fuori dalla chiusura la @ storpiata in testa ha il suo avviso, anche fra le virgolette caporali
  const storpiate = leggi("🤝 CHIEDO A: @lettore · il claim\n\n**Dettagli tecnici**\n@ scrittore · il margine\n- @«scrittore» · il margine");
  assert.deepEqual(storpiate.scartate.map((x) => x.riga), ["@ scrittore · il margine", "- @«scrittore» · il margine"], JSON.stringify(storpiate));
  // «— nessuno», «no», «n/a», «non serve»: nessuno da chiamare, nessun avviso
  for (const t of ["— nessuno", "no", "n/a", "none", "non serve", "nulla", "n.a.", "nope"]) { const r = leggi(`🤝 CHIEDO A: ${t}`); assert.deepEqual([r.valide, r.scartate], [[], []], t); }
  for (const nessuno of ["nessuno", "(nessuno)", "per ora nessuno", "Nessuno, grazie", "non serve nessuno, ho già sentito", "niente"]) assert.deepEqual(leggi(`🤝 CHIEDO A: ${nessuno}`), { valide: [], scartate: [], tetto: 5 }, nessuno);
});

await prova("decimo collaudo: due colleghi nominati in prosa con «e», «o», «poi» non troncano il lavoro chiesto", () => {
  // il lavoro e la consegna arrivano interi; i colleghi nominati hanno il loro avviso, nessuno si sveglia per sbaglio
  for (const [riga, cosa, consegna] of [
    ["@lettore · testo della promo da far vedere a @scrittore e @largo entro venerdì · consegne/promo.md", "testo della promo da far vedere a @scrittore e @largo entro venerdì", "consegne/promo.md"],
    ["@lettore · locandina, poi la passo a @scrittore o @libero · creativi/l.png", "locandina, poi la passo a @scrittore o @libero", "creativi/l.png"],
    ["@lettore · testo da far vedere a @libero e @scrittore · consegne/v.md", "testo da far vedere a @libero e @scrittore", "consegne/v.md"],
    ["@lettore — il volantino per @scrittore e @largo — consegne/v.md", "il volantino per @scrittore e @largo", "consegne/v.md"],
  ]) {
    const r = leggi(`🤝 CHIEDO A: ${riga}`);
    assert.deepEqual(r.valide.map((v) => [v.senior, v.cosa, v.consegna]), [["lettore", cosa, consegna]], `${riga}: ${JSON.stringify(r)}`);
    assert.equal(r.scartate.length, 1, `${riga}: i colleghi nominati hanno il loro avviso: ${JSON.stringify(r.scartate)}`);
  }
  // due @ che non sono colleghi, unite da «e», prima della consegna: niente taglio e niente avviso
  const profili = leggi("🤝 CHIEDO A: @lettore · copertina per @panequotidiano e @mycity054 · creativi/c.png");
  assert.deepEqual([profili.valide.map((v) => [v.cosa, v.consegna]), profili.scartate], [[["copertina per @panequotidiano e @mycity054", "creativi/c.png"]], []], JSON.stringify(profili));
  // ma un secondo collega dopo «e», «poi» o la virgola, nella forma del modello e col suo lavoro, chiude il lavoro del primo
  for (const unione of [" e", ", poi", ",", " o", " oppure", " +", " &", " più"]) {
    const r = leggi(`🤝 CHIEDO A: @lettore · il margine${unione} @scrittore · rivedi i claim · consegne/l.md`);
    assert.deepEqual(r.valide.map((v) => [v.senior, v.cosa]), [["lettore", "il margine"]], `${unione}: ${JSON.stringify(r)}`);
    assert.ok(/una riga per collega: @scrittore/.test(r.scartate[0]?.motivo), `${unione}: ${JSON.stringify(r.scartate)}`);
    // anche scritto male: il lavoro del primo è suo, e il nome sbagliato ha il suo avviso
    const male = leggi(`🤝 CHIEDO A: @lettore · il margine${unione} @lgale · rivedi i claim · consegne/l.md`);
    assert.deepEqual(male.valide.map((v) => v.cosa), ["il margine"], `${unione}: ${JSON.stringify(male)}`);
    assert.ok(male.scartate.some((x) => /@lgale .*non è un senior/.test(x.motivo)), `${unione}: ${JSON.stringify(male.scartate)}`);
  }
  // la parentesi chiusa dopo la consegna non la rende un secondo lavoro
  for (const consegna of ["consegne/v.md", "bozza.md"]) {
    const traParentesi = leggi(`🤝 CHIEDO A: (@lettore · testo da far vedere a @libero e @scrittore · ${consegna})`);
    assert.deepEqual(traParentesi.valide.map((v) => [v.cosa, v.consegna]), [["testo da far vedere a @libero e @scrittore", consegna]], JSON.stringify(traParentesi));
  }
  // dopo un segno forte («;», «·», « —») un senior chiude il lavoro anche fuori dalla forma (undicesimo collaudo)
  for (const segno of [";", " ·", " —"]) {
    const r = leggi(`🤝 CHIEDO A: @lettore · il margine${segno} @scrittore rivede i claim`);
    assert.deepEqual(r.valide.map((v) => [v.senior, v.cosa, v.consegna]), [["lettore", "il margine", ""]], `${segno}: ${JSON.stringify(r)}`);
  }
  // le caporali dopo il nome non rompono la forma in mezzo alla riga
  assert.deepEqual(leggi("🤝 CHIEDO A: @lettore · copertina e @«scrittore» · il margine").valide.map((v) => v.cosa), ["copertina"]);
  // i recinti: la tilde non chiude un blocco aperto con gli apici, e «```js» dentro il blocco non lo chiude
  assert.deepEqual(leggi("```\n~~~\n🤝 CHIEDO A: @scrittore · copertina\n```\n🤝 CHIEDO A: @lettore · refusi").valide.map((v) => v.senior), ["lettore"]);
  assert.deepEqual(leggi("```\n```js\n🤝 CHIEDO A: @scrittore · copertina\n```\n🤝 CHIEDO A: @lettore · refusi").valide.map((v) => v.senior), ["lettore"]);
  // fuori dalla chiusura, la @ staccata in testa e fuori forma ha il suo avviso
  const staccata = leggi("🤝 CHIEDO A: @lettore · il claim\n\n**Dettagli tecnici**\n@ scrittore controlla il margine");
  assert.deepEqual(staccata.scartate.map((x) => x.riga), ["@ scrittore controlla il margine"], JSON.stringify(staccata));
});

await prova("il freno ferma i lanci veri in ogni forma e lascia passare la parola citata", () => {
  const ferma = [
    "FOO=1 BAR=2 claude --print x", 'bash -c "claude -p ciao"', "sh -lc 'node cervello/colleghi.mjs capo qa x'", "echo $(claude -p ciao)",
    "x=`claude -p ciao`", "/usr/local/bin/claude --agent qa -p x", "npx @anthropic-ai/claude-code -p x", "timeout 60 claude -p x",
    "nohup node ./cervello/colleghi.mjs capo qa x &", "cat <<EOF > f\nciao\nEOF\nclaude -p x", "(cd x; claude -p y)", "ls | xargs claude -p",
    'echo "$(claude -p ciao)"', "bash <<EOF\nclaude -p x\nEOF", "cat <<'EOF' | bash\nclaude -p x\nEOF", 'node "cervello/colleghi.mjs" capo qa x',
    'eval "claude -p x"', "cd cervello && node colleghi.mjs capo qa x", "sudo -E claude -p x", 'MYCITY_CAPO="" node cervello/colleghi.mjs capo qa x',
    // quarto collaudo: dentro un ciclo, una condizione, un gruppo; e i prefissi più rari
    "for i in 1 2; do claude --agent x -p y & done", "if true; then claude -p x; fi", "{ claude -p x; }", "! claude -p x",
    "if a; then :; else claude -p x; fi", "until false; do node cervello/colleghi.mjs capo qa x; done", "setsid claude -p x", "stdbuf -oL claude -p x",
    "ionice -c3 claude -p x", "chrt -i 0 claude -p x", "parallel -j2 claude -p ::: a b", "script -qc 'claude -p x' /dev/null", "claude -pr x",
    // quinto collaudo: le forme rare, e l'heredoc senza virgolette che esegue quello che ha fra $( ) e backtick
    "npx -y @anthropic-ai/claude-code@latest -p x", "env -u MYCITY_CAPO claude -p x", "/usr/bin/env claude -p x", "case $x in a) claude -p x;; esac",
    "timeout -k 5 600 claude -p x", "nice -10 claude -p x", "sudo -u nicola claude -p x", "watch claude -p x", "if claude -p x; then :; fi",
    "cat <<EOF\n`claude -p x`\nEOF", "cat <<EOF > f\n$(claude -p x)\nEOF",
    // sesto collaudo: l'opzione con valore di watch e di exec, e il nome del comando sostituito dalla shell
    "watch -n 60 claude -p x", "exec -a foo claude -p x", "$(which claude) -p x", "`which claude` -p x", "$(command -v claude) --agent tech",
    // settimo collaudo: il comando fra virgolette passato a un altro programma, i parenti di npx, «\claude», il nome fra virgolette
    '"$(which claude)" -p x', '"$(command -v claude)" --agent tech -p x', "watch -n 60 'claude -p x'", "watch --interval 60 claude -p x",
    "ionice -c 3 claude -p x", 'tmux new -d "claude -p x"', 'su -c "claude -p x"', "screen -dm claude -p x", "flock /tmp/l claude -p x",
    "bunx @anthropic-ai/claude-code -p x", "npm exec @anthropic-ai/claude-code -- -p x", String.raw`\claude -p x`, 'tmux send-keys "claude -p x" Enter',
    'screen -dmS lavoro "claude -p x"', 'flock -c "claude -p x" /tmp/l', "pnpm dlx @anthropic-ai/claude-code -p x", "sudo su -c 'claude -p x'",
    "tmux new -d claude -p x", "screen -S lavoro claude -p x", "tmux split-window claude -p x",
    // ottavo collaudo: flock con l'attesa (come in giro.sh), i prefissi rari, find -exec
    "flock -w 10 /tmp/l claude -p x", "flock --timeout 5 /tmp/l claude -p x", "doas claude -p x", "taskset -c 0 claude -p x",
    "runuser -u nicola claude -p x", String.raw`find . -name x -exec claude -p {} \;`, 'tmux send-keys -t lavoro "claude -p x" Enter',
    // nono collaudo: l'opzione col nome attaccata alle altre, il testo mandato a screen
    "screen -dmS lavoro claude -p x", String.raw`screen -S lavoro -X stuff 'claude -p x\n'`, "tmux new -ds lavoro claude -p x",
    "flock -n /tmp/l -c 'claude -p x'", "flock /tmp/l \\\n  -c 'claude -p x'",
    // decimo collaudo: il testo fra $'…' mandato a screen, -r e -x, il nome corto di send-keys, setsid con le opzioni,
    // e il nome fra virgolette dentro il testo di bash -c
    String.raw`screen -S lavoro -X stuff $'claude -p x\n'`, String.raw`screen -r lavoro -X stuff 'claude -p x\n'`, String.raw`screen -x lavoro -X stuff 'claude -p x\n'`,
    "tmux send -t lavoro 'claude -p x' Enter", "setsid -f claude -p x", "tmux neww claude -p x", "bash -c $'claude -p x'", `bash -c '"claude" -p x'`,
    // undicesimo collaudo: gli altri nomi corti di tmux col testo fra virgolette, setsid con le opzioni davanti a screen
    "tmux splitw 'claude -p x'", "tmux respawnp -k 'claude -p x'", `tmux neww "claude -p x"`, `setsid -f screen -dmS lavoro "claude -p x"`,
  ];
  const passa = [
    'grep -n "colleghi.mjs capo" cervello/*.mjs', "echo claude && mkdir -p x", "git log --author claude -p",
    "cat <<'EOF' > nota.md\nPer lanciare: claude -p \"x\"\nnode cervello/colleghi.mjs capo qa x\nEOF", 'git commit -m "fix; claude -p ora va"',
    'rg "claude --agent" .claude', 'echo "claude -p" | wc -c', "cat <<EOF > x.md\nclaude -p\nEOF\necho fatto", "claude --version", String.raw`echo \; claude -p`,
    "node cervello/colleghi.mjs squadre", "ls ~/.claude -p", "for f in *.md; do echo $f; done", "if grep -q claude f; then echo si; fi", "do_thing claude -p",
    "cat <<'EOF' > f\n`claude -p x`\nEOF", "claude mcp list", "case $x in a) echo ok;; esac", "sudo -u x ls", 'grep -n "a)" f',
    "echo $(which claude)", "ls -l $(which claude)", "watch -n 60 ls", "exec -a foo bash", "$(which node) -p 1",
    "watch -n 5 'ls -la'", 'tmux new -d "htop"', "flock /tmp/l make", "npm exec prettier -- --check .", "screen -dm bash", 'su -c "ls" nicola',
    "echo watch 'claude -p x'", 'git commit -m "watch claude -p"', 'grep -n "claude -p" README.md', "tmux ls", 'echo "$(date)"', String.raw`\ls -la`,
    "cat <<'EOF' > n.md\nwatch 'claude -p x'\nEOF",
    // ottavo collaudo: le parole fra virgolette dopo un ; non sono il comando di screen, flock o watch; il segno di fine col trattino
    'screen -ls; grep -rn "claude -p" cervello/', 'flock -n /tmp/l.lock node cervello/giro.mjs && echo "claude -p finito"',
    'flock /tmp/l -c "npm test"; echo "claude -p"', 'flock /tmp/mycity.lock git commit -m "claude --agent: rimosso il flag vecchio"',
    'watch -n 5 pgrep -af "claude -p"', "cat > nota.md <<'FINE-NOTA'\nclaude -p x\nFINE-NOTA", String.raw`find . -name "*.md" -exec grep -l claude {} \;`,
    "taskset -c 0 make", "doas ls", "git log --exec x", 'flock /tmp/l make; grep -c "claude -p" log.txt', 'su - nicola; grep -c "claude -p" f',
    // nono collaudo: il -c di grep non è quello di flock, nemmeno sulla riga sotto; il testo di bash -c è codice ma la parola citata no
    'flock -n /tmp/giro.lock grep -c "claude -p" cervello/giro.sh', 'flock -n /tmp/l.lock node cervello/giro.mjs\ngrep -c "claude -p" cervello/giro.sh',
    `bash -c 'grep "claude -p" x'`, "screen -ls -c ~/.screenrc",
    // decimo collaudo: le stesse forme nuove, quando il testo è una parola citata o un altro programma
    `tmux send -t lavoro 'grep "claude -p" x' Enter`, "setsid -f node cervello/giro.mjs", "echo $'claude -p x'", "screen -r lavoro", "tmux neww -n log tail -f x",
  ];
  for (const c of ferma) assert.equal(C.lanciaUnCapo(c), true, `deve fermare: ${JSON.stringify(c)} → ${JSON.stringify(C.partiEseguite(c))}`);
  for (const c of passa) assert.equal(C.lanciaUnCapo(c), false, `deve passare: ${JSON.stringify(c)} → ${JSON.stringify(C.partiEseguite(c))}`);
  const ingresso = (command) => ({ session_id: "s", tool_name: "Bash", tool_input: { command } });
  assert.equal(C.decisioneFreno({ env: capoEnv(), ingresso: ingresso("git log --author claude -p"), prendiPosto: () => true, tettoRegistro: 5 }).nega, false);
  assert.equal(C.decisioneFreno({ env: capoEnv(), ingresso: ingresso('bash -c "claude -p x"'), prendiPosto: () => true, tettoRegistro: 5 }).nega, true);
});

// ── dentro un capo i controlli di sessione non toccano lo stato della madre (AR-1516) ──
//
// LA GUARDIA DELLE SCRITTURE. Fino al 12/12 queste prove fotografavano i file veri della madre
// (`_tmp_intento-turno.json`, `_tmp_stop-ancora.json`…), lanciavano il controllo e confrontavano la
// foto. Nel banco, però, una ventina di altre prove scrivono gli stessi file nello stesso momento:
// la foto a volte non tornava (rossa nella suite, verde da sola, cancello delle 03:20), e il
// «rimetti com'era» finale poteva cancellare il lavoro di una prova vicina. Adesso i file veri non
// si toccano mai: il controllo gira con un modulo caricato prima di lui che intercetta ogni
// scrittura sui file della madre, la registra e non la esegue. La prova pretende zero tentativi
// dentro un capo. Fuori da un capo l'intento e la consegna si scrivono, e la prova pretende di
// vederlo; la fine della sessione invece si riconosce dall'uscita 2 della sola lettura.
// Buchi dichiarati (collaudo delle 03:50): la guardia non vede `createWriteStream`, `fs.open`
// asincrono, i figli con l'ambiente ripulito né i comandi di shell. Oggi i quattro controlli
// scrivono solo con `writeFileSync`.
const GUARDIA_SRC = `
import fs from "node:fs";
import fsp from "node:fs/promises";
import { devNull } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { syncBuiltinESMExports } from "node:module";
const VIETATI = new Set(JSON.parse(process.env.MYCITY_PROVA_VIETATI || "[]"));
const FINTI = JSON.parse(process.env.MYCITY_PROVA_FINTI || "{}");
const LOG = process.env.MYCITY_PROVA_LOG;
const vero = { ...fs };
const verop = { ...fsp };
const assoluto = (p) => (typeof p === "string" ? resolve(p) : p instanceof URL ? fileURLToPath(p) : Buffer.isBuffer(p) ? resolve(p.toString()) : null);
const vietato = (p) => VIETATI.has(assoluto(p));
const segna = (op, p) => vero.appendFileSync(LOG, op + " " + assoluto(p) + "\\n");
for (const op of ["writeFileSync", "appendFileSync", "rmSync", "unlinkSync", "truncateSync"]) {
  fs[op] = (p, ...resto) => (vietato(p) ? segna(op, p) : vero[op](p, ...resto));
}
fs.copyFileSync = (a, b, ...resto) => (vietato(b) ? segna("copyFileSync", b) : vero.copyFileSync(a, b, ...resto));
fs.renameSync = (a, b) => (vietato(a) || vietato(b) ? segna("renameSync", vietato(b) ? b : a) : vero.renameSync(a, b));
fs.openSync = (p, flags = "r", ...resto) => {
  const scrive = typeof flags === "number" ? (flags & (fs.constants.O_WRONLY | fs.constants.O_RDWR)) !== 0 : /[wa+]/.test(flags);
  if (scrive && vietato(p)) { segna("openSync", p); return vero.openSync(devNull, flags, ...resto); }
  return vero.openSync(p, flags, ...resto);
};
for (const op of ["writeFile", "appendFile", "rm", "unlink"]) {
  fs[op] = (p, ...resto) => { if (!vietato(p)) return vero[op](p, ...resto); segna(op, p); const cb = resto.at(-1); if (typeof cb === "function") cb(null); };
  fsp[op] = (p, ...resto) => (vietato(p) ? Promise.resolve(segna(op, p)) : verop[op](p, ...resto));
}
fs.rename = (a, b, cb) => (vietato(a) || vietato(b) ? (segna("rename", vietato(b) ? b : a), cb(null)) : vero.rename(a, b, cb));
fsp.rename = (a, b) => (vietato(a) || vietato(b) ? Promise.resolve(segna("rename", vietato(b) ? b : a)) : verop.rename(a, b));
fs.readFileSync = (p, ...resto) => {
  const finto = FINTI[assoluto(p)];
  if (finto === undefined) return vero.readFileSync(p, ...resto);
  const codifica = typeof resto[0] === "string" ? resto[0] : resto[0]?.encoding;
  return codifica ? finto : Buffer.from(finto);
};
fs.existsSync = (p) => (FINTI[assoluto(p)] !== undefined ? true : vero.existsSync(p));
syncBuiltinESMExports();
`;
const CARTELLA_GUARDIA = mkdtempSync(join(tmpdir(), "guardia-scritture-"));
writeFileSync(join(CARTELLA_GUARDIA, "guardia.mjs"), GUARDIA_SRC);
process.on("exit", () => rmSync(CARTELLA_GUARDIA, { recursive: true, force: true }));
let corseSottoGuardia = 0;
/** Lancia un controllo con la guardia: torna l'esito e i tentativi di scrittura sui file vietati (che non sono avvenuti). */
function sottoGuardia(script, argomenti, { env, vietati, finti = {}, input } = {}) {
  const log = join(CARTELLA_GUARDIA, `tentativi-${++corseSottoGuardia}.txt`);
  writeFileSync(log, "");
  const r = spawnSync(process.execPath, [join(REPO, script), ...argomenti], {
    cwd: REPO, encoding: "utf8", input, timeout: 60_000,
    env: {
      ...env,
      NODE_OPTIONS: `${env.NODE_OPTIONS ?? ""} --import=${pathToFileURL(join(CARTELLA_GUARDIA, "guardia.mjs")).href}`.trim(),
      MYCITY_PROVA_VIETATI: JSON.stringify(vietati.map((v) => join(REPO, v))),
      MYCITY_PROVA_FINTI: JSON.stringify(Object.fromEntries(Object.entries(finti).map(([k, v]) => [join(REPO, k), v]))),
      MYCITY_PROVA_LOG: log,
    },
  });
  return { ...r, tentativi: readFileSync(log, "utf8").split("\n").filter(Boolean) };
}
const dentroCapo = { ...ENV, MYCITY_CAPO: "designer" };
const fuoriCapo = { ...ENV };
delete fuoriCapo.MYCITY_CAPO;

await prova("dentro un capo l'intento del turno e l'ancora della madre restano com'erano (misurato l'11/12: la corsa delle 17:16 li sovrascriveva)", () => {
  // Anche il registro del ricontrollo: lo scrive il cancello di stop, e una mutazione lanciata sul posto lo scriverebbe davvero.
  const vietati = ["cervello/_tmp_intento-turno.json", "cervello/_tmp_stop-ancora.json", "cervello/_tmp_collaudo.json"];
  const input = JSON.stringify({ prompt: "Sei @designer e per questo lavoro sei il CAPO REPARTO" });
  const r = sottoGuardia("cervello/intento-turno.mjs", ["--hook"], { env: dentroCapo, vietati, input });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.tentativi, [], "dentro un capo l'intento del turno ha provato a scrivere i file della madre");
  const s = sottoGuardia("cervello/cancello-stop.mjs", ["--hook"], { env: dentroCapo, vietati, input: "{}" });
  assert.equal(s.status, 0, `il controllo di fine lavoro non deve fermare il capo: ${s.stdout}${s.stderr}`);
  assert.equal(s.stdout.trim(), "", "e non gli chiede niente");
  assert.deepEqual(s.tentativi, [], "dentro un capo il cancello di stop ha provato a scrivere i file della madre");
  const fuori = sottoGuardia("cervello/intento-turno.mjs", ["--hook"], { env: fuoriCapo, vietati, input });
  assert.ok(fuori.tentativi.some((t) => t.endsWith("cervello/_tmp_intento-turno.json")), `fuori da un capo l'intento si scrive: la prova sa diventare rossa (${fuori.tentativi.join(" · ")}${fuori.stderr})`);
});

await prova("dentro un capo la fine della sessione non archivia il battito della madre (lo conterebbe due volte)", () => {
  // Il battito è finto (dato dalla guardia), così la prova non dipende da quello vero né lo crea.
  const opzioni = { vietati: ["cervello/_tmp_sorvegliante-battito.json", "MyCity-Vault/90-Memoria-AI/auto-coscienza/sorvegliante-storico.json"], finti: { "cervello/_tmp_sorvegliante-battito.json": JSON.stringify({ viste: {}, scatto: 0 }) } };
  // In sola lettura la memoria vera non si scrive: se il capo provasse ad archiviare uscirebbe 2 («non ho archiviato»).
  const r = sottoGuardia("cervello/memoria-guardia.mjs", ["--chiudi", "--hook"], { ...opzioni, env: { ...dentroCapo, MYCITY_MEMORIA_SOLA_LETTURA: "1" } });
  assert.equal(r.status, 0, `ha provato ad archiviare: ${r.stderr}`);
  assert.deepEqual(r.tentativi, []);
  const fuori = sottoGuardia("cervello/memoria-guardia.mjs", ["--chiudi", "--hook"], { ...opzioni, env: { ...fuoriCapo, MYCITY_MEMORIA_SOLA_LETTURA: "1" } });
  assert.equal(fuori.status, 2, `fuori da un capo invece archivia (e la sola lettura lo ferma): la prova sa diventare rossa ${fuori.stderr}`);
});

await prova("dentro un capo la compressione del contesto non riscrive la consegna della madre", () => {
  const vietati = ["cervello/_tmp_consegna-contesto.json"];
  const r = sottoGuardia("cervello/memoria-guardia.mjs", ["--consegna", "--hook"], { env: dentroCapo, vietati });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.tentativi, [], "il capo ha provato a riscrivere la consegna della madre");
  const fuori = sottoGuardia("cervello/memoria-guardia.mjs", ["--consegna", "--hook"], { env: fuoriCapo, vietati });
  assert.ok(fuori.tentativi.some((t) => t.endsWith("cervello/_tmp_consegna-contesto.json")), `fuori da un capo la scrive: la prova sa diventare rossa (${fuori.tentativi.join(" · ")})`);
});

// ── un capo alla volta (Nicola, 11/12 19:55: «vedi tu») ─────────────────────────
await prova("il posto del capo: libero si prende, occupato da un capo vivo no, lasciato da un capo morto si riprende", () => {
  const file = join(sabbiera, "posto-1.json");
  assert.equal(C.prendiIlPostoDelCapo(file, "designer", { vivo: () => true }).preso, true);
  const secondo = C.prendiIlPostoDelCapo(file, "vendite", { vivo: () => true });
  assert.equal(secondo.preso, false, "un secondo capo non parte mentre il primo lavora");
  assert.equal(secondo.chi.senior, "designer", "e sa chi sta lavorando");
  assert.equal(C.prendiIlPostoDelCapo(file, "vendite", { vivo: () => false }).preso, true, "il capo di prima è morto: il posto si riprende");
  C.liberaIlPostoDelCapo(file);
  assert.equal(C.prendiIlPostoDelCapo(file, "qa", { vivo: () => true }).preso, true, "liberato, si riprende");
  writeFileSync(file, "{rotto");
  assert.equal(C.prendiIlPostoDelCapo(file, "seo", { vivo: () => true }).preso, false, "illeggibile da poco: nel dubbio è occupato");
  assert.equal(C.prendiIlPostoDelCapo(file, "seo", { vivo: () => true, ora: () => Date.now() + 120_000 }).preso, true, "illeggibile da più di un minuto: è un posto lasciato");
  writeFileSync(file, JSON.stringify({ pid: process.pid + 1, senior: "altro", da: "ora" }));
  C.liberaIlPostoDelCapo(file);
  assert.equal(JSON.parse(readFileSync(file, "utf8")).senior, "altro", "liberare toglie solo il proprio posto, mai quello di un altro capo");
});

await prova("un processo finito e non raccolto (zombie) conta come finito: non tiene il posto per sempre", async () => {
  // «sleep 0» finisce subito; il suo padre diventa «sleep 30», che non raccoglie i figli: resta uno zombie.
  // Si aspetta lo stato vero, non un tempo fisso (ottavo collaudo: sotto carico 400 ms non bastavano sempre).
  const p = spawn("sh", ["-c", "sleep 0 & echo $!; exec sleep 30"], { stdio: ["ignore", "pipe", "ignore"] });
  const chiuso = new Promise((ok) => p.on("close", ok));
  const pid = await new Promise((ok) => p.stdout.once("data", (d) => ok(Number(String(d).trim()))));
  const stato = () => { try { return /^State:\s*(\S)/m.exec(readFileSync(`/proc/${pid}/status`, "utf8"))?.[1] ?? ""; } catch { return ""; } };
  for (let t = 0; t < 200 && existsSync("/proc/self") && stato() !== "Z"; t++) await new Promise((ok) => setTimeout(ok, 50));
  const statoVero = stato();
  if (statoVero) assert.equal(statoVero, "Z", "la prova deve avere davanti uno zombie vero");
  assert.equal(C.processoVivo(pid), false, "uno zombie non è vivo");
  assert.equal(C.processoVivo(process.pid), true);
  p.kill("SIGKILL");
  await chiuso;
});

await prova("un capo orfano tiene il posto: il lanciatore è morto ma la sessione del capo lavora ancora", () => {
  const file = join(sabbiera, "posto-orfano.json");
  writeFileSync(file, JSON.stringify({ pid: process.pid, senior: "designer", da: "ora" }));
  C.segnaIlCapoSulPosto(file, 424242);
  assert.equal(JSON.parse(readFileSync(file, "utf8")).figlio, 424242);
  const vivoSoloIlFiglio = (pid) => pid === 424242;
  assert.equal(C.prendiIlPostoDelCapo(file, "vendite", { vivo: vivoSoloIlFiglio }).preso, false, "il capo orfano lavora ancora: un secondo capo non parte");
  assert.equal(C.prendiIlPostoDelCapo(file, "vendite", { vivo: () => false }).preso, true, "morti tutti e due: il posto si riprende");
  writeFileSync(file, JSON.stringify({ pid: process.pid + 1, senior: "altro", da: "ora" }));
  C.segnaIlCapoSulPosto(file, 99);
  assert.equal(JSON.parse(readFileSync(file, "utf8")).figlio, undefined, "sul posto di un altro capo non si scrive");
});

await prova("dentro un capo il banco delle prove le lancia come fuori: niente rossi finti dai controlli di sessione", () => {
  const D = mkdtempSync(join(sabbiera, "banco-"));
  writeFileSync(join(D, "ambiente.test.mjs"), 'import { test } from "node:test";\nimport assert from "node:assert/strict";\ntest("niente segni del capo", () => { for (const k of ["MYCITY_CAPO", "MYCITY_CORSA", "MYCITY_TETTO_COLLEGHI"]) assert.equal(process.env[k], undefined, k); });\n');
  const r = spawnSync(process.execPath, [join(REPO, "cervello/test-cervello.mjs")], { cwd: REPO, env: { ...dentroCapo, MYCITY_CORSA: "c", MYCITY_TETTO_COLLEGHI: "8", TEST_CERVELLO_DIR: D }, encoding: "utf8", timeout: 240_000 });
  assert.equal(r.status, 0, `il banco passa i segni del capo alle prove:\n${r.stdout.slice(-600)}`);
});

await prova("la chiave dello sgombero: fresca ferma gli altri e lo dice, vecchia si mette da parte; i nomi messi da parte non si sovrascrivono", () => {
  const dir = mkdtempSync(join(sabbiera, "chiave-"));
  const file = join(dir, "capo-al-lavoro.json");
  const morto = JSON.stringify({ pid: 999_999_9, senior: "morto", da: "ieri" });
  writeFileSync(file, morto);
  writeFileSync(`${file}.sgombero`, "un altro");
  const fresca = C.prendiIlPostoDelCapo(file, "vendite", { vivo: () => false });
  assert.deepEqual([fresca.preso, fresca.sgomberando], [false, true], "mentre un altro sgombera, nessuno tocca il posto");
  assert.equal(readFileSync(file, "utf8"), morto, "il posto lasciato è ancora lì: lo sgombera chi ha la chiave");
  utimesSync(`${file}.sgombero`, new Date(Date.now() - 60_000), new Date(Date.now() - 60_000));
  assert.equal(C.prendiIlPostoDelCapo(file, "vendite", { vivo: () => false }).preso, true, "la chiave di uno morto a metà scade");
  assert.equal(readdirSync(dir).filter((x) => x.startsWith("capo-al-lavoro.json.sgombero.lasciato")).length, 1, "la chiave vecchia è messa da parte, non cancellata");
  rmSync(file);
  for (let k = 0; k < 2; k++) { writeFileSync(file, morto); assert.equal(C.prendiIlPostoDelCapo(file, "qa", { vivo: () => false, ora: () => 1_000 }).preso, true); rmSync(file); }
  assert.equal(readdirSync(dir).filter((x) => x.startsWith("capo-al-lavoro.json.lasciato")).length, 3, "tre posti messi da parte, anche nello stesso millisecondo");
});

await prova("dal vero: il lanciatore fermato ferma anche il capo e libera il posto; il posto ricorda il capo lanciato", async () => {
  const finto = mkdtempSync(join(sabbiera, "finto-"));
  const pidFinto = join(finto, "pid");
  writeFileSync(join(finto, "claude"), `#!/bin/sh\necho $$ > "${pidFinto}"\nexec sleep 30\n`, { mode: 0o755 });
  const tmp = mkdtempSync(join(sabbiera, "tmp-"));
  const env = { ...ENV, PATH: `${finto}:${ENV.PATH}`, TMPDIR: tmp, COERENZA_FATTI_REGISTRO: registroFinto("fino a 3 colleghi per lavoro") };
  for (const k of ["MYCITY_CAPO", "MYCITY_CORSA", "MYCITY_TETTO_COLLEGHI"]) delete env[k];
  const lanciatore = spawn(process.execPath, [SCRIPT, "capo", "designer", "una locandina"], { env, stdio: "ignore" });
  const posto = join(tmp, "mycity-capo", "capo-al-lavoro.json");
  const leggiPosto = () => { try { return JSON.parse(readFileSync(posto, "utf8")); } catch { return null; } };
  for (let t = 0; t < 300 && !(leggiPosto()?.figlio); t++) await new Promise((ok) => setTimeout(ok, 100));
  const figlio = leggiPosto()?.figlio;
  try {
    assert.equal(figlio, Number(readFileSync(pidFinto, "utf8").trim()), "il posto ricorda la sessione del capo");
    assert.ok(readdirSync(join(tmp, "mycity-capo")).some((x) => /^impostazioni-freno-[0-9a-f]{10}\.json$/.test(x)), "le impostazioni del freno hanno il nome della copia del repo");
    const chiuso = new Promise((ok) => lanciatore.on("close", ok));
    lanciatore.kill("SIGTERM");
    await chiuso;
    // si aspetta l'evento, non un tempo fisso: sotto carico il capo fermato può metterci più di 300 ms
    for (let t = 0; t < 100 && (leggiPosto() !== null || C.processoVivo(figlio)); t++) await new Promise((ok) => setTimeout(ok, 100));
    assert.equal(leggiPosto(), null, "il lanciatore fermato libera il posto");
    assert.equal(C.processoVivo(figlio), false, "il capo lanciato è stato fermato con lui (finito, anche se nessuno l'ha raccolto)");
  } finally { try { process.kill(figlio, "SIGKILL"); } catch { /* già fermo */ } try { lanciatore.kill("SIGKILL"); } catch { /* già fermo */ } }
});

await prova("il lanciatore fermato nell'attimo in cui fa partire il capo ferma il capo e libera il posto, con ogni segnale (nono e decimo collaudo)", async () => {
  // Su una copia del lanciatore l'attimo subito dopo spawn() dura 500 ms. Se i gestori del «fermati» si montano dopo
  // (dopo spawn, dopo il posto, all'evento «spawn», al giro dopo), il segnale uccide il lanciatore lì in mezzo e il capo
  // resta acceso da solo. Si prova con SIGTERM (il Bash che scade) e SIGINT (Ctrl-C): la finestra chiusa, SIGHUP, è
  // gestita dalla stessa riga.
  const sorgente = readFileSync(SCRIPT, "utf8");
  const dopo = /\n( *)p = spawn\(cmd, argv,[^\n]*\n/.exec(sorgente);
  assert.ok(dopo, "non trovo la riga di spawn(): riscrivi il punto della pausa");
  const copia = join(dirname(SCRIPT), `_tmp_colleghi-finestra-${process.pid}.mjs`);
  writeFileSync(copia, sorgente.replace(dopo[0], `${dopo[0]}${dopo[1]}Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);\n`));
  try {
    for (const segnale of ["SIGTERM", "SIGINT", "SIGHUP"]) {
      const finto = mkdtempSync(join(sabbiera, "finto-"));
      const tmp = mkdtempSync(join(sabbiera, "tmp-"));
      const nato = join(tmp, "figlio");
      // il capo finto dice il suo pid appena nato: il segnale arriva mentre il lanciatore è nella pausa dopo spawn()
      writeFileSync(join(finto, "claude"), `#!/bin/sh\necho $$ > "${nato}"\nexec sleep 30\n`, { mode: 0o755 });
      const env = { ...ENV, PATH: `${finto}:${ENV.PATH}`, TMPDIR: tmp, COERENZA_FATTI_REGISTRO: registroFinto("fino a 3 colleghi per lavoro") };
      for (const k of ["MYCITY_CAPO", "MYCITY_CORSA", "MYCITY_TETTO_COLLEGHI"]) delete env[k];
      const posto = join(tmp, "mycity-capo", "capo-al-lavoro.json");
      const leggiPosto = () => { try { return JSON.parse(readFileSync(posto, "utf8")); } catch { return null; } };
      const lanciatore = spawn(process.execPath, [copia, "capo", "designer", "una locandina"], { env, stdio: "ignore" });
      const chiuso = new Promise((ok) => lanciatore.on("close", ok));
      let figlio = null;
      try {
        for (let t = 0; t < 3000 && !(figlio = Number(readFileSync(nato, { encoding: "utf8", flag: "a+" }).trim()) || null); t++) await new Promise((ok) => setTimeout(ok, 5));
        assert.ok(figlio, `${segnale}: il capo non è mai partito`);
        lanciatore.kill(segnale);
        // Ctrl-C esce con 130, gli altri con 143: chi lo ha lanciato sa perché si è fermato
        assert.equal(await chiuso, segnale === "SIGINT" ? 130 : 143, `${segnale}: codice di uscita`);
        for (let t = 0; t < 100 && (leggiPosto() !== null || C.processoVivo(figlio)); t++) await new Promise((ok) => setTimeout(ok, 100));
        assert.equal(C.processoVivo(figlio), false, `${segnale}: il capo è rimasto acceso da solo`);
        assert.equal(leggiPosto(), null, `${segnale}: il lanciatore fermato in quell'attimo non ha liberato il posto`);
      } finally {
        try { if (figlio) process.kill(figlio, "SIGKILL"); } catch { /* già fermo */ }
        try { lanciatore.kill("SIGKILL"); } catch { /* già fermo */ }
      }
    }
  } finally { rmSync(copia, { force: true }); }
});

await prova("due capi che vedono lo stesso posto lasciato: ne parte uno solo, e il posto vecchio è messo da parte, non cancellato", () => {
  const dir = mkdtempSync(join(sabbiera, "gara-"));
  const file = join(dir, "capo-al-lavoro.json");
  writeFileSync(file, JSON.stringify({ pid: 999_999_9, senior: "morto", da: "ieri" }));
  let a = null;
  // B legge il posto morto; mentre decide, A arriva, lo sgombera e prende il suo. Poi B prova a sgomberare.
  const b = C.prendiIlPostoDelCapo(file, "vendite", { vivo: (pid) => { if (pid === 999_999_9 && !a) a = C.prendiIlPostoDelCapo(file, "designer"); return pid !== 999_999_9; } });
  assert.equal(a.preso, true);
  assert.equal(b.preso, false, `B ha spostato il posto vivo di A: ${JSON.stringify(b)}`);
  assert.equal(JSON.parse(readFileSync(file, "utf8")).senior, "designer");
  const daParte = readdirSync(dir).filter((x) => x.includes("lasciato"));
  assert.equal(daParte.length, 1, JSON.stringify(daParte));
  assert.equal(JSON.parse(readFileSync(join(dir, daParte[0]), "utf8")).senior, "morto");
});

// La gara dei sei capi: nessuno esce prima che tutti e sei abbiano risposto, così il vincitore tiene il posto per
// tutta la gara (ottavo collaudo: con 1,5 secondi fissi, sotto carico un capo partito tardi trovava il posto lasciato).
const gara = (codice) => new Promise((fatto) => {
  const esiti = [];
  const processi = Array.from({ length: 6 }, () => spawn(process.execPath, ["--input-type=module", "-e", codice], { env: ENV, stdio: ["pipe", "pipe", "ignore"] }));
  const risposto = (out) => { esiti.push(out.trim()); if (esiti.length === processi.length) for (const q of processi) q.stdin.end(); };
  let chiusi = 0;
  for (const p of processi) {
    let out = "";
    let detto = false;
    p.stdout.on("data", (d) => { out += d; if (!detto && out.includes("\n")) { detto = true; risposto(out); } });
    p.on("close", () => { if (!detto) { detto = true; risposto(out); } if (++chiusi === processi.length) fatto(esiti); });
  }
});

await prova("dal vero: sei capi che partono nello stesso istante, ne prende il posto uno solo", async () => {
  const file = join(sabbiera, "posto-gara.json");
  const codice = `const C = await import(${JSON.stringify(SCRIPT)}); const r = C.prendiIlPostoDelCapo(${JSON.stringify(file)}, "s" + process.pid); console.log(r.preso ? "PRESO" : "NO"); process.stdin.resume(); process.stdin.on("end", () => process.exit(0));`;
  const esiti = await gara(codice);
  assert.equal(esiti.filter((e) => e === "PRESO").length, 1, JSON.stringify(esiti));
});

await prova("dal vero: sei capi che trovano un posto lasciato da un capo morto, ne riparte uno solo", async () => {
  const morto = spawnSync(process.execPath, ["-e", "console.log(process.pid)"], { encoding: "utf8" }).stdout.trim();
  for (let giro = 0; giro < 5; giro++) {
    const file = join(sabbiera, `posto-lasciato-${giro}.json`);
    writeFileSync(file, JSON.stringify({ pid: Number(morto), senior: "morto", da: "ieri" }));
    const codice = `const C = await import(${JSON.stringify(SCRIPT)}); const r = C.prendiIlPostoDelCapo(${JSON.stringify(file)}, "s" + process.pid); console.log(r.preso ? "PRESO" : "NO"); process.stdin.resume(); process.stdin.on("end", () => process.exit(0));`;
    const esiti = await gara(codice);
    assert.equal(esiti.filter((e) => e === "PRESO").length, 1, `giro ${giro}: ${JSON.stringify(esiti)}`);
  }
});

// ── il conto ────────────────────────────────────────────────────────────────
rmSync(sabbiera, { recursive: true, force: true });
for (const c of casi) console.log(`  ${c.ok ? "✓" : "✗"} ${c.nome}${c.ok ? "" : ` → ${c.err}`}`);
const rossi = casi.filter((c) => !c.ok).length;
console.log(`\n# pass ${casi.length - rossi}\n# fail ${rossi}`);
process.exit(rossi ? 1 : 0);
