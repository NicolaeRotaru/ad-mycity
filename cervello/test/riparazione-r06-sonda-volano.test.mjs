#!/usr/bin/env node
// La sonda del volano conta i difetti dalla LISTA del cantiere, non dal riassunto `meta` scritto dentro
// il registro. Il riassunto può restare indietro: quando la lista e il meta non concordano, vince la lista.
//
// Come si prova senza toccare la memoria vera: la sonda ricava i suoi percorsi da dove sta (AD_ROOT è
// la cartella sopra `cervello/`). Quindi la prova copia in una cartella temporanea SOLO i moduli che la
// sonda importa — calcolati qui leggendo gli import, così la copia segue il codice com'è — ci mette un
// cantiere finto e fa girare il `main()` vero. Le variabili della memoria remota sono vuote: il battito
// verso il Pannello resta spento.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(QUI, "..", "..");
const SONDA = join(REPO, "cervello", "sonda-volano.mjs");

/** I file .mjs raggiunti dagli import relativi, a partire da `inizio` (compreso). */
function chiusuraImport(inizio) {
  const visti = new Set();
  const pila = [inizio];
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

function preparaCopia(cantiere) {
  const radice = mkdtempSync(join(tmpdir(), "r06-sonda-volano-"));
  for (const f of chiusuraImport(SONDA)) {
    const dest = join(radice, relative(REPO, f));
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(f, dest);
  }
  const vault = join(radice, "MyCity-Vault", "90-Memoria-AI", "auto-coscienza");
  mkdirSync(vault, { recursive: true });
  writeFileSync(join(vault, "cantiere-difetti.json"), JSON.stringify(cantiere, null, 2));
  return { radice, vault };
}

function giraSonda(radice) {
  const r = spawnSync(process.execPath, [join(radice, "cervello", "sonda-volano.mjs"), "--json"], {
    cwd: radice,
    encoding: "utf8",
    timeout: 60_000,
    env: { ...process.env, SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" },
  });
  return r;
}

// Il riassunto dice 1 aperto e 50 chiusi; la lista ne ha 3 da fare (tre stati vivi diversi) e 2 chiusi.
const CANTIERE_DISCORDE = {
  meta: { aperti: 1, in_corso: 0, chiusi: 50 },
  difetti: [
    { id: "X-1", stato: "aperto", gravita: "minore", nato: "2026-11-01 10:00" },
    { id: "X-2", stato: "da-riverificare", gravita: "minore", nato: "2026-11-01 10:00" },
    { id: "X-3", stato: "in-corso", gravita: "minore", nato: "2026-11-01 10:00" },
    { id: "X-4", stato: "chiuso", gravita: "minore", nato: "2026-10-01 10:00", chiuso_il: "2026-10-02 10:00" },
    { id: "X-5", stato: "chiuso", gravita: "minore", nato: "2026-10-01 10:00", chiuso_il: "2026-10-02 10:00" },
  ],
};

test("meta e lista discordi: la sonda scrive i totali contati sulla lista", () => {
  const { radice, vault } = preparaCopia(CANTIERE_DISCORDE);
  try {
    const r = giraSonda(radice);
    let out;
    try {
      out = JSON.parse(r.stdout);
    } catch {
      assert.fail("la sonda non ha stampato un JSON leggibile (uscita " + r.status + ")");
    }
    assert.equal(out.sonda.difetti_chiusi, 2, "i chiusi vengono dalla lista (2), non dal meta (50)");

    const storicoPath = join(vault, "storico-salute.json");
    assert.ok(existsSync(storicoPath), "la sonda ha scritto lo storico nella cartella temporanea");
    const storico = JSON.parse(readFileSync(storicoPath, "utf8"));
    const ultimo = storico.serie[storico.serie.length - 1];
    assert.equal(ultimo.difetti_aperti, 3, "gli aperti sono tutto ciò che non è chiuso nella lista (3), non il meta (1)");
    assert.equal(ultimo.difetti_chiusi, 2, "lo storico porta lo stesso conto dei chiusi della lista");
  } finally {
    rmSync(radice, { recursive: true, force: true });
  }
});

test("senza meta i totali vengono comunque dalla lista, non da uno zero", () => {
  const { meta, ...soloLista } = CANTIERE_DISCORDE;
  const { radice, vault } = preparaCopia(soloLista);
  try {
    const r = giraSonda(radice);
    const out = JSON.parse(r.stdout);
    assert.equal(out.sonda.difetti_chiusi, 2);
    const storico = JSON.parse(readFileSync(join(vault, "storico-salute.json"), "utf8"));
    assert.equal(storico.serie[storico.serie.length - 1].difetti_aperti, 3);
  } finally {
    rmSync(radice, { recursive: true, force: true });
  }
});
