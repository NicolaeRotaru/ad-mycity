import { giornoCorto, pulisci, type Caccia, type Colore, type LavoroTrovato } from "./caccia";
import { COME_LAVORA_AD, MARCA, REGOLE, quandoRoma } from "./compito";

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
export const PILOTA: readonly string[] = ["operations", "customer-success", "account-negozi", "onboarding-negozi", "crm-lifecycle", "operatore-automazioni", "release-manager"];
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
/**
 * In un compito al massimo 3 senior padroni, e al massimo 2 lavori per senior: deve stare nella mezz'ora che n8n
 * aspetta. Dall'11/12 ogni lavoro passa anche dal giro della notizia, che sveglia altri senior (6-14 misurati dal
 * collaudo dell'11/12): questi tetti contano i padroni, non il costo. Il costo vero sta nella card 338.
 */
export const MAX_SENIOR_PER_COMPITO = 3;
export const MAX_LAVORI_PER_SENIOR = 2;
/** Quanti segnali si accettano in una chiamata. */
export const MAX_SEGNALI = 20;
/** Quante righe della coda si leggono per fare i conti: oltre, la sveglia non parte (vedi `conti`). */
export const LIMITE_RIGHE = 200;

/**
 * Le parole che la rotta cerca nella coda (filtro `like`, che distingue le maiuscole): stanno nella testa di ogni sveglia.
 * Dal 10/12/2026 (collaudo, M5) la testa dice «Sveglia dei senior» e non più «Compito di Nicola»: una sveglia non l'ha
 * scritta Nicola, e le righe di una sveglia rifiutata da n8n si leggevano nella coda come compiti suoi.
 */
export const SEGNO_SVEGLIA = "Sveglia dei senior";
/** La prima riga di ogni sveglia, fino all'ora: è come si riconosce una sveglia (`eSveglia`). */
export const TESTA_SVEGLIA = `${MARCA} ${SEGNO_SVEGLIA} per «AD» · partita da sola`;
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

export type Scartato = { chiave: string; senior?: string; motivo: string };

export const MOTIVO = {
  segnaleSenzaSenior: "segnale senza senior",
  verdeCaccia: "il verde non sveglia: resta nella casella",
  verdeSegnale: "il verde non sveglia: resta nell'avviso della sentinella",
  senzaSveglia: "il senior non ha una sveglia attiva per questo lavoro",
  trovatoDaSveglia: "trovato nella risposta di una sveglia: non sveglia nessuno, resta nella casella per il giro e per Nicola",
  scrittoInSveglia: "scritto mentre una sveglia era in corso: non sveglia nessuno, resta nella casella per il giro e per Nicola",
  origineIgnota: "non si legge da quale compito nasce: nel dubbio non sveglia, resta nella casella",
  fuoriGruppo: "fuori dal gruppo di prova",
  stessoProblema: "già svegliato per lo stesso problema",
  nonPartitaDaPoco: "la sveglia per questo problema non è partita meno di un'ora fa: si riprova dopo",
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

/**
 * Da dove arriva un segnale, detto in parole. I segnali del 21 guardano il database del sito; dall'ingresso unico
 * (11/12/2026) arrivano anche i flussi n8n in errore (dal 28c) e i cambi del sito (dalla rotta, su GitHub).
 */
const FONTE_DEI_SEGNALI: Record<string, string> = {
  "flusso-in-errore": "il «28c · Sveglia dei senior» di n8n, che legge le esecuzioni dei flussi finite in errore",
  "sito-cambiato": "il Pannello, che legge su GitHub i cambi entrati nel sito vero (ramo main del repository mycity)",
};
/** I segnali di fondo (`priorita` 6): il sito cambiato non ruba i posti gialli ai lavori vicini alla cassa. */
export const SEGNALI_DI_FONDO: ReadonlySet<string> = new Set([radiceSegnale("sito-cambiato")]);

export const fonteDelSegnale = (id: string) =>
  FONTE_DEI_SEGNALI[id] ?? `la «21 · Sentinella dei dati» di n8n, che guarda il database del sito ogni 15 minuti (segnale «${id}»)`;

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

/**
 * I candidati, prima dei controlli. Un lavoro affidato, fatto o chiuso non entra mai, nemmeno negli scartati: qualcuno
 * ci sta già lavorando, o è finito. Un lavoro preso e ancora in tempo non è un problema: resta fuori anche lui.
 */
export function candidatiSveglia(input: {
  segnali: readonly Segnale[];
  caccia: Pick<Caccia, "lavori" | "fonti"> | null;
  registro: readonly VoceRegistro[];
  adesso: Date;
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
      fonte: fonteDelSegnale(s.id),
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
      // G1 (collaudo del 10/12/2026): la sveglia chiede di chiudere con «TROVATO: …», e la caccia fa di quella riga un
      // lavoro nuovo dello stesso senior. Se svegliasse, la sveglia si ricaricherebbe da sola a ogni giro. Un lavoro nato
      // dalla risposta di una sveglia resta nella casella; uno di cui non si legge il compito d'origine, nel dubbio, anche.
      // La stessa regola per le righe del registro e della Sala (AR-1443, AR-1444): scritte mentre una sveglia era in
      // corso, da chi è stato svegliato o da un collega svegliato dal giro della notizia, restano nella casella.
      if (l.durante?.some((d) => eSveglia(d.primaRiga))) {
        scartati.push({ chiave, senior, motivo: MOTIVO.scrittoInSveglia });
        continue;
      }
      if (l.fonte === "compito") {
        const da = l.origine?.primaRiga;
        if (!da) {
          scartati.push({ chiave, senior, motivo: MOTIVO.origineIgnota });
          continue;
        }
        if (eSveglia(da)) {
          scartati.push({ chiave, senior, motivo: MOTIVO.trovatoDaSveglia });
          continue;
        }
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

export type SvegliaNonPartita = SvegliaPassata & { motivo: string };

/**
 * Le sveglie che di sicuro non sono partite (n8n le ha rifiutate), dalla più recente. Non contano nei tetti, ma fermano
 * la loro chiave e il loro segnale per un'ora (D2 del collaudo): senza, col 28 spento, ogni giro riscriveva la stessa
 * sveglia. `motivo` è quello che n8n ha detto, senza le parole fisse davanti.
 */
export function sveglieNonPartite(righe: readonly RigaCoda[]): SvegliaNonPartita[] {
  const fuori: SvegliaNonPartita[] = [];
  for (const r of righe) {
    if (!eSveglia(r.richiesta) || !nonPartita(r)) continue;
    const motivo = String(r.risultato ?? "").slice(INIZIO_NON_PARTITA.length).replace(/^\s*:\s*/, "").replace(/\.\s*$/, "").trim();
    fuori.push({ ...passata(r), motivo });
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
    const { quando, svegliati, evento } = g as { quando?: unknown; svegliati?: unknown; evento?: unknown };
    if (!Array.isArray(svegliati)) continue;
    const t = istanteRoma(typeof quando === "string" ? quando : "");
    // Il padrone di un cambiamento visto da una sveglia l'ha svegliato la sveglia, non la notizia: lo contano già le righe
    // della coda. Non lo si frena una seconda volta (ingresso unico, 11/12/2026). I colleghi del giro invece sì.
    const ev = evento && typeof evento === "object" ? (evento as { chiave?: unknown; responsabili?: unknown }) : null;
    const padroni = ev && typeof ev.chiave === "string" && CHIAVE_VALIDA.test(ev.chiave) && Array.isArray(ev.responsabili) ? new Set(ev.responsabili.filter((x): x is string => typeof x === "string").map((x) => x.trim())) : null;
    for (const x of svegliati) {
      const senior = x && typeof x === "object" ? (x as { senior?: unknown }).senior : null;
      if (typeof senior !== "string" || !senior.trim() || padroni?.has(senior.trim())) continue;
      fuori.push({ senior: senior.trim(), ms: Number.isFinite(t) ? t : Number.POSITIVE_INFINITY });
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
export function priorita(c: Pick<Candidato, "origine" | "colore"> & { radice?: string | null }): number {
  if (c.colore === "rosso") return c.origine === "segnale" ? 0 : 1;
  // I segnali di fondo passano per ultimi: prendono un posto giallo solo se nessun lavoro più vicino alla cassa lo vuole.
  if (c.origine === "segnale" && c.radice != null && SEGNALI_DI_FONDO.has(c.radice)) return 6;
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
  /** Le sveglie rifiutate da n8n (`sveglieNonPartite`): fermano la loro chiave e il loro segnale per un'ora. */
  nonPartite?: readonly SvegliaPassata[];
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
  // D2: una sveglia rifiutata da n8n meno di un'ora fa ferma le sue chiavi e i suoi segnali (anche con una firma nuova).
  const fermeDaPoco = new Set<string>();
  for (const s of input.nonPartite ?? []) {
    const t = Number.isFinite(s.ms) ? s.ms : ora;
    if (t <= ora - MINUTI_DOPO_NON_PARTITA * 60_000) continue;
    for (const k of s.chiavi) {
      fermeDaPoco.add(k);
      if (k.startsWith("s:")) fermeDaPoco.add(k.slice(0, k.lastIndexOf(":")));
    }
  }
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
    const no = (motivo: string) => scartati.push({ chiave: k.chiave, senior: k.senior, motivo });
    const nuovo = !lavoriDi.has(k.senior);
    const svegliatiOra = lavoriDi.size;
    // 1 · il gruppo di prova
    if (!gruppo.has(k.senior)) no(MOTIVO.fuoriGruppo);
    // 2 · la stessa chiave nelle ultime 24 ore (o già in questa sveglia)
    else if (chiaviGiorno.has(k.chiave)) no(MOTIVO.stessoProblema);
    // 2b · la sveglia per lo stesso problema (o lo stesso segnale) non è partita meno di un'ora fa
    else if (fermeDaPoco.has(k.chiave) || (k.radice != null && fermeDaPoco.has(k.radice))) no(MOTIVO.nonPartitaDaPoco);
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

/**
 * Il cambiamento di un lavoro scelto, pronto per il giro della notizia (`cervello/notizia.mjs piano --evento`). Lo stesso
 * lavoro dà sempre lo stesso cambiamento: la chiave è quella della sveglia, il titolo è quello del lavoro. Il padrone è il
 * senior svegliato. Testi letti dai dati: viaggiano in JSON e l'AD li scrive con lo strumento Write, mai in un comando.
 */
export type EventoNotizia = { chiave: string; titolo: string; da: string; responsabili: string[]; perche: string };
export function eventoDelLavoro(k: Pick<Scelto, "chiave" | "senior" | "titolo" | "fonte" | "perche">): EventoNotizia {
  const titolo = pulisci(k.titolo, 300);
  const da = pulisci(k.fonte, 200);
  return {
    chiave: k.chiave,
    titolo: Array.from(titolo).length >= 3 ? titolo : `Lavoro ${k.chiave}`,
    da: Array.from(da).length >= 3 ? da : "la sveglia dei senior",
    responsabili: [k.senior],
    perche: pulisci(k.perche, 800),
  };
}

/** La riga del compito che porta il cambiamento: l'AD la copia così com'è nel file del giro della notizia. */
export const RIGA_EVENTO = "Il cambiamento per il giro della notizia:";

/**
 * Le istruzioni all'AD. Dall'ingresso unico (Nicola, 11/12/2026: «deve mettere a lavoro TUTTI i senior che hanno a che
 * fare con quel dato») ogni lavoro scelto passa dal giro della notizia: lo fa il padrone, e lo sanno tutti quelli che
 * c'entrano. Poi affidare, ricontrollare, preparare senza mandare, chiudere con le righe della casella e il giro.
 */
export const ISTRUZIONI_SVEGLIA = [
  "Come procedi:",
  `1. Ogni lavoro qui sopra è un cambiamento: prima di affidarlo fai il giro della notizia, così lo sanno tutti i senior che c'entrano e non solo il padrone. Per ogni riga «${RIGA_EVENTO}» scrivi il JSON di quella riga, così com'è, nel file /tmp/evento-N.json (N = 1, 2, 3…) con lo strumento Write, mai con un comando della shell: dentro ci sono testi letti dai dati. Poi lancia node cervello/notizia.mjs piano --evento /tmp/evento-N.json --parole "<da 2 a 4 parole separate da |>" --salva /tmp/piano-N.json, per esempio --parole "ordini fermi|consegna in ritardo". Le parole le scegli tu: quelle che un senior avrebbe scritto in una card su questo argomento. Servono parole che distinguono: il nome di un negozio da solo, «negozio» o «cliente» pescano mezza coda, e il piano lo dice.`,
  "2. Prima di affidare conta i senior di tutti i piani insieme (chi compare in più piani conta una volta) e scrivi il conto nella risposta: ognuno costa circa 45-72 mila token. Poi affida con lo strumento Task (subagent_type col nome del senior), in parallelo ma al massimo 12 alla volta: chi viene dopo il dodicesimo parte nell'ondata successiva. Al padrone va il suo blocco di questa sveglia; a ogni altro senior del campo «compiti» del piano il suo testo. Un senior che compare in più piani lo svegli una volta sola, con tutti i suoi testi. Se il piano dice che il cambiamento ha già il suo giro, lavora solo il padrone e il giro non si rifà.",
  "3. Ogni senior prima ricontrolla che il motivo sia ancora vero: se non lo è più, lo dice e si ferma.",
  "4. Fa da solo analisi, bozze e proposte, e consegna il lavoro finito, non la descrizione di cosa farebbe.",
  "5. Quello che tocca clienti, negozi, soldi o legale lo prepara completo sotto «DA FIRMARE:» (testo esatto, destinatario, canale) e non lo manda.",
  "6. Il lavoro pesante si fa solo sui negozi veri: per un negozio di prova o non confermato, solo bozze neutre.",
  "7. Il padrone chiude con «PRESO: @nome · t-… entro AAAA-MM-GG · perché» o «CHIUSO: @nome · t-… · com'è finita» e, se vede altro da fare, «TROVATO: …». " +
    "Un TROVATO scritto qui non sveglia nessuno: resta nella casella, per il giro e per Nicola. Lo stesso vale per una riga scritta adesso nel registro dei lavori trovati o una PASSO-A nella Sala: per questo un lavoro nuovo va solo nella riga TROVATO.",
  "8. Chiudi ogni giro. Scrivi le risposte nel file /tmp/esiti-N.json con lo strumento Write, mai con un comando della shell: sono testi liberi dei senior. La forma è [{\"senior\": \"...\", \"esito\": \"...\"}]. Poi lancia node cervello/notizia.mjs chiudi --piano /tmp/piano-N.json --esiti /tmp/esiti-N.json. Senza la risposta del padrone il giro non si chiude; per un altro senior che non ha risposto aggiungi --mancati \"nome:perché\". Il registro dei giri va nella PR, con il resto del lavoro.",
  "9. Il tempo è poco: la risposta deve partire entro 25 minuti dall'inizio. Se al minuto 18 manca ancora la risposta di un padrone, non chiudere e non buttare niente. Lancia node cervello/notizia.mjs sospendi --piano /tmp/piano-N.json --esiti /tmp/esiti-N.json: mette il giro da parte col nome della sua notizia e non ne sovrascrive mai un altro. Metti nella PR i file che ha scritto, scrivi chi manca e consegna quello che c'è.",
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
      righe.push(`  ${RIGA_EVENTO} ${JSON.stringify(eventoDelLavoro(k))}`);
    }
    return righe.join("\n");
  });
  return [
    `La sveglia dei senior ha svegliato ${nomi}: c'è un lavoro vero che si può fare adesso. ` +
      "L'ha voluta Nicola il 10/12/2026: i senior non restano accesi ad aspettare, si svegliano solo quando un segnale vero è scattato. " +
      "Dall'11/12 ogni lavoro è anche una notizia: oltre al padrone, si svegliano i senior che c'entrano.",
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
// ⑦ IL SITO CAMBIATO (ingresso unico, 11/12/2026)
// ─────────────────────────────────────────────────────────────────────────────

export type CommitSito = { sha: string; titolo: string; quando: string };

/** Quanto indietro si guarda la prima volta, o quando la sveglia di ieri è fuori dalle 24 ore della coda. */
export const ORE_SITO = 48;

/** Il giorno di Piacenza (AAAA-MM-GG) di un istante. */
export function giornoRoma(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/**
 * Il segnale «sito-cambiato» per release-manager: i cambi entrati nel ramo main del sito dall'ultima sveglia del sito (o
 * dalle ultime 48 ore). Uno al giorno: la firma è il giorno di Piacenza, e la stessa chiave non risveglia per 24 ore.
 * Nessun cambio nuovo, nessun segnale. Solo il repository del sito: le unioni di ad-mycity scritte dalla macchina stessa
 * farebbero un giro che si ricarica da solo (scorciatoia 49).
 */
export function segnaleDelSito(commit: readonly CommitSito[] | null, passate: readonly SvegliaPassata[], adesso: Date): Segnale | null {
  if (!commit?.length) return null;
  const ora = adesso.getTime();
  const delSito = passate.filter((p) => p.chiavi.some((k) => k.startsWith(`${radiceSegnale("sito-cambiato")}:`)) && Number.isFinite(p.ms));
  const da = delSito.length ? Math.max(...delSito.map((p) => p.ms)) : ora - ORE_SITO * 3_600_000;
  const visti = new Set<string>();
  const nuovi = commit.filter((c) => {
    const t = Date.parse(c.quando);
    if (!Number.isFinite(t) || t <= da || t > ora + 5 * 60_000 || visti.has(c.sha)) return false;
    visti.add(c.sha);
    return true;
  });
  if (!nuovi.length) return null;
  const n = nuovi.length;
  // Solo la prima riga del messaggio: il corpo di un commit può essere lungo, e resta un dato.
  const titoli = nuovi.map((c) => pulisci(String(c.titolo ?? "").split("\n", 1)[0], 90)).filter(Boolean);
  return {
    id: "sito-cambiato",
    colore: "giallo",
    firma: giornoRoma(adesso),
    titolo: `Nel sito vero ${n === 1 ? "è entrato un cambio" : `sono entrati ${n} cambi`} dall'ultima volta`,
    cosa_fare: pulisci(`Scrivi le note di versione e controlla che si possa tornare indietro. I cambi: ${titoli.join("; ")}`, MAX_COSA_FARE),
  };
}
