"use client";

/**
 * LA PIANTA — il canvas dell'ufficio nuovo (anteprima approvata da Nicola il 9/12/2026).
 *
 * Due strati, come nel prototipo:
 *   - lo strato FERMO si disegna fuori schermo e si rifà solo quando cambia la sua chiave (misure, telecamera,
 *     cielo, chi cammina, prove, posti, battito della macchina, archivio, versione dei dati);
 *   - lo strato VIVO ci passa sopra ogni 111 ms, e a ogni fotogramma solo mentre qualcuno cammina o la
 *     telecamera si sposta (555 ms, curva cubica che rallenta alla fine).
 * Quando la pianta non si vede (fuori dallo schermo o scheda del browser nascosta) il ciclo si ferma del tutto.
 * Con «riduci movimento» non si muove niente: la telecamera salta subito all'arrivo, nessuno cammina,
 * e lo strato vivo si ridisegna solo quando cambia qualcosa.
 * Densità dei pixel al massimo 2. Tempi multipli di 111 ms (skill `armonia`).
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { Sede } from "@/lib/ufficio/sede";
import { disegnaFermo, disegnaVivo } from "./disegno/disegna";
import { camMix, camStanza, camTutta, chiSotto } from "./disegno/camera";
import { strada } from "./disegno/persone";
import { lungh } from "./disegno/base";

export const PASSO_MS = 111;
export const CORSA_CAMERA_MS = 555;
const VELOCITA = 22; // quadretti al secondo, come nel prototipo

export type Cam = { k: number; ox: number; oy: number };
type Walker = { nm: string; pts: { x: number; y: number }[]; t0: number; v: number; foglio: boolean; resta: boolean };

/** Quello che il disegno legge, oltre alla pianta e ai dati vivi (gli stessi campi di `opzioni()` del prototipo). */
export type OpzioniPianta = {
  sel: string | null;
  colleghi: string[];
  match: Record<string, true> | null;
  filtro: string | null;
  heat: boolean;
  cielo: "giorno" | "tramonto" | "notte";
  zoom: unknown[] | null;
  extra: Record<string, string>;
  posto: Record<string, string>;
  wk: boolean | null;
  codaPiu: number;
};

export type PiantaHandle = {
  /** Fa camminare un senior verso un collega, Nicola, l'archivio o un posto speciale. Torna la durata in secondi. */
  cammina: (nm: string, verso: string, foglio?: boolean, poi?: () => void, resta?: boolean, idx?: number) => number;
  /** Ferma tutti quelli che camminano. */
  ferma: () => void;
};

type Props = {
  sede: Sede;
  opzioni: OpzioniPianta;
  /** Cambia quando arrivano dati nuovi: lo strato fermo si ridisegna. */
  versione: string;
  fermo: boolean;
  etichetta: string;
  onSenior: (nome: string) => void;
  onStanza: (stanza: unknown[] | null) => void;
};

const Pianta = forwardRef<PiantaHandle, Props>(function Pianta({ sede, opzioni, versione, fermo, etichetta, onSenior, onStanza }, ref) {
  const cvRef = useRef<HTMLCanvasElement | null>(null);
  const contRef = useRef<HTMLDivElement | null>(null);
  const stato = useRef({
    sede,
    opzioni,
    versione,
    fermo,
    hover: null as string | null,
    walkers: [] as Walker[],
    camA: null as Cam | null,
    camB: null as Cam | null,
    camT: 0,
    cam: null as Cam | null,
    chiave: "",
    chiaveViva: "",
    ultimo: 0,
    t0: typeof performance !== "undefined" ? performance.now() : 0,
    timer: [] as ReturnType<typeof setTimeout>[],
  });
  const s = stato.current;
  s.sede = sede;
  s.opzioni = opzioni;
  s.versione = versione;
  s.fermo = fermo;
  const strato = useRef<HTMLCanvasElement | null>(null);
  const giro = useRef<{ raf: number; vis: boolean; avvia: () => void }>({ raf: 0, vis: true, avvia: () => {} });

  const t = () => (s.fermo ? 0 : (performance.now() - s.t0) / 1000);

  const camera = (cw: number, ch: number): Cam => {
    const z = s.opzioni.zoom;
    const dove: Cam = z ? camStanza(s.sede, z, cw, ch) : camTutta(s.sede, cw, ch);
    if (!s.camB || s.camB.k !== dove.k || s.camB.ox !== dove.ox || s.camB.oy !== dove.oy) {
      s.camA = s.cam || dove;
      s.camB = dove;
      s.camT = performance.now();
    }
    s.cam = s.fermo ? dove : camMix(s.camA, s.camB, (performance.now() - s.camT) / CORSA_CAMERA_MS);
    return s.cam as Cam;
  };

  const disegna = () => {
    const cv = cvRef.current;
    const box = contRef.current;
    if (!cv || !box) return;
    const cw = box.clientWidth;
    const ch = box.clientHeight;
    if (!cw || !ch) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(cw * dpr);
    const H = Math.round(ch * dpr);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    const tt = t();
    s.walkers = s.walkers.filter((w) => tt - w.t0 < (w.resta ? lungh(w.pts) / w.v + 0.05 : (2 * lungh(w.pts)) / w.v + 0.9));
    const via: Record<string, true> = {};
    for (const w of s.walkers) via[w.nm] = true;
    const o = { ...s.opzioni, via, walkers: s.walkers, hover: s.hover };
    const cam = camera(cw, ch);
    const z = o.zoom as unknown[] | null;
    const chiave = [
      W,
      H,
      cam.k.toFixed(3),
      cam.ox.toFixed(1),
      cam.oy.toFixed(1),
      o.cielo,
      o.heat,
      o.filtro,
      o.match ? Object.keys(o.match).join() : "",
      Object.keys(via).join(),
      JSON.stringify(o.extra),
      z ? String(z[0]) : "",
      o.wk,
      o.codaPiu,
      JSON.stringify(o.posto),
      s.versione,
    ].join("|");
    if (!strato.current) strato.current = document.createElement("canvas");
    const f = strato.current;
    if (chiave !== s.chiave) {
      f.width = W;
      f.height = H;
      disegnaFermo(f, s.sede, o, cam, dpr);
      s.chiave = chiave;
    }
    const g = cv.getContext("2d");
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    g.drawImage(f, 0, 0);
    disegnaVivo(g, s.sede, o, cam, dpr, tt);
  };

  // ── il ciclo: si ferma quando la pianta non si vede ────────────────────────────────────────────
  useEffect(() => {
    const gg = giro.current;
    const ciclo = (ora: number) => {
      gg.raf = 0;
      if (!gg.vis || document.visibilityState !== "visible") return; // si riavvia da `avvia`
      if (s.fermo) {
        // Niente animazione: si ridisegna solo se cambia qualcosa che si vede.
        const viva = [s.chiave, s.hover, s.opzioni.sel, s.opzioni.colleghi.join(), s.opzioni.match ? Object.keys(s.opzioni.match).join() : ""].join("|");
        const box = contRef.current;
        const misura = box ? `${box.clientWidth}x${box.clientHeight}` : "";
        if (viva + misura !== s.chiaveViva || !s.chiave) {
          disegna();
          s.chiaveViva = [s.chiave, s.hover, s.opzioni.sel, s.opzioni.colleghi.join(), s.opzioni.match ? Object.keys(s.opzioni.match).join() : ""].join("|") + misura;
        }
        gg.raf = window.setTimeout(() => (gg.raf = requestAnimationFrame(ciclo)), PASSO_MS) as unknown as number;
        return;
      }
      const muove = s.walkers.length > 0 || (s.camB && ora - s.camT < CORSA_CAMERA_MS + 45);
      if (muove || ora - s.ultimo >= PASSO_MS) {
        s.ultimo = ora;
        disegna();
      }
      gg.raf = requestAnimationFrame(ciclo);
    };
    gg.avvia = () => {
      if (gg.raf || !gg.vis || document.visibilityState !== "visible") return;
      gg.raf = requestAnimationFrame(ciclo);
    };
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((e) => {
      gg.vis = e[0]?.isIntersecting ?? true;
      gg.avvia();
    }) : null;
    if (io && contRef.current) io.observe(contRef.current);
    const vista = () => gg.avvia();
    document.addEventListener("visibilitychange", vista);
    gg.avvia();
    return () => {
      cancelAnimationFrame(gg.raf);
      clearTimeout(gg.raf);
      gg.raf = 0;
      io?.disconnect();
      document.removeEventListener("visibilitychange", vista);
      for (const id of s.timer) clearTimeout(id);
      s.timer = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Una nuova pianta (altra forma dello schermo, altre squadre): chi camminava sulle strade vecchie si ferma.
  useEffect(() => {
    s.walkers = [];
    s.chiave = "";
    s.camA = s.camB = s.cam = null;
  }, [sede, s]);

  useImperativeHandle(ref, () => ({
    cammina(nm, verso, foglio = false, poi, resta = false, idx) {
      const pts = strada(s.sede, nm, verso, idx) as { x: number; y: number }[] | null;
      if (!pts || s.fermo) {
        // Con «riduci movimento» si salta subito all'arrivo.
        if (poi) poi();
        return 0;
      }
      const w: Walker = { nm, pts, t0: t(), v: VELOCITA, foglio, resta };
      s.walkers = s.walkers.filter((x) => x.nm !== nm).concat([w]);
      const dur = lungh(pts) / w.v;
      if (poi) s.timer.push(setTimeout(poi, dur * 1000));
      giro.current.avvia();
      return 2 * dur + 0.9;
    },
    ferma() {
      s.walkers = [];
      for (const id of s.timer) clearTimeout(id);
      s.timer = [];
    },
  }));

  const sotto = (ev: React.MouseEvent<HTMLCanvasElement>) => {
    const rc = ev.currentTarget.getBoundingClientRect();
    if (!s.cam) return null;
    return chiSotto(s.sede, s.cam, ev.clientX - rc.left, ev.clientY - rc.top, { ...s.opzioni, via: {} }) as
      | { tipo: "p"; nome: string }
      | { tipo: "r"; r: unknown[] }
      | null;
  };

  return (
    <div ref={contRef} className="relative h-full w-full overflow-hidden">
      <canvas
        ref={cvRef}
        role="img"
        aria-label={etichetta}
        className="absolute inset-0 h-full w-full"
        onClick={(ev) => {
          const h = sotto(ev);
          const z = s.opzioni.zoom as unknown[] | null;
          if (!h) {
            if (z) onStanza(null);
            return;
          }
          if (h.tipo === "p") onSenior(h.nome);
          else if (!z || z[0] !== h.r[0]) onStanza(h.r);
          else onStanza(null);
        }}
        onMouseMove={(ev) => {
          const h = sotto(ev);
          const n = h && h.tipo === "p" ? h.nome : null;
          if (n !== s.hover) {
            s.hover = n;
            ev.currentTarget.style.cursor = n ? "pointer" : "default";
          }
        }}
        onMouseLeave={() => {
          s.hover = null;
        }}
      />
    </div>
  );
});

export default Pianta;
