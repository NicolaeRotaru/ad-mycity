import { giornoCorto, pulisci, type Caccia, type Colore, type LavoroTrovato, type Provenienza } from "./caccia";
import { COME_LAVORA_AD, MARCA, REGOLE, chiDellaTesta, quandoRoma } from "./compito";
import { INIZIO_MOTIVO_ORFANO } from "./turno";

/**
 * LA SVEGLIA DEI SENIOR (Nicola, 10/12/2026: «voglio che siano proprio tutti i senior che da soli si accendono, si
 * svegliano, vedono se il lavoro che possono fare lo possono fare adesso»).
 *
 * Nessun senior resta acceso ad aspettare: costerebbe token anche quando non c'è niente da fare. Un guardiano gratis
 * guarda per tutti. Il flusso n8n «28c · Sveglia dei senior» (ogni 15 minuti) e il «21 · Sentinella dei dati» chiamano
 * POST /api/ufficio/sveglia. Qui si decide, in un posto solo, chi svegliare:
 *   ① i candidati: i segnali della sentinella, i lavori gialli e rossi della caccia che nessuno ha preso, le promesse
 *      scadute. Ognuno deve avere la sua sveglia nel registro (lib/ufficio/sveglie.json, scritto da
 *      cervello/sveglie-senior.mjs). Un lavoro nato da una riga TROVATO nella risposta di una sveglia non sveglia mai
 *      nessuno: senza questa regola la sveglia si ricaricherebbe da sola (G1 del collaudo del 10/12/2026);
 *   ② «si può fare adesso?»: otto controlli in fila, il primo che dice no scrive il motivo (gruppo di prova, stesso
 *      problema, stesso segnale, silenzio di notte, tetto dell'ora, tetto delle 24 ore, tetto massimo, posti nel
 *      compito), più due giunte: 2b, una sveglia rifiutata da n8n meno di un'ora fa ferma lo stesso problema; 3b, chi è
 *      stato svegliato da una notizia meno di 6 ore fa si risveglia solo per un rosso;
 *   ③ il compito per l'AD: UN compito nella coda dell'ufficio, con un blocco per ogni senior svegliato.
 *
 * Un «risveglio» è un senior in un compito: costa circa 175 mila token. Per questo i tetti contano i senior, non i lavori.
 * I conti si fanno sulle righe della coda che portano il segno della sveglia nella prima riga.
 *
 * Qui solo funzioni pure: le prova `lib/ufficio-sveglia.test.mts`. La lettura della coda e della caccia e la scrittura
 * stanno nella rotta, che `cervello/test/porte-n8n-dell-ufficio.test.mjs` monta davvero con un database e un n8n finti.
 * L'ora e il giorno sono sempre quelli di Piacenza, anche nei giorni del cambio d'ora.
 */

// ─────────────────────────────────────────────────────────────────────────────
// I NUMERI (scelti da Nicola il 10/12/2026: «sì hai capito bene, mettiti al lavoro»)
// ─────────────────────────────────────────────────────────────────────────────

/** Il gruppo di prova: i cinque senior più vicini alla cassa. Gli altri si svegliano solo se n8n li chiama per nome. */
export const PILOTA: readonly string[] = ["operations", "customer-success", "account-negozi", "onboarding-negozi", "crm-lifecycle"];
/** La stessa chiave (lo stesso problema) non sveglia due volte in 24 ore. */
export const ORE_STESSA_CHIAVE = 24;
/**
 * I tetti «del giorno» contano le ultime 24 ore, non il giorno di calendario (collaudo del 10/12/2026, M2): «al massimo 7
 * in 24 ore» vale sempre, anche a cavallo della mezzanotte. Prima, i rossi delle 20:00 e quelli dell'1:00 stavano in due
 * giorni diversi, e in 24 ore mobili i risvegli arrivavano a 14.
 */
export const ORE_TETTO = 24;
/**
 * Una sveglia che di sicuro non è partita (n8n l'ha rifiutata) ferma la stessa chiave, e lo stesso segnale, per un'ora
 * (collaudo del 10/12/2026, D2): col flusso 28 spento si accumula al massimo una riga all'ora per problema, non quattro.
 */
export const MINUTI_DOPO_NON_PARTITA = 60;
/**
 * Un rosso fermato da un guasto di n8n (risposta 5xx: un riavvio, un intoppo) aspetta un giro solo, non un'ora (ricollaudo
 * del 10/12/2026, m2): il problema è ancora vero, e n8n di solito torna subito. Il giro dopo arriva 15 minuti più tardi,
 * con qualche secondo di scarto fra una chiamata e l'altra: 14 minuti lasciano passare quel giro e fermano le chiamate in
 * mezzo (il 21 è sfasato di 7 minuti). Con un 404, 401 o 400 (il flusso spento, il segreto sbagliato) resta l'ora intera.
 */
export const MINUTI_ROSSO_DOPO_5XX = 14;
/** Lo stesso segnale non sveglia due volte in 2 ore, anche se la firma è cambiata. */
export const ORE_STESSO_SEGNALE = 2;
/** Un senior svegliato da una notizia (cervello/notizia.mjs) non si risveglia per un giallo prima di 6 ore. */
export const ORE_DOPO_NOTIZIA = 6;
/** Il verbale dei giri della notizia, nel vault: chi è stato svegliato e quando (giunta del 10/12 17:56). */
export const PERCORSO_GIRI_NOTIZIA = "90-Memoria-AI/giri-della-notizia.json";
/** Il silenzio di notte, ora di Piacenza: dalle 22:00 alle 6:59 passa solo il rosso. */
export const SILENZIO_DALLE = 22;
export const SILENZIO_FINO_ALLE = 7;
/** Quanti senior si svegliano al massimo in un'ora (contando anche quelli di questa sveglia). */
export const TETTO_ORA = 2;
/** Quanti senior si svegliano al massimo nelle ultime 24 ore per un lavoro giallo. */
export const TETTO_GIORNO = 3;
/** I rossi possono andare oltre quel tetto di così: mai più di TETTO_GIORNO + ROSSI_IN_PIU in 24 ore, in tutto. */
export const ROSSI_IN_PIU = 4;
export const TETTO_GIORNO_MASSIMO = TETTO_GIORNO + ROSSI_IN_PIU;
/** In un compito al massimo 3 senior, e al massimo 2 lavori per senior: deve stare nella mezz'ora che n8n aspetta. */
export const MAX_SENIOR_PER_COMPITO = 3;
export const MAX_LAVORI_PER_SENIOR = 2;
/** Quanti segnali si accettano in una chiamata. */
export const MAX_SEGNALI = 20;
/** Quante righe della coda si leggono per fare i conti: oltre, la sveglia non parte (vedi `conti`). */
export const LIMITE_RIGHE = 200;

/**
 * Le parole che la rotta cerca nella coda (filtro `like`, che distingue le maiuscole): la testa intera di ogni sveglia,
 * senza «[ufficio]». Dal 10/12/2026 (collaudo, M5) la testa dice «Sveglia dei senior» e non più «Compito di Nicola»: una
 * sveglia non l'ha scritta Nicola. Si cerca la testa intera e non solo «Sveglia dei senior» (ricollaudo, m2 della seconda
 * lente): un compito di Nicola che parla della sveglia entrava nella lettura e rubava i 10 posti del riquadro.
 */
export const SEGNO_SVEGLIA = "Sveglia dei senior per «AD» · partita da sola";
/** La prima riga di ogni sveglia, fino all'ora: è come si riconosce una sveglia (`eSveglia`). */
export const TESTA_SVEGLIA = `${MARCA} ${SEGNO_SVEGLIA}`;
/**
 * Le parole che vanno davvero nel filtro `like` della coda: quelle della testa, solo lettere ASCII. «, » e · non
 * entrano nel `like` (terzo ritocco del 10/12/2026): il Supabase vero con quei caratteri non l'ha visto nessuno, e un
 * filtro che non trovasse niente in silenzio farebbe vedere zero sveglie ai tetti. Il riconoscimento resta sulla testa
 * intera (`eSveglia`), dopo la lettura.
 */
export const SEGNO_CODA_SVEGLIA = SEGNO_SVEGLIA.replace(/[^A-Za-z0-9]+/g, " ").trim();
/** La riga, in fondo al compito, con le chiavi svegliate: la dedup delle prossime sveglie la rilegge. */
export const RIGA_CHIAVI = "Chiavi della sveglia:";
/** La riga con i senior svegliati e il loro colore: i tetti la rileggono. */
export const RIGA_SENIOR = "Senior della sveglia:";
/** L'inizio del risultato di una sveglia che di sicuro non è partita: quella riga non conta nei tetti. */
export const INIZIO_NON_PARTITA = "La sveglia non è partita";

// ─────────────────────────────────────────────────────────────────────────────
// IL REGISTRO DELLE SVEGLIE (generato da cervello/sveglie-senior.mjs)
// ─────────────────────────────────────────────────────────────────────────────

export type FonteSveglia = "sentinella" | "dati" | "passaggio" | "lavoro-trovato" | "promessa-scaduta" | "scritta";
/** attiva = c'è il sensore e sveglia · scritta = c'è la regola in cervello/sentinelle.md ma manca il sensore: non sveglia. */
export type StatoSveglia = "attiva" | "scritta";
export type Sveglia = {
  id: string;
  fonte: FonteSveglia;
  /** Cosa la fa scattare, in parole. */
  segnale: string;
  colore: Colore;
  /** Cosa fa il senior quando si sveglia. */
  fa: string;
  /** Cosa può fare da solo (verde e giallo). */
  da_solo: string;
  /** Cosa prepara e lascia alla firma di Nicola. */
  per_firma: string;
  stato: StatoSveglia;
};
export type VoceRegistro = { senior: string; sveglie: Sveglia[] };

// ─────────────────────────────────────────────────────────────────────────────
// ① LA RICHIESTA CHE ARRIVA DA n8n
// ─────────────────────────────────────────────────────────────────────────────

/** Un segnale come lo manda la «21 · Sentinella dei dati» (la forma di `sentinelle[]`). */
export type Segnale = { id: string; colore: Colore; firma: string; titolo: string; cosa_fare: string };

export type RichiestaSveglia =
  | { ok: true; prova: boolean; gruppo: string[]; chi: "pilota" | "tutti" | "nomi"; segnali: Segnale[] }
  | { ok: false; errore: string };

const ID_SEGNALE = /^[a-z0-9-]{2,40}$/;
const NOME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_FIRMA = 500;
const MAX_TITOLO = 600;
const MAX_COSA_FARE = 400;

/** «🔴», «rosso», «Rosso» → rosso. Un colore che non è uno dei tre: null (la rotta risponde 400). */
function coloreSegnale(v: unknown): Colore | null {
  const t = typeof v === "string" ? v.trim().toLowerCase() : "";
  if (t === "🔴" || t === "rosso") return "rosso";
  if (t === "🟡" || t === "giallo") return "giallo";
  if (t === "🟢" || t === "verde") return "verde";
  return null;
}

/**
 * Il corpo che manda n8n: { prova?, senior?, segnali? }, tutto facoltativo. Un corpo vuoto è una prova: si scrive nella
 * coda solo se n8n dice esattamente `prova: false`. Nel dubbio non si spende.
 * `senior`: un elenco di nomi della squadra (o i nomi separati da virgole), oppure «tutti». Vuoto = il gruppo di prova.
 */
export function leggiRichiestaSveglia(corpo: unknown, roster: ReadonlySet<string>): RichiestaSveglia {
  if (corpo != null && (typeof corpo !== "object" || Array.isArray(corpo))) return { ok: false, errore: "corpo non leggibile" };
  const c = (corpo ?? {}) as { prova?: unknown; senior?: unknown; segnali?: unknown };

  let gruppo: string[] = [...PILOTA];
  let chi: "pilota" | "tutti" | "nomi" = "pilota";
  const grezzo = c.senior;
  const vuoto = grezzo == null || grezzo === "" || (Array.isArray(grezzo) && grezzo.length === 0);
  if (!vuoto) {
    const elenco = Array.isArray(grezzo) ? grezzo : typeof grezzo === "string" ? grezzo.split(",") : null;
    if (!elenco) return { ok: false, errore: "senior deve essere un elenco di nomi della squadra, oppure «tutti»" };
    const nomi = [...new Set(elenco.map((x) => (typeof x === "string" ? x.trim().toLowerCase() : "")).filter(Boolean))];
    if (nomi.length === 1 && nomi[0] === "tutti") {
      gruppo = [...roster].sort();
      chi = "tutti";
    } else {
      const sconosciuti = nomi.filter((n) => !NOME.test(n) || !roster.has(n));
      if (sconosciuti.length || !nomi.length) return { ok: false, errore: `non sono senior della squadra: ${(sconosciuti.join(", ") || "elenco vuoto").slice(0, 200)}` };
      gruppo = nomi;
      chi = "nomi";
    }
  }

  const segnali: Segnale[] = [];
  if (c.segnali != null) {
    if (!Array.isArray(c.segnali)) return { ok: false, errore: "segnali deve essere un elenco" };
    if (c.segnali.length > MAX_SEGNALI) return { ok: false, errore: `al massimo ${MAX_SEGNALI} segnali in una chiamata` };
    for (const [i, s] of c.segnali.entries()) {
      const n = i + 1;
      if (!s || typeof s !== "object" || Array.isArray(s)) return { ok: false, errore: `il segnale ${n} non è leggibile` };
      const x = s as { id?: unknown; colore?: unknown; firma?: unknown; titolo?: unknown; cosa_fare?: unknown };
      const id = typeof x.id === "string" ? x.id.trim() : "";
      if (!ID_SEGNALE.test(id)) return { ok: false, errore: `il segnale ${n} ha un id che non vale (lettere minuscole, cifre e trattini, da 2 a 40)` };
      const colore = coloreSegnale(x.colore);
      if (!colore) return { ok: false, errore: `il segnale ${n} ha un colore che non è rosso, giallo o verde` };
      const firma = typeof x.firma === "string" ? x.firma.trim() : typeof x.firma === "number" && Number.isFinite(x.firma) ? String(x.firma) : "";
      if (!firma || Array.from(firma).length > MAX_FIRMA) return { ok: false, errore: `il segnale ${n} deve avere una firma da 1 a ${MAX_FIRMA} caratteri` };
      const titolo = typeof x.titolo === "string" ? pulisci(x.titolo, MAX_TITOLO) : "";
      if (!titolo) return { ok: false, errore: `il segnale ${n} deve avere un titolo` };
      if (x.cosa_fare != null && typeof x.cosa_fare !== "string") return { ok: false, errore: `il segnale ${n} ha cosa_fare che non è un testo` };
      segnali.push({ id, colore, firma, titolo, cosa_fare: pulisci(x.cosa_fare ?? "", MAX_COSA_FARE) });
    }
  }
  return { ok: true, prova: c.prova !== false, gruppo, chi, segnali };
}

// ─────────────────────────────────────────────────────────────────────────────
// ② I CANDIDATI: dai segnali, dalla caccia, dalle promesse
// ─────────────────────────────────────────────────────────────────────────────

/** FNV-1a a 32 bit, 8 cifre esadecimali: la stessa firma dà sempre la stessa chiave. */
export function hashCorto(s: string): string {
  let h = 0x811c9dc5;
  const t = String(s ?? "");
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** La chiave di un segnale: lo stesso segnale con la stessa firma è lo stesso problema. */
export const chiaveSegnale = (id: string, firma: string) => `s:${id}:${hashCorto(firma)}`;
/** Il pezzo della chiave che dice «quale segnale», senza la firma: serve al controllo delle 2 ore. */
export const radiceSegnale = (id: string) => `s:${id}`;

/** Da dove viene un candidato. Decide la priorità e la sveglia che deve avere nel registro. */
export type Origine = "segnale" | "dati" | "lavoro-trovato" | "passaggio" | "promessa";

export type Candidato = {
  chiave: string;
  senior: string;
  colore: Colore;
  origine: Origine;
  /** Quando è stato visto (ms): a parità di priorità passa il più vecchio. */
  quando: number;
  titolo: string;
  /** La prova: cosa si è visto, col numero. */
  perche: string;
  /** La fonte detta in parole. */
  fonte: string;
  /** Il segno del lavoro della caccia (t-xxxxxx), scritto in chiaro nel compito: la casella lo vede «affidato». */
  segno: string | null;
  /** Per i segnali, `s:<id>`: il controllo delle 2 ore. */
  radice: string | null;
  /** La sveglia del registro che lo fa scattare. */
  sveglia: { id: string; fonte: FonteSveglia };
};

/** `fino`: per una chiave ferma da una sveglia non partita, da quando si riprova (ISO). */
export type Scartato = { chiave: string; senior?: string; motivo: string; fino?: string };

export const MOTIVO = {
  segnaleSenzaSenior: "segnale senza senior",
  verdeCaccia: "il verde non sveglia: resta nella casella",
  verdeSegnale: "il verde non sveglia: resta nell'avviso della sentinella",
  senzaSveglia: "il senior non ha una sveglia attiva per questo lavoro",
  trovatoDaSveglia: "trovato nella risposta di una sveglia: non sveglia nessuno, resta nella casella per il giro e per Nicola",
  origineIgnota: "non si legge da quale compito nasce: nel dubbio non sveglia, resta nella casella",
  trovatoDaLui: "trovato da lui stesso: un senior non si sveglia per un lavoro suo, resta nella casella",
  trovatoreIgnoto: "non si sa chi l'ha trovato: nel dubbio non sveglia, resta nella casella",
  fuoriGruppo: "fuori dal gruppo di prova",
  stessoProblema: "già svegliato per lo stesso problema",
  nonPartitaDaPoco: "la sveglia per questo problema non è partita da poco: si riprova dopo",
  stessoSegnale: "stesso segnale meno di 2 ore fa",
  notizia: "già svegliato da una notizia meno di 6 ore fa",
  notte: "silenzio di notte: passa solo il rosso",
  tettoOra: "tetto dell'ora",
  tettoGiorno: "tetto delle 24 ore",
  tettoMassimo: "tetto massimo delle 24 ore",
  rimandato: "rimandato al prossimo giro",
} as const;

export const AVVISO = {
  marketplaceNonLetto: "dati del marketplace non letti",
  cacciaNonLetta: "la caccia ai lavori non si legge: svegliano solo i segnali",
  compitiNonLetti: "la caccia non ha letto i compiti dell'ufficio: senza sapere quali lavori sono già affidati, i lavori trovati non svegliano",
  compitiAlLimite: "la lettura dei compiti dell'ufficio è arrivata al limite: i più vecchi mancano, e senza sapere quali lavori sono già affidati o chiusi i lavori trovati non svegliano",
} as const;

const FONTE_DELLA_SVEGLIA: Record<Exclude<Origine, "segnale">, FonteSveglia> = {
  dati: "dati",
  "lavoro-trovato": "lavoro-trovato",
  passaggio: "passaggio",
  promessa: "promessa-scaduta",
};

function svegliaAttiva(registro: readonly VoceRegistro[], senior: string, fonte: FonteSveglia): Sveglia | null {
  const voce = registro.find((v) => v.senior === senior);
  return voce?.sveglie.find((s) => s.fonte === fonte && s.stato === "attiva") ?? null;
}

/** La voce del registro che ascolta un segnale: la prima con quell'id, fonte «sentinella» e attiva. */
function chiAscolta(registro: readonly VoceRegistro[], id: string): { senior: string; sveglia: Sveglia } | null {
  for (const v of registro) {
    const s = v.sveglie.find((x) => x.id === id && x.fonte === "sentinella" && x.stato === "attiva");
    if (s) return { senior: v.senior, sveglia: s };
  }
  return null;
}

function origineDelLavoro(l: Pick<LavoroTrovato, "fonte">): Exclude<Origine, "segnale" | "promessa"> {
  if (l.fonte === "marketplace") return "dati";
  if (l.fonte === "passaggio") return "passaggio";
  return "lavoro-trovato";
}

function fonteDelLavoro(l: Pick<LavoroTrovato, "fonte" | "da">): string {
  if (l.fonte === "marketplace") return "i dati del marketplace, letti dalla caccia ai lavori";
  if (l.fonte === "passaggio") return `un passaggio${l.da ? ` di ${l.da}` : ""} nel registro della squadra`;
  if (l.fonte === "compito") return "una riga TROVATO nella risposta di un compito dell'ufficio";
  return "il registro dei lavori trovati";
}

/** Chi trova i lavori dei dati del marketplace: la caccia stessa, mai un senior. */
export const TROVATORE_DATI = "i dati del marketplace";

/**
 * Chi ha trovato il lavoro, per una delle sue fonti (secondo ricollaudo del 10/12/2026, G1-bis). Nessuna fonte ha un
 * campo «trovato da» separato da «per chi è»; si usa quello che c'è:
 *  - riga TROVATO nella risposta di un compito normale: il senior a cui è dato il compito (la testa della richiesta,
 *    `origine.primaRiga`), non il nome dopo la @, che dice per chi è il lavoro. Un compito per una stanza intera:
 *    sconosciuto, l'ha trovato uno dei membri. Un compito dato all'AD: sconosciuto anche lui (terzo collaudo, m-B e m1):
 *    l'AD lo gira ai senior e ricopia il loro TROVATO col loro nome, quindi chi l'ha trovato è spesso proprio il senior
 *    da svegliare. È la scelta prudente; Nicola la può allargare. La risposta di una sveglia: `daSveglia`. Il compito
 *    che non si legge: `origineIgnota`;
 *  - riga del registro dei lavori trovati: sconosciuto. Ha un nome solo, quello dopo la @, e non dice chi l'ha scritta;
 *  - passaggio della Sala: chi l'ha scritto (`da`); se manca, sconosciuto;
 *  - dati del marketplace: la caccia stessa (`TROVATORE_DATI`).
 */
export function trovatoreDi(p: Provenienza): { chi: string | null; daSveglia: boolean; origineIgnota: boolean } {
  const fuori = { chi: null as string | null, daSveglia: false, origineIgnota: false };
  if (p.fonte === "marketplace") return { ...fuori, chi: TROVATORE_DATI };
  if (p.fonte === "passaggio") return { ...fuori, chi: p.da || null };
  if (p.fonte === "senior") return fuori;
  const prima = p.origine?.primaRiga;
  if (!prima) return { ...fuori, origineIgnota: true };
  if (eSveglia(prima)) return { ...fuori, daSveglia: true };
  const testa = chiDellaTesta(prima);
  return { ...fuori, chi: testa && !testa.squadra && testa.chi !== "AD" ? testa.chi : null };
}

/**
 * Se un lavoro nuovo può svegliare il suo senior, guardando tutte le sue fonti con lo stesso segno: sì solo se almeno
 * una nomina un trovatore conosciuto e diverso da lui, e nessuna viene da una sveglia. Torna il motivo per cui non
 * sveglia, o null. Nel dubbio non sveglia: una fonte di cui non si legge il compito vale come una sveglia.
 */
/**
 * Se una promessa scaduta non deve svegliare (terzo collaudo del 10/12/2026, m-A), guardando tutte le fonti del lavoro
 * come `perChiTrovato` e anche la riga PRESO che vale: una fonte o la promessa nate nella risposta di una sveglia, o un
 * compito che non si legge, la fermano. Torna il motivo, o null. Il registro da solo non la ferma: non dice quando la
 * riga è stata scritta (limite noto, nel contratto).
 */
export function promessaDaSveglia(l: Pick<LavoroTrovato, "fonte" | "senior" | "da" | "origine" | "provenienze" | "promessa">): string | null {
  const t = (l.provenienze?.length ? l.provenienze : [l]).map(trovatoreDi);
  const riga = l.promessa?.primaRiga;
  if (t.some((x) => x.daSveglia) || (riga !== undefined && eSveglia(riga))) return MOTIVO.trovatoDaSveglia;
  if (t.some((x) => x.origineIgnota) || riga === "") return MOTIVO.origineIgnota;
  return null;
}

export function perChiTrovato(l: Pick<LavoroTrovato, "fonte" | "senior" | "da" | "origine" | "provenienze">, senior: string): string | null {
  const t = (l.provenienze?.length ? l.provenienze : [l]).map(trovatoreDi);
  if (t.some((x) => x.daSveglia)) return MOTIVO.trovatoDaSveglia;
  if (t.some((x) => x.origineIgnota)) return MOTIVO.origineIgnota;
  if (t.some((x) => x.chi && x.chi !== senior)) return null;
  if (t.some((x) => x.chi === senior)) return MOTIVO.trovatoDaLui;
  return MOTIVO.trovatoreIgnoto;
}

/**
 * I candidati, prima dei controlli. Un lavoro affidato, fatto o chiuso non entra mai, nemmeno negli scartati: qualcuno
 * ci sta già lavorando, o è finito. Un lavoro preso e ancora in tempo non è un problema: resta fuori anche lui.
 */
export function candidatiSveglia(input: {
  segnali: readonly Segnale[];
  caccia: Pick<Caccia, "lavori" | "fonti"> | null;
  registro: readonly VoceRegistro[];
  adesso: Date;
  /** La lettura lunga dei compiti è arrivata al limite (caccia-server, `compiti_al_limite`). */
  compitiAlLimite?: boolean;
}): { candidati: Candidato[]; scartati: Scartato[]; avvisi: string[] } {
  const { segnali, caccia, registro } = input;
  const adesso = input.adesso.getTime();
  const candidati: Candidato[] = [];
  const scartati: Scartato[] = [];
  const avvisi: string[] = [];

  for (const s of segnali) {
    const chiave = chiaveSegnale(s.id, s.firma);
    const chi = chiAscolta(registro, s.id);
    if (!chi) {
      scartati.push({ chiave, motivo: MOTIVO.segnaleSenzaSenior });
      continue;
    }
    if (s.colore === "verde") {
      scartati.push({ chiave, senior: chi.senior, motivo: MOTIVO.verdeSegnale });
      continue;
    }
    candidati.push({
      chiave,
      senior: chi.senior,
      colore: s.colore,
      origine: "segnale",
      quando: adesso,
      titolo: s.titolo,
      perche: [s.cosa_fare, `Firma del segnale: ${pulisci(s.firma, 200)}.`].filter(Boolean).join(" "),
      fonte: `la «21 · Sentinella dei dati» di n8n, che guarda il database del sito ogni 15 minuti (segnale «${s.id}»)`,
      segno: null,
      radice: radiceSegnale(s.id),
      sveglia: { id: chi.sveglia.id, fonte: "sentinella" },
    });
  }

  if (!caccia) {
    avvisi.push(AVVISO.cacciaNonLetta);
  } else if (caccia.fonti.compiti !== true) {
    // Senza i compiti la caccia non sa quali lavori sono già affidati: tutti sembrerebbero «nuovi».
    avvisi.push(AVVISO.compitiNonLetti);
  } else if (input.compitiAlLimite) {
    // Terzo collaudo (m-C): i compiti più vecchi mancano, un lavoro già gestito sembrerebbe «nuovo». Svegliano i segnali.
    avvisi.push(AVVISO.compitiAlLimite);
  } else {
    for (const l of caccia.lavori) {
      if (l.stato === "affidato" || l.stato === "fatto" || l.stato === "chiuso") continue;
      let origine: Exclude<Origine, "segnale">;
      let chiave: string;
      let senior = l.senior;
      let perche = l.perche;
      if (l.stato === "nuovo") {
        origine = origineDelLavoro(l);
        chiave = `t:${l.id}`;
      } else if (l.stato === "preso" && l.promessa && l.promessa.ritardo >= 1) {
        origine = "promessa";
        chiave = `p:${l.id}:${l.promessa.entro}`;
        senior = l.promessa.chi || l.senior;
        perche =
          `Hai promesso di finirlo entro il ${giornoCorto(l.promessa.entro)} e sei in ritardo di ${l.promessa.ritardo} ${l.promessa.ritardo === 1 ? "giorno" : "giorni"}.` +
          (l.perche ? ` Il motivo del lavoro: ${l.perche}` : "");
      } else continue;
      // G1 e G1-bis (collaudo e ricollaudo del 10/12/2026): la sveglia chiede di chiudere con «TROVATO: …», e il
      // mansionario di registrarlo con `lavori-trovati.mjs trova`. Se quel lavoro svegliasse lo stesso senior, la
      // sveglia si ricaricherebbe da sola. Un lavoro nuovo sveglia solo se un'altra persona, conosciuta, l'ha trovato.
      // La promessa scaduta invece sveglia chi l'ha promessa, chiunque abbia trovato il lavoro: la frena lo stop di 24
      // ore sulla stessa chiave. Ma non se è nata in una sveglia (terzo collaudo, m-A): `promessaDaSveglia`.
      const no = origine === "promessa" ? promessaDaSveglia(l) : perChiTrovato(l, senior);
      if (no) {
        scartati.push({ chiave, senior, motivo: no });
        continue;
      }
      if (l.colore === "verde") {
        scartati.push({ chiave, senior, motivo: MOTIVO.verdeCaccia });
        continue;
      }
      const fonteSveglia = FONTE_DELLA_SVEGLIA[origine];
      const sveglia = svegliaAttiva(registro, senior, fonteSveglia);
      if (!sveglia) {
        scartati.push({ chiave, senior, motivo: MOTIVO.senzaSveglia });
        continue;
      }
      const t = Date.parse(l.quando);
      candidati.push({
        chiave,
        senior,
        colore: l.colore,
        origine,
        quando: Number.isFinite(t) ? t : adesso,
        titolo: l.titolo,
        perche,
        fonte: fonteDelLavoro(l),
        segno: l.id,
        radice: null,
        sveglia: { id: sveglia.id, fonte: fonteSveglia },
      });
    }
  }
  if (caccia?.fonti.marketplace == null && segnali.length === 0) avvisi.push(AVVISO.marketplaceNonLetto);
  return { candidati, scartati, avvisi };
}

// ─────────────────────────────────────────────────────────────────────────────
// ③ LE SVEGLIE GIÀ DATE: le righe della coda
// ─────────────────────────────────────────────────────────────────────────────

export type RigaCoda = { id: string; created_at: string; updated_at?: string | null; stato: string; richiesta?: string | null; risultato?: string | null };

/** Una riga della coda è una sveglia? Si guarda solo la prima riga: il testo di un compito qualunque non conta. */
export function eSveglia(richiesta: string | null | undefined): boolean {
  const prima = String(richiesta ?? "").split("\n", 1)[0];
  return prima.startsWith(`${TESTA_SVEGLIA} `);
}

const CHIAVE_VALIDA = /^(?:s:[a-z0-9-]{2,40}:[0-9a-f]{8}|t:t-[0-9a-f]{6}|p:t-[0-9a-f]{6}:\d{4}-\d{2}-\d{2})$/;

/** L'ultima riga che comincia con `inizio`, senza `inizio`; null se non c'è. */
function rigaMacchina(richiesta: string | null | undefined, inizio: string): string | null {
  const righe = String(richiesta ?? "").split("\n");
  for (let i = righe.length - 1; i >= 0; i--) if (righe[i].startsWith(inizio)) return righe[i].slice(inizio.length);
  return null;
}

/** Le chiavi scritte in una sveglia (riga «Chiavi della sveglia: k1, k2»). Una chiave che non ha la forma giusta si salta. */
export function leggiChiavi(richiesta: string | null | undefined): string[] {
  const riga = rigaMacchina(richiesta, RIGA_CHIAVI);
  if (riga == null) return [];
  return [...new Set(riga.split(",").map((k) => k.trim()).filter((k) => CHIAVE_VALIDA.test(k)))];
}

/** I senior svegliati da una sveglia, col loro colore. null se la riga non c'è o non si legge. */
export function leggiSeniorSveglia(richiesta: string | null | undefined): { senior: string; colore: Colore }[] | null {
  const riga = rigaMacchina(richiesta, RIGA_SENIOR);
  if (riga == null) return null;
  const fuori: { senior: string; colore: Colore }[] = [];
  for (const pezzo of riga.split(",")) {
    const m = /^\s*([a-z0-9]+(?:-[a-z0-9]+)*)=(rosso|giallo|verde)\s*$/.exec(pezzo);
    if (!m) return null;
    fuori.push({ senior: m[1], colore: m[2] as Colore });
  }
  return fuori.length ? fuori : null;
}

/** Una sveglia che di sicuro non è partita: scritta nella coda, ma n8n ha detto di no. Non è costata niente. */
export function nonPartita(r: Pick<RigaCoda, "stato" | "risultato">): boolean {
  return r.stato === "errore" && String(r.risultato ?? "").startsWith(INIZIO_NON_PARTITA);
}

export type SvegliaPassata = { id: string; ms: number; chiavi: string[]; senior: { senior: string; colore: Colore }[] | null; stato: string };

/**
 * Le sveglie della coda che contano: con il segno nella prima riga, e partite (o forse partite). Una riga in «errore»
 * col risultato «La sveglia non è partita…» non conta: n8n l'ha rifiutata, nessun senior si è svegliato.
 * Le altre in errore o annullate contano: possono essere arrivate all'AD e aver speso token. Nel dubbio si conta.
 */
export function sveglieNellaCoda(righe: readonly RigaCoda[]): SvegliaPassata[] {
  const fuori: SvegliaPassata[] = [];
  for (const r of righe) {
    if (!eSveglia(r.richiesta) || nonPartita(r)) continue;
    fuori.push(passata(r));
  }
  return fuori;
}

function passata(r: RigaCoda): SvegliaPassata {
  const t = Date.parse(r.created_at);
  // Una data che non si legge non scagiona: vale «adesso», così conta in tutti i tetti.
  return { id: r.id, ms: Number.isFinite(t) ? t : Number.POSITIVE_INFINITY, chiavi: leggiChiavi(r.richiesta), senior: leggiSeniorSveglia(r.richiesta), stato: r.stato };
}

export type SvegliaNonPartita = SvegliaPassata & { motivo: string; errore5xx: boolean };

/**
 * Il rifiuto di n8n è un suo guasto (5xx)? Il motivo lo scrive `leggiRispostaInvio` (via-ad.ts) come «n8n ha risposto
 * <codice>…»: la prova `ufficio-sveglia.test.mts` lo rilegge da lì, così le due parti non si separano in silenzio.
 */
const GUASTO_DI_N8N = /^n8n ha risposto 5\d\d(?!\d)/;

/**
 * Le sveglie che di sicuro non sono partite (n8n le ha rifiutate), dalla più recente. Non contano nei tetti, ma fermano
 * la loro chiave e il loro segnale (D2 del collaudo): senza, col 28 spento, ogni giro riscriveva la stessa sveglia.
 * `motivo` è quello che n8n ha detto, senza le parole fisse davanti; `errore5xx` dice se era un guasto di n8n.
 */
export function sveglieNonPartite(righe: readonly RigaCoda[]): SvegliaNonPartita[] {
  const fuori: SvegliaNonPartita[] = [];
  for (const r of righe) {
    if (!eSveglia(r.richiesta) || !nonPartita(r)) continue;
    const motivo = String(r.risultato ?? "").slice(INIZIO_NON_PARTITA.length).replace(/^\s*:\s*/, "").replace(/\.\s*$/, "").trim();
    fuori.push({ ...passata(r), motivo, errore5xx: GUASTO_DI_N8N.test(motivo) });
  }
  return fuori.sort((a, b) => b.ms - a.ms);
}

/** Quanti senior conta una sveglia: quelli scritti; se la riga non si legge, il massimo (nel dubbio si conta di più). */
const quantiSenior = (s: SvegliaPassata) => s.senior?.length ?? MAX_SENIOR_PER_COMPITO;

export type Conti = { ultime_24_ore: number; rossi_24_ore: number; ultima_ora: number };

/** I risvegli già dati: nelle ultime 24 ore (non il giorno di calendario: M2 del collaudo), i rossi fra questi, nell'ultima ora. */
export function conti(passate: readonly SvegliaPassata[], adesso: Date): Conti {
  const ora = adesso.getTime();
  let n24 = 0;
  let rossi = 0;
  let ultimaOra = 0;
  for (const s of passate) {
    const t = Number.isFinite(s.ms) ? s.ms : ora;
    if (t > ora - ORE_TETTO * 3_600_000) {
      n24 += quantiSenior(s);
      rossi += (s.senior ?? []).filter((x) => x.colore === "rosso").length;
    }
    if (t > ora - 3_600_000) ultimaOra += quantiSenior(s);
  }
  return { ultime_24_ore: n24, rossi_24_ore: rossi, ultima_ora: ultimaOra };
}

// ─────────────────────────────────────────────────────────────────────────────
// ③ bis I GIRI DELLA NOTIZIA (giunta del 10/12/2026 17:56, accordo con la sessione della notizia)
// ─────────────────────────────────────────────────────────────────────────────

/** «2026-12-10 14:01», ora di Piacenza, come istante. NaN se non ha quella forma. */
export function istanteRoma(s: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(String(s ?? "").trim());
  if (!m) return NaN;
  const comeUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  if (!Number.isFinite(comeUtc)) return NaN;
  const prima = comeUtc - scartoRoma(comeUtc);
  return comeUtc - scartoRoma(prima);
}

export type SvegliatoDaNotizia = { senior: string; ms: number };

/**
 * Chi hanno svegliato i giri della notizia (cervello/notizia.mjs scrive `{ giri: [{ quando, svegliati: [{ senior }] }] }`,
 * con `quando` all'ora di Piacenza). Contano solo gli `svegliati`: non i mancati né quelli da chiedere a Nicola.
 * Il file che non c'è, non si legge o non ha l'elenco dei giri non frena nessuno. Un giro con l'ora che non si legge
 * invece frena: vale «adesso», come le righe della coda (nel dubbio si sveglia di meno).
 */
export function leggiGiriNotizia(testo: string | null | undefined): SvegliatoDaNotizia[] {
  if (!testo) return [];
  let j: unknown;
  try {
    j = JSON.parse(testo);
  } catch {
    return [];
  }
  const giri = j && typeof j === "object" && !Array.isArray(j) ? (j as { giri?: unknown }).giri : null;
  if (!Array.isArray(giri)) return [];
  const fuori: SvegliatoDaNotizia[] = [];
  for (const g of giri) {
    if (!g || typeof g !== "object") continue;
    const { quando, svegliati } = g as { quando?: unknown; svegliati?: unknown };
    if (!Array.isArray(svegliati)) continue;
    const t = istanteRoma(typeof quando === "string" ? quando : "");
    for (const x of svegliati) {
      const senior = x && typeof x === "object" ? (x as { senior?: unknown }).senior : null;
      if (typeof senior === "string" && senior.trim()) fuori.push({ senior: senior.trim(), ms: Number.isFinite(t) ? t : Number.POSITIVE_INFINITY });
    }
  }
  return fuori;
}

// ─────────────────────────────────────────────────────────────────────────────
// ④ «SI PUÒ FARE ADESSO?» — gli otto controlli (e la giunta 3b della notizia)
// ─────────────────────────────────────────────────────────────────────────────

/** L'ora di Piacenza (0-23) di un istante. */
export function oraRoma(d: Date): number {
  const h = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", hourCycle: "h23" }).format(d);
  return Number(h) % 24;
}

/** Di notte a Piacenza (22:00–6:59)? */
export const diNotte = (d: Date) => {
  const h = oraRoma(d);
  return h >= SILENZIO_DALLE || h < SILENZIO_FINO_ALLE;
};

/** Quanti millisecondi Piacenza è avanti rispetto all'ora di Greenwich in quell'istante (1 o 2 ore). */
function scartoRoma(ms: number): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  const comeUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return comeUtc - Math.floor(ms / 1000) * 1000;
}

/**
 * Da quando la rotta legge la coda: le ultime 24 ore, non la mezzanotte (B7 del collaudo). Servono tutte e due le regole
 * che guardano indietro: la chiave «non due volte in 24 ore» e i tetti delle 24 ore. Alle 00:10 la sveglia delle 23:50 di
 * ieri deve esserci; leggendo dalla mezzanotte non c'era, e la stessa chiave risvegliava dopo 20 minuti.
 */
export function inizioFinestraSveglia(adesso: Date): string {
  return new Date(adesso.getTime() - Math.max(ORE_STESSA_CHIAVE, ORE_TETTO) * 3_600_000).toISOString();
}

/**
 * La priorità. Più basso = prima. A parità di colore il segnale della sentinella passa prima dei lavori della caccia
 * (G1 del collaudo: il fatto di adesso batte il lavoro di ieri; prima vinceva il più vecchio, cioè il lavoro):
 * rosso da segnale > rosso dalla caccia > giallo da segnale > promessa scaduta > passaggio > altro giallo.
 */
export function priorita(c: Pick<Candidato, "origine" | "colore">): number {
  if (c.colore === "rosso") return c.origine === "segnale" ? 0 : 1;
  if (c.origine === "segnale") return 2;
  if (c.origine === "promessa") return 3;
  if (c.origine === "passaggio") return 4;
  return 5;
}

const PERCHE_SCELTO: Record<Origine, string> = {
  segnale: "segnale della sentinella",
  dati: "lavoro dai dati del marketplace",
  "lavoro-trovato": "lavoro trovato e mai preso",
  passaggio: "passaggio caduto nel vuoto",
  promessa: "promessa scaduta",
};

export type Scelto = Candidato & { motivo: string };

export type Tetti = { ora: number; giorno: number; massimo: number; seniorPerCompito: number; lavoriPerSenior: number };
export const TETTI: Tetti = { ora: TETTO_ORA, giorno: TETTO_GIORNO, massimo: TETTO_GIORNO_MASSIMO, seniorPerCompito: MAX_SENIOR_PER_COMPITO, lavoriPerSenior: MAX_LAVORI_PER_SENIOR };

/**
 * Chi si sveglia adesso. I candidati si guardano in ordine di priorità (a parità il più vecchio); per ognuno gli otto
 * controlli in fila, e il primo che dice no scrive il motivo. I tetti contano anche i senior già scelti in questa
 * sveglia: un secondo lavoro dello stesso senior non è un risveglio in più (è lo stesso senior nello stesso compito).
 * `tetti` si cambia solo nelle prove.
 */
export function scegliSveglie(input: {
  candidati: readonly Candidato[];
  passate: readonly SvegliaPassata[];
  /** Le sveglie rifiutate da n8n (`sveglieNonPartite`): fermano la loro chiave e il loro segnale per un'ora (un rosso dopo un 5xx, un giro). */
  nonPartite?: readonly (SvegliaPassata & { errore5xx?: boolean })[];
  adesso: Date;
  gruppo: readonly string[];
  /** I senior svegliati dai giri della notizia (`leggiGiriNotizia`): vuoto = nessun freno. */
  notizie?: readonly SvegliatoDaNotizia[];
  tetti?: Tetti;
}): { scelti: Scelto[]; scartati: Scartato[]; conti: Conti } {
  const { adesso } = input;
  const tetti = input.tetti ?? TETTI;
  const ora = adesso.getTime();
  const gruppo = new Set(input.gruppo);
  const c = conti(input.passate, adesso);
  const chiaviGiorno = new Set<string>();
  const segnaliRecenti = new Set<string>();
  for (const s of input.passate) {
    const t = Number.isFinite(s.ms) ? s.ms : ora;
    if (t > ora - ORE_STESSA_CHIAVE * 3_600_000) for (const k of s.chiavi) chiaviGiorno.add(k);
    if (t > ora - ORE_STESSO_SEGNALE * 3_600_000) for (const k of s.chiavi) if (k.startsWith("s:")) segnaliRecenti.add(k.slice(0, k.lastIndexOf(":")));
  }
  // D2: una sveglia rifiutata da n8n ferma le sue chiavi e i suoi segnali, anche con una firma nuova: per un'ora, e per un
  // giro solo se il candidato è rosso e il rifiuto era un guasto di n8n (5xx, ricollaudo m2). Una data illeggibile vale «adesso».
  const rifiuti = new Map<string, { t: number; errore5xx: boolean }[]>();
  for (const s of input.nonPartite ?? []) {
    const t = Number.isFinite(s.ms) ? s.ms : ora;
    if (t <= ora - MINUTI_DOPO_NON_PARTITA * 60_000) continue;
    const r = { t, errore5xx: s.errore5xx === true };
    for (const k of s.chiavi) {
      const chiavi = k.startsWith("s:") ? [k, k.slice(0, k.lastIndexOf(":"))] : [k];
      for (const x of chiavi) rifiuti.set(x, [...(rifiuti.get(x) ?? []), r]);
    }
  }
  /** Fino a quando (ms) un candidato resta fermo per un rifiuto di n8n; 0 = non è fermo. */
  const fermoFino = (k: Candidato): number => {
    let fino = 0;
    for (const r of [...(rifiuti.get(k.chiave) ?? []), ...(k.radice != null ? rifiuti.get(k.radice) ?? [] : [])]) {
      const minuti = k.colore === "rosso" && r.errore5xx ? MINUTI_ROSSO_DOPO_5XX : MINUTI_DOPO_NON_PARTITA;
      fino = Math.max(fino, r.t + minuti * 60_000);
    }
    return fino > ora ? fino : 0;
  };
  const daNotizia = new Set((input.notizie ?? []).filter((x) => (Number.isFinite(x.ms) ? x.ms : ora) > ora - ORE_DOPO_NOTIZIA * 3_600_000).map((x) => x.senior));
  const notte = diNotte(adesso);
  const ordinati = input.candidati
    .map((x, i) => ({ x, i }))
    .sort((a, b) => priorita(a.x) - priorita(b.x) || a.x.quando - b.x.quando || a.i - b.i)
    .map((p) => p.x);

  const scelti: Scelto[] = [];
  const scartati: Scartato[] = [];
  const lavoriDi = new Map<string, number>();
  for (const k of ordinati) {
    const no = (motivo: string, fino?: number) => scartati.push({ chiave: k.chiave, senior: k.senior, motivo, ...(fino ? { fino: new Date(fino).toISOString() } : {}) });
    const fermo = fermoFino(k);
    const nuovo = !lavoriDi.has(k.senior);
    const svegliatiOra = lavoriDi.size;
    // 1 · il gruppo di prova
    if (!gruppo.has(k.senior)) no(MOTIVO.fuoriGruppo);
    // 2 · la stessa chiave nelle ultime 24 ore (o già in questa sveglia)
    else if (chiaviGiorno.has(k.chiave)) no(MOTIVO.stessoProblema);
    // 2b · la sveglia per lo stesso problema (o lo stesso segnale) non è partita da poco: un'ora, un giro per un rosso dopo un 5xx
    else if (fermo) no(MOTIVO.nonPartitaDaPoco, fermo);
    // 3 · lo stesso segnale meno di 2 ore fa, anche con una firma nuova
    else if (k.radice && segnaliRecenti.has(k.radice)) no(MOTIVO.stessoSegnale);
    // 3b · svegliato da una notizia meno di 6 ore fa: passa solo il rosso
    else if (k.colore !== "rosso" && daNotizia.has(k.senior)) no(MOTIVO.notizia);
    // 4 · il silenzio di notte
    else if (notte && k.colore !== "rosso") no(MOTIVO.notte);
    // 5 · il tetto dell'ora
    else if (nuovo && c.ultima_ora + svegliatiOra >= tetti.ora) no(MOTIVO.tettoOra);
    // 6 · il tetto delle 24 ore, per tutto quello che non è rosso
    else if (nuovo && k.colore !== "rosso" && c.ultime_24_ore + svegliatiOra >= tetti.giorno) no(MOTIVO.tettoGiorno);
    // 7 · il tetto massimo delle 24 ore, anche per i rossi
    else if (nuovo && c.ultime_24_ore + svegliatiOra >= tetti.massimo) no(MOTIVO.tettoMassimo);
    // 8 · i posti nel compito: 3 senior, 2 lavori ciascuno
    else if (nuovo ? svegliatiOra >= tetti.seniorPerCompito : (lavoriDi.get(k.senior) ?? 0) >= tetti.lavoriPerSenior) no(MOTIVO.rimandato);
    else {
      scelti.push({ ...k, motivo: PERCHE_SCELTO[k.origine] });
      lavoriDi.set(k.senior, (lavoriDi.get(k.senior) ?? 0) + 1);
      chiaviGiorno.add(k.chiave);
      if (k.radice) segnaliRecenti.add(k.radice);
    }
  }
  return { scelti, scartati, conti: c };
}

// ─────────────────────────────────────────────────────────────────────────────
// ⑤ IL COMPITO CHE RICEVE L'AD
// ─────────────────────────────────────────────────────────────────────────────

const ORDINE_COLORE: Record<Colore, number> = { rosso: 0, giallo: 1, verde: 2 };

/** I senior svegliati, nell'ordine in cui sono stati scelti, col colore più alto dei loro lavori. */
export function seniorDeiScelti(scelti: readonly Pick<Scelto, "senior" | "colore">[]): { senior: string; colore: Colore }[] {
  const fuori = new Map<string, Colore>();
  for (const s of scelti) {
    const prima = fuori.get(s.senior);
    if (!prima || ORDINE_COLORE[s.colore] < ORDINE_COLORE[prima]) fuori.set(s.senior, s.colore);
  }
  return [...fuori].map(([senior, colore]) => ({ senior, colore }));
}

function trovaSveglia(registro: readonly VoceRegistro[], senior: string, rif: Candidato["sveglia"]): Sveglia | null {
  return registro.find((v) => v.senior === senior)?.sveglie.find((s) => s.id === rif.id && s.fonte === rif.fonte) ?? null;
}

/** Le istruzioni all'AD: affidare, ricontrollare, preparare senza mandare, chiudere con le righe della casella. */
export const ISTRUZIONI_SVEGLIA = [
  "Come procedi:",
  "1. Affida a ogni senior qui sopra il suo blocco con lo strumento Task (subagent_type col suo nome), tutti insieme in parallelo.",
  "2. Ogni senior prima ricontrolla che il motivo sia ancora vero: se non lo è più, lo dice e si ferma.",
  "3. Fa da solo analisi, bozze e proposte, e consegna il lavoro finito, non la descrizione di cosa farebbe.",
  "4. Quello che tocca clienti, negozi, soldi o legale lo prepara completo sotto «DA FIRMARE:» (testo esatto, destinatario, canale) e non lo manda.",
  "5. Il lavoro pesante si fa solo sui negozi veri: per un negozio di prova o non confermato, solo bozze neutre.",
  "6. Ogni senior chiude con «PRESO: @nome · t-… entro AAAA-MM-GG · perché» o «CHIUSO: @nome · t-… · com'è finita» e, se vede altro da fare, «TROVATO: …». " +
    "Un TROVATO scritto qui non sveglia nessuno: resta nella casella, per il giro e per Nicola. Per questo un lavoro nuovo va solo nella riga TROVATO, non nel registro dei lavori trovati.",
  "7. Il tempo è poco: la risposta deve partire entro 25 minuti dall'inizio. Se un senior non ha finito, consegna quello che c'è e scrivi chi manca.",
].join("\n");

/** Il testo del compito (la parte dopo «Il compito:»). */
export function compitoSveglia(scelti: readonly Scelto[], registro: readonly VoceRegistro[]): string {
  const senior = seniorDeiScelti(scelti);
  const nomi = senior.map((s) => s.senior).join(", ");
  const blocchi = senior.map((s, i) => {
    const suoi = scelti.filter((x) => x.senior === s.senior);
    const righe = [`${i + 1}. @${s.senior}`];
    for (const k of suoi) {
      righe.push(`- È scattato: ${pulisci(k.titolo, 300)}`);
      if (k.segno) righe.push(`  (lavoro trovato ${k.segno})`);
      righe.push(`  Colore: ${k.colore}. Perché: ${pulisci(k.perche, 500) || "il motivo non è scritto: ricontrollalo nei dati"}`);
      righe.push(`  Fonte: ${k.fonte}.`);
      const sv = trovaSveglia(registro, k.senior, k.sveglia);
      if (sv) righe.push(`  La sua sveglia: ${sv.fa} Da solo: ${sv.da_solo} Alla firma di Nicola: ${sv.per_firma}`);
    }
    return righe.join("\n");
  });
  return [
    `La sveglia dei senior ha svegliato ${nomi}: c'è un lavoro vero che si può fare adesso. ` +
      "L'ha voluta Nicola il 10/12/2026: i senior non restano accesi ad aspettare, si svegliano solo quando un segnale vero è scattato.",
    "",
    ...blocchi,
    "",
    ISTRUZIONI_SVEGLIA,
  ].join("\n");
}

/**
 * La richiesta intera che va nella coda. La testa dice «Sveglia dei senior per «AD»»: il Pannello (compito.ts, `TESTA`)
 * la mostra come un compito all'AD, ma non come un compito di Nicola. In fondo le due righe che le prossime sveglie
 * rileggono (senior e chiavi).
 */
export function preparaSveglia(scelti: readonly Scelto[], adesso: Date, registro: readonly VoceRegistro[]): string {
  const senior = seniorDeiScelti(scelti)
    .map((s) => `${s.senior}=${s.colore}`)
    .join(", ");
  const chiavi = [...new Set(scelti.map((s) => s.chiave))].join(", ");
  return (
    `${TESTA_SVEGLIA} il ${quandoRoma(adesso)}.\n\n${COME_LAVORA_AD} ${REGOLE}\n\nIl compito:\n` +
    `${compitoSveglia(scelti, registro)}\n\n${RIGA_SENIOR} ${senior}\n${RIGA_CHIAVI} ${chiavi}`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ⑥ IL RIASSUNTO PER LA PAGINA UFFICIO (GET /api/ufficio/sveglie)
// ─────────────────────────────────────────────────────────────────────────────

export function riassuntoRegistro(registro: readonly VoceRegistro[]): { senior: number; attive: number; scritte: number; seniorConSegnali: string[]; seniorConDati: string[] } {
  const tutte = registro.flatMap((v) => v.sveglie.map((s) => ({ ...s, senior: v.senior })));
  const con = (fonte: FonteSveglia) => [...new Set(tutte.filter((s) => s.fonte === fonte && s.stato === "attiva").map((s) => s.senior))].sort();
  return {
    senior: registro.length,
    attive: tutte.filter((s) => s.stato === "attiva").length,
    scritte: tutte.filter((s) => s.stato === "scritta").length,
    seniorConSegnali: con("sentinella"),
    seniorConDati: con("dati"),
  };
}

export type SvegliaDaMostrare = { id: string; quando: string; ora: string; stato: string; senior: string[]; chiavi: string[]; partita: boolean };

/** Le ultime sveglie della coda, dalla più recente, per la pagina: chi, quando (ora di Piacenza), in che stato. */
export function ultimeSveglie(righe: readonly RigaCoda[], quante = 10): SvegliaDaMostrare[] {
  return righe
    .filter((r) => eSveglia(r.richiesta))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, quante)
    .map((r) => {
      const t = Date.parse(r.created_at);
      return {
        id: r.id,
        quando: r.created_at,
        ora: Number.isFinite(t) ? quandoRoma(new Date(t)) : r.created_at,
        stato: r.stato,
        senior: (leggiSeniorSveglia(r.richiesta) ?? []).map((s) => s.senior),
        chiavi: leggiChiavi(r.richiesta),
        partita: !nonPartita(r),
      };
    });
}

// ─────────────────────────────────────────────────────────────────────────────
// ⑦ IL GUASTO APERTO (terzo collaudo del 10/12/2026, G2 della lente B)
// ─────────────────────────────────────────────────────────────────────────────
// La porta lo dice a chiunque la chiami, anche al 28c che chiama senza segnali: prima un rifiuto nato da un segnale del
// 21 restava muto, perché il 21 non avvisa e il 28c, senza candidati, riceveva «niente».

/**
 * Il contratto col 28c (accordato col suo costruttore il 10/12/2026): `guasto_aperto: { da, motivo }` su ogni risposta
 * della porta finché il guasto è aperto, anche sui 502; il campo sparisce appena una sveglia vera parte. Il 28c tratta
 * una risposta col campo come un guasto anche se è un 200, e non dice «funziona di nuovo» finché il campo c'è.
 */
export type GuastoAperto = {
  /** La prima sveglia vera non partita del guasto (ISO). Al massimo 24 ore fa: è la finestra della coda che si legge. */
  da: string;
  /** Le stesse parole del 502 della porta (`paroleNonPartita`): con parole diverse il 99 direbbe lo stesso guasto due volte. */
  motivo: string;
};

/** Le parole di una sveglia non partita, uguali nel 502 della porta e nel guasto aperto. */
export const paroleNonPartita = (motivo: string) => `la sveglia non è partita: ${motivo}`;

/**
 * C'è un guasto aperto se l'ultima sveglia vera nella coda non è partita e dopo non ne è partita nessuna. Partita vuol
 * dire presa da n8n: in corso, fatta, o finita in errore per una risposta dell'AD. Non dicono niente su n8n, e si
 * saltano: la sveglia ancora in coda (n8n non ha confermato, «incerto»), quella chiusa dagli orfani, quella annullata.
 * Le tracce della prova non sono sveglie vere: non aprono né chiudono un guasto.
 */
export function guastoAperto(righe: readonly RigaCoda[]): GuastoAperto | null {
  const quando = (r: RigaCoda) => {
    const t = Date.parse(r.created_at);
    return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY;
  };
  const sveglie = righe.filter((r) => eSveglia(r.richiesta)).sort((a, b) => quando(b) - quando(a));
  const rifiutate: RigaCoda[] = [];
  for (const r of sveglie) {
    if (nonPartita(r)) {
      rifiutate.push(r);
      continue;
    }
    const orfana = r.stato === "errore" && String(r.risultato ?? "").startsWith(INIZIO_MOTIVO_ORFANO);
    if (r.stato === "in_corso" || r.stato === "fatto" || (r.stato === "errore" && !orfana)) break;
  }
  if (!rifiutate.length) return null;
  const [ultima] = sveglieNonPartite([rifiutate[0]]);
  return { da: rifiutate[rifiutate.length - 1].created_at, motivo: paroleNonPartita(ultima?.motivo ?? "") };
}

// ─────────────────────────────────────────────────────────────────────────────
// ⑧ LA TRACCIA DELLA PROVA (terzo collaudo del 10/12/2026, G1 della lente B)
// ─────────────────────────────────────────────────────────────────────────────
// In prova la porta rispondeva chi avrebbe svegliato, e la risposta si buttava: dopo una settimana di prova non c'era
// niente da guardare. Ora ogni decisione diversa lascia una riga sua nella coda, nata già chiusa («annullato»): nessun
// compito parte, il 28 non la riceve (gli arriva solo quello che il Pannello gli manda), il giro degli orfani del 28b non
// la vede (legge solo «in_attesa» e «in_corso»), e la sua testa non comincia con «[ufficio]»: né la caccia né la pagina
// dei compiti né i conti delle sveglie vere la leggono. In prova le tracce contano come sveglie date, così la prova
// sceglie come sceglierebbe il vero e la stessa decisione non si riscrive ogni 15 minuti; in vero non si leggono.

/** L'inizio della richiesta di ogni traccia: solo lettere ASCII, perché è il filtro `like` che la rilegge. */
export const MARCA_PROVA = "[prova-sveglia]";
/** La prima riga di ogni traccia, fino all'ora. */
export const TESTA_PROVA = `${MARCA_PROVA} In prova, nessun compito partito`;
/** Le righe del risultato che dicono chi avrei svegliato. */
export const RIGA_AVREI = "In prova: avrei svegliato";

/** Una riga della coda è una traccia della prova? Si guarda solo la prima riga. */
export function eTracciaProva(richiesta: string | null | undefined): boolean {
  return String(richiesta ?? "").split("\n", 1)[0].startsWith(`${TESTA_PROVA} `);
}

/** La traccia di una decisione presa in prova: la richiesta (che le prossime prove rileggono) e il risultato da leggere. */
export function preparaTracciaProva(scelti: readonly Scelto[], adesso: Date): { richiesta: string; risultato: string } {
  const senior = seniorDeiScelti(scelti)
    .map((s) => `${s.senior}=${s.colore}`)
    .join(", ");
  const chiavi = [...new Set(scelti.map((s) => s.chiave))].join(", ");
  const righe = scelti.map((s) => `${RIGA_AVREI} ${s.senior} (${s.colore}): ${s.motivo}, «${pulisci(s.titolo, 140)}».`);
  return {
    richiesta: `${TESTA_PROVA} il ${quandoRoma(adesso)}.\n\n${RIGA_SENIOR} ${senior}\n${RIGA_CHIAVI} ${chiavi}`,
    risultato: `${righe.join("\n")}\nNessun compito è partito: la sveglia è in prova.`,
  };
}

/** Le tracce della prova come sveglie date: in prova contano nei tetti e nei freni. In vero non si passano mai. */
export function tracceProva(righe: readonly RigaCoda[]): SvegliaPassata[] {
  return righe.filter((r) => eTracciaProva(r.richiesta)).map(passata);
}

export type ProvaDaMostrare = { id: string; quando: string; ora: string; righe: string[] };

/** Le ultime tracce della prova, dalla più recente, per il riquadro: quando (ora di Piacenza) e chi avrei svegliato. */
export function ultimeProve(righe: readonly RigaCoda[], quante = 10): ProvaDaMostrare[] {
  return righe
    .filter((r) => eTracciaProva(r.richiesta))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, quante)
    .map((r) => {
      const t = Date.parse(r.created_at);
      return {
        id: r.id,
        quando: r.created_at,
        ora: Number.isFinite(t) ? quandoRoma(new Date(t)) : r.created_at,
        righe: String(r.risultato ?? "")
          .split("\n")
          .filter((x) => x.startsWith(RIGA_AVREI)),
      };
    });
}
