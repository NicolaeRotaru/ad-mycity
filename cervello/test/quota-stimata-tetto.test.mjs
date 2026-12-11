// AR-746 — il conto della spesa non distingueva una misura da un pavimento, e nessun guardiano se ne
// accorgeva: la quota di run MISURATI è zero da sempre, e lo diceva solo una riga stampata.
//
// Adesso c'è un tetto sulla quota di run STIMATI (cervello/costo-stime-tetto.json) che scende e non
// risale. Queste prove fanno girare i comandi VERI (`costo-ai.mjs --tetto-misura` e `metabolismo.mjs`)
// su un registro finto, nel caso che capita da solo: la misura arriva, il tetto scende, poi la misura
// si scollega.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { abbassaTetto, quotaStimata, verdettoQuotaStimata } from "../costo-ai.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const stimato = (t = 50000) => ({ quando: "2026-12-11 10:00", tipo: "giro", token: t, stima_grezza: true });
const misurato = (t = 41234) => ({ quando: "2026-12-11 10:00", tipo: "giro", token: t });

function banco(voci, tetto = 100) {
  const dir = mkdtempSync(join(tmpdir(), "quota-stimata-"));
  const costo = join(dir, "costo-ai.json");
  const tettoF = join(dir, "tetto.json");
  const scrivi = (v) => writeFileSync(costo, JSON.stringify({ oggi: { data: "2026-12-11", runs: v.length, token_totali: 0, durata_sec_totale: 0, voci: v }, storico_giorni: [] }));
  scrivi(voci);
  writeFileSync(tettoF, JSON.stringify(tetto == null ? { _cosa_e: "x" } : { _cosa_e: "x", tetto_quota_stimata_pct: tetto }));
  const env = { ...process.env, COSTO_AI_FILE: costo, COSTO_MISURA_TETTO_FILE: tettoF };
  delete env.SUPABASE_URL;
  delete env.SUPABASE_SERVICE_KEY;
  const lancia = (file, ...a) => spawnSync(process.execPath, [join(REPO, "cervello", file), ...a], { env, encoding: "utf8" });
  return { scrivi, lancia, tetto: () => JSON.parse(readFileSync(tettoF, "utf8")).tetto_quota_stimata_pct, rompi: () => writeFileSync(tettoF, JSON.stringify({ _cosa_e: "x" })) };
}

test("la quota e il verdetto, puri", () => {
  assert.equal(quotaStimata([stimato(), stimato(), misurato(), misurato()]).quota_pct, 50);
  assert.equal(verdettoQuotaStimata({ quota_pct: 100, tetto_pct: 100 }).esito, "ok");
  assert.equal(verdettoQuotaStimata({ quota_pct: 100, tetto_pct: 50 }).esito, "rosso");
  assert.equal(verdettoQuotaStimata({ quota_pct: null, tetto_pct: 100 }).esito, "cieco", "zero run con un numero non è un verde");
  assert.equal(verdettoQuotaStimata({ quota_pct: 10, tetto_pct: undefined }).esito, "cieco", "senza tetto leggibile non è un verde");
  assert.equal(abbassaTetto(100, 50), 50);
  assert.equal(abbassaTetto(50, 100), 50, "il tetto non risale");
  assert.equal(abbassaTetto(undefined, 10), null, "senza tetto non se ne inventa uno");
});

test("oggi (tutto stimato, tetto 100) il controllo nasce verde", () => {
  const b = banco([stimato(), stimato(), stimato()]);
  assert.equal(b.lancia("costo-ai.mjs", "--tetto-misura").status, 0);
  assert.equal(b.lancia("metabolismo.mjs", "--json").status, 0);
});

test("la misura arriva, il tetto scende; la misura si scollega, il controllo e il metabolismo diventano rossi", () => {
  const b = banco([stimato(), misurato()]);
  assert.equal(b.lancia("costo-ai.mjs", "--tetto-misura", "--aggiorna").status, 0);
  assert.equal(b.tetto(), 50, "metà dei run misurati: il tetto scende a 50");
  b.scrivi([stimato(), stimato(), stimato()]);
  const r = b.lancia("costo-ai.mjs", "--tetto-misura");
  assert.equal(r.status, 1, `la misura si è scollegata: deve essere rosso\n${r.stdout}${r.stderr}`);
  const m = b.lancia("metabolismo.mjs", "--json");
  assert.equal(m.status, 1, "il metabolismo, che il giro legge come sensore, non può restare verde");
  assert.equal(JSON.parse(m.stdout).quota_stimata.esito, "rosso");
  assert.equal(b.lancia("costo-ai.mjs", "--tetto-misura", "--aggiorna").status, 0);
  assert.equal(b.tetto(), 50, "rilanciare --aggiorna con la quota alta non rialza il tetto");
});

test("togliere il tetto dal file non lo fa ripartire da capo", () => {
  const b = banco([stimato(), misurato()]);
  b.rompi();
  assert.equal(b.lancia("costo-ai.mjs", "--tetto-misura", "--aggiorna").status, 2, "senza tetto leggibile il comando si rifiuta di scriverne uno");
  assert.equal(b.lancia("costo-ai.mjs", "--tetto-misura").status, 2, "e il controllo è cieco, non verde");
});

test("il tetto vero è leggibile e il registro vero sta sotto", () => {
  const conf = JSON.parse(readFileSync(join(REPO, "cervello/costo-stime-tetto.json"), "utf8"));
  assert.equal(typeof conf.tetto_quota_stimata_pct, "number");
  const vero = JSON.parse(readFileSync(join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/costo-ai.json"), "utf8"));
  const v = verdettoQuotaStimata({ quota_pct: quotaStimata(vero.oggi?.voci || []).quota_pct, tetto_pct: conf.tetto_quota_stimata_pct });
  assert.notEqual(v.esito, "rosso", `il tetto deve nascere verde sul registro vero: ${v.motivo}`);
});
