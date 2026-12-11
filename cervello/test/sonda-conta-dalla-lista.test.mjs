#!/usr/bin/env node
// 🧪 AR-726 — LA SONDA DEL VOLANO CONTA I DIFETTI DALLA LISTA, NON DAL RIASSUNTO SCRITTO NEL FILE.
//
// Il difetto: `difetti_aperti` e `difetti_chiusi` dello storico della salute venivano da
// `cantiere.meta.aperti` / `cantiere.meta.chiusi`, numeri scritti dentro il registro da chi l'aveva
// toccato per ultimo. Il 15/8 il meta diceva 184 aperti, il lavoro vero era 240.
//
// Il caso che morde è proprio quello: un registro il cui `meta` mente (dice meno di quanto c'è). Si
// esegue la sonda INTERA su un banco (non solo la funzione), perché il difetto stava nel collegamento
// fra il conto e lo storico: si legge quello che la sonda ha scritto davvero.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { contiDelCantiere } from "../sonda-volano.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const SONDA = join(QUI, "..", "sonda-volano.mjs");

// 5 schede da fare (aperto, in-corso, da-riverificare) e 3 chiuse; il meta dice 2 e 1.
const scheda = (id, stato) => ({ id, stato, titolo: `scheda ${id}`, gravita: "minore", nato: "2026-12-01 10:00", ...(stato === "chiuso" ? { chiuso_il: "2026-12-02 10:00" } : {}) });
const CANTIERE = {
  meta: { aperti: 2, chiusi: 1 },
  difetti: [
    scheda("AR-1", "aperto"), scheda("AR-2", "aperto"), scheda("AR-3", "in-corso"),
    scheda("AR-4", "da-riverificare"), scheda("AR-5", "aperto"),
    scheda("AR-6", "chiuso"), scheda("AR-7", "chiuso"), scheda("AR-8", "chiuso"),
  ],
};

test("il conto viene dalla lista: tutto ciò che non è chiuso resta da fare, il meta non conta", () => {
  assert.deepEqual({ ...contiDelCantiere(CANTIERE), motivo: undefined }, { aperti: 5, chiusi: 3, letto: true, motivo: undefined });
  const cieco = contiDelCantiere({ meta: { aperti: 7 } });
  assert.equal(cieco.aperti, null, "una lista che non c'è non è uno zero, e nemmeno il 7 scritto nel meta");
  assert.equal(cieco.letto, false);
});

test("la sonda intera, su un registro col meta che mente, scrive nello storico i numeri della lista", () => {
  const vault = mkdtempSync(join(tmpdir(), "sonda-726-"));
  writeFileSync(join(vault, "cantiere-difetti.json"), JSON.stringify(CANTIERE));
  writeFileSync(join(vault, "storico-salute.json"), JSON.stringify({ serie: [] }));
  const r = spawnSync(process.execPath, [SONDA], {
    env: { ...process.env, SONDA_VOLANO_VAULT: vault, SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" },
    encoding: "utf8",
    timeout: 120_000,
  });
  assert.equal(r.error, undefined, `la sonda non è partita: ${r.error?.message}`);
  const storico = JSON.parse(readFileSync(join(vault, "storico-salute.json"), "utf8"));
  const ultimo = (storico.serie || [])[storico.serie.length - 1];
  assert.ok(ultimo, `la sonda non ha scritto nessun punto nello storico (uscita ${r.status}: ${(r.stderr || "").slice(0, 300)})`);
  assert.equal(ultimo.difetti_aperti, 5, "lo storico riporta il meta del file invece della lista");
  assert.equal(ultimo.difetti_chiusi, 3, "lo storico riporta il meta del file invece della lista");
});
