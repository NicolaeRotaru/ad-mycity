"use client";

/**
 * L'UFFICIO DELLA SQUADRA (Nicola, 6/12/2026) — la pianta vista dall'alto, un omino per ogni senior.
 *
 * Due promesse, tutte e due provate da `node --test` sulle funzioni pure:
 *   - si muove solo ciò che i dati dicono (@/lib/ufficio/stato): chi è fermo dorme, chi non ha mai
 *     lavorato siede sbiadito dentro un tratteggio, fermo e a schermo spento (Nicola, 8/12/2026: «aggiungi
 *     quelli che non sono mai stati usati»: prima era una sedia vuota), e «non so» non diventa mai «zero»;
 *   - nessun omino attraversa un muro o una scrivania (@/lib/ufficio/pianta).
 *
 * Serve a guidare la squadra, non solo a guardarla: in alto «Cosa dice l'ufficio» (chi aspetta una
 * decisione, se il lavoro è fermo, quali stanze non hanno mai lavorato), ogni stanza si tocca, e la
 * disposizione «per attività» mette vicino all'ufficio di Nicola le stanze che lavorano davvero.
 *
 * Il disegno è nostro, a quadretti: nessuna grafica presa da un gioco esistente. Il giorno e la notte
 * sono quelli veri di Piacenza: di sera si spengono le luci e restano accesi gli schermi di chi lavora.
 *
 * Armonia nascosta (skill `armonia`), solo nelle misure: scheda e mappa divise 61,8/38,2; spazi della
 * serie di Fibonacci (8-13-21-34 px); l'omino cammina a 5 quadretti al secondo e i tempi sono multipli
 * di 111 ms (5 è il numero di MyCity); la trama dei corridoi è un quincunx cosmatesco al 6%, mai dietro a
 * un testo; la luna di oggi è il puntino in fondo. Con «riduci movimento» non si muove niente.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import squadra from "@/lib/ufficio/squadra.json";
import { chiStaQui, costruisciPianta, idStanza, lunghezza, percorso, puntoLungo, PHI, type Pianta, type Posto, type Punto, type StanzaPianta } from "@/lib/ufficio/pianta";
import { osservazioni, type Evento, type Osservazione, type SchedaSenior, type StatoSenior, type Ufficio as DatiUfficio } from "@/lib/ufficio/stato";
import { chiSaFare, type ProfiloSenior } from "@/lib/ufficio/abilita";
import { CHAT_LUNGA, chiSeNeOccupa, elencoChat } from "@/lib/ufficio/chat";
import { chatDelCompito, compitoDaFinire, ideePronte, MAX_TESTO, PAUSA_TOCCHI_MS, testoPerSessione, toccoInPausa, type CompitoUfficio } from "@/lib/ufficio/compito";
import { compitoCaccia, type Caccia, type Colore, type FonteTrovato, type LavoroTrovato, type StatoTrovato } from "@/lib/ufficio/caccia";

const TILE = 16;
const S = 1.25; // grandezza degli omini rispetto al quadretto
const PASSO = 5; // quadretti al secondo
const SOSTA = 1.332; // 12 × 111 ms: quanto resta davanti alla porta o all'archivio
const FERMO = 2.109; // 19 × 111 ms: una mossa senza camminata
const POLL_MS = 60_000;

type DatiApi = DatiUfficio & {
  quaderni_aggiornati?: string | null;
  worker?: { ultimo: string | null; vivo: boolean | null };
  /** «ad» = i compiti li fa l'AD sul piano Max passando da n8n; «coda» = restano nella coda del worker. */
  compiti_via?: "ad" | "coda";
};

/** Un senior come lo racconta il suo profilo: dal mansionario vero (cervello/genera-squadra-ufficio.mjs). */
type Profilo = ProfiloSenior & { stanza: string; modello: string | null; rimanda: { per: string; a: string }[] };

/** Il destinatario di un compito: un senior (o l'AD) oppure una stanza intera. */
type Destinatario = { senior: string } | { stanza: string };
/** La chiave di una bozza: ogni destinatario ha la sua, così cambiare dipendente non cancella niente. */
const chiaveDi = (a: Destinatario) => ("senior" in a ? `senior:${a.senior}` : `stanza:${a.stanza}`);
type Invio =
  | { stato: "pronto" }
  | { stato: "invio" }
  | { stato: "ok"; richiesta: string; chi: string; via: "ad" | "coda" | "incerto" }
  | { stato: "errore"; messaggio: string };

const STATO_COMPITO: Record<string, { parola: string; colore: string }> = {
  in_attesa: { parola: "In coda", colore: "#e09f3e" },
  in_corso: { parola: "Ci sta lavorando", colore: "#2a9d8f" },
  fatto: { parola: "Fatto", colore: "#5aa469" },
  errore: { parola: "Errore", colore: "#d1495b" },
  annullato: { parola: "Annullato", colore: "#8d8d99" },
};
const MODELLO: Record<string, string> = { opus: "Modello forte: ragiona di più, costa di più", sonnet: "Modello economico: veloce, costa meno" };

const STATI: Record<StatoSenior, { breve: string; lungo: string; colore: string }> = {
  lavora: { breve: "Al lavoro", lungo: "Sta lavorando adesso.", colore: "#2a9d8f" },
  "aspetta-te": { breve: "Aspetta te", lungo: "Ti ha chiesto una decisione negli ultimi 3 giorni: è in fila alla tua porta.", colore: "#e09f3e" },
  consegnato: { breve: "Ha consegnato", lungo: "Ha finito o passato un lavoro nelle ultime 24 ore.", colore: "#5aa469" },
  errore: { breve: "Errore", lungo: "Un suo lavoro si è fermato con un errore nelle ultime 24 ore.", colore: "#d1495b" },
  sveglio: { breve: "Sveglio", lungo: "Ha fatto qualcosa negli ultimi 7 giorni.", colore: "#5c7cfa" },
  dorme: { breve: "Dorme", lungo: "Ha lavorato, ma più di 7 giorni fa.", colore: "#8d8d99" },
  mai: { breve: "Mai usato", lungo: "Nessuna traccia di lavoro in nessuna fonte: siede alla scrivania, ma non ha ancora fatto un lavoro.", colore: "#bdb7ad" },
};
const ORDINE_STATI: StatoSenior[] = ["lavora", "aspetta-te", "consegnato", "errore", "sveglio", "dorme", "mai"];
const PESO: Record<StatoSenior, number> = { lavora: 5, "aspetta-te": 4, consegnato: 3, errore: 3, sveglio: 2, dorme: 1, mai: 0 };
const sveglioOra = (s: StatoSenior) => PESO[s] >= 2;

const TONI: Record<Osservazione["tono"], { colore: string; parola: string }> = {
  agisci: { colore: "#e09f3e", parola: "Tocca a te" },
  allarme: { colore: "#d1495b", parola: "Fermo" },
  attenzione: { colore: "#b07a3b", parola: "Da guardare" },
  info: { colore: "#5c7cfa", parola: "Per sapere" },
};

const PAROLE_FONTE: Record<string, string> = { sala: "dal registro della squadra", cartellino: "dal suo cartellino", lavori: "dalla coda dei lavori", quaderno: "dal suo quaderno" };
// La casella dei lavori trovati (Nicola, 9/12/2026). I colori sono quelli della regola d'oro, scritti in parole.
type DatiTrovati = Caccia & { marketplace_letto?: string | null; marketplace_collegato?: boolean };
const COLORE_TROVATO: Record<Colore, { parola: string; colore: string }> = {
  rosso: { parola: "Rosso: soldi o legale, si prepara e aspetta la tua firma", colore: "#b23a48" },
  giallo: { parola: "Giallo: lo fa e ti avvisa", colore: "#9a5b13" },
  verde: { parola: "Verde: lo fa da solo", colore: "#3d7a47" },
};
const FONTE_TROVATO: Record<FonteTrovato, string> = {
  senior: "l'ha scritto lui nel registro",
  compito: "l'ha visto lavorando a un compito",
  passaggio: "un collega gliel'ha passato",
  marketplace: "dai dati del marketplace",
};
const STATO_TROVATO: Record<StatoTrovato, { parola: string; colore: string }> = {
  nuovo: { parola: "da fare", colore: "#2b2b33" },
  affidato: { parola: "affidato", colore: "#2f6fb3" },
  fatto: { parola: "fatto", colore: "#3d7a47" },
  chiuso: { parola: "chiuso", colore: "#8d8d99" },
};
const NOMI_FONTI: Record<keyof Caccia["fonti"], string> = {
  registro: "il registro dei lavori trovati",
  sala: "il registro della squadra",
  compiti: "le risposte dei compiti",
  marketplace: "i dati del marketplace",
};
const POLL_TROVATI_MS = 3 * POLL_MS; // la caccia cambia piano: ogni 3 minuti basta
const PRIMI_TROVATI = 8;
const PELLE = ["#f1c7a5", "#e0ac83", "#c68863", "#8d5a3b", "#5e3a24"];
const CAPELLI = ["#2b1d14", "#5a3825", "#a4672f", "#d8b35a", "#1a1a1a", "#8a8a8a", "#7a2e1f"];
const TUTTI_I_NOMI = ["AD", ...squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome))];
const TITOLI_STANZE = squadra.stanze.map((s) => s.titolo);

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function partiRoma(d: Date) {
  const f = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value])) as Record<string, string>;
}

function quando(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const p = partiRoma(d);
  return `${p.day}/${p.month} alle ${p.hour}:${p.minute}`;
}

function giorniFa(iso: string | null | undefined, adesso: number): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? Math.floor((adesso - t) / 86_400_000) : null;
}

/** Quanto è buio a Piacenza: 0 di giorno, 1 a notte fonda. Le ore sono quelle vere del fuso di Roma. */
function buio(adesso: number): number {
  const p = partiRoma(new Date(adesso));
  const h = Number(p.hour) + Number(p.minute) / 60;
  if (h >= 8 && h < 17) return 0;
  if (h >= 17 && h < 20) return (h - 17) / 3;
  if (h >= 6 && h < 8) return 1 - (h - 6) / 2;
  return 1;
}

/** La luna di oggi, dal mese sinodico medio (sbaglia fino a ~14 ore: va bene per un puntino). */
function faseLuna(adesso: number): number {
  const nuova = Date.UTC(2000, 0, 6, 18, 14);
  const mese = 29.530588853 * 86_400_000;
  return ((((adesso - nuova) % mese) + mese) % mese) / mese;
}

type Mossa = { e: Evento; strada: Punto[] | null; durata: number };
type Replay = { mosse: Mossa[]; indice: number; t: number; pausa: boolean; velocita: number };
type Bersaglio = { tipo: "senior"; nome: string } | { tipo: "stanza"; id: string } | null;
type ContoStanza = { svegli: number; tot: number; lavora: number; aspetta: number; mai: number };

const nomeDi = (n: string) => (n === "AD" ? "AD" : n === "nicola" ? "Nicola" : n);

export default function Ufficio() {
  const [dati, setDati] = useState<DatiApi | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [sel, setSel] = useState<Bersaglio>(null);
  const [area, setArea] = useState({ w: 0, h: 0 }); // lo spazio della mappa: la pianta ci entra intera
  const [compiti, setCompiti] = useState<CompitoUfficio[] | null | undefined>(undefined); // undefined = non ancora letti
  // Una bozza e un invio per ogni destinatario (collaudo del 7/12/2026): prima la bozza era una sola, e
  // un compito che tornava dalla rete mentre avevi aperto un altro dipendente svuotava la SUA casella.
  const [bozze, setBozze] = useState<Record<string, string>>({});
  const [invii, setInvii] = useState<Record<string, Invio>>({});
  const inVolo = useRef<Set<string>>(new Set());
  const [copiato, setCopiato] = useState<string | null>(null);
  const [fermo, setFermo] = useState(false);
  const [ordine, setOrdine] = useState<string[] | null>(null); // null = per squadra (organigramma)
  const [cerca, setCerca] = useState("");
  // La chat centrale: una richiesta scritta qui va a chi la sa fare, o all'AD (Nicola, 8/12/2026).
  const [chat, setChat] = useState("");
  const [sceltoChat, setSceltoChat] = useState<string | null>(null);
  const [invioChat, setInvioChat] = useState<{ stato: "fermo" | "invio" | "ok" | "errore"; messaggio?: string }>({ stato: "fermo" });
  // Più chat, come Claude: quella aperta (null = nuova) e quelle archiviate. Si ricordano su questo
  // dispositivo; archiviare non cancella niente, la chat resta nella coda e si può riportare.
  const [chatAttiva, setChatAttiva] = useState<string | null>(null);
  const [archiviate, setArchiviate] = useState<string[]>([]);
  const [vediArchiviate, setVediArchiviate] = useState(false);
  useEffect(() => {
    try {
      setChatAttiva(localStorage.getItem("ufficio.chat") || null);
      const a = JSON.parse(localStorage.getItem("ufficio.chat.archiviate") || "[]");
      if (Array.isArray(a)) setArchiviate(a.filter((x) => typeof x === "string"));
    } catch {
      /* niente memoria locale: si parte da una chat nuova */
    }
  }, []);
  const apriChat = (id: string | null) => {
    setChatAttiva(id);
    setSceltoChat(null);
    setInvioChat({ stato: "fermo" });
    try {
      if (id) localStorage.setItem("ufficio.chat", id);
      else localStorage.removeItem("ufficio.chat");
    } catch {
      /* resta solo per questa visita */
    }
  };
  const archivia = (id: string, si: boolean) => {
    const nuove = si ? [...new Set([...archiviate, id])] : archiviate.filter((x) => x !== id);
    setArchiviate(nuove);
    try {
      localStorage.setItem("ufficio.chat.archiviate", JSON.stringify(nuove));
    } catch {
      /* resta solo per questa visita */
    }
    if (si) apriChat(null);
  };
  const [replayUi, setReplayUi] = useState({ attivo: false, indice: 0, totale: 0, pausa: false, velocita: 1 });
  const [filtro, setFiltro] = useState<StatoSenior | null>(null); // un riquadro in alto toccato: si vede solo quello stato
  // I lavori che i senior hanno trovato da fare. undefined = non ancora letti; null = la lettura non è riuscita.
  const [trovati, setTrovati] = useState<DatiTrovati | null | undefined>(undefined);
  const [vistaTrovati, setVistaTrovati] = useState<"aperti" | "finiti" | "archiviati">("aperti");
  const [tuttiTrovati, setTuttiTrovati] = useState(false);
  // Archiviare non cancella niente (regola base di Nicola): il lavoro resta nella fonte, qui si nasconde. Su questo dispositivo.
  const [archiviatiT, setArchiviatiT] = useState<string[]>([]);
  useEffect(() => {
    try {
      const a = JSON.parse(localStorage.getItem("ufficio.trovati.archiviati") || "[]");
      if (Array.isArray(a)) setArchiviatiT(a.filter((x) => typeof x === "string"));
    } catch {
      /* niente memoria locale: si parte da zero archiviati */
    }
  }, []);
  const archiviaTrovato = (id: string, si: boolean) => {
    const nuovi = si ? [...new Set([...archiviatiT, id])] : archiviatiT.filter((x) => x !== id);
    setArchiviatiT(nuovi);
    try {
      localStorage.setItem("ufficio.trovati.archiviati", JSON.stringify(nuovi));
    } catch {
      /* resta solo per questa visita */
    }
  };

  const squadreOrdinate = useMemo(() => {
    if (!ordine) return squadra.stanze;
    const pos = new Map(ordine.map((t, i) => [t, i]));
    return [...squadra.stanze].sort((a, b) => (pos.get(a.titolo) ?? 99) - (pos.get(b.titolo) ?? 99));
  }, [ordine]);
  // La forma dello schermo, a passi di un decimo: la pianta si ridispone solo quando cambia davvero.
  const rapporto = area.w && area.h ? Math.round((area.w / area.h) * 10) / 10 : PHI;
  const pianta = useMemo<Pianta>(() => costruisciPianta(squadreOrdinate, rapporto), [squadreOrdinate, rapporto]);

  const info = useMemo(() => {
    const m = new Map<string, Profilo>();
    for (const s of squadra.stanze) for (const x of s.membri) m.set(x.nome, { ...x, stanza: s.titolo, modello: x.modello ?? null });
    m.set("AD", {
      nome: "AD",
      stanza: "Direzione",
      descrizione: "L'AD digitale: dirige la squadra, sceglie a chi dare ogni lavoro e ti porta le decisioni da firmare.",
      modello: null,
      sa_fare: ["scegliere il senior giusto per ogni lavoro", "dividere un lavoro grande fra più senior", "controllare i risultati e riportarteli"],
      richieste: ["non so a chi darlo: scegli tu", "fai un giro e dimmi cosa resta da fare"],
      rimanda: [],
    });
    return m;
  }, []);
  const profili = useMemo(() => [...info.values()], [info]);

  // «Cosa ti serve?»: chi lo sa fare, dal più adatto. Gli stessi si accendono sulla mappa.
  const candidati = useMemo(() => (cerca.trim().length >= 2 ? chiSaFare(cerca, profili, 5) : []), [cerca, profili]);
  // Una chat con un id ha già degli scambi: si apre col primo messaggio mandato, o scegliendone una dall'elenco.
  const sceltaChat = useMemo(
    () => chiSeNeOccupa(chat, profili, sceltoChat, TITOLI_STANZE, chatAttiva !== null),
    [chat, profili, sceltoChat, chatAttiva],
  );
  const evidenzia = useMemo(() => (candidati.length ? new Set(candidati.map((c) => c.nome)) : null), [candidati]);
  // Sul computer «Chi lo sa fare» sta in cima alla colonna accanto alla mappa: quando cambia la ricerca si
  // torna in cima, se no restava nascosto sopra un profilo aperto più in basso.
  useEffect(() => {
    if (candidati.length) colonnaRef.current?.scrollTo({ top: 0 });
  }, [candidati]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contRef = useRef<HTMLDivElement | null>(null);
  const schedaRef = useRef<HTMLDivElement | null>(null);
  // Quando la pagina è saltata al profilo: per un attimo i tocchi sul profilo non contano (vedi toccoInPausa).
  const saltoRef = useRef(0);
  // La casella riempita da un compito pronto: «Affida» aspetta un attimo, e il testo scritto a mano si può riavere.
  const [prontoAppena, setProntoAppena] = useState<{ k: string; da: number } | null>(null);
  const [tolto, setTolto] = useState<Record<string, string>>({});
  const colonnaRef = useRef<HTMLDivElement | null>(null);
  const statico = useRef<HTMLCanvasElement | null>(null);
  const datiRef = useRef<DatiApi | null>(null);
  const selRef = useRef<Bersaglio>(null);
  const hoverRef = useRef<Bersaglio>(null);
  const replayRef = useRef<Replay | null>(null);
  const posizioniRef = useRef<Map<string, Punto>>(new Map());
  const scalaRef = useRef(0);
  const filtroRef = useRef<StatoSenior | null>(null);
  filtroRef.current = filtro;
  const evidenziaRef = useRef<Set<string> | null>(null);
  evidenziaRef.current = evidenzia;
  datiRef.current = dati;
  selRef.current = sel;

  // ── dati ──────────────────────────────────────────────────────────────────────────────────────
  const carica = useCallback(async () => {
    try {
      const r = await fetch("/api/ufficio", { cache: "no-store" });
      if (!r.ok) throw new Error(`il Pannello ha risposto ${r.status}`);
      const j = await r.json();
      // Una risposta 200 ma incompleta non deve far cadere la pagina: si dice che i dati non si leggono.
      if (!j || !Array.isArray(j.senior) || !Array.isArray(j.eventi) || !j.coda || !j.fonti || !j.registro) throw new Error("la risposta è incompleta");
      setDati(j);
      setErrore(null);
    } catch (e) {
      setErrore(e instanceof Error ? e.message : "lettura non riuscita");
    }
  }, []);

  const caricaCompiti = useCallback(async () => {
    try {
      const r = await fetch("/api/ufficio/compito", { cache: "no-store" });
      const j = await r.json();
      setCompiti(r.ok && Array.isArray(j?.compiti) ? j.compiti : null);
    } catch {
      setCompiti(null);
    }
  }, []);

  const caricaTrovati = useCallback(async () => {
    try {
      const r = await fetch("/api/ufficio/lavori-trovati", { cache: "no-store" });
      const j = await r.json();
      setTrovati(r.ok && Array.isArray(j?.lavori) && j?.fonti && j?.conteggi ? j : null);
    } catch {
      setTrovati(null);
    }
  }, []);

  useEffect(() => {
    caricaTrovati();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") caricaTrovati();
    }, POLL_TROVATI_MS);
    return () => clearInterval(id);
  }, [caricaTrovati]);

  useEffect(() => {
    carica();
    caricaCompiti();
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      carica();
      caricaCompiti();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [carica, caricaCompiti]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const su = () => setFermo(mq.matches);
    su();
    mq.addEventListener("change", su);
    return () => mq.removeEventListener("change", su);
  }, []);

  // Lo spazio della mappa: tutta la larghezza, e l'altezza che resta sotto la barra, misurata davvero.
  // Niente ingrandimento (Nicola, 7/12/2026: «posso vedere tutti i dipendenti, eliminando + e −»).
  // Prima l'altezza supponeva 144 px sopra la mappa, ma sul computer sono circa 300: la parte bassa
  // finiva sotto il bordo. Se sopra c'è troppo (il telefono), la mappa prende uno schermo intero e
  // si vede tutta appena ci si arriva.
  const misura = useCallback(() => {
    const el = contRef.current;
    if (!el) return;
    const alto = window.innerHeight;
    const sopra = el.getBoundingClientRect().top + window.scrollY;
    const sotto = alto - sopra - 13;
    // Sul computer basso (1280×720) restano circa 376 px: la mappa è più piccola ma si vede tutta senza scorrere.
    const h = sotto >= 300 ? sotto : alto - 21;
    setArea((a) => {
      const nuova = { w: Math.round(el.clientWidth), h: Math.round(Math.min(Math.max(h, 300), 1100)) };
      return a.w === nuova.w && a.h === nuova.h ? a : nuova;
    });
  }, []);
  useEffect(() => {
    const el = contRef.current;
    if (!el) return;
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    window.addEventListener("resize", misura);
    misura();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", misura);
    };
  }, [misura]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSel(null);
      setFiltro(null);
      if (replayRef.current) {
        replayRef.current = null;
        setReplayUi((r) => ({ ...r, attivo: false }));
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const perNome = useMemo(() => new Map((dati?.senior ?? []).map((s) => [s.nome, s])), [dati]);

  const conteggi = useMemo(() => {
    const c = Object.fromEntries(ORDINE_STATI.map((s) => [s, 0])) as Record<StatoSenior, number>;
    for (const s of dati?.senior ?? []) c[s.stato]++;
    return c;
  }, [dati]);

  const contiStanze = useMemo(() => {
    const m = new Map<string, ContoStanza>();
    for (const st of pianta.stanze) {
      const c: ContoStanza = { svegli: 0, tot: st.membri.length, lavora: 0, aspetta: 0, mai: 0 };
      for (const n of st.membri) {
        const s = perNome.get(n)?.stato ?? "mai";
        if (sveglioOra(s)) c.svegli++;
        if (s === "lavora") c.lavora++;
        if (s === "aspetta-te") c.aspetta++;
        if (s === "mai") c.mai++;
      }
      m.set(st.id, c);
    }
    return m;
  }, [pianta, perNome]);
  const contiRef = useRef(contiStanze);
  contiRef.current = contiStanze;

  const frasi = useMemo(
    () => (dati ? osservazioni(dati, squadra.stanze.map((s) => ({ titolo: s.titolo, membri: s.membri.map((m) => m.nome) })), Date.parse(dati.ora)) : []),
    [dati],
  );

  // ── misure ────────────────────────────────────────────────────────────────────────────────────
  // La scala che fa entrare la pianta intera, in larghezza e in altezza.
  const scala = useMemo(() => {
    if (!area.w || !area.h) return 0;
    return Math.min(area.w / (pianta.w * TILE), area.h / (pianta.h * TILE));
  }, [area, pianta.w, pianta.h]);
  scalaRef.current = scala;
  const cssW = Math.round(pianta.w * TILE * scala);
  const cssH = Math.round(pianta.h * TILE * scala);

  useEffect(() => {
    if (!scala) return;
    const c = canvasRef.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(12_000_000 / Math.max(1, cssW * cssH)), 2);
    c.width = Math.round(cssW * dpr);
    c.height = Math.round(cssH * dpr);
    const off = document.createElement("canvas");
    off.width = c.width;
    off.height = c.height;
    const g = off.getContext("2d");
    if (!g) return;
    disegnaFondo(g, pianta, c.width / pianta.w);
    statico.current = off;
  }, [scala, cssW, cssH, pianta]);

  // ── riproduzione ──────────────────────────────────────────────────────────────────────────────
  const chiudiReplay = useCallback(() => {
    replayRef.current = null;
    setReplayUi((r) => ({ ...r, attivo: false }));
  }, []);
  useEffect(() => chiudiReplay(), [pianta, chiudiReplay]); // cambiata la disposizione: le strade sono vecchie

  const avviaReplay = () => {
    const ev = datiRef.current?.eventi ?? [];
    if (!ev.length) return;
    const mosse: Mossa[] = ev.map((e) => {
      const da = pianta.posti[e.chi];
      let arrivo: Posto | Punto | null = null;
      if (e.tipo === "chiede" && e.verso === "nicola") arrivo = pianta.attesaNicola[0];
      else if (e.tipo === "chiede" && e.verso && pianta.posti[e.verso] && e.verso !== e.chi) arrivo = pianta.posti[e.verso];
      else if (e.tipo === "consegna" && e.fonte !== "lavori") arrivo = pianta.archivio;
      else if (e.tipo === "passa" && e.verso && pianta.posti[e.verso] && e.verso !== e.chi) arrivo = pianta.posti[e.verso];
      if (!da || !arrivo) return { e, strada: null, durata: FERMO };
      const strada = percorso(pianta, da, arrivo);
      return { e, strada, durata: (2 * lunghezza(strada)) / PASSO + SOSTA };
    });
    replayRef.current = { mosse, indice: 0, t: 0, pausa: false, velocita: replayUi.velocita };
    setReplayUi({ attivo: true, indice: 0, totale: mosse.length, pausa: false, velocita: replayUi.velocita });
  };
  const avanti = () => {
    const r = replayRef.current;
    if (!r) return;
    if (r.indice + 1 >= r.mosse.length) return chiudiReplay();
    r.indice++;
    r.t = 0;
    setReplayUi((u) => ({ ...u, indice: r.indice }));
  };
  const pausa = () => {
    const r = replayRef.current;
    if (!r) return;
    r.pausa = !r.pausa;
    setReplayUi((u) => ({ ...u, pausa: r.pausa }));
  };
  const cambiaVelocita = () => {
    const v = replayUi.velocita >= 3 ? 1 : replayUi.velocita + 1;
    if (replayRef.current) replayRef.current.velocita = v;
    setReplayUi((u) => ({ ...u, velocita: v }));
  };

  // ── il ciclo di disegno ───────────────────────────────────────────────────────────────────────
  useEffect(() => {
    let raf = 0;
    let ultimo = performance.now();
    let notte = buio(Date.now());
    let prossimoBuio = 0;
    // Si ridisegna solo quando serve: sempre durante una riproduzione, 30 volte al secondo se qualcosa
    // si anima, e con «riduci movimento» solo quando cambia qualcosa (dati, scelta, puntatore, filtro, sera).
    let ultimoDisegno = -Infinity;
    let ultimaChiave: unknown[] = [];
    const ciclo = (ora: number) => {
      const dt = Math.min(0.1, (ora - ultimo) / 1000);
      ultimo = ora;
      if (ora > prossimoBuio) {
        notte = buio(Date.now());
        prossimoBuio = ora + 30_000;
      }
      const c = canvasRef.current;
      const g = c?.getContext("2d");
      const fondo = statico.current;
      if (c && g && fondo && scalaRef.current) {
        const r = replayRef.current;
        if (r && !r.pausa && !fermo) {
          r.t += dt * r.velocita;
          const m = r.mosse[r.indice];
          if (m && r.t >= m.durata) {
            if (r.indice + 1 >= r.mosse.length) {
              replayRef.current = null;
              setReplayUi((u) => ({ ...u, attivo: false }));
            } else {
              r.indice++;
              r.t = 0;
              setReplayUi((u) => ({ ...u, indice: r.indice }));
            }
          }
        }
        const chiave = [datiRef.current, selRef.current, hoverRef.current, filtroRef.current, evidenziaRef.current, notte, fondo, c.width, r?.indice, r?.pausa];
        const cambiato = chiave.length !== ultimaChiave.length || chiave.some((v, i) => v !== ultimaChiave[i]);
        const ogni = fermo ? Infinity : r && !r.pausa ? 0 : 33;
        if (cambiato || ora - ultimoDisegno >= ogni) {
          ultimoDisegno = ora;
          ultimaChiave = chiave;
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.drawImage(fondo, 0, 0);
          posizioniRef.current = disegnaVivo(g, pianta, c.width / pianta.w, {
          dati: datiRef.current,
          replay: replayRef.current,
          t: fermo ? 0 : ora / 1000,
          sel: selRef.current,
          hover: hoverRef.current,
          notte,
          conti: contiRef.current,
          filtro: filtroRef.current,
          evidenzia: evidenziaRef.current,
          fondo,
        });
        }
      }
      raf = requestAnimationFrame(ciclo);
    };
    raf = requestAnimationFrame(ciclo);
    return () => cancelAnimationFrame(raf);
  }, [pianta, fermo]);

  // ── puntatore e ricerca ───────────────────────────────────────────────────────────────────────
  const cosaSotto = (ev: React.PointerEvent<HTMLCanvasElement> | React.MouseEvent<HTMLCanvasElement>): Bersaglio => {
    const c = canvasRef.current;
    if (!c) return null;
    const box = c.getBoundingClientRect();
    const x = ((ev.clientX - box.left) / box.width) * pianta.w;
    const y = ((ev.clientY - box.top) / box.height) * pianta.h;
    // Il raggio del tocco è almeno 14 px veri sullo schermo, non solo «un omino»: sul telefono un omino è
    // alto 9-10 px, e un dito spostato di 8 px lo mancava quasi sempre (collaudo del 7/12/2026: 3 su 132).
    // Vince il più vicino fra tutti i posti, anche di chi non ha mai lavorato (chiStaQui, provata in ufficio-pianta.test).
    const pxPerQuadretto = (box.width / Math.max(1, pianta.w)) || 1;
    const nome = chiStaQui(x, y, pianta.posti, posizioniRef.current, Math.max(0.95 * S, 14 / pxPerQuadretto), 0.7 * S);
    if (nome) return { tipo: "senior", nome };
    const st = pianta.stanze.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
    return st && st.tipo === "squadra" ? { tipo: "stanza", id: st.id } : null;
  };

  /** Porta la scheda davanti a chi l'ha chiesta da un elenco: la si vede e la tastiera ci arriva. */
  const mostraScheda = () =>
    requestAnimationFrame(() => {
      const el = schedaRef.current;
      if (!el) return;
      saltoRef.current = Date.now();
      el.scrollIntoView({ block: "nearest", behavior: fermo ? "auto" : "smooth" });
      el.focus({ preventScroll: true });
    });

  /**
   * Apre un profilo o una stanza. La bozza di ognuno resta sua: tornando da lui la ritrovi. Un testo che
   * arriva dalla ricerca («Cosa ti serve?») entra nella casella solo se è vuota, mai sopra quello che hai scritto.
   */
  const scegli = (b: Bersaglio, testo = "") => {
    setSel(b);
    setCopiato(null);
    if (!b || !testo) return;
    const k = b.tipo === "senior" ? chiaveDi({ senior: b.nome }) : chiaveDi({ stanza: pianta.stanze.find((s) => s.id === b.id)?.titolo ?? b.id });
    setBozze((m) => (m[k]?.trim() ? m : { ...m, [k]: testo }));
  };

  // La pianta entra tutta nello schermo: scegliere qualcuno non sposta più la mappa, apre il suo profilo.
  const vaiA = (nome: string, testo = "") => {
    if (!info.has(nome)) return;
    scegli({ tipo: "senior", nome }, testo);
    mostraScheda();
  };

  const vaiAStanza = (titolo: string) => {
    const id = idStanza(titolo);
    if (!pianta.stanze.some((s) => s.id === id)) return;
    scegli({ tipo: "stanza", id });
    mostraScheda();
  };

  /**
   * Mette un testo nella casella di un senior o di una stanza e apre il suo profilo: «Affidalo» e «Fagli cercare
   * lavoro» preparano il compito, non lo mandano. Lo manda Nicola, dopo averlo letto (prima mostri, poi esegui).
   * Quello che aveva scritto a mano non sparisce: resta da riprendere con «Rimetti quello che avevi scritto».
   */
  const preparaNellaCasella = (a: Destinatario, testo: string) => {
    const k = chiaveDi(a);
    const scritto = (bozze[k] ?? "").trim();
    if (scritto && scritto !== testo.trim()) setTolto((m) => ({ ...m, [k]: bozze[k] ?? "" }));
    setBozze((m) => ({ ...m, [k]: testo }));
    setInvii((m) => (m[k]?.stato === "invio" ? m : { ...m, [k]: { stato: "pronto" } }));
  };
  const affidaTrovato = (l: LavoroTrovato) => {
    const nome = info.has(l.senior) ? l.senior : "AD";
    preparaNellaCasella({ senior: nome }, l.compito);
    scegli({ tipo: "senior", nome });
    mostraScheda();
  };

  // Il compito parte per CHI era aperto quando hai premuto: la risposta torna nella sua casella, anche se
  // intanto ne hai aperto un altro.
  const affida = async (a: Destinatario) => {
    const k = chiaveDi(a);
    const testo = (bozze[k] ?? "").trim();
    if (testo.length < 3 || inVolo.current.has(k)) return;
    if (prontoAppena?.k === k && toccoInPausa(Date.now(), prontoAppena.da)) return;
    inVolo.current.add(k);
    const metti = (i: Invio) => setInvii((m) => ({ ...m, [k]: i }));
    metti({ stato: "invio" });
    setCopiato(null);
    try {
      const r = await fetch("/api/ufficio/compito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...a, testo }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        metti({ stato: "errore", messaggio: j?.error || `Il Pannello ha risposto ${r.status}: il compito non è partito.` });
        return;
      }
      const via = j.via === "ad" || j.via === "incerto" ? j.via : "coda";
      metti({ stato: "ok", richiesta: String(j.richiesta || ""), chi: "senior" in a ? a.senior : a.stanza, via });
      // Si svuota solo se nel frattempo non hai scritto altro nella stessa casella.
      setBozze((m) => ((m[k] ?? "").trim() === testo ? { ...m, [k]: "" } : m));
      setTolto((m) => (k in m ? Object.fromEntries(Object.entries(m).filter(([x]) => x !== k)) : m));
      caricaCompiti();
      carica();
      caricaTrovati();
    } catch {
      metti({ stato: "errore", messaggio: "Non ho raggiunto il Pannello: il compito non è partito. Riprova." });
    } finally {
      inVolo.current.delete(k);
    }
  };

  // La chat parte con la stessa porta dei compiti: chi se ne occupa lo sceglie chiSeNeOccupa.
  const chiedi = async () => {
    const testo = chat.trim();
    const chi = sceltaChat?.nome;
    if (!chi || inVolo.current.has("__chat")) return;
    const idChat = chatAttiva ?? crypto.randomUUID();
    inVolo.current.add("__chat");
    setInvioChat({ stato: "invio" });
    try {
      const r = await fetch("/api/ufficio/compito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senior: chi, testo, chat: idChat }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        setInvioChat({ stato: "errore", messaggio: j?.error || `Il Pannello ha risposto ${r.status}: la richiesta non è partita.` });
        return;
      }
      if (!chatAttiva) apriChat(idChat); // prima del messaggio: aprire una chat azzera l'avviso
      setInvioChat({
        stato: "ok",
        messaggio:
          j.via === "ad"
            ? `${nomeDi(chi)} si è messo al lavoro: la risposta arriva qui sopra.`
            : j.via === "incerto"
              ? "Non so se n8n l'ha ricevuta: se fra qualche minuto è ancora in attesa, riprova."
              : `${nomeDi(chi)} l'ha in coda: parte quando i compiti hanno una strada accesa.`,
      });
      setChat((v) => (v.trim() === testo ? "" : v));
      setSceltoChat(null);
      caricaCompiti();
      carica();
    } catch {
      setInvioChat({ stato: "errore", messaggio: "Non ho raggiunto il Pannello: la richiesta non è partita. Riprova." });
    } finally {
      inVolo.current.delete("__chat");
    }
  };

  const annullaCompito = async (id: string) => {
    try {
      const r = await fetch("/api/lavori/annulla", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) window.alert(j?.error || "Non sono riuscito ad annullarlo.");
    } finally {
      caricaCompiti();
    }
  };

  const disponiPerAttivita = () => {
    const punti = squadra.stanze.map((s) => {
      const tot = s.membri.reduce((a, m) => a + PESO[perNome.get(m.nome)?.stato ?? "mai"], 0);
      return { t: s.titolo, v: tot / Math.max(1, s.membri.length) };
    });
    setOrdine(punti.sort((a, b) => b.v - a.v).map((x) => x.t));
  };

  const scheda = sel?.tipo === "senior" ? perNome.get(sel.nome) ?? null : null;
  const stanzaSel = sel?.tipo === "stanza" ? pianta.stanze.find((s) => s.id === sel.id) ?? null : null;
  const adesso = dati ? Date.parse(dati.ora) : 0;
  const mossaOra = replayUi.attivo && replayRef.current ? replayRef.current.mosse[replayUi.indice]?.e : null;
  const fontiSpente = dati ? Object.entries(dati.fonti).filter(([, v]) => !v).map(([k]) => k) : [];
  // Quello che sta sopra la mappa cambia altezza quando arrivano i dati, quando una fonte si spegne o
  // quando si apre «Chi lo sa fare» sul telefono: allora si rimisura lo spazio che resta.
  const sopraLaMappa = `${dati ? 1 : 0}|${errore ? 1 : 0}|${fontiSpente.join(",")}|${cerca.trim().length >= 2 ? candidati.length : -1}`;
  useEffect(() => {
    misura();
  }, [misura, sopraLaMappa]);
  const oraRoma = dati ? partiRoma(new Date(dati.ora)) : null;

  const riassunto = dati
    ? `Pianta dell'ufficio con ${dati.senior.length} posti. ${ORDINE_STATI.map((s) => `${STATI[s].breve}: ${conteggi[s]}`).join(". ")}. Lavori fermi in coda: ${dati.fonti.lavori && dati.coda.in_attesa != null ? dati.coda.in_attesa : "non letti"}.`
    : "Pianta dell'ufficio in caricamento";

  const profiloSel = scheda ? info.get(scheda.nome) ?? null : null;
  const worker = dati?.worker;
  const compitiDi = (chi: string) => (compiti ?? []).filter((c) => c.chi === chi).slice(0, 5);
  const giorniWorker = worker?.ultimo && adesso ? giorniFa(worker.ultimo, adesso) : null;
  // Il worker scarta i lavori rimasti in coda più di 2 giorni (worker.sh, SOGLIA_ABBANDONO_MIN = 2880 minuti):
  // «aspetta finché non lo riaccendi» non è vero per sempre, e va detto.
  const DUE_GIORNI = "Se resta in coda più di 2 giorni, alla ripartenza il worker lo chiude senza farlo: allora ridallo.";
  const viaAD = dati?.compiti_via === "ad";
  const fraseWorker = viaAD
    ? null
    : worker?.vivo === false
      ? `Il worker è spento${worker.ultimo ? ` dal ${quando(worker.ultimo)}${giorniWorker != null && giorniWorker >= 1 ? `, ${giorniWorker} ${giorniWorker === 1 ? "giorno" : "giorni"} fa` : ""}` : ""}: i compiti entrano in coda ma nessuno li prende finché non lo riaccendi. ${DUE_GIORNI}`
      : dati && worker?.vivo == null
        ? "Non so se il worker è acceso: non riesco a leggere il suo segnale di vita. Il compito entra in coda lo stesso."
        : null;

  /** La casella per dare un compito: a un senior, all'AD o a una stanza intera. */
  const boxCompito = (a: Destinatario, nome: string, idee: string[]) => {
    const k = chiaveDi(a);
    const bozza = bozze[k] ?? "";
    const invio = invii[k] ?? { stato: "pronto" };
    const pronte = ideePronte(idee, 5);
    const daFinire = compitoDaFinire(bozza, pronte);
    const inPausa = prontoAppena?.k === k;
    const primaDelPronto = tolto[k];
    const scrivi = (testo: string) => {
      setBozze((m) => ({ ...m, [k]: testo }));
      if (invio.stato !== "invio") setInvii((m) => ({ ...m, [k]: { stato: "pronto" } }));
    };
    const scriviAMano = (testo: string) => {
      scrivi(testo);
      if (primaDelPronto != null) setTolto((m) => Object.fromEntries(Object.entries(m).filter(([x]) => x !== k)));
    };
    return (
    <form
      className="surface-muted p-[13px] space-y-[8px]"
      onSubmit={(e) => {
        e.preventDefault();
        if (!daFinire && !inPausa) affida(a);
      }}
    >
      <label className="block text-[13px] font-semibold" htmlFor="ufficio-compito">
        {"stanza" in a ? `Dai un compito alla squadra ${nome}` : `Dai un compito a ${nome}`}
      </label>
      <textarea
        id="ufficio-compito"
        value={bozza}
        onChange={(e) => scriviAMano(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            if (!daFinire && !inPausa) affida(a);
          }
          // Esc nella casella non chiude il profilo: chi scrive non deve perdere il posto.
          if (e.key === "Escape") e.stopPropagation();
        }}
        rows={3}
        maxLength={MAX_TESTO}
        placeholder={"stanza" in a ? "Cosa deve fare la squadra? L'AD lo divide fra chi serve." : `Cosa deve fare ${nome}? Scrivilo come lo diresti a voce.`}
        className="w-full rounded-lg border border-black/15 bg-white text-sm px-3 py-2 leading-snug"
      />
      {idee.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Compiti pronti: tocca per scriverlo nella casella">
          {pronte.map((x) => (
            <button
              key={x.etichetta}
              type="button"
              onClick={(e) => {
                // Quello che avevi scritto a mano non sparisce: resta da riprendere con un tocco.
                const scritto = bozza.trim();
                if (scritto && !pronte.some((p) => p.testo.trim() === scritto) && scritto !== (primaDelPronto ?? "").trim())
                  setTolto((m) => ({ ...m, [k]: bozza }));
                scrivi(x.testo);
                const da = Date.now();
                setProntoAppena({ k, da });
                window.setTimeout(() => setProntoAppena((p) => (p?.da === da ? null : p)), PAUSA_TOCCHI_MS + 30);
                // Un compito da finire («Accordo con …») lascia il cursore in fondo, pronto a scrivere.
                const casella = e.currentTarget.form?.querySelector("textarea");
                requestAnimationFrame(() => {
                  casella?.focus();
                  casella?.setSelectionRange(x.testo.length, x.testo.length);
                });
              }}
              className="rounded-full border border-black/15 bg-white px-2.5 py-0.5 text-xs text-black/75 hover:border-black/40"
            >
              {x.etichetta}
            </button>
          ))}
        </div>
      )}
      {primaDelPronto != null && (
        <button type="button" className="text-xs font-medium text-black/70 hover:underline" onClick={() => scriviAMano(primaDelPronto)}>
          ↩ Rimetti quello che avevi scritto
        </button>
      )}
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={bozza.trim().length < 3 || daFinire || inPausa || invio.stato === "invio"}
          className="rounded-lg bg-brand text-white text-sm font-medium px-3 py-1.5 hover:bg-brand-dark disabled:opacity-50"
        >
          {invio.stato === "invio" ? "Lo mando…" : "stanza" in a ? "Affida alla squadra" : `Affida a ${nome}`}
        </button>
        <span className="text-xs text-black/50">{daFinire ? "Finisci la frase, poi mandalo" : "Ctrl+Invio per mandarlo"}</span>
      </div>
      {invio.stato === "errore" && <p className="text-sm text-[#b23a48]">{invio.messaggio}</p>}
      {invio.stato === "ok" && (
        <div className="text-sm space-y-1" aria-live="polite">
          <p className="font-medium text-[#3d7a47]">{invio.via === "ad" ? "Fatto: il compito è partito." : "Fatto: il compito è in coda."}</p>
          {invio.via === "ad" ? (
            <p className="text-black/65">
              L&apos;AD ci sta lavorando sul tuo piano Max, passando da n8n. La risposta arriva qui sotto, di solito in pochi minuti e al massimo in mezz&apos;ora.
            </p>
          ) : invio.via === "incerto" ? (
            <p className="text-black/65">
              n8n non ha confermato in tempo: forse è partito lo stesso. Se fra 20 minuti qui sotto non vedi la risposta, ridallo.
            </p>
          ) : worker?.vivo ? (
            <p className="text-black/65">
              {"senior" in a && a.senior !== "AD"
                ? `Il worker lo prende fra pochi minuti: vedrai ${nome} mettersi al lavoro sulla mappa.`
                : "Il worker lo prende fra pochi minuti: vedrai l'AD mettersi al lavoro e passarlo a chi serve."}
            </p>
          ) : (
            <>
              <p className="text-black/65">
                {worker?.vivo === false
                  ? `Ma il worker è spento: finché non lo riaccendi, il compito aspetta. ${DUE_GIORNI} Se lo vuoi adesso, copialo e incollalo in una sessione di Claude Code.`
                  : "Non so se il worker è acceso. Se lo vuoi adesso, copialo e incollalo in una sessione di Claude Code."}
              </p>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(testoPerSessione(invio.richiesta));
                    setCopiato(k);
                  } catch {
                    window.prompt("Copia il compito:", testoPerSessione(invio.richiesta));
                  }
                }}
                className="rounded-lg border border-black/15 bg-white text-sm px-3 py-1"
              >
                {copiato === k ? "Copiato" : "Copia il compito per una sessione"}
              </button>
            </>
          )}
        </div>
      )}
      {invio.stato !== "ok" && fraseWorker && <p className="text-xs text-[#9a5b13]">{fraseWorker}</p>}
    </form>
    );
  };

  /** I compiti dati dall'ufficio, col loro stato e l'inizio del risultato. */
  const elencoCompiti = (lista: CompitoUfficio[], titolo: string, conChi = false) =>
    lista.length > 0 && (
      <div>
        <h3 className="text-[13px] font-semibold">{titolo}</h3>
        <ul className="mt-1 space-y-[8px] text-sm">
          {lista.map((c) => {
            const st = STATO_COMPITO[c.stato] ?? { parola: c.stato, colore: "#8d8d99" };
            return (
              <li key={c.id} className="leading-snug">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-black/55">
                  <span className="inline-flex items-center gap-1 font-medium" style={{ color: st.colore }}>
                    <span aria-hidden className="inline-block w-2 h-2 rounded-full" style={{ background: st.colore }} />
                    {st.parola}
                  </span>
                  <span>{quando(c.creato)}</span>
                  {conChi && (
                    <button type="button" className="font-medium text-black/75 hover:underline" onClick={() => (c.squadra ? vaiAStanza(c.chi) : vaiA(c.chi))}>
                      {c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)}
                    </button>
                  )}
                  {c.stato === "in_attesa" && (
                    <button type="button" onClick={() => annullaCompito(c.id)} className="ml-auto text-black/55 hover:text-black underline">
                      Annulla
                    </button>
                  )}
                </div>
                <div className="line-clamp-2 break-words">{c.testo}</div>
                {c.risposta ? (
                  <details className="mt-0.5 text-black/60">
                    <summary className="cursor-pointer line-clamp-3 break-words">{c.esito}</summary>
                    <div className="mt-1 whitespace-pre-wrap break-words text-black/75">{c.risposta}</div>
                  </details>
                ) : (
                  c.esito && <div className="mt-0.5 text-black/60 line-clamp-3 break-words">{c.esito}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );

  /** «Chi lo sa fare»: sul computer sta nella colonna accanto alla mappa, così la mappa non si sposta. */
  const boxCandidati = (
    <section aria-label="Chi lo sa fare" aria-live="polite" className="surface-muted p-[13px] mb-[8px] text-sm">
            {candidati.length ? (
              <>
                <div className="text-xs text-black/55 mb-1">Chi lo sa fare: sulla mappa si accendono solo loro. Tocca un nome per dargli il compito.</div>
                <ul className="space-y-1">
                  {candidati.map((c) => (
                    <li key={c.nome} className="flex flex-wrap items-baseline gap-x-2">
                      <button type="button" className="font-semibold hover:underline" onClick={() => vaiA(c.nome, cerca.trim())}>
                        {nomeDi(c.nome)}
                      </button>
                      <span className="text-xs text-black/50">{info.get(c.nome)?.stanza}</span>
                      <span className="text-black/65 min-w-0 truncate">«{c.perche}»</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <div className="text-black/65">Nessun senior ha queste parole nel suo mansionario.</div>
            )}
            <button type="button" onClick={() => vaiA("AD", cerca.trim())} className="mt-[8px] text-sm font-medium hover:underline">
              Non sai a chi darlo? Dallo all&apos;AD: sceglie lui →
            </button>
    </section>
  );

  const pannelloScheda = (scheda || stanzaSel) && (
    <div
      ref={schedaRef}
      tabIndex={-1}
      aria-live="polite"
      className="card p-[21px] space-y-[8px] lg:shadow-hover outline-none focus-visible:ring-2 focus-visible:ring-brand"
      // Il profilo è appena arrivato sotto il dito: il tocco era per la mappa, non per lui.
      onMouseDownCapture={(e) => {
        if (toccoInPausa(Date.now(), saltoRef.current)) e.preventDefault();
      }}
      onClickCapture={(e) => {
        if (toccoInPausa(Date.now(), saltoRef.current)) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {scheda && (
        <>
          <div className="flex items-start gap-[8px]">
            <div className="min-w-0">
              <div className="text-xs text-black/55">{info.get(scheda.nome)?.stanza}</div>
              <h2 className="text-[20px] font-bold tracking-tight break-words">{nomeDi(scheda.nome)}</h2>
            </div>
            <button type="button" onClick={() => scegli(null)} className="ml-auto text-xs text-black/55 hover:text-black">
              Chiudi
            </button>
          </div>
          <div className="inline-flex items-center gap-1.5 text-sm font-medium">
            <span aria-hidden className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: STATI[scheda.stato].colore }} />
            {STATI[scheda.stato].breve}
          </div>
          <p className="text-sm text-black/70">{STATI[scheda.stato].lungo}</p>
          {profiloSel?.descrizione && <p className="text-sm text-black/60">{profiloSel.descrizione}</p>}
          {profiloSel?.modello && MODELLO[profiloSel.modello] && <p className="text-xs text-black/55">{MODELLO[profiloSel.modello]}.</p>}

          <button
            type="button"
            onClick={() => preparaNellaCasella({ senior: scheda.nome }, compitoCaccia(scheda.nome))}
            className="text-sm font-medium hover:underline text-left"
          >
            {scheda.nome === "AD" ? "Fai cercare lavoro alla squadra →" : `Fagli cercare lavoro da solo →`}
          </button>
          {boxCompito({ senior: scheda.nome }, nomeDi(scheda.nome), profiloSel?.richieste ?? [])}
          {(() => {
            const suoi = (trovati?.lavori ?? []).filter((l) => l.senior === scheda.nome && (l.stato === "nuovo" || l.stato === "affidato") && !archiviatiT.includes(l.id));
            return suoi.length > 0 ? (
              <div>
                <h3 className="text-[13px] font-semibold">Lavori che ha trovato da fare</h3>
                <ul className="mt-1 space-y-1 text-sm">
                  {suoi.slice(0, 5).map((l) => (
                    <li key={l.id} className="flex items-start gap-2">
                      <span aria-hidden className="mt-1.5 inline-block w-2 h-2 rounded-full shrink-0" style={{ background: COLORE_TROVATO[l.colore].colore }} />
                      <span className="min-w-0">
                        <span className="font-medium">{l.titolo}</span>
                        {l.stato === "nuovo" ? (
                          <button type="button" onClick={() => preparaNellaCasella({ senior: scheda.nome }, l.compito)} className="ml-2 text-xs underline text-black/65 hover:text-black">
                            Mettilo nella casella
                          </button>
                        ) : (
                          <span className="ml-2 text-xs text-black/55">affidato</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null;
          })()}

          {!!profiloSel?.sa_fare?.length && (
            <div>
              <h3 className="text-[13px] font-semibold">Cosa sa fare</h3>
              <ul className="mt-1 space-y-0.5 text-sm text-black/75 list-disc pl-[21px]">
                {profiloSel.sa_fare.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          {!!profiloSel?.rimanda.length && (
            <div>
              <h3 className="text-[13px] font-semibold">Per altre cose, chiedi a</h3>
              <ul className="mt-1 space-y-0.5 text-sm">
                {profiloSel.rimanda.map((r) => (
                  <li key={r.a} className="leading-snug">
                    <span className="text-black/60">{r.per}:</span>{" "}
                    <button type="button" className="font-medium hover:underline" onClick={() => vaiA(r.a)}>
                      {r.a}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {compiti === null ? (
            <p className="text-sm text-black/55">Non riesco a leggere i suoi compiti: la coda non risponde.</p>
          ) : (
            elencoCompiti(compitiDi(scheda.nome), "I suoi compiti")
          )}
          {scheda.ultima ? (
            <div className="surface-muted p-[13px] text-sm">
              <div className="text-xs text-black/55">
                Ultima traccia: {quando(scheda.ultima.quando)}
                {(() => {
                  const g = giorniFa(scheda.ultima.quando, adesso);
                  return g != null && g >= 1 ? `, ${g} ${g === 1 ? "giorno" : "giorni"} fa` : "";
                })()}{" "}
                · {PAROLE_FONTE[scheda.ultima.fonte]}
              </div>
              <div className="mt-1 break-words">{scheda.ultima.cosa}</div>
            </div>
          ) : (
            <p className="text-sm text-black/55">Nessuna traccia nelle tre fonti.</p>
          )}
          {scheda.esiti != null && <p className="text-xs text-black/55">Esiti scritti nel suo quaderno: {scheda.esiti}.</p>}
        </>
      )}
      {stanzaSel && (
        <>
          <div className="flex items-start gap-[8px]">
            <div className="min-w-0">
              <div className="text-xs text-black/55">Stanza</div>
              <h2 className="text-[20px] font-bold tracking-tight">{stanzaSel.titolo}</h2>
            </div>
            <button type="button" onClick={() => scegli(null)} className="ml-auto text-xs text-black/55 hover:text-black">
              Chiudi
            </button>
          </div>
          {(() => {
            const c = contiStanze.get(stanzaSel.id)!;
            return (
              <p className="text-sm text-black/70">
                {c.svegli} su {c.tot} svegli in settimana
                {c.mai ? `, ${c.mai} mai usati` : ""}
                {c.aspetta ? `, ${c.aspetta} in fila alla tua porta` : ""}.
              </p>
            );
          })()}
          <button
            type="button"
            onClick={() => preparaNellaCasella({ stanza: stanzaSel.titolo }, compitoCaccia(""))}
            className="text-sm font-medium hover:underline text-left"
          >
            Fai cercare lavoro a questa squadra →
          </button>
          {boxCompito({ stanza: stanzaSel.titolo }, stanzaSel.titolo, [])}
          {compiti === null ? (
            <p className="text-sm text-black/55">Non riesco a leggere i compiti della squadra: la coda non risponde.</p>
          ) : (
            elencoCompiti(compiti?.filter((c) => c.squadra && c.chi === stanzaSel.titolo).slice(0, 5) ?? [], "I compiti della squadra")
          )}
          <ul className="space-y-1 text-sm">
            {stanzaSel.membri.map((n) => {
              const s = perNome.get(n);
              return (
                <li key={n} className="flex items-start gap-2">
                  <span aria-hidden className="mt-1.5 inline-block w-2 h-2 rounded-full shrink-0" style={{ background: STATI[s?.stato ?? "mai"].colore }} />
                  <span className="min-w-0">
                    <button type="button" className="font-medium hover:underline" onClick={() => vaiA(n)}>
                      {n}
                    </button>{" "}
                    <span className="text-black/55">· {STATI[s?.stato ?? "mai"].breve.toLowerCase()}</span>
                    <span className="block text-xs text-black/55 line-clamp-2">{info.get(n)?.descrizione}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );

  const pannelloCompiti = (
    <div className="card p-[21px] space-y-[13px]">
      <div>
        <h2 className="text-[17px] font-bold tracking-tight">Dai un compito</h2>
        <p className="text-sm text-black/65 mt-1">
          Tocca un omino o una stanza sulla mappa, oppure scrivi in alto cosa ti serve: ti dico chi lo sa fare. Nel profilo trovi cosa sa
          fare ognuno e i compiti già pronti da affidare.
        </p>
      </div>
      {viaAD ? (
        <p className="text-sm text-[#3d7a47]">I compiti li fa l&apos;AD sul tuo piano Max, passando da n8n: non serve il worker. La risposta arriva qui sotto.</p>
      ) : fraseWorker ? (
        <p className="text-sm text-[#9a5b13] surface-muted p-[13px]">{fraseWorker}</p>
      ) : worker?.vivo ? (
        <p className="text-sm text-[#3d7a47]">Il worker è acceso: i compiti partono fra pochi minuti.</p>
      ) : null}
      <button type="button" onClick={() => vaiA("AD")} className="text-sm font-medium hover:underline">
        Non sai a chi darlo? Dallo all&apos;AD →
      </button>
      {compiti === null ? (
        <p className="text-sm text-black/55">Non riesco a leggere i compiti già dati: la coda non risponde.</p>
      ) : compiti === undefined ? (
        <p className="text-sm text-black/55">Carico i compiti già dati…</p>
      ) : compiti.length ? (
        elencoCompiti(compiti.slice(0, 13), "I compiti che hai dato", true)
      ) : (
        <p className="text-sm text-black/55">Non hai ancora dato compiti dall&apos;ufficio.</p>
      )}
    </div>
  );

  // La chat centrale: le ultime richieste in ordine di tempo, con chi le ha prese e la risposta.
  const chatCentrale = (
    <section aria-label="Chiedi alla squadra" className="card p-[21px] space-y-[13px]">
      <div>
        <h2 className="text-[18px] font-semibold">Chiedi alla squadra</h2>
        <p className="text-sm text-black/60">
          Scrivi cosa ti serve: lo prende il senior che lo sa fare, e la risposta torna qui. In una chat la squadra ricorda gli ultimi scambi, e chi lavora può chiedere un parere a due colleghi.
        </p>
      </div>
      {(() => {
        const tutte = elencoChat(compiti ?? []);
        const visibili = tutte.filter((c) => vediArchiviate || !archiviate.includes(c.id));
        const quante = tutte.filter((c) => archiviate.includes(c.id)).length;
        return (
          <div className="flex flex-wrap items-center gap-[8px] text-sm">
            <select
              aria-label="Le tue chat"
              value={chatAttiva ?? ""}
              onChange={(e) => apriChat(e.target.value || null)}
              className="min-w-0 max-w-full flex-1 rounded-lg border border-black/15 bg-transparent px-2 py-1.5"
            >
              <option value="">Nuova chat</option>
              {chatAttiva && !tutte.some((c) => c.id === chatAttiva) && <option value={chatAttiva}>Chat appena aperta</option>}
              {visibili.map((c) => (
                <option key={c.id} value={c.id}>
                  {archiviate.includes(c.id) ? "(archiviata) " : ""}
                  {c.titolo} · {c.messaggi}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => apriChat(null)} className="rounded-lg border border-black/15 px-3 py-1.5 font-medium hover:bg-black/5">
              Nuova chat
            </button>
            {chatAttiva && tutte.some((c) => c.id === chatAttiva) && (
              <button type="button" onClick={() => archivia(chatAttiva, !archiviate.includes(chatAttiva))} className="text-black/60 underline hover:text-black">
                {archiviate.includes(chatAttiva) ? "Riporta tra le chat" : "Archivia"}
              </button>
            )}
            {quante > 0 && (
              <button type="button" onClick={() => setVediArchiviate((v) => !v)} className="text-black/60 underline hover:text-black">
                {vediArchiviate ? "Nascondi le archiviate" : `Archiviate (${quante})`}
              </button>
            )}
          </div>
        );
      })()}
      {chatAttiva === null && <p className="text-sm text-black/55">Chat nuova: scrivi la prima domanda qui sotto.</p>}
      {compiti && chatAttiva && compiti.some((c) => chatDelCompito(c) === chatAttiva) && (
        // In colonna rovesciata: la richiesta più nuova sta in fondo ed è quella che si vede, anche quando la lista scorre.
        <ol aria-live="polite" className="flex flex-col-reverse gap-[13px] max-h-[377px] overflow-y-auto">
          {compiti.filter((c) => chatDelCompito(c) === chatAttiva).slice(0, 40).map((c) => {
            const st = STATO_COMPITO[c.stato] ?? { parola: c.stato, colore: "#8d8d99" };
            return (
              <li key={c.id} className="space-y-[5px]">
                <div className="ml-auto w-fit max-w-[85%] rounded-2xl bg-brand/10 px-[13px] py-[8px] text-sm whitespace-pre-wrap break-words">{c.testo}</div>
                <div className="w-fit max-w-[85%] rounded-2xl surface-muted px-[13px] py-[8px] text-sm">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs">
                    <span className="font-semibold">{c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)}</span>
                    <span style={{ color: st.colore }}>{st.parola}</span>
                    <span className="text-black/50">{quando(c.creato)}</span>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap break-words text-black/80">
                    {c.risposta || c.esito || "Ci sta lavorando…"}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {chatAttiva && (compiti?.filter((c) => chatDelCompito(c) === chatAttiva).length ?? 0) >= CHAT_LUNGA && (
        <p className="text-sm text-[#9a5b13]">
          Questa chat è lunga: ogni messaggio si porta dietro gli ultimi scambi e consuma di più. Per un argomento nuovo apri una chat nuova.
        </p>
      )}
      <form
        className="space-y-[8px]"
        onSubmit={(e) => {
          e.preventDefault();
          chiedi();
        }}
      >
        <textarea
          aria-label="La tua richiesta alla squadra"
          value={chat}
          maxLength={MAX_TESTO}
          rows={2}
          placeholder="Es.: controlla gli incassi di novembre del Pane Quotidiano"
          className="w-full rounded-xl border border-black/15 p-[8px] text-sm"
          onChange={(e) => {
            setChat(e.target.value);
            if (invioChat.stato !== "invio") setInvioChat({ stato: "fermo" });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              chiedi();
            }
          }}
        />
        {sceltaChat && (
          <div className="text-xs text-black/65">
            Se ne occupa <strong>{nomeDi(sceltaChat.nome)}</strong>
            {info.get(sceltaChat.nome)?.stanza ? ` (${info.get(sceltaChat.nome)?.stanza})` : ""}: «{sceltaChat.perche}»
            {(sceltaChat.altri.length > 0 || sceltaChat.nome !== "AD") && (
              <span className="ml-1">
                Oppure:
                {[...sceltaChat.altri.map((a) => a.nome), ...(sceltaChat.nome !== "AD" ? ["AD"] : [])].map((n) => (
                  <button key={n} type="button" className="ml-1 underline hover:text-black" onClick={() => setSceltoChat(n)}>
                    {nomeDi(n)}
                  </button>
                ))}
              </span>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-[8px]">
          <button
            type="submit"
            disabled={!sceltaChat || invioChat.stato === "invio"}
            className="rounded-lg bg-brand text-white text-sm font-medium px-3 py-1.5 hover:bg-brand-dark disabled:opacity-50"
          >
            {invioChat.stato === "invio" ? "Lo mando…" : "Manda"}
          </button>
          {invioChat.messaggio && (
            <span role="status" className={invioChat.stato === "errore" ? "text-sm text-[#b3261e]" : "text-sm text-[#3d7a47]"}>
              {invioChat.messaggio}
            </span>
          )}
        </div>
      </form>
    </section>
  );

  // LA CASELLA DEI LAVORI TROVATI (Nicola, 9/12/2026): tutti i lavori che i senior hanno trovato da fare da soli.
  // Niente parte da qui: «Affidalo» prepara il compito nel profilo del senior, e lo manda Nicola.
  const boxTrovati = (() => {
    const lavori = trovati?.lavori ?? [];
    const archiviato = (l: LavoroTrovato) => archiviatiT.includes(l.id);
    const aperti = lavori.filter((l) => (l.stato === "nuovo" || l.stato === "affidato") && !archiviato(l));
    const finiti = lavori.filter((l) => (l.stato === "fatto" || l.stato === "chiuso") && !archiviato(l));
    const nascosti = lavori.filter(archiviato);
    const lista = vistaTrovati === "aperti" ? aperti : vistaTrovati === "finiti" ? finiti : nascosti;
    const mostrati = tuttiTrovati ? lista : lista.slice(0, PRIMI_TROVATI);
    const fonti = trovati ? (Object.keys(NOMI_FONTI) as (keyof Caccia["fonti"])[]) : [];
    const lette = fonti.filter((f) => trovati?.fonti[f] === true).map((f) => NOMI_FONTI[f]);
    const nonLette = fonti
      .filter((f) => trovati?.fonti[f] !== true)
      .map((f) => (f === "marketplace" && trovati?.marketplace_collegato === false ? `${NOMI_FONTI[f]} (non collegati al Pannello)` : NOMI_FONTI[f]));
    const nuovi = aperti.filter((l) => l.stato === "nuovo").length;
    const schede: { k: typeof vistaTrovati; parola: string; n: number }[] = [
      { k: "aperti", parola: "Da fare", n: aperti.length },
      { k: "finiti", parola: "Fatti e chiusi", n: finiti.length },
      { k: "archiviati", parola: "Archiviati da te", n: nascosti.length },
    ];
    return (
      <section aria-label="Lavori trovati dai senior" className="card p-[21px] space-y-[13px]">
        <div className="flex flex-wrap items-baseline gap-x-[13px] gap-y-1">
          <h2 className="text-[18px] font-semibold">Lavori trovati dai senior</h2>
          {trovati && (
            <span className="text-sm text-black/60">
              {nuovi === 1 ? "1 da affidare" : `${nuovi} da affidare`}
              {aperti.length - nuovi > 0 ? `, ${aperti.length - nuovi} già affidati` : ""}
            </span>
          )}
          {trovati && <span className="ml-auto text-xs text-black/55">cercati alle {quando(trovati.ora).split(" ").pop()}, di nuovo fra 3 minuti</span>}
        </div>
        <p className="text-sm text-black/60 max-w-[754px]">
          I senior cercano da soli cosa c&apos;è da fare: nei dati del marketplace, nei lavori che un collega gli ha passato e che nessuno
          ha raccolto, e mentre lavorano scrivono quello che hanno visto. Qui non parte niente da solo: «Affidalo» prepara il compito nel
          profilo del senior, tu lo leggi e lo mandi.
        </p>
        {trovati === undefined ? (
          <p className="text-sm text-black/55">Cerco i lavori trovati…</p>
        ) : trovati === null ? (
          <p className="text-sm text-[#b23a48]">Non riesco a leggere i lavori trovati: il Pannello non ha risposto. Riprovo fra 3 minuti.</p>
        ) : (
          <>
            <div role="tablist" aria-label="Quali lavori vedere" className="flex flex-wrap gap-[8px]">
              {schede.map((x) => (
                <button
                  key={x.k}
                  type="button"
                  role="tab"
                  aria-selected={vistaTrovati === x.k}
                  onClick={() => {
                    setVistaTrovati(x.k);
                    setTuttiTrovati(false);
                  }}
                  className={`rounded-full border px-3 py-1 text-sm ${vistaTrovati === x.k ? "border-black/60 bg-black/[0.04] font-medium" : "border-black/15 text-black/70 hover:border-black/40"}`}
                >
                  {x.parola} · {x.n}
                </button>
              ))}
            </div>
            {mostrati.length ? (
              <ul className="grid gap-[8px] lg:grid-cols-2">
                {mostrati.map((l) => {
                  const c = COLORE_TROVATO[l.colore];
                  const st = STATO_TROVATO[l.stato];
                  const nome = info.has(l.senior) ? l.senior : "AD";
                  return (
                    <li key={l.id} className="surface-muted p-[13px] border-l-4 flex flex-col" style={{ borderLeftColor: c.colore }}>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-black/55">
                        <span className="inline-flex items-center gap-1 font-semibold" style={{ color: st.colore }}>
                          <span aria-hidden className="inline-block w-2 h-2 rounded-full" style={{ background: st.colore }} />
                          {st.parola}
                        </span>
                        <button type="button" className="font-semibold text-black/80 hover:underline" onClick={() => vaiA(nome)}>
                          {nomeDi(nome)}
                        </button>
                        <span>
                          {l.fonte === "passaggio" && l.da ? `${nomeDi(l.da)} gliel'ha passato` : FONTE_TROVATO[l.fonte]}
                        </span>
                        <span className="tabular-nums">{l.fonte === "marketplace" ? (trovati.marketplace_letto ? `letti ${quando(trovati.marketplace_letto)}` : "") : quando(l.quando)}</span>
                      </div>
                      <div className="text-sm font-semibold leading-snug mt-1">{l.titolo}</div>
                      {l.perche && <div className="text-sm text-black/65 mt-1 leading-snug break-words">{l.perche}</div>}
                      {l.esito && <div className="text-xs text-black/60 mt-1 break-words">Com&apos;è finita: {l.esito}</div>}
                      <div className="mt-[8px] pt-[8px] flex flex-wrap items-center gap-2 mt-auto">
                        <span className="text-xs font-medium" style={{ color: c.colore }} title={c.parola}>
                          {l.colore === "rosso" ? "Rosso" : l.colore === "giallo" ? "Giallo" : "Verde"}
                        </span>
                        {l.stato === "nuovo" && !archiviato(l) && (
                          <button
                            type="button"
                            onClick={() => affidaTrovato(l)}
                            className="rounded-lg bg-brand text-white text-xs font-medium px-2.5 py-1 hover:bg-brand-dark"
                          >
                            Affidalo a {nomeDi(nome)}
                          </button>
                        )}
                        <button type="button" onClick={() => archiviaTrovato(l.id, !archiviato(l))} className="ml-auto text-xs text-black/55 hover:text-black underline">
                          {archiviato(l) ? "Riportalo fra quelli da fare" : "Archivia"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-black/60">
                {vistaTrovati === "aperti"
                  ? nonLette.length
                    ? "Nelle fonti che ho letto non c'è nessun lavoro da fare. Non posso dire lo stesso di quelle che non ho letto, qui sotto."
                    : "Nelle fonti lette non c'è nessun lavoro da fare adesso."
                  : vistaTrovati === "finiti"
                    ? "Nessun lavoro trovato è ancora stato fatto o chiuso."
                    : "Non hai archiviato niente."}{" "}
                {vistaTrovati === "aperti" && "Per far cercare lavoro a un senior, tocca il suo omino e premi «Fagli cercare lavoro da solo»."}
              </p>
            )}
            {lista.length > PRIMI_TROVATI && (
              <button type="button" onClick={() => setTuttiTrovati((v) => !v)} className="text-sm font-medium hover:underline">
                {tuttiTrovati ? "Mostrane meno" : `Mostrali tutti (${lista.length})`}
              </button>
            )}
            <p className="text-xs text-black/55">
              {lette.length ? `Ho guardato: ${lette.join(", ")}.` : "Non ho potuto guardare nessuna fonte."}
              {nonLette.length ? ` Non ho potuto leggere: ${nonLette.join(", ")}.` : ""} Archiviare nasconde il lavoro solo su questo
              dispositivo: non si cancella niente.
            </p>
          </>
        )}
      </section>
    );
  })();

  return (
    <div className="mx-auto max-w-[1597px] px-[13px] sm:px-[21px] py-[21px] space-y-[21px]">
      <header className="flex flex-wrap items-end gap-[13px]">
        <div className="min-w-0">
          <Link href="/" className="text-xs text-black/55 hover:text-black">
            ← Torna al Pannello
          </Link>
          <h1 className="text-[26px] font-bold tracking-tight leading-tight">L&apos;ufficio della squadra</h1>
          <p className="text-sm text-black/60 max-w-[610px]">
            Ogni omino è un senior, e la pianta li mostra tutti. Si muove solo quando i dati dicono che ha fatto qualcosa. Tocca
            qualcuno per vedere cosa sa fare e dargli un compito.
          </p>
        </div>
        <div className="ml-auto text-xs text-black/55 text-right">
          {oraRoma && (
            <div>
              A Piacenza sono le {oraRoma.hour}:{oraRoma.minute} · i dati si aggiornano ogni minuto
            </div>
          )}
          {!dati && !errore && "Carico i dati…"}
          {errore && <div className="text-[#b23a48]">Non riesco a leggere i dati: {errore}</div>}
        </div>
      </header>
      {chatCentrale}

      {dati && (
        <section aria-label="Quanti senior in ogni stato" className="flex flex-wrap gap-[8px]">
          {ORDINE_STATI.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filtro === s}
              onClick={() => setFiltro((f) => (f === s ? null : s))}
              title={filtro === s ? "Tocca di nuovo per vedere tutti" : `Mostra sulla mappa solo chi è «${STATI[s].breve.toLowerCase()}»`}
              className={`kpi-tile min-w-[104px] flex-1 text-left transition-shadow ${filtro && filtro !== s ? "opacity-55" : ""}`}
              style={filtro === s ? { boxShadow: `inset 0 0 0 2px ${STATI[s].colore}` } : undefined}
            >
              <div className="kpi-tile-label">
                <span aria-hidden className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: STATI[s].colore }} />
                {STATI[s].breve}
              </div>
              <div className="kpi-tile-value">{conteggi[s]}</div>
            </button>
          ))}
          <div className={`kpi-tile min-w-[130px] flex-1 ${dati.fonti.lavori ? "" : "kpi-tile-off"}`}>
            <div className="kpi-tile-label">Lavori fermi in coda</div>
            <div className={`kpi-tile-value ${dati.fonti.lavori && dati.coda.in_attesa != null ? "" : "kpi-tile-value-off"}`}>{dati.fonti.lavori && dati.coda.in_attesa != null ? dati.coda.in_attesa : "non letti"}</div>
          </div>
        </section>
      )}

      {fontiSpente.length > 0 && (
        <p className="surface-muted px-[13px] py-[8px] text-sm">
          Una parte dei dati non arriva:{" "}
          {fontiSpente.map((f) => ({ sala: "il registro della squadra", lavori: "la coda dei lavori", quaderni: "i quaderni dei senior" })[f] ?? f).join(", ")}. Gli
          omini di quelle fonti restano fermi: non è detto che stiano davvero fermi.
        </p>
      )}

      <div className="card p-[13px]">
        <div className="flex flex-wrap items-center gap-[8px] mb-[8px]">
          {!replayUi.attivo ? (
            <button
              type="button"
              onClick={avviaReplay}
              disabled={!dati?.eventi.length}
              className="rounded-lg bg-brand text-white text-sm font-medium px-3 py-1.5 hover:bg-brand-dark disabled:opacity-50"
            >
              Rivedi le ultime {dati?.eventi.length ?? 21} mosse
            </button>
          ) : (
            <>
              {fermo ? (
                <button type="button" onClick={avanti} className="rounded-lg bg-brand text-white text-sm px-3 py-1.5">
                  Mossa successiva
                </button>
              ) : (
                <button type="button" onClick={pausa} className="rounded-lg bg-brand text-white text-sm px-3 py-1.5">
                  {replayUi.pausa ? "Riprendi" : "Pausa"}
                </button>
              )}
              {!fermo && (
                <button type="button" onClick={cambiaVelocita} className="rounded-lg border border-black/10 text-sm px-3 py-1.5">
                  Velocità {replayUi.velocita}×
                </button>
              )}
              <button type="button" onClick={chiudiReplay} className="rounded-lg border border-black/10 text-sm px-3 py-1.5">
                Torna all&apos;adesso
              </button>
            </>
          )}

          <div role="group" aria-label="Disposizione delle stanze" className="inline-flex rounded-lg border border-black/10 overflow-hidden text-sm">
            <button type="button" onClick={() => setOrdine(null)} aria-pressed={!ordine} className={`px-3 py-1.5 ${!ordine ? "bg-black/[0.06] font-medium" : ""}`}>
              Per squadra
            </button>
            <button
              type="button"
              onClick={disponiPerAttivita}
              disabled={!dati}
              aria-pressed={!!ordine}
              title="Mette vicino al tuo ufficio le stanze che lavorano di più"
              className={`px-3 py-1.5 border-l border-black/10 ${ordine ? "bg-black/[0.06] font-medium" : ""}`}
            >
              Per attività
            </button>
          </div>

          <input
            type="search"
            list="ufficio-nomi"
            value={cerca}
            onChange={(e) => {
              setCerca(e.target.value);
              // Apre il profilo solo se il nome è stato SCELTO dall'elenco, non mentre lo scrivi: «seo per il
              // fornaio» apriva seo alla terza lettera (collaudo del 7/12/2026).
              const n = e.target.value.trim();
              const scelto = (e.nativeEvent as InputEvent).inputType === "insertReplacementText" || !(e.nativeEvent as InputEvent).inputType;
              if (scelto && TUTTI_I_NOMI.includes(n)) vaiA(n);
            }}
            onKeyDown={(e) => {
              const n = cerca.trim();
              if (e.key === "Enter" && TUTTI_I_NOMI.includes(n)) {
                e.preventDefault();
                vaiA(n);
              }
            }}
            placeholder="Cosa ti serve? Es. un reel, il bando, i numeri della settimana"
            aria-label="Cosa ti serve? Ti dico chi lo sa fare"
            className="rounded-lg border border-black/15 bg-white text-sm px-3 py-1.5 min-w-[233px] flex-1"
          />
          <datalist id="ufficio-nomi">
            {TUTTI_I_NOMI.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </div>

        {cerca.trim().length >= 2 && <div className="lg:hidden">{boxCandidati}</div>}


        {/* Una riga sola sopra la mappa: la mossa del replay, o il filtro, o la legenda. Ha sempre la stessa
            altezza, così accendere un filtro non sposta la mappa e non ridispone le stanze. */}
        <div className="min-h-[34px] mb-[8px] flex flex-col justify-center">
          {mossaOra ? (
          <div className="surface-muted px-[13px] py-[5px] text-sm truncate" aria-live="polite">
            <span className="font-semibold">
              Mossa {replayUi.indice + 1} di {replayUi.totale} · {quando(mossaOra.quando)}
            </span>{" "}
            · {nomeDi(mossaOra.chi)}
            {mossaOra.verso ? ` → ${nomeDi(mossaOra.verso)}` : ""}: <span>{mossaOra.testo}</span>
          </div>
          ) : filtro ? (
          <div className="surface-muted px-[13px] py-[3px] text-sm flex items-center gap-2" aria-live="polite">
            <span aria-hidden className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: STATI[filtro].colore }} />
            <span>
              Sulla mappa vedi solo chi è <span className="font-semibold">{STATI[filtro].breve.toLowerCase()}</span>: {conteggi[filtro]} senior.{" "}
              {filtro !== "mai" && conteggi[filtro] === 0 ? "Oggi nessuno." : ""}
            </span>
            <button type="button" onClick={() => setFiltro(null)} className="ml-auto shrink-0 rounded-lg border border-black/10 px-3 py-0.5 text-sm">
              Vedi tutti
            </button>
          </div>
          ) : (
        <div className="flex flex-wrap items-center gap-x-[13px] gap-y-1 text-xs text-black/65" aria-label="Legenda della mappa">
          {ORDINE_STATI.filter((s) => s !== "mai").map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span aria-hidden className="inline-block w-3 h-2 rounded-full" style={{ background: STATI[s].colore, opacity: 0.85 }} />
              {STATI[s].breve}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-block w-3 h-3 rounded-[3px] border border-dashed border-black/40" />
            Sbiadito nel tratteggio: mai usato
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-flex w-4 h-4 items-center justify-center rounded-full border border-[#e09f3e] text-[10px] font-bold text-[#e09f3e]">?</span>
            In fila da te
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="inline-block w-2.5 h-3 bg-[#fbf8f2] border border-black/25" />
            Porta un lavoro
          </span>
        </div>
          )}
        </div>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_377px] gap-[13px] items-start">
          <div
            ref={contRef}
            className="rounded-xl flex items-center justify-center overflow-hidden"
            style={{ background: "#2b2622", height: area.h || undefined, minHeight: 300 }}
          >
            {scala > 0 && (
              <canvas
                ref={canvasRef}
                role="img"
                aria-label={riassunto}
                style={{ width: cssW, height: cssH, display: "block", cursor: "pointer" }}
                onPointerMove={(e) => {
                  hoverRef.current = cosaSotto(e);
                }}
                onPointerLeave={() => {
                  hoverRef.current = null;
                }}
                onClick={(e) => {
                  const b = cosaSotto(e);
                  scegli(b);
                  if (b) mostraScheda();
                }}
              />
            )}
          </div>
          {/* L'altezza massima e lo scorrimento valgono solo accanto alla mappa (da lg). Sul telefono la colonna
              scende sotto la mappa e prende tutta l'altezza che le serve: prima restava alta come la mappa e il
              profilo finiva sotto «Cosa dice l'ufficio» (collaudo del 7/12/2026). */}
          <div
            ref={colonnaRef}
            className="mt-[13px] lg:mt-0 lg:overflow-auto lg:max-h-[var(--alto-mappa)]"
            style={{ ["--alto-mappa" as string]: `${Math.max(area.h, 300)}px` } as React.CSSProperties}
          >
            {cerca.trim().length >= 2 && <div className="hidden lg:block">{boxCandidati}</div>}
            {pannelloScheda || pannelloCompiti}
          </div>
        </div>
      </div>

      {boxTrovati}

      {frasi.length > 0 && (
        <section aria-label="Cosa dice l'ufficio" className="grid gap-[8px] sm:grid-cols-2 xl:grid-cols-3">
          {frasi.map((f, i) => (
            <div key={i} className="surface-muted p-[13px] border-l-4" style={{ borderLeftColor: TONI[f.tono].colore }}>
              <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: TONI[f.tono].colore }}>
                {TONI[f.tono].parola}
              </div>
              <div className="text-sm font-semibold leading-snug mt-0.5">{f.titolo}</div>
              <div className="text-sm text-black/60 mt-1 leading-snug">{f.dettaglio}</div>
            </div>
          ))}
        </section>
      )}


      <div className="grid gap-[21px] lg:grid-cols-[1.618fr_1fr] items-start">
        <section className="card p-[21px]">
          <h2 className="text-[15px] font-semibold tracking-tight">Le ultime mosse</h2>
          {dati?.eventi.length ? (
            <ol className="mt-[8px] space-y-2 text-sm">
              {[...dati.eventi].reverse().map((e, i) => (
                <li key={i} className="leading-snug">
                  <span className="text-xs text-black/50 tabular-nums">{quando(e.quando)}</span>{" "}
                  {e.chi === "nicola" ? (
                    <span className="font-medium">{nomeDi(e.chi)}</span>
                  ) : (
                    <button type="button" className="font-medium hover:underline" onClick={() => vaiA(e.chi)}>
                      {nomeDi(e.chi)}
                    </button>
                  )}
                  {e.verso ? ` → ${nomeDi(e.verso)}` : ""}:{" "}
                  <span className="text-black/70 line-clamp-2" title={e.testo}>
                    {e.testo}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-[8px] text-sm text-black/55">{dati ? "Nessuna mossa registrata." : "…"}</p>
          )}
        </section>
        <section className="card p-[21px]">
          <h2 className="text-[15px] font-semibold tracking-tight">Come si legge</h2>
          <ul className="mt-[8px] space-y-1 text-sm">
            {ORDINE_STATI.map((s) => (
              <li key={s} className="flex gap-2">
                <span aria-hidden className="mt-1.5 inline-block w-2 h-2 rounded-full shrink-0" style={{ background: STATI[s].colore }} />
                <span>
                  <span className="font-medium">{STATI[s].breve}.</span> <span className="text-black/60">{STATI[s].lungo}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-[13px] text-xs text-black/55 leading-relaxed">
            L&apos;ovale sotto ogni omino ha il colore del suo stato. Tocca un riquadro in alto per vedere sulla mappa solo quello stato; tocca
            di nuovo, o premi Esc, per tornare a tutti. Tocca un omino o una scrivania per aprire il suo profilo: cosa sa fare, cosa ha fatto
            per ultimo, e la casella per dargli un compito. Tocca una stanza per dare un compito a tutta la squadra. Nella casella in alto
            scrivi cosa ti serve: si accendono solo i senior che lo sanno fare. Sul
            muro di ogni stanza la luce dice com&apos;è messa: verde se qualcuno lavora o ha lavorato in settimana, arancio se qualcuno
            aspetta te, spenta se non ha mai lavorato. I fogli sul tavolo dell&apos;archivio sono i lavori fermi in coda. Di sera le luci si
            abbassano come a Piacenza.
          </p>
        </section>
      </div>

      <details className="card p-[21px]">
        <summary className="cursor-pointer text-[15px] font-semibold tracking-tight">Elenco per stanza</summary>
        <div className="mt-[13px] grid gap-[21px] sm:grid-cols-2 lg:grid-cols-3">
          {[{ titolo: "Direzione", membri: [{ nome: "AD" }] }, ...squadra.stanze].map((st) => (
            <div key={st.titolo}>
              <h3 className="text-sm font-semibold">
                {st.titolo === "Direzione" ? (
                  st.titolo
                ) : (
                  <button type="button" onClick={() => vaiAStanza(st.titolo)} className="hover:underline text-left">
                    {st.titolo}
                  </button>
                )}
              </h3>
              <ul className="mt-1 space-y-0.5 text-sm">
                {st.membri.map((m) => {
                  const s = perNome.get(m.nome);
                  return (
                    <li key={m.nome}>
                      <button type="button" onClick={() => vaiA(m.nome)} className="hover:underline text-left">
                        {nomeDi(m.nome)}
                      </button>{" "}
                      <span className="text-black/55">· {s ? STATI[s.stato].breve.toLowerCase() : "…"}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </details>

      <footer className="flex items-center gap-[8px] text-xs text-black/50 pb-[34px]">
        <span>
          Fonti: il registro della squadra, la coda dei lavori, i quaderni dei senior
          {dati?.quaderni_aggiornati ? ` (quaderni contati il ${dati.quaderni_aggiornati})` : ""}.
        </span>
        {adesso > 0 && <Luna fase={faseLuna(adesso)} />}
      </footer>
    </div>
  );
}

function Luna({ fase }: { fase: number }) {
  const luce = 1 - Math.abs(1 - 2 * fase); // 0 nuova, 1 piena
  return (
    <span
      aria-hidden
      className="ml-auto inline-block w-[10px] h-[10px] rounded-full"
      style={{
        background: "#efe7d6",
        boxShadow: `inset ${(fase < 0.5 ? -1 : 1) * Math.round(10 * (1 - luce))}px 0 0 0 rgba(43,38,34,0.55)`,
        opacity: 0.7,
      }}
    />
  );
}

// ══ DISEGNO ═════════════════════════════════════════════════════════════════════════════════════

function rett(g: CanvasRenderingContext2D, k: number, x: number, y: number, w: number, h: number, colore: string) {
  const x0 = Math.round(x * k);
  const y0 = Math.round(y * k);
  g.fillStyle = colore;
  g.fillRect(x0, y0, Math.max(1, Math.round((x + w) * k) - x0), Math.max(1, Math.round((y + h) * k) - y0));
}

function testo(g: CanvasRenderingContext2D, k: number, s: string, x: number, y: number, dim: number, colore: string, allinea: CanvasTextAlign = "left", maxW?: number): number {
  const px = Math.max(7, dim * k);
  g.font = `600 ${px}px Inter, system-ui, sans-serif`;
  g.fillStyle = colore;
  g.textAlign = allinea;
  g.textBaseline = "alphabetic";
  let t = s;
  if (maxW) {
    const lim = maxW * k;
    while (t.length > 3 && g.measureText(t).width > lim) t = t.slice(0, -2);
    if (t !== s) t = t.trimEnd() + "…";
  }
  g.fillText(t, x * k, y * k);
  return g.measureText(t).width / k;
}

/** Larghezza (in quadretti) occupata dal nome della stanza sul muro: le finestre vanno dopo. */
const finestreDa = new WeakMap<StanzaPianta, number>();

function disegnaFondo(g: CanvasRenderingContext2D, p: Pianta, k: number) {
  g.imageSmoothingEnabled = false;
  rett(g, k, 0, 0, p.w, p.h, "#d9d1c4");
  // La trama dei corridoi: quincunx cosmatesco (quattro punti e il centro), al 6%.
  g.fillStyle = "rgba(43,38,34,0.06)";
  const d = Math.max(1, k * 0.14);
  for (let y = 0; y < p.h; y += 3) {
    for (let x = 0; x < p.w; x += 3) {
      for (const [dx, dy] of [[0.3, 0.3], [2.7, 0.3], [1.5, 1.5], [0.3, 2.7], [2.7, 2.7]]) g.fillRect((x + dx) * k - d / 2, (y + dy) * k - d / 2, d, d);
    }
  }

  for (const st of p.stanze) {
    const pav =
      st.tipo === "nicola"
        ? ["#e8c9b8", "#e2bfac"]
        : st.tipo === "ad"
          ? ["#efd9c9", "#e9cfbd"]
          : st.tipo === "archivio"
            ? ["#ddd6c8", "#d6cfbf"]
            : [`hsl(${st.tinta} 32% 87%)`, `hsl(${st.tinta} 30% 83%)`];
    rett(g, k, st.x - 0.15, st.y + 0.2, st.w + 0.3, st.h, "rgba(0,0,0,0.12)"); // ombra
    rett(g, k, st.x, st.y, st.w, st.h, "#3f342d");
    for (let y = st.y + 1; y < st.y + st.h - 1; y++) for (let x = st.x + 1; x < st.x + st.w - 1; x++) rett(g, k, x, y, 1, 1, (x + y) % 2 ? pav[0] : pav[1]);
    rett(g, k, st.x + 1, st.y + 1, st.w - 2, 1, "#6e5b4e"); // la faccia del muro di sopra
    rett(g, k, st.x + 1, st.y + 1.85, st.w - 2, 0.15, "#5a4a3f");
    rett(g, k, st.portaX - 1, st.y + st.h - 1, 2, 1, "#b9ab97"); // la porta
    rett(g, k, st.portaX - 1, st.y + st.h - 1, 0.15, 1, "#3f342d");
    rett(g, k, st.portaX + 0.85, st.y + st.h - 1, 0.15, 1, "#3f342d");
    const largo = testo(g, k, st.titolo, st.x + 1.3, st.y + 1.74, 0.8, "#fff3e3", "left", st.w - 4.8);
    finestreDa.set(st, st.x + 1.4 + largo + 0.6);

    if (st.tipo === "squadra" && st.membri.length >= 3) {
      const px = st.x + st.w - 2.1;
      const py = st.y + st.h - 2.3;
      rett(g, k, px + 0.25, py + 0.6, 0.6, 0.55, "#9c5b3b");
      rett(g, k, px, py, 1.1, 0.7, "#4f8a4b");
      rett(g, k, px + 0.2, py - 0.25, 0.7, 0.4, "#62a35d");
    }
    if (st.tipo === "nicola") {
      rett(g, k, st.x + 1.6, st.y + st.h - 3, 2.2, 1.2, "#7d4b3a"); // il divanetto per chi aspetta
      rett(g, k, st.x + 1.6, st.y + st.h - 3, 2.2, 0.35, "#94604c");
      rett(g, k, st.x + st.w - 2.4, st.y + 2.4, 1, 1.6, "#4f8a4b");
      rett(g, k, st.x + st.w - 2.2, st.y + 3.6, 0.6, 0.5, "#9c5b3b");
    }
    if (st.tipo === "archivio") {
      for (let i = 0; i < 5; i++) {
        const ax = st.x + 1.5 + i * 1.05;
        rett(g, k, ax, st.y + 2.1, 0.95, 1.5, "#7b8794");
        rett(g, k, ax + 0.1, st.y + 2.5, 0.75, 0.05, "#56606b");
        rett(g, k, ax + 0.1, st.y + 3.0, 0.75, 0.05, "#56606b");
        rett(g, k, ax + 0.38, st.y + 2.3, 0.2, 0.07, "#c9d1d9");
      }
      const c = p.coda;
      rett(g, k, c.x, c.y, c.w, c.h, "#8a5a33");
      rett(g, k, c.x, c.y, c.w, 0.2, "#a8743f");
      rett(g, k, c.x + 0.15, c.y + c.h, 0.25, 0.4, "#5e3d22");
      rett(g, k, c.x + c.w - 0.4, c.y + c.h, 0.25, 0.4, "#5e3d22");
      testo(g, k, "coda dei lavori", c.x + c.w / 2, c.y + c.h + 1.1, 0.5, "#5a4a3f", "center");
    }
  }

  const leggibile = k >= 13;
  for (const posto of [...Object.values(p.posti), p.nicola]) {
    const s = posto.scrivania;
    rett(g, k, s.x, s.y, s.w, s.h, "#a0703c");
    rett(g, k, s.x, s.y, s.w, 0.18, "#bf8a52");
    rett(g, k, s.x, s.y + s.h - 0.25, s.w, 0.25, "#7a5229");
    rett(g, k, s.x + 1.05, s.y - 0.05, 0.9, 0.62, "#2b2b33"); // monitor
    rett(g, k, s.x + 1.4, s.y + 0.57, 0.2, 0.15, "#2b2b33");
    rett(g, k, s.x + 0.9, s.y + 0.82, 1.2, 0.2, "#d8d2c8"); // tastiera
    rett(g, k, s.x + 2.35, s.y + 0.35, 0.3, 0.3, "#efe7d6"); // la tazza
    // il sedile: sta sotto l'omino; lo schienale lo disegna il livello vivo, davanti a lui
    rett(g, k, posto.seduto.x - 0.5, posto.seduto.y - 0.62, 1.0, 0.62, "#4a4d5a");
    rett(g, k, posto.seduto.x - 0.5, posto.seduto.y - 0.62, 1.0, 0.1, "#5d6070");
    if (leggibile || posto.nome === "nicola" || posto.nome === "AD") {
      testo(g, k, nomeDi(posto.nome), posto.seduto.x, posto.sedia.y + 0.95, 0.46, "rgba(43,38,34,0.78)", "center", 3.8);
    }
  }
}

function schermo(stato: StatoSenior, t: number): string {
  switch (stato) {
    case "lavora":
      return Math.floor(t * 9) % 2 ? "#7fe3ff" : "#a5eeff";
    case "consegnato":
      return "#8ee59b";
    case "aspetta-te":
      return "#f4c56a";
    case "errore":
      return Math.floor(t * 3) % 2 ? "#ff6b6b" : "#c94646";
    case "sveglio":
      return "#6b8fb0";
    default:
      return "#16181d";
  }
}

function cielo(notte: number): string {
  if (notte >= 0.85) return "#1d2a4a";
  if (notte > 0.15) return "#e9a66a";
  return "#a9d8f5";
}

/** `stato` serve al filtro; `alone` è il colore dell'ovale sotto l'omino (lo stato, o la mossa che sta facendo). */
type Omino = { nome: string; p: Punto; modo: "seduto" | "piedi" | "dorme"; su: boolean; passo: number; fumetto: string | null; colore: string; foglio: boolean; stato: StatoSenior; alone: string };
/** Lo schienale di una sedia: si disegna davanti all'omino seduto, così si vede che è seduto. `stato` null = la sedia di Nicola. */
type Sedia = { nome: string; p: Punto; stato: StatoSenior | null };

function disegnaVivo(
  g: CanvasRenderingContext2D,
  p: Pianta,
  k: number,
  o: {
    dati: DatiApi | null;
    replay: Replay | null;
    t: number;
    sel: Bersaglio;
    hover: Bersaglio;
    notte: number;
    conti: Map<string, ContoStanza>;
    filtro: StatoSenior | null;
    /** «Chi lo sa fare?»: si accendono solo loro, col nome sopra. */
    evidenzia: Set<string> | null;
    fondo: HTMLCanvasElement;
  },
): Map<string, Punto> {
  const { dati, replay, t, notte } = o;
  const pos = new Map<string, Punto>();
  const stato = new Map<string, StatoSenior>((dati?.senior ?? []).map((s) => [s.nome, s.stato]));

  // finestre (il cielo vero di Piacenza) e la luce di ogni stanza sul muro
  for (const st of p.stanze) {
    const x0 = finestreDa.get(st) ?? st.x + 4;
    for (let x = x0; x + 1.2 < st.x + st.w - 2.6; x += 2.2) {
      rett(g, k, x, st.y + 1.15, 1.2, 0.55, cielo(notte));
      rett(g, k, x + 0.57, st.y + 1.15, 0.06, 0.55, "#6e5b4e");
      if (notte >= 0.85 && hash(st.id + x) % 3 === 0) rett(g, k, x + 0.25, st.y + 1.25, 0.08, 0.08, "#fff6d8");
    }
    if (st.tipo !== "squadra") continue;
    const c = o.conti.get(st.id);
    if (!c) continue;
    const luce = c.aspetta ? "#e09f3e" : c.lavora ? "#2a9d8f" : c.svegli ? "#5aa469" : c.mai === c.tot ? "#2a2421" : "#8d8d99";
    g.fillStyle = luce;
    g.beginPath();
    g.arc((st.x + st.w - 1.55) * k, (st.y + 1.45) * k, 0.26 * k, 0, Math.PI * 2);
    g.fill();
    if (c.svegli || c.aspetta) {
      g.fillStyle = luce + "55";
      g.beginPath();
      g.arc((st.x + st.w - 1.55) * k, (st.y + 1.45) * k, 0.45 * k, 0, Math.PI * 2);
      g.fill();
    }
    testo(g, k, `${c.svegli}/${c.tot}`, st.x + st.w - 2.0, st.y + 1.7, 0.62, "#f2e3cf", "right");
  }

  // la coda: un foglio per ogni lavoro fermo (fino a 34)
  if (dati?.fonti.lavori && dati.coda.in_attesa != null) {
    const n = dati.coda.in_attesa;
    const c = p.coda;
    for (let i = 0; i < Math.min(n, 34); i++) {
      const col = i % 3;
      const alt = Math.floor(i / 3);
      rett(g, k, c.x + 0.35 + col * 1.15, c.y + 1.3 - alt * 0.1, 0.9, 0.65, i % 2 ? "#f6f1e7" : "#ece4d6");
    }
    if (n > 0) testo(g, k, String(n), c.x + c.w / 2, c.y - 0.25, 0.7, "#b23a48", "center");
  }

  const inFila = (dati?.senior ?? []).filter((s) => s.stato === "aspetta-te").map((s) => s.nome);
  const n = p.nicola.scrivania;
  rett(g, k, n.x + 0.2, n.y + 0.2, 0.7, 0.5, inFila.length ? "#f6f1e7" : "#bf8a52"); // il vassoio «da firmare»
  if (inFila.length) testo(g, k, String(inFila.length), n.x + 0.55, n.y - 0.2, 0.55, "#b23a48", "center");
  rett(g, k, n.x + 1.13, n.y + 0.03, 0.74, 0.44, "#16181d");

  const attore = replay ? replay.mosse[replay.indice] : null;
  const persone: Omino[] = [];
  const schermi: { x: number; y: number; st: StatoSenior }[] = [];
  const sedie: Sedia[] = [{ nome: "nicola", p: p.nicola.seduto, stato: null }];

  for (const [nome, posto] of Object.entries(p.posti)) {
    const st = stato.get(nome) ?? "mai";
    const s = posto.scrivania;
    rett(g, k, s.x + 1.13, s.y + 0.03, 0.74, 0.44, schermo(st, t + (hash(nome) % 7)));
    if (st !== "mai" && st !== "dorme") schermi.push({ x: s.x + 1.5, y: s.y + 0.25, st });
    sedie.push({ nome, p: posto.seduto, stato: st });
    if (attore && attore.e.chi === nome) continue;
    // Chi non ha mai lavorato siede al suo posto, fermo e sbiadito (lo sbiadisce `scena`): c'è, ma non ha ancora un lavoro.
    if (st === "mai") {
      persone.push({ nome, p: posto.seduto, modo: "seduto", su: true, passo: 0, fumetto: null, colore: "#8d8d99", foglio: false, stato: st, alone: STATI.mai.colore });
      continue;
    }
    if (st === "aspetta-te") {
      const q = p.attesaNicola[inFila.indexOf(nome) % p.attesaNicola.length];
      persone.push({ nome, p: q, modo: "piedi", su: true, passo: 0, fumetto: "?", colore: STATI[st].colore, foglio: true, stato: st, alone: STATI[st].colore });
      continue;
    }
    persone.push({
      nome,
      p: posto.seduto,
      modo: st === "dorme" ? "dorme" : "seduto",
      su: true,
      passo: st === "lavora" ? t : 0,
      fumetto: st === "dorme" ? "z" : st === "errore" ? "!" : st === "consegnato" ? "✓" : null,
      colore: st === "errore" ? STATI.errore.colore : st === "consegnato" ? STATI.consegnato.colore : "#8d8d99",
      foglio: false,
      stato: st,
      alone: STATI[st].colore,
    });
  }

  if (attore && p.posti[attore.e.chi]) {
    const posto = p.posti[attore.e.chi];
    const tt = replay!.t;
    const tipo = attore.e.tipo;
    const st = stato.get(attore.e.chi) ?? "mai";
    const alone =
      tipo === "chiede" ? STATI["aspetta-te"].colore : tipo === "errore" ? STATI.errore.colore : tipo === "consegna" || tipo === "passa" ? STATI.consegnato.colore : STATI.lavora.colore;
    if (attore.strada) {
      const L = lunghezza(attore.strada);
      const andata = L / PASSO;
      const li = tt >= andata && tt < andata + SOSTA;
      const d = tt < andata ? tt * PASSO : li ? L : Math.max(0, L - (tt - andata - SOSTA) * PASSO);
      const q = puntoLungo(attore.strada, d);
      const davanti = puntoLungo(attore.strada, tt < andata ? d + 0.2 : d - 0.2);
      persone.push({
        nome: attore.e.chi,
        p: q,
        modo: "piedi",
        su: davanti.y < q.y - 1e-3 || (li && tipo !== "passa"),
        passo: li ? 0 : tt,
        fumetto: li ? (tipo === "chiede" ? "?" : tipo === "consegna" ? "✓" : "…") : null,
        colore: tipo === "chiede" ? STATI["aspetta-te"].colore : STATI.consegnato.colore,
        foglio: tt < andata + SOSTA,
        stato: st,
        alone,
      });
    } else {
      persone.push({
        nome: attore.e.chi,
        p: posto.seduto,
        modo: "seduto",
        su: true,
        passo: tipo === "inizia" ? tt : 0,
        fumetto: tipo === "errore" ? "!" : tipo === "consegna" ? "✓" : tipo === "annullato" ? "×" : tipo === "in-coda" ? "+" : "…",
        colore: tipo === "errore" ? STATI.errore.colore : tipo === "consegna" ? STATI.consegnato.colore : "#6b6f80",
        foglio: false,
        stato: st,
        alone,
      });
      if (tipo === "in-coda" || tipo === "annullato") {
        const c = p.coda;
        const lampo = 0.35 + 0.35 * Math.abs(Math.sin(tt * 4));
        g.strokeStyle = tipo === "in-coda" ? `rgba(224,159,62,${lampo})` : `rgba(141,141,153,${lampo})`;
        g.lineWidth = Math.max(2, k * 0.12);
        g.strokeRect((c.x - 0.3) * k, (c.y - 0.3) * k, (c.w + 0.6) * k, (c.h + 0.6) * k);
      }
    }
  }

  // La sera: si abbassano le luci dell'ufficio, non le persone. Gli schermi accesi fanno luce.
  if (notte > 0) {
    g.fillStyle = `rgba(14,18,40,${0.32 * notte})`;
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    g.globalCompositeOperation = "lighter";
    for (const s of schermi) {
      const forte = s.st === "lavora" ? 0.5 : s.st === "sveglio" ? 0.16 : 0.32;
      const r = (s.st === "lavora" ? 2.2 : 1.5) * k;
      const grad = g.createRadialGradient(s.x * k, s.y * k, 0, s.x * k, s.y * k, r);
      const col = s.st === "aspetta-te" ? "244,197,106" : s.st === "errore" ? "255,107,107" : s.st === "consegnato" ? "142,229,155" : "127,227,255";
      grad.addColorStop(0, `rgba(${col},${forte * notte})`);
      grad.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grad;
      g.fillRect(s.x * k - r, s.y * k - r, 2 * r, 2 * r);
    }
    g.globalCompositeOperation = "source-over";
  }

  scena(g, k, t, persone, sedie, false);
  for (const x of persone) {
    pos.set(x.nome, x.p);
    if (x.fumetto) fumetto(g, k, x.p, x.modo, x.fumetto, x.colore, x.fumetto === "z" ? t + (hash(x.nome) % 5) * 0.444 : 0);
  }

  // I cartellini già messi: quelli dopo si spostano per non coprirli.
  const occupati: Riquadro[] = [];

  // Un riquadro in alto toccato, o una ricerca «chi lo sa fare?»: un velo chiaro su tutto, e si riaccendono
  // solo le postazioni di quello stato, o di chi lo sa fare. Con tutti e due, devono valere tutti e due.
  if (o.filtro || o.evidenzia) {
    const { filtro: f, evidenzia: ev } = o;
    const acceso = (nome: string, st: StatoSenior | null) => (!f || st === f) && (!ev || ev.has(nome));
    g.fillStyle = "rgba(246,241,232,0.68)";
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    const sedieF = sedie.filter((c) => acceso(c.nome, c.stato));
    // Chi sta facendo la mossa della riproduzione resta acceso anche se non è di quello stato.
    const personeF = persone.filter((x) => acceso(x.nome, x.stato) || (attore != null && x.nome === attore.e.chi));
    for (const c of sedieF) {
      const posto = p.posti[c.nome];
      if (!posto) continue;
      const s = posto.scrivania;
      const x0 = Math.floor((s.x - 0.3) * k);
      const y0 = Math.floor((s.y - 0.35) * k);
      const w = Math.ceil((s.w + 0.6) * k);
      const h = Math.ceil((posto.seduto.y + 1.65 - (s.y - 0.35)) * k);
      g.drawImage(o.fondo, x0, y0, w, h, x0, y0, w, h);
      rett(g, k, s.x + 1.13, s.y + 0.03, 0.74, 0.44, schermo(c.stato ?? "mai", t + (hash(c.nome) % 7)));
    }
    scena(g, k, t, personeF, sedieF, true);
    for (const x of personeF) if (x.fumetto) fumetto(g, k, x.p, x.modo, x.fumetto, x.colore, x.fumetto === "z" ? t + (hash(x.nome) % 5) * 0.444 : 0);
    // Chi lo sa fare porta il nome sopra la testa: sono pochi, e vanno trovati a colpo d'occhio.
    if (ev) {
      const scelti = new Set([o.sel, o.hover].flatMap((b) => (b?.tipo === "senior" ? [b.nome] : [])));
      for (const c of sedieF)
        if (!scelti.has(c.nome)) etichetta(g, k, pos.get(c.nome) ?? p.posti[c.nome]?.seduto, nomeDi(c.nome), "rgba(177,92,67,0.95)", occupati);
    }
  }

  // stanza scelta o sotto il puntatore
  for (const [b, colore] of [
    [o.hover, "rgba(255,255,255,0.85)"],
    [o.sel, "#B15C43"],
  ] as const) {
    if (b?.tipo !== "stanza") continue;
    const st = p.stanze.find((s) => s.id === b.id);
    if (!st) continue;
    g.strokeStyle = colore;
    g.lineWidth = Math.max(2, k * 0.14);
    g.strokeRect(st.x * k, st.y * k, st.w * k, st.h * k);
  }

  // senior scelto o sotto il puntatore, col suo nome: il suo cartellino scuro sostituisce quello della ricerca
  // e si mette dove non copre gli altri (terzo collaudo, 8/12/2026: montatore-video copriva regista-virale).
  for (const [b, colore] of [
    [o.hover, "rgba(255,255,255,0.9)"],
    [o.sel, "#B15C43"],
  ] as const) {
    if (b?.tipo !== "senior") continue;
    const q = pos.get(b.nome) ?? p.posti[b.nome]?.seduto;
    if (!q) continue;
    g.strokeStyle = colore;
    g.lineWidth = Math.max(2, k * 0.1);
    g.strokeRect((q.x - 0.75 * S) * k, (q.y - 1.5 * S) * k, 1.5 * S * k, 1.85 * S * k);
    const st = stato.get(b.nome);
    etichetta(g, k, q, st ? `${nomeDi(b.nome)} · ${STATI[st].breve.toLowerCase()}` : nomeDi(b.nome), "rgba(30,26,23,0.9)", occupati);
  }
  return pos;
}

type Riquadro = { x: number; y: number; w: number; h: number };

/**
 * Un cartellino col nome sopra la testa di un omino, sempre dentro la mappa. Con `occupati` i cartellini
 * non si coprono: se sopra la testa c'è già un altro nome, si prova sotto i piedi, poi più in alto e più in
 * basso, e si sceglie il posto che copre meno (collaudo del 7/12/2026: «reg» restava sotto montatore-video).
 */
function etichetta(g: CanvasRenderingContext2D, k: number, q: Punto | undefined, scritta: string, sfondo: string, occupati?: Riquadro[]) {
  if (!q) return;
  const dpr = g.canvas.width / Math.max(1, g.canvas.clientWidth || g.canvas.width);
  const hh = Math.max(18 * dpr, k * 0.95);
  g.font = `600 ${Math.max(11 * dpr, k * 0.62)}px Inter, system-ui, sans-serif`;
  const w = g.measureText(scritta).width + 12 * dpr;
  const x = Math.min(Math.max(q.x * k - w / 2, 2), g.canvas.width - w - 2);
  const sopra = (q.y - 1.6 * S) * k - hh - 2;
  const sotto = (q.y + 0.5 * S) * k + 2;
  const candidati = [sopra, sotto, sopra - hh - 2, sotto + hh + 2, sopra - 2 * (hh + 2), sotto + 2 * (hh + 2)].map((y) =>
    Math.min(Math.max(2, y), g.canvas.height - hh - 2),
  );
  const copre = (y: number) =>
    (occupati ?? []).reduce((tot, o) => tot + Math.max(0, Math.min(x + w, o.x + o.w) - Math.max(x, o.x)) * Math.max(0, Math.min(y + hh, o.y + o.h) - Math.max(y, o.y)), 0);
  let y = candidati[0];
  if (occupati) {
    let meno = Infinity;
    for (const c of candidati) {
      const v = copre(c);
      if (v < meno) [meno, y] = [v, c];
      if (v === 0) break;
    }
    occupati.push({ x, y, w, h: hh });
    // Un cartellino spostato dal suo posto porta un filo fino alla testa del suo omino: in una stanza
    // affollata i nomi impilati non dicevano di chi erano (secondo collaudo, 7/12/2026).
    if (y !== candidati[0]) {
      // Sopra la testa punta alla testa; sotto i piedi punta ai piedi, così il filo non attraversa l'omino.
      const testa = { x: q.x * k, y: y < (q.y - 1.5 * S) * k ? (q.y - 1.5 * S) * k : (q.y + 0.3 * S) * k };
      const bordoY = y + hh < testa.y ? y + hh : y > testa.y ? y : testa.y;
      g.strokeStyle = sfondo;
      g.lineWidth = Math.max(1, dpr);
      g.beginPath();
      g.moveTo(Math.min(Math.max(testa.x, x + 3), x + w - 3), bordoY);
      g.lineTo(testa.x, testa.y);
      g.stroke();
      g.beginPath();
      g.arc(testa.x, testa.y, Math.max(1.5 * dpr, k * 0.12), 0, Math.PI * 2);
      g.fillStyle = sfondo;
      g.fill();
    }
  }
  g.fillStyle = sfondo;
  g.fillRect(x, y, w, hh);
  g.fillStyle = "#fff8ef";
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.fillText(scritta, x + 6 * dpr, y + hh / 2);
}

/** Omini e schienali in ordine di profondità: chi sta più in basso sulla pianta passa davanti. */
function scena(g: CanvasRenderingContext2D, k: number, t: number, persone: Omino[], sedie: Sedia[], forte: boolean) {
  const pezzi: { y: number; f: () => void }[] = [];
  for (const x of persone)
    pezzi.push({
      y: x.p.y,
      f: () => {
        alone(g, k, x, t, forte);
        // Chi non ha mai lavorato è sbiadito a 1/φ (0,618), salvo quando un filtro lo riaccende: si vede che c'è, non che lavora.
        if (x.stato === "mai" && !forte) g.globalAlpha = 1 / PHI;
        disegnaOmino(g, k, x.nome, x.p, x.modo, x.su, x.passo, x.foglio);
        g.globalAlpha = 1;
      },
    });
  for (const c of sedie) pezzi.push({ y: c.p.y + 0.005, f: () => schienale(g, k, c, forte) });
  pezzi.sort((a, b) => a.y - b.y);
  for (const q of pezzi) q.f();
}

/** L'ovale colorato sotto ogni omino: il colore è il suo stato, lo stesso dei riquadri in alto. Chi lavora respira piano. */
function alone(g: CanvasRenderingContext2D, k: number, x: Omino, t: number, forte: boolean) {
  const seduto = x.modo !== "piedi";
  const cx = x.p.x * k;
  const cy = (x.p.y - (seduto ? 0.24 : 0)) * k;
  const rx = (seduto ? 0.86 : 0.62) * k;
  const ry = (seduto ? 0.5 : 0.26) * k;
  const respiro = x.stato === "lavora" && t ? 0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / 2.22 + (hash(x.nome) % 7)) : 0.5; // 20 × 111 ms
  const debole = x.stato === "dorme" ? 0.55 : x.stato === "mai" ? 0.382 : 1; // 0,382 = 1/φ²
  g.fillStyle = x.alone;
  g.globalAlpha = (forte ? 0.55 : 0.26 + 0.16 * respiro) * debole;
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = (forte ? 1 : 0.8) * debole;
  g.strokeStyle = x.alone;
  g.lineWidth = Math.max(1.5, k * (forte ? 0.12 : 0.08));
  g.stroke();
  g.globalAlpha = 1;
}

/** Lo schienale, davanti all'omino seduto. Se chi siede lì non ha mai lavorato, un tratteggio intorno al suo posto. */
function schienale(g: CanvasRenderingContext2D, k: number, c: Sedia, forte: boolean) {
  const { x, y } = c.p;
  rett(g, k, x - 0.56, y - 0.3, 1.12, 0.4, "#3d3f4a");
  rett(g, k, x - 0.56, y - 0.3, 1.12, 0.09, "#5d6070");
  rett(g, k, x - 0.1, y + 0.1, 0.2, 0.16, "#2a2c35");
  rett(g, k, x - 0.42, y + 0.24, 0.84, 0.08, "#2a2c35");
  if (c.stato !== "mai") return;
  g.save();
  g.setLineDash([Math.max(2, k * 0.16), Math.max(2, k * 0.12)]);
  g.strokeStyle = forte ? "rgba(60,50,45,0.85)" : "rgba(60,50,45,0.32)";
  g.lineWidth = Math.max(1, k * (forte ? 0.09 : 0.06));
  g.strokeRect((x - 0.75) * k, (y - 0.85) * k, 1.5 * k, 1.3 * k);
  g.restore();
}

/** Un omino a quadretti. `p` è il punto dei piedi (in piedi) o del sedere (seduto). Unità: 1/16 di quadretto × S. */
function disegnaOmino(g: CanvasRenderingContext2D, k: number, nome: string, p: Punto, modo: "seduto" | "piedi" | "dorme", su: boolean, passo: number, foglio: boolean) {
  const h = hash(nome);
  const pelle = PELLE[h % PELLE.length];
  const capelli = CAPELLI[(h >>> 3) % CAPELLI.length];
  const lunghi = (h >>> 7) % 3 === 0;
  const tinta = (h >>> 11) % 360;
  const maglia = nome === "AD" ? "#B15C43" : `hsl(${tinta} 52% 46%)`;
  const ombra = nome === "AD" ? "#8f4733" : `hsl(${tinta} 52% 36%)`;
  const u = S / 16;
  const R = (x: number, y: number, w: number, hh: number, c: string) => rett(g, k, p.x + x * u, p.y + y * u, w * u, hh * u, c);

  if (modo === "piedi") {
    const gamba = Math.floor(passo * 8) % 2;
    R(-5, -1, 10, 2, "rgba(0,0,0,0.18)");
    R(-4, -5 - gamba, 3, 5 + gamba, "#34394a");
    R(1, -5 - (1 - gamba) * (passo ? 1 : 0), 3, 5 + (1 - gamba) * (passo ? 1 : 0), "#34394a");
    R(-5, -13, 10, 8, maglia);
    R(-7, -12 + gamba, 2, 6, ombra);
    R(5, -12 + (1 - gamba) * (passo ? 1 : 0), 2, 6, ombra);
    R(-7, -6 + gamba, 2, 2, pelle);
    R(5, -6 + (1 - gamba) * (passo ? 1 : 0), 2, 2, pelle);
    R(-4, -21, 8, 8, pelle);
    if (su) {
      R(-4, -22, 8, 7, capelli);
      if (lunghi) R(-4, -15, 8, 3, capelli);
    } else {
      R(-4, -22, 8, 3, capelli);
      R(-2, -18, 1, 1, "#1d1d1d");
      R(1, -18, 1, 1, "#1d1d1d");
      if (lunghi) {
        R(-5, -21, 1, 7, capelli);
        R(4, -21, 1, 7, capelli);
      }
    }
    if (nome === "AD") R(-1, -13, 2, 4, "#f3e6d8"); // la cravatta chiara dell'AD
    if (foglio) R(5, -11, 4, 5, "#fbf8f2");
    return;
  }

  if (modo === "dorme") {
    R(-5, -9, 10, 9, maglia);
    R(-7, -12, 14, 3, ombra);
    R(-4, -16, 8, 6, pelle);
    R(-4, -17, 8, 5, capelli);
    return;
  }

  const batte = passo > 0 ? Math.floor(passo * 10) % 2 : 0;
  R(-5, -9, 10, 9, maglia);
  R(-7, -9, 2, 6, ombra);
  R(5, -9, 2, 6, ombra);
  R(-6, -12 - batte, 2, 3, pelle);
  R(4, -12 - (passo > 0 ? 1 - batte : 0), 2, 3, pelle);
  R(-4, -16, 8, 7, pelle);
  R(-4, -17, 8, 7, capelli);
  if (lunghi) R(-4, -10, 8, 2, capelli);
}

function fumetto(g: CanvasRenderingContext2D, k: number, p: Punto, modo: "seduto" | "piedi" | "dorme", segno: string, colore: string, t: number) {
  const alto = (modo === "piedi" ? 1.75 : 1.35) * S;
  const ciclo = t % 2.22;
  const sale = segno === "z" ? ciclo * 0.25 : 0;
  const x = p.x + 0.55 * S;
  const y = p.y - alto - sale;
  const r = 0.36 * S;
  g.fillStyle = segno === "z" ? `rgba(255,255,255,${0.9 - ciclo * 0.3})` : "#ffffff";
  g.beginPath();
  g.arc(x * k, y * k, r * k, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = colore;
  g.lineWidth = Math.max(1, k * 0.06);
  g.stroke();
  g.fillStyle = colore;
  g.font = `700 ${Math.max(8, k * 0.5 * S)}px Inter, system-ui, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(segno, x * k, y * k + k * 0.02);
}
