#!/usr/bin/env node
// IL REGISTRO DELLE SVEGLIE DEI SENIOR (Nicola, 10/12/2026): la prova del generatore cervello/sveglie-senior.mjs.
//
// Il registro (pannello/src/lib/ufficio/sveglie.json) dice al Pannello quando ognuno dei 201 senior si sveglia da solo.
// Un registro rimasto indietro sveglierebbe il senior sbagliato, o nessuno: per questo `--check` deve diventare rosso
// appena il file non è più quello che il generatore scriverebbe adesso — un senior tolto, una sveglia cambiata a mano,
// il file sparito. E il generatore deve fermarsi se la tabella di sentinelle.md non ha più una riga che le mappe citano.
//
// Si esegue con: node --test cervello/test/sveglie-senior.test.mjs

import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DAI_SEGNALI,
  PERCORSO_REGISTRO,
  confronta,
  generaDaDisco,
  generaRegistro,
  leggiRoster,
  leggiTabella,
  slug,
  testoRegistro,
} from "../sveglie-senior.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");
const SCRIPT = join(REPO, "cervello", "sveglie-senior.mjs");
const FILE = join(REPO, PERCORSO_REGISTRO);
const TMP = mkdtempSync(join(tmpdir(), "sveglie-senior-"));
// M8 del collaudo: la cartella temporanea si toglie alla fine.
after(() => rmSync(TMP, { recursive: true, force: true }));

const lancia = (...arg) => spawnSync(process.execPath, [SCRIPT, ...arg], { encoding: "utf8", cwd: REPO });

test("--check è verde sul registro del repo, e il file è quello che il generatore scrive adesso, byte per byte", () => {
  const r = lancia("--check");
  assert.equal(r.status, 0, r.stderr || r.stdout);
  const due = [generaDaDisco(), generaDaDisco()].map((g) => testoRegistro(g.registro));
  assert.equal(due[0], due[1], "due esecuzioni danno gli stessi byte");
  assert.equal(readFileSync(FILE, "utf8"), due[0]);
  // --scrivi su un altro file dà gli stessi byte del file nel repo
  const copia = join(TMP, "scritto.json");
  assert.equal(lancia("--scrivi", `--file=${copia}`).status, 0);
  assert.equal(readFileSync(copia, "utf8"), readFileSync(FILE, "utf8"));
});

test("D6 · lanciato da un percorso con un link il programma lavora lo stesso: un --check rosso resta rosso, non esce 0 muto", () => {
  // Il link punta alla cartella cervello/ vera: Node risolve il link per import.meta.url, ma argv[1] resta quello del link.
  const link = join(TMP, "cervello-col-link");
  symlinkSync(join(REPO, "cervello"), link, "dir");
  const dalLink = (...arg) => spawnSync(process.execPath, [join(link, "sveglie-senior.mjs"), ...arg], { encoding: "utf8", cwd: REPO });
  const verde = dalLink("--check");
  assert.equal(verde.status, 0, verde.stderr);
  assert.match(verde.stdout, /registro delle sveglie è allineato/, "deve aver lavorato davvero, non solo essere uscito 0");
  const rosso = dalLink("--check", `--file=${join(TMP, "non-esiste-dal-link.json")}`);
  assert.equal(rosso.status, 1, "dal link un file che non c'è deve restare rosso");
});

test("--check diventa rosso se tolgo un senior dal JSON, se cambio una sveglia a mano o se il file non c'è", () => {
  const vero = JSON.parse(readFileSync(FILE, "utf8"));
  const senzaUno = join(TMP, "senza-uno.json");
  writeFileSync(senzaUno, testoRegistro({ ...vero, senior: vero.senior.filter((v) => v.senior !== "operations") }));
  const r = lancia("--check", `--file=${senzaUno}`);
  assert.equal(r.status, 1, "un senior tolto deve far fallire il controllo");
  assert.match(r.stderr, /mancano 1 senior \(per esempio operations\)/);

  const cambiata = join(TMP, "cambiata.json");
  const copia = structuredClone(vero);
  copia.senior.find((v) => v.senior === "finanza").sveglie[0].stato = "scritta";
  writeFileSync(cambiata, testoRegistro(copia));
  const r2 = lancia("--check", `--file=${cambiata}`);
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /le sveglie di «finanza» sono cambiate/);

  const r3 = lancia("--check", `--file=${join(TMP, "non-esiste.json")}`);
  assert.equal(r3.status, 1);
  assert.match(r3.stderr, /il file non c'è/);
});

test("il registro: tutti i senior della squadra, tre sveglie attive per tutti, le scritte che non svegliano", () => {
  const { registro } = generaDaDisco();
  const roster = leggiRoster(JSON.parse(readFileSync(join(REPO, "pannello/src/lib/ufficio/squadra.json"), "utf8")));
  assert.equal(registro.totale, roster.length);
  assert.deepEqual(registro.senior.map((v) => v.senior), roster, "uno per senior, in ordine di nome");
  for (const v of registro.senior) {
    const attive = v.sveglie.filter((s) => s.stato === "attiva").map((s) => s.fonte);
    for (const f of ["passaggio", "lavoro-trovato", "promessa-scaduta"]) assert.ok(attive.includes(f), `${v.senior}: manca la sveglia ${f}`);
    for (const s of v.sveglie) {
      assert.ok(["sentinella", "dati", "passaggio", "lavoro-trovato", "promessa-scaduta", "scritta"].includes(s.fonte));
      assert.ok(["rosso", "giallo", "verde"].includes(s.colore));
      assert.equal(s.stato === "scritta", s.fonte === "scritta", `${v.senior}/${s.id}: scritta vuol dire senza sensore`);
      assert.ok(s.fa && s.da_solo && s.per_firma && s.segnale, `${v.senior}/${s.id}: ogni sveglia dice cosa fa`);
    }
  }
  // la riga «Spesa di un reparto vs budget | finanza/AD» diventa una sveglia scritta di finanza; «AD» non è un senior
  const finanza = registro.senior.find((v) => v.senior === "finanza");
  assert.ok(finanza.sveglie.some((s) => s.id === "spesa-di-un-reparto-vs-budget" && s.stato === "scritta" && s.colore === "rosso"));
  // «cro / ux-designer»: tutti e due
  for (const n of ["cro", "ux-designer"]) assert.ok(registro.senior.find((v) => v.senior === n).sveglie.some((s) => s.id === "abbandono-al-checkout"));
  // le righe coperte da un sensore vero non diventano anche «scritte»
  assert.ok(!registro.senior.find((v) => v.senior === "crm-lifecycle").sveglie.some((s) => s.id === "carrello-abbandonato"));
  assert.ok(registro.senior.find((v) => v.senior === "crm-lifecycle").sveglie.some((s) => s.id === "carrelli" && s.fonte === "sentinella"));
  assert.equal(slug("Runway di cassa (`cassa-runway.json`)"), "runway-di-cassa");
});

test("il generatore si ferma se la tabella perde una riga che le mappe citano, o se un segnale va a chi non c'è", () => {
  const testo = readFileSync(join(REPO, "cervello/sentinelle.md"), "utf8");
  const roster = leggiRoster(JSON.parse(readFileSync(join(REPO, "pannello/src/lib/ufficio/squadra.json"), "utf8")));
  const senzaRiga = testo.split("\n").filter((r) => !r.startsWith("| Carrello abbandonato |")).join("\n");
  assert.throws(() => generaRegistro({ roster, tabella: leggiTabella(senzaRiga) }), /copre la riga «Carrello abbandonato»/);
  assert.throws(() => generaRegistro({ roster: roster.filter((n) => n !== "finanza"), tabella: leggiTabella(testo) }), /payout-fermo.*finanza/);
  assert.throws(() => leggiTabella("niente tabella qui"), /non trovo la tabella/);
  // ogni id dei segnali è uno solo e ha la forma che la porta accetta
  assert.equal(new Set(DAI_SEGNALI.map((s) => s.id)).size, DAI_SEGNALI.length);
  for (const s of DAI_SEGNALI) assert.match(s.id, /^[a-z0-9-]{2,40}$/);
  assert.equal(confronta("a", "a"), null);
});

test("--riassunto dice in parole quanti senior, quante sveglie attive e scritte, e chi ha i segnali", () => {
  const r = lancia("--riassunto");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^La sveglia dei senior: 201 senior nel registro\./m);
  assert.match(r.stdout, /Sveglie attive: \d+\./);
  assert.match(r.stdout, /Sveglie scritte: \d+, di \d+ senior\./);
  assert.match(r.stdout, /dai segnali della sentinella: .*operations \(ordini-fermi, rosso\)/);
  assert.match(r.stdout, /dai dati del marketplace: .*onboarding-negozi/);
});
