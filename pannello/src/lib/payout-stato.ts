/**
 * IN CHE CASELLA VA IL BONIFICO DI UN ORDINE (contabilita, 10/12/2026: «la Home dice 62,54 € pagati, i bonifici fatti sono 0 €»).
 *
 * Prima il Pannello cercava parole dentro lo stato: «remit» valeva «pagato». Ma AWAITING_REMITTANCE vuol dire
 * «in attesa dei contanti dal fattorino», cioè niente bonifico. E non guardava se l'ordine era consegnato o
 * annullato: l'ordine annullato del 24/06 entrava nel conto. Risultato: 6 ordini su 6 «pagati», 0 € versati davvero.
 *
 * Qui gli stati veri, gli stessi del sito (mycity: lib/admin/etichette.ts, lib/guadagni/negozio.ts):
 * - versato: TRANSFERRED (bonifico di Stripe) o PAID_MANUALLY (il bonifico del lunedì fatto a mano);
 * - fallito: FAILED o REVERSAL_FAILED;
 * - rimborsato: REFUNDED o REVERSED, cioè ripreso dal negozio — non è un bonifico da fare;
 * - al banco: CASH_IN_STORE, il negozio ha già incassato al ritiro — nessun bonifico da fare;
 * - non ancora dovuto: l'ordine non è consegnato, quindi il negozio non ha ancora niente da ricevere;
 * - dovuto: consegnato e senza bonifico (HELD, PROCESSING, PENDING, AWAITING_REMITTANCE…).
 * Un ordine annullato esce dal conto.
 *
 * Funzione pura: la prova è lib/payout-stato.test.mts.
 */

export type CasellaPayout = "versato" | "fallito" | "rimborsato" | "al_banco" | "non_ancora_dovuto" | "dovuto" | "annullato";

export type OrdinePayout = {
  payout_status?: string | null;
  payout_at?: string | null;
  delivery_status?: string | null;
  canceled_at?: string | null;
};

export const STATI_VERSATI = ["TRANSFERRED", "PAID_MANUALLY"] as const;
const STATI_FALLITI = ["FAILED", "REVERSAL_FAILED"];
const STATI_RIMBORSATI = ["REFUNDED", "REVERSED"];

export function casellaPayout(o: OrdinePayout): CasellaPayout {
  const stato = String(o.payout_status ?? "").trim().toUpperCase();
  // Un bonifico già partito resta partito anche se poi l'ordine cambia: lo si conta, non lo si nasconde.
  if ((STATI_VERSATI as readonly string[]).includes(stato)) return "versato";
  // Una riga vecchia senza stato ma con la data del bonifico: il bonifico c'è.
  if (!stato && o.payout_at) return "versato";
  if (STATI_FALLITI.includes(stato)) return "fallito";
  if (STATI_RIMBORSATI.includes(stato)) return "rimborsato";
  if (String(o.delivery_status ?? "").toUpperCase() === "CANCELED" || o.canceled_at) return "annullato";
  if (stato === "CASH_IN_STORE") return "al_banco";
  if (String(o.delivery_status ?? "").toUpperCase() !== "DELIVERED") return "non_ancora_dovuto";
  return "dovuto";
}
