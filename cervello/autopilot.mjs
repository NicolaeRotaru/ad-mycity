// autopilot.mjs — SCHEDULER della "Marketing Autopilot" di MyCity.
//
// COSA FA:
//   (a) legge il calendario editoriale (cervello/calendario-editoriale.json);
//   (b) trova i contenuti "in scadenza" (data <= oggi e stato "programmato");
//   (c) per ognuno sceglie il publisher del canale e PREPARA l'azione di pubblicazione;
//   (d) la esegue (DRY-RUN di default), la LOGGA in creativi/output/autopilot-log.jsonl
//       e ACCODA le azioni 🔴 (es. email a clienti) in AZIONI-IN-ATTESA.md.
//
// SICUREZZA / IL CANCELLO 🟢🟡🔴 (vedi CLAUDE.md):
//   - DRY-RUN di default: niente parte. Per pubblicare DAVVERO serve AUTOPILOT_LIVE=1 + le chiavi del canale.
//   - il colore che decide NON e' quello auto-dichiarato nella voce (AR-109), ma il PEGGIORE fra
//     quello dichiarato e il colore MINIMO del canale, che il publisher deriva dal mondo reale:
//       🟢 verde  -> puo' partire da solo (chat dell'owner, email al solo EMAIL_TEST_TO);
//       🟡 giallo -> contenuto pubblico (Facebook/Instagram/Google): ACCODATO per la firma;
//       🔴 rosso  -> clienti reali/soldi, o canale sconosciuto: ACCODATO per la firma di Nicola.
//     Una voce non puo' abbassarsi il colore da sola: puo' solo peggiorarlo.
//   - anche il verde passa dal cancello di consenso (AR-103): PAUSA dal Pannello (fail-closed) +
//     destinatario in cervello/mani-allowlist.json. Se nega, l'invio degrada a DRY-RUN col motivo.
//   In dry-run TUTTO viene solo simulato e loggato, qualunque sia il colore.
//
// USO:
//   node cervello/autopilot.mjs                 -> stato + anteprima delle voci in scadenza (dry-run)
//   node cervello/autopilot.mjs giro            -> processa le voci in scadenza (dry-run salvo AUTOPILOT_LIVE=1)
//   node cervello/autopilot.mjs giro --tutto    -> processa TUTTE le voci programmate (ignora la data)
//   AUTOPILOT_LIVE=1 node cervello/autopilot.mjs giro   -> pubblica davvero le voci 🟢/🟡 con chiavi pronte
//
// Lo scheduler NON tocca mai mycity-live: agisce solo su canali esterni via i publisher.

import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync, renameSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { publisherPer, coloreMinimoPer, destinatarioPer, CANALI_DISPONIBILI } from "./publishers/index.mjs";
import { pausaAttiva, destinatarioAmmesso, consensoInvio } from "./consenso-azione.mjs";
import { conStorico, rigaDecisione, timbroMinuto } from "./traccia-decisione.mjs"; // AR-209
// Le guardie di ogni porta stanno in un posto solo (porte-pubbliche.mjs). Se l'elenco non si carica,
// nessuna voce passa dalla porta: fail-closed, un cancello che non si riesce a leggere non si apre.
let applicaGuardie = () => ({ ok: false, guardia: "elenco-porte", motivo: "l'elenco delle porte pubbliche non si carica: fail-closed" });
try {
  ({ applicaGuardie } = await import("./porte-pubbliche.mjs"));
} catch {
  console.error("‼️ elenco delle porte pubbliche non caricabile: le voci non passano");
}

const LIVE = process.env.AUTOPILOT_LIVE === "1";
const QUI = dirname(fileURLToPath(import.meta.url));
const ROOT = join(QUI, "..");
// I percorsi reali. Gli override AUTOPILOT_* esistono per UNA ragione: poter provare il cancello
// del semaforo end-to-end senza scrivere nel calendario e nella coda veri (cervello/test/
// autopilot-colore.test.mjs). Un freno che non si può provare è esattamente come sono nati AR-109
// e AR-074: scritti come commento, mai verificati. In produzione nessuno li imposta.
const CALENDARIO = process.env.AUTOPILOT_CALENDARIO || join(QUI, "calendario-editoriale.json");
const LOG_DIR = process.env.AUTOPILOT_LOG_DIR || join(ROOT, "creativi", "output");
const LOG_FILE = join(LOG_DIR, "autopilot-log.jsonl");
// AR-209 — il registro delle decisioni, l'unico posto dove un atto reale resta ricostruibile da
// terzi. L'override esiste per la stessa ragione degli altri: provare la traccia senza scrivere
// nella memoria vera. Un freno che non si può provare è un freno che nessuno ha mai visto scattare.
const DECISIONI = process.env.AUTOPILOT_DECISIONI || join(ROOT, "MyCity-Vault/90-Memoria-AI/DECISIONI.md");

// AR-209 — la traccia dell'atto: si scrive SOLO quando qualcosa è partito davvero. Una prova a
// secco non è un atto, e tracciarla riempirebbe la storia di cose non successe.
export function tracciaPubblicazione(voce, esito) {
  try {
    mkdirSync(dirname(DECISIONI), { recursive: true });
    appendFileSync(
      DECISIONI,
      rigaDecisione({
        chi: "AD/autopilot",
        cosa: `pubblicato "${voce.id}" sul canale ${voce.canale}`,
        azioneId: voce.azioneId || "",
        esito: esito || "inviato",
      })
    );
    return true;
  } catch (e) {
    console.log(`[avviso] traccia DECISIONI non scritta: ${e.message}`);
    return false;
  }
}
const CODA = process.env.AUTOPILOT_CODA || join(ROOT, "MyCity-Vault", "90-Memoria-AI", "AZIONI-IN-ATTESA.md");

const oggiISO = () => new Date().toISOString().slice(0, 10);

// ─────────────────────────────────────────────────────────────────────────────
// AR-109/AR-074 — IL COLORE NON SE LO DÀ PIÙ LA VOCE DA SOLA.
//
// Prima il cancello LIVE guardava solo `voce.colore`, un campo scritto dentro
// calendario-editoriale.json: chiunque (o l'AI stessa, generando il calendario) poteva marcare
// "verde" un'email a un cliente reale e vederla partire da sola. Il colore auto-dichiarato è una
// promessa, non un fatto verificabile.
// Ora il colore che conta è il PEGGIORE fra due: quello dichiarato dalla voce e quello MINIMO del
// canale, che il publisher deriva dal mondo reale (email a un indirizzo ≠ EMAIL_TEST_TO = 🔴,
// post pubblico = 🟡, chat dell'owner = 🟢). Alzare non si può auto-dichiarare via: si può solo
// peggiorare, mai migliorare. Un canale senza colore minimo dichiarato vale 🔴.

const SCALA = { "🟢": 0, "🟡": 1, "🔴": 2 };
const PAROLA_A_EMOJI = { verde: "🟢", giallo: "🟡", rosso: "🔴" };
const EMOJI_A_PAROLA = { "🟢": "verde", "🟡": "giallo", "🔴": "rosso" };

// Normalizza il colore di una voce ("verde" | "🟢" | "  Verde ") → emoji.
// Mancante o scritto male → 🔴: un colore che non si capisce non è un permesso (fail-closed, AR-073).
export function normalizzaColore(c) {
  const s = String(c ?? "").trim().toLowerCase();
  if (SCALA[s] !== undefined) return s;
  return PAROLA_A_EMOJI[s] || "🔴";
}

// Il peggiore (= più restrittivo) fra due colori.
export function coloreMax(a, b) {
  const na = normalizzaColore(a);
  const nb = normalizzaColore(b);
  return SCALA[na] >= SCALA[nb] ? na : nb;
}

// Colore EFFETTIVO di una voce = max(colore minimo del canale, colore dichiarato).
export function coloreEffettivo(voce = {}) {
  return coloreMax(coloreMinimoPer(voce.canale, voce), voce.colore);
}

// Cancello di invio prima di un LIVE reale (AR-109 + AR-103).
// Anche una voce 🟢 non parte "al buio": la PAUSA dal Pannello vale anche qui (fail-closed) e il
// destinatario deve stare nella allowlist. Se la voce cita una casella firmata in coda
// (campo `azioneId`), si passa dal cancello pieno di consenso-azione.mjs, lo stesso che usa
// esegui-azione.mjs. Ritorna { live, motivo }.
async function cancelloInvio(voce) {
  const dest = destinatarioPer(voce.canale, voce);

  // 1) PAUSA (kill-switch dal Pannello) — fail-closed, vale per ogni canale.
  const p = await pausaAttiva();
  if (p.bloccante) return { live: false, motivo: p.motivo };

  // 2) Voce agganciata a una casella firmata → cancello pieno AR-103 (firma + allowlist).
  if (voce.azioneId) {
    return consensoInvio({ azioneId: voce.azioneId, canale: voce.canale, destinatario: dest });
  }

  // 3) Nessuna casella firmata: può passare solo il verde-per-canale, e solo verso un
  //    destinatario esplicitamente sbloccato in mani-allowlist.json.
  const a = destinatarioAmmesso(voce.canale, dest);
  if (!a.ok) return { live: false, motivo: a.motivo };
  return { live: true, motivo: `consenso OK (canale 🟢, destinatario "${dest}" sbloccato, pausa off)` };
}

function caricaCalendario(percorso = CALENDARIO) {
  try {
    const dati = JSON.parse(readFileSync(percorso, "utf8"));
    return Array.isArray(dati.voci) ? dati.voci : [];
  } catch (e) {
    console.error(`Impossibile leggere il calendario (${percorso}): ${e.message}`);
    return [];
  }
}

// Una voce e' "in scadenza" se programmata e con data <= oggi.
function inScadenza(voce, tutto) {
  if (voce.stato !== "programmato") return false;
  if (tutto) return true;
  return voce.data <= oggiISO();
}

function logga(record) {
  mkdirSync(LOG_DIR, { recursive: true });
  appendFileSync(LOG_FILE, JSON.stringify({ ts: new Date().toISOString(), ...record }) + "\n");
}

// Accoda in AZIONI-IN-ATTESA.md un'azione pronta per la firma di Nicola. `motivo` dice perché non parte.
function accodaIn(coda, voce, motivo = "tocca clienti reali / canale a rischio consenso → serve firma di Nicola.") {
  const blocco =
    `\n## [AUTOPILOT] 🔴 Pubblicare "${voce.titolo || voce.id}" su ${voce.canale} (${voce.data})\n` +
    `- **Canale:** ${voce.canale}\n` +
    `- **Testo:** ${voce.testo}\n` +
    (voce.subject ? `- **Oggetto:** ${voce.subject}\n` : "") +
    (voce.mediaRef ? `- **Media:** ${voce.mediaRef}\n` : "") +
    `- **UTM:** ${JSON.stringify(voce.utm || {})}\n` +
    `- **Perche' 🔴:** ${motivo}\n` +
    `- **Come far partire:** \`AUTOPILOT_LIVE=1 node cervello/autopilot.mjs giro --tutto\` (con le chiavi del canale) oppure approva qui.\n`;
  try {
    if (!existsSync(coda)) {
      mkdirSync(dirname(coda), { recursive: true });
      writeFileSync(coda, "# ⏳ AZIONI IN ATTESA (firma di Nicola)\n");
    }
    appendFileSync(coda, blocco);
    return true;
  } catch (e) {
    console.warn(`(nota) non ho potuto scrivere in AZIONI-IN-ATTESA.md: ${e.message}`);
    return false;
  }
}

// Scrittura atomica: file temporaneo accanto + rename. Se il processo muore a metà resta il file
// vecchio intero, mai uno tagliato.
export function scriviAtomico(percorso, testo) {
  const tmp = `${percorso}.${process.pid}.tmp`;
  writeFileSync(tmp, testo);
  renameSync(tmp, percorso);
}

// L'impronta della VERSIONE di una voce: canale, colore (dichiarato ed effettivo) e tutto il testo
// che uscirebbe. Il marchio «accodata» vale solo per l'impronta con cui è stato scritto: se la voce
// cambia colore o testo (portata a verde, corretta dopo l'onestà) il marchio non vale più e la voce
// si ripassa da capo, invece di restare ferma per sempre fra le «già in coda».
export function improntaVoce(voce = {}) {
  const parti = [voce.canale, normalizzaColore(voce.colore), coloreEffettivo(voce), voce.titolo, voce.subject, voce.testo, voce.mediaRef];
  return createHash("sha256").update(JSON.stringify(parti.map((x) => x ?? null))).digest("hex").slice(0, 16);
}
export function accodataQuestaVersione(voce = {}) {
  return voce.accodata === true && voce.accodataPer === improntaVoce(voce);
}
function marcaAccodata(voce) {
  voce.accodata = true;
  voce.accodataIl = new Date().toISOString();
  voce.accodataPer = improntaVoce(voce);
}

// Salva SUBITO nel calendario lo stato delle voci date (pubblicata / accodata). Rilegge il file e
// aggiorna solo quelle per id, così non perde nient'altro. true = salvato.
export function salvaCalendario(voci, percorso = CALENDARIO) {
  try {
    const dati = JSON.parse(readFileSync(percorso, "utf8"));
    for (const v of dati.voci) {
      const agg = voci.find((x) => x.id === v.id);
      if (!agg) continue;
      for (const k of ["stato", "pubblicatoIl", "storico", "accodata", "accodataIl", "accodataPer"]) {
        if (agg[k] !== undefined) v[k] = agg[k];
      }
    }
    scriviAtomico(percorso, JSON.stringify(dati, null, 2));
    return true;
  } catch (e) {
    console.error(`‼️ calendario NON salvato (${percorso}): ${e.message}`);
    return false;
  }
}

// Lock di file all'avvio dello scheduler: due giri insieme pubblicherebbero due volte.
// Un lock lasciato da un processo morto (pid non più vivo) si riprende.
export function prendiLock(percorso) {
  const scrivi = () => writeFileSync(percorso, String(process.pid), { flag: "wx" });
  try {
    scrivi();
    return { ok: true };
  } catch (e) {
    if (e.code !== "EEXIST") return { ok: false, motivo: `lock non scrivibile: ${e.message}` };
  }
  const pid = Number(String(readFileSync(percorso, "utf8")).trim());
  let vivo = false;
  if (pid > 0) {
    try { process.kill(pid, 0); vivo = true; } catch (e) { vivo = e.code === "EPERM"; }
  }
  if (vivo) return { ok: false, motivo: `un altro giro è già in corso (pid ${pid}, lock ${percorso})` };
  try {
    unlinkSync(percorso);
    scrivi();
    return { ok: true };
  } catch (e) {
    return { ok: false, motivo: `lock non ripreso: ${e.message}` };
  }
}

export function rilasciaLock(percorso) {
  try { unlinkSync(percorso); } catch { /* già tolto */ }
}

// Il punto in cui l'autopilota esegue il publisher. Qui sta il controllo d'onestà (guardia della
// porta): se il testo viola, il publisher NON viene chiamato. Un'eccezione del publisher diventa
// l'esito «errore», non la morte del processo.
export async function eseguiPublisher(pub, voce, ctx) {
  const g = applicaGuardie("autopilot-publisher", voce);
  if (!g.ok) return { bloccata: true, guardia: g.guardia, motivo: g.motivo, stato: "bloccato-onesta" };
  try {
    return await pub(voce, ctx);
  } catch (e) {
    return { canale: voce.canale, stato: "errore", dettaglio: `il publisher ha lanciato: ${e?.message || e}` };
  }
}

function stato() {
  const voci = caricaCalendario();
  const scad = voci.filter((v) => inScadenza(v, false));
  console.log("🛰️  Marketing Autopilot — stato");
  console.log(`  modalita':         ${LIVE ? "LIVE (pubblica davvero le 🟢/🟡 con chiavi)" : "DRY-RUN (non pubblica nulla)"}`);
  console.log(`  canali disponibili: ${CANALI_DISPONIBILI.join(", ")}`);
  console.log(`  voci nel calendario: ${voci.length} · in scadenza oggi (${oggiISO()}): ${scad.length}`);
  if (scad.length) {
    console.log("\n  In scadenza:");
    for (const v of scad) {
      // Si mostra il colore EFFETTIVO (quello che decide davvero), e se il canale ha alzato
      // l'asticella lo si dice: è l'informazione che prima non compariva da nessuna parte.
      const eff = coloreEffettivo(v);
      const dich = normalizzaColore(v.colore);
      const alzato = SCALA[eff] > SCALA[dich] ? ` ⬆ alzato dal canale (si dichiarava ${dich})` : "";
      console.log(`   - [${eff} ${EMOJI_A_PAROLA[eff]}] ${v.data} ${v.canale}: ${v.titolo || v.id}${alzato}`);
    }
  }
  console.log("\n  Per processarle:  node cervello/autopilot.mjs giro");
  console.log("  Per l'invio reale: collega le chiavi (cervello/collega-le-mani.md) + AUTOPILOT_LIVE=1");
}

// `opz` serve alle prove (publisher finto, cancello finto, file temporanei, modalità): in produzione è vuoto.
export async function giro(tutto, opz = {}) {
  const live = opz.live ?? LIVE;
  const calendario = opz.calendario || CALENDARIO;
  const coda = opz.coda || CODA;
  const trovaPub = opz.publisherPer || publisherPer;
  const cancello = opz.cancello || cancelloInvio;

  const lock = prendiLock(`${calendario}.lock`);
  if (!lock.ok) {
    console.log(`⛔ Non parto: ${lock.motivo}.`);
    return { partito: false, motivo: lock.motivo };
  }
  try {
    return await giroConLock(tutto, { live, calendario, coda, trovaPub, cancello });
  } finally {
    rilasciaLock(`${calendario}.lock`);
  }
}

async function giroConLock(tutto, { live: LIVE, calendario, coda, trovaPub, cancello }) {
  // L'accodamento scrive nella coda di QUESTO giro (quella vera, o quella temporanea di una prova).
  const accoda = (v, motivo) => accodaIn(coda, v, motivo);
  const voci = caricaCalendario(calendario);
  const daFare = voci.filter((v) => inScadenza(v, tutto));
  if (!daFare.length) {
    console.log(`Nessuna voce in scadenza (oggi ${oggiISO()}). Tutto a posto.`);
    return { partito: true, pubblicate: 0, accodate: 0, daAccodare: 0, giaInCoda: 0, saltate: 0, bloccate: 0, errori: 0 };
  }
  console.log(`🛰️  Autopilot: ${daFare.length} voci da processare — ${LIVE ? "LIVE" : "DRY-RUN"}\n`);

  let pubblicate = 0, accodate = 0, saltate = 0, bloccate = 0, daAccodare = 0, giaInCoda = 0, errori = 0;
  for (const voce of daFare) {
    const pub = trovaPub(voce.canale);
    if (!pub) {
      console.log(`⚠️  Canale sconosciuto "${voce.canale}" per ${voce.id} — salto. (disponibili: ${CANALI_DISPONIBILI.join(", ")})`);
      saltate++; continue;
    }
    // CANCELLO SEMAFORO — FAIL-CLOSED (AR-072/AR-073/AR-109): parte da solo SOLO il verde,
    // e il verde deve reggere anche dal lato del CANALE, non solo dichiararsi tale nel file-dati.
    // Giallo, rosso, colore mancante o scritto male → si accoda per la firma di Nicola, SEMPRE,
    // anche a vuoto: accodare è una proposta (reversibile), solo la pubblicazione dipende da LIVE.
    const minimo = coloreMinimoPer(voce.canale, voce);
    const effettivo = coloreEffettivo(voce);
    // Già accodata in un passaggio precedente: si salta SOLO se è la stessa versione (stesso colore
    // effettivo, stesso testo). Il colore si guarda prima del salto: una voce accodata gialla e poi
    // portata a verde, o corretta dopo l'onestà, ha un'impronta nuova e torna in gioco.
    if (accodataQuestaVersione(voce)) { giaInCoda++; continue; }
    if (voce.accodata) { voce.accodata = false; voce.accodataPer = null; }
    const accodaNonVerde = () => {
      daAccodare++;
      const dichiarato = normalizzaColore(voce.colore);
      // Se il canale ha alzato il colore, dillo: è l'informazione che prima mancava del tutto.
      const perche = SCALA[minimo] > SCALA[dichiarato]
        ? `il canale "${voce.canale}" vale almeno ${minimo} (la voce si dichiarava ${dichiarato})`
        : `colore ${dichiarato}`;
      const ok = accoda(voce);
      console.log(`🚦 ${voce.id} (${voce.canale}) → ${EMOJI_A_PAROLA[effettivo]} ${effettivo}: ${perche} → ACCODATO per firma di Nicola${ok ? "" : " (coda non scrivibile)"}.`);
      logga({ id: voce.id, canale: voce.canale, colore: voce.colore, colore_minimo: minimo, colore_effettivo: effettivo, esito: "accodato-non-verde", live: LIVE });
      if (ok) {
        marcaAccodata(voce);
        salvaCalendario([voce], calendario);
        accodate++;
      }
    };
    if (LIVE && effettivo !== "🟢") { accodaNonVerde(); continue; }
    // A vuoto lo stesso: accodare è una proposta, solo la pubblicazione dipende da LIVE.
    if (!LIVE && effettivo !== "🟢") { accodaNonVerde(); continue; }

    // AR-109 + AR-103: anche il verde non parte "al buio". PAUSA (fail-closed) + destinatario in
    // allowlist — e cancello pieno di consenso se la voce cita una casella firmata. Se nega,
    // l'invio degrada a DRY-RUN col motivo stampato: nulla parte in silenzio.
    let modo = LIVE;
    if (LIVE) {
      const g = await cancello(voce);
      if (!g.live) {
        modo = false;
        bloccate++;
        console.log(`🔒 ${voce.id} (${voce.canale}) LIVE bloccato → DRY-RUN: ${g.motivo}`);
        logga({ id: voce.id, canale: voce.canale, colore_effettivo: effettivo, esito: "bloccato-consenso", motivo: g.motivo });
      }
    }

    // Esegue il publisher (in dry-run stampa solo cosa farebbe). Il controllo d'onestà e la
    // cattura degli errori stanno dentro eseguiPublisher.
    const r = await eseguiPublisher(pub, voce, { live: modo, log: console.log });
    if (r.bloccata) {
      daAccodare++;
      const ok = accoda(voce, r.motivo);
      console.log(`📝 ${voce.id} (${voce.canale}) NON parte: ${r.motivo} → ACCODATO col motivo${ok ? "" : " (coda non scrivibile)"}.`);
      logga({ id: voce.id, canale: voce.canale, colore_effettivo: effettivo, esito: "accodato-onesta", motivo: r.motivo, live: modo });
      if (ok) {
        marcaAccodata(voce);
        salvaCalendario([voce], calendario);
        accodate++;
      }
      continue;
    }
    if (r.stato === "errore") {
      errori++;
      console.log(`❌ ${voce.id} (${voce.canale}) errore del publisher: ${r.dettaglio}`);
    }
    logga({ id: voce.id, canale: voce.canale, colore: voce.colore, colore_effettivo: effettivo, live: modo, ...r });

    // `modo`, non LIVE: se il cancello ha degradato a DRY-RUN, la voce NON è stata pubblicata e
    // non va marcata come tale (altrimenti sparirebbe dal calendario senza essere mai uscita).
    if (modo && r.stato === "inviato") {
      pubblicate++;
      // AR-209 (a) — LA TRACCIA, PRIMA DI TOCCARE IL CALENDARIO.
      tracciaPubblicazione(voce, r.stato);
      // AR-209 (b) — lo stato deve cambiare (altrimenti la voce si ripubblica), ma la storia di
      // com'era NON si cancella: le si mette accanto una riga di storico.
      voce.storico = conStorico(voce, { quando: timbroMinuto(), statoPrima: voce.stato, esito: r.stato });
      voce.stato = "pubblicato";
      voce.pubblicatoIl = new Date().toISOString();
      // SUBITO su disco, voce per voce: se il processo muore dopo, quelle già uscite non si rimandano.
      if (!salvaCalendario([voce], calendario)) {
        console.error(`‼️ ${voce.id} è uscita ma il calendario non si salva: mi fermo per non rimandarla.`);
        break;
      }
    }
  }

  console.log(`\n✅ Fatto. ${LIVE ? `pubblicate: ${pubblicate} · bloccate dal consenso: ${bloccate} · ` : ""}non verdi da accodare: ${daAccodare} · accodate ora: ${accodate} · già in coda: ${giaInCoda} · errori: ${errori} · saltate: ${saltate}`);
  console.log(`   log: creativi/output/autopilot-log.jsonl${!LIVE ? "  (DRY-RUN: niente e' partito davvero, ma le proposte sono in coda)" : ""}`);
  return { partito: true, pubblicate, accodate, daAccodare, giaInCoda, saltate, bloccate, errori };
}

// Il CLI parte solo se questo file è LANCIATO, non quando lo importa un test (che deve poter
// leggere normalizzaColore/coloreMax/coloreEffettivo senza far girare lo scheduler).
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, flag] = process.argv.slice(2);
  if (!cmd) stato();
  else if (cmd === "giro") await giro(flag === "--tutto");
  else { console.log("Comando sconosciuto. Uso: (niente)=stato | giro [--tutto]"); }
}
