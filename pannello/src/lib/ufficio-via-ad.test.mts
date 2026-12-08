/**
 * La strada dei compiti dell'ufficio verso l'AD sul piano Max (n8n), 8/12/2026.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-via-ad.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { corpoPerN8n, leggiEsito, leggiRispostaInvio, scegliVia, URL_DI_SERIE, PERCORSO_ESITO } from "./ufficio/via-ad.ts";
import { decidiAccesso, difesaEsitoCompito } from "./serratura.ts";

const SEGRETO = "a".repeat(40);
const ID = "3f2b8c1e-0a4d-4e5f-9a7b-1c2d3e4f5a6b";

test("senza segreto, o con uno corto, il compito resta nella coda: niente parte a metà", () => {
  assert.equal(scegliVia({}).via, "coda");
  assert.equal(scegliVia({ segreto: "corto" }).via, "coda");
  assert.equal(scegliVia({ segreto: SEGRETO, url: "http://n8n.esempio/x" }).via, "coda");
  const v = scegliVia({ segreto: SEGRETO });
  assert.equal(v.via, "ad");
  assert.equal(v.via === "ad" && v.url, URL_DI_SERIE);
});

test("solo un 2xx con ok:true vale «preso»; un 4xx è certo, una risposta muta no", () => {
  assert.deepEqual(leggiRispostaInvio(202, { ok: true }), { preso: true });
  const r404 = leggiRispostaInvio(404, null);
  assert.equal(r404.preso === false && r404.certo, true);
  const muto = leggiRispostaInvio(200, { stato: "boh" });
  assert.equal(muto.preso === false && muto.certo, false);
});

test("il ritorno è la rotta dell'esito sul Pannello che ha ricevuto il compito", () => {
  const c = corpoPerN8n({ id: ID, chi: "tech", esperto: "tech", squadra: false, richiesta: "x", origine: "https://pannello.test" });
  assert.equal(c.ritorno, `https://pannello.test${PERCORSO_ESITO}`);
  assert.equal(c.lavoro_id, ID);
});

test("l'esito: ok con testo = fatto; ok vuoto o ok:false = errore; id storto o ok mancante = rifiuto", () => {
  const f = leggiEsito({ lavoro_id: ID, ok: true, risultato: "Ecco il post.", avvisi: ["foto mancante"] });
  assert.equal(f.ok && f.stato, "fatto");
  assert.match(f.ok ? f.risultato : "", /Ecco il post\.[\s\S]*foto mancante/);
  const vuoto = leggiEsito({ lavoro_id: ID, ok: true, risultato: "  " });
  assert.equal(vuoto.ok && vuoto.stato, "errore");
  const no = leggiEsito({ lavoro_id: ID, ok: false, errore: "l'AD non ha risposto in tempo" });
  assert.match(no.ok ? no.risultato : "", /non ha risposto in tempo/);
  assert.equal(leggiEsito({ lavoro_id: "x", ok: true, risultato: "a" }).ok, false);
  assert.equal(leggiEsito({ lavoro_id: ID, risultato: "a" }).ok, false);
  assert.equal(leggiEsito([]).ok, false);
});

test("la porta dell'esito: chiusa senza segreto (503), col segreto sbagliato, e al browser; aperta solo col segreto giusto", () => {
  assert.equal(difesaEsitoCompito({ segreto: undefined, header: { "x-mycity-segreto": SEGRETO } }).ammessa, false);
  const corto = difesaEsitoCompito({ segreto: "corto", header: { "x-mycity-segreto": "corto" } });
  assert.equal(corto.ammessa === false && corto.status, 503);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { "x-mycity-segreto": "b".repeat(40) } }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { "sec-fetch-site": "same-origin" } }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { authorization: `Bearer ${SEGRETO}` } }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { "x-mycity-segreto": SEGRETO } }).ammessa, true);
});

test("l'esenzione vale solo per l'esito: la rotta che crea i compiti resta dietro la serratura", () => {
  const sconosciuto = (percorso: string) => decidiAccesso({ metodo: "POST", percorso, header: {}, tokenAtteso: "t" }).ammessa;
  assert.equal(sconosciuto("/api/ufficio/compito"), false);
  assert.equal(sconosciuto("/api/ufficio/compito/esito"), true, "passa la serratura: la difesa la esegue la rotta");
});
