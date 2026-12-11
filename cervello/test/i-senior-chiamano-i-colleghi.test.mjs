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
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
  const r = spawnSync("node", [SCRIPT, "capo", "designer", "prova", "--stampa"], { encoding: "utf8", env: { ...process.env, COERENZA_FATTI_REGISTRO: registroFinto(null) } });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /tetto non si legge/);
});

await prova("il capo parte in cima col suo nome e il tetto del registro; --tetto più alto è rifiutato", () => {
  const env = { ...process.env, COERENZA_FATTI_REGISTRO: registroFinto("fino a 3 colleghi per lavoro") };
  const r = spawnSync("node", [SCRIPT, "capo", "designer", "una locandina", "--stampa"], { encoding: "utf8", env });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /MYCITY_CAPO=designer MYCITY_TETTO_COLLEGHI=3 claude --agent designer -p /);
  assert.match(r.stdout, /--settings /);
  const alto = spawnSync("node", [SCRIPT, "capo", "designer", "x", "--stampa", "--tetto", "4"], { encoding: "utf8", env });
  assert.equal(alto.status, 2);
});

await prova("le impostazioni del capo montano il freno prima di ogni Agent/Task", () => {
  const i = C.impostazioniFreno("/x/colleghi.mjs");
  const h = i.hooks.PreToolUse[0];
  assert.equal(h.matcher, "Agent|Task");
  assert.equal(h.hooks[0].command, 'node "/x/colleghi.mjs" freno');
});

// ── il freno ────────────────────────────────────────────────────────────────
await prova("il freno tace fuori da una sessione di capo, e non lascia chiamare se stesso", () => {
  assert.equal(C.decisioneFreno({ env: {}, ingresso: {}, prendiPosto: () => false }).nega, false, "una sessione dell'AD non ha tetto da qui");
  const io = C.decisioneFreno({ env: { MYCITY_CAPO: "capo", MYCITY_TETTO_COLLEGHI: "5" }, ingresso: { tool_input: { subagent_type: "capo" } }, prendiPosto: () => true });
  assert.equal(io.nega, true);
  const cieco = C.decisioneFreno({ env: { MYCITY_CAPO: "capo" }, ingresso: {}, prendiPosto: () => true });
  assert.equal(cieco.nega, true, "senza tetto leggibile non parte nessuna chiamata");
});

const chiamaFreno = (sessione, collega, tetto) =>
  new Promise((ok) => {
    const p = spawn("node", [SCRIPT, "freno"], { env: { ...process.env, MYCITY_CAPO: "capo", MYCITY_TETTO_COLLEGHI: String(tetto) } });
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

await prova("ogni senior con la lista fissa ha la squadra scritta, uguale a quella calcolata", () => {
  const storti = [];
  for (const n of parco.keys()) {
    const s = C.squadraDi(n, parco);
    if (s.tutti) continue;
    const scritta = C.squadraScritta(parco.get(n)) || [];
    if (!scritta.length || scritta.join(",") !== s.squadra.join(",")) storti.push(n);
  }
  assert.deepEqual(storti, [], "node cervello/colleghi.mjs squadre --applica");
});

await prova("il capo dei video nomina chi serve per un reel: regista, parole, grafiche, didascalia, montaggio", () => {
  const s = C.squadraDi("ai-video", parco);
  for (const c of ["regista-virale", "copywriter-campagne", "designer", "content-social", "montatore-video", "tecnico-video-ai"]) assert.ok(s.squadra.includes(c), `manca ${c}`);
});

// ── il conto ────────────────────────────────────────────────────────────────
rmSync(sabbiera, { recursive: true, force: true });
for (const c of casi) console.log(`  ${c.ok ? "✓" : "✗"} ${c.nome}${c.ok ? "" : ` → ${c.err}`}`);
const rossi = casi.filter((c) => !c.ok).length;
console.log(`\n# pass ${casi.length - rossi}\n# fail ${rossi}`);
process.exit(rossi ? 1 : 0);
