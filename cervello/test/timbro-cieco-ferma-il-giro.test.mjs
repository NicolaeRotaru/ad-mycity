// AR-174 — il «90 su 100» che la macchina si dà da sola, contando gli errori che si dichiara.
//
// Due metà, due prove:
//   1) `verifica-avversariale.mjs` calcolava `timbroCieco` (confidenza ≥80, zero errori dichiarati,
//      refutazione senza sostanza) e non lo usava: il vincolo scattava solo sulla prosa boilerplate.
//      Una refutazione lunga e cortese che non mette in dubbio niente passava, voto 90 compreso.
//   2) la home mostrava il voto dichiarato da solo. Adesso accanto ci sono i numeri misurati che lo
//      possono smentire, e il semaforo non può essere verde quando lo smentiscono.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { giudicaAutoAnalisi } from "../verifica-avversariale.mjs";
import { contrappesoFiducia, repartiConAutonomia } from "../../pannello/src/lib/fiducia-contrappeso.ts";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// La variante scomoda: non attacca con «nessun…/tutto ok», è lunga, ed è comunque un timbro.
const TIMBRO_CORTESE = {
  data: "2026-12-11 08:00",
  voto_fiducia: 90,
  refutazione: "Ho verificato le entità principali del giro: risultano coerenti con le fonti disponibili e con i numeri dello stato.",
  errori_giro: [],
};

test("il timbro cieco ferma il giro anche quando la prosa non è boilerplate", () => {
  const v = giudicaAutoAnalisi(TIMBRO_CORTESE);
  assert.equal(v.refutazione_vuota, false, "la prosa non è boilerplate: con la regola vecchia passava");
  assert.equal(v.timbro_cieco, true);
  assert.equal(v.blocca, true, "voto 90, zero errori, nessuna sfida: è un timbro e deve fermare il giro");
});

test("il comando del giro (--gate) esce 1 e stampa il vincolo sul timbro cieco", () => {
  const dir = mkdtempSync(join(tmpdir(), "timbro-"));
  const f = join(dir, "auto-analisi.json");
  writeFileSync(f, JSON.stringify(TIMBRO_CORTESE));
  const r = spawnSync(process.execPath, [join(REPO, "cervello/verifica-avversariale.mjs"), "--gate"], {
    env: { ...process.env, AUTO_ANALISI_FILE: f },
    encoding: "utf8",
  });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /TIMBRO CIECO/);
});

test("una refutazione che smonta davvero, o errori dichiarati, o un voto sotto 80: nessun timbro", () => {
  const vera = JSON.parse(readFileSync(join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/auto-analisi.json"), "utf8"));
  if (/smontare|ricalcolat|punto debole/i.test(String(vera.refutazione || ""))) {
    assert.equal(giudicaAutoAnalisi(vera).timbro_cieco, false, "l'auto-analisi vera smonta tre affermazioni: non è un timbro");
  }
  assert.equal(giudicaAutoAnalisi({ ...TIMBRO_CORTESE, errori_giro: ["il numero degli ordini era senza fonte: declassato"] }).timbro_cieco, false);
  assert.equal(giudicaAutoAnalisi({ ...TIMBRO_CORTESE, voto_fiducia: 70 }).timbro_cieco, false);
  assert.equal(giudicaAutoAnalisi({ ...TIMBRO_CORTESE, refutazione: TIMBRO_CORTESE.refutazione + " Ho ricalcolato gli ordini da Supabase: erano 0, non 1." }).blocca, false);
});

test("la home: accanto al voto dichiarato i numeri misurati, e il semaforo non è verde se lo smentiscono", () => {
  const smentita = contrappesoFiducia({ fiducia: 90, votoOnesto: 40, repartiAutonomi: 0, repartiTotali: 14 });
  assert.equal(smentita.smentita, true);
  assert.notEqual(smentita.semaforo, "verde");
  assert.match(smentita.stat, /fiducia 90\/100/);
  assert.match(smentita.stat, /salute misurata 40\/100/, "il voto onesto deve stare accanto al voto dichiarato");
  assert.match(smentita.stat, /autonomia 0\/14/, "i reparti con autonomia guadagnata devono stare accanto al voto dichiarato");
  // Ogni barriera da sola (scorciatoia 39: la seconda non deve coprire il buco della prima).
  const soloSalute = contrappesoFiducia({ fiducia: 90, votoOnesto: 40, repartiAutonomi: 3, repartiTotali: 14 });
  assert.equal(soloSalute.smentita, true, "50 punti sotto, con reparti autonomi: lo smentisce la salute da sola");
  assert.notEqual(soloSalute.semaforo, "verde");
  const soloAutonomia = contrappesoFiducia({ fiducia: 90, votoOnesto: 85, repartiAutonomi: 0, repartiTotali: 14 });
  assert.equal(soloAutonomia.smentita, true, "salute vicina ma nessun reparto autonomo: lo smentisce l'autonomia da sola");
  const regge = contrappesoFiducia({ fiducia: 80, votoOnesto: 75, repartiAutonomi: 2, repartiTotali: 14 });
  assert.equal(regge.smentita, false);
  assert.equal(regge.semaforo, "verde");
  const cieca = contrappesoFiducia({ fiducia: 90, votoOnesto: null, repartiAutonomi: null, repartiTotali: null });
  assert.notEqual(cieca.semaforo, "verde", "senza misure il voto dichiarato non si promuove da solo a verde");
  assert.match(cieca.stat, /non letta/);
});

test("i reparti con autonomia si contano dalla calibrazione vera", () => {
  const cal = JSON.parse(readFileSync(join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/calibrazione.json"), "utf8"));
  const a = repartiConAutonomia(cal.per_reparto);
  assert.ok(a && a.totali > 0, "la calibrazione vera ha reparti");
  assert.equal(a.autonomi, cal.per_reparto.filter((r) => r.autonomia === "media" || r.autonomia === "alta").length);
});
