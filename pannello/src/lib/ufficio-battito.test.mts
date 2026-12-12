/**
 * IL BATTITO DELLA SQUADRA e LA MACCHINA DEL TEMPO devono dire solo quello che le fonti dicono.
 *
 * Esegui:  node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-battito.test.mts
 *
 * Dato → atteso. Se si rompe (un giorno contato nel giorno sbagliato per il fuso, un quaderno che non è di un senior
 * che accende qualcuno, una data nel futuro che accende oggi, un ufficio «com'era» con chi non c'era ancora),
 * la prova diventa rossa.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcolaBattito, giornoPiacenza, lavoriPerBattito, statiAlGiorno, TETTO_LAVORI_BATTITO, ultimiGiorni } from "./ufficio/battito.ts";
import { leggiSala } from "./ufficio/stato.ts";

// Le date del vault sono ora di Piacenza: d'inverno UTC+1.
const aIso = (s: string) => s.replace(" ", "T") + ":00+01:00";
const adesso = Date.parse("2026-12-09T21:00:00Z"); // 22:00 a Piacenza
const roster = ["seo", "tech", "finanza"];

test("i giorni sono quelli di Piacenza, dal più vecchio a oggi", () => {
  const g = ultimiGiorni(adesso, 3);
  assert.deepEqual(g, ["2026-12-07", "2026-12-08", "2026-12-09"]);
  // Alle 23:30 UTC del 9/12 a Piacenza è già il 10.
  assert.equal(giornoPiacenza(Date.parse("2026-12-09T23:30:00Z")), "2026-12-10");
});

test("senza nessuna fonte il battito è null: «da collegare», non un grafico vuoto che sembra vero", () => {
  assert.equal(calcolaBattito({ roster, sala: null, quaderni: null, lavori: null, aIso, adesso }), null);
  const vuoto = calcolaBattito({ roster, sala: [], quaderni: null, lavori: null, aIso, adesso });
  assert.ok(vuoto);
  assert.equal(vuoto.totale.reduce((a, b) => a + b, 0), 0);
  assert.equal(vuoto.giorni.length, 60);
  // Una fonte non letta resta «non letta» (null), non diventa «zero tracce»: la pagina lo dice in parole.
  assert.deepEqual(vuoto.fonti, { sala: 0, quaderni: null, lavori: null });
});

test("registro, quaderni e coda si sommano nel giorno giusto e sul senior giusto", () => {
  const sala = leggiSala(
    "<!-- La squadra scrive qui sotto -->\n" +
      "- 2026-12-09 00:30 · @seo · FACCIO · parole chiave\n" + // mezzanotte e mezza a Piacenza: è il 9, non l'8
      "- 2026-12-08 18:00 · @tech · FATTO · fix\n" +
      "- 2026-12-08 19:00 · Nicola · SERVE · domanda\n", // Nicola non è un senior: non accende nessuno
  );
  const b = calcolaBattito({
    roster,
    sala,
    quaderni: [
      { reparto: "seo", esiti_giorni: { "2026-12-09": 2, "2026-09-01": 5 } }, // settembre è fuori dai 60 giorni
      { reparto: "reparto-che-non-esiste", esiti_giorni: { "2026-12-09": 9 } },
      { reparto: "ad", esiti_giorni: { "2026-12-08": 1 } },
    ],
    lavori: [
      { created_at: "2026-12-09T10:00:00Z", updated_at: "2026-12-09T10:20:00Z", stato: "fatto", tipo: "analisi", esperto: "finanza" },
      { created_at: "2026-12-09T10:00:00Z", updated_at: "2026-12-09T10:20:00Z", stato: "in_attesa", tipo: "analisi", esperto: "finanza" },
      { created_at: "2026-12-09T10:00:00Z", updated_at: "2026-12-11T10:20:00Z", stato: "fatto", tipo: "analisi", esperto: "tech" }, // nel futuro
      // nel futuro di un'ora e mezza ma nello stesso giorno di Piacenza (le 23:30): la guardia sul futuro la tiene fuori
      { created_at: "2026-12-09T22:00:00Z", updated_at: "2026-12-09T22:30:00Z", stato: "fatto", tipo: "analisi", esperto: "tech" },
    ],
    aIso,
    adesso,
  })!;
  const i9 = b.giorni.indexOf("2026-12-09");
  const i8 = b.giorni.indexOf("2026-12-08");
  assert.equal(b.perChi.seo[i9], 3, "seo: una riga nel registro + due esiti nel quaderno");
  assert.equal(b.perChi.tech[i8], 1);
  assert.equal(b.perChi.finanza[i9], 1, "solo il lavoro finito conta, non quello in coda");
  assert.equal(b.perChi.AD[i8], 1, "il quaderno del direttore conta per l'AD");
  assert.equal(b.perChi["reparto-che-non-esiste"], undefined);
  assert.equal(b.perChi.nicola, undefined);
  assert.equal(b.totale[i9], 4);
  assert.equal(b.totale[i8], 2);
  assert.deepEqual(b.fonti, { sala: 2, quaderni: 3, lavori: 1 });
});

test("la macchina del tempo: chi ha lavorato quel giorno, chi era sveglio, chi dormiva, chi non c'era ancora", () => {
  // 12 giorni: seo lavora il giorno 2, tech il giorno 9, finanza mai.
  const h = (giorno: number) => Array.from({ length: 12 }, (_, i) => (i === giorno ? 1 : 0));
  const perChi = { seo: h(2), tech: h(9) };
  const nomi = ["seo", "tech", "finanza"];
  assert.deepEqual(statiAlGiorno(perChi, nomi, 2), { seo: "C", tech: "M", finanza: "M" }, "tech quel giorno non c'era ancora");
  assert.deepEqual(statiAlGiorno(perChi, nomi, 9), { seo: "S", tech: "C", finanza: "M" }, "7 giorni dopo seo è ancora sveglio");
  assert.deepEqual(statiAlGiorno(perChi, nomi, 10), { seo: "D", tech: "S", finanza: "M" }, "8 giorni dopo seo dorme");
});

test("una fonte non letta resta null anche quando le altre ci sono", () => {
  const b = calcolaBattito({ roster, sala: null, quaderni: [{ reparto: "seo", esiti_giorni: {} }], lavori: null, aIso, adesso })!;
  assert.deepEqual(b.fonti, { sala: null, quaderni: 0, lavori: null }, "il registro non letto non è «zero tracce»");
  // un chiusura-loop.json di prima del 9/12, senza esiti per giorno: i quaderni sono non letti, non vuoti
  assert.equal(calcolaBattito({ roster, sala: null, quaderni: [{ reparto: "seo" }, { reparto: "tech" }], lavori: null, aIso, adesso }), null);
  const conSala = calcolaBattito({ roster, sala: [], quaderni: [{ reparto: "seo" }], lavori: null, aIso, adesso })!;
  assert.equal(conSala.fonti.quaderni, null);
});

// Il collaudo del 9/12: il battito riceveva le ultime 34 righe della coda e le contava come 60 giorni.
test("i lavori del battito sono quelli dei 60 giorni; una lettura tagliata o fallita vale «non letti»", async () => {
  const chieste: { dal: string; limite: number }[] = [];
  const righe = [{ created_at: "2026-11-01T10:00:00Z", updated_at: "2026-11-01T10:20:00Z", stato: "fatto", tipo: "analisi", esperto: "seo" }];
  const letti = await lavoriPerBattito(async (dal, limite) => (chieste.push({ dal, limite }), righe), adesso);
  assert.deepEqual(letti, righe);
  // chiede dal primo dei 60 giorni (11/10) con un giorno di margine per il fuso, non le ultime N righe
  assert.equal(chieste[0].dal, "2026-10-10T00:00:00.000Z");
  assert.equal(ultimiGiorni(adesso)[0], "2026-10-11");
  assert.equal(chieste[0].limite, TETTO_LAVORI_BATTITO);
  const pieno = Array.from({ length: TETTO_LAVORI_BATTITO }, () => righe[0]);
  assert.equal(await lavoriPerBattito(async () => pieno, adesso), null, "tante righe quante il tetto: la lettura è tagliata");
  assert.equal(await lavoriPerBattito(async () => null, adesso), null, "la memoria non risponde: non letti");
});

test("le chiamate scritte dalla guardia (AFFIDA-A) non sono tracce di lavoro nel battito", () => {
  const sala = leggiSala(
    "- 2026-12-09 10:00 · @AD · AFFIDA-A · @tech · Collaudo\n- 2026-12-09 10:05 · @AD · AFFIDA-A · @seo · Pagine\n- 2026-12-09 11:00 · @AD · FATTO · consegnato\n",
    "cartellino",
  );
  const b = calcolaBattito({ roster, sala, quaderni: null, lavori: null, aIso, adesso })!;
  const giorno = b.giorni.indexOf("2026-12-09");
  assert.ok(giorno >= 0);
  assert.equal(b.perChi.AD?.[giorno], 1, "conta solo la riga scritta dall'AD, non le due della guardia");
  assert.ok(!b.perChi.tech?.[giorno] && !b.perChi.seo?.[giorno], "e non le regala ai senior chiamati");
});
