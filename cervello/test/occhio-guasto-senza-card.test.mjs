#!/usr/bin/env node
// 🔴 AR-588 — il sito dei negozi non rispondeva da oltre cento giri e nessun guardiano portava il
// rosso in coda: la sentinella della cecità guarda solo i sensori «dati», il guardiano dei sensori
// spenti scartava i ciechi dicendo «li vede la sentinella cecità», la visita dava gli occhi verdi.
//
// Si esegue tutto sul registro VERO dei sensori (sensori-cecita.json, dove sito_uptime è cieco da
// centinaia di giri) e su una coda finta in una cartella temporanea: la coda di Nicola non si tocca.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cecitaOrfane, eventoCecitaOrfana, marcaSensoreCieco } from "../regole-sensori.mjs";
import { valutaRegole } from "../sentinella-dati.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const CECITA_VERA = join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/sensori-cecita.json");
const SENSORI = JSON.parse(readFileSync(CECITA_VERA, "utf8")).sensori;
const CIECHI_LUNGHI = Object.entries(SENSORI).filter(([, v]) => v.stato === "cieco" && (v.giri_ciechi || 0) >= 10).map(([k]) => k);

test("sul registro vero c'è almeno un occhio guasto da tanti giri (altrimenti questa prova non misura niente)", () => {
  assert.ok(CIECHI_LUNGHI.length >= 1, "nessun sensore cieco da ≥10 giri nel registro vero: rifai il banco");
});

test("un guasto lungo senza card è un orfano, qualunque sia la classe del sensore", () => {
  const orfani = cecitaOrfane(SENSORI, "# coda vuota\n");
  assert.deepEqual(orfani.map((o) => o.nome).sort(), [...CIECHI_LUNGHI].sort());
  const sito = orfani.find((o) => o.nome === "sito_uptime");
  if (sito) assert.match(sito.dettaglio, /503|HTTP/, "il dettaglio del guasto deve arrivare fino alla card");
});

test("il nome scritto per caso in un'altra card NON dà un padrone al guasto (serve la sua marca)", () => {
  const coda = CIECHI_LUNGHI.map((n) => `### #9 — una card che nomina ${n} di passaggio`).join("\n");
  assert.equal(cecitaOrfane(SENSORI, coda).length, CIECHI_LUNGHI.length);
  const conMarca = CIECHI_LUNGHI.map((n) => marcaSensoreCieco(n)).join("\n");
  assert.equal(cecitaOrfane(SENSORI, conMarca).length, 0, "con la marca della card il guasto ha un padrone");
});

test("un cieco da pochi giri non è ancora un orfano (il guasto passeggero non fa rumore)", () => {
  assert.equal(cecitaOrfane({ x: { stato: "cieco", giri_ciechi: 3 } }, "").length, 0);
});

test("la sentinella dei dati alza un rosso per l'occhio guasto senza card", () => {
  const orfani = cecitaOrfane(SENSORI, "");
  const ev = valutaRegole({ occhi_guasti_orfani: orfani }, {}).find((e) => e.chiave === "occhio_guasto_senza_card");
  assert.ok(ev, "nessuna regola della sentinella per il guasto senza card");
  assert.equal(ev.colore, "🔴");
  assert.deepEqual(ev, eventoCecitaOrfana(orfani));
});

/** Un mondo finto per il guardiano: il registro VERO dei sensori, motivi veri, coda finta. */
function mondo(coda = "# coda finta\n") {
  const dir = mkdtempSync(join(tmpdir(), "mycity-guasti-"));
  const f = { coda: join(dir, "coda.md") };
  writeFileSync(f.coda, coda);
  const env = { ...process.env, SENSORI_CECITA_FILE: CECITA_VERA, SENSORI_CODA_FILE: f.coda };
  const gira = (args = []) => {
    const r = spawnSync(process.execPath, [join(REPO, "cervello/sensori-spenti-check.mjs"), ...args], { cwd: REPO, encoding: "utf8", env });
    return { rc: r.status, out: `${r.stdout}${r.stderr}` };
  };
  return { f, gira };
}

test("il guardiano dei sensori spenti è ROSSO per il guasto senza card, e lo nomina", () => {
  const { gira } = mondo();
  const r = gira();
  assert.equal(r.rc, 1, `il guasto senza card doveva rendere rosso il guardiano: rc=${r.rc}\n${r.out}`);
  for (const n of CIECHI_LUNGHI) assert.ok(r.out.includes(n), `il rapporto non nomina ${n}`);
  assert.ok(!/li vede la sentinella cecità/.test(r.out), "la frase che passava il guasto al vicino è ancora lì");
});

test("con --accoda scrive UNA card per guasto, con la marca, e poi torna verde senza ripetersi", () => {
  const { f, gira } = mondo();
  const r1 = gira(["--accoda"]);
  const coda1 = readFileSync(f.coda, "utf8");
  for (const n of CIECHI_LUNGHI) {
    assert.ok(coda1.includes(marcaSensoreCieco(n)), `nessuna card per ${n}:\n${r1.out}`);
  }
  if (CIECHI_LUNGHI.includes("sito_uptime")) assert.match(coda1, /### 🔴 #\d+ — Il sito dei negozi non risponde da \d+ giri/);
  assert.match(coda1, /\*\*Cosa cambia:\*\*/);
  assert.match(coda1, /\*\*Se va bene:\*\*/);

  const r2 = gira(["--accoda"]);
  const coda2 = readFileSync(f.coda, "utf8");
  for (const n of CIECHI_LUNGHI) {
    assert.equal(coda2.split(marcaSensoreCieco(n)).length - 1, 1, `la card di ${n} si è duplicata`);
  }
  // La prova della scheda AR-588, rigiocata: ogni cieco da ≥10 giri è nominato in coda.
  for (const n of CIECHI_LUNGHI) assert.ok(coda2.includes(n));
  const r3 = gira();
  assert.notEqual(r3.out.includes("guasti da troppi giri"), true, "con la card in coda il guasto ha un padrone: non è più un buco");
  void r2;
});
