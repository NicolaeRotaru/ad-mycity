#!/usr/bin/env node
// 🧠 APPRENDIMENTO-GUARDIANO — il guardiano che misura se la macchina IMPARA DAVVERO o solo ACCUMULA.
//
// IL PROBLEMA CHE RISOLVE (richiesta di Nicola: «fa ancora tanti errori che devo continuare a
// ripeterli»). La macchina CATTURA benissimo le lezioni (centinaia in apprendimento.json) ma non le
// CRISTALLIZZA né le fa rispettare: il tasso di applicazione resta basso, quasi nessuna lezione
// diventa `principio`, e lo stesso errore torna. Questo guardiano rende quel fallimento un NUMERO
// che il giro non può ignorare — stesso schema di allocazione-check / coerenza-fatti: se la salute
// dell'apprendimento è sotto soglia, esce con rc≠0 e giro.sh passa un VINCOLO HARD al motore
// («cristallizza questi errori ricorrenti ADESSO, non loggare la lezione n+1»).
//
// COSA MISURA (sola lettura di apprendimento.json):
//   1) SALUTE dell'archivio: tasso_applicazione, arretrato di cristallizzazione (lezioni mature mai
//      promosse a principio), decadimento fermo (archivio-cimitero), gonfiore (troppe lezioni vive).
//   2) ERRORI RICORRENTI non cristallizzati: raggruppa le lezioni per firma (tag) e trova le aree
//      dove lo stesso tipo di errore è tornato molte volte SENZA mai diventare un principio/gate —
//      dando priorità a quelle nate dalle CORREZIONI di Nicola (`caso_studio_nicola`).
//
// USO:
//   node cervello/apprendimento-guardiano.mjs            -> report umano + exit code (0 sano, 1 malato)
//   node cervello/apprendimento-guardiano.mjs --gate     -> come sopra, pensato per il giro (rc≠0 = vincolo)
//   node cervello/apprendimento-guardiano.mjs --memoria   -> blocco compatto «errori che si ripetono» (per l'iniezione)
//   node cervello/apprendimento-guardiano.mjs --json      -> JSON macchina
//
// Non scrive NULLA. In --memoria non fallisce mai (exit 0): serve solo a portare i segnali nel contesto.

import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lezioniVive } from "./misura-parziale.mjs";
import { oreDaTimbro } from "./ora-piacenza.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Deviabile per le prove (AR-184): il banco del vincolo deve poter mettere in scena un archivio con
// e senza lezioni mature, invece di dipendere da come sta l'archivio vero oggi.
const APPR = process.env.APPRENDIMENTO_FILE || join(ROOT, "MyCity-Vault", "90-Memoria-AI", "auto-coscienza", "apprendimento.json");

const args = process.argv.slice(2);
const MODE_MEMORIA = args.includes("--memoria");
const MODE_JSON = args.includes("--json");
const MODE_VINCOLO = args.includes("--vincolo"); // AR-184: il testo del vincolo, composto dai problemi

// --- soglie di salute (tarate sui dati reali di luglio 2026: 470 lezioni, 3 principi, applic. 0.17) ---
const SOGLIE = {
  tassoApplicazioneMin: 0.3, // sotto = le lezioni non cambiano le decisioni
  arretratoCristallizzazioneMax: 20, // lezioni mature (conf≥0.8 & evidenze≥3) mai promosse a principio
  totaleLezioniMax: 400, // sopra = archivio-cimitero, va potato
  confPrincipio: 0.8,
  evidenzePrincipio: 3,
  // un cluster (per tag) conta come «errore ricorrente non cristallizzato» se:
  clusterMinLezioni: 3, // è tornato in almeno 3 lezioni distinte…
  clusterMinEvidenze: 4, // …oppure ha accumulato almeno 4 evidenze totali
};

// tag che sono ETICHETTE DI PROCESSO, non firme d'errore: non identificano un tipo di bug, li escludiamo
// come chiave di cluster (comparirebbero in cima solo perché generici).
const TAG_GENERICI = new Set([
  "caso-studio", "correzione", "nicola", "processo", "ad", "memoria", "apprendimento",
  "lezione", "generale", "varie", "note",
]);

/** Entro quanti giorni un passo di decadimento conta come «recente». Il motore fa un passo al
 *  massimo ogni 7 giorni per lezione: 14 dà spazio a un giro saltato senza gridare al fermo. */
export const GIORNI_PASSO_RECENTE = 14;

/**
 * Il decadimento sta girando? (AR-766)
 *
 * Si guarda il MOTORE, non il cimitero: quanti passi sono stati fatti di recente (`decaduto_step_il`)
 * e quanto è vicina alla morte la lezione messa peggio. Zero morti con i passi che girano è uno stato
 * NORMALE di un motore lento — 0,15 ogni 7 giorni da 0,8 fa più di due mesi. Zero morti E zero passi
 * è un motore fermo. Sono due cose diverse e vanno dette con parole diverse.
 */
export function passiDecadimento(vive, adesso = null) {
  // L'ora NON si conta a mano (lezione già pagata: `ora-scritta-a-mano-nel-cervello`). Un timbro va
  // letto col fuso della SUA data — un giorno scritto come 24 ore fisse sbaglia di un'ora due volte
  // l'anno, e sbaglia proprio in inverno, quando nessuno sta guardando.
  const adessoMs = adesso ? new Date(adesso).getTime() : Date.now();
  const oreSoglia = GIORNI_PASSO_RECENTE * 24;
  let passiRecenti = 0;
  let minConfidenza = null;
  for (const l of vive) {
    if (!l) continue;
    const ore = oreDaTimbro(l.decaduto_step_il, adessoMs); // null = non leggibile, ≠ «zero ore fa»
    if (ore !== null && ore >= 0 && ore <= oreSoglia) passiRecenti++;
    const c = Number(l.confidenza);
    if (Number.isFinite(c) && (minConfidenza === null || c < minConfidenza)) minConfidenza = c;
  }
  return {
    passiRecenti,
    fermo: passiRecenti === 0,
    minConfidenza: minConfidenza === null ? null : Math.round(minConfidenza * 100) / 100,
  };
}

export function leggiAppr() {
  try {
    if (!existsSync(APPR)) return null;
    return JSON.parse(readFileSync(APPR, "utf8"));
  } catch {
    return null;
  }
}

// Carica e analizza in un colpo — usato sia dalla CLI sotto sia da contesto-lezioni.mjs (import).
// Non lancia mai: se il file manca/è rotto torna null.
export function caricaEAnalizza() {
  const d = leggiAppr();
  return d ? analizza(d) : null;
}

function tronca(s, n) {
  const t = String(s || "").replace(/\s+/g, " ").replace(/\*\*/g, "").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
}

// AR-958 — `adesso` è l'istante in cui si giudica. Senza, vale l'orologio vero, com'era. Serve a
// giudicare l'archivio vero nel momento in cui il motore ha lavorato: prima l'unico modo di
// rifare quel giudizio era aspettare che il motore lavorasse ancora, e a macchina ferma la prova
// pretendeva un «gira» che sarebbe stato falso.
export function analizza(dati, { adesso = null } = {}) {
  const tutte = Array.isArray(dati?.lezioni) ? dati.lezioni : [];
  // AR-362 — «vive» arriva dalla porta unica, non da un filtro scritto qui. La definizione è la
  // stessa che usano tasso-lezioni e cristallizza: prima erano tre (476 / 471 / 381) sullo stesso file.
  const partizione = lezioniVive(dati);
  const vive = partizione.lista;
  const principi = tutte.filter((l) => l && l.stato === "principio");
  const meta = dati?.meta || {};

  // Il tasso di applicazione: dal meta se c'è, altrimenti MISURATO qui.
  //
  // AR-362 — la misura indipendente era rotta da un cambio di tipo mai propagato: `Number(l.usi) > 0`
  // su un `usi` che è un ARRAY di oggetti (`usi.push({quando, ref})`) dà NaN, quindi il confronto era
  // sempre falso. Misurato il 29/7: il fallback diceva 0 lezioni usate mentre quelle con `usi` non
  // vuoto erano 6. Il guardiano che deve giudicare l'apprendimento non aveva nessun numero suo — si
  // limitava a ripetere quello scritto da chi sta giudicando. `usiDiUnaLezione` legge entrambe le forme.
  let tasso = Number(meta.tasso_applicazione);
  let tassoMisuratoQui = false;
  if (!Number.isFinite(tasso)) {
    tasso = partizione.tasso_usi;
    tassoMisuratoQui = true;
  }

  // arretrato di cristallizzazione: lezioni MATURE (conf & evidenze da principio) ma ancora NON principio
  const mature = vive.filter(
    (l) =>
      Number(l.confidenza) >= SOGLIE.confPrincipio &&
      Number(l.evidenze) >= SOGLIE.evidenzePrincipio &&
      l.stato !== "principio",
  );

  const decadute = Number(meta.decadute ?? tutte.filter((l) => l?.stato === "decaduta").length) || 0;

  // --- clustering per firma d'errore ---
  // Escludiamo (a) le etichette-processo note e (b) i tag TROPPO frequenti (>18% delle lezioni):
  // quelli sono CATEGORIE (es. «pannello», «tech»), non firme di un tipo d'errore specifico.
  const freq = new Map();
  for (const l of vive) for (const t of Array.isArray(l.tag) ? l.tag : []) freq.set(t, (freq.get(t) || 0) + 1);
  const sogliaCategoria = Math.max(30, Math.round(vive.length * 0.18));
  const escluso = (t) => !t || TAG_GENERICI.has(String(t).toLowerCase()) || (freq.get(t) || 0) > sogliaCategoria;

  const perTag = new Map();
  for (const l of vive) {
    for (const t of Array.isArray(l.tag) ? l.tag : []) {
      if (escluso(t)) continue;
      if (!perTag.has(t)) perTag.set(t, []);
      perTag.get(t).push(l);
    }
  }
  const clusters = [...perTag.entries()]
    .map(([tag, ls]) => ({
      tag,
      lezioni: ls.length,
      evidenze: ls.reduce((a, l) => a + (Number(l.evidenze) || 0), 0),
      daNicola: ls.filter((l) => l.caso_studio_nicola).length,
      cristallizzato: ls.some((l) => l.stato === "principio"),
      esempio: tronca(ls.slice().sort((a, b) => (Number(b.evidenze) || 0) - (Number(a.evidenze) || 0))[0]?.testo, 150),
      piu_forte: ls.slice().sort((a, b) => (Number(b.evidenze) || 0) - (Number(a.evidenze) || 0))[0]?.id || null,
    }))
    .filter((c) => !c.cristallizzato && (c.lezioni >= SOGLIE.clusterMinLezioni || c.evidenze >= SOGLIE.clusterMinEvidenze))
    // «dolore» = quante volte è tornato, con peso doppio alle correzioni di Nicola
    .sort((a, b) => b.evidenze + b.lezioni + b.daNicola - (a.evidenze + a.lezioni + a.daNicola));

  // --- verdetti di salute ---
  // AR-184 — ogni problema nasce INSIEME al comando che lo chiude. Prima il giro scriveva un rimedio
  // fisso («promuovi 2-3 lezioni mature») guardando lo stato di un giorno di luglio: le mature sono
  // finite e il vincolo è rimasto, rosso per sempre e ineseguibile. Qui il testo e il rimedio sono la
  // stessa riga, quindi un problema che sparisce si porta via anche il suo ordine.
  const azioni = [];
  const problema = (tipo, testo, comando) => azioni.push({ tipo, testo, comando });
  if (tasso < SOGLIE.tassoApplicazioneMin)
    problema(
      "tasso",
      `tasso di applicazione ${(tasso * 100).toFixed(0)}% < ${SOGLIE.tassoApplicazioneMin * 100}% — le lezioni NON cambiano le decisioni (sono note, non comportamento).`,
      `per OGNI lezione che hai davvero usato in questo giro: node cervello/tasso-lezioni.mjs applica <id-lezione> "<dove l'hai usata>"`,
    );
  if (mature.length > SOGLIE.arretratoCristallizzazioneMax)
    problema(
      "mature",
      `${mature.length} lezioni MATURE (conf≥${SOGLIE.confPrincipio} & evidenze≥${SOGLIE.evidenzePrincipio}) mai promosse a principio — la cristallizzazione è ferma (solo ${principi.length} principi su ${vive.length} lezioni).`,
      `node cervello/cristallizza-apprendimento.mjs --applica (promuove le più provate, 5 per volta; senza --applica mostra quali)`,
    );
  if (vive.length > SOGLIE.totaleLezioniMax && decadute === 0) {
    // AR-766: «0 decadute» NON vuol dire «il decadimento non gira». Il motore toglie 0,15 di
    // confidenza ogni 7 giorni e uccide sotto 0,3: da 0,8 servono più di due mesi per la prima
    // morte. Giudicare il motore dal conto dei morti è come dire che una pentola non scalda perché
    // l'acqua non bolle ancora. Qui si guarda il MOTORE — i passi fatti — e non solo il risultato.
    const p = passiDecadimento(vive, adesso);
    if (p.fermo)
      problema(
        "decadimento-fermo",
        `${vive.length} lezioni vive, 0 decadute e nessun passo di decadimento negli ultimi ${GIORNI_PASSO_RECENTE} giorni — il decadimento è FERMO davvero: l'archivio è un cimitero. Va potato.`,
        `node cervello/cristallizza-apprendimento.mjs --applica (è lui che fa i passi di decadimento: se non gira da ${GIORNI_PASSO_RECENTE} giorni, non l'ha lanciato nessuno)`,
      );
    else
      problema(
        "archivio-grande",
        `${vive.length} lezioni vive e 0 decadute, ma il decadimento GIRA: ${p.passiRecenti} passi negli ultimi ${GIORNI_PASSO_RECENTE} giorni, la più vicina alla soglia è a confidenza ${p.minConfidenza} (muore sotto 0,3). Non è fermo, è lento — l'archivio è troppo grande e le prime morti devono ancora arrivare.`,
        `node cervello/pota-apprendimento.mjs (mostra cosa toglierebbe), poi node cervello/pota-apprendimento.mjs --applica`,
      );
  }
  const ricorrentiGravi = clusters.filter((c) => c.evidenze >= 8 || c.daNicola >= 5);
  if (ricorrentiGravi.length) {
    const peggiori = ricorrentiGravi
      .slice(0, 3)
      .map((c) => `«${c.tag}» (${c.lezioni} lezioni, ${c.evidenze} ripetizioni, ${c.daNicola} da Nicola)`)
      .join("; ");
    problema(
      "ricorrenti",
      `errori che si RIPETONO senza mai diventare un gate — i 3 peggiori: ${peggiori}. Ognuno va cristallizzato alla radice, non riloggato.`,
      // Non esiste un comando che promuova UNA lezione scelta: lo dico invece di inventarlo. Si chiude
      // quando una lezione di quell'area diventa principio, e il principio vale se ha un freno vero.
      `per ciascuna area — ${ricorrentiGravi
        .slice(0, 3)
        .map((c) => `«${c.tag}» (lezione più provata: ${c.piu_forte || "—"})`)
        .join(", ")} — scrivi il freno con node cervello/lezione-nuova.mjs --fonte "…" --testo "…" --regola "…" --gate "<comando che diventa rosso se l'errore torna>" e provalo con node cervello/gate-veri.mjs; poi node cervello/cristallizza-apprendimento.mjs --applica porta a principio la lezione, se è matura`,
    );
  }
  const problemi = azioni.map((a) => a.testo);

  return {
    tutte,
    vive,
    principi,
    tasso,
    // AR-362: chi legge deve sapere se questo tasso è la misura del guardiano o l'eco di quella
    // scritta da chi viene giudicato — e su quante lezioni è stata fatta.
    tasso_misurato_qui: tassoMisuratoQui,
    tasso_indipendente: partizione.tasso_usi,
    vive_con_usi: partizione.con_usi,
    partizione,
    mature,
    decadute,
    clusters,
    problemi,
    problemi_azioni: azioni, // AR-184: ogni problema col comando che lo chiude
    sano: problemi.length === 0,
  };
}

/**
 * AR-184 — IL VINCOLO SI COMPONE DAI PROBLEMI CHE CI SONO, NON DA QUELLI CHE C'ERANO A LUGLIO.
 *
 * Un problema, una riga, il suo comando accanto. Archivio sano → "" (nessun vincolo). La porta delle
 * lezioni nuove (AR-651) resta in coda perché vale per tutti i problemi: non si chiude niente
 * scrivendo l'ennesima lezione uguale a mano.
 */
export function vincoloApprendimento(analisi) {
  const azioni = Array.isArray(analisi?.problemi_azioni) ? analisi.problemi_azioni : [];
  if (!azioni.length) return "";
  const righe = azioni.map((a, i) => `${i + 1}. ${a.testo}\n   → si chiude così: ${a.comando}`);
  return (
    `⛔ APPRENDIMENTO FERMO — ${azioni.length} ${azioni.length === 1 ? "problema misurato" : "problemi misurati"} adesso dal guardiano, ognuno col comando che lo chiude:\n` +
    righe.join("\n") +
    `\nNON loggare l'ennesima lezione uguale: una lezione nuova si scrive SOLO dalla porta (AR-651), \`node cervello/lezione-nuova.mjs\` — il numero lo conia lei.`
  );
}

// ---------------------------------------------------------------------------
// CLI: gira solo se lanciato direttamente (`node apprendimento-guardiano.mjs`), non quando importato.
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (!isMain) {
  // importato da un altro modulo (es. contesto-lezioni.mjs): esporta le funzioni e basta, niente CLI.
} else {
const dati = leggiAppr();

// --- modalità VINCOLO (AR-184): il testo per il giro. Contratto AR-322: 0 sano · 1 malato · 2 cieco ---
if (MODE_VINCOLO) {
  if (!dati) {
    console.log(`⚪ apprendimento.json assente o illeggibile (${APPR}): non ho potuto misurare.`);
    process.exit(2);
  }
  const r = analizza(dati);
  if (r.sano) {
    console.log("✅ Apprendimento sano: nessun vincolo.");
    process.exit(0);
  }
  console.log(vincoloApprendimento(r));
  process.exit(1);
}

if (!dati) {
  if (MODE_JSON) process.stdout.write(JSON.stringify({ esito: "assente" }));
  else if (!MODE_MEMORIA) console.log("apprendimento.json assente o illeggibile — niente da controllare.");
  process.exit(0); // fail-safe: mai rompere un giro per un file mancante
}

const r = analizza(dati);

// --- modalità MEMORIA: blocco compatto da iniettare nel contesto (mai fallisce) ---
if (MODE_MEMORIA) {
  const top = r.clusters.slice(0, 5);
  if (top.length) {
    const righe = top.map(
      (c) => `- ${c.tag}: ${c.lezioni} lezioni, ${c.evidenze} ripetizioni${c.daNicola ? `, ${c.daNicola} da correzioni di Nicola` : ""} — mai cristallizzato in un gate.`,
    );
    process.stdout.write(
      "⛔ ERRORI CHE SI RIPETONO (cristallizzali in un principio/gate — NON loggare l'ennesima lezione uguale):\n" +
        righe.join("\n") +
        "\n",
    );
  }
  process.exit(0);
}

// --- modalità JSON ---
if (MODE_JSON) {
  process.stdout.write(
    JSON.stringify(
      {
        esito: r.sano ? "sano" : "malato",
        tasso_applicazione: r.tasso,
        lezioni_vive: r.vive.length,
        principi: r.principi.length,
        arretrato_cristallizzazione: r.mature.length,
        decadute: r.decadute,
        problemi: r.problemi,
        errori_ricorrenti: r.clusters.slice(0, 10),
      },
      null,
      2,
    ),
  );
  process.exit(r.sano ? 0 : 1);
}

// --- modalità REPORT umano (default / --gate) ---
console.log("🧠 SALUTE DELL'APPRENDIMENTO");
console.log(`   lezioni vive: ${r.vive.length} · principi: ${r.principi.length} · decadute: ${r.decadute}`);
console.log(`   tasso di applicazione: ${(r.tasso * 100).toFixed(0)}%`);
console.log(`   arretrato di cristallizzazione (mature mai promosse): ${r.mature.length}`);
console.log("");
if (r.clusters.length) {
  console.log("🔁 ERRORI CHE SI RIPETONO (per firma, non ancora cristallizzati in un principio/gate):");
  for (const c of r.clusters.slice(0, 10)) {
    console.log(
      `   ${c.tag.padEnd(18)} lezioni:${String(c.lezioni).padStart(3)}  ripetizioni:${String(c.evidenze).padStart(3)}  da-Nicola:${c.daNicola}`,
    );
  }
  console.log("");
}
if (r.sano) {
  console.log("✅ Apprendimento sano.");
  process.exit(0);
} else {
  console.log("❌ APPRENDIMENTO MALATO — la macchina accumula ma non impara:");
  for (const p of r.problemi) console.log(`   • ${p}`);
  console.log("");
  console.log("→ Azione: promuovi a `principio` le lezioni mature con più evidenze (cambia il mansionario/");
  console.log("  sentinella), e per ogni area ricorrente qui sopra crea un GATE che blocca l'errore alla radice.");
  process.exit(1);
}
} // fine blocco isMain
