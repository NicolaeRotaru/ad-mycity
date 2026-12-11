#!/usr/bin/env node
// 🔢 IL NUMERO DI UN ID SI LEGGE IN UN POSTO SOLO, E CON UNA REGOLA STRETTA — AR-733 (e AR-722).
//
// LA STORIA. `coniaId` (cervello/lezione-nuova.mjs) calcolava il progressivo più alto del giorno con
// `Number(id.slice(prefisso.length))`. `Number` accetta molto più delle cifre: «1e3» vale 1000,
// «0x10» vale 16, « 7 » vale 7. Due effetti:
//   · visibile — un solo id scritto male nell'archivio faceva saltare la numerazione del giorno a 1001;
//   · invisibile — dietro c'era una seconda rete, `while (presi.has(id)) id = formaId(giorno, ++n)`,
//     che non poteva mai scattare (AR-722): la prima lettura copriva già tutto il suo spazio. Tranne
//     oltre 2^53, dove `++n` non cambia più il numero e il ciclo girava per sempre.
//
// LA CURA. `numeroDiId(id, prefisso)` pura: sole cifre ASCII, intero contato esatto, altrimenti null.
// Il ciclo è tolto, e qui sotto c'è la dimostrazione eseguita: a forza bruta, su trenta forme di
// suffisso scomode, l'id coniato non è MAI già preso.
//
// Uso: node cervello/test/numero-di-un-id.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coniaId, numeroDiId } from "../lezione-nuova.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const MODULO = join(QUI, "..", "lezione-nuova.mjs");
const GIORNO = "2026-12-11";
const P = "L-2026-1211-";
const L = (id) => ({ id, fonte: "prova", testo: "t", regola: "r" });

test("numeroDiId legge solo le cifre: notazioni, spazi, segni e cifre non latine non sono un numero", () => {
  assert.equal(numeroDiId(`${P}07`, P), 7);
  assert.equal(numeroDiId(`${P}1`, P), 1);
  assert.equal(numeroDiId(`${P}007`, P), 7);
  for (const coda of ["1e3", "1E2", "0x10", "0b11", "0o7", " 7 ", "7 ", "\t8", "+5", "-3", "3.0", "3.5", "٣", "１２", "", "abc", "07abc", "Infinity", "NaN", "1_000"]) {
    assert.equal(numeroDiId(`${P}${coda}`, P), null, `«${coda}» non è un progressivo`);
  }
  assert.equal(numeroDiId("L-2026-1210-05", P), null, "un id di un altro giorno non conta");
  assert.equal(numeroDiId(null, P), null);
  assert.equal(numeroDiId(`${P}05`, ""), null, "senza prefisso non si legge niente");
});

test("un id scritto male nell'archivio non fa saltare la numerazione del giorno", () => {
  // Il caso della scheda: con «1e3» accanto alla 01, il prossimo è la 02, non la 1001.
  assert.equal(coniaId([L(`${P}01`), L(`${P}1e3`)], GIORNO).id, `${P}02`);
  // Un suffisso non numerico non sposta niente: il giorno parte da uno.
  assert.equal(coniaId([L(`${P}0x10`)], GIORNO).id, `${P}01`);
  assert.equal(coniaId([L(`${P} 7 `)], GIORNO).id, `${P}01`);
  assert.equal(coniaId([L(`${P}07abc`)], GIORNO).id, `${P}01`);
  // Il numero con gli zeri davanti è un numero: «007» vale 7, e il prossimo è la 08.
  assert.equal(coniaId([L(`${P}007`)], GIORNO).id, `${P}08`);
});

test("oltre il numero che il computer conta esatto non si conia — e non ci si blocca", () => {
  // 2^53-1 è l'ultimo intero esatto: il prossimo non sarebbe più distinguibile, quindi si rifiuta.
  const r = coniaId([L(`${P}9007199254740991`), L(`${P}9007199254740992`)], GIORNO);
  assert.equal(r.id, null, "con 2^53-1 nell'archivio il prossimo è 2^53, che c'è già: si rifiuta invece di riscriverlo");
  assert.match(r.motivo, /non conio/);
  // Gli id oltre la soglia non sono progressivi leggibili: non spostano la numerazione.
  assert.equal(coniaId([L(`${P}9007199254740993`), L(`${P}9007199254740992`)], GIORNO).id, `${P}01`);
});

test("la stessa domanda in un processo a parte finisce in tempo (il vecchio ciclo girava per sempre)", () => {
  // In un processo figlio con un tempo massimo: se tornasse la lettura generosa col ciclo, questa
  // chiamata non finirebbe mai e la prova resterebbe appesa invece di diventare rossa.
  const codice = `
    const { coniaId } = await import(${JSON.stringify(MODULO)});
    const L = (id) => ({ id });
    const r = coniaId([L("${P}9007199254740993"), L("${P}9007199254740992")], "${GIORNO}");
    process.stdout.write(JSON.stringify(r));
  `;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", codice], { encoding: "utf8", timeout: 10_000 });
  assert.equal(r.signal, null, "coniaId non è finito in 10 secondi: è tornato un ciclo senza uscita");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).id, `${P}01`);
});

test("DIMOSTRAZIONE (AR-722): l'id coniato non è mai già preso, su tutte le combinazioni di forme scomode", () => {
  const forme = [
    "01", "1", "001", "02", "9", "10", "99", "100", "1e3", "1E2", "0x10", "0b11", "0o7", " 7 ", "\t8",
    "+5", "-3", "3.0", "٣", "１２", "", "abc", "07abc", "Infinity", "1_000",
    "9007199254740990", "9007199254740991", "9007199254740992", "9007199254740993", "99999999999999999999",
  ];
  assert.equal(forme.length, 30);
  const ids = [...forme.map((f) => `${P}${f}`), "L-2026-1210-02", "L-2026-1212-01"];
  let provate = 0;
  let coniati = 0;
  const controlla = (lista) => {
    provate++;
    const presi = new Set(lista);
    const { id } = coniaId(lista.map(L), GIORNO);
    if (id === null) return; // rifiutare non è un doppione: è la risposta onesta oltre 2^53
    coniati++;
    assert.ok(!presi.has(id), `doppione: ${id} c'era già in ${JSON.stringify(lista)}`);
    const massimo = Math.max(0, ...lista.map((x) => numeroDiId(x, P)).filter((n) => n !== null));
    assert.equal(numeroDiId(id, P), massimo + 1, `il progressivo non è il più alto + 1 su ${JSON.stringify(lista)}`);
  };
  for (let a = 0; a < ids.length; a++) {
    controlla([ids[a]]);
    for (let b = a + 1; b < ids.length; b++) {
      controlla([ids[a], ids[b]]);
      for (let c = b + 1; c < ids.length; c++) controlla([ids[a], ids[b], ids[c]]);
    }
  }
  // Non vacuo: la stragrande maggioranza delle combinazioni conia davvero un id.
  assert.ok(provate > 5000, `provate solo ${provate} combinazioni`);
  assert.ok(coniati > provate / 2, `coniati solo ${coniati} su ${provate}: la prova non starebbe guardando niente`);
});
