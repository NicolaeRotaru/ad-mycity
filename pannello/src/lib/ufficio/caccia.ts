import { leggiSala, normalizzaChi, type RigaSala } from "./stato";

/**
 * LA CACCIA AL LAVORO (Nicola, 9/12/2026: «rendi i senior più intelligenti, che si trovano da soli i lavori da fare,
 * e crea una casella nella pagina dell'ufficio con tutti i lavori che hanno trovato»).
 *
 * Un senior che aspetta un ordine lavora solo quando qualcuno se ne ricorda. Qui il lavoro lo trovano loro, da
 * quattro fonti, tutte già vere:
 *   ① il registro dei lavori trovati (`90-Memoria-AI/LAVORI-TROVATI.md`): un senior che lavora in una sessione col
 *      repository ci scrive quello che ha visto da fare, con `node cervello/lavori-trovati.mjs trova …`;
 *   ② le risposte dei compiti dell'ufficio: la Carta del Dipendente chiede a ogni senior di chiudere con una riga
 *      «TROVATO: …» per ogni lavoro che ha visto. I compiti li esegue l'AD passando da n8n, che non scrive nel
 *      repository: la riga nella risposta è la strada che arriva comunque fin qui;
 *   ③ i passaggi caduti nel vuoto: un collega ti ha passato un lavoro nel registro della squadra (PASSO-A, RIVEDI) e
 *      da quel giorno tu non hai scritto niente. Era il buco misurato da cervello/turno-senior.mjs: 6 passaggi su 7
 *      caduti nel vuoto;
 *   ④ i dati veri del marketplace: negozi fermi, negozi senza il primo ordine, ordini in calo, recensioni basse,
 *      prodotti a scorta zero. Ognuno ha il suo senior, preso dalla tabella delle sentinelle (cervello/sentinelle.md).
 *
 * Guardare non costa token: è una funzione pura sui dati. Il modello parte solo quando Nicola affida il lavoro.
 * Nessun lavoro si inventa: ogni voce porta il suo perché, con il numero e la fonte. Una fonte che non si legge
 * resta «non letta», non diventa «niente da fare».
 *
 * Funzione pura, senza import del Pannello: la prova `lib/ufficio-caccia.test.mts` la esegue con `node --test`, e
 * `cervello/lavori-trovati.mjs` la usa uguale da riga di comando.
 */

export type Colore = "rosso" | "giallo" | "verde";
/** Da dove viene il lavoro: scritto dal senior, dalla risposta di un suo compito, da un passaggio, dai dati. */
export type FonteTrovato = "senior" | "compito" | "passaggio" | "marketplace";
/**
 * nuovo = nessuno l'ha ancora preso · preso = il senior l'ha preso e ha promesso una data · affidato = c'è un compito
 * aperto · fatto = il compito è finito · chiuso = chiuso nel registro.
 */
export type StatoTrovato = "nuovo" | "preso" | "affidato" | "fatto" | "chiuso";

/**
 * La parola data: chi ha preso il lavoro, entro che giorno, quante volte ha spostato la data e di quanti giorni
 * è in ritardo (per un lavoro finito: di quanti giorni è arrivato dopo la data; 0 = in tempo). `saltate`: quante date
 * erano già passate quando sono state spostate. Una data nuova non cancella quella mancata (collaudo del 9/12).
 */
export type Promessa = { entro: string; chi: string; quando: string; motivo: string | null; spostata: number; saltate: number; ritardo: number };

export type LavoroTrovato = {
  /** Stabile: lo stesso lavoro trovato due volte ha lo stesso segno, e non si doppia. */
  id: string;
  /** Chi lo deve fare: un senior della squadra, o l'AD. */
  senior: string;
  /** Chi l'ha trovato, quando non è il senior stesso: il collega che l'ha passato, o «i dati del marketplace». */
  da: string | null;
  titolo: string;
  /** La prova: cosa ha visto, con un numero e la sua fonte. */
  perche: string;
  /**
   * Cosa guadagna MyCity, o il negozio, se il lavoro si fa: la parte «Cosa cambia: …» della riga TROVATO (Nicola,
   * 10/12/2026: «migliora il modo in cui si spiegano le caselle dei lavori trovati»). Vuota se il senior non l'ha
   * scritta: la casella allora non la inventa.
   */
  cambia: string;
  colore: Colore;
  fonte: FonteTrovato;
  /** Quando è stato trovato (ISO). */
  quando: string;
  stato: StatoTrovato;
  /** Il testo pronto da affidare al senior: porta il segno, così si ritrova quale compito l'ha preso. */
  compito: string;
  /** Come è finito, quando è chiuso o fatto. */
  esito: string | null;
  /** La data promessa da chi l'ha preso, se l'ha presa. */
  promessa: Promessa | null;
  /**
   * L'ultima riga PRESO di un compito che non vale (data che non si legge, già passata, oltre 60 giorni, spostata senza
   * dire perché). Il lavoro resta preso: chi l'ha scritta l'ha preso davvero. Si mostra, così la data si riscrive.
   */
  promessaNonValida: PromessaNonValida | null;
  /**
   * Per un lavoro nato da una riga TROVATO nella risposta di un compito (fonte «compito»): quale compito, e la prima riga
   * della sua richiesta, che dice chi l'ha dato. La sveglia dei senior la guarda: un lavoro trovato nella risposta di una
   * sveglia non sveglia nessuno, altrimenti la sveglia si ricaricherebbe da sola (collaudo del 10/12/2026, G1).
   * Assente per le altre fonti.
   */
  origine?: { compito: string; primaRiga: string } | null;
  /**
   * Per un lavoro del registro dei lavori trovati o della Sala (fonte «senior» e «passaggio»): i compiti dell'ufficio che
   * erano in corso quando la riga è stata scritta, con la loro prima riga. La sveglia dei senior la guarda: un lavoro
   * scritto durante una sveglia, da chi è stato svegliato o da un collega svegliato dal giro della notizia, non sveglia
   * nessuno (ricollaudo del 10/12/2026, AR-1443 e AR-1444). Assente per le altre fonti, o se nessun compito era in corso.
   */
  durante?: { compito: string; primaRiga: string }[];
  /**
   * Il lavoro detto in parole semplici (Nicola, 11/12/2026: «parla una lingua diversa dalla mia, … che sia più
   * semplice per capire»): il problema come lo si direbbe a voce, perché conta, cosa si propone. Lo scrive il senior in
   * fondo alla riga («In parole semplici: …») o l'AD nel file delle frasi semplici. Assente: la casella mostra la riga
   * del senior com'è.
   */
  semplice?: Semplice | null;
};

/** Il lavoro detto come a voce: il titolo è il problema, `spiega` cosa si è visto e perché conta, `propone` cosa fare. */
export type Semplice = { titolo: string; spiega: string; propone: string };

export type PromessaNonValida = { chi: string; quando: string; perche: string };

/** Un compito dell'ufficio, ridotto a quello che serve qui (vedi CompitoUfficio in ./compito). */
/** `creato`: quando è partito. Le righe PRESO e CHIUSO della risposta si datano da lì: `aggiornato` può cambiare dopo. */
export type CompitoMinimo = { id: string; creato?: string; aggiornato: string; stato: string; chi: string; squadra: boolean; testo: string; esito: string | null; risposta: string | null };

/** Un negozio come lo racconta getHealthNegozi (lib/marketplace-db). */
export type NegozioSalute = {
  nome: string;
  stato: "verde" | "giallo" | "rosso";
  motivo: string;
  ultimo_ordine_giorni: number | null;
  ordini_30g: number;
  trend_pct: number;
  recensione_media: number;
};
/** scorteTotale: quanti prodotti sono a zero in tutto (il catalogo ne elenca solo i primi 15). */
export type Marketplace = { negozi: NegozioSalute[] | null; scorteZero: { nome: string }[] | null; scorteTotale?: number | null };

export type Fonti = { registro: boolean | null; sala: boolean | null; compiti: boolean | null; marketplace: boolean | null };

export type Caccia = {
  ora: string;
  lavori: LavoroTrovato[];
  /** true = letta · false = guardata e assente · null = non letta (non si può dire che non ci sia niente). */
  fonti: Fonti;
  conteggi: { nuovi: number; presi: number; inRitardo: number; affidati: number; fatti: number; chiusi: number; perColore: Record<Colore, number> };
};

const ORA = 3_600_000;
const GIORNO = 24 * ORA;
/** Un passaggio più vecchio di 34 giorni (serie di Fibonacci: 13-21-34) non è più un lavoro trovato: è storia. */
export const GIORNI_PASSAGGIO = 34;
/** Il segno di un lavoro trovato: «t-» e sei cifre esadecimali. */
export const RE_SEGNO = /\bt-[0-9a-f]{6}\b/;
/** Le parole che chiudono un compito con un lavoro trovato: «(lavoro trovato t-1a2b3c)». */
export const MARCA_COMPITO = "lavoro trovato";
export const COLORI: Colore[] = ["rosso", "giallo", "verde"];
const PESO_COLORE: Record<Colore, number> = { rosso: 0, giallo: 1, verde: 2 };
const PESO_STATO: Record<StatoTrovato, number> = { nuovo: 0, preso: 1, affidato: 2, fatto: 3, chiuso: 4 };
/** Una promessa oltre due mesi non è una promessa: il lavoro va spezzato in pezzi più piccoli. */
export const GIORNI_PROMESSA_MAX = 60;

/** Il giorno di Piacenza (AAAA-MM-GG) di un istante. */
export function giornoRoma(ms: number): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}`;
}

/** Quanti giorni da `a` a `b` (AAAA-MM-GG): negativo se b viene prima. NaN se una delle due non è una data. */
export function giorniTra(a: string, b: string): number {
  const ms = (g: string) => (/^\d{4}-\d{2}-\d{2}$/.test(g) ? Date.UTC(+g.slice(0, 4), +g.slice(5, 7) - 1, +g.slice(8, 10)) : NaN);
  return Math.round((ms(b) - ms(a)) / GIORNO);
}

/** «2026-12-12» → «12/12». */
export function giornoCorto(g: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(g) ? `${+g.slice(8, 10)}/${+g.slice(5, 7)}` : g;
}

/** FNV-1a a 32 bit: lo stesso testo dà sempre lo stesso segno, qui e nel programma da riga di comando. */
export function segnoDi(...parti: string[]): string {
  let h = 0x811c9dc5;
  const s = parti.map((p) => normalizza(p)).join("|");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `t-${h.toString(16).padStart(8, "0").slice(0, 6)}`;
}

function normalizza(s: string): string {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Una riga pulita: niente a capo, niente «·» (colonne false), niente commenti HTML, niente caratteri invisibili. */
export function pulisci(s: string, max: number): string {
  let t = String(s ?? "")
    .replace(/[​-‏‪-‮⁠-⁩﻿]/g, "")
    .replace(/<!--|-->/g, "")
    .replace(/\s+/g, " ")
    .replace(/·/g, "-")
    .trim();
  const lettere = Array.from(t);
  if (lettere.length > max) {
    // Il taglio cade fra due parole, se ce n'è una vicina: «…che i rider chied…» non si legge (collaudo del 10/12).
    let corto = lettere.slice(0, max - 1).join("");
    const spazio = corto.lastIndexOf(" ");
    if (lettere[max - 1] !== " " && spazio > 0 && spazio >= corto.length - 30) corto = corto.slice(0, spazio);
    t = corto.replace(/[\s,;:—–-]+$/u, "") + "…";
  }
  return t;
}

/** «verde», «🟡», «Giallo» → il colore; altrimenti null. */
export function leggiColore(s: string): Colore | null {
  const t = String(s ?? "").trim().toLowerCase();
  if (/^(🔴|rosso)$/.test(t)) return "rosso";
  if (/^(🟡|giallo)$/.test(t)) return "giallo";
  if (/^(🟢|verde)$/.test(t)) return "verde";
  return null;
}

/** «Titolo — perché» (o «Titolo -- perché»): il titolo prima del trattino lungo, il perché dopo. */
function divide(testo: string): { titolo: string; perche: string } {
  const m = testo.match(/^(.*?)\s+(?:—|–|--)\s+(.*)$/);
  return m ? { titolo: m[1].trim(), perche: m[2].trim() } : { titolo: testo.trim(), perche: "" };
}

/** Le parole che aprono la parte «cosa guadagna MyCity» di una riga TROVATO. */
export const PAROLA_CAMBIA = "Cosa cambia:";
/**
 * Dove si spezzano: «… (fonte). Cosa cambia: …». Con un punto, un punto e virgola o un trattino davanti si legge anche
 * in minuscolo; senza segni davanti solo con la C maiuscola. Così «non so cosa cambia: forse niente», dentro una frase,
 * resta frase (collaudo del 10/12: veniva tagliata in due).
 */
const RE_CAMBIA_DOPO_SEGNO = /(?:^|\s*[.;,·]\s*|\s+[-—–]\s+)cosa\s+cambia\s*:\s*/iu;
const RE_CAMBIA_MAIUSCOLA = /\s+Cosa\s+cambia\s*:\s*/u;
function trovaCambia(t: string): RegExpExecArray | null {
  const a = RE_CAMBIA_DOPO_SEGNO.exec(t);
  const b = RE_CAMBIA_MAIUSCOLA.exec(t);
  if (!a || !b) return a ?? b;
  return a.index <= b.index ? a : b;
}
/** Il tetto della parte «Cosa cambia»: due frasi corte. */
export const MAX_CAMBIA = 200;

/**
 * Il perché scritto dal senior, diviso fra la prova e «Cosa cambia: …». La prova è quello che ha visto; cosa cambia è
 * quello che si guadagna facendolo. Una riga senza la parte «Cosa cambia» dà `cambia` vuoto: è la forma di prima del
 * 10/12, e resta valida.
 */
export function separaCambia(testo: string): { perche: string; cambia: string } {
  const t = String(testo ?? "");
  const m = trovaCambia(t);
  if (!m) return { perche: t.trim(), cambia: "" };
  const perche = t.slice(0, m.index).replace(/[\s,;·-]+$/u, "").trim();
  // «Cosa cambia» scritto due volte («… Cosa cambia: Cosa cambia: …»): resta una volta sola.
  const resto = t.slice(m.index + m[0].length);
  const m2 = trovaCambia(resto);
  const cambia = (m2 ? `${resto.slice(0, m2.index)} ${resto.slice(m2.index + m2[0].length)}` : resto).replace(/\s+/g, " ").trim();
  return { perche, cambia };
}

/** Le parole che aprono il lavoro detto in parole semplici, in fondo alla riga TROVATO; e quelle della proposta. */
export const PAROLA_SEMPLICE = "In parole semplici:";
export const PAROLA_PROPONGO = "Propongo:";
// Come per «Cosa cambia»: dopo un segno anche in minuscolo, senza segni solo con la I maiuscola. «detto in parole
// semplici: …» dentro la prova resta prova.
const RE_SEMPLICE_DOPO_SEGNO = /(?:^|\s*[.;,·]\s*|\s+[-—–]\s+)in\s+parole\s+semplici\s*:\s*/iu;
const RE_SEMPLICE_MAIUSCOLA = /\s+In\s+parole\s+semplici\s*:\s*/u;
const RE_PROPONGO = /(?:^|\s*[.;,·]?\s+)propongo\s*:\s*/iu;
/** I tetti del lavoro in parole semplici: un titolo da dire a voce, due frasi corte, una proposta. */
export const MAX_SEMPLICE = { titolo: 90, spiega: 300, propone: 160 } as const;
const maiuscolaIniziale = (t: string) => (t ? t.charAt(0).toLocaleUpperCase("it") + t.slice(1) : t);

/**
 * I tre pezzi del lavoro in parole semplici, già puliti; null se non reggono. Il titolo deve dire il problema (almeno 8
 * lettere) e la spiegazione dire qualcosa (almeno 12): un «ok» non è una spiegazione. La proposta può mancare. Un pezzo
 * che è ancora il segnaposto della Carta («<…>») non vale.
 */
export function semplicePulito(titolo: unknown, spiega: unknown, propone: unknown): Semplice | null {
  const s: Semplice = {
    titolo: pulisci(String(titolo ?? ""), MAX_SEMPLICE.titolo).replace(/[.;:,\s]+$/u, ""),
    spiega: pulisci(String(spiega ?? ""), MAX_SEMPLICE.spiega),
    propone: maiuscolaIniziale(pulisci(String(propone ?? ""), MAX_SEMPLICE.propone)),
  };
  if (Array.from(s.titolo).length < 8 || Array.from(s.spiega).length < 12) return null;
  if ([s.titolo, s.spiega, s.propone].some((x) => /<[^<>]{2,60}>/u.test(x))) return null;
  return { ...s, titolo: maiuscolaIniziale(s.titolo) };
}

/**
 * Stacca dalla fine della riga «In parole semplici: <il problema>. <perché conta>. Propongo: <cosa fare>». La prima frase è
 * il titolo, il resto fino a «Propongo:» la spiegazione. `resto` è la riga senza quel pezzo, da dividere come sempre;
 * senza il pezzo, o con un pezzo che non regge, `semplice` è null e la riga resta com'era (prima del pezzo).
 */
export function staccaSemplice(testo: string): { resto: string; semplice: Semplice | null } {
  const t = String(testo ?? "");
  const a = RE_SEMPLICE_DOPO_SEGNO.exec(t);
  const b = RE_SEMPLICE_MAIUSCOLA.exec(t);
  const m = a && b ? (a.index <= b.index ? a : b) : a ?? b;
  if (!m) return { resto: t.trim(), semplice: null };
  // Il punto che chiude la prova resta: «… notturna. In parole semplici: …» rilegge «… notturna.», come senza il pezzo.
  const inizio = m.index + m[0].search(/in\s+parole/iu);
  const resto = t.slice(0, inizio).replace(/[\s,;·—–-]+$/u, "").trim();
  const dopo = t.slice(m.index + m[0].length).replace(/\s+/g, " ").trim();
  const p = RE_PROPONGO.exec(dopo);
  const detto = (p ? dopo.slice(0, p.index + p[0].search(/propongo/iu)) : dopo).replace(/[\s,;·—–-]+$/u, "").trim();
  const propone = p ? dopo.slice(p.index + p[0].length).trim() : "";
  // La prima frase finisce al primo punto (o ! ?) seguito da uno spazio e da una maiuscola o una cifra.
  const f = /[.!?](?=\s+[\p{Lu}\d«"“])/u.exec(detto);
  const titolo = f ? detto.slice(0, f.index) : detto;
  const spiega = f ? detto.slice(f.index + 1).trim() : "";
  return { resto, semplice: semplicePulito(titolo, spiega, propone) };
}

/** Il pezzo da scrivere in fondo alla riga TROVATO, nella forma che `staccaSemplice` rilegge. */
export function testoSemplice(s: Semplice): string {
  const spiega = s.spiega.replace(/\s+$/u, "");
  const punto = /[.!?…]$/u.test(spiega) ? "" : ".";
  return `${PAROLA_SEMPLICE} ${s.titolo}. ${spiega}${punto}${s.propone ? ` ${PAROLA_PROPONGO} ${s.propone}` : ""}`;
}

/**
 * Le frasi semplici scritte a parte, nel file della memoria (lavori-trovati-semplici.json): un elenco di
 * `{ id, titolo, spiega, propone }`. Quello che non regge si salta senza far cadere il resto. Lo stesso id due volte:
 * vale l'ultima, che è la più recente in fondo al file.
 */
export function leggiSemplici(dati: unknown): Map<string, Semplice> {
  const fuori = new Map<string, Semplice>();
  const voci = Array.isArray(dati) ? dati : dati && typeof dati === "object" && Array.isArray((dati as { voci?: unknown }).voci) ? (dati as { voci: unknown[] }).voci : [];
  for (const v of voci) {
    if (!v || typeof v !== "object") continue;
    const o = v as Record<string, unknown>;
    const id = String(o.id ?? "");
    if (!/^t-[0-9a-f]{6}$/.test(id)) continue;
    const s = semplicePulito(o.titolo, o.spiega, o.propone);
    if (s) fuori.set(id, s);
  }
  return fuori;
}

/** Il testo del file, letto come JSON. Un file che manca o non si legge non ferma la casella: niente frasi semplici. */
export function sempliciDaTesto(testo: string | null): Map<string, Semplice> {
  if (!testo) return new Map();
  try {
    return leggiSemplici(JSON.parse(testo));
  } catch {
    return new Map();
  }
}

/** Attacca le frasi semplici del file ai lavori: il file vince sulla riga, perché l'ha riletto qualcuno dopo. */
export function applicaSemplici<T extends { id: string; semplice?: Semplice | null }>(lavori: T[], voci: Map<string, Semplice>): T[] {
  if (!voci.size) return lavori;
  return lavori.map((l) => (voci.has(l.id) ? { ...l, semplice: voci.get(l.id)! } : l));
}

function giorno(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso.slice(0, 10);
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "numeric" }).formatToParts(new Date(t)).map((x) => [x.type, x.value]),
  );
  return `${p.day}/${p.month}`;
}

/** Cosa vuol dire il colore per chi fa il lavoro: la regola d'oro, detta al senior. */
const REGOLA_DEL_COLORE: Record<Colore, string> = {
  verde: "cioè si può disfare e tocca poco: fallo e scrivi com'è andata",
  giallo: "cioè un impatto medio: fallo e dillo subito nella risposta",
  rosso: "cioè tocca soldi, clienti veri o la legge: preparalo completo e accodalo per la firma di Nicola, senza far partire niente",
};

/** Il testo pronto da affidare: il segno, cosa, perché. Il resto (colori, consulto) lo aggiunge preparaCompito. */
export function compitoPer(l: Pick<LavoroTrovato, "id" | "titolo" | "perche" | "da" | "fonte" | "senior"> & { cambia?: string; colore?: Colore }): string {
  const chi =
    l.fonte === "marketplace"
      ? "dai dati del marketplace"
      : l.fonte === "passaggio" && l.da
        ? `da un passaggio di ${l.da}`
        : l.senior === "AD"
          ? "dall'AD"
          : "da te";
  // Il segno sta IN TESTA: il lettore della coda (leggiCompito) taglia il testo a 280 lettere, e un segno in fondo
  // spariva proprio nei lavori lunghi. Collaudo del 9/12: «Affidalo» restava acceso e si affidava due volte.
  // Il titolo sta sulla riga dopo, come in `rispostaPer`: sulla riga del segno, un titolo con «preso … entro» ricopiato
  // dal senior nella risposta diventava una promessa, e il lavoro fatto restava «preso» (sessione «Rispondi», 9/12).
  return (
    `(${MARCA_COMPITO} ${l.id}) Lavoro trovato ${chi}.` +
    `\nIl lavoro: ${l.titolo}.` +
    (l.perche ? `\nPerché: ${l.perche}` : "") +
    (l.cambia ? `\nCosa cambia se lo fai: ${l.cambia}` : "") +
    // Il colore viaggia col compito: la casella dice a Nicola cosa farà il senior per quel colore (collaudo del 10/12).
    (l.colore ? `\nColore: ${l.colore}, ${REGOLA_DEL_COLORE[l.colore]}.` : "") +
    `\nFallo come dice il tuo mansionario. Prima ricontrolla che il motivo sia ancora vero: se non lo è più, dillo e fermati.`
  );
}

/** Quanto può scrivere Nicola nella risposta a un lavoro trovato, in unità come le conta la casella (`maxLength`). */
export const MAX_RISPOSTA = 2500;
/** Sotto queste lettere la risposta non dice niente: il tasto «Manda» resta spento. */
export const MIN_RISPOSTA = 3;
/** Il tetto della porta dei compiti (`MAX_TESTO` di ./compito, che la prova confronta): la risposta non lo passa mai. */
export const TETTO_COMPITO = 4000;
/** La parola davanti a ogni riga di Nicola: una riga che comincia così non è mai una riga TROVATO, PRESO o CHIUSO. */
const DICE = "Nicola dice: ";
/** La riga di Nicola citata, anche ricopiata con un simbolo davanti («> Nicola dice: …»). */
const RE_RIGA_DI_NICOLA = /^[^\p{L}\p{N}\n]*Nicola dice:/iu;

/**
 * Il testo di Nicola com'è davvero: a capo uniformi, senza caratteri invisibili, tagliato a MAX_RISPOSTA unità senza
 * spezzare un'emoji. Il «joiner» resta: tiene insieme le emoji composte («👩‍💻»). La stessa pulizia la usano le
 * guardie della casella, così il tasto non si accende su tre caratteri invisibili (collaudo del 9/12).
 */
export function pulisciRisposta(testo: string): string {
  let t = String(testo ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u200B\u200C\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
    .trim();
  if (t.length > MAX_RISPOSTA) {
    t = t.slice(0, MAX_RISPOSTA);
    if (/[\uD800-\uDBFF]$/.test(t)) t = t.slice(0, -1);
  }
  return t;
}

/** true se la risposta non dice niente: vuota, troppo corta, o fatta solo di spazi e caratteri invisibili. */
export function rispostaVuota(testo: string): boolean {
  return pulisciRisposta(testo).replace(/\u200D/g, "").trim().length < MIN_RISPOSTA;
}

/**
 * La risposta di Nicola a un lavoro trovato (il tasto «Rispondi» della casella, Nicola 9/12/2026: «voglio poter
 * rispondere, riprendendo in automatico l'argomento come base di partenza, siccome ciò che mi chiede è sbagliato»).
 * Nicola scrive solo la sua parte; il titolo e il motivo del lavoro li attacca questa funzione. Porta il segno in
 * testa come `compitoPer`: così la casella passa ad «affidato» e le righe PRESO e CHIUSO della risposta valgono.
 * Il segno sta da solo sulla prima riga e ogni riga di Nicola comincia con «Nicola dice:». Così un senior che ricopia
 * il compito nella risposta non fa nascere un lavoro fantasma da un «Trovato: …» di Nicola, né lo chiude con un suo
 * «CHIUSO: …» (collaudo del 9/12).
 */
export function rispostaPer(l: Pick<LavoroTrovato, "id" | "titolo" | "perche"> & { cambia?: string }, testo: string): string {
  const righe = pulisciRisposta(testo).split("\n");
  let blocco = righe.map((r) => (r.trim() ? DICE + r : "")).join("\n");
  // Tante righe corte gonfierebbero il compito oltre il tetto: allora diventano una riga sola, divise da « / »; e se
  // anche così è troppo (centinaia di righe di una lettera), divise da uno spazio, che non allunga niente.
  const piene = righe.filter((r) => r.trim());
  if (blocco.length > MAX_RISPOSTA + 400) blocco = DICE + piene.join(" / ");
  if (blocco.length > MAX_RISPOSTA + 400) blocco = DICE + piene.join(" ");
  const componi = (titolo: string, perche: string, cambia: string) =>
    `(${MARCA_COMPITO} ${l.id}) Nicola risponde a un lavoro che hai trovato.` +
    `\nIl lavoro: ${titolo}.` +
    (perche ? `\nIl motivo che avevi scritto: ${perche}` : "") +
    (cambia ? `\nCosa cambiava, secondo te: ${cambia}` : "") +
    `\nLa risposta di Nicola:\n${blocco}` +
    `\nRiparti da qui. Quello che dice Nicola corregge il lavoro trovato e vale più di quello che avevi scritto: rifallo come lo chiede lui, ` +
    `come dice il tuo mansionario. Se dopo la sua risposta il lavoro non va più fatto, chiudilo con la riga «CHIUSO: t-xxxxxx · com'è finita», ` +
    // Il segno vero non si ricopia nell'esempio: una risposta che ripete il compito chiuderebbe il lavoro da sola.
    `col segno scritto qui in testa al posto di t-xxxxxx.`;
  // I tetti sono quelli del registro (140 e 320). Se il compito passasse comunque il tetto, cede prima il motivo.
  const pieno = componi(pulisci(l.titolo, 140), pulisci(l.perche, 320), pulisci(l.cambia ?? "", MAX_CAMBIA));
  return pieno.length <= TETTO_COMPITO ? pieno : componi(pulisci(l.titolo, 140), "", "");
}

/**
 * Il compito che fa cercare lavoro a un senior (il tasto «Trova lavoro da solo» del suo profilo). Non esegue
 * niente: guarda, e risponde con una riga TROVATO per ogni lavoro. Le righe arrivano nella casella dell'ufficio.
 */
/**
 * Come si chiede ai senior la frase semplice (Nicola, 11/12/2026: «che sia più semplice per capire»). La usano la caccia,
 * il turno e le regole di ogni compito dell'ufficio (lib/ufficio/compito): una frase sola, così dicono tutti la stessa cosa.
 */
export const SEMPLICE_PER_I_SENIOR =
  `In fondo alla stessa riga scrivi «In parole semplici:» e racconta il lavoro come lo diresti a voce a chi non sa di informatica: ` +
  `una frase col problema, una col perché conta (per i negozi, i clienti, gli incassi o la legge), poi «Propongo:» e cosa fare. ` +
  `Lì niente sigle, nomi di file, parole inglesi o tecniche: «l'archivio del sito», non «la tabella»; «la legge sulla privacy», non «il GDPR». ` +
  `Solo numeri che hai già scritto nella prova.`;

export function compitoCaccia(senior: string): string {
  return CACCIA + (senior && senior !== "AD" ? "" : " Se sei l'AD, metti davanti al titolo il senior che lo deve fare: «TROVATO: @seo · verde · …».");
}

/** Il testo della caccia per un senior, senza la riga per l'AD: lo usa anche il turno dei senior (lib/ufficio/turno). */
export const CACCIA =
  `Caccia al lavoro: guarda il tuo campo e trova da solo fino a 3 lavori che nessuno ti ha chiesto e che fanno crescere MyCity. ` +
  `Parti dal numero che possiedi in OKR-Squadra, dalle tue sentinelle, dal registro della squadra e dai dati veri. ` +
  `Non eseguirli: per ognuno scrivi una riga sola, così: «TROVATO: giallo · Chiama il fornaio per confermare l'ordine — l'ordine di sabato è fermo da 3 giorni (database del sito, letto il 9/12). Cosa cambia: il fornaio incassa e il cliente riceve la spesa. In parole semplici: Un ordine del fornaio è fermo da 3 giorni. Il cliente aspetta la spesa e il fornaio non incassa. Propongo: chiamare il fornaio per farlo confermare.» ` +
  `Il colore è quello dei tre colori. Il titolo dice cosa fare, attacca con un verbo e sta sotto le 15 parole, senza sigle né percorsi. ` +
  `Dopo il trattino la prova: quello che hai visto, con un numero vero, e la fonte tra parentesi; percorsi dei file e codici solo lì dentro. ` +
  `Dopo «Cosa cambia:» quello che guadagna MyCity o il negozio se si fa, in parole semplici. ` +
  `${SEMPLICE_PER_I_SENIOR} ` +
  `Se non trovi niente che valga, scrivi «TROVATO: niente» e perché.`;

// ─────────────────────────────────────────────────────────────────────────────
// ① IL REGISTRO DEI LAVORI TROVATI — scritto dai senior
// ─────────────────────────────────────────────────────────────────────────────

export const TIPO_TROVATO = "TROVATO";
export const TIPO_CHIUSO = "CHIUSO";
export const TIPO_PRESO = "PRESO";

/** La riga che il programma aggiunge in fondo al registro. Lancia un errore che dice cosa non va. */
export function rigaTrovato(i: { senior: string; titolo: string; perche: string; cambia?: string; semplice?: string; colore: string; quando: string; roster: Set<string> }): { riga: string; id: string } {
  const chi = String(i.senior ?? "").replace(/^@/, "").trim();
  if (chi !== "AD" && !i.roster.has(chi)) throw new Error(`«${chi}» non è nella squadra (.claude/agents): un dipendente inventato non trova lavori`);
  const colore = leggiColore(i.colore);
  if (!colore) throw new Error(`colore «${i.colore}» non valido: usa verde, giallo o rosso`);
  const titolo = pulisci(i.titolo, 140);
  if (Array.from(titolo).length < 8) throw new Error("il titolo è troppo corto: dì cosa va fatto, con un verbo («Chiama il fornaio per…»)");
  if (/\bAR-\d+|`|\b[\w.-]+\/[\w./-]*\.(?:md|mjs|js|cjs|ts|tsx|json|sh|sql|yml|yaml)\b|(?:^|\s)\/[\w-]+\/|https?:\/\//.test(titolo))
    throw new Error("il titolo si legge a voce: niente sigle AR-, percorsi o codice. Mettili nel perché");
  // «Cosa cambia» può arrivare a parte (--cambia) o già dentro il perché: si legge in tutti e due i modi, e si scrive uno.
  // Le parole semplici possono arrivare a parte (--semplice) o in fondo al perché o a «cosa cambia»: si scrivono una volta.
  const dalPerche = staccaSemplice(String(i.perche ?? ""));
  const dalCambia = staccaSemplice(String(i.cambia ?? ""));
  const aParteSemplice = String(i.semplice ?? "").trim();
  const semplice = aParteSemplice ? staccaSemplice(RE_SEMPLICE_DOPO_SEGNO.test(aParteSemplice) ? aParteSemplice : `${PAROLA_SEMPLICE} ${aParteSemplice}`).semplice : dalPerche.semplice ?? dalCambia.semplice;
  if (aParteSemplice && !semplice)
    throw new Error("le parole semplici non reggono: scrivi il problema in una frase, poi perché conta, poi «Propongo: …» («Un ordine è fermo da 3 giorni. Il cliente aspetta. Propongo: chiamare il fornaio.»)");
  const diviso = separaCambia(dalPerche.resto);
  const perche = pulisci(diviso.perche, 320);
  if (Array.from(perche).length < 12) throw new Error("manca il perché: un lavoro trovato senza prova (un numero, una fonte) non è un lavoro trovato");
  // --cambia "Cosa cambia: …" (come lo mostra la Carta) vale quanto --cambia "…": il prefisso non lo svuota (collaudo del 10/12).
  const aParte = separaCambia(dalCambia.resto);
  const cambia = pulisci(aParte.perche || aParte.cambia || diviso.cambia, MAX_CAMBIA);
  const id = segnoDi(chi, titolo);
  const conCambia = cambia ? `${perche.replace(/[.;,\s]+$/u, "")}. ${PAROLA_CAMBIA} ${cambia}` : perche;
  const coda = semplice ? `${conCambia.replace(/[.;,\s]+$/u, "")}. ${testoSemplice(semplice)}` : conCambia;
  return { riga: `- ${i.quando} · @${chi} · ${TIPO_TROVATO} · ${colore} · ${titolo} — ${coda} · ${id}`, id };
}

/** La riga che chiude un lavoro trovato: fatto, o archiviato con il motivo. Niente si cancella. */
export function rigaChiuso(i: { senior: string; id: string; esito: string; quando: string }): string {
  if (!RE_SEGNO.test(i.id) || i.id.length !== 8) throw new Error(`«${i.id}» non è il segno di un lavoro trovato (t- e sei cifre)`);
  const esito = pulisci(i.esito, 200);
  if (Array.from(esito).length < 3) throw new Error("dì come è finita: fatto, oppure perché non va più fatto");
  const chi = String(i.senior ?? "AD").replace(/^@/, "").trim() || "AD";
  return `- ${i.quando} · @${chi} · ${TIPO_CHIUSO} · ${i.id} · ${esito}`;
}

/** n = la posizione nel registro: due righe dello stesso minuto si ordinano per come sono scritte. */
/**
 * La riga della parola data: il senior prende il lavoro e promette un giorno. Se la data slitta si scrive una riga
 * nuova, col motivo: la vecchia resta (niente si cancella) e conta come una volta che la data è stata spostata.
 */
export function rigaPreso(i: { senior: string; id: string; entro: string; quando: string; oggi: string; motivo?: string | null; roster: Set<string> }): string {
  const chi = String(i.senior ?? "").replace(/^@/, "").trim();
  if (chi !== "AD" && !i.roster.has(chi)) throw new Error(`«${chi}» non è nella squadra (.claude/agents)`);
  if (!RE_SEGNO.test(i.id) || i.id.length !== 8) throw new Error(`«${i.id}» non è il segno di un lavoro trovato (t- e sei cifre)`);
  const entro = String(i.entro ?? "").trim();
  const d = giorniTra(i.oggi, entro);
  if (!Number.isFinite(d) || giornoRoma(Date.parse(`${entro}T12:00:00Z`)) !== entro) throw new Error(`«${entro}» non è un giorno: scrivi la data come AAAA-MM-GG`);
  if (d < 0) throw new Error(`il ${giornoCorto(entro)} è già passato: una promessa si fa per un giorno che deve ancora venire`);
  if (d > GIORNI_PROMESSA_MAX) throw new Error(`${d} giorni sono troppi per una promessa: spezza il lavoro in pezzi da massimo ${GIORNI_PROMESSA_MAX} giorni`);
  const motivo = i.motivo ? pulisci(i.motivo, 200) : "";
  return `- ${i.quando} · @${chi} · ${TIPO_PRESO} · ${i.id} · entro ${entro}${motivo ? ` · ${motivo}` : ""}`;
}

type Scritto = { id: string; senior: string; titolo: string; perche: string; cambia: string; colore: Colore; quando: string; n?: number; semplice?: Semplice | null };
type Chiuso = { id: string; quando: string; esito: string; n: number };
type Preso = { id: string; chi: string; entro: string; quando: string; motivo: string | null; n: number };

/** Legge il registro: i lavori trovati e le chiusure. Le righe che non hanno la forma giusta si scartano. */
export function leggiRegistro(testo: string | null, roster: Set<string>, aIso: (v: string) => string): { trovati: Scritto[]; chiusi: Chiuso[]; presi: Preso[] } {
  const trovati: Scritto[] = [];
  const chiusi: Chiuso[] = [];
  const presi: Preso[] = [];
  let n = 0;
  for (const r of leggiSala(testo, "cartellino")) {
    n++;
    const iso = aIso(r.ts);
    if (r.tipo === TIPO_CHIUSO) {
      const id = r.msg.match(RE_SEGNO)?.[0];
      if (!id) continue;
      chiusi.push({ id, quando: iso, esito: r.msg.replace(id, "").replace(/^[\s·-]+/, "").trim(), n });
      continue;
    }
    if (r.tipo === TIPO_PRESO) {
      const id = r.msg.match(RE_SEGNO)?.[0];
      const entro = r.msg.match(/\bentro\s+(\d{4}-\d{2}-\d{2})\b/)?.[1];
      if (!id || !entro) continue;
      const motivo = r.msg.split("·").map((x) => x.trim()).filter((x) => x && x !== id && !x.startsWith("entro ")).join(" - ") || null;
      presi.push({ id, chi: normalizzaChi(r.reparto, roster), entro, quando: iso, motivo, n });
      continue;
    }
    if (r.tipo !== TIPO_TROVATO) continue;
    const parti = r.msg.split("·").map((x) => x.trim());
    const colore = leggiColore(parti[0]) ?? "giallo";
    const corpo = leggiColore(parti[0]) ? parti.slice(1) : parti;
    const segno = corpo.length > 1 && /^t-[0-9a-f]{6}$/.test(corpo[corpo.length - 1]) ? corpo.pop()! : null;
    const { resto: senzaSemplice, semplice } = staccaSemplice(corpo.join(" - "));
    const { titolo, perche: tutto } = divide(senzaSemplice);
    if (!titolo) continue;
    const { perche, cambia } = separaCambia(tutto);
    const senior = normalizzaChi(r.reparto, roster);
    trovati.push({ id: segno ?? segnoDi(senior, titolo), senior, titolo, perche, cambia: pulisci(cambia, MAX_CAMBIA), colore, quando: iso, n, semplice });
  }
  return { trovati, chiusi, presi };
}

// ─────────────────────────────────────────────────────────────────────────────
// ② LE RIGHE «TROVATO:» NELLE RISPOSTE DEI COMPITI
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Quello che può stare davanti alla parola di una riga della casella: spazi, elenchi, citazioni, titoli («###»), il
 * grassetto, una cella di tabella, un'emoji qualunque («🔎», «📌», «✅»). La Carta chiude ogni risposta con righe che
 * hanno un'emoji davanti, e il modello la mette anche davanti a PRESO e CHIUSO (quarto collaudo del 9/12: «📌 PRESO:»
 * si scartava in silenzio, e il lavoro affidato risultava «fatto»).
 */
const SIMBOLI = String.raw`[^\p{L}\p{N}\n]*`;
/**
 * Il prefisso, più il nome del senior se c'è: «seo: PRESO:», «@seo · PRESO:», «**seo**: PRESO:», «@seo — CHIUSO:», e
 * «@seo CHIUSO:» solo con la chiocciola (senza, «Lavoro CHIUSO» leggerebbe «Lavoro» come un nome). Anche la casella
 * spuntata «- [x] CHIUSO:» (quinto collaudo del 9/12: queste forme lasciavano in ritardo un lavoro finito).
 */
const DAVANTI = String.raw`^${SIMBOLI}(?:\d{1,2}[.)]${SIMBOLI})?(?:\[[ xX]\]${SIMBOLI})?(?:@?([a-z0-9-]+)(?:${SIMBOLI}[:·—–]|(?<=@[a-z0-9-]+)\s)${SIMBOLI})?`;
/** Dopo la parola: i due punti, una lineetta, una cella di tabella, o direttamente il nome o il segno del lavoro. */
const DOPO = String.raw`\s*(?:[:|—–-]|(?=\s+(?:@|t-[0-9a-f]{6})))\s*(.+)$`;
const RE_RIGA_TROVATO = new RegExp(String.raw`^${SIMBOLI}(?:\d{1,2}[.)]${SIMBOLI})?TROVAT[OA][_*]*\s*:\s*(.+)$`, "gimu");
/** La stessa forma, per chi taglia le risposte lunghe (via-ad): una riga che la casella legge non si perde nel taglio. */
export const RE_RIGA_CASELLA = new RegExp(String.raw`${DAVANTI}(?:TROVAT[OA]|PRES[OA]|CHIUS[OA])[_*]*${DOPO}`, "imu");
const NIENTE = /^(niente|nessuno|nessuna novit|nessun nuovo|nessun altro|nessun lavoro|nulla|non ho trovato|non trovo|-)(?=$|[^\p{L}]|à)/iu;
/**
 * Un titolo che dice «non c'è niente da fare» in altre parole: «Nessuna opportunità nuova», «Nessun intervento
 * necessario», «Non c'è niente da segnalare», «Tutto in ordine nel mio campo» (collaudo del 9/12). Serve l'attacco
 * E una parola del «niente»: «Nessun ordine da Pane Quotidiano da 20 giorni» resta un lavoro. Dopo «c'è» non c'è
 * un confine di parola per \b (la «è» non è una lettera ASCII): si guarda che non segua una lettera.
 */
const NIENTE_IN_ALTRE_PAROLE =
  /^(?:nessun[oa]?|niente|nulla|non (?:c'è|c’è|ci sono|ho|risulta)|tutto)(?![\p{L}]).*\b(?:nuov[oaie]|novit|da segnalare|da fare|da aggiungere|necessari[oaie]?|in ordine|a posto|regolare|opportunit|intervent|problem|criticit|anomali|segnalazion|azion|richiest)/iu;
/**
 * Un lavoro vero detto al negativo porta un numero o una seconda parte: «Nessun ordine nuovo da Pane Quotidiano da 20
 * giorni: chiama il fornaio», «Tutto il catalogo è senza foto nuove: rifalle». Quelle non sono frasi del niente
 * (quarto collaudo del 9/12: si scartavano in silenzio).
 */
const eNiente = (titolo: string) => NIENTE_IN_ALTRE_PAROLE.test(titolo) && !/[\d:;→]/u.test(titolo);
/** La riga modello della Carta ricopiata com'è («<colore> · <un lavoro…>»): ha ancora i segnaposto, non è un lavoro. */
const SEGNAPOSTO = /<[^<>]{2,60}>/u;
/** «🟡 giallo», «🟡», «giallo»: il colore in testa, in qualunque delle tre forme. */
const RE_COLORE_TESTA = /^(?:(🔴|🟡|🟢)\s*)?(rosso|giallo|verde)?\s*(?:·|-|:)\s*/iu;

/** Dalla risposta di un compito, le righe «TROVATO: [@senior ·] [colore ·] titolo — perché». */
export function trovatiNellaRisposta(c: CompitoMinimo, roster: Set<string>): Scritto[] {
  const testo = c.risposta || c.esito || "";
  const fuori: Scritto[] = [];
  for (const m of testo.matchAll(RE_RIGA_TROVATO)) {
    // La coda della riga della Carta, ricopiata per sbaglio, non è parte del lavoro: finiva dentro «Cosa cambia».
    let resto = m[1].replace(/\*\*/g, "").replace(/\s*\(una riga per lavoro, oppure «niente»\)\s*$/u, "").trim();
    // Il pezzo in parole semplici sta in fondo: si stacca prima di tutto, se no il tetto di 720 lettere lo taglierebbe
    // e finirebbe dentro «Cosa cambia».
    const staccato = staccaSemplice(resto);
    resto = staccato.resto;
    // Il segnaposto rimasto solo in «Cosa cambia»: il lavoro è vero, si perde solo quella parte (collaudo del 10/12:
    // si scartava tutto il lavoro, senza dirlo).
    const soloCambia = separaCambia(resto);
    if (soloCambia.cambia && SEGNAPOSTO.test(soloCambia.cambia) && !SEGNAPOSTO.test(soloCambia.perche)) resto = soloCambia.perche;
    // «niente», «(niente)», "niente" — la forma scritta nella Carta stessa — non è un lavoro.
    if (!resto || NIENTE.test(resto.replace(/^[\s«»"'“”()\[\]]+/u, "")) || SEGNAPOSTO.test(resto)) continue;
    let senior: string | null = null;
    const chi = resto.match(/^@([a-z0-9-]+)\s*(?:·|-|:)\s*/i);
    if (chi) {
      const nome = chi[1].toLowerCase();
      if (roster.has(nome)) senior = nome;
      resto = resto.slice(chi[0].length);
    }
    const col = resto.match(RE_COLORE_TESTA);
    const colore = col && (col[1] || col[2]) ? leggiColore(col[2] || col[1]) ?? "giallo" : "giallo";
    if (col && (col[1] || col[2])) resto = resto.slice(col[0].length);
    // Il tetto lascia posto anche a «Cosa cambia»: tagliato prima di dividere, sparirebbe proprio quello.
    const { titolo, perche: tutto } = divide(pulisci(resto, 720));
    const { perche, cambia } = separaCambia(tutto);
    // Le stesse soglie del registro: un lavoro senza titolo vero o senza prova non è un lavoro trovato.
    if (Array.from(titolo).length < 8 || Array.from(perche).length < 12 || eNiente(titolo)) continue;
    const s = senior ?? (!c.squadra && (roster.has(c.chi) || c.chi === "AD") ? c.chi : "AD");
    fuori.push({ id: segnoDi(s, titolo), senior: s, titolo: pulisci(titolo, 140), perche: pulisci(perche, 320), cambia: pulisci(cambia, MAX_CAMBIA), colore, quando: c.aggiornato, semplice: staccato.semplice });
  }
  return fuori;
}

/**
 * Una riga «PRESO:» o «CHIUSO:» della risposta. Davanti può avere un elenco, il grassetto, un apice inverso o il nome
 * del senior («seo: PRESO: …»): sono le forme che un modello scrive da solo (collaudo del 9/12).
 */
const rigaFinale = (tipo: string, flag = "gimu") => new RegExp(`${DAVANTI}${tipo}[_*]*${DOPO}`, flag);
const RE_RIGA_PRESO = rigaFinale("PRES[OA]");
const RE_RIGA_CHIUSO = rigaFinale("CHIUS[OA]");
const E_UNA_RIGA_CHIUSO = rigaFinale("CHIUS[OA]", "iu");
const E_UNA_RIGA_TROVATO = new RegExp(RE_RIGA_TROVATO.source, "iu");

/**
 * La rete sotto il lettore: una riga che PROVA a promettere, in una forma che il lettore non sa leggere. Ci vogliono
 * insieme il segno del lavoro, la parola «preso» o «presa», e «entro»: una promessa senza giorno non è una promessa.
 * Un «non» o un «mai» prima di «preso», nella stessa frase, la esclude («non l'ho preso», «mai preso»), e così le
 * righe CHIUSO e TROVATO. Nella stessa frase: in «Non ho le foto, ma l'ho preso: … entro …» la promessa c'è. Il
 * quinto collaudo del 9/12 ha visto la rete di prima, senza «entro», scambiare queste frasi per promesse: un lavoro
 * mai preso diventava «preso», uno finito restava «preso» invece di «fatto».
 */
export function eRigaDellaRete(riga: string): boolean {
  return (
    // Una riga «Nicola dice: …» è Nicola citato dentro una risposta (`rispostaPer`), non una promessa del senior.
    !RE_RIGA_DI_NICOLA.test(riga) &&
    /\bpres[oa]\b/iu.test(riga) &&
    /\bentro\b/iu.test(riga) &&
    !/\b(?:non|mai)\b[^.:;!?,]*\bpres[oa]\b/iu.test(riga) &&
    RE_SEGNO.test(riga.toLowerCase()) &&
    !E_UNA_RIGA_CHIUSO.test(riga) &&
    !E_UNA_RIGA_TROVATO.test(riga)
  );
}

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const RE_ENTRO = /\bentro\b\s*(?:il\s+|:\s*)?([^·]*)/iu;

/**
 * La data di una riga PRESO, nelle forme che si scrivono davvero: «entro 2026-12-20», «entro il 2026-12-20»,
 * «entro: 20/12», «entro il 20/12/2026», «entro il 20 dicembre». Senza l'anno vale quello del giorno della risposta,
 * o il successivo se quello è già passato e il successivo sta nei 60 giorni. `entro` null = la data non si legge.
 */
export function leggiEntro(resto: string, oggi: string): { entro: string | null; scritto: string | null } {
  const m = resto.match(RE_ENTRO);
  if (!m) return { entro: null, scritto: null };
  const scritto = m[1].trim().replace(/[.,;]+$/, "");
  const pad = (n: number) => String(n).padStart(2, "0");
  const conAnno = (a: number, me: number, g: number) => `${a}-${pad(me)}-${pad(g)}`;
  const senzaAnno = (me: number, g: number) => {
    const a = +oggi.slice(0, 4);
    const questo = conAnno(a, me, g);
    const prossimo = conAnno(a + 1, me, g);
    return giorniTra(oggi, questo) < 0 && giorniTra(oggi, prossimo) <= GIORNI_PROMESSA_MAX ? prossimo : questo;
  };
  let entro: string | null = null;
  let x: RegExpMatchArray | null;
  if ((x = scritto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\b/))) entro = conAnno(+x[1], +x[2], +x[3]);
  else if ((x = scritto.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?\b/)))
    entro = x[3] ? conAnno(x[3].length === 2 ? 2000 + +x[3] : +x[3], +x[2], +x[1]) : senzaAnno(+x[2], +x[1]);
  else if ((x = scritto.match(/^(\d{1,2})\s+([a-zà]+)(?:\s+(\d{4}))?/iu))) {
    const me = MESI.indexOf(x[2].toLowerCase()) + 1;
    if (me > 0) entro = x[3] ? conAnno(+x[3], me, +x[1]) : senzaAnno(me, +x[1]);
  }
  // «2026-02-30» non è un giorno: il calendario lo sposterebbe al 2 marzo.
  if (entro && giornoRoma(Date.parse(`${entro}T12:00:00Z`)) !== entro) entro = null;
  return { entro, scritto: scritto || null };
}

/** Il giorno da cui contano le regole e l'istante della riga: la partenza del compito, se c'è. */
function istanteDi(c: CompitoMinimo): number {
  const creato = c.creato ? Date.parse(c.creato) : NaN;
  return Number.isFinite(creato) ? creato : Date.parse(c.aggiornato);
}

/**
 * Chi ha scritto la riga: il nome davanti («@seo ·», «seo: PRESO:»), altrimenti il senior del compito. In una stanza o
 * in un compito all'AD la riga senza nome è di chi deve fare il lavoro: `""`, e lo decide la caccia (collaudo del 9/12:
 * la promessa del seo finiva all'AD e spariva dalla sua scrivania).
 */
function chiDellaRiga(davanti: string | undefined, resto: string, c: CompitoMinimo, roster: Set<string>): string {
  const nome = (resto.match(/^@([a-z0-9-]+)/i)?.[1] ?? davanti ?? "").toLowerCase();
  if (nome && (roster.has(nome) || nome === "ad")) return nome === "ad" ? "AD" : nome;
  return !c.squadra && c.chi !== "AD" && roster.has(c.chi) ? c.chi : "";
}

type Rifiutato = { id: string; chi: string; quando: string; perche: string; n: number };

/**
 * Dalla risposta di un compito, le promesse «PRESO: [@senior ·] t-xxxxxx entro <giorno> [· perché]».
 * Un compito dell'ufficio gira dove la memoria non si pubblica: senza questa riga la promessa si perdeva. Valgono le
 * regole del comando `prendo`, contate dal giorno in cui il compito è partito. Una riga col segno che non le rispetta
 * NON si butta: torna fra le `rifiutate`, col perché, perché chi l'ha scritta il lavoro l'ha preso davvero (collaudo
 * del 9/12: «entro il 2026-12-20» si scartava in silenzio, e il lavoro affidato risultava «fatto»).
 * Nella stessa risposta, per lo stesso lavoro vale l'ultima riga: due righe non sono una data spostata.
 */
export function promesseDellaRisposta(c: CompitoMinimo, roster: Set<string>): { valide: Preso[]; rifiutate: Rifiutato[] } {
  const testo = c.risposta || c.esito || "";
  const ms = istanteDi(c);
  if (!Number.isFinite(ms)) return { valide: [], rifiutate: [] };
  const oggi = giornoRoma(ms);
  const quando = new Date(ms).toISOString();
  const ultima = new Map<string, { p: Preso } | { r: Rifiutato }>();
  for (const m of testo.matchAll(RE_RIGA_PRESO)) {
    const resto = m[2].replace(/\*\*|`/g, "").trim();
    const id = resto.toLowerCase().match(RE_SEGNO)?.[0];
    if (!id || SEGNAPOSTO.test(resto)) continue;
    const chi = chiDellaRiga(m[1], resto, c, roster);
    const { entro, scritto } = leggiEntro(resto, oggi);
    const motivo =
      resto
        .split("·")
        .map((x) => x.trim())
        .filter((x) => x && !x.startsWith("@") && !RE_SEGNO.test(x.toLowerCase()) && !/^entro\b/i.test(x))
        .join(" - ") || null;
    const rifiuta = (perche: string) => ultima.set(id, { r: { id, chi, quando, perche, n: 0 } });
    if (!entro) {
      rifiuta(scritto ? `la data «${pulisci(scritto, 40)}» non si legge: scrivila come AAAA-MM-GG` : "manca la data: scrivi «entro AAAA-MM-GG»");
      continue;
    }
    try {
      rigaPreso({ senior: chi || "AD", id, entro, quando, oggi, motivo, roster });
    } catch (e) {
      rifiuta(e instanceof Error ? e.message : String(e));
      continue;
    }
    ultima.set(id, { p: { id, chi, entro, quando, motivo: motivo ? pulisci(motivo, 200) : null, n: 0 } });
  }
  // La rete sotto il lettore (vedi `eRigaDellaRete`): una promessa scritta in una forma che il lettore non sa leggere
  // non sparisce, torna fra le rifiutate da riscrivere (quarto collaudo del 9/12). Vale solo nel compito che ha affidato
  // quel lavoro, cioè che ne porta il segno: altrove un senior il segno lo cita e basta, per esempio ricopiando la sua
  // scrivania, e una frase non diventa una promessa (quinto collaudo del 9/12).
  const affidati = c.testo.toLowerCase();
  for (const riga of testo.split("\n")) {
    if (!eRigaDellaRete(riga)) continue;
    const id = riga.toLowerCase().match(RE_SEGNO)?.[0];
    if (!id || ultima.has(id) || !affidati.includes(id)) continue;
    const chi = chiDellaRiga(undefined, riga.match(/@[a-z0-9-]+/i)?.[0] ?? "", c, roster);
    ultima.set(id, { r: { id, chi, quando, perche: `la forma non si legge, scrivila come «PRESO: @nome · ${id} entro AAAA-MM-GG · perché»`, n: 0 } });
  }
  const valide: Preso[] = [];
  const rifiutate: Rifiutato[] = [];
  for (const v of ultima.values()) "p" in v ? valide.push(v.p) : rifiutate.push(v.r);
  return { valide, rifiutate };
}

/** Le promesse valide della risposta (vedi `promesseDellaRisposta`). */
export function presiNellaRisposta(c: CompitoMinimo, roster: Set<string>): Preso[] {
  return promesseDellaRisposta(c, roster).valide;
}

/**
 * Dalla risposta di un compito, le chiusure «CHIUSO: [@senior ·] t-xxxxxx · com'è finita». Un lavoro preso dentro un
 * compito si finisce spesso continuando la stessa chat, e quel compito non porta il segno: senza questa riga restava
 * «in ritardo» per sempre (collaudo del 9/12). Una riga senza esito chiude lo stesso, e lo dice.
 */
export function chiusiNellaRisposta(c: CompitoMinimo): Chiuso[] {
  const testo = c.risposta || c.esito || "";
  const ms = istanteDi(c);
  if (!Number.isFinite(ms)) return [];
  const fuori: Chiuso[] = [];
  for (const m of testo.matchAll(RE_RIGA_CHIUSO)) {
    const resto = m[2].replace(/\*\*|`/g, "").trim();
    const id = resto.toLowerCase().match(RE_SEGNO)?.[0];
    if (!id || SEGNAPOSTO.test(resto)) continue;
    const esito = pulisci(
      resto
        .split("·")
        .map((x) => x.trim())
        .filter((x) => x && !x.startsWith("@") && !RE_SEGNO.test(x.toLowerCase()))
        .join(" - "),
      200,
    );
    fuori.push({ id, quando: new Date(ms).toISOString(), esito: Array.from(esito).length >= 3 ? esito : "chiuso nel compito, senza dire com'è finita", n: 0 });
  }
  return fuori;
}

// ─────────────────────────────────────────────────────────────────────────────
// ③ I PASSAGGI CADUTI NEL VUOTO
// ─────────────────────────────────────────────────────────────────────────────

type Passaggio = { id: string; a: string; da: string; testo: string; quando: string; t: number };

/**
 * I passaggi (PASSO-A, RIVEDI) a un collega della squadra che il collega non ha raccolto: da quel momento non ha
 * più scritto niente, né nel registro della squadra né nel cartellino. A Nicola non si «passa» un lavoro: le sue
 * decisioni stanno nella coda delle firme, non qui.
 */
export function passaggiNelVuoto(sala: RigaSala[], roster: Set<string>, aIso: (v: string) => string, adesso: number, giorniMax = GIORNI_PASSAGGIO): Passaggio[] {
  const ultimaDi = new Map<string, number>();
  const righe = sala
    .map((r) => ({ r, t: Date.parse(aIso(r.ts)), chi: normalizzaChi(r.reparto, roster) }))
    .filter((x) => Number.isFinite(x.t));
  for (const x of righe) ultimaDi.set(x.chi, Math.max(ultimaDi.get(x.chi) ?? 0, x.t));
  const fuori = new Map<string, Passaggio>();
  for (const { r, t, chi } of righe) {
    if (!/^(PASSO|RIVEDI)/.test(r.tipo)) continue;
    if (adesso - t > giorniMax * GIORNO || t > adesso + ORA) continue;
    const primo = r.msg.split("·")[0];
    // Il destinatario è nel tipo («PASSO-A @NICOLA», forma vecchia) o in testa al testo («@tech — …»): un nome
    // citato più avanti nel testo è un argomento, non chi deve raccogliere.
    const inTesta = primo.match(/^\s*@([a-z0-9-]+)/i)?.[1];
    const nomi = [...[...r.tipo.matchAll(/@([a-z0-9-]+)/gi)].map((m) => m[1]), ...(inTesta ? [inTesta] : [])].map((x) => x.toLowerCase());
    const testo = (r.msg.includes("·") && /@/.test(primo) ? r.msg.split("·").slice(1).join("·") : r.msg).replace(/^[\s—–:-]*@[a-z0-9-]+[\s—–:-]*/i, "").trim();
    for (const a of new Set(nomi)) {
      if (!roster.has(a) || a === chi) continue;
      if ((ultimaDi.get(a) ?? 0) >= t) continue; // il collega si è fatto vivo dopo: l'ha raccolto
      const id = segnoDi("passaggio", chi, a, r.ts, testo.slice(0, 80));
      fuori.set(id, { id, a, da: chi, testo, quando: aIso(r.ts), t });
    }
  }
  return [...fuori.values()];
}

// ─────────────────────────────────────────────────────────────────────────────
// ④ I DATI VERI DEL MARKETPLACE
// ─────────────────────────────────────────────────────────────────────────────

/** I negozi di prova non sono lavoro: «PROVA - Raquel Cafè» e «Panificio Demo» restano fuori dai conti. */
export const E_DI_PROVA = (nome: string) => /(^|[^\p{L}\p{N}])(prova|test|demo)(?=$|[^\p{L}\p{N}])/iu.test(String(nome ?? ""));

function elenco(nomi: string[], quanti = 5): string {
  const primi = nomi.slice(0, quanti).join(", ");
  return nomi.length > quanti ? `${primi} e altri ${nomi.length - quanti}` : primi;
}

type DaiDati = Omit<LavoroTrovato, "stato" | "compito" | "esito" | "quando" | "promessa" | "promessaNonValida">;

/**
 * Un lavoro per famiglia di segnali, non uno per negozio: «fai il check-in con 3 negozi fermi» si affida in un
 * gesto, tre voci quasi uguali no. Il segno dipende dai negozi coinvolti: se l'elenco cambia, è un lavoro nuovo.
 * Il senior di ogni famiglia è quello della tabella delle sentinelle (cervello/sentinelle.md).
 */
export function trovatiNeiDati(m: Marketplace): DaiDati[] {
  const fuori: DaiDati[] = [];
  const negozi = (m.negozi ?? []).filter((n) => !E_DI_PROVA(n.nome));
  const fermi = negozi.filter((n) => n.stato === "rosso" && n.motivo.startsWith("fermo"));
  const mai = negozi.filter((n) => n.motivo === "mai un ordine");
  const calo = negozi.filter((n) => n.stato === "giallo" && n.motivo.startsWith("ordini"));
  const voti = negozi.filter((n) => n.recensione_media > 0 && n.recensione_media < 3.5);
  const da = "i dati del marketplace";
  const aggiungi = (chiave: string, nomi: string[], x: Omit<DaiDati, "id" | "da" | "fonte">) =>
    fuori.push({ ...x, id: segnoDi("marketplace", chiave, ...[...nomi].sort()), da, fonte: "marketplace" });

  if (fermi.length) {
    const nomi = fermi.map((n) => n.nome);
    aggiungi("fermi", nomi, {
      senior: "account-negozi",
      colore: "giallo",
      titolo: fermi.length === 1 ? `Fai il check-in con ${nomi[0]}, fermo da ${fermi[0].ultimo_ordine_giorni} giorni` : `Fai il check-in con ${fermi.length} negozi fermi da più di 14 giorni`,
      perche: `Nessun ordine da almeno 14 giorni: ${elenco(fermi.map((n) => `${n.nome} (${n.ultimo_ordine_giorni} giorni)`))}.`,
      cambia: "Un negozio che non vende se ne va: sentirlo adesso è l'occasione di farlo ripartire prima che lasci MyCity.",
    });
  }
  if (mai.length) {
    const nomi = mai.map((n) => n.nome);
    aggiungi("mai", nomi, {
      senior: "onboarding-negozi",
      colore: "giallo",
      titolo: mai.length === 1 ? `Porta ${nomi[0]} al suo primo ordine` : `Porta al primo ordine i ${mai.length} negozi che non ne hanno ancora ricevuto uno`,
      perche: `${mai.length === 1 ? "È iscritto" : `Sono iscritti ${mai.length} negozi`} e non ${mai.length === 1 ? "ha" : "hanno"} mai ricevuto un ordine: ${elenco(nomi)}. Prima di tutto va capito cosa manca alla vetrina.`,
      cambia: "Il primo ordine è quello che convince un negozio che MyCity gli porta clienti: senza, prima o poi se ne va.",
    });
  }
  if (calo.length) {
    const nomi = calo.map((n) => n.nome);
    aggiungi("calo", nomi, {
      senior: "account-negozi",
      colore: "giallo",
      titolo: calo.length === 1 ? `Capisci perché calano gli ordini di ${nomi[0]}` : `Capisci perché calano gli ordini di ${calo.length} negozi`,
      perche: `Ordini degli ultimi 30 giorni in calo di almeno il 40% sul mese prima: ${elenco(calo.map((n) => `${n.nome} (${n.trend_pct}%)`))}.`,
      cambia: "Trovata la causa adesso, il calo si ferma prima che il negozio smetta di vendere.",
    });
  }
  if (voti.length) {
    const nomi = voti.map((n) => n.nome);
    aggiungi("voti", nomi, {
      senior: "customer-success",
      colore: "giallo",
      titolo: voti.length === 1 ? `Recupera i clienti scontenti di ${nomi[0]}` : `Recupera i clienti scontenti di ${voti.length} negozi`,
      perche: `Voto medio delle recensioni sotto 3,5 su 5: ${elenco(voti.map((n) => `${n.nome} (${String(n.recensione_media).replace(".", ",")})`))}.`,
      cambia: "Un voto basso allontana chi sceglie dove comprare: capire cosa non è andato è il primo passo per farlo risalire.",
    });
  }
  const scorte = (m.scorteZero ?? []).map((p) => p.nome).filter(Boolean);
  const totale = Math.max(scorte.length, Number(m.scorteTotale) || 0);
  if (scorte.length) {
    const altri = totale - Math.min(scorte.length, 5);
    aggiungi("scorte", scorte, {
      senior: "operations",
      colore: "verde",
      titolo: totale === 1 ? `Controlla «${scorte[0]}», finito in magazzino` : `Controlla i ${totale} prodotti finiti in magazzino`,
      perche:
        `Scorta a zero nel catalogo: ${scorte.slice(0, 5).map((s) => `«${s}»`).join(", ")}${altri > 0 ? ` e altri ${altri}` : ""}. ` +
        `Il catalogo non dice di quale negozio sono: prima togli quelli dei negozi di prova.`,
      cambia: "Un prodotto finito ma in vetrina fa un ordine che non si può consegnare: sistemato, nessun cliente resta deluso.",
    });
  }
  return fuori;
}

// ─────────────────────────────────────────────────────────────────────────────
// LA CACCIA — tutto insieme, con lo stato di ognuno
/** Ancora da fare: nessuno l'ha finito né chiuso. */
export const aperto = (l: Pick<LavoroTrovato, "stato">) => l.stato === "nuovo" || l.stato === "preso" || l.stato === "affidato";
// ─────────────────────────────────────────────────────────────────────────────

/** Quanto dura al massimo un compito dell'ufficio: la routine ha 30 minuti, n8n aspetta la risposta fino a un'ora e mezza. */
export const MINUTI_MASSIMI_COMPITO = 90;
/** Il margine dopo la fine: una riga scritta col tempo di Piacenza al minuto, e il push dopo la risposta. */
export const MINUTI_MARGINE_COMPITO = 5;

/**
 * La finestra in cui un compito era in corso: dalla partenza (un minuto prima, per gli orologi) alla risposta, ma non oltre
 * un'ora e mezza; un compito ancora in corso arriva fino all'ora e mezza. Senza la partenza si conta dall'ultimo
 * aggiornamento all'indietro: nel dubbio la finestra è più larga (si sveglia di meno).
 */
export function finestraDelCompito(c: Pick<CompitoMinimo, "creato" | "aggiornato" | "stato">): { da: number; a: number } | null {
  const creato = c.creato ? Date.parse(c.creato) : NaN;
  const aggiornato = Date.parse(c.aggiornato);
  const massimo = MINUTI_MASSIMI_COMPITO * 60_000;
  const da = Number.isFinite(creato) ? creato : aggiornato - massimo;
  if (!Number.isFinite(da)) return null;
  const finito = c.stato !== "in_corso" && c.stato !== "in_attesa";
  const fine = finito && Number.isFinite(aggiornato) ? Math.min(Math.max(aggiornato, da), da + massimo) : da + massimo;
  return { da: da - 60_000, a: fine + MINUTI_MARGINE_COMPITO * 60_000 };
}

/** I compiti in corso a un istante (ISO), con la loro prima riga. Tutti, senza taglio: i compiti arrivano dal più nuovo
 * al più vecchio, e un taglio a cinque scartava proprio la sveglia, che è la più nuova (AR-1507). La finestra di un
 * compito dura al massimo un'ora e mezza, quindi l'elenco resta corto. */
export function compitiInCorsoA(quando: string, compiti: readonly CompitoMinimo[]): { compito: string; primaRiga: string }[] {
  const t = Date.parse(quando);
  if (!Number.isFinite(t)) return [];
  const fuori: { compito: string; primaRiga: string }[] = [];
  for (const c of compiti) {
    const f = finestraDelCompito(c);
    if (f && t >= f.da && t <= f.a) fuori.push({ compito: c.id, primaRiga: String(c.testo ?? "").split("\n", 1)[0].slice(0, 300) });
  }
  return fuori;
}

export function cacciaLavori(input: {
  roster: string[];
  /** Il registro dei lavori trovati: null = non letto. */
  registro: string | null;
  /** Il registro della squadra e il cartellino, già letti: null = non letti. */
  sala: RigaSala[] | null;
  /** I compiti dell'ufficio: null = la coda non risponde. */
  compiti: CompitoMinimo[] | null;
  /** I dati del marketplace: null = non collegato o non letto. */
  marketplace: Marketplace | null;
  aIso: (vault: string) => string;
  adesso: number;
}): Caccia {
  const roster = new Set(input.roster);
  const { aIso, adesso } = input;
  const ora = new Date(adesso).toISOString();
  const tutti = new Map<string, Omit<LavoroTrovato, "stato" | "compito" | "esito" | "promessa" | "promessaNonValida">>();
  const metti = (l: Omit<LavoroTrovato, "stato" | "compito" | "esito" | "promessa" | "promessaNonValida">) => {
    const c = tutti.get(l.id);
    // Lo stesso lavoro trovato due volte: resta la prima volta, che è quando è stato visto. «Cosa cambia» però non si
    // perde: se la prima volta non l'aveva e un'altra sì, lo prende da lì (collaudo del 10/12).
    const primo = !c || Date.parse(l.quando) < Date.parse(c.quando) ? l : c;
    const altro = primo === l ? c : l;
    let unito = !primo.cambia && altro?.cambia ? { ...primo, cambia: altro.cambia } : primo;
    // Lo stesso per le parole semplici: le ha scritte un'altra volta, non si perdono.
    if (!unito.semplice && altro?.semplice) unito = { ...unito, semplice: altro.semplice };
    tutti.set(l.id, unito);
  };

  const reg = input.registro == null ? null : leggiRegistro(input.registro, roster, aIso);
  // I compiti in corso quando la riga è stata scritta (AR-1443, AR-1444): la sveglia decide da lì se è nata da una sveglia.
  const durante = (quando: string) => {
    const d = input.compiti ? compitiInCorsoA(quando, input.compiti) : [];
    return d.length ? { durante: d } : {};
  };
  for (const s of reg?.trovati ?? []) metti({ ...s, da: null, fonte: "senior", ...durante(s.quando) });
  for (const c of input.compiti ?? []) {
    // Il compito da cui nasce il lavoro viaggia col lavoro: la prima riga dice chi l'ha dato (Nicola, il turno, la sveglia).
    const origine = { compito: c.id, primaRiga: String(c.testo ?? "").split("\n", 1)[0].slice(0, 300) };
    for (const s of trovatiNellaRisposta(c, roster)) metti({ ...s, da: null, fonte: "compito", origine });
  }
  for (const p of input.sala ? passaggiNelVuoto(input.sala, roster, aIso, adesso) : []) {
    const corto = pulisci(p.testo, 160);
    metti({
      id: p.id,
      senior: p.a,
      da: p.da,
      titolo: `Raccogli il lavoro che ti ha passato ${p.da}`,
      perche: `${p.da === "AD" ? "L'AD" : p.da} te l'ha passato il ${giorno(p.quando)}${corto ? `: «${corto}»` : ""}. Da allora nel registro della squadra non hai scritto niente.`,
      cambia: "Un lavoro passato e mai raccolto resta a metà fra due colleghi: raccolto, qualcuno lo finisce.",
      colore: "giallo",
      fonte: "passaggio",
      quando: p.quando,
      ...durante(p.quando),
    });
  }
  if (input.marketplace) for (const d of trovatiNeiDati(input.marketplace)) metti({ ...d, quando: ora });

  // Un CHIUSO vale solo per le volte che il lavoro era stato trovato PRIMA: lo stesso lavoro ritrovato dopo
  // e scritto di nuovo nel registro (le recensioni nuove, il check-in del mese dopo) si riapre. Collaudo del 9/12:
  // restava chiuso per sempre. Un lavoro che torna solo dai dati del marketplace, senza una riga nuova nel registro,
  // non si riapre da solo: ha lo stesso segno, e resta chiuso finché un senior non lo ritrova (quarto collaudo, m7).
  // Il registro si legge in ordine di tempo; nello stesso minuto vale l'ordine in cui le righe sono scritte.
  const dopoDi = (a: { ms: number; n: number }, b: { ms: number; n: number }) => a.ms > b.ms || (a.ms === b.ms && a.n > b.n);
  const chiusi = new Map<string, Chiuso & { ms: number }>();
  // Le chiusure del registro e quelle scritte nelle risposte dei compiti (riga «CHIUSO»), che arrivano a cose fatte.
  const chiusiDaiCompiti = (input.compiti ?? []).flatMap((c) => chiusiNellaRisposta(c).map((x) => ({ ...x, n: Number.MAX_SAFE_INTEGER })));
  for (const c of [...(reg?.chiusi ?? []), ...chiusiDaiCompiti]) {
    const x = { ...c, ms: Date.parse(c.quando) };
    if (!Number.isFinite(x.ms)) continue;
    const prima = chiusi.get(c.id);
    if (!prima || dopoDi(x, prima)) chiusi.set(c.id, x);
  }
  const visteNelRegistro = new Map<string, { ms: number; n: number; t: Scritto }[]>();
  for (const t of reg?.trovati ?? []) {
    const ms = Date.parse(t.quando);
    if (Number.isFinite(ms)) visteNelRegistro.set(t.id, [...(visteNelRegistro.get(t.id) ?? []), { ms, n: t.n ?? 0, t }]);
  }
  const oggi = giornoRoma(adesso);
  const promesseDi = new Map<string, (Preso & { ms: number })[]>();
  // Le promesse dal registro e dalle risposte dei compiti (riga «PRESO»). Quelle dei compiti vanno dopo le righe del
  // registro dello stesso minuto: arrivano a cose fatte.
  // Un compito con una riga PRESO per un lavoro l'ha preso, anche se la data non vale: non l'ha mai «fatto».
  const presiCompito = new Map<string, Set<string>>();
  const tuttePromesse: Preso[] = [...(reg?.presi ?? [])];
  const rifiutateDi = new Map<string, (Rifiutato & { ms: number })[]>();
  const rifiuta = (r: Rifiutato) => {
    const ms = Date.parse(r.quando);
    if (Number.isFinite(ms)) rifiutateDi.set(r.id, [...(rifiutateDi.get(r.id) ?? []), { ...r, ms }]);
  };
  for (const c of input.compiti ?? []) {
    const { valide, rifiutate } = promesseDellaRisposta(c, roster);
    if (valide.length || rifiutate.length) presiCompito.set(c.id, new Set([...valide, ...rifiutate].map((p) => p.id)));
    for (const p of valide) tuttePromesse.push({ ...p, n: Number.MAX_SAFE_INTEGER });
    for (const r of rifiutate) rifiuta({ ...r, n: Number.MAX_SAFE_INTEGER });
  }
  for (const p of tuttePromesse) {
    const ms = Date.parse(p.quando);
    if (Number.isFinite(ms)) promesseDi.set(p.id, [...(promesseDi.get(p.id) ?? []), { ...p, ms }]);
  }
  const lavori: LavoroTrovato[] = [...tutti.values()].map((l0) => {
    let l = l0;
    let stato: StatoTrovato = "nuovo";
    let esito: string | null = null;
    /** Il giorno in cui il lavoro è finito (chiuso o fatto): serve a dire se la promessa è stata mantenuta. */
    let finito: string | null = null;
    const ch = chiusi.get(l.id);
    const chiusoMs = ch ? ch.ms : NaN;
    const riviste = ch ? (visteNelRegistro.get(l.id) ?? []).filter((v) => dopoDi(v, ch)).sort((a, b) => a.ms - b.ms || a.n - b.n) : [];
    const dopo = riviste.map((v) => v.ms);
    if (ch && dopo.length === 0) {
      stato = "chiuso";
      esito = ch.esito || null;
      finito = giornoRoma(ch.ms);
    } else {
      // Riaperto: è «trovato» da quando è ricomparso, non dalla prima volta.
      // Il perché e il colore sono quelli di quando è ricomparso: il motivo vecchio è già stato chiuso.
      if (riviste.length) {
        const r = riviste[0].t;
        const quando = new Date(riviste[0].ms).toISOString();
        // Riaperto durante una sveglia: conta la riga che l'ha riaperto, non la prima volta (AR-1443).
        l = { ...l, perche: r.perche, cambia: r.cambia, colore: r.colore, quando, durante: durante(quando).durante, semplice: r.semplice ?? l.semplice };
      }
      // Il compito che l'ha preso porta il segno: il più recente decide.
      const presi = (input.compiti ?? [])
        // Un compito finito in errore o annullato non ha preso niente: decide quello prima (collaudo del 9/12, «Rispondi»
        // rifiutato dalla coda faceva tornare «nuovo» un lavoro affidato e ancora in corso).
        .filter((c) => c.testo.includes(l.id) && c.stato !== "errore" && c.stato !== "annullato" && (!dopo.length || Date.parse(c.aggiornato) > chiusoMs))
        .sort((a, b) => Date.parse(b.aggiornato) - Date.parse(a.aggiornato));
      const c = presi[0];
      // Una promessa scritta dopo che il compito è finito, per esempio nel seguito della stessa chat o col comando
      // `prendo`, vuol dire che il lavoro l'hanno preso allora: non è fatto. Prima risultava «fatto, promessa
      // mantenuta» anche se nessuno l'aveva fatto (sesto collaudo del 9/12).
      const fattoMs = Date.parse(c?.aggiornato ?? "");
      const presoDopo = [...(promesseDi.get(l.id) ?? []), ...(rifiutateDi.get(l.id) ?? [])].some((p) => p.ms > fattoMs);
      // Un compito finito che risponde «PRESO: … entro …» ha preso il lavoro, non l'ha fatto.
      if (c?.stato === "fatto" && !presiCompito.get(c.id)?.has(l.id) && !presoDopo) {
        stato = "fatto";
        esito = c.esito;
        const ms = Date.parse(c.aggiornato);
        finito = Number.isFinite(ms) ? giornoRoma(ms) : oggi;
      } else if (c && (c.stato === "in_attesa" || c.stato === "in_corso")) stato = "affidato";
    }
    // La parola data. Per un lavoro aperto contano le promesse fatte dopo l'ultima chiusura; per uno chiuso,
    // quelle fatte prima. L'ultima vale; le altre sono le volte che la data è stata spostata.
    const nelGiro = (p: { ms: number; n: number }) => !ch || (stato === "chiuso" ? !dopoDi(p, ch) : dopoDi(p, ch));
    const valide: (Preso & { ms: number })[] = [];
    const scartate: (Rifiutato & { ms: number })[] = (rifiutateDi.get(l.id) ?? []).filter(nelGiro);
    for (const p of (promesseDi.get(l.id) ?? []).filter(nelGiro).sort((a, b) => a.ms - b.ms || a.n - b.n)) {
      const prima = valide[valide.length - 1];
      // La stessa data ripetuta non è una data spostata: resta la promessa di quando è stata fatta.
      if (prima && prima.entro === p.entro) continue;
      // Spostare la data senza dire perché: il comando `prendo` lo rifiuta, e nei compiti vale lo stesso. Vale anche per
      // il registro: `prendo` non vede le promesse fatte nei compiti, e lì la seconda senza motivo passerebbe.
      if (prima && !p.motivo) {
        scartate.push({ id: p.id, chi: p.chi, quando: p.quando, ms: p.ms, n: p.n, perche: `hai spostato la data dal ${giornoCorto(prima.entro)} al ${giornoCorto(p.entro)} senza dire perché` });
        continue;
      }
      valide.push(p);
    }
    const ultima = valide[valide.length - 1];
    // La riga non valida conta se è l'ultima parola sul lavoro: una promessa valida scritta dopo la sistema.
    const nonValida = scartate.sort((a, b) => a.ms - b.ms || a.n - b.n).at(-1);
    const promessaNonValida: PromessaNonValida | null =
      nonValida && (!ultima || dopoDi(nonValida, ultima)) ? { chi: nonValida.chi || l.senior, quando: nonValida.quando, perche: nonValida.perche } : null;
    // Una data spostata quando era già passata resta una data mancata: la promessa nuova non la cancella.
    const saltate = valide.slice(0, -1).filter((p, i) => giorniTra(p.entro, giornoRoma(valide[i + 1].ms)) > 0).length;
    const promessa: Promessa | null = ultima
      ? {
          entro: ultima.entro,
          // Una riga senza nome, in una stanza o in un compito all'AD, è di chi deve fare il lavoro.
          chi: ultima.chi || l.senior,
          quando: ultima.quando,
          motivo: ultima.motivo,
          spostata: valide.length - 1,
          saltate,
          ritardo: Math.max(0, giorniTra(ultima.entro, finito ?? oggi) || 0),
        }
      : null;
    if ((promessa || promessaNonValida) && stato === "nuovo") stato = "preso";
    return { ...l, stato, esito, promessa, promessaNonValida: aperto({ stato }) ? promessaNonValida : null, compito: compitoPer(l) };
  });

  // Una promessa scaduta e ancora aperta viene prima di tutto: è la parola data che non è stata mantenuta.
  const peso = (l: LavoroTrovato) => (aperto(l) && (l.promessa?.ritardo ?? 0) > 0 ? -1 : PESO_STATO[l.stato]);
  lavori.sort(
    (a, b) =>
      peso(a) - peso(b) ||
      PESO_COLORE[a.colore] - PESO_COLORE[b.colore] ||
      Date.parse(b.quando) - Date.parse(a.quando) ||
      a.id.localeCompare(b.id),
  );

  const perColore: Record<Colore, number> = { rosso: 0, giallo: 0, verde: 0 };
  for (const l of lavori) if (l.stato === "nuovo") perColore[l.colore]++;
  return {
    ora,
    lavori,
    fonti: {
      registro: input.registro == null ? null : true,
      sala: input.sala == null ? null : true,
      compiti: input.compiti == null ? null : true,
      marketplace: input.marketplace == null ? null : true,
    },
    conteggi: {
      nuovi: lavori.filter((l) => l.stato === "nuovo").length,
      presi: lavori.filter((l) => l.stato === "preso").length,
      inRitardo: lavori.filter((l) => aperto(l) && (l.promessa?.ritardo ?? 0) > 0).length,
      affidati: lavori.filter((l) => l.stato === "affidato").length,
      fatti: lavori.filter((l) => l.stato === "fatto").length,
      chiusi: lavori.filter((l) => l.stato === "chiuso").length,
      perColore,
    },
  };
}

/**
 * L'ordine della casella del Pannello (Nicola, 11/12/2026: «mettili in ordine di data, quindi anche ora»): in cima il
 * lavoro scritto più di recente. Nello stesso minuto viene prima il rosso, poi il giallo, poi il verde; con lo stesso
 * colore resta l'ordine della caccia. Un lavoro dai dati del marketplace si data da quando i dati sono stati letti,
 * cioè dall'ora che la casella gli mostra. Una data che non si legge va in fondo.
 * L'ordine di `cacciaLavori` non cambia: la scrivania e `lavori-trovati.mjs` mettono ancora prima le promesse scadute.
 */
export function ordinePerData<T extends Pick<LavoroTrovato, "quando" | "colore" | "fonte">>(lavori: readonly T[], marketplaceLetto?: string | null): T[] {
  const minuto = (l: T) => {
    const ms = Date.parse(l.fonte === "marketplace" && marketplaceLetto ? marketplaceLetto : l.quando);
    return Number.isNaN(ms) ? -Infinity : Math.floor(ms / 60_000);
  };
  return lavori
    .map((l, i) => ({ l, i, m: minuto(l) }))
    .sort((a, b) => (a.m === b.m ? 0 : b.m > a.m ? 1 : -1) || PESO_COLORE[a.l.colore] - PESO_COLORE[b.l.colore] || a.i - b.i)
    .map((x) => x.l);
}

/**
 * Le due letture dei compiti messe insieme: gli ultimi, più quelli vecchi che portano ancora una riga per la casella.
 * Letti a metà (gli ultimi sì, i vecchi no) non sono «letti»: una promessa vecchia sparirebbe e nessuno lo saprebbe.
 * Nel dubbio la fonte si dice non letta, e la scrivania non dice mai «niente in sospeso».
 */
export function unisciCompiti<T extends { id: string }>(ultimi: T[] | null, vecchi: T[] | null): { righe: T[] | null; letti: boolean } {
  if (ultimi == null) return { righe: null, letti: false };
  const perId = new Map(ultimi.map((r) => [r.id, r]));
  for (const r of vecchi ?? []) if (!perId.has(r.id)) perId.set(r.id, r);
  return { righe: [...perId.values()], letti: vecchi != null };
}

// ─────────────────────────────────────────────────────────────────────────────
// ④ LA SPIEGAZIONE DELLA CASELLA — come la legge Nicola
// ─────────────────────────────────────────────────────────────────────────────
// Nicola, 10/12/2026: «migliora il modo in cui si spiegano le caselle dei lavori trovati dei senior». Le righe vere
// mettono la fonte e i percorsi dei file in mezzo alla frase («quella online (133 caratteri, database 9/12) cita pane e
// miele … (app/store/[id]/layout.tsx:89-95)»): la prova si legge a fatica e il percorso a Nicola non serve. Qui la
// frase si divide in tre, senza perdere niente (scrittura-umana, Regola 2-bis: il numero resta con la sua fonte):
//   - la prova, ripulita: quello che il senior ha visto;
//   - le fonti, dette in fondo alla prova, sempre visibili;
//   - i dettagli tecnici (percorsi del codice, righe, sigle), per chi esegue il lavoro.
// Si spostano solo le parentesi intere: una frase non si taglia mai a metà.

/** Un file di codice, una riga di codice, una sigla interna, un indirizzo, un codice esadecimale: roba per chi esegue. */
const PEZZI_TECNICI = [
  "`[^`]*`",
  "`",
  String.raw`[\w.\[\]-]*\/[\w.\[\]\/-]*\.(?:tsx?|jsx?|mjs|cjs|sql|sh|py|css)\b`,
  String.raw`\b[\w-]+\.(?:tsx?|jsx?|mjs|cjs|sql|sh|py|css)\b`,
  String.raw`\bAR-\d+`,
  String.raw`\bt-[0-9a-f]{6}\b`,
  String.raw`https?:\/\/\S+`,
  String.raw`\b[A-Z][A-Z0-9]*_[A-Z0-9_]{2,}\b`,
  String.raw`^\s*[0-9a-f]{6,}\s*$`,
  String.raw`^\s*righe?\s+\d+(?:\s*[-–]\s*\d+)?\s*$`,
];
const RE_TECNICO = new RegExp(PEZZI_TECNICI.join("|"), "u");
const RE_TECNICO_TUTTI = new RegExp(PEZZI_TECNICI.join("|"), "gu");
/** Le parole che legano due pezzi tecnici: «lib/a.ts:5 contro lib/b.ts:59», «vedi components/Pay.tsx». */
const LEGANTI_TECNICI = /(?<![\p{L}])(?:vedi|cfr|contro|e|in|riga|righe|file|nel|nella|di|del|al|alle)(?![\p{L}])/giu;

/** true se il pezzo è fatto solo di roba tecnica: percorsi, codici, sigle, e le parole che li legano. */
function eTecnico(pezzo: string): boolean {
  if (!RE_TECNICO.test(pezzo)) return false;
  return !pezzo.replace(RE_TECNICO_TUTTI, " ").replace(LEGANTI_TECNICI, " ").replace(/[\s\d:,;.()\[\]\/«»"'’—–-]+/gu, "");
}

// Dove l'ha visto, per pezzi: un pezzo è una fonte se COMINCIA come una fonte («database del sito», «letto dall'AD il
// 10/12», «STATO.md», «9/12 03:15») e non dice un fatto. Prima bastava una parola dentro la parentesi: «(il conto in
// banca è a zero)» o «(133 caratteri, database 9/12)» finivano fra le fonti, e il fatto spariva dalla frase (collaudo
// del 10/12).
const DAVANTI_ALLA_FONTE =
  /^(?:e|ed|o|font[ei]\s*:|vedi|il|lo|la|l['’]|i|gli|le|nel|nello|nella|nei|negli|nelle|sul|sullo|sulla|sui|sugli|sulle|dal|dallo|dalla|dai|dagli|dalle|da|in)(?![\p{L}])\s*/iu;
const FONTE_DATA =
  /^(?:(?:oggi|ieri|il|del|al|alle)\s+)*\d{1,2}\/\d{1,2}(?:\/\d{2,4})?(?:\s+(?:alle\s+)?\d{1,2}[:.]\d{2})?$|^(?:alle\s+)?\d{1,2}[:.]\d{2}$|^(?:oggi|ieri)$/iu;
const FONTE_LETTURA = /^(?:lett[oaie]|vist[oaie]|verificat[oaie]|controllat[oaie]|misurat[oaie]|guardat[oaie]|contat[oaie])(?![\p{L}])/iu;
const FONTE_DOCUMENTO = /^[\w.-]+\.(?:md|json|csv|ya?ml|txt|pdf)(?::\d+(?:\s*[-–]\s*\d+)?)?(?![\p{L}])/iu;
const FONTE_PAROLA = new RegExp(
  "^(?:" +
    [
      "database", "db", String.raw`tabell[ae]`, "registro", "memoria", "foglio", "calendario", String.raw`ricerch[ae]`, "log",
      "lettura", String.raw`card\s+\d+`, String.raw`voce\s+del`, String.raw`numeri\s+chiave`,
      String.raw`conto\s+(?:del|della|dei|di|dell['’])`, String.raw`dati\s+(?:del|della|dei|di|dal|dalla|Stripe|PostHog|GA4)`,
      String.raw`pagina\s+(?:«|del|della|di)`, "Search Console", "PostHog", "Stripe", "GA4", "Google Analytics",
    ].join("|") +
    String.raw`)(?![\p{L}])`,
  "iu",
);
/** Un pezzo con un verbo dice un fatto, anche se comincia come una fonte: «il registro fiscale scade il 31/12». */
const DICE_UN_FATTO = /(?<![\p{L}])(?:è|e'|sono|era|erano|scade|scadono|ha|hanno|non|fa|fanno|resta|restano|costa|costano|vale|manca|mancano|serve|servono|c['’]è)(?![\p{L}])/iu;

function eFonte(pezzo: string): boolean {
  let x = pezzo.trim();
  for (let i = 0; i < 3; i++) {
    const y = x.replace(DAVANTI_ALLA_FONTE, "").trim();
    if (y === x) break;
    x = y;
  }
  if (!x) return false;
  if (FONTE_DATA.test(x) || FONTE_LETTURA.test(x)) return true;
  // STATO in maiuscolo è il file della memoria; «stato» minuscolo è una parola qualunque («lo stato è «nuovo»»).
  return (FONTE_DOCUMENTO.test(x) || FONTE_PAROLA.test(x) || /^STATO(?![\p{L}])/u.test(x)) && !DICE_UN_FATTO.test(x);
}
const eSoloData = (pezzo: string) => FONTE_DATA.test(pezzo.trim().replace(DAVANTI_ALLA_FONTE, "").trim());
/** Oltre questa lunghezza una parentesi è un pezzo del ragionamento, non una fonte: resta dov'è. */
const MAX_PARENTESI_SPOSTATA = 180;
/** Una parentesi subito dopo una di queste parole è parte della frase: «dipende da (NEXT_PUBLIC_APP_URL)». */
const PREPOSIZIONE_IN_CODA =
  /(?:^|\s)(?:da|di|in|su|a|con|per|tra|fra|contro|verso|del|della|dello|dei|delle|degli|nel|nella|nello|nei|nelle|negli|dal|dalla|dallo|dai|dalle|dagli|sul|sulla|sullo|sui|sulle|sugli|al|alla|allo|ai|alle|agli)\s*$/iu;

export type PerchePulito = { vista: string; fonti: string[]; tecnici: string[] };

/** Le parentesi di primo livello di un testo, con la loro posizione. Una parentesi che non si chiude resta testo. */
function parentesi(t: string): { da: number; a: number; dentro: string }[] {
  const fuori: { da: number; a: number; dentro: string }[] = [];
  let apre = -1;
  let livello = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "(") {
      if (livello === 0) apre = i;
      livello++;
    } else if (t[i] === ")" && livello > 0) {
      livello--;
      if (livello === 0) fuori.push({ da: apre, a: i + 1, dentro: t.slice(apre + 1, i) });
    }
  }
  return fuori;
}

/** I pezzi di una parentesi, divisi da virgole e punti e virgola, fuori da «» e da parentesi dentro. «11,95» resta intero. */
function pezzi(g: string): string[] {
  const fuori: string[] = [];
  let livello = 0;
  let da = 0;
  for (let i = 0; i < g.length; i++) {
    const ch = g[i];
    if (ch === "(" || ch === "«") livello++;
    else if ((ch === ")" || ch === "»") && livello > 0) livello--;
    else if ((ch === "," || ch === ";") && livello === 0 && (i + 1 >= g.length || /\s/.test(g[i + 1]))) {
      fuori.push(g.slice(da, i));
      da = i + 1;
    }
  }
  fuori.push(g.slice(da));
  return fuori.map((x) => x.trim()).filter(Boolean);
}

/** Spazi e segni rimasti storti dopo aver tolto una parentesi: «il 09/12 ; tutti» → «il 09/12; tutti». */
function ricuci(t: string): string {
  return (
    t
      .replace(/\s+/g, " ")
      .replace(/\s+([,;:.!?»)])/g, "$1")
      .replace(/([(«])\s+/g, "$1")
      .replace(/«»|\(\)/g, "")
      .replace(/\s+([,;:.!?»)])/g, "$1")
      .replace(/([,;:])(?=[.;,])/g, "")
      // In testa via i segni rimasti, ma il meno di un numero resta: «-40% di ordini» (collaudo del 10/12).
      .replace(/^(?:[\s,;:.—–]|-(?!\d))+/u, "")
      .replace(/\s+/g, " ")
      .trim()
  );
}

/**
 * Il perché di un lavoro trovato, diviso fra la prova, le fonti e i dettagli tecnici. Funzione pura: la casella la
 * mostra, la prova `ufficio-caccia.test.mts` la gira sulle righe vere del 9/12. Una parentesi si guarda pezzo per
 * pezzo: le fonti e i codici escono, i fatti restano nella frase, dentro la loro parentesi.
 */
export function pulisciPerche(perche: string): PerchePulito {
  const t = String(perche ?? "");
  const fonti: string[] = [];
  const tecnici: string[] = [];
  let vista = "";
  let da = 0;
  for (const p of parentesi(t)) {
    const g = p.dentro.trim();
    if (!g || Array.from(g).length > MAX_PARENTESI_SPOSTATA || PREPOSIZIONE_IN_CODA.test(t.slice(0, p.da))) continue;
    const parti = pezzi(g).map((x) => ({ x, tipo: eTecnico(x) ? "tecnico" : eFonte(x) ? "fonte" : "fatto" }));
    // Una data da sola è una fonte solo accanto a un'altra fonte («STATO, 9/12 03:15»). Fra i fatti è un fatto:
    // «(16/11, 23/11 e 01/12, fermi da 8 a 23 giorni)» sono i giorni degli ordini, non dove li ha letti.
    const fonteVera = parti.some((q) => q.tipo === "fonte" && !eSoloData(q.x));
    const conFatti = parti.some((q) => q.tipo === "fatto");
    for (const q of parti) if (q.tipo === "fonte" && conFatti && !fonteVera && eSoloData(q.x)) q.tipo = "fatto";
    if (!parti.some((q) => q.tipo !== "fatto")) continue;
    const fatti = parti.filter((q) => q.tipo === "fatto").map((q) => q.x);
    tecnici.push(...parti.filter((q) => q.tipo === "tecnico").map((q) => q.x.replace(/^(?:vedi|cfr\.?)\s+/iu, "")));
    const diFonte = parti.filter((q) => q.tipo === "fonte").map((q) => q.x.replace(/^\s*font[ei]\s*:\s*/iu, "").replace(/^e\s+/u, ""));
    if (diFonte.length) fonti.push(diFonte.join(", "));
    // Al posto della parentesi uno spazio, perché «3 ordini(database)fermi» non diventi «3 ordinifermi»; i fatti restano.
    vista += t.slice(da, p.da) + (fatti.length ? ` (${fatti.join(", ")}) ` : " ");
    da = p.a;
  }
  vista = ricuci(vista + t.slice(da));
  // Un pezzo tecnico in coda, dopo l'ultimo trattino («… da ieri — components/Footer.tsx:34»): va con gli altri dettagli.
  const coda = vista.match(/\s+[—–-]\s+(?!.*\s[—–-]\s)(.+?)[.;,]?$/u);
  if (coda && eTecnico(coda[1])) {
    tecnici.push(coda[1]);
    vista = ricuci(vista.slice(0, coda.index));
  }
  // Il perché fatto solo di roba tecnica («app/sitemap.ts:18», «lib/a.ts:5 contro lib/b.ts:59»): è tutto per chi
  // esegue, la prova sta nel titolo.
  if (vista && eTecnico(vista.replace(/[.;,]+$/, ""))) {
    tecnici.push(vista.replace(/[.;,]+$/, ""));
    vista = "";
  }
  return { vista, fonti, tecnici };
}

// «Nicola», ma non «Nicola Rossi»: un altro Nicola non è il proprietario. Il cognome si toglie prima, con una regola
// senza «i»: con «i» la lettera maiuscola vale anche minuscola, e «Nicola dice» sembrava un cognome.
const NICOLA = "Nicola";
const UN_ALTRO_NICOLA = /Nicola(?=\s+(?!Rotaru(?![\p{L}]))\p{Lu}\p{Ll}+)/gu;
const ASPETTA_NICOLA: RegExp[] = [
  // «appena Nicola dice se…», «quando Nicola decide», «finché Nicola non conferma»: una parola che deve ancora arrivare.
  new RegExp(
    String.raw`(?<![\p{L}])(?:appena|quando|se|finché|finche|dopo\s+che|prima\s+che|aspett\p{L}*\s+che|attend\p{L}*\s+che|in\s+attesa\s+che)\s+` +
      NICOLA +
      String.raw`\s+(?:non\s+)?(?:dic[ea]|decid[ea]|conferm[ai]|sceglie|scelga|rispond[ea]|firm[ai]|approv[ai]|chiarisc[ea]|d[àa]|dia|ha\s+deciso)(?![\p{L}])`,
    "iu",
  ),
  // «Nicola deve decidere il prezzo»
  new RegExp(NICOLA + String.raw`\s+(?:deve|dovrebbe|dovrà)\s+(?:ancora\s+)?(?:dire|decidere|confermare|scegliere|rispondere|firmare|approvare|chiarire|dare)(?![\p{L}])`, "iu"),
  // «Portare a Nicola…», «Sollecitare a Nicola la firma», «chiedere a Nicola»
  new RegExp(
    String.raw`(?<![\p{L}])(?:portare|porta|porti|segnalare|segnala|sollecitare|sollecita|chiedere|chiedi|proporre|proponi|mostrare|mostra|sottoporre|sottoponi|domandare|domanda|ricordare|ricorda)\s+a\s+` +
      NICOLA,
    "iu",
  ),
  // «serve la firma di Nicola», «aspetta l'ok di Nicola», «in attesa della firma di Nicola»
  new RegExp(
    String.raw`(?<![\p{L}])(?:serve|servono|manca|mancano|aspett\p{L}*|attend\p{L}*|attesa)\s+(?:(?:del(?:la|lo)?|dell['’]|la|il|l['’]|una|un)\s*)?(?:[\p{L}'’]+\s+){0,2}?(?:di|da)\s+` +
      NICOLA,
    "iu",
  ),
  // I senior danno del tu a Nicola: «serve la tua firma», «aspetta il tuo sì», «manca una tua risposta»
  /(?<![\p{L}])(?:serve|servono|manca|mancano|aspett\p{L}*|attend\p{L}*|in\s+attesa\s+de\p{L}*)\s+(?:la\s+tua|il\s+tuo|una\s+tua|un\s+tuo|tua|tuo)\s+(?:firma|sì|si|decisione|risposta|scelta|ok|conferma|approvazione|parola|via\s+libera)(?![\p{L}])/iu,
  /(?<![\p{L}])da\s+approvare(?![\p{L}])/iu,
];

/**
 * true se il lavoro aspetta una parola di Nicola prima di partire: «appena Nicola dice se sono prove», «Portare a
 * Nicola la contraddizione», «serve la tua firma», un titolo che comincia con «Decidi se…». La casella lo dice, così la
 * risposta va con «Rispondi». Solo forme che chiedono qualcosa: «Nicola ha deciso il 7/12» o «Nicola firma le card il
 * venerdì» sono storia, non una domanda.
 */
export function aspettaNicola(l: Pick<LavoroTrovato, "titolo" | "perche">): boolean {
  const titolo = String(l.titolo ?? "");
  const t = `${titolo} ${String(l.perche ?? "")}`.replace(UN_ALTRO_NICOLA, "N.");
  return /^(?:decidi|scegli\s+(?:se|tra|fra))(?![\p{L}])/iu.test(titolo.trim()) || ASPETTA_NICOLA.some((re) => re.test(t));
}

/** Chi lo fa, detto dentro una frase: «l'AD» per l'AD, il nome per un senior. */
const chiFa = (nome: string) => (nome === "AD" ? "l'AD" : nome);

/**
 * Cosa succede se Nicola preme «Affidalo» e manda il compito, per colore. È quello che il compito chiede davvero al
 * senior: compitoPer gli scrive il colore e «prima ricontrolla che il motivo sia ancora vero»; le REGOLE di
 * preparaCompito dicono che quello che tocca soldi veri, clienti o negozi reali, o la produzione si prepara e si accoda,
 * senza eseguirlo, di qualunque colore sia. Il collaudo del 10/12 ha visto la frase di prima promettere «lo fa da
 * solo» su «Chiama Pane Quotidiano», che invece aspetta la firma: la frase ora lo dice.
 */
export function seLoAffidi(colore: Colore, nome: string): string {
  const chi = chiFa(nome);
  const prima = `Quando mandi il compito, ${chi} ricontrolla che sia ancora vero.`;
  const tocca =
    "Quello che tocca negozi, clienti veri, soldi o il sito vero lo prepara soltanto: lo trovi fra le cose da approvare, e parte con la tua firma.";
  if (colore === "verde") return `${prima} È verde, cioè si può disfare e tocca poco: un controllo, un'analisi o una bozza li fa da solo. ${tocca}`;
  if (colore === "giallo") return `${prima} È giallo, cioè un impatto medio che si può ancora correggere: lo fa e te lo dice nella risposta. ${tocca}`;
  return `${prima} È rosso, cioè tocca soldi, clienti veri o la legge: prepara tutto ma non fa partire niente. Parte solo con la tua firma, fra le cose da approvare.`;
}

/**
 * La prima lettera maiuscola: la prova sta sotto un'etichetta, e si legge come una frase intera. Non su un nome di
 * senior («seo l'ha passato…») né su un percorso («lib/dominio-unico.ts»): lì la maiuscola sbaglia il nome.
 */
function maiuscola(t: string, nomi: string[] = []): string {
  const primo = (t.trim().match(/^[«"“‘'(]*([^\s,;:]+)/u)?.[1] ?? "").toLowerCase();
  if (!primo || /[\/_]|\.\p{L}/u.test(primo) || nomi.some((n) => n && n.toLowerCase() === primo)) return t;
  return t.replace(/^([«"“‘'(\s]*)(\p{Ll})/u, (_, a: string, b: string) => a + b.toUpperCase());
}

/**
 * Il perché di un passaggio è scritto per il senior che lo riceve («seo te l'ha passato… non hai scritto niente»):
 * nella casella lo legge Nicola, quindi si dice in terza persona.
 */
function perNicola(vista: string, senior: string): string {
  return vista
    .replace(/(?<![\p{L}])te l['’]ha passato(?![\p{L}])/u, senior === "AD" ? "l'ha passato all'AD" : `l'ha passato a ${senior}`)
    .replace(/(?<![\p{L}])non hai scritto niente(?![\p{L}])/u, `${chiFa(senior)} non ha scritto niente`);
}

/**
 * Tutto quello che la casella dice di un lavoro, in parole: il titolo, la prova, le fonti, i dettagli, cosa cambia, e
 * se aspetta una parola di Nicola. Anche il titolo e «Cosa cambia» possono portare una parentesi tecnica o una fonte
 * («il negozio di prova Raquel Cafè (ffb27af9) è nella sitemap»): vanno con le altre, la frase resta pulita.
 */
export function spiegaLavoro(
  l: Pick<LavoroTrovato, "titolo" | "perche" | "cambia"> & Partial<Pick<LavoroTrovato, "senior" | "da" | "fonte">>,
): PerchePulito & { titolo: string; cambia: string; aspettaTe: boolean } {
  const titolo = String(l.titolo ?? "");
  const nomi = [l.senior ?? "", l.da ?? ""];
  const t = pulisciPerche(titolo);
  const p = pulisciPerche(String(l.perche ?? ""));
  const c = pulisciPerche(String(l.cambia ?? ""));
  const vista = l.fonte === "passaggio" && l.senior ? perNicola(p.vista, l.senior) : p.vista;
  return {
    // Un titolo che fosse solo un percorso resta com'era: senza titolo la casella non dice niente.
    titolo: maiuscola(t.vista || titolo, nomi),
    vista: maiuscola(vista, nomi),
    fonti: [...t.fonti, ...p.fonti, ...c.fonti],
    tecnici: [...(t.vista ? t.tecnici : []), ...p.tecnici, ...c.tecnici],
    cambia: maiuscola(c.vista, nomi),
    aspettaTe: aspettaNicola({ titolo, perche: String(l.perche ?? "") }),
  };
}

// ─── IL QUADRO DELLA CASELLA (Nicola, 11/12/2026: «migliora ulteriormente le schede dei lavori trovati dai senior e
// rendile più da leggere per me e poter capire velocemente il quadro della situazione») ─────────────────────────────
// Con 98 lavori aperti la casella mostrava una scheda e mezza per schermata: per capire dove stava il lavoro bisognava
// leggerle tutte. Il quadro le conta prima di mostrarle — per colore, quante aspettano una parola di Nicola, quante
// promesse sono scadute, in quale stanza dell'ufficio stanno — e ogni numero diventa un filtro.

/** La stanza dell'ufficio di chi deve fare il lavoro: l'AD sta in Direzione, chi non ha una stanza va all'AD. */
export const STANZA_AD = "Direzione";

/** Cosa si guarda nella casella: tutti, un colore, quelli che aspettano Nicola, una stanza. */
export type FiltroTrovati = { colore?: Colore | null; aspettaTe?: boolean; stanza?: string | null };

export type QuadroTrovati = {
  totale: number;
  perColore: Record<Colore, number>;
  /** Aspettano una parola di Nicola prima di partire (vedi aspettaNicola). */
  aspettanoTe: number;
  /** Nessuno li ha ancora presi: si affidano. */
  daAffidare: number;
  /** Presi da un senior o affidati con un compito. */
  inCorso: number;
  /** La data promessa è passata. */
  scaduti: number;
  /** Le stanze, dalla più carica; a parità prima quella con più rossi, poi per nome. */
  stanze: { stanza: string; n: number; rossi: number }[];
};

/** La stanza di un lavoro: quella di chi lo deve fare, oppure la Direzione se il lavoro va all'AD. */
export function stanzaDelLavoro(l: Pick<LavoroTrovato, "senior">, stanzaDi: (senior: string) => string | undefined): string {
  return (l.senior !== "AD" && stanzaDi(l.senior)) || STANZA_AD;
}

/** Il quadro dei lavori che riceve (la casella gli passa quelli della scheda «Da fare»). Puro: niente data, niente rete. */
export function quadroTrovati(
  lavori: readonly Pick<LavoroTrovato, "senior" | "colore" | "stato" | "titolo" | "perche" | "promessa">[],
  stanzaDi: (senior: string) => string | undefined,
): QuadroTrovati {
  const perColore: Record<Colore, number> = { rosso: 0, giallo: 0, verde: 0 };
  const stanze = new Map<string, { stanza: string; n: number; rossi: number }>();
  let aspettanoTe = 0;
  let daAffidare = 0;
  let inCorso = 0;
  let scaduti = 0;
  for (const l of lavori) {
    // Un colore che non è dei tre (una riga scritta male, un dato vecchio) non diventa «NaN» nei conti: conta nel totale.
    if (l.colore in perColore) perColore[l.colore]++;
    if (aspettaNicola(l)) aspettanoTe++;
    if (l.stato === "nuovo") daAffidare++;
    else if (l.stato === "preso" || l.stato === "affidato") inCorso++;
    if ((l.promessa?.ritardo ?? 0) > 0) scaduti++;
    const s = stanzaDelLavoro(l, stanzaDi);
    const x = stanze.get(s) ?? { stanza: s, n: 0, rossi: 0 };
    x.n++;
    if (l.colore === "rosso") x.rossi++;
    stanze.set(s, x);
  }
  return {
    totale: lavori.length,
    perColore,
    aspettanoTe,
    daAffidare,
    inCorso,
    scaduti,
    stanze: [...stanze.values()].sort((a, b) => b.n - a.n || b.rossi - a.rossi || a.stanza.localeCompare(b.stanza, "it")),
  };
}

/** I lavori che passano il filtro, nello stesso ordine. Un filtro vuoto li lascia tutti. */
export function filtraTrovati<T extends Pick<LavoroTrovato, "senior" | "colore" | "titolo" | "perche">>(
  lavori: readonly T[],
  filtro: FiltroTrovati,
  stanzaDi: (senior: string) => string | undefined,
): T[] {
  return lavori.filter(
    (l) =>
      (!filtro.colore || l.colore === filtro.colore) &&
      (!filtro.aspettaTe || aspettaNicola(l)) &&
      (!filtro.stanza || stanzaDelLavoro(l, stanzaDi) === filtro.stanza),
  );
}

const PAROLE_COLORE: Record<Colore, [string, string]> = { rosso: ["rosso", "rossi"], giallo: ["giallo", "gialli"], verde: ["verde", "verdi"] };
/** «1 rosso», «14 rossi». */
export const quantiDiColore = (n: number, c: Colore) => `${n} ${PAROLE_COLORE[c][n === 1 ? 0 : 1]}`;

/**
 * Il quadro in due frasi, da leggere in tre secondi: «98 lavori da fare: 14 rossi, 40 gialli, 44 verdi. 9 aspettano
 * una tua parola, 3 promesse sono scadute.» Un colore a zero non si dice; la seconda frase solo se c'è qualcosa.
 */
export function fraseQuadro(q: QuadroTrovati): string {
  if (!q.totale) return "Nessun lavoro da fare.";
  const colori = COLORI.filter((c) => q.perColore[c] > 0).map((c) => quantiDiColore(q.perColore[c], c));
  const prima = `${q.totale === 1 ? "1 lavoro da fare" : `${q.totale} lavori da fare`}: ${colori.join(", ")}.`;
  const seconda = [
    q.aspettanoTe ? (q.aspettanoTe === 1 ? "1 aspetta una tua parola" : `${q.aspettanoTe} aspettano una tua parola`) : "",
    // «In ritardo sul giorno promesso», non «promessa scaduta» (Nicola, 11/12/2026: «che sia più semplice per capire»).
    q.scaduti ? (q.scaduti === 1 ? "1 è in ritardo sul giorno promesso" : `${q.scaduti} sono in ritardo sul giorno promesso`) : "",
  ].filter(Boolean);
  return seconda.length ? `${prima} ${seconda.join(", ")}.` : prima;
}

/**
 * Cosa succede se lo affidi, in una riga, per la riga chiusa della casella e per la legenda dei colori. La frase intera
 * (seLoAffidi) resta nella scheda aperta. Stesse promesse: il verde e il giallo che toccano negozi, clienti veri o
 * soldi aspettano comunque la firma (collaudo del 10/12).
 */
export function seLoAffidiBreve(colore: Colore): string {
  if (colore === "rosso") return "Prepara tutto; parte solo con la tua firma.";
  if (colore === "giallo") return "Lo fa e te lo dice; quello che tocca negozi, clienti veri o soldi aspetta la tua firma.";
  return "Controlli, analisi e bozze li fa da solo; quello che tocca negozi, clienti veri o soldi aspetta la tua firma.";
}
