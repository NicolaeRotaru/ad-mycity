/**
 * FERMARE UN MESSAGGIO GIÀ MANDATO (Nicola, 10/12/2026: «aggiungi la funzione che si può fermare un messaggio
 * già inviato»).
 *
 * Un messaggio della chat dell'ufficio è una riga della coda `lavori` che comincia con «[ufficio]». Parte verso n8n
 * e resta «in corso» finché n8n non rimette la risposta (POST /api/ufficio/compito/esito). Fermarlo vuol dire:
 *   1. la riga passa ad «annullato», con un compare-and-set: solo se è ancora «in coda» o «in corso»;
 *   2. da lì la porta dell'esito non la cambia più (accetta solo righe «in coda» o «in corso»), quindi la risposta
 *      che arriva dopo non compare in chat e il senior sulla pianta si ferma;
 *   3. a n8n la porta dell'esito risponde «ricevuta, ma fermata da Nicola» (200), così il flusso 28 non ritenta
 *      tre volte e non manda l'avviso di flusso rotto. La risposta resta solo nella storia delle esecuzioni di n8n.
 *
 * Quello che NON fa: non spegne la sessione dell'AD già partita sul piano Max. Il Pannello non ha la chiave di n8n
 * né quella della routine: quel lavoro finisce da solo (al massimo 30 minuti) e la sua risposta viene scartata.
 *
 * Qui tutta la logica, provata da lib/ufficio-ferma.test.mts. Le due rotte (/api/ufficio/compito/ferma e la porta
 * dell'esito) passano solo la lettura e la scrittura del database: così la prova esercita lo stesso codice delle rotte.
 */

/** Gli stati da cui un messaggio si può fermare: dopo «fatto», «errore» o «annullato» non c'è più niente da fermare. */
export const STATI_FERMABILI = ["in_attesa", "in_corso"] as const;

export function siPuoFermare(stato: string | null | undefined): boolean {
  return (STATI_FERMABILI as readonly string[]).includes(String(stato ?? ""));
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** L'id del messaggio da fermare, dal corpo della richiesta. `null` se manca o non è un id della coda. */
export function idDaFermare(corpo: unknown): string | null {
  if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) return null;
  const id = (corpo as { id?: unknown }).id;
  if (typeof id !== "string") return null;
  const pulito = id.trim();
  return UUID.test(pulito) ? pulito : null;
}

/** Giorno e ora di Piacenza, «10/12 alle 00:47». Vuoto se il fuso non si legge. */
export function oraPiacenzaBreve(quando: Date): string {
  try {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(quando)
        .map((x) => [x.type, x.value]),
    );
    return `${p.day}/${p.month} alle ${p.hour}:${p.minute}`;
  } catch {
    return "";
  }
}

/** Il testo che resta sulla riga fermata: è quello che si legge nella chat al posto della risposta. */
export const PAROLE_FERMATO = "Fermato da Nicola";
export function notaFermato(quando: Date): string {
  const ora = oraPiacenzaBreve(quando);
  return `${PAROLE_FERMATO}${ora ? ` il ${ora}` : ""}. Se la risposta arriva dopo, non compare qui.`;
}

/** Una riga della coda come la legge la rotta: basta lo stato e l'inizio della richiesta. */
export type RigaLetta = { stato: string; richiesta?: string | null } | null;

const eDellUfficio = (r: RigaLetta) => Boolean(r && String(r.richiesta ?? "").startsWith("[ufficio]"));

/**
 * Cosa risponde la rotta quando il compare-and-set non ha cambiato niente. `riga` è la riga riletta subito dopo:
 * il messaggio può essere stato fermato da un'altra scheda, o la risposta può essere arrivata un attimo prima.
 */
export function rispostaFermaMancata(riga: RigaLetta): { status: number; corpo: { ok: boolean; stato?: string; gia?: boolean; error?: string } } {
  if (!riga || !eDellUfficio(riga)) return { status: 404, corpo: { ok: false, error: "Non trovo questo messaggio fra quelli dell'ufficio: ricarica la pagina." } };
  if (riga.stato === "annullato") return { status: 200, corpo: { ok: true, stato: "annullato", gia: true } };
  if (riga.stato === "fatto") return { status: 409, corpo: { ok: false, stato: "fatto", error: "La risposta è arrivata un attimo prima: non c'è più niente da fermare." } };
  if (riga.stato === "errore") return { status: 409, corpo: { ok: false, stato: "errore", error: "Si era già fermato da solo con un errore: non c'è più niente da fermare." } };
  // Ancora in coda o in corso: il compare-and-set doveva passare. Di solito è la memoria che non ha risposto.
  return { status: 503, corpo: { ok: false, stato: riga.stato, error: "La memoria del Pannello non ha risposto: il messaggio NON è fermato. Riprova." } };
}

/** Quando la memoria non risponde non si sa se la scrittura è passata: si dice così, non «non è fermato» (collaudo del 10/12). */
export const FERMA_INCERTO = "La memoria del Pannello non ha risposto: non so se si è fermato. Ricarica la pagina: se il messaggio dice ancora «Ci sta lavorando», premi di nuovo Ferma.";

/** Il testo intero del messaggio, a capo compresi: è quello che torna nella casella per correggerlo (collaudo del 10/12). */
export function testoDelMessaggio(richiesta: string | null | undefined): string {
  const r = String(richiesta ?? "");
  const i = r.indexOf("\nIl compito:\n");
  return i >= 0 ? r.slice(i + "\nIl compito:\n".length).trim() : "";
}

/** Le due mani sul database che servono a fermare un messaggio: la rotta passa quelle vere, la prova quelle finte. */
export type ManiFerma = {
  cambia: (id: string, stati: string[], patch: { stato: string; risultato: string }) => Promise<(NonNullable<RigaLetta> & { id: string }) | null | "non_collegata">;
  leggi: (id: string) => Promise<RigaLetta>;
  adesso: () => Date;
};
export type EsitoFerma = { status: number; corpo: { ok: boolean; stato?: string; gia?: boolean; error?: string; testo?: string; riga?: unknown } };

/** Tutto il lavoro della rotta /api/ufficio/compito/ferma, tranne il login (che la rotta fa per prima cosa). */
export async function fermaMessaggio(corpo: unknown, mani: ManiFerma): Promise<EsitoFerma> {
  const id = idDaFermare(corpo);
  if (!id) return { status: 400, corpo: { ok: false, error: "Manca il messaggio da fermare." } };
  const riga = await mani.cambia(id, [...STATI_FERMABILI], { stato: "annullato", risultato: notaFermato(mani.adesso()) });
  if (riga === "non_collegata") return { status: 503, corpo: { ok: false, error: FERMA_INCERTO } };
  if (riga) return { status: 200, corpo: { ok: true, stato: "annullato", testo: testoDelMessaggio(riga.richiesta), riga } };
  // Niente è cambiato: si rilegge la riga per dire il perché vero (già fermato, risposta appena arrivata, non c'è).
  const ora = await mani.leggi(id).catch(() => null);
  return rispostaFermaMancata(ora);
}

/**
 * La porta dell'esito, quando la riga non è più aperta: se è un messaggio dell'ufficio fermato da Nicola, la risposta
 * di n8n si riceve e si scarta (200), così il flusso non ritenta e non suona l'allarme. Ogni altro caso resta un 409.
 */
export function esitoSuRigaChiusa(riga: RigaLetta): { status: number; corpo: { ok: boolean; ignorato?: boolean; motivo?: string; error?: string } } {
  if (riga && eDellUfficio(riga) && riga.stato === "annullato")
    return { status: 200, corpo: { ok: true, ignorato: true, motivo: "il messaggio è stato fermato da Nicola: la risposta non si mostra" } };
  return { status: 409, corpo: { ok: false, error: "nessun compito dell'ufficio aperto con questo id" } };
}

/**
 * La porta dell'esito dopo il suo compare-and-set: `riga` è quello che ha tornato la scrittura. La rotta lo chiama con la
 * lettura vera del database; la prova con quella finta.
 */
export async function rispostaEsito(
  riga: { stato: string } | null | "non_collegata",
  stato: string,
  rileggi: () => Promise<RigaLetta>,
): Promise<{ status: number; corpo: { ok: boolean; stato?: string; ignorato?: boolean; motivo?: string; error?: string } }> {
  if (riga === "non_collegata") return { status: 503, corpo: { ok: false, error: "la memoria del Pannello non risponde: riprova" } };
  if (riga) return { status: 200, corpo: { ok: true, stato } };
  return esitoSuRigaChiusa(await rileggi().catch(() => null));
}
