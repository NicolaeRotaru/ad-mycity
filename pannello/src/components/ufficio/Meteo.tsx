"use client";

/**
 * IL TEMPO VERO DI PIACENZA sull'ufficio (Nicola, 9/12/2026: «lavora anche sull'estetica e sulla grafica»).
 *
 * Il cielo dell'ufficio segue già l'ora vera di Piacenza (giorno, tramonto, notte). Qui arriva anche il tempo che fa:
 * pioggia, neve, nebbia o sereno, letti da Open-Meteo (servizio meteo pubblico e gratuito, senza chiave). Li chiede il
 * Pannello (app/api/ufficio/meteo), non il browser: si chiede solo il punto di Piacenza, e l'indirizzo di chi guarda
 * non esce. Una lettura ogni 30 minuti.
 *
 * Sulla pianta il tempo è un velo leggero (gocce, fiocchi, foschia), come guardare l'ufficio da un lucernario.
 * Con «riduci movimento» il velo resta fermo. Se il servizio non risponde non compare niente: nessun tempo inventato.
 */
import { useEffect, useRef, useState } from "react";

import type { Tempo } from "@/lib/ufficio/meteo";
export type { Tempo };

const CHIAVE = "ufficio.meteo";
const VALE_MS = 30 * 60_000;

export function useMeteo(): Tempo | null {
  const [tempo, setTempo] = useState<Tempo | null>(null);
  useEffect(() => {
    let vivo = true;
    const leggi = async () => {
      try {
        const salvato = JSON.parse(localStorage.getItem(CHIAVE) || "null") as (Tempo & { t: number }) | null;
        if (salvato && Date.now() - salvato.t < VALE_MS) {
          if (vivo) setTempo(salvato);
          return;
        }
      } catch {
        /* niente memoria del browser: si chiede */
      }
      try {
        const r = await fetch("/api/ufficio/meteo", { cache: "no-store" });
        if (!r.ok) return;
        const j = await r.json();
        const t = j?.tempo as Tempo | null;
        if (!vivo || !t || typeof t.tipo !== "string") return;
        setTempo(t);
        try {
          localStorage.setItem(CHIAVE, JSON.stringify({ ...t, t: Date.now() }));
        } catch {
          /* resta solo per questa visita */
        }
      } catch {
        /* il servizio non risponde: nessun tempo, nessun velo */
      }
    };
    leggi();
    const id = setInterval(() => document.visibilityState === "visible" && leggi(), VALE_MS);
    return () => {
      vivo = false;
      clearInterval(id);
    };
  }, []);
  return tempo;
}

/** Il velo del tempo sopra la pianta: gocce, fiocchi o foschia. Non si tocca: i clic passano alla pianta. */
export function VeloMeteo({ tempo, fermo }: { tempo: Tempo | null; fermo: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const tipo = tempo?.tipo ?? null;
  useEffect(() => {
    const cv = ref.current;
    if (!cv || !tipo || tipo === "sereno" || tipo === "nuvole") return;
    const g = cv.getContext("2d");
    if (!g) return;
    let raf = 0;
    let vis = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Cambiare width cancella il disegno: con «riduci movimento» il velo fermo si ridisegna (collaudo del 9/12: il
    // primo richiamo di ResizeObserver lo cancellava e il velo non si vedeva mai).
    let pronto = false;
    const misura = () => {
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      if (pronto && fermo) disegna(0);
    };
    misura();
    const ro = new ResizeObserver(misura);
    ro.observe(cv);
    const io = new IntersectionObserver((e) => {
      vis = e[0]?.isIntersecting ?? true;
      if (vis && !raf && !fermo) raf = requestAnimationFrame(passo);
    });
    io.observe(cv);
    // Le particelle: posizione in frazioni dello schermo, così non cambiano quando la finestra cambia.
    const quante = tipo === "nebbia" ? 0 : tipo === "neve" ? 89 : 144;
    const p = Array.from({ length: quante }, (_, i) => ({ x: ((i * 0.618034) % 1), y: ((i * 0.381966 * 7) % 1), v: 0.6 + ((i * 13) % 8) / 10, r: 1 + ((i * 7) % 3) }));
    let ultimo = performance.now();
    const disegna = (dt: number) => {
      const W = cv.width;
      const H = cv.height;
      g.clearRect(0, 0, W, H);
      if (tipo === "nebbia") {
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, "rgba(210,205,198,0.16)");
        gr.addColorStop(1, "rgba(210,205,198,0.05)");
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        return;
      }
      if (tipo === "pioggia" || tipo === "temporale") {
        g.strokeStyle = "rgba(190,215,240,0.22)";
        g.lineWidth = 1 * dpr;
        g.beginPath();
        for (const q of p) {
          q.y = (q.y + dt * 0.0011 * q.v) % 1;
          q.x = (q.x + dt * 0.00012) % 1;
          const x = q.x * W;
          const y = q.y * H;
          g.moveTo(x, y);
          g.lineTo(x - 3 * dpr, y + 13 * dpr * q.v);
        }
        g.stroke();
        g.fillStyle = "rgba(40,60,90,0.08)";
        g.fillRect(0, 0, W, H);
      } else {
        g.fillStyle = "rgba(255,255,255,0.55)";
        for (const q of p) {
          q.y = (q.y + dt * 0.00011 * q.v) % 1;
          q.x = (q.x + Math.sin((q.y + q.v) * 6.283) * 0.0004) % 1;
          g.beginPath();
          g.arc(((q.x + 1) % 1) * W, q.y * H, q.r * dpr, 0, 6.283);
          g.fill();
        }
      }
    };
    const passo = (ora: number) => {
      raf = 0;
      if (!vis || document.visibilityState !== "visible") return;
      const dt = Math.min(66, ora - ultimo);
      ultimo = ora;
      disegna(dt);
      raf = requestAnimationFrame(passo);
    };
    pronto = true;
    if (fermo) disegna(0);
    else raf = requestAnimationFrame(passo);
    const torna = () => {
      if (!raf && !fermo && document.visibilityState === "visible") {
        ultimo = performance.now();
        raf = requestAnimationFrame(passo);
      }
    };
    document.addEventListener("visibilitychange", torna);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", torna);
      g.clearRect(0, 0, cv.width, cv.height);
    };
  }, [tipo, fermo]);
  if (!tipo || tipo === "sereno" || tipo === "nuvole") return null;
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full rounded-[21px]" />;
}
