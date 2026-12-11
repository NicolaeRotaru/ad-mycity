"use client";

/**
 * IL MICROFONO (Nicola, 9/12/2026: «devo poter fare cose magiche»). Detti, e il testo entra nella casella: nella
 * ricerca in alto («dai a seo le parole per il fornaio»), in un compito, nella chat, nella risposta del lettore.
 *
 * Usa il riconoscimento della voce del browser (Chrome, Edge, Safari): l'audio lo ascolta il browser, non il Pannello.
 * Dove il browser non lo sa fare, il bottone non compare. Il testo dettato NON parte da solo: resta nella casella,
 * e lo manda Nicola (prima mostri, poi esegui).
 */
import { useEffect, useRef, useState } from "react";

type Riconoscimento = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
};
type CostruttoreRiconoscimento = new () => Riconoscimento;

function costruttore(): CostruttoreRiconoscimento | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: CostruttoreRiconoscimento; webkitSpeechRecognition?: CostruttoreRiconoscimento };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const PAROLE_ERRORE: Record<string, string> = {
  "not-allowed": "Il microfono è bloccato: permettilo dal lucchetto accanto all'indirizzo.",
  "service-not-allowed": "Il microfono è bloccato: permettilo dal lucchetto accanto all'indirizzo.",
  "no-speech": "Non ho sentito niente: riprova parlando vicino al telefono.",
  "audio-capture": "Non trovo un microfono acceso.",
  network: "Il riconoscimento della voce non raggiunge la rete.",
};

type Props = {
  /** Quello che c'è già nella casella: il dettato si aggiunge in fondo, non lo cancella. */
  valore: string;
  /** La casella col dettato aggiunto (anche mentre si parla: le parole compaiono man mano). */
  onCambia: (testo: string) => void;
  /** Cosa si sta dettando, per chi usa lo screen reader: «la ricerca», «il compito per seo»… */
  per: string;
  piccolo?: boolean;
  onErrore?: (messaggio: string) => void;
};

export default function Microfono({ valore, onCambia, per, piccolo, onErrore }: Props) {
  const [puo, setPuo] = useState(false);
  const [ascolta, setAscolta] = useState(false);
  const rec = useRef<Riconoscimento | null>(null);
  const cambiaRef = useRef(onCambia);
  cambiaRef.current = onCambia;
  const valoreRef = useRef(valore);
  valoreRef.current = valore;
  const erroreRef = useRef(onErrore);
  erroreRef.current = onErrore;

  useEffect(() => {
    setPuo(costruttore() != null);
    return () => rec.current?.abort();
  }, []);
  if (!puo) return null;

  const premi = () => {
    if (ascolta) {
      rec.current?.stop();
      return;
    }
    const C = costruttore();
    if (!C) return;
    const r = new C();
    r.lang = "it-IT";
    r.interimResults = true;
    r.continuous = false;
    let detto = "";
    const base = valoreRef.current.replace(/\s+$/, "");
    const scrivi = (t: string) => cambiaRef.current(base && t ? `${base} ${t}` : base || t);
    r.onresult = (e) => {
      let provvisorio = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const pezzo = e.results[i][0].transcript;
        if (e.results[i].isFinal) detto += pezzo;
        else provvisorio += pezzo;
      }
      scrivi((detto + provvisorio).trim());
    };
    r.onerror = (e) => {
      const m = e.error && PAROLE_ERRORE[e.error];
      if (m) erroreRef.current?.(m);
    };
    r.onend = () => {
      setAscolta(false);
      if (detto.trim()) scrivi(detto.trim());
      rec.current = null;
    };
    rec.current = r;
    try {
      r.start();
      setAscolta(true);
    } catch {
      setAscolta(false);
    }
  };

  const lato = piccolo ? 32 : 40;
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()} // il fuoco resta nella casella: la ricerca non si chiude
      onClick={premi}
      aria-pressed={ascolta}
      aria-label={ascolta ? `Smetti di dettare ${per}` : `Detta ${per} a voce`}
      title={ascolta ? "Ti ascolto: tocca per finire" : "Detta a voce"}
      className="uf-g inline-flex flex-none items-center justify-center rounded-[12px] border-0"
      style={{ width: lato, height: lato, background: ascolta ? "#ef6b7d" : "rgba(255,236,214,0.06)", color: ascolta ? "#fff" : "#d9cfc2", boxShadow: ascolta ? "0 0 0 5px rgba(239,107,125,0.22)" : "none" }}
    >
      <svg width={piccolo ? 15 : 17} height={piccolo ? 15 : 17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </svg>
    </button>
  );
}
