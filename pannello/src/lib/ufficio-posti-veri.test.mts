import { test } from "node:test";
import assert from "node:assert/strict";
import squadra from "./ufficio/squadra.json" with { type: "json" };
import { postiVeri } from "./ufficio/posti-veri.ts";

// I tempi scritti a mano, non presi dal modulo: se la finestra cambia nel modulo, la prova lo vede.
const UN_ORA = 3_600_000;
const UN_GIORNO = 86_400_000;
import { datiPianta, profiliDa, LETTERA, type StanzaSquadra } from "./ufficio/dal-vivo.ts";

const ADESSO = Date.parse("2026-12-09T11:00:00Z");
const fa = (ms: number) => new Date(ADESSO - ms).toISOString();
const tutti = new Set(["AD", "analista", "finanza", "seo", "vendite", "content-social", "finanzaFutura"]);
const haPosto = (n: string) => tutti.has(n);

test("caffè: chi ha consegnato nell'ultima ora va al caffè, chi un'ora e mezza fa no", () => {
  const pv = postiVeri({
    eventi: [
      { quando: fa(0.5 * UN_ORA), chi: "seo", tipo: "consegna", verso: null },
      { quando: fa(1.5 * UN_ORA), chi: "analista", tipo: "consegna", verso: null },
    ],
    profili: {},
    haPosto,
    adesso: ADESSO,
  });
  assert.deepEqual(pv, { seo: "K" });
  // Il bordo: 59 minuti dentro, 61 fuori.
  const bordo = postiVeri({ eventi: [{ quando: fa(59 * 60_000), chi: "seo", tipo: "consegna", verso: null }, { quando: fa(61 * 60_000), chi: "analista", tipo: "consegna", verso: null }], profili: {}, haPosto, adesso: ADESSO });
  assert.deepEqual(bordo, { seo: "K" });
});

test("sala riunioni: le due parti di un passaggio vanno tutte e due, e non verso sé stessi o chi non ha posto", () => {
  const pv = postiVeri({
    eventi: [
      { quando: fa(10 * 60_000), chi: "analista", tipo: "passa", verso: "finanza" },
      { quando: fa(5 * 60_000), chi: "seo", tipo: "passa", verso: "seo" },
      { quando: fa(5 * 60_000), chi: "vendite", tipo: "chiede", verso: "nicola" },
    ],
    profili: {},
    haPosto,
    adesso: ADESSO,
  });
  assert.deepEqual(pv, { analista: "R", finanza: "R" });
});

test("l'evento più recente vince, come nel prototipo; un evento dal futuro non conta", () => {
  const pv = postiVeri({
    eventi: [
      { quando: fa(40 * 60_000), chi: "analista", tipo: "passa", verso: "finanza" },
      { quando: fa(20 * 60_000), chi: "analista", tipo: "consegna", verso: null },
      { quando: new Date(ADESSO + 10 * 60_000).toISOString(), chi: "seo", tipo: "consegna", verso: null },
    ],
    profili: {},
    haPosto,
    adesso: ADESSO,
  });
  assert.deepEqual(pv, { analista: "K", finanza: "R" });
});

test("ingresso: solo il primo esito in assoluto, nelle ultime 24 ore, e mai sopra un posto già preso", () => {
  const pv = postiVeri({
    eventi: [{ quando: fa(5 * 60_000), chi: "seo", tipo: "consegna", verso: null }],
    profili: {
      vendite: { esiti: 1, ultima: fa(3 * UN_ORA) },
      finanza: { esiti: 2, ultima: fa(3 * UN_ORA) },
      analista: { esiti: 1, ultima: fa(UN_GIORNO + 60_000) },
      seo: { esiti: 1, ultima: fa(5 * 60_000) },
      sconosciuto: { esiti: 1, ultima: fa(60_000) },
      finanzaFutura: { esiti: 1, ultima: new Date(ADESSO + UN_ORA).toISOString() },
    },
    haPosto,
    adesso: ADESSO,
  });
  assert.deepEqual(pv, { seo: "K", vendite: "I" });
});

test("cabine: senza il dato nessuno ci va; col dato ci va chi ha il messaggio pronto", () => {
  assert.deepEqual(postiVeri({ eventi: [], profili: {}, haPosto, adesso: ADESSO }), {});
  assert.deepEqual(postiVeri({ eventi: [], profili: {}, haPosto, adesso: ADESSO, cabine: null }), {});
  assert.deepEqual(postiVeri({ eventi: [], profili: {}, haPosto, adesso: ADESSO, cabine: ["vendite", "fantasma"] }), { vendite: "T" });
  // La cabina non ruba un posto già preso: chi ha appena consegnato resta al caffè.
  assert.deepEqual(
    postiVeri({ eventi: [{ quando: fa(60_000), chi: "vendite", tipo: "consegna", verso: null }], profili: {}, haPosto, adesso: ADESSO, cabine: ["vendite"] }),
    { vendite: "K" },
  );
});

test("dal vivo: gli stati diventano lettere, chi manca nella risposta è «mai», il battito non si inventa", () => {
  const profili = profiliDa((squadra as { stanze: StanzaSquadra[] }).stanze);
  const vuoti = datiPianta(null, profili);
  assert.equal(vuoti.S.AD, "M");
  assert.deepEqual(vuoti.B, []);
  assert.deepEqual(vuoti.H, {});
  assert.equal(vuoti.wk, null);

  const nome = Object.keys(profili).find((n) => n !== "AD")!;
  const dati = {
    ora: new Date(ADESSO).toISOString(),
    senior: [
      { nome: "AD", stato: "lavora" as const, ultima: { quando: fa(60_000), cosa: "x".repeat(300), fonte: "sala" as const }, esiti: 4 },
      { nome, stato: "aspetta-te" as const, ultima: null, esiti: null },
    ],
    coda: { in_attesa: 3, in_corso: 0, errore: 0, fatti_7g: null, annullati_7g: null },
    registro: { righe: 0, perChi: {}, ultima: null },
    eventi: [{ quando: fa(60_000), chi: "AD", tipo: "consegna" as const, verso: null, testo: "y".repeat(300), fonte: "sala" as const }],
    fonti: { sala: true, lavori: true, quaderni: true },
    worker: { vivo: null },
    battito: { giorni: ["2026-12-08"], totale: ["tre"] },
  };
  const d = datiPianta(dati, profili);
  assert.equal(d.S.AD, LETTERA.lavora);
  assert.equal(d.S[nome], "A");
  assert.equal(d.P.AD.c.length, 120);
  assert.equal(d.P.AD.es, 4);
  assert.equal(d.E[0][3].length, 140);
  assert.deepEqual(d.wk, { vivo: null });
  assert.deepEqual(d.B, [], "un battito storto non entra");

  const conBattito = datiPianta({ ...dati, battito: { giorni: ["2026-12-08", "2026-12-09"], totale: [2, 5], perChi: { AD: [1, 2] } } }, profili);
  assert.deepEqual(conBattito.B, [2, 5]);
  assert.deepEqual(conBattito.H, { AD: [1, 2] });
});

test("la scheda ha tutta la rubrica di chi passa il lavoro a chi, col motivo intero", () => {
  // Nicola, 11/12/2026: i fili sono stati tolti dalla pianta, e la scheda è rimasta l'unico posto dove leggere a chi
  // passa il lavoro un senior. Prima il guscio ne teneva solo 4 (la scheda ne mostrava 3, con 462 motivi tagliati).
  const stanze = (squadra as { stanze: StanzaSquadra[] }).stanze;
  const profili = profiliDa(stanze);
  let voci = 0;
  for (const s of stanze)
    for (const m of s.membri) {
      const attese = (m.rimanda || []).filter((r) => r.a).map((r) => [r.per || "", r.a]);
      assert.deepEqual(profili[m.nome].ri, attese, `la rubrica di ${m.nome} non è intera`);
      voci += attese.length;
    }
  assert.ok(voci > 700, `solo ${voci} passaggi nella squadra: il file della squadra sembra vuoto`);
});

test("un affido dell'AD non porta nessuno in sala riunioni: i fili collegano due scrivanie", () => {
  // Collaudo dell'11/12: letto come passaggio, l'AD e i senior chiamati finivano tutti in sala, e i fili collegavano
  // sedie a pochi pixel. Un passaggio vero accanto ci va ancora: la prova guarda il tipo, non tace su tutto.
  const pv = postiVeri({
    eventi: [
      { quando: fa(0.2 * UN_ORA), chi: "AD", tipo: "affida", verso: "analista" },
      { quando: fa(0.3 * UN_ORA), chi: "AD", tipo: "affida", verso: "finanza" },
      { quando: fa(0.4 * UN_ORA), chi: "seo", tipo: "passa", verso: "vendite" },
    ],
    profili: {},
    haPosto,
    adesso: ADESSO,
  });
  assert.deepEqual(pv, { seo: "R", vendite: "R" });
});
