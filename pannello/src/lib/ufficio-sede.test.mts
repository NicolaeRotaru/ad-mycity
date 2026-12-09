import { test } from "node:test";
import assert from "node:assert/strict";
import squadra from "./ufficio/squadra.json" with { type: "json" };
import { costruisciSede, disponiSede, CAFFE_MAX_METRI, PHI, type Sede, type SquadraIn } from "./ufficio/sede.ts";

const vere: SquadraIn[] = (squadra as { stanze: SquadraIn[] }).stanze;
const totaleVero = vere.reduce((a, s) => a + s.membri.length, 0);

/** Una squadra più grande: le squadre vere, più nuove squadre di prova fino a `quanti` senior. */
function cresciuta(quanti: number, perSquadra = 7): SquadraIn[] {
  const out = vere.map((s) => ({ titolo: s.titolo, membri: [...s.membri] }));
  let n = totaleVero;
  for (let i = 1; n < quanti; i++) {
    const k = Math.min(perSquadra + (i % 2), quanti - n);
    out.push({ titolo: `Squadra di prova ${i}`, membri: Array.from({ length: k }, (_, j) => ({ nome: `prova-${i}-${j}` })) });
    n += k;
  }
  return out;
}

const sovrappone = (a: number[], b: number[]) =>
  a[0] < b[0] + b[2] - 0.01 && b[0] < a[0] + a[2] - 0.01 && a[1] < b[1] + b[3] - 0.01 && b[1] < a[1] + a[3] - 0.01;

/** Tutto quello che una pianta deve rispettare, qualunque sia la squadra. */
function regge(s: Sede, senior: number) {
  assert.deepEqual(s.mancano, [], "ogni senior ha un posto");
  assert.equal(Object.keys(s.p).length, senior + 1, "i senior più l'AD");
  const stanze = s.r.map((z) => [z[2], z[3], z[4], z[5]]);
  for (let i = 0; i < stanze.length; i++)
    for (let j = i + 1; j < stanze.length; j++)
      assert.ok(!sovrappone(stanze[i], stanze[j]), `«${s.r[i][0]}» e «${s.r[j][0]}» si sovrappongono`);
  for (const z of s.r) {
    assert.ok(z[2] >= -0.01 && z[3] >= -0.01 && z[2] + z[4] <= s.w + 0.01 && z[3] + z[5] <= s.h + 0.01, `«${z[0]}» esce dalla pianta`);
    for (const nm of z[8]) {
      const p = s.p[nm];
      assert.ok(p[0] > z[2] && p[0] < z[2] + z[4] && p[1] > z[3] && p[1] < z[3] + z[5], `${nm} siede fuori da «${z[0]}»`);
    }
  }
  const piazza = s.r.find((z) => z[1] === "z")!;
  assert.ok(Math.abs(piazza[2] + piazza[4] / 2 - s.w / 2) < 0.5, "la piazza sta al centro");
}

test("la squadra di oggi: tutti al posto, niente sovrapposizioni, caffè entro 45 metri", () => {
  const s = costruisciSede(vere);
  regge(s, totaleVero);
  assert.ok(s.caffe_max_m <= CAFFE_MAX_METRI, `caffè a ${s.caffe_max_m} m`);
});

test("la squadra a 201 (33 squadre, decisa da Nicola il 9/12): entrano tutti e il caffè resta entro 45 metri", () => {
  const quanti = Math.max(201, totaleVero);
  const sq = cresciuta(quanti);
  assert.ok(sq.length >= 33);
  for (const rapporto of [1.2, PHI, 1.8]) {
    const s = costruisciSede(sq, rapporto);
    regge(s, quanti);
    assert.ok(s.caffe_max_m <= CAFFE_MAX_METRI, `rapporto ${rapporto}: caffè a ${s.caffe_max_m} m`);
  }
});

test("la squadra può ancora crescere: 300 senior entrano tutti", () => {
  regge(costruisciSede(cresciuta(300)), 300);
});

test("la forma segue lo schermo: uno schermo più largo dà una pianta più larga", () => {
  const sq = cresciuta(201);
  const stretta = costruisciSede(sq, 1.0);
  const larga = costruisciSede(sq, 2.2);
  assert.ok(larga.w / larga.h > stretta.w / stretta.h);
});

test("stessa squadra, stessa pianta: le stanze non saltano da un aggiornamento all'altro", () => {
  assert.deepEqual(JSON.stringify(disponiSede(vere, 112)), JSON.stringify(disponiSede(vere, 112)));
  assert.equal(costruisciSede(vere), costruisciSede(vere), "la seconda volta arriva dalla memoria");
});
