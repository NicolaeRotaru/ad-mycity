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
