"use client";
/**
 * LA CHAT «CHIEDI ALLA SQUADRA» (rifatta il 10/12/2026). Nicola: «faccio fatica a leggere, a spostarmi, mi si incrociano
 * gli occhi… voglio che sia veramente molto efficiente… più semplice, più facile da usare… e la possibilità di
 * allegare foto o file».
 *
 * Cosa cambia rispetto a prima:
 * - sta in un pezzo suo: scrivere nella casella non ridisegna più tutto l'ufficio e tutte le risposte a ogni lettera;
 * - le risposte sono testo pieno, largo quanto la colonna, senza scatola dentro la scatola; il carattere è più grande;
 * - in alto una riga sola (chat, nuova, menu, ingrandisci); sul telefono la chat apre a tutto schermo;
 * - la casella cresce mentre scrivi, il tasto per mandare è accanto, e c'è la graffetta per foto, PDF e testi
 *   (anche incollati o trascinati);
 * - ogni risposta ha «Copia»; un messaggio senza risposta ha «Rimanda»; un tasto porta all'ultimo scambio;
 * - mentre una risposta è in arrivo la chat chiede ogni 15 secondi solo lo stato (poche centinaia di byte) e rilegge
 *   tutto solo quando è cambiato: prima la risposta arrivava fino a un minuto dopo.
 */
import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { CHAT_LUNGA, chiSeNeOccupa, elencoChat, etichettaChat, GRUPPI_CHAT, restoDopoInvio } from "@/lib/ufficio/chat";
import { chatDelCompito, MAX_TESTO, type CompitoUfficio } from "@/lib/ufficio/compito";
import { MAX_ALLEGATI, MAX_TOTALE, pesoInViaggio, pesoLeggibile, troppoInsieme, type AllegatoInviato } from "@/lib/ufficio/allegati";
import { ACCETTA, preparaFile } from "@/lib/ufficio/allegati-telefono";
import type { ProfiloSenior } from "@/lib/ufficio/abilita";
import { quando } from "./Scheda";
import RispostaChat from "./RispostaChat";
import { nomeDi, STATO_COMPITO } from "./parole";

/** Ogni quanto la chat chiede «è cambiato qualcosa?» mentre aspetta una risposta. */
const ATTESA_MS = 15_000;
/** Oltre due ore un messaggio rimasto «in coda» non si guarda più ogni 15 secondi: resta la lettura di ogni minuto. */
const ATTESA_MAX_MS = 2 * 60 * 60 * 1000;
const ASPETTA = new Set(["in_attesa", "in_corso"]);
/** Le bozze scritte, per chat: restano se Nicola chiude la chat, cambia scheda o ricarica la pagina (solo il testo). */
const BOZZE_SALVATE = "ufficio.bozze";

type Fermato = (esito: { errore: string | null; testo: string }) => void;
type Allegato = { id: string; allegato: AllegatoInviato; anteprima: string | null; byte: number };
/**
 * La bozza di una chat: il testo e i file non ancora mandati. La tiene la pagina (Ufficio), non la chat: la chat si
 * smonta quando Nicola cambia scheda o la chiude sul telefono, e prima testo e foto sparivano (collaudo del 10/12/2026).
 */
export type BozzaChat = { testo: string; allegati: Allegato[] };

function testiSalvati(): Record<string, string> {
  try {
    const x = JSON.parse(sessionStorage.getItem(BOZZE_SALVATE) || "{}");
    return x && typeof x === "object" ? (x as Record<string, string>) : {};
  } catch {
    return {};
  }
}
function salvaTesto(chiave: string, testo: string) {
  try {
    const tutti = testiSalvati();
    if (testo.trim()) tutti[chiave] = testo;
    else delete tutti[chiave];
    sessionStorage.setItem(BOZZE_SALVATE, JSON.stringify(tutti));
  } catch {
    /* niente memoria della scheda: la bozza resta finché la pagina è aperta */
  }
}

/** Il testo da incollare altrove (WhatsApp, una mail): senza i segni di formattazione «##», «**», «`». */
export function perCopiare(t: string): string {
  return t
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
type Avviso = { tono: "ok" | "errore" | "attento"; testo: string } | null;

const CSS_CHAT = `
.ch-lista{flex:1 1 0;min-height:144px;scroll-padding-top:8px;overflow-anchor:none}
@media (max-width:899px){.ch-lista{flex:none;max-height:61vh}}
.uf-grande .ch-lista{flex:1 1 0!important;max-height:none!important}
.ch-testo{font-size:15px;line-height:1.62;color:#ece3d6}
@media (max-width:899px){.ch-testo{font-size:16px}}
.ch-testo .uf-risposta{max-width:68ch}
.ch-tuo{font-size:15px;line-height:1.55}
@media (max-width:899px){.ch-tuo{font-size:16px}}
.ch-icona{width:40px;height:40px;flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;border:0;background:transparent;color:#cfc4b6;cursor:pointer}
.ch-icona:disabled{opacity:.4;cursor:default}
@media (hover:hover){.ch-icona:not(:disabled):hover{background:rgba(255,236,214,0.08);color:#fff6ea}}
.ch-icona:focus-visible,.ch-mini:focus-visible,.ch-manda:focus-visible{outline:2px solid #e9a084;outline-offset:2px}
.ch-mini{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 8px;border-radius:8px;border:1px solid rgba(255,236,214,0.14);background:transparent;color:#cfc4b6;font-size:12px;font-weight:600;cursor:pointer}
@media (hover:hover){.ch-mini:hover{background:rgba(255,236,214,0.07);color:#fff6ea}}
.ch-barra{border-radius:21px;background:rgba(0,0,0,0.28);border:1px solid rgba(255,236,214,0.12);transition:border-color .2s}
.ch-barra:focus-within{border-color:rgba(233,160,132,0.55)}
.ch-barra[data-sopra="1"]{border-color:#e9a084;border-style:dashed}
.ch-campo{flex:1;min-width:0;resize:none;border:0;outline:none;background:transparent;color:#f3ebe0;font:inherit;font-size:16px;line-height:1.5;padding:9px 0;max-height:9.5em}
.ch-campo::placeholder{color:#8f8576}
.ch-manda{width:40px;height:40px;flex:none;border-radius:50%;border:0;background:#b35e44;color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.ch-manda:disabled{background:rgba(255,236,214,0.1);color:#8f8576;cursor:default}
@media (hover:hover){.ch-manda:not(:disabled):hover{background:#c96a4e}}
.ch-giu{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);height:34px;padding:0 13px;border-radius:17px;border:1px solid rgba(255,236,214,0.16);background:#3a302a;color:#fff6ea;font-size:13px;font-weight:600;box-shadow:0 8px 21px rgba(0,0,0,.35);cursor:pointer}
@media (pointer:coarse){.ch-icona{width:44px;height:44px}.ch-mini{height:36px;padding:0 10px}}
.ch-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:no-preference){.ch-entra{animation:ch-entra .34s cubic-bezier(.382,0,.618,1)}@keyframes ch-entra{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}
`;

const Icona = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const IC = {
  graffetta: "M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5",
  manda: "M12 19V5M5 12l7-7 7 7",
  piu: "M12 5v14M5 12h14",
  altro: "M5 12h.01M12 12h.01M19 12h.01",
  ingrandisci: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  riduci: "M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7",
  chiudi: "M18 6L6 18M6 6l12 12",
  copia: "M9 9h11v11H9zM5 15H4V4h11v1",
  file: "M14 3H6v18h12V7zM14 3v4h4",
};


/** Uno scambio: il messaggio di Nicola e la risposta. Non si ridisegna mentre Nicola scrive nella casella. */
const Scambio = memo(function Scambio({
  c,
  ultimo,
  intero,
  tastoFerma,
  fermato,
  rimanda,
}: {
  c: CompitoUfficio;
  ultimo: boolean;
  /** il messaggio intero si mostra solo nelle chat di Nicola: in una caccia sarebbe il testo lungo per la macchina */
  intero: boolean;
  tastoFerma: (c: CompitoUfficio, dopo: Fermato) => ReactNode;
  fermato: (c: CompitoUfficio) => Fermato;
  rimanda: (c: CompitoUfficio) => void;
}) {
  const [copiato, setCopiato] = useState(false);
  const st = STATO_COMPITO[c.stato] ?? { parola: c.stato, colore: "#9a9aa6" };
  const chi = c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi);
  const testo = c.risposta || c.esito || (ASPETTA.has(c.stato) ? "Ci sta lavorando…" : "");
  const copia = async () => {
    try {
      await navigator.clipboard.writeText(perCopiare(c.risposta || c.esito || ""));
      setCopiato(true);
      setTimeout(() => setCopiato(false), 1600);
    } catch {
      /* niente appunti (pagina non sicura o permesso negato): il testo si seleziona a mano */
    }
  };
  return (
    <li data-id={c.id} data-ultimo={ultimo ? "" : undefined} className={`flex flex-col gap-[13px] border-t border-[rgba(255,236,214,0.07)] pt-[21px] first:border-t-0 first:pt-0 ${ultimo ? "ch-entra" : ""}`}>
      <div className="ml-auto flex max-w-[85%] flex-col items-end gap-[5px]">
        <div className="ch-tuo w-fit whitespace-pre-wrap break-words rounded-[18px_18px_5px_18px] bg-[#4f2d22] px-[13px] py-[8px] text-[#fff6ea] [overflow-wrap:anywhere]">{(intero && c.testoIntero) || c.testo}</div>
        {c.allegati.length > 0 && (
          <ul aria-label="Allegati" className="m-0 flex list-none flex-wrap justify-end gap-[5px] p-0">
            {c.allegati.map((n) => (
              <li key={n} className="inline-flex max-w-[233px] items-center gap-[5px] rounded-[8px] bg-[rgba(255,236,214,0.06)] px-[8px] py-[3px] text-[12px] text-[#cfc4b6]">
                <Icona d={IC.file} size={13} />
                <span className="truncate">{n}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-col gap-[8px]">
        <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[5px] text-[12px]">
          <span className="font-bold text-[#f3ebe0]">{chi}</span>
          <span style={{ color: st.colore }}>
            {ASPETTA.has(c.stato) && <span aria-hidden className="mr-[5px] inline-block h-[6px] w-[6px] animate-pulse rounded-full bg-current align-middle" />}
            {st.parola}
          </span>
          <span className="text-[#8f8576]">{quando(c.aggiornato || c.creato)}</span>
          <span className="ml-auto flex items-center gap-[5px]">
            {c.stato === "fatto" && (c.risposta || c.esito) && (
              <button type="button" className="ch-mini" onClick={copia} aria-label={`Copia la risposta di ${chi}, ${quando(c.aggiornato || c.creato)}`}>
                <Icona d={IC.copia} size={13} />
                {copiato ? "Copiata" : "Copia"}
              </button>
            )}
            {(c.stato === "errore" || c.stato === "annullato") && (
              <button type="button" className="ch-mini" onClick={() => rimanda(c)} title="Rimette il messaggio nella casella: correggilo se serve e mandalo">
                Rimanda
              </button>
            )}
            {tastoFerma(c, fermato(c))}
          </span>
        </div>
        {testo && (
          <div className="ch-testo">
            <RispostaChat testo={testo} />
          </div>
        )}
      </div>
    </li>
  );
});

export default function ChatSquadra({
  compiti,
  profili,
  titoliStanze,
  stanzaDi,
  grande,
  setGrande,
  telefono,
  chiudi,
  ricaricaCompiti,
  ricaricaTutto,
  metti,
  tastoFerma,
  colonnaRef,
  bozze,
}: {
  compiti: CompitoUfficio[] | null | undefined;
  profili: ProfiloSenior[];
  titoliStanze: readonly string[];
  stanzaDi: (nome: string) => string | undefined;
  grande: boolean;
  setGrande: (v: boolean) => void;
  /** sul telefono la chat è sempre a tutto schermo, e la X la chiude */
  telefono: boolean;
  chiudi: () => void;
  ricaricaCompiti: () => void;
  ricaricaTutto: () => void;
  /** il messaggio appena mandato entra subito nella lista, senza aspettare la prossima lettura */
  metti: (c: CompitoUfficio) => void;
  tastoFerma: (c: CompitoUfficio, dopo: Fermato) => ReactNode;
  colonnaRef: RefObject<HTMLElement | null>;
  /** le bozze per chat, tenute dalla pagina: sopravvivono quando la chat si smonta */
  bozze: MutableRefObject<Map<string, BozzaChat>>;
}) {
  // ── le chat: quale è aperta, quali sono archiviate (nel telefono, non nel database) ───────────────
  const [chatAttiva, setChatAttiva] = useState<string | null>(null);
  const [archiviate, setArchiviate] = useState<string[]>([]);
  const [vediArchiviate, setVediArchiviate] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  // Il menu ⋯ si chiude col clic fuori, con Esc e quando il fuoco esce (collaudo del 10/12/2026: restava aperto).
  useEffect(() => {
    if (!menu) return;
    const fuori = (ev: PointerEvent) => {
      if (!menuRef.current?.contains(ev.target as Node)) setMenu(false);
    };
    const esc = (ev: KeyboardEvent) => {
      if (ev.key !== "Escape") return;
      ev.stopPropagation();
      setMenu(false);
      menuRef.current?.querySelector<HTMLButtonElement>("button[aria-haspopup]")?.focus();
    };
    document.addEventListener("pointerdown", fuori);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("pointerdown", fuori);
      document.removeEventListener("keydown", esc, true);
    };
  }, [menu]);
  useEffect(() => {
    try {
      setChatAttiva(localStorage.getItem("ufficio.chat") || null);
      const a = JSON.parse(localStorage.getItem("ufficio.chat.archiviate") || "[]");
      if (Array.isArray(a)) setArchiviate(a.filter((x) => typeof x === "string"));
    } catch {
      /* niente memoria locale: si parte da una chat nuova */
    }
  }, []);

  // ── la casella ──────────────────────────────────────────────────────────────────────────────────
  const [testo, setTesto] = useState("");
  const testoOra = useRef(testo);
  testoOra.current = testo;
  const [scelto, setScelto] = useState<string | null>(null);
  const [altri, setAltri] = useState(false);
  const [allegati, setAllegati] = useState<Allegato[]>([]);
  const allegatiOra = useRef(allegati);
  allegatiOra.current = allegati;
  // La bozza di ogni chat: aprendo una chat torna la sua; scrivendo si salva. Una foto non finisce nella chat sbagliata.
  const chiaveBozza = chatAttiva ?? "";
  const bozzaAperta = useRef<string | null>(null);
  useEffect(() => {
    bozzaAperta.current = chiaveBozza;
    const b = bozze.current.get(chiaveBozza);
    setTesto(b ? b.testo : (testiSalvati()[chiaveBozza] ?? ""));
    setAllegati(b ? b.allegati : []);
  }, [chiaveBozza, bozze]);
  useEffect(() => {
    const k = bozzaAperta.current;
    if (k === null) return;
    if (testo || allegati.length) bozze.current.set(k, { testo, allegati });
    else bozze.current.delete(k);
    salvaTesto(k, testo);
  }, [testo, allegati, bozze]);
  const [preparo, setPreparo] = useState(0);
  const [sopra, setSopra] = useState(false);
  const [invio, setInvio] = useState(false);
  const [avviso, setAvviso] = useState<Avviso>(null);
  const inVolo = useRef(false);
  const campoRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const apriChat = useCallback((id: string | null) => {
    setChatAttiva(id);
    setScelto(null);
    setAvviso(null);
    setMenu(false);
    try {
      if (id) localStorage.setItem("ufficio.chat", id);
      else localStorage.removeItem("ufficio.chat");
    } catch {
      /* resta solo per questa visita */
    }
  }, []);
  const archivia = (id: string, si: boolean) => {
    const nuove = si ? [...new Set([...archiviate, id])] : archiviate.filter((x) => x !== id);
    setArchiviate(nuove);
    try {
      localStorage.setItem("ufficio.chat.archiviate", JSON.stringify(nuove));
    } catch {
      /* resta solo per questa visita */
    }
    if (si) apriChat(null);
    else setMenu(false);
  };

  // Se una lettura va male (rete che cade, pagina d'errore) la chat tiene l'ultima lista buona invece di svuotarsi, e
  // lo dice sotto i messaggi (collaudo del 10/12/2026: si vedeva «Cosa ti serve?» come in una chat nuova).
  const ultimaBuona = useRef<CompitoUfficio[] | null>(null);
  if (compiti) ultimaBuona.current = compiti;
  const cieca = compiti === null;
  const lista = compiti ?? ultimaBuona.current;
  const tutte = useMemo(() => elencoChat(lista ?? []), [lista]);
  const messaggi = useMemo(
    () => (lista && chatAttiva ? lista.filter((c) => chatDelCompito(c) === chatAttiva).slice(0, 40).reverse() : []),
    [lista, chatAttiva],
  );
  const visibili = tutte.filter((c) => vediArchiviate || !archiviate.includes(c.id) || c.id === chatAttiva);
  const quanteArchiviate = tutte.filter((c) => archiviate.includes(c.id)).length;
  const conosciuta = Boolean(chatAttiva && tutte.some((c) => c.id === chatAttiva));
  const tuaChat = (tutte.find((c) => c.id === chatAttiva)?.genere ?? "tua") === "tua";

  // La casella cresce con il testo, fino a circa sei righe; poi scorre dentro.
  useEffect(() => {
    const el = campoRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 228)}px`;
  }, [testo]);

  // ── lo scorrimento: si ferma all'INIZIO dell'ultimo scambio (prima si vedeva la coda di una risposta lunga) ────
  const listaRef = useRef<HTMLOListElement>(null);
  const [lontano, setLontano] = useState(false);
  const ultimo = messaggi[messaggi.length - 1];
  const chiaveUltimo = ultimo ? `${chatAttiva}|${ultimo.id}|${ultimo.stato}` : "";
  const lettura = useRef<{ id: string; dentro: number } | null>(null);
  // «Seguo l'ultimo scambio» finché Nicola non tocca la lista (dito, rotella, tasti, clic). Prima si capiva dalla
  // posizione, ma la lista si sposta anche da sola (la casella che cambia altezza, il browser che la riallinea) e il
  // programma la scambiava per Nicola: la vista restava a metà della risposta precedente (prova del 10/12/2026).
  const seguendo = useRef(true);
  const smetti = useCallback(() => {
    seguendo.current = false;
  }, []);
  // Il tasto «Ultimo messaggio» c'è solo quando l'ultimo scambio è lontano più di uno schermo e mezzo.
  const misura = useCallback(() => {
    const lista = listaRef.current;
    const el = lista?.querySelector<HTMLElement>("[data-ultimo]");
    setLontano(Boolean(lista && el && el.offsetTop - lista.scrollTop > lista.clientHeight * 1.5));
  }, []);
  const vaiAllUltimo = useCallback(
    (morbido = false) => {
      const lista = listaRef.current;
      const el = lista?.querySelector<HTMLElement>("[data-ultimo]");
      if (!lista || !el) return;
      seguendo.current = true;
      lettura.current = null;
      const top = Math.max(0, el.offsetTop - 8);
      if (morbido && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) lista.scrollTo({ top, behavior: "smooth" });
      else lista.scrollTop = top;
      misura();
    },
    [misura],
  );
  // Si salta all'ultimo scambio quando si apre una chat o arriva un messaggio nuovo; quando cambia solo lo stato (in
  // coda → in corso → fatto) si salta solo se Nicola non sta leggendo più su (collaudo del 10/12/2026: la lista saltava
  // a metà lettura). In quel caso compare il tasto «Ultimo messaggio».
  const visto = useRef("");
  const [annuncio, setAnnuncio] = useState("");
  useEffect(() => {
    const lista = listaRef.current;
    if (!lista) return setLontano(false);
    const quale = ultimo ? `${chatAttiva}|${ultimo.id}` : "";
    const nuovo = quale !== visto.current;
    visto.current = quale;
    if (nuovo || seguendo.current) vaiAllUltimo();
    else misura();
    // Il testo formattato arriva un attimo dopo e cambia l'altezza dei messaggi, e la lista cambia altezza con la
    // casella: finché Nicola non la tocca, si riallinea a ogni cambio.
    const ro = new ResizeObserver(() => (seguendo.current ? vaiAllUltimo() : misura()));
    ro.observe(lista);
    Array.from(lista.children).forEach((li) => ro.observe(li));
    return () => ro.disconnect();
    // `ultimo` e `chatAttiva` sono dentro chiaveUltimo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiaveUltimo, vaiAllUltimo, misura]);
  // Chi usa un lettore di schermo sente «è arrivata la risposta», non la lista intera riletta.
  const statoPrima = useRef<{ id: string; stato: string } | null>(null);
  useEffect(() => {
    const prima = statoPrima.current;
    statoPrima.current = ultimo ? { id: ultimo.id, stato: ultimo.stato } : null;
    if (!ultimo || !prima || prima.id !== ultimo.id || prima.stato === ultimo.stato) return;
    const chi = ultimo.squadra ? `la squadra ${ultimo.chi}` : nomeDi(ultimo.chi);
    if (ultimo.stato === "fatto") setAnnuncio(`È arrivata la risposta di ${chi}.`);
    else if (ultimo.stato === "errore") setAnnuncio(`Il messaggio per ${chi} non ha avuto risposta.`);
  }, [ultimo]);
  const scorre = (lista: HTMLOListElement) => {
    misura();
    if (seguendo.current) return; // l'ha spostata il programma, non Nicola
    const li = Array.from(lista.children).find((c) => (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight > lista.scrollTop) as HTMLElement | undefined;
    lettura.current = li?.dataset.id ? { id: li.dataset.id, dentro: (lista.scrollTop - li.offsetTop) / Math.max(1, li.offsetHeight) } : null;
  };
  // Ingrandire o ridurre: la lista torna dove Nicola stava leggendo (collaudo del 10/12/2026).
  const eraGrande = useRef(grande);
  useEffect(() => {
    if (eraGrande.current === grande) return;
    eraGrande.current = grande;
    const lista = listaRef.current;
    const l = lettura.current;
    if (!lista || seguendo.current || !l) return vaiAllUltimo();
    const li = Array.from(lista.children).find((c) => (c as HTMLElement).dataset.id === l.id) as HTMLElement | undefined;
    if (!li) return vaiAllUltimo();
    lista.scrollTop = Math.max(0, li.offsetTop + l.dentro * li.offsetHeight);
  }, [grande, vaiAllUltimo]);

  // Sul telefono la tastiera copre il fondo dello schermo: la chat si stringe alla parte che si vede, così la casella
  // resta sopra la tastiera (Safari non lo fa da solo con un riquadro fisso).
  useEffect(() => {
    const vv = window.visualViewport;
    const col = colonnaRef.current;
    if (!grande || !telefono || !vv || !col) return;
    // `.uf-grande` ha inset:0 con !important: uno stile in linea senza «important» perdeva, e il riquadro non seguiva
    // la tastiera (collaudo del 10/12/2026).
    const segui = () => {
      col.style.setProperty("height", `${vv.height}px`, "important");
      col.style.setProperty("top", `${vv.offsetTop}px`, "important");
      col.style.setProperty("bottom", "auto", "important");
    };
    segui();
    vv.addEventListener("resize", segui);
    vv.addEventListener("scroll", segui);
    return () => {
      vv.removeEventListener("resize", segui);
      vv.removeEventListener("scroll", segui);
      for (const k of ["height", "top", "bottom"]) col.style.removeProperty(k);
    };
  }, [grande, telefono, colonnaRef]);

  // ── la risposta in arrivo: ogni 15 secondi solo gli stati; se uno è cambiato, si rilegge tutto ─────────────────
  const inAttesa = useMemo(() => messaggi.filter((c) => ASPETTA.has(c.stato) && Date.now() - Date.parse(c.creato) < ATTESA_MAX_MS), [messaggi]);
  const chiaveAttesa = inAttesa.map((c) => `${c.id}|${c.stato}|${c.aggiornato}`).join(",");
  useEffect(() => {
    if (!inAttesa.length) return;
    let vivo = true;
    const guarda = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const r = await fetch(`/api/ufficio/compito?stati=${inAttesa.map((c) => c.id).join(",")}`, { cache: "no-store" });
        if (!r.ok || !vivo) return;
        const j = (await r.json()) as { stati?: Record<string, string> | null };
        if (!j.stati || !vivo) return;
        if (inAttesa.some((c) => j.stati![c.id] !== undefined && j.stati![c.id] !== `${c.stato}|${c.aggiornato}`)) ricaricaCompiti();
      } catch {
        /* rete assente: ci riprova al giro dopo, e la lettura di ogni minuto resta */
      }
    };
    const id = setInterval(guarda, ATTESA_MS);
    const torna = () => {
      if (document.visibilityState === "visible") guarda();
    };
    document.addEventListener("visibilitychange", torna);
    return () => {
      vivo = false;
      clearInterval(id);
      document.removeEventListener("visibilitychange", torna);
    };
    // chiaveAttesa riassume inAttesa: il giro riparte solo quando cambia davvero qualcosa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chiaveAttesa, ricaricaCompiti]);

  // ── gli allegati ────────────────────────────────────────────────────────────────────────────────
  const aggiungi = async (files: FileList | File[]) => {
    const lista = Array.from(files);
    if (!lista.length) return;
    const posto = MAX_ALLEGATI - allegati.length - preparo;
    if (posto <= 0) return setAvviso({ tono: "errore", testo: `Al massimo ${MAX_ALLEGATI} file per messaggio.` });
    const presi = lista.slice(0, posto);
    setPreparo((n) => n + presi.length);
    const errori: string[] = lista.length > posto ? [`Ne ho presi ${posto}: al massimo ${MAX_ALLEGATI} file per messaggio.`] : [];
    for (const f of presi) {
      const p = await preparaFile(f);
      setPreparo((n) => n - 1);
      if (!p.ok) {
        errori.push(p.errore);
        continue;
      }
      setAllegati((v) => [...v, { id: crypto.randomUUID(), allegato: p.allegato, anteprima: p.anteprima, byte: p.byte }]);
    }
    setAvviso(errori.length ? { tono: "errore", testo: errori.join(" ") } : null);
  };
  const troppo = useMemo(() => allegati.length > 0 && pesoInViaggio(allegati.map((a) => a.allegato)) > MAX_TOTALE, [allegati]);

  // ── chi se ne occupa, e l'invio ─────────────────────────────────────────────────────────────────
  // Chi se ne occupa si calcola sul testo «differito»: React lo aggiorna quando ha tempo, così scrivere resta fluido
  // anche sul telefono (collaudo del 10/12/2026: 21 ms a lettera solo per questa scelta).
  const testoDifferito = useDeferredValue(testo);
  const scelta = useMemo(() => chiSeNeOccupa(testoDifferito, profili, scelto, titoliStanze, chatAttiva !== null), [testoDifferito, profili, scelto, titoliStanze, chatAttiva]);
  const pronto = Boolean(scelta) && !invio && preparo === 0 && !troppo;
  const manda = async () => {
    const parole = testo.trim();
    // Se il testo differito è rimasto indietro di una lettera, si sceglie sul testo vero: parte quello che si vede.
    const chi = (testoDifferito === testo ? scelta : chiSeNeOccupa(testo, profili, scelto, titoliStanze, chatAttiva !== null))?.nome;
    if (!chi || !pronto || inVolo.current) return;
    const idChat = chatAttiva ?? crypto.randomUUID();
    const partiti = new Set(allegati.map((a) => a.id));
    inVolo.current = true;
    setInvio(true);
    setAvviso(null);
    try {
      const r = await fetch("/api/ufficio/compito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senior: chi, testo: parole, chat: idChat, ...(allegati.length ? { allegati: allegati.map((a) => a.allegato) } : {}) }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        setAvviso({
          tono: "errore",
          testo:
            r.status === 401
              ? "Il login è scaduto: ricarica la pagina e rimetti la password."
              : r.status === 413
                ? "Gli allegati sono troppo grandi per partire: togline uno e riprova."
                : j?.error || `Il Pannello ha risposto ${r.status}: il messaggio non è partito.`,
        });
        return;
      }
      // Resta solo quello aggiunto mentre il messaggio partiva (collaudo del 10/12/2026: una foto allegata durante
      // l'invio spariva in silenzio). In una chat nuova la bozza passa alla chat appena nata.
      const resto = restoDopoInvio(testoOra.current, parole);
      const restano = allegatiOra.current.filter((a) => !partiti.has(a.id));
      if (!chatAttiva) {
        bozze.current.delete("");
        salvaTesto("", "");
        if (resto || restano.length) bozze.current.set(idChat, { testo: resto, allegati: restano });
        apriChat(idChat);
      }
      if (j.compito) metti(j.compito as CompitoUfficio);
      setTesto(resto);
      setAllegati(restano);
      setScelto(null);
      setAltri(false);
      setAvviso(
        j.avviso
          ? { tono: "attento", testo: j.avviso }
          : j.via === "incerto"
            ? { tono: "attento", testo: "Non so se n8n l'ha ricevuto: se fra qualche minuto è ancora in coda, riprova." }
            : j.via === "coda"
              ? { tono: "attento", testo: `${nomeDi(chi)} l'ha in coda: parte quando i compiti hanno una strada accesa.` }
              : null,
      );
      ricaricaTutto();
    } catch {
      setAvviso({ tono: "errore", testo: "Non ho raggiunto il Pannello: il messaggio non è partito. Riprova." });
    } finally {
      inVolo.current = false;
      setInvio(false);
    }
  };

  // Le funzioni date agli scambi restano le stesse fra un disegno e l'altro: così uno scambio non si ridisegna mentre
  // Nicola scrive.
  const fermato = useCallback(
    (c: CompitoUfficio): Fermato =>
      ({ errore, testo: t }) => {
        if (errore) return setAvviso({ tono: "errore", testo: errore });
        // Il testo fermato torna nella casella, se è vuota: di solito si ferma per correggerlo e rimandarlo.
        const torna = Boolean(t) && !testoOra.current.trim();
        if (torna) setTesto((v) => (v.trim() ? v : t));
        setAvviso({
          tono: "ok",
          testo: `Fermato: la risposta di ${c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)} non arriverà.${torna ? " Il testo è tornato nella casella." : ""}${torna && c.allegati.length ? " Gli allegati vanno rimessi con la graffetta." : ""}`,
        });
      },
    [],
  );
  const rimanda = useCallback((c: CompitoUfficio) => {
    if (testoOra.current.trim()) return setAvviso({ tono: "attento", testo: "La casella non è vuota: mandala o svuotala, poi premi di nuovo Rimanda." });
    setTesto(c.testoIntero || c.testo);
    setAvviso(c.allegati.length ? { tono: "attento", testo: "Il testo è tornato nella casella. Gli allegati vanno rimessi con la graffetta." } : null);
    requestAnimationFrame(() => campoRef.current?.focus());
  }, []);

  const stanza = scelta ? stanzaDi(scelta.nome) : undefined;
  const alternative = scelta ? [...scelta.altri.map((a) => a.nome), ...(scelta.nome !== "AD" ? ["AD"] : [])] : [];

  return (
    <section
      aria-label="Chiedi alla squadra"
      className={`relative flex h-full min-h-0 flex-col gap-[13px] ${grande ? "mx-auto w-full max-w-[860px]" : ""}`}
      onDragOver={(ev) => {
        if (Array.from(ev.dataTransfer.types).includes("Files")) {
          ev.preventDefault();
          setSopra(true);
        }
      }}
      onDragLeave={(ev) => {
        if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) setSopra(false);
      }}
      onDrop={(ev) => {
        if (!ev.dataTransfer.files.length) return;
        ev.preventDefault();
        setSopra(false);
        aggiungi(ev.dataTransfer.files);
      }}
    >
      <style>{CSS_CHAT}</style>
      {/* La testata: una riga sola. */}
      <div className="flex flex-none items-center gap-[5px]">
        <select aria-label="Le tue chat" value={chatAttiva ?? ""} onChange={(ev) => apriChat(ev.target.value || null)} className="uf-campo min-w-0 flex-1 !rounded-[12px] !py-[9px] !text-[14px]">
          <option value="">Nuova chat</option>
          {chatAttiva && !conosciuta && <option value={chatAttiva}>Chat appena aperta</option>}
          {/* Tre gruppi (Nicola, 10/12/2026): le sue chat in alto, poi i lavori trovati e le cacce col nome di chi caccia. */}
          {GRUPPI_CHAT.map((g) => {
            const delGruppo = visibili.filter((c) => c.genere === g.genere);
            if (!delGruppo.length) return null;
            return (
              <optgroup key={g.genere} label={`${g.nome} (${delGruppo.length})`}>
                {delGruppo.map((c) => (
                  <option key={c.id} value={c.id}>
                    {archiviate.includes(c.id) ? "(archiviata) " : ""}
                    {etichettaChat(c, quando, nomeDi)}
                  </option>
                ))}
              </optgroup>
            );
          })}
        </select>
        <button type="button" className="ch-icona" onClick={() => apriChat(null)} aria-label="Nuova chat" title="Nuova chat">
          <Icona d={IC.piu} />
        </button>
        {(conosciuta || quanteArchiviate > 0) && (
          <div className="relative" ref={menuRef}>
            <button type="button" className="ch-icona" aria-label="Altre azioni" aria-expanded={menu} aria-haspopup="menu" onClick={() => setMenu((v) => !v)} title="Archivia, archiviate">
              <Icona d={IC.altro} size={20} />
            </button>
            {menu && (
              <div
                role="menu"
                className="absolute right-0 top-[44px] z-10 flex min-w-[213px] flex-col rounded-[13px] border border-[rgba(255,236,214,0.12)] bg-[#2a221c] p-[5px] shadow-[0_13px_34px_rgba(0,0,0,0.45)]"
                onKeyDown={(ev) => {
                  // Le frecce spostano il fuoco fra le voci, come in ogni menu; Tab esce e lo chiude.
                  const voci = Array.from(ev.currentTarget.querySelectorAll<HTMLButtonElement>("[role=menuitem]"));
                  const i = voci.indexOf(document.activeElement as HTMLButtonElement);
                  if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
                    ev.preventDefault();
                    voci[(i + (ev.key === "ArrowDown" ? 1 : voci.length - 1)) % voci.length]?.focus();
                  } else if (ev.key === "Tab") setMenu(false);
                }}
              >
                {conosciuta && chatAttiva && (
                  <button type="button" role="menuitem" autoFocus className="uf-it rounded-[8px] border-0 bg-transparent px-[13px] py-[10px] text-left text-[14px] text-[#f3ebe0]" onClick={() => archivia(chatAttiva, !archiviate.includes(chatAttiva))}>
                    {archiviate.includes(chatAttiva) ? "Riporta tra le chat" : "Archivia questa chat"}
                  </button>
                )}
                {quanteArchiviate > 0 && (
                  <button
                    type="button"
                    role="menuitem"
                    className="uf-it rounded-[8px] border-0 bg-transparent px-[13px] py-[10px] text-left text-[14px] text-[#f3ebe0]"
                    onClick={() => {
                      setVediArchiviate((v) => !v);
                      setMenu(false);
                    }}
                  >
                    {vediArchiviate ? "Nascondi le archiviate" : `Mostra le archiviate (${quanteArchiviate})`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
        {telefono ? (
          <button type="button" className="ch-icona" onClick={chiudi} aria-label="Chiudi la chat" title="Chiudi la chat">
            <Icona d={IC.chiudi} size={20} />
          </button>
        ) : (
          <button type="button" className="ch-icona" aria-pressed={grande} onClick={() => setGrande(!grande)} aria-label={grande ? "Riduci la chat" : "Ingrandisci la chat"} title={grande ? "Torna alla colonna (Esc)" : "La chat copre la pagina"}>
            <Icona d={grande ? IC.riduci : IC.ingrandisci} />
          </button>
        )}
      </div>

      {/* I messaggi */}
      {messaggi.length > 0 ? (
        <div className="relative flex min-h-0 flex-1 flex-col">
          <ol
            ref={listaRef}
            onScroll={(ev) => scorre(ev.currentTarget)}
            onWheel={smetti}
            onTouchMove={smetti}
            onPointerDown={smetti}
            onKeyDown={smetti}
            className="ch-lista uf-scroll relative m-0 flex list-none flex-col gap-[21px] overflow-y-auto overscroll-contain p-0 pr-[5px]"
          >
            {messaggi.map((c, i) => (
              <Scambio key={c.id} c={c} ultimo={i === messaggi.length - 1} intero={tuaChat} tastoFerma={tastoFerma} fermato={fermato} rimanda={rimanda} />
            ))}
          </ol>
          {lontano && (
            <button type="button" className="ch-giu" onClick={() => vaiAllUltimo(true)}>
              ↓ Ultimo messaggio
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-center gap-[8px] px-[8px] py-[21px] text-center">
          {chatAttiva && compiti === undefined ? (
            <p className="m-0 text-[14px] text-[#9d9282]">Carico la chat…</p>
          ) : chatAttiva && cieca && !lista ? (
            <p className="m-0 text-[14px] text-[#f0b04f]">La coda dei compiti non risponde in questo momento. Riprovo da solo fra poco.</p>
          ) : (
            <>
              <p className="m-0 text-[16px] font-semibold text-[#f3ebe0]">Cosa ti serve?</p>
              <p className="m-0 text-[14px] leading-[1.55] text-[#b5a998]">Lo prende il senior che lo sa fare, e la risposta arriva qui. Puoi allegare foto, PDF e file di testo.</p>
            </>
          )}
        </div>
      )}

      <p className="ch-sr" aria-live="polite">
        {annuncio}
      </p>
      {cieca && messaggi.length > 0 && (
        <p className="m-0 flex-none text-[12px] leading-[1.5] text-[#f0b04f]">La coda non ha risposto all'ultima lettura: qui vedi i messaggi di prima. Riprovo da solo.</p>
      )}
      {chatAttiva && messaggi.length >= CHAT_LUNGA && (
        <p className="m-0 flex-none text-[12px] leading-[1.5] text-[#f0b04f]">Chat lunga: ogni messaggio si porta dietro gli ultimi scambi e consuma di più. Per un argomento nuovo, apri una chat nuova.</p>
      )}

      {/* La casella */}
      <form
        className="flex flex-none flex-col gap-[8px]"
        onSubmit={(ev) => {
          ev.preventDefault();
          manda();
        }}
      >
        {avviso && (
          <p role={avviso.tono === "errore" ? "alert" : "status"} className="m-0 text-[13px] leading-[1.5]" style={{ color: avviso.tono === "errore" ? "#ef6b7d" : avviso.tono === "attento" ? "#f0b04f" : "#6cc17a" }}>
            {avviso.testo}
          </p>
        )}
        <div className="ch-barra flex flex-col" data-sopra={sopra ? "1" : undefined}>
          {(allegati.length > 0 || preparo > 0) && (
            <ul aria-label="File da mandare" className="m-0 flex list-none flex-wrap gap-[8px] px-[13px] pb-[5px] pt-[10px]">
              {allegati.map((a) => (
                <li key={a.id} className="flex max-w-[233px] items-center gap-[8px] rounded-[10px] bg-[rgba(255,236,214,0.07)] py-[5px] pl-[5px] pr-[3px] text-[12px] text-[#e6dccf]">
                  {a.anteprima ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.anteprima} alt="" className="h-[34px] w-[34px] flex-none rounded-[6px] object-cover" />
                  ) : (
                    <span className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[6px] bg-[rgba(0,0,0,0.25)] text-[#cfc4b6]">
                      <Icona d={IC.file} size={16} />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate">{a.allegato.nome}</span>
                    <span className="block text-[11px] text-[#8f8576]">{pesoLeggibile(a.byte)}</span>
                  </span>
                  <button type="button" className="ch-icona !h-[28px] !w-[28px]" aria-label={`Togli ${a.allegato.nome}`} onClick={() => setAllegati((v) => v.filter((x) => x.id !== a.id))}>
                    <Icona d={IC.chiudi} size={14} />
                  </button>
                </li>
              ))}
              {preparo > 0 && <li className="self-center text-[12px] text-[#b5a998]">Preparo {preparo === 1 ? "il file" : `${preparo} file`}…</li>}
            </ul>
          )}
          <div className="flex items-end gap-[3px] py-[3px] pl-[3px] pr-[5px]">
            <button type="button" className="ch-icona" aria-label="Allega foto o file" title="Allega foto, PDF o file di testo" disabled={allegati.length + preparo >= MAX_ALLEGATI} onClick={() => fileRef.current?.click()}>
              <Icona d={IC.graffetta} size={20} />
            </button>
            <input
              ref={fileRef}
              type="file"
              multiple
              accept={ACCETTA}
              hidden
              onChange={(ev) => {
                if (ev.target.files) aggiungi(ev.target.files);
                ev.target.value = "";
              }}
            />
            <textarea
              ref={campoRef}
              aria-label="Il tuo messaggio alla squadra"
              value={testo}
              maxLength={MAX_TESTO}
              rows={1}
              placeholder={chatAttiva ? "Scrivi un messaggio" : "Chiedi alla squadra"}
              className="ch-campo"
              onChange={(ev) => {
                setTesto(ev.target.value);
                // Si toglie solo la conferma verde: un avviso giallo (allegati non arrivati, in coda) resta finché
                // il prossimo messaggio non parte (collaudo del 10/12/2026: spariva alla prima lettera).
                if (avviso?.tono === "ok") setAvviso(null);
              }}
              onPaste={(ev) => {
                const files = Array.from(ev.clipboardData.files);
                if (!files.length) return;
                ev.preventDefault();
                aggiungi(files);
              }}
              onKeyDown={(ev) => {
                // Sul computer Invio manda e Maiusc+Invio va a capo; sul telefono Invio va a capo e si manda col tasto.
                if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing && !telefono) {
                  ev.preventDefault();
                  manda();
                }
                if (ev.key === "Escape") {
                  ev.stopPropagation(); // chi scrive non perde il senior scelto né la pianta
                  if (grande && !telefono) setGrande(false);
                }
              }}
            />
            <button type="submit" className="ch-manda" disabled={!pronto} aria-label={invio ? "Lo mando…" : "Manda"} title={troppo ? "Gli allegati sono troppo grandi: togline uno" : "Manda"}>
              {invio ? <span aria-hidden className="h-[16px] w-[16px] animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Icona d={IC.manda} />}
            </button>
          </div>
        </div>
        {scelta && (
          <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[5px] px-[8px] text-[12px] text-[#b5a998]">
            <span title={scelta.perche}>
              Per <strong className="text-[#f3ebe0]">{nomeDi(scelta.nome)}</strong>
              {stanza ? ` · ${stanza}` : ""}
            </span>
            {alternative.length > 0 && !altri && (
              <button type="button" className="border-0 bg-transparent p-0 text-[12px] text-[#e9a084] underline" onClick={() => setAltri(true)}>
                cambia
              </button>
            )}
            {altri &&
              alternative.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="ch-mini"
                  onClick={() => {
                    setScelto(n);
                    setAltri(false);
                  }}
                >
                  {nomeDi(n)}
                </button>
              ))}
          </div>
        )}
        {troppo && <p className="m-0 px-[8px] text-[12px] leading-[1.5] text-[#ef6b7d]">{troppoInsieme(allegati.map((a) => a.allegato))}</p>}
        {allegati.length > 0 && !troppo && testo.trim().length < 3 && (
          <p className="m-0 px-[8px] text-[12px] leading-[1.5] text-[#b5a998]">Scrivi due parole su cosa fare con {allegati.length === 1 ? "il file" : "i file"}, poi mandalo.</p>
        )}
      </form>
    </section>
  );
}
