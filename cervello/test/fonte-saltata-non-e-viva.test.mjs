#!/usr/bin/env node
// 📡 AR-283 — quattro fonti su diciotto le davamo per vive senza guardarle mai (skip_check →
// viva:true), e una è quella dei bandi. Il verde «18/18» era vero per definizione.
//
// Si esegue la sentinella delle fonti sul radar VERO (cervello/radar-fonti.json) con una rete finta:
// nessuna richiesta esce dal test. Il caso scomodo è quello di tutti i giorni: le pagine del Comune
// bloccano l'indirizzo del server, quindi le fonti saltate ci sono SEMPRE.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STATO_FONTE, giudicaFonte, riassuntoFonti, stessaPagina, valutaFonti } from "../sentinella-fonti.mjs";

const RADAR = JSON.parse(readFileSync(join(import.meta.dirname, "..", "radar-fonti.json"), "utf8")).fonti;

/** Una rete finta: ogni indirizzo risponde come dice `come(url)`; tiene il conto delle chiamate. */
function rete(come = () => ({ status: 200 })) {
  const chiamate = [];
  const f = async (url) => {
    chiamate.push(String(url));
    const r = come(String(url));
    const res = new Response("", { status: r.status });
    Object.defineProperty(res, "url", { value: r.url ?? String(url) });
    return res;
  };
  f.chiamate = chiamate;
  return f;
}

test("una fonte saltata NON è viva: terzo stato, e fuori dal conto delle vive", () => {
  const r = giudicaFonte({ id: "comune-news", url: "https://x.it/a", peso: 4, skip_check: true }, { quando: "2026-12-11 10:00" });
  assert.equal(r.stato, STATO_FONTE.NON_VERIFICATA);
  assert.notEqual(r.viva, true, "il difetto era proprio questo: skip_check → viva:true");
  const s = riassuntoFonti([r]);
  assert.equal(s.vive, 0);
  assert.equal(s.non_verificate, 1);
});

test("sul radar vero, con tutto il web che risponde: 14 verificate vive, 4 non verificate (non 18/18)", async () => {
  const f = rete();
  const v = await valutaFonti(RADAR, {}, { fetchFn: f, quando: "2026-12-11 10:00" });
  const saltate = RADAR.filter((x) => x.skip_check).length;
  assert.ok(saltate >= 1, "il radar vero non ha più fonti saltate: questo caso non misura niente");
  assert.equal(v.fonti_totali, RADAR.length);
  assert.equal(v.vive, RADAR.length - saltate, "le saltate non possono stare fra le vive");
  assert.equal(v.non_verificate, saltate);
  assert.match(v.riassunto, new RegExp(`${RADAR.length - saltate} verificate vive, ${saltate} non verificate`));
  for (const x of RADAR.filter((y) => y.skip_check)) {
    assert.ok(!f.chiamate.includes(x.url), `la pagina bloccata ${x.id} non va chiamata (403 della CDN)`);
  }
});

test("dove c'è un feed, la fonte non verificata ha comunque la sua sorveglianza", async () => {
  const conFeed = RADAR.filter((x) => x.skip_check && x.rss_feed);
  assert.ok(conFeed.length >= 1, "nessuna fonte saltata ha un feed: il caso non misura niente");
  const f = rete();
  const v = await valutaFonti(RADAR, {}, { fetchFn: f });
  for (const x of conFeed) {
    const r = v.risultati.find((y) => y.id === x.id);
    assert.equal(r.alternativo?.via, "rss_feed");
    assert.equal(r.alternativo?.stato, STATO_FONTE.VIVA);
    assert.ok(f.chiamate.includes(x.rss_feed), "il feed alternativo va controllato davvero");
  }
  assert.equal(v.non_verificate_sorvegliate, conFeed.length);
});

test("un feed alternativo morto da 3 controlli entra nell'allarme come una pagina morta", async () => {
  const x = RADAR.find((y) => y.skip_check && y.rss_feed && (y.peso || 0) >= 4);
  assert.ok(x, "serve una fonte pesante saltata con feed: il caso non misura niente");
  const prima = { [x.id]: { id: x.id, alternativo: { falliti_consecutivi: 2 } } };
  const v = await valutaFonti(RADAR, prima, { fetchFn: rete((u) => ({ status: u === x.rss_feed ? 404 : 200 })) });
  const allarme = v.allerta_peso_critico.find((a) => a.id === x.id);
  assert.ok(allarme, "la sorveglianza alternativa è morta e nessuno lo dice");
  assert.equal(allarme.via, "rss_feed");
});

test("solo ricerca web: dichiarata «da fare in sessione», mai fatta finta", async () => {
  const x = RADAR.find((y) => y.skip_check && !y.rss_feed && y.url_websearch);
  assert.ok(x, "nessuna fonte saltata con sola ricerca web: il caso non misura niente");
  const f = rete();
  const v = await valutaFonti([x], {}, { fetchFn: f });
  assert.equal(v.risultati[0].alternativo.via, "url_websearch");
  assert.equal(v.risultati[0].alternativo.stato, STATO_FONTE.NON_VERIFICATA);
  assert.equal(f.chiamate.length, 0, "una ricerca Google non si scarica da un programma");
});

test("una pagina che risponde 200 ma porta altrove non è viva; http→https e la barra finale sì", async () => {
  assert.equal(stessaPagina("https://www.liberta.it/attualita", "https://liberta.it/attualita/"), true);
  assert.equal(stessaPagina("https://www.liberta.it/attualita", "https://www.liberta.it/"), false);
  const x = { id: "finta", url: "https://esempio.it/bandi", peso: 5 };
  const v = await valutaFonti([x], {}, { fetchFn: rete(() => ({ status: 200, url: "https://esempio.it/" })) });
  assert.equal(v.risultati[0].stato, STATO_FONTE.MORTA, "un redirect alla home è una fonte spostata");
  assert.equal(v.vive, 0);
});

test("una fonte misurata viva azzera i fallimenti; una saltata non li tocca", () => {
  const prima = { falliti_consecutivi: 2 };
  assert.equal(giudicaFonte({ id: "a", url: "u" }, { misura: { viva: true, status: 200 }, precedente: prima }).falliti_consecutivi, 0);
  assert.equal(giudicaFonte({ id: "a", url: "u", skip_check: true }, { precedente: prima }).falliti_consecutivi, 2);
});
