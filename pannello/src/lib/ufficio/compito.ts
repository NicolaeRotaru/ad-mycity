/**
 * DARE UN COMPITO A UN DIPENDENTE (Nicola, 7/12/2026: «voglio dare dei compiti ad ogni dipendente»).
 *
 * Dal profilo di un senior, o da una stanza, Nicola scrive un compito: diventa un lavoro nella coda vera,
 * la stessa che il worker prende e fa eseguire all'AD. Il testo del lavoro dice all'AD di affidarlo a
 * quel senior, che lo esegue davvero. Il cartellino lo timbra il Pannello quando arriva la risposta, dalla riga
 * «Timbro: @nome, @nome» (timbra-compito.ts): la routine che esegue non conserva file. `esperto` è il nome del senior: così,
 * quando il lavoro parte e finisce, nell'ufficio si muove l'omino giusto (vedi stato.ts).
 *
 * Funzione pura: costruisce e rilegge il testo, non scrive niente. La prova è lib/ufficio-compito.test.mts.
 *
 * Perché il compito passa dall'AD e non va dritto al senior: l'AD tiene le regole 🟢🟡🔴, controlla il
 * risultato e lo riporta in parole semplici. È la stessa strada di ogni altro lavoro della coda.
 */

/** Il segno all'inizio di ogni compito dato dall'ufficio: serve a ritrovarli nella coda. */
export const MARCA = "[ufficio]";
export const MIN_TESTO = 3;
/**
 * Dentro una chat già aperta basta una risposta di due lettere: «sì», «ok», «no» (Nicola, 9/12/2026 — la radiografia
 * dell'Ufficio: «ok/sì/no non si possono mandare»). Fuori da una chat il compito resta di almeno tre: da solo, «sì» non
 * dice a nessuno cosa fare.
 */
export const MIN_RISPOSTA = 2;
export const MAX_TESTO = 4000;

type SquadraMinima = { stanze: { titolo: string; membri: { nome: string; richieste?: readonly string[] }[] }[] };

export type CompitoPronto = { ok: true; richiesta: string; esperto: string; chi: string; squadra: boolean };
export type CompitoRifiutato = { ok: false; errore: string };

/** «07/12/2026 alle 23:31», l'ora di Piacenza. */
export function quandoRoma(d: Date): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("it-IT", {
      timeZone: "Europe/Rome",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return `${p.day}/${p.month}/${p.year} alle ${p.hour}:${p.minute}`;
}

// Come si scrive la risposta nella chat (Nicola, 9/12/2026: «che venga migliorato il modo in cui scrive, spiega,
// risponde»). Prima diceva solo «in parole semplici»: le risposte arrivavano lunghe fino a 20.000 caratteri, coi
// titoli a volte in maiuscolo, a volte «4.2 |», a volte senza niente, e righe di trattini. È la regola di
// cervello/scrittura-umana.md (il punto, cosa non ho verificato, i dettagli tecnici in fondo) detta nella forma che
// la chat mostra: la chat divide ai «## » e tiene chiuse le sezioni di una risposta lunga (@/lib/ufficio/risposta-chat).
// La prova che i due si parlano è lib/ufficio-risposta-chat.test.mts.
export const COME_SCRIVI =
  "Poi rispondi a Nicola. La chat dell'ufficio mostra il testo formattato (titoli «## », elenchi «- », grassetto) e in una risposta lunga tiene chiuse le sezioni: " +
  "Nicola legge il punto e apre solo quello che gli serve. Se la risposta sta in 8 righe, scrivila e basta, senza titoli. Altrimenti, in quest'ordine: " +
  "«## Il punto adesso», con una o due frasi che bastano da sole e poi le righe «- **Fatto:** …» coi numeri veri, «- **In corso:** …», " +
  "«- **Tocca a te:** …» con una riga per ogni cosa da fare, col verbo e il posto dove farla, oppure «niente», e «- **Quando vuoi:** …». " +
  "Poi «## Cosa non ho verificato»: in poche righe, cosa non è stato provato e di quanto fidarsi. " +
  "Poi il lavoro, solo quello che il punto non dice già, in sezioni con un titolo «## » in parole semplici, mai in maiuscolo: ognuna apre con una frase che dice di cosa parla e a cosa serve. " +
  "Per ultima «## Dettagli tecnici»: solo lì codici, sigle, percorsi dei file e comandi. Le righe «Chi ci ha lavorato», «Colleghi sentiti», «TROVATO», «PRESO» e «CHIUSO» vanno dopo, in fondo a tutto: la chat le trova anche lì. " +
  "In tutto il testo: frasi corte, un'idea per frase, sotto le 30 parole; ogni numero col suo metro e la sua fonte («3 negozi su 14, letti dal database alle 22:50»); " +
  "un esempio concreto, con nomi e giorni veri, per ogni cosa nuova; le parole tecniche spiegate nella stessa riga; la stessa cosa mai in due sezioni; " +
  "niente icone né emoji, niente righe di trattini, niente tabelle con più di tre colonne. " +
  "Tutta la risposta sotto i 12.000 caratteri, circa due pagine: se il lavoro è più lungo, tieni per intero quello che serve a decidere, riassumi il resto e scrivi che Nicola può chiederlo nel messaggio dopo. ";

// Le emoji dei colori arrivavano nella coda come «Rispetta : …»: si perdevano per strada. In parole reggono.
export const REGOLE =
  "Rispetta i tre colori (verde lo fai, giallo lo fai e avvisi, rosso lo prepari e aspetti la firma): se il compito tocca soldi veri, clienti o negozi reali, o la produzione, si prepara completo e si accoda in AZIONI-IN-ATTESA, senza eseguirlo. " +
  COME_SCRIVI +
  // La casella «Lavori trovati» legge le righe TROVATO nella risposta: se l'AD riassume il senior, si perdono (collaudo del 9/12).
  // Il nome davanti serve nelle stanze e nei compiti all'AD: senza, la promessa del seo finiva all'AD (collaudo del 9/12).
  // Ogni lavoro trovato porta anche la sua frase semplice (Nicola, 11/12/2026: «che sia più semplice per capire»).
  "Ogni riga «TROVATO: …» finisce con «In parole semplici: <il problema in una frase>. <perché conta>. Propongo: <cosa fare>», detta come a voce, senza sigle, file o parole tecniche: è quello che Nicola legge per primo. " +
  "Se un senior ha scritto righe «TROVATO: …», «PRESO: …» o «CHIUSO: …», ricopiale tali e quali in fondo alla risposta, una per riga, solo quelle scritte in questo compito e non quelle vecchie della conversazione, col nome del senior dopo i due punti se manca («PRESO: @seo · …», «CHIUSO: @seo · …»): finiscono nella casella «Lavori trovati» dell'ufficio. " +
  "Qui la memoria non si pubblica: un senior che prende un lavoro promette il giorno con la riga «PRESO: @nome · t-xxxxxx entro AAAA-MM-GG · perché», con un giorno vero da oggi a due mesi, e se sposta la data scrive perché. " +
  "Quando lo finisce, anche continuando la stessa chat, scrive «CHIUSO: @nome · t-xxxxxx · com'è finita». Scrivi queste righe proprio in questa forma: in un'altra forma possono perdersi, e una data sbagliata si vede nella casella come promessa da riscrivere.";

// Le chat dell'ufficio (Nicola, 8/12/2026: «poter aprire più chat, come Claude»). Una chat è un id che
// sta scritto dentro la richiesta, prima del compito: niente tabella nuova, la coda resta quella.
export const RIGA_CHAT = "Chat dell'ufficio: ";

// I colleghi che si parlano (Nicola, 8/12/2026: «aggiungi la funzione in cui i dipendenti parlano tra di
// loro»). Un senior non può chiamare un altro senior da solo: passa dall'AD, che gira la domanda e riporta
// la risposta. Il tetto tiene basso il conto sul piano Max e impedisce i giri a vuoto.
export const MAX_COLLEGHI = 2;
export const CONSULTO =
  `Se per farlo bene gli serve il parere di un collega di un altro reparto (per esempio quanto sconto regge un negozio, ` +
  `chiesto a finanza, o se una frase si può usare, chiesto al legale), il senior può chiederlo: al massimo ${MAX_COLLEGHI} colleghi, ` +
  `una domanda ciascuno, un giro solo. Lui ti scrive per chi è ogni domanda; tu la giri a quel collega con lo strumento Task, ` +
  `poi rilanci il senior con la sua bozza e le risposte, e lui chiude. I colleghi danno solo un parere: non eseguono niente ` +
  `e i colori valgono anche per loro. Se il parere non serve, niente consulto. ` +
  `Nella risposta a Nicola metti una riga «Colleghi sentiti: …» con chi ha risposto e cosa ha detto in breve, oppure «Colleghi sentiti: nessuno».`;
/**
 * La riga che il Pannello legge per timbrare il cartellino (12/12/2026, scelta di Nicola dopo il quarto collaudo):
 * una riga sola, col suo formato, perché i nomi cercati nella frase libera «Chi ci ha lavorato» timbravano anche
 * parole del lavoro fatto («dispute», «marketing»). La legge `nomiDelTimbro` in lib/ufficio/timbra-compito.ts.
 */
export const RIGA_TIMBRO =
  `Sotto, in una riga a sé, scrivi «Timbro:» seguito solo dai nomi esatti dei senior che hanno lavorato a questo compito, colleghi sentiti compresi, ` +
  `ognuno con la chiocciola e separati da virgole: per esempio «Timbro: @contabilita, @finanza». Niente altro su quella riga, ` +
  `nemmeno «e»: con una parola in più il Pannello non timbra nessuno. Se hai fatto tutto da solo, la riga non c'è.`;
// Come lavora l'AD quando un compito arriva a lui (Nicola, 8/12/2026: «riesce ad usare i dipendenti che già ha?
// Affidare il compito al senior qualificato e ragionare sulla risposta che ha dato»). Prima diceva «se è breve fallo
// tu»: con le risposte brevi che vanno all'AD, ogni «procedi» sarebbe stato fatto da lui da solo. Il lavoro lo fa il
// senior, l'AD controlla e risponde; da solo solo quando non c'è un lavoro. La riga finale dice a Nicola chi l'ha fatto.
export const COME_LAVORA_AD =
  `Come lo esegui: il lavoro lo fa un senior, non tu. Scegli tu il senior giusto, o più di uno, e affidaglielo con lo strumento Task ` +
  `(subagent_type col suo nome), con quello che gli serve della conversazione. Poi leggi la sua risposta e controlla che faccia ` +
  `davvero quello che Nicola ha chiesto: se manca qualcosa, rimandagliela una volta dicendo cosa manca. Poi rispondi tu a Nicola. ` +
  `Un messaggio corto in una chat già avviata («procedi», «inserisci quelli che hai detto») è il seguito del lavoro di prima: ` +
  `va a chi se ne stava occupando. Lo fai da solo solo se non c'è un lavoro da fare: un grazie, un ok, una domanda su cosa è già stato fatto. ` +
  `In fondo alla risposta metti una riga «Chi ci ha lavorato: …» col nome di ogni senior, oppure «Chi ci ha lavorato: solo l'AD». ` +
  `${RIGA_TIMBRO}`;
/**
 * Il cartellino dei compiti dell'Ufficio (11/12/2026). Prima il testo chiedeva di lanciare cervello/timbra.mjs, ma la
 * routine che esegue non conserva file: ogni risposta tornava con l'avviso «Cartellino non timbrato e nessun file
 * salvato». Adesso timbra il Pannello, dalla riga «Timbro:». L'avviso sui file persi invece resta: un file citato e
 * non salvato è un percorso che Nicola non troverebbe (collaudo dell'11/12). Una sessione che pubblica i suoi file (il
 * compito incollato a mano, la coda) timbra ancora con timbra.mjs: lì la rotta dell'esito non passa.
 */
export const TIMBRO =
  `Il cartellino: se il compito ti arriva dalla routine che parte da n8n, non lanciare cervello/timbra.mjs e non avvisare che il ` +
  `cartellino non è timbrato: lo timbra il Pannello quando arriva la risposta, anche se il lavoro lo salvi in una PR. In fondo alla risposta metti ` +
  `la riga «Chi ci ha lavorato: …», scritta per Nicola come vuoi. ${RIGA_TIMBRO} Se invece lavori dalla coda del worker, che pubblica ` +
  `la memoria da solo, timbra anche con node cervello/timbra.mjs <nome> FATTO "<cosa ha consegnato>". I file di una sessione che non li salva si perdono: ` +
  `metti nella risposta il contenuto che serve a Nicola, e se un file citato non resta, scrivilo negli avvisi.`;
const UUID_CHAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEPARA = "\n\nIl compito:\n";

/** Il compito pronto per la coda; con `chat` (un id) la richiesta porta anche la chat a cui appartiene. */
export function preparaCompito(
  corpo: unknown,
  squadra: SquadraMinima,
  adesso: Date,
): (CompitoPronto & { chat: string | null }) | CompitoRifiutato {
  const grezzo = corpo && typeof corpo === "object" ? (corpo as { chat?: unknown }).chat : null;
  const inChat = typeof grezzo === "string" && UUID_CHAT.test(grezzo.trim().toLowerCase());
  const pronto = preparaCompitoSenzaChat(corpo, squadra, adesso, inChat ? MIN_RISPOSTA : MIN_TESTO);
  if (!pronto.ok) return pronto;
  if (grezzo == null || grezzo === "") return { ...pronto, chat: null };
  const chat = typeof grezzo === "string" ? grezzo.trim().toLowerCase() : "";
  if (!UUID_CHAT.test(chat)) return { ok: false, errore: "La chat non è valida: aprine una nuova." };
  const i = pronto.richiesta.indexOf(SEPARA);
  if (i < 0) return { ...pronto, chat: null };
  return { ...pronto, chat, richiesta: `${pronto.richiesta.slice(0, i)}\n\n${RIGA_CHAT}${chat}${pronto.richiesta.slice(i)}` };
}

/** La chat scritta in una richiesta (solo prima del compito: il testo di Nicola non conta). */
export function chatDi(richiesta: string): string | null {
  const i = richiesta.indexOf(SEPARA);
  const testa = i >= 0 ? richiesta.slice(0, i) : richiesta;
  const m = new RegExp(`\\n${RIGA_CHAT}([0-9a-f-]{36})(?:\\n|$)`).exec(testa);
  return m && UUID_CHAT.test(m[1]) ? m[1] : null;
}

function preparaCompitoSenzaChat(
  corpo: unknown,
  squadra: SquadraMinima,
  adesso: Date,
  minimo: number = MIN_TESTO,
): CompitoPronto | CompitoRifiutato {
  // Il corpo arriva dalla rete: `null`, un numero o una lista facevano cadere la pagina con un 500.
  if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) return { ok: false, errore: "Richiesta non leggibile." };
  const input = corpo as { senior?: unknown; stanza?: unknown; testo?: unknown };
  const testo = typeof input.testo === "string" ? input.testo.replace(/\r\n/g, "\n").trim() : "";
  if (testo.length < minimo) return { ok: false, errore: "Scrivi il compito: bastano poche parole." };
  if (testo.length > MAX_TESTO) return { ok: false, errore: `Il compito è troppo lungo: al massimo ${MAX_TESTO} caratteri.` };

  const senior = typeof input.senior === "string" ? input.senior.trim() : "";
  const stanza = typeof input.stanza === "string" ? input.stanza.trim() : "";
  if (!!senior === !!stanza) return { ok: false, errore: "Scegli a chi dare il compito: un dipendente o una stanza." };

  // Lo stesso blocco della pagina vale anche qui: chi chiama l'API a mano non manda «SEO: » come compito.
  const richieste = senior ? squadra.stanze.flatMap((s) => s.membri).find((m) => m.nome === senior)?.richieste : undefined;
  if (richieste && compitoDaFinire(testo, ideePronte(richieste, 5)))
    return { ok: false, errore: "Il compito è a metà: finisci la frase, poi mandalo." };

  const quando = quandoRoma(adesso);
  const testa = (per: string) => `${MARCA} Compito di Nicola per ${per} · dato dall'ufficio del Pannello il ${quando}.`;

  if (stanza) {
    const st = squadra.stanze.find((s) => s.titolo === stanza);
    if (!st) return { ok: false, errore: "Questa stanza non c'è nella squadra." };
    const membri = st.membri.map((m) => m.nome);
    const richiesta =
      `${testa(`la squadra «${st.titolo}»`)}\n\n` +
      `Come lo esegui: è un compito per la squadra ${st.titolo} (${membri.join(", ")}). Dividilo fra i membri che servono davvero, ` +
      `non per forza tutti, e affidalo a ognuno con lo strumento Task (subagent_type col suo nome), anche in parallelo. ` +
      `${TIMBRO} ` +
      `Tu tieni le fila e metti insieme i risultati. ${REGOLE}\n\nIl compito:\n${testo}`;
    return { ok: true, richiesta, esperto: "", chi: st.titolo, squadra: true };
  }

  if (senior === "AD") {
    const richiesta = `${testa("«AD»")}\n\n${COME_LAVORA_AD} ${REGOLE}\n\nIl compito:\n${testo}`;
    return { ok: true, richiesta, esperto: "", chi: "AD", squadra: false };
  }

  const st = squadra.stanze.find((s) => s.membri.some((m) => m.nome === senior));
  if (!st) return { ok: false, errore: "Questo dipendente non c'è nella squadra." };
  const richiesta =
    `${testa(`«${senior}» (stanza ${st.titolo})`)}\n\n` +
    `Come lo esegui: affidalo a «${senior}» con lo strumento Task (subagent_type: "${senior}"). È lui che lo fa, davvero: non lo descrive soltanto. ` +
    `${TIMBRO} ${CONSULTO} ${REGOLE}\n\nIl compito:\n${testo}`;
  return { ok: true, richiesta, esperto: senior, chi: senior, squadra: false };
}

/** Fin dove la chat mostra una risposta. COME_SCRIVI chiede di restare sotto i 12.000 caratteri: c'è margine. */
export const TETTO_RISPOSTA = 16_000;
/** Il testo dell'avviso; NOTA_TAGLIO è il pezzo esatto in fondo alla risposta, che la chat riconosce e mostra a parte. */
export const AVVISO_TAGLIO =
  "La risposta continuava, ma la chat ne mostra al massimo 16.000 caratteri. Per avere il resto, chiedi qui sotto la parte che ti serve e scrivi di cosa parla.";
export const NOTA_TAGLIO = `\n\n${AVVISO_TAGLIO}`;
/** Fin dove `esito` porta la risposta in una riga sola (nei riassunti): oltre, nell'elenco dei compiti si apre la risposta intera. */
export const SOGLIA_ESITO = 400;
export const rispostaOltreEsito = (c: { risposta: string | null }) => !!c.risposta && c.risposta.replace(/\s+/g, " ").trim().length > SOGLIA_ESITO;

const RIGA_PIEDE = /^\s*(?:[-*]\s+)?\**\s*(chi ci ha lavorato|colleghi sentiti)\s*\**\s*:/i;
/** La riga che il Pannello scrive quando ha già tagliato lui la risposta al salvataggio (via-ad.ts, `notaTaglio`). */
const RIGA_TAGLIO_SALVATAGGIO = /^\[Risposta tagliata:/;
/** Il blocco che il Pannello attacca in fondo alla risposta (via-ad.ts, leggiEsito): «Avvisi dell'AD:» e un avviso per riga. */
const TESTA_AVVISI = /(?:^|\n)Avvisi dell'AD:[ \t]*(?=\n|$)/g;
/** Lo spazio sempre tenuto per gli avvisi in una risposta tagliata: un quarto del tetto, di più se il resto è corto. */
export const TETTO_AVVISI = 4_000;
/** L'ultima riga del blocco avvisi quando via-ad.ts non li ha potuti tenere tutti. */
const RIGA_ALTRI_AVVISI = /^\[altri \d+ avvisi tagliati/;
function inizioAvvisi(s: string): number {
  let i = -1;
  for (const m of s.matchAll(TESTA_AVVISI)) i = m.index + (m[0].startsWith("\n") ? 1 : 0);
  return i;
}
/**
 * Una risposta oltre TETTO_RISPOSTA, tagliata senza rompere la chat (collaudo del 10/12/2026): un blocco di codice
 * lasciato aperto si chiude, sennò tutto quello che segue diventa codice; le righe «Chi ci ha lavorato» e «Colleghi
 * sentiti» della parte tolta si tengono; in fondo l'avviso, sempre l'ultimo pezzo.
 * Gli «Avvisi dell'AD» stanno in fondo alla risposta: tenendo solo l'inizio sparivano proprio quelli, come il 9/12
 * (7 avvisi su 7 persi). Si staccano prima del taglio e si rimettono dopo, con lo spazio loro (collaudo del 10/12).
 */
export function tagliaRisposta(intero: string): string {
  if (intero.length <= TETTO_RISPOSTA) return intero;
  const i = inizioAvvisi(intero);
  const corpo = i >= 0 ? intero.slice(0, i).trimEnd() : intero;
  let avvisi = i >= 0 ? intero.slice(i).trim() : "";
  const tettoAvvisi = Math.max(TETTO_AVVISI, TETTO_RISPOSTA - corpo.length - 2);
  const avvisiTagliati = avvisi.length > tettoAvvisi;
  if (avvisiTagliati) {
    // Se via-ad.ts ne ha già tolti, l'ultima riga lo dice («[altri N avvisi tagliati: …]»): resta anche qui, dopo i «…».
    const conto = avvisi.split("\n").pop() ?? "";
    const tieni = RIGA_ALTRI_AVVISI.test(conto) ? `\n${conto}` : "";
    avvisi = `${avvisi.slice(0, tettoAvvisi - 1 - tieni.length)}…${tieni}`;
  }
  const coda = avvisi ? `\n\n${avvisi}` : "";
  const spazio = TETTO_RISPOSTA - coda.length;
  if (corpo.length <= spazio) return `${corpo}${coda}${avvisiTagliati ? NOTA_TAGLIO : ""}`;
  const testa = corpo.slice(0, spazio);
  const recinti = testa.match(/^\s*(```|~~~)/gm) ?? [];
  const chiudi = recinti.length % 2 === 1 ? `\n${recinti[recinti.length - 1].trim()}` : "";
  const piede = corpo
    .slice(spazio)
    .split("\n")
    .slice(1)
    .filter((r) => RIGA_PIEDE.test(r) || RIGA_TAGLIO_SALVATAGGIO.test(r));
  return `${testa}…${chiudi}${piede.length ? `\n\n${piede.join("\n")}` : ""}${coda}${NOTA_TAGLIO}`;
}

/** Un compito già in coda, come lo mostra l'ufficio. */
export type CompitoUfficio = {
  id: string;
  creato: string;
  aggiornato: string;
  stato: string;
  /** il nome del senior, «AD», o il titolo della stanza */
  chi: string;
  squadra: boolean;
  testo: string;
  /** l'inizio del risultato, quando c'è */
  esito: string | null;
  /** il risultato intero, con gli a capo (fino a TETTO_RISPOSTA, poi tagliato con l'avviso): dal 10/12 anche quando è corto */
  risposta: string | null;
  /** la chat dell'ufficio a cui appartiene; null per i compiti dati prima delle chat o dalle schede (la loro chat è il compito stesso: `chatDelCompito`) */
  chat: string | null;
};

/**
 * La chat a cui appartiene un compito: quella in cui è stato scritto, oppure la sua, se è partito dalla scheda di un
 * senior o di una stanza, o è di prima delle chat (Nicola, 8/12/2026: «Vedi l'ultimo compito svolto dal seo? Non c'è
 * la sua chat»). L'id di un compito è un uuid come quello di una chat, quindi si può continuare a scriverci.
 */
export const chatDelCompito = (c: { id: string; chat: string | null }): string => c.chat ?? c.id;

// Dal 10/12/2026 anche «Sveglia dei senior per «AD»»: la sveglia (lib/ufficio/sveglia.ts) non è un compito scritto da
// Nicola, ma è un compito per l'AD e va mostrato e riletto come gli altri (la caccia ci trova il segno dei lavori affidati).
const TESTA = /^\[ufficio\] (?:Compito di Nicola|Sveglia dei senior) per (la squadra )?«([^»]+)»/;

function corto(s: string, n: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t;
}

/** Da una riga della coda al compito dell'ufficio. Una riga che non è un compito dell'ufficio: null. */
export function leggiCompito(r: {
  id: string;
  created_at: string;
  updated_at: string;
  stato: string;
  richiesta?: string | null;
  risultato?: string | null;
}): CompitoUfficio | null {
  const richiesta = String(r.richiesta ?? "");
  const m = TESTA.exec(richiesta);
  if (!m) return null;
  const i = richiesta.indexOf("\nIl compito:\n");
  const testo = i >= 0 ? richiesta.slice(i + "\nIl compito:\n".length) : "";
  const esito = r.risultato ? corto(String(r.risultato), SOGLIA_ESITO) : null;
  const intero = r.risultato ? String(r.risultato).trim() : "";
  // La risposta dell'AD a un compito è il lavoro stesso: le prime 400 lettere non bastano a leggerla.
  // Fino al 9/12/2026 il taglio era a 8.000 caratteri e muto: della risposta sul SEO (20.000) si vedeva meno della
  // metà, e niente diceva che mancava il resto. Ora il tetto è più alto della lunghezza che COME_SCRIVI chiede, e
  // quando scatta lo dice. Dal 10/12 arriva intera anche una risposta corta: in `esito` gli a capo sono schiacciati in
  // una riga, e la chat formattata faceva di «## Fatto⏎Ho aggiornato la scheda» un titolo solo, cioè una bolla vuota.
  // E l'elenco diceva «Fatto» a una risposta corta che chiedeva qualcosa a Nicola: il «Tocca a te» si perdeva (collaudo del 9/12).
  const risposta = intero ? tagliaRisposta(intero) : null;
  return {
    id: r.id,
    creato: r.created_at,
    aggiornato: r.updated_at,
    stato: r.stato,
    chi: m[2],
    squadra: Boolean(m[1]),
    testo: corto(testo, 280),
    esito,
    risposta,
    chat: chatDi(richiesta),
  };
}

/**
 * Il compito come lo legge la caccia ai lavori (lib/ufficio/caccia): il testo INTERO, dove sta il segno del lavoro
 * affidato, e la risposta grezza, dove stanno le righe TROVATO. leggiCompito taglia il testo a 280 lettere e la
 * risposta a 8.000: alla caccia servono intere (collaudo del 9/12/2026).
 */
export function compitoPerCaccia(r: Parameters<typeof leggiCompito>[0]): (CompitoUfficio & { testo: string; risposta: string | null }) | null {
  const c = leggiCompito(r);
  if (!c) return null;
  return { ...c, testo: String(r.richiesta ?? ""), risposta: r.risultato ? String(r.risultato) : null };
}

/**
 * Il testo da incollare in una sessione di Claude Code quando il worker è spento: lo stesso compito,
 * con le stesse regole, che una sessione può eseguire subito.
 */
export function testoPerSessione(richiesta: string): string {
  return `Sei l'AD digitale di MyCity: leggi CLAUDE.md e cervello/MANUALE-AD.md, poi esegui questo compito.\n\n${richiesta}`;
}

/** Un compito pronto da toccare nel profilo: cosa c'è scritto sul bottone, e cosa finisce nella casella. */
export type IdeaPronta = { etichetta: string; testo: string; /** false = la casella aspetta il resto */ completa: boolean };

// «[partner]», «X», «…»: il mansionario scrive un modello, non un compito. Si taglia lì e si lascia finire a Nicola.
const SEGNAPOSTO = /\[[^\]]*\]|(?<![\p{L}\d])[XYZ](?![\p{L}\d])|…|\.\.\./u;

/**
 * Le richieste tipiche del mansionario diventano compiti da toccare (collaudo del 7/12/2026: 23 avevano un
 * segnaposto, «posizionamento per [categoria] a [zona]», e 58 erano una parola sola, «RLS», e partivano così).
 * Con un segnaposto la casella si riempie fino a lì e il cursore aspetta il resto; una parola sola diventa
 * «RLS: » da completare. Le frasi intere si mandano come sono.
 */
export function ideePronte(richieste: readonly string[], quante = 5): IdeaPronta[] {
  const maiuscola = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  const out: IdeaPronta[] = [];
  const viste = new Set<string>();
  for (const grezza of richieste) {
    const r = String(grezza || "").replace(/\s+/g, " ").trim();
    if (r.length < 2 || viste.has(r.toLowerCase())) continue;
    viste.add(r.toLowerCase());
    const m = SEGNAPOSTO.exec(r);
    if (m) {
      const prima = r.slice(0, m.index).trim();
      if (prima.length < 3) continue; // «X?» da solo non dice niente
      out.push({ etichetta: r.replace(new RegExp(SEGNAPOSTO.source, "gu"), "…"), testo: `${maiuscola(prima)} `, completa: false });
    } else if (!r.includes(" ")) {
      out.push({ etichetta: r, testo: `${maiuscola(r)}: `, completa: false });
    } else {
      out.push({ etichetta: r, testo: maiuscola(r), completa: true });
    }
    if (out.length >= quante) break;
  }
  return out;
}

/** Per confrontare una bozza con l'inizio di un compito: minuscole, senza spazi e segni in fondo («RLS::», «di …?»). */
const senzaCoda = (x: string) => x.trim().toLowerCase().replace(/[\s\p{P}\p{S}]+$/u, "");

/**
 * La casella contiene ancora SOLO l'inizio di un compito pronto («Accordo con », «SEO: »): non è un compito,
 * e «Affida» resta spento finché Nicola non scrive il resto (secondo collaudo del 7/12/2026: partiva così).
 * Un punto, due puntini, un trattino o una lettera sola dopo l'inizio non bastano (terzo collaudo, 8/12/2026):
 * servono almeno due lettere o cifre nuove.
 */
export function compitoDaFinire(bozza: string, idee: readonly IdeaPronta[]): boolean {
  const b = senzaCoda(bozza);
  return idee.some((i) => {
    if (i.completa) return false;
    const inizio = senzaCoda(i.testo);
    if (!inizio || !b.startsWith(inizio)) return false;
    return (b.slice(inizio.length).match(/[\p{L}\p{N}]/gu) ?? []).length < 2;
  });
}

/**
 * Quanto restano fermi i tocchi dopo che la pagina è saltata a un profilo, o dopo che un compito pronto è
 * entrato nella casella (terzo collaudo, 8/12/2026). Sul telefono il profilo arriva sotto il dito: tre tocchi
 * veloci sullo stesso punto toccavano l'omino, poi un compito pronto, poi «Affida», e partiva un compito che
 * Nicola non aveva né scritto né letto. 700 millesimi bastano a fermare il tocco doppio, e chi legge non li sente.
 */
export const PAUSA_TOCCHI_MS = 700;

/** `da` è quando la pagina è saltata o la casella si è riempita da sola; 0 = mai. */
export function toccoInPausa(adesso: number, da: number, pausa = PAUSA_TOCCHI_MS): boolean {
  return da > 0 && adesso >= da && adesso - da < pausa;
}
