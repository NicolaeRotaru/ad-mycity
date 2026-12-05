#!/usr/bin/env node
// L-2026-1205-06 — una scelta con un prezzo dice anche il tempo. Freno firmato da Nicola il 5/12/2026 sera
// («Fai partire i 6 freni»).
//
// IL CASO VERO. Il 4/12 alle 18:37 la domanda a scelta su vast.ai proponeva «Clip video vere, tetto 3 $
// (Consigliata)». Nicola l'ha firmata. Nessuna riga diceva quanto durava il lavoro. Alle 21:30 ha scritto
// «Perche ci impieghi così tanto solo per un video? Pensavo che ci impiegavi 15 minuti al massimo», e poi ha
// chiesto sei volte se era pronto, in 22 ore.
//
// La domanda e le tre opzioni qui sotto sono copiate parola per parola dalla trascrizione di quella
// sessione. Erano pulsanti, non testo: qui sono scritte come le scrive l'AD quando la stessa scelta
// arriva in chat o in una card, con le lettere davanti e la descrizione accanto.
//
// Il freno è la regola `prezzo-senza-tempo` di `si-capisce.mjs`. Questa prova diventa rossa se la regola
// sparisce, se smette di guardare ogni opzione per conto suo, se prende un'etichetta per una durata
// («le settimane 3 e 4»), o se comincia ad accusare i prezzi di listino.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { misura, scelteSenzaTempo, diceIlTempo, COPERTURA } from "../si-capisce.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");

const casi = [];
const prova = (nome, fn) => {
  try {
    fn();
    casi.push({ nome, ok: true });
  } catch (e) {
    casi.push({ nome, ok: false, err: e.message });
  }
};
const rossi = (t) => misura(t).problemi.filter((p) => p.tipo === "prezzo-senza-tempo");

// ── La domanda vera del 4/12 18:37, parola per parola ────────────────────────────────────────────

const DOMANDA =
  "Per il video dei negozi con immagini realistiche che si muovono, posso spendere su vast.ai? Su vast.ai hai 22,65 $ e nessuna scheda accesa. Il video resta lo stesso: testi, voce e chiusura con ENTRO. Cambiano le immagini: il portico con le luci che si spengono, la serranda che sale, la vetrina accesa. Sarà il primo lavoro vero del generatore. Controllo io dal pannello di vast.ai che la scheda si spenga alla fine.";
const OPZIONI = [
  {
    label: "Clip video vere, tetto 3 $ (Consigliata)",
    description:
      "Il generatore fa circa 8 scene che si muovono davvero, 3 tentativi per scena, e il giudice sceglie le migliori. Stima circa 1-2 $, non ancora misurata. È il risultato più vicino ai video che girano.",
  },
  {
    label: "Foto realistiche che si muovono piano, tetto 1 $",
    description: "Come i reel delle settimane 3 e 4: foto realistiche con uno zoom lento. Costa meno, ma le persone e le luci non si muovono davvero.",
  },
  {
    label: "Niente spesa: giro io le riprese",
    description: "Giri tu col telefono, sabato o domenica sotto un portico, e io monto il girato. Costa zero, ma serve il tuo tempo.",
  },
];

/** La scelta scritta con le lettere, come in chat. */
const aLettere = (opzioni = OPZIONI, domanda = DOMANDA) =>
  [domanda, "", ...opzioni.map((o, i) => `${"ABC"[i]}) ${o.label}. ${o.description}`)].join("\n");
/** La stessa scelta scritta come elenco puntato: la riconosce solo «(Consigliata)». */
const aPunti = (opzioni = OPZIONI) => [DOMANDA, "", ...opzioni.map((o) => `- **${o.label}**: ${o.description}`)].join("\n");

// ── Il rosso ──────────────────────────────────────────────────────────────────────────────────────

prova("la scelta vera del 4/12 è rossa: «tetto 3 $» e nessun tempo", () => {
  const r = rossi(aLettere());
  assert.ok(r.some((p) => p.trovato === "3 $"), `l'opzione consigliata deve essere accusata: ${JSON.stringify(r)}`);
  assert.ok(r.some((p) => /Clip video vere/.test(p.frase)), "il verdetto deve dire quale opzione");
});

prova("anche scritta come elenco puntato, la riconosce dal «(Consigliata)»", () => {
  assert.ok(rossi(aPunti()).length >= 1);
});

prova("«le settimane 3 e 4» è un'etichetta, non un tempo; «ENTRO» maiuscolo è il nome del sito", () => {
  assert.equal(diceIlTempo("Come i reel delle settimane 3 e 4: foto realistiche con uno zoom lento."), false);
  assert.equal(diceIlTempo("Il video resta lo stesso: testi, voce e chiusura con ENTRO. Cambiano le immagini."), false);
  assert.equal(diceIlTempo("La chiusura con ENTRO il logo arancione resta uguale."), false);
  assert.equal(diceIlTempo("Il video è pronto entro le 21:00."), true);
  assert.equal(diceIlTempo("Il lancio vero dura 2,5-3,5 ore."), true);
});

prova("si guarda ogni opzione: un tempo che parla d'altro, tre righe più giù, non salva la scelta", () => {
  // Il caso di AZIONI-IN-ATTESA: «circa 20 $» senza tempo, e più in basso «per qualche secondo», detto
  // di un bonifico. Sul testo intero il controllo era verde.
  const t = [
    "Rispondi con due lettere.",
    "- a: le faccio tutte e due. Circa 25 $ in tutto, col collaudo.",
    "- b: solo la guardia. Circa 20 $, col lavoro su R27 e il controllore.",
    "- c: nessuna delle due.",
    "- 2, il difetto grave: il negozio può restare senza bonifico per qualche secondo.",
  ].join("\n");
  const r = rossi(t);
  assert.deepEqual(r.map((p) => p.trovato).sort(), ["20 $", "25 $"], JSON.stringify(r));
});

// ── Il verde ──────────────────────────────────────────────────────────────────────────────────────

prova("con il tempo accanto al prezzo, la stessa scelta passa", () => {
  const conTempo = OPZIONI.map((o, i) =>
    i === 0 ? { ...o, label: "Clip video vere, tetto 3 $, circa 3 ore di lavoro (Consigliata)" } : i === 1 ? { ...o, label: o.label + ", pronto in 20 minuti" } : o,
  );
  assert.deepEqual(rossi(aLettere(conTempo)), []);
});

prova("un tempo detto una volta nella domanda vale per tutte le opzioni", () => {
  assert.deepEqual(rossi(aLettere(OPZIONI, DOMANDA + " Qualunque opzione scegli, il video è pronto entro stasera.")), []);
});

prova("un tempo detto subito sotto le opzioni vale anche lui", () => {
  assert.deepEqual(rossi(aLettere() + "\n\nOgni opzione richiede circa 2 ore, prova compresa."), []);
});

prova("un prezzo di listino non è una spesa da firmare: lì il tempo del lavoro non è la domanda", () => {
  // Il falso rosso misurato su consegne/finanza/2026-10-29-prezzo-della-consegna.md.
  const t = [
    "Ti propongo due strade.",
    "",
    "**Strada 1, il mio consiglio: 3 € con la fascia oraria, 4 € con la consegna veloce.** È la più prudente.",
    "",
    "**Strada 2: la tua idea subito, detta come uno sconto.** Consegna 3 €, da 10 € di spesa scende a 2 €.",
  ].join("\n");
  assert.deepEqual(rossi(t), []);
});

prova("un elenco numerato di passi con un prezzo non è una scelta", () => {
  const t = ["Scegli tu quando partire. I passi sono questi:", "1. Noleggio la scheda, circa 2 $.", "2. Lancio il generatore.", "3. Distruggo la scheda."].join("\n");
  assert.deepEqual(rossi(t), []);
});

prova("citare la scelta fra virgolette non è proporla", () => {
  const t = "Nicola ha firmato un tetto di 3 $ su vast.ai, prova compresa («Clip video vere, tetto 3 $ (Consigliata)»).";
  assert.deepEqual(rossi(t), []);
});

prova("sotto «Dettagli tecnici» la scelta non si misura", () => {
  const t = ["Il punto è nella card.", "", "## Dettagli tecnici", aLettere()].join("\n");
  assert.deepEqual(rossi(t), []);
});

prova("il «$» del prompt della shell a capo non è un prezzo", () => {
  const t = ["A) BASE, repo vero, passo 1", "   $ node cervello/test/x.test.mjs", "B) MONTATO DA SOLO, budget di prova 2"].join("\n");
  assert.deepEqual(scelteSenzaTempo(t), []);
});

// ── La regola si vede e dichiara cosa non vede ───────────────────────────────────────────────────

prova("la regola dichiara cosa guarda e cosa NON può vedere", () => {
  const c = COPERTURA["prezzo-senza-tempo"];
  assert.ok(c?.unita && c?.cieco, "manca la dichiarazione di copertura");
  assert.match(c.cieco, /pulsanti/, "deve dire che la domanda coi pulsanti non passa da qui");
});

prova("il caso peggiore resta veloce: una fila lunga di cifre dentro un'opzione non blocca il controllo", () => {
  // Senza i tetti alle ripetizioni del prezzo e del tempo, 100.000 cifre in un'opzione costavano 26
  // secondi (misurato il 5/12); dopo stanno sotto i 20 millesimi. Il limite è largo per la CI più lenta.
  const inizio = Date.now();
  scelteSenzaTempo("A) tetto 3 $ " + "9".repeat(100000) + "\nB) altro");
  scelteSenzaTempo("A) " + "1,".repeat(50000) + "\nB) 2 $");
  const ms = Date.now() - inizio;
  assert.ok(ms < 3000, `due opzioni da 100 KB in ${ms} ms: un'espressione torna indietro un carattere alla volta`);
});

prova("il comando stampa la regola ed esce 1 sulla scelta vera", () => {
  const dir = mkdtempSync(join(tmpdir(), "prezzo-tempo-"));
  try {
    const f = join(dir, "scelta.md");
    writeFileSync(f, aLettere());
    const r = spawnSync(process.execPath, [join(REPO, "cervello/si-capisce.mjs"), f], {
      encoding: "utf8",
      env: { ...process.env, RADICE_REPO: REPO },
    });
    assert.equal(r.status, 1, `atteso 1 (va riscritto), uscito ${r.status}\n${r.stdout}`);
    assert.match(r.stdout, /dice il prezzo e non il tempo/, "il rosso deve dire perché");
    assert.match(r.stdout, /Clip video vere/, "deve indicare l'opzione");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const rotte = casi.filter((c) => !c.ok);
for (const c of casi) console.log(`${c.ok ? "✅" : "❌"} ${c.nome}${c.ok ? "" : `\n     ${c.err}`}`);
console.log(`\n${casi.length - rotte.length}/${casi.length} prove passate`);
process.exit(rotte.length ? 1 : 0);
