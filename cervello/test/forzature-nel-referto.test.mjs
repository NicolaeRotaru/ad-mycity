#!/usr/bin/env node
// 🚪 AR-742 — il conto dei commit forzati vive in `.git/registro-cancelli.log`: giusto, ma il numero
// non usciva dalla macchina che lo scrive e ripartiva da zero a ogni clone. La visita della salute
// esegue `cancelli-commit.mjs rapporto --json --specchio <memoria>`, così il conto di questa copia si
// copia nello specchio in memoria, e poi legge lo specchio: il numero viaggia col repository.
//
// IL CASO SCOMODO, quello che il collaudo dell'11/12 ha bocciato: una copia NUOVA (worktree, sessione
// cloud: oggi il caso normale) non ha il registro in .git. La prima versione leggeva «0 commit visti»
// come «zero forzature» ed era verde, con un commit forzato quella mattina nella storia. Qui la copia
// nuova si mette in scena davvero: il comando vero, su una cartella git vuota, senza registro.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONTROLLI, documentoSalute, giudicaForzature } from "../salute.mjs";
import { rigaRegistro } from "../cancelli-commit.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const ADESSO = Date.UTC(2026, 11, 11, 10, 0);
const OGGI = "2026-12-11 09:15";
const rapporto = (o, code = 0) => ({ partito: true, code, out: JSON.stringify(o), ms: 5 });
const RECENTE = { letto: true, totale: 41, controllati: 39, bypass: 2, tutti_bypass: [
  { quando: "2026-09-01 08:00", sha: "aaa1111", esito: "bypass", motivo: "vecchio" },
  { quando: OGGI, sha: "57a2855fc", esito: "bypass", motivo: "i cancelli non sono passati di qui" },
] };
const CONTROLLO = CONTROLLI.find((x) => x.id === "cervello.forzature");

/**
 * Una copia in una cartella temporanea: una cartella git (vuota = copia nuova, oppure con il suo
 * registro) e il posto dello specchio. `esegui` lancia il comando VERO puntato su quella cartella.
 */
function copia({ registro = null, specchio = null } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "mycity-forzature-"));
  const gitDir = join(dir, "git");
  spawnSync("mkdir", ["-p", gitDir]);
  if (registro) writeFileSync(join(gitDir, "registro-cancelli.log"), registro.map(rigaRegistro).join("\n") + "\n");
  const fileSpecchio = join(dir, "cancelli-commit.json");
  if (specchio) writeFileSync(fileSpecchio, JSON.stringify(specchio));
  const esegui = (file, args) => {
    const r = spawnSync(process.execPath, [join(REPO, "cervello", file), ...args, "--git-dir", gitDir], { cwd: REPO, encoding: "utf8", timeout: 30_000 });
    return { partito: true, code: r.status, out: `${r.stdout || ""}${r.stderr || ""}`, ms: 1 };
  };
  return { esegui, fileSpecchio };
}

const docDi = (r) => {
  const v = { risultati: [r], rotti: r.esito === "rotto" ? [r] : [], guasti: [], nonVisti: r.esito === "nonvisto" ? [r] : [], buoni: r.esito === "ok" ? [r] : [], copertura: 1, cronicita: { conto: {} }, precedente: { ultime: {}, storico: [] } };
  return documentoSalute(v, { casa: "claude", modo: "pieno", quando: "2026-12-11 11:00", istante: "2026-12-11T10:00:00Z", env: {} });
};

test("IL CASO DEL COLLAUDO: copia nuova senza registro e senza specchio → ⚪, mai verde", async () => {
  const { esegui, fileSpecchio } = copia();
  const e = await CONTROLLO.prova({ esegui, adessoMs: ADESSO, specchio: join(fileSpecchio + ".assente") });
  assert.notEqual(e.esito, "ok", "«0 su 0 commit visti» detto verde: zero visti non è zero forzati");
  assert.equal(e.esito, "nonvisto");
  assert.match(e.detto, /copia nuova/);
  assert.equal(docDi({ id: CONTROLLO.id, ...e }).ultime.claude.commit_forzati, undefined, "un ⚪ non scrive «0 forzati» nel referto");
});

test("copia nuova, ma lo specchio in memoria ha visto la forzatura di stamattina → rosso col commit", async () => {
  const specchio = { macchine: { vps: { aggiornato: OGGI, registro_locale: { totale: 41, bypass: 1 }, bypass_visti: [{ quando: OGGI, sha: "57a2855fc", motivo: "i cancelli non sono passati di qui" }] } } };
  const { esegui, fileSpecchio } = copia({ specchio });
  const e = await CONTROLLO.prova({ esegui, adessoMs: ADESSO, specchio: fileSpecchio });
  assert.equal(e.esito, "rotto", `il conto viaggia con la memoria: la copia nuova deve vedere 57a2855fc (${e.detto})`);
  assert.match(e.detto, /57a2855fc/);
  assert.equal(e.dati.fonte, "lo specchio in memoria");
  assert.deepEqual(docDi({ id: CONTROLLO.id, ...e }).ultime.claude.commit_forzati, { recenti: 1, totale: 1, visti: 41 });
});

test("la visita copia il conto di questa copia nello specchio: il numero esce da .git", async () => {
  const { esegui, fileSpecchio } = copia({ registro: [
    { quando: "2026-12-10 18:00", sha: "bbb2222", esito: "controllato" },
    { quando: OGGI, sha: "57a2855fc", esito: "bypass", motivo: "i cancelli non sono passati di qui" },
  ] });
  assert.equal(existsSync(fileSpecchio), false);
  const e = await CONTROLLO.prova({ esegui, adessoMs: ADESSO, specchio: fileSpecchio });
  assert.equal(e.esito, "rotto");
  assert.ok(existsSync(fileSpecchio), "lo specchio non è nato: il conto resta dentro .git");
  const sp = JSON.parse(readFileSync(fileSpecchio, "utf8"));
  assert.ok(Object.values(sp.macchine).some((m) => m.bypass_visti.some((b) => b.sha === "57a2855fc")));
});

test("una forzatura recente è un rosso col numero; solo vecchie è verde col totale", () => {
  const e = giudicaForzature(rapporto(RECENTE), { adessoMs: ADESSO });
  assert.equal(e.esito, "rotto");
  assert.match(e.detto, /57a2855fc/);
  assert.deepEqual({ visti: e.dati.visti, forzati: e.dati.forzati, recenti: e.dati.recenti }, { visti: 41, forzati: 2, recenti: 1 });
  const vecchio = { ...RECENTE, bypass: 1, tutti_bypass: [RECENTE.tutti_bypass[0]] };
  const v = giudicaForzature(rapporto(vecchio), { adessoMs: ADESSO });
  assert.equal(v.esito, "ok");
  assert.match(v.detto, /i forzati sono 1/);
});

test("la stessa forzatura vista qui e nello specchio si conta una volta sola", () => {
  const specchio = { macchine: { claude: { registro_locale: { totale: 41 }, bypass_visti: RECENTE.tutti_bypass } } };
  const e = giudicaForzature(rapporto(RECENTE), { specchio, adessoMs: ADESSO });
  assert.equal(e.dati.forzati, 2);
});

test("registro illeggibile e niente specchio: ⚪; rapporto non partito: guasto", () => {
  assert.equal(giudicaForzature(rapporto({ letto: false, totale: null }, 2), { adessoMs: ADESSO }).esito, "nonvisto");
  assert.equal(giudicaForzature({ partito: false, motivo: "manca il file" }).esito, "guasto");
});
