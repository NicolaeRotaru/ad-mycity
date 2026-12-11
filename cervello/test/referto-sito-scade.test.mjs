#!/usr/bin/env node
// 🩻 AR-192 — il referto del sito (radiografia del marketplace) poteva invecchiare senza limite: la
// sentinella di freschezza esisteva solo per la radiografia della macchina. Oltre 14 giorni deve
// accodare il rilancio; e «non so di quando è» non vale come «è fresco».
//
// Si esegue la decisione vera (`eventoRefertoSito` su un verdetto di `etaReferto`) e la si prova
// anche dentro le regole della sentinella. Il caso scomodo è quello reale: il referto porta una data
// senza ora («2026-12-04»), non un timbro completo.

import { test } from "node:test";
import assert from "node:assert/strict";
import { etaReferto } from "../eta-referto.mjs";
import { REFERTO_SITO_MAX_GG, eventoRefertoSito } from "../regole-sensori.mjs";
import { leggiStatoReale, valutaRegole } from "../sentinella-dati.mjs";

const ADESSO = Date.UTC(2026, 11, 11, 9, 0);
const verdetto = (dato) => etaReferto({ dato, scadenzaOre: REFERTO_SITO_MAX_GG * 24, adessoMs: ADESSO, nome: "Il referto del sito" });

test("un referto di 20 giorni, con la data senza ora come quello vero, accoda il rilancio", () => {
  const ev = eventoRefertoSito(verdetto({ data: "2026-11-21" }));
  assert.ok(ev, "oltre 14 giorni nessun evento: il referto può tornare a invecchiare in silenzio");
  assert.equal(ev.chiave, "referto_sito_vecchio");
  assert.match(ev.prompt, /\.claude\/workflows\/radiografia\.js/, "deve dire cosa rilanciare");
  assert.match(ev.titolo, /20 giorni/);
  assert.notEqual(ev.soloAllerta, true, "deve accodare il rilancio, non solo avvisare");
});

test("un referto di 7 giorni non disturba", () => {
  assert.equal(eventoRefertoSito(verdetto({ data: "2026-12-04" })), null);
});

test("il confine: 15 giorni sì, 13 no", () => {
  assert.ok(eventoRefertoSito(verdetto({ data: "2026-11-26" })), "15 giorni deve scattare");
  assert.equal(eventoRefertoSito(verdetto({ data: "2026-11-28" })), null, "13 giorni non deve scattare");
});

test("referto assente o senza data: ⚪ che parla, non un verde", () => {
  const assente = eventoRefertoSito(verdetto(null));
  assert.equal(assente?.chiave, "referto_sito_non_visto");
  const senzaData = eventoRefertoSito(verdetto({ problemi: [] }));
  assert.equal(senzaData?.chiave, "referto_sito_non_visto");
});

test("lo stesso referto vecchio non si riaccoda; un referto nuovo che invecchia sì (firma = data del referto)", () => {
  const a = eventoRefertoSito(verdetto({ data: "2026-11-01" }));
  const b = eventoRefertoSito(verdetto({ data: "2026-11-02" }));
  assert.equal(a.dedupPersistente, true);
  assert.notEqual(a.firma, b.firma);
});

test("la sentinella dei dati porta la regola (valutaRegole), e lo stato reale legge il file vero", async () => {
  const ev = valutaRegole({ referto_sito: verdetto({ data: "2026-11-01" }) }, {}).find((e) => e.chiave === "referto_sito_vecchio");
  assert.ok(ev, "la regola del referto del sito non è fra le regole della sentinella");

  // Il file vero: niente rete (fetch finto), si guarda solo che lo stato reale porti il verdetto.
  const prima = globalThis.fetch;
  globalThis.fetch = async () => new Response("[]", { status: 404 });
  try {
    const s = await leggiStatoReale({});
    assert.ok(s.referto_sito, "leggiStatoReale non legge l'età del referto del sito");
    assert.ok(["fresco", "stantio", "non_visto"].includes(s.referto_sito.stato));
    assert.equal(s.referto_sito.scadenza_ore ?? REFERTO_SITO_MAX_GG * 24, REFERTO_SITO_MAX_GG * 24);
  } finally {
    globalThis.fetch = prima;
  }
});
