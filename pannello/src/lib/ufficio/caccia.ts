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
  /**
   * L'ultima riga PRESO di un compito che non vale (data che non si legge, già passata, oltre 60 giorni, spostata senza
   * dire perché). Il lavoro resta preso: chi l'ha scritta l'ha preso davvero. Si mostra, così la data si riscrive.
   */
  promessaNonValida: PromessaNonValida | null;
};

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
  // Il titolo sta sulla riga dopo, come in `rispostaPer`: sulla riga del segno, un titolo con «preso … entro» ricopiato
  // dal senior nella risposta diventava una promessa, e il lavoro fatto restava «preso» (sessione «Rispondi», 9/12).
  return (
    `(${MARCA_COMPITO} ${l.id}) Lavoro trovato ${chi}.` +
    `\nIl lavoro: ${l.titolo}.` +
    (l.perche ? `\nPerché: ${l.perche}` : "") +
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
export function rispostaPer(l: Pick<LavoroTrovato, "id" | "titolo" | "perche">, testo: string): string {
  const righe = pulisciRisposta(testo).split("\n");
  let blocco = righe.map((r) => (r.trim() ? DICE + r : "")).join("\n");
  // Tante righe corte gonfierebbero il compito oltre il tetto: allora diventano una riga sola, divise da « / »; e se
  // anche così è troppo (centinaia di righe di una lettera), divise da uno spazio, che non allunga niente.
  const piene = righe.filter((r) => r.trim());
  if (blocco.length > MAX_RISPOSTA + 400) blocco = DICE + piene.join(" / ");
  if (blocco.length > MAX_RISPOSTA + 400) blocco = DICE + piene.join(" ");
  const componi = (titolo: string, perche: string) =>
    `(${MARCA_COMPITO} ${l.id}) Nicola risponde a un lavoro che hai trovato.` +
    `\nIl lavoro: ${titolo}.` +
    (perche ? `\nIl motivo che avevi scritto: ${perche}` : "") +
    `\nLa risposta di Nicola:\n${blocco}` +
    `\nRiparti da qui. Quello che dice Nicola corregge il lavoro trovato e vale più di quello che avevi scritto: rifallo come lo chiede lui, ` +
    `come dice il tuo mansionario. Se dopo la sua risposta il lavoro non va più fatto, chiudilo con la riga «CHIUSO: t-xxxxxx · com'è finita», ` +
    // Il segno vero non si ricopia nell'esempio: una risposta che ripete il compito chiuderebbe il lavoro da sola.
    `col segno scritto qui in testa al posto di t-xxxxxx.`;
  // I tetti sono quelli del registro (140 e 320). Se il compito passasse comunque il tetto, cede prima il motivo.
  const pieno = componi(pulisci(l.titolo, 140), pulisci(l.perche, 320));
  return pieno.length <= TETTO_COMPITO ? pieno : componi(pulisci(l.titolo, 140), "");
}

/**
 * Il compito che fa cercare lavoro a un senior (il tasto «Trova lavoro da solo» del suo profilo). Non esegue
 * niente: guarda, e risponde con una riga TROVATO per ogni lavoro. Le righe arrivano nella casella dell'ufficio.
 */
export function compitoCaccia(senior: string): string {
  return CACCIA + (senior && senior !== "AD" ? "" : " Se sei l'AD, metti davanti al titolo il senior che lo deve fare: «TROVATO: @seo · verde · …».");
}

/** Il testo della caccia per un senior, senza la riga per l'AD: lo usa anche il turno dei senior (lib/ufficio/turno). */
export const CACCIA =
  `Caccia al lavoro: guarda il tuo campo e trova da solo fino a 3 lavori che nessuno ti ha chiesto e che fanno crescere MyCity. ` +
  `Parti dal numero che possiedi in OKR-Squadra, dalle tue sentinelle, dal registro della squadra e dai dati veri. ` +
  `Non eseguirli: per ognuno scrivi una riga sola, così: «TROVATO: giallo · Chiama il fornaio per confermare l'ordine — il motivo, con un numero vero e la sua fonte». ` +
  `Il colore è quello dei tre colori. Il titolo attacca con un verbo, senza sigle né percorsi. ` +
  `Se non trovi niente che valga, scrivi «TROVATO: niente» e perché.`;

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
  if (!Number.isFinite(d) || giornoRoma(Date.parse(`${entro}T12:00:00Z`)) !== entro) throw new Error(`«${entro}» non è un giorno: scrivi la data come AAAA-MM-GG`);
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
    if (Array.from(titolo).length < 8 || Array.from(perche).length < 12 || eNiente(titolo)) continue;
    const s = senior ?? (!c.squadra && (roster.has(c.chi) || c.chi === "AD") ? c.chi : "AD");
    fuori.push({ id: segnoDi(s, titolo), senior: s, titolo: pulisci(titolo, 140), perche: pulisci(perche, 320), colore, quando: c.aggiornato });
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
  const tutti = new Map<string, Omit<LavoroTrovato, "stato" | "compito" | "esito" | "promessa" | "promessaNonValida">>();
  const metti = (l: Omit<LavoroTrovato, "stato" | "compito" | "esito" | "promessa" | "promessaNonValida">) => {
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
        l = { ...l, perche: r.perche, colore: r.colore, quando: new Date(riviste[0].ms).toISOString() };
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
