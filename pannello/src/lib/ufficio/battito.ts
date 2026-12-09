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
import { normalizzaChi, type LavoroLeggero, type RigaSala } from "./stato";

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
  if (input.sala == null && input.quaderni == null && input.lavori == null) return null;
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
    segna(normalizzaChi(r.reparto, roster), giornoPiacenza(t), 1, "sala");
  }
  for (const q of input.quaderni ?? []) {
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
    fonti: { sala: input.sala == null ? null : fonti.sala, quaderni: input.quaderni == null ? null : fonti.quaderni, lavori: input.lavori == null ? null : fonti.lavori },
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
