/**
 * LA PIANTA DELL'UFFICIO — dove sta ogni stanza, ogni scrivania, e la strada da una all'altra.
 * Funzione pura, in «quadretti» (tile): la pagina moltiplica per la grandezza a schermo.
 *
 * Armonia nascosta (skill `armonia`, Nicola 28/11/2026), usata solo nelle misure e mai come simbolo:
 *   - la pianta intera tende al rettangolo aureo: fra le larghezze possibili si sceglie quella con
 *     larghezza/altezza più vicina a φ = 1,618;
 *   - ogni squadra ha la sua tinta, distanziata dalle altre dall'angolo aureo (137,5°), lo stesso
 *     che dispone i semi del girasole: colori sempre diversi, senza che due vicine si somiglino.
 */

export const CELLA = 4; // una scrivania con la sua sedia e il passaggio dietro: 4×4 quadretti
export const PHI = (1 + Math.sqrt(5)) / 2;
export const ANGOLO_AUREO = 360 / (PHI * PHI); // 137,507…°
const SPINA = 3; // corridoio verticale a sinistra e a destra
const CORRIDOIO = 3; // corridoio orizzontale sotto ogni fila di stanze

export type Punto = { x: number; y: number };
export type TipoStanza = "squadra" | "nicola" | "ad" | "archivio";

export type StanzaPianta = {
  id: string;
  titolo: string;
  tipo: TipoStanza;
  x: number;
  y: number;
  w: number;
  h: number;
  fila: number;
  tinta: number; // tonalità HSL
  portaX: number; // centro della porta, nel muro di sotto
  fuori: Punto; // il punto del corridoio davanti alla porta
  membri: string[];
  cols: number;
  rows: number;
  gx: number; // origine della griglia delle scrivanie
  gy: number;
};

export type Posto = {
  nome: string;
  stanza: string;
  seduto: Punto; // dove sta l'omino seduto
  scrivania: { x: number; y: number; w: number; h: number };
  sedia: Punto;
  /** Dalla sedia al corridoio davanti alla porta della stanza. Al contrario: dal corridoio alla sedia. */
  versoPorta: Punto[];
};

export type Pianta = {
  w: number;
  h: number;
  stanze: StanzaPianta[];
  posti: Record<string, Posto>;
  corridoi: { fila: number; y: number; x0: number; x1: number }[];
  spine: [number, number];
  /** Dove si mette in fila chi aspetta una decisione di Nicola, davanti alla sua porta. */
  attesaNicola: Punto[];
  /** La scrivania di Nicola (vuota: lui non è un dipendente) e l'archivio dove si consegna. */
  nicola: Posto;
  archivio: Posto;
  coda: { x: number; y: number; w: number; h: number };
};

type Blocco = { id: string; titolo: string; tipo: TipoStanza; membri: string[]; w: number; h: number; cols: number; rows: number };

function colonne(n: number): number {
  if (n <= 3) return Math.max(1, n);
  if (n === 4) return 2;
  if (n <= 6) return 3;
  return 4;
}

function bloccoSquadra(id: string, titolo: string, membri: string[]): Blocco {
  const cols = colonne(membri.length);
  const rows = Math.max(1, Math.ceil(membri.length / cols));
  const innerW = Math.max(cols * CELLA, 8) + 2;
  const innerH = 1 + rows * CELLA + 1;
  return { id, titolo, tipo: "squadra", membri, w: innerW + 2, h: innerH + 2, cols, rows };
}

function impacca(blocchi: Blocco[], W: number) {
  const pos: { b: Blocco; x: number; y: number; fila: number }[] = [];
  const file: { y: number; h: number; x1: number }[] = [];
  let x = SPINA;
  let y = 1;
  let rowH = 0;
  let fila = 0;
  for (const b of blocchi) {
    if (x > SPINA && x + b.w > W - SPINA) {
      file.push({ y, h: rowH, x1: x - 1 });
      y += rowH + CORRIDOIO;
      x = SPINA;
      rowH = 0;
      fila++;
    }
    pos.push({ b, x, y, fila });
    x += b.w + 1;
    rowH = Math.max(rowH, b.h);
  }
  file.push({ y, h: rowH, x1: x - 1 });
  const H = y + rowH + CORRIDOIO + 1;
  return { pos, file, H };
}

/** «Squadra conquista negozi» → «sq-squadra-conquista-negozi». */
export const idStanza = (titolo: string) =>
  "sq-" +
  titolo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const senzaDoppi = (p: Punto[]) =>
  p.filter((q, i) => i === 0 || Math.abs(q.x - p[i - 1].x) > 1e-6 || Math.abs(q.y - p[i - 1].y) > 1e-6);

/**
 * `rapporto` = larghezza/altezza dello schermo che la ospita (Nicola, 7/12/2026: «posso vedere tutti i
 * dipendenti», senza ingrandire). Fra le larghezze possibili si sceglie quella con la forma più vicina a
 * quello schermo: su un computer la pianta viene larga, su un telefono alta, e in tutti e due i casi
 * entra intera. Senza rapporto, il rettangolo aureo.
 */
export function costruisciPianta(squadre: { titolo: string; membri: { nome: string }[] }[], rapporto: number = PHI): Pianta {
  const blocchi: Blocco[] = [
    { id: "nicola", titolo: "Ufficio di Nicola", tipo: "nicola", membri: [], w: 12, h: 8, cols: 1, rows: 1 },
    { id: "ad", titolo: "Direzione", tipo: "ad", membri: ["AD"], w: 12, h: 8, cols: 1, rows: 1 },
    { id: "archivio", titolo: "Archivio e coda dei lavori", tipo: "archivio", membri: [], w: 14, h: 8, cols: 1, rows: 1 },
    // L'id viene dal nome della squadra, non dalla posizione: cambiando disposizione la stanza scelta resta quella.
    ...squadre.map((s) => bloccoSquadra(idStanza(s.titolo), s.titolo, s.membri.map((m) => m.nome))),
  ];

  // La larghezza che rende la pianta più vicina alla forma dello schermo (in scala logaritmica: «il doppio
  // più larga» e «il doppio più alta» sono lo stesso errore).
  const obiettivo = Number.isFinite(rapporto) && rapporto > 0 ? Math.min(Math.max(rapporto, 0.25), 6) : PHI;
  const minW = Math.max(...blocchi.map((b) => b.w)) + 2 * SPINA;
  let migliore = { W: minW, scarto: Infinity };
  for (let W = minW; W <= 400; W++) {
    const { H } = impacca(blocchi, W);
    const scarto = Math.abs(Math.log(W / H / obiettivo));
    if (scarto < migliore.scarto - 1e-9) migliore = { W, scarto };
  }
  const W = migliore.W;
  const { pos, file, H } = impacca(blocchi, W);

  const corridoi = file.map((f, i) => ({ fila: i, y: f.y + f.h + CORRIDOIO / 2, x0: 0, x1: W }));
  const spine: [number, number] = [SPINA / 2, W - SPINA / 2];

  const stanze: StanzaPianta[] = pos.map(({ b, x, y, fila }, i) => {
    const innerW = b.w - 2;
    const portaX = x + b.w / 2;
    return {
      id: b.id,
      titolo: b.titolo,
      tipo: b.tipo,
      x,
      y,
      w: b.w,
      // Le stanze di una fila arrivano tutte fino al corridoio: niente buchi grigi fra una stanza bassa e la sua vicina alta.
      h: file[fila].h,
      fila,
      tinta: (24 + i * ANGOLO_AUREO) % 360,
      portaX,
      fuori: { x: portaX, y: corridoi[fila].y },
      membri: b.membri,
      cols: b.cols,
      rows: b.rows,
      gx: x + 1 + (innerW - b.cols * CELLA) / 2,
      gy: y + 2 + Math.floor((file[fila].h - b.h) / 2), // le scrivanie a metà stanza, non tutte contro il muro di sopra
    };
  });

  const posti: Record<string, Posto> = {};
  const postoIn = (st: StanzaPianta, c: number, r: number, nome: string): Posto => {
    const cx = st.gx + c * CELLA;
    const cy = st.gy + r * CELLA;
    const seduto = { x: cx + 2, y: cy + 2.2 };
    const corsia = (riga: number) => st.gy + riga * CELLA + 3.55;
    const confini = Array.from({ length: st.cols + 1 }, (_, k) => st.gx + k * CELLA);
    const bx = confini.reduce((a, b) => (Math.abs(b - st.portaX) < Math.abs(a - st.portaX) ? b : a));
    const ultima = corsia(st.rows - 1);
    const versoPorta = senzaDoppi([
      seduto,
      { x: seduto.x, y: corsia(r) },
      { x: bx, y: corsia(r) },
      { x: bx, y: ultima },
      { x: st.portaX, y: ultima },
      { x: st.portaX, y: st.y + st.h },
      st.fuori,
    ]);
    return {
      nome,
      stanza: st.id,
      seduto,
      scrivania: { x: cx + 0.5, y: cy + 0.3, w: 3, h: 1.2 },
      sedia: { x: cx + 2, y: cy + 2.7 },
      versoPorta,
    };
  };

  let nicola: Posto | null = null;
  let archivio: Posto | null = null;
  let coda = { x: 0, y: 0, w: 0, h: 0 };
  for (const st of stanze) {
    if (st.tipo === "squadra") {
      st.membri.forEach((nome, k) => {
        posti[nome] = postoIn(st, k % st.cols, Math.floor(k / st.cols), nome);
      });
    } else if (st.tipo === "ad") {
      posti.AD = postoIn(st, 0, 0, "AD");
    } else if (st.tipo === "nicola") {
      nicola = postoIn(st, 0, 0, "nicola");
    } else if (st.tipo === "archivio") {
      // Gli armadi stanno contro il muro di sopra; chi consegna si ferma lì davanti.
      const davanti = { x: st.x + 4, y: st.y + 4 };
      archivio = {
        nome: "archivio",
        stanza: st.id,
        seduto: davanti,
        scrivania: { x: st.x + 1.5, y: st.y + 1.6, w: 5, h: 1.4 },
        sedia: davanti,
        versoPorta: senzaDoppi([
          davanti,
          { x: davanti.x, y: davanti.y + 1 },
          { x: st.portaX, y: davanti.y + 1 },
          { x: st.portaX, y: st.y + st.h },
          st.fuori,
        ]),
      };
      coda = { x: st.x + st.w - 6, y: st.y + 2.6, w: 4, h: 2.2 };
    }
  }

  // La fila davanti alla porta di Nicola: nel corridoio, verso destra, su due file se non basta una.
  // Mai fuori dalla pianta: la stanza di Nicola è la prima a sinistra, a sinistra c'è solo il muro.
  const stN = stanze.find((s) => s.tipo === "nicola")!;
  const attesaNicola: Punto[] = [];
  const primo = stN.portaX + 1.3;
  const perFila = Math.max(1, Math.floor((W - SPINA - 0.6 - primo) / 1.1) + 1);
  for (let i = 0; i < 34; i++) {
    const fila = Math.floor(i / perFila) % 2;
    attesaNicola.push({ x: primo + (i % perFila) * 1.1, y: stN.fuori.y - 0.4 + fila * 0.9 });
  }

  return { w: W, h: H, stanze, posti, corridoi, spine, attesaNicola, nicola: nicola!, archivio: archivio!, coda };
}

/** La strada fra due punti di corridoio: dritta se sono nella stessa fila, altrimenti dalla spina più corta. */
export function lungoICorridoi(a: Punto, b: Punto, spine: [number, number]): Punto[] {
  if (Math.abs(a.y - b.y) < 1e-6) return [a, b];
  const s = spine.reduce((m, x) => (Math.abs(a.x - x) + Math.abs(b.x - x) < Math.abs(a.x - m) + Math.abs(b.x - m) ? x : m));
  return [a, { x: s, y: a.y }, { x: s, y: b.y }, b];
}

/** Dalla sedia di `da` fino a `arrivo` (un posto: entra nella sua stanza) o a un punto del corridoio. */
export function percorso(p: Pianta, da: Posto, arrivo: Posto | Punto): Punto[] {
  const uscita = da.versoPorta;
  const fuoriDa = uscita[uscita.length - 1];
  if ("versoPorta" in arrivo) {
    const entrata = [...arrivo.versoPorta].reverse();
    // Dal collega ci si ferma dietro la sua sedia, non sopra di lui.
    if (arrivo.nome !== "archivio" && entrata.length > 1) entrata.pop();
    return senzaDoppi([...uscita, ...lungoICorridoi(fuoriDa, entrata[0], p.spine).slice(1), ...entrata.slice(1)]);
  }
  const corridoio = p.corridoi.reduce((m, c) => (Math.abs(c.y - arrivo.y) < Math.abs(m.y - arrivo.y) ? c : m));
  const sulCorridoio = { x: arrivo.x, y: corridoio.y };
  return senzaDoppi([...uscita, ...lungoICorridoi(fuoriDa, sulCorridoio, p.spine).slice(1), arrivo]);
}

export function lunghezza(p: Punto[]): number {
  let l = 0;
  for (let i = 1; i < p.length; i++) l += Math.abs(p[i].x - p[i - 1].x) + Math.abs(p[i].y - p[i - 1].y);
  return l;
}

/** Il punto a distanza `d` lungo la strada (solo tratti orizzontali o verticali). */
export function puntoLungo(p: Punto[], d: number): Punto {
  let resto = Math.max(0, d);
  for (let i = 1; i < p.length; i++) {
    const seg = Math.abs(p[i].x - p[i - 1].x) + Math.abs(p[i].y - p[i - 1].y);
    if (resto <= seg) {
      const f = seg === 0 ? 0 : resto / seg;
      return { x: p[i - 1].x + (p[i].x - p[i - 1].x) * f, y: p[i - 1].y + (p[i].y - p[i - 1].y) * f };
    }
    resto -= seg;
  }
  return p[p.length - 1];
}

/**
 * Chi sta sotto il dito (o il mouse) nel punto (x, y) della pianta, in quadretti.
 *
 * Vince il più vicino fra TUTTI i posti, entro `raggio`: chi è presente conta dove sta adesso (anche se
 * cammina), chi non è mai venuto conta dove si siederebbe. Il secondo collaudo del 7/12/2026 ha trovato il
 * difetto che questo chiude: il raggio largo valeva solo per gli omini presenti, così un tocco poco fuori
 * dalla scrivania di una sedia vuota apriva il collega accanto (60 sedie vuote su 131). Se nessuno è
 * abbastanza vicino, vale ancora la scrivania toccata. `alzo` è quanto il centro del corpo sta sopra i piedi.
 */
export function chiStaQui(
  x: number,
  y: number,
  posti: Record<string, Posto>,
  presenti: ReadonlyMap<string, Punto>,
  raggio: number,
  alzo: number,
): string | null {
  let migliore: { nome: string; d: number } | null = null;
  for (const [nome, posto] of Object.entries(posti)) {
    const p = presenti.get(nome) ?? posto.seduto;
    const d = Math.hypot(p.x - x, p.y - alzo - y);
    if (d < raggio && (!migliore || d < migliore.d)) migliore = { nome, d };
  }
  if (migliore) return migliore.nome;
  for (const [nome, posto] of Object.entries(posti)) {
    const s = posto.scrivania;
    if (x >= s.x - 0.3 && x <= s.x + s.w + 0.3 && y >= s.y - 0.3 && y <= posto.sedia.y + 0.7) return nome;
  }
  return null;
}
