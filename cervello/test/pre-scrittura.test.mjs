#!/usr/bin/env node
// 🧪 Le prove del FRENO CHE PARLA PRIMA (cervello/pre-scrittura.mjs).
//
// Metà di queste prove difendono i SÌ, non i NO: un freno che chiede su lavoro legittimo insegna a
// cliccare «vai» senza leggere, e da quel momento non frena più niente. I falsi positivi qui costano
// più dei falsi negativi, e le prove devono dirlo.

import { test } from "node:test";
import assert from "node:assert/strict";
import { decidi, bustaDecisione, apriSenior, comandoDi, affidoDa, VERBI_DI_SCRITTURA } from "../pre-scrittura.mjs";

const difese = new Map([["cervello/test/sorvegliante.test.mjs", "è il freno della lezione L-2026-0730-531"]]);

// ── ① il bypass dei cancelli del pre-commit ──────────────────────────────────

test("«git commit --no-verify» chiede: salta i quattro cancelli, segreti compresi", () => {
  const d = decidi({ strumento: "Bash", comando: 'git commit --no-verify -m "x"' });
  assert.equal(d.chiedi, true);
  assert.equal(d.classe, "cancelli-saltati");
  assert.match(d.motivo, /segreti/, "il motivo deve dire cosa si perde, non solo che è vietato");
});

test("anche la forma corta «-n» viene vista: è lo stesso bypass scritto in due lettere", () => {
  assert.equal(decidi({ strumento: "Bash", comando: "git commit -n -m x" }).chiedi, true);
});

test("un commit normale NON chiede niente: è il gesto più frequente che faccio", () => {
  // Il messaggio del commit è volutamente senza numeri di difetto: se ne portasse uno, una
  // rinumerazione altrove toccherebbe questa prova e sembrerebbe un caso tolto (successo il 4/8).
  assert.equal(decidi({ strumento: "Bash", comando: 'git commit -m "la terza strada"' }).chiedi, false);
});

// ── ② la difesa cancellata ───────────────────────────────────────────────────

test("cancellare un file che i registri dichiarano difesa chiede, e dice PERCHÉ lo è", () => {
  const d = decidi({ strumento: "Bash", comando: "rm cervello/test/sorvegliante.test.mjs", difese });
  assert.equal(d.chiedi, true);
  assert.equal(d.classe, "difesa-cancellata");
  assert.match(d.motivo, /freno della lezione/, "il perché arriva dal registro, non da un elenco scritto qui");
});

test("cancellare un file qualunque NON chiede: il perimetro è misurato, non dedotto", () => {
  assert.equal(decidi({ strumento: "Bash", comando: "rm /tmp/scratch.txt", difese }).chiedi, false);
});

// ── ③ la storia riscritta ────────────────────────────────────────────────────

test("«git push --force» su main chiede: riscrive commit che altre copie hanno già letto", () => {
  assert.equal(decidi({ strumento: "Bash", comando: "git push --force origin main" }).classe, "storia-riscritta");
});

test("un force-push su un ramo di lavoro NON chiede: lì riscrivere è normale", () => {
  assert.equal(decidi({ strumento: "Bash", comando: "git push --force origin claude/lavoro-x" }).chiedi, false);
});

test("un push normale su main NON chiede: è come si consegna", () => {
  assert.equal(decidi({ strumento: "Bash", comando: "git push -u origin main" }).chiedi, false);
});

// ── ④ le scritture che nessuna guardia vede ──────────────────────────────────

test("uno strumento MCP che SCRIVE chiede: non passa né dal sorvegliante né dal pre-commit", () => {
  const d = decidi({ strumento: "mcp__github__create_or_update_file" });
  assert.equal(d.chiedi, true);
  assert.equal(d.classe, "scrittura-senza-guardia");
});

test("uno strumento MCP che LEGGE non chiede niente: leggere non lascia niente per terra", () => {
  assert.equal(decidi({ strumento: "mcp__github__get_file_contents" }).chiedi, false);
  assert.equal(decidi({ strumento: "mcp__github__list_pull_requests" }).chiedi, false);
});

test("il riconoscimento è per FORMA del verbo, non per elenco: uno strumento nuovo è coperto dal giorno zero", () => {
  // Un elenco di nomi esatti sarebbe il perimetro dedotto di AR-347: resterebbe indietro al primo
  // strumento nuovo, cioè proprio nel caso in cui restare indietro non si vede.
  assert.equal(decidi({ strumento: "mcp__qualcosa__push_files" }).chiedi, true);
  assert.ok(VERBI_DI_SCRITTURA.test("apply_migration"));
});

test("aprire sessioni e creare o cambiare promemoria NON chiede: l'eccezione firmata da Nicola il 17/11", () => {
  // Una regia di riparazione apre una quindicina di sessioni per onda. Con la domanda a ogni apertura,
  // l'onda di giovedì alle 10:05 si sarebbe fermata alla prima, finché Nicola non cliccava.
  for (const s of [
    "mcp__claude-code-remote__create_session",
    "mcp__claude-code-remote__create_trigger",
    "mcp__claude-code-remote__update_trigger",
  ]) {
    assert.equal(decidi({ strumento: s }).chiedi, false, s);
  }
});

test("l'eccezione vale per il nome, non per ogni argomento: spingere dritto su main e cambiare modello chiedono", () => {
  for (const ramo of ["main", "master", " Main ", "refs/heads/main"]) {
    assert.equal(decidi({ strumento: "mcp__claude-code-remote__create_session", input: { outcome_branch: ramo } }).chiedi, true, ramo);
  }
  assert.equal(decidi({ strumento: "mcp__claude-code-remote__update_trigger", input: { trigger_id: "trig_x", model: "claude-x" } }).chiedi, true);
  // e i sì restano sì: un ramo di lavoro, o un promemoria a cui si cambia solo il testo
  assert.equal(decidi({ strumento: "mcp__claude-code-remote__create_session", input: { outcome_branch: "claude/o9-m01", title: "R01" } }).chiedi, false);
  assert.equal(decidi({ strumento: "mcp__claude-code-remote__update_trigger", input: { trigger_id: "trig_x", prompt: "nuovo" } }).chiedi, false);
  assert.equal(decidi({ strumento: "mcp__claude-code-remote__create_trigger", input: { name: "x", prompt: "y" } }).chiedi, false);
});

test("l'eccezione resta stretta: gli altri strumenti che scrivono, anche dello stesso server, chiedono ancora", () => {
  for (const s of [
    "mcp__claude-code-remote__create_environment",
    "mcp__claude-code-remote__update_environment",
    "mcp__claude-code-remote__delete_trigger",
    "mcp__claude-code-remote__add_repo",
    "mcp__github__create_pull_request",
    "mcp__github__push_files",
    "mcp__altro-server__create_session",
  ]) {
    assert.equal(decidi({ strumento: s }).chiedi, true, s);
  }
});

// ── la busta e l'ancora dei senior ───────────────────────────────────────────

test("la busta è «ask», mai «deny»: il potere di dire di no resta di Nicola", () => {
  const b = JSON.parse(bustaDecisione(decidi({ strumento: "mcp__github__push_files" })));
  assert.equal(b.hookSpecificOutput.permissionDecision, "ask");
  assert.equal(b.hookSpecificOutput.hookEventName, "PreToolUse");
});

test("niente da chiedere, niente busta: il silenzio è la norma", () => {
  assert.equal(bustaDecisione({ chiedi: false }), null);
});

test("due senior in volo contano due, e il perimetro resta quello del primo", () => {
  const uno = apriSenior(null, { commit: "aaa", scatto: 3, quando: "t0" });
  assert.equal(uno.aperti, 1);
  const due = apriSenior(uno, { commit: "bbb", scatto: 9, quando: "t1" });
  assert.equal(due.aperti, 2);
  assert.equal(due.commit, "aaa", "il perimetro parte da quando è partito il PRIMO ancora aperto");
  assert.equal(due.scatto, 3);
});

test("il comando si legge solo dove esiste: uno strumento senza `command` non ne inventa uno", () => {
  assert.equal(comandoDi({ command: "ls" }), "ls");
  assert.equal(comandoDi({ file_path: "a.md" }), "");
  assert.equal(comandoDi(undefined), "");
});

test("la guardia vera, chiamata come la chiama Claude Code: l'apertura passa, quella su main chiede", async () => {
  const { spawnSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const guardia = fileURLToPath(new URL("../pre-scrittura.mjs", import.meta.url));
  const chiama = (tool_input) =>
    spawnSync(process.execPath, [guardia, "--hook"], {
      input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "mcp__claude-code-remote__create_session", tool_input }),
      encoding: "utf8",
      timeout: 20000,
    });
  const si = chiama({ title: "R01", outcome_branch: "claude/o9-m01" });
  assert.equal(si.status, 0, si.stderr);
  assert.equal(si.stdout.trim(), "");
  const no = chiama({ title: "R01", outcome_branch: "main" });
  assert.equal(no.status, 0, no.stderr);
  assert.equal(JSON.parse(no.stdout).hookSpecificOutput.permissionDecision, "ask");
});

// ── l'affido: chi ha chiesto lavoro a chi (Nicola, 11/12/2026) ──────────────────────────────────────────────

test("l'affido nasce solo quando parte un senior della squadra, e chi chiede è l'AD", () => {
  const nomi = new Set(["AD", "tech", "dpo", "ai-video", "montatore-video"]);
  const ev = (tool_input, extra = {}) => ({ hook_event_name: "PreToolUse", tool_name: "Agent", tool_input, ...extra });
  assert.deepEqual(affidoDa(ev({ subagent_type: "tech", description: "Collaudo dei fili", prompt: "il compito lungo" }), nomi), {
    senior: "AD",
    tipo: "AFFIDA-A",
    verso: "tech",
    cosa: "Collaudo dei fili",
  });
  // Gli aiutanti di sessione non sono dipendenti: niente riga.
  for (const t of ["Explore", "Plan", "general-purpose", "fork", "", "AD"]) assert.equal(affidoDa(ev({ subagent_type: t }), nomi), null, t);
  assert.equal(affidoDa({ tool_name: "Agent" }, nomi), null);
  // Senza descrizione, la riga dice comunque a chi.
  assert.equal(affidoDa(ev({ subagent_type: "dpo" }), nomi).cosa, "un lavoro per dpo");
  // Se a chiamare è un senior della squadra, il filo parte da lui; un nome fuori squadra resta all'AD.
  assert.equal(affidoDa(ev({ subagent_type: "montatore-video", description: "Monta" }, { agent_type: "ai-video" }), nomi).senior, "ai-video");
  assert.equal(affidoDa(ev({ subagent_type: "tech", description: "x" }, { agent_type: "Explore" }), nomi).senior, "AD");
  // Un senior che chiama se stesso non è una chiamata a un collega, e non va messa in conto all'AD (collaudo lente A).
  assert.equal(affidoDa(ev({ subagent_type: "tech", description: "x" }, { agent_type: "tech" }), nomi), null);
  // Una descrizione di soli segni invisibili: la riga nasce lo stesso e dice a chi.
  assert.equal(affidoDa(ev({ subagent_type: "dpo", description: "\u200B\u2060\uFEFF<!-- -->" }), nomi).cosa, "un lavoro per dpo");
});

test("la guardia scrive l'affido nel cartellino, e lo scrive fuori dal vault vero quando la memoria è deviata", async (t) => {
  const { spawnSync } = await import("node:child_process");
  const { mkdtempSync, readFileSync, existsSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join, dirname } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const QUI = dirname(fileURLToPath(import.meta.url));
  const guardia = join(QUI, "..", "pre-scrittura.mjs");
  const vero = join(QUI, "..", "..", "MyCity-Vault", "90-Memoria-AI", "CARTELLINO.md");
  const prima = existsSync(vero) ? readFileSync(vero, "utf8") : null;
  // La sabbiera della memoria (casa-memoria.mjs): anche una guardia rotta che puntasse al file vero scriverebbe qui.
  const sabbia = mkdtempSync(join(tmpdir(), "affido-"));
  const sabbia2 = mkdtempSync(join(tmpdir(), "affido-"));
  // Le sabbiere si tolgono a fine prova: prima ne restavano due in /tmp a ogni giro (collaudo lente A).
  t.after(() => [sabbia, sabbia2].forEach((d) => rmSync(d, { recursive: true, force: true })));
  const env = { ...process.env, MYCITY_MEMORIA_ROOT: sabbia };
  delete env.CARTELLINO_FILE;
  delete env.MYCITY_MEMORIA_SOLA_LETTURA;
  const manda = (ev) => spawnSync(process.execPath, [guardia, "--hook"], { input: JSON.stringify(ev), env, encoding: "utf8" });
  const fuori = [
    manda({ hook_event_name: "PreToolUse", tool_name: "Agent", tool_input: { subagent_type: "tech", description: "Collaudo dei fili" } }),
    manda({ hook_event_name: "PreToolUse", tool_name: "Agent", tool_input: { subagent_type: "Explore", description: "cerca" } }),
  ];
  for (const r of fuori) {
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!/permissionDecision/.test(r.stdout), "una chiamata a un senior non deve chiedere niente");
  }
  const file = join(sabbia, "MyCity-Vault", "90-Memoria-AI", "CARTELLINO.md");
  const righe = readFileSync(file, "utf8").split("\n").filter((l) => l.startsWith("- 2"));
  assert.equal(righe.length, 1, "una riga sola: Explore non è un senior della squadra");
  assert.match(righe[0], /^- \d{4}-\d{2}-\d{2} \d{2}:\d{2} · @AD · AFFIDA-A · @tech · Collaudo dei fili$/);
  assert.equal(existsSync(vero) ? readFileSync(vero, "utf8") : null, prima, "la prova ha scritto nel cartellino vero");
  // In sola lettura la guardia non scrive, e il senior parte lo stesso.
  const r = spawnSync(process.execPath, [guardia, "--hook"], {
    input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Agent", tool_input: { subagent_type: "tech", description: "x" } }),
    env: { ...env, MYCITY_MEMORIA_ROOT: sabbia2, MYCITY_MEMORIA_SOLA_LETTURA: "1" },
    encoding: "utf8",
  });
  assert.equal(r.status, 0);
  assert.ok(!existsSync(join(sabbia2, "MyCity-Vault", "90-Memoria-AI", "CARTELLINO.md")), "in sola lettura la guardia ha scritto lo stesso");
});
