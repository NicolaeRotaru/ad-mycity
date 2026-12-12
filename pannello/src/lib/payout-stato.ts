/**
 * IN CHE CASELLA VA IL BONIFICO DI UN ORDINE (contabilita, 10/12/2026: «la Home dice 62,54 € pagati, i bonifici fatti sono 0 €»).
 *
 * Prima il Pannello cercava parole dentro lo stato: «remit» valeva «pagato». Ma AWAITING_REMITTANCE vuol dire
 * «in attesa dei contanti dal fattorino», cioè niente bonifico. E non guardava se l'ordine era consegnato o
 * annullato: l'ordine annullato del 24/06 entrava nel conto. Risultato: 6 ordini su 6 «pagati», 0 € versati davvero.
 *
 * Qui gli stati veri, gli stessi del sito (mycity: lib/admin/etichette.ts, lib/guadagni/negozio.ts):
 * - versato: TRANSFERRED (bonifico di Stripe) o PAID_MANUALLY (il bonifico del lunedì fatto a mano);
 * - ripresa fallita: REVERSAL_FAILED, il bonifico era partito e lo storno non è riuscito: soldi da recuperare a mano;
 * - fallito: FAILED;
 * - rimborsato: REFUNDED o REVERSED, cioè ripreso dal negozio — non è un bonifico da fare;
 * - al banco: CASH_IN_STORE, o ritiro in negozio pagato in contanti (`pickup_in_store` con `cod`): il negozio incassa
 *   al banco, nessun bonifico. Il ritiro pagato con la carta passa dal bonifico normale, come nel sito
 *   (`contaNelFatturato` guarda il banco solo sui contanti, secondo collaudo dell'11/12);
 * - non ancora dovuto: l'ordine non è consegnato, quindi il negozio non ha ancora niente da ricevere;
 * - dovuto: consegnato e senza bonifico (HELD, PROCESSING, PENDING, AWAITING_REMITTANCE…).
 * Un ordine annullato esce dal conto. Gli euro sono il netto dopo gli storni, come nel sito (`nettoDopoStorni`).
 *
 * Funzioni pure: la prova è lib/payout-stato.test.mts, e chiama `riepilogoPayout`, cioè il conto vero del riquadro.
 */

export type CasellaPayout = "versato" | "ripresa_fallita" | "fallito" | "rimborsato" | "al_banco" | "non_ancora_dovuto" | "dovuto" | "annullato";

export type OrdinePayout = {
  payout_status?: string | null;
  payout_at?: string | null;
  delivery_status?: string | null;
  canceled_at?: string | null;
  pickup_in_store?: boolean | null;
  payment_status?: string | null;
  payment_method?: string | null;
  seller_payout_cents?: number | string | null;
  seller_payout_reversed_cents?: number | string | null;
  refunded_amount_cents?: number | string | null;
  cash_collected_cents?: number | string | null;
  created_at?: string | null;
};

export const STATI_VERSATI = ["TRANSFERRED", "PAID_MANUALLY"] as const;

export function casellaPayout(o: OrdinePayout): CasellaPayout {
  const stato = String(o.payout_status ?? "").trim().toUpperCase();
  // Un bonifico già partito resta partito anche se poi l'ordine cambia: lo si conta, non lo si nasconde.
  if ((STATI_VERSATI as readonly string[]).includes(stato)) return "versato";
  if (stato === "REVERSAL_FAILED") return "ripresa_fallita";
  if (stato === "FAILED") return "fallito";
  if (stato === "REFUNDED" || stato === "REVERSED") return "rimborsato";
  // Solo una riga vecchia SENZA stato vale versata per la data: CASH_IN_STORE con payout_at (la commissione del
  // ritiro regolata, migrazione 916) non è un bonifico al negozio.
  if (!stato && o.payout_at) return "versato";
  if (String(o.delivery_status ?? "").toUpperCase() === "CANCELED" || o.canceled_at) return "annullato";
  const contanti = String(o.payment_method ?? "").toLowerCase() === "cod";
  if (stato === "CASH_IN_STORE" || (o.pickup_in_store === true && contanti)) return "al_banco";
  if (String(o.delivery_status ?? "").toUpperCase() !== "DELIVERED") return "non_ancora_dovuto";
  return "dovuto";
}

const cent = (v: unknown) => Number(v) || 0;
const euro = (c: number) => Math.round(c) / 100;

/** Il netto che arriva al negozio, dopo gli storni: lo stesso conto del sito (lib/guadagni/negozio.ts, nettoDopoStorni). */
export function nettoCent(o: OrdinePayout): number {
  return Math.max(0, cent(o.seller_payout_cents) - cent(o.seller_payout_reversed_cents));
}

export type RiepilogoPayout = {
  riepilogo: {
    ordini_con_incasso: number;
    completati: number;
    in_attesa: number;
    falliti: number;
    riprese_fallite: number;
    euro_in_attesa: number;
    euro_completati: number;
    non_ancora_dovuti: number;
    euro_non_ancora_dovuti: number;
    al_banco: number;
    annullati_esclusi: number;
    rimborsi: number;
    rimborsi_euro: number;
  };
  anomalie: { livello: "rosso" | "giallo"; testo: string }[];
  righe: { data: string | null | undefined; payout_eur: number; stato: "fallito" | "ripresa_fallita" | "in_attesa" | "non_ancora_dovuto"; payout_status: string; metodo: string }[];
};

/** Il conto del riquadro «Payout ai negozi», dagli ordini letti dal database. */
/** Da quanti giorni un ordine non consegnato diventa un avviso: i soldi del negozio sono fermi. */
export const GIORNI_FERMO = 7;

export function riepilogoPayout(orders: OrdinePayout[], adesso: number = Date.now()): RiepilogoPayout {
  // Ordini che toccano un payout del negozio: pagati a carta, o COD incassato, o con payout già tracciato.
  const conIncasso = orders.filter(
    (o) => o.payment_status === "PAID" || cent(o.cash_collected_cents) > 0 || o.payout_status != null || cent(o.seller_payout_cents) > 0,
  );
  const n = { completati: 0, falliti: 0, riprese: 0, inAttesa: 0, nonDovuti: 0, fermi: 0, alBanco: 0, annullati: 0 };
  const c = { completati: 0, inAttesa: 0, nonDovuti: 0, fermi: 0 };
  const righe: RiepilogoPayout["righe"] = [];
  for (const o of conIncasso) {
    const netto = nettoCent(o);
    const casella = casellaPayout(o);
    let stato: RiepilogoPayout["righe"][number]["stato"];
    switch (casella) {
      case "versato":
        n.completati++;
        c.completati += netto;
        continue;
      // Rimborsi e annullati non sono bonifici da fare: i rimborsi hanno il loro conto qui sotto.
      case "rimborsato":
        continue;
      case "annullato":
        n.annullati++;
        continue;
      case "al_banco":
        n.alBanco++;
        continue;
      case "ripresa_fallita":
        // Il bonifico era partito: conta fra i fatti, e va recuperato a mano.
        n.completati++;
        c.completati += netto;
        n.riprese++;
        stato = "ripresa_fallita";
        break;
      case "fallito":
        n.falliti++;
        stato = "fallito";
        break;
      case "non_ancora_dovuto":
        n.nonDovuti++;
        c.nonDovuti += netto;
        // Prima un ordine pagato e mai consegnato era «in attesa», con l'avviso giallo; ora non è ancora dovuto,
        // ma se resta fermo più di una settimana lo si dice lo stesso (collaudo dell'11/12).
        if (o.created_at && adesso - Date.parse(o.created_at) > GIORNI_FERMO * 86_400_000) {
          n.fermi++;
          c.fermi += netto;
        }
        stato = "non_ancora_dovuto";
        break;
      default:
        n.inAttesa++;
        c.inAttesa += netto;
        stato = "in_attesa";
    }
    righe.push({ data: o.created_at, payout_eur: euro(netto), stato, payout_status: o.payout_status || "(vuoto)", metodo: o.payment_method || "—" });
  }

  const rimborsiArr = orders.filter((o) => cent(o.refunded_amount_cents) > 0);
  const rimborsiCent = rimborsiArr.reduce((s, o) => s + cent(o.refunded_amount_cents), 0);

  const anomalie: RiepilogoPayout["anomalie"] = [];
  if (n.falliti > 0) anomalie.push({ livello: "rosso", testo: `${n.falliti} payout FALLITI da rilavorare` });
  if (n.riprese > 0) anomalie.push({ livello: "rosso", testo: `${n.riprese} storni ai negozi non riusciti: soldi da recuperare a mano` });
  if (n.inAttesa > 0) anomalie.push({ livello: "giallo", testo: `${n.inAttesa} payout in attesa — €${euro(c.inAttesa)} dovuti ai negozi` });
  if (n.fermi > 0)
    anomalie.push({ livello: "giallo", testo: `${n.fermi} ordini non consegnati da più di ${GIORNI_FERMO} giorni — €${euro(c.fermi)} del negozio fermi` });
  if (rimborsiArr.length > 0) anomalie.push({ livello: "giallo", testo: `${rimborsiArr.length} ordini con rimborso (€${euro(rimborsiCent)})` });

  righe.sort((a, b) => new Date(b.data ?? 0).getTime() - new Date(a.data ?? 0).getTime());

  return {
    riepilogo: {
      ordini_con_incasso: conIncasso.length,
      completati: n.completati,
      in_attesa: n.inAttesa,
      falliti: n.falliti,
      riprese_fallite: n.riprese,
      euro_in_attesa: euro(c.inAttesa),
      euro_completati: euro(c.completati),
      non_ancora_dovuti: n.nonDovuti,
      euro_non_ancora_dovuti: euro(c.nonDovuti),
      al_banco: n.alBanco,
      annullati_esclusi: n.annullati,
      rimborsi: rimborsiArr.length,
      rimborsi_euro: euro(rimborsiCent),
    },
    anomalie,
    righe: righe.slice(0, 20),
  };
}
