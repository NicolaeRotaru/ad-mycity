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
import { anteprima, appenaArrivate, chiedeQualcosa, daSegnareLetta, durata, esitoDi, leggiPunto, nonLette, paroleErrore, risposteSuggerite, titoliDi } from "./ufficio/risposta.ts";
import { leggiCompito } from "./ufficio/compito.ts";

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
  // le forme del «niente» che il collaudo del 9/12 ha trovato scambiate per una richiesta
  for (const f of ["per ora niente.", "Al momento nulla.", "zero.", "non devi fare niente.", "non c'è niente da firmare.", "Non c’è niente.", "Non serve.", "«niente».", "no.", "—"])
    assert.equal(chiedeQualcosa(f), false, f);
  // e le richieste vere che cominciano come un «no» restano richieste
  for (const f of ["nota: serve la tua firma.", "nominare il commercialista entro venerdì.", "nessuno l'ha ancora firmato: firmalo tu."]) assert.equal(chiedeQualcosa(f), true, f);
  // il collaudo del 10/12: guardare solo l'inizio nascondeva queste sei richieste, che cominciano come un «niente»
  for (const f of [
    "non devi fare altro che firmare la bozza",
    "non c'è fretta, ma entro venerdì firma",
    "oggi niente, domani firma il contratto",
    "non ti chiedo soldi: solo un «sì»",
    "non ho bisogno di altro che della tua firma",
    "zero dubbi: firma tu",
  ])
    assert.equal(chiedeQualcosa(f), true, f);
  // e queste restano «niente»: una spiegazione dopo il niente non è una richiesta
  for (const f of ["niente di urgente. Se vuoi, più avanti ne parliamo.", "niente, era un saluto.", "Per ora niente: ti scrivo io quando serve.", "Nessuna firma."])
    assert.equal(chiedeQualcosa(f), false, f);
});

test("dopo un «niente» la richiesta all'infinito resta una richiesta, e i «niente» comuni restano niente", () => {
  // Il terzo collaudo del 10/12: 13 richieste su 30 scritte all'infinito si leggevano «Fatto», e 18 «niente» su 75
  // diventavano «Tocca a te». L'AD scrive spesso il «Tocca a te» all'infinito («unire la #259», «decidere se…»).
  for (const f of [
    "Niente di urgente: unire la PR quando vuoi.",
    "Niente, solo unire la #1297.",
    "Niente di urgente. Mi serve il tuo sì sul testo entro domani.",
    "Niente, solo dirmi se procedo.",
    "Nessuna firma: basta un tuo «ok» in chat.",
    "Niente per adesso, poi però dovrai dare l'ok.",
    "Niente: però va accesa la chiave.",
    "Nulla da firmare; c'è da inserire il codice nel pannello.",
  ])
    assert.equal(chiedeQualcosa(f), true, f);
  for (const f of [
    "Niente oggi.",
    "Niente adesso.",
    "Nessun intervento.",
    "Nessuna decisione da prendere.",
    "Niente da segnalare.",
    "Niente da approvare.",
    "Niente in sospeso.",
    "Niente: la PR la unisco io.",
    "Nessuna risposta richiesta.",
    "Non ti serve fare niente.",
  ])
    assert.equal(chiedeQualcosa(f), false, f);
});

test("«**Tocca a te:**» da solo sulla riga, col testo dopo una riga vuota, resta una richiesta", () => {
  for (const testo of ["Il punto adesso\n\n**Tocca a te:**\n\nfirma la bozza.", "Il punto adesso\n\n- **Tocca a te:**\n\n  - firma la bozza", "**Tocca a te**:\nfirma la bozza."]) {
    const p = leggiPunto(testo);
    assert.ok(p.toccaATe && /firma la bozza/.test(p.toccaATe), `${JSON.stringify(testo)} → ${JSON.stringify(p.toccaATe)}`);
    assert.equal(esitoDi({ stato: "fatto", risposta: testo }).parola, "Tocca a te", JSON.stringify(testo));
  }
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

// Il collaudo del 9/12: una risposta corta (fino a 400 lettere) arrivava all'elenco schiacciata su una riga sola, e
// l'elenco diceva «Fatto» a una risposta che chiedeva qualcosa a Nicola. La prova passa dalla porta vera, leggiCompito,
// cioè dalla stessa strada che fa la riga della coda prima di arrivare all'elenco.
test("una risposta corta arriva all'elenco intera: «Tocca a te» resta «Tocca a te»", () => {
  const riga = (risultato: string) => ({
    id: "11111111-1111-4111-8111-111111111111",
    created_at: "2026-12-09T21:00:00Z",
    updated_at: "2026-12-09T21:05:00Z",
    stato: "fatto",
    richiesta: "[ufficio] Compito di Nicola per «vendite»\nIl compito:\nprepara il messaggio",
    risultato,
  });
  const corta = "Il punto adesso\n\nFatto: ho preparato il messaggio per il fornaio.\n\nIn corso: niente.\n\nTocca a te: scrivi «ok fornaio» per mandarlo.\n";
  assert.ok(corta.length < 400, "è proprio una risposta corta");
  const c = leggiCompito(riga(corta))!;
  assert.equal(esitoDi(c).parola, "Tocca a te");
  assert.deepEqual(risposteSuggerite(c.risposta ?? c.esito ?? ""), ["ok fornaio"]);
  const saluto = leggiCompito(riga(CIAO))!;
  assert.equal(esitoDi(saluto).parola, "Fatto");
  assert.match(anteprima(saluto), /^il compito delle 17:41/);
});

// Il collaudo del 9/12: aprire un compito mentre era in viaggio lo segnava letto, e la risposta arrivava già letta.
test("un compito aperto mentre è in viaggio non è letto: lo diventa quando la risposta arriva col lettore aperto", () => {
  const inViaggio = [{ id: "a", stato: "in_corso" }];
  const arrivata = [{ id: "a", stato: "fatto" }];
  assert.equal(daSegnareLetta("a", inViaggio, new Set()), null, "in viaggio non c'è niente da leggere");
  assert.equal(daSegnareLetta("a", arrivata, new Set()), "a", "la risposta è arrivata e il lettore è aperto lì");
  assert.equal(daSegnareLetta("a", arrivata, new Set(["a"])), null, "già letta");
  assert.equal(daSegnareLetta(null, arrivata, new Set()), null);
  assert.equal(daSegnareLetta("a", null, new Set()), null, "coda non letta: niente da segnare");
  // e la posta conta la risposta arrivata dopo che il compito era stato aperto in viaggio
  const letti = new Set<string>();
  const id = daSegnareLetta("a", inViaggio, letti);
  if (id) letti.add(id);
  assert.equal(nonLette([{ id: "a", stato: "fatto", aggiornato: "2026-12-09T22:00:00Z" }], letti, "2026-12-09T20:00:00Z").length, 1);
});

test("un «niente» largo vale solo se la frase finisce lì; dopo, chi chiede con un verbo resta «Tocca a te»", () => {
  // Il quarto controllo del 10/12, su frasi nuove: allargare le forme del «niente» («nessun problema», «niente oggi»)
  // aveva fatto passare a «Fatto» 13 richieste che prima si vedevano. Nel dubbio vince «chiede qualcosa».
  for (const f of [
    "Niente oggi, domani carica le foto del pane.",
    "Nessun problema: carica tu le foto entro venerdì.",
    "Niente adesso; più tardi serve la tua password.",
    "Niente per oggi. Domani attiva la chiave Stripe.",
    "Nessuno: devi solo leggere la bozza.",
    "Niente di bloccante: quando puoi leggi la sezione 3.",
    "Niente di urgente: prova il nuovo tasto dal telefono.",
    "Nessuna decisione: verifica solo che il link funzioni.",
    "Niente di urgente: mettila online quando vuoi.",
    "Niente, ma la chiave va attivata.",
    "Niente da firmare: serve solo il tuo via.",
    "Niente di urgente: sistemare la scheda quando puoi.",
    "Niente di urgente: entra in Netsons e cambia le due righe.",
    "Niente di urgente: accendila quando torni.",
    "Niente, solo pagare la fattura di Netsons.",
    "Niente da firmare: carica solo le foto.",
  ])
    assert.equal(chiedeQualcosa(f), true, f);
  // e i verbi nuovi non scattano quando raccontano cosa fa la squadra
  for (const f of ["Niente, ho già sistemato tutto io.", "Niente: n8n la accende da solo ogni mattina.", "Niente: lo inserirò io domani.", "Niente: il tuo ok di ieri basta.", "Niente: il sistema lo fa da solo."])
    assert.equal(chiedeQualcosa(f), false, f);
});
