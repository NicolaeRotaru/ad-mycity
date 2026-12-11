#!/usr/bin/env node
// 🚨 UN ALLARME RIPETUTO NON SI RISTAMPA: SALE DI GRADINO — AR-734 (il verso di AR-699).
//
// LA STORIA. Il sorvegliante gira come hook dopo ogni chiamata di strumento. Il contatore
// «⟲ già detto N volte» esisteva, ma N non cambiava niente: la stessa voce tornava per intero, con
// la sua domanda, a ogni chiamata. Il 15/8 una `prova-accecata` è arrivata a 524 ripetizioni in poche
// ore; l'11/12 una `riparazione-parziale` su giro.sh ha passato le 300 in una sessione sola. E i posti
// per i rossi sono quattro: se li occupano quattro allarmi vecchi, quello appena nato sparisce in
// «…e altre 1».
//
// COSA PROVA, eseguendo la busta vera sui registri che l'hook costruisce davvero:
//   ① lo stesso registro con la voce vista N volte produce una busta DIVERSA da quella vista una volta,
//      e la differenza è l'escalation (gradino sopra, riga sola, comando nominato), non il numero;
//   ② il percorso vero dell'hook (aggiornaViste a ogni scatto) cambia forma esattamente alla soglia;
//   ③ una media ignorata sale a grave;
//   ④ il caso scomodo: cinque allarmi vecchi non nascondono più quello nuovo;
//   ⑤ il riassunto è UNA riga anche con dieci voci ripetute.
//
// Uso: node cervello/test/allarme-ripetuto-sale.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COMANDO_PER_RISOLVERE,
  INSISTENZA,
  RIASSUNTO_DA,
  aggiornaViste,
  bustaPerIlModello,
  chiaveVoce,
  separaRipetute,
} from "../sorvegliante.mjs";

const ROSSA = {
  classe: "prova-accecata",
  gravita: "grave",
  file: "cervello/atti-veri.mjs",
  cosa: "la mutazione di AR-671 non trova più il suo pezzo in questo file",
  domanda: "ho spostato quel pezzo o l'ho rimosso?",
};
const MEDIA = {
  classe: "riparazione-parziale",
  gravita: "media",
  file: "cervello/giro.sh",
  riga: 53,
  cosa: "qui ho appena curato «esito-in-una-pipe», e nello stesso file ne restano 36",
};

const vista = (v, n, scatto = 1) => ({ [chiaveVoce(v)]: { n, scatto, gravita: v.gravita, file: v.file, cosa: v.cosa } });
const contesto = (busta) => JSON.parse(busta).hookSpecificOutput.additionalContext;

test("la soglia esiste ed è oltre il punto in cui il cancello dello Stop può già fermare", () => {
  assert.ok(Number.isInteger(RIASSUNTO_DA) && RIASSUNTO_DA > INSISTENZA, `RIASSUNTO_DA=${RIASSUNTO_DA}, INSISTENZA=${INSISTENZA}`);
});

test("① vista una volta: per intero; vista N volte: una riga che SALE di gradino e nomina il comando", () => {
  const una = contesto(bustaPerIlModello([ROSSA], 1, vista(ROSSA, 1)));
  const tante = contesto(bustaPerIlModello([ROSSA], 1, vista(ROSSA, 524)));
  assert.notEqual(una, tante);

  // La prima volta: la voce intera, con la sua domanda, e nessun riassunto.
  assert.ok(una.includes(`❌ ${ROSSA.classe} · ${ROSSA.file} → ${ROSSA.cosa}`), una);
  assert.ok(una.includes(ROSSA.domanda), "la prima volta la domanda arriva");
  assert.ok(!una.includes("🚨"), "la prima volta non c'è niente da far salire");

  // La 524ª: niente ristampa per intero, niente domanda, UNA riga col gradino sopra e il comando.
  assert.ok(!tante.includes(ROSSA.cosa), "il testo intero non si ristampa più");
  assert.ok(!tante.includes(ROSSA.domanda), "nemmeno la domanda");
  assert.ok(!/già detto \d+ volte/.test(tante), "il contatore non è più la risposta: lo è il gradino");
  const allarmi = tante.split("\n").filter((r) => r.startsWith("🚨"));
  assert.equal(allarmi.length, 1, tante);
  assert.ok(allarmi[0].includes("524 volte, da grave a insistente"), allarmi[0]);
  assert.ok(allarmi[0].includes(COMANDO_PER_RISOLVERE), "nomina il comando che le risolve");

  // La differenza è l'escalation, non il testo: la voce ha cambiato gravità.
  const { fresche, ripetute } = separaRipetute([ROSSA], vista(ROSSA, 524));
  assert.equal(fresche.length, 0);
  assert.equal(ripetute[0].gravita, "insistente");
  assert.equal(ripetute[0].gravita_prima, "grave");
  assert.equal(separaRipetute([ROSSA], vista(ROSSA, 1)).ripetute.length, 0);
});

test("② sul percorso vero dell'hook la forma cambia esattamente alla soglia, non prima", () => {
  // Rigioca quello che fa `scatto()`: a ogni chiamata il registro si aggiorna, poi si fa la busta.
  let viste = {};
  const forme = [];
  for (let i = 1; i <= RIASSUNTO_DA + 3; i++) {
    viste = aggiornaViste(viste, [ROSSA], i);
    forme.push(contesto(bustaPerIlModello([ROSSA], 1, viste)));
  }
  for (let i = 0; i < RIASSUNTO_DA - 1; i++) {
    assert.ok(forme[i].includes(ROSSA.cosa), `alla vista ${i + 1} la voce è ancora per intero`);
    assert.ok(!forme[i].includes("🚨"), `alla vista ${i + 1} non è ancora salita`);
  }
  assert.ok(forme[RIASSUNTO_DA - 2].includes(`già detto ${RIASSUNTO_DA - 1} volte`), "fino alla soglia il contatore resta");
  for (let i = RIASSUNTO_DA - 1; i < forme.length; i++) {
    assert.ok(!forme[i].includes(ROSSA.cosa), `alla vista ${i + 1} non si ristampa più`);
    assert.ok(forme[i].split("\n").some((r) => r.startsWith("🚨")), `alla vista ${i + 1} è salita`);
  }
});

test("③ una media ignorata sale a grave", () => {
  const una = contesto(bustaPerIlModello([MEDIA], 1, vista(MEDIA, 1)));
  const tante = contesto(bustaPerIlModello([MEDIA], 1, vista(MEDIA, 346)));
  assert.ok(una.includes(`⚠️  ${MEDIA.classe}`), "la prima volta è una media");
  assert.ok(!tante.includes("⚠️ "), "la 346ª non è più una media");
  const riga = tante.split("\n").find((r) => r.startsWith("❌"));
  assert.ok(riga, tante);
  assert.ok(riga.includes("346 volte, da media a grave"), riga);
  assert.ok(riga.includes(COMANDO_PER_RISOLVERE));
});

test("④ il caso scomodo: cinque allarmi vecchi non nascondono più quello appena nato", () => {
  const vecchie = [1, 2, 3, 4, 5].map((k) => ({ ...ROSSA, file: `cervello/vecchio-${k}.mjs` }));
  const nuova = { ...ROSSA, file: "cervello/appena-toccato.mjs", cosa: "la difesa di AR-900 non trova più il suo pezzo", domanda: "l'ho tolta io?" };
  let viste = {};
  for (const v of vecchie) Object.assign(viste, vista(v, 300, 9));
  Object.assign(viste, vista(nuova, 1, 9));
  // La nuova arriva per ULTIMA, come capita davvero: i file vecchi sono in cima al diff.
  const ctx = contesto(bustaPerIlModello([...vecchie, nuova], 6, viste));
  assert.ok(ctx.includes(`❌ ${nuova.classe} · ${nuova.file} → ${nuova.cosa}`), `la voce nuova deve arrivare per intero:\n${ctx}`);
  assert.ok(ctx.includes(nuova.domanda));
  assert.ok(!ctx.includes("…e altre"), "nessuna voce fresca è stata tagliata");
  assert.ok(ctx.split("\n").some((r) => r.startsWith("🚨") && r.includes("5 allarmi ripetuti")), ctx);
});

test("⑤ dieci voci ripetute fanno UNA riga, che dice quante ne restano fuori", () => {
  const dieci = Array.from({ length: 10 }, (_, k) => ({ ...ROSSA, file: `cervello/f${k}.mjs` }));
  const viste = Object.assign({}, ...dieci.map((v, k) => vista(v, 10 + k)));
  const ctx = contesto(bustaPerIlModello(dieci, 10, viste));
  const righe = ctx.split("\n");
  assert.equal(righe.length, 2, `intestazione + una riga sola:\n${ctx}`);
  assert.ok(righe[1].startsWith("🚨 10 allarmi ripetuti"), righe[1]);
  assert.ok(righe[1].includes("e altre 7"), righe[1]);
  // Le più ripetute in testa: la riga sola mostra l'inizio dell'elenco, e l'inizio deve essere il peggio.
  assert.ok(righe[1].indexOf("cervello/f9.mjs (19 volte") < righe[1].indexOf("cervello/f8.mjs (18 volte"), righe[1]);
});

test("le informative non salgono mai: un raggio non si risolve", () => {
  const raggio = { classe: "raggio", gravita: "informativa", file: "cervello/x.mjs", cosa: "3 dipendenti", diretti: 3 };
  const { fresche, ripetute } = separaRipetute([raggio], vista(raggio, 1000));
  assert.equal(ripetute.length, 0);
  assert.equal(fresche.length, 1);
});
