/**
 * LE RISPOSTE LETTE DA UNA MACCHINA: la pagina deve trovare «Tocca a te» dove c'è, e non inventarlo dove non c'è.
 *
 * Esegui:  node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-risposta.test.mts
 *
 * I testi sono pezzi veri delle risposte del 9/12/2026 (letti dalla coda alle 22:30), nelle quattro forme in cui
 * l'AD scrive il punto: «## Il punto adesso» + «Fatto.», «IL PUNTO ADESSO» + «Fatto:», «- Fatto:», e con «In breve».
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { anteprima, appenaArrivate, chiedeQualcosa, durata, esitoDi, leggiPunto, nonLette, paroleErrore, risposteSuggerite, titoliDi } from "./ufficio/risposta.ts";

const SEO =
  "## Il punto adesso\n\nFatto. Sì, ho capito: vuoi che chi cerca su Google trovi MyCity in prima pagina. Ho messo al lavoro dieci senior.\n\n" +
  "In corso. Niente gira adesso. Non ho toccato il sito.\n\nTocca a te. Tre cose, in quest'ordine. Prima: collegare il sito a Google Search Console, 10 minuti.\n\n## 1. Cosa hanno fatto\n\n...";
const NEGOZI =
  "Mi hai chiesto 10 negozi nuovi, non i 10 già iscritti e fermi.\nIn breve: li abbiamo scelti dalla fila delle attività da visitare.\n\nIl punto adesso\n\n" +
  "Fatto: il senior delle vendite ha scelto i 10 negozi.\nIn corso: niente. Non ho scritto a nessun agente.\n" +
  "Tocca a te: scrivi «ok giri 10 negozi nuovi» per far partire il messaggio agli agenti. Il testo esatto è più in basso.\n";
const BILANCIO =
  "IL PUNTO ADESSO\nFatto: il commercialista ha preparato la bozza del bilancio 2026.\nIn corso: niente.\nTocca a te: due risposte e due firme.\nQuando vuoi: scaricare le ricevute 2026.\n\n===================\n## Dettagli";
const TROPICO =
  "Il punto adesso\nIl Tropico a dicembre sta andando piano.\n\n- Fatto: il resoconto di dicembre del Tropico.\n- In corso: niente.\n- Tocca a te: primo, entro domani alle 19:15, approva su Telegram i 6 contenuti.\n";
const CIAO = "Ciao Nicola. Il tuo messaggio è arrivato.\n\nIl punto adesso\n\nFatto: il compito delle 17:41 è arrivato.\n\nIn corso: niente.\n\nTocca a te: niente, era un saluto.\n";

test("legge il punto in tutte e quattro le forme", () => {
  const a = leggiPunto(SEO);
  assert.match(a.fatto ?? "", /^Sì, ho capito/);
  assert.match(a.inCorso ?? "", /^Niente gira adesso/);
  assert.match(a.toccaATe ?? "", /^Tre cose/);
  assert.ok(!(a.toccaATe ?? "").includes("Cosa hanno fatto"), "il titolo dopo chiude il blocco");
  const b = leggiPunto(NEGOZI);
  assert.match(b.inBreve ?? "", /^li abbiamo scelti/);
  assert.match(b.toccaATe ?? "", /scrivi «ok giri 10 negozi nuovi»/);
  const c = leggiPunto(BILANCIO);
  assert.equal(c.toccaATe, "due risposte e due firme.");
  assert.equal(c.quandoVuoi, "scaricare le ricevute 2026.");
  const d = leggiPunto(TROPICO);
  assert.match(d.toccaATe ?? "", /^primo, entro domani/);
});

test("«Tocca a te» solo quando chiede davvero qualcosa", () => {
  assert.equal(esitoDi({ stato: "fatto", risposta: SEO }).parola, "Tocca a te");
  assert.equal(esitoDi({ stato: "fatto", risposta: CIAO }).parola, "Fatto", "«Tocca a te: niente» non è una decisione");
  assert.equal(esitoDi({ stato: "fatto", risposta: "Ho guardato, tutto a posto." }).parola, "Fatto");
  assert.equal(esitoDi({ stato: "in_corso" }).parola, "Ci sta lavorando");
  assert.equal(esitoDi({ stato: "errore" }).parola, "Errore");
  assert.equal(chiedeQualcosa("Nulla da fare."), false);
  assert.equal(chiedeQualcosa("Nessuna decisione."), false);
  assert.equal(chiedeQualcosa("Una firma."), true);
});

test("l'anteprima è la frase che conta, non l'intestazione", () => {
  assert.match(anteprima({ stato: "fatto", risposta: SEO }), /^Tocca a te: Tre cose/);
  assert.match(anteprima({ stato: "fatto", risposta: CIAO }), /^il compito delle 17:41/);
  assert.match(anteprima({ stato: "fatto", risposta: "## Il punto adesso\n\nIl Tropico va piano." }), /^Il Tropico va piano/);
  assert.ok(anteprima({ stato: "fatto", risposta: "x ".repeat(400) }, 50).length <= 50);
});

test("le risposte da scrivere diventano bottoni, i segnaposti no", () => {
  assert.deepEqual(risposteSuggerite(NEGOZI), ["ok giri 10 negozi nuovi"]);
  assert.deepEqual(risposteSuggerite("Tocca a te: scrivi «ok pacchetto 10 negozi». Oppure rispondi «sì» qui. Scrivi «ok pacchetto 10 negozi» di nuovo."), ["ok pacchetto 10 negozi", "sì"]);
  assert.deepEqual(risposteSuggerite("scrivi «ok [n]» per approvare, o dimmi «<nome>»"), []);
  assert.deepEqual(risposteSuggerite(null), []);
  // L'alternativa nella stessa frase conta; quella in un'altra frase, senza «scrivi», no.
  assert.deepEqual(risposteSuggerite("Scrivi «ok giri 10 negozi nuovi» per far partire il messaggio, oppure «aspetta» se vuoi rivederli."), ["ok giri 10 negozi nuovi", "aspetta"]);
  assert.deepEqual(risposteSuggerite("Scrivi «ok giri». Il cliente ha detto «aspetta» al telefono, o «domani»."), ["ok giri"]);
});

test("l'errore tecnico si dice in parole", () => {
  assert.match(paroleErrore("la routine non è partita (codice 401): Invalid bearer token"), /chiave della routine/);
  assert.match(paroleErrore("L'AD non ha consegnato il compito: l'AD non ha risposto in tempo."), /non ha risposto in tempo/);
  assert.equal(paroleErrore("Un errore scritto bene."), "Un errore scritto bene.");
});

test("la posta: nuove solo le risposte arrivate dopo la prima visita e non ancora aperte", () => {
  const c = [
    { id: "a", stato: "fatto", aggiornato: "2026-12-09T20:00:00Z" },
    { id: "b", stato: "fatto", aggiornato: "2026-12-09T22:00:00Z" },
    { id: "c", stato: "in_corso", aggiornato: "2026-12-09T22:05:00Z" },
    { id: "d", stato: "errore", aggiornato: "2026-12-09T22:10:00Z" },
  ];
  assert.deepEqual(nonLette(c, new Set(), "2026-12-09T21:00:00Z").map((x) => x.id), ["b", "d"]);
  assert.deepEqual(nonLette(c, new Set(["b"]), "2026-12-09T21:00:00Z").map((x) => x.id), ["d"]);
  assert.deepEqual(appenaArrivate([{ id: "c", stato: "in_corso" }, { id: "b", stato: "fatto" }], [{ id: "c", stato: "fatto" }, { id: "b", stato: "fatto" }]).map((x) => x.id), ["c"]);
  assert.deepEqual(appenaArrivate(null, [{ id: "c", stato: "fatto" }]), [], "alla prima lettura niente è «appena arrivato»");
});

test("durata e titoli", () => {
  assert.equal(durata("2026-12-09T21:47:10Z", "2026-12-09T21:59:08Z"), "in 12 minuti");
  assert.equal(durata("2026-12-09T20:00:00Z", "2026-12-09T21:05:00Z"), "in un'ora e 5 minuti");
  assert.equal(durata("x", "y"), null);
  assert.deepEqual(titoliDi(SEO), ["Il punto adesso", "1. Cosa hanno fatto"]);
});
