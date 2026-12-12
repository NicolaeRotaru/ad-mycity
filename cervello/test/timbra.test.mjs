// Il cartellino: chi timbra deve essere nella squadra, la riga ha la forma che l'ufficio legge.
// Esegui: node --test cervello/test/timbra.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { riga, MAX_AFFIDO } from "../timbra.mjs";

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

test("una timbratura resta una riga sola e pulita, comunque sia scritta", () => {
  const r = riga({ senior: "tech", tipo: "FATTO", cosa: "a\n- 2026-01-01 00:00 · @dpo · FATTO · falso\r\nb <!-- La squadra scrive qui sotto --> ‮al contrario​", nomi });
  assert.ok(!/[\n\r]/.test(r), "un a capo farebbe nascere una timbratura falsa");
  assert.equal(r.split("·").length, 4, "un «·» nel testo farebbe colonne false");
  assert.ok(!/<!--|-->/.test(r));
  assert.ok(!/[‮​]/.test(r));
});

test("il testo si taglia a 160 caratteri veri, senza spezzare una emoji", () => {
  const cosa = "🧾".repeat(200);
  const r = riga({ senior: "tech", tipo: "FATTO", cosa, nomi });
  const testo = r.split(" · ").slice(3).join(" · ");
  assert.equal(Array.from(testo).length, 158); // 157 + «…»
  assert.ok(!testo.includes("�"));
  assert.ok(testo.endsWith("…"));
});

test("PASSO-A a se stessi non passa niente", () => {
  assert.throws(() => riga({ senior: "tech", tipo: "PASSO-A", verso: "@tech", cosa: "x", nomi }), /se stessi/);
});

test("il cartellino passa dal freno della memoria: deviato scrive altrove, in sola lettura non scrive", () => {
  const vero = join(QUI, "..", "..", "MyCity-Vault", "90-Memoria-AI", "CARTELLINO.md");
  const prima = existsSync(vero) ? readFileSync(vero, "utf8") : null;
  const radice = mkdtempSync(join(tmpdir(), "cartellino-freno-"));
  const base = { ...process.env };
  delete base.CARTELLINO_FILE;
  delete base.MYCITY_MEMORIA_SOLA_LETTURA;
  execFileSync("node", [SCRIPT, "tech", "FATTO", "prova", "deviata"], { env: { ...base, MYCITY_MEMORIA_ROOT: radice } });
  const trovati = readdirSync(radice, { recursive: true }).filter((f) => String(f).endsWith("CARTELLINO.md"));
  assert.equal(trovati.length, 1, "la timbratura deviata deve finire nella radice deviata");
  const testo = readFileSync(join(radice, String(trovati[0])), "utf8");
  assert.ok(testo.startsWith("---\n") && testo.includes("## Le timbrature"), "un cartellino nuovo nasce con la sua intestazione");
  assert.match(testo, /@tech · FATTO · prova deviata\n$/);
  assert.throws(
    () => execFileSync("node", [SCRIPT, "tech", "FATTO", "non", "scritta"], { env: { ...base, MYCITY_MEMORIA_SOLA_LETTURA: "1" }, stdio: "pipe" }),
    (e) => e.status === 3,
  );
  const dopo = existsSync(vero) ? readFileSync(vero, "utf8") : null;
  assert.equal(dopo, prima, "il cartellino vero non deve cambiare");
});

test("AFFIDA-A porta il collega chiamato, e si taglia più corto delle altre timbrature", () => {
  // Nicola, 11/12/2026: i fili della pianta vengono da queste righe. La forma è quella che l'ufficio legge (stato.ts).
  const r = riga({ senior: "AD", tipo: "affida-a", verso: "@dpo", cosa: "Registro dei trattamenti", quando: new Date("2026-12-11T20:30:00Z"), nomi });
  assert.equal(r, "- 2026-12-11 21:30 · @AD · AFFIDA-A · @dpo · Registro dei trattamenti");
  const lunga = riga({ senior: "AD", tipo: "AFFIDA-A", verso: "dpo", cosa: "x".repeat(300), nomi });
  const testo = lunga.split(" · ").pop();
  const n = Array.from(testo).length;
  assert.ok(n <= MAX_AFFIDO && n > MAX_AFFIDO - 5, `${n} caratteri: il tetto è ${MAX_AFFIDO}`);
  assert.ok(testo.endsWith("…"));
  // Le altre timbrature tengono il loro tetto di 160.
  const faccio = riga({ senior: "AD", tipo: "FACCIO", cosa: "x".repeat(300), nomi }).split(" · ").pop();
  assert.ok(Array.from(faccio).length > MAX_AFFIDO);
});

test("AFFIDA-A non si fa a Nicola, all'AD, a sé stessi o a un nome fuori squadra", () => {
  assert.throws(() => riga({ senior: "AD", tipo: "AFFIDA-A", verso: "Nicola", cosa: "x", nomi }), /AFFIDA-A vuole un collega/);
  assert.throws(() => riga({ senior: "tech", tipo: "AFFIDA-A", verso: "AD", cosa: "x", nomi }), /AFFIDA-A vuole un collega/);
  assert.throws(() => riga({ senior: "tech", tipo: "AFFIDA-A", verso: "inventato", cosa: "x", nomi }), /AFFIDA-A vuole un collega/);
  assert.throws(() => riga({ senior: "tech", tipo: "AFFIDA-A", verso: "tech", cosa: "x", nomi }), /a se stessi/);
});

test("il comando timbra anche AFFIDA-A, col collega come per PASSO-A", () => {
  const file = join(mkdtempSync(join(tmpdir(), "cartellino-")), "C.md");
  execFileSync("node", [SCRIPT, "AD", "AFFIDA-A", "tech", "Collaudo", "dei", "fili"], { env: { ...process.env, CARTELLINO_FILE: file } });
  const righe = readFileSync(file, "utf8").split("\n").filter((l) => l.startsWith("- 2"));
  assert.equal(righe.length, 1);
  assert.match(righe[0], / · @AD · AFFIDA-A · @tech · Collaudo dei fili$/);
});
