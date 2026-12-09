/**
 * L'impronta dell'ufficio: 304 solo se i dati sono gli stessi, e mai prima del login.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-etag.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { giaVisto, impronta, CACHE_UFFICIO } from "./ufficio/etag.ts";

const dati = { ora: "2026-12-09T11:00:00.000Z", senior: [{ nome: "AD", stato: "lavora" }], coda: { in_attesa: 3 } };

test("l'ora della lettura non cambia l'impronta; un dato vero sì", () => {
  const a = impronta(dati);
  assert.equal(impronta({ ...dati, ora: "2026-12-09T11:01:00.000Z" }), a);
  assert.notEqual(impronta({ ...dati, coda: { in_attesa: 4 } }), a);
  assert.match(a, /^"[A-Za-z0-9_-]+"$/);
});

test("il battito del worker ogni 20 secondi non cambia l'impronta; il worker che si spegne sì", () => {
  const w = { ...dati, worker: { ultimo: "2026-12-09T11:00:00Z", vivo: true } };
  assert.equal(impronta({ ...w, worker: { ultimo: "2026-12-09T11:00:20Z", vivo: true } }), impronta(w));
  assert.notEqual(impronta({ ...w, worker: { ultimo: "2026-12-09T11:00:00Z", vivo: false } }), impronta(w));
});

test("304 solo con l'impronta giusta, anche in una lista o debole; mai senza intestazione", () => {
  const e = impronta(dati);
  assert.equal(giaVisto(null, e), false);
  assert.equal(giaVisto('"altra"', e), false);
  assert.equal(giaVisto(e, e), true);
  assert.equal(giaVisto(`"x", W/${e}`, e), true);
});

test("la rotta: login per primo, poi l'impronta; 401 anche con un If-None-Match giusto; niente copie nella rete", () => {
  const testo = readFileSync(new URL("../app/api/ufficio/route.ts", import.meta.url), "utf8");
  const corpo = testo.slice(testo.indexOf("export async function GET"));
  const login = corpo.indexOf("await senzaLogin(req)");
  const ritornoLogin = corpo.indexOf("if (fuori) return fuori");
  const confronto = corpo.indexOf("if-none-match");
  assert.ok(login > 0 && ritornoLogin > login, "il login e il suo 401 sono le prime cose");
  assert.ok(confronto > ritornoLogin, "l'If-None-Match si guarda solo dopo aver risposto 401 a chi non ha il login");
  assert.equal(CACHE_UFFICIO, "private, no-cache");
  assert.match(corpo, /status: 304, headers: intestazioni/);
  assert.match(corpo, /NextResponse\.json\(corpo, \{ headers: intestazioni \}\)/);
});
