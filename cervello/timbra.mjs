#!/usr/bin/env node
/**
 * IL CARTELLINO DELLA SQUADRA — ogni senior timbra quando inizia e quando finisce un lavoro.
 * Nicola, 6/12/2026: «dai vita a tutti i dipendenti… autonomo come un vero dipendente».
 *
 * Perché un file a parte e non la SALA-OPERATIVA: la Sala è il canale dove la squadra si parla, ed è già
 * a 182.000 caratteri su 200.000 (oltre, il controllo di leggibilità smette di guardare la coda). Il
 * cartellino porta solo righe corte, una per timbratura, e l'ufficio del Pannello (/ufficio) lo legge
 * insieme alla Sala: chi timbra si vede muovere.
 *
 * Uso:  node cervello/timbra.mjs <senior> FACCIO|FATTO|SERVE "<cosa, in parole semplici>"
 *       node cervello/timbra.mjs <senior> PASSO-A <collega|Nicola> "<cosa passa>"
 *       node cervello/timbra.mjs <senior> AFFIDA-A <collega> "<cosa gli chiede>"
 *
 * AFFIDA-A (Nicola, 11/12/2026: «vorrei che quelle linee collegano i senior che quel senior ha chiesto di
 * lavorare»): chi chiama un collega a lavorare SUBITO, e il collega lavora nello stesso momento. La scrive da
 * sola la guardia di prima della mossa (pre-scrittura.mjs) ogni volta che l'AD affida un lavoro a un senior.
 * Non è un PASSO-A: un passaggio aspetta che il collega lo raccolga, e la caccia dei passaggi caduti nel
 * vuoto (pannello/src/lib/ufficio/caccia.ts) li conta. Un affido invece è già raccolto quando nasce:
 * scritto come PASSO-A, ogni chiamata dell'AD diventerebbe un falso «lavoro mai preso».
 *
 * Rifiuta (exit 2) un nome che non è nella squadra: un dipendente inventato non timbra.
 * Il testo si taglia a 160 caratteri: una timbratura dice cosa, il resto sta nella consegna.
 */
import { existsSync, readdirSync, realpathSync } from "node:fs";
import { aggiungiRiga } from "./scrivi-json.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
/** Il cartellino, dalla radice del repo: lo usa anche il collaudo dello Stop per non contarlo come lavoro. */
export const CARTELLINO_REL = "MyCity-Vault/90-Memoria-AI/CARTELLINO.md";
const FILE = process.env.CARTELLINO_FILE || join(RADICE, CARTELLINO_REL);
const TIPI = new Set(["FACCIO", "FATTO", "SERVE", "RIVEDI", "PASSO-A", "AFFIDA-A"]);
/** Una chiamata dice a chi e cosa in poche parole: il resto sta nel lavoro del senior, non nel cartellino. */
export const MAX_AFFIDO = 100;

const INTESTAZIONE = `---
tipo: cartellino-squadra
fonte: cervello/timbra.mjs
---

# Il cartellino della squadra

## In parole semplici

Qui ogni senior segna quando inizia un lavoro e quando lo finisce, come un cartellino in fabbrica. Una riga per ogni timbratura, con l'ora di Piacenza. Serve all'ufficio del Pannello: chi timbra si accende nella pianta.

## Cosa cambia per te

Nella pagina Ufficio del Pannello vedi chi sta lavorando adesso e chi ha appena consegnato. Esempio: il 6/12 alle 23:21 cinque senior hanno timbrato l'inizio, e due minuti dopo la fine.

## Cosa devi fare

Niente. Le righe le scrivono i senior con \`node cervello/timbra.mjs\`. Si aggiunge solo in fondo, non si cancella niente.

## Cosa non ho verificato

Il cartellino dice solo quello che i senior timbrano. Un senior che lavora senza timbrare qui non compare.

## Le timbrature

`;

export function oraPiacenza(d = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("it-IT", {
      timeZone: "Europe/Rome",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

export function squadra() {
  const dir = join(RADICE, ".claude", "agents");
  const nomi = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)) : [];
  return new Set(["AD", ...nomi]);
}

/** Costruisce la riga, o lancia un errore che dice cosa non va. */
export function riga({ senior, tipo, verso, cosa, quando = new Date(), nomi = squadra() }) {
  const chi = String(senior || "").replace(/^@/, "").trim();
  if (!nomi.has(chi)) throw new Error(`«${chi}» non è nella squadra (.claude/agents): un dipendente inventato non timbra`);
  const t = String(tipo || "").toUpperCase();
  if (!TIPI.has(t)) throw new Error(`tipo «${tipo}» non valido: usa FACCIO, FATTO, SERVE, RIVEDI, PASSO-A o AFFIDA-A`);
  // Una riga sola e pulita: niente a capo (righe false), niente «·» (colonne false), niente commenti HTML
  // (il segnaposto della Sala), niente caratteri invisibili o che girano il testo al contrario.
  let testo = String(cosa || "")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
    .replace(/<!--|-->/g, "")
    .replace(/\s+/g, " ")
    .replace(/·/g, "-")
    .trim();
  if (!testo) throw new Error("manca cosa: una timbratura vuota non dice niente");
  const lettere = Array.from(testo); // si taglia per caratteri veri: una emoji non si spezza a metà
  const tetto = t === "AFFIDA-A" ? MAX_AFFIDO : 160;
  if (lettere.length > tetto) testo = lettere.slice(0, tetto - 3).join("").trimEnd() + "…";
  let tipoScritto = t;
  if (t === "PASSO-A") {
    const a = String(verso || "").replace(/^@/, "").trim();
    if (!a || (!nomi.has(a) && a.toLowerCase() !== "nicola")) throw new Error(`PASSO-A vuole un collega della squadra o Nicola, non «${verso}»`);
    if (a === chi) throw new Error("PASSO-A a se stessi non passa niente: scegli un collega o Nicola");
    tipoScritto = `PASSO-A · ${a.toLowerCase() === "nicola" ? "Nicola" : "@" + a}`;
  } else if (t === "AFFIDA-A") {
    // A Nicola non si affida un lavoro: le sue decisioni passano dalla coda delle firme.
    const a = String(verso || "").replace(/^@/, "").trim();
    if (!a || a === "AD" || !nomi.has(a)) throw new Error(`AFFIDA-A vuole un collega della squadra, non «${verso}»`);
    if (a === chi) throw new Error("AFFIDA-A a se stessi non chiama nessuno: scegli un collega");
    tipoScritto = `AFFIDA-A · @${a}`;
  }
  return `- ${oraPiacenza(quando)} · @${chi} · ${tipoScritto} · ${testo}`;
}

/**
 * Scrive la timbratura nel cartellino, dal freno della memoria come ogni scrittura nel vault.
 * Torna la riga scritta, o null se la memoria è in sola lettura. Lancia se la riga non è valida.
 */
export function timbra(campi, env = process.env) {
  const r = riga(campi);
  const file = env.CARTELLINO_FILE || join(RADICE, CARTELLINO_REL);
  return aggiungiRiga(file, r, env, { intestazione: INTESTAZIONE }) == null ? null : r;
}

const stesso = (a, b) => {
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return a === b;
  }
};
// Anche lanciato da un collegamento (symlink): altrimenti uscirebbe con 0 senza aver scritto niente.
const eseguito = process.argv[1] && stesso(fileURLToPath(import.meta.url), process.argv[1]);
if (eseguito) {
  const [senior, tipo, ...resto] = process.argv.slice(2);
  const passo = ["PASSO-A", "AFFIDA-A"].includes(String(tipo || "").toUpperCase());
  try {
    const r = riga({ senior, tipo, verso: passo ? resto[0] : undefined, cosa: (passo ? resto.slice(1) : resto).join(" ") });
    // Dal freno della memoria, come ogni scrittura nel vault: in sola lettura non si scrive niente, e lo si dice.
    const scritto = aggiungiRiga(FILE, r, process.env, { intestazione: INTESTAZIONE });
    if (scritto == null) {
      console.error("timbra: memoria in sola lettura, la timbratura NON è stata scritta.");
      process.exit(3);
    }
    console.log(r);
  } catch (e) {
    console.error(`timbra: ${e.message}`);
    process.exit(2);
  }
}
