// AR-103 — Cancello di CONSENSO PER-AZIONE (fail-closed) per le mani reali dell'AD.
//
// Problema (pre-mortem auto-radiografia): AZIONI_LIVE=1 è un UNICO switch globale. Appena
// Nicola lo mette a 1 per provare una chiave, OGNI chiamata di esegui-azione.mjs / marketplace.mjs
// in quell'ambiente invia DAVVERO — comprese quelle generate dall'AI in un giro o dal worker.
// Il cancello 🟢🟡🔴 era solo una CONVENZIONE (accoda→firma), non imposta dal codice.
//
// Difesa (firmata da Nicola, 🟡): prima di inviare in LIVE l'esecutore DEVE
//   1) ri-controllare la PAUSA dal Pannello (kill-switch), fail-closed;
//   2) rileggere AZIONI-IN-ATTESA.md e rifiutare se l'AZIONE_ID non esiste o non è APPROVATO;
//   3) verificare il destinatario contro una allowlist (tutto in DRY-RUN forzato finché non sbloccato).
// Così "LIVE" non significa più "tutto parte", ma "parte solo ciò che Nicola ha firmato riga per riga".
//
// Import puri (nessun effetto): usato da esegui-azione.mjs e marketplace.mjs.

import fs from "node:fs";
import { fileURLToPath } from "node:url";

// Sovrascrivibile SOLO per provare il cancello su una coda finta (stessa ragione di
// SENSORI_CECITA_FILE, AR-284: una coda illeggibile va DIMOSTRATA facendola accadere, e non si può
// farla accadere sul file vero). Non allarga i permessi di nessuno: l'autorità che apre il cancello
// resta la firma di Nicola registrata in Supabase, che da questo file non passa.
const CODA = process.env.AZIONI_CODA_FILE || fileURLToPath(new URL("../MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md", import.meta.url));
// AR-600 — sovrascrivibile solo per PROVARE il cancello su una allowlist finta: il ponte vero è
// spento, quindi senza questo non si potrebbe mai vedere cosa succede col ponte acceso — cioè
// proprio il caso che il difetto descrive. Non allarga niente: la lista vera resta questo file.
const ALLOWLIST = process.env.MANI_ALLOWLIST_FILE || fileURLToPath(new URL("./mani-allowlist.json", import.meta.url));
// AR-208 — il registro dei budget per reparto. Stessa ragione dell'override sulla coda: uno stop
// va DIMOSTRATO facendolo accadere, e non si può farlo accadere sul file vero.
const BUDGET = process.env.BUDGET_REPARTI_FILE || fileURLToPath(new URL("../MyCity-Vault/05-Soldi-Rischi/budget-reparti.json", import.meta.url));

// ─────────────────────────────────────────────────────────────────────────────
// AR-411 — L'IDENTITÀ DELLA CARD NON È PIÙ UNA COPIA A MANO.
//
// Qui c'era un «MIRROR 1:1» di pannello/src/lib/azioni-attesa.ts (idSezione + codiceAzione +
// parseHeading), tenuto uguale da un commento. E l'id nasceva dal TITOLO: bastava che la macchina
// ritoccasse un timbro e la card diventava un'altra, con la firma di Nicola appesa al vecchio id.
// Adesso le due metà importano lo stesso modulo: l'id che il Pannello usa per registrare la firma è,
// per costruzione, quello che l'esecutore cerca. `idSezione` resta esportato col suo nome di sempre
// (è l'impronta del titolo, che vale ancora per le card nate prima del ponte).
import {
  cartelliniDoppi,
  celleCard,
  codiceAzione,
  hashTitolo,
  idCard,
  identitaCambiate,
  identitaCondivise,
  parseHeading,
} from "../pannello/src/lib/identita-card.mjs";

import { repartoInStop } from "./tetto-budget.mjs";
// La foto delle identità è memoria: passa dalla penna condivisa, che rispetta la sola lettura e la
// sabbiera dei test (AR-639 — chi misura non sporca la memoria vera).
import { scriviJsonAtomico } from "./scrivi-json.mjs";

export { codiceAzione, idCard, cartelliniDoppi };
export const idSezione = hashTitolo;

// ─────────────────────────────────────────────────────────────────────────────
// Lettura + parsing della coda in blocchi ## / ###.
// AR-443 — «CODA VUOTA» E «CODA ILLEGGIBILE» NON SONO LA STESSA COSA.
//
// Prima qui c'era `catch { return "" }`: qualunque motivo per cui il file non si legge — non c'è,
// permessi, è una cartella, disco pieno — diventava una coda vuota. Da lì il cancello concludeva
// «AZIONE_ID non trovato in AZIONI-IN-ATTESA.md → invio bloccato». La DIREZIONE era giusta (niente
// parte, fail-closed), ma la MOTIVAZIONE era falsa: mandava chi indaga a cercare una card che magari
// c'è, invece che a guardare perché il file non si legge. Un cancello che sbaglia il motivo insegna
// a diffidare del motivo — e il giorno in cui il motivo è vero non lo crede più nessuno.
//
// Adesso: stringa = ho letto (anche se dentro non c'è niente) · null = NON ho potuto leggere.

/** @returns {{md: string|null, perche: string}} `md: null` = non letta, e `perche` dice perché. */
export function leggiCodaConMotivo() {
  try {
    return { md: fs.readFileSync(CODA, "utf8"), perche: "" };
  } catch (e) {
    return { md: null, perche: `${e.code || "errore"} su ${CODA}` };
  }
}

/** Il testo della coda, o `null` se non si è potuta leggere. */
export function leggiCoda() {
  return leggiCodaConMotivo().md;
}

/**
 * Perché questa azione non si trova — la decisione, pura, che prima era annegata nel cancello.
 *
 * Tre esiti e non due, come il contratto dei codici d'uscita (AR-322): l'ho trovata · l'ho cercata
 * e non c'è · non ho potuto cercarla. Il terzo è quello che mancava, ed è il solo in cui il posto
 * dove guardare non è la coda ma il file.
 *
 * @param {string|null} md il testo della coda, o `null` se illeggibile.
 * @param {string} azioneId
 * @param {string} perche il motivo tecnico dell'illeggibilità, da mostrare a chi indaga.
 * @returns {{blocco: object|null, leggibile: boolean, motivo: string}}
 */
export function cercaInCoda(md, azioneId, perche = "") {
  const id = String(azioneId || "").trim();
  if (md === null || md === undefined) {
    return {
      blocco: null,
      leggibile: false,
      motivo: `coda delle azioni NON leggibile (${perche || "motivo ignoto"}) → invio bloccato. Non sto dicendo che l'azione "${id}" non ci sia: sto dicendo che AZIONI-IN-ATTESA.md non si è potuto aprire — guarda il file, non la card.`,
    };
  }
  const blocco = trovaAzione(md, id);
  if (!blocco) {
    return { blocco: null, leggibile: true, motivo: `AZIONE_ID "${id}" non trovato in AZIONI-IN-ATTESA.md → invio bloccato` };
  }
  return { blocco, leggibile: true, motivo: "" };
}

export function blocchiCoda(md) {
  // Come il Pannello: quello che sta in un commento HTML è un esempio, non una card. Prima il Pannello
  // lo scartava e l'esecutore no — e un esempio commentato poteva essere «trovato» da un invio.
  const testo = String(md || "");
  const righe = testo.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  // AR-411: un numero che compare due volte non identifica niente. Si conta sul file intero, con la
  // stessa funzione del Pannello, così le due metà arrivano allo stesso id.
  const doppi = cartelliniDoppi(testo);
  const out = [];
  let cur = null;
  const chiudi = () => {
    if (!cur) return;
    const blocco = cur.heading + "\n" + cur.corpo.join("\n");
    const { data, reparto, titolo, cartellino } = parseHeading(cur.heading);
    const id = idCard({ data, reparto, titolo, cartellino }, doppi);
    // AR-208 — il reparto viaggia col blocco: serviva già per l'id, ma veniva buttato via subito
    // dopo. Senza, il cancello non può sapere DI CHI è l'azione, e uno stop per reparto non ha
    // niente su cui applicarsi.
    out.push({ heading: cur.heading, blocco, id, code: codiceAzione(id), cartellino, reparto });
    cur = null;
  };
  for (const r of righe) {
    if (/^#{2,3}\s+/.test(r)) {
      chiudi();
      cur = { heading: r, corpo: [] };
    } else if (cur) {
      cur.corpo.push(r);
    }
  }
  chiudi();

  // Le righe-tabella sono card del formato vecchio, e sono ancora VIVE nella coda (22 il 13/8):
  // senza questo pezzo «ok 20» non le trovava, e il numero mostrato dal Pannello non apriva
  // nessuna casella. La prima colonna è il numero, la quarta il titolo — stesse celle che legge
  // `parseTabella` nel Pannello.
  for (const r of righe) {
    const celle = celleCard(r);
    if (!celle) continue;
    const id = idCard({ data: celle[1], reparto: celle[2], titolo: celle[3], cartellino: celle[0] }, doppi);
    out.push({ heading: r, blocco: r, id, code: codiceAzione(id), cartellino: celle[0], reparto: String(celle[2] || "").replace(/^@/, "") });
  }
  return out;
}

// Normalizza un id/codice per il confronto: "#A42" | "a42" | " A42 " → "A42".
function normCode(s) {
  return String(s || "").trim().replace(/^#/, "").toUpperCase();
}

// Escape per costruire una regex letterale (fallback su id umani tipo "#38", "R2", "A18").
function escapeRe(s) {
  return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Trova il blocco dell'azione dato un AZIONE_ID. Si accettano SOLO identificatori stabili:
//  1) id stabile "S<hash>" identico;
//  2) codice casella "#A42" (identico a quello del Pannello);
//  3) il numero fisso della card ("41" / "#41"), confrontato col CAMPO cartellino parsato
//     dall'intestazione — mai cercato come testo dentro il titolo.
// Ritorna il blocco o null. Fail-closed: nessun match → null → invio bloccato.
//
// AR-271 — QUI C'ERA UN TERZO TENTATIVO, ED È STATO TOLTO.
// Il fallback cercava il numero come "parola intera" dentro il TITOLO del blocco. Sembra innocuo,
// ma il titolo contiene anche gli orari: provato sulla coda vera, l'id «40» agganciava un blocco del
// 26 giugno solo perché il titolo conteneva «23:40» — e quel blocco risultava già firmato. Cioè: una
// firma data per un'azione poteva autorizzarne un'altra, scelta da una coincidenza tipografica.
// Un identificatore che combacia per caso non è un identificatore. Il numero fisso di oggi NON è
// quel fallback che ritorna: è un campo dichiarato nell'intestazione («#41 — …»), parsato una volta
// e confrontato per uguaglianza esatta. Un «40» che vive dentro un orario del titolo non ha mai
// la forma `#40 — ` in testa all'intestazione, quindi non può combaciare per caso.
export function trovaAzione(md, azioneId) {
  const blocchi = blocchiCoda(md);
  const raw = String(azioneId || "").trim();
  if (!raw) return null;
  const nc = normCode(raw);
  const num = /^#?\d+$/.test(raw) ? raw.replace(/^#/, "") : "";

  for (const b of blocchi) {
    if (raw === b.id) return b;
    if (nc === normCode(b.code)) return b;
  }
  // AR-411 — il numero fisso apre UNA card sola. Se due card portano lo stesso numero, «ok 339» non
  // sa quale delle due Nicola intende: prima vinceva la prima trovata, cioè una firma poteva andare a
  // una card scelta dall'ordine del file. Ambiguo = non trovato = niente parte.
  if (num) {
    const conQuelNumero = blocchi.filter((b) => b.cartellino && b.cartellino === num);
    if (conQuelNumero.length === 1) return conQuelNumero[0];
  }
  return null;
}

// Un blocco è APPROVATO se porta un segnale ESPLICITO di firma di Nicola. Fail-closed:
// "in attesa di firma" da solo NON basta; serve un marcatore di approvazione.
//  a) token macchina  {approvato:...} / {ok:...} / {firmato:...}
//  b) parola APPROVATA/APPROVATO (word boundary → non matcha l'infinito "approvare")
//  c) riga-campo  Stato:/Approvazione:/Approvato da: che contiene "approvat"
//  d) checkbox spuntata  [x] 🟡/🔴
export function approvata(blocco) {
  const b = String(blocco || "");
  if (/\{\s*(?:approvat[oa]|ok|firmato)\s*[:#]/i.test(b)) return true;
  if (/\bAPPROVAT[AO]\b/.test(b)) return true;
  if (/^[\s>*\-]*\*{0,2}(?:stato|approvazione|approvato da)\*{0,2}\s*:.*approvat/im.test(b)) return true;
  if (/\[[xX]\]\s*[🔴🟡]/.test(b)) return true;
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-110 — LA FIRMA VIVE DOVE NICOLA LA METTE, E L'ESECUTORE LA LEGGE DA LÌ.
//
// Il difetto: quando Nicola preme «Approva» sul Pannello, la firma finisce in Supabase
// (impostazioni → azione:<id>). Il cancello qui sopra invece cercava un marcatore dentro
// AZIONI-IN-ATTESA.md, che NESSUNO scriveva. Risultato: o l'azione firmata degradava a DRY-RUN,
// o il worker — per farla funzionare — scriveva lui il marcatore nel file che poi il cancello
// verifica. Cioè: l'esecutore firmava se stesso. Due verità mai riconciliate.
//
// Il contratto, ora esplicito e in UNA sola direzione:
//   · chi firma:  il Pannello, e SOLO su un clic umano di Nicola;
//   · dove:       Supabase, chiave `azione:<id stabile>:firma`, valore "nicola AAAA-MM-GG HH:MM";
//   · chi legge:  l'esecutore (qui), che non può scriverla come prova di se stesso.
// L'autopilota del Pannello, che decide da solo sulle 🟢, scrive "auto …": esiste per lasciare
// traccia, ma NON vale come consenso — altrimenti bastava accendere l'autopilota per autorizzare
// un invio reale dalla CLI. Solo "nicola" apre il cancello.
//
// Fail-closed: memoria scollegata, rete giù, chiave assente o firma di chiunque altro → non
// firmata. Questa via si AGGIUNGE al marcatore nel file, non lo sostituisce.

const FIRMA_UMANA_RE = /^\s*nicola\b/i;

export async function firmaPannello(idAzione) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  const id = String(idAzione || "").trim();
  if (!id) return { firmata: false, motivo: "id azione mancante" };
  if (!url || !key) return { firmata: false, motivo: "memoria non collegata (SUPABASE_URL/KEY assenti)" };
  const chiave = `azione:${id}:firma`;
  try {
    const r = await fetch(
      `${url}/rest/v1/impostazioni?select=valore&chiave=eq.${encodeURIComponent(chiave)}&limit=1`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" }
    );
    if (!r.ok) return { firmata: false, motivo: `firma non verificabile (HTTP ${r.status})` };
    const j = await r.json();
    const valore = Array.isArray(j) && j[0] ? String(j[0].valore || "") : "";
    if (!valore) return { firmata: false, motivo: "nessuna firma dal Pannello" };
    if (!FIRMA_UMANA_RE.test(valore)) {
      return { firmata: false, motivo: `firma "${valore}" non è di Nicola (decisione automatica) → non vale come consenso` };
    }
    return { firmata: true, motivo: `firmata dal Pannello (${valore.trim()})` };
  } catch (e) {
    return { firmata: false, motivo: `firma non verificabile (${e.message})` };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PAUSA kill-switch dentro l'esecutore (non solo giro.sh) — FAIL-CLOSED come AR-100.
export async function pausaAttiva() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    return { bloccante: true, motivo: "PAUSA non verificabile (SUPABASE_URL/KEY assenti) → fail-closed" };
  }
  try {
    const r = await fetch(`${url}/rest/v1/impostazioni?select=valore&chiave=eq.pausa&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    if (!r.ok) return { bloccante: true, motivo: `PAUSA non verificabile (HTTP ${r.status}) → fail-closed` };
    const j = await r.json();
    const on = Array.isArray(j) && j[0] && String(j[0].valore) === "on";
    if (on) return { bloccante: true, motivo: "AD in PAUSA (kill-switch dal Pannello) → invio bloccato" };
    return { bloccante: false, motivo: "pausa off" };
  } catch (e) {
    return { bloccante: true, motivo: `PAUSA non verificabile (${e.message}) → fail-closed` };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-208 — LO STOP AL BUDGET ERA UN FOGLIETTO IN CODA, NON UN FRENO.
//
// `sentinella-budget.mjs` misurava benissimo e produceva… una PROPOSTA: accodava una card «STOP
// budget» nella stessa coda che genera le spese, e usciva con codice 1 che il giro ingoiava in un
// `|| true`. Cioè il guardrail economico esisteva come rapporto e non come freno: un reparto oltre
// il tetto poteva continuare a far approvare spese, e nulla si opponeva.
//
// Qui lo stop diventa uno STATO che il cancello di consenso consulta prima di lasciar partire
// qualunque cosa — anche firmata. È la (a) del fix, ed è la metà che rende vera l'altra: finché
// nessuno LEGGE il verdetto, misurarlo meglio non cambia niente.
//
// AR-741 — la regola (speso ≥ soglia × budget, e speso > 0) vive in `tetto-budget.mjs`, la stessa
// che usa la sentinella. Qui c'era una seconda copia, e già leggeva la soglia in un altro modo: con
// `"soglia_stop": 0` la sentinella diceva STOP e questo cancello lasciava partire la spesa.
export { repartoInStop };

function leggiBudget() {
  try {
    return JSON.parse(fs.readFileSync(BUDGET, "utf8"));
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Allowlist destinatari — tutto in DRY-RUN forzato finché Nicola non sblocca esplicitamente.
function leggiAllowlist() {
  try {
    return JSON.parse(fs.readFileSync(ALLOWLIST, "utf8"));
  } catch {
    return {};
  }
}

/** Un valore è in lista se ci sta scritto **per intero**: nessun jolly, nessun prefisso. */
export function inLista(arr, v) {
  return Array.isArray(arr) && arr.map((x) => String(x).toLowerCase().trim()).includes(String(v || "").toLowerCase().trim());
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-600 — L'INTERRUTTORE UNICO SUL CANALE PIÙ LARGO.
//
// Per email e notifiche l'autorizzazione è per-destinatario: ogni indirizzo va scritto uno a uno.
// Per il ponte n8n — che porta a WhatsApp, ai social e a Google, cioè al pubblico più ampio che
// questa macchina possa raggiungere — c'era un booleano solo. Con `"n8n": true` il controllo del
// destinatario rispondeva ok a **qualunque** numero o pagina finisse nel payload.
//
// Oggi il ponte è chiuso, quindi il rischio dormiva; ma il giorno della prima automazione
// WhatsApp l'unico modo di aprirla sarebbe stato aprire tutto. Un interruttore che si può solo
// alzare per intero non è una granularità «riga per riga»: è una promessa scritta.
//
// La cura ha la stessa forma dell'email: una LISTA. Il booleano resta come interruttore generale
// (spento = niente si muove), ma da solo non basta più — serve anche il destinatario in chiaro.
export function ammessoPonteN8n(al, dest) {
  const acceso = al?.n8n === true;
  const lista = al?.n8n_destinatari;
  if (!acceso) {
    return { ok: false, motivo: 'canale n8n non sbloccato — imposta mani-allowlist.json → "n8n": true' };
  }
  if (inLista(lista, dest)) return { ok: true };
  return {
    ok: false,
    motivo:
      `destinatario n8n "${dest || "(vuoto)"}" non autorizzato — aggiungilo per intero a ` +
      `mani-allowlist.json → "n8n_destinatari". Il ponte acceso NON autorizza da solo: ` +
      `WhatsApp, social e Google sono il canale più largo che abbiamo, e si apre un destinatario per volta.`,
  };
}

/**
 * I canali ancora governati da un interruttore unico, cioè da un `true` che apre tutto.
 * Non è decorazione: è il modo di far diventare un NUMERO la malattia curata qui sopra, così che
 * il prossimo canale largo non nasca di nuovo come booleano senza che nessuno se ne accorga.
 */
export function interruttoriUnici(al = {}) {
  const conLista = { n8n: "n8n_destinatari" };
  return Object.keys(al)
    .filter((k) => al[k] === true)
    .filter((k) => !(conLista[k] && Array.isArray(al[conLista[k]])));
}

export function destinatarioAmmesso(canale, dest) {
  const al = leggiAllowlist();
  const inList = inLista;
  switch (canale) {
    case "telegram":
      // Canale-proprietario: la chat è quella dell'env (solo Nicola). L'allarme all'owner non è
      // il pericolo del pre-mortem (email/notifica al CLIENTE sbagliato) → ammesso se configurato.
      return dest ? { ok: true } : { ok: false, motivo: "Telegram: TELEGRAM_CHAT_ID assente" };
    case "email":
      return inList(al.email, dest)
        ? { ok: true }
        : { ok: false, motivo: `email "${dest}" non in allowlist — aggiungila a mani-allowlist.json → "email"` };
    case "notifica":
      return inList(al.notifica_user, dest)
        ? { ok: true }
        : { ok: false, motivo: `utente "${dest}" non in allowlist — aggiungilo a mani-allowlist.json → "notifica_user"` };
    case "n8n":
      return ammessoPonteN8n(al, dest); // AR-600: acceso + destinatario in lista, non solo acceso
    case "github":
      return al.github === true
        ? { ok: true }
        : { ok: false, motivo: 'merge PR non sbloccato — imposta mani-allowlist.json → "github": true' };
    case "marketplace":
      return inList(al.marketplace_tables, dest)
        ? { ok: true }
        : { ok: false, motivo: `tabella "${dest}" non sbloccata — aggiungila a mani-allowlist.json → "marketplace_tables"` };
    default:
      return { ok: false, motivo: `canale "${canale}" sconosciuto → bloccato` };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Cancello unico usato dagli esecutori. Ritorna { live, motivo }.
//  live=true  → l'invio reale è autorizzato (pausa off + azione firmata + destinatario sbloccato).
//  live=false → NON inviare: degrada a DRY-RUN, stampando `motivo`.
/**
 * L'AZIONE_ID è utilizzabile? — cioè: l'invio è agganciato a una casella firmata?
 *
 * Estratta perché una prova possa ESEGUIRE questa domanda da sola. Dentro `consensoInvio` non si
 * riesce ad arrivarci senza credenziali: il primo cancello è la PAUSA, che è fail-closed, quindi in
 * una sessione senza chiavi la risposta è già «no» prima ancora di guardare la firma. Il caso che
 * credevamo provasse questa regola provava quella — e la mutazione che apre QUESTO cancello restava
 * verde. Misurato, non supposto (AR-840).
 *
 * I tre segnaposti (`non collegato`, `non impostato`, e qualsiasi cosa fra parentesi) sono quelli che
 * gli script scrivono quando un id non c'è: valgono come assenza, non come identificativo.
 */
export function azioneIdUsabile(azioneId) {
  const id = String(azioneId || "").trim();
  if (!id) return false;
  if (/non collegat|non impostat|^\(/.test(id)) return false;
  return true;
}

export async function consensoInvio({ azioneId, canale, destinatario }) {
  // 1) PAUSA (kill-switch) — fail-closed.
  const p = await pausaAttiva();
  if (p.bloccante) return { live: false, motivo: p.motivo };

  // 2) AZIONE_ID valido + APPROVATO in coda.
  const id = String(azioneId || "").trim();
  if (!azioneIdUsabile(azioneId)) {
    return { live: false, motivo: "nessun AZIONE_ID: l'invio non è agganciato a una casella firmata (AZIONE_ID mancante)" };
  }
  // AR-443: la ricerca torna TRE esiti, non due — trovata · cercata e assente · non cercabile.
  // Resta fail-closed in tutti e tre (niente parte), ma il motivo che arriva a chi legge è quello
  // vero: nel terzo caso il posto dove guardare è il file, non la card.
  const { md, perche } = leggiCodaConMotivo();
  const ricerca = cercaInCoda(md, id, perche);
  const blk = ricerca.blocco;
  if (!blk) {
    return { live: false, motivo: ricerca.motivo };
  }
  // AR-205 — LA FIRMA È UNA SOLA, E NON LA SCRIVE CHI ESEGUE.
  //
  // Prima qui c'erano DUE strade: il marcatore nel file OPPURE la firma del Pannello — e il file
  // veniva controllato per primo, quindi bastava che ci fosse per non guardare mai la firma vera.
  // Il problema è che il marcatore nel file lo scrive la macchina stessa: la parola «APPROVATA», una
  // riga «Stato: approvato», una casella «[x] 🟡» finiscono in AZIONI-IN-ATTESA.md durante il normale
  // lavoro dei senior. Misurato sulla coda reale: 7 blocchi già «APPROVATA» e 14 caselle spuntate.
  // Cioè chi esegue poteva scriversi da solo il permesso di eseguire.
  //
  // Ora l'autorità è una sola: la firma registrata dal Pannello quando NICOLA clicca (Supabase,
  // `azione:<id>:firma` = "nicola …"). L'autopilota scrive "auto …" e NON apre il cancello.
  // Il testo nel file resta documentazione leggibile, non un permesso — `approvata()` continua a
  // esistere e a riconoscerlo, ma il suo verdetto non autorizza più niente.
  //
  // Fail-closed: memoria scollegata, rete giù o chiave assente ⇒ non firmata ⇒ invio bloccato. È più
  // restrittivo di prima ed è voluto: un'azione che tocca il mondo reale non parte «nel dubbio».
  const f = await firmaPannello(blk.id);
  if (!f.firmata) {
    const nota = approvata(blk.blocco)
      ? ` (in coda c'è un marcatore di approvazione, ma dal 27/7 il testo nel file NON vale come firma: lo può scrivere la macchina stessa — serve il clic di Nicola sul Pannello)`
      : "";
    return {
      live: false,
      motivo: `azione "${id}" presente ma NON firmata da Nicola dal Pannello (${f.motivo})${nota} → invio bloccato`,
    };
  }
  const dove = `casella ${blk.code} ${f.motivo}`;

  // 3) AR-208 — STOP DI BUDGET DEL REPARTO. Sta DOPO la firma apposta: una firma non scavalca il
  //    tetto di spesa. Se il reparto ha bruciato il budget, l'azione non parte nemmeno approvata —
  //    è la differenza fra un rapporto e un freno.
  const stop = repartoInStop(leggiBudget(), blk.reparto);
  if (stop.stop) return { live: false, motivo: stop.motivo };

  // 4) Destinatario in allowlist (DRY-RUN forzato finché non sbloccato).
  const a = destinatarioAmmesso(canale, destinatario);
  if (!a.ok) return { live: false, motivo: a.motivo };

  return { live: true, motivo: `consenso OK (${dove}, destinatario sbloccato, pausa off)` };
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-411 (c) — IL GUARDIANO DELL'IDENTITÀ DELLE CARD.
//
// Il difetto non dava errori: una card che cambiava identità sembrava semplicemente una card nuova,
// e la vecchia firma restava appesa a un id che non esisteva più. Nessuno confrontava gli id di ieri
// con quelli di oggi. Questo pezzo lo fa: tiene una foto «numero della card → id» e a ogni giro
// guarda le card ancora in coda.
//   · una card col suo numero che ha cambiato id               → rosso (la firma si è staccata);
//   · due card diverse con lo stesso id                        → rosso (una firma ne aprirebbe due);
//   · lo stesso numero su due card                             → rosso (il numero non identifica più).
// Quando è rosso NON aggiorna la foto: resta rosso finché il titolo non torna com'era o qualcuno
// accetta il cambio con un motivo scritto (`--accetta <numero> --perche "…"`), che resta a verbale.
//
// Uso:  node cervello/consenso-azione.mjs identita            (exit 0 verde · 1 rosso · 2 cieco)
//       node cervello/consenso-azione.mjs identita --accetta 312 --perche "riscritta da Nicola il …"

const FOTO_IDENTITA =
  process.env.IDENTITA_CARD_FILE ||
  fileURLToPath(new URL("../MyCity-Vault/90-Memoria-AI/auto-coscienza/identita-card.json", import.meta.url));

/**
 * La verifica, pura: dal testo della coda e dalla foto precedente al verdetto.
 * @param {string} md la coda
 * @param {{carte?: Record<string,string>, accettate?: Record<string,{id:string}>}|null} foto
 */
export function verificaIdentita(md, foto) {
  const numerate = blocchiCoda(md).filter((b) => b.cartellino);
  const attuali = {};
  for (const b of numerate) attuali[b.cartellino] = b.id;
  const accettate = {};
  for (const [n, v] of Object.entries(foto?.accettate || {})) accettate[n] = v?.id;
  const adesso = numerate.map((b) => ({ cartellino: b.cartellino, id: b.id, titolo: parseHeading(b.heading).titolo }));
  const cambiate = foto?.carte ? identitaCambiate(foto.carte, adesso, accettate) : [];
  const condivise = identitaCondivise(adesso);
  const doppi = [...cartelliniDoppi(md)];
  return { numerate: numerate.length, attuali, cambiate, condivise, doppi, prima: !foto?.carte };
}

function oraPiacenza() {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const g = (t) => p.find((x) => x.type === t)?.value || "";
  return `${g("year")}-${g("month")}-${g("day")} ${g("hour") === "24" ? "00" : g("hour")}:${g("minute")}`;
}

function cliIdentita(argv) {
  const { md, perche } = leggiCodaConMotivo();
  if (md == null) {
    console.error(`⚪ CIECO — la coda non si legge (${perche}): non posso dire se una card ha cambiato identità.`);
    return 2;
  }
  let foto = null;
  try {
    foto = JSON.parse(fs.readFileSync(FOTO_IDENTITA, "utf8"));
  } catch (e) {
    if (e?.code !== "ENOENT") {
      console.error(`⚪ CIECO — la foto delle identità non si legge (${e?.code || e?.message}): non la riscrivo al buio.`);
      return 2;
    }
  }
  const i = argv.indexOf("--accetta");
  if (i >= 0) {
    const n = String(argv[i + 1] || "").replace(/^#/, "");
    const j = argv.indexOf("--perche");
    const motivo = j >= 0 ? String(argv[j + 1] || "").trim() : "";
    const v = verificaIdentita(md, foto);
    if (!n || !v.attuali[n] || motivo.length < 10) {
      console.error("❌ Serve il numero di una card in coda e un motivo vero: --accetta <numero> --perche \"…\" (almeno 10 caratteri).");
      return 2;
    }
    const nuova = { ...(foto || {}), carte: { ...(foto?.carte || {}), [n]: v.attuali[n] } };
    nuova.accettate = { ...(foto?.accettate || {}), [n]: { id: v.attuali[n], da: foto?.carte?.[n] || "", perche: motivo, quando: oraPiacenza() } };
    if (!scriviJsonAtomico(FOTO_IDENTITA, nuova)) {
      console.error(`⏭️  card #${n}: cambio NON registrato — la memoria è in sola lettura (o la scrittura è stata fermata).`);
      return 2;
    }
    console.log(`✅ card #${n}: nuova identità ${v.attuali[n]} accettata, con il motivo a verbale.`);
    return 0;
  }
  const v = verificaIdentita(md, foto);
  if (!v.numerate) {
    console.log("⚪ nessuna card numerata in coda: niente da confrontare (non è un verde).");
    return 0;
  }
  const rossi = [];
  for (const c of v.cambiate) rossi.push(`card #${c.cartellino} ha cambiato identità (${c.da} → ${c.a}): la firma o la decisione sotto il vecchio id non vale più per lei — «${c.titolo.slice(0, 70)}»`);
  for (const c of v.condivise) rossi.push(`l'identità ${c.id} è condivisa da ${c.quante} card diverse: una firma ne aprirebbe più d'una`);
  for (const n of v.doppi) rossi.push(`il numero #${n} compare su più card: il numero non identifica più una card sola`);
  if (rossi.length) {
    console.error(`❌ IDENTITÀ DELLE CARD — ${rossi.length} problemi:\n   · ${rossi.join("\n   · ")}`);
    console.error("   Rimedio: riporta il titolo com'era, oppure accetta il cambio con un motivo: node cervello/consenso-azione.mjs identita --accetta <numero> --perche \"…\"");
    return 1;
  }
  const carte = v.attuali;
  const uguale = foto?.carte && JSON.stringify(foto.carte) === JSON.stringify(carte);
  if (!uguale) {
    const accettate = Object.fromEntries(Object.entries(foto?.accettate || {}).filter(([n]) => n in carte));
    scriviJsonAtomico(FOTO_IDENTITA, { _cosa_e: "AR-411: numero della card → identità, per accorgersi quando una card in coda cambia id. La scrive cervello/consenso-azione.mjs identita.", aggiornata: oraPiacenza(), carte, accettate });
  }
  console.log(`${v.prima ? "⚪ prima foto" : "✅ identità stabili"}: ${v.numerate} card numerate in coda, nessuna ha cambiato id, nessun id condiviso.`);
  return 0;
}

const lanciatoDirettamente = (() => {
  try {
    return Boolean(process.argv[1]) && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();
if (lanciatoDirettamente && process.argv[2] === "identita") {
  process.exit(cliIdentita(process.argv.slice(3)));
}
