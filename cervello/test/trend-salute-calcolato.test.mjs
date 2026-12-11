#!/usr/bin/env node
// 📉 AR-576 — il voto della salute è crollato da 45 a 4 in un giorno e la radiografia diceva trend
// «=»: quel campo lo scriveva a mano la radiografia completa dell'11/8 e nessuno lo ricalcolava. E
// la serie mischiava due scrittori, uno dei quali (auto-fix) non diceva su che scala era il voto.
//
// Si esegue il calcolo vero (`trendSalute`, `storicoETrend` di sonda-volano.mjs) sulla serie della
// scheda e sulla serie vera, e il pezzo di auto-fix che adesso dichiara la scala.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { storicoETrend, trendSalute } from "../sonda-volano.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const p = (data, voto, extra = {}) => ({ data, voto_salute: voto, voto_copertura: "radiografia", voto_misurato: true, ...extra });

test("il caso della scheda: 45 → 4 in un giorno sulla stessa scala NON è «=»", () => {
  const t = trendSalute([p("2026-08-10", 45), p("2026-08-11", 45), p("2026-08-12", 4)]);
  assert.notEqual(t.trend, "=", "il precipizio con sopra scritto «stabile»");
  assert.equal(t.trend, "↓ -41");
  assert.equal(t.delta, -41);
});

test("più punti nello stesso giorno: si confronta col giorno PRIMA, non col punto prima", () => {
  const t = trendSalute([p("2026-08-11", 45), p("2026-08-12", 4), p("2026-08-12", 4)]);
  assert.equal(t.trend, "↓ -41", "confrontare due punti dello stesso giorno darebbe un «=» finto");
});

test("due scale diverse non si confrontano", () => {
  const t = trendSalute([p("2026-08-11", 45, { voto_copertura: "17/24" }), p("2026-08-12", 4)]);
  assert.equal(t.trend, "scala cambiata");
  const ignota = trendSalute([{ data: "2026-08-11", voto_salute: 45 }, p("2026-08-12", 4)]);
  assert.equal(ignota.trend, "scala non dichiarata");
});

test("un voto riportato (non misurato) non è un'osservazione: non spegne il crollo", () => {
  const serie = [p("2026-08-11", 45), p("2026-08-12", 4), { data: "2026-08-13", voto_salute: 4, voto_riportato: true, tipo: "auto-fix" }];
  assert.equal(trendSalute(serie).trend, "↓ -41");
});

test("piccole oscillazioni restano «=», e il testo sta nella riga del Pannello", () => {
  assert.equal(trendSalute([p("2026-08-11", 45), p("2026-08-12", 44)]).trend, "=");
  for (const t of ["↓ -41", "↑ +12", "scala cambiata", "scala non dichiarata", "="]) {
    assert.ok(t.length <= 24 && !/[.:;—]/.test(t), `«${t}» il Pannello lo scarterebbe`);
  }
});

test("storicoETrend: il punto nuovo entra e il trend si calcola CON il punto nuovo", () => {
  const st = storicoETrend({ serie: [p("2026-08-11", 45)], nuovoSnap: p("2026-08-12", 4, { nota: "x", firma: "" }) });
  assert.equal(st.scriviStorico, true);
  assert.equal(st.serie.length, 2);
  assert.equal(st.trend.trend, "↓ -41", "un trend calcolato sulla serie di prima arriva sempre un giorno in ritardo");
  const fermo = storicoETrend({ serie: st.serie, nuovoSnap: st.serie[1] });
  assert.equal(fermo.scriviStorico, false, "punto identico: lo storico non si gonfia");
  assert.equal(fermo.trend.trend, "↓ -41", "ma il trend si scrive lo stesso");
});

test("sulla serie vera il trend esce con un perché, e non è un «=» dato per scontato", () => {
  const serie = JSON.parse(readFileSync(join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/storico-salute.json"), "utf8")).serie;
  const t = trendSalute(serie);
  assert.ok(typeof t.trend === "string" && t.trend.length > 0);
  assert.ok(t.motivo, "un trend senza il suo perché non si può ricontrollare");
});

test("auto-fix, l'altro scrittore dello storico: un suo voto riportato non entra nella tendenza", async () => {
  // Nessuna ricerca di parole: si esegue la funzione che decide se il voto è misurato.
  const { votoSaluteDaRegistrare } = await import("../auto-fix.mjs");
  const misurato = votoSaluteDaRegistrare({ voto_salute_architettura: 40 }, []);
  const riportato = votoSaluteDaRegistrare({}, [p("2026-08-11", 45)]);
  assert.equal(misurato.misurato, true);
  assert.equal(riportato.misurato, false);
  // Il punto che auto-fix scrive è quello che trendSalute legge: un riportato non conta.
  const serie = [p("2026-08-11", 45), p("2026-08-12", 4), { data: "2026-08-13", voto_salute: riportato.voto, voto_riportato: !riportato.misurato, voto_misurato: riportato.misurato, voto_copertura: null }];
  assert.equal(trendSalute(serie).trend, "↓ -41");
});
