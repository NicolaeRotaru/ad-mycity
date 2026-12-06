// Il cartellino: chi timbra deve essere nella squadra, la riga ha la forma che l'ufficio legge.
// Esegui: node --test cervello/test/timbra.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { riga } from "../timbra.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(QUI, "..", "timbra.mjs");
const nomi = new Set(["AD", "tech", "dpo"]);

test("la riga ha la forma della Sala, con l'ora di Piacenza", () => {
  const r = riga({ senior: "@tech", tipo: "faccio", cosa: "riparo il carrello", quando: new Date("2026-12-06T22:05:00Z"), nomi });
  assert.equal(r, "- 2026-12-06 23:05 · @tech · FACCIO · riparo il carrello");
});

test("un nome fuori dalla squadra non timbra", () => {
  assert.throws(() => riga({ senior: "inventato", tipo: "FATTO", cosa: "x", nomi }), /non è nella squadra/);
  assert.throws(() => riga({ senior: "tech", tipo: "BOH", cosa: "x", nomi }), /tipo/);
  assert.throws(() => riga({ senior: "tech", tipo: "FATTO", cosa: "  ", nomi }), /manca cosa/);
});

test("PASSO-A porta il destinatario, e il punto · nel testo non rompe le colonne", () => {
  const r = riga({ senior: "tech", tipo: "PASSO-A", verso: "Nicola", cosa: "decidi · prova o cliente", quando: new Date("2026-07-01T10:00:00Z"), nomi });
  assert.equal(r, "- 2026-07-01 12:00 · @tech · PASSO-A · Nicola · decidi - prova o cliente");
  assert.throws(() => riga({ senior: "tech", tipo: "PASSO-A", verso: "sconosciuto", cosa: "x", nomi }), /PASSO-A/);
});

test("il comando scrive in fondo al file e rifiuta con exit 2", () => {
  const file = join(mkdtempSync(join(tmpdir(), "cartellino-")), "C.md");
  const env = { ...process.env, CARTELLINO_FILE: file };
  execFileSync("node", [SCRIPT, "AD", "FATTO", "prima", "timbratura"], { env });
  execFileSync("node", [SCRIPT, "tech", "FACCIO", "seconda"], { env });
  const righe = readFileSync(file, "utf8").split("\n").filter((l) => l.startsWith("- 2"));
  assert.equal(righe.length, 2);
  assert.match(righe[0], / · @AD · FATTO · prima timbratura$/);
  assert.throws(() => execFileSync("node", [SCRIPT, "inventato", "FATTO", "x"], { env, stdio: "pipe" }), (e) => e.status === 2);
});
