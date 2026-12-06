/**
 * La pianta dell'ufficio: ogni senior ha una scrivania, e nessun omino passa attraverso un muro, una
 * scrivania o la stanza di un altro. Esegui:  node --test pannello/src/lib/ufficio-pianta.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { costruisciPianta, percorso, lunghezza, puntoLungo, PHI, type Pianta, type Punto } from "./ufficio/pianta.ts";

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

function controlla(strada: Punto[], ammesse: Set<string>, nome: string) {
  for (let i = 1; i < strada.length; i++) {
    const dritto = Math.abs(strada[i].x - strada[i - 1].x) < 1e-6 || Math.abs(strada[i].y - strada[i - 1].y) < 1e-6;
    assert.ok(dritto, `${nome}: tratto in diagonale`);
  }
  const L = lunghezza(strada);
  for (let d = 0; d <= L; d += 0.1) {
    const pt = puntoLungo(strada, d);
    const o = ostacolo(pt, p, ammesse);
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
