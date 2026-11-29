// R06-003 (secondo giro) — il tetto della quota senza misura conta la stessa popolazione della
// copertura, e si abbassa su una settimana di giorni, non sul giorno di oggi da solo.
// Il costo-ai vero gira su un registro e un tetto temporanei (COSTO_AI_FILE, COSTO_MISURA_TETTO_FILE)
// con un orologio finto: nessun file della memoria viene toccato.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as costo from "../costo-ai.mjs";

const COSTO_AI = join(dirname(fileURLToPath(import.meta.url)), "..", "costo-ai.mjs");
const ADESSO = "2026-11-29T10:00:00Z"; // a Piacenza le 11:00 del 29/11
const OGGI = "2026-11-29";
const OROLOGIO = `const T = Date.parse(process.env.OROLOGIO_FINTO); const D = Date;
class DataFinta extends D { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
globalThis.Date = DataFinta;\n`;

const MISURATO = { quando: `${OGGI} 10:00`, tipo: "giro", token: 42137, durata_sec: 10 };
const STIMATO = { quando: `${OGGI} 10:00`, tipo: "giro", token: 50000, stima_grezza: true, durata_sec: 10 };
const SALTATO = { quando: `${OGGI} 10:00`, tipo: "giro", token: 0, durata_sec: 1 };

function abbassa({ vociOggi, storico = [], tetto = 100 }) {
  const dir = mkdtempSync(join(tmpdir(), "r06-tetto-finestra-"));
  const registro = join(dir, "costo-ai.json");
  const fileTetto = join(dir, "tetto.json");
  writeFileSync(join(dir, "orologio.mjs"), OROLOGIO);
  writeFileSync(registro, JSON.stringify({ soglia_giornaliera_token: 2_000_000, oggi: { data: OGGI, runs: vociOggi.length, token_totali: 0, durata_sec_totale: 0, voci: vociOggi }, storico_giorni: storico }));
  writeFileSync(fileTetto, JSON.stringify({ tetto, aggiornato: "2026-11-01" }));
  const env = { ...process.env, COSTO_AI_FILE: registro, COSTO_MISURA_TETTO_FILE: fileTetto, OROLOGIO_FINTO: ADESSO };
  const r = spawnSync(process.execPath, ["--import", pathToFileURL(join(dir, "orologio.mjs")).href, COSTO_AI, "--abbassa-tetto-misura"], { encoding: "utf8", env, timeout: 60_000 });
  return { uscita: r.status, tetto: JSON.parse(readFileSync(fileTetto, "utf8")).tetto, stdout: r.stdout };
}
const giorno = (con_numero, misurati, i) => ({ data: `2026-11-${String(28 - i).padStart(2, "0")}`, copertura: { con_numero, misurati } });

test("i giri saltati (token 0) non sono «senza misura»: misurati e saltati non fanno rosso col tetto a 0", () => {
  const voci = [...Array(12).fill(MISURATO), ...Array(12).fill(SALTATO)];
  assert.equal(costo.quotaSenzaMisura(voci).quota_pct, 0, "la copertura dice 100%: la quota senza misura è 0");
  assert.equal(costo.verdettoQuotaStimati({ voci, tetto: 0 }).ok, true, "col tetto a 0 è verde, non un rosso falso");
  assert.equal(costo.verdettoQuotaStimati({ voci: [...Array(11).fill(MISURATO), STIMATO, SALTATO], tetto: 0 }).ok, false, "uno stimato vero resta rosso");
});

test("il primo giro del giorno, stimato, non è un rosso: troppo presto per giudicare", () => {
  const v = costo.verdettoQuotaStimati({ voci: [STIMATO], tetto: 30 });
  assert.notEqual(v.ok, false, "un giro solo non giudica il giorno");
  assert.equal(costo.verdettoQuotaStimati({ voci: [MISURATO, MISURATO, STIMATO, STIMATO], tetto: 30 }).ok === false, false, "2 su 4 non è ancora un giorno");
  const giornoVero = [...Array(6).fill(MISURATO), ...Array(4).fill(STIMATO)];
  assert.equal(costo.verdettoQuotaStimati({ voci: giornoVero, tetto: 30 }).ok, false, "10 giri col 40% contro un tetto di 30: rosso vero");
});

test("un run senza nessun numero resta «senza misura»: solo il token 0 è un giro saltato", () => {
  const senzaNumero = { quando: `${OGGI} 10:00`, tipo: "giro", token: null, durata_sec: 1 };
  assert.equal(costo.quotaSenzaMisura([MISURATO, senzaNumero]).quota_pct, 50);
});

test("un giorno solo con un run misurato non porta il tetto a 0", () => {
  const r = abbassa({ vociOggi: [MISURATO], tetto: 100 });
  assert.equal(r.uscita, 0);
  assert.equal(r.tetto, 100, "un giorno solo non abbassa il tetto");
});

test("una settimana di giorni misurabili abbassa il tetto al giorno peggiore", () => {
  // oggi 4 misurati su 4 (0%); sei giorni nello storico: il peggiore ha 1 stimato su 4 (25%).
  const storico = [giorno(4, 4, 0), giorno(4, 3, 1), giorno(4, 4, 2), giorno(4, 4, 3), giorno(4, 4, 4), giorno(4, 4, 5)];
  const r = abbassa({ vociOggi: [MISURATO, MISURATO, MISURATO, MISURATO], storico, tetto: 100 });
  assert.equal(r.uscita, 0);
  assert.equal(r.tetto, 25, "scende alla quota del giorno peggiore, non a 0");
});

test("sette giorni ma pochi giri: il tetto non si tocca", () => {
  const storico = Array.from({ length: 6 }, (_, i) => giorno(1, 1, i));
  const r = abbassa({ vociOggi: [MISURATO], storico, tetto: 100 });
  assert.equal(r.tetto, 100, "7 giri in 7 giorni sono sotto il minimo");
});
