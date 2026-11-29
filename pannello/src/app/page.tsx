"use client";

import { importConRiprova, ePezzoMancante } from "@/lib/import-con-riprova";
import MarkdownPigro from "@/components/MarkdownPigro";
import { useState, useRef, useEffect, useCallback, useMemo, memo, Component, Fragment, type ReactNode } from "react";
import {
  Send,
  Loader2,
  Wrench,
  X,
  TrendingUp,
  CheckCircle2,
  Package,
  Euro,
  Receipt,
  UserPlus,
  Users,
  Store,
  AlertTriangle,
  Percent,
  BarChart3,
  Eye,
  ShoppingCart,
  UserMinus,
  Trash2,
  History,
  Copy,
  FileText,
  Brain,
  Plus,
  MessagesSquare,
  Layers,
  Home,
  Menu,
  Mail,
  Target,
  Globe,
  Instagram,
  Wallet,
  MousePointer,
  ChevronDown,
  ChevronRight,
  Clock,
  Star,
  Truck,
  Bike,
  Timer,
  MapPin,
  Banknote,
  RotateCcw,
  ShieldAlert,
  PiggyBank,
  Repeat,
  Smile,
  Headphones,
  Gift,
  HandCoins,
  TrendingDown,
  Boxes,
  PackageX,
  Tags,
  Moon,
  ThumbsUp,
  CalendarClock,
  Scale,
  FlaskConical,
  ArrowUpRight,
  Coins,
  Filter,
  MessageSquare,
  Search,
  Heart,
  Share2,
  Video,
  Newspaper,
  Megaphone,
  Handshake,
  Building2,
  UserX,
  ShieldCheck,
  FileCheck,
  Lock,
  Server,
  Gauge,
  Bug,
  Rocket,
  Workflow,
  Zap,
  Plug,
  Cpu,
  Swords,
  CalendarDays,
  Lightbulb,
  Award,
  Microscope,
  Paperclip,
  Maximize2,
  Minimize2,
  Pin,
  CircleStop,
  Radio,
  LineChart,
  Telescope,
} from "lucide-react";
import type { Components } from "react-markdown";
import dynamic from "next/dynamic";
import Plancia from "@/components/aree/Plancia";
import RicercaGlobale from "@/components/RicercaGlobale";
import { vaultToIso } from "@/lib/format";
import { leggiDato, piuRecente } from "@/lib/verdetto-dato";
import { hintInvioChat } from "@/lib/chat-input";
import { avviaDettatura } from "@/lib/dettatura-vocale";
import Aggiornato from "@/components/Aggiornato";
import DemoBanner from "@/components/DemoBanner";
import ParlaCasella from "@/components/ParlaCasella";
import BarraScritturaChat, { type BarraScritturaChatHandle } from "@/components/BarraScritturaChat";
import { parla as parlaVoce, fermaVoce } from "@/lib/voce-worker";
import ThemeToggle from "@/components/ThemeToggle";
import { preparaLavoro } from "@/lib/comandi";
import { caricaAllegatiChat } from "@/lib/allegati-chat";
import {
  salvaGruppoLavoroLocale,
  leggiMappaGruppiLocali,
  leggiNomiLavoriLocali,
  salvaNomiLavoriLocali,
  raggruppaLavori,
  messaggiDaGruppo,
  type GruppoLavori,
} from "@/lib/lavori-gruppo";
import { accodaSyncConvMeta, caricaConvMeta, mergeLette } from "@/lib/conv-meta";
import { AREE_NOTE, parcheggiaAncoraDaIndirizzo, parcheggiaSubDaIndirizzo, ripristinaSub } from "@/lib/nav";
import {
  destinazioneDaIndirizzo,
  indirizzoDopoCambioArea,
  esitoSalvataggioConversazione,
  indiceRicercaConversazioni,
  righeCassetto,
  RITARDO_RICERCA_MS,
  type EsitoSalvataggio,
} from "@/lib/pagina-stato";
import { voceDiNavigazione, voceSenzaVista } from "@/lib/strati";
import { deveChiudereOverlay, eTastoChiudi, overlayInCima, type StatoOverlay } from "@/lib/overlay-chiusura";
import { stratoInCimaAdesso, useStrato } from "@/lib/useStrato";
import { emitSync, emitSyncDaLavoriFiniti, usePanelSync } from "@/lib/panel-sync";
import { messaggioGuasto } from "@/lib/stato-card";
import { ascoltaChatUnificata, pubblicaChatUnificata } from "@/lib/chat-unificata";
import { aggiornamentoPertinente, fondiConservandoVivi } from "@/lib/stato-vivo";
import { chiaveCreazioneChat } from "@/lib/atto-unico";
import {
  buildRichiestaCasella,
  estraiContestoCasellaDaRichiesta,
  EVENTO_LAVORO_CAS,
  leggiDettagliLavori,
  MSG_RISPOSTA_VUOTA,
  type ParlaMsg,
} from "@/lib/parla";
import { arricchisciPerThread, fondiDettagli, idsDaRileggerePerThread } from "@/lib/recupero-thread";
import {
  conteggioMessaggiDaMostrare,
  esitoGruppoChat,
  idsDaPrecaricareInElenco,
  threadDiLista,
} from "@/lib/testi-elenco";
// import relativo (non «@/»): il collaudo della prova rimessa segue così il file da questa pagina
import { conTornati, esitoPallino, idsDaRimettereInGioco, incompletoDopoLettura, type EsitoPallino } from "../lib/pallino-e-precarico";
import { bloccoMemoriaChat } from "@/lib/memoria-chat";
import { bollaUtenteDaTesto, mergeThreadMsgs, messaggiUguali, PLACEHOLDER_ALLEGATI } from "@/lib/chat-thread-merge";
import {
  type PendingChat as PendingChatBase,
  pendingScaduto,
  separaPending,
  messaggioAttesaScaduta,
  deveSpostareLaVista,
} from "@/lib/chat-pending";

// Velocità (perf home, 25/11/2026): le aree che NON sono la home arrivano in pezzi separati, scaricati
// solo quando le apri. Prima stavano tutte nel pezzo della home (page-*.js, 552 KB prima della
// compressione): Lighthouse ne contava 105 KB mai usati, e il telefono li doveva leggere e compilare
// prima di rendere la home toccabile. Il Markdown della chat passa da MarkdownPigro, per lo stesso motivo.
const Memoria = dynamic(() => importConRiprova(() => import("@/components/aree/Memoria")));
const RadiografiaMacchinaArea = dynamic(() => importConRiprova(() => import("@/components/aree/RadiografiaMacchinaArea")));
const SaluteSitoArea = dynamic(() => importConRiprova(() => import("@/components/aree/SaluteSitoArea")));
const AutoCoscienzaArea = dynamic(() => importConRiprova(() => import("@/components/aree/AutoCoscienzaArea")));
const Lavori = dynamic(() => importConRiprova(() => import("@/components/aree/Lavori")));
const Intelligence = dynamic(() => importConRiprova(() => import("@/components/Intelligence")));
const NumeriArea = dynamic(() => importConRiprova(() => import("@/components/aree/NumeriArea")));
const NumeriReport = dynamic(() => importConRiprova(() => import("@/components/NumeriReport")));
const AreaModuli = dynamic(() => importConRiprova(() => import("@/components/aree/AreaModuli")));
const Azioni = dynamic(() => importConRiprova(() => import("@/components/aree/Azioni")));
const DirettaContenuti = dynamic(() => importConRiprova(() => import("@/components/DirettaContenuti")));

// Id stabile per un messaggio di chat: la lista dei messaggi usa `m.id` come key React
// (non più l'indice), così durante il polling/il passaggio "pending → risposta" le bolle
// non si scambiano il contenuto. (radiografia: key={i} → id stabile)
let _msgSeq = 0;
function nuovoIdMsg(): string {
  return `m${Date.now().toString(36)}${(_msgSeq++).toString(36)}`;
}

type Livello = "verde" | "giallo" | "rosso";
type Azione = { titolo: string; motivo: string; livello: Livello };
type Opportunita = {
  titolo: string;
  motivo: string;
  impatto: string;
  sforzo: string;
};
type Briefing = { situazione: string; opportunita: Opportunita[]; azioni: Azione[] };
type Msg = {
  id?: string; // key React stabile (vedi nuovoIdMsg): niente più key={i}
  role: "user" | "assistant";
  content: string;
  tools?: string[];
  esperto?: { nome: string; emoji: string };
  prompt?: boolean;
  pending?: boolean; // bolla "sto pensando…" in attesa della risposta del cervello
  created_at?: string; // timestamp reale del messaggio — usato dal timer nella lista conversazioni
};
type Conversazione = {
  id: string;
  titolo: string;
  messaggi: Msg[];
  created_at: string;
  updated_at: string;
};

/** Ordine lista: fissate in cima, poi per data di creazione DESC — aprire/leggere non riordina. */
function ordinaConversazioni(list: Conversazione[], pinnate: Set<string>): Conversazione[] {
  return [...list].sort((a, b) => {
    const pa = pinnate.has(a.id) ? 1 : 0;
    const pb = pinnate.has(b.id) ? 1 : 0;
    if (pb !== pa) return pb - pa;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

/**
 * AR-249 — la casella «cerca nelle conversazioni», con il suo stato addosso.
 *
 * Il difetto: la stringa di ricerca viveva nel componente-pagina (3.800 righe) e la casella la
 * aggiornava a ogni battuta. Scrivere «garetti» voleva dire sette ridisegni dell'intera Cabina, e
 * ogni ridisegno rileggeva il testo di ogni messaggio di ogni conversazione.
 *
 * Adesso quello che si sta scrivendo resta QUI: la pagina lo riceve solo quando le dita si fermano
 * (una pausa di battuta, `RITARDO_RICERCA_MS`). Il componente è `memo`: finché la pagina si
 * ridisegna per altri motivi, questa casella non si tocca e non perde il cursore.
 */
const CasellaRicercaConv = memo(function CasellaRicercaConv({
  onRicerca,
}: {
  onRicerca: (q: string) => void;
}) {
  const [testo, setTesto] = useState("");
  const onRicercaRef = useRef(onRicerca);
  onRicercaRef.current = onRicerca;
  useEffect(() => {
    const t = setTimeout(() => onRicercaRef.current(testo), RITARDO_RICERCA_MS);
    return () => clearTimeout(t);
  }, [testo]);
  return (
    <>
      <Search size={13} style={{ color: "var(--text-faint)" }} className="shrink-0" />
      <input
        value={testo}
        onChange={(e) => setTesto(e.target.value)}
        placeholder="Cerca nelle conversazioni…"
        className="input-soft flex-1 border-0 bg-transparent px-0 py-0 focus:ring-0 text-[12.5px]"
      />
      {testo && (
        <button onClick={() => setTesto("")} className="shrink-0 text-black/30 hover:text-black/60" aria-label="Pulisci la ricerca">
          <X size={13} />
        </button>
      )}
    </>
  );
});

function tsMaxIso(a: string, b: string): string {
  return new Date(a).getTime() >= new Date(b).getTime() ? a : b;
}

/** Rete di sicurezza a video: collassa bolle identiche (stesso ruolo, testo, pending/prompt)
 *  OVUNQUE si trovino nella lista, non solo se una attaccata all'altra. 23/7 20:00: un merge col
 *  server (mergeThreadMsgs, chiamato dal poller di caricaConversazioni) può ri-accodare in FONDO
 *  un messaggio già presente PIÙ IN ALTO nello storico — non due bolle consecutive, quindi la
 *  prima versione di dedupRenderMsgs (solo consecutive) non lo vedeva. Qui teniamo la PRIMA
 *  occorrenza (l'ordine cronologico reale) e scartiamo ogni ripetizione successiva, ovunque sia.
 *  La causa vera dei doppioni (più percorsi che scrivono in `messages` — poller lavori,
 *  ricostruzione da Lavori, chat-unificata — con normalizzazioni leggermente diverse tra loro)
 *  resta da chiudere caso per caso, ma qui garantiamo che Nicola non veda MAI due bolle identiche,
 *  qualunque sia la causa a monte e qualunque sia la distanza tra le due. */
function dedupRenderMsgs<T extends { role: string; content: string; pending?: boolean; prompt?: boolean }>(
  msgs: T[],
): T[] {
  const out: T[] = [];
  const visti = new Set<string>();
  for (const m of msgs) {
    const chiave = `${m.role}|${m.content}|${!!m.pending}|${!!m.prompt}`;
    if (!m.pending && visti.has(chiave)) continue;
    visti.add(chiave);
    out.push(m);
  }
  return out;
}

/** Timestamp «ultimo messaggio» — usa created_at dei messaggi reali (non updated_at che si aggiorna a ogni apertura). */
function tsConvAggiornato(c: Conversazione, gruppo?: GruppoLavori | null): string {
  // Prende il created_at più recente tra i messaggi non-prompt che ce l'hanno
  const tsMsg = c.messaggi
    .filter((m) => !m.prompt && !m.pending && m.created_at)
    .map((m) => m.created_at as string)
    .reduce((max, t) => tsMaxIso(max, t), "");
  // Fallback: lavori terminati (risposte AD arrivate mentre la pagina era chiusa)
  const candidati = [tsMsg || null, gruppo?.ultimoAt, c.created_at].filter(Boolean) as string[];
  return candidati.reduce((max, t) => tsMaxIso(max, t), candidati[0] ?? new Date().toISOString());
}

/** Impronta dell'ultima risposta AD: il pallino confronta il TESTO, non l'orario generico della chat. */
function fpUltimaRisposta(c: Conversazione, gruppo?: GruppoLavori | null): string {
  const msgs = messaggiConvEffettivi(c, gruppo).filter((m) => !m.prompt && !m.pending);
  const last = msgs[msgs.length - 1];
  if (!last || last.role !== "assistant") return "";
  const t = last.content.trim();
  if (!t) return "";
  return `${t.length}:${t.slice(0, 120)}`;
}

/** Per il pallino (fallback timestamp): solo lavori FINITI — mai c.updated_at (salvataggi/merge lo bumpano senza nuova risposta). */
function tsUltimoAssistantFinale(c: Conversazione, gruppo?: GruppoLavori | null): string {
  const candidati: string[] = [];
  if (gruppo?.lavori.length) {
    for (const l of gruppo.lavori) {
      if ((l.stato === "fatto" || l.stato === "errore") && (l.risultato || "").trim()) {
        candidati.push(l.updated_at || l.created_at);
      }
    }
  }
  if (candidati.length === 0) {
    const msgs = c.messaggi.filter((m) => !m.prompt && !m.pending);
    const last = msgs[msgs.length - 1];
    if (last?.role === "assistant") candidati.push(c.updated_at);
  }
  if (candidati.length === 0) return "";
  return candidati.reduce((max, t) => tsMaxIso(max, t), candidati[0]);
}

/**
 * Thread effettivo in lista: messaggi salvati + risposte già finite nei Lavori (spesso mancano nel DB).
 *
 * AR-716 — la fusione adesso dichiara anche quanto è completa. Dopo un ricaricamento le righe del
 * poll sono mute, la metà «dai lavori» esce vuota e prima si tornava il solo thread salvato senza
 * distinguere «non c'era niente in più» da «non ho potuto leggere»: a schermo un buco si travestiva
 * da risposta completa. La decisione sta fuori da qui, in `lib/testi-elenco.ts`, dove un test la
 * esegue.
 */
function threadConvDiLista(c: Conversazione, gruppo?: GruppoLavori | null) {
  return threadDiLista<Msg>(c.messaggi, gruppo?.lavori ?? []);
}

function messaggiConvEffettivi(c: Conversazione, gruppo?: GruppoLavori | null): Msg[] {
  return threadConvDiLista(c, gruppo).messaggi;
}

/** Pallino rosso: l'ultimo messaggio reale è una risposta AI e Nicola non l'ha ancora aperta/letta. Tre esiti: letta · non letta · non lo so. */
function haRispostaNonLetta(
  c: Conversazione,
  convLette: Record<string, string>,
  convLetteFp: Record<string, string>,
  convAttiva: string | null,
  chatVisibile: boolean,
  gruppo?: GruppoLavori | null,
  testiTornati?: ReadonlySet<string>
): EsitoPallino {
  // convId resta impostato anche fuori dall'Assistente (es. Plancia): nascondere il pallino
  // solo quando la chat è DAVVERO aperta a schermo, altrimenti le risposte AD «di sfondo» spariscono.
  return esitoPallino({
    chatAperta: chatVisibile && convAttiva === c.id,
    fp: fpUltimaRisposta(c, gruppo),
    fpLetta: convLetteFp[c.id],
    lettaAt: convLette[c.id],
    tsUltimaRisposta: tsUltimoAssistantFinale(c, gruppo),
    // Una riga già riletta dal precarico e tornata vuota è letta: non tiene acceso il «non lo so».
    incompleto: incompletoDopoLettura(
      threadConvDiLista(c, gruppo).incompleto,
      idsDaRileggerePerThread(gruppo?.lavori ?? []),
      testiTornati
    ),
  });
}

function mergeListaConversazioni(prev: Conversazione[], incoming: Conversazione[], convAttiva: string | null): Conversazione[] {
  const prevById = new Map(prev.map((c) => [c.id, c]));
  const merged = incoming.map((inc) => {
    const loc = prevById.get(inc.id);
    if (!loc) return inc;
    const messaggi = mergeThreadMsgs(inc.messaggi, loc.messaggi);
    return JSON.stringify(messaggi) === JSON.stringify(inc.messaggi) ? inc : { ...inc, messaggi };
  });
  for (const c of prev) {
    if (incoming.some((x) => x.id === c.id)) continue;
    // 23/7: id "sess_..." è SOLO un segnaposto locale in attesa che persistConversazione() lo promuova
    // a un id vero — mandaAlCervello lo rinomina appena il server risponde, ma se il poller di
    // caricaConversazioni ricarica la lista PRIMA che la promozione sia avvenuta (o subito dopo, prima
    // che questo stato locale si aggiorni), il segnaposto non compare mai in `incoming` (il server non
    // l'ha mai visto con quell'id) e restava qui per sempre come una SECONDA chat fantasma, ferma al
    // primo messaggio, accanto a quella vera che continua a crescere. Se non è più la chat attiva, la
    // promozione è già avvenuta altrove: è un residuo, non un'altra conversazione — si scarta.
    if (c.id.startsWith("sess_") && c.id !== convAttiva) continue;
    merged.push(c);
  }
  if (convAttiva) {
    const idx = merged.findIndex((c) => c.id === convAttiva);
    const loc = prevById.get(convAttiva);
    if (idx !== -1 && loc) {
      merged[idx] = { ...merged[idx], messaggi: mergeThreadMsgs(merged[idx].messaggi, loc.messaggi) };
    }
  }
  return merged;
}

/**
 * Chat aperta da Lavori («Chat con questa casella») vive nei lavori — la aggiungiamo alla lista Worker se manca nel DB.
 *
 * AR-715 — prima si saltava il gruppo quando non si trovava nessun messaggio di Nicola. Dopo un
 * ricaricamento NESSUN gruppo porta il testo (le righe del poll sono mute), quindi la conversazione
 * spariva dall'elenco pur esistendo. Chi decide adesso è `esitoGruppoChat`: salta il gruppo vuoto
 * davvero, tiene quello che ha solo delle righe da rileggere.
 */
function integraConversazioniDaLavori(list: Conversazione[], lavoriList: Lavoro[]): Conversazione[] {
  const ids = new Set(list.map((c) => c.id));
  const m = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
  const extra: Conversazione[] = [];
  for (const g of raggruppaLavori(lavoriList, m)) {
    if (ids.has(g.id)) continue;
    const esito = esitoGruppoChat(g.lavori);
    if (!esito.tieni) continue;
    const msgs = esito.messaggi as Msg[];
    extra.push({
      id: g.id,
      titolo: g.titolo,
      messaggi: msgs,
      created_at: g.lavori[0]?.created_at || g.ultimoAt,
      updated_at: g.ultimoAt,
    });
  }
  return extra.length ? [...extra, ...list] : list;
}

function titoloConversazioneDa(msgs: Msg[]): string {
  const u = msgs.find((m) => m.role === "user" && !m.prompt)?.content || "";
  const t = u.replace(/\s+/g, " ").trim();
  if (!t) return "Conversazione";
  return t.length > 60 ? t.slice(0, 60) + "…" : t;
}

function messaggiConversazioneSalvabili(msgs: Msg[]): Msg[] {
  return msgs.filter((m) => !m.prompt && !m.pending && (m.role === "user" || m.role === "assistant"));
}

/** Chat aperta con messaggi ma assente dall'elenco (race persist/poll, rete mobile): reinseriscila. */
function integraConversazioneAttiva(list: Conversazione[], id: string | null, msgs: Msg[]): Conversazione[] {
  if (!id) return list;
  const reali = messaggiConversazioneSalvabili(msgs);
  if (reali.length === 0) return list;
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) {
    const now = new Date().toISOString();
    return [{ id, titolo: titoloConversazioneDa(reali), messaggi: reali, created_at: now, updated_at: now }, ...list];
  }
  const merged = mergeThreadMsgs(list[idx].messaggi, reali);
  // AR-246: confronto senza costruire stringhe da megabyte a ogni giro di poll (8s).
  if (messaggiUguali(merged, list[idx].messaggi)) return list;
  const copia = [...list];
  copia[idx] = { ...copia[idx], messaggi: merged, updated_at: new Date().toISOString() };
  return copia;
}

function conversazioniUguali(a: Conversazione[], b: Conversazione[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i], y = b[i];
    if (x.id !== y.id || x.updated_at !== y.updated_at || x.titolo !== y.titolo) return false;
    if (JSON.stringify(x.messaggi) !== JSON.stringify(y.messaggi)) return false;
  }
  return true;
}
// Lavoro chat in attesa di risposta, con la conversazione di destinazione.
// AR-258: il tipo (e la regola di scadenza) vivono in @/lib/chat-pending, così sono provabili da un test.
type PendingChat = PendingChatBase;
type DiarioVoce = {
  id: number | string;
  at: string;
  tipo: "chat" | "briefing" | "azione";
  titolo: string;
  testo: string;
};

const DIARIO_TIPO: Record<DiarioVoce["tipo"], string> = {
  chat: "💬 Chat",
  briefing: "🔭 Giro",
  azione: "⚡ Azione",
};

type Lavoro = {
  id: string;
  created_at: string;
  updated_at: string;
  stato: "in_attesa" | "in_corso" | "fatto" | "errore" | "annullato";
  tipo: string;
  richiesta?: string;
  risultato?: string;
  esperto: string;
  gruppo_id?: string | null;
  /** Il nome della casella, da /api/lavori/nomi: il poll leggero non porta `richiesta`. */
  titolo?: string;
};

// ⚡ Skill & comandi: non più chip fisse sopra la textarea + card in fondo alla pagina —
// ora vivono in una FINESTRA che si apre/chiude dentro la chat dal pulsante ⚡ nella
// riga dei pulsanti (allega · voce · invia). Dati in @/lib/comandi-data (SKILL_RAPIDE
// + REPARTI_COMANDI), finestra in @/components/FinestraComandiSkill.

const TOOL_LABELS: Record<string, string> = {
  web_search: "Ricerca web",
  marketplace_elenco_file: "Elenco file del sito",
  marketplace_leggi_file: "Lettura file del sito",
  dati_tabelle: "Tabelle del marketplace",
  dati_query: "Dati del marketplace",
  obsidian_cerca: "Note Obsidian",
  obsidian_leggi: "Lettura nota Obsidian",
  obsidian_scrivi: "Scrittura nota Obsidian",
};
// Il cockpit "I numeri di oggi": 30 dati Marketplace + 30 dati Marketing.
// Ogni KPI è una RIGA con tre finestre: oggi / 7 giorni / 30 giorni
// (10 KPI × 3 = 30 dati per blocco). Ogni finestra ha una "chiave" = campo di
// /api/metriche; senza chiave la cella è "—" (fonte ancora da collegare).
type Tipo = "n" | "euro" | "durata" | "stelle" | "perc";
type Kpi = {
  icon: React.ReactNode;
  label: string;
  fonte: string;
  tipo?: Tipo;
  oggi?: string; // chiave finestra "oggi"
  sett?: string; // chiave finestra "7 giorni"
  mese?: string; // chiave finestra "30 giorni"
  valore?: string; // chiave per i dati "snapshot" (foto di adesso, una sola cifra)
};

// === 30 DATI MARKETPLACE — 10 KPI × (oggi/7g/30g), tutti dal DB ===
const MARKETPLACE_KPI: Kpi[] = [
  { icon: <Package size={16} />, label: "Ordini", fonte: "mycity", tipo: "n", oggi: "ordini_oggi", sett: "ordini_7g", mese: "ordini_30g" },
  { icon: <Euro size={16} />, label: "Incasso (GMV)", fonte: "mycity", tipo: "euro", oggi: "incasso_oggi", sett: "incasso_7g", mese: "incasso_30g" },
  { icon: <Receipt size={16} />, label: "Scontrino medio", fonte: "mycity", tipo: "euro", oggi: "scontrino_oggi", sett: "scontrino_7g", mese: "scontrino_30g" },
  { icon: <UserPlus size={16} />, label: "Nuovi clienti", fonte: "mycity", tipo: "n", oggi: "nuovi_clienti_oggi", sett: "nuovi_clienti_7g", mese: "nuovi_clienti_30g" },
  { icon: <Users size={16} />, label: "Clienti attivi", fonte: "mycity", tipo: "n", oggi: "clienti_attivi_oggi", sett: "clienti_attivi_7g", mese: "clienti_attivi_30g" },
  { icon: <CheckCircle2 size={16} />, label: "Consegne completate", fonte: "mycity", tipo: "n", oggi: "consegne_oggi", sett: "consegne_7g", mese: "consegne_30g" },
  { icon: <AlertTriangle size={16} />, label: "Ordini annullati", fonte: "mycity", tipo: "n", oggi: "annullati_oggi", sett: "annullati_7g", mese: "annullati_30g" },
  { icon: <ShoppingCart size={16} />, label: "Carrelli abbandonati", fonte: "mycity", tipo: "n", oggi: "carrelli_oggi", sett: "carrelli_7g", mese: "carrelli_30g" },
  { icon: <UserMinus size={16} />, label: "Carrelli recuperati", fonte: "mycity", tipo: "n", oggi: "carrelli_recuperati_oggi", sett: "carrelli_recuperati_7g", mese: "carrelli_recuperati_30g" },
  { icon: <Store size={16} />, label: "Nuovi negozi", fonte: "mycity", tipo: "n", oggi: "nuovi_negozi_oggi", sett: "nuovi_negozi_7g", mese: "nuovi_negozi_30g" },
];

// === PUBBLICITÀ (ADS) === — Meta/Google/TikTok Ads
const ADS_KPI: Kpi[] = [
  { icon: <Wallet size={16} />, label: "Spesa ads", fonte: "Meta/Google Ads", tipo: "euro" },
  { icon: <Target size={16} />, label: "ROAS", fonte: "Meta/Google Ads", tipo: "n" },
  { icon: <Receipt size={16} />, label: "CPA (costo/acquisizione)", fonte: "Meta/Google Ads", tipo: "euro" },
  { icon: <MousePointer size={16} />, label: "CPC (costo/click)", fonte: "Meta/Google Ads", tipo: "euro" },
  { icon: <MousePointer size={16} />, label: "Click ads", fonte: "Meta/Google Ads", tipo: "n" },
  { icon: <Eye size={16} />, label: "Impression ads", fonte: "Meta/Google Ads", tipo: "n" },
];

// === SEO & TRAFFICO === — "Visite sito" arriva già da PostHog
const SEO_KPI: Kpi[] = [
  { icon: <Globe size={16} />, label: "Visite sito", fonte: "PostHog/GA4", tipo: "n", sett: "visite_7g" },
  { icon: <Users size={16} />, label: "Visitatori unici", fonte: "PostHog/GA4", tipo: "n" },
  { icon: <Search size={16} />, label: "Posizione media Google", fonte: "Search Console", tipo: "n" },
  { icon: <Award size={16} />, label: "Keyword in top 10", fonte: "Search Console", tipo: "n" },
  { icon: <MousePointer size={16} />, label: "Click da Google", fonte: "Search Console", tipo: "n" },
  { icon: <MapPin size={16} />, label: "Visite scheda Google", fonte: "Google Business", tipo: "n" },
];

// === SOCIAL & CONTENUTI ===
const SOCIAL_KPI: Kpi[] = [
  { icon: <Instagram size={16} />, label: "Follower", fonte: "IG/Facebook", tipo: "n" },
  { icon: <TrendingUp size={16} />, label: "Nuovi follower", fonte: "IG/Facebook", tipo: "n" },
  { icon: <Heart size={16} />, label: "Engagement", fonte: "IG/Facebook", tipo: "perc" },
  { icon: <Share2 size={16} />, label: "Reach / copertura", fonte: "IG/Facebook", tipo: "n" },
  { icon: <FileText size={16} />, label: "Post pubblicati", fonte: "content", tipo: "n" },
  { icon: <Video size={16} />, label: "Visualizzazioni reel", fonte: "IG/TikTok", tipo: "n" },
];

// === STAMPA, PARTNERSHIP & ISTITUZIONI ===
const PR_KPI: Kpi[] = [
  { icon: <Newspaper size={16} />, label: "Uscite stampa", fonte: "PR", tipo: "n" },
  { icon: <Megaphone size={16} />, label: "Menzioni / earned reach", fonte: "PR", tipo: "n" },
  { icon: <Handshake size={16} />, label: "Influencer attivi", fonte: "partnership", tipo: "n" },
  { icon: <Gift size={16} />, label: "Conversioni da partner", fonte: "partnership", tipo: "n" },
  { icon: <Award size={16} />, label: "Bandi attivi / vinti", fonte: "ist. relazioni", tipo: "n" },
  { icon: <Building2 size={16} />, label: "Partner istituzionali", fonte: "ist. relazioni", tipo: "n" },
];

// === SALUTE ADESSO — foto istantanea dell'azienda, tutta da dati REALI del DB ===
// Sono cifre "snapshot" (una sola finestra: adesso), già collegate al marketplace.
const SALUTE_KPI: Kpi[] = [
  { icon: <Users size={16} />, label: "Clienti totali", fonte: "mycity", tipo: "n", valore: "clienti" },
  { icon: <Store size={16} />, label: "Negozi attivi", fonte: "mycity", tipo: "n", valore: "negozi" },
  { icon: <Truck size={16} />, label: "Consegne in corso", fonte: "mycity", tipo: "n", valore: "consegne_in_corso" },
  { icon: <Clock size={16} />, label: "Tempo medio consegna", fonte: "mycity", tipo: "durata", valore: "tempo_consegna_min" },
  { icon: <Star size={16} />, label: "Recensione media", fonte: "mycity", tipo: "stelle", valore: "recensione_media" },
  { icon: <ThumbsUp size={16} />, label: "Recensioni totali", fonte: "mycity", tipo: "n", valore: "recensioni_totali" },
  { icon: <ShoppingCart size={16} />, label: "Carrelli attivi", fonte: "mycity", tipo: "n", valore: "carrelli" },
  { icon: <Moon size={16} />, label: "Clienti dormienti (>30g)", fonte: "mycity", tipo: "n", valore: "clienti_dormienti" },
  { icon: <AlertTriangle size={16} />, label: "Ordini con problemi", fonte: "mycity", tipo: "n", valore: "problemi" },
];

// === CONSEGNE & PUNTUALITÀ === — qualità del servizio di consegna
const CONSEGNE_KPI: Kpi[] = [
  { icon: <CheckCircle2 size={16} />, label: "Consegne puntuali", fonte: "tracking consegne", tipo: "perc" },
  { icon: <Clock size={16} />, label: "Consegne in ritardo", fonte: "tracking consegne", tipo: "n" },
  { icon: <Timer size={16} />, label: "Tempo medio preparazione", fonte: "negozi/POS", tipo: "durata" },
  { icon: <Truck size={16} />, label: "Tempo medio consegna", fonte: "tracking consegne", tipo: "durata" },
  { icon: <RotateCcw size={16} />, label: "Consegne contestate", fonte: "tracking consegne", tipo: "n" },
  { icon: <MapPin size={16} />, label: "Distanza media", fonte: "tracking consegne", tipo: "n" },
];

// === RIDER & FLOTTA === — chi consegna e a che costo
const RIDER_KPI: Kpi[] = [
  { icon: <Bike size={16} />, label: "Rider attivi", fonte: "flotta rider", tipo: "n" },
  { icon: <Users size={16} />, label: "Turni coperti", fonte: "flotta rider", tipo: "perc" },
  { icon: <Truck size={16} />, label: "Ordini per rider", fonte: "flotta rider", tipo: "n" },
  { icon: <Euro size={16} />, label: "Costo medio consegna", fonte: "flotta rider", tipo: "euro" },
  { icon: <MapPin size={16} />, label: "Zone scoperte", fonte: "flotta rider", tipo: "n" },
  { icon: <Clock size={16} />, label: "Tempo medio per giro", fonte: "flotta rider", tipo: "durata" },
];

// === FINANZA & MARGINI — 8 KPI × 3 finestre ===
// Si accendono quando colleghi Stripe/payout e i costi.
const FINANZA_KPI: Kpi[] = [
  { icon: <Percent size={16} />, label: "Ricavo piattaforma (commissioni)", fonte: "Stripe/ordini", tipo: "euro", valore: "ricavo_commissione_30g" },
  { icon: <TrendingUp size={16} />, label: "Margine medio / ordine", fonte: "Stripe/costi", tipo: "euro", valore: "cm_reale_per_ordine" },
  { icon: <Banknote size={16} />, label: "Payout ai negozi", fonte: "Stripe", tipo: "euro", valore: "payout_completati_euro" },
  { icon: <RotateCcw size={16} />, label: "Rimborsi", fonte: "Stripe", tipo: "euro", valore: "rimborsi_euro" },
  { icon: <ShieldAlert size={16} />, label: "Chargeback / dispute", fonte: "Stripe", tipo: "n" },
  { icon: <Truck size={16} />, label: "Costo consegne", fonte: "flotta rider", tipo: "euro" },
  { icon: <Receipt size={16} />, label: "IVA stimata", fonte: "contabilità", tipo: "euro" },
  { icon: <PiggyBank size={16} />, label: "Incasso netto", fonte: "Stripe/costi", tipo: "euro" },
];

// === CLIENTI & RETENTION (CRM) === — far tornare e fidelizzare i clienti
const CLIENTI_KPI: Kpi[] = [
  { icon: <Repeat size={16} />, label: "Tasso di riordino", fonte: "ordini", tipo: "perc", valore: "repeat_rate" },
  { icon: <UserMinus size={16} />, label: "Churn clienti", fonte: "ordini", tipo: "perc" },
  { icon: <HandCoins size={16} />, label: "Valore cliente (LTV)", fonte: "ordini", tipo: "euro", valore: "ltv_medio" },
  { icon: <History size={16} />, label: "Frequenza riordino", fonte: "ordini", tipo: "n", valore: "ordini_per_cliente" },
  { icon: <Mail size={16} />, label: "Email inviate", fonte: "Resend", tipo: "n" },
  { icon: <Eye size={16} />, label: "Apertura email", fonte: "Resend", tipo: "perc" },
  { icon: <RotateCcw size={16} />, label: "Win-back recuperati", fonte: "CRM", tipo: "n" },
  { icon: <Gift size={16} />, label: "Referral / inviti", fonte: "CRM", tipo: "n", valore: "referral_totali" },
];

// === NEGOZI & CATALOGO — 8 KPI × 3 finestre ===
// Si accendono quando colleghi catalogo prodotti e health dei negozi.
const NEGOZI_KPI: Kpi[] = [
  { icon: <TrendingDown size={16} />, label: "Negozi in calo", fonte: "ordini", tipo: "n", valore: "negozi_rossi" },
  { icon: <Boxes size={16} />, label: "Prodotti a catalogo", fonte: "catalogo", tipo: "n", valore: "prodotti_totali" },
  { icon: <PackageX size={16} />, label: "Prodotti esauriti", fonte: "catalogo", tipo: "n", valore: "prodotti_stock_zero" },
  { icon: <Store size={16} />, label: "Negozi senza ordini", fonte: "ordini", tipo: "n" },
  { icon: <Tags size={16} />, label: "Categorie coperte", fonte: "catalogo", tipo: "n", valore: "categorie_coperte" },
  { icon: <Star size={16} />, label: "Recensione media negozi", fonte: "recensioni", tipo: "stelle" },
  { icon: <Clock size={16} />, label: "Tempo risposta negozio", fonte: "messaggi", tipo: "durata" },
  { icon: <UserPlus size={16} />, label: "Negozi in onboarding", fonte: "vendite", tipo: "n" },
];

// === CONTABILITÀ & FISCO ===
const CONTABILITA_KPI: Kpi[] = [
  { icon: <FileText size={16} />, label: "Fatture emesse", fonte: "contabilità", tipo: "n" },
  { icon: <Receipt size={16} />, label: "Fatturato imponibile", fonte: "contabilità", tipo: "euro" },
  { icon: <Percent size={16} />, label: "IVA da versare", fonte: "contabilità", tipo: "euro" },
  { icon: <Banknote size={16} />, label: "Payout in attesa", fonte: "Stripe/contabilità", tipo: "n", valore: "payout_in_attesa" },
  { icon: <RotateCcw size={16} />, label: "Note di credito / rimborsi", fonte: "contabilità", tipo: "n", valore: "rimborsi_n" },
  { icon: <CalendarClock size={16} />, label: "Scadenze fiscali", fonte: "contabilità", tipo: "n" },
];

// === GROWTH & MONETIZZAZIONE === — esperimenti per fare più soldi
const GROWTH_KPI: Kpi[] = [
  { icon: <FlaskConical size={16} />, label: "Esperimenti attivi", fonte: "growth", tipo: "n" },
  { icon: <ArrowUpRight size={16} />, label: "Uplift ricavo", fonte: "growth", tipo: "perc" },
  { icon: <TrendingUp size={16} />, label: "Tasso upsell", fonte: "ordini", tipo: "perc" },
  { icon: <Coins size={16} />, label: "Fee media consegna", fonte: "ordini", tipo: "euro", valore: "fee_consegna_media_ordine" },
  { icon: <Receipt size={16} />, label: "Commissione media / ordine", fonte: "ordini", tipo: "euro", valore: "commissione_media_ordine" },
  { icon: <Truck size={16} />, label: "Uso soglia spedizione gratis", fonte: "ordini", tipo: "perc" },
];

// === CONVERSIONE & FUNNEL (CRO) === — "Conversione sito" arriva già da PostHog
const CRO_KPI: Kpi[] = [
  { icon: <Percent size={16} />, label: "Conversione sito", fonte: "PostHog/GA4", tipo: "perc", sett: "conversione" },
  { icon: <ShoppingCart size={16} />, label: "Add to cart", fonte: "PostHog/GA4", tipo: "perc" },
  { icon: <Filter size={16} />, label: "Abbandono carrello", fonte: "PostHog/GA4", tipo: "perc" },
  { icon: <Filter size={16} />, label: "Abbandono checkout", fonte: "PostHog/GA4", tipo: "perc" },
  { icon: <FlaskConical size={16} />, label: "A/B test attivi", fonte: "CRO", tipo: "n" },
  { icon: <Clock size={16} />, label: "Tempo al checkout", fonte: "PostHog/GA4", tipo: "durata" },
];

// === SUPPORTO & SODDISFAZIONE ===
const SUPPORTO_KPI: Kpi[] = [
  { icon: <MessageSquare size={16} />, label: "Ticket aperti", fonte: "supporto", tipo: "n" },
  { icon: <Clock size={16} />, label: "Tempo prima risposta", fonte: "supporto", tipo: "durata" },
  { icon: <Timer size={16} />, label: "Tempo di risoluzione", fonte: "supporto", tipo: "durata" },
  { icon: <Smile size={16} />, label: "Soddisfazione (CSAT)", fonte: "supporto", tipo: "perc" },
  { icon: <ThumbsUp size={16} />, label: "NPS", fonte: "sondaggi", tipo: "n" },
  { icon: <Headphones size={16} />, label: "Reclami aperti", fonte: "supporto", tipo: "n" },
];

// === FIDUCIA & SICUREZZA === — frodi, abusi, protezione dati
const TRUST_KPI: Kpi[] = [
  { icon: <ShieldAlert size={16} />, label: "Frodi bloccate", fonte: "trust&safety", tipo: "n" },
  { icon: <Star size={16} />, label: "Recensioni false rimosse", fonte: "trust&safety", tipo: "n" },
  { icon: <UserX size={16} />, label: "Account sospesi", fonte: "trust&safety", tipo: "n" },
  { icon: <ShieldAlert size={16} />, label: "Dispute vinte", fonte: "Stripe", tipo: "perc" },
  { icon: <AlertTriangle size={16} />, label: "Segnalazioni aperte", fonte: "trust&safety", tipo: "n" },
  { icon: <ShieldCheck size={16} />, label: "Incidenti sicurezza", fonte: "security", tipo: "n" },
];

// === LEGALE & PRIVACY ===
const LEGALE_KPI: Kpi[] = [
  { icon: <FileCheck size={16} />, label: "Contratti firmati", fonte: "legale", tipo: "n" },
  { icon: <Lock size={16} />, label: "Consensi GDPR", fonte: "legale/privacy", tipo: "perc" },
  { icon: <ShieldCheck size={16} />, label: "HACCP a norma", fonte: "legale", tipo: "perc" },
  { icon: <CalendarClock size={16} />, label: "Scadenze documenti", fonte: "legale", tipo: "n" },
  { icon: <Scale size={16} />, label: "Richieste GDPR aperte", fonte: "privacy", tipo: "n" },
  { icon: <FileText size={16} />, label: "Negozi senza contratto", fonte: "legale", tipo: "n" },
];

// === TECH & AFFIDABILITÀ SITO ===
const TECH_KPI: Kpi[] = [
  { icon: <Server size={16} />, label: "Uptime", fonte: "Vercel/monitor", tipo: "perc" },
  { icon: <AlertTriangle size={16} />, label: "Errori in produzione", fonte: "Vercel/Sentry", tipo: "n" },
  { icon: <Gauge size={16} />, label: "Velocità (LCP)", fonte: "Web Vitals", tipo: "durata" },
  { icon: <Bug size={16} />, label: "Bug aperti", fonte: "tech", tipo: "n" },
  { icon: <Rocket size={16} />, label: "Deploy", fonte: "CI/Vercel", tipo: "n" },
  { icon: <Eye size={16} />, label: "Core Web Vitals ok", fonte: "Web Vitals", tipo: "perc" },
];

// === AUTOMAZIONI & STRUMENTI ===
const AUTOMAZIONI_KPI: Kpi[] = [
  { icon: <Workflow size={16} />, label: "Flussi attivi", fonte: "n8n", tipo: "n" },
  { icon: <Zap size={16} />, label: "Esecuzioni / giorno", fonte: "n8n", tipo: "n" },
  { icon: <Clock size={16} />, label: "Ore risparmiate", fonte: "n8n", tipo: "n" },
  { icon: <Plug size={16} />, label: "Integrazioni (MCP)", fonte: "builder", tipo: "n" },
  { icon: <AlertTriangle size={16} />, label: "Errori automazioni", fonte: "n8n", tipo: "n" },
  { icon: <Cpu size={16} />, label: "Costo AI / mese", fonte: "builder", tipo: "euro" },
];

// === MERCATO & CONCORRENZA === — il mondo fuori che ci influenza
const MERCATO_KPI: Kpi[] = [
  { icon: <Swords size={16} />, label: "Concorrenti monitorati", fonte: "intelligence", tipo: "n" },
  { icon: <Euro size={16} />, label: "Prezzo medio mercato", fonte: "intelligence", tipo: "euro" },
  { icon: <Award size={16} />, label: "Quota di mercato stimata", fonte: "intelligence", tipo: "perc" },
  { icon: <CalendarDays size={16} />, label: "Eventi in arrivo", fonte: "intelligence", tipo: "n" },
  { icon: <Lightbulb size={16} />, label: "Opportunità aperte", fonte: "intelligence", tipo: "n" },
  { icon: <TrendingUp size={16} />, label: "Trend in salita", fonte: "intelligence", tipo: "n" },
];

// === AZIENDA & SQUADRA === — la salute dell'impresa dietro MyCity
const AZIENDA_KPI: Kpi[] = [
  { icon: <PiggyBank size={16} />, label: "Cassa disponibile", fonte: "finanza", tipo: "euro", valore: "cassa_attuale" },
  { icon: <CalendarClock size={16} />, label: "Runway (mesi)", fonte: "finanza", tipo: "n", valore: "runway_mesi" },
  { icon: <Wallet size={16} />, label: "Costi fissi / mese", fonte: "finanza", tipo: "euro", valore: "burn_lordo" },
  { icon: <TrendingDown size={16} />, label: "Burn netto mensile", fonte: "finanza", tipo: "euro", valore: "burn_netto" },
  { icon: <Scale size={16} />, label: "Break-even (ordini/mese)", fonte: "finanza", tipo: "n", valore: "break_even_ordini_mese" },
  { icon: <Percent size={16} />, label: "Margine operativo", fonte: "finanza", tipo: "perc" },
];

// === OBIETTIVI & GOVERNANCE === — come gira la macchina (AD + squadra)
const GOVERNANCE_KPI: Kpi[] = [
  { icon: <Target size={16} />, label: "OKR a target", fonte: "OKR-Squadra", tipo: "perc" },
  { icon: <AlertTriangle size={16} />, label: "KPI in allarme", fonte: "sentinelle", tipo: "n" },
  { icon: <CheckCircle2 size={16} />, label: "Decisioni prese", fonte: "memoria AI", tipo: "n" },
  { icon: <Clock size={16} />, label: "Azioni in attesa di firma", fonte: "memoria AI", tipo: "n" },
  { icon: <History size={16} />, label: "Giri/report fatti", fonte: "memoria AI", tipo: "n" },
  { icon: <Users size={16} />, label: "Senior attivi", fonte: "squadra", tipo: "n" },
];

// Lista piatta (KPI × finestra) per il generatore di prompt per Max.
const ALL_METRICHE: { label: string; periodo: string; chiave?: string; tipo?: Tipo }[] = [
  ...[
    ...MARKETPLACE_KPI,
    ...FINANZA_KPI,
    ...CONTABILITA_KPI,
    ...GROWTH_KPI,
    ...CLIENTI_KPI,
    ...CRO_KPI,
    ...SUPPORTO_KPI,
    ...NEGOZI_KPI,
    ...ADS_KPI,
    ...SEO_KPI,
    ...SOCIAL_KPI,
    ...PR_KPI,
    ...CONSEGNE_KPI,
    ...RIDER_KPI,
    ...TRUST_KPI,
    ...LEGALE_KPI,
    ...TECH_KPI,
    ...AUTOMAZIONI_KPI,
    ...MERCATO_KPI,
    ...AZIENDA_KPI,
    ...GOVERNANCE_KPI,
  ].flatMap((k) => [
    { label: k.label, periodo: "oggi", chiave: k.oggi, tipo: k.tipo },
    { label: k.label, periodo: "7 giorni", chiave: k.sett, tipo: k.tipo },
    { label: k.label, periodo: "30 giorni", chiave: k.mese, tipo: k.tipo },
  ]),
  ...SALUTE_KPI.map((k) => ({ label: k.label, periodo: "adesso", chiave: k.valore, tipo: k.tipo })),
];

// Le categorie del cockpit "I numeri di oggi", in ordine e raggruppate per
// macro-area (gruppo). Coprono TUTTE le sfere che riguardano e influenzano
// MyCity e l'azienda. Ognuna è una tendina.
type CategoriaNum = { gruppo: string; emoji: string; titolo: string; sottotitolo: string; kpis: Kpi[]; snapshot?: boolean };
const CATEGORIE_NUMERI: CategoriaNum[] = [
  // — Panoramica
  { gruppo: "Panoramica", emoji: "🩺", titolo: "Salute adesso", sottotitolo: "La foto dell'azienda in questo momento — già collegata ai dati reali.", kpis: SALUTE_KPI, snapshot: true },
  // — Soldi & vendite
  { gruppo: "Soldi & vendite", emoji: "📦", titolo: "Marketplace", sottotitolo: "Ordini, incassi, clienti, carrelli, consegne e negozi.", kpis: MARKETPLACE_KPI },
  { gruppo: "Soldi & vendite", emoji: "💶", titolo: "Finanza & margini", sottotitolo: "Commissioni, margini, payout, rimborsi e incasso netto — con Stripe e i costi.", kpis: FINANZA_KPI },
  { gruppo: "Soldi & vendite", emoji: "🧾", titolo: "Contabilità & fisco", sottotitolo: "Fatture, IVA, riconciliazioni e scadenze fiscali.", kpis: CONTABILITA_KPI },
  { gruppo: "Soldi & vendite", emoji: "🚀", titolo: "Growth & monetizzazione", sottotitolo: "Esperimenti, upsell, fee e leve per aumentare i ricavi.", kpis: GROWTH_KPI },
  // — Clienti & domanda
  { gruppo: "Clienti & domanda", emoji: "🤝", titolo: "Clienti & retention (CRM)", sottotitolo: "Riordino, churn, valore cliente, email e referral.", kpis: CLIENTI_KPI },
  { gruppo: "Clienti & domanda", emoji: "🛒", titolo: "Conversione & funnel", sottotitolo: "Conversione, carrello/checkout, A/B test — con PostHog/GA4.", kpis: CRO_KPI },
  { gruppo: "Clienti & domanda", emoji: "🎧", titolo: "Supporto & soddisfazione", sottotitolo: "Ticket, tempi di risposta, CSAT, NPS e reclami.", kpis: SUPPORTO_KPI },
  // — Offerta
  { gruppo: "Offerta", emoji: "🏪", titolo: "Negozi & catalogo", sottotitolo: "Negozi in calo, prodotti, esauriti e categorie — con catalogo e health negozi.", kpis: NEGOZI_KPI },
  // — Acquisizione & voce
  { gruppo: "Acquisizione & voce", emoji: "📢", titolo: "Pubblicità (Ads)", sottotitolo: "Spesa, ROAS, CPA, click e impression — con Meta/Google/TikTok Ads.", kpis: ADS_KPI },
  { gruppo: "Acquisizione & voce", emoji: "🔍", titolo: "SEO & traffico", sottotitolo: "Visite, posizionamento Google e scheda Business.", kpis: SEO_KPI },
  { gruppo: "Acquisizione & voce", emoji: "📱", titolo: "Social & contenuti", sottotitolo: "Follower, engagement, reach, post e reel.", kpis: SOCIAL_KPI },
  { gruppo: "Acquisizione & voce", emoji: "🗞️", titolo: "Stampa, partnership & istituzioni", sottotitolo: "Uscite stampa, influencer, bandi e alleanze locali.", kpis: PR_KPI },
  // — Operazioni & consegne
  { gruppo: "Operazioni & consegne", emoji: "🛵", titolo: "Consegne & puntualità", sottotitolo: "Puntualità, ritardi, tempi di preparazione e consegna.", kpis: CONSEGNE_KPI },
  { gruppo: "Operazioni & consegne", emoji: "🚴", titolo: "Rider & flotta", sottotitolo: "Rider attivi, turni, ordini per rider, costo e zone scoperte.", kpis: RIDER_KPI },
  // — Fondamenta
  { gruppo: "Fondamenta", emoji: "🛡️", titolo: "Fiducia & sicurezza", sottotitolo: "Frodi, recensioni false, account sospesi, dispute e sicurezza.", kpis: TRUST_KPI },
  { gruppo: "Fondamenta", emoji: "⚖️", titolo: "Legale & privacy", sottotitolo: "Contratti, consensi GDPR, HACCP e scadenze documenti.", kpis: LEGALE_KPI },
  { gruppo: "Fondamenta", emoji: "🛠️", titolo: "Tech & affidabilità", sottotitolo: "Uptime, errori in produzione, velocità e bug del sito.", kpis: TECH_KPI },
  { gruppo: "Fondamenta", emoji: "🤖", titolo: "Automazioni & strumenti", sottotitolo: "Flussi n8n, esecuzioni, ore risparmiate e integrazioni (MCP).", kpis: AUTOMAZIONI_KPI },
  { gruppo: "Fondamenta", emoji: "🔎", titolo: "Mercato & concorrenza", sottotitolo: "Concorrenti, prezzi, quota, eventi e opportunità di mercato.", kpis: MERCATO_KPI },
  // — Azienda
  { gruppo: "Azienda", emoji: "🏢", titolo: "Azienda & squadra", sottotitolo: "Cassa, runway, costi fissi, break-even e margine operativo.", kpis: AZIENDA_KPI },
  { gruppo: "Azienda", emoji: "🎯", titolo: "Obiettivi & governance", sottotitolo: "OKR, allarmi, decisioni, azioni in attesa e ritmo della squadra.", kpis: GOVERNANCE_KPI },
];
// Aperte di default: i due blocchi con più dati reali.
// Tutte le categorie chiuse di default: si vede una lista pulita, apri solo ciò che serve.
const NUM_DEFAULT_APERTE: string[] = [];

function formatta(v: any, tipo?: Tipo): string {
  if (v === undefined || v === null) return "—";
  if (tipo === "euro") return "€ " + Number(v).toLocaleString("it-IT", { maximumFractionDigits: 2 });
  if (tipo === "durata") {
    const min = Number(v);
    if (!min) return "—";
    return min >= 60 ? `${Math.floor(min / 60)}h ${Math.round(min % 60)}m` : `${Math.round(min)} min`;
  }
  if (tipo === "stelle") {
    const r = Number(v);
    return r > 0 ? `${r}/5` : "—";
  }
  if (tipo === "perc") return `${Number(v)}%`;
  return String(v);
}

// Tempo relativo ("5 min fa") + orario esatto, così si sa con precisione QUANDO.
// Oggi → "5 min fa · 14:32"; più vecchio → "3 g fa · 24/06 14:32". Fuso Europe/Rome.
function fa(iso: string | null): string {
  if (!iso) return "mai";
  // Le date del fallback-vault sono wall-clock di Piacenza senza fuso (es. "2026-06-27 00:48"):
  // ancorale a Europe/Rome, altrimenti new Date() le legge come ora locale (UTC su Vercel) e il tempo
  // relativo finisce nel "futuro" → ogni briefing mostrerebbe "poco fa" per 1-2h. Gli ISO veri restano tali.
  const d = new Date(vaultToIso(iso));
  const ms = d.getTime();
  if (Number.isNaN(ms)) return "mai";
  const sec = Math.max(0, (Date.now() - ms) / 1000);
  const rel =
    sec < 90 ? "poco fa" : sec < 3600 ? `${Math.round(sec / 60)} min fa` : sec < 86400 ? `${Math.round(sec / 3600)} h fa` : `${Math.round(sec / 86400)} g fa`;
  try {
    const giorno = (x: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(x);
    const opts: Intl.DateTimeFormatOptions = { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" };
    if (giorno(d) !== giorno(new Date())) {
      opts.day = "2-digit";
      opts.month = "2-digit";
    }
    return `${rel} · ${new Intl.DateTimeFormat("it-IT", opts).format(d)}`;
  } catch {
    return rel;
  }
}

type Vista =
  | "plancia"
  | "azioni"
  | "lavori"
  | "cervello"
  | "salute-sito"
  | "auto-coscienza"
  | "numeri"
  | "analisi-report"
  | "memoria"
  | "persone"
  | "operazioni"
  | "mondo"
  | "intelligence"
  | "assistente"
  | "contenuti"
  | "esplora"
  | "report"
  | "storico";

/**
 * 🛟 LA RETE DI SICUREZZA DELL'AREA (AR-607).
 *
 * Il difetto: l'unica rete stava alla radice della pagina. Bastava un dato storto in UNA casella —
 * una data che non è una data, una lista che è arrivata come testo — e Next portava via TUTTO:
 * testata, menù, aree, chat. Al loro posto compariva la faccina 😕 che intanto scriveva «Il resto
 * del Pannello funziona». Non era vero: non restava niente. Una schermata di guasto che promette
 * più di quello che è rimasto è peggio di una che tace, perché manda a cercare una via d'uscita che
 * non c'è.
 *
 * Adesso l'errore di un'area si ferma DENTRO l'area: il menù, la testata e la chat restano al loro
 * posto, e da lì si va da un'altra parte. La promessa torna vera, e non perché l'abbiamo riscritta:
 * perché adesso il resto del Pannello c'è davvero.
 *
 * Il testo non è scritto qui: lo decide `messaggioGuasto` in lib/stato-card.ts, dove una prova
 * verifica che una promessa non possa mai essere più larga dell'ambito. Qui restano solo le mani.
 */
class ReteArea extends Component<{ nome: string; children: ReactNode }, { caduta: boolean; pezzoMancante: boolean }> {
  constructor(p: { nome: string; children: ReactNode }) {
    super(p);
    this.state = { caduta: false, pezzoMancante: false };
  }
  static getDerivedStateFromError(errore: unknown) {
    // Se a cadere è il download del pezzo dell'area (non il suo codice), rimontarla non basta:
    // `next/dynamic` si ricorda il fallimento. «Riprova» allora ricarica la pagina (vedi sotto).
    return { caduta: true, pezzoMancante: ePezzoMancante(errore) };
  }
  componentDidCatch(errore: unknown) {
    // In console resta tutto, per quando serve capire davvero.
    console.error(`[Cabina] l'area «${this.props.nome}» è caduta:`, errore);
  }
  render() {
    if (!this.state.caduta) return this.props.children;
    const g = messaggioGuasto("casella", this.props.nome);
    return (
      <div role="alert" data-test="area-caduta" className="card p-6 space-y-3">
        <div className="text-2xl" aria-hidden="true">😕</div>
        <h2 className="t-sez">{g.titolo}</h2>
        <p className="t-corpo">{g.promessa}</p>
        <button
          onClick={() => {
            if (this.state.pezzoMancante) window.location.reload();
            else this.setState({ caduta: false, pezzoMancante: false });
          }}
          className="inline-flex items-center gap-1.5 min-h-[44px] bg-brand text-white text-[13px] font-medium px-3.5 py-2 rounded-xl shadow-card hover:bg-brand-dark transition"
        >
          Riprova
        </button>
      </div>
    );
  }
}

export default function Dashboard() {
  const [vista, setVista] = useState<Vista>("plancia");
  // Sidebar a sinistra, richiudibile e BLOCCATA: non scorre con la pagina (sticky sotto la
  // testata su desktop, drawer sotto la testata su telefono) e non copre mai la barra in alto.
  // Su desktop parte aperta, su telefono chiusa.
  const [navAperta, setNavAperta] = useState(true);
  // AR-222 — sotto lg il menù è un drawer SOPRA la pagina (il velo è `lg:hidden`), da lì il gesto
  // indietro e Esc devono chiuderlo; da lg in su è una colonna sticky che non copre niente, e
  // chiuderla col tasto indietro sarebbe una sorpresa. Va ricalcolato al ridimensionamento: la
  // finestra cambia, e un valore letto una volta sola al mount mentirebbe da lì in poi.
  const [sottoLg, setSottoLg] = useState(false);
  // Velocità (perf home, 25/11/2026): finché il browser non ha misurato la finestra, la posizione
  // del menù la decide il CSS (chiuso sotto lg, aperto da lg in su) invece di `navAperta`, che parte
  // `true`. Prima sul telefono l'HTML del server arrivava col menù APERTO sopra la home e il velo
  // scuro, che si chiudevano solo dopo il caricamento del JavaScript: un lampo visibile, e il menù
  // fisso che cambiava altezza era il salto più grande che Lighthouse contava (0,06).
  const [navMisurata, setNavMisurata] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    setNavAperta(window.innerWidth >= 1024);
    setNavMisurata(true);
    const mq = window.matchMedia("(max-width: 1023.98px)");
    const applica = () => setSottoLg(mq.matches);
    applica();
    mq.addEventListener("change", applica);
    return () => mq.removeEventListener("change", applica);
  }, []);
  // Altezza VERA della testata → CSS var --altezza-testata: menù, linguetta e velo del
  // drawer partono esattamente sotto la barra. Misurata (non stimata) perché la testata
  // può cambiare altezza (pill di stato, wrap, zoom); fallback 69px in globals.css.
  const headerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const misura = () =>
      document.documentElement.style.setProperty(
        "--altezza-testata",
        `${Math.ceil(el.getBoundingClientRect().height)}px`
      );
    misura();
    const ro = new ResizeObserver(misura);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Conversazioni: cassetto a scomparsa da SINISTRA dentro la chat (stile Claude).
  // Su desktop è un pannello laterale; su telefono riempie tutta la chat.
  const [convDrawerAperto, setConvDrawerAperto] = useState(false);
  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const [ultimoAt, setUltimoAt] = useState<string | null>(null);
  const [datiAggiornatiAt, setDatiAggiornatiAt] = useState<number | null>(null);
  // AR-237 — l'ETÀ DEL DATO, separata dall'ora in cui il Pannello ha chiesto. `datiAggiornatiAt` è
  // l'orologio del browser: dice che la Cabina è viva, NON che il dato è fresco. La targhetta in
  // testa mostra questa, che viene dal dato stesso (l'ultimo briefing servito da /api/stato).
  const [datiAl, setDatiAl] = useState<string | null>(null);
  const [memoria, setMemoria] = useState(false);
  const [vivo, setVivo] = useState(false);
  const [workerVivo, setWorkerVivo] = useState<boolean | null>(null);
  const [adInPausa, setAdInPausa] = useState(false);
  const [giri, setGiri] = useState(0);
  const [metriche, setMetriche] = useState<Record<string, any> | null>(null);
  // Quali categorie dei numeri sono aperte. Di default Salute + Marketplace
  // (i dati reali subito sott'occhio); le altre chiuse → meno scroll.
  const [catAperte, setCatAperte] = useState<Set<string>>(() => new Set(NUM_DEFAULT_APERTE));
  const toggleCat = (t: string) =>
    setCatAperte((s) => {
      const n = new Set(s);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n;
    });
  const tutteCatAperte = catAperte.size === CATEGORIE_NUMERI.length;
  const toggleTutteCat = () =>
    setCatAperte(tutteCatAperte ? new Set() : new Set(CATEGORIE_NUMERI.map((c) => c.titolo)));

  const [messages, setMessages] = useState<Msg[]>([]);
  const [diario, setDiario] = useState<DiarioVoce[]>([]);
  const [lavori, setLavori] = useState<Lavoro[]>([]);
  const [conteggiLavori, setConteggiLavori] = useState<{ coda: number; archivio: number }>({ coda: 0, archivio: 0 });
  const [archivioLimit, setArchivioLimit] = useState(100);
  const [archivioHasMore, setArchivioHasMore] = useState(false);
  const [caricamentoArchivio, setCaricamentoArchivio] = useState(false);
  const [conversazioni, setConversazioni] = useState<Conversazione[]>([]);
  const [convId, setConvId] = useState<string | null>(null);
  const [convServer, setConvServer] = useState(false);
  // AR-400 — l'ultimo salvataggio della chat è finito sul server? `true` = no, vive solo qui.
  // Non è la stessa cosa di `convServer` (che dice se la memoria è collegata): un POST può fallire
  // con la memoria collegata, ed era esattamente il caso in cui il Pannello diceva «salvata».
  const [chatSoloLocale, setChatSoloLocale] = useState(false);
  const [convSel, setConvSel] = useState<string[]>([]);
  // Pin (graffetta): ID delle conversazioni fissate in cima — localStorage
  const [convPinnate, setConvPinnate] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    try { return new Set(JSON.parse(localStorage.getItem("mycity_conv_pin") || "[]")); }
    catch { return new Set(); }
  });
  // Badge non letto: mappa id → timestamp ultima lettura — localStorage
  const [convLette, setConvLette] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try { return JSON.parse(localStorage.getItem("mycity_conv_lette") || "{}"); }
    catch { return {}; }
  });
  // Impronta ultima risposta letta (evita pallino che torna dopo poll senza nuovo testo)
  const [convLetteFp, setConvLetteFp] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try { return JSON.parse(localStorage.getItem("mycity_conv_lette_fp") || "{}"); }
    catch { return {}; }
  });
  const [base, setBase] = useState<{ titoli: string[]; testo: string } | null>(null);
  const [caricato, setCaricato] = useState(false);
  const bozzaChatRef = useRef("");
  const chatInputRef = useRef<BarraScritturaChatHandle>(null);
  // 24/7 (2°): "assistente" (vista intera) e "fluttuante/workerFull" possono restare montati
  // ENTRAMBI insieme (vista==="assistente" mentre chatFluttuante/workerFull è aperto sopra) —
  // due BarraScritturaChat vive contemporaneamente, ciascuna col proprio lock locale: il lock
  // per-istanza di PR #531 non bastava a fermare un doppio invio tra le DUE superfici. Lock
  // condiviso qui, passato a entrambe, così un invio blocca anche l'altra istanza.
  const invioChatBloccatoRef = useRef(false);
  const [hintInvio, setHintInvio] = useState("Invio = invia · Maiusc+Invio = a capo");
  const [ascoltando, setAscoltando] = useState(false);
  const [avvisoVoce, setAvvisoVoce] = useState("");
  function dettaVoce() {
    avviaDettatura({
      onTesto: (t) => {
        const cur = chatInputRef.current?.getTesto() ?? bozzaChatRef.current;
        chatInputRef.current?.setTesto(cur ? `${cur} ${t}` : t);
      },
      onStato: (s) => setAscoltando(s === "ascolta"),
      onAvviso: setAvvisoVoce,
    });
  }
  const [loading, setLoading] = useState(false);
  // 📎 Foto/file allegati al prossimo messaggio della chat (condivisi tra chat intera e fluttuante:
  // è visibile una superficie sola per volta). Vengono caricati sullo storage in mandaAlCervello.
  const [allegatiChat, setAllegatiChat] = useState<File[]>([]);
  const [allegatiAvviso, setAllegatiAvviso] = useState("");
  function aggiungiAllegatiChat(lista: FileList | null) {
    if (!lista || lista.length === 0) {
      setAllegatiAvviso("La foto non è arrivata — riprova o scegline un'altra.");
      return;
    }
    setAllegatiAvviso("");
    setAllegatiChat((prev) => [...prev, ...Array.from(lista)].slice(0, 6));
  }
  function togliAllegatoChat(i: number) {
    setAllegatiChat((prev) => prev.filter((_, idx) => idx !== i));
  }
  const endRef = useRef<HTMLDivElement>(null);
  const chatFabEndRef = useRef<HTMLDivElement>(null);
  // 📜 "Segui in fondo" solo se sei GIÀ in fondo: se sei salito a rileggere la chat,
  // una nuova risposta NON ti strappa giù (resti dove stai leggendo). I ref tengono
  // lo stato PRIMA che arrivi il nuovo messaggio (l'onScroll aggiorna, l'effect legge).
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const chatFabBoxRef = useRef<HTMLDivElement>(null);
  const stickFullRef = useRef(true);
  const stickFabRef = useRef(true);
  // Quando si cambia/carica una conversazione, forza lo scroll al fondo
  // anche se stickFullRef è false (l'utente era risalito nella chat precedente).
  const forzaScrollRef = useRef(false);
  /** Finestra in cui ogni resize/aggiornamento messaggi tiene la chat in fondo (markdown + sync post-drawer). */
  const scrollForzaUntilRef = useRef(0);
  /** Dopo scelta dal cassetto: lo scroll a 120ms scatta prima che finisca l'animazione drawer (200ms) → torni in cima. */
  const scrollDopoDrawerRef = useRef(false);
  const [scrollConvTick, setScrollConvTick] = useState(0);
  function attivaScrollConvApertura() {
    scrollForzaUntilRef.current = Date.now() + 3000;
    forzaScrollRef.current = true;
    scrollDopoDrawerRef.current = true;
    stickFabRef.current = true;
    stickFullRef.current = true;
    setScrollConvTick((n) => n + 1);
  }
  function scrollChatAlFondo(forza: boolean) {
    const el = scrollBoxRef.current;
    const fab = chatFabBoxRef.current;
    if (el && (forza || stickFullRef.current)) {
      el.scrollTop = el.scrollHeight;
      endRef.current?.scrollIntoView({ block: "end" });
    }
    if (fab && (forza || stickFabRef.current)) {
      fab.scrollTop = fab.scrollHeight;
      chatFabEndRef.current?.scrollIntoView({ block: "end" });
    }
  }
  function vicinoAlFondo(el: HTMLElement | null) {
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  }
  // 🔧 Fix universale chat (v5):
  // ① quando apri l'Assistente vai all'ULTIMO messaggio, non all'inizio;
  // ② a ogni messaggio nuovo segui il fondo SOLO se eri già in fondo (stickFullRef/stickFabRef,
  //    aggiornati dall'onScroll): chi è risalito a rileggere non viene mai strappato giù.
  // ③ quando carichi/cambi conversazione (forzaScrollRef=true), vai sempre all'ultimo.
  // ④ riapri la chat fluttuante → il pannello si rimonta: scroll all'ultimo (effetto su chatFluttuante).
  useEffect(() => setHintInvio(hintInvioChat()), []);
  useEffect(() => {
    if (vista !== "assistente") return;
    requestAnimationFrame(() => {
      const el = scrollBoxRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, [vista]);
  useEffect(() => {
    const forza = forzaScrollRef.current || Date.now() < scrollForzaUntilRef.current;
    forzaScrollRef.current = false;
    scrollChatAlFondo(forza);
    requestAnimationFrame(() => requestAnimationFrame(() => scrollChatAlFondo(forza)));
    const scroll = () => scrollChatAlFondo(forza);
    const timers = [120, 280, 500, 900].map((ms) => setTimeout(scroll, ms));
    return () => timers.forEach(clearTimeout);
  }, [messages]);
  // Cambio conversazione → fondo + osserva altezza (markdown/sync post-drawer allungano il thread dopo il primo scroll).
  useEffect(() => {
    if (!convId) return;
    const forza = true;
    scrollChatAlFondo(forza);
    requestAnimationFrame(() => requestAnimationFrame(() => scrollChatAlFondo(forza)));
    const timers = [120, 280, 500, 900, 1500].map((ms) => setTimeout(() => scrollChatAlFondo(forza), ms));
    const obs: ResizeObserver[] = [];
    for (const node of [scrollBoxRef.current, chatFabBoxRef.current]) {
      if (!node) continue;
      const ro = new ResizeObserver(() => scrollChatAlFondo(true));
      ro.observe(node);
      obs.push(ro);
    }
    const stop = setTimeout(() => obs.forEach((o) => o.disconnect()), 3200);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(stop);
      obs.forEach((o) => o.disconnect());
    };
  }, [convId, scrollConvTick]);
  // 💬 Chat fluttuante ("Parla con l'AD") da ogni area: riusa la STESSA conversazione (messages/input/mandaAlCervello).
  const [chatFluttuante, setChatFluttuante] = useState(false);
  // 🤖 "Worker" a SCHERMO INTERO: la stessa chat (messaggi + barra) ma come pagina sovrapposta piena.
  // Riusa l'overlay della chat fluttuante, solo con contenitore fullscreen e barra "assistente" (identica).
  const [workerFull, setWorkerFull] = useState(false);
  const workerAperto = chatFluttuante || workerFull;
  // AR-674 — il gestore centrale dell'indietro è registrato una volta sola (dipendenze vuote): per
  // sapere se il Worker è aperto NEL MOMENTO in cui timbra una voce gli serve un ref, non la
  // variabile del render in cui è nato.
  const workerApertoRef = useRef(workerAperto);
  workerApertoRef.current = workerAperto;
  // `storia: false` quando l'apertura È GIÀ una navigazione (ripristino da popstate): timbrare
  // un'altra voce lì dentro impilerebbe cronologia a ogni «indietro» e il tasto non uscirebbe più.
  const apriWorkerPopup = useCallback((full = false, storia = true) => {
    setWorkerFull(full);
    setChatFluttuante(!full);
    // AR-218 — timbra una voce di cronologia con `overlay: "worker"`. Senza, il gesto indietro del
    // telefono — che È il tasto «chiudi» universale — non aveva niente da riportare indietro: muoveva
    // solo la vista sotto, lasciando il Worker piantato sopra. Fondiamo con lo state esistente perché
    // Next tiene i suoi internals di routing lì dentro (stessa cautela di vaiSub in lib/nav.ts).
    if (!storia || typeof window === "undefined") return;
    try {
      const grezzo = window.history.state || {};
      if (grezzo.overlay !== "worker") {
        // AR-606 — prima di timbrare si spogliano i marcatori ereditati (il `strato` di un pannello
        // già chiuso, che `history.state` si porta dietro anche dopo un ricaricamento): la voce nuova
        // deve dire UNA cosa sola, «qui è aperto il Worker». Gli internals di Next restano dentro.
        // AR-674 — il marcatore si passa alla porta, non si aggiunge dopo: così ogni timbro di
        // questo file ha come argomento una porta dichiarata, e non un oggetto scritto lì per lì
        // che domani qualcuno riempirà con quello che si trova in mano.
        window.history.pushState(
          voceDiNavigazione(grezzo, { overlay: "worker" }),
          "",
          window.location.pathname + window.location.search,
        );
      }
    } catch {}
  }, []);
  // 🔊 Live voce (senza API): il worker legge ad alta voce le risposte (sintesi vocale del browser).
  const [voceWorker, setVoceWorker] = useState(false);
  const ultimoParlatoRef = useRef<string | null>(null);
  // 🔍 Ricerca nel cassetto conversazioni.
  // AR-249 — qui vive SOLO la ricerca «attiva», cioè quella che ha già filtrato. La stringa che si
  // sta scrivendo sta dentro la casella (`CasellaRicercaConv`), che ha il suo stato e aspetta una
  // pausa di battuta prima di consegnarla: prima ogni singola lettera ridisegnava tutta la pagina.
  const [convRicercaAttiva, setConvRicercaAttiva] = useState("");
  // ⚡ Finestra "Skill & comandi" dentro la chat (condivisa: chat intera e fluttuante non sono mai visibili insieme).
  // Worker popup: elenco conv in cassetto sopra la chat (icona ☰ in testata, mobile e desktop).
  const [workerConvAperto, setWorkerConvAperto] = useState(false);
  // AR-222/243 — i tre strati che si aprono sopra la Cabina entrano nel contratto di navigazione:
  // si chiudono col gesto indietro e con Esc come ogni cosa che occupa lo schermo. Prima erano tre
  // booleani e nient'altro, quindi per il browser aprirli non era successo — e l'indietro cambiava
  // l'AREA sotto lasciandoli aperti sopra. Il menù conta solo sotto lg: su desktop è sticky, non
  // sta sopra niente, e chiuderlo col tasto indietro sarebbe una sorpresa.
  useStrato("menu", navAperta && sottoLg, () => setNavAperta(false));
  useStrato("conversazioni", convDrawerAperto, () => setConvDrawerAperto(false));
  useStrato("worker-conversazioni", workerConvAperto, () => setWorkerConvAperto(false));
  // Cassetto Assistente chiuso dopo scelta chat → scroll al fondo post-animazione.
  useEffect(() => {
    if (convDrawerAperto || workerConvAperto) return;
    if (!scrollDopoDrawerRef.current) return;
    scrollDopoDrawerRef.current = false;
    stickFabRef.current = true;
    stickFullRef.current = true;
    scrollForzaUntilRef.current = Date.now() + 3000;
    const scroll = () => scrollChatAlFondo(true);
    requestAnimationFrame(() => requestAnimationFrame(scroll));
    const timers = [240, 450, 800, 1200].map((ms) => setTimeout(scroll, ms));
    return () => timers.forEach(clearTimeout);
  }, [convDrawerAperto, workerConvAperto]);
  // Riapertura FAB: il contenitore scroll si rimonta (condizionale) → torna all'ultimo messaggio.
  useEffect(() => {
    if (!chatFluttuante && !workerFull) return;
    stickFabRef.current = true;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const fab = chatFabBoxRef.current;
        if (fab) fab.scrollTop = fab.scrollHeight;
      });
    });
  }, [chatFluttuante, workerFull]);
  // Lavori chat in attesa di risposta — MAPPA (non più slot singolo): se mandi messaggi
  // in più chat di fila, OGNI risposta viene recuperata e instradata al thread giusto.
  const pendingLavoroChatRef = useRef<Map<string, PendingChat>>(new Map());
  // AR-260 — IL CONFINE DELLA CREAZIONE. `pendingLavoroChatRef` registra un lavoro solo DOPO che la
  // POST è tornata: durante la creazione (che dura quanto la rete, non gli 800 ms del blocco nella
  // barra di scrittura) il sistema è cieco su se stesso, e un secondo messaggio ravvicinato non
  // trova niente da sostituire → nascono due lavori invece di uno che risponde a entrambi.
  // Qui teniamo la creazione MENTRE è in volo: chiave = conversazione, valore = la promessa dell'id.
  // Stessa forma già usata in casa per la conversazione (`creazioneConvInCorsoRef`).
  const creazioneLavoroChatRef = useRef<Map<string, Promise<string | null>>>(new Map());
  const [pendingCount, setPendingCount] = useState(0);
  const lavoroRisoltoChatRef = useRef<Set<string>>(new Set());
  const codaMsgRef = useRef<string[]>([]);
  const loadingRef = useRef(false);
  const convIdRef = useRef<string | null>(null);
  const conversazioniRef = useRef<Conversazione[]>([]);
  const messagesRef = useRef<Msg[]>([]);
  const lavoriRef = useRef<Lavoro[]>([]);
  const convServerRef = useRef(false);
  const sessionGruppoRef = useRef<string | null>(null);
  // ANTI-DOPPIONE conversazioni (25/7): quando la chat è NUOVA (nessun id reale ancora), la
  // creazione della riga su Supabase è una POST. Se due invii partono quasi insieme (doppio tap
  // su superfici diverse, coda messaggi, mini-chat del video live) PRIMA che la prima POST torni
  // e scriva il vero id in convId, ognuno vede "nessun id ancora" e fa la SUA POST: due righe
  // reali con lo stesso primo messaggio (la "chat fantasma" segnalata più volte da Nicola). Questo
  // ref tiene la Promise della creazione in corso: chi arriva mentre è in volo aspetta la STESSA
  // creazione invece di aprirne una seconda.
  const creazioneConvInCorsoRef = useRef<Promise<EsitoSalvataggio> | null>(null);
  const PENDING_CHAT_KEY = "mycity_pending_lavoro";

  // Mirror SINCRONI (assegnati in render, non in useEffect): un useEffect aggiorna il ref DOPO il commit,
  // quindi al cambio-chat convIdRef restava indietro di un tick e una risposta in arrivo veniva instradata
  // (e salvata) nella conversazione SBAGLIATA. Assegnandoli in render restano sempre allineati allo stato.
  convIdRef.current = convId;
  conversazioniRef.current = conversazioni;
  messagesRef.current = messages;
  lavoriRef.current = lavori;
  convServerRef.current = convServer;
  loadingRef.current = loading;
  // AR-605 — tre specchi in più, per lo stesso motivo di quelli sopra. Servono a calcolare il valore
  // nuovo FUORI dall'aggiornamento di stato: dentro, l'effetto collaterale che sta accanto al calcolo
  // (la scrittura in locale, l'invio al server) può partire due volte, perché React quella funzione la
  // può richiamare. La regola vale per chiunque scriva: il calcolo sta nell'updater, l'atto no.
  const convPinnateRef = useRef<Set<string>>(convPinnate);
  convPinnateRef.current = convPinnate;
  const convLetteRef = useRef<Record<string, string>>(convLette);
  convLetteRef.current = convLette;
  const convLetteFpRef = useRef<Record<string, string>>(convLetteFp);
  convLetteFpRef.current = convLetteFp;

  const gruppiConvById = useMemo(() => {
    const m = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
    const map = new Map<string, GruppoLavori>();
    for (const g of raggruppaLavori(lavori, m)) map.set(g.id, g);
    return map;
  }, [lavori]);

  // AR-249 — l'indice di ricerca: titolo + messaggi già in minuscolo, UNA volta per elenco.
  // Prima la minuscola si rifaceva per ogni messaggio di ogni conversazione a ogni battuta.
  const indiceConvRicerca = useMemo(() => indiceRicercaConversazioni(conversazioni), [conversazioni]);

  function persistPendings() {
    try {
      const arr = [...pendingLavoroChatRef.current.values()];
      // localStorage (non sessionStorage): i messaggi della chat vivono in localStorage e sopravvivono
      // al RIAVVIO del browser; se i pending stessero in sessionStorage (cancellato al riavvio) la bolla
      // «sto pensando…» resterebbe eterna, senza nessuno che la risolve. Stessa durata dei messaggi.
      if (arr.length) localStorage.setItem(PENDING_CHAT_KEY, JSON.stringify(arr));
      else localStorage.removeItem(PENDING_CHAT_KEY);
      sessionStorage.removeItem(PENDING_CHAT_KEY); // pulizia del vecchio canale
    } catch {}
    setPendingCount(pendingLavoroChatRef.current.size);
  }
  function aggiungiPendingChat(pend: PendingChat) {
    // AR-258: l'ora di nascita si timbra QUI, al confine unico da cui ogni attesa entra — non nei
    // due chiamanti, che domani potrebbero diventare tre e dimenticarsene.
    pendingLavoroChatRef.current.set(pend.id, { ...pend, creatoIl: pend.creatoIl ?? Date.now() });
    persistPendings();
  }
  function rimuoviPendingChat(lavoroId: string) {
    if (pendingLavoroChatRef.current.delete(lavoroId)) persistPendings();
  }
  function pendingPerConv(convTarget: string | null): boolean {
    if (!convTarget) return false;
    for (const p of pendingLavoroChatRef.current.values()) {
      if (p.targetConvId !== convTarget) continue;
      if (lavoroRisoltoChatRef.current.has(p.id)) continue;
      if (pendingScaduto(p, Date.now())) continue; // AR-258: scaduta = non è più «in corso»
      return true;
    }
    return false;
  }

  // Fonde due versioni dello stesso thread SENZA perdere messaggi: prende la più lunga
  // come base e appende ciò che c'è solo nell'altra. È la difesa contro la race che
  // sovrascriveva la risposta dell'AD con uno snapshot vecchio (solo domanda).
  function mergeThread(a: Msg[], b: Msg[]): Msg[] {
    return mergeThreadMsgs(a, b);
  }

  function rispondiInChat(prev: Msg[], content: string): Msg[] {
    const i = prev.findIndex((m) => m.pending);
    if (i !== -1) {
      const copia = [...prev];
      // Mantiene lo STESSO id della bolla pending: la key React resta invariata e il
      // contenuto non "salta" su un'altra bolla quando arriva la risposta.
      copia[i] = { ...prev[i], role: "assistant", content, pending: false };
      return copia;
    }
    // Nessuna bolla pending (es. si è cambiata chat e si è tornati): guarda SOLO l'ultimo
    // messaggio reale. Se è già una risposta identica → dedup del polling; se è una risposta
    // diversa (il polling aveva sostituito il pending) → aggiornala; se l'ultimo è la domanda
    // dell'utente → ACCODA la risposta. Mai sovrascrivere la risposta di un turno precedente
    // (era il bug: il loop all'indietro saltava la domanda e cancellava la risposta vecchia).
    const last = prev[prev.length - 1];
    if (last && last.role === "assistant" && !last.prompt) {
      if (last.content === content) return prev;
      const copia = [...prev];
      copia[copia.length - 1] = { ...last, role: "assistant", content };
      return copia;
    }
    return [...prev, { id: nuovoIdMsg(), role: "assistant", content }];
  }

  /** Applica la risposta al thread giusto (anche se Nicola ha aperto «Nuova chat» nel frattempo). */
  function aggiornaMessaggiConversazione(targetConvId: string, content: string) {
    // AR-605 — NIENTE EFFETTI COLLATERALI DENTRO UN AGGIORNAMENTO DI STATO.
    // Salvataggio su Supabase e scrittura in locale vivevano dentro l'updater di `setConversazioni`.
    // React può richiamare un updater più di una volta (StrictMode in sviluppo, disegno concorrente):
    // la stessa scrittura partiva doppia. La regola è già scritta in casa nel commento di AR-268 in
    // ParlaCasella; qui era ancora violata. Il nuovo valore si calcola dal ref — che è lo stato
    // com'è ADESSO — e le scritture partono una volta sola, fuori.
    const list = conversazioniRef.current;
    const idx = list.findIndex((c) => c.id === targetConvId);
    if (idx === -1) return;
    const aggiornati = rispondiInChat(list[idx].messaggi, content);
    const nuovaLista = list.map((x, i) =>
      i === idx ? { ...x, messaggi: aggiornati, updated_at: new Date().toISOString() } : x
    );
    setConversazioni(nuovaLista);
    if (!convServer) scriviConvLocali(nuovaLista);
    void persistConversazione(targetConvId, aggiornati);
  }

  /** Mostra un messaggio nel thread giusto (UI attiva o conversazione salvata).
   *  Torna TRUE se la risposta è stata davvero applicata, FALSE se il thread non è raggiungibile
   *  ora (conversazione non ancora nell'elenco): in quel caso il chiamante NON deve marcare il
   *  lavoro come risolto, così riprova al prossimo giro di polling invece di perdere la risposta. */
  function instradaMessaggioChat(targetConvId: string, content: string): boolean {
    if (convIdRef.current === targetConvId) {
      // AR-605 — stessa cura: il salvataggio stava dentro l'updater di `setMessages` e poteva
      // partire doppio. Si calcola dal ref e si salva una volta sola, fuori.
      const nuovi = rispondiInChat(messagesRef.current, content);
      setMessages(nuovi);
      // Persisti ANCHE quando la chat è quella attiva: prima la risposta restava solo
      // nello stato React/localStorage e Supabase teneva la versione senza risposta.
      void persistConversazione(targetConvId, nuovi);
      return true;
    }
    // Chat NON attiva: applicabile solo se la conversazione è già nell'elenco caricato. Se non c'è,
    // aggiornaMessaggiConversazione sarebbe un no-op (idx === -1) → risposta persa. Segnaliamo il fallimento.
    if (!conversazioniRef.current.some((c) => c.id === targetConvId)) return false;
    aggiornaMessaggiConversazione(targetConvId, content);
    return true;
  }

  function applicaRispostaChat(lavoroId: string, content: string, targetConvId: string) {
    if (lavoroRisoltoChatRef.current.has(lavoroId)) return;
    // FIX (bolla «sto pensando…» eterna): marca il lavoro "risolto" e togli il pending SOLO se la
    // risposta è stata DAVVERO applicata. Prima marcava risolto PRIMA di applicare: se la conversazione
    // target non era nell'elenco, l'aggiornamento era un no-op → risposta persa, lavoro chiuso come
    // risolto (niente retry) e bolla eterna. Ora, se non applicabile, resta pendente e riprova al
    // prossimo giro di polling (quando la conversazione si sarà caricata).
    if (!instradaMessaggioChat(targetConvId, content)) return;
    lavoroRisoltoChatRef.current.add(lavoroId);
    rimuoviPendingChat(lavoroId);
    emitSync("memoria");
    emitSync("radiografia");
    emitSync("azioni");
    if (convIdRef.current === targetConvId || !pendingPerConv(convIdRef.current)) setLoading(false);
  }

  /** STREAMING: mentre il lavoro è "in_corso", il worker scrive la risposta parziale in risultato.
   *  Qui la versiamo dentro la bolla "sto pensando" (che resta pending) così Nicola vede il testo
   *  crescere parola-per-parola. Niente persistenza: è transitorio, la versione finale la salva
   *  applicaRispostaChat quando il lavoro è "fatto". */
  function aggiornaPendingParziale(targetConvId: string, parziale: string) {
    if (!parziale) return;
    const rimpiazza = (msgs: Msg[]): Msg[] => {
      const i = msgs.findIndex((x) => x.pending);
      if (i === -1) {
        // Se c'è già una risposta finale (non pending), non creare un duplicato.
        const last = msgs[msgs.length - 1];
        if (last && last.role === "assistant" && !last.pending && !last.prompt) return msgs;
        return [...msgs, { id: nuovoIdMsg(), role: "assistant", content: parziale, pending: true }];
      }
      if (msgs[i].content === parziale) return msgs;
      const copia = [...msgs];
      copia[i] = { ...msgs[i], content: parziale };
      return copia;
    };
    if (convIdRef.current === targetConvId) {
      setMessages((m) => rimpiazza(m));
      if (!loadingRef.current) setLoading(true);
      return;
    }
    setConversazioni((list) => {
      const idx = list.findIndex((c) => c.id === targetConvId);
      if (idx === -1) return list;
      const nuovi = rimpiazza(list[idx].messaggi);
      if (nuovi === list[idx].messaggi) return list;
      return list.map((x, k) => (k === idx ? { ...x, messaggi: nuovi } : x));
    });
  }

  /** Risolve TUTTI i lavori chat pendenti che risultano finiti (anche di altre conversazioni). */
  function risolviLavoriPendenti(lavoriLista: Lavoro[]) {
    for (const pend of [...pendingLavoroChatRef.current.values()]) {
      const l = lavoriLista.find((x) => x.id === pend.id);
      if (!l) continue;
      if (l.stato !== "fatto" && l.stato !== "errore") {
        // ancora in lavorazione: se c'è già del testo parziale, mostralo crescere.
        if (l.stato === "in_corso" && l.risultato) aggiornaPendingParziale(pend.targetConvId, l.risultato);
        continue;
      }
      // .trim() allineato a messaggiDaLavoro(): senza, un risultato con solo spazi/a-capo in coda
      // veniva applicato "grezzo" qui ma "pulito" nella ricostruzione da Lavori (continuaConversazione/
      // apriChatDaGruppo) → due stringhe diverse per la STESSA risposta, che la dedup per uguaglianza
      // esatta (mergeThreadMsgs) non riconosceva come lo stesso messaggio → bolla doppia al cambio chat.
      const testo = (l.risultato || "").trim() || (l.stato === "errore" ? "🔄 Non è partita al primo colpo — la trovi come «da riapprovare» nell'area Lavori: un clic e riparte." : MSG_RISPOSTA_VUOTA);
      applicaRispostaChat(pend.id, testo, pend.targetConvId);
    }
  }

  function aggiungiDiario(tipo: DiarioVoce["tipo"], titolo: string, testo: string) {
    setDiario((d) => [{ id: Date.now() + Math.random(), at: new Date().toISOString(), tipo, titolo, testo }, ...d].slice(0, 200));
    // Salva anche nel database di memoria (server-side): resta dopo il refresh e su ogni dispositivo.
    fetch("/api/diario", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, titolo, testo }),
    }).catch(() => {});
  }
  // --- Conversazioni: ricordare e riprendere le chat ---
  function titoloDa(msgs: Msg[]): string {
    return titoloConversazioneDa(msgs);
  }
  function leggiConvLocali(): Conversazione[] {
    try {
      return JSON.parse(localStorage.getItem("mycity_conversazioni") || "[]");
    } catch {
      return [];
    }
  }
  function scriviConvLocali(list: Conversazione[]) {
    try {
      localStorage.setItem("mycity_conversazioni", JSON.stringify(list.slice(0, 100)));
    } catch {}
  }
  function togglePin(id: string) {
    // AR-605 — il calcolo resta uguale, gli atti escono dall'updater (vedi i tre specchi in alto).
    const n = new Set(convPinnateRef.current);
    if (n.has(id)) n.delete(id); else n.add(id);
    const arr = [...n];
    setConvPinnate(n);
    try { localStorage.setItem("mycity_conv_pin", JSON.stringify(arr)); } catch {}
    if (convServerRef.current) accodaSyncConvMeta(undefined, arr);
  }
  /** Timestamp minimo per «letta»: deve coprire conversazione + lavori collegati, altrimenti il poll li rende di nuovo «non letti». */
  function tsLettaPerConv(id: string): string {
    const c = conversazioniRef.current.find((x) => x.id === id);
    const m = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
    const g = raggruppaLavori(lavoriRef.current, m).find((x) => x.id === id);
    return c ? tsConvAggiornato(c, g) : new Date().toISOString();
  }
  function segnaLetta(id: string, at?: string) {
    // Includi «adesso»: dopo persistConversazione l'updated_at può crescere un tick DOPO
    // segnaLetta se il ref non è ancora aggiornato — senza now il pallino torna al prossimo poll.
    const base = tsLettaPerConv(id);
    const ora = tsMaxIso(at ? tsMaxIso(at, base) : base, new Date().toISOString());
    const c = conversazioniRef.current.find((x) => x.id === id);
    const m = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
    const g = raggruppaLavori(lavoriRef.current, m).find((x) => x.id === id);
    const fp = c ? fpUltimaRisposta(c, g) : "";
    // AR-605 — calcolo dentro, atti fuori: la scrittura in locale e l'invio al server partivano da
    // dentro l'updater e potevano partire doppi.
    const lette = convLetteRef.current;
    if (!(lette[id] && new Date(lette[id]).getTime() >= new Date(ora!).getTime())) {
      const n = { ...lette, [id]: ora! };
      setConvLette(n);
      try { localStorage.setItem("mycity_conv_lette", JSON.stringify(n)); } catch {}
      if (convServerRef.current) accodaSyncConvMeta(n);
    }
    if (fp && convLetteFpRef.current[id] !== fp) {
      const n = { ...convLetteFpRef.current, [id]: fp };
      setConvLetteFp(n);
      try { localStorage.setItem("mycity_conv_lette_fp", JSON.stringify(n)); } catch {}
    }
  }
  /** Segna letta la chat aperta (es. chiudo la finestra o passo ad altra area). */
  function segnaLettaChatAttiva() {
    const id = convIdRef.current;
    if (id) segnaLetta(id);
  }
  /**
   * AR-218 — l'UNICA porta d'uscita dal Worker: X, Esc, velo e gesto indietro chiamano questa.
   * Prima ogni via d'uscita aveva la sua copia della chiusura e bastava che una fosse rotta (o
   * assente, come a schermo intero) perché non ci fosse modo di uscire.
   */
  function chiudiWorker() {
    segnaLettaChatAttiva();
    setWorkerConvAperto(false);
    setChatFluttuante(false);
    setWorkerFull(false);
    // Consuma la voce di cronologia timbrata all'apertura, così un successivo «indietro» torna alla
    // pagina precedente e non a uno stato in cui il Worker sembra dover riaprirsi.
    try {
      if (typeof window !== "undefined" && window.history.state?.overlay === "worker") window.history.back();
    } catch {}
  }
  /** Una tantum: chat storiche con risposta AD → già viste (niente pallini su tutto). v3 include lavori. */
  function migraConvLetteBaseline(list: Conversazione[], gruppi: Map<string, GruppoLavori>) {
    try {
      if (localStorage.getItem("mycity_conv_lette_baseline_v3")) return;
      const lette = JSON.parse(localStorage.getItem("mycity_conv_lette") || "{}") as Record<string, string>;
      const fpMap = JSON.parse(localStorage.getItem("mycity_conv_lette_fp") || "{}") as Record<string, string>;
      let changed = false;
      for (const c of list) {
        const g = gruppi.get(c.id);
        const fp = fpUltimaRisposta(c, g);
        if (!fp) continue;
        if (!fpMap[c.id]) {
          fpMap[c.id] = fp;
          changed = true;
        }
        if (!lette[c.id]) {
          lette[c.id] = tsUltimoAssistantFinale(c, g) || c.updated_at;
          changed = true;
        }
      }
      if (changed) {
        localStorage.setItem("mycity_conv_lette", JSON.stringify(lette));
        localStorage.setItem("mycity_conv_lette_fp", JSON.stringify(fpMap));
        setConvLette(lette);
        setConvLetteFp(fpMap);
      }
      localStorage.setItem("mycity_conv_lette_baseline_v3", "1");
    } catch {}
  }

  // Salva/aggiorna una conversazione (database se disponibile, altrimenti locale).
  // Non cambia la conversazione "attiva": restituisce solo l'id salvato.
  // ANTI-RACE: prima di salvare, fonde con la versione già in memoria — uno snapshot
  // vecchio (es. al cambio chat) non può più sovrascrivere una risposta arrivata dopo.
  //
  // AR-400 — «salvata» si dice SOLO se il server l'ha presa. Prima questa funzione restituiva un id
  // anche quando non aveva salvato niente: il ripiego locale `loc_…` tornava con lo stesso tipo del
  // successo, quindi nessuno dei chiamanti poteva distinguerli — la chat diceva «salvata» e cambiando
  // dispositivo non c'era. Ora torna `{id, suServer}` (come la gemella di parla.ts) e la decisione
  // «è confermata?» sta in `esitoSalvataggioConversazione`, che passa da `scritturaConfermata`:
  // trasporto E corpo, così un `{ok:false}` servito con HTTP 200 non passa più per un successo.
  async function persistConversazione(id: string | null, msgs: Msg[]): Promise<EsitoSalvataggio> {
    let reali = messaggiConversazioneSalvabili(msgs);
    if (reali.length === 0) return { id, suServer: false };
    let esistente: Conversazione | undefined;
    if (id) {
      esistente = conversazioniRef.current.find((c) => c.id === id);
      if (esistente?.messaggi?.length) reali = mergeThread(esistente.messaggi, reali);
    }
    const titolo =
      esistente?.titolo?.startsWith("💬 ") ? esistente.titolo : titoloDa(reali);
    // Il ripiego locale si prepara sempre: «meglio che perdere tutto» resta giusto — quello che era
    // sbagliato è restituirlo travestito da successo.
    const idDiRipiego = "loc_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    let risposta: Response | null = null;
    let corpo: unknown = undefined;
    if (convServer) {
      try {
        risposta = await fetch("/api/conversazioni", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, titolo, messaggi: reali }),
        });
        corpo = await risposta.json();
      } catch {
        // Rete caduta: `risposta` resta null → per `esitoSalvataggioConversazione` è un NO.
      }
    }
    const esito = esitoSalvataggioConversazione({
      idCorrente: id,
      memoriaCollegata: convServer,
      risposta,
      corpo,
      idDiRipiego,
    });
    // L'avviso a schermo: se non è sul server, Nicola lo deve vedere PRIMA di cambiare dispositivo.
    setChatSoloLocale(!esito.suServer);
    const newId = esito.id;
    if (!newId) return { id: null, suServer: false };
    // AR-605 — la copia di sicurezza in locale stava DENTRO l'aggiornamento di stato. Adesso il
    // valore si calcola dallo specchio (che è lo stato com'è ADESSO, aggiornato a ogni disegno:
    // stessa freschezza che dava l'updater, e l'anti-race qui sotto continua a valere) e la
    // scrittura parte una volta sola, fuori.
    const list = conversazioniRef.current;
    const esiste = list.find((c) => c.id === newId);
    const created_at = esiste?.created_at || new Date().toISOString();
    // ANTI-RACE al COMMIT: dopo l'attesa della rete, `list` è lo stato PIÙ fresco. Se nel frattempo è
    // arrivata una risposta (dal poller), rifondiamo con la versione corrente invece di sovrascriverla
    // con lo snapshot `reali` di PRIMA dell'attesa → la risposta non si perde. Prima il merge era solo
    // al momento della chiamata (riga sopra), ma la scrittura avveniva col vecchio snapshot dopo.
    const messaggiFinali = esiste?.messaggi?.length ? mergeThread(esiste.messaggi, reali) : reali;
    const messaggiIdentici =
      !!esiste && JSON.stringify(esiste.messaggi) === JSON.stringify(messaggiFinali);
    const updated_at =
      messaggiIdentici && esiste ? esiste.updated_at : new Date().toISOString();
    const riga: Conversazione = {
      id: newId as string,
      titolo,
      messaggi: messaggiFinali,
      created_at,
      updated_at,
    };
    // Aggiornamento: resta al suo posto (aprire un'altra chat non la sposta in cima).
    const nuova = esiste ? list.map((c) => (c.id === newId ? riga : c)) : [riga, ...list];
    setConversazioni(nuova);
    // Cache locale sempre: backup se il DB non ha ancora la riga (rete mobile, reload surriscaldamento).
    scriviConvLocali(nuova);
    return esito;
  }

  // Salva quella attuale e apre una chat nuova e vuota. NON fa partire risposte.
  async function nuovaConversazione() {
    segnaLettaChatAttiva();
    nuovaChatManualeRef.current = true; // prima del persist: blocca subito l'auto-apri (race col poll)
    await persistConversazione(convId, messages);
    setMessages([]);
    setConvId(null);
    setBase(null);
    setConvSel([]);
    sessionGruppoRef.current = null;
    setLoading(false);
    try {
      sessionStorage.removeItem("mycity_chat");
      sessionStorage.removeItem("mycity_convid");
    } catch {}
  }

  // Riprende una conversazione esistente per continuarla. NON fa partire risposte.
  // RECUPERO: fonde i messaggi salvati con quelli ricostruiti dai LAVORI della stessa
  // conversazione (fonte di verità in Supabase) — così una risposta "persa" da una
  // vecchia race o da un cambio chat riappare sempre.
  async function continuaConversazione(id: string) {
    nuovaChatManualeRef.current = false; // scelta esplicita dal cassetto → sync di nuovo ok
    void persistConversazione(convId, messages);
    const c = conversazioni.find((x) => x.id === id);
    if (!c) return;
    const mappa = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
    // FIX «chat sottosopra»: i lavori arrivano dall'API in ordine created_at.desc (più recente prima).
    // Ricostruirli con lavori.filter() lasciava daLavori al contrario; mergeThread, prendendo come base
    // la lista più lunga, mostrava l'intera conversazione capovolta. raggruppaLavori ordina i lavori del
    // gruppo per created_at ASC (ed esclude i job interni "metabolizza"), come già fa apriChatDaGruppo →
    // thread in ordine cronologico.
    const g = raggruppaLavori(lavori, mappa).find((x) => x.id === id);
    // AR-603 — l'elenco che gira in continuo è LEGGERO: dopo un ricaricamento le righe già finite
    // arrivano senza domanda e senza risposta, e ricostruire da righe mute dava zero messaggi. Il
    // «recupero» dichiarato qui sopra si apriva solo finché non serviva. Il testo si va a prendere
    // per le sole righe che ne hanno bisogno — chi sono lo decide una funzione che un test esegue.
    const completi = g ? await arricchisciPerThread(g.lavori, leggiDettagliLavori) : [];
    const daLavori = messaggiDaGruppo(completi) as Msg[];
    const msgs = daLavori.length ? mergeThread(c.messaggi, daLavori) : c.messaggi;
    attivaScrollConvApertura();
    setMessages(msgs);
    setConvId(c.id);
    setConvDrawerAperto(false); // aprendo una conversazione, richiudo il cassetto e mostro subito la chat
    setBase(null);
    setConvSel([]);
    if (daLavori.filter((m) => !m.pending).length > c.messaggi.length) {
      await persistConversazione(c.id, msgs);
    }
    segnaLetta(id);
    setLoading(pendingPerConv(id));
  }

  /** Da Lavori → Assistente: riapre la conversazione collegata (o la ricostruisce dai lavori). */
  async function apriChatDaGruppo(gruppoId: string) {
    void persistConversazione(convId, messages);
    const mappa = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
    const g = raggruppaLavori(lavori, mappa).find((x) => x.id === gruppoId);
    // AR-603 — stessa cura del percorso gemello: prima di ricostruire, il testo mancante si rilegge.
    const completi = g ? await arricchisciPerThread(g.lavori, leggiDettagliLavori) : [];
    const daLavori = messaggiDaGruppo(completi) as Msg[];
    const esistente = conversazioni.find((c) => c.id === gruppoId);

    if (esistente) {
      const msgs = daLavori.length ? mergeThread(esistente.messaggi, daLavori) : esistente.messaggi;
      forzaScrollRef.current = true;
      setMessages(msgs);
      setConvId(esistente.id);
      setBase(null);
      setConvSel([]);
      sessionGruppoRef.current = esistente.id;
      setLoading(pendingPerConv(gruppoId));
      segnaLetta(esistente.id);
      return;
    }

    if (!g) {
      setMessages([]);
      setConvId(gruppoId);
      setBase(null);
      setConvSel([]);
      sessionGruppoRef.current = gruppoId;
      setLoading(false);
      return;
    }

    const salvato = (await persistConversazione(gruppoId, daLavori)).id;
    forzaScrollRef.current = true;
    setMessages(daLavori);
    setConvId(salvato || gruppoId);
    setBase(null);
    setConvSel([]);
    sessionGruppoRef.current = salvato || gruppoId;
    setLoading(pendingPerConv(gruppoId) || g.haAttivo);
    segnaLetta(salvato || gruppoId);
  }

  // Usa una o piu' conversazioni selezionate come BASE per una nuova chat: carica
  // il contesto ma NON fa partire nessuna risposta, aspetta che scrivi tu.
  async function usaComeBase() {
    if (convSel.length === 0) return;
    await persistConversazione(convId, messages);
    const scelte = conversazioni.filter((c) => convSel.includes(c.id));
    if (scelte.length === 0) return;
    const testo = scelte
      .map((c) => {
        const corpo = c.messaggi
          .filter((m) => !m.prompt)
          .map((m) => `${m.role === "user" ? "Utente" : "Assistente"}: ${m.content}`)
          .join("\n");
        return `### ${c.titolo}\n${corpo}`;
      })
      .join("\n\n")
      .slice(0, 8000);
    setBase({ titoli: scelte.map((c) => c.titolo), testo });
    setMessages([]);
    setConvId(null);
    setConvSel([]);
    try {
      localStorage.removeItem("mycity_convid");
    } catch {}
  }

  function toggleSel(id: string) {
    setConvSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function eliminaConversazione(id: string) {
    // Conferma: il cestino è piccolo (14px) e sta accanto ad «Apri» → su mobile un tocco sbagliato
    // cancellava una conversazione PER SEMPRE, senza rete di sicurezza. (mobile/a11y)
    if (typeof window !== "undefined" && !window.confirm("Eliminare questa conversazione? Non si può annullare.")) return;
    if (convServer) {
      fetch("/api/conversazioni", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      }).catch(() => {});
    }
    // AR-605 — la scrittura in locale stava dentro l'updater: calcolo dallo specchio, atto fuori.
    const senzaQuella = conversazioniRef.current.filter((c) => c.id !== id);
    setConversazioni(senzaQuella);
    if (!convServer) scriviConvLocali(senzaQuella);
    setConvSel((s) => s.filter((x) => x !== id));
    if (convId === id) {
      setConvId(null);
      setMessages([]);
    }
  }

  function svuotaConversazioni() {
    // Conferma: «Svuota» cancella TUTTE le conversazioni in un colpo → irreversibile. (mobile/a11y)
    if (typeof window !== "undefined" && !window.confirm("Svuotare TUTTE le conversazioni? Non si può annullare.")) return;
    if (convServer) {
      fetch("/api/conversazioni", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tutte: true }),
      }).catch(() => {});
    } else {
      scriviConvLocali([]);
    }
    setConversazioni([]);
    setConvSel([]);
    setConvId(null);
    setMessages([]);
  }
  function cancellaDiario() {
    setDiario([]);
    try {
      localStorage.removeItem("mycity_diario");
    } catch {}
    // Svuota anche la copia salvata nel database, altrimenti riappare al refresh.
    fetch("/api/diario", { method: "DELETE" }).catch(() => {});
  }

  // Confronto leggero fra due liste di lavori: evita di rimpiazzare lo stato con un array
  // NUOVO ma identico (che scatenerebbe un re-render globale ad ogni tick di polling).
  function lavoriUguali(a: Lavoro[], b: Lavoro[]): boolean {
    if (a === b) return true;
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      const x = a[i], y = b[i];
      // `titolo` sta nel confronto perché il nome arriva DOPO la riga (una lettura a parte): se
      // non lo guardassimo, la lista resterebbe quella di prima — con le caselle senza nome.
      if (x.id !== y.id || x.stato !== y.stato || x.updated_at !== y.updated_at || x.risultato !== y.risultato || x.titolo !== y.titolo) return false;
    }
    return true;
  }

  // Chatta col "cervello" (Claude Code sul tuo Max): la risposta compare QUI, nella
  // chat, e l'AD ricorda il filo della conversazione. SENZA API a pagamento.
  // bubblaGiaMostrata=true: il messaggio utente è già nella UI (drain dalla coda).
  async function mandaAlCervello(text: string, bubblaGiaMostrata = false) {
    const t = text.trim();
    const daCaricare = bubblaGiaMostrata ? [] : allegatiChat;
    if (!t && daCaricare.length === 0) return;
    setAllegatiChat([]);

    // CODA MESSAGGI: se l'AD sta ancora elaborando IN QUESTA conversazione, mostra subito la
    // bolla utente e accoda — verrà inviata automaticamente a risposta ricevuta.
    // ⚠️ Guarda SOLO `loadingRef.current` (che è già ricalcolato per-conversazione a ogni cambio
    // chat via setLoading(pendingPerConv(id))): NON usare la dimensione GLOBALE della mappa dei
    // pendenti. Un pendente residuo/di un'altra conversazione (anche uno stantìo ripristinato da
    // localStorage e mai risolto) faceva scattare la guardia per SEMPRE → ogni nuovo messaggio
    // finiva solo in codaMsgRef senza diventare un lavoro, e il drain (legato a `loading`, che non
    // cambiava) non partiva mai: «scrivo ciao ma non si mette in coda». (regressione «fix: 3 bug chat»)
    // MESSAGGI MULTIPLI (interrompi-e-ripensa): se l'AD sta ancora elaborando, non mettiamo
    // in coda — lasciamo cadere il nuovo messaggio nel meccanismo «sostituisci» qui sotto.
    // Il vecchio job viene annullato e quello nuovo riceve tutta la conversazione (A + B insieme).
    // Questo è il comportamento che Nicola vuole: risposta unica a tutti i messaggi ravvicinati.

    // MEMORIA DELLA CHAT: mando tutta la conversazione finora, non solo l'ultimo
    // messaggio, così l'AD capisce il contesto ("cosa manca da X?" → "l'ho fatto").
    const storia = messages
      .filter((m) => !m.prompt && !m.pending)
      .map((m) => `${m.role === "user" ? "Nicola" : "AD"}: ${m.content}`)
      .join("\n");
    const baseTxt = base?.testo ? `\n\n## Contesto (conversazioni scelte come base)\n${base.testo}` : "";
    const prep = preparaLavoro(t || "Guarda gli allegati");
    const nomiAllegati = daCaricare.map((f) => f.name);
    const bollaUtente = bollaUtenteDaTesto(t, nomiAllegati);

    // Aggiunge la bolla utente (se non già mostrata dal meccanismo di coda) + la bolla pending.
    setMessages((m) => [
      ...m.filter((x) => !x.pending),
      ...(bubblaGiaMostrata ? [] : [{ id: nuovoIdMsg(), role: "user" as const, content: bollaUtente }]),
      { id: nuovoIdMsg(), role: "assistant" as const, content: "💭 Sto elaborando la risposta…", pending: true },
    ]);
    setLoading(true);
    let targetConvId = convId || sessionGruppoRef.current || "";
    // ⏩ I messaggi-chat di QUESTA conversazione ancora in lavorazione vengono sostituiti:
    // il worker ferma la generazione vecchia (interrompi-e-ripensa) e il turno nuovo — che
    // nella storia contiene anche il messaggio precedente — risponde a tutto. Le risposte
    // dei turni sostituiti non vanno mai applicate (le marchiamo subito come risolte).
    // AR-260: prima di guardare i pendenti, aspetta la creazione ancora IN VOLO per questa
    // conversazione. Senza, il messaggio precedente — partito ma non ancora tornato dalla POST —
    // era invisibile al ciclo di sostituzione, e restava vivo accanto al nuovo: due lavori, due
    // risposte, invece di una risposta a tutti e due i messaggi.
    const inVolo = creazioneLavoroChatRef.current.get(chiaveCreazioneChat(targetConvId));
    if (inVolo) {
      const idInVolo = await inVolo.catch(() => null);
      if (idInVolo && !pendingLavoroChatRef.current.has(idInVolo)) {
        aggiungiPendingChat({ id: idInVolo, tipo: "chat", targetConvId });
      }
    }
    for (const p of [...pendingLavoroChatRef.current.values()]) {
      if (p.tipo !== "chat" || p.targetConvId !== targetConvId) continue;
      lavoroRisoltoChatRef.current.add(p.id);
      rimuoviPendingChat(p.id);
      fetch("/api/lavori/sostituisci", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id }),
      }).catch(() => {});
    }
    try {
      let gruppoId = convId || sessionGruppoRef.current;
      if (!gruppoId) {
        gruppoId = `sess_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        sessionGruppoRef.current = gruppoId;
      }
      targetConvId = gruppoId;
      const msgsOptimistic = [
        ...messages.filter((m) => !m.prompt && !m.pending),
        { role: "user" as const, content: bollaUtente },
      ];
      // Subito in lista + convId: non aspettare il POST (su mobile la rete può tardare e la chat «sparisce»).
      setConvId(gruppoId);
      setConversazioni((list) => integraConversazioneAttiva(list, gruppoId, msgsOptimistic));
      const idPersist =
        convId && !convId.startsWith("sess_") && !convId.startsWith("loc_") ? convId : null;
      let esitoConv: EsitoSalvataggio;
      if (idPersist) {
        esitoConv = await persistConversazione(idPersist, msgsOptimistic);
      } else if (creazioneConvInCorsoRef.current) {
        // Un'altra chiamata sta già creando questa stessa chat nuova: aspetto il suo risultato.
        esitoConv = await creazioneConvInCorsoRef.current;
      } else {
        const creazione = persistConversazione(null, msgsOptimistic);
        creazioneConvInCorsoRef.current = creazione;
        try {
          esitoConv = await creazione;
        } finally {
          creazioneConvInCorsoRef.current = null;
        }
      }
      // AR-400 — l'id c'è comunque (il ripiego locale non si butta), ma adesso sappiamo se è finito
      // sul server: `esitoConv.suServer` è ciò che accende l'avviso ambra sotto la chat.
      const savedConv = esitoConv.id;
      if (savedConv && savedConv !== gruppoId) {
        setConversazioni((list) => {
          const idx = list.findIndex((c) => c.id === gruppoId);
          if (idx === -1) return integraConversazioneAttiva(list, savedConv, msgsOptimistic);
          const copia = [...list];
          copia[idx] = { ...copia[idx], id: savedConv };
          return copia;
        });
      }
      if (savedConv) {
        // AR-265 — NON riportare Nicola indietro se nel frattempo ha cambiato chat.
        // La `persistConversazione` qui sopra è un await: durante quell'attesa l'utente può passare a
        // un'altra conversazione. Prima `setConvId(savedConv)` veniva eseguito comunque, quindi la
        // vista tornava alla chat di partenza mentre a schermo c'erano i messaggi dell'altra: la
        // risposta finiva scritta e SALVATA sotto la conversazione sbagliata, e in quella che stavi
        // guardando non compariva mai.
        // Il mirror sincrono convIdRef esiste dalla riga 1065 ed era stato introdotto per questo stesso
        // problema sull'instradamento (vedi il commento lì) — ma qui non veniva usato: il fix era stato
        // applicato a una copia sola. `gruppoId` è la chat da cui è partito questo invio.
        if (deveSpostareLaVista(convIdRef.current, gruppoId)) setConvId(savedConv);
        gruppoId = savedConv;
        sessionGruppoRef.current = savedConv;
        targetConvId = savedConv;
        nuovaChatManualeRef.current = false; // chat nuova salvata → sync/auto-apri di nuovo ok
      }

      // 📎 Carico prima gli allegati sullo storage, poi mando al cervello solo i loro percorsi
      // (il worker sul VPS li riscarica e li fa leggere/guardare a Claude).
      const bloccoAllegati = await caricaAllegatiChat(gruppoId, daCaricare);
      const richiesta =
        prep.tipo === "giro"
          ? prep.richiesta
          : await (async () => {
              const convRow = conversazioniRef.current.find((c) => c.id === gruppoId);
              const titoloConv = convRow?.titolo || "";
              if (titoloConv.startsWith("💬 ")) {
                const titoloCasella = titoloConv.slice(2).trim();
                const prefisso = `## Casella del Pannello: ${titoloCasella}\n`;
                const lv = lavoriRef.current.find(
                  (l) =>
                    typeof l.richiesta === "string" &&
                    (l.richiesta.startsWith(prefisso) || l.gruppo_id === gruppoId),
                );
                const contesto = lv?.richiesta ? estraiContestoCasellaDaRichiesta(lv.richiesta) : "";
                const storiaParla: ParlaMsg[] = messages
                  .filter((m) => !m.prompt && !m.pending)
                  .map((m) => ({ role: m.role, content: m.content }));
                return buildRichiestaCasella(
                  titoloCasella,
                  contesto,
                  storiaParla,
                  bollaUtente || PLACEHOLDER_ALLEGATI,
                  gruppoId,
                  bloccoAllegati,
                );
              }
              const memoria = await bloccoMemoriaChat(gruppoId);
              return (
                (memoria ? `${memoria}\n` : "") +
                (storia ? `## Conversazione finora\n${storia}\n\n` : "") +
                `## Nuovo messaggio di Nicola\n${bollaUtente || PLACEHOLDER_ALLEGATI}` +
                baseTxt +
                bloccoAllegati +
                `\n\n## Istruzioni\nRispondi all'ultimo messaggio in italiano, come in una chat: conciso e concreto. ` +
                `Se Nicola dice di aver completato un passo (es. ha iscritto un negozio), aggiorna la memoria nel vault e dichiara cosa hai aggiornato. Rispetta 🟢🟡🔴.`
              );
            })();

      // AR-260: la creazione si dichiara PRIMA della POST, non dopo. Da qui in poi un secondo
      // invio sulla stessa conversazione sa che ce n'è uno in volo, ne aspetta l'id e lo sostituisce
      // invece di affiancarlo. La promessa si risolve SEMPRE (anche con null) nel finally: un posto
      // preso e mai liberato bloccherebbe la chat per sempre, che è peggio del doppione.
      const chiaveCreazione = chiaveCreazioneChat(gruppoId);
      let creata: (id: string | null) => void = () => {};
      creazioneLavoroChatRef.current.set(
        chiaveCreazione,
        new Promise<string | null>((res) => {
          creata = res;
        }),
      );
      let d: any;
      try {
        const res = await fetch("/api/lavori", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ richiesta, tipo: prep.tipo, gruppo_id: gruppoId }),
        });
        d = await res.json();
        creata(d?.ok && d?.lavoro?.id ? String(d.lavoro.id) : null);
      } finally {
        creata(null); // no-op se già risolta: una Promise si risolve una volta sola.
        creazioneLavoroChatRef.current.delete(chiaveCreazione);
      }
      if (d.ok && d.lavoro) {
        salvaGruppoLavoroLocale(d.lavoro.id, gruppoId);
        setLavori((l) => [d.lavoro, ...l]);
        aggiungiPendingChat({ id: d.lavoro.id, tipo: prep.tipo, targetConvId });
        window.dispatchEvent(new Event("mycity:lavori"));
        aggiungiDiario(prep.tipo === "giro" ? "briefing" : "chat", prep.tipo === "giro" ? "🔭 Giro accodato" : "🧠 Chat col cervello", bollaUtente);
        // Niente polling dedicato qui: il POLLER UNICO (/api/lavori) risolve questo pendente
        // e instrada la risposta nel thread giusto — prima si sdoppiava (2 fetch/s). (bug #11)
      } else {
        instradaMessaggioChat(
          targetConvId,
          `⚠️ ${d.error || "Il database di memoria non ha risposto: il messaggio non è partito, riprova tra poco."}`
        );
        setLoading(false);
      }
    } catch (e: any) {
      // Non perdere gli allegati: li rimetto in coda così Nicola può riprovare.
      if (daCaricare.length > 0) setAllegatiChat(daCaricare);
      instradaMessaggioChat(targetConvId, `⚠️ ${e?.message || "Connessione fallita."}`);
      setLoading(false);
    }
  }

  function svuotaLavori() {
    setLavori([]);
    fetch("/api/lavori", { method: "DELETE" }).catch(() => {});
  }

  // Confeziona un prompt (con i dati attuali) da incollare in Claude col Max.
  // Costo API: ZERO — il lavoro pesante lo fai fare al tuo abbonamento.
  function generaPrompt(richiesta: string): string {
    const righe = metriche
      ? ALL_METRICHE.filter(
          (x) =>
            x.chiave &&
            metriche[x.chiave] !== undefined &&
            metriche[x.chiave] !== null &&
            formatta(metriche[x.chiave], x.tipo) !== "—"
        )
          .map((x) => `- ${x.label} (${x.periodo}): ${formatta(metriche[x.chiave!], x.tipo)}`)
          .join("\n")
      : "(metriche non disponibili)";
    const brief = briefing ? `\n\n## Ultimo briefing dell'assistente\n${briefing.situazione}` : "";
    return `Sei il consulente di crescita di MyCity, il marketplace dei negozi di Piacenza.

## Dati attuali dell'azienda
${righe}${brief}

## Compito
${richiesta}

Rispondi in italiano, in modo concreto e operativo. Se ti servono dati che non vedi qui, elenca quali.`;
  }

  function dammiPrompt(testo: string) {
    const t = testo.trim();
    if (!t) return;
    const p = generaPrompt(t);
    setMessages((m) => [...m, { id: nuovoIdMsg(), role: "user", content: t }, { id: nuovoIdMsg(), role: "assistant", content: p, prompt: true }]);
    aggiungiDiario("chat", "📋 Prompt per Claude Max", p);
  }

  function copia(testo: string) {
    try {
      navigator.clipboard.writeText(testo);
    } catch {}
  }

  /** Chiude la card «Prompt pronto» senza toccare il resto della conversazione. */
  function chiudiPrompt(id: string) {
    setMessages((m) => m.filter((x) => x.id !== id));
  }

  /** Annulla l'ultimo invio ancora in elaborazione (messaggio inviato per sbaglio). */
  async function annullaInvioInCorso() {
    const targetConvId = convIdRef.current;
    if (!targetConvId) return;
    const idx = messages.findIndex((x) => x.pending);
    if (idx === -1) return;
    let lavoroId: string | null = null;
    for (const p of pendingLavoroChatRef.current.values()) {
      if (p.tipo === "chat" && p.targetConvId === targetConvId && !lavoroRisoltoChatRef.current.has(p.id)) {
        lavoroId = p.id;
        break;
      }
    }
    const prima = idx > 0 && messages[idx - 1]?.role === "user" ? messages[idx - 1].content : "";
    const testoRipristino = prima.replace(/\n📎 .+$/gm, "").trim();
    const nuovi = [...messages];
    nuovi.splice(idx, 1);
    if (idx > 0 && messages[idx - 1]?.role === "user") nuovi.splice(idx - 1, 1);
    setMessages(nuovi);
    if (lavoroId) {
      lavoroRisoltoChatRef.current.add(lavoroId);
      rimuoviPendingChat(lavoroId);
      fetch("/api/lavori/sostituisci", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: lavoroId }),
      }).catch(() => {});
    }
    if (testoRipristino) chatInputRef.current?.setTesto(testoRipristino);
    codaMsgRef.current = []; // annulla: svuota la coda
    setLoading(false);
    void persistConversazione(
      targetConvId,
      nuovi.filter((m) => !m.prompt && !m.pending && (m.role === "user" || m.role === "assistant"))
    );
  }

  // Drain automatico: appena siamo di nuovo liberi, manda il prossimo messaggio in coda.
  // Dipende ANCHE da pendingCount (non solo da loading): così un messaggio accodato non può
  // restare orfano se lo stato torna idle senza una transizione di `loading` (rete di sicurezza
  // contro il blocco «la coda non si svuota mai»).
  useEffect(() => {
    if (!loading && codaMsgRef.current.length > 0) {
      const prossimo = codaMsgRef.current.shift()!;
      void mandaAlCervello(prossimo, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, pendingCount]);

  const caricaStato = useCallback(async () => {
    // AR-401/AR-237 — prima: `await res.json()` senza guardare `res.ok`, e poi il timbro «dati ·
    // adesso» stampato COMUNQUE. Una 500 arriva col suo corpo, quindi non lanciava: la Cabina
    // dichiarava dati freschi su una lettura mai riuscita. Il verdetto lo dà il modulo condiviso.
    const r = await leggiDato<any>("/api/stato", { estrai: (b) => b, eVuoto: () => false });
    if (!r.verdetto.misurato) return; // niente timbro nuovo su una lettura cieca: resta l'ultimo vero
    const data = r.dato || {};
    setMemoria(Boolean(data.memoria));
    setVivo(Boolean(data.vivo));
    setWorkerVivo(typeof data.workerVivo === "boolean" ? data.workerVivo : null);
    setAdInPausa(Boolean(data.adInPausa));
    setGiri((data.giri || []).length);
    if (data.ultimo) {
      setBriefing(data.ultimo.data);
      setUltimoAt(data.ultimo.created_at);
    }
    // La data VERA del dato mostrato: quando è stato scritto l'ultimo briefing, non quando l'ho letto.
    setDatiAl((prec) => piuRecente([prec, data.ultimo?.created_at]));
    setDatiAggiornatiAt(Date.now());
  }, []);

  const caricaMetriche = useCallback(() => {
    fetch("/api/metriche", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d && d.connected) {
          setMetriche(d);
          setDatiAggiornatiAt(Date.now());
        } else {
          // Poll non collegato: NON azzerare i KPI già a schermo (evitava che la pagina si
          // accorciasse di colpo facendo SALTARE lo scroll in cima durante l'auto-refresh).
          // Lascio anche il timbro "Aggiornato" fermo → mostra l'età VERA dei dati, non un
          // refresh finto. Solo al PRIMO caricamento, se mai connesso, resta null (UI "non collegato").
          setMetriche((cur) => cur);
        }
      })
      .catch(() => {});
  }, []);

  // Aggiornamento automatico: ricarica l'ultima analisi del cervello-Max E i KPI ogni 60s,
  // cosi' il briefing orario e i numeri compaiono da soli (niente pulsante "Aggiorna").
  useEffect(() => {
    const id = setInterval(() => {
      caricaStato();
      caricaMetriche();
    }, 60000);
    return () => clearInterval(id);
  }, [caricaStato, caricaMetriche]);

  // Radice del Pannello sulla rete sync: briefing, KPI e tutto ciò che passa come prop si aggiorna subito.
  usePanelSync(["memoria", "azioni", "radiografia", "lavori", "all"], () => {
    caricaStato();
    caricaMetriche();
  });

  // 🧭 Vista persistente + cronologia del browser (il tasto INDIETRO torna all'area precedente
  // invece di uscire dal Pannello). Non tocchiamo URL/hash: usiamo solo lo state della history,
  // per non interferire con la navigazione a hash delle aree interne.
  const vistaPrimaVolta = useRef(true);
  const ultimaVistaStoria = useRef<string | null>(null);
  const applicaVistaSalvata = (v: string) => {
    // Legacy: voci fuse in Memoria (hub 4 tab).
    if (v === "report") {
      setVista("memoria");
      setTimeout(() => ripristinaSub("memoria", "archivio"), 0);
      return;
    }
    if (v === "esplora") {
      setVista("memoria");
      setTimeout(() => ripristinaSub("memoria", "archivio/github"), 0);
      return;
    }
    if (v === "storico") {
      setVista("memoria");
      setTimeout(() => ripristinaSub("memoria", "storico-decisioni"), 0);
      return;
    }
    // Legacy: auto-coscienza e marketplace erano tab dentro «cervello» — ora voci menu a sé.
    if (v === "cervello-marketplace") setVista("salute-sito");
    else if (v === "assistente") apriWorkerPopup(true, false); // ripristino da cronologia: non timbrare un'altra voce (AR-218)
    else setVista(v as Vista);
  };
  useEffect(() => {
    let iniz = "plancia";
    try {
      const v = localStorage.getItem("mycity_vista");
      if (v) {
        applicaVistaSalvata(v);
        iniz = v;
      }
    } catch {}
    // AR-609 — l'INDIRIZZO comanda sull'ultima area salvata. Prima la vista iniziale veniva solo da
    // localStorage: un vecchio link col cancelletto (`/#auto-coscienza`, che gira ancora in lettere e
    // note) apriva l'ultima area visitata e il cancelletto moriva in silenzio — sembrava funzionare
    // solo se per caso eri già sulla scheda giusta. Chi apre un link vuole quel posto, non l'ultimo.
    // AR-244 — e ora l'indirizzo lo sa DIRE, non solo il cancelletto: `?a=azioni&s=approvare`.
    // I parametri vincono su `localStorage` esattamente come il cancelletto: chi apre un link vuole
    // quel posto, non l'ultimo visitato. Il cancelletto vecchio continua a funzionare (AR-609).
    try {
      const d = destinazioneDaIndirizzo(window.location.search, window.location.hash);
      // AR-673 — il cancelletto si mette da parte PRIMA di tradurlo, perché tradurlo lo cancella
      // dalla barra: chi arriva dopo (le caselle si svegliano quando servono) troverebbe la tasca
      // vuota e non saprebbe di essere stato chiamato.
      parcheggiaAncoraDaIndirizzo(window.location.hash);
      if (d) {
        applicaVistaSalvata(d.vista);
        iniz = d.vista;
        // La scheda interna arriva alle aree con lo stesso canale del tasto indietro; il timeout la
        // fa trovare montata (le aree consumano anche il buffer di nav.ts al primo montaggio).
        // AR-244 — il parcheggio SENZA scadenza è la parte che mancava: le aree si caricano quando
        // servono e possono comparire parecchi secondi dopo, cioè quando l'evento è già passato e
        // la finestra di freschezza da tre secondi è chiusa. Provato guidando il Pannello: senza
        // questo, `?a=azioni&s=approvare` (e anche il vecchio `#azioni/approvare`) atterrava
        // sull'area giusta ma sulla scheda di default.
        if (d.sub) {
          parcheggiaSubDaIndirizzo(d.vista, d.sub);
          setTimeout(() => ripristinaSub(d.vista, d.sub!), 0);
        }
      }
    } catch {}
    // Semina la voce di cronologia iniziale con la vista di partenza: senza, la voce base ha
    // state=null e il tasto INDIETRO fa un clic a vuoto e poi esce dal Pannello.
    // MERGE con lo stato esistente: Next.js (App Router) tiene i suoi internals in history.state
    // (__NA, __PRIVATE_NEXTJS_INTERNALS_TREE). Sovrascrivere lo state li cancella → al primo INDIETRO
    // Next non riconosce la voce e fa un RELOAD dell'intera pagina (ti sbatte fuori dall'area). Fondendo
    // preserviamo gli internals e la navigazione resta client-side.
    // AR-606 — la voce base si SPOGLIA dei marcatori (`strato`, `overlay`): `history.state`
    // sopravvive al ricaricamento, quindi senza questo un pannello chiuso ieri lasciava il suo
    // timbro nella prima voce di oggi — e da lì l'indietro andava dove non doveva.
    try { window.history.replaceState(voceDiNavigazione(window.history.state, { vista: iniz }), ""); } catch {}
    ultimaVistaStoria.current = iniz;
  }, []);
  useEffect(() => {
    if (vistaPrimaVolta.current) { vistaPrimaVolta.current = false; ultimaVistaStoria.current = vista; return; } // salta il montaggio
    try { localStorage.setItem("mycity_vista", vista); } catch {}
    // Aggiunge una voce alla cronologia: così INDIETRO torna qui invece di lasciare il Pannello.
    // pushState con URL = pathname+search (niente hash): il cambio AREA non trascina residui
    // di hash di una scheda precedente (che facevano fare un clic a vuoto). (bug #2/#4)
    if (ultimaVistaStoria.current !== vista) {
      // URL = pathname+search (niente hash): cambiando AREA non trasciniamo il residuo di hash
      // di una scheda interna precedente (era una fonte del "clic a vuoto" nel tasto INDIETRO).
      // AR-606 — voce di navigazione PULITA: cambiando area non ci si porta dietro il marcatore di
      // un pannello che nel frattempo si è chiuso (era il fantasma che poi faceva sbagliare strada
      // all'indietro, e che diceva al menù riaperto «sei già timbrato» impedendogli di chiudersi).
      // AR-244 — l'indirizzo NOMINA l'area: `?a=<area>`. Prima qui si riscriveva
      // `pathname + search`, cioè l'indirizzo restava quello di prima e da fuori non si poteva
      // arrivare da nessuna parte. La scheda si porta dietro SOLO se l'indirizzo nominava già
      // quest'area: era il modo in cui un link `?a=azioni&s=approvare` si cancellava da solo un
      // istante dopo essere atterrato (il passaggio Plancia→Azioni timbrava la sola area).
      try { window.history.pushState(voceDiNavigazione(window.history.state, { vista }), "", indirizzoDopoCambioArea(window.location.search, vista, window.location.pathname)); } catch {}
      ultimaVistaStoria.current = vista;
    }
  }, [vista]);
  // 🧭 Handler popstate CENTRALE (contratto nav): ogni voce di cronologia — sia il cambio AREA
  // sia il cambio SOTTO-SCHEDA — porta state={vista, sub}. Rileggo entrambi e li ripristino:
  // setVista + (per la scheda interna) ripristinaSub → le aree ascoltano EVENTO_SUB e riaprono
  // la scheda giusta. Nel ramo con state mancante NON faccio "return" muto: ripristino la vista
  // di default, così il tasto INDIETRO non resta mai un clic morto. (bug #2/#3/#4)
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const st = e.state as { vista?: string; sub?: string } | null;
      // Voce SENZA stato = navigazione a hash interna a un'area (impostare window.location.hash
      // crea una voce con state=null e fa scattare ANCHE popstate, non solo hashchange — es. le
      // tab Radiografia ⇄ Auto-coscienza). Non è un "torna alla plancia": resta nell'area corrente
      // e timbra la voce con la vista attuale, così il tasto INDIETRO la conosce e non esce a vuoto.
      if (!st?.vista) {
        // AR-674 — era l'ultimo merge cieco rimasto: `{ ...history.state, vista }` si portava dentro
        // il marcatore di un pannello già chiuso. Adesso la voce dice quello che è aperto ADESSO —
        // e solo quello: lo strato in cima alla pila e il Worker se è davvero sullo schermo.
        try {
          window.history.replaceState(
            voceSenzaVista(window.history.state, ultimaVistaStoria.current || "plancia", {
              strato: stratoInCimaAdesso()?.nome ?? null,
              overlay: workerApertoRef.current ? "worker" : null,
            }),
            "",
          );
        } catch {}
        return;
      }
      // AR-218 — gli overlay entrano nel contratto di cronologia: se la voce a cui siamo tornati non
      // porta più il marcatore `overlay: "worker"`, il gesto indietro sta chiudendo il Worker. Va
      // chiuso PRIMA di applicare la vista, altrimenti resta sopra a coprire la pagina di ritorno.
      if (deveChiudereOverlay(st)) {
        setWorkerConvAperto(false);
        setChatFluttuante(false);
        setWorkerFull(false);
      }
      const v = st.vista;
      ultimaVistaStoria.current = v; // evita che l'effetto [vista] ri-aggiunga la voce (niente loop)
      applicaVistaSalvata(v);
      // Ripristina la sotto-scheda: l'assistente qui, le altre aree via EVENTO_SUB.
      if (v === "assistente") apriWorkerPopup(true, false); // siamo DENTRO popstate: la voce esiste già (AR-218)
      if (st?.sub) ripristinaSub(v, st.sub);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // ⌨️ AR-218 — Esc chiude ciò che è aperto sopra la Cabina. Prima in tutto `pannello/src` non
  // esisteva un solo gestore del tasto Escape: da tastiera non c'era proprio modo di uscire dal
  // Worker a schermo intero. Chiude UNA cosa per volta, la più in cima (regole in lib/overlay-chiusura):
  // il primo Esc richiude il cassetto conversazioni, il secondo il Worker, il terzo il menù laterale.
  const statoOverlayRef = useRef<StatoOverlay>({});
  // `menu` conta come overlay SOLO sotto lg: su desktop la barra laterale è sticky, non è sopra
  // niente, e chiuderla con Esc sarebbe una sorpresa. Il controllo sta qui perché va fatto al
  // momento del tasto: la finestra si ridimensiona, il listener è montato una volta sola.
  statoOverlayRef.current = { workerConv: workerConvAperto, worker: chatFluttuante || workerFull, menu: navAperta };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!eTastoChiudi(e.key)) return;
      const s = statoOverlayRef.current;
      const quale = overlayInCima({ ...s, menu: s.menu && window.innerWidth < 1024 });
      if (!quale) return;
      e.preventDefault();
      if (quale === "workerConv") setWorkerConvAperto(false);
      else if (quale === "worker") chiudiWorker();
      else setNavAperta(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 🔗 Link bidirezionali fra aree: un componente chiede "portami all'area X (e alla casella Y)".
  // Es: una domanda nel Cervello → "Vai alle Azioni"; un'azione da firmare → "Vedi nel Cervello".
  // Il listener è montato UNA volta (deps []): senza, veniva smontato/rimontato ad ogni tick di
  // polling (deps [conversazioni, lavori]) — spreco e possibili eventi persi. Per leggere sempre
  // l'ultima apriChatDaGruppo uso un ref aggiornato ad ogni render.
  const apriChatRef = useRef(apriChatDaGruppo);
  apriChatRef.current = apriChatDaGruppo;
  // Ref per auto-apertura cross-device: stesso pattern di apriChatRef.
  const continuaConversazioneRef = useRef(continuaConversazione);
  continuaConversazioneRef.current = continuaConversazione;
  const autoApriEseguitoPer = useRef<string | null>(null);
  const autoApriUltimoTs = useRef<string | null>(null);
  const autoApriAlCaricamentoFatto = useRef(false);
  // Blocca l'auto-apri quando Nicola ha esplicitamente premuto "nuova chat":
  // senza questo flag, nuovaConversazione() azzera i msg → l'auto-apri li rimette subito.
  // Resta acceso finché non scrive o sceglie una chat dal cassetto (no timer — regressione 18/7).
  const nuovaChatManualeRef = useRef(false);
  useEffect(() => {
    const onVai = (e: Event) => {
      const det = (e as CustomEvent).detail as { vista?: Vista; anchor?: string; sub?: string } | undefined;
      if (!det?.vista) return;
      // Legacy: report/storico/esplora → hub Memoria.
      if (det.vista === "report") {
        setVista("memoria");
        ripristinaSub("memoria", det.sub ? (det.sub.startsWith("archivio/") ? det.sub : `archivio/${det.sub}`) : "archivio");
        return;
      }
      if (det.vista === "esplora") {
        setVista("memoria");
        ripristinaSub("memoria", "archivio/github");
        return;
      }
      if (det.vista === "storico") {
        setVista("memoria");
        ripristinaSub("memoria", det.sub === "diario" ? "storico-decisioni" : det.sub ? `storico-${det.sub}` : "storico-decisioni");
        return;
      }
      // Legacy deep-link: sub marketplace/auto-coscienza sotto vista cervello.
      if (det.vista === "cervello" && det.sub === "marketplace") setVista("salute-sito");
      else if (det.vista === "cervello" && det.sub === "auto-coscienza") setVista("auto-coscienza");
      else if (det.vista === "assistente") {
        apriWorkerPopup(true);
        if (det.sub === "chat" && det.anchor) void apriChatRef.current(det.anchor);
      } else setVista(det.vista);
      if (det.anchor) {
        const target = det.anchor;
        // Ritenta: la casella può comparire dopo il cambio area, l'apertura della scheda
        // o il caricamento dei dati. Cerco fino a ~2.4s, poi mi arrendo (nessun danno).
        let tentativi = 0;
        const cerca = () => {
          const el = document.getElementById(target);
          if (el) {
            if (el instanceof HTMLDetailsElement) el.open = true; // caselle-finestra (es. Cantiere): apri prima di scorrere, altrimenti il contenuto resta nascosto
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("flash-target");
            setTimeout(() => el.classList.remove("flash-target"), 2200);
            return;
          }
          if (++tentativi < 20) setTimeout(cerca, 120);
        };
        setTimeout(cerca, 120);
      }
    };
    window.addEventListener("mycity:vai", onVai);
    return () => window.removeEventListener("mycity:vai", onVai);
  }, []);

  useEffect(() => {
    caricaStato();
    caricaMetriche();
    // Il diario salvato lato server e' la fonte durevole: se c'e', vince sul locale.
    fetch("/api/diario", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.memoria && Array.isArray(d.voci) && d.voci.length) {
          setDiario(
            d.voci.map((v: any) => ({ id: v.id, at: v.created_at, tipo: v.tipo, titolo: v.titolo, testo: v.testo }))
          );
        }
      })
      .catch(() => {});
  }, [caricaStato, caricaMetriche]);

  // Carica l'elenco conversazioni: dal database se la tabella esiste, altrimenti
  // dal salvataggio locale (questo dispositivo).
  const applicaConvMeta = useCallback((meta: { letta: Record<string, string>; pin: string[] } | null) => {
    if (!meta) return;
    // AR-605 — calcolo dagli specchi, scritture fuori dall'updater.
    const prevLette = convLetteRef.current;
    const merged = mergeLette(prevLette, meta.letta);
    // Qui NON si applica AR-246: è una mappa di conversazioni lette, non un thread di messaggi —
    // ed è piccola, quindi il confronto per stringa non pesa. Il caso caro è l'archivio dei thread.
    if (JSON.stringify(merged) !== JSON.stringify(prevLette)) {
      setConvLette(merged);
      try { localStorage.setItem("mycity_conv_lette", JSON.stringify(merged)); } catch {}
    }
    if (meta.pin.length) {
      const prevPin = convPinnateRef.current;
      const next = new Set(meta.pin);
      if (!(prevPin.size === next.size && [...prevPin].every((id) => next.has(id)))) {
        setConvPinnate(next);
        try { localStorage.setItem("mycity_conv_pin", JSON.stringify(meta.pin)); } catch {}
      }
    }
  }, []);

  const caricaConversazioni = useCallback(() => {
    fetch("/api/conversazioni", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.tabella && Array.isArray(d.conversazioni)) {
          setConvServer(true);
          void caricaConvMeta().then(applicaConvMeta);
          const incoming: Conversazione[] = d.conversazioni.map((c: any) => ({
            id: c.id,
            titolo: c.titolo,
            messaggi: Array.isArray(c.messaggi) ? c.messaggi : [],
            created_at: c.created_at,
            updated_at: c.updated_at,
          }));
          const m = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
          const gruppi = new Map<string, GruppoLavori>();
          for (const g of raggruppaLavori(lavoriRef.current, m)) gruppi.set(g.id, g);
          migraConvLetteBaseline(incoming, gruppi);
          const attiva = convIdRef.current || sessionGruppoRef.current;
          const localBackup = typeof window !== "undefined" ? leggiConvLocali() : [];
          const merged = integraConversazioneAttiva(
            integraConversazioniDaLavori(
              mergeListaConversazioni(
                mergeListaConversazioni(conversazioniRef.current, incoming, attiva),
                localBackup,
                attiva,
              ),
              lavoriRef.current,
            ),
            attiva,
            messagesRef.current,
          );
          if (!conversazioniUguali(conversazioniRef.current, merged)) {
            setConversazioni(merged);
          }
          if (attiva) {
            const fc = merged.find((c) => c.id === attiva);
            if (fc) {
              setMessages((m) => {
                // AR-267: il merge lavora SOLO sulla parte a riposo. `mergeThreadMsgs` comincia con
                // `pulisci()` (scarta pending/prompt) perché è nata per fondere due thread SALVATI:
                // passandole lo stato vivo, la bolla in streaming spariva a ogni giro di poll (8s) e
                // «Annulla invio» diventava inerte, perché non trovava più nessun pending.
                const nm = fondiConservandoVivi(m, fc.messaggi, mergeThread);
                return JSON.stringify(nm) === JSON.stringify(m) ? m : nm;
              });
            }
          }
        } else {
          setConvServer(false);
          setConversazioni(leggiConvLocali());
        }
      })
      .catch(() => {
        setConvServer(false);
        setConversazioni(leggiConvLocali());
      });
  }, [applicaConvMeta]);

  useEffect(() => {
    caricaConversazioni();
    // 💬 "Parla con la casella" salva una chat in Conversazioni: ricarica l'elenco appena succede.
    const onConv = () => caricaConversazioni();
    window.addEventListener("mycity:conversazioni", onConv);
    return () => window.removeEventListener("mycity:conversazioni", onConv);
  }, [caricaConversazioni]);

  // 💬 Chat unificata: «Parla con questa casella» ↔ Assistente / fluttuante — stesso thread.
  useEffect(() => {
    return ascoltaChatUnificata("assistente", (det) => {
      // AR-266: il bus allinea superfici che mostrano LA STESSA chat. Il lato che pubblica era
      // filtrato, questo no: bastava aprire «Parla con questa casella» — che pubblica appena il suo
      // storico è caricato — perché l'Assistente adottasse quel thread e buttasse via la chat che
      // Nicola aveva aperto. L'unica guardia esistente copriva il caso VUOTO (AR-123), non questo.
      if (!aggiornamentoPertinente(convIdRef.current, det.convId)) return;
      setConvId(det.convId);
      sessionGruppoRef.current = det.convId;
      setMessages((prev) => {
        const nuovi: Msg[] = det.messaggi.map((m) => ({
          id: nuovoIdMsg(),
          role: m.role,
          content: m.content,
          pending: m.pending,
        }));
        const core = (arr: Msg[]) =>
          arr.filter((m) => !m.prompt && !m.pending).map((m) => `${m.role}|${m.content}`).join("\n");
        if (core(prev) === core(nuovi) && prev.some((m) => m.pending) === nuovi.some((m) => m.pending)) {
          return prev;
        }
        return nuovi;
      });
      // Non copiare il «sto pensando» della casella inline: bloccherebbe il pulsante Invia qui.
    });
  }, []);

  // Lavori nati da ParlaCasella: il poller dell'Assistente li risolve anche se apri la chat da lì.
  useEffect(() => {
    const onLavoroCas = (e: Event) => {
      const det = (e as CustomEvent<{ id: string; tipo: string; convId: string | null }>).detail;
      if (!det?.id || !det.convId) return;
      if (!pendingLavoroChatRef.current.has(det.id)) {
        aggiungiPendingChat({ id: det.id, tipo: det.tipo, targetConvId: det.convId });
      }
    };
    window.addEventListener(EVENTO_LAVORO_CAS, onLavoroCas);
    return () => window.removeEventListener(EVENTO_LAVORO_CAS, onLavoroCas);
  }, []);

  useEffect(() => {
    const id = convId;
    if (!id) return;
    const c = conversazioni.find((x) => x.id === id);
    const titolo = c?.titolo || "";
    if (!titolo.startsWith("💬 ")) return;
    pubblicaChatUnificata(
      {
        convId: id,
        titolo,
        messaggi: messages
          .filter((m) => !m.prompt)
          .map((m) => ({ role: m.role, content: m.content, pending: m.pending })),
      },
      "assistente",
    );
  }, [messages, convId, conversazioni]);

  // Sync conversazioni cross-device: polling ~8s + ritorno sulla scheda (come Azioni, ma più frequente).
  useEffect(() => {
    if (!convServer) return;
    let stop = false;
    const ricarica = () => { if (!stop) caricaConversazioni(); };
    const id = setInterval(ricarica, 8000);
    const onVis = () => { if (document.visibilityState === "visible") ricarica(); };
    window.addEventListener("focus", ricarica);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop = true;
      clearInterval(id);
      window.removeEventListener("focus", ricarica);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [convServer, caricaConversazioni]);

  // La chat aperta deve restare sempre visibile nel cassetto (anche durante persist/poll).
  useEffect(() => {
    const id = convId || sessionGruppoRef.current;
    if (!id) return;
    setConversazioni((prev) => {
      const next = integraConversazioneAttiva(prev, id, messages);
      return conversazioniUguali(prev, next) ? prev : next;
    });
  }, [convId, messages]);

  // Refresh immediato quando si apre il cassetto conversazioni (desktop o FAB mobile):
  // senza questo, l'utente vede la lista "congelata" all'ultimo poll (fino a 8s fa).
  useEffect(() => {
    if (convDrawerAperto || chatFluttuante || workerFull) caricaConversazioni();
  }, [convDrawerAperto, chatFluttuante, workerFull, caricaConversazioni]);

  // Chat da Lavori («Chat con questa casella»): compaiono nel menu Worker appena arrivano i lavori.
  useEffect(() => {
    setConversazioni((prev) => {
      const next = integraConversazioniDaLavori(prev, lavori);
      return conversazioniUguali(prev, next) ? prev : next;
    });
  }, [lavori]);

  // Auto-apri l'ultima conversazione recente se la chat è vuota (sync cross-device).
  // (1) Primo caricamento: apre l'ultima conv <24h (smartphone ↔ desktop).
  // (2) Dopo: apre se ID nuovo O stessa conv aggiornata (timestamp cresciuto = messaggio da altro device).
  // Mai se Nicola ha premuto «+» (nuovaChatManualeRef finché non salva la prima riga).
  useEffect(() => {
    if (nuovaChatManualeRef.current) return;
    if (convId) return;
    if (!caricato) return;
    if (conversazioni.length === 0) return;
    if (messages.some((m) => !m.prompt && !m.pending)) return;
    const oreMax = 24 * 60 * 60 * 1000;
    const recente = [...conversazioni]
      .sort((a, b) => new Date(b.updated_at ?? b.created_at).getTime() - new Date(a.updated_at ?? a.created_at).getTime())
      .find((c) => Date.now() - new Date(c.updated_at ?? c.created_at).getTime() < oreMax);
    if (!recente) return;
    const ts = recente.updated_at ?? recente.created_at;
    if (!autoApriAlCaricamentoFatto.current) {
      autoApriAlCaricamentoFatto.current = true;
      autoApriEseguitoPer.current = recente.id;
      autoApriUltimoTs.current = ts;
      void continuaConversazioneRef.current(recente.id);
      return;
    }
    if (autoApriEseguitoPer.current === recente.id) {
      if (autoApriUltimoTs.current && ts <= autoApriUltimoTs.current) return;
    }
    autoApriEseguitoPer.current = recente.id;
    autoApriUltimoTs.current = ts;
    void continuaConversazioneRef.current(recente.id);
  }, [conversazioni, convId, messages, caricato]);

  // Baseline pallini v3: quando arrivano i lavori, marca le chat storiche (risposte solo nei Lavori).
  useEffect(() => {
    if (!convServer || conversazioni.length === 0) return;
    migraConvLetteBaseline(conversazioni, gruppiConvById);
  }, [convServer, conversazioni, gruppiConvById]);

  // Esci dall'Assistente → segna letta la chat che avevi aperta (pallino sparisce).
  const vistaPrecRef = useRef(vista);
  useEffect(() => {
    if (vistaPrecRef.current === "assistente" && vista !== "assistente") segnaLettaChatAttiva();
    vistaPrecRef.current = vista;
  }, [vista]);

  // Chat aperta: segna letta (timestamp ≥ ultimo movimento conv+lavori). Si ripete al poll lavori
  // perché ultimoAt può arrivare dopo il primo «segna letta» con orologio locale.
  useEffect(() => {
    const id = convId;
    if (!id || (vista !== "assistente" && !chatFluttuante && !workerFull)) return;
    const msgs = messages.filter((m) => !m.prompt && !m.pending);
    const last = msgs[msgs.length - 1];
    if (last?.role === "assistant") segnaLetta(id);
  }, [messages, convId, vista, chatFluttuante, workerFull, lavori, conversazioni]);

  // 🔊 Live voce (senza API): a modalità attiva, leggi ad alta voce l'ULTIMA risposta completa
  // del worker, una volta sola (browser speechSynthesis). Le partial/pending non si leggono.
  useEffect(() => {
    if (!voceWorker) return;
    const reali = messages.filter((m) => m.role === "assistant" && !m.pending && m.content);
    const last = reali[reali.length - 1];
    if (!last) return;
    const key = last.id ?? last.content;
    if (ultimoParlatoRef.current === key) return;
    ultimoParlatoRef.current = key;
    // Mani libere: finita la risposta a voce, riapro il microfono per il tuo turno (se la modalità
    // è ancora attiva e non sta già arrivando un'altra risposta). Conversazione a voce continua, senza API.
    parlaVoce(last.content, () => {
      if (voceWorker && !loading && !ascoltando) dettaVoce();
    });
  }, [messages, voceWorker]);

  function toggleVoceWorker() {
    setVoceWorker((on) => {
      const nuovo = !on;
      if (nuovo) {
        // Non rileggere la risposta già a schermo: parti dalle PROSSIME.
        const reali = messages.filter((m) => m.role === "assistant" && !m.pending && m.content);
        const last = reali[reali.length - 1];
        ultimoParlatoRef.current = last ? (last.id ?? last.content) : null;
      } else {
        fermaVoce();
      }
      return nuovo;
    });
  }

  // Riapertura pagina = chat sempre nuova (comportamento voluto da Nicola).
  // La chat corrente resta attiva mentre navighi tra le sezioni nella stessa sessione
  // (stato React), ma non viene ripristinata alla riapertura del browser/tab.

  // Persistenza della SESSIONE: i messaggi vivono in sessionStorage (restano al refresh, si azzerano a
  // fine sessione). NON si ricorda più "l'ultima chat aperta": all'apertura si riparte dall'ultima
  // conversazione creata (effetto qui sopra). Lo storico non si perde: ogni scambio è già in Conversazioni.
  // Diario e briefing restano in localStorage (memoria persistente, si ritrovano al refresh).
  useEffect(() => {
    try {
      // Pulizia una-tantum: vecchie copie della chat corrente in localStorage (prima del passaggio
      // a sessionStorage) verrebbero altrimenti ignorate ma resterebbero lì a occupare spazio.
      localStorage.removeItem("mycity_chat");
      localStorage.removeItem("mycity_convid");
      // 🆕 All'apertura NON si ripristina più "l'ultima chat aperta": la prima chat è l'ULTIMA CHE HO
      // CREATO (vedi l'effetto qui sotto), così riparto sempre dal filo più fresco, non da dove ero.
      sessionStorage.removeItem("mycity_chat");
      sessionStorage.removeItem("mycity_convid");
      try {
        // localStorage (nuovo canale, sopravvive al riavvio) con fallback a sessionStorage per le
        // sessioni aperte prima del fix — così un pending in volo non si perde durante la migrazione.
        const pendRaw = localStorage.getItem(PENDING_CHAT_KEY) || sessionStorage.getItem(PENDING_CHAT_KEY);
        if (pendRaw) {
          const parsed = JSON.parse(pendRaw);
          // Nuovo formato: array di pendenti. Retro-compatibile col vecchio oggetto singolo.
          const lista = (Array.isArray(parsed) ? parsed : [parsed]) as {
            id: string;
            tipo: string;
            targetConvId?: string;
            creatoIl?: number;
          }[];
          // AR-258: le attese salvate vanno divise fra vive e scadute PRIMA di rimetterle in circolo.
          // Le voci senza `creatoIl` vengono dalla versione precedente al fix: sono proprio le bolle
          // eterne rimaste in localStorage, quelle che facevano girare «sto elaborando» all'infinito
          // anche dopo un riavvio del browser. Ripristinarle com'erano avrebbe riacceso il difetto.
          const valide = lista
            .filter((p) => p?.id && p.targetConvId)
            .map((p) => ({ id: p.id, tipo: p.tipo, targetConvId: p.targetConvId as string, creatoIl: p.creatoIl }));
          const { vive, scadute } = separaPending(valide, Date.now());
          for (const pend of vive) pendingLavoroChatRef.current.set(pend.id, pend);
          if (scadute.length) {
            // Non si cancellano in silenzio: la chat che le aspettava riceve una riga che dice cos'è
            // successo. Una bolla sparita senza spiegazione è un altro modo di mentire.
            for (const pend of scadute) aggiornaMessaggiConversazione(pend.targetConvId, messaggioAttesaScaduta());
            persistPendings();
          }
          setPendingCount(pendingLavoroChatRef.current.size);
        }
      } catch {}
      const d = localStorage.getItem("mycity_diario");
      if (d) setDiario(JSON.parse(d));
      const b = localStorage.getItem("mycity_briefing");
      if (b) {
        const o = JSON.parse(b);
        if (o.briefing) setBriefing(o.briefing);
        if (o.ultimoAt) setUltimoAt(o.ultimoAt);
      }
    } catch {}
    setCaricato(true);
  }, []);

  useEffect(() => {
    if (caricato) try { sessionStorage.setItem("mycity_chat", JSON.stringify(messages)); } catch {}
  }, [messages, caricato]);
  useEffect(() => {
    if (caricato) try { localStorage.setItem("mycity_diario", JSON.stringify(diario)); } catch {}
  }, [diario, caricato]);
  useEffect(() => {
    if (caricato && briefing) try { localStorage.setItem("mycity_briefing", JSON.stringify({ briefing, ultimoAt })); } catch {}
  }, [briefing, ultimoAt, caricato]);
  // (Rimosso) Non si memorizza più "l'ultima chat aperta": all'apertura riparto sempre dall'ultima creata.

  // Ponte col cervello: polling lavori — 2s se C'È QUALSIASI chat in attesa (anche di
  // un'altra conversazione), 8s altrimenti. Risolve TUTTI i pendenti, non solo l'ultimo.
  // Lista leggera (solo metadati); corpo completo solo per chat in corso / pendenti.
  // ── I NOMI DELLE CASELLE ────────────────────────────────────────────────────────────────────
  // Il poll non porta `richiesta` (troppo pesante: 9,8 KB di media sulle chat), e senza richiesta
  // ogni casella si chiamava come la sua specie: «analisi», «analisi», «playbook», «playbook»
  // (Nicola, 12/8, screenshot dei Lavori). Il nome lo calcola il server su richiesta, per le
  // caselle in cima ai gruppi — cioè quelle che si vedono in lista — e poi resta salvato: la
  // richiesta di un lavoro non cambia più dopo la nascita della riga, quindi si chiede una volta.
  const nomiLavoriRef = useRef<Record<string, string>>({});
  const nomiChiestiRef = useRef<Set<string>>(new Set());
  const nomiPronti = useRef(false);
  if (typeof window !== "undefined" && !nomiPronti.current) {
    nomiPronti.current = true;
    nomiLavoriRef.current = leggiNomiLavoriLocali();
  }

  async function assicuraNomiLavori(lista: Lavoro[]) {
    // Solo i capi-gruppo: dentro una conversazione aperta i titoli arrivano già col dettaglio.
    const capi = raggruppaLavori(lista, leggiMappaGruppiLocali()).map((g) => g.lavori[0]);
    const mancanti = capi
      .filter((l) => l && !l.richiesta && !nomiLavoriRef.current[l.id] && !nomiChiestiRef.current.has(l.id))
      .map((l) => l.id);
    if (mancanti.length === 0) return;

    // A blocchi (il server ne legge al massimo 25 per volta), in fila e non tutti insieme: è una
    // rifinitura della vista, non deve rubare banda alla chat che sta rispondendo.
    for (let i = 0; i < mancanti.length && i < 120; i += 20) {
      const blocco = mancanti.slice(i, i + 20);
      blocco.forEach((id) => nomiChiestiRef.current.add(id));
      try {
        const r = await fetch("/api/lavori/nomi", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: blocco }),
          cache: "no-store",
        });
        if (!r.ok) {
          // Il server non è riuscito a leggere (memoria giù, database che non risponde): NON è
          // «questa casella non ha un nome». Tolgo il segno di «già chiesto» e riprovo al
          // prossimo giro di poll, invece di lasciare le caselle senza nome fino al ricaricamento.
          blocco.forEach((id) => nomiChiestiRef.current.delete(id));
          return;
        }
        const d = await r.json();
        const nomi: Record<string, string> = d?.nomi || {};
        if (Object.keys(nomi).length === 0) continue;
        Object.assign(nomiLavoriRef.current, nomi);
        salvaNomiLavoriLocali(nomiLavoriRef.current);
        setLavori((prev) => {
          const merged = prev.map((l) => (nomi[l.id] && l.titolo !== nomi[l.id] ? { ...l, titolo: nomi[l.id] } : l));
          return lavoriUguali(prev, merged) ? prev : merged;
        });
      } catch {
        // Niente nome, per ora: la casella resta col nome della specie e si riprova al prossimo
        // giro di poll (tolgo il segno di «già chiesto», altrimenti non ci riproverebbe mai).
        blocco.forEach((id) => nomiChiestiRef.current.delete(id));
        return;
      }
    }
  }

  // AR-715 · AR-716 — IL PRECARICO DEI TESTI DELLE CHAT.
  // L'elenco arriva muto (niente domanda, niente risposta) e `arricchisciLavoriAttivi` qui sotto
  // rilegge SOLO i lavori ancora in corso: un lavoro già finito non lo rilegge nessuno, quindi dopo
  // un ricaricamento le conversazioni dei Lavori si ricostruivano da niente — una spariva
  // dall'elenco, l'altra si accorciava in silenzio. Le due funzioni che le ricostruiscono girano
  // durante il disegno della pagina e non possono aspettare una lettura: la lettura si fa QUI, una
  // volta sola per riga, e il risultato resta nella lista (il merge del poll conserva `richiesta` e
  // `risultato` già noti). Chi decide cosa leggere è `idsDaPrecaricareInElenco`, che è puro.
  const testiChiestiRef = useRef<Set<string>>(new Set());
  // Gli id che il precarico ha riletto e sono TORNATI (anche vuoti): il pallino li conta come letti.
  // È uno stato, non un ref: quando tornano tutti vuoti la lista non cambia, e il pallino deve ridisegnarsi.
  const [testiTornati, setTestiTornati] = useState<ReadonlySet<string>>(() => new Set());

  async function precaricaTestiDelleChat(lista: Lavoro[]) {
    const mappa = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
    const ids = idsDaPrecaricareInElenco(lista, mappa, testiChiestiRef.current);
    if (ids.length === 0) return;
    ids.forEach((id) => testiChiestiRef.current.add(id));
    let dettagli: Awaited<ReturnType<typeof leggiDettagliLavori>> = [];
    try {
      dettagli = await leggiDettagliLavori(ids);
    } catch {
      // errore di rete: nessuna riga è arrivata, tutte tornano in gioco (sotto)
    }
    // Non «tutti o nessuno»: tolgo il segno di «già chiesto» solo alle righe NON arrivate affatto (lettura
    // fallita o parziale). Una riga arrivata vuota è un lavoro senza testo: non va richiesta ogni otto secondi.
    idsDaRimettereInGioco(ids, dettagli).forEach((id) => testiChiestiRef.current.delete(id));
    setTestiTornati((prev) => conTornati(prev, dettagli));
    if (dettagli.length === 0) return;
    const prima = lavoriRef.current;
    const dopo = fondiDettagli(prima, dettagli);
    if (!lavoriUguali(prima, dopo)) setLavori(dopo);
  }

  async function arricchisciLavoriAttivi(lista: Lavoro[]): Promise<Lavoro[]> {
    const ids = new Set<string>();
    for (const p of pendingLavoroChatRef.current.values()) ids.add(p.id);
    for (const l of lista) {
      if (l.stato === "in_corso") ids.add(l.id);
    }
    if (ids.size === 0) return lista;
    try {
      const r = await fetch("/api/lavori/dettagli", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [...ids] }),
        cache: "no-store",
      });
      const d = await r.json();
      const map = new Map<string, Lavoro>((d.lavori || []).map((l: Lavoro) => [l.id, l]));
      if (map.size === 0) return lista;
      return lista.map((l) => (map.has(l.id) ? { ...l, ...map.get(l.id)! } : l));
    } catch {
      return lista;
    }
  }

  useEffect(() => {
    let stop = false;
    const carica = async (limitArchivio = archivioLimit) => {
      try {
        const r = await fetch(`/api/lavori?limit=${limitArchivio}`, { cache: "no-store" });
        const d = await r.json();
        if (!stop && Array.isArray(d.lavori)) {
          const arricchiti = await arricchisciLavoriAttivi(d.lavori);
          // Aggiorna SOLO se la lista è davvero cambiata: un array nuovo ma identico
          // ri-renderizzerebbe tutto il Pannello ad ogni tick (2-8s) inutilmente.
          // AR-605 — l'avviso agli altri riquadri (`emitSyncDaLavoriFiniti`) stava dentro l'updater:
          // a ogni tick del poll poteva partire due volte, cioè due giri di ricarica per una sola
          // risposta arrivata. Calcolo dallo specchio, avviso fuori, una volta sola.
          const prev = lavoriRef.current;
          const merged = arricchiti.map((l) => {
            const nome = nomiLavoriRef.current[l.id];
            const old = prev.find((p) => p.id === l.id);
            if (!old) return nome ? { ...l, titolo: nome } : l;
            return {
              ...l,
              richiesta: l.richiesta ?? old.richiesta,
              risultato: l.risultato ?? old.risultato,
              titolo: nome ?? l.titolo ?? old.titolo,
            };
          });
          if (!lavoriUguali(prev, merged)) {
            setLavori(merged);
            emitSyncDaLavoriFiniti(prev, merged);
          }
          // I nomi mancanti si chiedono dopo aver mostrato la lista: la vista non aspetta.
          void assicuraNomiLavori(arricchiti);
          // …e per la stessa ragione i testi delle chat: la lista si vede subito, il testo arriva.
          void precaricaTestiDelleChat(merged);
          if (d.conteggi?.coda != null) {
            setConteggiLavori({ coda: d.conteggi.coda, archivio: d.conteggi.archivio });
          }
          if (d.archivio?.hasMore != null) setArchivioHasMore(Boolean(d.archivio.hasMore));
          if (pendingLavoroChatRef.current.size > 0) {
            risolviLavoriPendenti(arricchiti);
          }
        }
      } catch {}
    };
    carica();
    const onLavori = () => carica();
    window.addEventListener("mycity:lavori", onLavori);
    // 400→800 mentre una risposta è in arrivo: il canale SSE (ping) guida già gli aggiornamenti
    // in tempo reale, quindi questo poll è la rete di sicurezza — dimezzarlo taglia il carico su
    // Supabase senza rallentare lo streaming a schermo.
    const ms = loading || pendingLavoroChatRef.current.size > 0 ? 800 : 8000;
    const id = setInterval(() => carica(), ms);

    // 🔴 TEMPO REALE (push): mentre una risposta scorre, apro il canale SSE e ricarico a ogni "ping"
    // (il worker sta scrivendo parola per parola). Fallback totale: se il canale non parte o cade,
    // resta il setInterval qui sopra → la chat funziona identica a prima.
    let es: EventSource | null = null;
    let pingDebounce: ReturnType<typeof setTimeout> | null = null;
    const rispostaInArrivo = loading || pendingLavoroChatRef.current.size > 0;
    if (rispostaInArrivo && typeof window !== "undefined" && "EventSource" in window) {
      try {
        es = new EventSource("/api/lavori/stream");
        es.addEventListener("ping", () => {
          if (pingDebounce) return; // coalesce le raffiche di token → un solo refresh ogni ~120ms
          pingDebounce = setTimeout(() => {
            pingDebounce = null;
            carica();
          }, 120);
        });
        es.addEventListener("end", () => {
          try {
            es?.close();
          } catch {
            /* già chiuso */
          }
        });
      } catch {
        es = null;
      }
    }

    return () => {
      stop = true;
      clearInterval(id);
      if (pingDebounce) clearTimeout(pingDebounce);
      try {
        es?.close();
      } catch {
        /* già chiuso */
      }
      window.removeEventListener("mycity:lavori", onLavori);
    };
  }, [loading, pendingCount, archivioLimit]);

  async function caricaAltroArchivio() {
    if (caricamentoArchivio) return;
    setCaricamentoArchivio(true);
    const nuovoLimit = archivioLimit + 100;
    try {
      const r = await fetch(`/api/lavori?limit=${nuovoLimit}`, { cache: "no-store" });
      const d = await r.json();
      if (Array.isArray(d.lavori)) {
        // I nomi già noti si riattaccano subito (altrimenti le righe vecchie tornerebbero senza
        // nome); quelli delle righe appena arrivate si chiedono dopo aver mostrato la lista.
        // AR-715/716, DOMANDA ⑥ («quali cancelli eredita il canale nuovo?»): questa è la SECONDA
        // porta che riscrive la lista, e non ereditava niente. Sostituiva le righe con quelle
        // appena arrivate — mute — buttando via i testi già letti, e siccome le righe risultavano
        // «già chieste» non le rileggeva più nessuno: «Carica altro» faceva sparire le chat che il
        // precarico aveva appena riportato. Adesso conserva ciò che sa e ripassa dallo stesso
        // precarico del poll.
        const noti = lavoriRef.current;
        const conNomi: Lavoro[] = d.lavori.map((l: Lavoro) => {
          const vecchio = noti.find((p) => p.id === l.id);
          return {
            ...l,
            richiesta: l.richiesta ?? vecchio?.richiesta,
            risultato: l.risultato ?? vecchio?.risultato,
            titolo: nomiLavoriRef.current[l.id] ?? l.titolo ?? vecchio?.titolo,
          };
        });
        setLavori(conNomi);
        if (d.conteggi?.coda != null) {
          setConteggiLavori({ coda: d.conteggi.coda, archivio: d.conteggi.archivio });
        }
        if (d.archivio?.hasMore != null) setArchivioHasMore(Boolean(d.archivio.hasMore));
        setArchivioLimit(nuovoLimit);
        void assicuraNomiLavori(conNomi);
        void precaricaTestiDelleChat(conNomi);
      }
    } catch {
    } finally {
      setCaricamentoArchivio(false);
    }
  }


  // Chat Worker fullscreen (z-50) copriva il drawer nav (z-40): con menu sito aperto in grande, nav sopra.
  const navSopraWorker = workerFull && navAperta;

  return (
    <div className="min-h-screen flex flex-col">
      <header ref={headerRef} className={`sticky top-0 backdrop-blur-md border-b ${navSopraWorker ? "z-[70]" : "z-20"}`} style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg-page) 88%, transparent)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-5 py-3 flex items-center gap-3">
          {/* Icona menù nella barra in alto: apre/chiude il menù laterale su tutti i
              formati (desktop e telefono). */}
          <button
            onClick={() => setNavAperta((v) => !v)}
            className="grid place-items-center w-9 h-9 rounded-xl shrink-0 transition hover:bg-black/[0.04]"
            style={{ color: "var(--text-muted)" }}
            aria-label="Apri o chiudi il menù"
            aria-expanded={navAperta}
            title="Menù"
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="grid place-items-center w-9 h-9 rounded-xl bg-brand text-white font-bold shadow-card shrink-0">
              M
            </div>
            <div className="leading-tight min-w-0">
              <h1 className="font-semibold text-[16px] tracking-tight truncate" style={{ color: "var(--text-primary)" }}>Pannello di Controllo</h1>
              <span className="t-eti text-[12px]">AD MyCity</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Aggiornato dataDato={datiAl} at={datiAggiornatiAt} className="hidden sm:inline-flex" />
            {/* Mobile: solo il pallino di stato Worker/AD (la pill piena è sm+). (bug #9) */}
            <span
              className={`sm:hidden w-2.5 h-2.5 rounded-full shrink-0 ${
                workerVivo ? "bg-emerald-600" : adInPausa ? "bg-amber-500" : vivo ? "bg-red-500" : "bg-amber-500"
              }`}
              aria-label="Stato worker"
              title={
                workerVivo
                  ? "Worker ON: sta processando la coda"
                  : adInPausa
                    ? "L'AD è in pausa"
                    : vivo
                      ? "Worker spento: i lavori restano in coda"
                      : "In prova: memoria o giro non ancora attivi"
              }
            />
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ring-1 ${
                workerVivo
                  ? "bg-green-50 text-green-700 ring-green-200 dark:bg-emerald-950/40 dark:text-emerald-400/90 dark:ring-emerald-900/60"
                  : adInPausa
                    ? "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800"
                    : vivo
                      ? "bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-800"
                      : "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800"
              }`}
              title={
                workerVivo
                  ? "Il worker sul VPS sta processando la coda chat"
                  : adInPausa
                    ? "L'AD è in pausa: riattivalo dal Pannello"
                    : vivo
                      ? "Memoria ok ma il worker VPS non batte: i lavori restano in coda"
                      : "Memoria o giro non ancora attivi"
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  workerVivo ? "bg-emerald-600" : adInPausa ? "bg-amber-500" : vivo ? "bg-red-500" : "bg-amber-500"
                }`}
              />
              {workerVivo ? "Worker ON" : adInPausa ? "In pausa" : vivo ? "Worker spento" : "In prova"}
            </span>
          </div>
        </div>
        {/* Seconda riga header: ricerca globale */}
        <div className="px-4 sm:px-5 pb-2 pt-0" style={{ borderTop: "1px solid var(--border)" }}>
          <div className="max-w-6xl mx-auto">
            <RicercaGlobale inHeader />
          </div>
        </div>
      </header>

      {/* Layout a due colonne: sidebar (richiudibile) + contenuto. Niente è stato tolto:
          tutte le aree ci sono, solo raggruppate e con nomi chiari.
          La sidebar è BLOCCATA: parte sotto la testata (mai coperta) e segue lo scroll
          per tutta la pagina — sticky su desktop, drawer fisso su telefono. */}
      <div className="flex flex-1 min-h-0 items-stretch">
        {navAperta && navMisurata && (
          <button
            className={`fixed inset-x-0 bottom-0 top-[var(--altezza-testata)] bg-black/40 lg:hidden ${navSopraWorker ? "z-[55]" : "z-30"}`}
            onClick={() => setNavAperta(false)}
            aria-label="Chiudi il menù"
          />
        )}

        <aside
          className={`fixed lg:sticky top-[var(--altezza-testata)] left-0 h-[calc(100dvh-var(--altezza-testata))] lg:self-start shrink-0 overflow-hidden transition-[width,transform] duration-200 ${
            navSopraWorker ? "z-[60]" : "z-40"
          } ${
            !navMisurata
              ? "w-64 -translate-x-full lg:translate-x-0"
              : navAperta
                ? "w-64 translate-x-0"
                : "w-64 -translate-x-full lg:w-0"
          }`}
          style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)" }}
        >
          <nav className="w-64 h-full overflow-y-auto scroll-soft p-3 flex flex-col gap-1">
            {(() => {
              const GRUPPI: { gruppo: string | null; voci: { id: Vista; label: string; icon: React.ReactNode }[] }[] = [
                {
                  gruppo: null,
                  voci: [
                    { id: "plancia", label: "Home", icon: <Home size={15} /> },
                    { id: "azioni", label: "Azioni", icon: <Zap size={15} /> },
                    { id: "memoria", label: "Memoria", icon: <Layers size={15} /> },
                  ],
                },
                {
                  gruppo: "Approfondisci",
                  voci: [
                    { id: "numeri", label: "Numeri", icon: <BarChart3 size={15} /> },
                    { id: "analisi-report", label: "Analisi & report", icon: <LineChart size={15} /> },
                    { id: "persone", label: "Negozi & clienti", icon: <Users size={15} /> },
                    { id: "operazioni", label: "Operazioni", icon: <Truck size={15} /> },
                    { id: "mondo", label: "Mercato", icon: <Globe size={15} /> },
                    { id: "intelligence", label: "Intelligence & opportunità", icon: <Telescope size={15} /> },
                  ],
                },
                {
                  gruppo: "Macchina",
                  voci: [
                    { id: "cervello", label: "Radiografia macchina", icon: <Cpu size={15} /> },
                    { id: "salute-sito", label: "Salute sito", icon: <Store size={15} /> },
                    { id: "auto-coscienza", label: "Auto-coscienza", icon: <Microscope size={15} /> },
                  ],
                },
                {
                  gruppo: "Sistema",
                  voci: [
                    { id: "contenuti", label: "Diretta contenuti", icon: <Radio size={15} /> },
                    { id: "lavori", label: "Lavori", icon: <Brain size={15} /> },
                    { id: "assistente", label: "Worker", icon: <Send size={15} /> },
                  ],
                },
              ];
              return GRUPPI.map((g) => (
                <div key={g.gruppo ?? "top"} className="flex flex-col gap-1">
                  {g.gruppo && <div className="t-micro px-2 pt-3 pb-1">{g.gruppo}</div>}
                  {g.voci.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => {
                        if (v.id === "assistente") {
                          apriWorkerPopup(true);
                        } else {
                          setVista(v.id);
                          setWorkerFull(false);
                          setChatFluttuante(false);
                        }
                        if (typeof window !== "undefined" && window.innerWidth < 1024) setNavAperta(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-left transition ${
                        vista === v.id || (v.id === "assistente" && workerAperto) ? "bg-brand text-white shadow-card" : "hover:bg-black/[0.04]"
                      }`}
                      style={vista === v.id || (v.id === "assistente" && workerAperto) ? undefined : { color: "var(--text-muted)" }}
                    >
                      {v.icon}
                      <span className="truncate">{v.label}</span>
                    </button>
                  ))}
                </div>
              ));
            })()}
          </nav>
        </aside>

        <main className={`flex-1 min-w-0 max-w-5xl mx-auto w-full ${vista === "assistente" ? "flex flex-col min-h-0 px-4 sm:px-6 pt-4 pb-0" : "px-4 sm:px-6 py-5 sm:py-6 space-y-5"}`}>

        <ReteArea key={vista} nome={AREE_NOTE[vista] || "questa"}>

        {/* 🧪 Modalità demo: prova la macchina viva senza chiavi (banner + interruttore) */}
        {vista !== "assistente" && <DemoBanner />}

        {/* Timbro globale: quando i dati del pannello sono stati aggiornati (visibile ovunque) */}
        {vista !== "assistente" && datiAggiornatiAt && (
          <div className="-mt-1">
            <Aggiornato dataDato={datiAl} at={datiAggiornatiAt} />
          </div>
        )}
        {/* Velocità (perf home, 25/11/2026): finché il primo dato non arriva, la riga del timbro
            resta riservata (vuota e invisibile) invece di non esserci. Prima compariva dopo e
            spingeva giù tutta la home «Cosa conta ora» (uno dei salti che Lighthouse contava). */}
        {vista !== "assistente" && !datiAggiornatiAt && (
          <div className="-mt-1" aria-hidden="true">
            <span className="t-aggiornato invisible">🕗</span>
          </div>
        )}

        {/* ===================== PLANCIA ===================== */}
        {vista === "plancia" && (
          <Plancia metriche={metriche} briefing={briefing} onVaiA={(a) => applicaVistaSalvata(a)} />
        )}

        {/* ===================== AZIONI (corsia operativa) ===================== */}
        {vista === "azioni" && <Azioni />}

        {/* ===================== MEMORIA (hub: viva · archivio · storico) ===================== */}
        {(vista === "memoria" || vista === "report" || vista === "esplora" || vista === "storico") && (
          <Memoria />
        )}
        {vista === "cervello" && <RadiografiaMacchinaArea />}

        {/* ===================== SALUTE SITO ===================== */}
        {vista === "salute-sito" && <SaluteSitoArea />}

        {/* ===================== AUTO-COSCIENZA ===================== */}
        {vista === "auto-coscienza" && <AutoCoscienzaArea />}

        {/* ===================== DIRETTA CONTENUTI ===================== */}
        {vista === "contenuti" && <DirettaContenuti />}

        {/* ===================== LAVORI DEL CERVELLO ===================== */}
        {vista === "lavori" && (
          <Lavori
            lavori={lavori}
            onSvuota={svuotaLavori}
            workerVivo={workerVivo}
            adInPausa={adInPausa}
            conteggi={conteggiLavori}
            archivioHasMore={archivioHasMore}
            archivioCaricati={lavori.filter((l) => l.stato === "fatto" || l.stato === "annullato").length}
            onCaricaAltroArchivio={caricaAltroArchivio}
            caricamentoArchivio={caricamentoArchivio}
          />
        )}

        {/* ===================== NUMERI ===================== */}
        {vista === "numeri" && (
          <NumeriArea
            aggAt={datiAggiornatiAt}
            cockpit={
            <section className="card p-4">
              <div className="flex items-center gap-2.5 mb-1">
                <span className="sez-ico"><BarChart3 size={16} /></span>
                <span className="t-sez">Tutti i numeri</span>
                <button
                  onClick={toggleTutteCat}
                  className="ml-auto text-[11px] font-medium text-black/55 hover:text-brand transition px-2 py-1 rounded-lg hover:bg-brand-50/60"
                >
                  {tutteCatAperte ? "Chiudi tutte" : "Apri tutte"}
                </button>
              </div>
              <p className="t-eti mb-3 pl-[42px]">Tocca una categoria per aprirla; le celle spente sono fonti da collegare.</p>

              <div className="space-y-1.5">
                {CATEGORIE_NUMERI.map((c, i) => {
                  const nuovoGruppo = i === 0 || CATEGORIE_NUMERI[i - 1].gruppo !== c.gruppo;
                  return (
                    <Fragment key={c.titolo}>
                      {nuovoGruppo && c.gruppo !== "Panoramica" && <div className="t-micro px-0.5 pt-2 pb-0.5">{c.gruppo}</div>}
                      <CategoriaNumeri
                        emoji={c.emoji}
                        titolo={c.titolo}
                        sottotitolo={c.sottotitolo}
                        kpis={c.kpis}
                        snapshot={c.snapshot}
                        metriche={metriche}
                        open={catAperte.has(c.titolo)}
                        onToggle={() => toggleCat(c.titolo)}
                      />
                    </Fragment>
                  );
                })}
              </div>
            </section>
            }
          />
        )}

        {/* ===================== ANALISI & REPORT ===================== */}
        {vista === "analisi-report" && <NumeriReport />}

        {/* ===================== PERSONE ===================== */}
        {vista === "persone" && (
          <AreaModuli area="persone" titolo="🤝 Persone" sottotitolo="Chi compra, chi vende, chi consegna e chi lavora con noi." metriche={metriche} aggAt={datiAggiornatiAt} />
        )}

        {/* ===================== OPERAZIONI ===================== */}
        {vista === "operazioni" && (
          <AreaModuli area="operazioni" titolo="⚙️ Operazioni" sottotitolo="Ordini, consegne, catalogo, campagne e lavori in corso." metriche={metriche} aggAt={datiAggiornatiAt} />
        )}

        {/* ===================== MONDO & RISCHI ===================== */}
        {vista === "mondo" && (
        <div className="space-y-4">
          <div>
            <h2 className="t-area">🌍 Mondo & rischi</h2>
            <p className="t-eti mt-0.5">Tutto ciò che ci impatta da fuori: mercato, reputazione, sicurezza, futuro.</p>
          </div>

          <AreaModuli area="mondo" metriche={metriche} aggAt={datiAggiornatiAt} />
        </div>
        )}

        {/* ===================== INTELLIGENCE & OPPORTUNITÀ ===================== */}
        {vista === "intelligence" && <Intelligence />}

        {/* ===================== SCHEDA: ASSISTENTE ===================== */}
        {vista === "assistente" && (
          <section className="card flex flex-col flex-1 min-h-0 overflow-hidden relative isolate">
          {convId && (
            <div className="px-5 pt-4 pb-3 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="text-[15px] font-semibold tracking-tight truncate" style={{ color: "var(--text-primary)" }}>
                {conversazioni.find((c) => c.id === convId)?.titolo || "Conversazione in corso"}
              </div>
            </div>
          )}
          {base && (
            <div className="px-5 py-2 bg-brand-50/70 border-b border-brand/15 text-xs text-brand flex items-center gap-2">
              <Layers size={13} className="shrink-0" />
              <span className="truncate">
                Base: {base.titoli.join(" · ")} — scrivi la tua domanda, ne terrò conto.
              </span>
              <button onClick={() => setBase(null)} className="ml-auto shrink-0 underline hover:no-underline">
                togli
              </button>
            </div>
          )}
          <div ref={scrollBoxRef} onScroll={(e) => { stickFullRef.current = vicinoAlFondo(e.currentTarget); }} className="scroll-soft flex-1 p-5 space-y-3 overflow-y-auto min-h-0">
            {dedupRenderMsgs(messages).map((m, i) =>
              m.prompt ? (
                <div key={m.id ?? i} className="text-left">
                  <div className="t-eti text-xs mb-1.5 flex items-center gap-1">
                    <FileText size={12} className="text-brand shrink-0" />
                    <span className="flex-1 min-w-0">Prompt pronto — incollalo in Claude (claude.ai) col tuo Max: gratis</span>
                    <button
                      type="button"
                      onClick={() => m.id && chiudiPrompt(m.id)}
                      className="shrink-0 grid place-items-center w-6 h-6 rounded-md text-black/40 hover:text-black/70 hover:bg-black/[0.06] transition"
                      aria-label="Chiudi prompt"
                      title="Chiudi"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="border border-brand/25 rounded-xl p-3.5 relative" style={{ background: "var(--brand-soft)" }}>
                    <pre className="text-xs whitespace-pre-wrap font-sans t-corpo leading-relaxed">{m.content}</pre>
                    <button
                      onClick={() => copia(m.content)}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium bg-brand text-white rounded-full px-3 py-1.5 hover:bg-brand-dark active:scale-95 transition"
                    >
                      <Copy size={12} /> Copia
                    </button>
                  </div>
                </div>
              ) : (
                <div key={m.id ?? i} className={m.role === "user" ? "text-right" : "text-left"}>
                  {m.role === "assistant" && m.esperto && (
                    <div className="t-eti text-xs mb-1">
                      {m.esperto.emoji} {m.esperto.nome}
                    </div>
                  )}
                  {m.role === "user" ? (
                    <span className="inline-block px-4 py-2.5 rounded-2xl rounded-br-md text-sm whitespace-pre-wrap max-w-[85%] leading-relaxed bg-brand text-white shadow-card">
                      {m.content}
                    </span>
                  ) : m.pending ? (
                    <div className="inline-flex flex-col items-start gap-1.5 max-w-[92%]">
                      {m.content ? (
                        <div className="chat-bubble-assistant inline-block align-top text-left px-4 py-2.5 rounded-2xl rounded-bl-md max-w-full">
                          <Markdown>{m.content}</Markdown>
                          <span className="ml-0.5 animate-pulse text-sm">▍</span>
                        </div>
                      ) : (
                        <div className="chat-bubble-pending inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl rounded-bl-md text-sm">
                          <Loader2 size={14} className="animate-spin" /> sto pensando…
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => void annullaInvioInCorso()}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600/90 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                        aria-label="Annulla invio"
                        title="Annulla — il messaggio torna nella casella di testo"
                      >
                        <CircleStop size={12} /> Annulla invio
                      </button>
                    </div>
                  ) : (
                    <div className="chat-bubble-assistant inline-block align-top text-left px-4 py-2.5 rounded-2xl rounded-bl-md max-w-[92%]">
                      <Markdown>{m.content}</Markdown>
                    </div>
                  )}
                  {m.role === "assistant" && m.tools && m.tools.length > 0 && (
                    <div className="flex items-center gap-1.5 text-xs t-eti mt-1.5">
                      <Wrench size={12} />
                      {m.tools.map((t) => TOOL_LABELS[t] || t).join(" · ")}
                    </div>
                  )}
                </div>
              )
            )}
            <div ref={endRef} />
          </div>
          <div className="shrink-0">
          {/* AR-400 — l'avviso che prima non c'era: se l'ultimo salvataggio non è arrivato al
              server, questa chat vive solo su questo dispositivo e cambiando telefono sparisce.
              Stesso avviso ambra già in uso nella casella «parla» (ParlaCasella). */}
          {chatSoloLocale && (
            <div
              className="mx-3 mb-1.5 flex items-start gap-1.5 rounded-lg border border-amber-300/60 bg-amber-50 px-2.5 py-1.5 text-[11.5px] leading-snug text-amber-700 dark:bg-amber-950/25"
              role="status"
              data-test="chat-solo-locale"
            >
              <AlertTriangle size={13} className="shrink-0 mt-px" />
              <span>
                Salvata solo su questo dispositivo: il server non ha confermato. Se cambi telefono
                questa conversazione non la ritrovi.
              </span>
            </div>
          )}
          <BarraScritturaChat
            ref={chatInputRef}
            variant="assistente"
            hintInvio={hintInvio}
            loading={loading}
            allegati={allegatiChat}
            allegatiAvviso={allegatiAvviso}
            avvisoVoce={avvisoVoce}
            ascoltando={ascoltando}
            bozzaCondivisaRef={bozzaChatRef}
            invioBloccatoCondivisoRef={invioChatBloccatoRef}
            onAllegati={aggiungiAllegatiChat}
            onTogliAllegato={togliAllegatoChat}
            onDetta={dettaVoce}
            onInvia={(t) => void mandaAlCervello(t)}
            onPrompt={dammiPrompt}
            voceWorker={voceWorker}
            onToggleVoce={toggleVoceWorker}
            onConversazioni={() => setConvDrawerAperto(true)}
            onNuovaChat={nuovaConversazione}
            chatMessaggi={messages.filter((m) => !m.prompt).map((m) => ({ role: m.role, content: m.content, pending: m.pending }))}
          />
          </div>

          {/* ===== CASSETTO CONVERSAZIONI: sfondo + pannello che scorre da SINISTRA (stile Claude). =====
              Su telefono riempie tutta la chat (w-full); su desktop è un pannello laterale (sm:w-[340px]). */}
          <div
            className={`fixed inset-0 top-[var(--altezza-testata)] z-20 bg-black/25 transition-opacity duration-200 ${convDrawerAperto ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={() => setConvDrawerAperto(false)}
            aria-hidden="true"
          />
          <aside
            className={`fixed top-[var(--altezza-testata)] bottom-0 left-0 z-30 w-full sm:w-[340px] flex flex-col overflow-hidden border-r shadow-2xl transition-transform duration-200 ${convDrawerAperto ? "translate-x-0" : "-translate-x-full"}`}
            style={{ borderColor: "var(--border)", background: "var(--bg-surface)" }}
            aria-hidden={!convDrawerAperto}
          >
            {/* AR-248 — quello che non si vede NON si disegna. Prima il cassetto era solo spinto
                fuori schermo (`-translate-x-full` + `aria-hidden`): per React restava montato, e
                ogni ridisegno della pagina attraversava tutte le righe invisibili ricucendo tre
                volte il thread di ognuna. L'`<aside>` resta (è lui che scorre), il contenuto no. */}
            {convDrawerAperto && (
            <>
            <div className="px-4 py-3 flex items-center justify-between border-b gap-2 shrink-0" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 min-w-0">
                <span className="sez-ico"><MessagesSquare size={15} /></span>
                <span className="t-sez">Conversazioni</span>
              </div>
              <button
                onClick={() => setConvDrawerAperto(false)}
                className="grid place-items-center w-7 h-7 rounded-lg text-black/45 hover:bg-black/[0.05] transition shrink-0"
                aria-label="Chiudi conversazioni"
                title="Chiudi"
              >
                <X size={16} />
              </button>
            </div>
            <div className="px-3 py-2.5 flex items-center gap-2 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
              <button
                type="button"
                onClick={() => { void nuovaConversazione(); setConvDrawerAperto(false); }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-brand/40 text-brand text-[12.5px] font-medium py-2 hover:bg-brand/[0.05] transition"
              >
                <Plus size={14} /> Nuova chat
              </button>
              {conversazioni.length > 0 && (
                <button type="button" onClick={svuotaConversazioni} className="btn-ghost shrink-0">
                  <Trash2 size={12} /> Svuota
                </button>
              )}
            </div>
            {conversazioni.length > 0 && (
              <div className="px-3 py-2 border-b shrink-0 flex items-center gap-2" style={{ borderColor: "var(--border)" }}>
                <CasellaRicercaConv onRicerca={setConvRicercaAttiva} />
              </div>
            )}
            {convSel.length > 0 && (
              <div className="m-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-brand/25 px-3 py-2 shrink-0" style={{ background: "var(--brand-soft)" }}>
                <span className="text-xs text-brand font-medium">{convSel.length} selezionate</span>
                <button
                  type="button"
                  onClick={() => { void usaComeBase(); setConvDrawerAperto(false); }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium bg-brand text-white rounded-full px-3 py-1.5 hover:bg-brand-dark active:scale-95 transition"
                >
                  <Layers size={13} /> Usa come base
                </button>
                <button type="button" onClick={() => setConvSel([])} className="btn-ghost">
                  annulla
                </button>
              </div>
            )}
            {conversazioni.length === 0 ? (
              <p className="t-eti text-[12.5px] px-3 py-6 text-center">
                Ancora nessuna conversazione. Quando scrivi nella chat, la salvo qui e potrai riprenderla.
              </p>
            ) : (
              <div className="scroll-soft flex-1 overflow-y-auto p-2.5 space-y-1.5">
                {/* Ordine: fissate in cima → create più di recente.
                    AR-248/AR-249 — QUALI righe esistono lo decide `righeCassetto` (modulo puro):
                    cassetto chiuso ⇒ nessuna riga, e il filtro usa l'indice già in minuscolo invece
                    di riscandire il testo di ogni messaggio a ogni battuta. */}
                {righeCassetto({
                  aperto: convDrawerAperto,
                  conversazioni: ordinaConversazioni(conversazioni, convPinnate),
                  ricerca: convRicercaAttiva,
                  indice: indiceConvRicerca,
                }).map((c) => {
                  const pinnata = convPinnate.has(c.id);
                  const gruppo = gruppiConvById.get(c.id);
                  const chatVisibile = vista === "assistente" || chatFluttuante;
                  const nonLetta = haRispostaNonLetta(c, convLette, convLetteFp, convId, chatVisibile, gruppo, testiTornati);
                  const thread = threadConvDiLista(c, gruppo);
                  const effMsgs = thread.messaggi;
                  return (
                  <div
                    key={c.id}
                    className={`conv-row flex items-center gap-2.5 ${convId === c.id ? "conv-row-active" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={convSel.includes(c.id)}
                      onChange={() => toggleSel(c.id)}
                      className="w-4 h-4 accent-brand shrink-0"
                      aria-label="Seleziona conversazione"
                    />
                    <button type="button" onClick={() => continuaConversazione(c.id)} className="flex-1 min-w-0 text-left">
                      <div className={`conv-row-title flex items-center gap-1.5 ${convId === c.id ? "text-brand" : ""}`}>
                        {nonLetta === "non-letta" && <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 inline-block" title="Nuova risposta non letta" />}
                        {nonLetta === "non-so" && <span className="w-2 h-2 rounded-full bg-red-500/30 shrink-0 inline-block" title="Sto ancora leggendo i testi: non so se c'è una risposta nuova" />}
                        <span className="truncate">{c.titolo}</span>
                      </div>
                      <div className="conv-row-meta">
                        {conteggioMessaggiDaMostrare(effMsgs.filter((m) => !m.prompt).length, incompletoDopoLettura(thread.incompleto, idsDaRileggerePerThread(gruppo?.lavori ?? []), testiTornati))} messaggi ·{" "}
                        {fa(tsConvAggiornato(c, gruppo))}
                        {convId === c.id && <span className="text-brand font-medium"> · aperta ora</span>}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePin(c.id)}
                      className={`shrink-0 p-1 rounded hover:bg-brand/10 transition ${pinnata ? "text-brand" : "text-black/30 dark:text-white/30 hover:text-brand/60"}`}
                      aria-label={pinnata ? "Sblocca dalla cima" : "Fissa in cima"}
                      title={pinnata ? "Sblocca" : "Fissa in cima"}
                    >
                      <Pin size={13} className={pinnata ? "fill-brand" : ""} />
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminaConversazione(c.id)}
                      className="btn-ghost-danger shrink-0"
                      aria-label="Elimina conversazione"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )})}
              </div>
            )}
            <p className="t-eti text-[10.5px] px-3 py-2 border-t leading-relaxed shrink-0" style={{ borderColor: "var(--border)" }}>
              {/* AR-400 — questa riga diceva «nel database» guardando solo se la memoria È
                  collegata, non se l'ultimo salvataggio è ANDATO. Ora guarda l'esito. */}
              {convServer && !chatSoloLocale
                ? "💾 Salvate nel database: le ritrovi da ogni dispositivo."
                : "💾 Salvate su questo dispositivo."}
            </p>
            </>
            )}
          </aside>
          </section>
        )}

        </ReteArea>
      </main>
      </div>

      {/* 💬 Chat fluttuante: "Parla con l'AD" da qualsiasi area. Nascosto nell'area Assistente (lì c'è la chat intera). */}
      {!chatFluttuante && !workerFull && (
        <button
          onClick={() => apriWorkerPopup(false)}
          className="fixed right-4 sm:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-brand text-white font-semibold text-sm px-4 py-3 shadow-hover hover:bg-brand-dark active:scale-95 transition"
          // safe-area iPhone (PWA): senza, il bottone finisce sotto la barra del gesto home. (mobile)
          style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
          aria-label="Apri il Worker"
        >
          <Send size={16} /> Worker
          {pendingCount > 0 && <span className="w-2 h-2 rounded-full bg-white/90 animate-pulse" />}
        </button>
      )}
      {(chatFluttuante || workerFull) && (
        <>
        {/* Overlay trasparente: chiude al click fuori (in finestra; in workerFull parte sotto la navbar) */}
        <div className={`fixed ${workerFull ? "inset-x-0 bottom-0 top-[var(--altezza-testata)]" : "inset-0"} z-40`} onClick={chiudiWorker} aria-hidden />
        <div
          className={
            workerFull
              ? "fixed inset-x-0 bottom-0 top-[var(--altezza-testata)] z-50 flex flex-col overflow-hidden"
              : "fixed right-3 sm:right-6 z-50 w-[min(440px,calc(100vw-24px))] h-[min(660px,calc(100dvh-72px))] card flex flex-col overflow-hidden"
          }
          // safe-area iPhone (PWA): la barra della chat non deve finire sotto la barra del gesto home. (mobile)
          style={
            workerFull
              ? { background: "var(--bg-surface)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }
              : { boxShadow: "0 20px 60px rgba(0,0,0,0.28)", bottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }
          }
        >
          {/* Colonna centrata con bordi laterali — solo workerFull su desktop */}
          <div
            className={`relative flex flex-col flex-1 min-h-0 overflow-hidden ${workerFull ? "w-full sm:max-w-5xl sm:mx-auto sm:border-l sm:border-r" : ""}`}
            style={workerFull ? { borderColor: "var(--border)" } : undefined}
          >
          {/* AR-218 — la barra alta con la X c'è SEMPRE, anche a schermo intero.
              Prima era dentro `{!workerFull && (…)}`: in modalità piena non veniva proprio
              renderizzata, e non essendoci né Esc né il gesto indietro né un velo cliccabile
              scoperto, il Worker restava aperto e basta. A schermo intero il menù ☰ vive nella barra
              bassa, quindi qui restano solo «riduci a finestra» e «chiudi» — entrambi ≥44px al tocco. */}
          <div
            className="shrink-0 flex items-center justify-end gap-0.5 px-2 py-1.5 border-b"
            style={{ borderColor: "var(--border)", background: "var(--bg-surface-2)" }}
          >
            {!workerFull && (
              <button
                type="button"
                onClick={() => setWorkerConvAperto((v) => !v)}
                className={`grid place-items-center w-11 h-11 sm:w-8 sm:h-8 rounded-lg transition ${
                  workerConvAperto ? "bg-brand/10 text-brand" : "text-black/45 hover:bg-black/[0.06]"
                }`}
                aria-label="Apri o chiudi le conversazioni"
                aria-expanded={workerConvAperto}
                title="Conversazioni"
              >
                <Menu size={15} />
              </button>
            )}
            <button
              type="button"
              onClick={() => apriWorkerPopup(!workerFull)}
              className="grid place-items-center w-11 h-11 sm:w-8 sm:h-8 rounded-lg text-black/45 hover:bg-black/[0.06] transition"
              aria-label={workerFull ? "Riduci a finestra" : "Schermo intero"}
              title={workerFull ? "Riduci a finestra" : "Apri il Worker a schermo intero"}
            >
              {workerFull ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button
              type="button"
              onClick={chiudiWorker}
              className="grid place-items-center w-11 h-11 sm:w-8 sm:h-8 rounded-lg text-black/45 hover:bg-black/[0.06] transition"
              aria-label="Chiudi la chat"
              title="Chiudi (Esc)"
            >
              <X size={15} />
            </button>
          </div>
          {/* Cassetto conversazioni sopra la chat (mobile e desktop) */}
          <div className="relative flex flex-1 min-h-0 overflow-hidden">
          <div
            className={`absolute inset-0 z-20 bg-black/25 transition-opacity duration-200 ${workerConvAperto ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={() => setWorkerConvAperto(false)}
            aria-hidden="true"
          />
          <aside
            className={`flex flex-col overflow-hidden border-r shrink-0 z-30 transition-transform duration-200
              absolute inset-y-0 left-0 w-[min(280px,88%)] shadow-2xl
              ${workerConvAperto ? "translate-x-0" : "-translate-x-full pointer-events-none"}
            `}
            style={{ borderColor: "var(--border)", background: "var(--bg-surface-2)" }}
            aria-hidden={!workerConvAperto}
          >
            {/* AR-248 — stesso cassetto, stessa regola: chiuso ⇒ smontato. Era il secondo posto
                dove le righe invisibili si ridisegnavano (il fix a una copia sola è la forma di
                errore che questo lotto ha già pagato più volte). */}
            {workerConvAperto && (
            <>
            <div className="px-3 py-2.5 flex items-center gap-2 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
              <MessagesSquare size={14} className="text-brand shrink-0" />
              <span className="t-sez text-[13px] truncate">Conversazioni</span>
            </div>
            <button
              onClick={() => { void nuovaConversazione(); }}
              className="m-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-brand/40 text-brand text-[12px] font-medium py-1.5 hover:bg-brand/[0.05] transition shrink-0"
            >
              <Plus size={13} /> Nuova
            </button>
            {conversazioni.length === 0 ? (
              <p className="t-eti text-[11px] px-2 py-3 text-center">Ancora nessuna chat.</p>
            ) : (
              <div className="scroll-soft flex-1 overflow-y-auto p-2 space-y-1 min-h-0">
                {righeCassetto({
                  aperto: workerConvAperto,
                  conversazioni: ordinaConversazioni(conversazioni, convPinnate),
                  ricerca: convRicercaAttiva,
                  indice: indiceConvRicerca,
                }).map((c) => {
                  const pinnata = convPinnate.has(c.id);
                  const gruppo = gruppiConvById.get(c.id);
                  const chatVisibile = chatFluttuante || workerFull;
                  const nonLetta = haRispostaNonLetta(c, convLette, convLetteFp, convId, chatVisibile, gruppo, testiTornati);
                  const thread = threadConvDiLista(c, gruppo);
                  const effMsgs = thread.messaggi;
                  const attiva = c.id === convId;
                  return (
                    <div
                      key={c.id}
                      className={`conv-row flex items-center gap-1.5 ${attiva ? "conv-row-active" : ""}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          scrollDopoDrawerRef.current = true;
                          void continuaConversazione(c.id);
                          setWorkerConvAperto(false);
                        }}
                        className="flex-1 min-w-0 text-left"
                      >
                        <div className={`conv-row-title flex items-center gap-1 ${attiva ? "text-brand" : ""}`}>
                          {nonLetta === "non-letta" && (
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" title="Nuova risposta non letta" />
                          )}
                          {nonLetta === "non-so" && (
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500/30 shrink-0" title="Sto ancora leggendo i testi: non so se c'è una risposta nuova" />
                          )}
                          <span className="truncate text-[12.5px]">{c.titolo || "Conversazione"}</span>
                        </div>
                        <div className="conv-row-meta text-[10.5px]">
                          {conteggioMessaggiDaMostrare(effMsgs.filter((m) => !m.prompt).length, incompletoDopoLettura(thread.incompleto, idsDaRileggerePerThread(gruppo?.lavori ?? []), testiTornati))} msg ·{" "}
                          {fa(tsConvAggiornato(c, gruppo))}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePin(c.id)}
                        className={`shrink-0 p-0.5 rounded hover:bg-brand/10 transition ${pinnata ? "text-brand" : "text-black/30 dark:text-white/30 hover:text-brand/60"}`}
                        aria-label={pinnata ? "Sblocca dalla cima" : "Fissa in cima"}
                        title={pinnata ? "Sblocca" : "Fissa in cima"}
                      >
                        <Pin size={11} className={pinnata ? "fill-brand" : ""} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            </>
            )}
          </aside>
          <div className="flex flex-col flex-1 min-h-0 min-w-0">
          {/* Corpo chat: solo i messaggi scrollano; barra scrittura resta in fondo */}
          <div ref={chatFabBoxRef} onScroll={(e) => { stickFabRef.current = vicinoAlFondo(e.currentTarget); }} className="scroll-soft flex-1 min-h-0 p-3.5 space-y-3 overflow-y-auto overscroll-contain">
            {dedupRenderMsgs(messages.filter((m) => !m.prompt))
              .map((m, i) => (
                <div key={m.id ?? i} className={m.role === "user" ? "text-right" : "text-left"}>
                  {m.role === "user" ? (
                    <span className="inline-block px-3.5 py-2 rounded-2xl rounded-br-md text-[13px] whitespace-pre-wrap max-w-[85%] leading-relaxed bg-brand text-white shadow-card">
                      {m.content}
                    </span>
                  ) : (
                    /* Struttura UNICA per pending e done: stesso wrapper, aggiornamento in-place senza flash */
                    <div className="inline-flex flex-col items-start gap-1 max-w-[92%]">
                      <div className="chat-bubble-assistant inline-block align-top text-left px-3.5 py-2 rounded-2xl rounded-bl-md max-w-full">
                        {!m.content && m.pending ? (
                          <span className="inline-flex items-center gap-2 text-[13px] opacity-50">
                            <Loader2 size={13} className="animate-spin" /> sto pensando…
                          </span>
                        ) : (
                          <><Markdown>{m.content}</Markdown>{m.pending && <span className="ml-0.5 animate-pulse">▍</span>}</>
                        )}
                      </div>
                      {m.pending && (
                        <button
                          type="button"
                          onClick={() => void annullaInvioInCorso()}
                          className="inline-flex items-center gap-1 text-[10.5px] font-medium text-red-600/90 hover:text-red-700 px-1.5 py-0.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                          aria-label="Annulla invio"
                          title="Annulla — il messaggio torna nella casella di testo"
                        >
                          <CircleStop size={11} /> Annulla
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            <div ref={chatFabEndRef} />
          </div>
          <div
            className="shrink-0 sticky bottom-0 z-20 relative"
            style={{
              background: "var(--bg-surface)",
              boxShadow: "0 -8px 24px rgba(0,0,0,0.1)",
              paddingBottom: workerFull ? "env(safe-area-inset-bottom, 0px)" : undefined,
            }}
          >
          <BarraScritturaChat
            ref={chatInputRef}
            variant={workerFull ? "assistente" : "fluttuante"}
            hintInvio={hintInvio}
            loading={loading}
            allegati={allegatiChat}
            allegatiAvviso={allegatiAvviso}
            avvisoVoce={avvisoVoce}
            ascoltando={ascoltando}
            bozzaCondivisaRef={bozzaChatRef}
            invioBloccatoCondivisoRef={invioChatBloccatoRef}
            onAllegati={aggiungiAllegatiChat}
            onTogliAllegato={togliAllegatoChat}
            onDetta={dettaVoce}
            onInvia={(t) => void mandaAlCervello(t)}
            onPrompt={dammiPrompt}
            onConversazioni={() => setWorkerConvAperto((v) => !v)}
            onNuovaChat={() => { void nuovaConversazione(); }}
            voceWorker={voceWorker}
            onToggleVoce={toggleVoceWorker}
            chatMessaggi={messages.filter((m) => !m.prompt).map((m) => ({ role: m.role, content: m.content, pending: m.pending }))}
          />
          </div>
          </div>
          </div>
          </div>
        </div>
        </>
      )}
    </div>
  );
}

const MD_COMPONENTS: Components = {
  // Spaziatura STRETTA (fix universale v4, come le chat delle caselle): niente «doppi a capo»
  // percepiti tra i paragrafi delle risposte AI.
  p: ({ children }) => <p className="my-1">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => <ul className="list-disc pl-5 my-1 space-y-0.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 my-1 space-y-0.5">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  h1: ({ children }) => <h3 className="font-semibold text-[15px] mt-3 mb-1.5">{children}</h3>,
  h2: ({ children }) => <h3 className="font-semibold text-[15px] mt-3 mb-1.5">{children}</h3>,
  h3: ({ children }) => <h4 className="font-semibold text-sm mt-2.5 mb-1">{children}</h4>,
  h4: ({ children }) => <h4 className="font-semibold text-sm mt-2.5 mb-1">{children}</h4>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-brand underline break-words">
      {children}
    </a>
  ),
  code: ({ className, children }) =>
    className ? (
      <code className={className}>{children}</code>
    ) : (
      <code className="rounded px-1 py-0.5 text-[0.85em] font-mono" style={{ background: "var(--bg-surface-2)", color: "var(--text-primary)", border: "1px solid var(--border)" }}>{children}</code>
    ),
  pre: ({ children }) => (
    <pre className="rounded-lg p-3 overflow-x-auto text-xs my-2" style={{ background: "var(--bg-surface-2)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>{children}</pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 pl-3 my-2" style={{ borderColor: "var(--border-strong)", color: "var(--text-muted)" }}>{children}</blockquote>
  ),
  hr: () => <hr className="my-3" style={{ borderColor: "var(--border)" }} />,
  table: ({ children }) => (
    <div className="overflow-x-auto my-2">
      <table className="w-full text-xs border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead style={{ background: "var(--bg-surface-2)" }}>{children}</thead>,
  th: ({ children }) => <th className="px-2 py-1 text-left font-semibold" style={{ border: "1px solid var(--border)", color: "var(--text-primary)" }}>{children}</th>,
  td: ({ children }) => <td className="px-2 py-1 align-top" style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}>{children}</td>,
};

// Mostra il testo dell'AI come Markdown formattato (grassetti, elenchi, tabelle)
// invece che come testo grezzo pieno di asterischi e barrette.
// memo: la resa Markdown è costosa (ReactMarkdown ri-parsa a ogni render). `children` è una stringa
// (primitiva) → con memo, digitare in chat NON ri-parsa più il Markdown di tutte le bolle esistenti
// (la bozza vive in BarraScritturaChat, isolata da Home). (Round 5 + fix lag input)
const Markdown = memo(function Markdown({ children }: { children: string }) {
  return (
    <div className="md-chat text-sm leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      {/* Il Markdown arriva in un pezzo a parte, la prima volta che una bolla è a schermo. */}
      <MarkdownPigro components={MD_COMPONENTS} aCapo>
        {children}
      </MarkdownPigro>
    </div>
  );
});

// Una CATEGORIA di numeri come TENDINA. Chiusa = solo titolo + quanti dati sono
// già collegati (badge); aperta = la tabella (oggi/7g/30g) o, se snapshot, una
// griglia di cifre singole "adesso". Apri solo ciò che ti serve: meno scroll,
// capisci veloce.
function CategoriaNumeri({
  emoji,
  titolo,
  sottotitolo,
  kpis,
  metriche,
  snapshot = false,
  open,
  onToggle,
}: {
  emoji: string;
  titolo: string;
  sottotitolo: string;
  kpis: Kpi[];
  metriche: Record<string, any> | null;
  snapshot?: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  // "Acceso" = c'è un valore E si formatta in qualcosa di mostrabile (non "—").
  // Così il badge e l'aspetto della cella restano sempre d'accordo (es. tempo
  // consegna o recensione media a 0 = fonte di fatto non ancora utile → spenta).
  const acceso = (chiave?: string, tipo?: Tipo) =>
    Boolean(chiave && metriche && metriche[chiave] !== undefined && metriche[chiave] !== null) &&
    formatta(metriche![chiave!], tipo) !== "—";
  const totale = snapshot ? kpis.length : kpis.length * 3;
  const collegate = snapshot
    ? kpis.filter((k) => acceso(k.valore, k.tipo)).length
    : kpis.reduce((s, k) => s + [k.oggi, k.sett, k.mese].filter((c) => acceso(c, k.tipo)).length, 0);
  const haDati = collegate > 0;

  return (
    <div className={`rounded-xl border transition ${open ? "border-brand/25 bg-brand-50/20" : "border-black/[0.06] bg-paper/30 hover:border-brand/20"}`}>
      <button onClick={onToggle} className="w-full flex items-center gap-2 px-3 py-2.5 text-left" aria-expanded={open}>
        <span className="text-[14px] font-semibold tracking-tight">{emoji} {titolo}</span>
        <span className={`text-[10.5px] tabular-nums px-1.5 py-0.5 rounded-full ${haDati ? "bg-brand-50 text-brand" : "bg-black/[0.04] text-black/35"}`}>
          {collegate}/{totale}
        </span>
        <span className="ml-auto shrink-0 text-black/35">{open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</span>
      </button>
      {open && (
        <div className="px-3 pb-3">
          <p className="text-[11px] text-black/40 mb-2.5">{sottotitolo}</p>
          {snapshot ? <CorpoGriglia kpis={kpis} metriche={metriche} /> : <CorpoTabella kpis={kpis} metriche={metriche} />}
          <ParlaCasella titolo={`Numeri: ${titolo}`} contesto={sottotitolo} />
        </div>
      )}
    </div>
  );
}

// Corpo "tabella": una riga per KPI, tre colonne di valori (Oggi · 7g · 30g).
// Le celle senza fonte collegata mostrano "—".
function CorpoTabella({ kpis, metriche }: { kpis: Kpi[]; metriche: Record<string, any> | null }) {
  const cella = (chiave?: string, tipo?: Tipo) => {
    const present = Boolean(chiave && metriche && metriche[chiave] !== undefined && metriche[chiave] !== null);
    const v = present ? formatta(metriche![chiave!], tipo) : "—";
    return { on: v !== "—", v };
  };
  // AR-225 — le tre finestre di un KPI, calcolate una volta e usate da entrambe le forme (schede
  // sul telefono, tabella da tablet in su).
  const finestre = (k: Kpi) => {
    const soloValore = !k.oggi && !k.sett && !k.mese && Boolean(k.valore);
    const celle = [cella(k.oggi, k.tipo), cella(k.sett, k.tipo), cella(k.mese, k.tipo)];
    const cellaValore = cella(k.valore, k.tipo);
    const acceso = soloValore ? cellaValore.on : celle.some((c) => c.on);
    return { soloValore, celle, cellaValore, acceso };
  };
  return (
    <>
      {/* ═══ SOTTO sm: UNA SCHEDA PER KPI ═══
          AR-225 — la tabella a quattro colonne ha `min-w-[420px]`: su un telefono da 375 punti la
          colonna «30 giorni» finiva fuori dallo schermo, dentro uno scorrimento laterale che non si
          vedeva nemmeno (su telefono la barra orizzontale non si disegna). Il dato c'era e non si
          vedeva. Qui i tre numeri stanno uno accanto all'altro con la loro etichetta sopra, e il
          nome del KPI non è più troncato: nessuno scorrimento di lato, niente colonne fuori. */}
      <div className="sm:hidden space-y-1.5" data-test="numeri-schede">
        {kpis.map((k) => {
          const { soloValore, celle, cellaValore, acceso } = finestre(k);
          return (
            <div key={k.label} className="rounded-xl border border-black/[0.06] bg-paper/40 px-2.5 py-2">
              <div className="flex items-center gap-2">
                <span className={`grid place-items-center w-7 h-7 rounded-lg shrink-0 ${acceso ? "bg-brand-50 text-brand" : "bg-black/[0.04] text-black/30"}`}>
                  {k.icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-ink/85 leading-tight">{k.label}</span>
                  <span className="block text-[10px] uppercase tracking-wide text-black/30 leading-tight">
                    {acceso ? k.fonte : `da collegare · ${k.fonte}`}
                  </span>
                </span>
              </div>
              {soloValore ? (
                <div className="mt-1.5 text-right tabular-nums">
                  <span className={`text-[15px] font-semibold tracking-tight ${cellaValore.on ? "text-ink" : "text-black/20"}`}>{cellaValore.v}</span>
                  {cellaValore.on && <span className="ml-1.5 text-[9px] uppercase tracking-wide text-black/30 align-middle">adesso</span>}
                </div>
              ) : (
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {(["Oggi", "7 giorni", "30 giorni"] as const).map((eti, i) => (
                    <div key={eti} className="rounded-lg bg-black/[0.02] px-1.5 py-1 text-center">
                      <span className="block text-[9px] uppercase tracking-wide text-black/35 leading-tight">{eti}</span>
                      <span className={`block text-[14px] font-semibold tracking-tight tabular-nums ${celle[i].on ? "text-ink" : "text-black/20"}`}>
                        {celle[i].v}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ═══ DA sm IN SU: la tabella di sempre ═══ */}
      <div className="hidden sm:block overflow-x-auto -mx-1 px-1">
      <table className="w-full border-separate border-spacing-y-1.5 min-w-[420px]">
        <thead>
          <tr className="text-[10px] uppercase tracking-wide text-black/35">
            <th className="text-left font-medium py-1 pl-1">KPI</th>
            <th className="text-right font-medium py-1 px-2">Oggi</th>
            <th className="text-right font-medium py-1 px-2">7 giorni</th>
            <th className="text-right font-medium py-1 px-2 pr-1">30 giorni</th>
          </tr>
        </thead>
        <tbody>
          {kpis.map((k) => {
            // Due tipi di KPI: a FINESTRA (oggi/7g/30g) e a VALORE SINGOLO (snapshot "adesso":
            // cassa, runway, LTV, ricavo commissioni, negozi in calo…). Questi ultimi hanno solo
            // `valore` e prima restavano "—" perché la tabella leggeva SOLO oggi/sett/mese: dati
            // reali già calcolati dal server che non venivano mostrati. Ora li accendiamo come
            // una cifra unica che occupa le tre colonne, etichettata "adesso". (fix dati-spenti)
            const { soloValore, celle, cellaValore, acceso } = finestre(k);
            return (
              <tr key={k.label} className="bg-paper/40 hover:bg-brand-50/30 transition">
                <td className="rounded-l-xl border-y border-l border-black/[0.06] py-2 pl-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`grid place-items-center w-7 h-7 rounded-lg shrink-0 ${acceso ? "bg-brand-50 text-brand" : "bg-black/[0.04] text-black/30"}`}>
                      {k.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] font-medium text-ink/85 leading-tight truncate">{k.label}</span>
                      <span className="block text-[10px] uppercase tracking-wide text-black/30 leading-tight">
                        {acceso ? k.fonte : `da collegare · ${k.fonte}`}
                      </span>
                    </span>
                  </div>
                </td>
                {soloValore ? (
                  <td colSpan={3} className="border-y border-r border-black/[0.06] text-right px-2 tabular-nums rounded-r-xl pr-2.5">
                    <span className={`text-[15px] font-semibold tracking-tight ${cellaValore.on ? "text-ink" : "text-black/20"}`}>{cellaValore.v}</span>
                    {cellaValore.on && <span className="ml-1.5 text-[9px] uppercase tracking-wide text-black/30 align-middle">adesso</span>}
                  </td>
                ) : (
                  celle.map((c, i) => (
                    <td
                      key={i}
                      className={`border-y border-black/[0.06] text-right px-2 tabular-nums ${i === 2 ? "rounded-r-xl border-r pr-2.5" : ""}`}
                    >
                      <span className={`text-[15px] font-semibold tracking-tight ${c.on ? "text-ink" : "text-black/20"}`}>{c.v}</span>
                    </td>
                  ))
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </>
  );
}

// Corpo "griglia": cifre singole (snapshot di adesso) in card compatte.
// Le card senza fonte collegata sono tratteggiate e mostrano "—".
function CorpoGriglia({ kpis, metriche }: { kpis: Kpi[]; metriche: Record<string, any> | null }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {kpis.map((k) => {
        const present = Boolean(k.valore && metriche && metriche[k.valore] !== undefined && metriche[k.valore] !== null);
        const v = present ? formatta(metriche![k.valore!], k.tipo) : "—";
        const on = v !== "—";
        return (
          <div key={k.label} className={`rounded-xl border p-2.5 ${on ? "border-black/[0.06] bg-paper/40" : "border-dashed border-black/[0.10] bg-paper/20"}`}>
            <div className="flex items-center gap-1.5">
              <span className={`grid place-items-center w-6 h-6 rounded-lg shrink-0 ${on ? "bg-brand-50 text-brand" : "bg-black/[0.04] text-black/30"}`}>
                {k.icon}
              </span>
              <span className="text-[10.5px] text-black/45 leading-tight">{k.label}</span>
            </div>
            <div className={`text-[19px] font-semibold tracking-tight mt-1 tabular-nums ${on ? "text-ink" : "text-black/20"}`}>{v}</div>
          </div>
        );
      })}
    </div>
  );
}
