import { CORSIA_LAVORI } from "../memoria-ferma";

/** La corsia che prende i lavori dalla coda. `worker:ultimo` da solo batte anche quando è viva solo la chat. */
export const CHIAVE_BATTITO_LAVORI = `worker:ultimo:${CORSIA_LAVORI}`;

/**
 * L'UFFICIO — chi fa cosa, calcolato SOLO dai dati veri (Nicola, 6/12/2026).
 *
 * Funzione pura, senza import del Pannello: la prova `lib/ufficio-stato.test.mts` la esegue davvero con `node --test`.
 *
 * Tre fonti, tutte già scritte dalla macchina:
 *   ① la SALA-OPERATIVA del vault: righe «data · @reparto · FACCIO|FATTO|PASSO-A|SERVE|RIVEDI · testo»;
 *   ② la tabella `lavori` della memoria: stato e `esperto` (vuoto = l'AD, che fa girare il worker);
 *   ③ `chiusura-loop.json`: l'ultimo ESITO scritto da ogni senior nel suo quaderno.
 *
 * La regola che tiene tutto: un omino si muove solo se una di queste fonti dice che è successo qualcosa.
 * Chi non ha mai lavorato siede sbiadito, fermo e a schermo spento. Chi è fermo da giorni dorme alla scrivania. Un ufficio sempre
 * animato sarebbe più bello, ma racconterebbe una bugia.
 */

export type StatoSenior =
  | "lavora" // ha un lavoro in corso, o ha scritto FACCIO nelle ultime 6 ore
  | "aspetta-te" // ha chiesto una decisione a Nicola (SERVE, RIVEDI, PASSO-A Nicola) negli ultimi 3 giorni
  | "consegnato" // ha scritto FATTO, o ha passato il lavoro a un collega, nelle ultime 24 ore
  | "errore" // un suo lavoro è finito in errore nelle ultime 24 ore
  | "sveglio" // ha fatto qualcosa negli ultimi 7 giorni
  | "dorme" // ha lavorato, ma più di 7 giorni fa
  | "mai"; // nessuna traccia in nessuna fonte

/** Una riga della SALA-OPERATIVA o del CARTELLINO (stessa forma: «data · @chi · TIPO · testo»). */
export type RigaSala = { ts: string; reparto: string; tipo: string; msg: string; fonte?: "sala" | "cartellino" };
export type LavoroLeggero = {
  created_at: string;
  updated_at: string;
  stato: string;
  tipo: string;
  esperto: string | null;
};
export type Quaderno = { reparto: string; righe_esito?: number; ultimo_esito?: string | null };

export type Traccia = { quando: string; cosa: string; fonte: "sala" | "cartellino" | "lavori" | "quaderno" };

export type SchedaSenior = {
  nome: string;
  stato: StatoSenior;
  ultima: Traccia | null;
  esiti: number | null;
  verso?: string | null; // a chi ha passato il lavoro (nome del collega o «nicola»)
};

export type TipoEvento = "inizia" | "consegna" | "passa" | "affida" | "chiede" | "errore" | "annullato" | "in-coda" | "nota";

/**
 * Una riga AFFIDA-A: la scrive da sola la guardia di prima della mossa quando l'AD chiama un senior (dall'11/12/2026).
 * Conta per i fili e per le ultime mosse. NON conta come riga scritta a mano nel registro, né come traccia nel battito:
 * chi conta tutte le righe la scambierebbe per lavoro segnato dall'AD (collaudo dell'11/12, catalogo I-36).
 */
export const eAffido = (tipo: string) => /^AFFIDA/i.test(String(tipo ?? "").trim());
export type Evento = { quando: string; chi: string; tipo: TipoEvento; verso: string | null; testo: string; fonte: "sala" | "cartellino" | "lavori" };

export type Coda = {
  /** null = la tabella risponde ma il conteggio esatto no: «non so», non zero. */
  in_attesa: number | null;
  in_corso: number;
  errore: number;
  /** Contati sulla tabella intera, non sulle ultime righe; null = non letti. */
  fatti_7g: number | null;
  annullati_7g: number | null;
};

/** Un filo della pianta: a chi ha chiesto lavoro, quante volte e l'ultima volta (ISO). */
export type Filo = { a: string; volte: number; ultima: string };

export type Ufficio = {
  ora: string;
  senior: SchedaSenior[];
  coda: Coda;
  /** Chi scrive nel registro della squadra: righe per autore, e l'ultima riga. */
  registro: { righe: number; perChi: Record<string, number>; ultima: string | null };
  eventi: Evento[];
  /**
   * Chi ha chiesto lavoro a chi negli ultimi GIORNI_FILI giorni (Nicola, 11/12/2026): la chiave è chi chiede, i fili
   * sono i colleghi, dal più recente. Contano gli affidi (AFFIDA-A, scritti da soli a ogni chiamata dell'AD), i
   * passaggi (PASSO-A) e le richieste d'aiuto o di revisione a un collega (SERVE, RIVEDI). Nicola non è un filo:
   * le richieste a lui stanno nella coda delle firme.
   */
  fili: Record<string, Filo[]>;
  /**
   * La prima riga AFFIDA-A del cartellino (ISO), null se non ce n'è nessuna. Prima di quel giorno le chiamate non si
   * annotavano: un elenco vuoto non vuol dire «nessuno» (collaudo lente A dell'11/12: la scheda dell'AD lo affermava
   * con 21 lavori di 9 senior nella stessa finestra).
   */
  filiDal: string | null;
  fonti: { sala: boolean; lavori: boolean; quaderni: boolean };
};

const ORA = 3_600_000;
const GIORNO = 24 * ORA;
/** Le soglie, in chiaro: sono quelle scritte sopra in StatoSenior. */
export const SOGLIE = { lavora: 6 * ORA, aspetta: 3 * GIORNO, consegnato: GIORNO, errore: GIORNO, sveglio: 7 * GIORNO };
/** Quante mosse rivede la riproduzione: 21, un numero della serie di Fibonacci (8-13-21-34). */
export const MOSSE_DA_RIVEDERE = 21;
/** I fili guardano un mese: chi ha chiesto lavoro a chi negli ultimi 30 giorni, non da sempre. */
export const GIORNI_FILI = 30;

/**
 * Il worker (il programma sul server che prende i lavori dalla coda) è vivo se ha battuto negli ultimi
 * 6 minuti: la stessa soglia di /api/worker-salute (0,1 ore). Senza worker un compito dato dall'ufficio
 * aspetta in coda, e la pagina lo deve dire accanto al pulsante.
 * Il battito è quello della corsia che prende i lavori (`worker:ultimo:all`), non quello di chiunque.
 * `letto` = la tabella delle impostazioni ha risposto. Se non ha risposto, un battito mancante non vuol
 * dire «spento»: `vivo: null`, cioè «non so». (Prima si guardava se si leggeva la coda: con la coda
 * leggibile e le impostazioni no, la pagina diceva «spento» senza saperlo — collaudo del 7/12/2026.)
 */
/**
 * Legge il battito del worker dalla corsia GIUSTA e dice se è vivo. `leggi` è la lettura di un'impostazione
 * (in produzione `leggiImpostazione` di store.ts): passata da fuori, così la prova può controllare QUALE
 * chiave si chiede, e non solo cosa si fa col valore.
 */
export async function battitoWorker(
  leggi: (chiave: string) => Promise<{ letto: boolean; valore: string | null }>,
  adesso: number,
): Promise<{ ultimo: string | null; vivo: boolean | null }> {
  const b = await leggi(CHIAVE_BATTITO_LAVORI).catch(() => ({ letto: false, valore: null }));
  return statoWorker(b.valore, adesso, b.letto);
}

export function statoWorker(battito: string | null | undefined, adesso: number, letto: boolean): { ultimo: string | null; vivo: boolean | null } {
  const ms = battito ? Date.parse(battito) : NaN;
  if (!Number.isFinite(ms)) return { ultimo: null, vivo: letto ? false : null };
  return { ultimo: new Date(ms).toISOString(), vivo: adesso - ms <= 6 * 60_000 };
}

/** «@tech (×3, sfondo)» → «tech»; «@ad» → «AD»; «Nicola» → «nicola»; esperto vuoto → «AD». */
export function normalizzaChi(raw: string | null | undefined, roster: Set<string>): string {
  const s = String(raw ?? "")
    .trim()
    .replace(/^@/, "")
    .split(/[\s(]/)[0]
    .toLowerCase();
  if (!s || s === "ad") return "AD";
  if (s === "nicola") return "nicola";
  if (roster.has(s)) return s;
  // Processi della macchina senza un senior («metabolizzazione», «cadenza», «ritmo»…): li fa girare l'AD.
  return "AD";
}

/** Legge la SALA-OPERATIVA (o il CARTELLINO) come fa /api/agenti-live: solo righe vere, non gli esempi in backtick. */
export function leggiSala(testo: string | null, fonte: "sala" | "cartellino" = "sala"): RigaSala[] {
  if (!testo) return [];
  // Il segnaposto vale solo nella SALA e solo a inizio riga: una timbratura che lo contiene nel testo
  // non deve poter nascondere le righe che la precedono.
  const segno = "<!-- La squadra scrive qui sotto";
  const da = fonte !== "sala" ? -1 : testo.startsWith(segno) ? 0 : testo.lastIndexOf("\n" + segno);
  const canale = da >= 0 ? testo.slice(da) : testo;
  const righe: RigaSala[] = [];
  for (const raw of canale.split("\n")) {
    const line = raw.trim();
    if (!line.startsWith("- ")) continue;
    const corpo = line.slice(2);
    if (corpo.startsWith("`")) continue;
    const parts = corpo.split("·");
    if (parts.length < 4) continue;
    const ts = parts[0].trim();
    if (!/^\d{4}-\d{2}-\d{2}/.test(ts)) continue;
    righe.push({ ts, reparto: parts[1].trim(), tipo: parts[2].trim().toUpperCase(), msg: parts.slice(3).join("·").trim(), fonte });
  }
  return righe;
}

const PAROLA_STATO: Record<string, string> = {
  in_attesa: "arriva in coda",
  in_corso: "parte",
  fatto: "è finito",
  errore: "si è fermato con un errore",
  annullato: "è stato annullato",
};

/** `n` è l'ordine di arrivo: a parità di minuto vince la riga scritta dopo (timbra scrive al minuto). */
type Segnale = { t: number; n: number; quando: string; cosa: string; fonte: Traccia["fonte"]; tipo: TipoEvento | "esito"; verso: string | null; vivo?: boolean };

/**
 * A chi è rivolta una SERVE (chiedo aiuto) o una RIVEDI (chiedo una revisione): «🔴 Nicola — …», «@Nicola»,
 * «Da Nicola: …» → Nicola; «@finanza — …» → il collega. Senza un destinatario chiaro, nessuno: la riga
 * resta una nota, e non mette nessuno in fila alla porta di Nicola.
 */
export function destinatario(msg: string, roster: Set<string>): string | null {
  const testa = msg.replace(/[*_`]/g, "").slice(0, 48);
  if (/(^|[^\p{L}])@?nicola([^\p{L}]|$)/iu.test(testa)) return "nicola";
  const m = testa.match(/@([a-z0-9-]+)/i);
  const nome = m?.[1].toLowerCase();
  return nome && roster.has(nome) ? nome : null;
}

export function calcolaUfficio(input: {
  roster: string[];
  sala: RigaSala[] | null;
  lavori: LavoroLeggero[] | null;
  quaderni: Quaderno[] | null;
  /** Conteggi esatti dalla tabella `lavori` (la route li legge a parte): vincono sulle righe passate. */
  conteggi?: { in_attesa: number | null; fatti_7g: number | null; annullati_7g: number | null };
  /** Converte una data del vault («2026-11-16 01:41», ora di Piacenza) in un istante ISO. */
  aIso: (vault: string) => string;
  adesso: number;
}): Ufficio {
  const { roster, aIso, adesso } = input;
  const rosterSet = new Set(roster);
  const segnali = new Map<string, Segnale[]>();
  const eventi: (Evento & { t: number; n: number })[] = [];
  let n = 0;
  const perChi: Record<string, number> = {};
  let ultimaSala: { t: number; iso: string } | null = null;
  const fili = new Map<string, Map<string, { volte: number; t: number; iso: string }>>();
  let primoAffido: { t: number; iso: string } | null = null;
  const aggiungi = (chi: string, s: Omit<Segnale, "n">) => {
    if (chi === "nicola") return;
    if (!segnali.has(chi)) segnali.set(chi, []);
    segnali.get(chi)!.push({ ...s, n: n++ });
  };

  for (const r of input.sala ?? []) {
    const iso = aIso(r.ts);
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) continue;
    const chi = normalizzaChi(r.reparto, rosterSet);
    let tipo: TipoEvento = "nota";
    let verso: string | null = null;
    let versoFilo: string | null = null;
    let testo = r.msg;
    if (r.tipo.startsWith("FACCIO")) tipo = "inizia";
    else if (r.tipo.startsWith("FATTO")) tipo = "consegna";
    else if (r.tipo.startsWith("PASSO") || eAffido(r.tipo)) {
      const [primo, ...resto] = r.msg.split("·");
      verso = normalizzaChi(primo, rosterSet);
      // «PASSO-A @collega» che non è nella squadra: resta un passaggio all'AD, non un omino inventato.
      // Un affido non è un passaggio: il collega lavora subito, nessuno dei due va in sala riunioni, chi chiama
      // non «ha consegnato» (collaudo dell'11/12: con «passa» tutti finivano in sala e i fili sparivano).
      tipo = eAffido(r.tipo) ? "affida" : verso === "nicola" ? "chiede" : "passa";
      testo = resto.join("·").trim() || r.msg;
      // Per i fili vale solo un AD scritto davvero: un nome fuori squadra non diventa un filo verso l'AD.
      if (verso === "AD" && !/^\s*@?ad\s*$/i.test(primo)) versoFilo = null;
      else versoFilo = verso;
    } else if (r.tipo.startsWith("SERVE") || r.tipo.startsWith("RIVEDI")) {
      // Aiuto o revisione: in fila da Nicola solo se è a lui che lo si chiede; a un collega si va alla scrivania.
      verso = destinatario(r.msg, rosterSet);
      tipo = verso ? "chiede" : "nota";
      versoFilo = verso;
    }
    const fonte = r.fonte ?? "sala";
    if (eAffido(r.tipo) && (!primoAffido || t < primoAffido.t)) primoAffido = { t, iso };
    if (versoFilo && versoFilo !== "nicola" && versoFilo !== chi && t >= adesso - GIORNI_FILI * GIORNO && t <= adesso + 10 * 60_000) {
      const miei = fili.get(chi) ?? new Map<string, { volte: number; t: number; iso: string }>();
      const f = miei.get(versoFilo);
      if (!f) miei.set(versoFilo, { volte: 1, t, iso });
      else {
        f.volte++;
        if (t > f.t) Object.assign(f, { t, iso });
      }
      fili.set(chi, miei);
    }
    aggiungi(chi, { t, quando: iso, cosa: testo, fonte, tipo, verso });
    if (!eAffido(r.tipo)) {
      // Chi scrive nel registro: solo le righe scritte da qualcuno, non quelle della guardia.
      perChi[chi] = (perChi[chi] ?? 0) + 1;
      if (!ultimaSala || t > ultimaSala.t) ultimaSala = { t, iso };
    }
    eventi.push({ t, n: n++, quando: iso, chi, tipo, verso, testo, fonte });
  }

  const coda: Coda = { in_attesa: 0, in_corso: 0, errore: 0, fatti_7g: null, annullati_7g: null };
  for (const l of input.lavori ?? []) {
    const chi = normalizzaChi(l.esperto, rosterSet);
    if (l.stato === "in_attesa") coda.in_attesa = (coda.in_attesa ?? 0) + 1;
    if (l.stato === "in_corso") coda.in_corso++;
    if (l.stato === "errore") coda.errore++;
    const tNascita = Date.parse(l.created_at);
    const tAgg = Date.parse(l.updated_at || l.created_at);
    const nome = `il lavoro «${l.tipo || "senza nome"}»`;
    if (Number.isFinite(tNascita)) {
      eventi.push({ t: tNascita, n: n++, quando: l.created_at, chi, tipo: "in-coda", verso: null, testo: `${nome} arriva in coda`, fonte: "lavori" });
    }
    if (!Number.isFinite(tAgg) || l.stato === "in_attesa") continue;
    const tipo: TipoEvento =
      l.stato === "in_corso" ? "inizia" : l.stato === "fatto" ? "consegna" : l.stato === "errore" ? "errore" : "annullato";
    const testo = `${nome} ${PAROLA_STATO[l.stato] ?? l.stato}`;
    // Un annullamento non è lavoro di nessuno: si vede sulla coda, non sposta un omino.
    if (tipo !== "annullato") aggiungi(chi, { t: tAgg, quando: l.updated_at, cosa: testo, fonte: "lavori", tipo, verso: null, vivo: l.stato === "in_corso" });
    eventi.push({ t: tAgg, n: n++, quando: l.updated_at, chi, tipo, verso: null, testo, fonte: "lavori" });
  }

  if (input.conteggi) {
    // Il conteggio esatto non è arrivato: le righe lette sono solo le ultime, e non si spacciano per il totale.
    coda.in_attesa = input.conteggi.in_attesa;
    coda.fatti_7g = input.conteggi.fatti_7g;
    coda.annullati_7g = input.conteggi.annullati_7g;
  }

  const esitiPer = new Map<string, number>();
  for (const q of input.quaderni ?? []) {
    const chi = normalizzaChi(q.reparto, rosterSet);
    if (chi !== q.reparto && !(chi === "AD" && /^ad$/i.test(q.reparto))) continue; // quaderni senza senior: fuori
    esitiPer.set(chi, Number(q.righe_esito) || 0);
    if (!q.ultimo_esito) continue;
    const iso = aIso(q.ultimo_esito);
    const t = Date.parse(iso);
    if (Number.isFinite(t)) aggiungi(chi, { t, quando: iso, cosa: "ha scritto un esito nel suo quaderno", fonte: "quaderno", tipo: "esito", verso: null });
  }

  const scheda = (nome: string): SchedaSenior => {
    // Una data nel futuro (orologio sbagliato, riga scritta a mano) non dice niente di adesso.
    const tutti = (segnali.get(nome) ?? []).filter((s) => s.t <= adesso + 10 * 60_000).sort((a, b) => b.t - a.t || b.n - a.n);
    const ultimo = tutti[0] ?? null;
    const eta = (s: Segnale) => adesso - s.t;
    let stato: StatoSenior = "mai";
    let verso: string | null = null;
    // L'ordine conta: un lavoro in corso vince su tutto, poi la domanda a Nicola, poi il resto.
    // Un lavoro «in corso» da più di 6 ore è un orfano rimasto in tabella, non uno che lavora.
    const inCorso = tutti.find((s) => s.vivo && eta(s) <= SOGLIE.lavora);
    // L'ultimo ATTO (non l'esito del quaderno, che è una nota scritta dopo): decide lavora/consegnato/errore.
    const atto = tutti.find((s) => s.tipo !== "esito") ?? null;
    // FACCIO conta solo se dopo non ha già scritto FATTO, passato il lavoro o chiesto qualcosa.
    const faccio = atto && atto.tipo === "inizia" && (atto.fonte === "sala" || atto.fonte === "cartellino") && eta(atto) <= SOGLIE.lavora ? atto : null;
    const chiede = tutti.find((s) => s.tipo === "chiede" && s.verso === "nicola" && eta(s) <= SOGLIE.aspetta);
    if (inCorso || faccio) stato = "lavora";
    else if (chiede) {
      stato = "aspetta-te";
      verso = "nicola";
    } else if (atto && atto.tipo === "errore" && eta(atto) <= SOGLIE.errore) stato = "errore";
    else if (atto && (atto.tipo === "consegna" || atto.tipo === "passa") && eta(atto) <= SOGLIE.consegnato) {
      stato = "consegnato";
      verso = atto.verso;
    } else if (ultimo && eta(ultimo) <= SOGLIE.sveglio) stato = "sveglio";
    else if (ultimo) stato = "dorme";
    const mostra =
      (stato === "lavora" ? inCorso ?? faccio : stato === "aspetta-te" ? chiede : stato === "errore" || stato === "consegnato" ? atto : ultimo) ?? null;
    return {
      nome,
      stato,
      ultima: mostra ? { quando: mostra.quando, cosa: mostra.cosa, fonte: mostra.fonte } : null,
      esiti: esitiPer.has(nome) ? esitiPer.get(nome)! : null,
      verso,
    };
  };

  const mosse = eventi
    .filter((e) => Number.isFinite(e.t))
    .sort((a, b) => a.t - b.t || a.n - b.n)
    .slice(-MOSSE_DA_RIVEDERE)
    .map(({ t: _t, n: _n, ...e }) => e);

  return {
    ora: new Date(adesso).toISOString(),
    senior: ["AD", ...roster].map(scheda),
    coda,
    registro: { righe: (input.sala ?? []).filter((r) => !eAffido(r.tipo)).length, perChi, ultima: ultimaSala?.iso ?? null },
    eventi: mosse,
    fili: Object.fromEntries(
      [...fili].map(([chi, miei]) => [
        chi,
        [...miei]
          .sort(([, x], [, y]) => y.t - x.t || y.volte - x.volte)
          .map(([a, f]) => ({ a, volte: f.volte, ultima: f.iso })),
      ]),
    ),
    filiDal: primoAffido?.iso ?? null,
    fonti: { sala: input.sala != null, lavori: input.lavori != null, quaderni: input.quaderni != null },
  };
}

/** Quanti fili disegna la pianta: oltre, il quadro diventa un groviglio. L'elenco intero sta nella scheda. */
export const FILI_IN_PIANTA = 8;

/** I fili di un senior come li legge la scheda; `dal` è `Ufficio.filiDal`. */
export type FiliDi = { chiesti: Filo[]; daChi: Filo[]; dal: string | null };

/**
 * I fili di un senior, nei due versi: a chi ha chiesto lavoro (`chiesti`, sono i fili della pianta) e chi l'ha chiesto
 * a lui (`daChi`, dove `a` è chi chiedeva). Dal più recente. Senza dati (porta vecchia, registro illeggibile) torna
 * null: la scheda tace invece di dire «nessuno», che sarebbe un dato inventato. Anche con i dati, un elenco vuoto
 * non dice «nessuno»: dice «nessuna chiamata annotata», e da quando (`dal`, vedi `fraseSenzaFili`).
 */
export function filiDi(fili: Record<string, Filo[]> | null | undefined, nome: string, dal: string | null = null): FiliDi | null {
  if (!fili) return null;
  const daChi = Object.entries(fili)
    .flatMap(([da, lista]) => (da === nome ? [] : lista.filter((f) => f.a === nome).map((f) => ({ a: da, volte: f.volte, ultima: f.ultima }))))
    .sort((x, y) => Date.parse(y.ultima) - Date.parse(x.ultima) || y.volte - x.volte);
  return { chiesti: (fili[nome] ?? []).filter((f) => f.a !== nome), daChi, dal };
}

const giornoDiPiacenza = (iso: string) =>
  new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "long", timeZone: "Europe/Rome" });

/** Le chiamate si annotano da meno di GIORNI_FILI giorni? Allora la finestra comincia da lì, non 30 giorni fa. */
const annotateDaPoco = (dal: string | null | undefined, adesso: number) => {
  const t = dal ? Date.parse(dal) : NaN;
  return Number.isFinite(t) && t > adesso - GIORNI_FILI * GIORNO;
};

/** Il periodo che i fili coprono davvero, per i titoli della scheda: «ultimi 30 giorni» o «dall'11 dicembre». */
export function periodoFili(dal: string | null | undefined, adesso: number): string {
  if (!annotateDaPoco(dal, adesso)) return `ultimi ${GIORNI_FILI} giorni`;
  const g = giornoDiPiacenza(dal as string);
  return /^(1|8|11) /.test(g) ? `dall'${g}` : `dal ${g}`;
}

/**
 * La frase della scheda quando un senior non ha fili. Non afferma mai «non ha chiesto lavoro a nessuno»: dice cosa è
 * stato annotato e da quando. Le chiamate si annotano da sole (la guardia pre-scrittura), ma non in tutte le sessioni:
 * dove la guardia non è montata non resta traccia (collaudo lente A dell'11/12: 3 chiamate su 3, 0 righe).
 */
export function fraseSenzaFili(dal: string | null | undefined, adesso: number): string {
  const nonTutte = "Non tutte le sessioni le annotano ancora.";
  if (!dal || !Number.isFinite(Date.parse(dal))) return `Nessuna chiamata a un collega annotata finora: la macchina le annota da sola quando chiama un senior. ${nonTutte}`;
  if (annotateDaPoco(dal, adesso)) return `Nessuna chiamata a un collega annotata ${periodoFili(dal, adesso)}, il giorno da cui la macchina le annota. ${nonTutte}`;
  return `Nessuna chiamata a un collega annotata negli ultimi ${GIORNI_FILI} giorni. ${nonTutte}`;
}

/** I colleghi che la pianta collega a chi è scelto: i più recenti, al massimo FILI_IN_PIANTA. */
export function colleghiInPianta(f: { chiesti: Filo[] } | null | undefined): string[] {
  return (f?.chiesti ?? []).slice(0, FILI_IN_PIANTA).map((x) => x.a);
}

// ── COSA DICE L'UFFICIO ─────────────────────────────────────────────────────────────────────────────
// Frasi calcolate dai numeri, mai scritte a mano: ognuna dice un fatto e, quando c'è, il passo da fare.

export type Osservazione = { tono: "agisci" | "allarme" | "attenzione" | "info"; titolo: string; dettaglio: string };

const svegli = (s: StatoSenior) => s === "lavora" || s === "aspetta-te" || s === "consegnato" || s === "errore" || s === "sveglio";

export function osservazioni(u: Ufficio, stanze: { titolo: string; membri: string[] }[], adesso: number): Osservazione[] {
  const out: Osservazione[] = [];
  const per = new Map(u.senior.map((s) => [s.nome, s]));
  const squadra = u.senior.filter((s) => s.nome !== "AD");
  const tot = squadra.length;

  const fila = u.senior.filter((s) => s.stato === "aspetta-te");
  if (fila.length) {
    out.push({
      tono: "agisci",
      titolo: fila.length === 1 ? "Un senior aspetta una tua decisione" : `${fila.length} senior aspettano una tua decisione`,
      dettaglio: `In fila alla tua porta: ${fila.map((s) => s.nome).join(", ")}. Toccali per leggere cosa chiedono.`,
    });
  }

  if (u.fonti.lavori) {
    const { in_attesa, fatti_7g, annullati_7g } = u.coda;
    if (fatti_7g === 0 && in_attesa != null && in_attesa > 0) {
      out.push({
        tono: "allarme",
        titolo: `Il lavoro è fermo: ${in_attesa} lavori in coda e nessuno finito in 7 giorni`,
        dettaglio:
          `Negli ultimi 7 giorni i lavori finiti sono 0` +
          (annullati_7g ? ` e quelli annullati ${annullati_7g}` : "") +
          `. Di solito vuol dire che il worker non prende i lavori dalla coda: va controllato prima di chiedere altro alla squadra.`,
      });
    } else if (fatti_7g != null) {
      out.push({
        tono: "info",
        titolo: `Negli ultimi 7 giorni sono stati finiti ${fatti_7g} lavori`,
        dettaglio: in_attesa == null ? "Quanti aspettano in coda non sono riuscito a contarlo." : in_attesa ? `In coda ne aspettano ${in_attesa}.` : "La coda è vuota.",
      });
    }
  }

  const nSvegli = squadra.filter((s) => svegli(s.stato)).length;
  const nMai = squadra.filter((s) => s.stato === "mai").length;
  const nDorme = squadra.filter((s) => s.stato === "dorme").length;
  if (tot) {
    out.push({
      tono: nSvegli * 3 < tot ? "attenzione" : "info",
      titolo: `Svegli in settimana: ${nSvegli} senior su ${tot}`,
      dettaglio: `Gli altri ${tot - nSvegli}: ${nDorme} hanno lavorato più di 7 giorni fa, ${nMai} non hanno mai lavorato.`,
    });
  }

  const spente = stanze.filter((st) => st.membri.length > 0 && st.membri.every((n) => (per.get(n)?.stato ?? "mai") === "mai"));
  if (spente.length) {
    const persone = spente.reduce((a, st) => a + st.membri.length, 0);
    out.push({
      tono: "attenzione",
      titolo: `${spente.length} stanze non hanno mai lavorato (${persone} senior)`,
      dettaglio: `${spente.map((s) => s.titolo).join(", ")}. Sono le prime da accorpare o da spegnere: meno porte da aprire, meno confusione su chi fa cosa.`,
    });
  }

  const { righe, perChi, ultima } = u.registro;
  if (u.fonti.sala && righe > 0) {
    const ad = perChi.AD ?? 0;
    const scrittori = Object.keys(perChi).filter((k) => k !== "AD" && per.has(k)).length; // Nicola non è un senior
    if (ad / righe > 0.7) {
      out.push({
        tono: "attenzione",
        titolo: `Il lavoro lo segna quasi solo l'AD: ${ad} righe su ${righe}`,
        dettaglio: `Fra registro e cartellino hanno scritto almeno una volta ${scrittori} senior su ${tot}. Perché l'ufficio si animi, ogni senior deve timbrare quando inizia e quando finisce un lavoro (cervello/timbra.mjs).`,
      });
    }
    if (ultima) {
      const giorni = Math.floor((adesso - Date.parse(ultima)) / 86_400_000);
      if (giorni >= 3) {
        out.push({
          tono: "attenzione",
          titolo: `Nessuno scrive nel registro da ${giorni} giorni`,
          dettaglio: "Finché il registro tace, gli omini si muovono solo con la coda dei lavori e con i quaderni.",
        });
      }
    }
  }
  return out;
}
