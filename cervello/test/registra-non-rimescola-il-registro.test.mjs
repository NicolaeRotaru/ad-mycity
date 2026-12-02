// REGISTRARE UN FATTO NUOVO NON RIMESCOLA IL REGISTRO (trovato e riparato il 2026-12-01, firma di Nicola:
// «firmo il difetto del registro»).
//
// IL CASO VERO. Il 1/12 alle 21:41 l'AD ha registrato `avvisi.canale-nicola` con
// `node cervello/coerenza-fatti.mjs registra … --nuovo`. Il ramo `--nuovo` metteva in ordine alfabetico
// TUTTO l'elenco dei fatti. Il registro su main non è in ordine: una riga nuova è diventata 269 righe
// cambiate, e il guardiano della forma dei JSON (`cervello/forma-json.mjs`, «l'elenco riordinato») ha
// bocciato la ad-mycity#1163. Riparata a mano ricostruendo il file da main.
//
// LA REGOLA: un fatto nuovo va IN CODA. Chi c'era resta dov'era, con la stessa forma, così il diff
// mostra solo le righe cambiate davvero e nessun'altra sessione che tocca il registro va in conflitto.
//
// LA PROVA È ROSSA SUL CODICE VECCHIO: rimettendo `registro.fatti.sort((a, b) => a.id.localeCompare(b.id))`
// dopo il push, il primo caso fallisce (l'ordine diventa a.secondo, m.nuovo, z.primo).

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CF = join(REPO, "cervello/coerenza-fatti.mjs");

const fatto = (id, valore) => ({ id, nome: id, valore, fonte: "prova", aggiornato: "2026-07-17 00:00", storia: [], caccia: [], esenzioni: [] });

function registroDiProva() {
  const dir = mkdtempSync(join(tmpdir(), "registra-coda-"));
  const registro = join(dir, "registro.json");
  // Apposta NON in ordine alfabetico, come il registro vero su main.
  const dati = { versione: 1, aggiornato: "2026-07-17 00:00", fatti: [fatto("z.primo", "uno"), fatto("a.secondo", "due")] };
  writeFileSync(registro, `${JSON.stringify(dati, null, 2)}\n`, "utf8");
  const env = { ...process.env, COERENZA_FATTI_REGISTRO: registro, COERENZA_FATTI_REPORT: join(dir, "report.json") };
  return { dir, registro, dati, env };
}

const registra = (env, ...args) => spawnSync(process.execPath, [CF, "registra", ...args], { cwd: REPO, encoding: "utf8", env, timeout: 60_000 });

test("un fatto nuovo va in coda: chi c'era resta al suo posto", () => {
  const { dir, registro, env } = registroDiProva();
  try {
    const r = registra(env, "m.nuovo", "tre", "--nuovo", "--fonte", "prova");
    assert.equal(r.status, 0, `registra deve riuscire:\n${r.stdout}${r.stderr}`);
    const dopo = JSON.parse(readFileSync(registro, "utf8"));
    assert.deepEqual(dopo.fatti.map((f) => f.id), ["z.primo", "a.secondo", "m.nuovo"], "l'ordine di prima, più il fatto nuovo in fondo");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("i fatti che c'erano restano identici, byte per byte nella loro forma", () => {
  const { dir, registro, dati, env } = registroDiProva();
  try {
    const r = registra(env, "m.nuovo", "tre", "--nuovo", "--fonte", "prova");
    assert.equal(r.status, 0, `registra deve riuscire:\n${r.stdout}${r.stderr}`);
    const testo = readFileSync(registro, "utf8");
    const dopo = JSON.parse(testo);
    assert.deepEqual(dopo.fatti.slice(0, 2), dati.fatti, "i due fatti vecchi non cambiano di una virgola");
    // Il file intero è quello di prima con una sola differenza in cima (la data) e un fatto in coda:
    // stessa indentazione, stesso a-capo finale. È ciò che guarda `forma-json.mjs`.
    const atteso = { ...dati, aggiornato: dopo.aggiornato, fatti: [...dati.fatti, dopo.fatti[2]] };
    assert.equal(testo, `${JSON.stringify(atteso, null, 2)}\n`, "nessun'altra riga del file è cambiata");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("aggiornare un fatto che esiste non lo sposta", () => {
  const { dir, registro, env } = registroDiProva();
  try {
    const r = registra(env, "a.secondo", "due bis", "--fonte", "prova");
    assert.equal(r.status, 0, `registra deve riuscire:\n${r.stdout}${r.stderr}`);
    const dopo = JSON.parse(readFileSync(registro, "utf8"));
    assert.deepEqual(dopo.fatti.map((f) => f.id), ["z.primo", "a.secondo"], "stesso ordine, nessun fatto in più");
    assert.equal(dopo.fatti[1].valore, "due bis");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
