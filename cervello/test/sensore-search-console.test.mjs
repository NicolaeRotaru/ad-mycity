// t-9f887a — prova del sensore Search Console, SENZA rete.
// NON-VACUITÀ: se `eIndicizzata` torna sempre true, o se `contaPagineFaro` conta tutte le pagine come
// indicizzate (es. `indicizzate = totale`), i casi ③ e ④ diventano ROSSI. Verificato rompendo apposta.
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify } from "node:crypto";
import {
  leggiCredenziali, costruisciJwt, eIndicizzata, contaPagineFaro, pagineFaro, statoComplessivo, riassumiAnalytics, ID_PANE_QUOTIDIANO,
  leggiSearchConsole, TOKEN_URL,
} from "../sensore-search-console.mjs";

test("① senza chiavi lo stato è non_configurato, con un motivo in parole semplici", () => {
  const c = leggiCredenziali({});
  assert.equal(c.stato, "non_configurato");
  assert.match(c.motivo, /GSC_SERVICE_ACCOUNT_JSON/);
  assert.match(c.motivo, /GSC_SITE_URL/);
  assert.equal(leggiCredenziali({ GSC_SITE_URL: "sc-domain:mycity-marketplace.com" }).stato, "non_configurato");
  // chiavi presenti ma rotte = cieco, non non_configurato
  assert.equal(leggiCredenziali({ GSC_SERVICE_ACCOUNT_JSON: "{non json", GSC_SITE_URL: "sc-domain:x.com" }).stato, "cieco");
});

test("② il JWT ha tre parti e la firma RS256 si verifica con la chiave pubblica", () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const pem = privateKey.export({ type: "pkcs8", format: "pem" });
  const jwt = costruisciJwt({ client_email: "robot@progetto.iam.gserviceaccount.com", private_key: pem }, { adessoSec: 1_800_000_000 });
  const parti = jwt.split(".");
  assert.equal(parti.length, 3);
  const header = JSON.parse(Buffer.from(parti[0], "base64url").toString());
  const claims = JSON.parse(Buffer.from(parti[1], "base64url").toString());
  assert.deepEqual(header, { alg: "RS256", typ: "JWT" });
  assert.equal(claims.aud, "https://oauth2.googleapis.com/token");
  assert.equal(claims.scope, "https://www.googleapis.com/auth/webmasters.readonly");
  assert.equal(claims.exp - claims.iat, 3600);
  const ok = createVerify("RSA-SHA256").update(`${parti[0]}.${parti[1]}`).verify(publicKey, Buffer.from(parti[2], "base64url"));
  assert.equal(ok, true);
  // una firma manomessa NON si verifica
  const finta = createVerify("RSA-SHA256").update(`${parti[0]}.${parti[1]}x`).verify(publicKey, Buffer.from(parti[2], "base64url"));
  assert.equal(finta, false);
  // e la credenziale valida passa da leggiCredenziali come «pronto»
  const c = leggiCredenziali({ GSC_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: "robot@x", private_key: pem }), GSC_SITE_URL: "sc-domain:mycity-marketplace.com" });
  assert.equal(c.stato, "pronto");
});

const risposta = (coverageState, verdict) => ({ inspectionResult: { indexStatusResult: { coverageState, verdict } } });

test("③ urlInspection: «Submitted and indexed»/PASS conta, «Crawled - currently not indexed» no", () => {
  assert.equal(eIndicizzata(risposta("Submitted and indexed", "PASS")), true);
  assert.equal(eIndicizzata(risposta("Crawled - currently not indexed", "NEUTRAL")), false);
  assert.equal(eIndicizzata(risposta("URL is unknown to Google", "NEUTRAL")), false);
  // senza verdetto: «not indexed» contiene «indexed» ma NON deve contare
  assert.equal(eIndicizzata(risposta("Discovered - currently not indexed", undefined)), false);
  assert.equal(eIndicizzata(risposta("Submitted and indexed", undefined)), true);
  assert.equal(eIndicizzata({}), false);
});

test("④ il conto «N su M» torna e le pagine non lette non diventano indicizzate", () => {
  const esiti = [
    { url: "a", indicizzata: eIndicizzata(risposta("Submitted and indexed", "PASS")) },
    { url: "b", indicizzata: eIndicizzata(risposta("Crawled - currently not indexed", "NEUTRAL")) },
    { url: "c", indicizzata: null },
  ];
  const c = contaPagineFaro(esiti);
  assert.equal(c.indicizzate, 1);
  assert.equal(c.totale, 3);
  assert.equal(c.testo, "pagine faro indicizzate: 1 su 3 (1 non lette)");
  assert.equal(contaPagineFaro([{ indicizzata: false }, { indicizzata: false }]).testo, "pagine faro indicizzate: 0 su 2");
  // tutte non lette: nessun numero inventato
  const cieca = contaPagineFaro([{ indicizzata: null }, { indicizzata: null }]);
  assert.equal(cieca.indicizzate, null);
  assert.match(cieca.testo, /non lette/);
});

test("⑤ pagine faro, stato complessivo e analytics vuote senza numeri inventati", () => {
  assert.deepEqual(pagineFaro("sc-domain:mycity-marketplace.com"), [
    "https://mycity-marketplace.com/", "https://mycity-marketplace.com/stores", `https://mycity-marketplace.com/store/${ID_PANE_QUOTIDIANO}`,
  ]);
  assert.equal(pagineFaro("https://www.esempio.it/")[1], "https://www.esempio.it/stores");
  assert.equal(statoComplessivo({ a: { ok: true }, b: { ok: true } }), "ok");
  assert.equal(statoComplessivo({ a: { ok: true }, b: { ok: false } }), "parziale");
  assert.equal(statoComplessivo({ a: { ok: false } }), "cieco");
  const vuoto = riassumiAnalytics({ totali: {}, ricerche: {}, pagine: null });
  assert.equal(vuoto.clic, 0);
  assert.equal(vuoto.posizione_media, null);
  assert.equal(vuoto.prime_pagine, null);
  assert.equal(riassumiAnalytics({}).clic, null);
});

// Finto Google: il token passa, ogni altra chiamata risponde come vuole `risposta(url)`. Nessuna rete.
function fintoGoogle(risposta) {
  const chiamate = [];
  const fetchFn = async (url, opts = {}) => {
    chiamate.push(String(url));
    if (url === TOKEN_URL) return { ok: true, status: 200, json: async () => ({ access_token: "token-finto" }), text: async () => "" };
    const { status, corpo } = risposta(String(url), opts);
    return { ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(corpo), json: async () => corpo };
  };
  return { fetchFn, chiamate };
}
const chiaveFinta = () => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return { client_email: "robot@progetto.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) };
};
const PROPRIETA = "sc-domain:mycity-marketplace.com";

test("⑥ token ok ma Google risponde 403 a tutto: pagine faro null, stato cieco, «non lette», proprietà codificata", async () => {
  const { fetchFn, chiamate } = fintoGoogle(() => ({ status: 403, corpo: { error: { message: "User does not have sufficient permission" } } }));
  const { parti, doc } = await leggiSearchConsole({ chiave: chiaveFinta(), siteUrl: PROPRIETA, fetchFn, oggi: new Date("2026-12-11T12:00:00Z") });
  assert.equal(doc.pagine_faro.length, 3);
  for (const p of doc.pagine_faro) assert.equal(p.indicizzata, null, `${p.url} doveva essere «non letta»`);
  assert.equal(statoComplessivo(parti), "cieco");
  const conto = contaPagineFaro(doc.pagine_faro);
  assert.equal(conto.indicizzate, null);
  assert.match(conto.testo, /non lette/);
  assert.equal(doc.ricerca.clic, null);
  assert.equal(doc.sitemap, null);
  const versoWebmasters = chiamate.filter((u) => u.includes("/webmasters/v3/sites/"));
  assert.ok(versoWebmasters.length >= 4, "deve chiedere analytics e sitemap");
  for (const u of versoWebmasters) assert.ok(u.includes("sc-domain%3Amycity-marketplace.com"), `proprietà non codificata in ${u}`);
});

test("⑦ risposta 200 vuota da urlInspection = non letta (null), non «letta e non indicizzata»", async () => {
  const { fetchFn } = fintoGoogle((url) =>
    url.includes("urlInspection") ? { status: 200, corpo: {} } : { status: 200, corpo: { rows: [] } });
  const { doc } = await leggiSearchConsole({ chiave: chiaveFinta(), siteUrl: PROPRIETA, fetchFn, soloFaro: true });
  for (const p of doc.pagine_faro) assert.equal(p.indicizzata, null);
  assert.match(contaPagineFaro(doc.pagine_faro).testo, /non lette/);
});
