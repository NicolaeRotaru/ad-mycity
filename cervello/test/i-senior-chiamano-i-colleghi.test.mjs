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
import { mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
  assert.deepEqual(r.valide.map((v) => v.senior), ["lettore", "scrittore", "libero", "largo"], JSON.stringify(r));
  assert.equal(r.valide[0].consegna, "da restituire a questa chat.");
  assert.equal(r.valide[3].consegna, "consegne/n.md", "il trattino lungo separa come il punto");
  assert.equal(r.scartate.length, 2, JSON.stringify(r.scartate));
  assert.ok(r.scartate.some((s) => /citazione/.test(s.motivo)));
  assert.ok(r.scartate.some((s) => /non so leggere/.test(s.motivo)), "una forma storta è scartata col motivo, non persa");
});

await prova("«CHIEDO A:» con i colleghi in elenco sotto si legge tutto; vuota e senza elenco è scartata; la prosa non conta", () => {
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
  assert.deepEqual(r.valide.map((v) => v.senior), ["lettore", "scrittore", "libero"], JSON.stringify(r));
  assert.equal(r.scartate.length, 1, JSON.stringify(r.scartate));
  assert.match(r.scartate[0].motivo, /senza nessuno dopo e senza elenco sotto/);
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

await prova("le quattro forme che il terzo collaudo perdeva in silenzio: due sono richieste, le altre sono scarti col motivo", () => {
  const a = leggi("  🤝 CHIEDO A: @lettore · la grafica · creativi/a.png\n               @scrittore · il testo · consegne/b.md\n  🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(a.valide.map((v) => v.senior), ["lettore", "scrittore"], `A: ${JSON.stringify(a)}`);
  const b = leggi("🤝 CHIEDO A: @lettore · la grafica · creativi/a.png\n- @scrittore · il testo · consegne/b.md");
  assert.deepEqual(b.valide.map((v) => v.senior), ["lettore", "scrittore"], `B: ${JSON.stringify(b)}`);
  const c = leggi("🤝 CHIEDO A: @lettore · @scrittore · grafica e testo · consegne/x.md");
  assert.deepEqual(c.valide.map((v) => v.senior), ["scrittore"], `C: ${JSON.stringify(c)}`);
  assert.ok(nominatiNelloScarto(c).has("lettore"), `C: @lettore non deve sparire: ${JSON.stringify(c.scartate)}`);
  const d = leggi("🤝 CHIEDO A: @lettore · grafica · x.md · @scrittore · testo · y.md");
  assert.deepEqual(d.valide.map((v) => v.senior), ["lettore", "scrittore"], `D: ${JSON.stringify(d)}`);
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

await prova("il lettore legge l'elenco largo, il punto dopo il nome e il trattino dopo «CHIEDO A»; il nome senza @ è un avviso", () => {
  const largo = leggi("🤝 CHIEDO A:\n\n- @lettore · grafica · x.md\n\n- @scrittore · testo · y.md\n\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual(largo.valide.map((v) => v.senior), ["lettore", "scrittore"], JSON.stringify(largo));
  const senzaAt = leggi("🤝 CHIEDO A: @lettore · grafica · x.md\n- scrittore · testo · y.md");
  assert.deepEqual(senzaAt.valide.map((v) => v.senior), ["lettore"], "si legge solo la forma del modello, col @");
  assert.match(senzaAt.scartate.map((x) => x.motivo).join(" "), /«scrittore» senza @/, "il nome senza @ non si perde: è un avviso");
  assert.deepEqual(leggi("🤝 CHIEDO A: @lettore. · grafica · x.md").valide.map((v) => v.senior), ["lettore"]);
  assert.deepEqual(leggi("🤝 CHIEDO A — @lettore — grafica — x.md").valide.map((v) => v.senior), ["lettore"]);
  assert.deepEqual(leggi("🤝\uFE0F CHIEDO A: @lettore · grafica · x.md").valide.map((v) => v.senior), ["lettore"]);
});

await prova("la rete regge su 3000 richieste scritte a caso: nessun collega perso in silenzio, nessuna sveglia senza la forma del modello, niente sveglie dopo la fine della richiesta", () => {
  let seme = 7;
  const caso = () => { seme = (seme * 1103515245 + 12345) % 2147483648; return seme / 2147483648; };
  const pick = (a) => a[Math.floor(caso() * a.length)];
  const nomi = ["lettore", "scrittore", "libero", "capo", "inventato"];
  const pezzo = () => pick(["@" + pick(nomi), pick(nomi), "_@" + pick(nomi) + "_", "**@" + pick(nomi) + "**", "·", " · ", " — ", " - ", ":", ";", ",", "grafica", "testo e logo", "x.md", "nessuno", "(nessuno)", "—", "**", ".", ")", "(", "#Piacenza", "⏳", "✅"]);
  const quasi = () => { const n = pick(nomi), c = pick(["grafica", "il claim", "testo e logo"]); return pick([`@${n} · ${c} · x.md`, `@${n} · ${c}`, `${n} · ${c}`, `@${n}: ${c}`, `@${n} — ${c}`, `@${n} - ${c}`, `**@${n}** · ${c}`, `_@${n}_ · ${c}`, `@${n}, ${c}`, `${n}: ${c}`, `@${n}. · ${c}`, `@${n}) — ${c}`, `@${n}`, `@${n} ${c}`, `${n} — ${c}`]); };
  const riga = () => caso() < 0.45 ? quasi() + (caso() < 0.3 ? pick([" ; ", ", ", " · "]) + quasi() : "") : Array.from({ length: 1 + Math.floor(caso() * 6) }, pezzo).join(" ");
  const teste = ["🤝 CHIEDO A:", "  🤝 CHIEDO A:", "🤝 **CHIEDO A:**", "- 🤝 CHIEDO A:", "1. 🤝 CHIEDO A:", "🤝 CHIEDO A —", "CHIEDO A:", "🤝 chiedo a:", "> 🤝 CHIEDO A:", "🤝 Collaborazione:", "| 🤝 CHIEDO A |"];
  const inMezzo = ["   #Piacenza #NataleAPiacenza", "  ⏳ entro venerdì", "⏳ entro venerdì", "  ✅ già approvato da Nicola", "✅ FATTO: bozza", "**Dettagli tecnici**", "## Note", "Già consultati:", "Se avanza tempo:", "---", "   Serve prima di stampare.", "🙋 SERVE DA NICOLA: niente", "SERVE DA NICOLA: niente", "  - Prenotazioni: 12", "   Lettore: le ho già"];
  const NOME = /(?<![\w@.\/-])@([a-z0-9][a-z0-9-]*[a-z0-9])\b/gi;
  const comincia = (l) => /^\s*(?:>\s*)?(?:(?:[-*+•]|\d+[.)])\s+)?(?:[✅📈🧠⏳🔎🙋🤝]️?\s*)?(?:\*\*|_)?@([a-z0-9][a-z0-9-]*[a-z0-9])(?![a-z0-9-])/iu.exec(l);
  let sveglie = 0, tagli = 0;
  for (let n = 0; n < 3000; n++) {
    const righe = [`${pick(teste)} ${caso() < 0.3 ? "" : riga()}`];
    for (let j = Math.floor(caso() * 9); j > 0; j--) {
      const x = caso();
      righe.push(x < 0.2 ? "" : x < 0.35 ? pick(inMezzo) : `${pick(["- ", "* ", "• ", "1. ", "2) ", "   ", "", "  - "])}${riga()}`);
    }
    const testo = righe.join("\n");
    const r = leggi(testo);
    sveglie += r.valide.length;
    const coperti = new Set([...r.valide.map((v) => v.senior), ...r.scartate.flatMap((x) => [...`${x.riga} ${x.motivo}`.matchAll(/@?([a-z0-9][a-z0-9-]*[a-z0-9])/gi)].map((m) => m[1].toLowerCase()))]);
    const deve = (x, l) => { if (parcoFinto.has(x) && x !== "capo") assert.ok(coperti.has(x), `① @${x} perso in silenzio in: ${JSON.stringify(testo)} (riga ${JSON.stringify(l)})`); };
    for (const l of righe.slice(1)) { const m = comincia(l); if (m) deve(m[1].toLowerCase(), l); }
    // il blocco stretto finisce dove la richiesta dichiara di finire: riga vuota, riga in mezzo, o una riga al margine
    // che apre con un segno della chiusura, un titolo «# », «---», un titolo tutto in grassetto, un'etichetta maiuscola
    const marg = (l) => /^[ \t]*/.exec(l)[0].length;
    const testaDi = (l) => l.replace(/\*\*|__/g, "").replace(/^\s*(?:>\s*)?(?:(?:[-*+•]|\d+[.)])\s+)?/, "").trim();
    const chiude = (l) => marg(l) <= marg(righe[0]) && (/^(?:✅|📈|🧠|⏳|🔎|🙋)(?![\uFE0F\s]*@)/u.test(testaDi(l)) || /^#{1,6}\s/.test(l.trim()) || /^(?:-{3,}|\*{3,}|_{3,})$/.test(l.trim()) || /^\*\*[^*]+\*\*:?$/.test(l.trim()) || /^(?:FATTO|KPI|IMPARATO|ACCODATO|TROVATO|SERVE DA NICOLA)\b/.test(testaDi(l)));
    for (const l of righe) {
      if (!l.trim() || (l !== righe[0] && (inMezzo.includes(l) || chiude(l)))) break;
      for (const m of l.replace(/\*\*|_/g, "").matchAll(NOME)) deve(m[1].toLowerCase(), l);
    }
    // ⑤ quello che sta dopo la fine dichiarata della richiesta non sveglia nessuno: tagliato, le sveglie sono le stesse
    const fineDichiarata = righe.findIndex((l, k) => k > 0 && (chiude(l) || ["✅ FATTO: bozza", "**Dettagli tecnici**", "## Note", "---", "🙋 SERVE DA NICOLA: niente", "SERVE DA NICOLA: niente", "⏳ entro venerdì"].includes(l)));
    if (fineDichiarata > 0) {
      const tagliato = leggi(righe.slice(0, fineDichiarata).join("\n"));
      assert.deepEqual(r.valide.map((v) => v.senior), tagliato.valide.map((v) => v.senior), `⑤ una riga dopo la fine ha svegliato qualcuno in: ${JSON.stringify(testo)}`);
      tagli++;
    }
    // ③ chi si sveglia ha la forma del modello scritta nel testo, col @
    const pulito = testo.replace(/\*\*|__/g, "").replace(/_/g, "");
    for (const v of r.valide) assert.ok(new RegExp(`@${v.senior}(?![a-z0-9-])[.,;!?)\\]]*\\s*(?:·|[—–](?=\\s))`, "i").test(pulito), `③ @${v.senior} svegliato senza la forma del modello in: ${JSON.stringify(testo)}`);
    // ④ «nessuno» sulla riga della richiesta non sveglia nessuno
    const capo = /CHIEDO\s+A\s*(?::|\s[—–])\s*(.*)$/i.exec(righe[0].replace(/\*\*/g, ""));
    if (capo && /^[(«]?\s*nessun/i.test(capo[1].trim())) assert.deepEqual(r.valide, [], `④ «nessuno» ha svegliato qualcuno in: ${JSON.stringify(testo)}`);
  }
  // il verde deve aver guardato qualcosa: le sveglie e i tagli controllati non sono zero
  assert.ok(sveglie > 300 && tagli > 300, `il fuzz ha guardato troppo poco: ${sveglie} sveglie, ${tagli} tagli`);
});

await prova("quinto collaudo: un dettaglio rientrato sotto una voce (#hashtag, ⏳ scadenza, ✅) non chiude la richiesta", () => {
  const forme = {
    hashtag: "✅ FATTO: piano del reel\n🤝 CHIEDO A:\n1. @lettore · scrivi la didascalia · consegne/social/didascalia.md\n   #Piacenza #NataleAPiacenza\n2. @scrittore · copertina 1080x1350 · creativi/copertina.png\n🙋 SERVE DA NICOLA: niente",
    scadenza: "🤝 CHIEDO A:\n- @lettore · il claim · a.md\n  ⏳ entro venerdì, la stampa è lunedì\n- @scrittore · il margine · b.md\n🙋 SERVE DA NICOLA: niente",
    numero: "🤝 CHIEDO A:\n1. @lettore · rivedi la PR · x.md\n   #412 è quella giusta\n2. @scrittore · prova sul telefono · y.md",
    approvato: "🤝 CHIEDO A:\n- @lettore · il claim · a.md\n  ✅ il testo è già approvato da Nicola\n- @scrittore · il margine · b.md",
    pienaSopra: "🤝 CHIEDO A: @lettore · la didascalia · d.md\n   #Piacenza #Natale da mettere in fondo\n   @scrittore · copertina · c.png",
    hashtagAlMargine: "🤝 CHIEDO A:\n1. @lettore · la didascalia · d.md\n#Piacenza #Natale\n2. @scrittore · copertina · c.png",
  };
  for (const [nome, t] of Object.entries(forme)) {
    const r = leggi(t);
    assert.deepEqual(r.valide.map((v) => v.senior), ["lettore", "scrittore"], `${nome}: ${JSON.stringify(r)}`);
    assert.deepEqual(r.scartate, [], `${nome}: nessuno scarto finto`);
  }
  // sesto collaudo: un nome senza @ non sveglia mai nessuno. Sotto un «CHIEDO A:» vuoto è un avviso in ogni forma;
  // un'etichetta di dettaglio uguale al nome di un senior («Prenotazioni: 12») non sveglia e non avvisa
  const senzaAt = {
    dueVirgole: "🤝 CHIEDO A:\n- lettore: il claim (a.md)\n\n- scrittore: il margine (b.md)",
    trattinoCorto: "🤝 CHIEDO A:\n\n1. lettore - il claim - a.md\n\n2. scrittore - il margine - b.md",
    sottoVoci: "🤝 CHIEDO A:\n- Per il volantino:\n  - lettore: il claim\n  - scrittore: il margine",
  };
  for (const [nome, t] of Object.entries(senzaAt)) {
    const r = leggi(t);
    assert.deepEqual(r.valide, [], `${nome}: senza @ non si sveglia nessuno`);
    for (const n of ["lettore", "scrittore"]) assert.ok(r.scartate.some((x) => x.motivo.includes(`«${n}» senza @`)), `${nome}: «${n}» è un avviso: ${JSON.stringify(r.scartate)}`);
  }
  const etichette = leggi("🤝 CHIEDO A: @lettore · prepara il giro di sabato · g.md\n  - Scrittore: 12 per sabato, elenco in pren.csv\n  - Libero: due rider disponibili\n🙋 SERVE DA NICOLA: niente");
  assert.deepEqual([etichette.valide.map((v) => v.senior), etichette.scartate], [["lettore"], []], JSON.stringify(etichette));
  const nessunoSotto = leggi("🤝 CHIEDO A: nessuno\n   Scrittore: le parole chiave le ho già prese dal kit\n   @libero: per conoscenza, lo sconto è del 10%");
  assert.deepEqual(nessunoSotto.valide, [], "«nessuno» non sveglia nessuno, qualunque cosa ci sia sotto");
  assert.ok(nominatiNelloScarto(nessunoSotto).has("libero"), "il @collega sotto «nessuno» è un avviso");
  const dueVirgoleConAt = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n   @scrittore: per conoscenza, lo sconto è del 10%");
  assert.deepEqual(dueVirgoleConAt.valide.map((v) => v.senior), ["lettore"], "«@collega:» non è la forma del modello: avviso, non sveglia");
  assert.ok(nominatiNelloScarto(dueVirgoleConAt).has("scrittore"));
  // dopo un paragrafo, un titolo o una riga ---, la riga che comincia con @collega in qualunque forma è un avviso
  for (const stacco of ["\nSe avanza tempo:", "\n## Note", "\n---", "\n**Dettagli tecnici**", "\nSERVE DA NICOLA: niente", "\n🙋 SERVE DA NICOLA: niente"]) {
    for (const voce of ["- @scrittore · il margine · m.md", "@scrittore · il margine · m.md", "- @scrittore controlla il margine del volantino", "- @scrittore, per favore, il margine", "- @scrittore (entro venerdì) · il margine", "⏳ @scrittore · il margine · m.md"]) {
      const r = leggi(`🤝 CHIEDO A: @lettore · il claim · a.md\n${stacco}\n${voce}`);
      assert.deepEqual(r.valide.map((v) => v.senior), ["lettore"], `${JSON.stringify(stacco)} + ${voce}: ${JSON.stringify(r)}`);
      assert.ok(nominatiNelloScarto(r).has("scrittore"), `${JSON.stringify(stacco)} + ${voce}: @scrittore perso in silenzio`);
    }
  }
  assert.deepEqual(leggi("🤝 CHIEDO A: _@lettore_ · il claim · a.md").valide.map((v) => v.senior), ["lettore"], "il corsivo intorno al nome non cambia chi è");
  const dettagli = leggi("🤝 CHIEDO A:\n1. @lettore · il claim · a.md\n   - Scrittore · il dato è nel foglio vendite\n   - Libero · ha le lamentele di ottobre\n2. scrittore · il margine · b.md");
  assert.deepEqual(dettagli.valide.map((v) => v.senior), ["lettore"], JSON.stringify(dettagli));
  assert.deepEqual(dettagli.scartate.map((x) => x.riga), ["2. scrittore · il margine · b.md"], "le sotto-voci sotto una voce col @ sono dettagli; la voce al livello dell'elenco senza @ è un avviso");
  const urgenti = leggi("🤝 CHIEDO A:\n**Urgenti:**\n- @lettore (entro venerdì) · il claim · a.md\n- @scrittore, il margine · b.md");
  assert.ok(!urgenti.scartate.some((x) => /senza nessuno dopo/.test(x.motivo)), `nessuno scarto falso «senza elenco»: ${JSON.stringify(urgenti.scartate)}`);
  for (const n of ["lettore", "scrittore"]) assert.ok(nominatiNelloScarto(urgenti).has(n) || urgenti.valide.some((v) => v.senior === n), `${n} perso`);
  // un ⏳ al margine in mezzo all'elenco stacca il resto: chi resta fuori è un avviso col motivo, mai un silenzio
  const staccato = leggi("🤝 CHIEDO A:\n- @lettore · il claim · a.md\n⏳ entro venerdì\n- @scrittore · il margine · b.md");
  assert.deepEqual(staccato.valide.map((v) => v.senior), ["lettore"]);
  assert.ok(nominatiNelloScarto(staccato).has("scrittore"), JSON.stringify(staccato));
  const segnata = leggi("🤝 CHIEDO A:\n1. ✅ @lettore · il claim · a.md\n2. @scrittore · il margine · b.md");
  assert.ok(nominatiNelloScarto(segnata).has("lettore"), `la voce segnata con ✅ è un avviso: ${JSON.stringify(segnata)}`);
  assert.deepEqual(segnata.valide.map((v) => v.senior), ["scrittore"], "e non chiude l'elenco: la voce dopo si legge");
  // e i dettagli non diventano richieste: la sotto-voce con un nome senza @, le voci sotto una riga già piena, il testo dopo
  assert.deepEqual(leggi("🤝 CHIEDO A:\n1. @lettore · il margine · m.md\n   - Scrittore · il dato è nel foglio vendite").valide.map((v) => v.senior), ["lettore"]);
  assert.deepEqual(leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n- serve entro venerdì").scartate, [], "sotto una riga piena una voce senza collega è un dettaglio");
  const dopo = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n\n**Dettagli tecnici**\n- scrittore — il fix è nella PR 12\n- libero — il volantino va in stampa lunedì");
  assert.deepEqual([dopo.valide.map((v) => v.senior), dopo.scartate], [["lettore"], []], JSON.stringify(dopo));
  const consultati = leggi("🤝 CHIEDO A: @lettore · il claim · a.md\n\nGià consultati (non serve richiamarli):\n- @scrittore · margine ok");
  assert.deepEqual(consultati.valide.map((v) => v.senior), ["lettore"], "una nota dopo il paragrafo non sveglia nessuno");
  assert.ok(nominatiNelloScarto(consultati).has("scrittore"), "ma resta un avviso: fatta come una richiesta, potrebbe esserlo");
});

await prova("quarto collaudo: l'elenco largo con una riga di spiegazione sotto una voce non perde il collega dopo il vuoto", () => {
  const chiusura = "🤝 CHIEDO A:\n1. @lettore · verifica il claim «il pane più fresco di Piacenza» · consegne/marketing/claim.md\n   Serve prima di stampare: è una promessa misurabile.\n\n2. @scrittore · controlla che lo sconto del 10% lasci margine · consegne/marketing/margine.md\n🙋 SERVE DA NICOLA: niente";
  assert.deepEqual(leggi(chiusura).valide.map((v) => v.senior), ["lettore", "scrittore"], JSON.stringify(leggi(chiusura)));
  const forme = {
    E: "🤝 CHIEDO A:\n\n1. @lettore · il claim · a.md\n   Serve prima di stampare i volantini.\n\n2. @scrittore · il margine · b.md\n\n🙋 SERVE DA NICOLA: niente",
    F: "🤝 CHIEDO A:\n1. @lettore · il claim · a.md\n   Serve prima di stampare i volantini.\n\n2. @scrittore · il margine · b.md\n\n🙋 SERVE DA NICOLA: niente",
    G: "🤝 CHIEDO A:\n\n- @lettore · il claim · a.md\n\n  Il claim «il pane più fresco» va provato.\n\n- @scrittore · il margine · b.md",
    H: "🤝 CHIEDO A:\n\n• @lettore · il claim · a.md\n\n• @scrittore · il margine · b.md",
    J: "🤝 CHIEDO A:\n\nDue colleghi, in quest'ordine:\n- @lettore · il claim · a.md\n- @scrittore · il margine · b.md",
  };
  for (const [nome, t] of Object.entries(forme)) assert.deepEqual(leggi(t).valide.map((v) => v.senior), ["lettore", "scrittore"], `${nome}: ${JSON.stringify(leggi(t))}`);
  const I = leggi("🤝 CHIEDO A: lettore · il claim · a.md, scrittore · il margine · b.md");
  assert.deepEqual(I.valide, [], "I: senza @ non si sveglia nessuno");
  assert.ok(I.scartate.length === 1 && /lettore/.test(I.scartate[0].riga) && /scrittore/.test(I.scartate[0].riga), `I: la riga è uno scarto col motivo: ${JSON.stringify(I)}`);
  // e la zona più lunga non porta rumore: la sotto-voce e l'elenco più in basso sono spiegazione, il nome citato è un avviso
  const note = leggi("🤝 CHIEDO A:\n1. @lettore · il claim · a.md\n   - serve prima di stampare\n2. @scrittore · il margine · b.md\n\nNote del lavoro:\n- il forno chiude alle 13\n- il cliente vuole @libero per la locandina");
  assert.deepEqual(note.valide.map((v) => v.senior), ["lettore", "scrittore"]);
  assert.deepEqual(note.scartate, [], "la nota dopo il paragrafo «Note del lavoro:» è testo che segue, non la richiesta");
});

// ── il freno guarda solo i comandi che partono davvero (AR-1497) ──────────────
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
  ];
  const passa = [
    'grep -n "colleghi.mjs capo" cervello/*.mjs', "echo claude && mkdir -p x", "git log --author claude -p",
    "cat <<'EOF' > nota.md\nPer lanciare: claude -p \"x\"\nnode cervello/colleghi.mjs capo qa x\nEOF", 'git commit -m "fix; claude -p ora va"',
    'rg "claude --agent" .claude', 'echo "claude -p" | wc -c', "cat <<EOF > x.md\nclaude -p\nEOF\necho fatto", "claude --version", String.raw`echo \; claude -p`,
    "node cervello/colleghi.mjs squadre", "ls ~/.claude -p", "for f in *.md; do echo $f; done", "if grep -q claude f; then echo si; fi", "do_thing claude -p",
    "cat <<'EOF' > f\n`claude -p x`\nEOF", "claude mcp list", "case $x in a) echo ok;; esac", "sudo -u x ls", 'grep -n "a)" f',
    "echo $(which claude)", "ls -l $(which claude)", "watch -n 60 ls", "exec -a foo bash", "$(which node) -p 1",
  ];
  for (const c of ferma) assert.equal(C.lanciaUnCapo(c), true, `deve fermare: ${JSON.stringify(c)} → ${JSON.stringify(C.partiEseguite(c))}`);
  for (const c of passa) assert.equal(C.lanciaUnCapo(c), false, `deve passare: ${JSON.stringify(c)} → ${JSON.stringify(C.partiEseguite(c))}`);
  const ingresso = (command) => ({ session_id: "s", tool_name: "Bash", tool_input: { command } });
  assert.equal(C.decisioneFreno({ env: capoEnv(), ingresso: ingresso("git log --author claude -p"), prendiPosto: () => true, tettoRegistro: 5 }).nega, false);
  assert.equal(C.decisioneFreno({ env: capoEnv(), ingresso: ingresso('bash -c "claude -p x"'), prendiPosto: () => true, tettoRegistro: 5 }).nega, true);
});

// ── dentro un capo i controlli di sessione non toccano lo stato della madre (AR-1496) ──
const fotografa = (rel) => { try { return readFileSync(join(REPO, rel), "utf8"); } catch { return null; } };
const rimetti = (rel, prima) => { const abs = join(REPO, rel); if (prima === null) rmSync(abs, { force: true }); else writeFileSync(abs, prima); };
const dentroCapo = { ...ENV, MYCITY_CAPO: "designer" };

await prova("dentro un capo l'intento del turno e l'ancora della madre restano com'erano (misurato l'11/12: la corsa delle 17:16 li sovrascriveva)", () => {
  const file = ["cervello/_tmp_intento-turno.json", "cervello/_tmp_stop-ancora.json"];
  const prima = file.map(fotografa);
  try {
    const r = spawnSync(process.execPath, [join(REPO, "cervello/intento-turno.mjs"), "--hook"], { cwd: REPO, env: dentroCapo, input: JSON.stringify({ prompt: "Sei @designer e per questo lavoro sei il CAPO REPARTO" }), encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    file.forEach((f, i) => assert.equal(fotografa(f), prima[i], `${f} è cambiato dentro un capo`));
    const s = spawnSync(process.execPath, [join(REPO, "cervello/cancello-stop.mjs"), "--hook"], { cwd: REPO, env: dentroCapo, input: "{}", encoding: "utf8", timeout: 60_000 });
    assert.equal(s.status, 0, `il controllo di fine lavoro non deve fermare il capo: ${s.stdout}${s.stderr}`);
    assert.equal(s.stdout.trim(), "", "e non gli chiede niente");
    file.forEach((f, i) => assert.equal(fotografa(f), prima[i], `${f} è cambiato dentro un capo`));
  } finally { file.forEach((f, i) => rimetti(f, prima[i])); }
});

await prova("dentro un capo la fine della sessione non archivia il battito della madre (lo conterebbe due volte)", () => {
  const BATTITO = "cervello/_tmp_sorvegliante-battito.json";
  const battito = fotografa(BATTITO);
  try {
    if (battito === null) writeFileSync(join(REPO, BATTITO), JSON.stringify({ viste: {}, scatto: 0 }));
    // In sola lettura la memoria vera non si scrive: se il capo provasse ad archiviare uscirebbe 2 («non ho archiviato»).
    const r = spawnSync(process.execPath, [join(REPO, "cervello/memoria-guardia.mjs"), "--chiudi", "--hook"], { cwd: REPO, env: { ...dentroCapo, MYCITY_MEMORIA_SOLA_LETTURA: "1" }, encoding: "utf8" });
    assert.equal(r.status, 0, `ha provato ad archiviare: ${r.stderr}`);
    const fuori = spawnSync(process.execPath, [join(REPO, "cervello/memoria-guardia.mjs"), "--chiudi", "--hook"], { cwd: REPO, env: { ...ENV, MYCITY_MEMORIA_SOLA_LETTURA: "1" }, encoding: "utf8" });
    assert.equal(fuori.status, 2, "fuori da un capo invece archivia (e la sola lettura lo ferma): la prova sa diventare rossa");
  } finally { rimetti(BATTITO, battito); }
});

await prova("dentro un capo la compressione del contesto non riscrive la consegna della madre", () => {
  const CONSEGNA = "cervello/_tmp_consegna-contesto.json";
  const prima = fotografa(CONSEGNA);
  try {
    writeFileSync(join(REPO, CONSEGNA), "{\"segno\":\"della madre\"}");
    const r = spawnSync(process.execPath, [join(REPO, "cervello/memoria-guardia.mjs"), "--consegna", "--hook"], { cwd: REPO, env: dentroCapo, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(fotografa(CONSEGNA), "{\"segno\":\"della madre\"}", "il capo ha riscritto la consegna della madre");
    spawnSync(process.execPath, [join(REPO, "cervello/memoria-guardia.mjs"), "--consegna", "--hook"], { cwd: REPO, env: ENV, encoding: "utf8" });
    assert.notEqual(fotografa(CONSEGNA), "{\"segno\":\"della madre\"}", "fuori da un capo la scrive: la prova sa diventare rossa");
  } finally { rimetti(CONSEGNA, prima); }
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
  // «sleep 0» finisce subito; il suo padre diventa «sleep 3», che non raccoglie i figli: per 3 secondi è uno zombie.
  const p = spawn("sh", ["-c", "sleep 0 & echo $!; exec sleep 3"], { stdio: ["ignore", "pipe", "ignore"] });
  const chiuso = new Promise((ok) => p.on("close", ok));
  const pid = await new Promise((ok) => p.stdout.once("data", (d) => ok(Number(String(d).trim()))));
  await new Promise((ok) => setTimeout(ok, 400));
  let statoVero = "";
  try { statoVero = /^State:\s*(\S)/m.exec(readFileSync(`/proc/${pid}/status`, "utf8"))?.[1] ?? ""; } catch { /* niente /proc */ }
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
  for (let t = 0; t < 100 && !(leggiPosto()?.figlio); t++) await new Promise((ok) => setTimeout(ok, 100));
  const figlio = leggiPosto()?.figlio;
  try {
    assert.equal(figlio, Number(readFileSync(pidFinto, "utf8").trim()), "il posto ricorda la sessione del capo");
    assert.ok(readdirSync(join(tmp, "mycity-capo")).some((x) => /^impostazioni-freno-[0-9a-f]{10}\.json$/.test(x)), "le impostazioni del freno hanno il nome della copia del repo");
    const chiuso = new Promise((ok) => lanciatore.on("close", ok));
    lanciatore.kill("SIGTERM");
    await chiuso;
    await new Promise((ok) => setTimeout(ok, 300));
    assert.equal(leggiPosto(), null, "il lanciatore fermato libera il posto");
    assert.equal(C.processoVivo(figlio), false, "il capo lanciato è stato fermato con lui (finito, anche se nessuno l'ha raccolto)");
  } finally { try { process.kill(figlio, "SIGKILL"); } catch { /* già fermo */ } try { lanciatore.kill("SIGKILL"); } catch { /* già fermo */ } }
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

await prova("dal vero: sei capi che partono nello stesso istante, ne prende il posto uno solo", async () => {
  const file = join(sabbiera, "posto-gara.json");
  const codice = `const C = await import(${JSON.stringify(SCRIPT)}); const r = C.prendiIlPostoDelCapo(${JSON.stringify(file)}, "s" + process.pid); console.log(r.preso ? "PRESO" : "NO"); await new Promise((ok) => setTimeout(ok, 1500));`;
  const corse = Array.from({ length: 6 }, () => new Promise((ok) => {
    const p = spawn(process.execPath, ["--input-type=module", "-e", codice], { env: ENV });
    let out = "";
    p.stdout.on("data", (d) => { out += d; });
    p.on("close", () => ok(out.trim()));
  }));
  const esiti = await Promise.all(corse);
  assert.equal(esiti.filter((e) => e === "PRESO").length, 1, JSON.stringify(esiti));
});

await prova("dal vero: sei capi che trovano un posto lasciato da un capo morto, ne riparte uno solo", async () => {
  const morto = spawnSync(process.execPath, ["-e", "console.log(process.pid)"], { encoding: "utf8" }).stdout.trim();
  for (let giro = 0; giro < 5; giro++) {
    const file = join(sabbiera, `posto-lasciato-${giro}.json`);
    writeFileSync(file, JSON.stringify({ pid: Number(morto), senior: "morto", da: "ieri" }));
    const codice = `const C = await import(${JSON.stringify(SCRIPT)}); const r = C.prendiIlPostoDelCapo(${JSON.stringify(file)}, "s" + process.pid); console.log(r.preso ? "PRESO" : "NO"); await new Promise((ok) => setTimeout(ok, 1500));`;
    const corse = Array.from({ length: 6 }, () => new Promise((ok) => {
      const p = spawn(process.execPath, ["--input-type=module", "-e", codice], { env: ENV });
      let out = "";
      p.stdout.on("data", (d) => { out += d; });
      p.on("close", () => ok(out.trim()));
    }));
    const esiti = await Promise.all(corse);
    assert.equal(esiti.filter((e) => e === "PRESO").length, 1, `giro ${giro}: ${JSON.stringify(esiti)}`);
  }
});

// ── il conto ────────────────────────────────────────────────────────────────
rmSync(sabbiera, { recursive: true, force: true });
for (const c of casi) console.log(`  ${c.ok ? "✓" : "✗"} ${c.nome}${c.ok ? "" : ` → ${c.err}`}`);
const rossi = casi.filter((c) => !c.ok).length;
console.log(`\n# pass ${casi.length - rossi}\n# fail ${rossi}`);
process.exit(rossi ? 1 : 0);
