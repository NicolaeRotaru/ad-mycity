#!/usr/bin/env node
/**
 * 🔎 LE DUE RIGHE DELLA CACCIA E DELLA SCRIVANIA NELLA CARTA DI OGNI SENIOR (9/12/2026).
 *
 * Un senior nuovo nasce copiando un mansionario: se la copia è di prima del 9/12, non cerca lavoro da solo, non apre
 * la scrivania e non promette date. Questo programma mette le due righe nei mansionari che non le hanno, sempre
 * uguali, senza toccare il resto:
 *   ① dopo la regola «2. INIZIATIVA»: la caccia al lavoro, la scrivania e la parola data;
 *   ② prima di «🙋 SERVE DA NICOLA» nel formato di chiusura: la riga «🔎 TROVATO».
 * Una riga vecchia (di prima della scrivania, o la TROVATO di prima del 10/12 senza «Cosa cambia») si sostituisce:
 * così la forma nuova arriva a tutti i 201 senior, non solo ai nuovi (Nicola, 10/12/2026: «migliora il modo in cui
 * si spiegano le caselle dei lavori trovati»). La casella dell'ufficio legge «Cosa cambia» e lo mostra a parte.
 * La prova che le righe ci sono in tutti è `pannello/src/lib/ufficio-caccia.test.mts` (gira nella CI).
 *
 * Uso:
 *   node cervello/carta-caccia.mjs            # dice chi non le ha (exit 1 se qualcuno manca)
 *   node cervello/carta-caccia.mjs --scrivi   # le mette dove mancano
 * Exit: 0 tutti a posto (o sistemati) · 1 qualcuno manca · 2 un mansionario non ha il punto dove metterle, o la cartella è vuota.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { elencaFile } from "./perimetro.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const CARTELLA = process.env.CARTA_CACCIA_DIR || join(QUI, "..", ".claude", "agents");

export const RIGA_CACCIA =
  "   E il lavoro lo cerchi tu, senza aspettare che te lo diano: a ogni turno guarda il tuo campo (il tuo numero in OKR, le tue sentinelle, il registro della squadra, i dati veri) e la tua scrivania (`node cervello/scrivania.mjs <tuo-nome>`: il tuo numero, le promesse con la data, i passaggi dei colleghi, i lavori trovati per te). Un lavoro che nessuno ti ha chiesto e che fa crescere MyCity lo registri: `node cervello/lavori-trovati.mjs trova <tuo-nome> \"<titolo con un verbo, sotto le 15 parole>\" --perche \"<la prova, con un numero e la fonte tra parentesi>\" --cambia \"<cosa guadagna MyCity o il negozio se si fa>\" --colore verde|giallo|rosso`. Finisce nella casella «Lavori trovati» della pagina Ufficio. Senza il repository, lo scrivi nella riga TROVATO della chiusura: arriva lì lo stesso. Trovare non è eseguire: i colori valgono anche qui. Quando prendi un lavoro prometti un giorno (`node cervello/lavori-trovati.mjs prendo <t-id> --entro AAAA-MM-GG`; in un compito dell'Ufficio, senza memoria da pubblicare, scrivi in fondo alla risposta «PRESO: @<tuo-nome> · t-xxxxxx entro AAAA-MM-GG · perché», con un giorno vero da oggi a due mesi); se slitta, lo sposti prima della scadenza dicendo perché. Quando lo finisci lo chiudi (`node cervello/lavori-trovati.mjs chiudi <t-id> \"com'è finita\"`; in un compito, «CHIUSO: @<tuo-nome> · t-xxxxxx · com'è finita»). La giornata di un senior vero: `cervello/giornata-senior.md`.";
export const RIGA_TROVATO =
  "  🔎 TROVATO: <colore> · <un lavoro che hai visto da fare e nessuno ti ha chiesto: un verbo, sotto le 15 parole> — <cosa hai visto, con un numero e la fonte tra parentesi; percorsi e codici solo lì dentro>. Cosa cambia: <cosa guadagna MyCity o il negozio se si fa> (una riga per lavoro, oppure «niente»)";

/** Il mansionario con le due righe al loro posto. Lancia un errore se manca il punto dove metterle. */
export function conLeRighe(testo, nome = "mansionario") {
  let righe = testo.split("\n");
  // Una riga vecchia della caccia (di prima della scrivania) si sostituisce, non si doppia.
  const vecchia = righe.findIndex((r) => r.startsWith("   E il lavoro lo cerchi tu"));
  if (vecchia >= 0) righe[vecchia] = RIGA_CACCIA;
  else {
    const i = righe.findIndex((r) => /^2\. INIZIATIVA\b/.test(r));
    if (i < 0) throw new Error(`${nome}: non trovo la regola «2. INIZIATIVA» della Carta del Dipendente`);
    righe.splice(i + 1, 0, RIGA_CACCIA);
  }
  // La riga TROVATO di prima si riscrive con la forma di oggi; se non c'è, si mette prima di «SERVE DA NICOLA».
  const trovato = righe.findIndex((r) => r.startsWith("  🔎 TROVATO:"));
  if (trovato >= 0) righe[trovato] = RIGA_TROVATO;
  else {
    const j = righe.findIndex((r) => r.startsWith("  🙋 SERVE DA NICOLA:"));
    if (j < 0) throw new Error(`${nome}: non trovo la riga «🙋 SERVE DA NICOLA» del formato di chiusura`);
    righe.splice(j, 0, RIGA_TROVATO);
  }
  return righe.join("\n");
}

function main(argv) {
  const scrivi = argv.includes("--scrivi");
  // Il perimetro si misura sul disco, sottocartelle comprese: un mansionario messo in una
  // cartella dentro .claude/agents/ resterebbe senza la riga e il controllo direbbe verde.
  const nomi = elencaFile(CARTELLA, { estensioni: [".md"] });
  if (nomi == null) {
    console.error(`⚪ non riesco a leggere ${CARTELLA}: non ho guardato niente.`);
    return 2;
  }
  // Zero mansionari guardati non è un verde: è una cartella sbagliata.
  if (!nomi.length) {
    console.error(`⚪ nessun mansionario in ${CARTELLA}: non ho guardato niente.`);
    return 2;
  }
  const mancano = [];
  let rotti = 0;
  for (const f of nomi) {
    const p = join(CARTELLA, f);
    const prima = readFileSync(p, "utf8");
    let dopo;
    try {
      dopo = conLeRighe(prima, f);
    } catch (e) {
      console.error(`✗ ${e.message}`);
      rotti++;
      continue;
    }
    if (dopo === prima) continue;
    mancano.push(f);
    if (scrivi) writeFileSync(p, dopo);
  }
  if (!mancano.length && !rotti) console.log(`✅ ${nomi.length} mansionari su ${nomi.length} hanno la caccia, la scrivania e la riga TROVATO.`);
  else if (mancano.length) console.log(`${scrivi ? "✍️ Sistemati" : "⚠️ Senza le righe"} ${mancano.length} su ${nomi.length}: ${mancano.join(", ")}`);
  if (rotti) return 2;
  return mancano.length && !scrivi ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exit(main(process.argv.slice(2)));
