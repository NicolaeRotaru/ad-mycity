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

import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync, renameSync, unlinkSync, linkSync, statSync } from "node:fs";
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
function accodaIn(coda, voce, motivo = "tocca clienti reali / canale a rischio consenso → serve firma di Nicola.", nota = "") {
  const blocco =
    `\n## [AUTOPILOT] 🔴 Pubblicare "${voce.titolo || voce.id}" su ${voce.canale} (${voce.data})\n` +
    `- **Canale:** ${voce.canale}\n` +
    `- **Testo:** ${voce.testo}\n` +
    (voce.subject ? `- **Oggetto:** ${voce.subject}\n` : "") +
    (voce.mediaRef ? `- **Media:** ${voce.mediaRef}\n` : "") +
    `- **UTM:** ${JSON.stringify(voce.utm || {})}\n` +
    `- **Perche' 🔴:** ${motivo}${nota}\n` +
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

// L'impronta della VERSIONE di una voce: canale, destinatario, data e tutto quello che uscirebbe
// (titolo, oggetto, testo, UTM, immagine). Il colore NON ci sta: il colore effettivo dipende anche
// dall'ambiente (per l'email, EMAIL_TEST_TO), e una voce mai toccata si riaccodava a ogni giro su
// una macchina diversa; un cambio di colore che non cambia il colore effettivo dava una card doppia.
// Il colore si guarda a parte, PRIMA del salto (accodataQuestaVersione).
export function improntaVoce(voce = {}) {
  const parti = [voce.canale, voce.to, voce.data, voce.titolo, voce.subject, voce.testo, voce.utm, voce.mediaRef];
  return createHash("sha256").update(JSON.stringify(parti.map((x) => x ?? null))).digest("hex").slice(0, 16);
}
// Il marchio «accodata» vale solo per la stessa versione della voce. E il colore viene prima del
// salto: una voce accodata perché NON era verde, e che adesso è verde, torna in gioco; una voce
// accodata dall'onestà resta ferma finché il testo non cambia (ribloccarla darebbe una card doppia).
export function accodataQuestaVersione(voce = {}, effettivo = coloreEffettivo(voce)) {
  if (voce.accodata !== true || voce.accodataPer !== improntaVoce(voce)) return false;
  return voce.accodataPerche === "onesta" || effettivo !== "🟢";
}
function marcaAccodata(voce, perche) {
  voce.accodata = true;
  voce.accodataIl = new Date().toISOString();
  voce.accodataPer = improntaVoce(voce);
  voce.accodataPerche = perche;
}
// Se la voce era già in coda con una versione vecchia, la card nuova lo dice: quella vecchia non vale più.
function notaVersioneVecchia(voce) {
  return voce.accodataIl ? ` (sostituisce la versione accodata il ${String(voce.accodataIl).slice(0, 16).replace("T", " ")}, che non vale più)` : "";
}

// Salva SUBITO nel calendario lo stato delle voci date (pubblicata / accodata). Rilegge il file e
// aggiorna solo quelle per id, così non perde nient'altro. true = salvato.
export function salvaCalendario(voci, percorso = CALENDARIO) {
  try {
    const dati = JSON.parse(readFileSync(percorso, "utf8"));
    for (const v of dati.voci) {
      const agg = voci.find((x) => x.id === v.id);
      if (!agg) continue;
      for (const k of ["stato", "pubblicatoIl", "storico", "accodata", "accodataIl", "accodataPer", "accodataPerche", "inInvioIl", "incertaIl"]) {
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
//  · il lock nasce GIÀ PIENO (file temporaneo + link): non c'è un istante in cui esiste ed è vuoto,
//    quindi un lock vuoto non si legge «pid 0» e non si ruba a chi lo sta ancora scrivendo;
//  · dentro c'è il pid e l'ora di avvio: se il processo con quel pid è partito DOPO il lock (si legge
//    da /proc), il pid è stato RIUSATO da un altro processo e non blocca più il giro per sempre; un
//    giro vivo e lento invece non si deruba mai, quanto che duri (la regola delle due ore resta solo
//    dove /proc non c'è);
//  · il lock lo toglie solo chi l'ha scritto, e prima di ogni invio il giro controlla che sia ancora
//    suo: un giro derubato si ferma invece di pubblicare accanto al ladro;
//  · un lock morto si riprende UNO ALLA VOLTA (un secondo file `.furto` creato in esclusiva): due
//    giri che lo trovano morto insieme non entrano tutti e due.
export const LOCK_GIOVANE_MS = 60_000; // vuoto o illeggibile più giovane di così: qualcuno lo sta scrivendo
export const LOCK_VECCHIO_MS = 2 * 60 * 60_000; // solo senza /proc: un giro non dura due ore
const TOLLERANZA_AVVIO_MS = 10_000; // /proc/stat dà l'accensione al secondo: margine per l'arrotondamento

// Quando è partito il processo `pid`, in ms, da /proc (campo 22 di /proc/<pid>/stat, in tick da 1/100 s
// dall'accensione scritta in /proc/stat). null se non si può sapere: allora vale la regola delle due ore.
function avvioProcessoMs(pid) {
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
    const campi = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
    const tick = Number(campi[19]);
    const btime = Number(/^btime (\d+)$/m.exec(readFileSync("/proc/stat", "utf8"))?.[1]);
    if (!Number.isFinite(tick) || !Number.isFinite(btime)) return null;
    return btime * 1000 + tick * 10;
  } catch {
    return null;
  }
}

// Il titolare del lock è ancora quel giro? Vivo, e (dove si sa) partito prima del lock.
function titolareVivo(l) {
  if (!l.pid || !pidVivo(l.pid)) return false;
  const avvio = avvioProcessoMs(l.pid);
  if (avvio === null) return l.eta < LOCK_VECCHIO_MS;
  return avvio <= l.nato + TOLLERANZA_AVVIO_MS;
}

function pidVivo(pid) {
  if (!(pid > 0)) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
}

function leggiLock(percorso) {
  const mtime = statSync(percorso).mtimeMs;
  const testo = String(readFileSync(percorso, "utf8")).trim();
  let pid = 0, avviato = null;
  try {
    const j = JSON.parse(testo);
    if (j && typeof j === "object") { pid = Number(j.pid) || 0; avviato = j.avviato || null; } else pid = Number(j) || 0;
  } catch {
    pid = Number(testo) || 0;
  }
  const nato = Date.parse(avviato || "") || mtime;
  return { testo, pid, nato, eta: Date.now() - nato };
}

// Crea il lock già pieno e torna il suo contenuto: è il «gettone» con cui il giro riconosce il suo lock.
function creaPieno(percorso) {
  const tmp = `${percorso}.${process.pid}.tmp`;
  const gettone = JSON.stringify({ pid: process.pid, avviato: new Date().toISOString() });
  writeFileSync(tmp, gettone);
  try { linkSync(tmp, percorso); } finally { try { unlinkSync(tmp); } catch { /* già tolto */ } }
  return gettone;
}

// Il lock è ancora di chi ha questo gettone?
// Fallisce CHIUSO: un lock sparito o illeggibile non è «mio», quindi chi pubblica si ferma e chi
// rilascia non cancella niente. Un illeggibile vero lo dice, invece di diventare un «no» muto.
export function lockAncoraMio(percorso, gettone) {
  if (!gettone) return false;
  let testo = null;
  try {
    testo = String(readFileSync(percorso, "utf8")).trim();
  } catch (e) {
    if (e.code !== "ENOENT") console.error(`‼️ lock illeggibile (${e.code || e.message}): non lo considero di questo giro`);
  }
  return testo === gettone;
}

export function prendiLock(percorso) {
  try {
    return { ok: true, gettone: creaPieno(percorso) };
  } catch (e) {
    if (e.code !== "EEXIST") return { ok: false, motivo: `lock non scrivibile: ${e.message}` };
  }
  let l;
  try {
    l = leggiLock(percorso);
  } catch (e) {
    return { ok: false, motivo: `lock presente ma illeggibile (${e.code || e.message}): non parto` };
  }
  if (!l.pid && l.eta < LOCK_GIOVANE_MS) return { ok: false, motivo: `un altro giro sta prendendo il lock (vuoto da ${Math.round(l.eta / 1000)} s, lock ${percorso})` };
  if (titolareVivo(l)) return { ok: false, motivo: `un altro giro è già in corso (pid ${l.pid}, lock ${percorso})` };

  // Morto, vuoto da troppo, o più vecchio di qualunque giro: si riprende, ma uno alla volta.
  const furto = `${percorso}.furto`;
  try {
    writeFileSync(furto, String(process.pid), { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST") return { ok: false, motivo: `lock non ripreso: ${e.message}` };
    let vecchio = false;
    try { vecchio = Date.now() - statSync(furto).mtimeMs > LOCK_GIOVANE_MS; } catch { /* sparito */ }
    if (vecchio) { try { unlinkSync(furto); } catch { /* già tolto */ } }
    return { ok: false, motivo: `un altro giro sta riprendendo il lock (${furto})` };
  }
  try {
    let ancora = null;
    try { ancora = leggiLock(percorso).testo; } catch (e) { if (e.code !== "ENOENT") throw e; }
    // Nel frattempo un altro giro l'ha ripreso (o rilasciato e ripreso): non è più quello morto.
    if (ancora !== null && ancora !== l.testo) return { ok: false, motivo: `il lock è stato ripreso da un altro giro (${percorso})` };
    if (ancora !== null) unlinkSync(percorso);
    return { ok: true, gettone: creaPieno(percorso) };
  } catch (e) {
    return { ok: false, motivo: `lock non ripreso: ${e.message}` };
  } finally {
    try { unlinkSync(furto); } catch { /* già tolto */ }
  }
}

// Toglie il lock solo se è ancora suo: un giro derubato non cancella il lock del giro che l'ha ripreso.
export function rilasciaLock(percorso, gettone) {
  if (!lockAncoraMio(percorso, gettone)) return false;
  try {
    unlinkSync(percorso);
  } catch (e) {
    if (e.code !== "ENOENT") console.error(`‼️ lock non tolto (${e.code || e.message}): ${percorso}`);
  }
  return !existsSync(percorso);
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
  const lockMio = () => lockAncoraMio(`${calendario}.lock`, lock.gettone);
  try {
    return await giroConLock(tutto, { live, calendario, coda, trovaPub, cancello, lockMio });
  } finally {
    rilasciaLock(`${calendario}.lock`, lock.gettone);
  }
}

async function giroConLock(tutto, { live: LIVE, calendario, coda, trovaPub, cancello, lockMio = () => true }) {
  // L'accodamento scrive nella coda di QUESTO giro (quella vera, o quella temporanea di una prova).
  // La nota «sostituisce la versione accodata il …» vale per la voce in lavorazione (la imposta il ciclo).
  let notaVersione = "";
  const accoda = (v, motivo) => accodaIn(coda, v, motivo, notaVersione);
  const voci = caricaCalendario(calendario);
  // Una voce rimasta «in invio» (il giro prima è morto fra il segno e l'esito, o non ha potuto salvare
  // l'esito): forse è uscita, forse no. Non si ripubblica: va a Nicola come esito incerto, una volta.
  let incerte = 0;
  // Prima lo stato «incerto» sul disco, poi l'avviso: se il calendario non si salva, niente avviso (al
  // giro dopo si riprova); se l'avviso non si scrive, la voce torna «in invio» e si riprova. Così
  // l'avviso arriva a Nicola una volta sola, non a ogni giro.
  const segnaIncerta = (v, motivo) => {
    const prima = v.stato;
    v.stato = "incerto";
    v.incertaIl = new Date().toISOString();
    if (!salvaCalendario([v], calendario)) { v.stato = prima; return false; }
    if (!accodaIn(coda, v, `ESITO INCERTO — ${motivo} Controlla sul canale se è uscita prima di ripubblicarla.`)) {
      v.stato = prima;
      salvaCalendario([v], calendario);
      return false;
    }
    incerte++;
    return true;
  };
  for (const v of voci.filter((x) => x.stato === "in_invio")) {
    segnaIncerta(v, "il giro prima si è fermato dopo il segno «in invio» e prima di salvare l'esito.");
    console.log(`❓ ${v.id} (${v.canale}) era rimasta «in invio»: non la rimando, va a Nicola come esito incerto.`);
  }
  const daFare = voci.filter((v) => inScadenza(v, tutto));
  if (!daFare.length) {
    console.log(`Nessuna voce in scadenza (oggi ${oggiISO()}). Tutto a posto.`);
    return { partito: true, pubblicate: 0, accodate: 0, daAccodare: 0, giaInCoda: 0, saltate: 0, bloccate: 0, errori: 0, incerte };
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
    if (accodataQuestaVersione(voce, effettivo)) { giaInCoda++; continue; }
    notaVersione = voce.accodata === true ? notaVersioneVecchia(voce) : "";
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
        marcaAccodata(voce, "colore");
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

    // IL SEGNO «IN INVIO», PRIMA del publisher e solo quando parte davvero: se il processo muore
    // durante l'invio, o l'esito non si salva, sul disco resta «in invio» e il giro dopo NON la
    // ripubblica (va a Nicola come esito incerto). Meglio un dubbio a Nicola che un post doppio.
    const statoPrima = voce.stato;
    let segnata = false;
    if (modo) {
      // Il lock è ancora di questo giro? Se un altro l'ha ripreso, fermarsi: due giri insieme = post doppi.
      if (!lockMio()) {
        console.error(`‼️ il lock del calendario non è più di questo giro: mi fermo prima di ${voce.id}, per non pubblicare accanto a un altro giro.`);
        break;
      }
      // La voce sul disco, non quella in memoria: se un altro giro l'ha già segnata o pubblicata, si salta.
      const suDisco = caricaCalendario(calendario).find((x) => x.id === voce.id);
      if (!suDisco || suDisco.stato !== "programmato") {
        console.log(`↷ ${voce.id}: sul disco non è più «programmato» (${suDisco?.stato ?? "sparita"}): la salto.`);
        saltate++;
        continue;
      }
    }
    // L'onestà si guarda PRIMA del segno: una voce che il controllo ferma non passa mai da «in invio».
    if (modo && applicaGuardie("autopilot-publisher", voce).ok) {
      voce.stato = "in_invio";
      voce.inInvioIl = new Date().toISOString();
      if (!salvaCalendario([voce], calendario)) {
        voce.stato = statoPrima;
        console.error(`‼️ ${voce.id}: non riesco a salvare il segno «in invio» → non la mando e mi fermo, per non rischiare un doppio post.`);
        break;
      }
      segnata = true;
    }
    const rimetti = () => {
      if (!segnata) return;
      voce.stato = statoPrima;
      salvaCalendario([voce], calendario);
    };

    // Esegue il publisher (in dry-run stampa solo cosa farebbe). Il controllo d'onestà e la
    // cattura degli errori stanno dentro eseguiPublisher.
    const r = await eseguiPublisher(pub, voce, { live: modo, log: console.log });
    if (r.bloccata) {
      rimetti(); // l'onestà l'ha fermata prima del publisher: non è uscito niente
      daAccodare++;
      const ok = accoda(voce, r.motivo);
      console.log(`📝 ${voce.id} (${voce.canale}) NON parte: ${r.motivo} → ACCODATO col motivo${ok ? "" : " (coda non scrivibile)"}.`);
      logga({ id: voce.id, canale: voce.canale, colore_effettivo: effettivo, esito: "accodato-onesta", motivo: r.motivo, live: modo });
      if (ok) {
        marcaAccodata(voce, "onesta");
        salvaCalendario([voce], calendario);
        accodate++;
      }
      continue;
    }
    if (r.stato === "errore") {
      errori++;
      console.log(`❌ ${voce.id} (${voce.canale}) errore del publisher: ${r.dettaglio}`);
    }
    // Un errore DOPO il segno è un esito incerto (un timeout può arrivare quando il server ha già
    // accettato): non si riprova da soli, va a Nicola. Ogni altro esito senza invio rimette la voce.
    if (segnata && r.stato === "errore") {
      if (!segnaIncerta(voce, `il publisher ha risposto «errore» (${r.dettaglio || "senza dettaglio"}): può essere uscita lo stesso.`)) {
        console.error(`‼️ ${voce.id}: esito incerto e coda non scrivibile: sul disco resta «in invio», il giro dopo riprova ad avvisare Nicola.`);
      }
    } else if (segnata && r.stato !== "inviato") {
      rimetti();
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
        console.error(`‼️ ${voce.id} è uscita ma l'esito non si salva: sul disco resta «in invio», quindi il giro dopo non la rimanda (va a Nicola come esito incerto). Mi fermo qui.`);
        break;
      }
    }
  }

  console.log(`\n✅ Fatto. ${LIVE ? `pubblicate: ${pubblicate} · bloccate dal consenso: ${bloccate} · ` : ""}non verdi da accodare: ${daAccodare} · accodate ora: ${accodate} · già in coda: ${giaInCoda} · errori: ${errori} · esiti incerti a Nicola: ${incerte} · saltate: ${saltate}`);
  console.log(`   log: creativi/output/autopilot-log.jsonl${!LIVE ? "  (DRY-RUN: niente e' partito davvero, ma le proposte sono in coda)" : ""}`);
  return { partito: true, pubblicate, accodate, daAccodare, giaInCoda, saltate, bloccate, errori, incerte };
}

// Il CLI parte solo se questo file è LANCIATO, non quando lo importa un test (che deve poter
// leggere normalizzaColore/coloreMax/coloreEffettivo senza far girare lo scheduler).
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, flag] = process.argv.slice(2);
  if (!cmd) stato();
  else if (cmd === "giro") await giro(flag === "--tutto");
  else { console.log("Comando sconosciuto. Uso: (niente)=stato | giro [--tutto]"); }
}
