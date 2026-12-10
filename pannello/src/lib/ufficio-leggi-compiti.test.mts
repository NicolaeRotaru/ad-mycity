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
import { leggiCompitiConImpronta, lettoreCompiti, type LetturaLista } from "./ufficio/leggi-compiti.ts";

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

// ── Il lettore che usa la pagina (collaudo del 10/12: la colla dentro Ufficio.tsx non aveva prova) ─────────────────

test("il lettore della pagina: lista, 304, rete giù, pagina d'errore, lista di nuovo — l'impronta segue la lista", async () => {
  const mandate: (string | null)[] = [];
  const risposte: (() => Promise<Response>)[] = [
    async () => new Response(JSON.stringify({ compiti: [{ id: "a" }] }), { status: 200, headers: { ETag: '"v1"' } }),
    async () => new Response(null, { status: 304 }),
    async () => {
      throw new TypeError("Failed to fetch");
    },
    async () => new Response("<html>504</html>", { status: 504, headers: { "content-type": "text/html" } }),
    async () => new Response(JSON.stringify({ compiti: [{ id: "a" }, { id: "b" }] }), { status: 200, headers: { ETag: '"v2"' } }),
  ];
  const l = lettoreCompiti<{ id: string }>(async (e) => {
    mandate.push(e);
    return risposte.shift()!();
  });
  assert.deepEqual(await l.leggi(), { cambiata: true, lista: [{ id: "a" }] });
  assert.deepEqual(await l.leggi(), { cambiata: false });
  assert.deepEqual(await l.leggi(), { cambiata: true, lista: null });
  assert.deepEqual(await l.leggi(), { cambiata: true, lista: null });
  assert.deepEqual(await l.leggi(), { cambiata: true, lista: [{ id: "a" }, { id: "b" }] });
  assert.deepEqual(mandate, [null, '"v1"', '"v1"', null, null], "dopo l'intoppo non si manda più l'impronta vecchia");
  assert.equal(l.impronta, '"v2"');
});

test("due letture sovrapposte: la vecchia che torna dopo con 304 non rimette l'impronta su una lista non letta", async () => {
  let sbloccaVecchia: (r: Response) => void = () => {};
  const mandate: (string | null)[] = [];
  const coda: (() => Promise<Response>)[] = [
    async () => new Response(JSON.stringify({ compiti: [{ id: "a" }] }), { status: 200, headers: { ETag: '"v1"' } }),
    () => new Promise<Response>((r) => (sbloccaVecchia = r)), // il giro dei 60 secondi: lento
    async () => {
      throw new TypeError("Failed to fetch"); // il giro dei 13 secondi, partito dopo: cade subito
    },
    async () => new Response(JSON.stringify({ compiti: [{ id: "a" }] }), { status: 200, headers: { ETag: '"v1"' } }),
  ];
  const l = lettoreCompiti<{ id: string }>(async (e) => {
    mandate.push(e);
    return coda.shift()!();
  });
  await l.leggi();
  const vecchia = l.leggi();
  const nuova = await l.leggi();
  assert.deepEqual(nuova, { cambiata: true, lista: null });
  sbloccaVecchia(new Response(null, { status: 304 }));
  assert.deepEqual(await vecchia, { cambiata: false }, "un 304 arrivato tardi non tocca niente");
  assert.equal(l.impronta, null, "l'impronta resta scordata");
  assert.deepEqual(await l.leggi(), { cambiata: true, lista: [{ id: "a" }] });
  assert.deepEqual(mandate, [null, '"v1"', '"v1"', null]);
});

test("rete lenta: ogni lettura dura più del giro, e la lista nuova arriva lo stesso", async () => {
  // Il terzo collaudo del 10/12: con il giro dei 13 secondi e letture da 14, la regola «scarta se ne è partita una più
  // nuova» scartava tutto, e la risposta non compariva mai. Qui un giro ogni 20 ms e letture da 30.
  const l = lettoreCompiti<{ id: string }>(
    () => new Promise((ok) => setTimeout(() => ok(new Response(JSON.stringify({ compiti: [{ id: "a" }] }), { status: 200, headers: { ETag: '"v2"' } })), 30)),
  );
  const esiti: (LetturaLista<{ id: string }> | null)[] = [];
  const giri: Promise<void>[] = [];
  for (let i = 0; i < 6; i++) {
    giri.push(l.leggi().then((r) => void esiti.push(r)));
    await new Promise((r) => setTimeout(r, 20));
  }
  await Promise.all(giri);
  assert.ok(esiti.filter((r) => r?.cambiata).length >= 5, `liste applicate: ${JSON.stringify(esiti)}`);
  assert.equal(l.impronta, '"v2"');
});

test("una lista vecchia che torna dopo una più nuova si scarta", async () => {
  let sbloccaVecchia: (r: Response) => void = () => {};
  const coda: (() => Promise<Response>)[] = [
    () => new Promise<Response>((r) => (sbloccaVecchia = r)),
    async () => new Response(JSON.stringify({ compiti: [{ id: "nuovo" }] }), { status: 200, headers: { ETag: '"v2"' } }),
  ];
  const l = lettoreCompiti<{ id: string }>(async () => coda.shift()!());
  const vecchia = l.leggi();
  assert.deepEqual(await l.leggi(), { cambiata: true, lista: [{ id: "nuovo" }] });
  sbloccaVecchia(new Response(JSON.stringify({ compiti: [{ id: "vecchio" }] }), { status: 200, headers: { ETag: '"v1"' } }));
  assert.equal(await vecchia, null, "la lista vecchia non rimette sé stessa né la sua impronta");
  assert.equal(l.impronta, '"v2"');
});

test("la più vecchia cade, la più nuova torna 304: l'impronta resta scordata, la lista non resta vuota per sempre", async () => {
  // Il quarto controllo del 10/12: un 304 che riscrive l'impronta mandata rimetteva il buco del 9/12, e nessuna prova
  // diventava rossa.
  let cadi: (e: unknown) => void = () => {};
  let torna304: (r: Response) => void = () => {};
  const coda: (() => Promise<Response>)[] = [
    async () => new Response(JSON.stringify({ compiti: [{ id: "a" }] }), { status: 200, headers: { ETag: '"v1"' } }),
    () => new Promise<Response>((_, ko) => (cadi = ko)),
    () => new Promise<Response>((ok) => (torna304 = ok)),
  ];
  const l = lettoreCompiti<{ id: string }>(async () => coda.shift()!());
  await l.leggi();
  const vecchia = l.leggi();
  const nuova = l.leggi();
  cadi(new TypeError("Failed to fetch"));
  assert.deepEqual(await vecchia, { cambiata: true, lista: null });
  torna304(new Response(null, { status: 304 }));
  assert.deepEqual(await nuova, { cambiata: false });
  assert.equal(l.impronta, null, "con la lista non letta, la prossima lettura non manda l'impronta vecchia");
});
