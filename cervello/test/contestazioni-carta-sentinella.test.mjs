#!/usr/bin/env node
// 💳 AR-128 — le contestazioni carta (dispute Stripe) hanno una scadenza rigida e nessun occhio le
// guardava. La riga in sentinelle.md non bastava: serve codice che, con la chiave, legga le dispute
// aperte e accodi il lavoro all'agente dispute (mai agire da solo), e che senza chiave dica «non
// configurato», mai «sano».
//
// Qui si ESEGUE la sentinella vera su risposte di Stripe finte: nessuna chiamata di rete esce dal
// test (fetch è sostituito), e la catena è provata fino alla lettura dello stato della sentinella.

import { test } from "node:test";
import assert from "node:assert/strict";
import { STATO_DISPUTE, eventiDispute, leggiDisputeStripe, statoDispute } from "../dispute-stripe.mjs";
import { leggiStatoReale, valutaRegole } from "../sentinella-dati.mjs";

const ADESSO = Date.UTC(2026, 11, 11, 9, 0);
const tra = (giorni) => Math.floor((ADESSO + giorni * 86_400_000) / 1000);

/** Due contestazioni come le restituisce Stripe: una da rispondere, una già vinta. */
const DISPUTE = [
  { id: "dp_aperta", status: "needs_response", amount: 1905, currency: "eur", reason: "product_not_received", charge: "ch_1", evidence_details: { due_by: tra(6), past_due: false } },
  { id: "dp_vinta", status: "won", amount: 4200, currency: "eur", reason: "fraudulent", charge: "ch_2", evidence_details: { due_by: tra(-20) } },
];

/** Un fetch finto: risponde solo all'elenco delle dispute, e tiene il conto di chi ha chiamato. */
function fetchFinto({ dispute = DISPUTE, status = 200 } = {}) {
  const chiamate = [];
  const f = async (url, init = {}) => {
    chiamate.push({ url: String(url), auth: init?.headers?.Authorization || "" });
    if (String(url).startsWith("https://api.stripe.com/v1/disputes")) {
      return new Response(JSON.stringify({ object: "list", data: dispute, has_more: false }), { status, headers: { "content-type": "application/json" } });
    }
    return new Response("[]", { status: 404 });
  };
  f.chiamate = chiamate;
  return f;
}

test("senza chiave dice «non configurato», mai «sano», e non chiama nessuno", async () => {
  const f = fetchFinto();
  const st = statoDispute(await leggiDisputeStripe({ chiave: "", fetchFn: f }));
  assert.equal(st.stato, STATO_DISPUTE.NON_CONFIGURATO);
  assert.notEqual(st.stato, STATO_DISPUTE.SANO, "zero contestazioni lette non è zero contestazioni esistenti");
  assert.match(st.perche, /nessuno ha guardato/);
  assert.equal(f.chiamate.length, 0, "senza chiave non si chiama Stripe");
  assert.deepEqual(eventiDispute(st), [], "«non configurato» non è un evento: lo stato lo dice, non finge un allarme");
});

test("con la chiave legge le dispute aperte e accoda il lavoro all'agente dispute, come analisi", async () => {
  const f = fetchFinto();
  const st = statoDispute(await leggiDisputeStripe({ chiave: "sk_test_finta", fetchFn: f }), { adessoMs: ADESSO });
  assert.equal(st.stato, STATO_DISPUTE.ALLERTA);
  assert.deepEqual(st.aperte.map((d) => d.id), ["dp_aperta"], "la vinta non chiede niente: solo quelle da rispondere");
  assert.equal(st.aperte[0].importo_eur, 19.05);
  assert.equal(st.aperte[0].giorni_alla_scadenza, 6);
  assert.match(f.chiamate[0].auth, /^Bearer sk_test_finta$/);

  const [ev] = eventiDispute(st);
  assert.equal(ev.reparto, "dispute", "il lavoro va all'agente che sa rispondere");
  assert.equal(ev.colore, "🔴", "soldi con una scadenza: rosso");
  assert.notEqual(ev.soloAllerta, true, "deve ACCODARE un lavoro, non solo avvisare");
  assert.equal(ev.ancheCard, true, "e lascia la card in coda: la coda dei lavori senza esecutore non arriva a Nicola");
  assert.match(ev.prompt, /NON inviare niente a Stripe da solo/, "mai agire da solo");
  assert.match(ev.prompt, /dp_aperta/);
  assert.match(ev.titolo, /entro il 2026-12-17/);
});

test("la sentinella dei dati la porta fra i suoi eventi (valutaRegole)", () => {
  const st = statoDispute({ configurato: true, ok: true, dispute: DISPUTE }, { adessoMs: ADESSO });
  const ev = (valutaRegole({ dispute: st }, {}) || []).find((e) => e.chiave === "contestazione_carta");
  assert.ok(ev, "la regola delle contestazioni non è nelle regole della sentinella");
  assert.equal(ev.reparto, "dispute");
});

test("quando una scadenza si avvicina la firma cambia una volta: l'avviso torna invece di tacere", () => {
  const lontana = statoDispute({ configurato: true, ok: true, dispute: DISPUTE }, { adessoMs: ADESSO });
  const vicina = statoDispute({ configurato: true, ok: true, dispute: DISPUTE }, { adessoMs: ADESSO + 4 * 86_400_000 });
  assert.notEqual(eventiDispute(lontana)[0].firma, eventiDispute(vicina)[0].firma);
});

test("chiave presente ma Stripe che non risponde: cieco, ed è un evento", async () => {
  const st = statoDispute(await leggiDisputeStripe({ chiave: "sk_test_finta", fetchFn: fetchFinto({ status: 401 }) }));
  assert.equal(st.stato, STATO_DISPUTE.CIECO);
  const [ev] = eventiDispute(st);
  assert.equal(ev?.chiave, "dispute_cieco", "un sensore cieco con la chiave deve alzare la voce");
});

test("più dispute di quante ne legge in un colpo, nessuna aperta fra quelle lette: cieco, non sano", () => {
  const st = statoDispute({ configurato: true, ok: true, incompleta: true, dispute: [DISPUTE[1]] });
  assert.equal(st.stato, STATO_DISPUTE.CIECO, "un verde comprato col limite di pagine");
});

test("la catena vera: leggiStatoReale legge la chiave e porta lo stato delle dispute (fetch finto, niente rete)", async () => {
  const prima = { fetch: globalThis.fetch, chiave: process.env.STRIPE_SECRET_KEY };
  const f = fetchFinto();
  globalThis.fetch = f;
  try {
    delete process.env.STRIPE_SECRET_KEY;
    const senza = await leggiStatoReale({});
    assert.equal(senza.dispute?.stato, STATO_DISPUTE.NON_CONFIGURATO, "senza chiave lo stato reale deve dire non configurato");

    process.env.STRIPE_SECRET_KEY = "sk_test_finta";
    const con = await leggiStatoReale({});
    assert.equal(con.dispute?.stato, STATO_DISPUTE.ALLERTA, "con la chiave la sentinella deve leggere le dispute");
    assert.ok(f.chiamate.some((c) => c.url.startsWith("https://api.stripe.com/v1/disputes")));
    const ev = valutaRegole(con, {}).find((e) => e.chiave === "contestazione_carta");
    assert.ok(ev, "dallo stato reale all'evento accodato all'agente dispute");
  } finally {
    globalThis.fetch = prima.fetch;
    if (prima.chiave === undefined) delete process.env.STRIPE_SECRET_KEY;
    else process.env.STRIPE_SECRET_KEY = prima.chiave;
  }
});

// ── IL PUNTO VIVO (collaudo dell'11/12, lente B) ─────────────────────────────────────────────────
// La sentinella dei dati gira solo col timer del server, spento per sempre: il sensore non lo
// eseguiva nessuno. Adesso lo esegue la visita della salute, e il comando ha un'uscita onesta anche
// da solo. Qui si lancia il comando VERO; la rete del processo figlio è sostituita da un modulo
// caricato con --import, quindi nessuna richiesta esce davvero.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync as leggiFile, writeFileSync as scriviFile } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CONTROLLI } from "../salute.mjs";

const REPO = join(import.meta.dirname, "..", "..");

function banco({ chiave = "", dispute = DISPUTE } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "mycity-dispute-"));
  const finto = join(dir, "rete-finta.mjs");
  scriviFile(finto, `globalThis.fetch = async (url) => String(url).startsWith("https://api.stripe.com/v1/disputes")
    ? new Response(${JSON.stringify(JSON.stringify({ object: "list", data: dispute, has_more: false }))}, { status: 200, headers: { "content-type": "application/json" } })
    : new Response("rete finta: niente esce dal test", { status: 599 });\n`);
  const coda = join(dir, "coda.md");
  scriviFile(coda, "# coda finta\n\n### 🟡 #1 — Un'altra card\n\ntesto\n");
  const env = { ...process.env, STRIPE_SECRET_KEY: chiave, DISPUTE_CODA_FILE: coda };
  const esegui = (file, args) => {
    const r = spawnSync(process.execPath, ["--import", finto, join(REPO, "cervello", file), ...args], { cwd: REPO, encoding: "utf8", env, timeout: 60_000 });
    return { partito: true, code: r.status, out: `${r.stdout || ""}${r.stderr || ""}`, ms: 1 };
  };
  return { esegui, coda };
}

test("il comando da solo, senza chiave: dice «non configurato» ad alta voce ed esce 2, mai 0", () => {
  const { esegui } = banco({ chiave: "" });
  const r = esegui("dispute-stripe.mjs", []);
  assert.equal(r.code, 2, `senza chiave doveva uscire 2 (non ho potuto guardare): ${r.out}`);
  assert.match(r.out, /non configurato/);
  assert.match(r.out, /nessuno ha guardato/);
});

test("la visita della salute esegue il sensore: senza chiave è ⚪, mai verde", async () => {
  const c = CONTROLLI.find((x) => x.id === "sensori.contestazioni");
  assert.ok(c, "la visita non esegue il sensore delle contestazioni: non lo esegue nessuno");
  const e = await c.prova({ esegui: banco({ chiave: "" }).esegui });
  assert.equal(e.esito, "nonvisto");
  assert.notEqual(e.esito, "ok");
});

test("la visita con la chiave e una contestazione aperta: rosso, e UNA card in coda per il senior dispute", async () => {
  const c = CONTROLLI.find((x) => x.id === "sensori.contestazioni");
  const { esegui, coda } = banco({ chiave: "sk_test_finta" });
  const e = await c.prova({ esegui });
  assert.equal(e.esito, "rotto", e.detto);
  assert.match(e.detto, /card per il senior dispute è in coda/);
  const testo = leggiFile(coda, "utf8");
  assert.match(testo, /### 🔴 #\d+ — Un cliente contesta un pagamento con carta/);
  assert.match(testo, /- \*\*Reparto:\*\* dispute/);
  assert.match(testo, /Nessuna risposta parte verso Stripe senza la tua firma/);
  assert.ok(testo.includes("### 🟡 #1 — Un'altra card"), "le card che c'erano restano");
  await c.prova({ esegui });
  assert.equal(leggiFile(coda, "utf8").split("<!-- contestazione-carta:").length - 1, 1, "la stessa contestazione non si riaccoda a ogni visita");
});

test("con la chiave e nessuna contestazione aperta: verde, perché questa volta ha guardato davvero", async () => {
  const c = CONTROLLI.find((x) => x.id === "sensori.contestazioni");
  const e = await c.prova({ esegui: banco({ chiave: "sk_test_finta", dispute: [DISPUTE[1]] }).esegui });
  assert.equal(e.esito, "ok", e.detto);
});
