#!/usr/bin/env node
// 🧪 AR-745 — IL MONOLOGO IN SALA OPERATIVA HA UNA CONSEGUENZA: SOPRA SOGLIA È UN VINCOLO DEL GIRO.
//
// Il difetto: il numero esisteva (`sala_operativa.quota_voce_dominante`, 91% il 15/8) ma non lo
// trasformava in niente nessuno. Si prova la catena vera: una Sala finta realistica → il guardiano →
// il tratto di giro.sh → il prompt del motore. Il caso che capita da solo è il monologo del direttore;
// il caso che non deve scattare è il canale fermo (poche righe): lì il rapporto è rumore.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SOGLIA_MONOLOGO, concentrazioneVoci, righeSala, verdettoMonologo } from "../sala-regole.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const CERVELLO = join(QUI, "..");
const GIRO = join(CERVELLO, "giro.sh");

/** Una Sala con righe di oggi nel formato vero: `n` righe, di cui `dominante` dell'AD. */
function sala(n, dominante) {
  const oggi = new Date().toISOString().slice(0, 10);
  const altri = ["vendite", "tech", "crm-lifecycle", "content-social", "finanza"];
  const righe = ["# Sala Operativa", ""];
  for (let i = 0; i < n; i++) {
    const chi = i < dominante ? "ad" : altri[i % altri.length];
    righe.push(`- ${oggi} 10:${String(i % 60).padStart(2, "0")} · @${chi} · FATTO · lavoro ${i}`);
  }
  return righe.join("\n") + "\n";
}

test("la soglia: il monologo del 15/8 (174 su 191) scatta, un coro no, un canale fermo non giudica", () => {
  assert.equal(verdettoMonologo({ totale: 191, voci: 6, dominante: "ad", quota: 0.91 }).esito, "monologo");
  assert.equal(verdettoMonologo({ totale: 40, voci: 6, dominante: "ad", quota: SOGLIA_MONOLOGO }).esito, "monologo", "sulla soglia è già monologo");
  assert.equal(verdettoMonologo({ totale: 40, voci: 6, dominante: "ad", quota: 0.5 }).esito, "ok");
  assert.equal(verdettoMonologo({ totale: 4, voci: 1, dominante: "ad", quota: 1 }).esito, "piccolo");
  assert.equal(verdettoMonologo(concentrazioneVoci([])).esito, "piccolo");
  // La misura vera dalla Sala finta: 18 righe dell'AD su 20.
  assert.equal(concentrazioneVoci(righeSala(sala(20, 18))).quota, 0.9);
});

function guardiano(testoSala) {
  const dove = mkdtempSync(join(tmpdir(), "sala-"));
  const file = join(dove, "SALA.md");
  if (testoSala != null) writeFileSync(file, testoSala);
  return spawnSync(process.execPath, [join(CERVELLO, "sala-voce-check.mjs")], { env: { ...process.env, SALA_OPERATIVA_FILE: file }, encoding: "utf8" });
}

test("il guardiano: monologo → 1 col numero; coro → 0; Sala che non c'è → 2 (cieco, non verde)", () => {
  const m = guardiano(sala(20, 18));
  assert.equal(m.status, 1);
  assert.match(m.stdout, /^⛔ SALA OPERATIVA, MONOLOGO DI UNA VOCE/);
  assert.match(m.stdout, /90% delle 20 righe/);
  assert.equal(guardiano(sala(20, 6)).status, 0);
  assert.equal(guardiano(null).status, 2);
});

/** Il tratto vero del giro (guardiano → vincolo) e il pezzo vero del prompt che lo consegna. */
function giro(testoSala) {
  const righe = readFileSync(GIRO, "utf8").split("\n");
  const da = righe.findIndex((r) => r.includes("Sala Operativa (AR-745"));
  const a = righe.findIndex((r, i) => i > da && r.includes("AR-566 — Tasso di chiusura"));
  const p = righe.findIndex((r) => r.startsWith('if [ -n "${SALA_VINCOLO:-}" ]; then'));
  assert.ok(da >= 0 && a > da && p > 0, "non trovo più i tratti della Sala in giro.sh");
  let fine = p;
  while (righe[fine] !== "fi") fine++;
  const dove = mkdtempSync(join(tmpdir(), "sala-giro-"));
  const file = join(dove, "SALA.md");
  writeFileSync(file, testoSala);
  const out = join(dove, "prompt.txt");
  const script = join(dove, "tratto.sh");
  // `guardiano` del giro marca anche le lezioni usate quando un freno scatta: qui si sostituisce con
  // la sua parte che conta (esito e uscita), così la prova non scrive nella memoria vera.
  writeFileSync(
    script,
    `#!/bin/bash\nset -u\nSCRIPT_DIR=${JSON.stringify(CERVELLO)}\n. "$SCRIPT_DIR/giro-esito.sh"\nts() { echo 00:00; }\n` +
      `guardiano() { local s="$1"; shift; GUARDIANO_OUT="$(node "$SCRIPT_DIR/$s" "$@" 2>&1)"; GUARDIANO_RC=$?; return $GUARDIANO_RC; }\n` +
      `SALA_VINCOLO=""\nPROMPT="inizio"\n` +
      righe.slice(da, a).join("\n") + "\n" + righe.slice(p, fine + 1).join("\n") +
      `\nprintf '%s' "$PROMPT" > ${JSON.stringify(out)}\n`,
  );
  assert.equal(spawnSync("bash", ["-n", script]).status, 0, "il tratto ritagliato non compila");
  const r = spawnSync("bash", [script], { env: { ...process.env, SALA_OPERATIVA_FILE: file }, encoding: "utf8", timeout: 60_000 });
  assert.ok(existsSync(out), `il tratto non è arrivato in fondo: ${r.stderr}`);
  return readFileSync(out, "utf8");
}

test("la catena vera: col monologo il vincolo arriva nel prompt del motore, col coro no", () => {
  const monologo = giro(sala(20, 18));
  assert.match(monologo, /## Vincolo Sala Operativa/);
  assert.match(monologo, /MONOLOGO DI UNA VOCE/);
  assert.match(monologo, /90% delle 20 righe/);
  const coro = giro(sala(20, 6));
  assert.doesNotMatch(coro, /Vincolo Sala Operativa/);
});
