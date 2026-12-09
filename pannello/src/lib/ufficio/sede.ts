/**
 * LA PIANTA DA SEDE TECH — l'ufficio disegnato come la sede di una grande azienda tech
 * (anteprima approvata da Nicola il 9/12/2026: https://claude.ai/artifact/SdYSA3U8mvipz61zJbirW3).
 *
 * Dall'alto in basso:
 *   1. i quartieri delle squadre lungo le finestre a nord (la luce va a chi lavora: Google Bay View, Facebook MPK);
 *   2. una via di servizio;
 *   3. la fila delle stanze di vetro affacciate sulla via principale come negozi, con la piazza
 *      (gradinata, schermone, caffè) al centro esatto;
 *   4. la via principale, alberata;
 *   5. le file di mezzo dei quartieri, tagliate dalla via che sale dall'ingresso;
 *   6. in fondo: quartieri vicino alle finestre, l'ingresso al centro, biblioteca a ovest, zona relax a est.
 *
 * Funzione pura, in quadretti (1 quadretto = 0,6 metri). Le squadre arrivano da squadra.json, mai da una
 * lista scritta a mano: la pianta regge 201 senior in 33 squadre e cresce da sola aggiungendo file.
 *
 * Le forme sono tuple, le stesse dell'anteprima, così il disegno le legge con gli stessi indici.
 * Armonia nascosta: la forma della pianta segue quella dello schermo (in mancanza, il rettangolo aureo)
 * e le tinte delle squadre sono distanziate dall'angolo aureo, come in pianta.ts.
 */

export const PHI = (1 + Math.sqrt(5)) / 2;
export const ANGOLO_AUREO = 360 / (PHI * PHI);
/** Metri per quadretto: una scrivania è larga 2,4 quadretti, cioè circa 1,4 metri. */
export const METRI_PER_QUADRETTO = 0.6;
/** Google tiene il cibo entro 150 piedi da ogni scrivania, circa 45 metri. */
export const CAFFE_MAX_METRI = 45;

const M = 1.4; // muro e margine esterno
const VN = 3.4; // via di servizio a nord
const VM = 5.0; // via principale
const VS = 3.0; // vie tra le file di mezzo
const VX = 4.0; // via che sale dall'ingresso
const RH = 13.0; // profondità della fila delle stanze
const LW = 20.0; // larghezza dell'ingresso
const FILE_MAX = 12; // file di mezzo provate al massimo, prima di allargare la pianta

/** s squadra · b servizi · v archivio · m sala riunioni · z piazza · n Nicola · d direzione · x la macchina · p cabine · q biblioteca · l relax */
export type TipoSede = "s" | "b" | "v" | "m" | "z" | "n" | "d" | "x" | "p" | "q" | "l";
/** La fila di una stanza: 10 nord · 1 stanze di vetro · 20 mezzo · 30 fondo · 90 biblioteca e relax. */
export type StanzaSede = [
  titolo: string,
  tipo: TipoSede,
  x: number,
  y: number,
  w: number,
  h: number,
  tinta: number,
  portaX: number,
  membri: string[],
  fila: number,
  interno: number,
  cols?: number,
  bande?: number,
];
/** Dove siede (sx, sy), la scrivania (dx, dy, larga dw) e il verso: -1 guarda verso di noi, 1 dà la schiena. */
export type PostoSede = [sx: number, sy: number, dx: number, dy: number, dw: number, verso: 1 | -1];
export type Rett = [x: number, y: number, w: number, h: number];
/** m = pavimento di legno (via principale e via dall'ingresso), v = cemento chiaro. */
export type Via = [x: number, y: number, w: number, h: number, tipo: "m" | "v"];

export type Sede = {
  w: number;
  h: number;
  r: StanzaSede[];
  p: Record<string, PostoSede>;
  cy: number[];
  vie: Via[];
  sp: number[];
  n: [number, number, number];
  ns: [number, number];
  c: Rett;
  as: [number, number];
  lobby: Rett;
  angoli: Rett[];
  caffe: [number, number];
  caffe_max_m: number;
  /** I senior rimasti senza posto: deve restare vuoto. */
  mancano: string[];
};

export type SquadraIn = { titolo: string; membri: { nome: string }[] };

const FILA: [string | null, TipoSede | "_", number][] = [
  ["Servizi", "b", 8.0],
  ["Archivio e coda dei lavori", "v", 12.4],
  [null, "_", 2.6],
  ["Sala Farnese", "m", 14.6],
  ["Saletta Gotico", "m", 9.0],
  ["Piazza", "z", 24.0],
  ["Ufficio di Nicola", "n", 13.0],
  ["Direzione", "d", 12.4],
  [null, "_", 2.6],
  ["La macchina", "x", 11.6],
  ["Cabine", "p", 7.0],
];
const FILA_TOT = FILA.reduce((a, f) => a + f[2], 0);

const r1 = (v: number) => Math.round(v * 100) / 100;

/** Colonne, bande, larghezza e altezza del quartiere di una squadra di n persone. */
export function misure(n: number): [cols: number, bande: number, w: number, h: number] {
  const s = Math.max(1, Math.ceil(n / 2));
  const b = s <= 4 ? 1 : Math.ceil(s / 4);
  const cols = Math.ceil(s / b);
  return [cols, b, cols * 2.4 + 4.4, 2.4 + b * 5.0 + (b - 1) * 2.0 + 0.9];
}

type Squadra = { titolo: string; tinta: number; membri: string[] };
type Segmento = { x0: number; x1: number; z: Squadra[] };

const occupato = (sg: Segmento, prossima: Squadra) =>
  sg.z.reduce((a, z) => a + misure(z.membri.length)[2], 0) + misure(prossima.membri.length)[2] + 1.6 * (sg.z.length + 2);

/** Mette le squadre nei segmenti, in ordine, finché ci stanno; restituisce quelle avanzate. */
function riempi(segmenti: Segmento[], coda: Squadra[]): Squadra[] {
  for (const sg of segmenti) {
    while (coda.length && occupato(sg, coda[0]) <= sg.x1 - sg.x0) sg.z.push(coda.shift()!);
  }
  return coda;
}

/** La pianta a una larghezza data. */
export function disponiSede(squadreIn: SquadraIn[], W: number): Sede {
  const cx = W / 2;
  const squadre: Squadra[] = squadreIn
    .map((s, i) => ({ titolo: s.titolo, tinta: Math.round((24 + i * ANGOLO_AUREO) % 360), membri: s.membri.map((m) => m.nome) }))
    .sort((a, b) => misure(b.membri.length)[1] - misure(a.membri.length)[1] || b.membri.length - a.membri.length);

  let nord: Segmento[] = [];
  let mezzo: Segmento[][] = [];
  let fondo: Segmento[] = [];
  let coda: Squadra[] = [];
  for (let k = 0; k <= FILE_MAX; k++) {
    coda = [...squadre];
    nord = [{ x0: M, x1: W - M, z: [] }];
    mezzo = Array.from({ length: k }, () => [
      { x0: M, x1: cx - VX / 2 - 0.4, z: [] },
      { x0: cx + VX / 2 + 0.4, x1: W - M, z: [] },
    ]);
    fondo = [
      { x0: M + 12.0, x1: cx - LW / 2 - 0.8, z: [] },
      { x0: cx + LW / 2 + 0.8, x1: W - M - 13.0, z: [] },
    ];
    coda = riempi(nord, coda);
    coda = riempi(fondo, coda); // prima vicino alle finestre in fondo, poi le file di mezzo
    const segm = mezzo.flat();
    while (coda.length && segm.length) {
      // le file di mezzo si riempiono a turno, così restano equilibrate
      let messo = false;
      for (const sg of segm) {
        if (!coda.length) break;
        if (occupato(sg, coda[0]) <= sg.x1 - sg.x0) {
          sg.z.push(coda.shift()!);
          messo = true;
        }
      }
      if (!messo) break;
    }
    if (!coda.length) break;
  }

  const out: StanzaSede[] = [];
  const posti: Record<string, PostoSede> = {};
  const angoli: Rett[] = [];
  const vie: Via[] = [];
  const cy: number[] = [];

  const mettiSquadra = (z: Squadra, x: number, y: number, fi: number) => {
    const [cols, b, w, h] = misure(z.membri.length);
    out.push([z.titolo, "s", r1(x), r1(y), r1(w), r1(h), z.tinta, r1(x + w / 2), z.membri, fi, 0, cols, b]);
    const x0 = x + 1.4;
    z.membri.forEach((nm, i) => {
      const kk = Math.floor(i / 2);
      const sopra = i % 2 === 0;
      const bi = Math.floor(kk / cols);
      const j = kk % cols;
      const yc = y + 2.4 + bi * 7.0 + 2.9;
      const dx = x0 + j * 2.4;
      posti[nm] = sopra
        ? [r1(dx + 1.2), r1(yc - 1.7), r1(dx), r1(yc), 2.4, -1]
        : [r1(dx + 1.2), r1(yc + 2.0), r1(dx), r1(yc + 0.16), 2.4, 1];
    });
  };

  const fila = (segs: Segmento[], y: number, fi: number, basso = false, stretto = false, hmin = 0) => {
    // in fondo le squadre stanno 0,4 sopra il muro: la fila conta anche quel margine, così la più alta non sporge
    // sopra la fila (con 201 senior una squadra di 9 sporgeva, e la biblioteca le finiva sopra)
    const hf = Math.max(hmin, ...segs.flatMap((sg) => sg.z.map((z) => misure(z.membri.length)[3] + (basso ? 0.4 : 0))));
    segs.forEach((sg, si) => {
      const ms = sg.z.map((z) => misure(z.membri.length));
      if (!ms.length) return;
      let x: number;
      let gap: number;
      if (stretto) {
        // in fondo: le squadre si stringono verso l'ingresso, il resto va a biblioteca e relax
        const tot = ms.reduce((a, m) => a + m[2], 0) + 2.0 * (ms.length - 1);
        x = si === 0 ? sg.x1 - tot : sg.x0;
        gap = 2.0;
      } else {
        gap = (sg.x1 - sg.x0 - ms.reduce((a, m) => a + m[2], 0)) / (ms.length + 1);
        x = sg.x0 + gap;
      }
      sg.z.forEach((z, zi) => {
        const m = ms[zi];
        // nei vuoti larghi tra due quartieri, un angolo per staccare
        if (!stretto && zi > 0 && gap >= 6.2) angoli.push([r1(x - gap + 0.8), r1(y + 0.6), r1(gap - 1.6), r1(Math.min(hf, 8.3) - 1.2)]);
        const yy = basso ? y + hf - m[3] - 0.4 : y;
        mettiSquadra(z, x, yy, fi);
        if (hf - m[3] >= 4.6) angoli.push([r1(x), r1(basso ? y + 0.4 : y + m[3] + 0.6), r1(m[2]), r1(hf - m[3] - 1.0)]);
        x += m[2] + gap;
      });
    });
    return hf;
  };

  // 1. i quartieri lungo le finestre a nord
  let y = 1.2;
  y += fila(nord, y, 10) + 0.4;
  vie.push([0, r1(y), W, VN, "v"]);
  cy.push(r1(y + VN / 2));
  y += VN;

  // 2. la fila delle stanze di vetro, con la piazza al centro
  const k = (W - 2 * M) / FILA_TOT;
  let x = M;
  const yR = y;
  let nic: [number, number] = [x, 0];
  let codaTavolo: Rett = [0, 0, 4.0, 2.2];
  let caffe: [number, number] = [cx, y + 6.5];
  for (const [tit, tipo, w0] of FILA) {
    const w = r1(w0 * k);
    if (tipo === "_") {
      vie.push([r1(x), r1(y), w, RH, "v"]);
      x += w;
      continue;
    }
    const porta = { b: x + w - 2.0, v: x + 2.6, m: x + w - 2.4, n: x + 2.6, d: x + 2.6, x: x + 2.4 }[tipo as string] ?? 0;
    out.push([tit!, tipo, r1(x), r1(y), w, RH, 30, r1(porta), tipo === "d" ? ["AD"] : [], 1, 0]);
    if (tipo === "n") nic = [x, w];
    if (tipo === "d") posti.AD = [r1(x + w / 2), r1(y + 8.0), r1(x + w / 2 - 1.5), r1(y + 6.1), 3.0, 1];
    if (tipo === "v") codaTavolo = [r1(x + w / 2 - 2.0), r1(y + 6.4), 4.0, 2.2];
    if (tipo === "z") caffe = [x + 2.6, y + 6.5];
    x += w;
  }
  y += RH;

  // 3. la via principale
  vie.push([0, r1(y), W, VM, "m"]);
  cy.push(r1(y + VM / 2));
  const yM = y;
  y += VM;

  // 4. le file di mezzo
  for (const f of mezzo) {
    y += 0.6;
    y += fila(f, y, 20) + 0.4;
    vie.push([0, r1(y), W, VS, "v"]);
    cy.push(r1(y + VS / 2));
    y += VS;
  }

  // 5. in fondo: quartieri accanto all'ingresso, biblioteca a ovest, zona relax a est
  y += 0.4;
  const yB = y;
  const hB = fila(fondo, y, 30, true, true, 13.0);
  const lobby: Rett = [r1(cx - LW / 2), r1(yB), LW, r1(hB)];
  const inFondo = out.filter((z) => z[1] === "s" && z[3] >= yB - 0.1);
  const sx = inFondo.filter((z) => z[2] < cx).map((z) => z[2]);
  const dx = inFondo.filter((z) => z[2] > cx).map((z) => z[2] + z[4]);
  const xl = (sx.length ? Math.min(...sx) : cx - LW / 2 - 0.8) - 1.4;
  const xr = (dx.length ? Math.max(...dx) : cx + LW / 2 + 0.8) + 1.4;
  out.push(["Biblioteca", "q", 0, r1(yB), r1(xl), r1(hB), 30, 0, [], 90, 0]);
  out.push(["Zona relax", "l", r1(xr), r1(yB), r1(W - xr), r1(hB), 30, 0, [], 90, 0]);
  vie.push([r1(cx - VX / 2), r1(yM + VM), VX, r1(yB - yM - VM), "m"]);
  const H = r1(yB + hB);

  const [nx, nw] = nic;
  const distanze = Object.values(posti).map((p) => Math.hypot(p[0] - caffe[0], p[1] - caffe[1]));
  const posto = new Set(Object.keys(posti));
  return {
    w: W,
    h: H,
    r: out,
    p: posti,
    cy,
    vie,
    sp: [],
    n: [r1(nx + nw * 0.42), r1(yR + 5.4), 3.4],
    ns: [r1(nx + nw * 0.42 + 1.7), r1(yR + 7.5)],
    c: codaTavolo,
    as: [codaTavolo[0], codaTavolo[1]],
    lobby,
    angoli,
    caffe: [r1(caffe[0]), r1(caffe[1])],
    caffe_max_m: Math.round(Math.max(0, ...distanze) * METRI_PER_QUADRETTO * 10) / 10,
    mancano: squadreIn.flatMap((s) => s.membri.map((m) => m.nome)).filter((n) => !posto.has(n)),
  };
}

const cache = new Map<string, Sede>();

/**
 * La pianta più vicina alla forma dello schermo (`rapporto` = larghezza/altezza; senza, il rettangolo aureo),
 * con tutti i senior al loro posto e, se si può, il caffè entro 45 metri da ogni scrivania.
 * Lo scarto si misura in scala logaritmica: «il doppio più larga» e «il doppio più alta» sono lo stesso errore.
 */
export function costruisciSede(squadre: SquadraIn[], rapporto: number = PHI): Sede {
  const obiettivo = Number.isFinite(rapporto) && rapporto > 0 ? Math.min(Math.max(rapporto, 0.5), 4) : PHI;
  const chiave = Math.round(obiettivo * 50) + "|" + squadre.map((s) => s.titolo + ":" + s.membri.map((m) => m.nome).join(",")).join(";");
  const vista = cache.get(chiave);
  if (vista) return vista;
  let migliore: { s: Sede; scarto: number } | null = null;
  for (let W = 104; W <= 232; W += 2) {
    const s = disponiSede(squadre, W);
    if (s.mancano.length) continue;
    const scarto = Math.abs(Math.log(s.w / s.h / obiettivo)) + (s.caffe_max_m > CAFFE_MAX_METRI ? 1 : 0);
    if (!migliore || scarto < migliore.scarto) migliore = { s, scarto };
  }
  const sede = migliore ? migliore.s : disponiSede(squadre, 232);
  if (cache.size > 21) cache.clear();
  cache.set(chiave, sede);
  return sede;
}
