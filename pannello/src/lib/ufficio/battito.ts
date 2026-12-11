/**
 * IL BATTITO DELLA SQUADRA — quante tracce di lavoro lascia ogni senior, giorno per giorno, negli ultimi 60 giorni.
 *
 * Nicola, 9/12/2026: «migliora l'ufficio, dai il massimo». Fino a oggi la pagina scriveva «Il battito · da
 * collegare» e, nella scheda di ogni senior, «Attività · ultimi 30 giorni: dato da collegare»: le fonti c'erano,
 * ma nessuno le contava per giorno. Una traccia è una riga vera con una data:
 *   ① una riga della SALA-OPERATIVA o del CARTELLINO (FACCIO, FATTO, PASSO-A, SERVE…);
 *   ② un esito nel quaderno del senior (`esiti_giorni` di chiusura-loop.json, scritto da cervello/battito-giorni.mjs);
 *   ③ un lavoro della coda finito o finito in errore, col nome del senior in `esperto`.
 * Niente stime: un giorno senza tracce resta a zero, e se nessuna fonte si legge il battito è `null` («da collegare»).
 *
 * Funzione pura, senza import del Pannello: la prova è lib/ufficio-battito.test.mts.
 */
import { eAffido, normalizzaChi, type LavoroLeggero, type RigaSala } from "./stato";
import { INIZIO_MOTIVO_ORFANO } from "./turno";

export const GIORNI_BATTITO = 60;

export type QuadernoGiorni = { reparto: string; esiti_giorni?: Record<string, number> | null };
export type Battito = {
  /** I giorni, dal più vecchio a oggi, «AAAA-MM-GG» di Piacenza. */
  giorni: string[];
  /** Tutte le tracce per giorno. */
  totale: number[];
  /** Le tracce di ogni senior per giorno (solo chi ne ha almeno una). */
  perChi: Record<string, number[]>;
  /** Da quali fonti viene, quante tracce per fonte: per dirlo sotto il grafico. `null` = quella fonte non si è letta. */
  fonti: { sala: number | null; quaderni: number | null; lavori: number | null };
};

/** Il giorno di Piacenza di un istante («AAAA-MM-GG»). */
export function giornoPiacenza(ms: number): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
}

/** Gli ultimi `n` giorni di Piacenza fino a quello di `adesso`, dal più vecchio. */
export function ultimiGiorni(adesso: number, n = GIORNI_BATTITO): string[] {
  const oggi = giornoPiacenza(adesso);
  const t = Date.parse(`${oggi}T12:00:00Z`);
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(new Date(t - i * 86_400_000).toISOString().slice(0, 10));
  return out;
}

/** Quante righe della coda al massimo per il battito. Se la lettura ne porta tante quante il tetto, è tagliata. */
// Mille, non duemila: Supabase taglia da solo ogni lettura a 1000 righe («Max rows» di serie) e non lo dice. Con un tetto
// di 2000 la lettura tagliata arrivava a 1000 righe, sotto il tetto, e i giorni più vecchi risultavano «letti e vuoti»
// (collaudo del 10/12). Così una lettura piena vale «non letti». Oggi i lavori dei 60 giorni sono circa 240.
export const TETTO_LAVORI_BATTITO = 1000;

/**
 * Le parole esatte con cui comincia il motivo di una riga chiusa in «errore» dal giro degli orfani (`turno.ts`,
 * `motivoOrfano`). Una riga così non è lavoro: il compito è rimasto appeso, il senior non ha fatto niente. La frase
 * è una sola, quella dei senior: se la cambiano, il battito la segue da solo (accordo del 10/12 alle 00:45).
 */
export { INIZIO_MOTIVO_ORFANO };

/**
 * La domanda alla coda per il battito: i lavori finiti da `dal` in poi, senza i compiti appesi chiusi dalla pulizia.
 * Il filtro sta nella domanda e non dopo: così il testo delle risposte non viaggia (fino a 1000 righe ogni 5 minuti).
 */
export function domandaLavoriBattito(dal: string, limite: number): URLSearchParams {
  return new URLSearchParams({
    select: "created_at,updated_at,stato,tipo,esperto",
    stato: "in.(fatto,errore)",
    updated_at: `gte.${dal}`,
    // Fra virgolette: il punto della frase è un carattere riservato nei filtri di PostgREST.
    or: `(stato.eq.fatto,risultato.is.null,risultato.not.like."${INIZIO_MOTIVO_ORFANO}*")`,
    order: "updated_at.desc",
    limit: String(limite),
  });
}

/**
 * I lavori della coda per il battito: TUTTI quelli finiti dei 60 giorni, non le ultime righe. Prima il battito
 * riceveva le ultime 34 righe della coda (quelle che la pagina usa per le ultime mosse) e le contava come 60 giorni:
 * i giorni non letti risultavano «letti e vuoti», e la frase sotto il grafico inventava una crescita (collaudo del
 * 9/12: 34 lavori contati su 240, tracce in 9 giorni su 60). `leggi` chiede alla coda i lavori aggiornati da `dal`
 * in poi; una lettura fallita o tagliata dal tetto vale null, cioè «non letti»: meglio dire «non so» che contare metà.
 */
export async function lavoriPerBattito(
  leggi: (dal: string, limite: number) => Promise<LavoroLeggero[] | null>,
  adesso: number,
  giorni = GIORNI_BATTITO,
): Promise<LavoroLeggero[] | null> {
  // Un giorno di margine prima del primo: il giorno di Piacenza comincia alle 23 o alle 22 del giorno prima in UTC.
  const dal = new Date(Date.parse(`${ultimiGiorni(adesso, giorni)[0]}T00:00:00Z`) - 86_400_000).toISOString();
  const righe = await leggi(dal, TETTO_LAVORI_BATTITO);
  if (righe == null || righe.length >= TETTO_LAVORI_BATTITO) return null;
  return righe;
}

export function calcolaBattito(input: {
  roster: string[];
  sala: RigaSala[] | null;
  quaderni: QuadernoGiorni[] | null;
  lavori: LavoroLeggero[] | null;
  /** Converte una data del vault («2026-11-16 01:41», ora di Piacenza) in un istante ISO. */
  aIso: (vault: string) => string;
  adesso: number;
  giorni?: number;
}): Battito | null {
  // Un chiusura-loop.json scritto da un programma di prima del 9/12 non ha `esiti_giorni`: quella fonte non è
  // «letta e vuota» (412 tracce su 443 il 9/12 vengono dai quaderni), è non letta.
  const quaderni = input.quaderni?.some((q) => q.esiti_giorni != null && typeof q.esiti_giorni === "object") ? input.quaderni : null;
  if (input.sala == null && quaderni == null && input.lavori == null) return null;
  const giorni = ultimiGiorni(input.adesso, input.giorni ?? GIORNI_BATTITO);
  const indice = new Map(giorni.map((g, i) => [g, i]));
  const roster = new Set(input.roster);
  const perChi: Record<string, number[]> = {};
  const totale = giorni.map(() => 0);
  const fonti = { sala: 0, quaderni: 0, lavori: 0 };
  const segna = (chi: string, giorno: string, quanti: number, fonte: keyof typeof fonti) => {
    const i = indice.get(giorno);
    if (i == null || !(quanti > 0) || chi === "nicola") return;
    if (!perChi[chi]) perChi[chi] = giorni.map(() => 0);
    perChi[chi][i] += quanti;
    totale[i] += quanti;
    fonti[fonte] += quanti;
  };

  for (const r of input.sala ?? []) {
    const t = Date.parse(input.aIso(r.ts));
    if (!Number.isFinite(t) || t > input.adesso + 10 * 60_000) continue;
    // Le righe AFFIDA-A le scrive la guardia, non il senior: non sono una sua traccia di lavoro (stato.ts, eAffido).
    if (eAffido(r.tipo)) continue;
    segna(normalizzaChi(r.reparto, roster), giornoPiacenza(t), 1, "sala");
  }
  for (const q of quaderni ?? []) {
    const chi = normalizzaChi(q.reparto, roster);
    // Un quaderno che non è di un senior (o del direttore) non accende nessuno.
    if (chi !== q.reparto && !(chi === "AD" && /^ad$/i.test(q.reparto))) continue;
    for (const [g, n] of Object.entries(q.esiti_giorni ?? {})) segna(chi, g, Number(n), "quaderni");
  }
  for (const l of input.lavori ?? []) {
    if (l.stato !== "fatto" && l.stato !== "errore") continue;
    const t = Date.parse(l.updated_at || l.created_at);
    if (!Number.isFinite(t) || t > input.adesso + 10 * 60_000) continue;
    segna(normalizzaChi(l.esperto, roster), giornoPiacenza(t), 1, "lavori");
  }
  return {
    giorni,
    totale,
    perChi,
    fonti: { sala: input.sala == null ? null : fonti.sala, quaderni: quaderni == null ? null : fonti.quaderni, lavori: input.lavori == null ? null : fonti.lavori },
  };
}

/**
 * LA MACCHINA DEL TEMPO — com'era l'ufficio la sera di un giorno passato, ricostruito dal battito.
 *
 * Con le stesse soglie di stato.ts, ma a grana di giorno: chi ha lasciato tracce quel giorno è «ha lavorato» (C),
 * chi nei 7 giorni prima è «sveglio» (S), chi prima ancora (dentro i 60 giorni letti) «dorme» (D), chi mai «mai
 * usato» (M). Chi ha tracce solo DOPO quel giorno, quel giorno non c'era ancora: M. Prima dei 60 giorni letti il
 * battito non sa niente: un senior che ha lavorato a settembre risulta M anche se il 15/10 «dormiva». La pagina lo
 * dice accanto alla data.
 */
export type LetteraGiorno = "C" | "S" | "D" | "M";
export function statiAlGiorno(perChi: Record<string, number[]>, nomi: string[], i: number): Record<string, LetteraGiorno> {
  const out: Record<string, LetteraGiorno> = {};
  for (const nome of nomi) {
    const h = perChi[nome];
    if (!h || i < 0) {
      out[nome] = "M";
      continue;
    }
    let ultimo = -1;
    for (let j = Math.min(i, h.length - 1); j >= 0; j--) {
      if (h[j] > 0) {
        ultimo = j;
        break;
      }
    }
    out[nome] = ultimo < 0 ? "M" : ultimo === i ? "C" : i - ultimo <= 7 ? "S" : "D";
  }
  return out;
}
