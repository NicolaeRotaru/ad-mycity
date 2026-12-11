/**
 * PAYOUT AI NEGOZI — quale ordine è stato davvero pagato al negozio, e quale no.
 *
 * IL DIFETTO CHE CHIUDE (11/12/2026). La vecchia classificazione in `getRiconciliazionePayout`
 * cercava parole dentro lo stato con una regex (`/paid|complet|transfer|remit|.../i`).
 * `AWAITING_REMITTANCE` («in attesa dei contanti dal fattorino») contiene «remit», e quindi
 * veniva contato come payout COMPLETATO. «paid» prendeva anche «UNPAID». Risultato letto dal
 * vivo: 6 ordini in contrassegno, nessuno consegnato, nessun bonifico — e il riquadro
 * «Payout ai negozi» mostrava 62,54 € già pagati. Il vero importo pagato era 0 €.
 *
 * LA REGOLA. Gli stati sono un insieme chiuso (vincolo `orders_payout_status_check` del
 * marketplace). Si confronta per UGUAGLIANZA, mai per parole contenute. Uno stato che non
 * conosciamo non finisce MAI tra i pagati: va tra quelli in attesa, dove qualcuno lo guarda.
 *
 * Modulo puro: niente rete, niente database, niente alias `@/` (lo legge anche `node --test`).
 */

/** I due soli stati in cui MyCity ha davvero mandato i soldi al negozio. */
export const STATI_PAGATO: readonly string[] = ["TRANSFERRED", "PAID_MANUALLY"];
/** Il negozio ha incassato da solo, alla cassa: non è un bonifico di MyCity. */
export const STATI_INCASSATO_IN_NEGOZIO: readonly string[] = ["CASH_IN_STORE"];
/** Il pagamento al negozio è andato storto: serve una mano. */
export const STATI_FALLITO: readonly string[] = ["FAILED", "REVERSAL_FAILED"];
/** Il negozio non deve ricevere niente (soldi tornati al cliente o ripresi). */
export const STATI_NON_DOVUTO: readonly string[] = ["REFUNDED", "REVERSED"];
/**
 * Soldi da mandare al negozio. Sono DOVUTI solo a ordine consegnato (`delivery_status`
 * DELIVERED): prima sono «previsti», non ancora dovuti (regola della contabilità, 11/12/2026).
 */
export const STATI_IN_ATTESA: readonly string[] = [
  "PENDING",
  "HELD",
  "PROCESSING",
  "PENDING_SELLER_ONBOARDING",
  "AWAITING_REMITTANCE",
];

export type ClassePayout = "pagato" | "incassato_in_negozio" | "fallito" | "in_attesa" | "previsto" | "non_dovuto";

/** I soli campi dell'ordine che servono qui (come arrivano dal REST di Supabase). */
export type OrdinePayout = {
  payment_status?: string | null;
  seller_payout_cents?: number | string | null;
  payout_status?: string | null;
  delivery_status?: string | null;
  refunded_amount_cents?: number | string | null;
  cash_collected_cents?: number | string | null;
};

export type RiepilogoPayout = {
  ordini_con_incasso: number;
  completati: number;
  in_attesa: number;
  falliti: number;
  euro_in_attesa: number;
  euro_completati: number;
  rimborsi: number;
  rimborsi_euro: number;
  incassati_in_negozio: number;
  euro_incassati_in_negozio: number;
  previsti: number;
  euro_previsti: number;
  non_dovuti: number;
  euro_non_dovuti: number;
};

function stato(s: unknown): string {
  return typeof s === "string" ? s.trim().toUpperCase() : "";
}

function centesimi(v: unknown): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : 0;
}

/**
 * La classe di un ordine. L'ordine dei controlli conta:
 * ① pagato prima di tutto: se il bonifico è partito, i soldi sono usciti davvero, anche se
 *    l'ordine poi è stato annullato (contarli «non dovuti» nasconderebbe un'uscita vera);
 * ② ripresa fallita: soldi da recuperare a mano, qualunque sia la consegna;
 * ③ non dovuto: rimborsato, ripreso, o ordine annullato (non deve niente al negozio);
 * ④ fallito; ⑤ incassato in negozio (partita chiusa: né bonifico né attesa);
 * ⑥ stati di attesa (o vuoto con importo): DOVUTO solo se l'ordine è DELIVERED, altrimenti
 *    «previsto»; ⑦ uno stato sconosciuto va in attesa, dove qualcuno lo guarda: mai tra i pagati.
 * `payout_at` non conta: lo stato vale prima (un REFUNDED con payout_at non è pagato).
 */
export function classificaPayout(o: OrdinePayout): ClassePayout {
  const s = stato(o.payout_status);
  if (STATI_PAGATO.includes(s)) return "pagato";
  if (s === "REVERSAL_FAILED") return "fallito";
  if (STATI_NON_DOVUTO.includes(s) || stato(o.delivery_status) === "CANCELED") return "non_dovuto";
  if (STATI_FALLITO.includes(s)) return "fallito";
  if (STATI_INCASSATO_IN_NEGOZIO.includes(s)) return "incassato_in_negozio";
  if (s === "" && centesimi(o.seller_payout_cents) <= 0) return "non_dovuto";
  if (s === "" || STATI_IN_ATTESA.includes(s)) {
    return stato(o.delivery_status) === "DELIVERED" ? "in_attesa" : "previsto";
  }
  // Stato sconosciuto: mai tra i pagati.
  return "in_attesa";
}

/** Ordini che generano (o hanno generato) un payout verso il negozio. Stesso filtro di prima. */
export function haIncasso(o: OrdinePayout): boolean {
  return (
    o.payment_status === "PAID" ||
    centesimi(o.cash_collected_cents) > 0 ||
    o.payout_status != null ||
    centesimi(o.seller_payout_cents) > 0
  );
}

/** Il riepilogo del riquadro: somme fatte in centesimi interi, convertite in euro solo alla fine. */
export function riepilogaPayout(ordini: OrdinePayout[]): RiepilogoPayout {
  const conIncasso = ordini.filter(haIncasso);
  let completati = 0,
    inAttesa = 0,
    falliti = 0,
    inNegozio = 0,
    previsti = 0,
    nonDovuti = 0,
    centPrevisti = 0,
    centNonDovuti = 0,
    centCompletati = 0,
    centInAttesa = 0,
    centInNegozio = 0;
  for (const o of conIncasso) {
    const c = centesimi(o.seller_payout_cents);
    switch (classificaPayout(o)) {
      case "pagato":
        completati++;
        centCompletati += c;
        break;
      case "incassato_in_negozio":
        inNegozio++;
        centInNegozio += c;
        break;
      case "fallito":
        falliti++;
        break;
      case "previsto":
        previsti++;
        centPrevisti += c;
        break;
      case "non_dovuto":
        nonDovuti++;
        centNonDovuti += c;
        break;
      default:
        inAttesa++;
        centInAttesa += c;
    }
  }
  const rimborsati = ordini.filter((o) => centesimi(o.refunded_amount_cents) > 0);
  const centRimborsi = rimborsati.reduce((s, o) => s + centesimi(o.refunded_amount_cents), 0);
  return {
    ordini_con_incasso: conIncasso.length,
    completati,
    in_attesa: inAttesa,
    falliti,
    euro_in_attesa: centInAttesa / 100,
    euro_completati: centCompletati / 100,
    rimborsi: rimborsati.length,
    rimborsi_euro: centRimborsi / 100,
    incassati_in_negozio: inNegozio,
    euro_incassati_in_negozio: centInNegozio / 100,
    previsti,
    euro_previsti: centPrevisti / 100,
    non_dovuti: nonDovuti,
    euro_non_dovuti: centNonDovuti / 100,
  };
}
