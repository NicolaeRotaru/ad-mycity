#!/usr/bin/env node
// 🧪 SPIEGARSI A NICOLA — Regola 3-quater di scrittura-umana.md (2/12/2026).
//
// Nicola, 2/12 alle 23:30: «ti stai spiegando in modo complesso, rendi più comprensibile quello che
// dici senza tralasciare i dettagli». Alle 23:40, letto il messaggio riscritto: «modifica la regola
// che usi per spiegarmi».
//
// I due file in `fixture/spiegarsi/` sono i messaggi veri: `prima.md` (i due messaggi che non ha
// capito) e `dopo.md` (la riscrittura che ha preso come modello). Stessi fatti, stessi numeri.
// `si-capisce.mjs` sbagliava in tutte e due le direzioni: il primo messaggio era verde (voto 2,5), il
// modello era rosso con quattro accuse false. Queste prove tengono girata la freccia.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  misura,
  frasi,
  rigaDelPunto,
  inizioAppendice,
  decisioniSenzaRisposta,
  vociTroppoPiene,
  sbagliNonDetti,
  COPERTURA,
} from "../si-capisce.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const leggi = (f) => readFileSync(join(QUI, "fixture", "spiegarsi", f), "utf8");
const PRIMA = leggi("prima.md");
const DOPO = leggi("dopo.md");
const PRIMO_MESSAGGIO = PRIMA.split(/^# Messaggio 2/m)[0];
const tipi = (t) => misura(t).problemi.map((p) => p.tipo);

// Un messaggio a Nicola minimo, col punto: le prove cambiano solo il pezzo che serve.
const messaggio = ({ fatto = ["- Ho finito il lavoro."], tocca = ["**Tocca a te.** Niente."], dopoIlPunto = [] } = {}) =>
  [
    "## Il punto adesso",
    "",
    "**Fatto.**",
    ...fatto,
    "",
    ...tocca,
    "",
    "## Cosa non ho verificato",
    "",
    "- Le prove automatiche non hanno ancora finito.",
    ...dopoIlPunto,
  ].join("\n");

test("il messaggio che Nicola non ha capito è rosso, anche da solo", () => {
  for (const [nome, t] of [["i due messaggi", PRIMA], ["il primo messaggio da solo", PRIMO_MESSAGGIO]]) {
    const visti = new Set(tipi(t));
    for (const atteso of ["decisione-senza-risposta", "voce-troppo-piena", "sbaglio-non-detto"]) {
      assert.ok(visti.has(atteso), `${nome}: atteso «${atteso}», visti ${[...visti].join(", ")}`);
    }
  }
});

test("il modello di Nicola passa senza nessun punto da rileggere", () => {
  const m = misura(DOPO);
  assert.deepEqual(
    m.problemi.map((p) => `${p.tipo}: ${p.trovato}`),
    [],
    "dopo.md è il modello che Nicola ha scelto: se qui c'è un rosso, è il misuratore a sbagliare",
  );
});

test("ogni tipo nuovo dichiara cosa guarda e cosa non vede", () => {
  for (const tipo of ["decisione-senza-risposta", "voce-troppo-piena", "sbaglio-non-detto"]) {
    assert.ok(COPERTURA[tipo]?.unita && COPERTURA[tipo]?.cieco, `${tipo}: manca la dichiarazione in COPERTURA`);
  }
});

test("una decisione deve essere una domanda in grassetto col «?», con la risposta pronta", () => {
  const senzaRisposta = messaggio({ tocca: ["**Tocca a te.**", "**Chiudo le tre sessioni finite?**", "- Hanno finito, e si riaprono."] });
  assert.equal(decisioniSenzaRisposta(senzaRisposta.split("\n")).length, 1);
  assert.ok(tipi(senzaRisposta).includes("decisione-senza-risposta"));

  const titoloNonDomanda = messaggio({ tocca: ["**Tocca a te.**", "- **Le voci da nascondere.** Ti consiglio le 9. Rispondi «ok le 9»."] });
  const d = decisioniSenzaRisposta(titoloNonDomanda.split("\n"));
  assert.equal(d.length, 1);
  assert.match(d[0].manca.join(" "), /domanda in grassetto/);

  const giusta = messaggio({ tocca: ["**Tocca a te.**", "**Chiudo le tre sessioni finite?**", "- Si riaprono se servono.", "- Rispondi «sì» oppure «no»."] });
  assert.deepEqual(decisioniSenzaRisposta(giusta.split("\n")), []);
});

test("due decisioni senza numero: manca il numero; con il numero passano", () => {
  const voce = (n, q) => [`**${n}${q}**`, "- Ti consiglio di sì.", "- Rispondi «sì» oppure «no»."];
  const senza = messaggio({ tocca: ["**Tocca a te.**", ...voce("", "Nascondo le voci?"), ...voce("", "Chiudo le sessioni?")] });
  assert.deepEqual(decisioniSenzaRisposta(senza.split("\n")).map((x) => x.manca.join()), ["il numero", "il numero"]);
  const con = messaggio({ tocca: ["**Tocca a te.**", ...voce("1. ", "Nascondo le voci?"), ...voce("2. ", "Chiudo le sessioni?")] });
  assert.deepEqual(decisioniSenzaRisposta(con.split("\n")), []);
});

test("«Tocca a te: niente» e un'azione senza scelta non sono decisioni", () => {
  assert.deepEqual(decisioniSenzaRisposta(messaggio().split("\n")), []);
  const azione = messaggio({ tocca: ["- **Tocca a te:** riprovare la migrazione 361 nella chat della regista."] });
  assert.deepEqual(decisioniSenzaRisposta(azione.split("\n")), []);
});

test("le domande di «Quando vuoi» non sono giudicate come decisioni di «Tocca a te»", () => {
  const t = messaggio({ tocca: ["**Tocca a te.** Niente.", "", "**Quando vuoi.** Ti propongo un limite di 120 $, cosa ne dici?"] });
  assert.deepEqual(decisioniSenzaRisposta(t.split("\n")), []);
});

test("una riga, un fatto: cinque frasi in una voce sono un muro, quattro no", () => {
  const cinque = "Ho finito il ricontrollo oggi. Ne ho tolti diciassette dall'elenco. Tre erano gravi davvero. Una sessione li ha riprovati tutti. Il costo è stato di circa 81 dollari.";
  const quattro = cinque.split(". ").slice(0, 4).join(". ") + ".";
  assert.equal(vociTroppoPiene([`**Fatto.** ${cinque}`]).length, 1);
  assert.equal(vociTroppoPiene([`**Fatto.** ${quattro}`]).length, 0, "l'etichetta in grassetto non conta come frase");
  assert.ok(tipi(messaggio({ fatto: [cinque] })).includes("voce-troppo-piena"));
});

test("il muro conta solo nei messaggi a Nicola, cioè col punto", () => {
  const cinque = "Ho finito il ricontrollo oggi. Ne ho tolti diciassette dall'elenco. Tre erano gravi davvero. Una sessione li ha riprovati tutti. Il costo è stato di circa ottanta dollari.";
  assert.ok(!tipi(cinque).includes("voce-troppo-piena"), "senza punto non è un messaggio a Nicola: la misura tace");
});

test("speso più del detto: va detto «ho sbagliato» e perché", () => {
  assert.equal(sbagliNonDetti(["- Il costo finale è circa 81 $, contro un massimo previsto di 55 $."]).length, 1);
  assert.equal(
    sbagliNonDetti(["- Ho speso circa 81 $. Ti avevo detto massimo 55 $. Ho sbagliato la stima perché ogni grave ha chiesto una prova in più."]).length,
    0,
  );
  assert.equal(sbagliNonDetti(["- Ho speso circa 40 $, contro un tetto di 55 $."]).length, 0, "sotto il tetto non c'è niente da ammettere");
  assert.equal(sbagliNonDetti(["- Ho speso circa 1.457 $ contro un preventivo di 729 $, ho sbagliato."]).length, 1, "l'errore senza il perché non basta");
  assert.ok(tipi(messaggio({ fatto: ["- Il costo finale è circa 81 $, contro un massimo previsto di 55 $."] })).includes("sbaglio-non-detto"));
});

test("i numeri delle decisioni dentro il punto non sono «numeri prima delle risposte»", () => {
  const voce = (n) => [`**${n}. Chiudo la sessione ${n}?**`, "- Rispondi «sì» oppure «no»."];
  const t = messaggio({ tocca: ["**Tocca a te.**", ...voce(1), ...voce(2)] });
  assert.ok(!tipi(t).includes("risposte-prima-dei-blocchi"));
  // Fuori dal punto la regola AR-517 resta: un elenco numerato sopra «Cosa non ho verificato» è rosso.
  const fuori = ["## Il punto adesso", "**Tocca a te.** Niente.", "## Le risposte", "1. La prima.", "2. La seconda.", "## Cosa non ho verificato", "- Niente."].join("\n");
  assert.ok(tipi(fuori).includes("risposte-prima-dei-blocchi"));
});

test("un esempio preso dall'elenco in fondo non è una ripetizione; due volte nel corpo sì", () => {
  const frase = "chi ha il link di un negozio può bloccare il proprietario vero per un giorno intero";
  const corpo = [`- Per esempio il numero 3: ${frase}.`, ...Array.from({ length: 12 }, (_, i) => `- Riga diversa numero ${i} con parole sue, per allontanare le frasi.`)];
  const appendice = ["## I difetti, numerati", "", "1. Il fattorino resta in regola anche coi contanti.", "2. Il negozio chiude un reso senza rimborso.", `3. ${frase[0].toUpperCase()}${frase.slice(1)}.`];
  const conElenco = messaggio({ fatto: corpo, dopoIlPunto: ["", ...appendice] });
  assert.ok(inizioAppendice(conElenco.split("\n")) > 0);
  assert.ok(!tipi(conElenco).includes("gia-detto-qui"), "la voce 3 citata come esempio non è un doppione");
  const dueVolteNelCorpo = messaggio({ fatto: [...corpo, `- Di nuovo: ${frase}.`] });
  assert.ok(tipi(dueVolteNelCorpo).includes("gia-detto-qui"), "nel corpo la ripetizione lontana resta un difetto");
});

test("un titolo in grassetto col punto chiude la frase", () => {
  const f = frasi("**Una cosa da sapere sul database.** Due riparazioni funzionano sul sito vero solo se il database ha due aggiornamenti.");
  assert.equal(f.length, 2);
});

test("«del messaggio di prima» è un sottinteso: tutto il pendente sta in un messaggio solo", () => {
  assert.ok(tipi("Le altre tre risposte del messaggio di prima restano in attesa, quando puoi.").includes("sottinteso"));
});

test("il punto in cima vale come riassunto; un punto sepolto in fondo no", () => {
  const lunga = Array.from({ length: 70 }, (_, i) => `- Voce ${i}: il negozio numero ${i} ha consegnato in orario e il cliente ha pagato.`);
  const inCima = messaggio({ fatto: lunga });
  assert.ok(misura(inCima).minuti >= 4);
  assert.ok(!tipi(inCima).includes("manca-riassunto"));
  const sepolto = ["Premessa uno lunga quanto basta.", "Premessa due.", "Premessa tre.", "Premessa quattro.", "", inCima].join("\n");
  assert.ok(tipi(sepolto).includes("manca-riassunto"));
  assert.ok(rigaDelPunto(sepolto.split("\n")).inizio > 3);
});

test("sotto «**Dettagli tecnici**» in grassetto le misure nuove tacciono: lì si scrive per chi esegue", () => {
  const fitta = "- Ramo uno, commit due. Cartella tre. Regista quattro. Sito cinque, preventivo sei. Onda sette, tetto otto.";
  const t = messaggio({ dopoIlPunto: ["", "**Dettagli tecnici**", fitta] });
  assert.ok(!tipi(t).includes("voce-troppo-piena"), "i dettagli non sono la spiegazione");
  const sopra = messaggio({ fatto: [fitta.replace(/uno|due|tre|quattro|cinque|sei|sette|otto/g, "pronto da guardare")] });
  assert.ok(tipi(sopra).includes("voce-troppo-piena"), "sopra la riga la stessa voce resta un muro");
});

test("lo sforamento scritto all'italiana, con la stima dopo l'importo, si vede lo stesso", () => {
  assert.equal(sbagliNonDetti(["- È costato 81 $ invece dei 55 $ stimati."]).length, 1);
  assert.equal(sbagliNonDetti(["- Il pezzo di prova è costato 63 $, il tetto era 120 $."]).length, 0, "sotto il tetto: niente da ammettere");
  assert.equal(sbagliNonDetti(["- Ho fatto la spesa per 30 €, il massimo era 20 €."]).length, 0, "«spesa» qui è la merce, non un costo");
});

test("uno sforamento citato fra virgolette è un esempio, non una spesa", () => {
  assert.equal(sbagliNonDetti(["- Prima passava una frase come «è costata 81 $ invece dei 55 $ stimati». Adesso viene fermata."]).length, 0);
});

// ── La bocciatura del collaudo del 2/12 (D1-D7): i messaggi esatti del collaudatore ────────────────

const conTocca = (riga, altre = []) => messaggio({ tocca: [riga, ...altre] }).split("\n");

test("D1: la domanda in grassetto sulla riga dell'etichetta vale (forma della Regola 3-ter)", () => {
  assert.deepEqual(decisioniSenzaRisposta(conTocca("- **Tocca a te:** **Vuoi che chiuda le tre sessioni finite?** Hanno finito e si riaprono se servono. Rispondi «sì» oppure «no».")), []);
});

test("D2: «niente» non è una scelta, anche se poi nomina decidere, scegliere o preferire", () => {
  for (const r of [
    "- **Tocca a te:** niente da decidere stasera.",
    "- **Tocca a te:** niente da scegliere, ho fatto tutto io.",
    "- **Tocca a te:** niente. Se preferisci rivederla prima, la richiesta è la #1180.",
  ]) assert.deepEqual(decisioniSenzaRisposta(conTocca(r)), [], r);
});

test("D3: un'azione da fare non è una scelta, nemmeno con «rispondi» o con un «?» in mezzo", () => {
  for (const r of [
    "- **Tocca a te:** rispondi al messaggio del fornaio su WhatsApp, il testo pronto è in consegne.",
    "- **Tocca a te:** entra in Netsons e sistema le due caselle della posta. Non trovi il menu? È sotto «Gestione DNS».",
  ]) assert.deepEqual(decisioniSenzaRisposta(conTocca(r)), [], r);
});

test("D4: «- Costo:» dentro una scelta è una sua voce, non chiude «Tocca a te»", () => {
  const righe = conTocca("**Tocca a te.**", ["**Faccio partire la seconda onda?**", "- Costo: circa 92 $, con un limite di 120 $.", "- Rispondi «sì» oppure «no»."]);
  assert.deepEqual(decisioniSenzaRisposta(righe), []);
});

test("D5: «come previsto» e la stima del pezzo dopo non sono uno sforamento", () => {
  assert.equal(sbagliNonDetti(["- **Fatto:** la rilettura è costata 81 $, come previsto. Il prossimo pezzo è stimato 55 $."]).length, 0);
  assert.equal(sbagliNonDetti(["- **Costo:** la rilettura è costata 95 $. Il prossimo pezzo è stimato 92 $."]).length, 0);
});

test("D6: lo sforamento con la stima dopo l'importo, o sulla riga Costo, si vede", () => {
  for (const r of [
    "- **Fatto:** ho speso 81 $ contro i 55 $ previsti.",
    "- **Fatto:** la rilettura è costata 81 $ invece dei 55 $ stimati.",
    "- **Costo:** 81 $, il preventivo era 55 $.",
  ]) assert.equal(sbagliNonDetti([r]).length, 1, r);
});

test("D7: «una decisione sui rider» è una scelta senza domanda e senza risposta pronta", () => {
  const d = decisioniSenzaRisposta(conTocca("- **Tocca a te:** una decisione sui rider, perché fra quattro giorni cambia la legge."));
  assert.equal(d.length, 1);
});

test("la risposta pronta vale anche fra virgolette dritte", () => {
  assert.deepEqual(decisioniSenzaRisposta(conTocca("**Tocca a te.**", ["**Chiudo le sessioni?**", '- Rispondi "sì" oppure "no".'])), []);
});

test("il frontmatter in testa non è una voce", () => {
  const fm = ["---", "tipo: prova", "nota: una. due. tre. quattro. cinque. sei frasi corte qui dentro, tutte di quattro parole.", "---"];
  assert.equal(vociTroppoPiene(fm).length, 0);
});

test("una parola di scelta dentro un titolo citato non fa della voce una scelta", () => {
  assert.deepEqual(decisioniSenzaRisposta(conTocca("- **Tocca a te:** leggi «Un'osservazione importante da decidere» in fondo al referto.")), []);
});

test("«niente… finché non mi dici se» è una scelta vera; il futuro si salta solo per la stima", () => {
  assert.equal(decisioniSenzaRisposta(conTocca("- **Tocca a te:** niente da fare finché non mi dici se chiudo le sessioni.")).length, 1);
  assert.equal(sbagliNonDetti(["- Dopo la rilettura il costo è 81 $ contro i 55 $ previsti."]).length, 1, "«dopo» non è il futuro");
  assert.equal(sbagliNonDetti(["- La rilettura è costata 81 $. Il prossimo pezzo costerà 55 $."]).length, 0, "la stima del pezzo dopo non è il metro");
});

// ── Il ricollaudo del 2/12: cinque difetti, i messaggi esatti del ricollaudatore ───────────────────

test("ricollaudo 1: «niente di urgente. Se vuoi…» resta una scelta", () => {
  assert.equal(decisioniSenzaRisposta(conTocca("- **Tocca a te:** niente di urgente. Se vuoi chiudere anche il rischio, serve un campo nel piano: lo spiego sotto.")).length, 1);
});

test("ricollaudo 2: un «dopo» lontano dalla stima non nasconde lo sforamento", () => {
  assert.equal(sbagliNonDetti(["- **Fatto:** ho speso 81 $ contro i 55 $ previsti, perché dopo la prima prova ne è servita un'altra."]).length, 1);
});

test("ricollaudo 3: «- **Rispondi:**» e «- **Costo:**» in grassetto sono voci della scelta aperta", () => {
  assert.deepEqual(decisioniSenzaRisposta(conTocca("**Tocca a te.**", ["**Faccio partire il primo pezzo della ricerca?**", "- Cos'è: un primo giro di prova.", "- **Rispondi:** «sì» oppure «no»."])), []);
  assert.deepEqual(decisioniSenzaRisposta(conTocca("**Tocca a te.**", ["**Faccio partire il primo pezzo della ricerca?**", "- **Costo:** circa 92 $, con un limite di 120 $.", "- Rispondi «sì» oppure «no»."])), []);
});

test("ricollaudo 4: la stima del «secondo pezzo» è del lavoro che viene", () => {
  assert.equal(sbagliNonDetti(["- **Fatto:** la rilettura è costata 95 $. Il secondo pezzo è stimato 92 $."]).length, 0);
});

test("ricollaudo 5: «se preferisci rivederla prima» dentro un'azione non è una scelta", () => {
  assert.deepEqual(decisioniSenzaRisposta(conTocca("- **Tocca a te:** unisci la richiesta #1180. Se preferisci rivederla prima, è la pagina col tasto verde.")), []);
});
