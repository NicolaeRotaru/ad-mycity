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
import { cecitaOrfane, eventoCecitaOrfana, marcaSensoreCieco, titoloCardGuasto } from "../regole-sensori.mjs";
import { valutaRegole } from "../sentinella-dati.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const CECITA_VERA = join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/sensori-cecita.json");
const REGISTRO = JSON.parse(readFileSync(CECITA_VERA, "utf8"));
const SENSORI = REGISTRO.sensori;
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

test("la sentinella dei dati alza la voce per l'occhio guasto senza card (gialla se la misura è ferma)", () => {
  const orfani = cecitaOrfane(SENSORI, "", { aggiornato: REGISTRO.aggiornato });
  const ev = valutaRegole({ occhi_guasti_orfani: orfani }, {}).find((e) => e.chiave === "occhio_guasto_senza_card");
  assert.ok(ev, "nessuna regola della sentinella per il guasto senza card");
  assert.equal(ev.colore, orfani.every((o) => o.misura_vecchia) ? "🟡" : "🔴");
  assert.deepEqual(ev, eventoCecitaOrfana(orfani));
});

/** Un mondo finto per il guardiano: il registro dei sensori (quello VERO, o uno dato), motivi veri, coda finta. */
function mondo(coda = "# coda finta\n", registro = null) {
  const dir = mkdtempSync(join(tmpdir(), "mycity-guasti-"));
  const f = { coda: join(dir, "coda.md"), cecita: CECITA_VERA };
  writeFileSync(f.coda, coda);
  if (registro) {
    f.cecita = join(dir, "cecita.json");
    writeFileSync(f.cecita, JSON.stringify(registro));
  }
  const env = { ...process.env, SENSORI_CECITA_FILE: f.cecita, SENSORI_CODA_FILE: f.coda };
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
  if (CIECHI_LUNGHI.includes("sito_uptime")) {
    // Il registro vero è fermo al 16/11 (manca la variabile del sito): il titolo dice che il CONTROLLO
    // è fermo, non che il sito è giù. È il titolo che il collaudo ha bocciato e la regista ha corretto a mano.
    assert.match(coda1, /### 🟡 #\d+ — Controlla se il sito dei negozi risponde: il controllo è fermo dal 16\/11/);
    assert.ok(!/— Il sito dei negozi non risponde da/.test(coda1), "il titolo esagera: dice giù un sito che nessuno misura dal 16/11");
  }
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

const ORA_PIACENZA = () => new Date().toLocaleString("sv-SE", { timeZone: "Europe/Rome" }).slice(0, 16);

test("il titolo distingue «controllo fermo» da «servizio giù»", () => {
  const fermo = titoloCardGuasto({ nome: "sito_uptime", giri: 219, misura_vecchia: "2026-11-16 01:35" });
  assert.equal(fermo, "Controlla se il sito dei negozi risponde: il controllo è fermo dal 16/11");
  const fresco = titoloCardGuasto({ nome: "sito_uptime", giri: 12, misura_vecchia: null });
  assert.equal(fresco, "Il sito dei negozi non risponde da 12 giri");
});

test("un registro non riscritto da ore rende vecchia ogni misura, anche senza la nota «non misurato qui»", () => {
  const sensori = { sito_uptime: { stato: "cieco", giri_ciechi: 40, ultimo_ok: "2026-11-01 10:00", dettaglio: "HTTP 503" } };
  const adessoMs = Date.UTC(2026, 11, 11, 10, 0);
  assert.equal(cecitaOrfane(sensori, "", { aggiornato: "2026-11-16 01:35", adessoMs })[0].misura_vecchia, "2026-11-16 01:35");
  assert.equal(cecitaOrfane(sensori, "", { aggiornato: "2026-12-11 10:30", adessoMs })[0].misura_vecchia, null);
  const ev = eventoCecitaOrfana(cecitaOrfane(sensori, "", { aggiornato: "2026-11-16 01:35", adessoMs }));
  assert.equal(ev.colore, "🟡", "un controllo fermo non è un rosso: il servizio potrebbe essere su");
  assert.match(ev.titolo, /fermo dal 16\/11/);
});

test("con una misura DI ADESSO il guardiano scrive il titolo rosso «non risponde da N giri»", () => {
  const registro = { aggiornato: ORA_PIACENZA(), sensori: { sito_uptime: { stato: "cieco", giri_ciechi: 12, ultimo_ok: "2026-12-10 08:00", dettaglio: "HTTP 503 su https://mycity-marketplace.com" } } };
  const { f, gira } = mondo("# coda finta\n", registro);
  gira(["--accoda"]);
  const coda = readFileSync(f.coda, "utf8");
  assert.match(coda, /### 🔴 #\d+ — Il sito dei negozi non risponde da 12 giri/);
  assert.ok(!/il controllo è fermo/.test(coda.split("\n").find((r) => r.startsWith("### 🔴")) || ""));
});
