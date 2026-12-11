#!/usr/bin/env node
// 🛑 FRENO DELLA RICERCA — la porta che ogni ricerca nuova deve attraversare prima di partire.
//
// AR-598 — la regola firmata da Nicola il 10/8 dice: finché si apre più di quanto si chiude (tasso di
// chiusura sotto 1) non si aprono ricerche nuove, «niente radiografie». Il freno esisteva
// (`tasso-chiusura.mjs --gate`) ma era cablato in UN ingresso solo, il giro. Le cinque radiografie —
// quelle che producono più difetti nuovi di tutte — non lo guardavano: il 13/8 ne girava una col freno
// rosso, e nel suo referto il semaforo non compariva da nessuna parte.
//
// Perché un modulo e non la riga del giro ricopiata in cinque file: il giudizio sul freno è UNO
// (`gateBocciato` di tasso-chiusura, che il giro già usa) e qui si decide solo cosa vuol dire per una
// porta. I workflow non possono importare niente (il motore li rifiuta, AR-780) e non leggono il
// disco: per questo lanciano QUESTO comando come primo passo e si fermano se dice `fermo`. La
// decisione resta qui, scritta una volta; nei workflow c'è solo la chiamata.
//
// Il censimento delle porte è chiuso: ogni workflow in `.claude/workflows/` sta in PORTE_DI_RICERCA o
// in PORTE_CHE_NON_CERCANO col perché. Un workflow nuovo che non è in nessuna delle due fa diventare
// rossa la prova (cervello/test/freno-su-ogni-porta.test.mjs): una radiografia nuova non può nascere
// fuori dal freno senza che si veda.
//
// Uso:
//   node cervello/freno-ricerca.mjs --porta <nome-workflow> --json   → il verdetto per quella porta
//
// NON è un guardiano col codice d'uscita, e apposta: il verdetto sta nel JSON (`stato`, `fermo`) e lo
// legge il workflow, che è lui il cancello (`if (!FRENO || FRENO.fermo !== false) return`). Chi lancia
// il comando è un agente dentro il workflow: un'uscita 1 gli sembrerebbe un errore da aggirare, mentre
// un campo `fermo: true` è una risposta. Per questo esce sempre normale, anche quando dice «fermo».
//
// 🟢 Sola lettura: chiede il verdetto a tasso-chiusura con `--sola-lettura`, non riscrive il referto.

import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));

/** Le porte che aprono ricerche nuove (producono difetti nuovi): il freno le riguarda. */
export const PORTE_DI_RICERCA = Object.freeze({
  "radiografia-totale": "tutti gli organi della macchina in tre giri: la più grande fabbrica di difetti nuovi",
  radiografia: "radiografia del marketplace in una sessione",
  "auto-radiografia": "la macchina che si radiografa da sola",
  "audit-design": "radiografia del design del marketplace",
  "audit-pannello": "radiografia del Pannello",
});

/** Le porte che NON aprono ricerche: riparano, preparano riparazioni o propongono mosse di business. */
export const PORTE_CHE_NON_CERCANO = Object.freeze({
  "giro-operativo": "propone mosse di business sui dati reali, non apre difetti",
  "ondata-sito": "ripara difetti già trovati",
  "ondata-snella": "ripara difetti già trovati",
  prediagnosi: "scrive la ricetta di difetti già aperti: prepara la chiusura, non la ricerca",
});

/**
 * Il verdetto per una porta, dato quello che ha detto il freno.
 *
 * `rc` è l'uscita di `tasso-chiusura.mjs --gate` (0 passa · 1 bocciato · 2 cieco); `referto` è il suo
 * JSON, se leggibile. Un freno cieco NON ferma (stessa regola del giro: un cantiere illeggibile non è
 * una bocciatura) ma si dice. Una porta che nessuno ha censito è cieca anche lei: non so se cerca.
 *
 * @returns {{porta:string, ricerca:boolean|null, stato:"libero"|"fermo"|"cieco", fermo:boolean, detto:string}}
 */
export function decidiPorta(porta, { rc = null, referto = null } = {}) {
  const nome = String(porta || "").trim();
  if (Object.hasOwn(PORTE_CHE_NON_CERCANO, nome)) {
    return { porta: nome, ricerca: false, stato: "libero", fermo: false, detto: `questa porta non apre ricerche (${PORTE_CHE_NON_CERCANO[nome]}): il freno non la riguarda` };
  }
  if (!Object.hasOwn(PORTE_DI_RICERCA, nome)) {
    return {
      porta: nome,
      ricerca: null,
      stato: "cieco",
      fermo: true,
      detto: `porta «${nome || "(senza nome)"}» non censita in cervello/freno-ricerca.mjs: dichiarala fra le porte di ricerca o fra quelle che non cercano, col perché. Finché non si sa se cerca, non parte.`,
    };
  }
  const conto = referto && typeof referto === "object" && referto.detto ? ` — ${referto.detto}` : "";
  if (rc === 1) {
    return {
      porta: nome,
      ricerca: true,
      stato: "fermo",
      fermo: true,
      detto: `FRENO TIRATO: si apre più di quanto si chiude${conto}. Regola firmata da Nicola il 10/8: niente radiografie finché il tasso di chiusura è sotto 1 (o i registri sono bucati). Spendi il turno a chiudere difetti già nel cantiere.`,
    };
  }
  if (rc === 0) {
    return { porta: nome, ricerca: true, stato: "libero", fermo: false, detto: `freno libero${conto}: la ricerca può partire` };
  }
  return {
    porta: nome,
    ricerca: true,
    stato: "cieco",
    fermo: false,
    detto: `il freno non ha potuto contare (tasso-chiusura rc=${rc ?? "?"}): non è un via libera, ma un cantiere illeggibile non ferma la ricerca — dillo nel referto`,
  };
}

/** Chiede il verdetto al freno vero, in sola lettura. */
export function chiediAlFreno({ eseguibile = process.execPath, script = join(QUI, "tasso-chiusura.mjs") } = {}) {
  const r = spawnSync(eseguibile, [script, "--gate", "--json", "--sola-lettura"], { encoding: "utf8", timeout: 60_000 });
  if (r.error) return { rc: 2, referto: null };
  let referto = null;
  try {
    referto = JSON.parse(r.stdout || "");
  } catch {
    referto = null;
  }
  return { rc: r.status, referto };
}

function main() {
  const a = process.argv.slice(2);
  const i = a.indexOf("--porta");
  const porta = i >= 0 ? a[i + 1] : "";
  const json = a.includes("--json");
  const giudizio = Object.hasOwn(PORTE_DI_RICERCA, String(porta || "").trim()) ? chiediAlFreno() : {};
  const v = decidiPorta(porta, giudizio);
  if (json) console.log(JSON.stringify(v));
  else console.log(`${v.fermo ? "🛑" : v.stato === "cieco" ? "⚪" : "✅"} ${v.porta}: ${v.detto}`);
}

const lanciato = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (lanciato) main();
