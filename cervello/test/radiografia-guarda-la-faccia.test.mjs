#!/usr/bin/env node
// 🧪 AR-133 — LA RADIOGRAFIA DELLA MACCHINA GUARDA ANCHE LA SUA FACCIA.
//
// Il difetto: le dimensioni di auto-radiografia guardavano il cervello (agenti, processi, sensori) e
// non la superficie da cui Nicola vede tutto e firma i 🔴. Nessuna lente chiedeva se i numeri mostrati
// dal Pannello sono la verità della memoria, o se un'azione rossa arriva alla firma vestita da rossa.
//
// Si esegue il workflow VERO in un motore finto, col freno della ricerca libero, e si guarda chi parte:
// un revisore per la superficie decisionale, con un senior che esiste davvero, il cui referto arriva
// nel risultato. Il caso scomodo l'ha portato la prova stessa: il workflow, così com'era su main dal
// 23/8, NON COMPILAVA (tre `` ` }), `` rimasti da un taglio): nessuna radiografia della macchina
// poteva partire, con o senza la lente nuova. La prima asserzione è quindi che il file compili.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { decidiPorta } from "../freno-ricerca.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, "..", "..");
const FILE = join(RADICE, ".claude", "workflows", "auto-radiografia.js");
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const LENTE = "superficie-decisionale";

function compila() {
  const testo = readFileSync(FILE, "utf8");
  return new AsyncFunction("args", "agent", "parallel", "pipeline", "phase", "log", "budget", "workflow", testo.replace(/^export const meta/m, "const meta"));
}

test("auto-radiografia compila: un workflow che non compila non radiografa niente", () => {
  assert.doesNotThrow(compila);
});

test("parte un revisore per la superficie decisionale, e il suo referto arriva nel risultato", async () => {
  const corpo = compila();
  const chiamate = [];
  const agent = async (prompt, o = {}) => {
    chiamate.push({ prompt, ...o });
    if (o.label === "freno-ricerca") return decidiPorta("auto-radiografia", { rc: 0 });
    if (o.label === `rivedi:${LENTE}` || o.label === `verifica:${LENTE}`)
      return { dimensione: LENTE, findings: [{ titolo: "Il Pannello mostra 0 ordini quando la fonte è cieca", severita: "grave", descrizione: "finto", causa_radice: "finto", fix: "finto", impatto_crescita: "alto", genera: "solo-report", verifica: { tipo: "umano" } }] };
    if (String(o.label || "").startsWith("rivedi:") || String(o.label || "").startsWith("verifica:"))
      return { dimensione: o.label.split(":")[1], findings: [] };
    return { scenari: [], ambiti: [] };
  };
  const parallel = (thunks) => Promise.all(thunks.map((t) => t().catch(() => null)));
  const pipeline = (items, ...stadi) =>
    Promise.all(items.map(async (it, i) => { try { let r = it; for (const s of stadi) r = await s(r, it, i); return r; } catch { return null; } }));
  const r = await corpo({}, agent, parallel, pipeline, () => {}, () => {}, { total: null }, { runId: "finto" });

  const revisore = chiamate.find((c) => c.label === `rivedi:${LENTE}`);
  assert.ok(revisore, "nessun revisore per la superficie decisionale: il Pannello resta fuori dalla radiografia della macchina");
  assert.ok(existsSync(join(RADICE, ".claude", "agents", `${revisore.agentType}.md`)), `il senior «${revisore.agentType}» non esiste: la lente finirebbe a un revisore generico`);
  assert.match(revisore.prompt, /Pannello/);
  assert.match(revisore.prompt, /🔴/, "la lente deve chiedere se le azioni rosse arrivano alla firma vestite da rosse");
  const dim = (r?.dimensioni || []).find((d) => d.key === LENTE);
  assert.ok(dim, "il referto della superficie decisionale non arriva nel risultato della radiografia");
  assert.equal(dim.findings.length, 1);
});
