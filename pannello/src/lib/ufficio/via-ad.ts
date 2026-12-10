import { RE_RIGA_CASELLA, eRigaDellaRete } from "./caccia";
/**
 * I COMPITI DELL'UFFICIO LI FA L'AD SUL PIANO MAX, PASSANDO DA n8n (Nicola, 8/12/2026: «quella che mi consigli»).
 *
 * Il server dell'AD è spento per sempre dal 24/11 (registro dei fatti, `ad.uso-e-crediti`): la coda `lavori`
 * non la prende più nessuno, e un compito dato dall'ufficio aspettava due giorni e poi veniva chiuso senza
 * essere fatto. La strada viva è «90 · Chiedi all'AD», la routine sul piano Max che n8n chiama quando serve l'IA.
 * Per i compiti dell'Ufficio c'è il gemello «90b · Chiedi all'AD per l'Ufficio», con la routine che usa i senior
 * e legge il database (Nicola, 8/12: «A»): il 28 lo chiama quando è pronto, altrimenti resta sul 90.
 *
 * Il giro di un compito:
 *   1. il Pannello scrive la riga nella coda (la traccia, e l'omino che si muove sulla mappa);
 *   2. la manda al flusso n8n «28 · Compito dall'Ufficio», col segreto N8N_COMPITI_SEGRETO nell'intestazione;
 *   3. n8n risponde subito «preso», e la riga passa «in corso»;
 *   4. n8n chiede all'AD (fino a 30 minuti col 90b, 15 col 90), poi richiama POST /api/ufficio/compito/esito con lo stesso segreto;
 *   5. la riga diventa «fatto» o «errore», con la risposta dell'AD.
 *
 * Senza il segreto la strada non esiste e il compito resta nella coda come prima: niente parte a metà.
 * Qui le funzioni pure (provate da lib/ufficio-via-ad.test.mts) e l'invio, che non ritenta mai da solo.
 */

import type { AllegatoInviato } from "./allegati";

/** La rotta da cui n8n rimette la risposta dell'AD. È esente dalla serratura, con la sua difesa (serratura.ts). */
export const PERCORSO_ESITO = "/api/ufficio/compito/esito";
/** L'intestazione del segreto: la stessa delle mani del Pannello (flusso 23). */
export const INTESTAZIONE_SEGRETO = "x-mycity-segreto";
/** L'indirizzo del flusso 28 sul n8n di MyCity, se N8N_COMPITI_URL non dice altro. */
export const URL_DI_SERIE = "https://n8n-shdy.sliplane.app/webhook/mycity-compito-ufficio";
/** Il segreto più corto che si accetta: una parola corta si indovina. */
export const SEGRETO_MINIMO = 24;
/** Quanto si aspetta la conferma di n8n: la rotta ha 30 secondi in tutto, e la coda ne usa fino a 8. */
export const ATTESA_INVIO_MS = 10_000;
/**
 * Il testo più lungo che si salva come risposta. Era 20.000: il 9/12 alle 22:47 l'AD ha consegnato 41.826 caratteri
 * (10 senior sulla prima pagina di Google) e ne sono arrivati 19.998, senza i punti 5 e 6 e senza gli avvisi.
 * Le istruzioni della routine chiedono una risposta sotto i 12.000 caratteri col lavoro intero in una PR:
 * questo tetto è la rete di sicurezza quando la routine sfora, non la misura normale.
 * sorvegliante: ok soglia-allentata fino al 2027-01-09 — la risposta del 9/12 era di 41.826 caratteri e va salvata intera; la misura normale resta 12.000
 */
export const MAX_RISPOSTA = 50_000;
/** Gli avvisi dell'AD stanno in fondo e il taglio li perdeva per primi: hanno uno spazio loro, fino a un quarto del tetto. */
export const MAX_AVVISI = Math.floor(MAX_RISPOSTA / 4);

export type Via = { via: "ad"; url: string; segreto: string } | { via: "coda"; motivo: string };

/** Da dove passa un compito, secondo la configurazione. Pura: la prova la chiama senza ambiente. */
export function scegliVia(cfg: { url?: string | null; segreto?: string | null }): Via {
  const segreto = (cfg.segreto ?? "").trim();
  if (!segreto) return { via: "coda", motivo: "manca N8N_COMPITI_SEGRETO su Vercel" };
  if (segreto.length < SEGRETO_MINIMO) return { via: "coda", motivo: `N8N_COMPITI_SEGRETO è troppo corto (meno di ${SEGRETO_MINIMO} caratteri)` };
  const url = (cfg.url ?? "").trim() || URL_DI_SERIE;
  if (!/^https:\/\/[^/\s]+\/\S*$/.test(url)) return { via: "coda", motivo: "N8N_COMPITI_URL non è un indirizzo https" };
  return { via: "ad", url, segreto };
}

export type PerN8n = {
  lavoro_id: string;
  chi: string;
  esperto: string;
  squadra: boolean;
  /** Solo il messaggio nuovo di Nicola: è il campo che la routine esegue come suo ordine. */
  compito: string;
  /**
   * La conversazione già fatta nella stessa chat (vuota se la chat è nuova). Non sta in «compito»: dentro ci
   * sono le risposte passate dell'AD e i dati che riportavano, e un testo lì dentro non deve valere come ordine.
   * Il flusso 28 la mette nei «dati» della routine.
   */
  conversazione: string;
  ritorno: string;
  /** «turno» = il compito l'ha scritto il turno dei senior partito da n8n, non Nicola a mano (lib/ufficio/turno). */
  fonte: "pannello" | "turno";
  /**
   * Le foto e i file che Nicola ha allegato (lib/ufficio/allegati), già controllati. Solo se ce ne sono: un compito
   * senza allegati parte com'era prima, campo per campo. Il flusso 28 li passa a «Chiedi all'AD», che li salva.
   */
  allegati?: AllegatoInviato[];
};

/** Il corpo che parte verso n8n. `origine` è l'indirizzo del Pannello che ha ricevuto il compito. */
export function corpoPerN8n(c: {
  id: string;
  chi: string;
  esperto: string;
  squadra: boolean;
  richiesta: string;
  conversazione?: string;
  origine: string;
  fonte?: PerN8n["fonte"];
  allegati?: readonly AllegatoInviato[];
}): PerN8n {
  return {
    lavoro_id: c.id,
    chi: c.chi,
    esperto: c.esperto,
    squadra: c.squadra,
    compito: c.richiesta,
    conversazione: (c.conversazione || "").trim(),
    ritorno: new URL(PERCORSO_ESITO, c.origine).toString(),
    fonte: c.fonte === "turno" ? "turno" : "pannello",
    ...(c.allegati?.length ? { allegati: [...c.allegati] } : {}),
  };
}

/**
 * preso = n8n l'ha preso · certo:false = non si sa (n8n può averlo preso lo stesso) · certo:true = di sicuro non è partito.
 * `allegati` = quanti allegati il flusso 28 dice di aver passato all'AD; null se non lo dice (un 28 di prima del
 * 10/12/2026, che gli allegati li lascia cadere).
 */
export type EsitoInvio = { preso: true; allegati: number | null } | { preso: false; certo: boolean; motivo: string };

/** Legge la risposta di n8n. Solo un 2xx con `ok: true` vale «preso»: qualunque altra cosa no. */
export function leggiRispostaInvio(status: number, corpo: unknown): EsitoInvio {
  const c = corpo && typeof corpo === "object" && !Array.isArray(corpo) ? (corpo as { ok?: unknown; errore?: unknown; allegati?: unknown }) : null;
  if (status >= 200 && status < 300 && c?.ok === true)
    return { preso: true, allegati: typeof c.allegati === "number" && Number.isInteger(c.allegati) && c.allegati >= 0 ? c.allegati : null };
  const detto = typeof c?.errore === "string" && c.errore.trim() ? `: ${c.errore.trim().slice(0, 200)}` : "";
  if (status >= 200 && status < 300) return { preso: false, certo: false, motivo: `n8n ha risposto senza dire «preso»${detto}` };
  // 404 = il flusso 28 non c'è o è spento; 401/403 = il segreto non combacia; 400 = compito rifiutato.
  return { preso: false, certo: true, motivo: `n8n ha risposto ${status}${detto}` };
}

/** Manda il compito a n8n. Non ritenta: un secondo invio sarebbe un secondo lavoro dell'AD. */
export async function mandaCompito(via: Extract<Via, { via: "ad" }>, corpo: PerN8n): Promise<EsitoInvio> {
  try {
    const res = await fetch(via.url, {
      method: "POST",
      headers: { "content-type": "application/json", [INTESTAZIONE_SEGRETO]: via.segreto },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(ATTESA_INVIO_MS),
    });
    const j = await res.json().catch(() => null);
    return leggiRispostaInvio(res.status, j);
  } catch (e) {
    const perche = e instanceof Error ? e.message : "errore di rete";
    return { preso: false, certo: false, motivo: `n8n non ha risposto in tempo (${perche})` };
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type EsitoLetto = { ok: true; id: string; stato: "fatto" | "errore"; risultato: string } | { ok: false; errore: string };

const comeTesto = (x: unknown): string => {
  if (typeof x === "string") return x;
  if (x == null) return "";
  try {
    return JSON.stringify(x, null, 2) ?? "";
  } catch {
    return "";
  }
};

/**
 * Il corpo che n8n rimanda: { lavoro_id, ok, risultato, avvisi, errore }. Quello che scrive l'AD è un dato:
 * si legge e si salva come testo, non si esegue. Una risposta vuota con ok:true non vale «fatto».
 */
export function leggiEsito(corpo: unknown): EsitoLetto {
  if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) return { ok: false, errore: "corpo non leggibile" };
  const b = corpo as { lavoro_id?: unknown; ok?: unknown; risultato?: unknown; avvisi?: unknown; errore?: unknown };
  const id = typeof b.lavoro_id === "string" ? b.lavoro_id.trim() : "";
  if (!UUID.test(id)) return { ok: false, errore: "lavoro_id mancante o storto" };
  if (typeof b.ok !== "boolean") return { ok: false, errore: "manca «ok»: non so se l'AD l'ha fatto" };
  const avvisi = (Array.isArray(b.avvisi) ? b.avvisi : []).map(comeTesto).map((s) => s.trim()).filter(Boolean);
  // Gli avvisi si tengono fuori dal taglio: prima si tagliava «risposta + avvisi» e gli avvisi, in fondo, sparivano
  // per primi (9/12, 7 avvisi persi su 7). Ora la risposta si taglia nello spazio che gli avvisi lasciano.
  const coda = bloccoAvvisi(avvisi);
  const risultato = comeTesto(b.risultato).trim();
  if (b.ok && risultato) return { ok: true, id, stato: "fatto", risultato: taglia(risultato, MAX_RISPOSTA - coda.length) + coda };
  const perche = comeTesto(b.errore).trim() || (b.ok ? "la risposta dell'AD è arrivata vuota" : "nessun motivo indicato");
  return { ok: true, id, stato: "errore", risultato: taglia(`L'AD non ha consegnato il compito: ${perche}.`, MAX_RISPOSTA - coda.length) + coda };
}

/**
 * Il blocco degli avvisi, entro MAX_AVVISI. Se non ci stanno tutti si tengono i primi e si dice quanti mancano:
 * il collaudo del 10/12 ne ha mandati 20 da 900 caratteri e ne arrivavano 14, senza una riga che lo dicesse.
 */
function bloccoAvvisi(avvisi: string[]): string {
  if (!avvisi.length) return "";
  const testa = "\n\nAvvisi dell'AD:";
  const righe = avvisi.map((a) => `\n- ${a}`);
  const nota = (n: number) => `\n[altri ${n} avvisi tagliati: non ci stavano]`;
  let fuori = 0;
  while (fuori < righe.length && (testa + righe.slice(0, righe.length - fuori).join("") + (fuori ? nota(fuori) : "")).length > MAX_AVVISI) fuori++;
  const tenute = righe.slice(0, righe.length - fuori);
  // Un avviso solo, più lungo di tutto lo spazio: si taglia lui, non si perde.
  if (!tenute.length) return spezzaSicuro(testa + righe[0], MAX_AVVISI - nota(righe.length - 1).length) + (righe.length > 1 ? nota(righe.length - 1) : "");
  return testa + tenute.join("") + (fuori ? nota(fuori) : "");
}

/** Le righe che la casella «Lavori trovati» rilegge dalla risposta: la stessa forma che legge la caccia. */
export { RE_RIGA_CASELLA };
export const RIGHE_RICOPIATE = "Righe per la casella «Lavori trovati», ricopiate dalla risposta tagliata:";

/**
 * Una risposta troppo lunga si taglia tenendo l'inizio. Le righe TROVATO, PRESO e CHIUSO però stanno in fondo: tagliando
 * si perdevano proprio quelle (collaudo del 9/12). Si ricopiano dopo il taglio, le più recenti, entro un quarto dello
 * spazio; una riga che c'era già prima del taglio non fa danno, perché la caccia tiene l'ultima per segno. Si ricopiano
 * anche le promesse scritte in una forma che il lettore non sa leggere (`eRigaDellaRete`): senza, il taglio le perdeva.
 */
export function taglia(s: string, max: number = MAX_RISPOSTA): string {
  if (s.length <= max) return s;
  const righe = s.split("\n").filter((r) => RE_RIGA_CASELLA.test(r) || eRigaDellaRete(r)).map((r) => (r.length > 600 ? r.slice(0, 600) : r));
  const tenute: string[] = [];
  let spazio = Math.floor(max / 4);
  for (const r of righe.reverse()) {
    if (r.length + 1 > spazio) break;
    tenute.unshift(r);
    spazio -= r.length + 1;
  }
  // Il taglio si dice: il 9/12 mezza risposta è sparita e nella pagina non c'era un segno che mancasse qualcosa.
  const avviso = `\n\n${notaTaglio(s.length, max)}`;
  const coda = avviso + (tenute.length ? `\n\n${RIGHE_RICOPIATE}\n${tenute.join("\n")}` : "");
  // Con un tetto piccolo la nota non ci sta: allora solo il testo tagliato, ma mai oltre il tetto.
  if (coda.length >= max) return spezzaSicuro(s, max);
  return spezzaSicuro(s, max - coda.length) + coda;
}

/** La riga che dice a Nicola che la risposta è stata tagliata, e di quanto. */
export function notaTaglio(lunga: number, tenuti: number = MAX_RISPOSTA): string {
  return `[Risposta tagliata: l'AD ha scritto ${lunga.toLocaleString("it-IT")} caratteri, qui ne restano al massimo ${tenuti.toLocaleString("it-IT")}. Il resto non è stato salvato: chiedi all'AD di mandarlo in una PR.]`;
}

/** Taglia a `max` caratteri (puntini compresi) senza spezzare un'emoji a metà: mezzo carattere diventa un punto di domanda sulla pagina. */
function spezzaSicuro(s: string, max: number): string {
  if (max <= 0) return "";
  if (s.length <= max) return s;
  let fine = Math.max(0, max - 1);
  const ultimo = s.charCodeAt(fine - 1);
  if (ultimo >= 0xd800 && ultimo <= 0xdbff) fine -= 1;
  return s.slice(0, fine) + "…";
}

/** La nota che sta nella riga mentre l'AD lavora: la pagina la mostra sotto il compito. */
export const NOTA_IN_CORSO = "L'AD ci sta lavorando sul tuo piano Max, passando da n8n. La risposta arriva qui, di solito in pochi minuti e al massimo in mezz'ora.";
