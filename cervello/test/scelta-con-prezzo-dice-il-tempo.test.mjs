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
  // Ogni punto è un'opzione a sé: la durata della terza non salva le prime due.
  const terzaConDurata = OPZIONI.map((o, i) => (i === 2 ? { ...o, description: "Giri tu col telefono: ci vogliono 2 ore." } : o));
  assert.deepEqual(rossi(aPunti(terzaConDurata)).map((p) => p.trovato), ["3 $", "1 $"]);
});

prova("«le settimane 3 e 4» è un'etichetta, non un tempo; «ENTRO» maiuscolo è il nome del sito", () => {
  assert.equal(diceIlTempo("Come i reel delle settimane 3 e 4: foto realistiche con uno zoom lento."), false);
  assert.equal(diceIlTempo("Il video resta lo stesso: testi, voce e chiusura con ENTRO. Cambiano le immagini."), false);
  assert.equal(diceIlTempo("La chiusura con ENTRO il logo arancione resta uguale."), false);
  assert.equal(diceIlTempo("Su ENTRO oggi ci sono 3 negozi nuovi."), false, "ENTRO maiuscolo davanti a «oggi» è il sito");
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
  // E la durata di un'altra opzione non vale per queste due.
  const conDurata = t.replace("- c: nessuna delle due.", "- c: nessuna delle due: resta tutto com'è per 2 giorni.");
  assert.deepEqual(rossi(conDurata).map((p) => p.trovato).sort(), ["20 $", "25 $"]);
});

// ── Le forme vere delle scelte (collaudo del 5/12) ────────────────────────────────────────────────

/** Una scelta a due opzioni, con una domanda sopra. */
const dueOpzioni = (a, b, domanda = "Per il video dei negozi posso spendere su vast.ai?") => [domanda, "", a, b].join("\n");

prova("la scelta scritta «- **A — …**» si riconosce: 31 volte nel vault, una era una scelta vera a Nicola", () => {
  // La forma di consegne/audit/2026-10-28-ondata2-preparazione.md, col costo in agenti aggiunto dal collaudo.
  const t = [
    "Una risposta sola: **quale ondata prima.**",
    "",
    "- **A — prima l'ondata 1, poi la 2.** È il mio consiglio. L'ondata 1 ripara la porta del negozio. Costa circa 30 $ di agenti.",
    "- **B — prima la 2.** Ripara il pannello ordini e i rimborsi dei resi. Costa circa 25 $ di agenti.",
    "",
    "Scrivimi «ondata 1» oppure «ondata 2».",
  ].join("\n");
  assert.deepEqual(rossi(t).map((p) => p.trovato), ["30 $", "25 $"]);
});

prova("anche «**A)**», «A) **…**», «**A.**» e «**A** —» sono opzioni", () => {
  for (const [a, b] of [
    ["**A)** Clip vere, tetto 3 $.", "**B)** Foto, tetto 1 $."],
    ["A) **Clip vere**, tetto 3 $.", "B) **Foto**, tetto 1 $."],
    ["**A.** Clip vere, tetto 3 $.", "**B.** Foto, tetto 1 $."],
    ["**A** — Clip vere, tetto 3 $.", "**B** — Foto, tetto 1 $."],
  ]) {
    assert.equal(rossi(dueOpzioni(a, b)).length, 2, a);
  }
});

prova("«Opzione 1» e «Opzione 2» sono una scelta anche loro", () => {
  assert.equal(rossi(dueOpzioni("Opzione 1: Clip vere, tetto 3 $.", "Opzione 2: Foto, tetto 1 $.")).length, 2);
});

prova("i dollari sono sempre una spesa, anche senza «tetto» o «costa»: «3 USD» e «2k €» col budget sono prezzi", () => {
  assert.equal(rossi(dueOpzioni("A) Clip vere: 3 $.", "B) Foto: 1 $.")).length, 2);
  assert.equal(rossi(dueOpzioni("A) Clip vere: 3 USD.", "B) Foto: 1 USD.")).length, 2);
  assert.equal(rossi(dueOpzioni("A) Campagna sui social, budget 2k €.", "B) Niente campagna.")).length, 1);
});

prova("una spesa che si ripete ogni mese non è un lavoro da aspettare", () => {
  assert.deepEqual(rossi(dueOpzioni("A) Piano pro, 22 $ al mese.", "B) Piano base, 5 $/mese.")), []);
});

prova("«consegna» nel senso del lavoro non è un listino: la spesa resta da firmare col tempo", () => {
  assert.equal(rossi(dueOpzioni("A) Consegna il kit completo, costa 40 €.", "B) Solo il volantino, costa 10 €.")).length, 2);
  assert.deepEqual(rossi(dueOpzioni("A) Consegna veloce a 3 €, costa poco al cliente.", "B) Consegna gratis sopra i 30 €.")), []);
});

prova("«entro il tetto di 3 $» ed «entro 1 $» sono tetti, non scadenze", () => {
  const t = [
    "Per il video dei negozi posso spendere su vast.ai?",
    "",
    "A) Clip video vere, restando entro il tetto di 3 $ (Consigliata).",
    "B) Foto realistiche che si muovono piano, entro 1 $.",
    "C) Niente spesa: giri tu le riprese.",
  ].join("\n");
  assert.deepEqual(rossi(t).map((p) => p.trovato), ["3 $", "1 $"]);
  assert.equal(diceIlTempo("entro il tetto di 3 $"), false);
  assert.equal(diceIlTempo("entro fine settimana"), true);
});

prova("un orario che parla d'altro, sopra la scelta, non la salva; un orario d'attesa sì", () => {
  const scelta = ["", "A) Clip video vere, tetto 3 $ (Consigliata).", "B) Foto che si muovono piano, tetto 1 $."];
  const sopra = "**Tocca a te.** Ti ho scritto alle 07:39 che la terza prova si era fermata. Scegli come andare avanti:";
  assert.equal(rossi([sopra, ...scelta].join("\n")).length, 2);
  assert.deepEqual(rossi(["Qualunque scegli, è pronta alle 18:00.", ...scelta].join("\n")), []);
});

prova("un istante lontano dalla parola d'attesa, o una data dentro un intervallo, non salva la scelta", () => {
  // La riga vera di AZIONI-IN-ATTESA, subito sotto la scelta da «circa 20 $»: «Oggi» e «attesa» sono a
  // 76 caratteri, e «dal 24/5 al 17/8» è un intervallo di foto già caricate.
  const t = [
    "Rispondi con una lettera.",
    "",
    "- a: le faccio tutte e due. Circa 25 $ in tutto, col collaudo.",
    "- b: solo la guardia. Circa 20 $, col lavoro su R27 e il controllore.",
    "",
    "La modifica 501 al database non si applica: va corretta prima. Oggi segna come chiusa la giornata del fattorino anche con ordini ancora in attesa. Le foto già caricate dal 24/5 al 17/8 arrivano con la richiesta di unione del sito.",
  ].join("\n");
  assert.equal(rossi(t).length, 2);
  assert.equal(diceIlTempo("Con la (a) entrano nel sito in questo pezzo, invece di aspettare dopo giovedì."), true);
});

prova("la durata del video non è il tempo del lavoro: «Video da 30 secondi» non salva il prezzo", () => {
  const t = dueOpzioni("A) Video da 30 secondi con clip vere, tetto 3 $ (Consigliata).", "B) Video da 15 secondi con foto, tetto 1 $.");
  assert.equal(rossi(t).length, 2);
});

prova("i giorni, «oggi» con un'attesa e «un paio d'ore» sono tempi; «oggi» da solo no", () => {
  assert.equal(diceIlTempo("Pronta entro venerdì sera."), true);
  assert.equal(diceIlTempo("Entro lunedì."), true);
  assert.equal(diceIlTempo("È pronta oggi pomeriggio."), true);
  assert.equal(diceIlTempo("Ci vuole un paio d'ore."), true);
  assert.equal(diceIlTempo("Parto subito."), true);
  assert.equal(diceIlTempo("Il conto di oggi è 3 $."), false);
});

// ── I formati della casa (secondo collaudo, 6/12) ────────────────────────────────────────────────────

/** La scelta vera del 4/12 nel formato «Il punto adesso», con le etichette della casa sotto. */
const nelPuntoAdesso = (sotto) =>
  [
    "**Il punto adesso**",
    "",
    "**Fatto.** Il video con le foto che si muovono è pronto e te l'ho mandato.",
    "",
    "**Tocca a te.** Per le clip vere posso spendere su vast.ai? Scegli una strada:",
    aLettere().split("\n").slice(2).join("\n"),
    "",
    ...sotto,
  ].join("\n");

prova("nel formato «Il punto adesso» un «domani» scritto in «Quando vuoi» non salva la scelta", () => {
  const t = nelPuntoAdesso([
    "**Quando vuoi.** Se non hai tempo stasera, ne parliamo domani.",
    "",
    "**Cosa non ho verificato.** La terza prova di ieri si è fermata dopo tre minuti.",
  ]);
  assert.deepEqual(rossi(t).map((p) => p.trovato), ["3 $", "1 $"]);
});

prova("in una card un «entro venerdì» scritto in «Se va bene» non salva la scelta", () => {
  const t = [
    "### Scegli come fare le clip vere del video dei negozi",
    "",
    "**Cosa devi fare tu.** Rispondi con una lettera.",
    "- a: clip video vere, tetto 3 $. Il generatore fa circa 8 scene che si muovono davvero.",
    "- b: foto realistiche che si muovono piano, tetto 1 $.",
    "- c: niente spesa, giri tu le riprese col telefono.",
    "",
    "**Cosa cambia:** il reel dei negozi esce sabato con le immagini che si muovono, invece delle foto ferme.",
    "**Se va bene:** il passo dopo è il reel del fornaio, entro venerdì prossimo.",
  ].join("\n");
  assert.deepEqual(rossi(t).map((p) => p.trovato), ["3 $", "1 $"]);
});

prova("le parole di tutti i giorni non sono attese: «Oggi serve il tuo sì» e «scene che durano 5 secondi»", () => {
  assert.deepEqual(rossi(aLettere(OPZIONI, "**Tocca a te.** Oggi serve il tuo sì. " + DOMANDA)).map((p) => p.trovato), ["3 $", "1 $"]);
  const durano = OPZIONI.map((o, i) => (i === 0 ? { ...o, description: o.description.replace("che si muovono davvero", "che durano 5 secondi l'una") } : o));
  assert.deepEqual(rossi(aLettere(durano)).map((p) => p.trovato), ["3 $", "1 $"]);
  for (const f of ["tetto 3 $: oggi serve solo il tuo sì", "il credito è arrivato il 4/12", "(sabato serve la scheda grande)", "la parte di oggi è la voce", "richiede la tua voce registrata oggi"]) {
    assert.equal(diceIlTempo(f), false, f);
  }
  for (const f of ["Le clip sono pronte oggi.", "Le finisco sabato.", "Parto subito."]) assert.equal(diceIlTempo(f), true, f);
});

prova("«Video da 30 secondi, pronto per Instagram»: la durata del video resta fuori anche accanto a «pronto»", () => {
  assert.equal(rossi(dueOpzioni("A) Video da 30 secondi, pronto per Instagram, tetto 3 $.", "B) Foto, tetto 1 $.")).length, 2);
});

prova("un orario e una parola d'attesa su due righe diverse non fanno un tempo", () => {
  const t = ["Ti ho scritto alle 07:39.", "Aspetto la tua risposta:", "", ...["A) Clip video vere, tetto 3 $.", "B) Foto che si muovono piano, tetto 1 $."]].join("\n");
  assert.equal(rossi(t).length, 2);
});

prova("una «A)» da sola, senza la «B», non è una scelta", () => {
  assert.deepEqual(rossi("Il piano è questo.\n\nA) Clip vere, tetto 3 $.\n\nPoi vediamo."), []);
});

// ── La finestra attorno alla scelta: sei righe sopra, tre sotto, mai oltre un titolo ─────────────────

const SCELTA_NUDA = ["A) Clip video vere, tetto 3 $.", "B) Foto che si muovono piano, tetto 1 $."];

prova("un tempo sette righe sopra la scelta parla d'altro: la scelta resta rossa", () => {
  const t = [
    "Il giro di ieri sul generatore è durato 3 ore.",
    "Il negozio faro resta Pane Quotidiano.",
    "La voce fuori campo è pronta.",
    "I testi sono quelli della settimana scorsa.",
    "La chiusura resta col logo.",
    "Le immagini cambiano.",
    "Posso spendere su vast.ai?",
    ...SCELTA_NUDA,
  ].join("\n");
  assert.equal(rossi(t).length, 2);
});

prova("un tempo alla quarta riga sotto la scelta parla d'altro: la scelta resta rossa", () => {
  const t = ["Posso spendere su vast.ai?", "", ...SCELTA_NUDA, "", "Prima riga di resoconto.", "Seconda riga di resoconto.", "Terza riga di resoconto.", "Il giro di ieri è durato 3 ore."].join("\n");
  assert.equal(rossi(t).length, 2);
});

prova("un tempo oltre un titolo, sopra o sotto, appartiene a un'altra sezione", () => {
  const sopra = ["Il giro di ieri è durato 3 ore.", "", "## Il video", "Posso spendere su vast.ai?", "", ...SCELTA_NUDA].join("\n");
  assert.equal(rossi(sopra).length, 2, "sopra");
  const sotto = ["Posso spendere su vast.ai?", "", ...SCELTA_NUDA, "", "## Il resto", "Il giro di ieri è durato 3 ore."].join("\n");
  assert.equal(rossi(sotto).length, 2, "sotto");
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

prova("«**Quando vuoi.**» e «**Se va bene:**» sono paragrafi nuovi, non pezzi dell'ultima opzione", () => {
  // In 16 scelte vere su 51 il paragrafo dopo l'elenco finiva dentro l'ultima opzione, col suo prezzo.
  const t = [
    "Quale strada per le foto?",
    "",
    "A) Le scatto io col telefono, gratis.",
    "B) Uso i disegni che abbiamo, gratis.",
    "",
    "**Quando vuoi.** Il credito su vast.ai è di 22,65 $, non lo tocco.",
    "",
    "**Se va bene:** costa 3 $ il collaudo del mese prossimo.",
  ].join("\n");
  assert.deepEqual(rossi(t), []);
});

prova("«(consigliata dal tecnico)» in un resoconto non è un'opzione", () => {
  assert.deepEqual(rossi("Ieri ho preso la strada (consigliata dal tecnico), con un tetto di 3 $ di spesa."), []);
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
