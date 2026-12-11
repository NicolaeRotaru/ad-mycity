#!/usr/bin/env node
// sensore-search-console.mjs — il lettore di Google Search Console: quante volte Google ci mostra
// nei risultati e quanti clic arrivano, senza pagare. È il numero della SEO.
// 🟢 Sola lettura verso l'esterno: scope `webmasters.readonly`, nessuna scrittura da nessuna parte
// (né sul DB del marketplace, né nel vault). Stampa un JSON su stdout e basta.
//
// Perché esiste: la SEO oggi non ha un numero. Il senior seo legge i dati il lunedì, ma senza un
// lettore li deve incollare Nicola a mano. Questo script è pronto per il giorno in cui arriva la
// chiave di sola lettura; finché non c'è dice «non_configurato» e NON inventa nulla.
//
// La chiave: GSC_SERVICE_ACCOUNT_JSON = il JSON del service account Google (su una riga sola),
// oppure il PERCORSO del file .json. Il service account va aggiunto come utente (anche «limitato»)
// della proprietà in Search Console, altrimenti Google risponde 403.
// Proprietà: sc-domain:mycity-marketplace.com (cambiabile con GSC_PROPRIETA, per prove).
//
// Uso:
//   node cervello/sensore-search-console.mjs        -> JSON su stdout, una riga umana su stderr
//
// Exit: 0 = ok oppure non_configurato (una chiave che manca NON è un errore) · 1 = chiave presente
// ma lettura fallita (chiave rotta, permesso negato, rete).
//
// Non è collegato al giro: collegarlo è una modifica della macchina, 🟡, con la firma di Nicola.

import { createSign } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

export const ENV_CHIAVE = "GSC_SERVICE_ACCOUNT_JSON";
export const PROPRIETA_DEFAULT = "sc-domain:mycity-marketplace.com";
export const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URI_DEFAULT = "https://oauth2.googleapis.com/token";
const API = "https://searchconsole.googleapis.com/webmasters/v3/sites";
const GIORNI = 7;
// I dati «final» di Search Console arrivano con 2-3 giorni di ritardo: la finestra finisce 3 giorni
// fa, così la stessa lettura rifatta domani dà gli stessi numeri (riproducibile, niente dati provvisori).
const RITARDO_GIORNI = 3;
const RIGHE_MAX = 1000;
const TIMEOUT_MS = 20000;

/** Ora di Piacenza, formato AAAA-MM-GG HH:MM (regola dell'orario). */
function oraPiacenza(d = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false,
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

/** Valori ancora segnaposto (come in verifica-sensori.mjs) → non_configurato, non errore. */
function eSegnaposto(v) {
  return /changeme|placeholder|example\.com|<[^>]+>|\bxxx+\b|^\[.*\]$/i.test(v);
}

/**
 * Legge la chiave dall'ambiente. PURA rispetto alla rete: non chiama Google.
 * @returns {{configurato:false, motivo:string} | {configurato:true, credenziali?:object, errore?:string}}
 */
export function leggiChiave(env = process.env) {
  const grezzo = (env[ENV_CHIAVE] ?? "").trim();
  if (!grezzo || eSegnaposto(grezzo)) {
    return { configurato: false, motivo: `${ENV_CHIAVE} assente o segnaposto` };
  }
  let testo = grezzo;
  if (!grezzo.startsWith("{")) {
    if (!existsSync(grezzo)) {
      return { configurato: true, errore: `${ENV_CHIAVE} non è un JSON e non è un file che esiste` };
    }
    testo = readFileSync(grezzo, "utf8");
  }
  let cred;
  try {
    cred = JSON.parse(testo);
  } catch {
    // Mai ristampare il contenuto: dentro c'è una chiave privata.
    return { configurato: true, errore: `${ENV_CHIAVE} non è un JSON leggibile` };
  }
  if (!cred?.client_email || !cred?.private_key) {
    return { configurato: true, errore: `${ENV_CHIAVE}: mancano client_email o private_key (serve la chiave di un service account)` };
  }
  return { configurato: true, credenziali: cred };
}

const b64url = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");

/** JWT RS256 firmato con crypto di Node, per lo scambio service account → token (sola lettura). */
export function costruisciJwt(cred, adessoSec = Math.floor(Date.now() / 1000)) {
  const header = { alg: "RS256", typ: "JWT", ...(cred.private_key_id ? { kid: cred.private_key_id } : {}) };
  const claims = {
    iss: cred.client_email,
    scope: SCOPE,
    aud: cred.token_uri || TOKEN_URI_DEFAULT,
    iat: adessoSec,
    exp: adessoSec + 3600,
  };
  const daFirmare = `${b64url(header)}.${b64url(claims)}`;
  const firma = createSign("RSA-SHA256").update(daFirmare).sign(cred.private_key).toString("base64url");
  return `${daFirmare}.${firma}`;
}

/**
 * Finestra di 7 giorni nel fuso del Pacifico: Search Console data i suoi giorni in PT, non a Piacenza.
 * PURA: le si passa l'istante.
 */
export function finestra(adesso = new Date()) {
  const giornoPT = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(d);
  const meno = (giorni) => new Date(adesso.getTime() - giorni * 86400000);
  return {
    inizio: giornoPT(meno(RITARDO_GIORNI + GIORNI - 1)),
    fine: giornoPT(meno(RITARDO_GIORNI)),
    giorni: GIORNI,
    fuso: "America/Los_Angeles (PT): è il fuso in cui Google conta i giorni",
    dati: "final",
  };
}

async function chiama(url, opzioni) {
  const r = await fetch(url, { ...opzioni, signal: AbortSignal.timeout(TIMEOUT_MS) });
  const testo = await r.text();
  if (!r.ok) {
    // Il corpo d'errore di Google non contiene segreti, ma lo taglio: basta il motivo.
    throw new Error(`HTTP ${r.status} da ${new URL(url).host}: ${testo.replace(/\s+/g, " ").slice(0, 200)}`);
  }
  return JSON.parse(testo);
}

async function prendiToken(cred) {
  const corpo = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: costruisciJwt(cred),
  });
  const j = await chiama(cred.token_uri || TOKEN_URI_DEFAULT, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: corpo,
  });
  if (!j.access_token) throw new Error("Google non ha restituito un token");
  return j.access_token;
}

const riga = (r, chiave) => ({
  ...(chiave ? { [chiave]: r.keys?.[0] ?? null } : {}),
  clic: r.clicks ?? 0,
  impressioni: r.impressions ?? 0,
  ctr: r.ctr ?? null,
  posizione_media: r.position ?? null,
});

async function interroga(token, proprieta, fin, dimensioni) {
  const url = `${API}/${encodeURIComponent(proprieta)}/searchAnalytics/query`;
  const j = await chiama(url, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      startDate: fin.inizio, endDate: fin.fine, dimensions: dimensioni,
      rowLimit: RIGHE_MAX, dataState: fin.dati,
    }),
  });
  return j.rows ?? [];
}

/** Legge i numeri da Google. Chiamata SOLO se la chiave c'è. */
export async function leggiSearchConsole(cred, proprieta = PROPRIETA_DEFAULT, adesso = new Date()) {
  const fin = finestra(adesso);
  const token = await prendiToken(cred);
  const [tot, pagine, ricerche] = await Promise.all([
    interroga(token, proprieta, fin, []),
    interroga(token, proprieta, fin, ["page"]),
    interroga(token, proprieta, fin, ["query"]),
  ]);
  const note = [
    "per_ricerca NON somma ai totali: Google nasconde le ricerche rare per privacy.",
    "posizione_media: 1 = primo risultato; più è bassa, meglio è.",
  ];
  if (tot.length === 0) note.push("Nessuna riga: risposta valida, Google non ci ha mostrato in questa finestra (zero vero, non cecità).");
  if (pagine.length === RIGHE_MAX || ricerche.length === RIGHE_MAX) note.push(`Elenco tagliato a ${RIGHE_MAX} righe.`);
  return {
    finestra: fin,
    totali: tot[0] ? riga(tot[0]) : { clic: 0, impressioni: 0, ctr: null, posizione_media: null },
    per_pagina: pagine.map((r) => riga(r, "pagina")),
    per_ricerca: ricerche.map((r) => riga(r, "ricerca")),
    note,
  };
}

async function main() {
  // Come gli altri sensori: lanciato a mano, prende le chiavi da cervello/vps/.env (se c'è).
  // Le variabili già nell'ambiente vincono, quindi `GSC_SERVICE_ACCOUNT_JSON= node …` resta spento.
  await import("./git-github.mjs").catch((e) => {
    // Senza il caricatore delle chiavi si va avanti con l'ambiente: lo si dice, non lo si ingoia.
    console.error(`⚠️  chiavi di cervello/vps/.env non caricate: ${e?.message || e}`);
  });
  const proprieta = (process.env.GSC_PROPRIETA || "").trim() || PROPRIETA_DEFAULT;
  const base = { sensore: "search-console", quando: oraPiacenza(), proprieta };
  const chiave = leggiChiave();

  if (!chiave.configurato) {
    const out = {
      ...base,
      stato: "non_configurato",
      motivo: chiave.motivo,
      messaggio: "Search Console non è collegato: manca la chiave di sola lettura. Nessun numero letto, nessun numero inventato.",
    };
    console.log(JSON.stringify(out, null, 2));
    console.error(`ℹ️  ${out.messaggio} (${ENV_CHIAVE})`);
    process.exit(0);
  }
  if (chiave.errore) {
    console.log(JSON.stringify({ ...base, stato: "errore", motivo: chiave.errore }, null, 2));
    console.error(`❌ ${chiave.errore}`);
    process.exit(1);
  }
  const dati = await leggiSearchConsole(chiave.credenziali, proprieta);
  console.log(JSON.stringify({ ...base, stato: "ok", ...dati }, null, 2));
  console.error(`✅ Search Console ${dati.finestra.inizio} → ${dati.finestra.fine}: ${dati.totali.clic} clic su ${dati.totali.impressioni} impressioni`);
  process.exit(0);
}

// Import-safe: un test può importare le funzioni pure senza far partire una lettura di rete.
if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => {
  const motivo = String(e?.message || e).slice(0, 300);
  console.log(JSON.stringify({ sensore: "search-console", quando: oraPiacenza(), stato: "errore", motivo }, null, 2));
  console.error(`❌ sensore-search-console: ${motivo}`);
  process.exit(1);
});
