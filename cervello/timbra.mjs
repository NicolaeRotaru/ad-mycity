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
 *
 * Rifiuta (exit 2) un nome che non è nella squadra: un dipendente inventato non timbra.
 * Il testo si taglia a 160 caratteri: una timbratura dice cosa, il resto sta nella consegna.
 */
import { appendFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = process.env.CARTELLINO_FILE || join(RADICE, "MyCity-Vault", "90-Memoria-AI", "CARTELLINO.md");
const TIPI = new Set(["FACCIO", "FATTO", "SERVE", "RIVEDI", "PASSO-A"]);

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
  if (!TIPI.has(t)) throw new Error(`tipo «${tipo}» non valido: usa FACCIO, FATTO, SERVE, RIVEDI o PASSO-A`);
  let testo = String(cosa || "").replace(/\s+/g, " ").replace(/·/g, "-").trim();
  if (!testo) throw new Error("manca cosa: una timbratura vuota non dice niente");
  if (testo.length > 160) testo = testo.slice(0, 157).trimEnd() + "…";
  let tipoScritto = t;
  if (t === "PASSO-A") {
    const a = String(verso || "").replace(/^@/, "").trim();
    if (!a || (!nomi.has(a) && a.toLowerCase() !== "nicola")) throw new Error(`PASSO-A vuole un collega della squadra o Nicola, non «${verso}»`);
    tipoScritto = `PASSO-A · ${a.toLowerCase() === "nicola" ? "Nicola" : "@" + a}`;
  }
  return `- ${oraPiacenza(quando)} · @${chi} · ${tipoScritto} · ${testo}`;
}

const eseguito = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (eseguito) {
  const [senior, tipo, ...resto] = process.argv.slice(2);
  const passo = String(tipo || "").toUpperCase() === "PASSO-A";
  try {
    const r = riga({ senior, tipo, verso: passo ? resto[0] : undefined, cosa: (passo ? resto.slice(1) : resto).join(" ") });
    if (!existsSync(FILE)) writeFileSync(FILE, INTESTAZIONE);
    appendFileSync(FILE, r + "\n");
    console.log(r);
  } catch (e) {
    console.error(`timbra: ${e.message}`);
    process.exit(2);
  }
}
