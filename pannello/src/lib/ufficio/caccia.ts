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
/** nuovo = nessuno l'ha ancora preso · affidato = c'è un compito aperto · fatto = il compito è finito · chiuso = chiuso nel registro. */
export type StatoTrovato = "nuovo" | "affidato" | "fatto" | "chiuso";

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
export type Marketplace = { negozi: NegozioSalute[] | null; scorteZero: { nome: string }[] | null };

export type Fonti = { registro: boolean | null; sala: boolean | null; compiti: boolean | null; marketplace: boolean | null };

export type Caccia = {
  ora: string;
  lavori: LavoroTrovato[];
  /** true = letta · false = guardata e assente · null = non letta (non si può dire che non ci sia niente). */
  fonti: Fonti;
  conteggi: { nuovi: number; affidati: number; fatti: number; chiusi: number; perColore: Record<Colore, number> };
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
const PESO_STATO: Record<StatoTrovato, number> = { nuovo: 0, affidato: 1, fatto: 2, chiuso: 3 };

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

/** Il testo pronto da affidare: cosa, perché, e il segno in fondo. Il resto (colori, consulto) lo aggiunge preparaCompito. */
export function compitoPer(l: Pick<LavoroTrovato, "id" | "titolo" | "perche" | "da" | "fonte" | "senior">): string {
  const chi =
    l.fonte === "marketplace"
      ? "dai dati del marketplace"
      : l.fonte === "passaggio" && l.da
        ? `da un passaggio di ${l.da}`
        : l.senior === "AD"
          ? "dall'AD"
          : "da te";
  return (
    `Lavoro trovato ${chi}: ${l.titolo}.` +
    (l.perche ? `\nPerché: ${l.perche}` : "") +
    `\nFallo come dice il tuo mansionario. Prima ricontrolla che il motivo sia ancora vero: se non lo è più, dillo e fermati.` +
    ` (${MARCA_COMPITO} ${l.id})`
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

/** La riga che il programma aggiunge in fondo al registro. Lancia un errore che dice cosa non va. */
export function rigaTrovato(i: { senior: string; titolo: string; perche: string; colore: string; quando: string; roster: Set<string> }): { riga: string; id: string } {
  const chi = String(i.senior ?? "").replace(/^@/, "").trim();
  if (chi !== "AD" && !i.roster.has(chi)) throw new Error(`«${chi}» non è nella squadra (.claude/agents): un dipendente inventato non trova lavori`);
  const colore = leggiColore(i.colore);
  if (!colore) throw new Error(`colore «${i.colore}» non valido: usa verde, giallo o rosso`);
  const titolo = pulisci(i.titolo, 140);
  if (Array.from(titolo).length < 8) throw new Error("il titolo è troppo corto: dì cosa va fatto, con un verbo («Chiama il fornaio per…»)");
  if (/\bAR-\d+|`|\b[\w.-]+\/[\w./-]+\.(?:md|mjs|ts|tsx|json)\b/.test(titolo))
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

type Scritto = { id: string; senior: string; titolo: string; perche: string; colore: Colore; quando: string };
type Chiuso = { id: string; quando: string; esito: string };

/** Legge il registro: i lavori trovati e le chiusure. Le righe che non hanno la forma giusta si scartano. */
export function leggiRegistro(testo: string | null, roster: Set<string>, aIso: (v: string) => string): { trovati: Scritto[]; chiusi: Chiuso[] } {
  const trovati: Scritto[] = [];
  const chiusi: Chiuso[] = [];
  for (const r of leggiSala(testo, "cartellino")) {
    const iso = aIso(r.ts);
    if (r.tipo === TIPO_CHIUSO) {
      const id = r.msg.match(RE_SEGNO)?.[0];
      if (!id) continue;
      chiusi.push({ id, quando: iso, esito: r.msg.replace(id, "").replace(/^[\s·-]+/, "").trim() });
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
    trovati.push({ id: segno ?? segnoDi(senior, titolo), senior, titolo, perche, colore, quando: iso });
  }
  return { trovati, chiusi };
}

// ─────────────────────────────────────────────────────────────────────────────
// ② LE RIGHE «TROVATO:» NELLE RISPOSTE DEI COMPITI
// ─────────────────────────────────────────────────────────────────────────────

const RE_RIGA_TROVATO = /^[\s>*•-]*(?:🔎\s*)?\**TROVATO\**\s*:\s*(.+)$/gimu;
const NIENTE = /^(niente|nessuno|nessun lavoro|nulla|-)\b/i;

/** Dalla risposta di un compito, le righe «TROVATO: [@senior ·] [colore ·] titolo — perché». */
export function trovatiNellaRisposta(c: CompitoMinimo, roster: Set<string>): Scritto[] {
  const testo = c.risposta || c.esito || "";
  const fuori: Scritto[] = [];
  for (const m of testo.matchAll(RE_RIGA_TROVATO)) {
    let resto = m[1].replace(/\*\*/g, "").trim();
    if (!resto || NIENTE.test(resto)) continue;
    let senior: string | null = null;
    const chi = resto.match(/^@([a-z0-9-]+)\s*(?:·|-|:)\s*/i);
    if (chi) {
      const nome = chi[1].toLowerCase();
      if (roster.has(nome)) senior = nome;
      resto = resto.slice(chi[0].length);
    }
    const col = resto.match(/^(🔴|🟡|🟢|rosso|giallo|verde)\s*(?:·|-|:)\s*/i);
    const colore = col ? leggiColore(col[1]) ?? "giallo" : "giallo";
    if (col) resto = resto.slice(col[0].length);
    const { titolo, perche } = divide(pulisci(resto, 480));
    if (Array.from(titolo).length < 8) continue;
    const s = senior ?? (!c.squadra && (roster.has(c.chi) || c.chi === "AD") ? c.chi : "AD");
    fuori.push({ id: segnoDi(s, titolo), senior: s, titolo: pulisci(titolo, 140), perche: pulisci(perche, 320), colore, quando: c.aggiornato });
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

/** I negozi di prova non sono lavoro: «PROVA - Raquel Cafè» resta fuori dai conti. */
export const E_DI_PROVA = (nome: string) => /^\s*(prova|test|demo)\b/i.test(nome);

function elenco(nomi: string[], quanti = 5): string {
  const primi = nomi.slice(0, quanti).join(", ");
  return nomi.length > quanti ? `${primi} e altri ${nomi.length - quanti}` : primi;
}

type DaiDati = Omit<LavoroTrovato, "stato" | "compito" | "esito" | "quando">;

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
  if (scorte.length) {
    aggiungi("scorte", scorte, {
      senior: "operations",
      colore: "verde",
      titolo: scorte.length === 1 ? `Controlla «${scorte[0]}», finito in magazzino` : `Controlla i ${scorte.length} prodotti finiti in magazzino`,
      perche: `Scorta a zero nel catalogo: ${elenco(scorte.map((s) => `«${s}»`))}. Un prodotto finito ma in vetrina fa un ordine che non si può consegnare.`,
    });
  }
  return fuori;
}

// ─────────────────────────────────────────────────────────────────────────────
// LA CACCIA — tutto insieme, con lo stato di ognuno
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
  const tutti = new Map<string, Omit<LavoroTrovato, "stato" | "compito" | "esito">>();
  const metti = (l: Omit<LavoroTrovato, "stato" | "compito" | "esito">) => {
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

  const chiusi = new Map((reg?.chiusi ?? []).map((c) => [c.id, c]));
  const lavori: LavoroTrovato[] = [...tutti.values()].map((l) => {
    let stato: StatoTrovato = "nuovo";
    let esito: string | null = null;
    const ch = chiusi.get(l.id);
    if (ch) {
      stato = "chiuso";
      esito = ch.esito || null;
    } else {
      // Il compito che l'ha preso porta il segno: il più recente decide.
      const presi = (input.compiti ?? [])
        .filter((c) => c.testo.includes(l.id))
        .sort((a, b) => Date.parse(b.aggiornato) - Date.parse(a.aggiornato));
      const c = presi[0];
      if (c?.stato === "fatto") {
        stato = "fatto";
        esito = c.esito;
      } else if (c && (c.stato === "in_attesa" || c.stato === "in_corso")) stato = "affidato";
    }
    return { ...l, stato, esito, compito: compitoPer(l) };
  });

  lavori.sort(
    (a, b) =>
      PESO_STATO[a.stato] - PESO_STATO[b.stato] ||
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
      affidati: lavori.filter((l) => l.stato === "affidato").length,
      fatti: lavori.filter((l) => l.stato === "fatto").length,
      chiusi: lavori.filter((l) => l.stato === "chiuso").length,
      perColore,
    },
  };
}
