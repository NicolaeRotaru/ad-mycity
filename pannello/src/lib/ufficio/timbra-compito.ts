/**
 * IL CARTELLINO DEI COMPITI DELL'UFFICIO LO TIMBRA IL PANNELLO (11/12/2026).
 *
 * I compiti dell'Ufficio li esegue la routine «Compiti dell'Ufficio» sul piano Max, passando da n8n (via-ad.ts).
 * Quella sessione non conserva file né timbrature: niente commit, niente push. Il testo del compito le chiedeva
 * lo stesso di lanciare `node cervello/timbra.mjs`, e ogni risposta tornava con l'avviso «Cartellino non timbrato e
 * nessun file salvato» (contabilita, 10/12 alle 01:31). Il senior che aveva lavorato non compariva da nessuna parte,
 * salvo l'esperto scritto sulla riga della coda.
 *
 * Adesso timbra il Pannello, quando la risposta arriva (rotta /api/ufficio/compito/esito), da UNA riga scritta
 * apposta per lui in fondo alla risposta: «Timbro: @contabilita, @finanza». Solo nomi della squadra, ognuno con la
 * chiocciola, separati da virgole o spazi. Se sulla riga c'è anche una sola altra parola, non si timbra nessuno.
 *
 * Perché una riga apposta (Nicola, 12/12/2026, dopo la quarta bocciatura del collaudo): prima i nomi si cercavano
 * nella riga libera «Chi ci ha lavorato», scritta per Nicola. Quattro giri di regole («dopo i due punti è
 * descrizione», «il nome negato non vale», «da sentire domani»…) e su 55 righe scritte come le scrive un senior 15
 * timbravano ancora un nome falso: «contabilita — payout (da confermare), rimborsi e dispute» timbrava «dispute», che
 * è anche il nome di un senior. Una frase libera non si legge senza sbagliare; una riga col suo formato sì. Il prezzo,
 * scelto: chi scrive male la riga resta non timbrato, come prima. Un nome falso non può più comparire.
 *
 * L'esperto della riga è escluso: la sua consegna la mostra già la coda (stato.ts). Le timbrature vivono nella memoria
 * del Pannello, chiave `cartellino_compiti`, come il registro delle azioni: un elenco con un tetto, letto
 * dall'Ufficio insieme a CARTELLINO.md.
 *
 * Funzioni pure: la prova è lib/ufficio-timbra-compito.test.mts.
 */
import type { RigaSala } from "./stato";

export const CHIAVE_CARTELLINO_COMPITI = "cartellino_compiti";
/** Quante timbrature si tengono: l'Ufficio guarda le ultime mosse, la storia lunga sta nella coda. */
export const MAX_TIMBRATURE = 300;

export type Timbratura = { ts: string; senior: string; cosa: string; lavoro: string };

/**
 * La riga per il Pannello: comincia con «Timbro:», anche in grassetto («**Timbro:**», «**Timbro**:») o come voce di un
 * elenco o di una citazione («- Timbro:», «> Timbro:»), come il piede della chat (quinto collaudo dell'11/12).
 */
const RIGA_TIMBRO = /^\s*(?:[-*>]\s+)?(?:\*\*)?timbro(?:\*\*)?\s*:\s*(?:\*\*)?(.*?)(?:\*\*)?\s*$/i;
/** Una riga di nomi non è lunga: oltre questo non la si guarda (una riga lunghissima costava secondi alla regola). */
const MAX_RIGA = 2_000;
const NOME = /^@([a-z0-9][a-z0-9-]*)$/i;

/**
 * I senior della riga «Timbro:», in ordine e senza doppioni. Se le righe sono più di una vale l'ultima: è quella in
 * fondo. Ogni parola deve essere un nome della squadra con la chiocciola, altrimenti la riga non vale e il risultato è
 * vuoto: «Timbro: @contabilita e @finanza» non timbra nessuno, perché «e» non è un nome. Un punto in fondo è ammesso.
 */
export function nomiDelTimbro(risultato: string, roster: readonly string[]): string[] {
  let contenuto: string | null = null;
  for (const riga of String(risultato || "").split("\n")) {
    const m = riga.length <= MAX_RIGA ? RIGA_TIMBRO.exec(riga) : null;
    if (m) contenuto = m[1];
  }
  if (contenuto == null) return [];
  const parole = contenuto.replace(/\.$/, "").split(/[\s,]+/).filter(Boolean);
  const perNome = new Map(roster.filter(Boolean).map((n) => [n.toLowerCase(), n]));
  const nomi: string[] = [];
  for (const parola of parole) {
    const m = NOME.exec(parola);
    const nome = m ? perNome.get(m[1].toLowerCase()) : undefined;
    if (!nome) return [];
    if (!nomi.includes(nome)) nomi.push(nome);
  }
  return nomi;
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
  return nomiDelTimbro(c.risultato, c.roster)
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
