// autopilot.mjs — SCHEDULER della "Marketing Autopilot" di MyCity.
//
// COSA FA:
//   (a) legge il calendario editoriale (cervello/calendario-editoriale.json);
//   (b) trova i contenuti "in scadenza" (data <= oggi e stato "programmato");
//   (c) per ognuno sceglie il publisher del canale e PREPARA l'azione di pubblicazione;
//   (d) la esegue (DRY-RUN di default), la LOGGA in creativi/output/autopilot-log.jsonl
//       e ACCODA in AZIONI-IN-ATTESA.md ogni voce non verde (es. email a clienti, post pubblici)
//       e ogni voce che il controllo d'onestà boccia — ANCHE in DRY-RUN (AR-386): proporre è verde.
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
//   In dry-run nessuna pubblicazione parte: si simula e si logga. L'accodamento invece avviene
//   sempre (AR-386), e la voce resta marcata «accodata» per non riscrivere la stessa card a ogni giro.
//   - prima del colore, il testo passa dal controllo d'onestà (AR-210): se viola, non parte e si
//     accoda col motivo. E una porta a cui manca una guardia non si usa (publishers/index.mjs).
//   - il calendario si salva DOPO OGNI invio riuscito, in modo atomico, e due giri insieme non
//     partono: c'è un lock di file (AR-398).
//
// USO:
//   node cervello/autopilot.mjs                 -> stato + anteprima delle voci in scadenza (dry-run)
//   node cervello/autopilot.mjs giro            -> processa le voci in scadenza (dry-run salvo AUTOPILOT_LIVE=1)
//   node cervello/autopilot.mjs giro --tutto    -> processa TUTTE le voci programmate (ignora la data)
//   AUTOPILOT_LIVE=1 node cervello/autopilot.mjs giro   -> pubblica davvero le voci 🟢/🟡 con chiavi pronte
//
// Lo scheduler NON tocca mai mycity-live: agisce solo su canali esterni via i publisher.

import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync, openSync, closeSync, writeSync, renameSync, unlinkSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PUBLISHERS, coloreMinimoPer, destinatarioPer, CANALI_DISPONIBILI, esaminaTestoPubblico, portePriveDiGuardie, lettorePer } from "./publishers/index.mjs";
// AR-193 — quando un contenuto uscito va letto lo decide UNA regola, quella del guardiano dei KPI.
import { pubblicazioniSenzaRitorno } from "./glossario-kpi-check.mjs";
import { pausaAttiva, destinatarioAmmesso, consensoInvio } from "./consenso-azione.mjs";
import { conStorico, rigaDecisione, timbroMinuto } from "./traccia-decisione.mjs"; // AR-209

const LIVE = process.env.AUTOPILOT_LIVE === "1";
const QUI = dirname(fileURLToPath(import.meta.url));
const ROOT = join(QUI, "..");
// I percorsi reali. Gli override AUTOPILOT_* esistono per UNA ragione: poter provare il cancello
// del semaforo end-to-end senza scrivere nel calendario e nella coda veri (cervello/test/
// autopilot-colore.test.mjs). Un freno che non si può provare è esattamente come sono nati AR-109
// e AR-074: scritti come commento, mai verificati. In produzione nessuno li imposta.
const CALENDARIO = process.env.AUTOPILOT_CALENDARIO || join(QUI, "calendario-editoriale.json");
const LOG_DIR = process.env.AUTOPILOT_LOG_DIR || join(ROOT, "creativi", "output");
// AR-209 — il registro delle decisioni, l'unico posto dove un atto reale resta ricostruibile da
// terzi. L'override esiste per la stessa ragione degli altri: provare la traccia senza scrivere
// nella memoria vera. Un freno che non si può provare è un freno che nessuno ha mai visto scattare.
const DECISIONI = process.env.AUTOPILOT_DECISIONI || join(ROOT, "MyCity-Vault/90-Memoria-AI/DECISIONI.md");

// AR-209 — la traccia dell'atto: si scrive SOLO quando qualcosa è partito davvero. Una prova a
// secco non è un atto, e tracciarla riempirebbe la storia di cose non successe.
export function tracciaPubblicazione(voce, esito, decisioni = DECISIONI) {
  try {
    mkdirSync(dirname(decisioni), { recursive: true });
    appendFileSync(
      decisioni,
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

function leggiCalendario(file = CALENDARIO) {
  try {
    const dati = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(dati.voci) ? dati.voci : [];
  } catch (e) {
    console.error(`Impossibile leggere il calendario (${file}): ${e.message}`);
    return [];
  }
}
const caricaCalendario = () => leggiCalendario(CALENDARIO);

// Una voce e' "in scadenza" se programmata e con data <= oggi.
function inScadenza(voce, tutto) {
  if (voce.stato !== "programmato") return false;
  if (tutto) return true;
  return voce.data <= oggiISO();
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-398 — IL CALENDARIO SI SALVA DOPO OGNI INVIO, E IN UN COLPO SOLO.
//
// Prima lo stato «pubblicato» viveva in memoria fino alla fine del giro: un'interruzione a metà
// (rete, crash, Ctrl-C) lasciava sul disco «programmato» le voci già uscite, e il giro dopo le
// rimandava tutte. Ora ogni voce toccata si scrive subito, rileggendo il file fresco (così non si
// perde quello che un altro ha scritto nel frattempo), su un file temporaneo che poi prende il
// posto di quello vero con un rename: chi legge vede il vecchio o il nuovo, mai mezzo file.
// ─────────────────────────────────────────────────────────────────────────────

/** I campi che lo scheduler scrive su una voce. Gli altri non li tocca mai. */
export const CAMPI_SCRITTI = Object.freeze(["stato", "pubblicatoIl", "storico", "accodata", "riferimento", "risultati", "errore"]);

/**
 * Riporta sul disco i campi scritti dallo scheduler per le voci date. Ritorna true se il file è
 * stato sostituito, false se no (e lo dice).
 */
export function salvaCalendario(file, vociToccate) {
  try {
    const dati = JSON.parse(readFileSync(file, "utf8"));
    const perId = new Map(vociToccate.map((v) => [v.id, v]));
    for (const v of Array.isArray(dati.voci) ? dati.voci : []) {
      const agg = perId.get(v.id);
      if (!agg) continue;
      for (const c of CAMPI_SCRITTI) if (agg[c] !== undefined) v[c] = agg[c];
      // L'unico campo che si toglie: l'errore di un tentativo vecchio, dopo un invio riuscito (la
      // storia del tentativo resta nel log del giro).
      if (agg.errore === undefined && "errore" in v) delete v.errore;
    }
    const tmp = `${file}.tmp-${process.pid}`;
    writeFileSync(tmp, JSON.stringify(dati, null, 2));
    renameSync(tmp, file);
    return true;
  } catch (e) {
    console.error(`⛔ calendario NON salvato (${file}): ${e.message}`);
    return false;
  }
}

// AR-398 — DUE GIRI INSIEME NON PARTONO. Il lock è un file accanto al calendario, creato in modo
// esclusivo («wx»): se c'è già e il processo che l'ha preso è vivo, questo giro si ferma.
// Un lock rimasto da un processo morto si riconosce dal pid e si sostituisce.
function processoVivo(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e?.code === "EPERM";
  }
}

/** Prende il lock. Ritorna { ok, rilascia, motivo }. */
export function prendiLock(fileLock) {
  for (let tentativo = 0; tentativo < 2; tentativo++) {
    try {
      const fd = openSync(fileLock, "wx");
      writeSync(fd, JSON.stringify({ pid: process.pid, dal: new Date().toISOString() }));
      closeSync(fd);
      return {
        ok: true,
        rilascia: () => {
          try {
            const chi = JSON.parse(readFileSync(fileLock, "utf8"));
            if (chi.pid === process.pid) unlinkSync(fileLock);
          } catch { /* già tolto: niente da fare */ }
        },
      };
    } catch (e) {
      if (e?.code !== "EEXIST") return { ok: false, motivo: `lock non scrivibile (${fileLock}): ${e.message}` };
      let chi = null;
      try { chi = JSON.parse(readFileSync(fileLock, "utf8")); } catch { chi = null; }
      if (chi && processoVivo(chi.pid)) {
        return { ok: false, motivo: `un altro giro dell'autopilota è in corso (pid ${chi.pid}, dal ${chi.dal}): questo non parte, così niente esce due volte` };
      }
      // Lock di un processo che non c'è più: un file di servizio, non memoria. Si sostituisce.
      try { unlinkSync(fileLock); } catch { /* lo ha tolto un altro: si riprova */ }
    }
  }
  return { ok: false, motivo: `lock conteso (${fileLock}): questo giro non parte` };
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-386 — L'ACCODAMENTO NON DIPENDE DA LIVE.
//
// Prima la card per Nicola si scriveva solo dentro il ramo LIVE: in prova a vuoto — la condizione
// normale finché le chiavi non ci sono — una voce gialla o rossa finiva al publisher, che stampava
// una riga, e il riepilogo diceva «accodate: 0», che si legge «non ce n'erano». Proporre è un gesto
// verde: si fa sempre. La pubblicazione resta l'unica cosa che dipende da LIVE.
// E la voce accodata porta il segno `accodata` con l'impronta di quello che è stato proposto: al giro
// dopo la stessa voce non riscrive la stessa card; se il testo cambia, l'impronta cambia e si ripropone.
// ─────────────────────────────────────────────────────────────────────────────

/** L'impronta di quello che si propone: canale, data, testo, destinatario, colore e motivo. PURA. */
export function improntaProposta(voce, perche) {
  const base = JSON.stringify([voce.canale, voce.data, voce.testo, voce.subject || "", voce.mediaRef || "", voce.to || "", perche]);
  return createHash("sha256").update(base).digest("hex").slice(0, 16);
}

/** Questa proposta è già in coda? PURA. */
export function giaAccodata(voce, impronta) {
  return Boolean(voce?.accodata && voce.accodata.impronta === impronta);
}

/**
 * IL FRENO, in una funzione pura: cosa fare di una voce, prima di toccare qualunque mano.
 * L'ordine conta ed è quello della regola d'oro:
 *   ① una porta che non esiste, o a cui manca una guardia → si salta, col motivo;
 *   ② un testo che il controllo d'onestà boccia → non parte, si accoda da correggere (AR-210);
 *   ③ un colore effettivo non verde → si accoda per la firma, in LIVE e in prova (AR-386);
 *   ④ il resto è verde → può andare alla mano (che in prova stampa e basta).
 * @returns {{azione: "salta"|"correggi"|"firma"|"invia", motivo: string, effettivo: string}}
 */
export function decidiVoce(voce, { porta, guardieMancanti = [], onesta = esaminaTestoPubblico } = {}) {
  const effettivo = coloreEffettivo(voce);
  if (typeof porta !== "function") {
    return { azione: "salta", effettivo, motivo: `canale sconosciuto "${voce.canale}" (disponibili: ${CANALI_DISPONIBILI.join(", ")})` };
  }
  if (guardieMancanti.length) {
    return { azione: "salta", effettivo, motivo: `la porta "${voce.canale}" è priva di guardie (${guardieMancanti.join(", ")}): non si usa` };
  }
  const o = onesta(voce);
  if (!o?.ok) return { azione: "correggi", effettivo, motivo: o?.motivo || "il controllo d'onestà non ha dato un verdetto" };
  if (effettivo !== "🟢") return { azione: "firma", effettivo, motivo: `colore ${effettivo}` };
  return { azione: "invia", effettivo, motivo: "" };
}

// Scrive in coda la card. `perche` = "firma" (colore non verde) oppure "correggi" (onestà).
function scriviInCoda(coda, voce, { perche = "firma", motivo = "" } = {}) {
  const intestazione = perche === "correggi"
    ? `\n## [AUTOPILOT] 🔴 Correggere "${voce.titolo || voce.id}" prima di pubblicarlo su ${voce.canale} (${voce.data})\n`
    : `\n## [AUTOPILOT] 🔴 Pubblicare "${voce.titolo || voce.id}" su ${voce.canale} (${voce.data})\n`;
  const blocco =
    intestazione +
    `- **Canale:** ${voce.canale}\n` +
    `- **Testo:** ${voce.testo}\n` +
    (voce.subject ? `- **Oggetto:** ${voce.subject}\n` : "") +
    (voce.mediaRef ? `- **Media:** ${voce.mediaRef}\n` : "") +
    `- **UTM:** ${JSON.stringify(voce.utm || {})}\n` +
    (perche === "correggi"
      ? `- **Perche' fermato:** ${motivo}\n` +
        `- Cosa cambia: il testo non esce finché non è corretto nel calendario editoriale (voce ${voce.id}).\n` +
        `- Se va bene: corretto il testo, al giro dopo l'autopilota lo riguarda da capo.\n`
      : `- **Perche' 🔴:** tocca clienti reali / canale a rischio consenso → serve firma di Nicola.${motivo ? ` (${motivo})` : ""}\n` +
        `- Cosa cambia: il contenuto "${voce.titolo || voce.id}" esce su ${voce.canale} solo con la tua firma.\n` +
        `- Se va bene: con la firma e le chiavi del canale, la pubblicazione parte.\n`) +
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

async function stato() {
  const voci = caricaCalendario();
  const scad = voci.filter((v) => inScadenza(v, false));
  const { porte, prive } = await portePriveDiGuardie();
  console.log("🛰️  Marketing Autopilot — stato");
  console.log(`  modalita':         ${LIVE ? "LIVE (pubblica davvero le 🟢 con chiavi)" : "DRY-RUN (non pubblica nulla, accoda le proposte)"}`);
  console.log(`  canali disponibili: ${CANALI_DISPONIBILI.join(", ")}`);
  console.log(`  porte verso il pubblico: ${porte} · ${prive.length ? `PRIVE DI GUARDIE: ${prive.map((p) => `${p.canale} (${p.mancano.join(", ")})`).join("; ")}` : "tutte con le guardie"}`);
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

/**
 * Il giro dello scheduler. Tutto quello che tocca il mondo si può passare da fuori: le prove danno
 * porte finte e cartelle temporanee, e nessuna chiamata di rete parte. In produzione nessuno passa
 * niente: valgono i percorsi veri e le porte guardate di publishers/index.mjs.
 * Ritorna il riepilogo (anche stampato).
 */
export async function giro({
  tutto = false,
  live = LIVE,
  calendario = CALENDARIO,
  coda = CODA,
  logDir = LOG_DIR,
  decisioni = DECISIONI,
  porte = PUBLISHERS,
  cancello = cancelloInvio,
  onesta = esaminaTestoPubblico,
  guardie = portePriveDiGuardie,
  lettori = lettorePer,
  log = console.log,
} = {}) {
  const conti = { voci: 0, pubblicate: 0, daAccodare: 0, accodate: 0, giaInCoda: 0, nonScritte: 0, daCorreggere: 0, saltate: 0, bloccate: 0, errori: 0, incerti: 0, letture: 0, lettoriMancanti: 0, interrotto: "" };
  const logga = (record) => {
    try {
      mkdirSync(logDir, { recursive: true });
      appendFileSync(join(logDir, "autopilot-log.jsonl"), JSON.stringify({ ts: new Date().toISOString(), ...record }) + "\n");
    } catch (e) {
      log(`[avviso] log non scritto: ${e.message}`);
    }
  };

  const lock = prendiLock(`${calendario}.lock`);
  if (!lock.ok) {
    log(`⏸️  ${lock.motivo}`);
    conti.interrotto = "lock";
    return conti;
  }
  try {
    const voci = leggiCalendario(calendario);
    const daFare = voci.filter((v) => inScadenza(v, tutto));
    conti.voci = daFare.length;

    if (daFare.length) {
      log(`🛰️  Autopilot: ${daFare.length} voci da processare — ${live ? "LIVE" : "DRY-RUN"}\n`);
      const prive = new Map(((await guardie({ porte }))?.prive || []).map((p) => [p.canale, p.mancano]));
      const accoda = (voce, extra) => scriviInCoda(coda, voce, extra);
      const salva = (voce) => salvaCalendario(calendario, [voce]);

      for (const voce of daFare) {
        const k = String(voce.canale || "").toLowerCase();
        const pub = porte[k];
        const minimo = coloreMinimoPer(voce.canale, voce);
        const d = decidiVoce(voce, { porta: pub, guardieMancanti: prive.get(k) || [], onesta });
        const effettivo = d.effettivo;

        if (d.azione === "salta") {
          log(`⚠️  ${voce.id}: ${d.motivo} — salto.`);
          logga({ id: voce.id, canale: voce.canale, esito: "saltato", motivo: d.motivo });
          conti.saltate++; continue;
        }

        // CANCELLO SEMAFORO — FAIL-CLOSED (AR-072/AR-073/AR-109/AR-386): parte da solo SOLO il verde,
        // e il verde deve reggere anche dal lato del CANALE. Giallo, rosso, colore mancante o scritto
        // male, o un testo che il controllo d'onestà boccia → si accoda, in LIVE e in prova.
        if (d.azione === "correggi" || d.azione === "firma") {
          conti.daAccodare++;
          if (d.azione === "correggi") conti.daCorreggere++;
          const impronta = improntaProposta(voce, d.azione);
          if (giaAccodata(voce, impronta)) {
            log(`📌 ${voce.id} (${voce.canale}) → già in coda dal ${voce.accodata.quando}: non riscrivo la stessa card.`);
            conti.giaInCoda++; continue;
          }
          let perche = d.motivo;
          if (d.azione === "firma") {
            const dichiarato = normalizzaColore(voce.colore);
            // Se il canale ha alzato il colore, dillo: è l'informazione che prima mancava del tutto.
            perche = SCALA[minimo] > SCALA[dichiarato]
              ? `il canale "${voce.canale}" vale almeno ${minimo} (la voce si dichiarava ${dichiarato})`
              : `colore ${dichiarato}`;
          }
          const ok = accoda(voce, { perche: d.azione, motivo: perche });
          if (ok) {
            voce.accodata = { quando: timbroMinuto(), impronta, perche: d.azione, motivo: perche };
            salva(voce);
            conti.accodate++;
          } else {
            conti.nonScritte++;
          }
          const cosa = d.azione === "correggi" ? "FERMATO dal controllo d'onestà → ACCODATO da correggere" : "ACCODATO per firma di Nicola";
          log(`🚦 ${voce.id} (${voce.canale}) → ${EMOJI_A_PAROLA[effettivo]} ${effettivo}: ${perche} → ${cosa}${ok ? "" : " (coda non scrivibile)"}.`);
          logga({ id: voce.id, canale: voce.canale, colore: voce.colore, colore_minimo: minimo, colore_effettivo: effettivo, esito: d.azione === "correggi" ? "accodato-onesta" : "accodato-non-verde", motivo: perche, scritto: ok });
          continue;
        }

        // AR-109 + AR-103: anche il verde non parte "al buio". PAUSA (fail-closed) + destinatario in
        // allowlist — e cancello pieno di consenso se la voce cita una casella firmata. Se nega,
        // l'invio degrada a DRY-RUN col motivo stampato: nulla parte in silenzio.
        let modo = live;
        if (live) {
          const g = await cancello(voce);
          if (!g.live) {
            modo = false;
            conti.bloccate++;
            log(`🔒 ${voce.id} (${voce.canale}) LIVE bloccato → DRY-RUN: ${g.motivo}`);
            logga({ id: voce.id, canale: voce.canale, colore_effettivo: effettivo, esito: "bloccato-consenso", motivo: g.motivo });
          }
        }

        // AR-398 — la mano che va in errore non uccide il giro: diventa un esito registrato.
        let r;
        try {
          r = await pub(voce, { live: modo, log });
        } catch (e) {
          r = { canale: voce.canale, stato: "errore", dettaglio: `il publisher è andato in errore: ${e?.message || e}` };
        }
        r = r && typeof r === "object" ? r : { canale: voce.canale, stato: "errore", dettaglio: "il publisher non ha risposto con un esito" };
        logga({ id: voce.id, canale: voce.canale, colore: voce.colore, colore_effettivo: effettivo, live: modo, ...r });

        // `modo`, non live: se il cancello ha degradato a DRY-RUN, la voce NON è stata pubblicata e
        // non va marcata come tale (altrimenti sparirebbe dal calendario senza essere mai uscita).
        if (modo && r.stato === "inviato") {
          conti.pubblicate++;
          // AR-209 (a) — LA TRACCIA, PRIMA DI TOCCARE IL CALENDARIO.
          // L'altro esecutore (esegui-azione.mjs) scriveva una riga in DECISIONI.md a ogni invio
          // reale; l'autopilota no, e una pubblicazione vera non lasciava niente di ricostruibile da
          // terzi. La riga la costruisce il pezzo condiviso, così le due strade scrivono lo stesso.
          tracciaPubblicazione(voce, r.stato, decisioni);
          // AR-209 (b) — lo stato deve cambiare (altrimenti la voce si ripubblica), ma la storia di
          // com'era NON si cancella: le si mette accanto una riga di storico.
          voce.storico = conStorico(voce, { quando: timbroMinuto(), statoPrima: voce.stato, esito: r.stato });
          voce.stato = "pubblicato";
          voce.pubblicatoIl = new Date().toISOString();
          // AR-193 — il riferimento del contenuto uscito: senza, il suo risultato non si legge mai.
          if (r.riferimento) voce.riferimento = String(r.riferimento);
          delete voce.errore;
          // AR-398 — SUBITO sul disco. Se non si riesce a scrivere che è uscito, il giro si ferma:
          // continuare vorrebbe dire rischiare di rimandare tutto al giro dopo.
          if (!salva(voce)) {
            conti.interrotto = "calendario non salvabile dopo un invio";
            log(`⛔ ${voce.id} è USCITO ma il calendario non si è salvato: mi fermo qui, così niente parte due volte.`);
            break;
          }
        } else if (modo && r.stato === "errore") {
          conti.errori++;
          voce.errore = { quando: timbroMinuto(), dettaglio: String(r.dettaglio || ""), incerto: Boolean(r.incerto) };
          if (r.incerto) {
            // La richiesta può essere arrivata: non si rimanda da sola. La guarda una persona.
            conti.incerti++;
            voce.storico = [...(Array.isArray(voce.storico) ? voce.storico : []), { quando: voce.errore.quando, da: voce.stato, a: "da-verificare", esito: "incerto" }];
            voce.stato = "da-verificare";
            log(`❓ ${voce.id} (${voce.canale}): ${r.dettaglio} → «da-verificare»: controlla a mano se è uscito, poi rimetti «programmato» se no.`);
          } else {
            log(`❌ ${voce.id} (${voce.canale}): ${r.dettaglio} → resta «programmato», riprova al giro dopo.`);
          }
          salva(voce);
        } else if (r.stato === "errore") {
          conti.errori++;
          log(`❌ ${voce.id} (${voce.canale}): ${r.dettaglio}`);
        }
      }
    } else {
      log(`Nessuna voce in scadenza (oggi ${oggiISO()}).`);
    }

    // AR-193 (b) — IL RITORNO: le voci uscite che a 24 ore o a 7 giorni devono essere lette, con
    // la stessa regola del guardiano dei KPI. Il lettore di un canale è nel punto d'aggancio di
    // publishers/index.mjs; finché manca (servono le chiavi social), lo si dice, non si finge.
    const ora = Date.now();
    const tutteLeVoci = leggiCalendario(calendario);
    const dovute = pubblicazioniSenzaRitorno({ voci: tutteLeVoci, adessoMs: ora }).problemi.filter((p) => p.tipo === "mai-letto");
    const senzaLettore = new Set();
    for (const p of dovute) {
      const voce = tutteLeVoci.find((v) => String(v.id ?? "").trim() === p.id);
      const leggi = voce ? lettori(voce.canale) : null;
      if (!voce || !String(voce.riferimento ?? "").trim() || typeof leggi !== "function") {
        senzaLettore.add(p.canale);
        conti.lettoriMancanti++;
        continue;
      }
      try {
        const l = await leggi(voce, { log });
        voce.risultati = [...(Array.isArray(voce.risultati) ? voce.risultati : []), { letto_il: l?.letto_il || new Date().toISOString(), metriche: l?.metriche ?? null }];
        if (salvaCalendario(calendario, [voce])) conti.letture++;
      } catch (e) {
        log(`❌ lettura del risultato di ${voce.id} non riuscita: ${e?.message || e}`);
      }
    }
    if (senzaLettore.size) log(`📭 risultati da leggere senza lettore collegato: ${[...senzaLettore].join(", ")} (servono le chiavi del canale).`);
  } finally {
    lock.rilascia();
  }

  // AR-386 — il riepilogo distingue «niente da accodare» da «non ho accodato».
  const parteCoda = conti.daAccodare === 0
    ? "da accodare: nessuna"
    : `accodate ora: ${conti.accodate} su ${conti.daAccodare} da accodare (già in coda: ${conti.giaInCoda} · da correggere per l'onestà: ${conti.daCorreggere} · coda non scrivibile: ${conti.nonScritte})`;
  log(`\n✅ Fatto. ${live ? `pubblicate: ${conti.pubblicate} · bloccate dal consenso: ${conti.bloccate} · ` : ""}${parteCoda} · saltate: ${conti.saltate} · errori: ${conti.errori}${conti.incerti ? ` (da verificare a mano: ${conti.incerti})` : ""}${conti.interrotto ? ` · INTERROTTO: ${conti.interrotto}` : ""}`);
  log(`   log: ${join(logDir, "autopilot-log.jsonl")}${!live ? "  (DRY-RUN: niente è partito davvero; le proposte sono in coda)" : ""}`);
  return conti;
}

// Il CLI parte solo se questo file è LANCIATO, non quando lo importa un test (che deve poter
// leggere normalizzaColore/coloreMax/coloreEffettivo senza far girare lo scheduler).
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, flag] = process.argv.slice(2);
  if (!cmd) await stato();
  else if (cmd === "giro") await giro({ tutto: flag === "--tutto" });
  else { console.log("Comando sconosciuto. Uso: (niente)=stato | giro [--tutto]"); }
}
