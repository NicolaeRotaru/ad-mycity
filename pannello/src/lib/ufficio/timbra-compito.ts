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
 * risposta la riga «Chi ci ha lavorato: …» (il testo del compito chiede i nomi con la chiocciola), tiene solo i nomi
 * della squadra scritti come voce dell'elenco e scrive una timbratura FATTO per ognuno. «Colleghi sentiti» no: lì dopo il nome c'è il parere a parole, e una parola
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

// La riga anche come titolo («## Chi ci ha lavorato»), in citazione («> …»), in un elenco, in grassetto.
const PIEDE = /^\s*(?:>\s*)?(?:#{1,6}\s+)?(?:[-*]\s+|\d+[.)]\s+)?\**\s*(chi ci ha lavorato)\s*\**\s*:?\s*\**\s*(.*?)\s*$/i;
const VOCE = /^\s*(?:>\s*)?(?:[-*]|\d+[.)])\s+(.+)$/;
/**
 * Le parole che possono stare davanti a un nome senza cambiarlo: «l'», «il», «con il parere di»… Ogni parola vuole uno
 * spazio dopo («con» non si toglie da «contabilita»); solo «l'» si attacca al nome. Niente articoli plurali: «le
 * prenotazioni» è una cosa, non il senior «prenotazioni».
 */
const DAVANTI =
  /^(?:(?:e|ed|anche|con|il|lo|la|di|del|della|dello|parere|un|una|senior|collega|reparto|solo|più|piu|sentit[oaie]|consultat[oaie])\s+|l['’]\s*)+/i;
/** Dove finisce il nome e comincia la descrizione: i due punti, o un trattino fra due spazi («tech — diagnosi»). */
const DESCRIZIONE = /:|\s[-–—]\s/;
const senzaAccenti = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * I senior nominati nella riga «Chi ci ha lavorato», in ordine, senza doppioni.
 *
 * Una parola della squadra dentro una frase non è un nome: «il marketing non è stato coinvolto», «senza il supporto
 * di altri», «per le operations di cassa» non timbrano nessuno (collaudo dell'11/12). Per questo:
 * - se la riga porta nomi con la chiocciola («@finanza»), valgono solo quelli;
 * - altrimenti la riga si divide in voci (virgole, punto e virgola, fine frase) e si toglie quello che sta fra
 *   parentesi; dopo i due punti o il trattino c'è il lavoro fatto e non le persone, anche oltre le virgole
 *   («supporto: risposte ai clienti, dispute e rimborsi» è solo supporto: secondo e terzo collaudo dell'11/12);
 *   quello che resta si divide ancora sulla «e», e un nome vale solo se, tolte le parole di raccordo davanti, è
 *   esattamente un nome della squadra.
 * Vale anche la forma con l'elenco sotto («Chi ci ha lavorato:» e poi «- seo», «1. tech»). «contabilità» con
 * l'accento vale «contabilita». Un nome che non è nella squadra non timbra: un dipendente inventato non compare.
 */
export function chiHaLavorato(risultato: string, roster: readonly string[]): string[] {
  const righe = String(risultato || "").split("\n");
  const testi: string[] = [];
  for (let i = 0; i < righe.length; i++) {
    const m = PIEDE.exec(righe[i]);
    if (!m) continue;
    if (m[2]) testi.push(m[2]);
    else
      for (let j = i + 1; j < righe.length; j++) {
        const v = VOCE.exec(righe[j]);
        // Una riga vuota fra il titolo e l'elenco non chiude l'elenco: capita sempre sotto un «## Chi ci ha lavorato».
        if (!v && !righe[j].trim() && !testi.length) continue;
        if (!v) break;
        // Nell'elenco conta quello che sta prima dei due punti o del trattino: «- seo: titoli per il marketing» è seo.
        testi.push(v[1].split(DESCRIZIONE)[0]);
      }
  }
  if (!testi.length) return [];
  const perNome = new Map(roster.filter(Boolean).map((n) => [senzaAccenti(n).toLowerCase(), n]));
  const trovati: string[] = [];
  const aggiungi = (grezzo: string) => {
    const n = perNome.get(senzaAccenti(grezzo).toLowerCase());
    if (n && !trovati.includes(n)) trovati.push(n);
  };
  // La chiocciola si cerca prima di togliere le parentesi: «@contabilita (sentito @finanza)» sono due persone.
  // Ogni pezzo letto (la riga, o una voce dell'elenco sotto) è una frase a sé: la descrizione di una non passa all'altra.
  // Un nome con accanto un lavoro ancora da fare non ha lavorato: «finanza (da sentire domani)» si toglie intero.
  const grezzo = testi.join(" ; ").replace(/[^,;·(]*\(\s*da\s+\p{L}+(?:are|ere|ire)\b[^)]*\)/giu, " ");
  const chiocciole = (t: string) => [...t.matchAll(/@([\p{L}\p{N}_-]+)/gu)].map((m) => m[1]);
  if (chiocciole(grezzo).some((x) => perNome.has(senzaAccenti(x).toLowerCase()))) {
    // Anche qui la descrizione dopo il trattino non conta («@contabilita — PASSO-A @legale-privacy» è solo
    // contabilita), e un nome negato nemmeno («@finanza non è servita»).
    for (const nomi of partiNomi(grezzo)) if (!/\b(?:non|senza)\b/i.test(nomi)) chiocciole(nomi).forEach(aggiungi);
    return trovati;
  }
  // Le parentesi anche annidate: «contabilita (la caccia (tre righe))» lascia solo «contabilita».
  let testo = grezzo;
  for (let prima = ""; prima !== testo; ) {
    prima = testo;
    testo = testo.replace(/\([^()]*\)/g, " ");
  }
  // Grassetto, corsivo, codice e virgolette intorno a un nome non lo cambiano: «`tech`», «*qa*», «"seo"».
  testo = testo.replace(/[*_`«»"“”]/g, " ");
  for (const nomi of partiNomi(testo))
    for (const pezzo of nomi.split(/\s+(?:e|ed)\s+/i)) {
      const nome = pezzo.trim().replace(/[.!?]+$/, "").replace(DAVANTI, "").trim();
      if (nome) aggiungi(nome);
    }
  return trovati;
}

/**
 * I pezzi di una riga dove possono stare dei nomi. Prima le frasi (punto e virgola, fine frase), poi le virgole.
 * Dopo i due punti o il trattino comincia il lavoro fatto, e continua anche oltre le virgole finché un pezzo non
 * porta i suoi due punti: «contabilita — payout, rimborsi e dispute» è solo contabilita (terzo collaudo dell'11/12),
 * «tech: diagnosi, qa: verifica» sono due. Il prezzo, scelto apposta: «contabilita — scadenze, finanza» perde
 * finanza. Meglio un nome in meno che uno falso.
 */
function partiNomi(testo: string): string[] {
  const parti: string[] = [];
  for (const frase of testo.split(/[;·]|\.(?:\s|$)/)) {
    let descrizione = false;
    for (const voce of frase.split(",")) {
      const conDescrizione = DESCRIZIONE.test(voce);
      if (descrizione && !conDescrizione) continue;
      descrizione = descrizione || conDescrizione;
      parti.push(voce.split(DESCRIZIONE)[0]);
    }
  }
  return parti;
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
