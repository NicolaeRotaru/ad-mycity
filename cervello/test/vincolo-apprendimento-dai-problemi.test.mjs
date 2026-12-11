#!/usr/bin/env node
// 🧪 AR-184 — IL VINCOLO DELL'APPRENDIMENTO NASCE DAI PROBLEMI CHE CI SONO, COL COMANDO CHE LI CHIUDE.
//
// Il difetto: giro.sh ordinava «promuovi a principio 2-3 lezioni mature» con una frase scritta a
// luglio, quando le mature erano 75. Le mature sono finite e la frase è rimasta: un vincolo hard rosso
// per sempre con un rimedio ineseguibile. Il guardiano restituiva già i `problemi` come lista, ma il
// giro non la usava.
//
// Il caso che morde è quello di OGGI, che capita da solo: archivio malato SENZA lezioni mature (sotto
// la soglia di 20). Il vincolo che arriva al motore non deve parlare di mature, e ogni problema deve
// avere accanto il comando che lo chiude. Si esegue la catena vera: tratto di giro.sh + guardiano vero,
// su un archivio finto realistico.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { analizza, caricaEAnalizza, vincoloApprendimento } from "../apprendimento-guardiano.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const CERVELLO = join(QUI, "..");
const GIRO = join(CERVELLO, "giro.sh");

/** Un archivio realistico: `n` lezioni vive, di cui `mature` con confidenza ed evidenze da principio. */
function archivio({ n = 60, mature = 0, tasso = 0.1 } = {}) {
  const lezioni = [];
  for (let i = 0; i < n; i++) {
    const matura = i < mature;
    lezioni.push({
      id: `L-PROVA-${i}`,
      stato: "attiva",
      testo: `lezione di prova ${i}`,
      confidenza: matura ? 0.9 : 0.5,
      evidenze: matura ? 4 : 1,
      tag: [`area-${i}`],
    });
  }
  return { meta: { tasso_applicazione: tasso }, lezioni };
}

test("archivio senza mature: il vincolo non chiede di promuovere mature, e ogni problema ha il suo comando", () => {
  const r = analizza(archivio({ mature: 0 }));
  assert.equal(r.mature.length, 0);
  assert.equal(r.problemi_azioni.length, r.problemi.length, "ogni problema deve nascere col suo comando");
  const v = vincoloApprendimento(r);
  assert.match(v, /^⛔ APPRENDIMENTO FERMO/);
  assert.match(v, /node cervello\/tasso-lezioni\.mjs applica <id-lezione>/, "il problema del tasso deve portare il comando che lo chiude");
  assert.doesNotMatch(v, /mature|MATURE/, "il vincolo chiede di promuovere lezioni mature che non esistono");
});

test("archivio con l'arretrato vero: compare il problema delle mature col comando di cristallizzazione", () => {
  const r = analizza(archivio({ mature: 25 }));
  const v = vincoloApprendimento(r);
  assert.match(v, /25 lezioni MATURE/);
  assert.match(v, /node cervello\/cristallizza-apprendimento\.mjs --applica/);
  // Una riga per problema, col suo comando: il numero di «si chiude così» è il numero di problemi.
  assert.equal((v.match(/→ si chiude così: /g) || []).length, r.problemi.length);
});

test("archivio sano: nessun vincolo", () => {
  const r = analizza(archivio({ mature: 0, tasso: 0.9 }));
  assert.equal(r.sano, true);
  assert.equal(vincoloApprendimento(r), "");
});

test("sull'archivio vero ogni problema misurato ha un comando non vuoto", () => {
  const r = caricaEAnalizza();
  if (!r) return; // archivio assente: lo copre la prova del cieco qui sotto
  assert.equal(r.problemi_azioni.length, r.problemi.length);
  for (const a of r.problemi_azioni) assert.ok(String(a.comando).includes("node cervello/"), `problema senza comando: ${a.testo}`);
});

/** Il tratto VERO di giro.sh (Lever 1), col guardiano vero puntato sull'archivio del banco. */
function trattoApprendimento(fileArchivio) {
  const righe = readFileSync(GIRO, "utf8").split("\n");
  const da = righe.findIndex((r) => r.includes("Guardiano apprendimento (Lever 1"));
  const a = righe.findIndex((r, i) => i > da && r.includes("AR-apprendimento — Correzione-Nicola-gate"));
  assert.ok(da >= 0 && a > da, "non trovo più il tratto dell'apprendimento in giro.sh");
  const dove = mkdtempSync(join(tmpdir(), "appr-vinc-"));
  const out = join(dove, "vincolo.txt");
  const script = join(dove, "tratto.sh");
  writeFileSync(
    script,
    `#!/bin/bash\nset -u\nSCRIPT_DIR=${JSON.stringify(CERVELLO)}\n. "$SCRIPT_DIR/giro-esito.sh"\nts() { echo 00:00; }\nAPPRENDIMENTO_VINCOLO=""\n` +
      righe.slice(da, a).join("\n") +
      `\nprintf '%s' "$APPRENDIMENTO_VINCOLO" > ${JSON.stringify(out)}\n`,
  );
  assert.equal(spawnSync("bash", ["-n", script]).status, 0, "il tratto ritagliato non compila");
  const r = spawnSync("bash", [script], { env: { ...process.env, APPRENDIMENTO_FILE: fileArchivio }, encoding: "utf8", timeout: 120_000 });
  assert.ok(existsSync(out), `il tratto non è arrivato in fondo: ${r.stderr}`);
  return readFileSync(out, "utf8");
}

test("la catena vera: al motore arrivano i problemi di QUESTO archivio, non la frase di luglio", () => {
  const dove = mkdtempSync(join(tmpdir(), "appr-arch-"));
  const senza = join(dove, "senza-mature.json");
  writeFileSync(senza, JSON.stringify(archivio({ mature: 0 })));
  const v = trattoApprendimento(senza);
  assert.match(v, /tasso-lezioni\.mjs applica/, `al motore è arrivato: «${v.slice(0, 200)}»`);
  assert.doesNotMatch(v, /2-3 lezioni mature/, "il giro passa ancora il rimedio fisso di luglio");

  const con = join(dove, "con-mature.json");
  writeFileSync(con, JSON.stringify(archivio({ mature: 25 })));
  const v2 = trattoApprendimento(con);
  assert.match(v2, /cristallizza-apprendimento\.mjs --applica/);
  assert.notEqual(v, v2, "due archivi diversi danno lo stesso vincolo: è una frase del giro, non del guardiano");
});

test("archivio illeggibile: il giro dice «cieco», non inventa problemi", () => {
  const dove = mkdtempSync(join(tmpdir(), "appr-cieco-"));
  const v = trattoApprendimento(join(dove, "non-esiste.json"));
  assert.match(v, /GUARDIANO CIECO/);
  assert.doesNotMatch(v, /APPRENDIMENTO FERMO/);
});
