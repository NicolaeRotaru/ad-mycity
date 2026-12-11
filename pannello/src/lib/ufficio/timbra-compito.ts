/**
 * IL CARTELLINO DEI COMPITI DELL'UFFICIO LO TIMBRA IL PANNELLO (11/12/2026).
 *
 * I compiti dell'Ufficio li esegue la routine «Compiti dell'Ufficio» sul piano Max, passando da n8n (via-ad.ts).
 * Quella sessione non conserva file né timbrature: niente commit, niente push. Il testo del compito le chiedeva
 * lo stesso di lanciare `node cervello/timbra.mjs`, e ogni risposta tornava con l'avviso «Cartellino non timbrato e
 * nessun file salvato» (contabilita, 10/12 alle 01:31). Il senior che aveva lavorato non compariva da nessuna parte,
 * salvo l'esperto scritto sulla riga della coda.
 *
 * Adesso timbra il Pannello, quando la risposta arriva (rotta /api/ufficio/compito/esito). Legge in fondo alla
 * risposta la riga «Chi ci ha lavorato: …», toglie quello che sta fra parentesi, tiene solo i nomi della squadra e
 * scrive una timbratura FATTO per ognuno. «Colleghi sentiti» no: lì dopo il nome c'è il parere a parole, e una parola
 * come «marketing» dentro il parere timbrerebbe chi non ha lavorato. L'esperto della riga è escluso: la sua consegna la mostra già la coda (stato.ts).
 * Le timbrature vivono nella memoria del Pannello, chiave `cartellino_compiti`, come il registro delle azioni:
 * un elenco con un tetto, letto dall'Ufficio insieme a CARTELLINO.md.
 *
 * Funzioni pure: la prova è lib/ufficio-timbra-compito.test.mts.
 */
import type { RigaSala } from "./stato";

export const CHIAVE_CARTELLINO_COMPITI = "cartellino_compiti";
/** Quante timbrature si tengono: l'Ufficio guarda le ultime mosse, la storia lunga sta nella coda. */
export const MAX_TIMBRATURE = 300;

export type Timbratura = { ts: string; senior: string; cosa: string; lavoro: string };

const PIEDE = /^\s*(?:[-*]\s+)?\**\s*(chi ci ha lavorato)\s*\**\s*:\s*\**\s*(.*?)\s*$/i;
const SOLO_PIEDE = /^\s*(?:[-*]\s+)?\**\s*(chi ci ha lavorato)\s*\**\s*:\s*\**\s*$/i;
const VOCE = /^\s*[-*]\s+(.+)$/;
const escapa = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * I senior nominati nella riga «Chi ci ha lavorato», in ordine di comparsa, senza doppioni. Quello che sta fra
 * parentesi è la descrizione del lavoro, non un nome: si toglie prima di cercare.
 * Vale anche la forma con l'elenco sotto («Chi ci ha lavorato:» da sola e poi «- seo»). Un nome che non è nella
 * squadra non timbra: un dipendente inventato non compare.
 */
export function chiHaLavorato(risultato: string, roster: readonly string[]): string[] {
  const righe = String(risultato || "").split("\n");
  const testi: string[] = [];
  for (let i = 0; i < righe.length; i++) {
    const m = PIEDE.exec(righe[i]);
    if (!m) continue;
    if (m[2]) testi.push(m[2]);
    if (SOLO_PIEDE.test(righe[i])) {
      for (let j = i + 1; j < righe.length; j++) {
        const v = VOCE.exec(righe[j]);
        if (!v) break;
        testi.push(v[1]);
      }
    }
  }
  if (!testi.length) return [];
  // Le parentesi anche annidate: «contabilita (la caccia (tre righe))» lascia solo «contabilita».
  let testo = testi.join(" \n ");
  for (let prima = ""; prima !== testo; ) {
    prima = testo;
    testo = testo.replace(/\([^()]*\)/g, " ");
  }
  const trovati: { nome: string; pos: number }[] = [];
  for (const nome of roster) {
    if (!nome) continue;
    // Il nome intero, non un pezzo: «qa» non vale dentro «qa-designer», «seo» non dentro «seolocale».
    const re = new RegExp(`(?<![\\p{L}\\p{N}_-])@?${escapa(nome)}(?![\\p{L}\\p{N}_-])`, "iu");
    const m = re.exec(testo);
    if (m) trovati.push({ nome, pos: m.index });
  }
  return trovati.sort((a, b) => a.pos - b.pos).map((t) => t.nome);
}

/** Le timbrature di un compito finito: una per senior nominato, esperto escluso. */
export function timbratureCompito(c: {
  id: string;
  esperto: string | null;
  risultato: string;
  quando: Date;
  roster: readonly string[];
}): Timbratura[] {
  const esperto = String(c.esperto || "").trim().toLowerCase();
  const ts = c.quando.toISOString();
  const cosa = esperto ? `ha lavorato al compito di «${esperto}», dato dall'Ufficio` : "ha lavorato a un compito di squadra, dato dall'Ufficio";
  return chiHaLavorato(c.risultato, c.roster)
    .filter((n) => n.toLowerCase() !== esperto)
    .map((senior) => ({ ts, senior, cosa: cosa.slice(0, 160), lavoro: c.id }));
}

function leggiElenco(json: string | null): Timbratura[] {
  if (!json) return [];
  try {
    const v = JSON.parse(json);
    return Array.isArray(v)
      ? v.filter((t) => t && typeof t.ts === "string" && typeof t.senior === "string" && typeof t.cosa === "string")
      : [];
  } catch {
    return [];
  }
}

/**
 * L'elenco nuovo da salvare: le vecchie più le nuove, senza ripetere lo stesso senior sullo stesso lavoro
 * (n8n che rimanda la stessa risposta non timbra due volte), le più recenti in fondo, entro il tetto.
 */
export function unisciTimbrature(vecchio: string | null, nuove: Timbratura[], max: number = MAX_TIMBRATURE): string {
  const elenco = leggiElenco(vecchio);
  const gia = new Set(elenco.map((t) => `${t.lavoro}|${t.senior}`));
  for (const t of nuove) {
    const k = `${t.lavoro}|${t.senior}`;
    if (gia.has(k)) continue;
    gia.add(k);
    elenco.push(t);
  }
  return JSON.stringify(elenco.slice(-max));
}

/** Le timbrature salvate, nella stessa forma delle righe del cartellino che l'Ufficio legge. */
export function righeCartellinoCompiti(json: string | null): RigaSala[] {
  return leggiElenco(json).map((t) => ({ ts: t.ts, reparto: t.senior, tipo: "FATTO", msg: t.cosa, fonte: "cartellino" as const }));
}
