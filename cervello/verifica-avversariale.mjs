#!/usr/bin/env node
// 🥊 VERIFICA-AVVERSARIALE — il gate che smaschera l'auto-verifica FINTA.
//
// IL PROBLEMA (sonda «auto-verifica», 2026-07-24): la "verifica avversariale a 3 livelli" vive solo
// come prosa; nessuno script lancia un revisore ostile e la stessa istanza si auto-promuove. Prova:
// l'ultima auto-analisi.json ha voto_fiducia 90, `refutazione:"Nessuna entità nuova inventata…"`
// (boilerplate) e ~0 errori sostanziali catturati, contro 376 correzioni di Nicola. Un'auto-analisi
// che trova SEMPRE "tutto ok" non è una verifica: è un timbro.
//
// COSA FA (sola lettura di auto-analisi.json): giudica se l'ULTIMA auto-analisi è una REFUTAZIONE VERA
// o un timbro vuoto. Se è vuota, esce rc≠0 e giro.sh passa un VINCOLO HARD al motore che gli impone di
// fare, in QUESTO giro, una refutazione con le unghie (mettere in dubbio i propri numeri/entità, citarne
// la fonte o declassarli). Non è ancora un SECONDO agente indipendente (quello richiede la coda-lavori
// del worker) — è il gradino intermedio: da "verifica di esistenza" a "verifica di sostanza".
//
// USO:
//   node cervello/verifica-avversariale.mjs           -> report umano + exit (0 vera, 1 vuota)
//   node cervello/verifica-avversariale.mjs --gate     -> per il giro: se vuota stampa il VINCOLO su stdout, rc 1
//   node cervello/verifica-avversariale.mjs --json      -> output macchina
//
// Fail-safe: se auto-analisi.json manca/è illeggibile → exit 0 (l'esistenza la copre il gate AR-014,
// non tocca a questo bloccare). Non scrive nulla.

import { readFileSync, existsSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const AA = process.env.AUTO_ANALISI_FILE || join(ROOT, "MyCity-Vault", "90-Memoria-AI", "auto-coscienza", "auto-analisi.json");

// boilerplate = una refutazione che dichiara "niente da vedere" senza mostrare un dubbio vero
const BOILERPLATE = /^\s*(nessun|nessuna|tutto\s+ok|niente\s+da|non\s+ho\s+trovato|zero\s+error|nulla\s+da)/i;
// marcatori che una refutazione ha DAVVERO messo in dubbio qualcosa e riportato l'esito.
// AR-174: «ho provato a smontare/demolire» e «punto debole» sono le forme che le refutazioni vere di
// questa casa usano (lette sull'auto-analisi del 16/11: tre affermazioni smontate e un punto debole
// dichiarato). Senza, quella refutazione risultava «senza sostanza».
const SFIDA = /(ho\s+messo\s+in\s+(dubbio|discussione)|ho\s+ricalcolat|ho\s+corrett|si\s+è\s+rivelat|era\s+sbagliat|ho\s+declassat|contraddi|non\s+torna|ho\s+trovato\s+un|fonte\s+manca|senza\s+fonte|ho\s+rimosso|ho\s+ridotto|smentit|ho\s+provato\s+a\s+(smontare|demolire)|punto\s+debole)/i;
// un "errore" che parla del PROCESSO del giro (loop/ripetizione/invocazione), non del LAVORO/DATI
const PROCESSO = /(giro|passaggi|loop|invocazion|ripetut|a\s+vuoto|identico|cadenza|sessione)/i;

/**
 * AR-174 — il giudizio, puro: dall'auto-analisi al verdetto.
 *
 * Il difetto: `timbroCieco` veniva calcolato «per il report» e non toccava il codice di uscita. E la
 * definizione che contava (`vuota`) guardava la FORMA: una refutazione lunga, che non attacca con
 * «nessun…/tutto ok», passava anche se non metteva in dubbio niente — con voto 90 e zero errori.
 *
 * Adesso il timbro cieco è un freno: confidenza ≥ 80, ZERO errori dichiarati e una refutazione senza
 * un solo segno di sfida → il vincolo hard scatta, anche se la prosa non è boilerplate.
 *
 * @param {any} j il contenuto di auto-analisi.json
 * @returns {{esito: "vera"|"vuota"|"timbro-cieco", blocca: boolean, voto_fiducia: number|null,
 *   refutazione_vuota: boolean, errori_sostanziali: boolean, errori_dichiarati: number, timbro_cieco: boolean, data_auto_analisi: string|null}}
 */
export function giudicaAutoAnalisi(j) {
  const refut = String(j?.refutazione || "").trim();
  const voto = Number(j?.voto_fiducia);
  const errori = Array.isArray(j?.errori_giro) ? j.errori_giro : Array.isArray(j?.errori) ? j.errori : [];

  // (1) la refutazione è vuota/boilerplate?
  const refutVuota = !refut || refut.length < 60 || (BOILERPLATE.test(refut) && !SFIDA.test(refut));

  // (2) gli errori catturati sono sostanziali o solo note di processo?
  const testoErrori = errori.map((e) => (typeof e === "string" ? e : JSON.stringify(e))).join(" ");
  const erroriSostanziali = errori.length > 0 && !(PROCESSO.test(testoErrori) && !SFIDA.test(testoErrori));

  // (3) confidenza alta + zero errori dichiarati + nessun segno di sfida = il timbro «sempre tutto ok».
  // Non chiede che la prosa sia boilerplate: una refutazione lunga e cortese che non sfida niente è
  // lo stesso timbro, scritto meglio.
  const timbroCieco = Number.isFinite(voto) && voto >= 80 && errori.length === 0 && !SFIDA.test(refut);

  const vuota = refutVuota && !erroriSostanziali;
  const blocca = vuota || timbroCieco;
  return {
    esito: vuota ? "vuota" : timbroCieco ? "timbro-cieco" : "vera",
    blocca,
    data_auto_analisi: j?.data || null,
    voto_fiducia: Number.isFinite(voto) ? voto : null,
    refutazione_vuota: refutVuota,
    errori_sostanziali: erroriSostanziali,
    errori_dichiarati: errori.length,
    timbro_cieco: timbroCieco,
  };
}

/** Il testo del vincolo hard che il giro passa al motore quando il giudizio blocca. */
export function vincoloDa(report) {
  const voto = report.voto_fiducia ?? "?";
  const perche = report.timbro_cieco && !report.refutazione_vuota
    ? `TIMBRO CIECO: voto_fiducia ${voto} con zero errori dichiarati e una refutazione che non mette in dubbio niente di preciso (nessun numero ricalcolato, nessuna fonte cercata, nessuna affermazione smontata)`
    : `refutazione ${report.refutazione_vuota ? "boilerplate/assente" : "ok"}, errori sostanziali catturati: ${report.errori_sostanziali ? "sì" : "0"}, voto_fiducia ${voto}`;
  return (
    `⛔ AUTO-VERIFICA VUOTA (verifica-avversariale.mjs): l'ultima auto-analisi (${report.data_auto_analisi || "?"}) non ha messo davvero in discussione nulla — ${perche}. ` +
    `Un'auto-analisi che trova SEMPRE «tutto ok» è un timbro, non una verifica. QUESTO giro fai una REFUTAZIONE VERA: prendi i 3 numeri/entità/decisioni più importanti e prova a DEMOLIRLI — ` +
    `per ognuno o citi la FONTE verificabile o lo declassi a ipotesi; scrivi nel campo \`refutazione\` di auto-analisi.json COSA hai messo in dubbio e cosa è sopravvissuto, e in \`errori_giro\` gli errori VERI del lavoro (non note sul giro stesso).`
  );
}

function main(args) {
  const GATE = args.includes("--gate");
  const JSON_OUT = args.includes("--json");
  const fine = (payload, rc = 0) => {
    if (JSON_OUT) process.stdout.write(JSON.stringify(payload, null, 2));
    process.exit(rc);
  };
  if (!existsSync(AA)) fine({ esito: "assente" }, 0);
  let j;
  try {
    j = JSON.parse(readFileSync(AA, "utf8"));
  } catch {
    fine({ esito: "illeggibile" }, 0);
  }
  const report = giudicaAutoAnalisi(j);
  if (JSON_OUT) fine(report, report.blocca ? 1 : 0);
  if (!report.blocca) {
    console.log(`🥊 Auto-verifica: VERA (refutazione con sostanza${report.errori_sostanziali ? " + errori reali catturati" : ""}). ✅`);
    process.exit(0);
  }
  // VUOTA o TIMBRO CIECO → messaggio-vincolo (in --gate va su stdout: giro.sh lo cattura come VERIFICA_VINCOLO)
  const vincolo = vincoloDa(report);
  if (GATE) {
    process.stdout.write(vincolo + "\n");
  } else {
    console.log(`🥊 Auto-verifica: ${report.esito === "timbro-cieco" ? "TIMBRO CIECO (voto alto, zero errori, nessuna sfida)" : "VUOTA (timbro «tutto ok»)"}. ❌`);
    console.log(vincolo);
  }
  process.exit(1);
}

// Il CLI parte solo se il file è LANCIATO: importarlo (le prove) non deve uscire dal processo.
const lanciato = (() => {
  try {
    return Boolean(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();
if (lanciato) main(process.argv.slice(2));
