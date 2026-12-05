// Le prove dei due anelli aggiunti il 5/12 alla riparazione in sessioni (cervello/riparazione-sessioni.mjs),
// dopo l'analisi delle campagne dei «200 difetti» (consegne/audit/2026-12-05-lezioni-duecento/).
//
// 1. Il vaglio dei già tentati, in `perimetro`. Il 4/12 il perimetro ha ridato ai riparatori 72 voci già scritte
//    «scelta di Nicola» o «non è codice» da una campagna di prima, e 4 con due tentativi falliti: se ne è chiusa una.
//    Le 104 mai tentate ne hanno chiuse 26.
// 2. I difetti visti dai collaudatori, in `applica`. Il 4/12 K04, K05 e K06 li hanno scritti in un campo che nessuno
//    leggeva («difetti_nuovi_visti»): 18 difetti, 4 gravi, mai entrati nel registro.
//
// I casi di applica girano in una cartella temporanea, mai sulle campagne vere (scorciatoia #35).

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { classifica, tentativiDi, perchéGiaTentata, regoleCollaudo, TETTO_TENTATIVI } from "../riparazione-sessioni.mjs";

const PROGRAMMA = join(dirname(fileURLToPath(import.meta.url)), "..", "riparazione-sessioni.mjs");
const lancia = (...args) => spawnSync(process.execPath, [PROGRAMMA, ...args], { encoding: "utf8" });
const v = (titolo, extra = {}) => ({ dimensione: "qa-flussi", titolo, stato: "aperto", severita: "grave", file: "lib/a.ts:1", ...extra });

// ── 1. il vaglio dei già tentati ─────────────────────────────────────────────────────────────────────
test("vaglio: una voce già scritta «scelta di Nicola» o «non è codice» da una campagna di prima non si ridà", () => {
  const elenco = [
    v("mai tentata"),
    v("scelta di Nicola il 26/11", { riparazione_26_11: { esito: "scelta_di_nicola", sessione: "R04", collaudo: null, perche: "chi paga lo sconto?" } }),
    v("chiavi su Vercel", { riparazione_22_11: { esito: "non_codice", sessione: "R01", collaudo: null } }),
    v("fuori dal codice", { riparazione_onda3: { esito: "fuori_dal_codice", sessione: "R02" } }),
    v("serve Nicola", { riparazione_17_11: { esito: "serve_nicola", sessione: "R02" } }),
  ];
  const r = classifica("sito", elenco, {});
  assert.deepEqual(r.lavorabili.map((x) => x.titolo), ["mai tentata"]);
  assert.equal(r.fuori.gia_tentate.length, 4);
  assert.match(r.perche_gia_tentate["qa-flussi|scelta di nicola il 26/11"] ?? Object.values(r.perche_gia_tentate)[0], /riparazione_26_11: «scelta_di_nicola»/);
});

test("vaglio: due tentativi falliti la mettono fuori, uno solo no (regola 8 del 15/11, adesso un programma)", () => {
  assert.equal(TETTO_TENTATIVI, 2);
  const uno = v("un parziale", { riparazione_26_11: { esito: "parziale", sessione: "R03" } });
  const due = v("due giri", { riparazione_26_11: { esito: "parziale" }, riparazione_05_12: { esito: "serve_file_altrui" } });
  const r = classifica("sito", [uno, due], {});
  assert.deepEqual(r.lavorabili.map((x) => x.titolo), ["un parziale"]);
  assert.deepEqual(r.fuori.gia_tentate.length, 1);
  assert.match(perchéGiaTentata(due), /2 tentativi falliti \(riparazione_26_11 parziale, riparazione_05_12 serve_file_altrui\)/);
});

test("vaglio: un «riparato» smentito dal collaudo o dal controllore conta come tentativo fallito", () => {
  const smentita = v("riparata e caduta", {
    riparazione_17_11: { esito: "riparato", collaudo: "rompe_altro" },
    riparazione_22_11: { esito: "riparato", collaudo: "rossa_al_controllo" },
  });
  assert.equal(tentativiDi(smentita).filter((t) => t.fallito).length, 2);
  assert.notEqual(perchéGiaTentata(smentita), null);
  // «non_regge» e «parziale» del collaudo smentiscono anche loro
  assert.equal(tentativiDi(v("x", { riparazione_1_1: { esito: "riparato", collaudo: "non_regge" } }))[0].fallito, true);
  assert.equal(tentativiDi(v("x", { riparazione_1_1: { esito: "riparato", collaudo: "parziale" } }))[0].fallito, true);
});

test("vaglio: un riparato che regge ma non è mai stato unito, «non fatto», «senza referto» e le rimandate non contano", () => {
  // Il 27/11 K02 ha detto «regge» su rami mai uniti: il lavoro c'è, la voce non ha colpa.
  const nonUnita = v("regge ma non unita", { riparazione_27_11: { esito: "riparato", collaudo: "K02 · collaudo pieno" }, riparazione_28_11: { esito: "riparato", collaudo: "regge" } });
  const sessioneFinita = v("nessuno ci ha provato", {
    riparazione_13_11: { esito: "non_fatto" }, riparazione_15_11: { esito: "senza_referto" },
    riparazione_16_11: { esito: "rimandata_giro2" }, riparazione_17_11: { esito: "rimandata_giro3" },
  });
  const r = classifica("sito", [nonUnita, sessioneFinita], {});
  assert.equal(r.lavorabili.length, 2, JSON.stringify(r.perche_gia_tentate));
  assert.equal(r.fuori.gia_tentate.length, 0);
});

test("vaglio: la risposta di Nicola (--risposte) e una condizione cambiata (--anche-ritentate) la rimettono dentro", () => {
  const nic = v("aspetta Nicola", { riparazione_26_11: { esito: "scelta_di_nicola" } });
  const fallita = v("due parziali", { riparazione_26_11: { esito: "parziale" }, riparazione_27_11: { esito: "parziale" } });
  const conRisposta = classifica("sito", [nic, fallita], { risposte: new Set(["qa-flussi|aspetta nicola"]) });
  assert.deepEqual(conRisposta.lavorabili.map((x) => x.titolo), ["aspetta Nicola"], JSON.stringify(conRisposta.fuori));
  const tutte = classifica("sito", [nic, fallita], { filtri: { ancheRitentate: true } });
  assert.equal(tutte.lavorabili.length, 2);
});

test("vaglio: vale anche sulla macchina, e una riservata resta riservata anche se già tentata", () => {
  const m = classifica("macchina", [{ id: "AR-9", stato: "aperto", gravita: "grave", dimensione: "d", dove: "CLAUDE.md:1", riparazione_29_11: { esito: "non_codice" } }], { fileDelDeposito: new Set(["CLAUDE.md"]) });
  assert.deepEqual(m.fuori.gia_tentate, ["AR-9"]);
  const s = classifica("sito", [v("Falla di sicurezza da chiudere (pagamenti): i dettagli restano fuori", { riparazione_26_11: { esito: "scelta_di_nicola" } })], {});
  assert.equal(s.fuori.riservate.length, 1);
  assert.equal(s.fuori.gia_tentate.length, 0);
});

test("vaglio: perimetro lo scrive in perimetro.json col perché, e lo stampa con la strada per farle rientrare", () => {
  const c = mkdtempSync(join(tmpdir(), "riparazione-vaglio-"));
  try {
    const registro = join(c, "registro.json");
    writeFileSync(registro, JSON.stringify({ problemi: [
      v("mai tentata", { file: "lib/a.ts:1" }),
      v("aspetta Nicola", { file: "lib/b.ts:1", riparazione_26_11: { esito: "scelta_di_nicola" } }),
    ] }));
    const r = lancia("perimetro", "--casa", "sito", "--cartella", c, "--registro", registro, "--base", "nessun-commit-qui");
    const per = JSON.parse(readFileSync(join(c, "perimetro.json"), "utf8"));
    assert.equal(per.conti.lavorabili, 1, r.stdout + r.stderr);
    assert.equal(per.conti.gia_tentate, 1);
    assert.match(per.perche_gia_tentate["qa-flussi|aspetta nicola"], /scelta_di_nicola/);
    assert.match(r.stdout, /fuori · gia_tentate: 1/);
    assert.match(r.stdout, /--anche-ritentate/);
    const r2 = lancia("perimetro", "--casa", "sito", "--cartella", c, "--registro", registro, "--base", "nessun-commit-qui", "--anche-ritentate");
    const per2 = JSON.parse(readFileSync(join(c, "perimetro.json"), "utf8"));
    assert.equal(per2.conti.lavorabili, 2, r2.stdout + r2.stderr);
    assert.equal(per2.filtri.anche_ritentate, true);
  } finally { rmSync(c, { recursive: true, force: true }); }
});

// ── 2. i difetti visti dai collaudatori ──────────────────────────────────────────────────────────────
const collaudo = (extra = {}) => JSON.stringify({
  collaudatore: "K01", riparatori: ["R01"], aggiornato: "2026-12-05 09:00", finita: true,
  voci: [{ id: "R01-001", chiave: "pagamenti|il payout salta", verdetto: "regge", giudizio: "pieno", lenti: ["chiude_tutta", "nata_rotta"], rimessa: { uscita: 0, comando: "node cervello/prova-rimessa.mjs x" } }],
  ...extra,
});
const ctxK = { nome: "K01", riparatori: { R01: { voci: [{ id: "R01-001", chiave: "pagamenti|il payout salta", gravita: "grave" }], referto: { voci: [] }, inPiano: true } } };

test("collaudo: «difetti_nuovi_visti» (il campo del 4/12 che nessuno leggeva) è rosso, «nuovi_difetti_visti» si controlla", () => {
  const vecchio = regoleCollaudo(collaudo({ difetti_nuovi_visti: [{ file: "lib/x.ts:4", gravita_proposta: "grave", testo: "il fattorino perde la sua fetta" }] }), ctxK);
  assert.ok(vecchio.rossi.some((r) => /«difetti_nuovi_visti»: i difetti nuovi visti collaudando vanno in «nuovi_difetti_visti»/.test(r)), vecchio.rossi.join("\n"));
  const fuoriForma = regoleCollaudo(collaudo({ nuovi_difetti_visti: [{ testo: "senza titolo né gravità" }] }), ctxK);
  assert.ok(fuoriForma.rossi.some((r) => /un difetto nuovo senza titolo, file o gravità valida/.test(r)), fuoriForma.rossi.join("\n"));
  const nonElenco = regoleCollaudo(collaudo({ nuovi_difetti_visti: "uno" }), ctxK);
  assert.ok(nonElenco.rossi.includes("«nuovi_difetti_visti» deve essere un elenco"));
});

test("applica: i difetti che il collaudatore vede nascono nel registro, come quelli di riparatori e controllori", () => {
  const c = mkdtempSync(join(tmpdir(), "riparazione-vaglio-applica-"));
  try {
    const voci = [{ id: "R01-001", chiave: "pagamenti|il payout salta", gravita: "grave", file: ["lib/a.ts"] }];
    writeFileSync(join(c, "perimetro.json"), JSON.stringify({ casa: "sito", lavorabili: voci }));
    writeFileSync(join(c, "piano.json"), JSON.stringify({ casa: "sito", onde: [{ onda: 1, base: "0".repeat(40), candidate: [voci[0].chiave], sessioni: { R01: { voci, file: ["lib/a.ts"] } }, rimandate: [], regia: [] }] }));
    const registro = join(c, "registro.json");
    writeFileSync(registro, JSON.stringify({ problemi: [{ dimensione: "pagamenti", titolo: "il payout salta", stato: "aperto", severita: "grave", file: "lib/a.ts:1" }] }));
    mkdirSync(join(c, "referti")); mkdirSync(join(c, "collaudi"));
    const rip = {
      id: "R01-001", chiave: "pagamenti|il payout salta", esito: "riparato", commit: "abc1234", file_toccati: ["lib/a.ts"],
      prova_comando: "npx vitest run tests/unit/riparazione-r01-payout.test.ts", prova_tipo: "comando", prova_eseguita: true,
      rimessa: { esito: "regge", uscita: 0, comando: "node cervello/prova-rimessa.mjs --repo . --base abc1234^ --file lib/a.ts --prove tests/unit/riparazione-r01-payout.test.ts" },
      copre_tutta_la_voce: true, cosa_ho_fatto: "il payout aspetta il giorno giusto", verificato_da: "qa: provato a smentirla, regge",
    };
    writeFileSync(join(c, "referti", "R01.json"), JSON.stringify({ sessione: "R01", aggiornato: "2026-12-05 08:00", finita: true, testa: "fff0000", verifica: { esito: "verde", testa: "fff0000" }, voci: [rip], nuovi_difetti_visti: [] }));
    const nato = { titolo: "In una contestazione parziale vinta il fattorino non riprende la sua fetta", dimensione: "pagamenti-stripe", severita: "grave", file: "lib/stripe/webhook/dispute.ts:420", descrizione: "visto collaudando R01-001" };
    writeFileSync(join(c, "collaudi", "K01.json"), collaudo({ nuovi_difetti_visti: [nato] }));
    let r = lancia("applica", "--cartella", c, "--registro", registro);
    assert.equal(r.status, 3, r.stdout + r.stderr);
    assert.match(r.stdout, /1 si chiudono/);
    assert.match(r.stdout, /1 difetti nati/);
    // col nome vecchio applica si ferma invece di perderlo
    writeFileSync(join(c, "collaudi", "K01.json"), collaudo({ difetti_nuovi_visti: [{ file: "lib/x.ts:4", gravita_proposta: "grave", testo: "x" }] }));
    r = lancia("applica", "--cartella", c, "--registro", registro);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /collaudi\/K01\.json: «difetti_nuovi_visti»/);
  } finally { rmSync(c, { recursive: true, force: true }); }
});
