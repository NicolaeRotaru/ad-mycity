// 🧭 FASE DICHIARATA — la fase di lavoro che Nicola ha deciso, letta dal fatto che la governa.
//
// AR-158 — il giro ordinava «SOLO azioni che avvicinano il 1° ordine» con una frase scritta a mano
// in giro.sh, mentre Nicola aveva dichiarato una fase tecnica (fatto `ripresa.lavoro-operativo` nel
// registro dei fatti: «prima perfeziona Pannello, AD, worker e marketplace, poi solo business»).
// Due comandi opposti convivevano e nessuno li riconciliava, perché il guardiano North Star leggeva
// un fatto solo (ordini pagati = 0) e non quello che lo governa (la fase).
//
// Qui c'è il pezzo che mancava: un posto solo dove una decisione di Nicola sulla fase diventa un
// dato che i guardiani possono leggere. Il guardiano North Star lo usa per scrivere il vincolo con
// le parole della fase vera; chiunque altro debba sapere «siamo in fase tecnica o business?» lo
// chiede qui, invece di ricopiare una data in un commento (dove invecchia: allocazione-check dice
// ancora «fase tecnica fino al 24/8-1/9» a dicembre).
//
// Il fatto è testo libero scritto da persone («dopo il 24 agosto - 1 settembre 2026 (…)»). Leggerlo
// con un'espressione regolare è un metro che può non capire (scorciatoia D11): per questo il caso
// «non so leggere la data» ha un esito suo, `ignota`, e non viene mai scambiato per una fase.
// Se il fatto porta un campo strutturato `scade_il` (AAAA-MM-GG, già usato nel registro), vince lui.
//
// 🟢 Sola lettura. Funzioni pure + un lettore del registro con il percorso deviabile per le prove.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** L'id del fatto che dice quando finisce la fase tecnica e si torna al lavoro operativo. */
export const FATTO_FASE = "ripresa.lavoro-operativo";

const MESI = {
  gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6,
  luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
};

const due = (n) => String(n).padStart(2, "0");

function valida(a, m, g) {
  if (!Number.isInteger(a) || !Number.isInteger(m) || !Number.isInteger(g)) return null;
  if (m < 1 || m > 12 || g < 1 || g > 31) return null;
  const d = new Date(Date.UTC(a, m - 1, g));
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== g) return null;
  return `${a}-${due(m)}-${due(g)}`;
}

/**
 * Tutte le date scritte in un testo italiano libero, nell'ordine in cui compaiono, come "AAAA-MM-GG".
 *
 * Forme riconosciute: `2026-09-01` · `1/9/2026` · `1/9` · `1 settembre 2026` · `24 agosto`.
 * Una data senza anno prende l'anno della prima data CON anno che la segue («24 agosto - 1 settembre
 * 2026» → tutte e due nel 2026), altrimenti quello della più vicina prima; se non ce n'è nessuna, la
 * data si scarta invece di indovinare un anno.
 */
export function dateNelTesto(testo) {
  const t = String(testo ?? "").toLowerCase();
  const grezze = [];
  for (const m of t.matchAll(/\b(\d{4})-(\d{2})-(\d{2})\b/g)) grezze.push({ pos: m.index, a: +m[1], m: +m[2], g: +m[3] });
  for (const m of t.matchAll(/(?<![\d/-])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?![\d/])/g))
    grezze.push({ pos: m.index, a: m[3] ? +m[3] : null, m: +m[2], g: +m[1] });
  const nomi = Object.keys(MESI).join("|");
  for (const m of t.matchAll(new RegExp(`\\b(\\d{1,2})\\s+(${nomi})(?:\\s+(\\d{4}))?\\b`, "g")))
    grezze.push({ pos: m.index, a: m[3] ? +m[3] : null, m: MESI[m[2]], g: +m[1] });
  grezze.sort((x, y) => x.pos - y.pos);
  const out = [];
  for (let i = 0; i < grezze.length; i++) {
    const d = grezze[i];
    let anno = d.a;
    if (anno == null) anno = grezze.slice(i + 1).find((x) => x.a != null)?.a ?? null;
    if (anno == null) anno = grezze.slice(0, i).reverse().find((x) => x.a != null)?.a ?? null;
    const iso = anno == null ? null : valida(anno, d.m, d.g);
    if (iso) out.push(iso);
  }
  return out;
}

/**
 * La fase dichiarata, dato il fatto `ripresa.lavoro-operativo` e un istante.
 *
 * Il fatto dice QUANDO Nicola riprende il lavoro operativo: fino a quel giorno compreso la fase è
 * `tecnica` (si perfeziona la macchina, per sua decisione), dopo è `business`. Se nel valore ci sono
 * più date (un intervallo «24 agosto - 1 settembre») vale l'ultima: la fase tecnica non finisce prima
 * di quanto Nicola abbia detto.
 *
 * @returns {{fase:"tecnica"|"business"|"ignota", fino_al:string|null, motivo:string, valore:string|null, fonte:string|null, fatto:string}}
 */
export function faseDaFatto(fatto, adessoMs = Date.now()) {
  const base = { fatto: FATTO_FASE, valore: fatto?.valore ?? null, fonte: fatto?.fonte ?? null };
  if (!fatto || typeof fatto !== "object") {
    return { ...base, fase: "ignota", fino_al: null, motivo: `il fatto ${FATTO_FASE} non c'è nel registro dei fatti` };
  }
  let fine = null;
  let da = null;
  if (typeof fatto.scade_il === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fatto.scade_il.trim())) {
    const [a, m, g] = fatto.scade_il.trim().split("-").map(Number);
    fine = valida(a, m, g);
    da = "scade_il";
  }
  if (!fine) {
    const date = dateNelTesto(fatto.valore).sort();
    fine = date.length ? date[date.length - 1] : null;
    da = "valore";
  }
  if (!fine) {
    return {
      ...base,
      fase: "ignota",
      fino_al: null,
      motivo: `il valore del fatto ${FATTO_FASE} («${String(fatto.valore ?? "").slice(0, 80)}») non contiene una data che so leggere`,
    };
  }
  const fineMs = Date.parse(`${fine}T23:59:59Z`);
  const tecnica = Number(adessoMs) <= fineMs;
  return {
    ...base,
    fase: tecnica ? "tecnica" : "business",
    fino_al: fine,
    motivo: tecnica
      ? `fase tecnica dichiarata da Nicola fino al ${fine} (letto da ${da} del fatto ${FATTO_FASE})`
      : `fase tecnica finita il ${fine}: da allora la fase è business (letto da ${da} del fatto ${FATTO_FASE})`,
  };
}

/** Dove sta il registro dei fatti. Deviabile per le prove: un banco che legge il registro vero
 *  dipende dalla data di oggi e smette di provare quello che dice. */
export function percorsoRegistro(env = process.env) {
  return env.REGISTRO_FATTI_FILE || join(ROOT, "MyCity-Vault", "90-Memoria-AI", "registro-fatti.json");
}

/** Legge il registro e restituisce la fase. Un registro assente o illeggibile dà `ignota`, mai una fase. */
export function leggiFaseDichiarata({ file = percorsoRegistro(), adessoMs = Date.now() } = {}) {
  if (!existsSync(file)) return faseIgnota(`registro dei fatti assente (${file})`);
  let dati;
  try {
    dati = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    return faseIgnota(`registro dei fatti illeggibile (${e.message})`);
  }
  const fatti = Array.isArray(dati?.fatti) ? dati.fatti : [];
  return faseDaFatto(fatti.find((f) => f && f.id === FATTO_FASE), adessoMs);
}

function faseIgnota(motivo) {
  return { fatto: FATTO_FASE, valore: null, fonte: null, fase: "ignota", fino_al: null, motivo };
}
