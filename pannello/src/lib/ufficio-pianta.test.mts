/**
 * La pianta dell'ufficio: ogni senior ha una scrivania, e nessun omino passa attraverso un muro, una
 * scrivania o la stanza di un altro. Esegui:  node --test pannello/src/lib/ufficio-pianta.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { disegnaVivo } from "../components/ufficio/disegno/disegna.ts";
import { chiStaQui, costruisciPianta, percorso, lunghezza, puntoLungo, PHI, type Pianta, type Punto } from "./ufficio/pianta.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const squadra = JSON.parse(readFileSync(join(QUI, "ufficio", "squadra.json"), "utf8"));
const p = costruisciPianta(squadra.stanze);

test("ogni senior della squadra ha la sua scrivania, e c'è quella dell'AD", () => {
  const nomi = squadra.stanze.flatMap((s: { membri: { nome: string }[] }) => s.membri.map((m) => m.nome));
  for (const n of [...nomi, "AD"]) assert.ok(p.posti[n], `manca la scrivania di ${n}`);
  assert.equal(Object.keys(p.posti).length, nomi.length + 1);
});

test("le stanze non si sovrappongono e stanno dentro la pianta", () => {
  for (const a of p.stanze) {
    assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= p.w && a.y + a.h <= p.h, `${a.titolo} esce dalla pianta`);
    for (const b of p.stanze) {
      if (a === b) continue;
      const staccate = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
      assert.ok(staccate, `${a.titolo} e ${b.titolo} si sovrappongono`);
    }
  }
});

test("la pianta è vicina al rettangolo aureo", () => {
  assert.ok(Math.abs(p.w / p.h - PHI) < 0.25, `rapporto ${(p.w / p.h).toFixed(2)}`);
});

/** Un punto dove un omino non può stare: dentro un muro (fuori dalla porta) o dentro una scrivania. */
function ostacolo(pt: Punto, pianta: Pianta, stanzeAmmesse: Set<string>): string | null {
  for (const st of pianta.stanze) {
    const dentroEsterno = pt.x > st.x + 0.05 && pt.x < st.x + st.w - 0.05 && pt.y > st.y + 0.05 && pt.y < st.y + st.h - 0.05;
    if (!dentroEsterno) continue;
    const dentroInterno = pt.x > st.x + 1 && pt.x < st.x + st.w - 1 && pt.y > st.y + 1 && pt.y < st.y + st.h - 1;
    const nellaPorta = Math.abs(pt.x - st.portaX) <= 1 && pt.y >= st.y + st.h - 1;
    if (!dentroInterno && !nellaPorta) return `muro di ${st.titolo}`;
    if (!stanzeAmmesse.has(st.id)) return `dentro la stanza ${st.titolo}`;
  }
  for (const posto of [...Object.values(pianta.posti), pianta.nicola]) {
    const d = posto.scrivania;
    if (pt.x > d.x && pt.x < d.x + d.w && pt.y > d.y && pt.y < d.y + d.h) return `scrivania di ${posto.nome}`;
  }
  return null;
}

function controlla(strada: Punto[], ammesse: Set<string>, nome: string, pianta: Pianta = p) {
  for (let i = 1; i < strada.length; i++) {
    const dritto = Math.abs(strada[i].x - strada[i - 1].x) < 1e-6 || Math.abs(strada[i].y - strada[i - 1].y) < 1e-6;
    assert.ok(dritto, `${nome}: tratto in diagonale`);
  }
  const L = lunghezza(strada);
  for (let d = 0; d <= L; d += 0.1) {
    const pt = puntoLungo(strada, d);
    const o = ostacolo(pt, pianta, ammesse);
    assert.equal(o, null, `${nome}: a ${d.toFixed(1)} quadretti passa nel ${o}`);
  }
}

test("da ogni scrivania si arriva alla porta di Nicola, all'archivio e da un collega senza attraversare niente", () => {
  const nomi = Object.keys(p.posti);
  const stN = p.stanze.find((s) => s.tipo === "nicola")!;
  const stA = p.stanze.find((s) => s.tipo === "archivio")!;
  for (const [i, n] of nomi.entries()) {
    const da = p.posti[n];
    controlla(percorso(p, da, p.attesaNicola[i % p.attesaNicola.length]), new Set([da.stanza]), `${n} → Nicola`);
    controlla(percorso(p, da, p.archivio), new Set([da.stanza, stA.id]), `${n} → archivio`);
    const collega = p.posti[nomi[(i * 7 + 3) % nomi.length]];
    controlla(percorso(p, da, collega), new Set([da.stanza, collega.stanza]), `${n} → ${collega.nome}`);
  }
  assert.ok(stN);
});

test("ognuno ha una scrivania sua: due senior non siedono mai nello stesso posto", () => {
  const visti = new Map<string, string>();
  for (const [nome, posto] of Object.entries(p.posti)) {
    const k = `${posto.scrivania.x},${posto.scrivania.y}`;
    assert.ok(!visti.has(k), `${nome} e ${visti.get(k)} hanno la stessa scrivania`);
    visti.set(k, nome);
  }
});

test("la fila alla porta di Nicola sta nel corridoio, dentro la pianta, per tutti i 34 posti", () => {
  assert.equal(p.attesaNicola.length, 34);
  for (const q of p.attesaNicola) {
    assert.ok(q.x > 0 && q.x < p.w && q.y > 0 && q.y < p.h, `posto in fila fuori dalla pianta: ${q.x},${q.y}`);
    assert.ok(!p.stanze.some((s) => q.x > s.x && q.x < s.x + s.w && q.y > s.y && q.y < s.y + s.h), `posto in fila dentro una stanza: ${q.x},${q.y}`);
  }
});

test("una stanza tiene il suo nome qualunque sia la disposizione: la scelta non salta a un'altra squadra", () => {
  const rovescia = costruisciPianta([...squadra.stanze].reverse());
  const id = (pp: Pianta, titolo: string) => pp.stanze.find((s) => s.titolo === titolo)!.id;
  for (const s of squadra.stanze) assert.equal(id(p, s.titolo), id(rovescia, s.titolo));
});

test("la pianta prende la forma dello schermo (telefono, quadrato, schermo largo) e resta percorribile", () => {
  const nomi = squadra.stanze.flatMap((s: { membri: { nome: string }[] }) => s.membri.map((m) => m.nome));
  const forme: number[] = [];
  for (const rapporto of [0.55, 1, 2.4]) {
    const q = costruisciPianta(squadra.stanze, rapporto);
    forme.push(q.w / q.h);
    // la forma è vicina a quella chiesta: al massimo un terzo più larga o più stretta
    assert.ok(Math.abs(Math.log(q.w / q.h / rapporto)) < Math.log(1.34), `chiesto ${rapporto}, venuto ${(q.w / q.h).toFixed(2)}`);
    for (const n of [...nomi, "AD"]) assert.ok(q.posti[n], `${rapporto}: manca la scrivania di ${n}`);
    for (const a of q.stanze) {
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= q.w && a.y + a.h <= q.h, `${rapporto}: ${a.titolo} esce dalla pianta`);
      for (const b of q.stanze) {
        if (a === b) continue;
        assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${rapporto}: ${a.titolo} e ${b.titolo} si sovrappongono`);
      }
    }
    const stA = q.stanze.find((s) => s.tipo === "archivio")!;
    for (const [i, n] of Object.keys(q.posti).entries()) {
      if (i % 5) continue; // uno ogni cinque: le strade sono le stesse regole della pianta di sempre
      const da = q.posti[n];
      controlla(percorso(q, da, q.attesaNicola[i % q.attesaNicola.length]), new Set([da.stanza]), `${rapporto} ${n} → Nicola`, q);
      controlla(percorso(q, da, q.archivio), new Set([da.stanza, stA.id]), `${rapporto} ${n} → archivio`, q);
    }
  }
  assert.ok(forme[0] < 1 && forme[2] > 1.8, `telefono ${forme[0].toFixed(2)}, schermo largo ${forme[2].toFixed(2)}`);
  // un rapporto senza senso non rompe la pianta: torna alla forma aurea
  assert.equal(costruisciPianta(squadra.stanze, Number.NaN).w, costruisciPianta(squadra.stanze).w);
  assert.equal(costruisciPianta(squadra.stanze, -3).w, p.w);
});

test("un tocco vicino a una sedia vuota apre chi siede lì, non il collega accanto (secondo collaudo, 7/12/2026)", () => {
  // La pianta di un telefono stretto: circa 4 px per quadretto, quindi 14 px di raggio = 3,5 quadretti.
  const pianta = costruisciPianta(squadra.stanze, 0.55);
  const raggio = 14 / 4;
  const alzo = 0.7 * 1.25;
  const posti = Object.values(pianta.posti);
  // Metà dei senior è presente (un poco spostata, come chi si alza), l'altra metà non è mai venuta.
  const presenti = new Map<string, Punto>();
  posti.forEach((x, i) => {
    if (i % 2 === 0) presenti.set(x.nome, { x: x.seduto.x + 0.2, y: x.seduto.y });
  });
  const dove = (nome: string) => presenti.get(nome) ?? pianta.posti[nome].seduto;
  let sbagli = 0;
  for (const x of posti) {
    const q = dove(x.nome);
    const vicino = Math.min(...posti.filter((y) => y.nome !== x.nome).map((y) => Math.hypot(dove(y.nome).x - q.x, dove(y.nome).y - q.y)));
    // Otto direzioni, a poco meno di metà strada dal vicino più vicino (e mai oltre il raggio).
    const passo = Math.min(0.45 * vicino, 0.95 * raggio);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      if (chiStaQui(q.x + passo * Math.cos(a), q.y - alzo + passo * Math.sin(a), pianta.posti, presenti, raggio, alzo) !== x.nome) sbagli++;
    }
  }
  assert.equal(sbagli, 0, `${sbagli} tocchi su ${posti.length * 8} hanno aperto un altro senior`);
  // Lontano da tutti, nessuno.
  assert.equal(chiStaQui(-50, -50, pianta.posti, presenti, raggio, alzo), null);
  // Su uno schermo grande il raggio è piccolo: un tocco sull'angolo della scrivania, lontano dalla persona,
  // apre comunque chi siede lì (terzo collaudo, 8/12/2026: senza questo, togliere la scrivania non rompeva niente).
  let angoli = 0;
  for (const x of posti) {
    const s = x.scrivania;
    if (chiStaQui(s.x + 0.05, s.y + 0.05, pianta.posti, new Map(), 0.5, alzo) === x.nome) angoli++;
  }
  assert.equal(angoli, posti.length, `${posti.length - angoli} scrivanie toccate sull'angolo non aprono chi ci siede`);
});

test("lo strato vivo non si ferma se la sede è appena arrivata e i nomi non sono ancora scritti", () => {
  // I nomi li scrive lo strato fermo. Con dati nuovi, lo strato vivo può disegnare prima: senza elenco dei
  // nomi deve andare avanti lo stesso, con la persona scelta, invece di fermare la pianta.
  const finto: Record<string, unknown> = { canvas: { width: 390, height: 521 } };
  const g = new Proxy(finto, {
    get: (t, k: string) => (k in t ? t[k] : k === "measureText" ? () => ({ width: 40 }) : /^create.*Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => {}),
    set: (t, k: string, v) => ((t[k] = v), true),
  });
  const sede: Record<string, unknown> = { w: 60, h: 40, p: {}, r: [] };
  assert.doesNotThrow(() => disegnaVivo(g, sede, { sel: "seo", colleghi: [], walkers: [], via: {}, posto: {}, extra: {} }, { k: 13, ox: 0, oy: 0 }, 1, 0));
  assert.deepEqual(sede._cartellini, []);
  assert.equal(sede._scelto, null);
});

test("scegliendo un senior, la pianta disegna un filo fermo verso ogni collega a cui ha chiesto lavoro, e verso nessun altro", () => {
  // Nicola, 11/12/2026: «vorrei che quelle linee collegano i senior che quel senior ha chiesto di lavorare». I colleghi
  // arrivano dai fili veri (stato.ts); qui si prova il disegno: un filo e un anello su ognuno, il suo nome scritto,
  // niente su chi non è stato chiamato. E fermo: un filo che scorre sembrava lavoro in corso, e questo è lavoro già chiesto.
  const chiamate: { k: string; a: number[] }[] = [];
  const finto: Record<string, unknown> = { canvas: { width: 1200, height: 800 } };
  const g = new Proxy(finto, {
    get: (t, k: string) =>
      k in t
        ? t[k]
        : k === "measureText"
          ? () => ({ width: 40 })
          : /^create.*Gradient$/.test(k)
            ? () => ({ addColorStop() {} })
            : (...a: number[]) => {
                chiamate.push({ k, a });
              },
    set: (t, k: string, v) => ((t[k] = v), true),
  });
  const posti: Record<string, [number, number]> = { dpo: [10, 30], security: [50, 30], "legale-privacy": [30, 6], "ai-act": [50, 6] };
  const sede: Record<string, unknown> = { w: 60, h: 40, p: posti, r: [] };
  const o = { sel: "dpo", colleghi: ["security", "legale-privacy"], walkers: [], via: {}, posto: {}, extra: {} };
  // Al secondo 5 un filo animato avrebbe già spostato i trattini (lineDashOffset diverso da zero).
  disegnaVivo(g, sede, o, { k: 13, ox: 0, oy: 0 }, 1, 5);
  const vicino = (x: number, y: number, [px, py]: [number, number], r = 2.5) => Math.hypot(x - px, y - py) < r;
  const tocca = (c: { k: string; a: number[] }, posto: [number, number]) => {
    for (let i = 0; i + 1 < c.a.length; i++) if (typeof c.a[i] === "number" && typeof c.a[i + 1] === "number" && vicino(c.a[i], c.a[i + 1], posto)) return true;
    return false;
  };
  const cartellini = JSON.stringify(sede._cartellini ?? []);
  for (const nome of ["security", "legale-privacy"]) {
    // Il filo parte dal senior scelto e finisce sul collega: una curva che arriva lì, non un segno qualunque.
    const filo = chiamate.filter((c) => c.k === "quadraticCurveTo" && vicino(c.a[2], c.a[3], posti[nome], 1));
    assert.equal(filo.length, 1, `manca il filo verso ${nome}`);
    assert.ok(chiamate.some((c) => c.k === "arc" && vicino(c.a[0], c.a[1], posti[nome], 1)), `manca l'anello su ${nome}`);
    assert.ok(cartellini.includes(`"${nome}"`), `manca il nome di ${nome} sulla pianta`);
  }
  const suAiAct = chiamate.filter((c) => c.k !== "fillRect" && tocca(c, posti["ai-act"]));
  assert.equal(suAiAct.length, 0, `la pianta disegna su ai-act, che non è stato chiamato: ${suAiAct.map((c) => c.k).join(", ")}`);
  assert.ok(!cartellini.includes('"ai-act"'), "la pianta scrive il nome di chi non è stato chiamato");
  assert.ok(!finto.lineDashOffset, `il filo scorre (lineDashOffset ${String(finto.lineDashOffset)}): deve stare fermo`);
  assert.ok(chiamate.some((c) => c.k === "arc" && vicino(c.a[0], c.a[1], posti.dpo, 1)), "manca l'anello attorno al senior scelto");
});

test("senza colleghi chiamati, la pianta non disegna nessun filo", () => {
  const chiamate: string[] = [];
  const finto: Record<string, unknown> = { canvas: { width: 1200, height: 800 } };
  const g = new Proxy(finto, {
    get: (t, k: string) =>
      k in t ? t[k] : k === "measureText" ? () => ({ width: 40 }) : /^create.*Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => void chiamate.push(k),
    set: (t, k: string, v) => ((t[k] = v), true),
  });
  const sede: Record<string, unknown> = { w: 60, h: 40, p: { dpo: [10, 30], security: [50, 30] }, r: [] };
  disegnaVivo(g, sede, { sel: "dpo", colleghi: [], walkers: [], via: {}, posto: {}, extra: {} }, { k: 13, ox: 0, oy: 0 }, 1, 5);
  assert.ok(!chiamate.includes("quadraticCurveTo"), "un filo disegnato senza nessun collega chiamato");
});
