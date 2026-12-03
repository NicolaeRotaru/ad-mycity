#!/usr/bin/env node
// R04 · «Pubblichiamo con cinque canali e non leggiamo nessun risultato: i contenuti escono e spariscono».
//
// COSA PROVA. Il guardiano del glossario dei KPI (cervello/glossario-kpi-check.mjs) legge anche il
// calendario editoriale: un contenuto uscito davvero (`stato: "pubblicato"`) senza il riferimento del
// post, o senza la lettura del risultato a 24 ore e a 7 giorni, lo fa uscire ROSSO (1). Un calendario
// che non si legge lo fa uscire CIECO (2), mai verde. Un calendario dove niente è uscito, o dove ogni
// uscita ha il suo ritorno, lo lascia verde (0): non è un allarme che suona sempre.
//
// COME. Si lancia il guardiano vero, con un calendario finto in una cartella temporanea
// (CALENDARIO_EDITORIALE_FILE). Registro, glossario e Pannello sono quelli veri, in sola lettura: il
// guardiano chiude da solo le uscite prima di eseguire le vetrine. Le date sono relative all'istante
// della prova, quindi la prova non invecchia.
//
// NON-VACUITÀ. Riportato il guardiano a com'era (senza la lettura del calendario), il primo caso esce
// 0 invece di 1 e il terzo esce 0 invece di 2.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CERVELLO = join(dirname(fileURLToPath(import.meta.url)), "..");
const GUARDIANO = join(CERVELLO, "glossario-kpi-check.mjs");
const ORA = 3_600_000;

function lancia(fileCalendario) {
  const base = { ...process.env };
  for (const k of ["KPI_REGISTRO_FILE", "GLOSSARIO_KPI_FILE", "KPI_PANNELLO_SRC", "CALENDARIO_EDITORIALE_FILE"]) delete base[k];
  const r = spawnSync(process.execPath, [GUARDIANO, "--json"], { encoding: "utf8", env: { ...base, CALENDARIO_EDITORIALE_FILE: fileCalendario }, timeout: 120_000 });
  let j = null;
  try {
    j = JSON.parse(r.stdout);
  } catch {}
  return { ...r, j };
}

function calendario(voci) {
  const file = join(mkdtempSync(join(tmpdir(), "r04-ritorno-")), "calendario.json");
  writeFileSync(file, JSON.stringify(voci === undefined ? { _README: "senza voci" } : { voci }, null, 2));
  return file;
}

const fa = (ore) => new Date(Date.now() - ore * ORA).toISOString();
const voce = (id, extra) => ({ id, data: "2026-11-01", canale: "facebook", testo: "post finto", colore: "giallo", ...extra });

/** I motivi rossi della prova, voce per voce: { id: ["mai-letto", ...] } */
function motiviPerVoce(j) {
  const m = {};
  for (const p of j?.problemi || []) if (p.tipo === "senza-ritorno") (m[p.voce] ||= []).push(p.motivo);
  for (const k of Object.keys(m)) m[k].sort();
  return m;
}

test("un contenuto uscito senza ritorno fa ROSSO il guardiano, voce per voce, e solo quelle senza ritorno", () => {
  const file = calendario([
    voce("uscito-3g-senza-niente", { stato: "pubblicato", pubblicatoIl: fa(72) }),
    voce("uscito-1h-senza-riferimento", { stato: "pubblicato", pubblicatoIl: fa(1) }),
    voce("uscito-2h-con-riferimento", { stato: "pubblicato", pubblicatoIl: fa(2), riferimento: "123_456" }),
    voce("uscito-2g-letto", { stato: "pubblicato", pubblicatoIl: fa(48), riferimento: "123_457", risultati: [{ letto_il: fa(24), reach: 40 }] }),
    voce("uscito-8g-senza-seconda-lettura", { stato: "pubblicato", pubblicatoIl: fa(192), riferimento: "123_458", risultati: [{ letto_il: fa(168), reach: 40 }] }),
    voce("uscito-8g-letto-due-volte", { stato: "pubblicato", pubblicatoIl: fa(192), riferimento: "123_459", risultati: [{ letto_il: fa(168) }, { letto_il: fa(12) }] }),
    voce("uscito-data-illeggibile", { stato: "pubblicato", pubblicatoIl: "ieri sera", riferimento: "123_460" }),
    voce("programmato-vecchio", { stato: "programmato", pubblicatoIl: fa(500) }),
  ]);
  const r = lancia(file);
  assert.equal(r.status, 1, `${r.stdout}\n${r.stderr}`);
  assert.equal(r.j?.conti?.pubblicazioni, 7, JSON.stringify(r.j?.conti));
  assert.deepEqual(motiviPerVoce(r.j), {
    "uscito-3g-senza-niente": ["mai-letto", "senza-riferimento"],
    "uscito-1h-senza-riferimento": ["senza-riferimento"],
    "uscito-8g-senza-seconda-lettura": ["mai-letto"],
    "uscito-data-illeggibile": ["mai-letto"],
  });
  const testo = (r.j?.problemi || []).find((p) => p.voce === "uscito-8g-senza-seconda-lettura")?.messaggio || "";
  assert.match(testo, /7 giorni/, "la voce letta solo il primo giorno deve dire che manca la lettura a 7 giorni");
});

test("niente uscito, o ogni uscita col suo ritorno: il guardiano resta VERDE", () => {
  const vuoto = lancia(calendario([voce("programmato", { stato: "programmato" })]));
  assert.equal(vuoto.status, 0, `${vuoto.stdout}\n${vuoto.stderr}`);
  assert.equal(vuoto.j?.conti?.pubblicazioni, 0);

  const letti = lancia(
    calendario([
      voce("uscito-letto", { stato: "pubblicato", pubblicatoIl: fa(30), riferimento: "a1", risultati: [{ letto_il: fa(6) }] }),
      voce("uscito-adesso", { stato: "pubblicato", pubblicatoIl: fa(0.5), riferimento: "a2" }),
    ])
  );
  assert.equal(letti.status, 0, `${letti.stdout}\n${letti.stderr}`);
  assert.equal(letti.j?.conti?.pubblicazioni, 2);
});

test("un calendario che non si legge fa CIECO il guardiano, non verde", () => {
  const assente = lancia(join(mkdtempSync(join(tmpdir(), "r04-ritorno-")), "non-esiste.json"));
  assert.equal(assente.status, 2, `${assente.stdout}\n${assente.stderr}`);
  assert.ok((assente.j?.ciechi || []).some((c) => c.dove === "calendario editoriale"), JSON.stringify(assente.j?.ciechi));

  const senzaVoci = lancia(calendario(undefined));
  assert.equal(senzaVoci.status, 2, `${senzaVoci.stdout}\n${senzaVoci.stderr}`);
});
