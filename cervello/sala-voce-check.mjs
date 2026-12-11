#!/usr/bin/env node
// 🗣️ SALA-VOCE-CHECK — la Sala Operativa è un canale di squadra o il diario di una voce sola?
//
// AR-745 — il 15/8, su 7 giorni, la Sala aveva 191 righe e 174 erano del direttore (91%). Il numero
// esisteva già (`concentrazioneVoci` in sala-regole.mjs, scritto in chiusura-loop.json come
// `sala_operativa.quota_voce_dominante`) ma non aveva nessuna conseguenza: nessuno lo leggeva come un
// allarme. Questo guardiano gli dà la conseguenza: sopra la soglia il giro lo riceve come vincolo.
//
// Legge la Sala dal disco ADESSO (non la copia in chiusura-loop.json, che può essere di ieri) e usa le
// stesse funzioni pure che producono quel numero: una misura, una casa.
//
// Uso: node cervello/sala-voce-check.mjs
// Uscita (contratto AR-322): 0 = canale vivo, o campione troppo magro per dire · 1 = monologo · 2 = cieco
// 🟢 Sola lettura.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { concentrazioneVoci, righeFresche, righeSala, verdettoMonologo } from "./sala-regole.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SALA = process.env.SALA_OPERATIVA_FILE || join(ROOT, "MyCity-Vault", "90-Memoria-AI", "SALA-OPERATIVA.md");
const GIORNI = Number(process.env.CHIUSURA_LOOP_GIORNI || 7);

/** Il testo del vincolo: il numero misurato, e cosa fare in QUESTO giro. "" se non c'è monologo. */
export function vincoloSala(verdetto) {
  if (!verdetto || verdetto.esito !== "monologo") return "";
  return (
    `⛔ SALA OPERATIVA, MONOLOGO DI UNA VOCE (AR-745): ${verdetto.detto}. In questo giro, quando deleghi a un senior, ` +
    `pretendi nella sua consegna la riga in Sala con la SUA firma («- AAAA-MM-GG HH:MM · @reparto · FATTO · …», o PASSO-A @collega) ` +
    `e controlla che ci sia prima di chiudere; non scriverla tu al posto suo. Se un senior non la scrive perché il suo ` +
    `mansionario non glielo chiede all'uscita, dillo nel briefing: la cura allora sta nello stampo dei senior, non qui.`
  );
}

function main() {
  if (!existsSync(SALA)) {
    console.log(`⚪ Sala Operativa non trovata (${SALA}): non ho potuto contare le voci.`);
    process.exit(2);
  }
  const fresche = righeFresche(righeSala(readFileSync(SALA, "utf8")), GIORNI);
  const voci = concentrazioneVoci(fresche);
  const v = verdettoMonologo(voci);
  if (v.esito === "monologo") {
    console.log(vincoloSala(v));
    process.exit(1);
  }
  console.log(`${v.esito === "ok" ? "✅" : "⚪"} Sala Operativa (ultimi ${GIORNI} giorni): ${v.detto}`);
  process.exit(0);
}

const lanciato = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (lanciato) main();
