#!/usr/bin/env node
// 🧾 AR-561 — CHI TOCCA UN FILE PAGA SOLO QUELLO CHE SCRIVE, NON IL DEBITO DI TUTTI.
//
// Il caso vero: il server scrive dritto su main e non passa mai dal cancello, quindi STATO.md cresce
// di punti difficili che nessuno paga. Una richiesta che tocca quel file con UNA riga si prendeva
// addosso tutta la differenza. AR-755 aveva curato il tetto fermo (il livello di partenza è il peggiore
// fra inizio turno e main). Restava il metro: due TOTALI a confronto. E un totale assolve chi c'entra:
// una riga difficile scritta adesso passava se nello stesso lavoro spariva un punto vecchio.
//
// Il banco: un file con 100 punti ereditati, scritti dal server su main. Tre domande, e la terza è
// quella che il metro a totali sbagliava:
//   ① 100 ereditati + una riga pulita → passa;
//   ② 100 ereditati + una riga difficile → si ferma, e la riga accusata è QUELLA nuova;
//   ③ una riga difficile nuova + un punto vecchio sistemato → si ferma lo stesso: il saldo pari non
//      compra il verde.
// La seconda metà della scheda (potare i file che si accumulano: STATO, RITMO, la coda) NON è qui:
// è un'altra corsia, ed è dichiarata aperta.
//
// Si lancia con: node --test cervello/test/cancello-stop-solo-il-testo-aggiunto.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { firmaDelPunto, puntiNati, testiIlleggibili, testoDaMisurare } from "../cancello-stop.mjs";

const FILE = "MyCity-Vault/90-Memoria-AI/STATO.md";

/** Una voce del server: una frase da 45 parole, cioè un punto «frase lunga» per voce. */
const voceDelServer = (i) =>
  `Voce ${i} del registro: il giro del server delle diciannove ha scritto in questo punto una frase che continua a lungo senza mai fermarsi e senza dare a chi legge il tempo di respirare fra un pezzo e il successivo del ragionamento che porta avanti.`;

const RIGA_PULITA = "Il fornaio ha confermato l'ordine di dodici pagnotte per sabato.";
const RIGA_DIFFICILE =
  "Oggi ho aggiunto io questa riga, e la scrivo apposta lunghissima, perché deve contenere così tante parole una dopo l'altra che nessuno riesce a tenerle in testa tutte insieme fino al punto finale, che arriva solo dopo moltissime parole messe in fila.";

/** Lo STATO com'è su main: 100 voci del server, che nessun cancello ha mai misurato. */
const suMain = ["# Stato", "", ...Array.from({ length: 100 }, (_, i) => voceDelServer(i))].join("\n");
/** Lo STATO a inizio turno, prima che arrivassero le voci del server: 20 voci. */
const aInizioTurno = ["# Stato", "", ...Array.from({ length: 20 }, (_, i) => voceDelServer(i))].join("\n");

/** Il percorso vero: `testoDaMisurare` costruisce il testo come lo fa il cancello, poi il verdetto. */
function giudica(ora) {
  const t = testoDaMisurare(FILE, { ora: () => ora, pubblicato: () => suMain, prima: () => aInizioTurno });
  return t ? testiIlleggibili([t], null) : [];
}

test("① 100 punti ereditati + una riga pulita: PASSA, il debito del server non è di chi tocca il file", () => {
  const fuori = giudica(`${suMain}\n${RIGA_PULITA}`);
  assert.deepEqual(fuori, [], `una riga pulita non deve comprare il debito di 100 voci altrui. Uscito: ${JSON.stringify(fuori).slice(0, 400)}`);
});

test("② 100 punti ereditati + una riga difficile: SI FERMA, e l'esempio accusato è la riga nuova", () => {
  const fuori = giudica(`${suMain}\n${RIGA_DIFFICILE}`);
  assert.equal(fuori.length, 1, "la riga difficile è scritta adesso: va detta");
  assert.equal(fuori[0].nuovi, 1, "uno, non centouno");
  assert.ok(fuori[0].prima >= 100, `i punti ereditati vanno contati come ereditati (${fuori[0].prima})`);
  assert.match(String(fuori[0].primi[0]?.frase), /^Oggi ho aggiunto io/, "l'esempio sotto l'accusa è la frase nuova, non una voce del server");
});

test("③ una riga difficile nuova + un punto vecchio sistemato: SI FERMA lo stesso, il saldo pari non compra il verde", () => {
  // Il caso che il metro a totali assolveva: la voce 7 del server viene accorciata (un punto in meno)
  // e intanto si aggiunge una riga difficile (un punto in più). Totale uguale, debito nuovo vero.
  const ora = `${suMain.replace(voceDelServer(7), "Voce 7 del registro: sistemata.")}\n${RIGA_DIFFICILE}`;
  const fuori = giudica(ora);
  assert.equal(fuori.length, 1, "la riga difficile resta di chi l'ha scritta anche se altrove il file è migliorato");
  assert.equal(fuori[0].nuovi, 1);
});

test("④ le voci ereditate spostate di posto, più una riga pulita: PASSA, la riga non fa la firma", () => {
  const voci = Array.from({ length: 100 }, (_, i) => voceDelServer(i)).reverse();
  const fuori = giudica(["# Stato", "", RIGA_PULITA, ...voci].join("\n"));
  assert.deepEqual(fuori, [], "spostare un testo non è scriverlo");
});

test("un file NUOVO entra da zero: ogni suo punto è nato adesso", () => {
  const t = testoDaMisurare("consegne/tech/nota-nuova.md", { ora: () => RIGA_DIFFICILE, pubblicato: () => null, prima: () => null });
  const fuori = testiIlleggibili([t], null);
  assert.equal(fuori.length, 1);
  assert.equal(fuori[0].prima, 0);
});

test("la firma ignora le cifre di chi conta («25 minuti» e «26 minuti» sono lo stesso riassunto che manca)", () => {
  assert.equal(firmaDelPunto({ tipo: "manca-riassunto", trovato: "25 minuti di lettura" }), firmaDelPunto({ tipo: "manca-riassunto", trovato: "26 minuti di lettura" }));
  assert.notEqual(firmaDelPunto({ tipo: "frase-lunga", frase: "a" }), firmaDelPunto({ tipo: "frase-lunga", frase: "b" }));
});

test("puntiNati: il riferimento è il PEGGIORE delle basi, firma per firma", () => {
  const p = (frase) => ({ tipo: "frase-lunga", frase });
  const { nati, ereditati } = puntiNati([p("x"), p("x"), p("y"), p("z")], [p("x")], [p("x"), p("x"), p("y")]);
  assert.deepEqual(nati.map((n) => n.frase), ["z"], "due x e una y c'erano già su main: solo z è nata adesso");
  assert.equal(ereditati, 3);
});
