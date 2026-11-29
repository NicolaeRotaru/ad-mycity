// Logica pura della Cabina (nessuna dipendenza, nessuna rete, nessun orologio: l'ora arriva dal
// chiamante). Decide cosa conta e cosa no. `marketplace-db.ts` e le route la chiamano; le prove la
// eseguono su dati scomodi (una data illeggibile, diecimila righe, una riga storta).

/** La data come millisecondi, oppure `null` se non si legge (anche `null`, vuota, o non-stringa). */
export function dataMs(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v !== "string" && typeof v !== "number" && !(v instanceof Date)) return null;
  const q = new Date(v as any).getTime();
  return Number.isFinite(q) ? q : null;
}

/** Cosa esce quando LEGGERE o CALCOLARE e' andato storto a meta': non e' «database non collegato». */
export function esitoErroreLettura(e: unknown): { connected: false; errore_lettura: true; error: string } {
  const msg = e instanceof Error ? e.message : String(e);
  return { connected: false, errore_lettura: true, error: `Errore durante la lettura dei dati: ${msg}` };
}

/** Ultimo ordine di ogni cliente: una riga con la data illeggibile si salta, non avvelena il cliente. */
export function ultimoOrdinePerCliente(orders: any[]): Record<string, number> {
  const ultimo: Record<string, number> = {};
  for (const o of orders) {
    if (!o || !o.user_id) continue;
    const q = dataMs(o.created_at);
    if (q === null) continue;
    ultimo[o.user_id] = Math.max(ultimo[o.user_id] ?? 0, q);
  }
  return ultimo;
}

/**
 * Raggruppa gli ordini pagati per cliente (tempi + spesa). La data si controlla PRIMA di aprire la
 * casella del cliente: un cliente con tutte le righe storte non esiste, non e' un cliente vuoto.
 */
export function raggruppaPerCliente(paid: any[]): { t: number[]; spesa: number }[] {
  const perCliente: Record<string, { t: number[]; spesa: number }> = {};
  for (const o of paid) {
    const quando = dataMs(o?.created_at);
    if (quando === null) continue;
    const k = String(o.user_id);
    (perCliente[k] ||= { t: [], spesa: 0 });
    perCliente[k].t.push(quando);
    perCliente[k].spesa += Number(o.total_price) || 0;
  }
  return Object.values(perCliente);
}

/** Gli ordini non falliti con la data leggibile: UN insieme solo, per il totale e per le barre. */
export function ordiniConOraLeggibile(orders: any[]): any[] {
  return orders.filter((o) => o && o.payment_status !== "FAILED" && dataMs(o.created_at) !== null);
}

/** Il numero dopo la `/` di un `Content-Range` («0-9999/25000» → 25000), o `null` se non c'e' / e' `*`. */
export function totaleDaContentRange(cr: string | null | undefined): number | null {
  const m = /\/(\d+)\s*$/.exec(String(cr ?? ""));
  return m ? Number(m[1]) : null;
}

/** Il `limit=` di una richiesta, o `null`. */
export function limiteDaQs(qs: string): number | null {
  const m = /(?:^|&)limit=(\d+)/.exec(qs);
  return m ? Number(m[1]) : null;
}

/**
 * La lettura e' stata TAGLIATA dal tetto? Col totale dichiarato dal database si confronta quello;
 * senza, una risposta piena fino al tetto e' sospetta (meglio «non so» che un numero finto).
 */
export function letturaTroncata(righe: number, limite: number | null, contentRange: string | null | undefined): boolean {
  const totale = totaleDaContentRange(contentRange);
  if (totale !== null) return totale > righe;
  return limite !== null && righe >= limite;
}

export const TETTO_CARRELLI = 10000;
const CARRELLI_COLONNE_SEMPRE = "recovered,last_activity";

/**
 * La domanda dei carrelli. Il filtro del tempo e quello dei recuperati si fanno NEL database:
 * `da` (ms) → `last_activity >= da`, `soloAbbandonati` → `recovered` non vero.
 */
export function richiestaCarrelli(opz: { conRecupero: boolean; daMs?: number | null; soloAbbandonati?: boolean }): string {
  const colonne = opz.conRecupero ? `${CARRELLI_COLONNE_SEMPRE},recovered_at` : CARRELLI_COLONNE_SEMPRE;
  const parti = [`select=${colonne}`];
  if (opz.daMs !== undefined && opz.daMs !== null) parti.push(`last_activity=gte.${new Date(opz.daMs).toISOString()}`);
  if (opz.soloAbbandonati) parti.push("recovered=not.is.true");
  parti.push(`limit=${TETTO_CARRELLI}`);
  return parti.join("&");
}

/** Sette giorni prima di `adesso` (l'orologio lo passa il chiamante, cosi' si prova con uno finto). */
export function setteGiorniPrima(adesso: number): number {
  return adesso - 7 * 86400000;
}

/**
 * Memoria del ripiego «migrazione non applicata»: una volta saputo che la colonna manca, per `ttlMs`
 * non si rifa' la domanda che fallisce (poi si ritenta: la migrazione puo' arrivare).
 */
export function creaMemoriaRipiego(ttlMs: number) {
  let fino = 0;
  return {
    saltaSonda: (adesso: number) => adesso < fino,
    ricorda: (adesso: number) => {
      fino = adesso + ttlMs;
    },
    dimentica: () => {
      fino = 0;
    },
  };
}
