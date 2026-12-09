#!/usr/bin/env node
/**
 * 🗂️ LA SCRIVANIA DI UN SENIOR — Nicola, 9/12/2026: «che siano dei veri senior di un'azienda multimilionaria e che
 * si comportino come tali».
 *
 * Un senior vero, la mattina, apre la scrivania prima di fare qualunque cosa: il numero che porta, le promesse fatte
 * e per quando, i passaggi dei colleghi che aspettano, i lavori trovati per lui, da quanto non chiude un lavoro.
 * Poi sceglie la prima cosa da fare. Questo programma gliela apre, a costo zero: legge solo file che esistono già.
 *
 *   ① la sua riga in MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md
 *   ② il suo quaderno memoria-squadra/<nome>.md (per l'AD: memoria-squadra/ad.md)
 *   ③ la caccia ai lavori (cervello/lavori-trovati.mjs): promesse, passaggi, lavori trovati
 *
 * Le regole stanno in `pannello/src/lib/ufficio/scrivania.ts`, le stesse della scrivania nella pagina Ufficio.
 * La giornata che ne segue: `cervello/giornata-senior.md`.
 *
 * Uso:
 *   node cervello/scrivania.mjs <senior>          # la scrivania, in parole
 *   node cervello/scrivania.mjs <senior> --json
 *
 * Da qui non si leggono i compiti dell'ufficio né i dati del marketplace (stanno nel database): la scrivania lo dice.
 * Exit: 0 fatto · 2 richiesta sbagliata · 4 cieco (questo Node non sa caricare il lettore del Pannello).
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cacciaLocale, moduli, opzioni } from "./lavori-trovati.mjs";
import { squadra } from "./timbra.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, "..");
const leggi = (p) => (existsSync(p) ? readFileSync(p, "utf8") : null);

/** Il quaderno di un senior: per l'AD è quello pieno (ad.md), non la copia quasi vuota (AD.md). */
export function fileQuaderno(senior) {
  return join(RADICE, "memoria-squadra", senior === "AD" ? "ad.md" : `${senior}.md`);
}

export async function scrivania(senior, { adesso = Date.now() } = {}) {
  const c = await moduli();
  const roster = new Set([...squadra()].filter((n) => n !== "AD"));
  const okr = c.leggiOkr(leggi(join(RADICE, "MyCity-Vault", "05-Soldi-Rischi", "OKR-Squadra.md")), roster);
  // Un quaderno che non c'è è un senior che non ha mai scritto: zero esiti, non «non letto».
  const quaderno = c.leggiQuaderno(leggi(fileQuaderno(senior)) ?? "", c.vaultToIso);
  const caccia = await cacciaLocale({ adesso });
  return { s: c.scrivaniaDi({ senior, okr, quaderno, caccia, adesso }), c };
}

async function main(argv) {
  const { opz, resto } = opzioni(argv);
  const senior = String(resto[0] ?? "").replace(/^@/, "").trim();
  if (!senior) throw new Error("dì di chi è la scrivania: node cervello/scrivania.mjs <senior>");
  if (!/^[A-Za-z0-9-]+$/.test(senior) || !squadra().has(senior)) throw new Error(`«${senior}» non è nella squadra (.claude/agents)`);
  const { s, c } = await scrivania(senior);
  if (opz.json) console.log(JSON.stringify(s, null, 2));
  else console.log(c.testoScrivania(s));
  return 0;
}

const stesso = (a, b) => {
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return a === b;
  }
};
if (process.argv[1] && stesso(fileURLToPath(import.meta.url), process.argv[1])) {
  main(process.argv.slice(2))
    .then((codice) => process.exit(codice))
    .catch((e) => {
      const cieco = /non sa togliere i tipi|Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e?.message));
      console.error(`scrivania: ${e?.message ?? e}`);
      process.exit(cieco ? 4 : 2);
    });
}
