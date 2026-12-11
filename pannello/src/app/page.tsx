"use client";

import { importConRiprova, ePezzoMancante } from "@/lib/import-con-riprova";
import { useState, useRef, useEffect, useCallback, Component, Fragment, type ReactNode } from "react";
import {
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
  History,
  FileText,
  Brain,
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
  Radio,
  LineChart,
  Telescope,
} from "lucide-react";
import dynamic from "next/dynamic";
import Plancia from "@/components/aree/Plancia";
import RicercaGlobale from "@/components/RicercaGlobale";
import { leggiDato, piuRecente } from "@/lib/verdetto-dato";
import Aggiornato from "@/components/Aggiornato";
import DemoBanner from "@/components/DemoBanner";
import ParlaCasella from "@/components/ParlaCasella";
import ThemeToggle from "@/components/ThemeToggle";
import {
  leggiMappaGruppiLocali,
  leggiNomiLavoriLocali,
  salvaNomiLavoriLocali,
  raggruppaLavori,
} from "@/lib/lavori-gruppo";
import { AREE_NOTE, parcheggiaAncoraDaIndirizzo, parcheggiaSubDaIndirizzo, ripristinaSub } from "@/lib/nav";
import { destinazioneDaIndirizzo, indirizzoDopoCambioArea } from "@/lib/pagina-stato";
import { voceDiNavigazione, voceSenzaVista } from "@/lib/strati";
import { eTastoChiudi, overlayInCima, type StatoOverlay } from "@/lib/overlay-chiusura";
import { stratoInCimaAdesso, useStrato } from "@/lib/useStrato";
import { emitSyncDaLavoriFiniti, usePanelSync } from "@/lib/panel-sync";
import { messaggioGuasto } from "@/lib/stato-card";
import { leggiDettagliLavori } from "@/lib/parla";
import { fondiDettagli } from "@/lib/recupero-thread";
import { idsDaPrecaricareInElenco, idsDaRimettereInCoda } from "@/lib/testi-elenco";

// Velocità (perf home, 25/11/2026): le aree che NON sono la home arrivano in pezzi separati, scaricati
// solo quando le apri. Prima stavano tutte nel pezzo della home (page-*.js, 552 KB prima della
// compressione): Lighthouse ne contava 105 KB mai usati, e il telefono li doveva leggere e compilare
// prima di rendere la home toccabile.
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

type Livello = "verde" | "giallo" | "rosso";
type Azione = { titolo: string; motivo: string; livello: Livello };
type Opportunita = {
  titolo: string;
  motivo: string;
  impatto: string;
  sforzo: string;
};
type Briefing = { situazione: string; opportunita: Opportunita[]; azioni: Azione[] };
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
  { icon: <Banknote size={16} />, label: "Payout ai negozi", fonte: "ordini (bonifici registrati)", tipo: "euro", valore: "payout_completati_euro" },
  { icon: <RotateCcw size={16} />, label: "Rimborsi", fonte: "ordini", tipo: "euro", valore: "rimborsi_euro" },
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
  { icon: <Banknote size={16} />, label: "Payout in attesa", fonte: "ordini", tipo: "n", valore: "payout_in_attesa" },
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
 * Adesso l'errore di un'area si ferma DENTRO l'area: il menù e la testata restano al loro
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

  const [lavori, setLavori] = useState<Lavoro[]>([]);
  const [conteggiLavori, setConteggiLavori] = useState<{ coda: number; archivio: number }>({ coda: 0, archivio: 0 });
  const [archivioLimit, setArchivioLimit] = useState(100);
  const [archivioHasMore, setArchivioHasMore] = useState(false);
  const [caricamentoArchivio, setCaricamentoArchivio] = useState(false);
  const [caricato, setCaricato] = useState(false);
  // AR-222/243 — ciò che si apre sopra la Cabina entra nel contratto di navigazione: si chiude col
  // gesto indietro e con Esc come ogni cosa che occupa lo schermo. Prima era un booleano e
  // nient'altro, quindi per il browser aprirlo non era successo — e l'indietro cambiava l'AREA sotto
  // lasciandolo aperto sopra. Il menù conta solo sotto lg: su desktop è sticky, non sta sopra
  // niente, e chiuderlo col tasto indietro sarebbe una sorpresa.
  useStrato("menu", navAperta && sottoLg, () => setNavAperta(false));
  const lavoriRef = useRef<Lavoro[]>([]);

  // Specchio SINCRONO (assegnato in render, non in useEffect): il poll dei lavori e «Carica altro»
  // leggono la lista com'è ADESSO, non com'era al disegno di prima.
  lavoriRef.current = lavori;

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

  function svuotaLavori() {
    setLavori([]);
    fetch("/api/lavori", { method: "DELETE" }).catch(() => {});
  }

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
  // Restituisce la vista DAVVERO applicata (AR-1436): chi la chiama la usa per la cronologia, così una
  // vista vecchia tradotta in un'altra (un «assistente» → Home, un «report» → Memoria) non lascia nella
  // cronologia un nome che lo schermo non mostra — era l'indietro a vuoto dopo la chat del Worker tolta.
  const applicaVistaSalvata = (v: string): string => {
    // Legacy: voci fuse in Memoria (hub 4 tab).
    if (v === "report") {
      setVista("memoria");
      setTimeout(() => ripristinaSub("memoria", "archivio"), 0);
      return "memoria";
    }
    if (v === "esplora") {
      setVista("memoria");
      setTimeout(() => ripristinaSub("memoria", "archivio/github"), 0);
      return "memoria";
    }
    if (v === "storico") {
      setVista("memoria");
      setTimeout(() => ripristinaSub("memoria", "storico-decisioni"), 0);
      return "memoria";
    }
    // Legacy: auto-coscienza e marketplace erano tab dentro «cervello» — ora voci menu a sé.
    if (v === "cervello-marketplace") { setVista("salute-sito"); return "salute-sito"; }
    // La chat del Worker non c'è più (Nicola, 9/12/2026): una vista che il Pannello non conosce —
    // un vecchio «assistente» salvato o rimasto in cronologia — porta alla Home, non a una pagina vuota.
    if (!AREE_NOTE[v]) { setVista("plancia"); return "plancia"; }
    setVista(v as Vista);
    return v;
  };
  useEffect(() => {
    let iniz = "plancia";
    try {
      const v = localStorage.getItem("mycity_vista");
      if (v) {
        iniz = applicaVistaSalvata(v);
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
        iniz = applicaVistaSalvata(d.vista);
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
        // e solo quello: lo strato in cima alla pila.
        try {
          window.history.replaceState(
            voceSenzaVista(window.history.state, ultimaVistaStoria.current || "plancia", {
              strato: stratoInCimaAdesso()?.nome ?? null,
            }),
            "",
          );
        } catch {}
        return;
      }
      const v = st.vista;
      // evita che l'effetto [vista] ri-aggiunga la voce (niente loop): conta la vista APPLICATA (AR-1436)
      ultimaVistaStoria.current = applicaVistaSalvata(v);
      // Ripristina la sotto-scheda: le aree la riaprono via EVENTO_SUB.
      if (st?.sub) ripristinaSub(v, st.sub);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // ⌨️ AR-218 — Esc chiude ciò che è aperto sopra la Cabina. Prima in tutto `pannello/src` non
  // esisteva un solo gestore del tasto Escape. Chiude UNA cosa per volta, la più in cima (regole in
  // lib/overlay-chiusura): tolta la chat del Worker (9/12/2026), resta il menù laterale.
  const statoOverlayRef = useRef<StatoOverlay>({});
  // `menu` conta come overlay SOLO sotto lg: su desktop la barra laterale è sticky, non è sopra
  // niente, e chiuderla con Esc sarebbe una sorpresa. Il controllo sta qui perché va fatto al
  // momento del tasto: la finestra si ridimensiona, il listener è montato una volta sola.
  statoOverlayRef.current = { menu: navAperta };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!eTastoChiudi(e.key)) return;
      const s = statoOverlayRef.current;
      const quale = overlayInCima({ ...s, menu: s.menu && window.innerWidth < 1024 });
      if (!quale) return;
      e.preventDefault();
      if (quale === "menu") setNavAperta(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 🔗 Link bidirezionali fra aree: un componente chiede "portami all'area X (e alla casella Y)".
  // Es: una domanda nel Cervello → "Vai alle Azioni"; un'azione da firmare → "Vedi nel Cervello".
  // Il listener è montato UNA volta (deps []): senza, veniva smontato/rimontato ad ogni tick di
  // polling — spreco e possibili eventi persi.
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
      // La chat del Worker non c'è più (Nicola, 9/12/2026): un vecchio link verso «assistente», o
      // verso un'area che il Pannello non conosce, porta alla Home e non apre niente.
      else if (!AREE_NOTE[det.vista]) {
        setVista("plancia");
        return;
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
  }, [caricaStato, caricaMetriche]);

  // Il briefing resta in localStorage (memoria persistente, si ritrova al refresh).
  useEffect(() => {
    try {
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
    if (caricato && briefing) try { localStorage.setItem("mycity_briefing", JSON.stringify({ briefing, ultimoAt })); } catch {}
  }, [briefing, ultimoAt, caricato]);

  // Ponte col cervello: polling lavori ogni 8s. Lista leggera (solo metadati); corpo completo solo
  // per i lavori ancora in corso.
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
  // rilegge SOLO i lavori ancora in corso: un lavoro già finito non lo rilegge nessuno. La lettura si
  // fa QUI, una volta sola per riga, e il risultato resta nella lista che l'area Lavori mostra (il
  // merge del poll conserva `richiesta` e `risultato` già noti). Chi decide cosa leggere è
  // `idsDaPrecaricareInElenco`, che è puro.
  const testiChiestiRef = useRef<Set<string>>(new Set());

  async function precaricaTestiDelleChat(lista: Lavoro[]) {
    const mappa = typeof window !== "undefined" ? leggiMappaGruppiLocali() : {};
    const ids = idsDaPrecaricareInElenco(lista, mappa, testiChiestiRef.current);
    if (ids.length === 0) return;
    ids.forEach((id) => testiChiestiRef.current.add(id));
    // Una lettura che salta (rete giù) è «non sono tornati», non un errore che lascia i segni per sempre.
    const dettagli = await leggiDettagliLavori(ids).catch(() => []);
    // AR-736 — chi non è tornato affatto perde il segno di «già chiesto» e si riprova al giro dopo,
    // anche quando ne torna solo una parte. Chi è tornato vuoto lo tiene: non ha testo, non si richiede.
    idsDaRimettereInCoda(ids, dettagli).forEach((id) => testiChiestiRef.current.delete(id));
    if (dettagli.length === 0) return;
    const prima = lavoriRef.current;
    const dopo = fondiDettagli(prima, dettagli);
    if (!lavoriUguali(prima, dopo)) setLavori(dopo);
  }

  async function arricchisciLavoriAttivi(lista: Lavoro[]): Promise<Lavoro[]> {
    const ids = new Set<string>();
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
        }
      } catch {}
    };
    carica();
    const onLavori = () => carica();
    window.addEventListener("mycity:lavori", onLavori);
    const id = setInterval(() => carica(), 8000);

    return () => {
      stop = true;
      clearInterval(id);
      window.removeEventListener("mycity:lavori", onLavori);
    };
  }, [archivioLimit]);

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


  return (
    <div className="min-h-screen flex flex-col">
      <header ref={headerRef} className="sticky top-0 z-20 backdrop-blur-md border-b" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg-page) 88%, transparent)" }}>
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
            {/* L'ufficio della squadra (6/12/2026): i senior al lavoro, visti dall'alto. */}
            <a
              href="/ufficio"
              className="inline-flex items-center rounded-xl px-2.5 h-9 text-[13px] font-medium transition hover:bg-black/[0.04]"
              style={{ color: "var(--text-muted)" }}
              title="L'ufficio della squadra"
            >
              Ufficio
            </a>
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
            className="fixed inset-x-0 bottom-0 top-[var(--altezza-testata)] bg-black/40 lg:hidden z-30"
            onClick={() => setNavAperta(false)}
            aria-label="Chiudi il menù"
          />
        )}

        <aside
          className={`fixed lg:sticky top-[var(--altezza-testata)] left-0 h-[calc(100dvh-var(--altezza-testata))] lg:self-start shrink-0 overflow-hidden transition-[width,transform] duration-200 z-40 ${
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
                        setVista(v.id);
                        if (typeof window !== "undefined" && window.innerWidth < 1024) setNavAperta(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-left transition ${
                        vista === v.id ? "bg-brand text-white shadow-card" : "hover:bg-black/[0.04]"
                      }`}
                      style={vista === v.id ? undefined : { color: "var(--text-muted)" }}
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

        <main className="flex-1 min-w-0 max-w-5xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">

        <ReteArea key={vista} nome={AREE_NOTE[vista] || "questa"}>

        {/* 🧪 Modalità demo: prova la macchina viva senza chiavi (banner + interruttore) */}
        <DemoBanner />

        {/* Timbro globale: quando i dati del pannello sono stati aggiornati (visibile ovunque) */}
        {datiAggiornatiAt && (
          <div className="-mt-1">
            <Aggiornato dataDato={datiAl} at={datiAggiornatiAt} />
          </div>
        )}
        {/* Velocità (perf home, 25/11/2026): finché il primo dato non arriva, la riga del timbro
            resta riservata (vuota e invisibile) invece di non esserci. Prima compariva dopo e
            spingeva giù tutta la home «Cosa conta ora» (uno dei salti che Lighthouse contava). */}
        {!datiAggiornatiAt && (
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

        </ReteArea>
      </main>
      </div>
    </div>
  );
}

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
