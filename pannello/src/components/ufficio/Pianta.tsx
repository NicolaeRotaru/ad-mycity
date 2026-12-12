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
/**
 * Sotto questa larghezza della finestra (punti CSS) la pianta è «compatta»: telefono o tablet in verticale.
 * È la stessa soglia della striscia degli uffici e dell'elenco «Chi c'è» (max-[899px] in Ufficio.tsx):
 * con due soglie diverse, fra 900 e 1040 punti la pianta veniva tagliata senza striscia né suggerimento.
 */
export const FINESTRA_COMPATTA = 900;
/** Il dito deve spostarsi di tanti punti prima che il tocco diventi un trascinamento. */
const SOGLIA_TRASCINA = 8;
/** Oltre tanti punti in verticale il browser prende lo scorrimento della pagina (circa 15): solo allora la pianta lascia. */
const SOGLIA_VERTICALE = 16;
/** Raggio del dito, in punti dello schermo, per trovare chi sta sotto. */
const RAGGIO_DITO = 21;
/** Da questo ingrandimento (punti per quadretto) le persone si toccano una per una. */
const K_PERSONE = 13;
/** Di quanto ingrandisce un doppio clic: la sezione aurea. */
const PHI_ZOOM = 1.618;

export type Cam = { k: number; ox: number; oy: number };
type Walker = { nm: string; pts: { x: number; y: number }[]; t0: number; v: number; foglio: boolean; resta: boolean };

/** Quello che il disegno legge, oltre alla pianta e ai dati vivi (gli stessi campi di `opzioni()` del prototipo). */
export type OpzioniPianta = {
  sel: string | null;
  match: Record<string, true> | null;
  filtro: string | null;
  heat: boolean;
  cielo: "giorno" | "tramonto" | "notte";
  zoom: unknown[] | null;
  extra: Record<string, string>;
  posto: Record<string, string>;
  wk: boolean | null;
  codaPiu: number;
  /** I compiti in viaggio, per senior: «attesa» (in coda), «corso» (ci lavora), «errore»; `da` = quando l'hai dato. */
  lavori?: Record<string, { s: "attesa" | "corso" | "errore"; da: number }>;
  /** Le risposte arrivate e non ancora aperte: la busta sulla scrivania di Nicola. */
  posta?: number;
  /** I colleghi a cui chi è scelto ha chiesto lavoro davvero negli ultimi 30 giorni (stato.ts, `fili`): un filo per ognuno. */
  colleghi?: string[];
};

export type PiantaHandle = {
  /** Fa camminare un senior verso un collega, Nicola, l'archivio o un posto speciale. Torna la durata in secondi. */
  cammina: (nm: string, verso: string, foglio?: boolean, poi?: () => void, resta?: boolean, idx?: number) => number;
  /** Ferma tutti quelli che camminano. */
  ferma: () => void;
  /** Scorda la vista spostata col dito e torna a quella automatica. */
  rimetti: () => void;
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
  /** Il primo trascinamento o pizzico: serve a togliere il suggerimento «scorri di lato». */
  onMossa?: () => void;
  /** Dice se la pianta intera è più larga dello spazio (e quindi si trascina di lato) o ci sta tutta. */
  onCopre?: (copre: boolean) => void;
  /** La busta sulla scrivania di Nicola: apre le risposte da leggere. */
  onPosta?: () => void;
};

/**
 * Sul telefono la pianta intera è più larga che alta: messa tutta dentro lo schermo resta piccola e lascia
 * una fascia vuota. La telecamera «copri» la fa alta quanto lo spazio e la centra; il resto si vede
 * trascinando di lato. Se la pianta ci sta già (schermo più largo che alto) resta quella di sempre.
 */
export function camCopri(L: { w: number; h: number }, cw: number, ch: number): Cam {
  const tutta = camTutta(L, cw, ch) as Cam;
  const k = ch / L.h;
  if (L.w * k <= cw + 0.5) return tutta;
  return { k, ox: (cw - L.w * k) / 2, oy: 0 };
}

/**
 * Tiene la vista dentro la pianta: niente bordi vuoti, ingrandimento fra `kMin` e `kMax`.
 * `partenza` è la vista automatica (per esempio la stanza aperta, che mostra un po' di margine): a quel
 * ingrandimento il suo margine resta lecito, così al primo movimento la pianta non fa un salto. Rimpicciolendo
 * il margine si restringe fino a sparire, così non compare una fascia vuota.
 */
export function limita(v: Cam, L: { w: number; h: number }, cw: number, ch: number, kMin: number, kMax: number, partenza?: Cam): Cam {
  const k = Math.min(kMax, Math.max(kMin, v.k));
  let x0 = 0, x1 = L.w, y0 = 0, y1 = L.h;
  if (partenza) {
    const quota = partenza.k > kMin ? Math.min(1, Math.max(0, (k - kMin) / (partenza.k - kMin))) : 1;
    x0 = Math.min(0, -partenza.ox / partenza.k) * quota;
    x1 = L.w + Math.max(0, (cw - partenza.ox) / partenza.k - L.w) * quota;
    y0 = Math.min(0, -partenza.oy / partenza.k) * quota;
    y1 = L.h + Math.max(0, (ch - partenza.oy) / partenza.k - L.h) * quota;
  }
  const asse = (o: number, a: number, b: number, lato: number) => ((b - a) * k <= lato ? (lato - (a + b) * k) / 2 : Math.min(-a * k, Math.max(lato - b * k, o)));
  return { k, ox: asse(v.ox, x0, x1, cw), oy: asse(v.oy, y0, y1, ch) };
}

const Pianta = forwardRef<PiantaHandle, Props>(function Pianta({ sede, opzioni, versione, fermo, etichetta, onSenior, onStanza, onMossa, onCopre, onPosta }, ref) {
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
    compatto: false,
    /** La vista spostata a mano col dito (null = quella automatica). */
    vista: null as Cam | null,
    /** La stanza per cui vale la vista a mano: se cambia, la vista a mano si scorda. */
    zoomVisto: "",
    /** Le dita appoggiate, per trascinare e pizzicare. */
    dita: new Map<number, { x: number; y: number }>(),
    gesto: null as null | { x: number; y: number; cam: Cam; dist: number; mx: number; my: number; mosso: boolean; verticale: boolean },
    /** «touch», «pen» o «mouse»: col dito il su e giù è della pagina. */
    tipoDito: "",
    /** Dopo un trascinamento il clic che segue non apre niente. */
    trascinato: false,
    mossaDetta: false,
    disegnoChiesto: false,
    /** Le misure del palco quando la vista a mano è nata: se cambiano, la vista a mano si scorda. */
    vistaMisura: "",
    copre: null as boolean | null,
    onCopre: undefined as ((copre: boolean) => void) | undefined,
    /** La piantina in un angolo quando si è ingrandito a mano: [x, y, larghezza, altezza, scala]. */
    mini: null as null | [number, number, number, number, number],
  });
  const s = stato.current;
  s.sede = sede;
  s.opzioni = opzioni;
  s.versione = versione;
  s.fermo = fermo;
  s.onCopre = onCopre;
  const strato = useRef<HTMLCanvasElement | null>(null);
  const giro = useRef<{ raf: number; vis: boolean; avvia: () => void }>({ raf: 0, vis: true, avvia: () => {} });

  const t = () => (s.fermo ? 0 : (performance.now() - s.t0) / 1000);

  /** La telecamera automatica: la stanza aperta, oppure tutta la pianta («copri» sul telefono). */
  const base = (cw: number, ch: number): Cam => {
    const z = s.opzioni.zoom;
    if (z) return camStanza(s.sede, z, cw, ch) as Cam;
    return s.compatto ? camCopri(s.sede, cw, ch) : (camTutta(s.sede, cw, ch) as Cam);
  };
  /** Quanto si può ingrandire e rimpicciolire col pizzico. */
  const confini = (cw: number, ch: number, partenza: Cam) => {
    const kMin = s.compatto ? camCopri(s.sede, cw, ch).k : (camTutta(s.sede, cw, ch) as Cam).k;
    return { kMin: Math.min(kMin, partenza.k), kMax: Math.max(34, partenza.k) };
  };

  const camera = (cw: number, ch: number): Cam => {
    const z = s.opzioni.zoom as unknown[] | null;
    const chiaveZoom = z ? String(z[0]) : "";
    if (chiaveZoom !== s.zoomVisto) {
      s.zoomVisto = chiaveZoom;
      s.vista = null;
    }
    if (s.vista && s.vistaMisura !== `${cw}x${ch}`) s.vista = null; // la finestra è cambiata: si rimette a posto
    const copre = s.compatto && camCopri(s.sede, cw, ch).k > (camTutta(s.sede, cw, ch) as Cam).k + 1e-6;
    if (copre !== s.copre) {
      s.copre = copre;
      s.onCopre?.(copre);
    }
    if (s.vista) {
      // Il dito comanda: niente corsa animata, la pianta segue subito.
      s.cam = s.camA = s.camB = s.vista;
      return s.vista;
    }
    const dove: Cam = base(cw, ch);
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
    s.compatto = window.innerWidth < FINESTRA_COMPATTA;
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
    // Il tasto «Vedi solo: … ✕» (Ufficio.tsx) sta sopra la pianta: il disegno ne lascia libero lo spazio VERO. Prima era
    // un riquadro fisso misurato sul computer, che sul telefono copriva tutta la prima fila (terzo collaudo del 10/12).
    let tastoFiltro: number[] | null = null;
    if (s.opzioni.filtro) {
      const tb = document.querySelector<HTMLElement>("[data-tasto-filtro]")?.getBoundingClientRect();
      const cb = cv.getBoundingClientRect();
      if (tb && tb.width > 0) tastoFiltro = [tb.left - cb.left, tb.top - cb.top, tb.width, tb.height];
    }
    const o = { ...s.opzioni, via, walkers: s.walkers, hover: s.hover, compatto: s.compatto, fermo: s.fermo, adesso: Date.now(), tastoFiltro };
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
      s.compatto,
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
    piantina(g, cam, cw, ch, dpr);
    // Per le prove sullo schermo vero (c2-schermo): dove guarda la telecamera e dove stanno i nomi scritti.
    (cv as unknown as { __pianta?: unknown }).__pianta = { cam, w: s.sede.w, h: s.sede.h, compatto: s.compatto, nomi: (s.sede as unknown as { _nomi?: unknown[] })._nomi || [], cartellini: (s.sede as unknown as { _cartellini?: unknown[] })._cartellini || [], segnalini: (s.sede as unknown as { _segnalini?: unknown[] })._segnalini || [], fumetti: (s.sede as unknown as { _fumetti?: unknown[] })._fumetti || [], targhe: (s.sede as unknown as { _targhe?: unknown[] })._targhe || [], posta: (s.sede as unknown as { _posta?: unknown })._posta ?? null, tasto: tastoFiltro, scelto: (s.sede as unknown as { _scelto?: string | null })._scelto ?? null, stanze: s.sede.r.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5]]) };
  };

  /**
   * La piantina (Nicola, 9/12/2026): quando hai ingrandito a mano, in basso a destra la pianta intera in piccolo, col
   * rettangolo di quello che stai guardando. Toccala e la vista va lì. Solo sul computer: sul telefono c'è la striscia.
   */
  const piantina = (g: CanvasRenderingContext2D, cam: Cam, cw: number, ch: number, dpr: number) => {
    s.mini = null;
    if (s.compatto || !s.vista || cam.k <= base(cw, ch).k * 1.15) return;
    const L = s.sede as unknown as { w: number; h: number; r: number[][] };
    const W = 144;
    const sc = W / L.w;
    const H = L.h * sc;
    // In alto a destra: in basso c'è la legenda. Se è acceso un filtro, il suo bottone sta lì e la piantina scende.
    const x = cw - W - 13;
    const y = s.opzioni.filtro ? 68 : 18;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "rgba(24,19,15,0.88)";
    g.beginPath();
    g.roundRect(x - 5, y - 5, W + 10, H + 10, 8);
    g.fill();
    g.strokeStyle = "rgba(255,236,214,0.12)";
    g.lineWidth = 1;
    g.stroke();
    for (const r of L.r) {
      g.fillStyle = (r[1] as unknown as string) === "s" ? "rgba(255,236,214,0.2)" : "rgba(255,236,214,0.1)";
      g.fillRect(x + r[2] * sc, y + r[3] * sc, Math.max(1, r[4] * sc), Math.max(1, r[5] * sc));
    }
    const vx = Math.max(0, -cam.ox / cam.k);
    const vy = Math.max(0, -cam.oy / cam.k);
    const vw = Math.min(L.w - vx, cw / cam.k);
    const vh = Math.min(L.h - vy, ch / cam.k);
    g.strokeStyle = "#f4c25b";
    g.lineWidth = 1.6;
    g.strokeRect(x + vx * sc, y + vy * sc, vw * sc, vh * sc);
    s.mini = [x - 5, y - 5, W + 10, H + 10, sc];
  };

  /** Ingrandisce (f > 1) o rimpicciolisce attorno a un punto dello schermo: la rotella e il doppio clic del mouse. */
  const ingrandisci = (mx: number, my: number, f: number) => {
    const box = contRef.current;
    if (!box || !s.cam) return;
    const cw = box.clientWidth;
    const ch = box.clientHeight;
    const b = base(cw, ch);
    const { kMin, kMax } = confini(cw, ch, b);
    const c0 = s.vista ?? s.cam;
    const k = Math.min(kMax, Math.max(kMin, c0.k * f));
    const wx = (mx - c0.ox) / c0.k;
    const wy = (my - c0.oy) / c0.k;
    const nuova = limita({ k, ox: mx - wx * k, oy: my - wy * k }, s.sede, cw, ch, kMin, kMax, b);
    const comeBase = Math.abs(nuova.k - b.k) < 1e-6 && Math.abs(nuova.ox - b.ox) < 0.5 && Math.abs(nuova.oy - b.oy) < 0.5;
    s.vista = comeBase ? null : nuova;
    s.vistaMisura = `${cw}x${ch}`;
    if (!s.mossaDetta) {
      s.mossaDetta = true;
      onMossa?.();
    }
    if (!s.disegnoChiesto) {
      s.disegnoChiesto = true;
      requestAnimationFrame(() => {
        s.disegnoChiesto = false;
        disegna();
      });
    }
  };
  /** Porta il centro della vista su un punto della pianta (la piantina). */
  const centraSu = (wx: number, wy: number) => {
    const box = contRef.current;
    if (!box || !s.cam) return;
    const cw = box.clientWidth;
    const ch = box.clientHeight;
    const b = base(cw, ch);
    const { kMin, kMax } = confini(cw, ch, b);
    const c0 = s.vista ?? s.cam;
    s.vista = limita({ k: c0.k, ox: cw / 2 - wx * c0.k, oy: ch / 2 - wy * c0.k }, s.sede, cw, ch, kMin, kMax, b);
    s.vistaMisura = `${cw}x${ch}`;
    requestAnimationFrame(() => disegna());
  };
  // La rotella del mouse ingrandisce verso il puntatore (solo sul computer). Va registrata a mano e non «passiva»:
  // React registra la rotella come passiva, e allora la pagina scorrerebbe insieme.
  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ruota = (ev: WheelEvent) => {
      if (s.compatto || !s.cam || (!ev.ctrlKey && Math.abs(ev.deltaX) > Math.abs(ev.deltaY))) return;
      ev.preventDefault();
      const rc = cv.getBoundingClientRect();
      const passo = ev.deltaMode === 1 ? ev.deltaY * 33 : ev.deltaY;
      ingrandisci(ev.clientX - rc.left, ev.clientY - rc.top, Math.exp(-Math.max(-233, Math.min(233, passo)) * 0.0015));
    };
    cv.addEventListener("wheel", ruota, { passive: false });
    return () => cv.removeEventListener("wheel", ruota);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Quello che sta sopra la pianta e si tocca: la busta di Nicola, un fumetto, la piantina. */
  const sopra = (mx: number, my: number): { tipo: "posta" } | { tipo: "fumetto"; nome: string } | { tipo: "mini"; wx: number; wy: number } | null => {
    const L = s.sede as unknown as { _posta?: number[] | null; _fumetti?: [number, number, number, number, string, number, number][] };
    const dentro = (b: readonly (number | string)[]) => {
      const [x, y, w, h] = b as number[];
      return mx >= x && mx <= x + w && my >= y && my <= y + h;
    };
    if (L._posta && dentro(L._posta)) return { tipo: "posta" };
    // Dall'ultimo disegnato: se due fumetti si toccano, il tocco apre quello che si vede sopra (quarto collaudo del 10/12:
    // partendo dal primo apriva il vicino nascosto sotto).
    const fumetti = L._fumetti || [];
    for (let i = fumetti.length - 1; i >= 0; i--) if (dentro(fumetti[i])) return { tipo: "fumetto", nome: fumetti[i][4] };
    const m = s.mini;
    if (m && dentro(m)) return { tipo: "mini", wx: (mx - m[0] - 5) / m[4], wy: (my - m[1] - 5) / m[4] };
    return null;
  };

  // ── il ciclo: si ferma quando la pianta non si vede ────────────────────────────────────────────
  useEffect(() => {
    const gg = giro.current;
    const ciclo = (ora: number) => {
      gg.raf = 0;
      if (!gg.vis || document.visibilityState !== "visible") return; // si riavvia da `avvia`
      if (s.fermo) {
        // Niente animazione: si ridisegna solo se cambia qualcosa che si vede. La chiave guarda quello che
        // ENTRA nel disegno (stanza aperta, vista a mano, filtri, dati), non la chiave dell'ultimo disegno:
        // prima, aprendo un ufficio con «riduci movimento», la pianta restava intera.
        const o = s.opzioni;
        const z = o.zoom as unknown[] | null;
        const box = contRef.current;
        const viva = [
          box ? `${box.clientWidth}x${box.clientHeight}` : "",
          window.innerWidth < FINESTRA_COMPATTA,
          z ? String(z[0]) : "",
          s.vista ? `${s.vista.k},${s.vista.ox},${s.vista.oy}` : "",
          s.hover,
          o.sel,
          o.match ? Object.keys(o.match).join() : "",
          o.filtro,
          o.heat,
          o.cielo,
          JSON.stringify(o.extra),
          JSON.stringify(o.posto),
          o.wk,
          o.codaPiu,
          s.versione,
          JSON.stringify(o.lavori ?? null),
          o.posta ?? 0,
          (o.colleghi ?? []).join(),
          Math.floor(Date.now() / 60000), // i minuti nei fumetti
        ].join("|");
        if (viva !== s.chiaveViva || !s.chiave) {
          disegna();
          s.chiaveViva = viva;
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
    s.chiaveViva = "";
    s.camA = s.camB = s.cam = null;
    s.vista = null;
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
    rimetti() {
      s.vista = null;
      giro.current.avvia();
    },
  }));

  type Colpo = { tipo: "p"; nome: string } | { tipo: "r"; r: unknown[] } | null;
  const sotto = (ev: React.MouseEvent<HTMLCanvasElement>): Colpo => {
    const rc = ev.currentTarget.getBoundingClientRect();
    const cam = s.cam;
    if (!cam) return null;
    const mx = ev.clientX - rc.left;
    const my = ev.clientY - rc.top;
    // Prima di tutto i nomi scritti: la scritta che si vede è il bersaglio del dito. Un nome spostato per non
    // accavallarsi sta anche a 60 punti dal suo padrone, e il vicino di scrivania è più vicino al tocco
    // (collaudo del 9/12: «city-manager» apriva la scheda di «seller-financing»).
    const nomi = ((s.sede as unknown as { _nomi?: [number, number, number, number, string][] })._nomi) || [];
    for (let i = nomi.length - 1; i >= 0; i--) {
      const [x0, y0, w, h, nome] = nomi[i];
      if (mx >= x0 - 3 && mx <= x0 + w + 3 && my >= y0 - 3 && my <= y0 + h + 3) return { tipo: "p", nome };
    }
    // Poi i segnalini di chi lavora (la goccia o la pillola col nome sopra la testa): si vedono anche da
    // lontano, e chi li tocca apre la scheda di quella persona, anche sul telefono con la pianta intera.
    const segn = ((s.sede as unknown as { _segnalini?: [number, number, number, number, string][] })._segnalini) || [];
    for (let i = segn.length - 1; i >= 0; i--) {
      const [x0, y0, w, h, nome] = segn[i];
      if (mx >= x0 - 3 && mx <= x0 + w + 3 && my >= y0 - 3 && my <= y0 + h + 3) return { tipo: "p", nome };
    }
    if (s.compatto && !s.opzioni.zoom && cam.k < K_PERSONE) {
      // Sul telefono, da lontano, le persone sono di 5 punti: il dito apre l'ufficio, e lì si sceglie chi.
      const x = (mx - cam.ox) / cam.k;
      const y = (my - cam.oy) / cam.k;
      for (const r of s.sede.r as unknown as number[][]) {
        if (x >= r[2] && x <= r[2] + r[4] && y >= r[3] && y <= r[3] + r[5]) return { tipo: "r", r };
      }
      return null;
    }
    return chiSotto(s.sede, cam, mx, my, { ...s.opzioni, via: {} }, s.compatto ? RAGGIO_DITO : 0) as Colpo;
  };

  // ── il dito: trascinare di lato, pizzicare per ingrandire ──────────────────────────────────────
  const punto = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const rc = ev.currentTarget.getBoundingClientRect();
    return { x: ev.clientX - rc.left, y: ev.clientY - rc.top };
  };
  const avviaGesto = () => {
    const d = [...s.dita.values()];
    if (!d.length || !s.cam) {
      s.gesto = null;
      return;
    }
    const mx = d.reduce((a, p) => a + p.x, 0) / d.length;
    const my = d.reduce((a, p) => a + p.y, 0) / d.length;
    const dist = d.length > 1 ? Math.hypot(d[0].x - d[1].x, d[0].y - d[1].y) : 0;
    // Col secondo dito il gesto diventa un pizzico: la direzione decisa dal primo dito si scorda.
    s.gesto = { x: mx, y: my, cam: { ...s.cam }, dist, mx, my, mosso: s.gesto?.mosso ?? false, verticale: d.length > 1 ? false : s.gesto?.verticale ?? false };
  };
  const muoviGesto = () => {
    const gs = s.gesto;
    const box = contRef.current;
    if (!gs || !box) return;
    const d = [...s.dita.values()];
    const mx = d.reduce((a, p) => a + p.x, 0) / d.length;
    const my = d.reduce((a, p) => a + p.y, 0) / d.length;
    const dist = d.length > 1 ? Math.hypot(d[0].x - d[1].x, d[0].y - d[1].y) : 0;
    if (gs.verticale) return;
    if (!gs.mosso && Math.hypot(mx - gs.x, my - gs.y) < SOGLIA_TRASCINA && !(gs.dist && dist && Math.abs(dist - gs.dist) >= SOGLIA_TRASCINA)) return;
    if (!gs.mosso && d.length === 1 && s.tipoDito !== "mouse" && Math.abs(my - gs.y) > Math.abs(mx - gs.x)) {
      // Un dito che va su o giù scorre la pagina (touch-action: pan-y): la pianta non si muove neanche un po'.
      // Sotto i 16 punti è solo un dito che trema: si aspetta, e il tocco resta un tocco.
      if (Math.abs(my - gs.y) >= SOGLIA_VERTICALE) {
        gs.verticale = true;
        s.trascinato = true;
      }
      return;
    }
    if (!gs.mosso) {
      gs.mosso = true;
      if (!s.mossaDetta) {
        s.mossaDetta = true;
        onMossa?.();
      }
    }
    s.trascinato = true;
    const cw = box.clientWidth;
    const ch = box.clientHeight;
    const c0 = gs.cam;
    const { kMin, kMax } = confini(cw, ch, base(cw, ch));
    const k = gs.dist && dist ? Math.min(kMax, Math.max(kMin, (c0.k * dist) / gs.dist)) : c0.k;
    // Il punto della pianta che stava sotto le dita resta sotto le dita.
    const wx = (gs.x - c0.ox) / c0.k;
    const wy = (gs.y - c0.oy) / c0.k;
    const b = base(cw, ch);
    const nuova = limita({ k, ox: mx - wx * k, oy: my - wy * k }, s.sede, cw, ch, kMin, kMax, b);
    // Se la pianta ci sta tutta e il dito non può spostarla, niente vista a mano: la telecamera resta libera
    // di rimettersi a posto quando la finestra cambia.
    if (!s.vista && Math.abs(nuova.k - b.k) < 1e-6 && Math.abs(nuova.ox - b.ox) < 0.5 && Math.abs(nuova.oy - b.oy) < 0.5) return;
    s.vista = nuova;
    s.vistaMisura = `${cw}x${ch}`;
    // Un disegno per fotogramma mentre il dito si muove, anche con «riduci movimento»: segue il dito, non anima.
    if (!s.disegnoChiesto) {
      s.disegnoChiesto = true;
      requestAnimationFrame(() => {
        s.disegnoChiesto = false;
        disegna();
      });
    }
  };
  const togliDito = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    if (!s.dita.has(ev.pointerId)) return;
    s.dita.delete(ev.pointerId);
    if (s.dita.size) avviaGesto();
    else s.gesto = null;
  };

  return (
    <div ref={contRef} className="relative h-full w-full overflow-hidden">
      <canvas
        ref={cvRef}
        role="img"
        aria-label={etichetta}
        className="absolute inset-0 h-full w-full"
        // In verticale scorre la pagina; in orizzontale e col pizzico comanda la pianta.
        style={{ touchAction: "pan-y" }}
        onPointerDown={(ev) => {
          if (ev.pointerType === "mouse" && ev.button !== 0) return;
          if (!s.dita.size) {
            s.trascinato = false;
            s.gesto = null;
          }
          s.dita.set(ev.pointerId, punto(ev));
          s.tipoDito = ev.pointerType;
          if (ev.pointerType === "mouse") ev.currentTarget.setPointerCapture?.(ev.pointerId);
          avviaGesto();
        }}
        onPointerMove={(ev) => {
          if (!s.dita.has(ev.pointerId)) return;
          s.dita.set(ev.pointerId, punto(ev));
          muoviGesto();
        }}
        onPointerUp={togliDito}
        onPointerCancel={togliDito}
        onClick={(ev) => {
          if (s.trascinato) {
            s.trascinato = false;
            return;
          }
          const rc0 = ev.currentTarget.getBoundingClientRect();
          const so = sopra(ev.clientX - rc0.left, ev.clientY - rc0.top);
          if (so?.tipo === "posta") return onPosta?.();
          if (so?.tipo === "fumetto") return onSenior(so.nome);
          if (so?.tipo === "mini") return centraSu(so.wx, so.wy);
          const h = sotto(ev);
          const z = s.opzioni.zoom as unknown[] | null;
          if (!h) {
            if (z && !s.compatto) onStanza(null);
            return;
          }
          if (h.tipo === "p") onSenior(h.nome);
          else if (!z || z[0] !== h.r[0]) onStanza(h.r);
          else if (!s.compatto) onStanza(null);
        }}
        onDoubleClick={(ev) => {
          // Il doppio clic ingrandisce lì (col Maiuscolo rimpicciolisce): solo sul computer.
          if (s.compatto) return;
          const rc = ev.currentTarget.getBoundingClientRect();
          ingrandisci(ev.clientX - rc.left, ev.clientY - rc.top, ev.shiftKey ? 1 / PHI_ZOOM : PHI_ZOOM);
        }}
        onMouseMove={(ev) => {
          const rc0 = ev.currentTarget.getBoundingClientRect();
          if (sopra(ev.clientX - rc0.left, ev.clientY - rc0.top)) {
            ev.currentTarget.style.cursor = "pointer";
            return;
          }
          const h = sotto(ev);
          const n = h && h.tipo === "p" ? h.nome : null;
          // Sul telefono anche un ufficio si apre al clic: la manina compare anche lì.
          ev.currentTarget.style.cursor = n || (s.compatto && h) ? "pointer" : "default";
          if (n !== s.hover) s.hover = n;
        }}
        onMouseLeave={() => {
          s.hover = null;
        }}
      />
    </div>
  );
});

export default Pianta;
