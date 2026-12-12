// IL CARTELLINO DEI COMPITI PROVATO DALLE ROTTE VERE (secondo collaudo dell'11/12/2026).
//
// ufficio-timbra-compito.test.mts prova come si leggono i nomi. Questa prova la strada: la risposta arriva da n8n alla
// porta dell'esito, il Pannello scrive le timbrature nella memoria, l'Ufficio le fa vedere. Il collaudo aveva tolto la
// chiamata che timbra, fatto leggere la risposta già tagliata, tolto la guardia «se la memoria non si legge non
// riscrivere» e fatto ignorare la chiave all'Ufficio: tutti i 42 file restavano verdi. Qui la memoria è finta ma
// risponde come PostgREST, e la prova guarda cosa le arriva davvero.
import "./caricatore-rotte.mts";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";

const SEGRETO = "segreto-di-prova-lungo-abbastanza-2026";
const PASSWORD = "una-password-lunga-abbastanza-2026";
const ID = "11111111-2222-4333-8444-555555555555";
const CHIAVE = "cartellino_compiti";

let memoria: { valore: string | null; letturaGiu: boolean } = { valore: null, letturaGiu: false };
/** La riga del compito è già chiusa: la stessa risposta arriva una seconda volta. */
let rigaChiusa = false;
const scritture: { chiave: string; valore: string }[] = [];
const veroFetch = globalThis.fetch;

before(() => {
  process.env.SUPABASE_URL = "https://memoria.prova";
  process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
  process.env.N8N_COMPITI_SEGRETO = SEGRETO;
  process.env.PANNELLO_PASSWORD = PASSWORD;
  // L'Ufficio legge il vault da disco quando non c'è GitHub: la prova non va in rete.
  delete process.env.OBSIDIAN_URL;
  delete process.env.OBSIDIAN_API_KEY;
  globalThis.fetch = (async (indirizzo: unknown, opzioni: RequestInit = {}) => {
    const u = new URL(String(indirizzo));
    const metodo = (opzioni.method ?? "GET").toUpperCase();
    const json = (corpo: unknown, status = 200) =>
      new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json", "content-range": "0-0/0" } });
    if (u.pathname === "/rest/v1/lavori" && metodo === "PATCH") {
      // La riga del compito cambiata adesso, come la restituisce `return=representation`; nessuna se è già chiusa.
      if (rigaChiusa) return json([]);
      const patch = JSON.parse(String(opzioni.body));
      return json([{ id: ID, stato: patch.stato, risultato: patch.risultato, richiesta: "[ufficio] Compito di Nicola per «contabilita»", esperto: "contabilita" }]);
    }
    if (u.pathname === "/rest/v1/impostazioni" && metodo === "GET") {
      if (u.searchParams.get("chiave") !== `eq.${CHIAVE}`) return json([]);
      if (memoria.letturaGiu) return new Response("errore", { status: 500 });
      return json(memoria.valore == null ? [] : [{ valore: memoria.valore }]);
    }
    if (u.pathname === "/rest/v1/impostazioni" && metodo === "POST") {
      const r = JSON.parse(String(opzioni.body));
      scritture.push({ chiave: r.chiave, valore: r.valore });
      if (r.chiave === CHIAVE) memoria.valore = r.valore;
      return new Response("", { status: 201 });
    }
    return json([]);
  }) as typeof fetch;
});
after(() => {
  globalThis.fetch = veroFetch;
});

async function esito(corpo: unknown) {
  const { NextRequest } = await import("next/server");
  const { POST } = await import("@/app/api/ufficio/compito/esito/route");
  const req = new NextRequest("http://pannello.test/api/ufficio/compito/esito", {
    method: "POST",
    headers: { "x-mycity-segreto": SEGRETO, "content-type": "application/json" },
    body: JSON.stringify(corpo),
  });
  const r = await POST(req);
  return { status: r.status, j: await r.json() };
}

const timbrati = () => scritture.filter((s) => s.chiave === CHIAVE).flatMap((s) => (JSON.parse(s.valore) as { senior: string }[]).map((t) => t.senior));

test("la risposta arriva e il Pannello timbra i colleghi, non chi ha ricevuto il compito", async () => {
  memoria = { valore: null, letturaGiu: false };
  scritture.length = 0;
  const r = await esito({ lavoro_id: ID, ok: true, risultato: "Fatto.\n\nTimbro: @contabilita, @finanza, @commercialista" });
  assert.equal(r.status, 200);
  assert.equal(r.j.stato, "fatto");
  assert.deepEqual([...new Set(timbrati())].sort(), ["commercialista", "finanza"]);
});

test("la riga libera «Chi ci ha lavorato» senza «Timbro:» non timbra nessuno", async () => {
  memoria = { valore: null, letturaGiu: false };
  scritture.length = 0;
  const r = await esito({ lavoro_id: ID, ok: true, risultato: "Fatto.\n\nChi ci ha lavorato: contabilita — payout, rimborsi e dispute" });
  assert.equal(r.status, 200);
  assert.equal(scritture.filter((s) => s.chiave === CHIAVE).length, 0);
});

test("una risposta più lunga del taglio timbra lo stesso: la riga «Timbro:» sta in fondo", async () => {
  memoria = { valore: null, letturaGiu: false };
  scritture.length = 0;
  const lunga = "Il punto adesso\n\n" + "parola ".repeat(12_000) + "\n\nTimbro: @contabilita, @seo";
  assert.ok(lunga.length > 60_000);
  const r = await esito({ lavoro_id: ID, ok: true, risultato: lunga });
  assert.equal(r.status, 200);
  assert.deepEqual(timbrati(), ["seo"]);
});

test("se la memoria non si legge non si riscrive: le timbrature vecchie restano, e n8n riceve 200 lo stesso", async () => {
  const vecchie = JSON.stringify([{ ts: "2026-12-10T10:00:00.000Z", senior: "tech", cosa: "x", lavoro: "aaa" }]);
  memoria = { valore: vecchie, letturaGiu: true };
  scritture.length = 0;
  const r = await esito({ lavoro_id: ID, ok: true, risultato: "Fatto.\n\nTimbro: @contabilita, @finanza" });
  assert.equal(r.status, 200);
  assert.equal(scritture.filter((s) => s.chiave === CHIAVE).length, 0, "ha riscritto il cartellino senza averlo letto");
  assert.equal(memoria.valore, vecchie);
});

test("le timbrature vecchie restano: la nuova si aggiunge, non le sostituisce", async () => {
  const vecchie = JSON.stringify([{ ts: "2026-12-10T10:00:00.000Z", senior: "tech", cosa: "x", lavoro: "aaa" }]);
  memoria = { valore: vecchie, letturaGiu: false };
  scritture.length = 0;
  const r = await esito({ lavoro_id: ID, ok: true, risultato: "Fatto.\n\nTimbro: @contabilita, @finanza" });
  assert.equal(r.status, 200);
  assert.deepEqual(timbrati(), ["tech", "finanza"]);
});

test("la stessa risposta arrivata due volte: la riga è già chiusa, non si timbra e la porta non cade", async () => {
  memoria = { valore: null, letturaGiu: false };
  scritture.length = 0;
  rigaChiusa = true;
  try {
    const r = await esito({ lavoro_id: ID, ok: true, risultato: "Fatto.\n\nTimbro: @contabilita, @finanza" });
    assert.ok(r.status < 500, `la porta è caduta: ${r.status}`);
    assert.equal(scritture.filter((s) => s.chiave === CHIAVE).length, 0);
  } finally {
    rigaChiusa = false;
  }
});

test("una risposta con errore non timbra nessuno", async () => {
  memoria = { valore: null, letturaGiu: false };
  scritture.length = 0;
  const r = await esito({ lavoro_id: ID, ok: false, errore: "la sessione è caduta", risultato: "Timbro: @finanza" });
  assert.equal(r.status, 200);
  assert.equal(r.j.stato, "errore");
  assert.equal(timbrati().length, 0);
});

test("l'Ufficio fa vedere le timbrature dei compiti come righe del cartellino", async () => {
  const ora = new Date().toISOString();
  memoria = {
    valore: JSON.stringify([{ ts: ora, senior: "finanza", cosa: "ha lavorato al compito di «contabilita», dato dall'Ufficio", lavoro: ID }]),
    letturaGiu: false,
  };
  const { NextRequest } = await import("next/server");
  const { creaSessione, COOKIE_ACCESSO } = await import("@/lib/accesso");
  const { GET } = await import("@/app/api/ufficio/route");
  const req = new NextRequest("http://pannello.test/api/ufficio", {
    headers: { cookie: `${COOKIE_ACCESSO}=${await creaSessione(PASSWORD, Date.now())}` },
  });
  const r = await GET(req);
  assert.equal(r.status, 200);
  const j = await r.json();
  const eventi = (j.eventi ?? []).filter((e: { fonte?: string; testo?: string }) => e.fonte === "cartellino" && /dato dall'Ufficio/.test(e.testo ?? ""));
  assert.ok(eventi.length >= 1, "la timbratura del compito non compare fra gli eventi dell'Ufficio");
  assert.ok(eventi.some((e: { esperto?: string; chi?: string; reparto?: string }) => JSON.stringify(e).includes("finanza")));
});
