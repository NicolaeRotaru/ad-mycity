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

export type LetturaLista<T> = { cambiata: false } | { cambiata: true; lista: T[] | null };

/**
 * Il lettore della lista con la sua impronta e il numero di lettura (collaudo del 10/12). Tiene insieme le due cose che
 * stavano dentro la pagina senza prova: ① a ogni risposta l'impronta prende il valore che `leggiCompitiConImpronta` dà;
 * ② due letture sovrapposte (il giro di 60 secondi e quello di 13 che coincidono) non si pestano: una lista vecchia
 * che torna dopo una più nuova si scarta, e un 304 o un 401 non toccano mai l'impronta.
 * Si scarta solo se una più nuova è GIÀ TORNATA, non se è solo partita. Il terzo collaudo del 10/12 l'ha visto: con
 * una rete lenta, dove ogni lettura dura più dei 13 secondi del giro, ogni lista veniva scartata dalla lettura
 * partita dopo e la risposta nuova non compariva mai. `leggi()` dà null quando la lettura è stata superata.
 */
export function lettoreCompiti<T>(chiedi: (etag: string | null) => Promise<Response>) {
  let etag: string | null = null;
  let numero = 0;
  let tornata = 0;
  return {
    async leggi(): Promise<LetturaLista<T> | null> {
      const n = ++numero;
      const letta = await leggiCompitiConImpronta<T>(chiedi, etag);
      if (!letta.cambiata) return { cambiata: false }; // 304 o 401: niente cambia, nemmeno l'impronta
      if (n < tornata) return null; // una lettura più nuova è già tornata con la sua lista
      tornata = n;
      etag = letta.etag;
      return { cambiata: true, lista: letta.lista };
    },
    /** L'impronta che la prossima lettura manderà. */
    get impronta(): string | null {
      return etag;
    },
  };
}
