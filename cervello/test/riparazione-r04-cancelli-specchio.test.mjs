#!/usr/bin/env node
// R04 · «Il conto dei commit forzati vive dentro .git, quindi non esce dalla macchina che lo scrive».
//
// IL FATTO. Il registro dei passaggi dai cancelli del commit sta in `.git/registro-cancelli.log`:
// non viaggia col repository, quindi il numero delle forzature sul server Nicola non lo vede, e a
// ogni clone nuovo riparte da zero.
//
// COSA PROVA. `node cervello/cancelli-commit.mjs rapporto --specchio <file> --macchina <nome>` copia
// il conto in un file FUORI da .git (qui: in una cartella temporanea, che fa la parte della memoria
// che il giro porta via dalla macchina), con una sezione per macchina. Le forzature si UNISCONO a
// quelle già viste: un clone nuovo col registro vuoto non azzera la storia, una seconda macchina si
// somma senza toccare la prima, rilanciare non crea doppioni. Uno specchio che c'è ma non si legge
// non si sovrascrive, e un registro che non si legge non scrive uno specchio di zeri: esce 2.
//
// Niente rete, niente repo veri: solo cartelle temporanee.
//
// NON-VACUITÀ. Col cancelli-commit.mjs di prima `--specchio` non esiste: il file non nasce e il
// primo caso è rosso.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MODULO = join(dirname(fileURLToPath(import.meta.url)), "..", "cancelli-commit.mjs");
const riga = (quando, sha, esito, motivo = "") => [quando, sha, esito, motivo].join("\t") + "\n";

function gitDirFinta(righe = null) {
  const g = join(mkdtempSync(join(tmpdir(), "r04-cancelli-")), ".git");
  mkdirSync(g, { recursive: true });
  if (righe !== null) writeFileSync(join(g, "registro-cancelli.log"), righe.join(""));
  return g;
}

function rapporto(gitDir, specchio, macchina) {
  return spawnSync(process.execPath, [MODULO, "rapporto", "--json", "--git-dir", gitDir, "--specchio", specchio, "--macchina", macchina], { encoding: "utf8", timeout: 30_000 });
}

const leggi = (f) => JSON.parse(readFileSync(f, "utf8"));
const shaDi = (s, m) => (s.macchine?.[m]?.bypass_visti || []).map((b) => b.sha).sort();

test("il conto esce da .git in uno specchio, e un clone nuovo col registro vuoto non lo azzera", () => {
  const fuori = mkdtempSync(join(tmpdir(), "r04-memoria-"));
  const specchio = join(fuori, "auto-coscienza", "cancelli-commit.json");

  const server = gitDirFinta([
    riga("2026-11-20 10:00", "aaa111", "controllato", "i cancelli sono passati"),
    riga("2026-11-21 23:40", "bbb222", "bypass", "i cancelli non sono passati di qui"),
    riga("2026-11-22 09:15", "ccc333", "controllato", "i cancelli sono passati"),
  ]);
  const r1 = rapporto(server, specchio, "vps");
  assert.equal(r1.status, 0, r1.stderr);
  assert.ok(existsSync(specchio), "lo specchio non è nato: il conto resta dentro .git");
  assert.ok(!specchio.startsWith(server), "lo specchio deve stare fuori dalla cartella git");
  let s = leggi(specchio);
  assert.equal(s.bypass_totali, 1);
  assert.deepEqual(shaDi(s, "vps"), ["bbb222"]);
  assert.equal(s.macchine.vps.registro_locale.controllati, 2);

  // Rilanciato sullo stesso registro: nessun doppione.
  assert.equal(rapporto(server, specchio, "vps").status, 0);
  assert.equal(leggi(specchio).bypass_totali, 1, "rilanciare non deve contare due volte la stessa forzatura");

  // Il server viene riclonato: registro vuoto. La forzatura di prima resta.
  const clone = gitDirFinta();
  assert.equal(rapporto(clone, specchio, "vps").status, 0);
  s = leggi(specchio);
  assert.equal(s.bypass_totali, 1, "un clone nuovo ha azzerato il conto delle forzature");
  assert.deepEqual(shaDi(s, "vps"), ["bbb222"]);

  // Nel clone nuovo arriva una forzatura: si somma a quella vecchia.
  writeFileSync(join(clone, "registro-cancelli.log"), riga("2026-11-28 02:05", "ddd444", "bypass", "il segno dei cancelli è vecchio di 900s"));
  assert.equal(rapporto(clone, specchio, "vps").status, 0);
  s = leggi(specchio);
  assert.equal(s.bypass_totali, 2);
  assert.deepEqual(shaDi(s, "vps"), ["bbb222", "ddd444"]);
});

test("una seconda macchina si somma senza toccare la prima", () => {
  const specchio = join(mkdtempSync(join(tmpdir(), "r04-memoria-")), "cancelli-commit.json");
  assert.equal(rapporto(gitDirFinta([riga("2026-11-21 23:40", "bbb222", "bypass")]), specchio, "vps").status, 0);
  assert.equal(rapporto(gitDirFinta([riga("2026-11-25 11:00", "eee555", "bypass"), riga("2026-11-25 11:05", "fff666", "non-applicabile")]), specchio, "cloud").status, 0);
  const s = leggi(specchio);
  assert.equal(s.bypass_totali, 2);
  assert.deepEqual(shaDi(s, "vps"), ["bbb222"]);
  assert.deepEqual(shaDi(s, "cloud"), ["eee555"]);
});

test("uno specchio che non si legge non si sovrascrive, e un registro illeggibile non scrive zeri", () => {
  const dir = mkdtempSync(join(tmpdir(), "r04-memoria-"));
  const rotto = join(dir, "cancelli-commit.json");
  writeFileSync(rotto, "{ questo non è json");
  const r = rapporto(gitDirFinta([riga("2026-11-21 23:40", "bbb222", "bypass")]), rotto, "vps");
  assert.equal(r.status, 2, `${r.stdout}\n${r.stderr}`);
  assert.equal(readFileSync(rotto, "utf8"), "{ questo non è json", "lo specchio illeggibile è stato sovrascritto");

  const nuovo = join(dir, "altro.json");
  const cieca = gitDirFinta();
  mkdirSync(join(cieca, "registro-cancelli.log")); // c'è, ma è una cartella: non si legge
  const r2 = rapporto(cieca, nuovo, "vps");
  assert.equal(r2.status, 2, `${r2.stdout}\n${r2.stderr}`);
  assert.ok(!existsSync(nuovo), "da un registro illeggibile è nato uno specchio");
});
