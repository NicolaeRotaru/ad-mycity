#!/usr/bin/env node
// sensore-search-console.mjs — la macchina legge i numeri di Google Search Console del sito.
// Sola lettura verso Google (scope webmasters.readonly). NON scrive sul DB marketplace, non tocca il sito:
// scrive solo MyCity-Vault/90-Memoria-AI/auto-coscienza/search-console.json.
//
// Perché esiste (t-9f887a, 11/12/2026): senza Search Console la SEO lavora alla cieca. La ricerca web di
// una sessione NON è Google: dire «Google non ci trova» si può solo con questi numeri.
//
// Chiede tre cose:
//   (a) searchAnalytics.query, ultimi 28 giorni: clic, impressioni, posizione media, prime 10 ricerche, prime 10 pagine
//   (b) sitemaps.list: URL inviati e indicizzati per sitemap
//   (c) urlInspection.index.inspect sulle «pagine faro»: home, /stores, la pagina di Pane Quotidiano
//
// Credenziali (env, anche da cervello/vps/.env che git-github.mjs carica):
//   GSC_SERVICE_ACCOUNT_JSON  il JSON della chiave dell'account di servizio, OPPURE il percorso al file .json
//   GSC_SITE_URL              la proprietà: «sc-domain:mycity-marketplace.com» oppure «https://…/» con la barra finale
//
// Uso:
//   node cervello/sensore-search-console.mjs                 -> report leggibile
//   node cervello/sensore-search-console.mjs --json          -> documento JSON (per giro.sh)
//   node cervello/sensore-search-console.mjs --pagine-faro   -> solo il controllo delle pagine faro (salta a e b)
//
// Stati: ok · parziale (qualche richiesta fallita: i numeri letti restano, gli altri sono null) ·
//        cieco (chiavi presenti ma Google non risponde / chiave illeggibile) · non_configurato (chiavi assenti).
// Exit: sempre 0 — un sensore che misura non è un cancello. Mai numeri inventati: ciò che non è letto è null.

import { createSign } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const AD_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_PATH = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza/search-console.json");

export const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
export const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API_WEBMASTERS = "https://www.googleapis.com/webmasters/v3/sites";
const API_INSPECT = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";

// Pane Quotidiano: unico negozio reale e approvato (id dal DB marketplace, pagina /store/<id> da app/sitemap.ts:139).
export const ID_PANE_QUOTIDIANO = "c0b240c0-2a86-4218-9d0f-5154f08ff929";

// ─────────────────────────────────────────────────────────────────────────────
// Funzioni PURE (provate in cervello/test/sensore-search-console.test.mjs, senza rete)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Legge le credenziali dall'ambiente. Non lancia mai: dice cosa manca in parole semplici.
 * @returns {{stato: "pronto"|"non_configurato"|"cieco", motivo: string, chiave?: {client_email: string, private_key: string}, siteUrl?: string}}
 */
export function leggiCredenziali(env = process.env, leggiFile = (p) => readFileSync(p, "utf8")) {
  const grezzo = String(env.GSC_SERVICE_ACCOUNT_JSON || "").trim();
  const siteUrl = String(env.GSC_SITE_URL || "").trim();
  const mancano = [];
  if (!grezzo) mancano.push("la chiave dell'account di servizio Google (GSC_SERVICE_ACCOUNT_JSON)");
  if (!siteUrl) mancano.push("l'indirizzo della proprietà in Search Console (GSC_SITE_URL)");
  if (mancano.length) {
    return {
      stato: "non_configurato",
      motivo: `Manca ${mancano.join(" e ")}: la macchina non può leggere Search Console. Passi per collegarla: consegne/seo/2026-12-11-search-console-sensore.md`,
    };
  }
  let testo = grezzo;
  if (!grezzo.startsWith("{")) {
    try {
      testo = leggiFile(grezzo);
    } catch (e) {
      return { stato: "cieco", motivo: `GSC_SERVICE_ACCOUNT_JSON indica un file che non riesco a leggere (${e?.code || e?.message || e})` };
    }
  }
  let chiave;
  try {
    chiave = JSON.parse(testo);
  } catch {
    return { stato: "cieco", motivo: "GSC_SERVICE_ACCOUNT_JSON non è un JSON valido: va incollato il file della chiave così com'è" };
  }
  if (!chiave?.client_email || !chiave?.private_key) {
    return { stato: "cieco", motivo: "la chiave non contiene client_email e private_key: non è una chiave di account di servizio" };
  }
  if (!/^sc-domain:[^/\s]+$/.test(siteUrl) && !/^https?:\/\/.+\/$/.test(siteUrl)) {
    return { stato: "cieco", motivo: `GSC_SITE_URL «${siteUrl}» non ha la forma giusta: «sc-domain:dominio» oppure «https://dominio/» con la barra finale` };
  }
  return { stato: "pronto", motivo: "", chiave: { client_email: chiave.client_email, private_key: chiave.private_key }, siteUrl };
}

const b64url = (x) => Buffer.from(x).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

/** JWT RS256 per lo scambio OAuth dell'account di servizio (RFC 7523). Niente dipendenze: node:crypto. */
export function costruisciJwt({ client_email, private_key }, { scope = SCOPE, adessoSec = Math.floor(Date.now() / 1000) } = {}) {
  const header = { alg: "RS256", typ: "JWT" };
  const claims = { iss: client_email, scope, aud: TOKEN_URL, iat: adessoSec, exp: adessoSec + 3600 };
  const corpo = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
  const firma = createSign("RSA-SHA256").update(corpo).end().sign(private_key);
  return `${corpo}.${b64url(firma)}`;
}

/** La base pubblica del sito, dalla proprietà: «sc-domain:x» → https://x ; «https://x/» → https://x */
export function baseDaProprieta(siteUrl) {
  const s = String(siteUrl || "").trim();
  if (s.startsWith("sc-domain:")) return `https://${s.slice("sc-domain:".length)}`;
  return s.replace(/\/+$/, "");
}

/** Le pagine faro: la home, l'elenco negozi, la pagina del negozio faro. */
export function pagineFaro(siteUrl) {
  const base = baseDaProprieta(siteUrl);
  return [`${base}/`, `${base}/stores`, `${base}/store/${ID_PANE_QUOTIDIANO}`];
}

/**
 * Una risposta di urlInspection dice «indicizzata»? Il verdetto PASS è la fonte; senza verdetto si guarda
 * coverageState, che però contiene «indexed» anche in «Crawled - currently not indexed»: va escluso.
 */
export function eIndicizzata(risposta) {
  const r = risposta?.inspectionResult?.indexStatusResult;
  if (!r) return false;
  if (r.verdict) return r.verdict === "PASS";
  const c = String(r.coverageState || "");
  return /indexed/i.test(c) && !/not indexed/i.test(c);
}

/**
 * Il numero chiave. esiti: [{url, indicizzata: true|false|null}] — null = non letta (errore Google).
 * Le non lette NON contano come indicizzate e sono dichiarate: mai un numero più bello del vero.
 */
export function contaPagineFaro(esiti = []) {
  const totale = esiti.length;
  const lette = esiti.filter((e) => e.indicizzata === true || e.indicizzata === false).length;
  const indicizzate = esiti.filter((e) => e.indicizzata === true).length;
  const nonLette = totale - lette;
  let testo;
  if (totale === 0) testo = "pagine faro indicizzate: nessuna pagina da controllare";
  else if (lette === 0) testo = `pagine faro indicizzate: non lette (0 su ${totale} controllate)`;
  else testo = `pagine faro indicizzate: ${indicizzate} su ${totale}${nonLette ? ` (${nonLette} non lette)` : ""}`;
  return { indicizzate: lette === 0 ? null : indicizzate, totale, non_lette: nonLette, testo };
}

/** Totali + righe di searchAnalytics in forma leggibile. Pura. */
export function riassumiAnalytics({ totali, ricerche, pagine } = {}) {
  const t = totali?.rows?.[0] || null;
  const riga = (r) => ({
    chiave: r.keys?.[0] ?? null,
    clic: r.clicks ?? 0,
    impressioni: r.impressions ?? 0,
    posizione_media: r.position != null ? Math.round(r.position * 10) / 10 : null,
  });
  return {
    // Nessuna riga = Google non ha dati nel periodo: zero clic veri, posizione non definita (non inventata).
    clic: t ? t.clicks : totali ? 0 : null,
    impressioni: t ? t.impressions : totali ? 0 : null,
    posizione_media: t?.position != null ? Math.round(t.position * 10) / 10 : null,
    prime_ricerche: ricerche ? (ricerche.rows || []).slice(0, 10).map(riga) : null,
    prime_pagine: pagine ? (pagine.rows || []).slice(0, 10).map(riga) : null,
  };
}

/** sitemaps.list → inviate e indicizzate. Pura. */
export function riassumiSitemap(risposta) {
  const elenco = (risposta?.sitemap || []).map((s) => {
    const somma = (campo) => (s.contents || []).reduce((n, c) => n + Number(c[campo] || 0), 0);
    return { path: s.path, ultimo_invio: s.lastSubmitted ?? null, in_attesa: Boolean(s.isPending), errori: Number(s.errors || 0), avvisi: Number(s.warnings || 0), inviate: somma("submitted"), indicizzate: somma("indexed") };
  });
  return {
    sitemap: elenco,
    inviate: elenco.reduce((n, s) => n + s.inviate, 0),
    // Google ha deprecato contents.indexed: spesso torna 0. Il dato vero per pagina è urlInspection.
    indicizzate: elenco.reduce((n, s) => n + s.indicizzate, 0),
  };
}

/** Stato complessivo dalle parti lette. Pura. */
export function statoComplessivo(parti) {
  const v = Object.values(parti);
  if (v.length === 0) return "cieco";
  if (v.every((p) => p.ok)) return "ok";
  if (v.some((p) => p.ok)) return "parziale";
  return "cieco";
}

/** Le date dei 28 giorni: da ieri all'indietro (i dati di oggi in Search Console non ci sono ancora). */
export function finestra28Giorni(oggi = new Date()) {
  const g = (d) => d.toISOString().slice(0, 10);
  const fine = new Date(Date.UTC(oggi.getUTCFullYear(), oggi.getUTCMonth(), oggi.getUTCDate() - 1));
  const inizio = new Date(fine.getTime() - 27 * 86400000);
  return { startDate: g(inizio), endDate: g(fine) };
}

// ─────────────────────────────────────────────────────────────────────────────
// Rete (solo lettura)
// ─────────────────────────────────────────────────────────────────────────────

async function chiamaGoogle(url, { token, metodo = "GET", corpo, fetchFn = fetch } = {}) {
  const r = await fetchFn(url, {
    method: metodo,
    headers: { authorization: `Bearer ${token}`, ...(corpo ? { "content-type": "application/json" } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const testo = await r.text();
  let dati = null;
  try { dati = JSON.parse(testo); } catch { /* resta null */ }
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${dati?.error?.message || testo.slice(0, 200)}`);
  return dati;
}

export async function prendiToken(chiave, fetchFn = fetch) {
  const assertion = costruisciJwt(chiave);
  const r = await fetchFn(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }).toString(),
    signal: AbortSignal.timeout(20000),
  });
  const dati = await r.json().catch(() => ({}));
  if (!r.ok || !dati.access_token) throw new Error(`token rifiutato da Google (HTTP ${r.status}: ${dati.error_description || dati.error || "senza motivo"})`);
  return dati.access_token;
}

const tenta = async (fn) => {
  try { return { ok: true, dati: await fn() }; } catch (e) { return { ok: false, errore: String(e?.message || e).slice(0, 300) }; }
};

export async function leggiSearchConsole({ chiave, siteUrl, soloFaro = false, fetchFn = fetch, oggi = new Date() }) {
  const token = await prendiToken(chiave, fetchFn);
  const site = encodeURIComponent(siteUrl);
  const parti = {};
  const doc = {};

  if (!soloFaro) {
    const periodo = finestra28Giorni(oggi);
    const q = (extra) => chiamaGoogle(`${API_WEBMASTERS}/${site}/searchAnalytics/query`, { token, metodo: "POST", corpo: { ...periodo, ...extra }, fetchFn });
    const totali = await tenta(() => q({}));
    const ricerche = await tenta(() => q({ dimensions: ["query"], rowLimit: 10 }));
    const pagine = await tenta(() => q({ dimensions: ["page"], rowLimit: 10 }));
    parti.search_analytics = { ok: totali.ok && ricerche.ok && pagine.ok, errore: [totali, ricerche, pagine].map((x) => x.errore).filter(Boolean).join(" · ") || null };
    doc.periodo = periodo;
    doc.ricerca = riassumiAnalytics({ totali: totali.ok ? totali.dati : null, ricerche: ricerche.ok ? ricerche.dati : null, pagine: pagine.ok ? pagine.dati : null });

    const sm = await tenta(() => chiamaGoogle(`${API_WEBMASTERS}/${site}/sitemaps`, { token, fetchFn }));
    parti.sitemaps = { ok: sm.ok, errore: sm.errore || null };
    doc.sitemap = sm.ok ? riassumiSitemap(sm.dati) : null;
  }

  const esiti = [];
  for (const url of pagineFaro(siteUrl)) {
    const r = await tenta(() => chiamaGoogle(API_INSPECT, { token, metodo: "POST", corpo: { inspectionUrl: url, siteUrl, languageCode: "it-IT" }, fetchFn }));
    // Una risposta 200 vuota o senza inspectionResult NON è «letta, non indicizzata»: è «non letta».
    if (r.ok && !r.dati?.inspectionResult) Object.assign(r, { ok: false, errore: "risposta di Google senza inspectionResult" });
    const s = r.ok ? r.dati.inspectionResult.indexStatusResult || {} : {};
    esiti.push({
      url,
      indicizzata: r.ok ? eIndicizzata(r.dati) : null,
      verdetto: s.verdict ?? null,
      copertura: s.coverageState ?? null,
      ultima_scansione: s.lastCrawlTime ?? null,
      errore: r.errore || null,
    });
  }
  parti.pagine_faro = { ok: esiti.every((e) => e.indicizzata !== null), errore: esiti.map((e) => e.errore).filter(Boolean).join(" · ") || null };
  doc.pagine_faro = esiti;
  return { parti, doc };
}

// ─────────────────────────────────────────────────────────────────────────────
// main
// ─────────────────────────────────────────────────────────────────────────────

async function main() {
  const argv = process.argv.slice(2);
  const JSON_MODE = argv.includes("--json");
  const SOLO_FARO = argv.includes("--pagine-faro");

  // git-github.mjs, caricato, porta nel processo le chiavi di cervello/vps/.env (vedi sensore-cassa.mjs, AR-962).
  const { nowPiacenza, stampSegnale } = await import("./git-github.mjs");
  const { scriviStatoSensore } = await import("./stato-sensori.mjs");
  const quando = nowPiacenza();

  const cred = leggiCredenziali(process.env);
  let doc = { sensore: "search-console", letto_il: quando, proprieta: process.env.GSC_SITE_URL || null };
  let stato;
  let motivo = cred.motivo;
  let copertura = 0;

  if (cred.stato !== "pronto") {
    stato = cred.stato;
    const faro = process.env.GSC_SITE_URL ? pagineFaro(process.env.GSC_SITE_URL) : pagineFaro("sc-domain:mycity-marketplace.com");
    doc = { ...doc, stato, motivo, numero_chiave: "pagine faro indicizzate: non lette", pagine_faro_previste: faro };
  } else {
    try {
      const { parti, doc: letto } = await leggiSearchConsole({ chiave: cred.chiave, siteUrl: cred.siteUrl, soloFaro: SOLO_FARO });
      stato = statoComplessivo(parti);
      const conto = contaPagineFaro(letto.pagine_faro);
      motivo = Object.entries(parti).filter(([, p]) => !p.ok).map(([n, p]) => `${n}: ${p.errore}`).join(" | ");
      copertura = Object.values(parti).filter((p) => p.ok).length + (letto.pagine_faro || []).filter((e) => e.indicizzata !== null).length;
      doc = { ...doc, stato, motivo: motivo || null, numero_chiave: conto.testo, pagine_faro_conto: conto, parti, ...letto };
    } catch (e) {
      stato = "cieco";
      motivo = `Google non ha risposto: ${String(e?.message || e).slice(0, 300)}`;
      doc = { ...doc, stato, motivo, numero_chiave: "pagine faro indicizzate: non lette" };
    }
  }

  // Un file che non c'è non ha uno stato vero da preservare: in quel caso anche «non_configurato» si scrive.
  const esito = scriviStatoSensore(OUT_PATH, doc, {
    ambienteConfigurato: cred.stato !== "non_configurato" || !existsSync(OUT_PATH),
    motivo: "chiavi di Search Console assenti in questo ambiente",
    copertura,
    scrittoDa: "sensore-search-console.mjs",
  });

  if (esito.scritto && stato !== "non_configurato") {
    const livello = { ok: "ok", parziale: "warn", cieco: "warn" }[stato] || "warn";
    await stampSegnale("search-console", livello, `${doc.numero_chiave} (${stato}) · ${quando}`).catch(() => {});
  }

  if (JSON_MODE) {
    console.log(JSON.stringify(doc, null, 2));
  } else {
    // Prima e ultima riga portano il verdetto: nel giro `esito_righe` tiene la prima e la coda.
    console.log(`SENSORE SEARCH CONSOLE — ${quando} · stato ${stato}`);
    console.log(`Stato: ${stato}`);
    if (motivo) console.log(`Perché: ${motivo}`);
    console.log(doc.numero_chiave);
    if (doc.ricerca) console.log(`Ultimi 28 giorni (${doc.periodo.startDate} → ${doc.periodo.endDate}): clic ${doc.ricerca.clic ?? "—"} · impressioni ${doc.ricerca.impressioni ?? "—"} · posizione media ${doc.ricerca.posizione_media ?? "—"}`);
    if (doc.sitemap) console.log(`Sitemap: ${doc.sitemap.inviate} URL inviati · ${doc.sitemap.indicizzate} indicizzati secondo la sitemap (dato che Google non aggiorna più: vale l'ispezione per pagina)`);
    for (const p of doc.pagine_faro || []) console.log(`  ${p.indicizzata === true ? "indicizzata    " : p.indicizzata === false ? "NON indicizzata" : "non letta      "} ${p.url}  ${p.copertura || p.errore || ""}`);
    for (const u of doc.pagine_faro_previste || []) console.log(`  da controllare: ${u}`);
    console.log(`\n${esito.spiegazione}`);
    console.log(`Esito: ${stato} · ${doc.numero_chiave}${motivo ? ` · ${String(motivo).slice(0, 160)}` : ""}`);
  }
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => {
  console.error("ERRORE sensore-search-console:", e?.message || e);
  process.exit(0); // un sensore rotto non ferma il giro: l'errore è sul log
});
