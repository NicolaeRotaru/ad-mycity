#!/usr/bin/env node
// La porta dei sensori raccontava di aver scritto dove non aveva scritto: con la radice della memoria
// deviata il file finisce nella sabbiera, ma la spiegazione diceva «Scritto: <memoria vera>». Adesso la
// porta torna il percorso che la penna ha scritto davvero, e null quando non ha scritto.
//
// La memoria vera non si tocca: la radice è deviata su una cartella temporanea, e PRIMA di scrivere la
// prova chiede alla casa della memoria se la deviazione è accesa per quel percorso. Se non lo fosse,
// la prova si ferma senza scrivere niente.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(QUI, "..", "..");
const { scriviStatoSensore } = await import(join(REPO, "cervello", "stato-sensori.mjs"));
const { decidiDestinazione, ENV_RADICE, ENV_SOLA_LETTURA } = await import(join(REPO, "cervello", "casa-memoria.mjs"));

const DENTRO = join("MyCity-Vault", "90-Memoria-AI", "auto-coscienza", `_r06-prova-stato-sensori-${process.pid}.json`);
const VERO = join(REPO, DENTRO);

function conSabbiera(fn) {
  const sabbiera = mkdtempSync(join(tmpdir(), "r06-stato-sensori-"));
  const env = { [ENV_RADICE]: sabbiera };
  try {
    const dove = decidiDestinazione(VERO, { env });
    assert.equal(dove.deviato, true, "la deviazione deve essere accesa prima di scrivere: altrimenti non si scrive niente");
    assert.equal(existsSync(VERO), false, "il file di prova non esiste nella memoria vera");
    fn({ sabbiera, env });
    assert.equal(existsSync(VERO), false, "e non ci arriva: la memoria vera resta intatta");
  } finally {
    rmSync(sabbiera, { recursive: true, force: true });
  }
}

test("con la radice deviata la porta dice il percorso davvero scritto, non quello chiesto", () => {
  conSabbiera(({ sabbiera, env }) => {
    const esito = scriviStatoSensore(VERO, { ok: true }, { ambienteConfigurato: true, env });
    const atteso = join(sabbiera, DENTRO);
    assert.equal(esito.scritto, true);
    assert.equal(esito.path, atteso, "il percorso tornato è quello nella sabbiera");
    assert.ok(existsSync(atteso), "e il file sta davvero lì");
    assert.ok(esito.spiegazione.startsWith(`Scritto: ${atteso}`), `la spiegazione nomina il file scritto, non la memoria vera: ${esito.spiegazione}`);
  });
});

test("quando il freno della memoria ferma la scrittura il percorso tornato è null", () => {
  conSabbiera(({ env }) => {
    const esito = scriviStatoSensore(VERO, { ok: true }, { ambienteConfigurato: true, env: { ...env, [ENV_SOLA_LETTURA]: "1" } });
    assert.equal(esito.scritto, false);
    assert.equal(esito.path, null, "non ha scritto da nessuna parte: nessun percorso da raccontare");
    assert.ok(!esito.spiegazione.startsWith("Scritto"));
  });
});

test("senza ambiente configurato non scrive, e il percorso tornato è null", () => {
  conSabbiera(({ env }) => {
    const esito = scriviStatoSensore(VERO, { ok: true }, { ambienteConfigurato: false, motivo: "chiave assente", env });
    assert.equal(esito.scritto, false);
    assert.equal(esito.path, null);
    assert.match(esito.spiegazione, /chiave assente/);
  });
});
