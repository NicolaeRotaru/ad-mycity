/**
 * LA LETTURA DEI COMPITI CON L'IMPRONTA (ETag), dalla parte della pagina.
 *
 * La pagina rilegge i compiti ogni minuto, ogni 13 secondi se uno è in viaggio. Manda l'impronta dell'ultima lista
 * avuta: se niente è cambiato, la rotta risponde 304 senza corpo e la lista resta com'è.
 *
 * Il collaudo del 9/12 ha trovato il buco: dopo un intoppo di rete (il telefono che cambia rete, il portatile che si
 * risveglia, una pagina d'errore in HTML) la lista diventava «non letta» ma l'impronta restava. La lettura dopo
 * riceveva 304 e la lista restava vuota finché un compito non cambiava. Qui la regola è una sola: l'impronta vale
 * solo insieme alla lista che descrive. Ogni volta che la lista non c'è, l'impronta si scorda.
 *
 * Senza import del server (niente node:crypto): la usa il browser. La prova è lib/ufficio-leggi-compiti.test.mts.
 */

export type LetturaCompiti<T> =
  /** niente di nuovo (304), oppure il login è scaduto (401): la lista resta com'era */
  | { cambiata: false; etag: string | null }
  /** una lista nuova, oppure null se la coda non si legge */
  | { cambiata: true; lista: T[] | null; etag: string | null };

export async function leggiCompitiConImpronta<T>(chiedi: (etag: string | null) => Promise<Response>, etag: string | null): Promise<LetturaCompiti<T>> {
  try {
    const r = await chiedi(etag);
    if (r.status === 304) return { cambiata: false, etag };
    // Login scaduto: lo dice già la riga in alto. La lista resta com'era, l'impronta pure.
    if (r.status === 401) return { cambiata: false, etag };
    const j = await r.json().catch(() => null);
    const lista: T[] | null = r.ok && Array.isArray(j?.compiti) ? (j.compiti as T[]) : null;
    return { cambiata: true, lista, etag: lista ? r.headers.get("ETag") : null };
  } catch {
    return { cambiata: true, lista: null, etag: null };
  }
}
