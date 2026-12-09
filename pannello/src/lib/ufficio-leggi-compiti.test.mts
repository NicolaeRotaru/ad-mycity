/**
 * LA LISTA DEI COMPITI NON RESTA FERMA DOPO UN INTOPPO DI RETE.
 *
 * Esegui:  node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-leggi-compiti.test.mts
 *
 * Il collaudo del 9/12: dopo un errore di rete la pagina teneva l'impronta vecchia, la rotta rispondeva 304 a ogni
 * lettura e la lista restava «non letta» finché un compito non cambiava. Se torna, questa prova diventa rossa.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { leggiCompitiConImpronta } from "./ufficio/leggi-compiti.ts";

/** Una rotta finta che fa come quella vera: 304 se l'impronta mandata è quella dei compiti di adesso. */
function rotta(compiti: unknown[], impronta: string) {
  return async (etag: string | null) =>
    etag === impronta ? new Response(null, { status: 304 }) : new Response(JSON.stringify({ compiti }), { status: 200, headers: { ETag: impronta } });
}

test("dopo un errore di rete l'impronta si scorda: la lettura dopo riporta la lista", async () => {
  const compiti = [{ id: "a" }];
  const vera = rotta(compiti, '"v1"');
  // 1. prima lettura: lista e impronta
  const a = await leggiCompitiConImpronta(vera, null);
  assert.ok(a.cambiata && a.lista?.length === 1 && a.etag === '"v1"');
  // 2. la rete cade
  const b = await leggiCompitiConImpronta(async () => {
    throw new TypeError("Failed to fetch");
  }, a.etag);
  assert.deepEqual(b, { cambiata: true, lista: null, etag: null });
  // 3. la rete torna: niente impronta mandata, quindi non arriva un 304 ma la lista
  const c = await leggiCompitiConImpronta(vera, b.etag);
  assert.ok(c.cambiata, "deve arrivare la lista, non un 304");
  if (c.cambiata) assert.deepEqual(c.lista, compiti);
});

test("una pagina d'errore in HTML o una risposta 503 tolgono la lista e scordano l'impronta", async () => {
  const html = await leggiCompitiConImpronta(async () => new Response("<html>504</html>", { status: 504 }), '"v1"');
  assert.deepEqual(html, { cambiata: true, lista: null, etag: null });
  const giu = await leggiCompitiConImpronta(async () => new Response(JSON.stringify({ ok: false }), { status: 503 }), '"v1"');
  assert.deepEqual(giu, { cambiata: true, lista: null, etag: null });
});

test("304 e login scaduto lasciano la lista com'era, con la sua impronta", async () => {
  const vera = rotta([{ id: "a" }], '"v1"');
  assert.deepEqual(await leggiCompitiConImpronta(vera, '"v1"'), { cambiata: false, etag: '"v1"' });
  assert.deepEqual(await leggiCompitiConImpronta(async () => new Response(null, { status: 401 }), '"v1"'), { cambiata: false, etag: '"v1"' });
});
