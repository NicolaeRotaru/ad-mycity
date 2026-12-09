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
  perche: string;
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
};

/** Un compito dell'ufficio, ridotto a quello che serve qui (vedi CompitoUfficio in ./compito). */
export type CompitoMinimo = { id: string; aggiornato: string; stato: string; chi: string; squadra: boolean; testo: string; esito: string | null; risposta: string | null };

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
  if (lettere.length > max) t = lettere.slice(0, max - 1).join("").trimEnd() + "…";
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

function giorno(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso.slice(0, 10);
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "numeric" }).formatToParts(new Date(t)).map((x) => [x.type, x.value]),
  );
  return `${p.day}/${p.month}`;
}

/** Il testo pronto da affidare: il segno, cosa, perché. Il resto (colori, consulto) lo aggiunge preparaCompito. */
export function compitoPer(l: Pick<LavoroTrovato, "id" | "titolo" | "perche" | "da" | "fonte" | "senior">): string {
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
  return (
    `(${MARCA_COMPITO} ${l.id}) Lavoro trovato ${chi}: ${l.titolo}.` +
    (l.perche ? `\nPerché: ${l.perche}` : "") +
    `\nFallo come dice il tuo mansionario. Prima ricontrolla che il motivo sia ancora vero: se non lo è più, dillo e fermati.`
  );
}

/**
 * Il compito che fa cercare lavoro a un senior (il tasto «Trova lavoro da solo» del suo profilo). Non esegue
 * niente: guarda, e risponde con una riga TROVATO per ogni lavoro. Le righe arrivano nella casella dell'ufficio.
 */
export function compitoCaccia(senior: string): string {
  return (
    `Caccia al lavoro: guarda il tuo campo e trova da solo fino a 3 lavori che nessuno ti ha chiesto e che fanno crescere MyCity. ` +
    `Parti dal numero che possiedi in OKR-Squadra, dalle tue sentinelle, dal registro della squadra e dai dati veri. ` +
    `Non eseguirli: per ognuno scrivi una riga sola, così: «TROVATO: giallo · Chiama il fornaio per confermare l'ordine — il motivo, con un numero vero e la sua fonte». ` +
    `Il colore è quello dei tre colori. Il titolo attacca con un verbo, senza sigle né percorsi. ` +
    `Se non trovi niente che valga, scrivi «TROVATO: niente» e perché.` +
    (senior && senior !== "AD" ? "" : " Se sei l'AD, metti davanti al titolo il senior che lo deve fare: «TROVATO: @seo · verde · …».")
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ① IL REGISTRO DEI LAVORI TROVATI — scritto dai senior
// ─────────────────────────────────────────────────────────────────────────────

export const TIPO_TROVATO = "TROVATO";
export const TIPO_CHIUSO = "CHIUSO";
export const TIPO_PRESO = "PRESO";

/** La riga che il programma aggiunge in fondo al registro. Lancia un errore che dice cosa non va. */
export function rigaTrovato(i: { senior: string; titolo: string; perche: string; colore: string; quando: string; roster: Set<string> }): { riga: string; id: string } {
  const chi = String(i.senior ?? "").replace(/^@/, "").trim();
  if (chi !== "AD" && !i.roster.has(chi)) throw new Error(`«${chi}» non è nella squadra (.claude/agents): un dipendente inventato non trova lavori`);
  const colore = leggiColore(i.colore);
  if (!colore) throw new Error(`colore «${i.colore}» non valido: usa verde, giallo o rosso`);
  const titolo = pulisci(i.titolo, 140);
  if (Array.from(titolo).length < 8) throw new Error("il titolo è troppo corto: dì cosa va fatto, con un verbo («Chiama il fornaio per…»)");
  if (/\bAR-\d+|`|\b[\w.-]+\/[\w./-]*\.(?:md|mjs|js|cjs|ts|tsx|json|sh|sql|yml|yaml)\b|(?:^|\s)\/[\w-]+\/|https?:\/\//.test(titolo))
    throw new Error("il titolo si legge a voce: niente sigle AR-, percorsi o codice. Mettili nel perché");
  const perche = pulisci(i.perche, 320);
  if (Array.from(perche).length < 12) throw new Error("manca il perché: un lavoro trovato senza prova (un numero, una fonte) non è un lavoro trovato");
  const id = segnoDi(chi, titolo);
  return { riga: `- ${i.quando} · @${chi} · ${TIPO_TROVATO} · ${colore} · ${titolo} — ${perche} · ${id}`, id };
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
  if (!Number.isFinite(d) || giornoRoma(Date.parse(`${entro}T12:00:00Z`)) !== entro) throw new Error(`«${entro}» non è un giorno: scrivi la data come 2026-12-12`);
  if (d < 0) throw new Error(`il ${giornoCorto(entro)} è già passato: una promessa si fa per un giorno che deve ancora venire`);
  if (d > GIORNI_PROMESSA_MAX) throw new Error(`${d} giorni sono troppi per una promessa: spezza il lavoro in pezzi da massimo ${GIORNI_PROMESSA_MAX} giorni`);
  const motivo = i.motivo ? pulisci(i.motivo, 200) : "";
  return `- ${i.quando} · @${chi} · ${TIPO_PRESO} · ${i.id} · entro ${entro}${motivo ? ` · ${motivo}` : ""}`;
}

type Scritto = { id: string; senior: string; titolo: string; perche: string; colore: Colore; quando: string; n?: number };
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
    const { titolo, perche } = divide(corpo.join(" - "));
    if (!titolo) continue;
    const senior = normalizzaChi(r.reparto, roster);
    trovati.push({ id: segno ?? segnoDi(senior, titolo), senior, titolo, perche, colore, quando: iso, n });
  }
  return { trovati, chiusi, presi };
}

// ─────────────────────────────────────────────────────────────────────────────
// ② LE RIGHE «TROVATO:» NELLE RISPOSTE DEI COMPITI
// ─────────────────────────────────────────────────────────────────────────────

const RE_RIGA_TROVATO = /^[\s>*•-]*(?:\d{1,2}[.)]\s*)?(?:🔎\s*)?\**TROVATO\**\s*:\s*(.+)$/gimu;
const NIENTE = /^(niente|nessuno|nessuna novit|nessun nuovo|nessun altro|nessun lavoro|nulla|non ho trovato|non trovo|-)(?=$|[^\p{L}]|à)/iu;
/** La riga modello della Carta ricopiata com'è («<colore> · <un lavoro…>»): ha ancora i segnaposto, non è un lavoro. */
const SEGNAPOSTO = /<[^<>]{2,60}>/u;
/** «🟡 giallo», «🟡», «giallo»: il colore in testa, in qualunque delle tre forme. */
const RE_COLORE_TESTA = /^(?:(🔴|🟡|🟢)\s*)?(rosso|giallo|verde)?\s*(?:·|-|:)\s*/iu;

/** Dalla risposta di un compito, le righe «TROVATO: [@senior ·] [colore ·] titolo — perché». */
export function trovatiNellaRisposta(c: CompitoMinimo, roster: Set<string>): Scritto[] {
  const testo = c.risposta || c.esito || "";
  const fuori: Scritto[] = [];
  for (const m of testo.matchAll(RE_RIGA_TROVATO)) {
    let resto = m[1].replace(/\*\*/g, "").trim();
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
    const { titolo, perche } = divide(pulisci(resto, 480));
    // Le stesse soglie del registro: un lavoro senza titolo vero o senza prova non è un lavoro trovato.
    if (Array.from(titolo).length < 8 || Array.from(perche).length < 12) continue;
    const s = senior ?? (!c.squadra && (roster.has(c.chi) || c.chi === "AD") ? c.chi : "AD");
    fuori.push({ id: segnoDi(s, titolo), senior: s, titolo: pulisci(titolo, 140), perche: pulisci(perche, 320), colore, quando: c.aggiornato });
  }
  return fuori;
}

const RE_RIGA_PRESO = /^[\s>*•-]*(?:\d{1,2}[.)]\s*)?\**PRESO\**\s*:\s*(.+)$/gimu;

/**
 * Dalla risposta di un compito, le promesse «PRESO: [@senior ·] t-xxxxxx entro AAAA-MM-GG [· perché]».
 * Un compito dell'ufficio gira dove la memoria non si pubblica: senza questa riga la promessa si perdeva (collaudo
 * del 9/12). Valgono le regole del comando `prendo`, contate dal giorno della risposta: una riga che lì sarebbe
 * rifiutata qui si scarta.
 */
export function presiNellaRisposta(c: CompitoMinimo, roster: Set<string>): Preso[] {
  const testo = c.risposta || c.esito || "";
  const ms = Date.parse(c.aggiornato);
  if (!Number.isFinite(ms)) return [];
  const oggi = giornoRoma(ms);
  const fuori: Preso[] = [];
  for (const m of testo.matchAll(RE_RIGA_PRESO)) {
    const resto = m[1].replace(/\*\*|`/g, "").trim();
    const id = resto.match(RE_SEGNO)?.[0];
    const entro = resto.match(/\bentro\s+(\d{4}-\d{2}-\d{2})\b/)?.[1];
    if (!id || !entro || SEGNAPOSTO.test(resto)) continue;
    const nome = resto.match(/^@([a-z0-9-]+)/i)?.[1]?.toLowerCase();
    const chi = nome && roster.has(nome) ? nome : !c.squadra && (roster.has(c.chi) || c.chi === "AD") ? c.chi : "AD";
    const motivo =
      resto
        .split("·")
        .map((x) => x.trim())
        .filter((x) => x && !x.startsWith("@") && !RE_SEGNO.test(x) && !/^entro\s/.test(x))
        .join(" - ") || null;
    try {
      rigaPreso({ senior: chi, id, entro, quando: c.aggiornato, oggi, motivo, roster });
    } catch {
      continue;
    }
    fuori.push({ id, chi, entro, quando: new Date(ms).toISOString(), motivo: motivo ? pulisci(motivo, 200) : null, n: 0 });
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

type DaiDati = Omit<LavoroTrovato, "stato" | "compito" | "esito" | "quando" | "promessa">;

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
      perche: `Nessun ordine da almeno 14 giorni: ${elenco(fermi.map((n) => `${n.nome} (${n.ultimo_ordine_giorni} giorni)`))}. Un negozio che non vende se ne va.`,
    });
  }
  if (mai.length) {
    const nomi = mai.map((n) => n.nome);
    aggiungi("mai", nomi, {
      senior: "onboarding-negozi",
      colore: "giallo",
      titolo: mai.length === 1 ? `Porta ${nomi[0]} al suo primo ordine` : `Porta al primo ordine i ${mai.length} negozi che non ne hanno ancora ricevuto uno`,
      perche: `${mai.length === 1 ? "È iscritto" : `Sono iscritti ${mai.length} negozi`} e non ${mai.length === 1 ? "ha" : "hanno"} mai ricevuto un ordine: ${elenco(nomi)}. Prima di tutto va capito cosa manca alla vetrina.`,
    });
  }
  if (calo.length) {
    const nomi = calo.map((n) => n.nome);
    aggiungi("calo", nomi, {
      senior: "account-negozi",
      colore: "giallo",
      titolo: calo.length === 1 ? `Capisci perché calano gli ordini di ${nomi[0]}` : `Capisci perché calano gli ordini di ${calo.length} negozi`,
      perche: `Ordini degli ultimi 30 giorni in calo di almeno il 40% sul mese prima: ${elenco(calo.map((n) => `${n.nome} (${n.trend_pct}%)`))}.`,
    });
  }
  if (voti.length) {
    const nomi = voti.map((n) => n.nome);
    aggiungi("voti", nomi, {
      senior: "customer-success",
      colore: "giallo",
      titolo: voti.length === 1 ? `Recupera i clienti scontenti di ${nomi[0]}` : `Recupera i clienti scontenti di ${voti.length} negozi`,
      perche: `Voto medio delle recensioni sotto 3,5 su 5: ${elenco(voti.map((n) => `${n.nome} (${String(n.recensione_media).replace(".", ",")})`))}.`,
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
        `Un prodotto finito ma in vetrina fa un ordine che non si può consegnare. Il catalogo non dice di quale negozio sono: prima togli quelli dei negozi di prova.`,
    });
  }
  return fuori;
}

// ─────────────────────────────────────────────────────────────────────────────
// LA CACCIA — tutto insieme, con lo stato di ognuno
/** Ancora da fare: nessuno l'ha finito né chiuso. */
export const aperto = (l: Pick<LavoroTrovato, "stato">) => l.stato === "nuovo" || l.stato === "preso" || l.stato === "affidato";
// ─────────────────────────────────────────────────────────────────────────────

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
  const tutti = new Map<string, Omit<LavoroTrovato, "stato" | "compito" | "esito" | "promessa">>();
  const metti = (l: Omit<LavoroTrovato, "stato" | "compito" | "esito" | "promessa">) => {
    const c = tutti.get(l.id);
    // Lo stesso lavoro trovato due volte: resta la prima volta, che è quando è stato visto.
    if (!c || Date.parse(l.quando) < Date.parse(c.quando)) tutti.set(l.id, l);
  };

  const reg = input.registro == null ? null : leggiRegistro(input.registro, roster, aIso);
  for (const s of reg?.trovati ?? []) metti({ ...s, da: null, fonte: "senior" });
  for (const c of input.compiti ?? []) for (const s of trovatiNellaRisposta(c, roster)) metti({ ...s, da: null, fonte: "compito" });
  for (const p of input.sala ? passaggiNelVuoto(input.sala, roster, aIso, adesso) : []) {
    const corto = pulisci(p.testo, 160);
    metti({
      id: p.id,
      senior: p.a,
      da: p.da,
      titolo: `Raccogli il lavoro che ti ha passato ${p.da}`,
      perche: `${p.da === "AD" ? "L'AD" : p.da} te l'ha passato il ${giorno(p.quando)}${corto ? `: «${corto}»` : ""}. Da allora nel registro della squadra non hai scritto niente.`,
      colore: "giallo",
      fonte: "passaggio",
      quando: p.quando,
    });
  }
  if (input.marketplace) for (const d of trovatiNeiDati(input.marketplace)) metti({ ...d, quando: ora });

  // Un CHIUSO vale solo per le volte che il lavoro era stato trovato PRIMA: lo stesso lavoro ritrovato dopo
  // (le recensioni nuove, il check-in del mese dopo) si riapre. Collaudo del 9/12: restava chiuso per sempre.
  // Il registro si legge in ordine di tempo; nello stesso minuto vale l'ordine in cui le righe sono scritte.
  const dopoDi = (a: { ms: number; n: number }, b: { ms: number; n: number }) => a.ms > b.ms || (a.ms === b.ms && a.n > b.n);
  const chiusi = new Map<string, Chiuso & { ms: number }>();
  for (const c of reg?.chiusi ?? []) {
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
  const presiCompito = new Map<string, Set<string>>();
  const tuttePromesse: Preso[] = [...(reg?.presi ?? [])];
  for (const c of input.compiti ?? []) {
    const ps = presiNellaRisposta(c, roster);
    if (ps.length) presiCompito.set(c.id, new Set(ps.map((p) => p.id)));
    for (const p of ps) tuttePromesse.push({ ...p, n: Number.MAX_SAFE_INTEGER });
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
        l = { ...l, perche: r.perche, colore: r.colore, quando: new Date(riviste[0].ms).toISOString() };
      }
      // Il compito che l'ha preso porta il segno: il più recente decide.
      const presi = (input.compiti ?? [])
        .filter((c) => c.testo.includes(l.id) && (!dopo.length || Date.parse(c.aggiornato) > chiusoMs))
        .sort((a, b) => Date.parse(b.aggiornato) - Date.parse(a.aggiornato));
      const c = presi[0];
      // Un compito finito che risponde «PRESO: … entro …» ha preso il lavoro, non l'ha fatto.
      if (c?.stato === "fatto" && !presiCompito.get(c.id)?.has(l.id)) {
        stato = "fatto";
        esito = c.esito;
        const ms = Date.parse(c.aggiornato);
        finito = Number.isFinite(ms) ? giornoRoma(ms) : oggi;
      } else if (c && (c.stato === "in_attesa" || c.stato === "in_corso")) stato = "affidato";
    }
    // La parola data. Per un lavoro aperto contano le promesse fatte dopo l'ultima chiusura; per uno chiuso,
    // quelle fatte prima. L'ultima vale; le altre sono le volte che la data è stata spostata.
    const valide = (promesseDi.get(l.id) ?? [])
      .filter((p) => !ch || (stato === "chiuso" ? !dopoDi(p, ch) : dopoDi(p, ch)))
      .sort((a, b) => a.ms - b.ms || a.n - b.n);
    const ultima = valide[valide.length - 1];
    // Una data spostata quando era già passata resta una data mancata: la promessa nuova non la cancella.
    const saltate = valide.slice(0, -1).filter((p, i) => giorniTra(p.entro, giornoRoma(valide[i + 1].ms)) > 0).length;
    const promessa: Promessa | null = ultima
      ? {
          entro: ultima.entro,
          chi: ultima.chi,
          quando: ultima.quando,
          motivo: ultima.motivo,
          spostata: valide.length - 1,
          saltate,
          ritardo: Math.max(0, giorniTra(ultima.entro, finito ?? oggi) || 0),
        }
      : null;
    if (promessa && stato === "nuovo") stato = "preso";
    return { ...l, stato, esito, promessa, compito: compitoPer(l) };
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
