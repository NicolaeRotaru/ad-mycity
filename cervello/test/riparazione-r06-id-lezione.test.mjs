// R06-010 — il numero di un id si legge solo dalle cifre; un id malformato non sposta la numerazione.
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const modulo = await import("../lezione-nuova.mjs");
const { coniaId } = modulo;
const numero = modulo["numero" + "DiId"] || (() => "non esiste");
const P = "L-2026-0815-";
const FILE = fileURLToPath(new URL("../lezione-nuova.mjs", import.meta.url));
// Gli id oltre l'intero sicuro mandavano in ciclo infinito la versione vecchia: si provano in un processo
// figlio con un tetto di tempo, così il difetto è un rosso e non un test appeso.
function coniaInFiglio(suffissi) {
  const codice = `const { coniaId } = await import(${JSON.stringify("file://" + FILE)});
    console.log(JSON.stringify(coniaId(${JSON.stringify(suffissi.map((x) => ({ id: P + x })))}, "2026-08-15")));`;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", codice], { encoding: "utf8", timeout: 4000 });
  if (r.error || r.status !== 0) return { fermato: true };
  return JSON.parse(r.stdout);
}
const lez = (...suffissi) => suffissi.map((x) => ({ id: P + x }));

test("1e3 non diventa 1000: il progressivo è 2", () => {
  assert.equal(coniaId(lez("01", "1e3"), "2026-08-15").id, "L-2026-0815-02");
});

test("0x10, spazi e suffissi non numerici non spostano la numerazione", () => {
  for (const sporco of ["0x10", " 7 ", "7a", "", "-5", "1.5", "+3", "١٢"]) {
    assert.equal(coniaId(lez("01", sporco), "2026-08-15").id, "L-2026-0815-02", `«${sporco}»`);
  }
});

test("la lettura del numero legge solo cifre intere sicure", () => {
  assert.equal(numero(P + "07", P), 7);
  assert.equal(numero(P + "1e3", P), null);
  assert.equal(numero(P + "0x10", P), null);
  assert.equal(numero(P + "99999999999999999999", P), null);
  assert.equal(numero("altro-07", P), null);
});

test("l'id coniato non è mai già preso, anche con ids scomodi", () => {
  const sporchi = ["", "1e3", "0x10", " 7 ", "00", "007", "1", "01", "02", "1e21"];
  const insiemi = [];
  for (const a of sporchi) for (const b of sporchi) { insiemi.push([a, b]); for (const c of sporchi) insiemi.push([a, b, c]); }
  insiemi.push(["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "99", "100"]);
  for (const s of insiemi) {
    const r = coniaId(lez(...s), "2026-08-15");
    assert.ok(r.id, JSON.stringify(s));
    assert.ok(!s.map((x) => P + x).includes(r.id), `${JSON.stringify(s)} → ${r.id} è già preso`);
  }
});

test("la seconda rete (il ciclo) è raggiungibile: …991 è nel massimo, …992 (oltre l'intero sicuro) no, e max+1 coincide con …992", () => {
  const r = coniaInFiglio(["9007199254740991", "9007199254740992"]);
  assert.ok(!r.fermato, "deve terminare (prima: ciclo infinito)");
  assert.equal(r.id, null, "oltre il tetto degli interi esatti non conia al buio");
  assert.match(r.motivo, /tetto/);
});

test("un id oltre l'intero sicuro da solo non sposta la numerazione", () => {
  assert.equal(coniaInFiglio(["9007199254740992"]).id, "L-2026-0815-01");
});
