// Due decisioni pure del Pannello, fuori da page.tsx perché una prova le possa ESEGUIRE.
//
//  · il pallino della risposta non letta ha tre esiti, non due (letta / non letta / non lo so);
//  · il precarico dei testi rimette in gioco solo le righe che non sono arrivate affatto.

export type EsitoPallino = "letta" | "non-letta" | "non-so";

export type DatiPallino = {
  /** La chat è davvero aperta a schermo in questo momento. */
  chatAperta: boolean;
  /** Impronta dell'ultima risposta AD ("" = nessuna risposta finale visibile nel thread). */
  fp: string;
  /** Impronta dell'ultima risposta già letta da Nicola. */
  fpLetta: string | undefined;
  /** Quando Nicola ha letto la chat l'ultima volta (ISO), se l'ha mai letta. */
  lettaAt: string | undefined;
  /** Timestamp (ISO) dell'ultima risposta finale dei lavori, "" se non noto. */
  tsUltimaRisposta: string;
  /** Vero quando al thread manca testo che esiste (righe del poll mute): il «niente» non è la verità. */
  incompleto: boolean;
};

/**
 * Il pallino. Senza risposta visibile e col thread incompleto l'esito è «non lo so»: prima l'ignoto
 * collassava sul «letta» e il pallino si spegneva in silenzio. Mai forzato ad acceso: un pallino acceso
 * su un dato non letto sarebbe l'errore opposto.
 */
export function esitoPallino(d: DatiPallino): EsitoPallino {
  if (d.chatAperta) return "letta";
  if (!d.lettaAt) return "letta";
  if (!d.fp) return d.incompleto ? "non-so" : "letta";
  if (d.fpLetta === d.fp) return "letta";
  if (!d.tsUltimaRisposta) return "non-letta";
  return new Date(d.tsUltimaRisposta).getTime() > new Date(d.lettaAt).getTime() ? "non-letta" : "letta";
}

/**
 * Quali id del precarico vanno rimessi in gioco (cioè richiesti di nuovo al giro dopo): SOLO quelli
 * che non sono tornati affatto. Una riga arrivata vuota è un lavoro che davvero non ha testo e non si
 * richiede ogni otto secondi. Le righe tornate senza id (il tipo dei dettagli lo ammette) si saltano.
 */
export function idsDaRimettereInGioco(chiesti: string[], tornate: Array<{ id?: string }>): string[] {
  const arrivati = new Set((tornate || []).map((r) => r.id).filter((id): id is string => !!id));
  return (chiesti || []).filter((id) => !arrivati.has(id));
}

/**
 * Il thread è ancora incompleto DOPO la lettura? Una riga che il precarico ha già riletto ed è tornata
 * (anche vuota: un lavoro chiuso senza risposta, o senza domanda) è letta, non un buco: il suo testo
 * non arriverà mai, quindi non può tenere acceso per sempre il «non lo so».
 */
export function incompletoDopoLettura(
  incompleto: boolean,
  daRileggere: string[],
  tornati: ReadonlySet<string> | undefined
): boolean {
  if (!incompleto) return false;
  if (!tornati || (daRileggere || []).length === 0) return true;
  return daRileggere.some((id) => !tornati.has(id));
}

/** Gli stati in cui un lavoro non si muove più: solo lì una risposta vuota è vuota per sempre. */
const CHIUSI = new Set(["fatto", "errore", "annullato"]);

/**
 * Aggiunge gli id tornati dal precarico a quelli già noti, ma SOLO le righe tornate già chiuse: una riga
 * tornata vuota mentre il lavoro era ancora aperto può ricevere la risposta dopo, e contarla come letta
 * spegnerebbe il pallino su una risposta che esiste. Stesso Set se non c'è niente di nuovo.
 */
export function conTornati(prima: ReadonlySet<string>, tornate: Array<{ id?: string; stato?: string }>): ReadonlySet<string> {
  const nuovi = (tornate || [])
    .filter((r) => CHIUSI.has(String(r?.stato ?? "")))
    .map((r) => r.id)
    .filter((id): id is string => !!id && !prima.has(id));
  if (nuovi.length === 0) return prima;
  return new Set([...prima, ...nuovi]);
}
