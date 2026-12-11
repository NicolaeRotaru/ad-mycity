#!/usr/bin/env node
// 🚪 AR-742 — il conto dei commit forzati vive in `.git/registro-cancelli.log`: giusto, ma il numero
// non usciva dalla macchina che lo scrive e ripartiva da zero a ogni clone. Adesso la visita della
// salute esegue `cancelli-commit.mjs rapporto --json` e porta il numero nel referto (salute.json),
// che viaggia con la memoria.
//
// Si esegue il controllo vero con l'uscita del rapporto iniettata, e il documento del referto.

import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTROLLI, documentoSalute, giudicaForzature } from "../salute.mjs";

const ADESSO = Date.UTC(2026, 11, 11, 10, 0);
const rapporto = (o, code = 0) => ({ partito: true, code, out: JSON.stringify(o), ms: 5 });
const RECENTE = { letto: true, totale: 41, controllati: 39, bypass: 2, tutti_bypass: [
  { quando: "2026-09-01 08:00", sha: "aaa1111", esito: "bypass", motivo: "vecchio" },
  { quando: "2026-12-11 09:15", sha: "57a2855fc", esito: "bypass", motivo: "i cancelli non sono passati di qui" },
] };

test("una forzatura recente è un rosso con il numero dentro", () => {
  const e = giudicaForzature(rapporto(RECENTE), { adessoMs: ADESSO });
  assert.equal(e.esito, "rotto");
  assert.match(e.detto, /57a2855fc/);
  assert.match(e.detto, /2 su 41/);
  assert.deepEqual(e.dati, { letto: true, visti: 41, forzati: 2, recenti: 1 });
});

test("solo forzature vecchie: verde, ma il totale si dice lo stesso", () => {
  const vecchio = { ...RECENTE, bypass: 1, tutti_bypass: [RECENTE.tutti_bypass[0]] };
  const e = giudicaForzature(rapporto(vecchio), { adessoMs: ADESSO });
  assert.equal(e.esito, "ok");
  assert.match(e.detto, /1 su 41/);
});

test("registro illeggibile: ⚪, mai uno zero rassicurante", () => {
  const e = giudicaForzature(rapporto({ letto: false, totale: null }, 2), { adessoMs: ADESSO });
  assert.equal(e.esito, "nonvisto");
  assert.equal(giudicaForzature({ partito: false, motivo: "manca il file" }).esito, "guasto");
});

test("il controllo è fra quelli della visita ed esegue proprio il rapporto dei cancelli", async () => {
  const c = CONTROLLI.find((x) => x.id === "cervello.forzature");
  assert.ok(c, "il controllo delle forzature non è nella visita: il numero resta dentro .git");
  const chiamate = [];
  const esegui = (file, args) => {
    chiamate.push([file, ...args].join(" "));
    return rapporto(RECENTE);
  };
  const e = await c.prova({ esegui, adessoMs: ADESSO });
  assert.deepEqual(chiamate, ["cancelli-commit.mjs rapporto --json"]);
  assert.equal(e.esito, "rotto");
  assert.equal(e.prova, "node cervello/cancelli-commit.mjs rapporto --json");
});

test("il numero entra nel referto (salute.json) e nello storico, non solo nella frase", async () => {
  const c = CONTROLLI.find((x) => x.id === "cervello.forzature");
  const e = await c.prova({ esegui: () => rapporto(RECENTE), adessoMs: ADESSO });
  const r = { id: c.id, organo: c.organo, titolo: c.titolo, impatto: c.impatto, ...e };
  const v = { risultati: [r], rotti: [r], guasti: [], nonVisti: [], buoni: [], copertura: 1, cronicita: { conto: {} }, precedente: { ultime: {}, storico: [] } };
  const doc = documentoSalute(v, { casa: "claude", modo: "pieno", quando: "2026-12-11 11:00", istante: "2026-12-11T10:00:00Z", env: {} });
  assert.deepEqual(doc.ultime.claude.commit_forzati, { recenti: 1, totale: 2, visti: 41 });
  assert.deepEqual(doc.storico.at(-1).commit_forzati, { recenti: 1, totale: 2, visti: 41 });
});
