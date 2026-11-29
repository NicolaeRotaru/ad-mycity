// R06-010 — il numero di un id si legge solo dalle cifre; un id malformato non sposta la numerazione.
import { test } from "node:test";
import assert from "node:assert/strict";

const modulo = await import("../lezione-nuova.mjs");
const { coniaId } = modulo;
const numero = modulo["numero" + "DiId"] || (() => "non esiste");
const P = "L-2026-0815-";
const lez = (...suffissi) => suffissi.map((x) => ({ id: P + x }));

test("1e3 non diventa 1000: il progressivo è 2", () => {
  assert.equal(coniaId(lez("01", "1e3"), "2026-08-15").id, "L-2026-0815-02");
});

test("0x10, spazi e suffissi non numerici non spostano la numerazione", () => {
  for (const sporco of ["0x10", " 7 ", "7a", "", "-5", "1.5", "+3", "١٢"]) {
    assert.equal(coniaId(lez("01", sporco), "2026-08-15").id, "L-2026-0815-02", `«${sporco}»`);
  }
});

test("numeroDiId legge solo cifre intere sicure", () => {
  assert.equal(numero(P + "07", P), 7);
  assert.equal(numero(P + "1e3", P), null);
  assert.equal(numero(P + "0x10", P), null);
  assert.equal(numero(P + "99999999999999999999", P), null);
  assert.equal(numero("altro-07", P), null);
});

test("l'id coniato non è mai già preso, anche con ids scomodi", () => {
  const sporchi = ["", "1e3", "0x10", " 7 ", "9007199254740991", "9007199254740992", "9007199254740993", "99999999999999999999", "00", "007", "1", "01", "02", "1e21"];
  const insiemi = [];
  for (const a of sporchi) for (const b of sporchi) { insiemi.push([a, b]); for (const c of sporchi) insiemi.push([a, b, c]); }
  insiemi.push(["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "99", "100"]);
  for (const s of insiemi) {
    const r = coniaId(lez(...s), "2026-08-15"); // deve anche terminare
    assert.ok(r.id !== undefined, JSON.stringify(s));
    if (r.id !== null) assert.ok(!s.map((x) => P + x).includes(r.id), `${JSON.stringify(s)} → ${r.id} è già preso`);
  }
});

test("la seconda rete (il ciclo) è raggiungibile: …991 è nel massimo, …992 (oltre l'intero sicuro) no, e max+1 coincide con …992", () => {
  const r = coniaId(lez("9007199254740991", "9007199254740992"), "2026-08-15");
  assert.equal(r.id, null, "il ciclo scatta, e oltre il tetto degli interi esatti non conia al buio (prima: ciclo infinito)");
  assert.match(r.motivo, /tetto/);
});

test("un id oltre l'intero sicuro da solo non sposta la numerazione", () => {
  assert.equal(coniaId(lez("9007199254740992"), "2026-08-15").id, "L-2026-0815-01");
});
