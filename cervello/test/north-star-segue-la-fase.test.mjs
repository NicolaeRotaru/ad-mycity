#!/usr/bin/env node
// 🧪 AR-158 — IL VINCOLO NORTH STAR SEGUE LA FASE CHE NICOLA HA DICHIARATO.
//
// Il difetto: giro.sh dava al motore una frase fissa, «questo giro produce SOLO azioni che avvicinano
// il 1° ordine pagato», anche quando Nicola aveva dichiarato la fase tecnica (registro-fatti →
// ripresa.lavoro-operativo). Il guardiano leggeva un fatto solo (ordini pagati = 0) e non quello che
// lo governa.
//
// Il caso che morde: la catena VERA — il tratto di giro.sh, il guardiano vero, il lettore della fase
// vero — su un registro dei fatti finto con la fase tecnica ancora aperta. Al motore deve arrivare
// «fase tecnica, lavoro macchina ammesso», non «SOLO azioni business». E con la fase chiusa deve
// arrivare l'ordine business: due registri diversi, due vincoli diversi. Una frase scritta a mano nel
// giro esce identica tutte e due le volte, ed è così che la prova la riconosce.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { dateNelTesto, faseDaFatto, leggiFaseDichiarata } from "../fase-dichiarata.mjs";
import { testoVincoloNorthStar } from "../north-star-check.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const CERVELLO = join(QUI, "..");
const GIRO = join(CERVELLO, "giro.sh");

// Il valore VERO del fatto, com'è scritto oggi nel registro: la prova legge la forma che capita
// davvero, non una forma comoda scritta apposta.
const VALORE_VERO =
  "dopo il 24 agosto - 1 settembre 2026 (Nicola: prima completa/perfeziona Pannello+AD+worker+marketplace, poi si concentra solo sul business)";
const fatto = (valore, extra = {}) => ({ id: "ripresa.lavoro-operativo", nome: "Ripresa", valore, fonte: "Nicola", ...extra });
const ms = (iso) => Date.parse(iso);

test("la fase si legge dal fatto vero: tecnica fino all'ultima data dell'intervallo, business dopo", () => {
  assert.deepEqual(dateNelTesto(VALORE_VERO), ["2026-08-24", "2026-09-01"]);
  const prima = faseDaFatto(fatto(VALORE_VERO), ms("2026-08-20T10:00:00Z"));
  assert.equal(prima.fase, "tecnica");
  assert.equal(prima.fino_al, "2026-09-01");
  // Il giorno stesso della ripresa è ancora fase tecnica: Nicola ha detto «dopo il … 1 settembre».
  assert.equal(faseDaFatto(fatto(VALORE_VERO), ms("2026-09-01T18:00:00Z")).fase, "tecnica");
  assert.equal(faseDaFatto(fatto(VALORE_VERO), ms("2026-12-11T10:00:00Z")).fase, "business");
  // Le forme vecchie dello stesso fatto (storia del registro) si leggono anche loro.
  assert.equal(faseDaFatto(fatto("dopo il 9/7/2026 (attende reset limiti Claude)"), ms("2026-07-08T10:00:00Z")).fino_al, "2026-07-09");
});

test("un campo strutturato scade_il vince sul testo; un testo senza data è «ignota», mai una fase", () => {
  const f = faseDaFatto(fatto(VALORE_VERO, { scade_il: "2027-01-31" }), ms("2026-12-11T10:00:00Z"));
  assert.equal(f.fase, "tecnica");
  assert.equal(f.fino_al, "2027-01-31");
  const ignota = faseDaFatto(fatto("quando avrà finito il Pannello"), ms("2026-12-11T10:00:00Z"));
  assert.equal(ignota.fase, "ignota");
  assert.equal(faseDaFatto(undefined).fase, "ignota");
  const dove = mkdtempSync(join(tmpdir(), "fase-"));
  assert.equal(leggiFaseDichiarata({ file: join(dove, "non-c-e.json") }).fase, "ignota");
  writeFileSync(join(dove, "rotto.json"), "{ non è json");
  assert.equal(leggiFaseDichiarata({ file: join(dove, "rotto.json") }).fase, "ignota");
});

test("il testo del vincolo cambia con la fase, e senza stallo non c'è vincolo", () => {
  const esito = { gate: "chiuso", motivo: "nessun ordine pagato" };
  const tecnica = testoVincoloNorthStar({ esito, fase: { fase: "tecnica", fino_al: "2026-09-01" } });
  assert.match(tecnica, /^⛔ FASE TECNICA DICHIARATA/);
  assert.match(tecnica, /AMMESSO/);
  assert.doesNotMatch(tecnica, /SOLO azioni/, "in fase tecnica il giro non può ricevere l'ordine contrario alla decisione di Nicola");
  const business = testoVincoloNorthStar({ esito, fase: { fase: "business", fino_al: "2026-09-01" } });
  assert.match(business, /SOLO azioni che avvicinano il 1° ordine pagato/);
  const ignota = testoVincoloNorthStar({ esito, fase: { fase: "ignota", motivo: "testo illeggibile" } });
  assert.match(ignota, /FASE ILLEGGIBILE/);
  assert.equal(testoVincoloNorthStar({ esito: { gate: "aperto" }, fase: { fase: "business" } }), "");
  const conQuota = testoVincoloNorthStar({ esito, fase: { fase: "business", fino_al: "2026-09-01" }, quota: { quota_macchina: 0.75, macchina: 75, business: 25, giorni: 7 } });
  assert.match(conQuota, /macchina 75% \(75 file\) · business 25% \(25 file\)/, "la quota macchina/business viaggia col vincolo (clausola c)");
});

/** Il banco: STATO con 0 ordini pagati e un registro dei fatti con la data scelta. */
function banco(dataFine) {
  const dove = mkdtempSync(join(tmpdir(), "ns-fase-"));
  writeFileSync(join(dove, "STATO.md"), "| Numero | Valore |\n|---|---|\n| Negozi REALI | 1 |\n| Ordini creati | 2 |\n| Ordini pagati | 0 |\n| Ordini consegnati | 0 |\n");
  writeFileSync(join(dove, "registro.json"), JSON.stringify({ fatti: [fatto(`dopo il ${dataFine} (prova)`)] }));
  return {
    dove,
    env: {
      ...process.env,
      NORTH_STAR_STATO_FILE: join(dove, "STATO.md"),
      REGISTRO_FATTI_FILE: join(dove, "registro.json"),
      // Niente rete né timbri: la stella si legge dalla baseline del banco.
      MARKETPLACE_SUPABASE_URL: "",
      MARKETPLACE_SUPABASE_KEY: "",
      SUPABASE_URL: "",
      SUPABASE_SERVICE_KEY: "",
    },
  };
}

/** Il tratto VERO di giro.sh, dal North Star alla tappa dopo, col guardiano vero. */
function trattoNorthStar(env, dove) {
  const righe = readFileSync(GIRO, "utf8").split("\n");
  const da = righe.findIndex((r) => r.includes("North Star (AR-113"));
  const a = righe.findIndex((r, i) => i > da && r.includes("Guardiano owner-keyword"));
  assert.ok(da >= 0 && a > da, "non trovo più il tratto North Star in giro.sh: lo script è cambiato sotto i piedi");
  const script = join(dove, "tratto.sh");
  const fileVar = (v) => join(dove, `var-${v}`);
  writeFileSync(
    script,
    `#!/bin/bash\nset -u\nSCRIPT_DIR=${JSON.stringify(CERVELLO)}\n. "$SCRIPT_DIR/giro-esito.sh"\nts() { echo 00:00; }\n` +
      `NORTH_STAR_VINCOLO=""\nNORTH_STAR_QUOTA=""\n` +
      righe.slice(da, a).join("\n") +
      `\nprintf '%s' "$NORTH_STAR_VINCOLO" > ${JSON.stringify(fileVar("V"))}\nprintf '%s' "$NORTH_STAR_QUOTA" > ${JSON.stringify(fileVar("Q"))}\n`,
  );
  const sintassi = spawnSync("bash", ["-n", script], { encoding: "utf8" });
  assert.equal(sintassi.status, 0, `il tratto ritagliato non compila: ${sintassi.stderr}`);
  const r = spawnSync("bash", [script], { env, encoding: "utf8", timeout: 120_000 });
  assert.ok(existsSync(fileVar("V")), `il tratto non è arrivato in fondo: ${r.stderr}`);
  return { vincolo: readFileSync(fileVar("V"), "utf8"), quota: readFileSync(fileVar("Q"), "utf8"), log: `${r.stdout}${r.stderr}` };
}

test("la catena vera: in fase tecnica al motore arriva la fase, non l'ordine business", () => {
  const b = banco("1 gennaio 2099");
  const { vincolo, quota } = trattoNorthStar(b.env, b.dove);
  assert.match(vincolo, /FASE TECNICA DICHIARATA da Nicola fino al 2099-01-01/, `al motore è arrivato: «${vincolo.slice(0, 160)}»`);
  assert.doesNotMatch(vincolo, /SOLO azioni/, "il giro dà ancora l'ordine fisso contrario alla fase dichiarata");
  assert.match(quota, /^📊 QUOTA SFORZO/, "la quota macchina/business deve arrivare al motore a ogni giro (clausola c)");
});

test("la catena vera: a fase finita al motore arriva l'ordine business — due fasi, due vincoli", () => {
  const tecnica = trattoNorthStar(banco("1 gennaio 2099").env, mkdtempSync(join(tmpdir(), "ns-a-")));
  const b = banco("1 gennaio 2020");
  const business = trattoNorthStar(b.env, b.dove);
  assert.match(business.vincolo, /NORTH STAR IN STALLO IN FASE BUSINESS/);
  assert.match(business.vincolo, /SOLO azioni che avvicinano il 1° ordine pagato/);
  assert.notEqual(business.vincolo, tecnica.vincolo, "il vincolo è identico in fase tecnica e business: è una frase del giro, non del guardiano");
});
