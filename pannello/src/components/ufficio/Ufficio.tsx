"use client";

/**
 * L'UFFICIO DELLA SQUADRA — la pagina nuova (anteprima approvata da Nicola il 9/12/2026, «sì, procedi»:
 * https://claude.ai/artifact/SdYSA3U8mvipz61zJbirW3).
 *
 * Il guscio: una testata di una riga (indietro, titolo, «dal vivo · dati delle HH:MM», la casella
 * cerca/chiedi/affida, «Prova ▾», «Dove si lavora», Giorno/Notte); sotto, la pianta al 61,8% e una colonna
 * al 38,2% con tre linguette: «Il punto», «Scheda», «Chat». Sotto i 900 px la colonna scende sotto la pianta.
 *
 * Le promesse di prima restano tutte:
 *   - si muove solo ciò che i dati dicono (@/lib/ufficio/stato e @/lib/ufficio/posti-veri): ogni
 *     simulazione del menu «Prova» porta la scritta «Prova» e non manda niente;
 *   - i compiti partono davvero, con la stessa porta di prima (/api/ufficio/compito): una bozza e un invio
 *     per ogni destinatario, e un compito pronto aspetta un attimo prima di poter partire (toccoInPausa);
 *   - la chat «Chiedi alla squadra» tiene più conversazioni, l'archivio e gli ultimi scambi;
 *   - il login scaduto (risposta 401 della porta) si dice in parole.
 *
 * I pezzi: disegno/ (il disegno portato dal prototipo), Pianta.tsx (il canvas), Scheda.tsx (la scheda),
 * @/lib/ufficio/posti-veri e dal-vivo (funzioni pure, provate da `node --test`).
 *
 * Armonia nascosta (skill `armonia`), solo nelle misure: pianta e colonna 61,8/38,2; spazi 8-13-21-34 px;
 * tempi multipli di 111 ms. Con «riduci movimento» non si muove niente.
 */
import Link from "next/link";
import { Archive, ArchiveRestore, ChevronRight, Menu, Plus, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { costruisciSede, PHI, type Sede, type SquadraIn } from "@/lib/ufficio/sede";
import { colleghiInPianta, filiDi, osservazioni, type Ufficio as DatiUfficio } from "@/lib/ufficio/stato";
import { chiSaFare, type ProfiloSenior } from "@/lib/ufficio/abilita";
import { CHAT_LUNGA, chiSeNeOccupa, dopoArchivia, elencoChat, menuDelleChat, partiChat, type GruppoMenuChat } from "@/lib/ufficio/chat";
import { chatDelCompito, compitoDaFinire, ideePronte, MAX_TESTO, PAUSA_TOCCHI_MS, testoPerSessione, toccoInPausa, type CompitoUfficio } from "@/lib/ufficio/compito";
import { siPuoFermare } from "@/lib/ufficio/ferma";
import { postiVeri } from "@/lib/ufficio/posti-veri";
import { datiPianta, profiliDa, type Lettera, type StanzaSquadra } from "@/lib/ufficio/dal-vivo";
import Pianta, { type OpzioniPianta, type PiantaHandle } from "./Pianta";
import Scheda, { giornoBreve, quando } from "./Scheda";
import { compitoCaccia, rispostaPer, type LavoroTrovato } from "@/lib/ufficio/caccia";
import { CasellaLavoriTrovati, TrovatiDelSenior, useLavoriTrovati } from "./CasellaLavoriTrovati";
import { RiquadroSveglia } from "./RiquadroSveglia";
import { ScrivaniaSenior } from "./ScrivaniaSenior";
import Lettore from "./Lettore";
import Microfono from "./Microfono";
import { useMeteo, VeloMeteo } from "./Meteo";
import { anteprima, appenaArrivate, daSegnareLetta, durata, esitoDi, haRisposta, nonLette } from "@/lib/ufficio/risposta";
import { lettoreCompiti } from "@/lib/ufficio/leggi-compiti";
import { statiAlGiorno } from "@/lib/ufficio/battito";
import RispostaChat from "./RispostaChat";
import { useStrato } from "@/lib/useStrato";
import { chiAlPosto, COL, contaStanza, DOVE_POSTO, impostaDati, inAttesa, luce, MACCHINA, MACCHINA_TESTO, NOME_ST, oraPiacenza, statoDi, statoMacchina } from "./disegno/base";

const POLL_MS = 60_000; // una lettura al minuto
/** Mentre un compito è in viaggio i compiti si rileggono ogni 13 secondi (117 × 111 ms): la risposta arriva da sola. */
const POLL_VELOCE_MS = 12_987;
/** Il biglietto «ti ha risposto» resta 13 secondi. */
const BIGLIETTO_MS = 12_987;
const CHIAVE_LETTI = "ufficio.letti";
const CHIAVE_BASE = "ufficio.letti.base";
const CHIAVE_AVVISI = "ufficio.avvisi";
/** Lo sfondo della pagina segue il cielo vero di Piacenza: resta scuro (i testi sono chiari), cambia la luce. */
const SFONDO: Record<"giorno" | "tramonto" | "notte", string> = {
  giorno: "radial-gradient(1200px 700px at 38% 45%, #312a24 0%, #1c1815 60%, #13110e 100%)",
  tramonto: "radial-gradient(1200px 700px at 38% 45%, #3a2620 0%, #1f1612 60%, #140e0b 100%)",
  notte: "radial-gradient(1200px 700px at 38% 45%, #241f1d 0%, #13110f 60%, #0b0a09 100%)",
};
const AVVISO_MS = 5_550; // 50 × 111 ms
const CHIAVE_SUGGERIMENTO = "ufficio-suggerimento-telefono";

type DatiApi = DatiUfficio & {
  quaderni_aggiornati?: string | null;
  worker?: { ultimo: string | null; vivo: boolean | null };
  /** «ad» = i compiti li fa l'AD sul piano Max passando da n8n; «coda» = restano nella coda del worker. */
  compiti_via?: "ad" | "coda";
  /** Gli esiti per giorno degli ultimi 60 giorni, se la porta li manda. */
  battito?: unknown;
};

type Profilo = ProfiloSenior & { stanza: string; modello: string | null };
type Destinatario = { senior: string } | { stanza: string };
const chiaveDi = (a: Destinatario) => ("senior" in a ? `senior:${a.senior}` : `stanza:${a.stanza}`);
type Invio =
  | { stato: "pronto" }
  | { stato: "invio" }
  | { stato: "ok"; richiesta: string; chi: string; via: "ad" | "coda" | "incerto" }
  | { stato: "errore"; messaggio: string };

const nomeDi = (n: string) => (n === "AD" ? "AD" : n === "nicola" ? "Nicola" : n);
const LETTERE: Lettera[] = ["L", "A", "C", "E", "S", "D", "M"];

/** Le scene del menu «Prova»: chi si muove e dove. Tutte portano la scritta «Prova» e non mandano niente. */
const PROVE: [k: string, titolo: string, sub: string][] = [
  ["A", "Uno ti aspetta", "seo si siede fuori dalla tua porta"],
  ["K", "Uno consegna", "content-social va al caffè in piazza"],
  ["R", "Due si passano un lavoro", "analista e finanza in sala riunioni"],
  ["T", "Un messaggio per fuori", "vendite aspetta il tuo sì in cabina"],
  ["X", "Si ferma la macchina", "le lucine del server diventano rosse"],
  ["0", "Rimetti com'era", "solo i dati veri"],
];

const CSS = `
.uf-root{font-family:Inter,system-ui,sans-serif;color:#f3ebe0}
.uf-root a{color:#e9a084}.uf-root a:hover{color:#ffc2a8}
@media (hover:hover){.uf-g:hover{background:rgba(255,236,214,0.08)!important}}
.uf-p:hover{background:#c96a4e!important}
.uf-it:hover{background:rgba(255,236,214,0.07)}
.uf-scroll::-webkit-scrollbar{width:8px}.uf-scroll::-webkit-scrollbar-thumb{background:rgba(255,236,214,0.12);border-radius:8px}
.uf-campo{box-sizing:border-box;width:100%;border-radius:13px;padding:10px 13px;font-size:14px;color:#f3ebe0;background:rgba(0,0,0,0.25);border:1px solid rgba(255,236,214,0.12);outline:none}
.uf-campo:focus{border-color:rgba(233,160,132,0.55)}
.uf-bott{height:42px;padding:0 21px;border-radius:12px;border:0;background:#b35e44;color:#fff;font-size:14px;font-weight:700}
.uf-bott:disabled{opacity:.5}
.uf-tasto{height:40px;padding:0 13px;border-radius:12px;display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#f3ebe0;background:rgba(255,236,214,0.04);border:1px solid rgba(255,236,214,0.1)}
.uf-striscia{scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}.uf-striscia::-webkit-scrollbar{display:none}.uf-striscia>button{scroll-snap-align:center}.uf-striscia>button[aria-pressed="true"]{background:#f3ebe0!important;color:#1a1410;border-color:#f3ebe0}.uf-striscia>button[aria-pressed="true"] .uf-conto{color:#5f574f}
.uf-md{font-size:15px;line-height:1.65;color:#e9dfd2;overflow-wrap:anywhere}
.uf-md h1,.uf-md h2,.uf-md h3,.uf-md h4{color:#fff6ea;font-weight:750;line-height:1.25;margin:34px 0 13px;scroll-margin-top:89px}
.uf-md h1{font-size:23px}.uf-md h2{font-size:20px}.uf-md h3{font-size:17px}.uf-md h4{font-size:15px}
.uf-md p{margin:0 0 13px}
.uf-md ul,.uf-md ol{margin:0 0 13px;padding-left:21px}.uf-md ul{list-style:disc}.uf-md ol{list-style:decimal}.uf-md li::marker{color:#e9a084}
.uf-md li{margin:3px 0}
.uf-md a{color:#e9a084;text-decoration:underline}
.uf-md strong{color:#fff6ea}
.uf-md code{font-size:13px;background:rgba(255,236,214,0.08);border-radius:5px;padding:1px 5px}
.uf-md pre{background:rgba(0,0,0,0.3);border-radius:8px;padding:13px;overflow:auto;font-size:13px}
.uf-md pre code{background:none;padding:0}
.uf-md blockquote{margin:0 0 13px;padding:3px 13px;border-left:3px solid rgba(233,160,132,0.5);color:#cfc4b6}
.uf-md hr{border:0;border-top:1px solid rgba(255,236,214,0.1);margin:21px 0}
.uf-md table{border-collapse:collapse;margin:0 0 13px;font-size:13px;display:block;overflow-x:auto;max-width:100%}
.uf-md th,.uf-md td{border:1px solid rgba(255,236,214,0.12);padding:5px 8px;text-align:left;vertical-align:top}
.uf-md th{background:rgba(255,236,214,0.06);color:#fff6ea}
.uf-md-chat{font-size:14px;line-height:1.55}.uf-md-chat h1,.uf-md-chat h2,.uf-md-chat h3,.uf-md-chat h4{font-size:14px;margin:13px 0 5px}.uf-md-chat p,.uf-md-chat ul,.uf-md-chat ol{margin-bottom:8px}.uf-md-chat>*:last-child{margin-bottom:0}
@media (max-width:899px){.uf-root{height:auto!important;min-height:0!important}.uf-stage{flex:none!important;height:62vh!important;min-height:377px!important}.uf-col{max-width:none!important;min-width:0!important;flex:none!important}.uf-sez{flex:none!important}.uf-dock{display:none!important}}
.uf-chat-lista{flex:1 1 0;min-height:144px}
@media (max-width:899px){.uf-chat-lista{flex:none;max-height:61vh}}
.uf-grande .uf-chat-lista{flex:1 1 0!important;max-height:none!important}
.uf-bolla{font-size:14px;line-height:1.55}.uf-grande .uf-bolla{font-size:15px;line-height:1.6}
.uf-menu-chat{min-height:288px}
.uf-menu-chat input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}
@media (max-width:899px){.uf-menu-chat{min-height:min(70vh,560px)}}
.uf-riga-chat>button:first-child:focus-visible,.uf-menu-chat button:focus-visible{outline:2px solid rgba(233,160,132,0.7);outline-offset:-2px}
@media (hover:hover){.uf-riga-chat .uf-archivia{opacity:0}.uf-riga-chat:hover .uf-archivia,.uf-riga-chat:focus-within .uf-archivia,.uf-riga-chat[data-attiva] .uf-archivia{opacity:1}}
`;

/** `cieloIniziale`: la luce che il server ha letto con la sua ora, la stessa nel primo disegno di server e browser. */
export default function Ufficio({ cieloIniziale = "notte" }: { cieloIniziale?: "giorno" | "tramonto" | "notte" } = {}) {
  // ── i dati ────────────────────────────────────────────────────────────────────────────────────
  const [dati, setDati] = useState<DatiApi | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [compiti, setCompiti] = useState<CompitoUfficio[] | null | undefined>(undefined);
  const [squadra, setSquadra] = useState<{ stanze: StanzaSquadra[] } | null>(null);
  const [minuto, setMinuto] = useState(0);
  const etag = useRef<string | null>(null);
  const [letto, setLetto] = useState<number | null>(null); // l'ultima lettura riuscita, anche quando non è cambiato niente

  // I profili della squadra (circa 38 KB compressi) arrivano in un pezzo a parte, non dentro il codice della pagina.
  useEffect(() => {
    let vivo = true;
    import("@/lib/ufficio/squadra.json")
      .then((m) => {
        if (vivo) setSquadra(((m as { default?: unknown }).default ?? m) as { stanze: StanzaSquadra[] });
      })
      .catch(() => {
        if (vivo) setErrore("non riesco a caricare la squadra: ricarica la pagina");
      });
    return () => {
      vivo = false;
    };
  }, []);

  const carica = useCallback(async () => {
    try {
      const r = await fetch("/api/ufficio", { cache: "no-store", headers: etag.current ? { "If-None-Match": etag.current } : undefined });
      // Niente di nuovo: la pagina non ricalcola niente.
      if (r.status === 304) {
        setLetto(Date.now());
        setErrore(null);
        return;
      }
      // Il login dura 30 giorni: quando scade, lo si dice in parole invece di mostrare un codice.
      if (r.status === 401) throw new Error("il login è scaduto: ricarica la pagina e rimetti la password");
      if (!r.ok) throw new Error(`il Pannello ha risposto ${r.status}`);
      const j = await r.json();
      // Una risposta 200 ma incompleta non deve far cadere la pagina: si dice che i dati non si leggono.
      if (!j || !Array.isArray(j.senior) || !Array.isArray(j.eventi) || !j.coda || !j.fonti || !j.registro) throw new Error("la risposta è incompleta");
      etag.current = r.headers.get("ETag");
      setDati(j);
      setLetto(Date.now());
      setErrore(null);
    } catch (e) {
      setErrore(e instanceof Error ? e.message : "lettura non riuscita");
    }
  }, []);

  // I compiti con la loro impronta (ETag): rileggerli ogni 13 secondi costa una risposta vuota se niente è cambiato.
  // L'impronta e l'ordine delle letture li tiene il lettore (lib/ufficio/leggi-compiti, con la sua prova).
  const [lettoreLista] = useState(() =>
    lettoreCompiti<CompitoUfficio>((e) => fetch("/api/ufficio/compito", { cache: "no-store", headers: e ? { "If-None-Match": e } : undefined })),
  );
  const compitiPrima = useRef<CompitoUfficio[] | null>(null);
  /** Cosa fare quando arriva una risposta: lo aggiorna ogni disegno della pagina (ha bisogno della pianta e degli avvisi). */
  const annunciaRef = useRef<(arrivati: CompitoUfficio[]) => void>(() => {});
  const caricaCompiti = useCallback(async () => {
    // L'impronta vale solo insieme alla lista che descrive: dopo un intoppo di rete si scorda. Una lettura superata da
    // una più nuova torna null e non tocca niente.
    const letta = await lettoreLista.leggi();
    if (!letta || !letta.cambiata) return;
    const lista = letta.lista;
    setCompiti(lista);
    if (lista) {
      const arrivati = appenaArrivate(compitiPrima.current, lista);
      compitiPrima.current = lista;
      if (arrivati.length) annunciaRef.current(arrivati);
    }
  }, [lettoreLista]);

  useEffect(() => {
    carica();
    caricaCompiti();
    const id = setInterval(() => {
      setMinuto((m) => m + 1); // la luce vera di Piacenza e i posti veri si rileggono una volta al minuto
      if (document.visibilityState !== "visible") return;
      carica();
      caricaCompiti();
    }, POLL_MS);
    // Tornando sulla scheda del browser dopo un po', la pagina si rimette in pari subito, senza aspettare il minuto.
    let via = 0;
    const torna = () => {
      if (document.visibilityState !== "visible") {
        via = Date.now();
        return;
      }
      if (via && Date.now() - via > 12_987) {
        carica();
        caricaCompiti();
      }
    };
    document.addEventListener("visibilitychange", torna);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", torna);
    };
  }, [carica, caricaCompiti]);

  // Un compito in viaggio (dato nelle ultime due ore e non ancora finito): i compiti si rileggono ogni 13 secondi.
  // `minuto` fra le dipendenze: un compito rimasto appeso oltre le due ore spegne il ritmo veloce da solo, anche se la
  // lista non cambia più (le risposte 304 non toccano `compiti`).
  const inViaggio = useMemo(() => (compiti ?? []).some((c) => (c.stato === "in_attesa" || c.stato === "in_corso") && Date.now() - Date.parse(c.creato) < 7_200_000), [compiti, minuto]);
  useEffect(() => {
    if (!inViaggio) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") caricaCompiti();
    }, POLL_VELOCE_MS);
    return () => clearInterval(id);
  }, [inViaggio, caricaCompiti]);

  const [fermo, setFermo] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const su = () => setFermo(mq.matches);
    su();
    mq.addEventListener("change", su);
    return () => mq.removeEventListener("change", su);
  }, []);

  // ── la pianta, che segue la forma dello schermo ───────────────────────────────────────────────
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [rapporto, setRapporto] = useState(PHI);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const misura = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w && h) setRapporto(Math.round((w / h) * 10) / 10); // a passi di un decimo: si ridispone solo se cambia davvero
    };
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    misura();
    return () => ro.disconnect();
  }, []);
  const sede = useMemo<Sede | null>(() => (squadra ? costruisciSede(squadra.stanze as SquadraIn[], rapporto) : null), [squadra, rapporto]);

  const profiliBase = useMemo(() => (squadra ? profiliDa(squadra.stanze) : {}), [squadra]);
  // I dati vivi nella forma del disegno. impostaDati li consegna al disegno prima del prossimo fotogramma.
  const dp = useMemo(() => {
    const d = datiPianta(dati, profiliBase);
    impostaDati(d);
    return d;
  }, [dati, profiliBase]);

  const info = useMemo(() => {
    const m = new Map<string, Profilo>();
    for (const s of squadra?.stanze ?? []) for (const x of s.membri) m.set(x.nome, { nome: x.nome, descrizione: x.descrizione || "", sa_fare: x.sa_fare, richieste: x.richieste, stanza: s.titolo, modello: x.modello ?? null });
    m.set("AD", { nome: "AD", stanza: "Direzione", modello: null, descrizione: profiliBase.AD?.de ?? "", sa_fare: profiliBase.AD?.sa, richieste: profiliBase.AD?.re });
    return m;
  }, [squadra, profiliBase]);
  const profili = useMemo(() => [...info.values()], [info]);
  const titoliStanze = useMemo(() => (squadra?.stanze ?? []).map((s) => s.titolo), [squadra]);

  // ── la scelta, la ricerca e le prove ──────────────────────────────────────────────────────────
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<"punto" | "posta" | "scheda" | "chat">("punto");
  // La chat ingrandita (Nicola, 9/12/2026: «vorrei che si potesse ingrandire la chat»): la colonna copre la pagina.
  const [chatGrande, setChatGrande] = useState(false);
  // Il menu delle chat (Nicola, 10/12/2026 23:33: «falla diventare un menu che si apre con l'icona delle 3 righe»): al
  // posto della tendina del browser, un pannello che copre la conversazione, con la ricerca, i gruppi e le archiviate.
  const [menuChat, setMenuChat] = useState(false);
  const [cercaChat, setCercaChat] = useState("");
  // Le cacce sono decine di righe automatiche e le archiviate sono messe via: partono chiuse. Il resto parte aperto.
  const [gruppiChiusi, setGruppiChiusi] = useState<string[]>(["caccia", "archiviate"]);
  const menuChatRef = useRef(false);
  menuChatRef.current = menuChat;
  const tastoMenuChatRef = useRef<HTMLButtonElement>(null);
  const pannelloMenuChatRef = useRef<HTMLElement>(null);
  const cercaChatRef = useRef<HTMLInputElement>(null);
  const casellaChatRef = useRef<HTMLTextAreaElement>(null);
  const chiudiMenuChat = useCallback((torna = true) => {
    setMenuChat(false);
    setCercaChat("");
    // Chi ha aperto col tasto ci ritorna: la tastiera non si perde in fondo alla pagina.
    if (torna) requestAnimationFrame(() => tastoMenuChatRef.current?.focus());
  }, []);
  useEffect(() => {
    if (tab !== "chat") {
      setChatGrande(false);
      setMenuChat(false);
    }
  }, [tab]);
  // La chat ingrandita copre la pagina: sul telefono il gesto indietro la deve chiudere, come ogni riquadro a schermo
  // intero (c3-strati-censimento). Esc la chiudeva già: chiudere due volte non fa danni.
  useStrato("chat-ufficio-grande", chatGrande, () => setChatGrande(false));
  // Il menu è uno strato sopra la chat: il gesto indietro e Esc chiudono lui, non la chat ingrandita sotto.
  useStrato("chat-ufficio-menu", menuChat, () => chiudiMenuChat());
  useEffect(() => {
    if (!menuChat) return;
    // Col mouse si scrive subito nella ricerca; sul telefono la tastiera non salta su da sola a coprire l'elenco.
    const fine = typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches;
    (fine ? cercaChatRef.current : pannelloMenuChatRef.current)?.focus();
    // Un tocco fuori dal menu e dal suo tasto lo chiude, e il tocco arriva comunque dove era diretto. Si guarda il clic,
    // non il primo contatto: sul telefono trascinare il dito per scorrere la pagina non è un tocco (collaudo del 10/12).
    // Il percorso del clic si legge com'era quando è partito: una riga del menu tolta dal clic stesso (archivia) conta
    // ancora come «dentro».
    const fuori = (e: MouseEvent) => {
      const percorso = e.composedPath();
      const dentro = [pannelloMenuChatRef.current, tastoMenuChatRef.current].some((el) => el && percorso.includes(el));
      if (!dentro) chiudiMenuChat(false);
    };
    document.addEventListener("click", fuori);
    return () => document.removeEventListener("click", fuori);
  }, [menuChat, chiudiMenuChat]);
  const [zoom, setZoom] = useState<unknown[] | null>(null);
  // Il suggerimento sul telefono («scorri di lato…») resta finché il dito non ha provato una volta.
  const [suggerimento, setSuggerimento] = useState(false);
  // La pianta intera è più larga dello schermo? Allora si trascina di lato; sul tablet in verticale ci sta tutta.
  const [copre, setCopre] = useState(false);
  const strisciaRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    try {
      if (!window.localStorage.getItem(CHIAVE_SUGGERIMENTO)) setSuggerimento(true);
    } catch {
      setSuggerimento(true);
    }
  }, []);
  const suggerimentoVisto = useCallback(() => {
    setSuggerimento(false);
    try {
      window.localStorage.setItem(CHIAVE_SUGGERIMENTO, "1");
    } catch {
      /* senza memoria del browser il suggerimento torna alla prossima visita: va bene */
    }
  }, []);
  // L'ufficio aperto ha la sua etichetta in vista nella striscia, anche se lo si è aperto dalla pianta.
  useEffect(() => {
    const box = strisciaRef.current;
    if (!box) return;
    const attivo = box.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!attivo) return;
    const sinistra = attivo.offsetLeft - (box.clientWidth - attivo.offsetWidth) / 2;
    box.scrollTo({ left: Math.max(0, sinistra), behavior: fermo ? "auto" : "smooth" });
  }, [zoom, fermo]);
  const [filtro, setFiltro] = useState<Lettera | null>(null);
  const [heat, setHeat] = useState(false);
  const [cieloScelto, setCieloScelto] = useState<"giorno" | "notte" | null>(null);
  // La luce vera di Piacenza si legge dall'orologio del browser, dopo il primo disegno, mai dal server (11/12/2026).
  // Calcolata durante il disegno, il server la scriveva con la sua ora e il browser con la sua: quando le due ore davano
  // luci diverse (il minuto delle 17:00, un telefono con l'ora avanti o indietro) React segnalava l'errore di idratazione
  // e lo sfondo restava quello del server. Adesso il primo disegno usa la luce che il server passa (`cieloIniziale`),
  // uguale per tutti e due, e subito dopo il browser la corregge con la sua ora.
  const [cieloVero, setCieloVero] = useState<"giorno" | "tramonto" | "notte">(cieloIniziale);
  useEffect(() => setCieloVero(luce(oraPiacenza()) as "giorno" | "tramonto" | "notte"), [minuto]);
  const [query, setQuery] = useState("");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdIdx, setCmdIdx] = useState(0);
  const [provaAperta, setProvaAperta] = useState(false);
  const [prova, setProva] = useState<Record<string, string>>({});
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [wkProva, setWkProva] = useState<boolean | null>(null);
  const [inProva, setInProva] = useState(false);
  const [avviso, setAvviso] = useState("");
  const [evIdx, setEvIdx] = useState(-1);
  const [play, setPlay] = useState(false);
  const piantaRef = useRef<PiantaHandle | null>(null);
  const avvisoT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playRef = useRef(false);
  const inputCmd = useRef<HTMLInputElement | null>(null);

  const avvisa = (testo: string) => {
    if (avvisoT.current) clearTimeout(avvisoT.current);
    setAvviso(testo);
    avvisoT.current = setTimeout(() => setAvviso(""), AVVISO_MS);
  };
  useEffect(
    () => () => {
      if (avvisoT.current) clearTimeout(avvisoT.current);
      if (playT.current) clearTimeout(playT.current);
    },
    [],
  );

  const posto = useMemo(() => {
    if (!sede || !dati) return {} as Record<string, string>;
    const pr: Record<string, { esiti: number | null; ultima: string | null }> = {};
    for (const s of dati.senior) pr[s.nome] = { esiti: s.esiti, ultima: s.ultima?.quando ?? null };
    // minuto: i posti veri scadono da soli (un'ora, un giorno), quindi si ricalcolano una volta al minuto.
    void minuto;
    return postiVeri({ eventi: dati.eventi, profili: pr, haPosto: (n) => !!sede.p[n], adesso: Date.now(), cabine: null });
  }, [sede, dati, minuto]);

  const candidati = useMemo(() => (query.trim().length >= 2 && !/:/.test(query) ? chiSaFare(query, profili, 5) : []), [query, profili]);
  const match = useMemo(() => {
    if (!candidati.length) return null;
    const m: Record<string, true> = {};
    for (const c of candidati) m[c.nome] = true;
    return m;
  }, [candidati]);

  // ── la posta: le risposte arrivate, quelle da leggere, il lettore, gli avvisi ─────────────────
  // «Letta» vuol dire aperta nel lettore, su questo browser. Alla prima visita conta solo quello che arriva da lì in poi:
  // le risposte di prima non diventano 120 lettere da leggere.
  const [letti, setLetti] = useState<Set<string>>(() => new Set());
  const [baseLetti, setBaseLetti] = useState<string | null>(null);
  const [lettore, setLettore] = useState<string | null>(null);
  const [avvisi, setAvvisi] = useState(false);
  const [biglietto, setBiglietto] = useState<CompitoUfficio | null>(null);
  const [filtroPosta, setFiltroPosta] = useState<"tutte" | "nuove" | "tocca">("tutte");
  const bigliettoT = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    try {
      const l = JSON.parse(localStorage.getItem(CHIAVE_LETTI) || "[]");
      if (Array.isArray(l)) setLetti(new Set(l.filter((x) => typeof x === "string")));
      let b = localStorage.getItem(CHIAVE_BASE);
      if (!b) {
        b = new Date().toISOString();
        localStorage.setItem(CHIAVE_BASE, b);
      }
      setBaseLetti(b);
      setAvvisi(localStorage.getItem(CHIAVE_AVVISI) === "1");
    } catch {
      setBaseLetti(new Date().toISOString()); // senza memoria del browser: nuove solo quelle di questa visita
    }
    return () => {
      if (bigliettoT.current) clearTimeout(bigliettoT.current);
    };
  }, []);
  const segnaLette = (ids: string[]) => {
    setLetti((prima) => {
      const nuovo = new Set(prima);
      for (const id of ids) nuovo.add(id);
      return nuovo;
    });
  };
  // Le lette si salvano nella memoria del browser qui, dopo l'aggiornamento e non dentro (AR-605). Finché la base
  // non è letta (primo giro), non si scrive niente: l'elenco vuoto di partenza non cancella quello salvato.
  useEffect(() => {
    if (!baseLetti) return;
    try {
      localStorage.setItem(CHIAVE_LETTI, JSON.stringify([...letti].slice(-400)));
    } catch {
      /* resta solo per questa visita */
    }
  }, [letti, baseLetti]);
  const risposte = useMemo(() => (compiti ?? []).filter(haRisposta).sort((a, b) => Date.parse(b.aggiornato) - Date.parse(a.aggiornato)), [compiti]);
  const nuove = useMemo(() => (baseLetti ? nonLette(risposte, letti, baseLetti) : []), [risposte, letti, baseLetti]);
  const nuoveIds = useMemo(() => new Set(nuove.map((c) => c.id)), [nuove]);
  const toccaATe = useMemo(() => risposte.filter((c) => esitoDi(c).tono === "tocca"), [risposte]);
  const inViaggioLista = useMemo(() => (compiti ?? []).filter((c) => c.stato === "in_attesa" || c.stato === "in_corso"), [compiti]);
  // I fumetti sulla pianta: per ogni senior il compito in viaggio più nuovo (dato nelle ultime 24 ore), oppure un «!»
  // se il suo ultimo compito è andato in errore nelle ultime due ore. Le squadre non hanno una scrivania sola: niente fumetto.
  const lavoriInViaggio = useMemo(() => {
    void minuto;
    const ora = Date.now();
    const m: Record<string, { s: "attesa" | "corso" | "errore"; da: number }> = {};
    const visto = new Set<string>();
    for (const c of compiti ?? []) {
      if (c.squadra) continue;
      const primo = !visto.has(c.chi);
      visto.add(c.chi);
      const da = Date.parse(c.creato);
      if ((c.stato === "in_attesa" || c.stato === "in_corso") && ora - da < 86_400_000) {
        if (!m[c.chi] || m[c.chi].s === "errore") m[c.chi] = { s: c.stato === "in_corso" ? "corso" : "attesa", da };
      } else if (primo && c.stato === "errore" && ora - Date.parse(c.aggiornato) < 7_200_000) m[c.chi] = { s: "errore", da };
    }
    return m;
  }, [compiti, minuto]);
  const apriLettore = (id: string) => {
    setLettore(id);
    setBiglietto(null);
  };
  // Letta quando la risposta c'è ed è aperta nel lettore: anche se arriva mentre il lettore è già aperto su quel compito.
  useEffect(() => {
    const id = daSegnareLetta(lettore, compiti, letti);
    if (!id) return;
    segnaLette([id]);
    // Letta col lettore aperto: il biglietto «ti ha risposto» non ricompare alla chiusura (collaudo del 10/12).
    setBiglietto((b) => (b && b.id === id ? null : b));
  }, [lettore, compiti, letti]);

  // Il numero delle risposte nuove nel titolo della scheda del browser: si vede anche da un'altra scheda.
  const titoloBase = useRef<string | null>(null);
  useEffect(() => {
    if (titoloBase.current == null) titoloBase.current = document.title;
    document.title = nuove.length ? `(${nuove.length}) ${titoloBase.current}` : titoloBase.current;
  }, [nuove.length]);
  useEffect(
    () => () => {
      if (titoloBase.current != null) document.title = titoloBase.current;
    },
    [],
  );

  /** Due note piano, solo con gli avvisi accesi: arriva una risposta. */
  const suona = () => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [659.25, 880].forEach((f, k) => {
        const osc = ctx.createOscillator();
        const vol = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        const t0 = ctx.currentTime + k * 0.111;
        vol.gain.setValueAtTime(0.0001, t0);
        vol.gain.exponentialRampToValueAtTime(0.08, t0 + 0.02);
        vol.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.444);
        osc.connect(vol).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.5);
      });
      window.setTimeout(() => ctx.close(), 999);
    } catch {
      /* niente suono: resta il biglietto */
    }
  };
  const cambiaAvvisi = async () => {
    const si = !avvisi;
    if (si && "Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        /* il browser non chiede: restano suono e biglietto */
      }
    }
    setAvvisi(si);
    try {
      localStorage.setItem(CHIAVE_AVVISI, si ? "1" : "0");
    } catch {
      /* resta solo per questa visita */
    }
    if (si) suona();
  };
  // Arriva una risposta: il senior si alza e porta il foglio alla scrivania di Nicola (succede davvero: la risposta
  // c'è), un biglietto in basso, e con gli avvisi accesi due note e una notifica del sistema se la scheda è nascosta.
  annunciaRef.current = (arrivati) => {
    const primo = arrivati[0];
    if (!primo) return;
    arrivati.slice(0, 3).forEach((c) => {
      if (!c.squadra && sede?.p[c.chi]) piantaRef.current?.cammina(c.chi, "__nicola", true);
    });
    if (bigliettoT.current) clearTimeout(bigliettoT.current);
    setBiglietto(primo);
    bigliettoT.current = setTimeout(() => setBiglietto(null), BIGLIETTO_MS);
    if (!avvisi) return;
    suona();
    if ("Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
      try {
        const n = new Notification(`${primo.squadra ? `La squadra ${primo.chi}` : nomeDi(primo.chi)} ti ha risposto`, { body: anteprima(primo, 140), tag: primo.id });
        n.onclick = () => {
          window.focus();
          apriLettore(primo.id);
          n.close();
        };
      } catch {
        /* alcuni telefoni vogliono il service worker per le notifiche: restano suono e biglietto */
      }
    }
  };

  /** La risposta scritta nel lettore: parte nella chat del compito, allo stesso senior o alla stessa squadra. */
  const rispondiDalLettore = async (c: CompitoUfficio, testo: string): Promise<{ ok: boolean; messaggio: string }> => {
    try {
      const a = c.squadra ? { stanza: c.chi } : { senior: c.chi };
      const r = await fetch("/api/ufficio/compito", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...a, testo, chat: chatDelCompito(c) }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) return { ok: false, messaggio: r.status === 401 ? "Il login è scaduto: ricarica la pagina e rimetti la password." : j?.error || `Il Pannello ha risposto ${r.status}: la risposta non è partita.` };
      if (!c.squadra && c.chi !== "AD" && sede?.p[c.chi]) piantaRef.current?.cammina("AD", c.chi, true);
      caricaCompiti();
      return {
        ok: true,
        messaggio:
          j.via === "ad"
            ? `Mandata. ${c.squadra ? "La squadra" : nomeDi(c.chi)} ci lavora e la risposta arriva nella chat: te lo dico io quando c'è.`
            : j.via === "incerto"
              ? "n8n non ha confermato in tempo: forse è partita lo stesso. Se fra mezz'ora non vedi la risposta, rimandala."
              : "È in coda: parte quando i compiti hanno una strada accesa.",
      };
    } catch {
      return { ok: false, messaggio: "Non ho raggiunto il Pannello: la risposta non è partita. Riprova." };
    }
  };

  // ── la macchina del tempo: com'era l'ufficio un giorno dei 60, ricostruito dalle tracce del battito ──
  const [giorno, setGiorno] = useState<number | null>(null);
  const [viaggia, setViaggia] = useState(false);
  const statiTempo = useMemo(() => (giorno == null || !dp.G.length ? null : statiAlGiorno(dp.H, Object.keys(dp.S), giorno)), [giorno, dp]);
  useEffect(() => {
    if (!viaggia) return;
    if (giorno == null || giorno >= dp.G.length - 1) {
      // All'ultimo giorno il film resta un attimo su oggi, poi l'ufficio torna dal vivo da solo (collaudo del 9/12:
      // restava su «Com'era 9 dic», col velo seppia e senza posta, finché Nicola non premeva Esc).
      const fine = setTimeout(() => {
        setViaggia(false);
        setGiorno(null);
      }, 1332);
      return () => clearTimeout(fine);
    }
    const id = setTimeout(() => setGiorno((g) => (g == null ? 0 : Math.min(dp.G.length - 1, g + 1))), 333);
    return () => clearTimeout(id);
  }, [viaggia, giorno, dp.G.length]);
  // Entrando nella macchina del tempo la pianta si porta sullo schermo: sul telefono il battito sta sotto, e il banner
  // «Com'era …» restava fuori, più in alto (collaudo del 9/12). Sul computer la pianta è già lì e non si muove niente.
  const eraNelTempo = useRef(false);
  useEffect(() => {
    const ora = giorno != null;
    if (ora && !eraNelTempo.current) {
      const el = stageRef.current;
      const r = el?.getBoundingClientRect();
      if (el && r && (r.top < 0 || r.top > window.innerHeight * 0.618)) el.scrollIntoView({ block: "start", behavior: fermo ? "auto" : "smooth" });
    }
    eraNelTempo.current = ora;
  }, [giorno, fermo]);
  const tornaAOggi = () => {
    setViaggia(false);
    setGiorno(null);
  };
  const rivivi = () => {
    setZoom(null);
    setFiltro(null);
    setGiorno(0);
    setViaggia(true);
  };
  const quantiTempo = useMemo(() => {
    const c = { C: 0, S: 0, D: 0, M: 0 };
    if (statiTempo) for (const v of Object.values(statiTempo)) c[v]++;
    return c;
  }, [statiTempo]);

  const cielo = cieloScelto ?? cieloVero;
  const tempo = useMeteo();
  void minuto;
  // I fili di chi è scelto: a chi ha chiesto lavoro davvero negli ultimi 30 giorni (Nicola, 11/12/2026).
  const filiSel = sel ? filiDi(dati?.fili, sel) : null;
  const opzioni: OpzioniPianta = {
    sel,
    match,
    filtro,
    heat,
    cielo,
    zoom,
    // Nella macchina del tempo comandano gli stati di quel giorno; i posti veri, i fumetti e la posta sono di adesso.
    extra: statiTempo ?? extra,
    posto: statiTempo ? {} : { ...posto, ...prova },
    wk: wkProva,
    codaPiu: 0,
    lavori: statiTempo ? {} : lavoriInViaggio,
    posta: statiTempo ? 0 : nuove.length,
    // Nella macchina del tempo niente fili: contano gli ultimi 30 giorni da adesso, non da quel giorno.
    colleghi: statiTempo ? [] : colleghiInPianta(filiSel),
  };
  const o = { ...opzioni, via: {} };

  // Sul telefono la colonna sta sotto la pianta: scegliere qualcuno porta la sua scheda davanti agli occhi.
  // Per un attimo dopo il salto i tocchi sulla colonna non contano: il dito era per la pianta (toccoInPausa).
  const colonnaRef = useRef<HTMLElement | null>(null);
  const saltoRef = useRef(0);
  const fermoRef = useRef(false);
  fermoRef.current = fermo;
  const scegli = useCallback((nome: string) => {
    setSel(nome);
    setTab("scheda");
    saltoRef.current = Date.now();
    requestAnimationFrame(() => {
      const el = colonnaRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top >= 0 && r.bottom <= window.innerHeight) return; // la colonna si vede già tutta: niente salto
      saltoRef.current = Date.now();
      el.scrollIntoView({ block: "nearest", behavior: fermoRef.current ? "auto" : "smooth" });
    });
  }, []);

  const quanti = (k: string) => (sede ? chiAlPosto(sede, o, k).length : 0);
  const faiProva = (k: string) => {
    const pm = piantaRef.current;
    setProvaAperta(false);
    setZoom(null);
    if (!sede || !pm) return;
    const c = (n: string) => !!sede.p[n];
    const dopo = (nm: string, v: string) => () => setProva((x) => ({ ...x, [nm]: v }));
    if (k === "0") {
      pm.ferma();
      setProva({});
      setExtra({});
      setWkProva(null);
      setInProva(false);
      avvisa("Tutto com'era: solo i dati veri.");
      return;
    }
    const parte = (k === "A" && c("seo")) || (k === "K" && c("content-social")) || (k === "R" && c("analista") && c("finanza")) || (k === "T" && c("vendite")) || k === "X";
    if (parte) setInProva(true);
    if (k === "A" && c("seo")) {
      pm.cammina("seo", "__nicola", true, () => setExtra((x) => ({ ...x, seo: "A" })), true);
      avvisa("Prova: seo ha una domanda per te e si siede fuori dalla tua porta. Niente di vero.");
    } else if (k === "K" && c("content-social")) {
      pm.cammina("content-social", "__K", true, dopo("content-social", "K"), true, quanti("K"));
      avvisa("Prova: content-social consegna un lavoro e va a prendersi un caffè in piazza. Niente di vero.");
    } else if (k === "R" && c("analista") && c("finanza")) {
      pm.cammina("analista", "__R", false, dopo("analista", "R"), true, quanti("R"));
      pm.cammina("finanza", "__R", true, dopo("finanza", "R"), true, quanti("R") + 1);
      avvisa("Prova: analista passa un lavoro a finanza. Si vedono in sala riunioni. Niente di vero.");
    } else if (k === "T" && c("vendite")) {
      pm.cammina("vendite", "__T", true, dopo("vendite", "T"), true, quanti("T"));
      avvisa("Prova: vendite ha pronto un messaggio per un negozio e aspetta il tuo sì in cabina. Niente di vero.");
    } else if (k === "X") {
      setWkProva(false);
      setZoom(sede.r.find((r) => r[1] === "x") ?? null);
      avvisa("Prova: la macchina si ferma. Le lucine diventano rosse. Niente di vero.");
    } else avvisa("Prova non disponibile: in questa squadra manca chi la fa.");
  };

  // ── le ultime mosse, rivissute ────────────────────────────────────────────────────────────────
  const versoDi = (e: DatiPianta_E) => {
    if (!sede) return null;
    if (e[4] === "chiede" && e[2] === "nicola") return "__nicola";
    if (e[2] && sede.p[e[2]] && e[2] !== e[1]) return e[2];
    if (e[4] === "consegna") return "__archivio";
    return null;
  };
  const vaiEvento = (i: number, poi?: () => void) => {
    const e = dp.E[i];
    if (!e || !sede) return;
    setEvIdx(i);
    if (sede.p[e[1]]) setSel(e[1]);
    setZoom(null);
    const v = versoDi(e);
    const d = v && sede.p[e[1]] ? piantaRef.current?.cammina(e[1], v, e[4] === "consegna") ?? 0 : 0;
    if (poi) {
      if (playT.current) clearTimeout(playT.current);
      playT.current = setTimeout(poi, Math.max(1.8, d) * 1000 + 333);
    }
  };
  const avviaPlay = () => {
    if (playRef.current) {
      playRef.current = false;
      if (playT.current) clearTimeout(playT.current);
      setPlay(false);
      return;
    }
    playRef.current = true;
    setPlay(true);
    const passo = (i: number) => {
      if (i >= dp.E.length || !playRef.current) {
        playRef.current = false;
        setPlay(false);
        return;
      }
      vaiEvento(i, () => passo(i + 1));
    };
    passo(evIdx >= 0 && evIdx < dp.E.length - 1 ? evIdx + 1 : 0);
  };

  // «/» o Ctrl+K (⌘K sul Mac): si scrive nella casella in alto, da qualunque punto della pagina.
  useEffect(() => {
    const tasto = (e: KeyboardEvent) => {
      const scrive = (e.target as HTMLElement | null)?.closest?.("textarea, input, select, [contenteditable='true']");
      const ck = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k";
      // Mentre si scrive in un campo nessuna scorciatoia: sul Mac Ctrl+K lì cancella fino a fine riga (collaudo del 9/12).
      if (scrive || (!ck && (e.key !== "/" || e.altKey || e.ctrlKey || e.metaKey))) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      e.preventDefault();
      inputCmd.current?.focus();
      inputCmd.current?.select();
    };
    window.addEventListener("keydown", tasto);
    return () => window.removeEventListener("keydown", tasto);
  }, []);

  useEffect(() => {
    // Col menu delle chat aperto, Esc chiude solo il menu (ci pensa il suo strato). Lo stato si fotografa all'inizio del
    // tasto, nella fase di cattura: se lo strato chiude il menu per primo, la pagina si ridisegna fra i due ascoltatori
    // e qui si leggerebbe «chiuso», azzerando anche chat ingrandita e senior scelto (collaudo del 10/12/2026).
    let menuApertoAlTasto = false;
    const prima = (e: KeyboardEvent) => {
      if (e.key === "Escape") menuApertoAlTasto = menuChatRef.current;
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuApertoAlTasto) return;
      setGiorno(null);
      setViaggia(false);
      setChatGrande(false);
      setSel(null);
      setFiltro(null);
      setZoom(null);
      setProvaAperta(false);
      playRef.current = false;
      setPlay(false);
    };
    window.addEventListener("keydown", prima, true);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("keydown", prima, true);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  // ── i compiti (la stessa logica di prima, provata in ufficio-compito*.test) ───────────────────
  const [bozze, setBozze] = useState<Record<string, string>>({});
  const [invii, setInvii] = useState<Record<string, Invio>>({});
  const inVolo = useRef<Set<string>>(new Set());
  const [copiato, setCopiato] = useState<string | null>(null);
  const [prontoAppena, setProntoAppena] = useState<{ k: string; da: number } | null>(null);
  const [tolto, setTolto] = useState<Record<string, string>>({});
  const lt = useLavoriTrovati();

  /** Apre la scheda di un senior che esiste davvero: dalla casella dei lavori trovati. */
  const vaiA = (nome: string) => {
    if (info.has(nome)) scegli(nome);
  };
  /**
   * Mette un testo nella casella di un senior o di una squadra: «Affidalo» e «Fagli cercare lavoro» preparano il
   * compito, non lo mandano. Lo manda Nicola, dopo averlo letto (prima mostri, poi esegui). Quello che aveva scritto
   * a mano non sparisce: resta da riprendere con «Rimetti quello che avevi scritto».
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
    scegli(nome);
  };
  /**
   * «Rispondi» sulla casella dei lavori trovati: la risposta l'ha scritta Nicola e l'ha mandata lui, quindi parte
   * subito, per la stessa porta dei compiti. Il titolo e il motivo li attacca `rispostaPer`, col segno in testa:
   * la casella passa ad «affidato» come con «Affidalo». Torna null se è partita, altrimenti il perché in parole.
   */
  const rispondiTrovato = async (l: LavoroTrovato, scritto: string): Promise<string | null> => {
    const nome = info.has(l.senior) ? l.senior : "AD";
    let r: Response;
    try {
      r = await fetch("/api/ufficio/compito", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senior: nome, testo: rispostaPer(l, scritto) }),
      });
    } catch {
      return "Non ho raggiunto il Pannello: la risposta non è partita. Quello che hai scritto resta qui, riprova.";
    }
    const j = await r.json().catch(() => null);
    if (r.status === 401) return "Il login è scaduto: ricarica la pagina e rimetti la password. Quello che hai scritto resta qui.";
    // Un errore del server senza risposta leggibile (un 504) non dice se il compito è entrato in coda prima di cadere.
    if (r.status >= 500 && !j)
      return `Il Pannello ha risposto ${r.status} senza dire com'è andata: la risposta potrebbe essere partita lo stesso. Guarda fra i compiti di ${nomeDi(nome)} prima di rimandarla.`;
    if (!r.ok || !j?.ok) return j?.error || `Il Pannello ha risposto ${r.status}: la risposta non è partita.`;
    // È partita. Quello che segue è contorno: se si inceppa, non deve dire «non è partita» e far mandare la risposta due volte.
    try {
      if (nome !== "AD") piantaRef.current?.cammina("AD", nome, true);
      caricaCompiti();
      carica();
      lt.ricarica();
    } catch {
      /* la pianta o la rilettura si rifanno al prossimo giro */
    }
    return null;
  };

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
      const r = await fetch("/api/ufficio/compito", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...a, testo }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        metti({ stato: "errore", messaggio: r.status === 401 ? "Il login è scaduto: ricarica la pagina e rimetti la password." : j?.error || `Il Pannello ha risposto ${r.status}: il compito non è partito.` });
        return;
      }
      const via = j.via === "ad" || j.via === "incerto" ? j.via : "coda";
      metti({ stato: "ok", richiesta: String(j.richiesta || ""), chi: "senior" in a ? a.senior : a.stanza, via });
      setBozze((m) => ((m[k] ?? "").trim() === testo ? { ...m, [k]: "" } : m));
      setTolto((m) => (k in m ? Object.fromEntries(Object.entries(m).filter(([x]) => x !== k)) : m));
      // Sulla pianta l'AD si alza e porta il compito a chi lo deve fare: succede davvero, il compito è partito.
      if ("senior" in a && a.senior !== "AD") piantaRef.current?.cammina("AD", a.senior, true);
      caricaCompiti();
      carica();
      lt.ricarica();
    } catch {
      metti({ stato: "errore", messaggio: "Non ho raggiunto il Pannello: il compito non è partito. Riprova." });
    } finally {
      inVolo.current.delete(k);
    }
  };

  // Fermare un messaggio già mandato (Nicola, 10/12/2026): la riga passa ad «annullato» e la risposta che arriva dopo
  // non compare. Le regole sono in @/lib/ufficio/ferma. Torna `errore` se non si è fermato; `testo` è il messaggio
  // intero, a capo compresi, quando si è fermato adesso (vuoto se era già fermo).
  const [fermando, setFermando] = useState<Record<string, true>>({});
  const fermaCompito = async (id: string): Promise<{ errore: string | null; testo: string }> => {
    setFermando((f) => ({ ...f, [id]: true }));
    try {
      const r = await fetch("/api/ufficio/compito/ferma", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) return { errore: null, testo: typeof j.testo === "string" ? j.testo : "" };
      return { errore: r.status === 401 ? "Il login è scaduto: ricarica la pagina e rimetti la password." : j?.error || `Il Pannello ha risposto ${r.status}: il messaggio NON è fermato.`, testo: "" };
    } catch {
      return { errore: "Non ho raggiunto il Pannello: non so se si è fermato. Ricarica la pagina e guarda.", testo: "" };
    } finally {
      setFermando((f) => {
        const resto = { ...f };
        delete resto[id];
        return resto;
      });
      caricaCompiti();
      carica();
    }
  };
  const tastoFerma = (c: CompitoUfficio, dopo: (esito: { errore: string | null; testo: string }) => void) =>
    siPuoFermare(c.stato) && (
      <button
        type="button"
        disabled={Boolean(fermando[c.id])}
        aria-label={`Ferma il messaggio «${c.testo.slice(0, 60)}»`}
        title="Ferma questo messaggio: la risposta non arriverà qui"
        onClick={async () => {
          if (fermando[c.id]) return;
          dopo(await fermaCompito(c.id));
        }}
        className="ml-auto inline-flex items-center gap-[5px] rounded-[8px] border border-[rgba(255,236,214,0.18)] bg-transparent px-[8px] py-[2px] text-[12px] font-semibold text-[#e6dccf] disabled:opacity-50 uf-g"
      >
        <span aria-hidden className="inline-block h-[8px] w-[8px] rounded-[2px] bg-current" />
        {fermando[c.id] ? "Lo fermo…" : "Ferma"}
      </button>
    );

  const worker = dati?.worker;
  const viaAD = dati?.compiti_via === "ad";
  const DUE_GIORNI = "Se resta in coda più di 2 giorni, alla ripartenza il worker lo chiude senza farlo: allora ridallo.";
  const fraseWorker = viaAD
    ? null
    : worker?.vivo === false
      ? `Il worker è spento${worker.ultimo ? ` dal ${quando(worker.ultimo)}` : ""}: i compiti entrano in coda ma nessuno li prende finché non lo riaccendi. ${DUE_GIORNI}`
      : dati && worker?.vivo == null
        ? "Non so se il worker è acceso: non riesco a leggere il suo segnale di vita. Il compito entra in coda lo stesso."
        : null;

  /** La casella per dare un compito: a un senior, all'AD o a una squadra intera. */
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
        className="flex flex-col gap-[8px]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!daFinire && !inPausa) affida(a);
        }}
      >
        <label className="m-0 text-[15px] font-bold" htmlFor="ufficio-compito">
          {"stanza" in a ? `Dai un compito alla squadra ${nome}` : `Dai un compito a ${nome}`}
        </label>
        {idee.length > 0 && (
          <div className="flex flex-wrap gap-[5px]" aria-label="Compiti pronti: tocca per scriverlo nella casella">
            {pronte.map((x) => (
              <button
                key={x.etichetta}
                type="button"
                onClick={(e) => {
                  const scritto = bozza.trim();
                  if (scritto && !pronte.some((p) => p.testo.trim() === scritto) && scritto !== (primaDelPronto ?? "").trim()) setTolto((m) => ({ ...m, [k]: bozza }));
                  scrivi(x.testo);
                  const da = Date.now();
                  setProntoAppena({ k, da });
                  window.setTimeout(() => setProntoAppena((p) => (p?.da === da ? null : p)), PAUSA_TOCCHI_MS + 30);
                  const casella = e.currentTarget.form?.querySelector("textarea");
                  requestAnimationFrame(() => {
                    casella?.focus();
                    casella?.setSelectionRange(x.testo.length, x.testo.length);
                  });
                }}
                // Il «+» è solo disegno: il testo del bottone è il compito, uguale a quello che entra nella casella.
                className="uf-g min-h-[32px] rounded-[8px] border border-dashed bg-transparent px-[10px] py-[5px] text-left text-[12px] text-[#e6dccf] before:mr-[5px] before:content-['+']"
                style={{ borderColor: "rgba(255,236,214,0.25)" }}
              >
                {x.etichetta}
              </button>
            ))}
          </div>
        )}
        <textarea
          // Una casella alla volta: la colonna mostra una scheda sola. Le prove sullo schermo la cercano con questo nome.
          id="ufficio-compito"
          value={bozza}
          onChange={(e) => scriviAMano(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              if (!daFinire && !inPausa) affida(a);
            }
            if (e.key === "Escape") e.stopPropagation(); // chi scrive non perde il posto
          }}
          rows={3}
          maxLength={MAX_TESTO}
          placeholder={"stanza" in a ? "Cosa deve fare la squadra? L'AD lo divide fra chi serve." : `Cosa deve fare ${nome}? Scrivilo come lo diresti a voce.`}
          className="uf-campo resize-y"
        />
        {primaDelPronto != null && (
          <button type="button" className="self-start border-0 bg-transparent p-0 text-[12px] font-medium text-[#e9a084]" onClick={() => scriviAMano(primaDelPronto)}>
            ↩ Rimetti quello che avevi scritto
          </button>
        )}
        <div className="flex flex-wrap items-center gap-[10px]">
          <button type="submit" disabled={bozza.trim().length < 3 || daFinire || inPausa || invio.stato === "invio"} className="uf-bott uf-p">
            {invio.stato === "invio" ? "Lo mando…" : "Affida"}
          </button>
          <Microfono per={"stanza" in a ? `il compito per la squadra ${nome}` : `il compito per ${nome}`} valore={bozza} onCambia={scriviAMano} onErrore={avvisa} />
          <span className="text-[12px] text-[#9d9282]">{daFinire ? "Finisci la frase, poi mandalo" : "Ctrl+Invio per mandarlo"}</span>
        </div>
        {invio.stato === "errore" && <p className="m-0 text-[13px] text-[#ef6b7d]">{invio.messaggio}</p>}
        {invio.stato === "ok" && (
          <div className="flex flex-col gap-[5px] text-[13px]" aria-live="polite">
            <p className="m-0 font-semibold text-[#6cc17a]">{invio.via === "ad" ? "Fatto: il compito è partito." : "Fatto: il compito è in coda."}</p>
            {invio.via === "ad" ? (
              <p className="m-0 text-[#b5a998]">L&apos;AD ci sta lavorando sul tuo piano Max, passando da n8n. La risposta arriva qui sotto, di solito in pochi minuti e al massimo in mezz&apos;ora.</p>
            ) : invio.via === "incerto" ? (
              <p className="m-0 text-[#b5a998]">n8n non ha confermato in tempo: forse è partito lo stesso. Se fra 20 minuti qui sotto non vedi la risposta, ridallo.</p>
            ) : worker?.vivo ? (
              <p className="m-0 text-[#b5a998]">Il worker lo prende fra pochi minuti: vedrai {nome} mettersi al lavoro sulla pianta.</p>
            ) : (
              <>
                <p className="m-0 text-[#b5a998]">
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
                  className="uf-tasto uf-g self-start"
                >
                  {copiato === k ? "Copiato" : "Copia il compito per una sessione"}
                </button>
              </>
            )}
          </div>
        )}
        {invio.stato !== "ok" && fraseWorker && <p className="m-0 text-[12px] text-[#f0b04f]">{fraseWorker}</p>}
      </form>
    );
  };

  /** I compiti dati dall'ufficio, col loro stato e l'inizio del risultato. */
  const elencoCompiti = (lista: CompitoUfficio[], titolo: string, conChi = false) =>
    lista.length > 0 && (
      <div className="flex flex-col gap-[8px]">
        <h3 className="m-0 text-[13px] font-bold">{titolo}</h3>
        <ul className="m-0 flex list-none flex-col gap-[8px] p-0 text-[13px]">
          {lista.map((c) => {
            const st = esitoDi(c);
            const nuova = nuoveIds.has(c.id);
            return (
              <li key={c.id} className="leading-snug">
                <div className="flex flex-wrap items-center gap-x-[8px] text-[12px] text-[#9d9282]">
                  {nuova && <span className="rounded-full bg-[#ef6b7d] px-[6px] text-[10px] font-extrabold uppercase text-white">nuova</span>}
                  <span className="inline-flex items-center gap-[5px] font-semibold" style={{ color: st.colore }}>
                    <span aria-hidden className="inline-block h-[8px] w-[8px] rounded-full" style={{ background: st.colore }} />
                    {st.parola}
                  </span>
                  <span>{quando(c.creato)}</span>
                  {conChi && (
                    <button type="button" className="border-0 bg-transparent p-0 font-semibold text-[#e6dccf] hover:underline" onClick={() => (c.squadra ? null : scegli(c.chi))}>
                      {c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)}
                    </button>
                  )}
                  {tastoFerma(c, ({ errore }) => errore && window.alert(errore))}
                </div>
                <div className="line-clamp-2 break-words text-[#e6dccf]">{c.testo}</div>
                {haRisposta(c) && (c.risposta || c.esito) ? (
                  <button type="button" onClick={() => apriLettore(c.id)} className="uf-g mt-[3px] w-full rounded-[8px] border-0 bg-transparent p-0 text-left text-[#b5a998]">
                    <span className="line-clamp-3 break-words" style={st.tono === "tocca" ? { color: "#f4c25b" } : undefined}>
                      {anteprima(c, 260)}
                    </span>
                    <span className="mt-[2px] inline-block text-[12px] font-bold text-[#e9a084]">Leggi la risposta →</span>
                  </button>
                ) : (
                  c.esito && <div className="mt-[3px] line-clamp-3 break-words text-[#b5a998]">{c.esito}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );

  // ── la chat «Chiedi alla squadra» (più conversazioni, archivio, ultimi scambi) ────────────────
  const [chat, setChat] = useState("");
  const chatOra = useRef(chat);
  chatOra.current = chat;
  const [sceltoChat, setSceltoChat] = useState<string | null>(null);
  const [invioChat, setInvioChat] = useState<{ stato: "fermo" | "invio" | "ok" | "errore"; messaggio?: string }>({ stato: "fermo" });
  const [chatAttiva, setChatAttiva] = useState<string | null>(null);
  const [archiviate, setArchiviate] = useState<string[]>([]);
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
    // Dal menu si archivia ogni riga: la chat aperta si chiude solo se è lei (collaudo del 10/12/2026, il bloccante).
    const { archiviate: nuove, chiudiAperta } = dopoArchivia(archiviate, id, si, chatAttiva);
    setArchiviate(nuove);
    try {
      localStorage.setItem("ufficio.chat.archiviate", JSON.stringify(nuove));
    } catch {
      /* resta solo per questa visita */
    }
    if (chiudiAperta) apriChat(null);
  };
  // Quando arriva un messaggio nuovo, o una risposta, la chat si ferma all'INIZIO dell'ultimo scambio: prima si
  // ancorava in fondo, e di una risposta lunga si vedeva la coda («Chi ci ha lavorato») invece del punto.
  const listaChatRef = useRef<HTMLOListElement>(null);
  const ultimoChat = useMemo(() => {
    const m = compiti && chatAttiva ? compiti.find((c) => chatDelCompito(c) === chatAttiva) : undefined;
    return m ? `${chatAttiva}|${m.id}|${m.stato}` : "";
  }, [compiti, chatAttiva]);
  // Dove sta leggendo Nicola: il messaggio in cima alla vista e quanto ci è dentro. Serve a non perdere il punto quando
  // ingrandisce o riduce la chat (collaudo del 10/12/2026: prima ingrandire riportava all'ultimo scambio).
  const letturaChat = useRef<{ id: string; dentro: number } | null>(null);
  const ancoraChat = useRef(-1);
  const segnaLettura = (lista: HTMLOListElement) => {
    if (Math.abs(lista.scrollTop - ancoraChat.current) <= 1) return; // l'ha spostata il programma, non Nicola
    const li = Array.from(lista.children).find((c) => (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight > lista.scrollTop) as HTMLElement | undefined;
    letturaChat.current = li?.dataset.id ? { id: li.dataset.id, dentro: (lista.scrollTop - li.offsetTop) / Math.max(1, li.offsetHeight) } : null;
  };
  useEffect(() => {
    const lista = listaChatRef.current;
    letturaChat.current = null;
    if (!lista) return;
    let messo = -1;
    const ancora = () => {
      const ultimo = lista.querySelector<HTMLElement>("[data-ultimo]");
      if (!ultimo) return;
      lista.scrollTop = Math.max(0, ultimo.offsetTop - 8);
      messo = ancoraChat.current = lista.scrollTop;
    };
    ancora();
    // Il testo formattato si scarica la prima volta un attimo dopo, e cambia l'altezza dei messaggi sopra: si
    // riallinea quando ha finito, ma solo se Nicola non ha già scorso la lista da solo.
    const id = [222, 666, 1332].map((ms) =>
      setTimeout(() => {
        if (Math.abs(lista.scrollTop - messo) <= 1) ancora();
      }, ms),
    );
    return () => id.forEach(clearTimeout);
  }, [ultimoChat, tab]);
  // Ingrandire o ridurre: la lista torna dove Nicola stava leggendo (o sull'ultimo scambio, se non aveva scorso). Sul
  // telefono, dopo «Riduci», la pagina torna sulla chat: senza, restava sulla pianta (collaudo del 10/12/2026).
  const eraGrande = useRef(false);
  useEffect(() => {
    if (eraGrande.current === chatGrande) return;
    eraGrande.current = chatGrande;
    if (!chatGrande && window.matchMedia("(max-width: 899px)").matches) {
      const torna = () => colonnaRef.current?.scrollIntoView({ block: "start" });
      torna();
      // Chiudendo, lo strato ritira la sua voce dalla cronologia (useStrato fa `history.back()` un giro dopo) e il
      // browser rimette la pagina dov'era all'apertura: senza questo secondo passo «Riduci» tornava a metà pianta.
      const dopo = () => requestAnimationFrame(torna);
      window.addEventListener("popstate", dopo, { once: true });
      setTimeout(() => window.removeEventListener("popstate", dopo), 1000);
    }
    const lista = listaChatRef.current;
    if (!lista) return;
    const l = letturaChat.current;
    const li = l ? (Array.from(lista.children).find((c) => (c as HTMLElement).dataset.id === l.id) as HTMLElement | undefined) : undefined;
    const giu = li && l ? li.offsetTop + l.dentro * li.offsetHeight : (lista.querySelector<HTMLElement>("[data-ultimo]")?.offsetTop ?? 8) - 8;
    lista.scrollTop = Math.max(0, giu);
    ancoraChat.current = lista.scrollTop;
  }, [chatGrande]);
  // La chat ingrandita copre la pagina: quello che sta sotto non si raggiunge col tasto Tab né col dito (collaudo del
  // 10/12/2026: il Tab usciva dalla chat dopo 4 passi). Lo sfondo resta toccabile: chiude.
  useEffect(() => {
    const col = colonnaRef.current;
    if (!chatGrande || !col) return;
    const spenti: HTMLElement[] = [];
    for (let n: HTMLElement = col; n.parentElement && n !== document.body; n = n.parentElement)
      for (const f of Array.from(n.parentElement.children))
        if (f !== n && f instanceof HTMLElement && !f.hasAttribute("inert") && !f.hasAttribute("data-sfondo-chat")) {
          f.setAttribute("inert", "");
          spenti.push(f);
        }
    return () => spenti.forEach((f) => f.removeAttribute("inert"));
  }, [chatGrande]);
  const sceltaChat = useMemo(() => chiSeNeOccupa(chat, profili, sceltoChat, titoliStanze, chatAttiva !== null), [chat, profili, sceltoChat, titoliStanze, chatAttiva]);
  const chiedi = async () => {
    const testo = chat.trim();
    const chi = sceltaChat?.nome;
    if (!chi || inVolo.current.has("__chat")) return;
    const idChat = chatAttiva ?? crypto.randomUUID();
    inVolo.current.add("__chat");
    setInvioChat({ stato: "invio" });
    try {
      const r = await fetch("/api/ufficio/compito", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senior: chi, testo, chat: idChat }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        setInvioChat({ stato: "errore", messaggio: r.status === 401 ? "Il login è scaduto: ricarica la pagina e rimetti la password." : j?.error || `Il Pannello ha risposto ${r.status}: la richiesta non è partita.` });
        return;
      }
      if (!chatAttiva) apriChat(idChat);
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

  // ── la casella cerca / chiedi / affida ────────────────────────────────────────────────────────
  type Voce = { testa: string; titolo: string; sub: string; ic: string; c: string; tag: string; fai: () => void };
  const vociCmd = (): Voce[] => {
    const q = query.trim();
    const ql = q.toLowerCase();
    const voci: Voce[] = [];
    // «seo: …», «dai a seo: …», e a voce, senza i due punti: «dai a content social le idee per Natale».
    const nomeDa = (grezzo: string) => {
      const k = grezzo.trim().toLowerCase().replace(/\s+/g, "-");
      for (const n of info.keys()) if (n.toLowerCase() === k) return n;
      return null;
    };
    let m: [string, string] | null = null;
    const conDuePunti = q.match(/^(?:dai a |affida a |chiedi a )?([a-zA-Z0-9 -]+?)\s*:\s*(.+)$/i);
    if (conDuePunti && nomeDa(conDuePunti[1])) m = [nomeDa(conDuePunti[1])!, conDuePunti[2]];
    const aVoce = !m ? q.match(/^(?:dai a|affida a|chiedi a|chiedi all'|di' a|dì a|dici a)\s*(.+)$/i) : null;
    if (aVoce) {
      const parole = aVoce[1].split(/\s+/);
      for (let n = Math.min(3, parole.length - 1); n >= 1 && !m; n--) {
        const nome = nomeDa(parole.slice(0, n).join(" "));
        if (nome) m = [nome, parole.slice(n).join(" ")];
      }
    }
    if (m) {
      const [nome, testo] = m;
      // Non parte da solo: il testo entra nella sua casella, e il compito lo mandi tu con «Affida».
      voci.push({ testa: "Affida", titolo: `Affida a ${nome}`, sub: `«${testo}» · lo controlli e premi Affida`, ic: "→", c: "#f4c25b", tag: "Invio", fai: () => {
        const k = chiaveDi({ senior: nome });
        setBozze((b) => (b[k]?.trim() ? b : { ...b, [k]: testo }));
        scegli(nome);
        setQuery("");
      } });
    }
    if (q.length >= 2 && !m)
      candidati.forEach((r, i) =>
        voci.push({ testa: i === 0 ? "Chi lo sa fare" : "", titolo: r.nome, sub: r.perche, ic: r.nome.charAt(0).toUpperCase(), c: COL[statoDi(r.nome, o)], tag: info.get(r.nome)?.stanza ?? "", fai: () => {
          scegli(r.nome);
          setQuery("");
          setZoom(null);
        } }),
      );
    if (q.length >= 2 && sede)
      sede.r
        .filter((r) => String(r[0]).toLowerCase().includes(ql))
        .slice(0, 2)
        .forEach((r, i) =>
          voci.push({ testa: i === 0 ? "Stanze" : "", titolo: String(r[0]), sub: `${contaStanza(r, o)} svegli su ${(r[8] as string[]).length} · entra nella stanza`, ic: "▢", c: "#b5a998", tag: "", fai: () => {
            setZoom(r as unknown[]);
            setQuery("");
          } }),
        );
    const nMai = Object.values(dp.S).filter((x) => x === "M").length;
    const az = [
      { k: "risposte posta leggi nuove", titolo: nuove.length ? `Leggi ${nuove.length === 1 ? "la risposta nuova" : `le ${nuove.length} risposte nuove`}` : "Apri le risposte", sub: nuove.length ? "si apre la più nuova, a tutta pagina" : "tutte le risposte della squadra", ic: "✉", fai: () => (nuove[0] ? apriLettore(nuove[0].id) : setTab("posta")) },
      { k: "rivedi mosse replay", titolo: `Rivedi le ultime ${dp.E.length} mosse`, sub: "gli omini camminano dove sono andati davvero", ic: "▶", fai: avviaPlay },
      ...(dp.G.length ? [{ k: "tempo giorni passato rivivi macchina", titolo: `Rivivi gli ultimi ${dp.G.length} giorni`, sub: "la pianta com'era, giorno per giorno, dalle tracce vere", ic: "◷", fai: rivivi }] : []),
      { k: "mai usati fermi", titolo: `Mostra i ${nMai} mai usati`, sub: "sbiaditi, nel tratteggio", ic: "○", fai: () => setFiltro("M") },
      { k: "dove calore lavora", titolo: "Dove si lavora", sub: "le stanze calde e quelle fredde", ic: "≈", fai: () => setHeat((h) => !h) },
      { k: "giro ad cosa resta", titolo: "Chiedi all'AD un giro", sub: "«fai un giro e dimmi cosa resta da fare»", ic: "A", fai: () => {
        const k = chiaveDi({ senior: "AD" });
        setBozze((b) => (b[k]?.trim() ? b : { ...b, [k]: "fai un giro e dimmi cosa resta da fare" }));
        scegli("AD");
      } },
    ];
    const azv = az.filter((a) => !q || a.k.includes(ql.slice(0, 4)) || a.titolo.toLowerCase().includes(ql));
    if (!q || !voci.length) azv.forEach((a, i) => voci.push({ testa: i === 0 ? "Azioni" : "", titolo: a.titolo, sub: a.sub, ic: a.ic, c: "#e9a084", tag: "", fai: () => {
      a.fai();
      setQuery("");
    } }));
    return voci.slice(0, 8);
  };
  const voci = cmdOpen ? vociCmd() : [];

  // ── i conti per la colonna ────────────────────────────────────────────────────────────────────
  const conti = useMemo(() => {
    const c: Record<Lettera, number> = { L: 0, A: 0, C: 0, E: 0, S: 0, D: 0, M: 0 };
    for (const n of Object.keys(dp.S)) c[statoDi(n, { extra }) as Lettera]++;
    return c;
  }, [dp, extra]);
  const totale = Object.keys(dp.S).length;
  const frasi = useMemo(
    () => (dati && squadra ? osservazioni(dati, squadra.stanze.map((s) => ({ titolo: s.titolo, membri: s.membri.map((m) => m.nome) })), Date.parse(dati.ora)) : []),
    [dati, squadra],
  );
  const stM = statoMacchina(o) as "ok" | "ferma" | "ignoto";
  const oraDati = dati ? new Date(letto ?? dati.ora).toLocaleTimeString("it-IT", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" }) : null;
  const fontiSpente = dati ? Object.entries(dati.fonti).filter(([, v]) => !v).map(([k]) => k) : [];

  const donut = (() => {
    let acc = 0;
    const parti: string[] = [];
    for (const k of LETTERE) {
      if (!conti[k] || !totale) continue;
      const a = (acc / totale) * 100;
      const b = ((acc + conti[k]) / totale) * 100;
      acc += conti[k];
      let col = k === "M" ? "#5a534b" : COL[k];
      if (filtro && filtro !== k) col = "#3a332d";
      parti.push(`${col} ${a.toFixed(2)}% ${b.toFixed(2)}%`);
    }
    return parti.length ? `conic-gradient(${parti.join(",")})` : "rgba(255,236,214,0.06)";
  })();

  const stanzeTop = sede
    ? sede.r
        .filter((r) => r[1] === "s")
        .map((r) => ({ r, sv: contaStanza(r, o) as number, tot: (r[8] as string[]).length }))
        .sort((a, b) => b.sv - a.sv || b.sv / Math.max(1, b.tot) - a.sv / Math.max(1, a.tot))
        .slice(0, 5)
    : [];
  const luoghi = (() => {
    if (!sede) return [];
    const cnt = (k: string) => chiAlPosto(sede, o, k).length as number;
    const zr = (t: string) => () => setZoom(sede.r.find((r) => r[1] === t || r[0] === t) ?? null);
    const cod = dp.coda?.in_attesa;
    return [
      { titolo: "Fuori dalla tua porta", sub: "aspetta una tua risposta", n: String(conti.A), c: COL.A, pick: zr("n") },
      { titolo: "Al caffè, in piazza", sub: "ha consegnato un lavoro nell'ultima ora", n: String(cnt("K")), c: "#6cc17a", pick: zr("z") },
      { titolo: "In sala riunioni", sub: "due senior si passano un lavoro", n: String(cnt("R")), c: "#7b95ff", pick: zr("m") },
      { titolo: "In cabina", sub: "messaggio pronto per una persona vera: il dato è da collegare", n: String(cnt("T")), c: "#e9a084", pick: zr("p") },
      { titolo: "All'ingresso", sub: "è al suo primo lavoro in assoluto", n: String(cnt("I")), c: "#f2c14e", pick: () => {
        const lb = sede.lobby;
        if (lb) setZoom(["Ingresso", "i", lb[0], lb[1], lb[2], lb[3], 0, 0, [], 0]);
      } },
      { titolo: "Archivio", sub: "un foglio sul tavolo per ogni lavoro in coda", n: cod == null ? "?" : String(cod), c: "#d9cdb8", pick: zr("v") },
      { titolo: "La macchina", sub: MACCHINA_TESTO[stM], n: stM === "ok" ? "gira" : stM === "ferma" ? "ferma" : "?", c: MACCHINA[stM], pick: zr("x") },
    ];
  })();

  const B = dp.B;
  const battitoFonti = (() => {
    const f = (dati?.battito as { fonti?: { sala?: unknown; quaderni?: unknown; lavori?: unknown } } | undefined)?.fonti;
    if (!f) return null;
    const n = (x: unknown) => (typeof x === "number" ? String(x) : "non letti");
    return { sala: n(f.sala), quaderni: n(f.quaderni), lavori: n(f.lavori) };
  })();
  const maxB = B.length ? Math.max(1, ...B) : 1;
  const totB = B.reduce((a, b) => a + b, 0);
  const iMax = B.indexOf(Math.max(...B, 0));
  const zoomSquadra = zoom && zoom[1] === "s" ? String(zoom[0]) : null;

  // ── sul telefono: la striscia degli uffici sopra la pianta e «Chi c'è» sotto ──────────────────
  // L'ordine è quello della pianta, riga per riga da sinistra a destra: in alto i servizi, poi le squadre.
  const stanzeStriscia = sede
    ? sede.r
        .slice()
        .sort((a, b) => Math.round(Number(a[3])) - Math.round(Number(b[3])) || Number(a[2]) - Number(b[2]))
        .map((r) => {
          const membri = r[8] as string[];
          const sv = r[1] === "s" ? (contaStanza(r, o) as number) : 0;
          const aspetta = membri.some((n) => statoDi(n, o) === "A");
          return {
            r: r as unknown[],
            nome: r[1] === "v" ? "Archivio" : String(r[0]),
            conto: r[1] === "s" ? `${sv}/${membri.length}` : r[1] === "x" ? (stM === "ok" ? "gira" : stM === "ferma" ? "ferma" : "?") : "",
            lum: r[1] === "s" ? (sv ? (aspetta ? COL.A : "#7bd389") : "#5f574f") : r[1] === "x" ? MACCHINA[stM] : "#b5a998",
          };
        })
    : [];
  // Chi c'è nell'ufficio aperto: i membri della squadra, oppure chi aspetta davanti alla porta di Nicola.
  const chiCe: string[] = !zoom || !sede ? [] : zoom[1] === "n" ? (inAttesa(sede, o) as string[]) : ((zoom[8] as string[] | undefined) ?? []);
  const e = evIdx >= 0 ? dp.E[evIdx] : null;
  const dove = sel && opzioni.posto[sel] ? DOVE_POSTO[opzioni.posto[sel]] : null;
  const etichetta = sede
    ? `La pianta dell'ufficio: ${Object.keys(sede.p).length} senior in ${sede.r.filter((r) => r[1] === "s").length} quartieri, con le stanze di vetro lungo la strada e la piazza al centro. Tocca una stanza per entrarci, un senior per la sua scheda. Le stesse cose si raggiungono dalla colonna accanto.`
    : "La pianta dell'ufficio in caricamento";

  // ── le tre linguette della colonna ────────────────────────────────────────────────────────────
  const ilPunto = (
    <div className="flex flex-col gap-[21px]">
      <div className="flex flex-col gap-[8px]">
        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#e9a084]">Il punto adesso</div>
        <h2 className="m-0 text-[26px] font-extrabold leading-[1.15] tracking-tight">
          {!dati
            ? "Leggo l'ufficio…"
            : nuove.length
              ? `${nuove.length === 1 ? "Una risposta nuova" : `${nuove.length} risposte nuove`} da leggere.`
              : conti.A
                ? `${conti.A === 1 ? "Un senior ti aspetta" : `${conti.A} senior ti aspettano`}.`
                : inViaggioLista.length
                  ? `${inViaggioLista.length === 1 ? "Un compito" : `${inViaggioLista.length} compiti`} in viaggio.`
                  : "Nessuno ti aspetta."}
        </h2>
        {nuove.length > 0 && (
          <div className="flex flex-wrap items-center gap-[8px]">
            <button type="button" onClick={() => apriLettore(nuove[0].id)} className="uf-bott uf-p !h-[36px] !px-[16px] !text-[13px]">
              Leggi {nuove.length === 1 ? "la risposta" : "la più nuova"}
            </button>
            {nuove.filter((c) => esitoDi(c).tono === "tocca").length > 0 && (
              <span className="text-[13px] font-semibold text-[#f4c25b]">
                {nuove.filter((c) => esitoDi(c).tono === "tocca").length === 1 ? "Una ti chiede qualcosa" : `${nuove.filter((c) => esitoDi(c).tono === "tocca").length} ti chiedono qualcosa`}
              </span>
            )}
          </div>
        )}
        {dati && (
          <p className="m-0 text-[14px] leading-[1.55] text-[#d9cfc2]">
            Al lavoro adesso: {conti.L} su {totale}. Lavori fermi in coda: {dati.fonti.lavori && dati.coda.in_attesa != null ? dati.coda.in_attesa : "non letti"}.
          </p>
        )}
        {conti.A > 0 && (
          <button type="button" onClick={() => setFiltro("A")} className="self-start border-0 bg-transparent p-0 text-[13px] font-bold text-[#e9a084]">
            Mostrameli sulla pianta →
          </button>
        )}
      </div>

      {zoomSquadra && boxCompito({ stanza: zoomSquadra }, zoomSquadra, [])}
      {zoomSquadra && (
        <button type="button" onClick={() => preparaNellaCasella({ stanza: zoomSquadra }, compitoCaccia(""))} className="uf-tasto uf-g self-start">
          Fai cercare lavoro a questa squadra →
        </button>
      )}

      <div className="flex items-center gap-[16px]">
        <div className="relative h-[108px] w-[108px] flex-none rounded-full" style={{ background: donut }}>
          <div className="absolute inset-[15px] flex flex-col items-center justify-center rounded-full bg-[#221c18]">
            <span className="text-[24px] font-extrabold leading-none">{totale || "—"}</span>
            <span className="text-[11px] text-[#b5a998]">in squadra</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          {LETTERE.filter((k) => conti[k] || k === "S" || k === "D" || k === "M").map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFiltro(filtro === k ? null : k)}
              aria-pressed={filtro === k}
              className="uf-g flex h-[30px] items-center gap-[8px] rounded-[8px] border-0 px-[8px] text-[13px] text-[#f3ebe0]"
              style={{ background: filtro === k ? "rgba(233,160,132,0.16)" : "transparent" }}
            >
              <span aria-hidden className="h-[9px] w-[9px] rounded-full" style={{ background: k === "M" ? "#7a7166" : COL[k] }} />
              {NOME_ST[k]}
              <strong className="ml-auto tabular-nums">{conti[k]}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-[8px]">
        <div className="flex items-baseline justify-between gap-[8px]">
          <h3 className="m-0 text-[14px] font-bold">Il battito · ultimi 60 giorni</h3>
          <span className="text-[12px] text-[#b5a998]">{B.length ? `${totB} tracce di lavoro` : "da collegare"}</span>
        </div>
        {B.length ? (
          <>
            <div
              role="img"
              aria-label={`${totB} tracce di lavoro in ${B.length} giorni. Tocca un giorno per vedere com'era l'ufficio.`}
              className="flex h-[72px] cursor-pointer items-end gap-[2px] border-b pb-[1px]"
              style={{ borderColor: "rgba(255,236,214,0.14)" }}
              onClick={(ev) => {
                const r = ev.currentTarget.getBoundingClientRect();
                const i = Math.max(0, Math.min(B.length - 1, Math.floor(((ev.clientX - r.left) / r.width) * B.length)));
                setViaggia(false);
                setZoom(null);
                setGiorno(i === B.length - 1 ? null : i);
              }}
            >
              {B.map((v, i) => (
                <span
                  key={i}
                  title={dp.G[i] ? `${giornoBreve(dp.G[i])}: ${v} ${v === 1 ? "traccia" : "tracce"} · tocca per vedere com'era` : undefined}
                  className="min-h-[2px] flex-1 rounded-t-[2px]"
                  style={{ height: `${Math.round((v / maxB) * 100)}%`, background: giorno === i ? "#f4c25b" : i >= B.length - 7 ? "#e9a084" : "rgba(123,149,255,0.75)", outline: giorno === i ? "2px solid rgba(244,194,91,0.5)" : undefined }}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-[8px]">
              <button type="button" onClick={viaggia ? () => setViaggia(false) : rivivi} className="uf-tasto uf-g !h-[34px]">
                {viaggia ? "❚❚ Ferma il viaggio" : "▶ Rivivi i 60 giorni in 20 secondi"}
              </button>
              <label className="flex min-w-[144px] flex-1 items-center gap-[8px] text-[12px] text-[#b5a998]">
                <span className="flex-none">Un giorno:</span>
                <input
                  type="range"
                  min={0}
                  max={B.length - 1}
                  value={giorno ?? B.length - 1}
                  onChange={(ev) => {
                    const i = Number(ev.target.value);
                    setViaggia(false);
                    setGiorno(i >= B.length - 1 ? null : i);
                  }}
                  aria-label="Macchina del tempo: scegli un giorno degli ultimi 60"
                  aria-valuetext={giorno == null ? "oggi" : dp.G[giorno] ? giornoBreve(dp.G[giorno]) : ""}
                  className="min-w-0 flex-1 accent-[#e9a084]"
                />
              </label>
            </div>
            {iMax >= 0 && dp.G[iMax] && (
              <div className="text-[12px] leading-[1.5] text-[#b5a998]">
                Il giorno più pieno: {giornoBreve(dp.G[iMax])}, con {B[iMax]} tracce. Ultimi 7 giorni: {B.slice(-7).reduce((a, b) => a + b, 0)}, contro {B.slice(-14, -7).reduce((a, b) => a + b, 0)} dei 7 prima.
                {battitoFonti ? ` Contate dal registro delle mosse (${battitoFonti.sala}), dai quaderni dei reparti (${battitoFonti.quaderni}) e dai lavori finiti della coda (${battitoFonti.lavori}).` : ""}
              </div>
            )}
          </>
        ) : (
          <div className="text-[12px] leading-[1.5] text-[#9d9282]">
            Gli esiti per giorno non arrivano ancora dalla lettura dei dati: le barre compariranno quando la porta li manda. Nessun numero è inventato.
          </div>
        )}
      </div>

      <div className="flex flex-col gap-[5px]">
        <h3 className="m-0 mb-[3px] text-[14px] font-bold">Cosa lavora davvero, fuori dalle scrivanie</h3>
        {luoghi.map((lu) => (
          <button key={lu.titolo} type="button" onClick={lu.pick} className="uf-g flex items-center gap-[10px] rounded-[10px] border-0 bg-transparent px-[8px] py-[6px] text-left text-[#f3ebe0]">
            <span aria-hidden className="h-[10px] w-[10px] flex-none rounded-full" style={{ background: lu.c }} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[13px] font-semibold">{lu.titolo}</span>
              <span className="text-[12px] leading-[1.4] text-[#b5a998]">{lu.sub}</span>
            </span>
            <span className="flex-none text-[13px] font-bold" style={{ color: lu.n !== "0" ? "#fff6ea" : "#7d7368" }}>
              {lu.n}
            </span>
          </button>
        ))}
        <div className="px-[8px] pt-[3px] text-[12px] leading-[1.5] text-[#9d9282]">Biblioteca, zona relax, bagni, piante e reception sono arredo: non si muovono e non segnalano niente.</div>
      </div>

      <div className="flex flex-col gap-[13px]">
        <h3 className="m-0 text-[14px] font-bold">Da guardare</h3>
        <CasellaLavoriTrovati
          lt={lt}
          nomeDi={nomeDi}
          esiste={(nome) => info.has(nome)}
          chiE={(nome) => info.get(nome)?.descrizione}
          stanzaDi={(nome) => info.get(nome)?.stanza}
          vaiA={vaiA}
          affida={affidaTrovato}
          rispondi={rispondiTrovato}
        />
        <RiquadroSveglia />
        {frasi.length ? (
          frasi.slice(0, 5).map((f) => (
            <div key={f.titolo} className="flex gap-[13px]">
              <span aria-hidden className="mt-[7px] h-[8px] w-[8px] flex-none rounded-full" style={{ background: f.tono === "allarme" ? "#ef6b7d" : f.tono === "agisci" ? "#e9a084" : f.tono === "attenzione" ? "#f0b04f" : "#7b95ff" }} />
              <div className="flex flex-col gap-[3px]">
                <span className="text-[14px] font-semibold">{f.titolo}</span>
                <span className="text-[13px] leading-[1.45] text-[#b5a998]">{f.dettaglio}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="m-0 text-[13px] text-[#9d9282]">{dati ? "Niente di urgente da guardare." : "Leggo l'ufficio…"}</p>
        )}
        {conti.M > 0 && (
          <button type="button" onClick={() => setFiltro("M")} className="self-start border-0 bg-transparent p-0 text-[13px] font-bold text-[#e9a084]">
            Mostra i {conti.M} mai usati sulla pianta →
          </button>
        )}
      </div>

      <div className="flex flex-col gap-[8px]">
        <h3 className="m-0 text-[14px] font-bold">Le stanze più sveglie</h3>
        {stanzeTop.map((s) => (
          <button key={String(s.r[0])} type="button" onClick={() => setZoom(s.r as unknown[])} className="uf-g -mx-[8px] flex flex-col gap-[5px] rounded-[10px] border-0 bg-transparent p-[8px] text-left text-[#f3ebe0]">
            <span className="flex w-full justify-between text-[13px]">
              <span className="font-semibold">{String(s.r[0])}</span>
              <span className="tabular-nums text-[#b5a998]">
                {s.sv} su {s.tot}
              </span>
            </span>
            <span className="block h-[6px] w-full rounded-full" style={{ background: "rgba(255,236,214,0.08)" }}>
              <span className="block h-[6px] rounded-full bg-[#7b95ff]" style={{ width: `${Math.round((s.sv / Math.max(1, s.tot)) * 100)}%` }} />
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-[8px] border-t pt-[16px]" style={{ borderColor: "rgba(255,236,214,0.08)" }}>
        {viaAD ? (
          <p className="m-0 text-[13px] text-[#6cc17a]">I compiti li fa l&apos;AD sul tuo piano Max, passando da n8n: non serve il worker.</p>
        ) : fraseWorker ? (
          <p className="m-0 text-[13px] text-[#f0b04f]">{fraseWorker}</p>
        ) : null}
        {compiti === null ? (
          <p className="m-0 text-[13px] text-[#9d9282]">Non riesco a leggere i compiti già dati: la coda non risponde.</p>
        ) : compiti === undefined ? (
          <p className="m-0 text-[13px] text-[#9d9282]">Carico i compiti già dati…</p>
        ) : compiti.length ? (
          elencoCompiti(compiti.slice(0, 8), "I compiti che hai dato", true)
        ) : (
          <p className="m-0 text-[13px] text-[#9d9282]">Non hai ancora dato compiti dall&apos;ufficio. Tocca un senior sulla pianta, o scrivi in alto cosa ti serve.</p>
        )}
      </div>
    </div>
  );

  const scheda = sel ? (
    <Scheda
      nome={sel}
      profilo={dp.P[sel] ?? null}
      lettera={statoDi(sel, o) as Lettera}
      serie={dp.H[sel] ?? []}
      giorni={dp.G}
      dove={dove}
      onCollega={scegli}
      fili={filiSel}
      onChiudi={() => {
        setSel(null);
        setTab("punto");
      }}
      compito={boxCompito({ senior: sel }, nomeDi(sel), dp.P[sel]?.re ?? [])}
      scrivania={
        <div className="flex flex-col gap-[8px]">
          <button type="button" onClick={() => preparaNellaCasella({ senior: sel }, compitoCaccia(sel))} className="uf-tasto uf-g self-start">
            {sel === "AD" ? "Fai cercare lavoro alla squadra →" : "Fagli cercare lavoro da solo →"}
          </button>
          <ScrivaniaSenior senior={sel} ora={lt.trovati?.ora ?? null} />
          <TrovatiDelSenior senior={sel} lt={lt} metti={(testo) => preparaNellaCasella({ senior: sel }, testo)} />
        </div>
      }
      elenco={elencoCompiti((compiti ?? []).filter((c) => c.chi === sel).slice(0, 5), `I compiti dati a ${nomeDi(sel)}`)}
    />
  ) : (
    <p className="m-0 text-[14px] leading-[1.55] text-[#d9cfc2]">Tocca un senior sulla pianta, o cercalo nella casella in alto: qui compare la sua scheda, con cosa sa fare e la casella per dargli un compito.</p>
  );

  const chatVista = (() => {
    const tutte = elencoChat(compiti ?? []);
    const messaggi = compiti && chatAttiva ? compiti.filter((c) => chatDelCompito(c) === chatAttiva) : [];
    // La chat aperta ha il suo titolo in testa, sempre: prima la tendina diceva «Nuova chat» sopra i messaggi di
    // un'altra chat quando quella era archiviata e nascosta (collaudo del 10/12/2026).
    const aperta = chatAttiva ? (tutte.find((c) => c.id === chatAttiva) ?? null) : null;
    const parti = aperta ? partiChat(aperta, quando, nomeDi) : null;
    const archiviataAperta = Boolean(aperta && archiviate.includes(aperta.id));
    const gruppi: GruppoMenuChat[] = menuChat ? menuDelleChat(tutte, { archiviate, attiva: chatAttiva, cerca: cercaChat, quando, nome: nomeDi }) : [];
    const cercando = cercaChat.trim() !== "";
    const apriMenu = () => {
      // Il gruppo della chat aperta si apre da solo: la sua riga evidenziata deve vedersi subito.
      const suo = aperta ? (archiviataAperta ? "archiviate" : aperta.genere) : null;
      if (suo) setGruppiChiusi((l) => l.filter((x) => x !== suo));
      setMenuChat(true);
    };
    const scegliChat = (id: string) => {
      apriChat(id);
      chiudiMenuChat();
    };
    // «Nuova chat» toglie il tasto stesso da sotto il dito: il fuoco va nella casella, dove si scrive la prima domanda.
    const nuovaChat = () => {
      chiudiMenuChat(false);
      apriChat(null);
      requestAnimationFrame(() => casellaChatRef.current?.focus());
    };
    // Le chat non sono ancora arrivate (undefined) o la coda non risponde (null): il menu e la testa lo dicono, invece
    // di «nessuna chat» o «chat appena aperta» (collaudo del 10/12/2026).
    const statoLista = compiti === undefined ? "carico" : compiti === null ? "errore" : "pronta";
    // Le frecce scorrono le voci del menu (gruppi e chat); dalla ricerca, freccia giù porta alla prima.
    const naviga = (ev: { key: string; target: EventTarget; preventDefault: () => void }) => {
      const dallaCasella = ev.target === cercaChatRef.current;
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(ev.key) || (dallaCasella && ev.key !== "ArrowDown")) return;
      const voci = Array.from(pannelloMenuChatRef.current?.querySelectorAll<HTMLElement>("[data-voce-menu]:not(:disabled)") ?? []);
      if (!voci.length) return;
      ev.preventDefault();
      const i = voci.indexOf(document.activeElement as HTMLElement);
      if (ev.key === "ArrowUp" && i <= 0) return cercaChatRef.current?.focus();
      const j = ev.key === "Home" ? 0 : ev.key === "End" ? voci.length - 1 : ev.key === "ArrowDown" ? Math.min(i + 1, voci.length - 1) : i - 1;
      voci[j]?.focus();
    };
    return (
      <section
        aria-label="Chiedi alla squadra"
        className={`flex h-full min-h-0 flex-col gap-[13px] ${chatGrande ? "mx-auto w-full max-w-[820px]" : ""}`}
        onKeyDown={(ev) => {
          // Col menu aperto Esc chiude solo il menu: la chat ingrandita, il senior scelto e la pianta restano.
          if (ev.key !== "Escape" || !menuChatRef.current) return;
          ev.stopPropagation();
          chiudiMenuChat();
        }}
      >
        <div className="flex items-start gap-[13px]">
          <p className="m-0 flex-1 text-[13px] leading-[1.5] text-[#b5a998]">Scrivi cosa ti serve: lo prende il senior che lo sa fare, e la risposta torna qui. In una chat la squadra ricorda gli ultimi scambi.</p>
          <button
            type="button"
            aria-pressed={chatGrande}
            onClick={() => setChatGrande((v) => !v)}
            title={chatGrande ? "Torna alla colonna (Esc)" : "La chat copre la pagina"}
            className="uf-tasto uf-g h-[34px] flex-none"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {chatGrande ? <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" /> : <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />}
            </svg>
            {chatGrande ? "Riduci" : "Ingrandisci"}
          </button>
        </div>
        <div className="flex items-center gap-[8px]">
          <button
            ref={tastoMenuChatRef}
            type="button"
            aria-expanded={menuChat}
            aria-controls="menu-chat-ufficio"
            aria-label={menuChat ? "Chiudi l'elenco delle chat" : "Apri l'elenco delle chat"}
            title={menuChat ? "Chiudi l'elenco delle chat (Esc)" : `Le tue chat (${tutte.length})`}
            onClick={() => (menuChat ? chiudiMenuChat() : apriMenu())}
            className="uf-tasto uf-g w-[40px] flex-none justify-center !p-0"
            style={menuChat ? { background: "rgba(233,160,132,0.16)", borderColor: "rgba(233,160,132,0.45)" } : undefined}
          >
            {menuChat ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
          <div className="min-w-0 flex-1 leading-[1.3]">
            {/* Due righe per il titolo: sul telefono, su una sola, se ne leggevano 15 lettere su 56 (collaudo del 10/12). */}
            <div className="line-clamp-2 text-[14px] font-semibold text-[#f3ebe0] [overflow-wrap:anywhere]" title={parti?.titolo}>
              {parti ? parti.titolo : !chatAttiva ? "Nuova chat" : statoLista === "pronta" ? "Chat appena aperta" : "Chat aperta"}
            </div>
            <div className="truncate text-[12px] text-[#9d9282]">
              {parti
                ? `${parti.dettaglio}${archiviataAperta ? " · archiviata" : ""}`
                : !chatAttiva
                  ? "scrivi la prima domanda qui sotto"
                  : statoLista === "carico"
                    ? "carico le chat…"
                    : statoLista === "errore"
                      ? "la coda delle chat non risponde: riprovo da sola"
                      : "entra nell'elenco appena arriva il primo scambio"}
            </div>
          </div>
          {aperta && (
            <button
              type="button"
              onClick={() => archivia(aperta.id, !archiviataAperta)}
              aria-label={archiviataAperta ? "Riporta questa chat tra le chat" : "Archivia questa chat"}
              title={archiviataAperta ? "Riporta tra le chat" : "Archivia questa chat: resta tra le archiviate, non si cancella"}
              className="uf-tasto uf-g w-[40px] flex-none justify-center !p-0 text-[#b5a998]"
            >
              {archiviataAperta ? <ArchiveRestore size={16} aria-hidden /> : <Archive size={16} aria-hidden />}
            </button>
          )}
          {/* Già in una chat nuova il tasto non farebbe niente: compare quando c'è una chat da lasciare. Solo il segno +,
              per lasciare spazio al titolo; la scritta intera sta anche in cima al menu. */}
          {chatAttiva !== null && (
            <button type="button" onClick={nuovaChat} aria-label="Nuova chat" title="Nuova chat" className="uf-tasto uf-g w-[40px] flex-none justify-center !p-0">
              <Plus size={18} aria-hidden />
            </button>
          )}
        </div>
        <div className={`relative flex min-h-0 flex-1 flex-col ${menuChat ? "uf-menu-chat" : ""}`}>
          {/* Sotto il menu la conversazione resta com'era, solo nascosta: chiudendolo si ritrova lo stesso punto. */}
          <div className={`flex min-h-0 flex-1 flex-col gap-[13px] ${menuChat ? "invisible" : ""}`}>
            {messaggi.length > 0 && (
              // In ordine di tempo, dal più vecchio: l'ultimo scambio sta in fondo e la lista si ferma al suo inizio.
              <ol ref={listaChatRef} onScroll={(ev) => segnaLettura(ev.currentTarget)} aria-live="polite" className="uf-chat-lista uf-scroll relative m-0 flex list-none flex-col gap-[21px] overflow-y-auto overscroll-contain p-0 pr-[5px]">
                {messaggi
                  .slice(0, 40)
                  .reverse()
                  .map((c, i, tutti) => {
                    const st = esitoDi(c);
                    return (
                      <li key={c.id} data-id={c.id} data-ultimo={i === tutti.length - 1 ? "" : undefined} className="uf-bolla flex flex-col gap-[8px]">
                        <div className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-[16px_16px_4px_16px] bg-[#5b3326] px-[13px] py-[10px]">{c.testo}</div>
                        <div className="w-full max-w-[96%] rounded-[16px_16px_16px_4px] px-[16px] py-[13px]" style={{ background: "rgba(255,236,214,0.07)" }}>
                          <div className="mb-[8px] flex flex-wrap items-center gap-x-[8px] text-[12px]">
                            <span className="font-bold">{c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)}</span>
                            <span style={{ color: st.colore }}>· {st.parola}</span>
                            <span className="text-[#9d9282]">{quando(c.creato)}</span>
                            {tastoFerma(c, ({ errore, testo }) => {
                              if (errore) return setInvioChat({ stato: "errore", messaggio: errore });
                              // Il testo fermato torna nella casella, se è vuota: di solito si ferma per correggerlo e rimandarlo.
                              // La casella si guarda com'è ADESSO (chatOra), non com'era quando il tasto è stato disegnato.
                              const torna = Boolean(testo) && !chatOra.current.trim();
                              if (torna) setChat((v) => (v.trim() ? v : testo));
                              setInvioChat({
                                stato: "ok",
                                messaggio: `Fermato: la risposta di ${c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)} non arriverà qui.${torna ? " Il testo è tornato nella casella: correggilo e rimandalo." : ""}`,
                              });
                            })}
                          </div>
                          {c.stato === "errore" ? (
                            <>
                              <div className="break-words text-[#f3c3ca]">{anteprima(c, 400)}</div>
                              <button type="button" onClick={() => apriLettore(c.id)} className="mt-[5px] border-0 bg-transparent p-0 text-[12px] font-bold text-[#e9a084]">
                                Apri nel lettore →
                              </button>
                            </>
                          ) : (
                            <div className="text-[#e6dccf]">
                              <RispostaChat testo={c.risposta || c.esito || (c.stato === "in_attesa" ? "In coda: non l'ha ancora preso…" : "Ci sta lavorando…")} />
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
              </ol>
            )}
            {chatAttiva && messaggi.length >= CHAT_LUNGA && (
              <p className="m-0 text-[13px] text-[#f0b04f]">Questa chat è lunga: ogni messaggio si porta dietro gli ultimi scambi e consuma di più. Per un argomento nuovo apri una chat nuova.</p>
            )}
            <form
              className="flex flex-col gap-[8px]"
              onSubmit={(ev) => {
                ev.preventDefault();
                chiedi();
              }}
            >
              <textarea
                ref={casellaChatRef}
                aria-label="La tua richiesta alla squadra"
                value={chat}
                maxLength={MAX_TESTO}
                rows={3}
                placeholder="Chiedi alla squadra: lo prende chi lo sa fare"
                className="uf-campo resize-y"
                onChange={(ev) => {
                  setChat(ev.target.value);
                  if (invioChat.stato !== "invio") setInvioChat({ stato: "fermo" });
                }}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) {
                    ev.preventDefault();
                    chiedi();
                  }
                  if (ev.key === "Escape") {
                    ev.stopPropagation(); // chi scrive non perde il senior scelto né la pianta
                    setChatGrande(false); // ma la chat ingrandita si chiude, come dice il suo tasto (collaudo del 10/12)
                  }
                }}
              />
              {sceltaChat && (
                <div className="text-[12px] text-[#b5a998]">
                  Se ne occupa <strong className="text-[#f3ebe0]">{nomeDi(sceltaChat.nome)}</strong>
                  {info.get(sceltaChat.nome)?.stanza ? ` (${info.get(sceltaChat.nome)?.stanza})` : ""}: «{sceltaChat.perche}»
                  {(sceltaChat.altri.length > 0 || sceltaChat.nome !== "AD") && (
                    <span className="ml-[5px]">
                      Oppure:
                      {[...sceltaChat.altri.map((a) => a.nome), ...(sceltaChat.nome !== "AD" ? ["AD"] : [])].map((n) => (
                        <button key={n} type="button" className="ml-[5px] border-0 bg-transparent p-0 text-[#e9a084] underline" onClick={() => setSceltoChat(n)}>
                          {nomeDi(n)}
                        </button>
                      ))}
                    </span>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-[8px]">
                <button type="submit" disabled={!sceltaChat || invioChat.stato === "invio"} className="uf-bott uf-p">
                  {invioChat.stato === "invio" ? "Lo mando…" : "Manda"}
                </button>
                <Microfono
                  per="la richiesta alla squadra"
                  valore={chat}
                  onCambia={(t) => {
                    setChat(t);
                    if (invioChat.stato !== "invio") setInvioChat({ stato: "fermo" });
                  }}
                  onErrore={avvisa}
                />
                {invioChat.messaggio && (
                  <span role="status" className={invioChat.stato === "errore" ? "text-[13px] text-[#ef6b7d]" : "text-[13px] text-[#6cc17a]"}>
                    {invioChat.messaggio}
                  </span>
                )}
              </div>
            </form>
          </div>
          {menuChat && (
            <nav
              id="menu-chat-ufficio"
              ref={pannelloMenuChatRef}
              aria-label="Le tue chat"
              tabIndex={-1}
              onKeyDown={naviga}
              className="absolute inset-0 z-[5] flex flex-col gap-[8px] rounded-[16px] p-[8px] outline-none"
              style={{ background: "#2b231e", border: "1px solid rgba(255,236,214,0.1)", boxShadow: "0 13px 34px rgba(0,0,0,0.45)" }}
            >
              <div className="relative flex-none">
                <Search size={15} aria-hidden className="pointer-events-none absolute left-[12px] top-1/2 -translate-y-1/2 text-[#9d9282]" />
                <input
                  ref={cercaChatRef}
                  type="search"
                  value={cercaChat}
                  onChange={(ev) => setCercaChat(ev.target.value)}
                  placeholder="Cerca tra le chat"
                  aria-label="Cerca tra le chat"
                  className="uf-campo !py-[8px] !pl-[34px] !pr-[40px]"
                />
                {cercando && (
                  <button
                    type="button"
                    onClick={() => {
                      setCercaChat("");
                      cercaChatRef.current?.focus();
                    }}
                    aria-label="Svuota la ricerca"
                    title="Svuota la ricerca"
                    className="uf-g absolute right-[4px] top-1/2 inline-flex h-[32px] w-[32px] -translate-y-1/2 items-center justify-center rounded-[9px] border-0 bg-transparent text-[#b5a998]"
                  >
                    <X size={15} aria-hidden />
                  </button>
                )}
              </div>
              <div className="uf-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pr-[3px]">
                {chatAttiva !== null && !cercando && (
                  <button
                    data-voce-menu=""
                    type="button"
                    onClick={nuovaChat}
                    className="uf-it mb-[8px] flex w-full items-center gap-[8px] rounded-[12px] border-0 bg-transparent px-[13px] py-[10px] text-left text-[14px] font-semibold text-[#e9a084]"
                  >
                    <Plus size={16} aria-hidden />
                    Nuova chat
                  </button>
                )}
                {statoLista !== "pronta" && (
                  <p role="status" className="m-0 px-[8px] py-[8px] text-[13px] text-[#9d9282]">
                    {statoLista === "carico" ? "Carico le chat…" : "La coda delle chat non risponde: riprovo da sola fra poco. Le chat non sono sparite."}
                  </p>
                )}
                {statoLista === "pronta" && gruppi.length === 0 ? (
                  <p className="m-0 px-[8px] py-[13px] text-[13px] text-[#9d9282]">
                    {cercando ? `Nessuna chat con «${cercaChat.trim()}».` : "Ancora nessuna chat: chiudi il menu e scrivi la prima domanda."}
                  </p>
                ) : (
                  gruppi.map((g) => {
                    const gruppoAperto = cercando || !gruppiChiusi.includes(g.chiave);
                    return (
                      <div key={g.chiave} role="group" aria-label={g.nome} className="mb-[8px]">
                        <button
                          data-voce-menu=""
                          type="button"
                          aria-expanded={gruppoAperto}
                          disabled={cercando}
                          onClick={() => setGruppiChiusi((l) => (l.includes(g.chiave) ? l.filter((x) => x !== g.chiave) : [...l, g.chiave]))}
                          className="uf-it flex w-full items-center gap-[6px] rounded-[10px] border-0 bg-transparent px-[8px] py-[6px] text-left text-[13px] font-semibold text-[#d9cfc2]"
                        >
                          <ChevronRight size={14} aria-hidden className="flex-none text-[#9d9282]" style={{ transform: gruppoAperto ? "rotate(90deg)" : undefined, transition: "transform .15s" }} />
                          <span>{g.nome}</span>
                          <span className="font-normal text-[#9d9282]">{g.righe.length}</span>
                        </button>
                        {gruppoAperto && (
                          <ul className="m-0 flex list-none flex-col gap-[2px] p-0">
                            {g.righe.map((r) => (
                              <li key={r.id} className="uf-riga-chat relative" data-attiva={r.attiva ? "" : undefined}>
                                <button
                                  data-voce-menu=""
                                  type="button"
                                  aria-current={r.attiva ? "true" : undefined}
                                  onClick={() => scegliChat(r.id)}
                                  className="uf-it flex w-full flex-col items-start gap-[3px] rounded-[12px] border-0 bg-transparent py-[8px] pl-[13px] pr-[46px] text-left"
                                  style={r.attiva ? { background: "rgba(233,160,132,0.14)", boxShadow: "inset 3px 0 0 #e9a084" } : undefined}
                                >
                                  <span className="line-clamp-2 w-full text-[14px] leading-[1.35] text-[#f3ebe0] [overflow-wrap:anywhere]">{r.titolo}</span>
                                  <span className="flex w-full flex-wrap items-center gap-x-[6px] gap-y-[2px] text-[12px] text-[#9d9282] [overflow-wrap:anywhere]">
                                    {r.senzaRisposta && (
                                      <span className="rounded-[6px] px-[6px] py-[1px] text-[11px] font-semibold text-[#f0b04f]" style={{ background: "rgba(240,176,79,0.13)" }}>
                                        senza risposta
                                      </span>
                                    )}
                                    <span>{r.dettaglio}</span>
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    archivia(r.id, !r.archiviata);
                                    pannelloMenuChatRef.current?.focus();
                                  }}
                                  aria-label={r.archiviata ? `Riporta tra le chat: ${r.titolo}` : `Archivia: ${r.titolo}`}
                                  title={r.archiviata ? "Riporta tra le chat" : "Archivia: resta tra le archiviate, non si cancella"}
                                  className="uf-archivia uf-g absolute right-[6px] top-[6px] inline-flex h-[32px] w-[32px] items-center justify-center rounded-[10px] border-0 bg-transparent text-[#b5a998]"
                                >
                                  {r.archiviata ? <ArchiveRestore size={16} aria-hidden /> : <Archive size={16} aria-hidden />}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </nav>
          )}
        </div>
      </section>
    );
  })();

  // ── la posta: tutte le risposte, dalla più nuova ──────────────────────────────────────────────
  const elencoPosta = filtroPosta === "nuove" ? nuove : filtroPosta === "tocca" ? toccaATe : risposte;
  const postaVista = (
    <section aria-label="Le risposte della squadra" className="flex flex-col gap-[13px]">
      <div className="flex flex-wrap items-center gap-[5px]">
        {(
          [
            // Con la coda non letta niente numeri: «0» direbbe «letta e vuota» (collaudo del 9/12).
            ["tutte", compiti == null ? "Tutte" : `Tutte · ${risposte.length}`],
            ["nuove", compiti == null ? "Da leggere" : `Da leggere · ${nuove.length}`],
            ["tocca", compiti == null ? "Chiedono a te" : `Chiedono a te · ${toccaATe.length}`],
          ] as const
        ).map(([k, etichetta]) => (
          <button key={k} type="button" aria-pressed={filtroPosta === k} onClick={() => setFiltroPosta(k)} className="uf-g h-[32px] rounded-full border px-[13px] text-[12px] font-semibold" style={{ borderColor: "rgba(255,236,214,0.12)", background: filtroPosta === k ? "#f3ebe0" : "transparent", color: filtroPosta === k ? "#1a1410" : "#e6dccf" }}>
            {etichetta}
          </button>
        ))}
        {nuove.length > 0 && (
          <button type="button" onClick={() => segnaLette(nuove.map((c) => c.id))} className="ml-auto border-0 bg-transparent p-0 text-[12px] text-[#b5a998] underline">
            Segna tutte come lette
          </button>
        )}
      </div>
      {inViaggioLista.length > 0 && (
        <div className="flex flex-col gap-[5px] rounded-[13px] px-[13px] py-[10px]" style={{ background: "rgba(60,192,176,0.08)", border: "1px solid rgba(60,192,176,0.25)" }}>
          <div className="text-[12px] font-bold text-[#3cc0b0]">In viaggio adesso · la pagina controlla ogni 13 secondi</div>
          {inViaggioLista.slice(0, 5).map((c) => (
            <button key={c.id} type="button" onClick={() => apriLettore(c.id)} className="uf-g flex items-center gap-[8px] rounded-[8px] border-0 bg-transparent px-0 py-[2px] text-left text-[13px] text-[#e6dccf]">
              <span aria-hidden className="h-[8px] w-[8px] flex-none rounded-full" style={{ background: c.stato === "in_corso" ? "#3cc0b0" : "#f0b04f" }} />
              <strong className="flex-none">{c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)}</strong>
              <span className="min-w-0 flex-1 truncate text-[#b5a998]">{c.testo}</span>
              <span className="flex-none text-[12px] tabular-nums text-[#9d9282]">{quando(c.creato)}</span>
            </button>
          ))}
        </div>
      )}
      {compiti === null ? (
        <p className="m-0 text-[13px] text-[#9d9282]">Non riesco a leggere le risposte: la coda non risponde.</p>
      ) : compiti === undefined ? (
        <p className="m-0 text-[13px] text-[#9d9282]">Carico le risposte…</p>
      ) : elencoPosta.length === 0 ? (
        <p className="m-0 text-[13px] leading-[1.5] text-[#9d9282]">
          {filtroPosta === "nuove" ? "Niente di nuovo da leggere: le hai aperte tutte." : filtroPosta === "tocca" ? "Nessuna risposta ti chiede qualcosa." : "Ancora nessuna risposta. Dai un compito a un senior: la sua risposta arriva qui."}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-[3px] p-0">
          {elencoPosta.slice(0, 55).map((c) => {
            const st = esitoDi(c);
            const nuova = nuoveIds.has(c.id);
            const col = c.squadra ? "#b5a998" : COL[statoDi(c.chi, o)] ?? "#b5a998";
            const tempo = durata(c.creato, c.aggiornato);
            return (
              <li key={c.id}>
                <button type="button" onClick={() => apriLettore(c.id)} className="uf-g flex w-full gap-[10px] rounded-[13px] border-0 px-[10px] py-[10px] text-left text-[#f3ebe0]" style={{ background: nuova ? "rgba(233,160,132,0.09)" : "transparent" }}>
                  <span className="relative mt-[2px] inline-flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full text-[13px] font-extrabold text-[#1a1410]" style={{ background: col }}>
                    {(c.squadra ? c.chi : nomeDi(c.chi)).charAt(0).toUpperCase()}
                    {nuova && <span aria-label="nuova" className="absolute -right-[2px] -top-[2px] h-[10px] w-[10px] rounded-full border-2 border-[#221c18] bg-[#ef6b7d]" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                    <span className="flex min-w-0 items-center gap-[8px] text-[13px]">
                      <strong className={`truncate ${nuova ? "text-[#fff6ea]" : ""}`}>{c.squadra ? `squadra ${c.chi}` : nomeDi(c.chi)}</strong>
                      <span className="flex-none text-[11px] font-bold" style={{ color: st.colore }}>
                        {st.parola}
                      </span>
                      <span className="ml-auto flex-none text-[11px] tabular-nums text-[#9d9282]">{quando(c.aggiornato)}</span>
                    </span>
                    <span className="truncate text-[12px] text-[#9d9282]">{c.testo}</span>
                    <span className="line-clamp-2 text-[13px] leading-[1.45]" style={{ color: st.tono === "tocca" ? "#f4c25b" : st.tono === "errore" ? "#f3c3ca" : "#d9cfc2" }}>
                      {anteprima(c, 200)}
                    </span>
                    {tempo && <span className="text-[11px] text-[#7d7368]">{c.stato === "errore" ? `si è fermato ${tempo.replace(/^in /, "dopo ")}` : `ha risposto ${tempo}`}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
  const compitoLettore = lettore ? (compiti ?? []).find((c) => c.id === lettore) ?? null : null;
  const listaLettore = compitoLettore && haRisposta(compitoLettore) ? (elencoPosta.some((c) => c.id === compitoLettore.id) ? elencoPosta : risposte) : compitoLettore ? [compitoLettore] : [];

  // ── la pagina ─────────────────────────────────────────────────────────────────────────────────
  const tasti: [id: "punto" | "posta" | "scheda" | "chat", label: string][] = [
    ["punto", "Il punto"],
    ["posta", "Risposte"],
    ["scheda", "Scheda"],
    ["chat", "Chat"],
  ];
  const provaVisibile = inProva || Object.keys(prova).length > 0 || Object.keys(extra).length > 0 || wkProva !== null;
  return (
    <div
      className="uf-root flex h-[100dvh] min-h-[610px] flex-col gap-[13px] px-[13px] py-[13px] sm:px-[21px]"
      style={{ background: SFONDO[cielo], boxSizing: "border-box" }}
    >
      <style>{CSS}</style>
      <header className="relative z-[5] flex min-h-[52px] flex-wrap items-center gap-[13px]">
        <Link href="/" aria-label="Torna al Pannello" className="uf-g inline-flex h-[40px] w-[40px] items-center justify-center rounded-[12px]" style={{ color: "#f3ebe0", background: "rgba(255,236,214,0.04)", border: "1px solid rgba(255,236,214,0.08)" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </Link>
        <div className="flex flex-col gap-[1px]">
          <h1 className="m-0 text-[21px] font-extrabold leading-[1.1] tracking-tight">L&apos;ufficio della squadra</h1>
          <div className="flex items-center gap-[8px] text-[12px] text-[#b5a998]" aria-live="polite">
            <span aria-hidden className="h-[7px] w-[7px] rounded-full" style={{ background: errore ? "#ef6b7d" : dati ? "#6cc17a" : "#f0b04f", boxShadow: `0 0 0 3px ${errore ? "rgba(239,107,125,0.18)" : "rgba(108,193,122,0.18)"}` }} />
            {errore
              ? `Non leggo i dati: ${errore}`
              : dati
                ? `dal vivo · dati delle ${oraDati} · ${cielo === "notte" ? "a Piacenza è notte" : cielo === "tramonto" ? "a Piacenza è il tramonto" : "a Piacenza è giorno"}${tempo ? `, ${tempo.gradi != null ? `${tempo.gradi}° e ` : ""}${tempo.parola}` : ""}`
                : "leggo i dati…"}
            {fontiSpente.length > 0 && !errore && <span className="text-[#f0b04f]"> · non leggo: {fontiSpente.join(", ")}</span>}
          </div>
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] justify-center">
          <div className="relative w-full max-w-[610px]">
            <label className="flex h-[46px] items-center gap-[10px] rounded-[16px] pl-[16px] pr-[8px]" style={{ background: "rgba(255,236,214,0.06)", border: `1px solid ${cmdOpen ? "rgba(233,160,132,0.55)" : "rgba(255,236,214,0.1)"}`, boxShadow: "0 8px 34px rgba(0,0,0,0.25)" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b5a998" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                ref={inputCmd}
                type="search"
                value={query}
                onChange={(ev) => {
                  setQuery(ev.target.value);
                  setCmdOpen(true);
                  setCmdIdx(0);
                  setFiltro(null);
                }}
                onFocus={() => setCmdOpen(true)}
                onBlur={() => setTimeout(() => setCmdOpen(false), 111)}
                onKeyDown={(ev) => {
                  const vv = vociCmd();
                  if (ev.key === "ArrowDown") {
                    ev.preventDefault();
                    setCmdIdx((i) => Math.min(vv.length - 1, i + 1));
                  } else if (ev.key === "ArrowUp") {
                    ev.preventDefault();
                    setCmdIdx((i) => Math.max(0, i - 1));
                  } else if (ev.key === "Enter" && vv[cmdIdx]) {
                    ev.preventDefault();
                    vv[cmdIdx].fai();
                    setCmdOpen(false);
                  } else if (ev.key === "Escape") {
                    ev.stopPropagation();
                    setCmdOpen(false);
                    setQuery("");
                  }
                }}
                placeholder="Cerca, chiedi o affida — es. «dai a seo: le parole per il fornaio»"
                aria-label="Cerca chi lo sa fare, apri una stanza o affida un compito"
                aria-expanded={cmdOpen && voci.length > 0}
                aria-controls="uf-voci"
                role="combobox"
                className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-[#f3ebe0] outline-none"
              />
              {!query && !cmdOpen && (
                <kbd className="hidden flex-none rounded-[5px] border px-[6px] py-[1px] font-sans text-[11px] text-[#9d9282] min-[900px]:inline-block" style={{ borderColor: "rgba(255,236,214,0.15)" }} title="Premi / (oppure Ctrl+K) per scrivere qui">
                  /
                </kbd>
              )}
              <Microfono
                per="la ricerca"
                valore={query}
                piccolo
                onCambia={(t) => {
                  setQuery(t);
                  setCmdOpen(true);
                  setCmdIdx(0);
                  inputCmd.current?.focus();
                }}
                onErrore={avvisa}
              />
            </label>
            {cmdOpen && voci.length > 0 && (
              <div id="uf-voci" role="listbox" className="absolute left-0 right-0 top-[52px] z-[9] flex flex-col gap-[2px] rounded-[16px] p-[8px]" style={{ background: "rgba(30,25,21,0.97)", border: "1px solid rgba(255,236,214,0.1)", boxShadow: "0 21px 55px rgba(0,0,0,0.5)" }}>
                {voci.map((v, i) => (
                  <div key={v.titolo + i}>
                    {v.testa && <div className="px-[10px] pb-[3px] pt-[8px] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#9d9282]">{v.testa}</div>}
                    <button
                      type="button"
                      role="option"
                      aria-selected={i === cmdIdx}
                      onMouseDown={(ev) => {
                        ev.preventDefault();
                        v.fai();
                        setCmdOpen(false);
                      }}
                      className="uf-it flex w-full items-center gap-[10px] rounded-[10px] border-0 px-[10px] py-[8px] text-left text-[#f3ebe0]"
                      style={{ background: i === cmdIdx ? "rgba(255,236,214,0.08)" : "transparent" }}
                    >
                      <span className="inline-flex h-[28px] w-[28px] flex-none items-center justify-center rounded-[8px] text-[13px] font-extrabold text-[#1a1410]" style={{ background: v.c }}>
                        {v.ic}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[14px] font-semibold">{v.titolo}</span>
                        <span className="truncate text-[12px] text-[#b5a998]">{v.sub}</span>
                      </span>
                      <span className="ml-auto flex-none text-[11px] text-[#9d9282]">{v.tag}</span>
                    </button>
                  </div>
                ))}
                <div className="mt-[5px] flex gap-[13px] border-t px-[10px] pb-[3px] pt-[8px] text-[11px] text-[#9d9282]" style={{ borderColor: "rgba(255,236,214,0.06)" }}>
                  <span>↑↓ scegli</span>
                  <span>Invio apri</span>
                  <span>«nome: compito» per affidare</span>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-[8px]">
          <button
            type="button"
            onClick={cambiaAvvisi}
            aria-pressed={avvisi}
            title={avvisi ? "Avvisi accesi: due note e una notifica quando arriva una risposta" : "Accendi gli avvisi: due note e una notifica quando arriva una risposta"}
            className="uf-tasto uf-g"
            style={avvisi ? { color: "#f4c25b", background: "rgba(240,176,79,0.18)" } : undefined}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              {!avvisi && <path d="M3 3l18 18" />}
            </svg>
            Avvisi
          </button>
          <div className="relative">
            <button type="button" onClick={() => setProvaAperta((v) => !v)} aria-expanded={provaAperta} aria-haspopup="menu" className="uf-tasto uf-g">
              Prova ▾
            </button>
            {provaAperta && (
              <div role="menu" className="absolute right-0 top-[46px] z-[9] flex w-[320px] max-w-[85vw] flex-col gap-[2px] rounded-[16px] p-[8px]" style={{ background: "rgba(30,25,21,0.97)", border: "1px solid rgba(255,236,214,0.1)", boxShadow: "0 21px 55px rgba(0,0,0,0.5)" }}>
                <div className="px-[10px] pb-[8px] pt-[5px] text-[12px] leading-[1.45] text-[#9d9282]">Simula una scena per vedere come si muove l&apos;ufficio. Niente di quello che fai qui è vero o parte davvero.</div>
                {PROVE.map(([k, titolo, sub]) => (
                  <button key={k} type="button" role="menuitem" onClick={() => faiProva(k)} className="uf-it flex w-full flex-col gap-[2px] rounded-[10px] border-0 bg-transparent px-[10px] py-[8px] text-left text-[#f3ebe0]">
                    <span className="text-[14px] font-semibold">{titolo}</span>
                    <span className="text-[12px] text-[#b5a998]">{sub}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" onClick={() => setHeat((h) => !h)} aria-pressed={heat} className="uf-tasto uf-g" style={heat ? { color: "#f4c25b", background: "rgba(240,176,79,0.18)" } : undefined}>
            Dove si lavora
          </button>
          <button type="button" onClick={() => setCieloScelto(cielo === "notte" ? "giorno" : "notte")} aria-label="Giorno o notte" className="uf-tasto uf-g">
            {cieloScelto ? (cieloScelto === "notte" ? "Notte" : "Giorno") : "Luce vera"}
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-row gap-[13px] max-[899px]:flex-col">
        <section aria-label="La pianta" className="uf-sez flex min-h-0 min-w-0 flex-col gap-[13px]" style={{ flex: "61.8 1 610px" }}>
          {sede && (
            // Solo sul telefono: gli uffici per nome, da toccare. Sulla pianta intera le targhe sono piccole.
            <nav aria-label="Gli uffici" className="min-[900px]:hidden">
              <div ref={strisciaRef} className="uf-striscia -mx-[13px] flex gap-[8px] overflow-x-auto px-[13px] pb-[3px]">
                <button
                  type="button"
                  aria-pressed={!zoom}
                  onClick={() => {
                    setZoom(null);
                    piantaRef.current?.rimetti();
                  }}
                  className="uf-tasto uf-g h-[44px] flex-none whitespace-nowrap"
                >
                  Tutta la pianta
                </button>
                {stanzeStriscia.map((x) => {
                  const attivo = !!zoom && zoom[0] === x.r[0];
                  return (
                    <button
                      key={String(x.r[0])}
                      type="button"
                      aria-pressed={attivo}
                      onClick={() => {
                        setZoom(x.r);
                        piantaRef.current?.rimetti();
                        suggerimentoVisto();
                      }}
                      className="uf-tasto uf-g h-[44px] flex-none whitespace-nowrap"
                    >
                      <span aria-hidden className="h-[8px] w-[8px] flex-none rounded-full" style={{ background: x.lum }} />
                      {x.nome}
                      {x.conto && <span className="uf-conto font-medium tabular-nums text-[#b5a998]">{x.conto}</span>}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
          <div ref={stageRef} className="uf-stage relative min-h-[377px] flex-1 overflow-hidden rounded-[21px]" style={{ background: "#1a1511", border: `1px solid ${statiTempo ? "rgba(244,194,91,0.4)" : "rgba(255,236,214,0.07)"}`, boxShadow: "inset 0 0 89px rgba(0,0,0,0.45)" }}>
            {sede ? (
              <Pianta
                ref={piantaRef}
                sede={sede}
                opzioni={opzioni}
                versione={dp.ora ?? ""}
                fermo={fermo}
                etichetta={etichetta}
                onSenior={scegli}
                onStanza={(r) => {
                  setZoom(r);
                  if (r) suggerimentoVisto();
                }}
                onMossa={suggerimentoVisto}
                onCopre={setCopre}
                onPosta={() => {
                  setTab("posta");
                  setFiltroPosta(nuove.length ? "nuove" : "tutte");
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[13px] text-[#9d9282]">Disegno la pianta…</div>
            )}
            {!statiTempo && <VeloMeteo tempo={tempo} fermo={fermo} />}
            {statiTempo && <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[21px]" style={{ background: "rgba(120,84,40,0.16)", mixBlendMode: "multiply", boxShadow: "inset 0 0 144px rgba(60,40,20,0.55)" }} />}
            {statiTempo && giorno != null && (
              <div role="status" className="absolute left-1/2 top-[13px] z-[3] flex w-max max-w-[calc(100%-26px)] -translate-x-1/2 items-center gap-[8px] rounded-[16px] px-[13px] py-[8px] text-[13px]" style={{ background: "rgba(36,29,24,0.93)", border: "1px solid rgba(244,194,91,0.45)", boxShadow: "0 13px 34px rgba(0,0,0,0.45)" }}>
                <button type="button" aria-label="Il giorno prima" disabled={giorno <= 0} onClick={() => (setViaggia(false), setGiorno(Math.max(0, giorno - 1)))} className="h-[32px] w-[32px] flex-none rounded-[8px] border-0 bg-transparent text-[18px] text-[#f3ebe0] disabled:opacity-30">
                  ‹
                </button>
                <span className="flex min-w-0 flex-col leading-tight">
                  <strong className="text-[15px] text-[#f4c25b]">Com&apos;era {dp.G[giorno] ? giornoBreve(dp.G[giorno]) : ""}</strong>
                  <span className="text-[12px] text-[#e6dccf]">
                    ha lavorato {quantiTempo.C} · sveglio {quantiTempo.S} · dormiva {quantiTempo.D}
                  </span>
                  <span className="text-[11px] text-[#9d9282]">ricostruito dalle tracce: prima dei 60 giorni non si sa</span>
                </span>
                <button type="button" aria-label="Il giorno dopo" onClick={() => (setViaggia(false), giorno + 1 >= dp.G.length - 1 ? tornaAOggi() : setGiorno(giorno + 1))} className="h-[32px] w-[32px] flex-none rounded-[8px] border-0 bg-transparent text-[18px] text-[#f3ebe0]">
                  ›
                </button>
                <button type="button" onClick={tornaAOggi} className="uf-bott uf-p !h-[32px] flex-none !px-[13px] !text-[12px]">
                  Torna a oggi
                </button>
              </div>
            )}
            {zoom && (
              <button type="button" onClick={() => setZoom(null)} className="uf-tasto uf-g absolute left-[13px] top-[13px]" style={{ background: "rgba(30,25,21,0.85)", backdropFilter: "blur(13px)" }}>
                ← Tutta la pianta <span className="font-medium text-[#b5a998]">· {zoom[1] === "x" ? `${String(zoom[0])} · ${MACCHINA_TESTO[stM]}` : String(zoom[0])}</span>
              </button>
            )}
            {filtro && (
              <button type="button" data-tasto-filtro="" onClick={() => setFiltro(null)} className="uf-tasto uf-g absolute right-[13px] top-[13px]" style={{ background: "rgba(30,25,21,0.85)" }}>
                Vedi solo: <strong>{NOME_ST[filtro].toLowerCase()} ({conti[filtro]})</strong> ✕
              </button>
            )}
            {provaVisibile && (
              <div role="status" className="absolute bottom-[55px] right-[13px] rounded-[12px] px-[13px] py-[8px] text-[12px] font-bold text-[#1a1410]" style={{ background: "#f4c25b" }}>
                Prova · niente di vero
              </div>
            )}
            {/* La legenda («Sveglio, Al lavoro, Aspetta te…») è stata tolta dalla pianta, sul computer e sul telefono:
                Nicola, 10/12/2026. I colori li spiega già «Il punto» nella colonna accanto. */}
            {suggerimento && sede && !zoom && (
              <div role="note" className="pointer-events-none absolute bottom-[13px] left-1/2 w-max max-w-[calc(100%-26px)] -translate-x-1/2 rounded-[12px] px-[13px] py-[8px] text-center text-[13px] font-semibold leading-[1.45] text-[#1a1410] min-[900px]:hidden" style={{ background: "#f3ebe0", boxShadow: "0 8px 21px rgba(0,0,0,0.35)" }}>
                {copre ? "Trascina di lato · due dita per ingrandire · tocca un ufficio" : "Due dita per ingrandire · tocca un ufficio"}
              </div>
            )}
            {avviso && (
              <div role="status" className="absolute left-1/2 top-[13px] max-w-[520px] -translate-x-1/2 rounded-[13px] px-[16px] py-[10px] text-[13px] leading-[1.45] text-[#1a1410]" style={{ background: "#f4c25b", boxShadow: "0 13px 34px rgba(0,0,0,0.4)" }}>
                {avviso}
              </div>
            )}
          </div>
          {zoom && chiCe.length > 0 && (
            // Solo sul telefono: chi lavora nell'ufficio aperto, con nomi interi e pulsanti grandi per il dito.
            <div className="flex flex-col gap-[8px] min-[900px]:hidden">
              <h2 className="m-0 text-[16px] font-bold text-[#f3ebe0]">
                {zoom[1] === "n" ? "Aspettano davanti alla tua porta" : `Chi c'è in ${zoom[1] === "v" ? "Archivio" : String(zoom[0])}`}
              </h2>
              <div className="grid grid-cols-2 gap-[8px]">
                {chiCe.map((nm) => {
                  const st = statoDi(nm, o) as Lettera;
                  return (
                    <button
                      key={nm}
                      type="button"
                      onClick={() => scegli(nm)}
                      aria-pressed={sel === nm}
                      className="uf-g flex min-h-[55px] min-w-0 items-center gap-[8px] rounded-[13px] px-[13px] py-[8px] text-left text-[#f3ebe0]"
                      style={{ background: sel === nm ? "rgba(255,236,214,0.12)" : "rgba(255,236,214,0.04)", border: "1px solid rgba(255,236,214,0.1)" }}
                    >
                      <span aria-hidden className="h-[10px] w-[10px] flex-none rounded-full" style={{ background: COL[st] }} />
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[16px] font-semibold leading-[1.3]" style={{ overflowWrap: "break-word" }}>
                          {nm}
                        </span>
                        <span className="text-[12px] text-[#b5a998]">{NOME_ST[st]}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="uf-dock flex flex-none items-center gap-[8px] rounded-[21px] px-[13px] py-[10px]" style={{ background: "rgba(34,28,24,0.82)", border: "1px solid rgba(255,236,214,0.07)" }}>
            <button type="button" onClick={() => vaiEvento(Math.max(0, (evIdx < 0 ? dp.E.length : evIdx) - 1))} aria-label="Mossa prima" className="uf-g h-[36px] w-[36px] rounded-[10px] bg-transparent text-[#f3ebe0]" style={{ border: "1px solid rgba(255,236,214,0.1)" }}>
              ‹
            </button>
            <button type="button" onClick={avviaPlay} disabled={!dp.E.length} className="uf-p h-[36px] whitespace-nowrap rounded-[10px] border-0 bg-[#b35e44] px-[16px] text-[13px] font-bold text-white disabled:opacity-50">
              {play ? "❚❚ Pausa" : "▶ Rivedi le mosse"}
            </button>
            <button type="button" onClick={() => vaiEvento(Math.min(dp.E.length - 1, evIdx + 1))} aria-label="Mossa dopo" className="uf-g h-[36px] w-[36px] rounded-[10px] bg-transparent text-[#f3ebe0]" style={{ border: "1px solid rgba(255,236,214,0.1)" }}>
              ›
            </button>
            <div aria-live="polite" className="min-w-0 flex-1 truncate px-[3px] text-[13px] leading-[1.45] text-[#d9cfc2]">
              {e
                ? `Mossa ${evIdx + 1} di ${dp.E.length} · ${quando(e[0])} — ${e[1]}${e[2] ? ` → ${e[2]}` : ""}: ${e[3]}`
                : `Le ultime ${dp.E.length} mosse vere, dal registro e dal cartellino. Premi Rivedi: chi ha fatto la mossa si alza e cammina dove è andato davvero.`}
            </div>
          </div>
        </section>

        {chatGrande && (
          <div
            aria-hidden
            data-sfondo-chat=""
            className="fixed inset-0 z-[59]"
            style={{ background: "rgba(10,8,6,0.62)", backdropFilter: "blur(3px)" }}
            onClick={() => {
              // Col menu delle chat aperto, il tocco sullo sfondo chiude solo il menu (lo fa il suo ascoltatore): un livello
              // per volta, come Esc e il gesto indietro. Chiusi insieme, restava in cronologia un passo vuoto (collaudo del 10/12).
              if (!menuChatRef.current) setChatGrande(false);
            }}
          />
        )}
        <aside
          ref={colonnaRef}
          // La scheda è appena arrivata sotto il dito: il tocco era per la pianta, non per lei.
          onMouseDownCapture={(e) => {
            if (toccoInPausa(Date.now(), saltoRef.current)) e.preventDefault();
          }}
          onClickCapture={(e) => {
            if (toccoInPausa(Date.now(), saltoRef.current)) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          aria-label="La colonna"
          className={`uf-col flex min-h-0 min-w-[320px] flex-col overflow-hidden rounded-[21px] ${chatGrande ? "uf-grande" : ""}`}
          style={{
            ...(chatGrande
              ? { position: "fixed", inset: "13px", zIndex: 60, maxWidth: "none", minWidth: 0, background: "rgba(34,28,24,0.98)" }
              : { flex: "38.2 1 377px", maxWidth: 610, background: "rgba(34,28,24,0.86)" }),
            border: "1px solid rgba(255,236,214,0.07)",
            boxShadow: "0 21px 55px rgba(0,0,0,0.35)",
          }}
        >
          <div role="tablist" className="mx-[13px] mt-[13px] flex flex-none gap-[3px] rounded-[13px] p-[3px]" style={{ background: "rgba(0,0,0,0.25)" }}>
            {tasti.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="inline-flex h-[34px] flex-1 items-center justify-center gap-[5px] rounded-[10px] border-0 text-[13px] font-semibold" style={{ background: tab === id ? "#3a302a" : "transparent", color: tab === id ? "#fff6ea" : "#b5a998" }}>
                {label}
                {id === "posta" && nuove.length > 0 && (
                  <span aria-label={`${nuove.length} da leggere`} className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ef6b7d] px-[5px] text-[11px] font-extrabold text-white">
                    {nuove.length > 99 ? "99+" : nuove.length}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div role="tabpanel" className={`uf-scroll min-h-0 flex-1 overflow-auto px-[21px] pb-[21px] pt-[16px] ${tab === "chat" ? "flex flex-col" : ""}`}>
            {tab === "punto" ? ilPunto : tab === "posta" ? postaVista : tab === "scheda" ? scheda : chatVista}
          </div>
        </aside>
      </div>
      {biglietto && !lettore && (
        <div role="status" className="fixed bottom-[21px] left-1/2 z-[50] flex w-[min(520px,calc(100vw-26px))] -translate-x-1/2 items-center gap-[13px] rounded-[16px] px-[16px] py-[13px]" style={{ background: "rgba(36,29,24,0.97)", border: "1px solid rgba(233,160,132,0.35)", boxShadow: "0 21px 55px rgba(0,0,0,0.55)" }}>
          <span aria-hidden className="inline-flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full text-[15px]" style={{ background: "#fbf3e4", color: "#b35e44" }}>
            ✉
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <strong className="truncate text-[14px]">
              {biglietto.squadra ? `La squadra ${biglietto.chi}` : nomeDi(biglietto.chi)} ti ha risposto
              <span className="ml-[8px] text-[12px] font-bold" style={{ color: esitoDi(biglietto).colore }}>
                {esitoDi(biglietto).parola}
              </span>
            </strong>
            <span className="truncate text-[12px] text-[#b5a998]">{anteprima(biglietto, 120)}</span>
          </span>
          <button type="button" onClick={() => apriLettore(biglietto.id)} className="uf-bott uf-p !h-[36px] flex-none !px-[16px] !text-[13px]">
            Leggi
          </button>
          <button type="button" onClick={() => setBiglietto(null)} aria-label="Chiudi l'avviso" className="flex-none border-0 bg-transparent p-[5px] text-[#9d9282]">
            ✕
          </button>
        </div>
      )}
      {compitoLettore && (
        <Lettore
          compito={compitoLettore}
          lista={listaLettore}
          nomeDi={nomeDi}
          colore={compitoLettore.squadra ? "#b5a998" : COL[statoDi(compitoLettore.chi, o)] ?? "#b5a998"}
          fermo={fermo}
          onChiudi={() => setLettore(null)}
          onVai={(id) => apriLettore(id)}
          onRispondi={rispondiDalLettore}
          onApriChat={(c) => {
            setLettore(null);
            apriChat(chatDelCompito(c));
            setTab("chat");
          }}
          onApriSenior={(nome) => {
            setLettore(null);
            if (info.has(nome)) scegli(nome);
          }}
        />
      )}
    </div>
  );
}

type DatiPianta_E = [quando: string, chi: string, verso: string | null, testo: string, tipo: string, fonte: string];
