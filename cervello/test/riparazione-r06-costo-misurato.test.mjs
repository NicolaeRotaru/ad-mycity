#!/usr/bin/env node
// Il conto della spesa non distingueva una misura da una stima: con tutti i run a stima, o il giorno in
// cui la misura vera si scollega, nessuno frenava — il metabolismo lo stampava e basta. Adesso c'è un
// tetto sulla quota di run senza misura vera (cervello/costo-misurato-tetto.json) che scende e non risale:
// il metabolismo sopra il tetto esce 1, senza un tetto leggibile esce 2, e costo-ai scrive il verdetto
// nel registro e abbassa il tetto solo verso il basso.
//
// Come si prova senza toccare la memoria vera: i due programmi ricavano i percorsi da dove stanno. La
// prova copia in una cartella temporanea solo i moduli che importano (letti dagli import, così la copia
// segue il codice com'è), il tetto VERO del repo se c'è, e un registro finto. L'orologio di costo-ai è
// finto (precaricato), perché il registro cambia giorno a mezzanotte. La memoria remota è spenta.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(QUI, "..", "..");
const CERVELLO = join(REPO, "cervello");
const TETTO_NOME = "costo-misurato-tetto.json";
const ADESSO = "2026-11-29T10:00:00Z"; // a Piacenza sono le 11:00 del 29/11
const OGGI = "2026-11-29";

function chiusuraImport(inizi) {
  const visti = new Set();
  const pila = [...inizi];
  while (pila.length) {
    const f = pila.pop();
    if (visti.has(f)) continue;
    visti.add(f);
    const testo = readFileSync(f, "utf8");
    const re = /(?:import|export)\s[^;]*?from\s+["'](\.[^"']+)["']|import\(\s*["'](\.[^"']+)["']\s*\)|import\s+["'](\.[^"']+)["']/g;
    for (const m of testo.matchAll(re)) {
      const p = resolve(dirname(f), m[1] || m[2] || m[3]);
      if (existsSync(p)) pila.push(p);
    }
  }
  return [...visti];
}

const OROLOGIO = `const T = Date.parse(process.env.OROLOGIO_FINTO);
const D = Date;
class DataFinta extends D { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }
globalThis.Date = DataFinta;
`;

/** tetto: undefined = quello vero del repo · numero = sovrascritto · null = file tolto · "senza-chiave" = file senza `tetto`. */
function preparaCopia({ voci, tetto }) {
  const radice = mkdtempSync(join(tmpdir(), "r06-costo-misurato-"));
  for (const f of chiusuraImport([join(CERVELLO, "metabolismo.mjs"), join(CERVELLO, "costo-ai.mjs")])) {
    const dest = join(radice, relative(REPO, f));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(f, dest);
  }
  const tettoCopia = join(radice, "cervello", TETTO_NOME);
  if (existsSync(join(CERVELLO, TETTO_NOME))) copyFileSync(join(CERVELLO, TETTO_NOME), tettoCopia);
  if (typeof tetto === "number") writeFileSync(tettoCopia, JSON.stringify({ tetto, aggiornato: "2026-11-01" }, null, 2) + "\n");
  if (tetto === "senza-chiave") writeFileSync(tettoCopia, JSON.stringify({ aggiornato: "2026-11-01" }, null, 2) + "\n");
  if (tetto === null) rmSync(tettoCopia, { force: true });
  const vault = join(radice, "MyCity-Vault", "90-Memoria-AI", "auto-coscienza");
  mkdirSync(vault, { recursive: true });
  const registro = join(vault, "costo-ai.json");
  writeFileSync(
    registro,
    JSON.stringify(
      {
        soglia_giornaliera_token: 2_000_000,
        oggi: { data: OGGI, runs: voci.length, token_totali: 0, durata_sec_totale: 0, token_per_gate: 1000, voci },
        storico_giorni: [],
      },
      null,
      2,
    ),
  );
  writeFileSync(join(radice, "orologio-finto.mjs"), OROLOGIO);
  return { radice, tettoCopia, registro };
}

function gira(radice, script, args = []) {
  const env = { ...process.env, SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "", OROLOGIO_FINTO: ADESSO };
  for (const k of ["COSTO_AI_FILE", "COSTO_MISURA_TETTO_FILE", "COSTO_SOGLIA_TOKEN_GIORNO", "COSTO_SOGLIA_TOKEN_SESSIONE"]) delete env[k];
  const r = spawnSync(process.execPath, ["--import", pathToFileURL(join(radice, "orologio-finto.mjs")).href, join(radice, "cervello", script), ...args], {
    cwd: radice,
    encoding: "utf8",
    timeout: 60_000,
    env,
  });
  let json = null;
  try {
    json = JSON.parse(r.stdout);
  } catch {
    json = null;
  }
  return { uscita: r.status, json, stdout: r.stdout };
}

const STIMATO = { quando: `${OGGI} 10:00`, tipo: "giro", token: 50000, stima_grezza: true, durata_sec: 10 };
const MISURATO = { quando: `${OGGI} 10:00`, tipo: "giro", token: 42137, durata_sec: 10 };
// Secondo giro: il giorno si giudica da 10 giri in su, quindi i giorni di prova ne hanno 12.
const tuttiStimati = Array(12).fill(STIMATO);
const unoSuQuattro = [...Array(9).fill(MISURATO), ...Array(3).fill(STIMATO)]; // 25% senza misura

function conCopia(opz, fn) {
  const c = preparaCopia(opz);
  try {
    fn(c);
  } finally {
    rmSync(c.radice, { recursive: true, force: true });
  }
}

test("il metabolismo FRENA quando la quota di run senza misura supera il tetto", () => {
  conCopia({ voci: tuttiStimati, tetto: 50 }, ({ radice }) => {
    const r = gira(radice, "metabolismo.mjs", ["--json"]);
    assert.ok(r.json, `il metabolismo non ha stampato un JSON (uscita ${r.uscita})`);
    assert.equal(r.json.misura_vera?.ok, false, "100% senza misura contro un tetto di 50: il verdetto è rosso");
    assert.equal(r.json.ok, false, "e il rosso arriva al verdetto del metabolismo, non resta una riga stampata");
    assert.equal(r.uscita, 1, "frenare vuol dire uscire 1");
  });
});

test("sotto il tetto il metabolismo resta verde", () => {
  conCopia({ voci: unoSuQuattro, tetto: 50 }, ({ radice }) => {
    const r = gira(radice, "metabolismo.mjs", ["--json"]);
    assert.ok(r.json, `il metabolismo non ha stampato un JSON (uscita ${r.uscita})`);
    assert.equal(r.json.misura_vera?.quota_pct, 25);
    assert.equal(r.json.misura_vera?.ok, true);
    assert.equal(r.uscita, 0);
  });
});

test("il tetto vero del repo si legge ed è un numero fra 0 e 100", () => {
  // Tutti misurati: la quota è 0, quindi sta sotto qualunque tetto che il cricchetto abbia raggiunto.
  conCopia({ voci: [MISURATO, MISURATO] }, ({ radice }) => {
    const r = gira(radice, "metabolismo.mjs", ["--json"]);
    assert.ok(r.json, `il metabolismo non ha stampato un JSON (uscita ${r.uscita})`);
    assert.equal(r.json.misura_vera?.senza_tetto, false, "il repo deve portare un tetto leggibile");
    assert.ok(typeof r.json.misura_vera?.tetto === "number" && r.json.misura_vera.tetto >= 0 && r.json.misura_vera.tetto <= 100);
    assert.equal(r.uscita, 0);
  });
});

test("senza un tetto leggibile il metabolismo non dice verde: esce 2", () => {
  for (const tetto of [null, "senza-chiave"]) {
    conCopia({ voci: unoSuQuattro, tetto }, ({ radice }) => {
      const r = gira(radice, "metabolismo.mjs", ["--json"]);
      assert.ok(r.json, `il metabolismo non ha stampato un JSON (uscita ${r.uscita})`);
      assert.equal(r.json.misura_vera?.senza_tetto, true, `tetto ${tetto}: una chiave tolta non vale zero né cento`);
      assert.equal(r.json.ok, false);
      assert.equal(r.uscita, 2);
    });
  }
});

test("costo-ai scrive il verdetto della misura nel registro, accanto al numero su cui si frena", () => {
  conCopia({ voci: tuttiStimati, tetto: 50 }, ({ radice, registro }) => {
    const r = gira(radice, "costo-ai.mjs", ["--json"]);
    assert.ok(r.json, `costo-ai non ha stampato un JSON (uscita ${r.uscita})`);
    assert.equal(r.json.misura_vera?.ok, false);
    const scritto = JSON.parse(readFileSync(registro, "utf8"));
    assert.equal(scritto.misura_vera?.ok, false, "il verdetto è un campo scritto, non una variabile locale");
    assert.equal(scritto.misura_vera?.quota_pct, 100);
  });
});

test("il tetto scende quando la copertura sale, e non risale quando torna giù", () => {
  conCopia({ voci: unoSuQuattro, tetto: 50 }, ({ radice, tettoCopia, registro }) => {
    // Secondo giro: il tetto si abbassa su una settimana di giorni, non sul giorno di oggi da solo.
    // Sei giorni nello storico con la stessa copertura (3 misurati su 4) più oggi: 28 giri, giorno peggiore 25%.
    const settimana = JSON.parse(readFileSync(registro, "utf8"));
    settimana.storico_giorni = Array.from({ length: 6 }, (_, i) => ({ data: `2026-11-${22 + i}`, copertura: { con_numero: 4, misurati: 3 } }));
    writeFileSync(registro, JSON.stringify(settimana, null, 2));
    const a = gira(radice, "costo-ai.mjs", ["--abbassa-tetto-misura"]);
    assert.equal(a.uscita, 0);
    assert.equal(JSON.parse(readFileSync(tettoCopia, "utf8")).tetto, 25, "25% senza misura: il tetto scende da 50 a 25");
    const conto = JSON.parse(readFileSync(registro, "utf8"));
    conto.oggi.voci = tuttiStimati;
    writeFileSync(registro, JSON.stringify(conto, null, 2));
    const b = gira(radice, "costo-ai.mjs", ["--abbassa-tetto-misura"]);
    assert.equal(b.uscita, 0);
    assert.equal(JSON.parse(readFileSync(tettoCopia, "utf8")).tetto, 25, "la quota torna al 100%: il tetto resta 25, non risale");
  });
});

test("senza un tetto leggibile il comando che lo abbassa si rifiuta di scrivere", () => {
  conCopia({ voci: unoSuQuattro, tetto: null }, ({ radice, tettoCopia }) => {
    const r = gira(radice, "costo-ai.mjs", ["--abbassa-tetto-misura"]);
    assert.equal(r.uscita, 2, "senza tetto non si riparte da un numero scelto da chi lancia il comando");
    assert.equal(existsSync(tettoCopia), false, "e il file non viene ricreato");
  });
});
