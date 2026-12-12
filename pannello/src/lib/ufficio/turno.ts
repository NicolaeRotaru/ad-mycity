import { CACCIA } from "./caccia";
import { COME_LAVORA_AD, MARCA, REGOLE, leggiCompito, quandoRoma } from "./compito";

/**
 * IL TURNO DEI SENIOR E I COMPITI ORFANI (Nicola, 9/12/2026: «costruisci la seconda strada e fai fare a n8n tutto
 * quello che fa il server che n8n ancora non fa»).
 *
 * Il server dell'AD è spento per sempre dal 24/11. Metteva al lavoro sei senior ogni due ore e chiudeva da solo i lavori
 * rimasti appesi. Adesso li fa n8n, che non pensa: è solo l'orologio.
 *
 * ① IL TURNO. Il flusso n8n «28b · Turno dei senior» chiama POST /api/ufficio/turno a orario (di serie il lunedì alle
 *    7:43). Il Pannello scrive UN compito per l'AD nella coda dell'ufficio e lo manda al flusso 28, come un compito dato a
 *    mano. Nella routine c'è il repository: l'AD lancia `cervello/turno-senior.mjs`, che sa chi è di turno e perché
 *    (passaggi caduti, motori di soldi fermi, rotazione), e affida a ognuno la caccia al lavoro. Le righe TROVATO della
 *    risposta arrivano nella casella «Lavori trovati». La scelta di chi lavora resta in un posto solo, quello script:
 *    qui non se ne fa una copia.
 *
 * ② GLI ORFANI. Lo stesso flusso chiama POST /api/ufficio/orfani ogni 15 minuti. Un compito dell'ufficio che resta «in
 *    coda» o «in corso» oltre l'ora è orfano: n8n aspetta la routine al massimo 30 minuti, poi risponde comunque. Il
 *    server li chiudeva da solo; da quando è spento restavano «in corso» per sempre (il 9/12 uno era fermo dalle 20:07).
 *    Il giro degli orfani lo chiude in «errore» e dice perché, così Nicola sa che va ridato. Si chiama «orfani» e non
 *    «battito»: il battito, nella pagina dell'ufficio, è già il segno di vita della macchina.
 *
 * Qui solo funzioni pure: le prova `lib/ufficio-turno.test.mts`. La lettura e la scrittura della coda stanno nelle rotte,
 * che `cervello/test/porte-n8n-dell-ufficio.test.mjs` monta davvero con un database e un n8n finti.
 */

/** Quanti senior va in turno di serie: quattro stanno nel tetto di 0,9 milioni di token a settimana (conto del 9/12). */
export const QUANTI_DI_SERIE = 4;
/** Il massimo: oltre sei il turno non sta nella mezz'ora che n8n aspetta. */
export const QUANTI_MAX = 6;
/** Quanti senior si possono chiamare per nome in un turno. */
export const MAX_CONVOCATI = 3;
/** Il segno nella testa del compito: è come si riconosce un turno nella coda. */
export const SEGNO_TURNO = "turno dei senior partito da solo da n8n";
/** Due turni non partono a meno di così: se n8n riprova, il lavoro non raddoppia. */
export const ORE_FRA_DUE_TURNI = 20;
/** Oltre questo un compito dell'ufficio senza risposta è orfano: n8n aspetta la routine al massimo 30 minuti. */
export const MINUTI_ORFANO = 60;

const NOME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type RichiestaTurno = { ok: true; quanti: number; convoca: string[]; prova: boolean } | { ok: false; errore: string };

/**
 * Il corpo che manda n8n: { quanti?, convoca?, prova? }. Un corpo vuoto vale il turno di serie, in prova: si scrive nella
 * coda solo se n8n dice `prova: false`, e il flusso 28b lo dice soltanto in MODALITA vero. Nel dubbio non si spende.
 */
export function leggiRichiestaTurno(corpo: unknown, roster: ReadonlySet<string>): RichiestaTurno {
  if (corpo != null && (typeof corpo !== "object" || Array.isArray(corpo))) return { ok: false, errore: "corpo non leggibile" };
  const c = (corpo ?? {}) as { quanti?: unknown; convoca?: unknown; prova?: unknown };
  let quanti = QUANTI_DI_SERIE;
  if (c.quanti != null && c.quanti !== "") {
    const n = typeof c.quanti === "string" ? Number(c.quanti.trim()) : c.quanti;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > QUANTI_MAX) return { ok: false, errore: `quanti deve essere un numero intero da 1 a ${QUANTI_MAX}` };
    quanti = n;
  }
  let convoca: string[] = [];
  if (c.convoca != null && c.convoca !== "") {
    const grezzi = Array.isArray(c.convoca) ? c.convoca : typeof c.convoca === "string" ? c.convoca.split(",") : null;
    if (!grezzi) return { ok: false, errore: "convoca deve essere un elenco di nomi" };
    const nomi = [...new Set(grezzi.map((x) => (typeof x === "string" ? x.trim().toLowerCase() : "")).filter(Boolean))];
    const sconosciuti = nomi.filter((n) => !NOME.test(n) || !roster.has(n));
    if (sconosciuti.length) return { ok: false, errore: `non sono senior della squadra: ${sconosciuti.join(", ").slice(0, 200)}` };
    if (nomi.length > MAX_CONVOCATI) return { ok: false, errore: `al massimo ${MAX_CONVOCATI} senior chiamati per nome` };
    if (nomi.length > quanti) return { ok: false, errore: "i senior chiamati per nome sono più di quelli in turno" };
    convoca = nomi;
  }
  return { ok: true, quanti, convoca, prova: c.prova !== false };
}

/** Il compito che l'AD riceve: chi è di turno lo dice lo script, la caccia la fanno i senior. */
export function compitoTurno(quanti: number, convoca: readonly string[]): string {
  const comando = `node cervello/turno-senior.mjs --json --quanti ${quanti}` + (convoca.length ? ` --convoca ${convoca.join(",")}` : "");
  return [
    "Il turno dei senior: i senior cercano lavoro da soli, senza che nessuno glielo chieda. L'ha voluto Nicola il 9/12/2026 e parte da n8n a orario.",
    `1. Lancia \`${comando}\`: ti dice chi è di turno, perché, e il «focus» di ognuno. Se non gira, scegli tu ${quanti} senior fra quelli che non lavorano da più tempo e scrivi perché li hai scelti.`,
    `2. Affida a ognuno, con lo strumento Task e tutti insieme in parallelo, il suo focus e questo compito: «${CACCIA}»`,
    "3. I lavori trovati non si eseguono: oggi si guardano e basta. Li sceglie Nicola dalla casella «Lavori trovati» dell'ufficio.",
    "4. Il tempo è poco: la risposta deve partire entro 25 minuti dall'inizio. Se un senior non ha finito, consegna quello che c'è e scrivi chi manca.",
    "5. In fondo ricopia le righe di ognuno col suo nome davanti, una per riga: «TROVATO: @nome · giallo · Titolo — motivo. In parole semplici: … Propongo: …», con la frase semplice di ognuno. Se un senior non ha trovato niente: «TROVATO: @nome · niente — perché».",
  ].join("\n");
}

/** La richiesta intera che va nella coda. La testa è quella dei compiti dell'ufficio, così il Pannello la mostra come un compito all'AD. */
export function preparaTurno(quanti: number, convoca: readonly string[], adesso: Date): string {
  return `${MARCA} Compito di Nicola per «AD» · ${SEGNO_TURNO} il ${quandoRoma(adesso)}.\n\n${COME_LAVORA_AD} ${REGOLE}\n\nIl compito:\n${compitoTurno(quanti, convoca)}`;
}

/** Una riga della coda è un turno? Si guarda solo la prima riga: il testo di un compito qualunque non conta. */
export function eTurno(richiesta: string | null | undefined): boolean {
  const prima = String(richiesta ?? "").split("\n", 1)[0];
  return prima.startsWith(`${MARCA} Compito di Nicola per «AD» · ${SEGNO_TURNO} `);
}

type RigaCoda = { id: string; created_at: string; updated_at?: string | null; stato: string; richiesta?: string | null };

/** Da quando si guarda se c'è già un turno: la rotta legge la coda da qui in poi, non le ultime righe qualunque. */
export function inizioFinestraTurno(adesso: Date): string {
  return new Date(adesso.getTime() - ORE_FRA_DUE_TURNI * 3_600_000).toISOString();
}

/** Il turno già dato nelle ultime ORE_FRA_DUE_TURNI ore e non finito in errore: se c'è, non se ne dà un altro. */
export function turnoRecente(righe: readonly RigaCoda[], adesso: Date): RigaCoda | null {
  const da = adesso.getTime() - ORE_FRA_DUE_TURNI * 3_600_000;
  for (const r of righe) {
    if (!eTurno(r.richiesta)) continue;
    if (r.stato === "errore" || r.stato === "annullato") continue;
    const t = Date.parse(r.created_at);
    // Una data che non si legge non scagiona: meglio un turno in meno che due lavori dell'AD.
    if (!Number.isFinite(t) || t >= da) return r;
  }
  return null;
}

export type Orfano = { id: string; chi: string; minuti: number };

/**
 * I compiti dell'ufficio rimasti «in coda» o «in corso» da più di `minuti`. Il tempo si conta dall'ultimo cambio
 * (`updated_at`): un compito appena passato «in corso» non è orfano anche se è stato scritto prima.
 */
export function orfani(righe: readonly RigaCoda[], adesso: Date, minuti = MINUTI_ORFANO): Orfano[] {
  const fuori: Orfano[] = [];
  for (const r of righe) {
    if (r.stato !== "in_attesa" && r.stato !== "in_corso") continue;
    if (!String(r.richiesta ?? "").startsWith(`${MARCA} `)) continue;
    const t = Date.parse(r.updated_at || r.created_at);
    if (!Number.isFinite(t)) continue;
    const eta = Math.floor((adesso.getTime() - t) / 60_000);
    if (eta < minuti) continue;
    const c = leggiCompito({ id: r.id, created_at: r.created_at, updated_at: r.updated_at || r.created_at, stato: r.stato, richiesta: r.richiesta });
    fuori.push({ id: r.id, chi: c?.chi ?? "AD", minuti: eta });
  }
  return fuori;
}

/** Il motivo scritto sulla riga chiusa come orfana: dice cosa è successo e cosa fare, in parole semplici. */
// Le prime parole del motivo sono fisse: il battito della pagina Ufficio (lib/ufficio/battito.ts, ramo dell'Ufficio)
// le usa per non contare un compito orfano come un giorno di lavoro del senior. Accordo del 10/12/2026 00:58 con
// quella sessione: non cambiarle senza dirlo anche lì. Nei filtri «or»/«and» di PostgREST il punto va fra virgolette.
export const INIZIO_MOTIVO_ORFANO = "Chiuso dal giro degli orfani.";

export function motivoOrfano(minuti: number): string {
  const tempo = minuti >= 120 ? `${Math.floor(minuti / 60)} ore` : `${minuti} minuti`;
  return (
    `${INIZIO_MOTIVO_ORFANO} ` +
    `Il compito è rimasto aperto per ${tempo} senza che una risposta arrivasse al Pannello, e chi lo porta all'AD aspetta al massimo mezz'ora. ` +
    `O il compito non è arrivato all'AD, o l'AD non ha risposto, o la risposta si è persa per strada. ` +
    `Il risultato qui non c'è: se serve ancora, ridallo dall'ufficio.`
  );
}
