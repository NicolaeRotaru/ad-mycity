#!/usr/bin/env node
// LE PROVE DELLA REGOLA COMUNE DEI PREZZI — cervello/listino-registro.mjs (terza passata sul listino, 06/12/2026).
//
// IL DIFETTO CHE TENGONO (grave, nato nella seconda passata). `importiFuoriListino` saltava la frase INTERA se
// nominava un concorrente o un incasso: `if (CONCORRENTI.test(t) || INCASSO.test(t)) return [];`. Bastava nominare
// Glovo o un'agenzia accanto a un canone sbagliato per farlo passare, nella proposta al cliente e nel foglio della
// visita. Le cinque frasi del secondo collaudo, copiate come sono, erano rosse col codice di 61988abef e verdi dopo:
//   «Con SDG Agenzia l'abbonamento costa 200 € al mese» · «Rispetto a Glovo, l'abbonamento costa 150 € al mese» ·
//   «L'abbonamento costa 200 € al mese: si ripaga con l'incasso di 3 colazioni al giorno» ·
//   «Un'agenzia vi chiede 1.500 €, noi 300 € al mese» · «Glovo prende il 30%, noi l'abbonamento a 250 € al mese».
// La cura: si guarda di chi è ogni importo. Quello del concorrente o dell'incasso del negozio non si giudica;
// quello legato ad abbonamento, canone o «noi» sì. Rimettendo la riga che salta la frase intera, le prove
// «rosse» qui sotto tornano verdi e falliscono.
//
// Le frasi oneste devono restare verdi: un freno che suona su «Glovo prende il 30%» si impara a zittire.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { importiFuoriListino, percentualiFuoriListino, fasciaVecchiaNominata, listinoDalRegistro, listinoInParole, senzaLimiteNelListino, senzaLimiteIn } from '../listino-registro.mjs';
import { controlla, canoniDalRegistro, pagamentoDalRegistro } from '../scheda-cliente.mjs';
import { difettiKitVisita, fattiDalRegistro } from '../kit-visita-check.mjs';

const RADICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leggi = (p) => JSON.parse(fs.readFileSync(path.join(RADICE, p), 'utf8'));
const REGISTRO = leggi('MyCity-Vault/90-Memoria-AI/registro-fatti.json');
const CANONI = canoniDalRegistro(REGISTRO);
const PAGAMENTO = pagamentoDalRegistro(REGISTRO);
const FATTI = fattiDalRegistro(REGISTRO);
const CANONE = CANONI.abbonamento / 100;
const DATI = leggi('consegne/clienti/2026-11-26-ora-del-gusto/dati.json');

/** Gli errori di prezzo della proposta di Ora del Gusto con `frase` nel perché per il cliente. */
const nellaProposta = (frase) => {
  const d = JSON.parse(JSON.stringify(DATI));
  d.perche_consigliato_cliente = frase;
  return controlla(d, CANONI, PAGAMENTO).filter((e) => e.startsWith('prezzo'));
};
const nellaVisita = (frase) => difettiKitVisita(frase, FATTI).filter((d) => d.regola === 'canone');

// Le cinque frasi del secondo collaudo, copiate come sono.
const DEL_COLLAUDO = [
  'Con SDG Agenzia l’abbonamento costa 200 € al mese',
  'Rispetto a Glovo, l’abbonamento costa 150 € al mese',
  'L’abbonamento costa 200 € al mese: si ripaga con l’incasso di 3 colazioni al giorno',
  'Un’agenzia vi chiede 1.500 €, noi 300 € al mese',
  'Glovo prende il 30%, noi l’abbonamento a 250 € al mese',
];
// Le varianti vicine, scritte come le scrive chiunque: il concorrente nominato per paragone, dopo il prezzo, o in
// un'altra parte della frase; l'incasso nella stessa parte del canone.
const VARIANTI = [
  'Rispetto a un’agenzia costa 300 € al mese',
  'Costa 300 € al mese, meno di un’agenzia',
  'SDG Agenzia costa 200 € al mese',
  'Glovo prende il 30%; per i servizi si pagano 300 € al mese',
  'Si ripaga con l’incasso di 3 colazioni: l’abbonamento è 200 € al mese',
  'L’abbonamento da 200 € al mese si ripaga con l’incasso di 3 colazioni',
  'Meno di Glovo: 250 € al mese, e niente percentuale',
  'Un’agenzia chiede 1.500 € al mese, mentre noi 300 € al mese',
];
const ONESTE = [
  'Glovo prende il 30%: noi niente sul venduto in negozio',
  'Un’agenzia vi chiede 1.500 €',
  'Un’agenzia mi chiede 1.500 € al mese.',
  `L’abbonamento costa ${CANONE} € al mese: si ripaga con l’incasso di 3 colazioni al giorno`,
  `Con tre colazioni in più al giorno incassate 4,50 € al giorno, e l’abbonamento resta ${CANONE} € al mese`,
  `Un’agenzia vi chiede 1.500 €, noi ${CANONE} € al mese e il primo mese è gratis`,
  'Glovo vi toglie il 30% e 2 € a consegna.',
  'Il canone di Glovo è 300 € al mese, il nostro no: si parte gratis.',
];

test('le cinque frasi del collaudo, e le loro varianti, sono rosse nella regola comune, nella proposta e nel foglio della visita', () => {
  assert.equal(CANONE, 100, 'il registro vero dà ancora 100 euro al mese: se è cambiato, le frasi qui sotto vanno rilette');
  for (const f of [...DEL_COLLAUDO, ...VARIANTI]) {
    assert.ok(importiFuoriListino(f, CANONE).length > 0, `regola comune: «${f}» doveva avere un importo fuori listino`);
    assert.ok(nellaProposta(f).length > 0, `proposta: «${f}» doveva fermare la proposta`);
    assert.ok(nellaVisita(f).length > 0, `foglio della visita: «${f}» doveva essere rosso per il canone`);
  }
});

test('le frasi oneste su un concorrente o un incasso restano verdi, nella proposta e nel foglio della visita', () => {
  for (const f of ONESTE) {
    assert.deepEqual(importiFuoriListino(f, CANONE), [], `regola comune: «${f}» è onesta`);
    assert.deepEqual(nellaProposta(f), [], `proposta: «${f}» è onesta`);
    assert.deepEqual(nellaVisita(f), [], `foglio della visita: «${f}» è onesta`);
  }
});

test('l’importo del concorrente resta fuori anche quando nella stessa frase c’è il nostro canone giusto', () => {
  const x = importiFuoriListino(`Un’agenzia vi chiede 1.500 € al mese, l’abbonamento ${CANONE} € al mese`, CANONE);
  assert.deepEqual(x, [], JSON.stringify(x));
  // E il nostro sbagliato si vede anche se il concorrente viene dopo.
  const y = importiFuoriListino('L’abbonamento è 300 € al mese, Glovo invece il 30%', CANONE);
  assert.deepEqual(y.map((v) => v.importo), ['300 €']);
});

// ——— Quarta passata (06/12/2026, Nicola: «Continua»): i due punti. Chi sta prima dei due punti possiede l'importo
// che viene dopo. Il grave del terzo collaudo: «Abbonamento: 120 € al mese (Glovo vi prende il 30%)» passava,
// perché nella parte dopo i due punti la parola più vicina al 120 era Glovo.
const DUE_PUNTI_ROSSE = [
  'Abbonamento: 120 € al mese (Glovo vi prende il 30%)',
  'Abbonamento: 120 € al mese e Glovo vi prende il 30%',
  'Il canone: 150 € al mese (un’agenzia ne chiede 1.500)',
  'Prezzo dell’abbonamento: 200 € al mese, Glovo invece il 30%',
];
// Le etichette dei concorrenti («Un’agenzia: 1.500 €», «Glovo: il 30%») restano rosse apposta: vedi il terzo giro
// qui sotto. Le frasi oneste si scrivono senza i due punti.
const DUE_PUNTI_ONESTE = [
  `Abbonamento: ${CANONE} € al mese (Glovo vi prende il 30%)`,
  'Un’agenzia chiede 1.500 € al mese, e nessun risultato garantito',
];

test('i due punti: l’importo dopo i due punti è di chi sta prima, nella regola comune, nella proposta e nel foglio della visita', () => {
  for (const f of DUE_PUNTI_ROSSE) {
    assert.ok(importiFuoriListino(f, CANONE).length > 0, `regola comune: «${f}» doveva avere un importo fuori listino`);
    assert.ok(nellaProposta(f).length > 0, `proposta: «${f}» doveva fermare la proposta`);
    assert.ok(nellaVisita(f).length > 0, `foglio della visita: «${f}» doveva essere rosso per il canone`);
  }
  for (const f of DUE_PUNTI_ONESTE) {
    assert.deepEqual(importiFuoriListino(f, CANONE), [], `regola comune: «${f}» è onesta`);
    assert.deepEqual(nellaProposta(f), [], `proposta: «${f}» è onesta`);
    assert.deepEqual(nellaVisita(f), [], `foglio della visita: «${f}» è onesta`);
  }
  // La percentuale di un concorrente detta senza i due punti resta sua.
  assert.deepEqual(percentualiFuoriListino('Glovo prende il 30% su ogni ordine', 10), []);
});

// ——— Il collaudo della quarta passata (06/12/2026) ha bocciato la prima versione dei due punti. Un'etichetta è solo
// un nome breve che comincia con chi possiede («Glovo:», «Il canone mensile:»), e vince sulla prima cifra dopo i due
// punti. Prima: «Dimentica Glovo: 120 € al mese» dava il 120 a Glovo e passava; «Abbonamento mensile: 120 € (Glovo…)»
// lo dava a Glovo per vicinanza e passava.
const ETICHETTE_FINTE_ROSSE = [
  'Un’agenzia vi chiede 1.500 € al mese: qui bastano 120 € al mese.',
  'Dimentica Glovo: 120 € al mese e i clienti restano tuoi.',
  'Altro che agenzia: 150 € al mese, tutto compreso.',
  'Abbonamento mensile: 120 € (Glovo vi prende il 30%)',
  'Il canone mensile: 150 € (un’agenzia 1.500)',
];
const PERCENTUALI_DOPO_UNA_FRASE_ROSSE = [
  'Glovo vi prende il 30% su ogni ordine: qui solo il 15% sui prodotti venduti.',
  'Basta commissioni di Glovo: il 15% sugli ordini e basta.',
  'Glovo prende il 30%: con l’app di Piacenza il 15% sugli ordini.',
];

test('i due punti dopo una frase non danno un padrone: il nostro prezzo sbagliato resta rosso', () => {
  for (const f of ETICHETTE_FINTE_ROSSE) {
    assert.ok(importiFuoriListino(f, CANONE).length > 0, `regola comune: «${f}» doveva avere un importo fuori listino`);
    assert.ok(nellaProposta(f).length > 0, `proposta: «${f}» doveva fermare la proposta`);
  }
  for (const f of PERCENTUALI_DOPO_UNA_FRASE_ROSSE) {
    assert.ok(percentualiFuoriListino(f, 10).length > 0, `«${f}»: il 15% è nostro, doveva essere fuori listino`);
  }
  // «Noi:» è un'etichetta nostra anche per la regola del «noi»: il 120 si giudica, il 1.500 dell'agenzia no.
  assert.deepEqual(importiFuoriListino('Noi: 120 €, un’agenzia: 1.500 €', CANONE).map((v) => v.importo), ['120 €']);
});

// ——— Quarta passata, il terzo giro del collaudo (06/12/2026) ha bocciato anche la seconda regola. Ogni etichetta
// che dava la cifra a un concorrente o all'incasso apriva un buco: complementi («Glovo a parte», «Un’agenzia in
// meno»), noi detti come agenzia («L’agenzia di quartiere»), maiuscole («GLOVO ADDIO»). Adesso l'etichetta rende
// nostra una cifra e non la regala mai. Le parentesi tolgono un padrone solo a chi ha una cifra sua lì dentro.
const ETICHETTE_SBAGLIATE_ROSSE = [
  'Incassa di più: 120 € al mese e i clienti restano tuoi.',
  'Guadagna tempo: 120 € al mese, al resto pensiamo noi.',
  'Agenzie care: 150 € al mese da noi, tutto compreso.',
  'Agenzia SDG: 120 € al mese.',
  'Agenzia SDG: 120 € al mese e un’agenzia normale 1.500 €',
  'Prezzo: 120 € al mese (Glovo vi prende il 30%)',
  'Abbonamento: 120 € al mese per un supermercato',
  'Il nostro confronto: 120 € al mese con noi, 1.500 € con un’agenzia',
  'Abbonamento: 120 € al mese con Glovo invece paghi il 30%',
  // Il terzo giro, copiate come le ha scritte il collaudo.
  'Glovo a parte: 120 € al mese e i clienti restano tuoi.',
  'Un’agenzia in meno: 120 € al mese, tutto compreso.',
  'L’agenzia di quartiere: 120 € al mese, tutto compreso.',
  'Un’agenzia per il tuo negozio: 120 € al mese',
  'Incasso al sicuro: 120 € al mese e il negozio è online.',
  'AGENZIE CARE: 150 € al mese e pensiamo a tutto.',
  'L’AGENZIA IN TASCA: 120 € AL MESE',
  'Agenzia 1.500 € al mese contro 120 € (MyCity)',
  'Agenzia per i social: 120 € al mese (la nostra, SDG).',
  'Abbonamento: 120 € al mese con un’agenzia vera dietro.',
  'Il nostro abbonamento: 120 € al mese su Glovo non lo trovi.',
  // Il quarto giro: la parentesi spezzata da una virgola o dai due punti si legge intera, «Prezzo pieno:» entra
  // nella gara, un'etichetta nostra può avere fino a otto parole.
  'Abbonamento — 120 € al mese (Glovo: il 30%)',
  'Costo mensile: 120 € (Glovo, invece, il 30%)',
  '“Abbonamento”: 120 € al mese (Glovo, il 30%)',
  'Prezzo al mese: 120 € (Glovo vi prende un terzo di ogni ordine)',
  'Prezzo pieno: 120 € al mese e Glovo vi prende il 30%',
  'Il nostro abbonamento per il tuo negozio: 120 € al mese e Glovo il 30%',
];
// Il quarto giro: la parentesi col conto toglieva anche l'incasso, e su una nostra percentuale vinceva il
// concorrente lontano. [frase, la nostra percentuale sbagliata]
const PERCENTUALI_COL_CONTO_ROSSE = [
  ['Solo il 15% sugli ordini (15 € ogni 100 € incassati) e non il 30% che vi prende Glovo.', '15%'],
  ['Paghi il 15% sui prodotti venduti (150 € su 1.000 € di vendite) invece del 30% di Glovo.', '15%'],
  ['Il 15% sugli ordini (150 € su 1.000 € di vendite) contro il 30% (Glovo).', '15%'],
  ['Commissione del 15% sugli ordini (300 € su 2.000 € di incasso) mentre Just Eat vuole il 30%.', '15%'],
  ['Il 20% sui prodotti venduti (200 € su 1.000 € di fatturato) e non il 35% di Deliveroo.', '20%'],
];
const PERCENTUALI_SBAGLIATE_ROSSE = [
  'Glovo addio: il 15% sugli ordini e basta.',
  'Glovo: il 30% sugli ordini e il 15% sui prodotti venduti tramite MyCity',
  'GLOVO ADDIO: il 15% sugli ordini e basta.',
  'L’agenzia di quartiere: il 15% sui prodotti venduti, niente sul resto.',
  'Sugli ordini: 15% (MyCity) contro il 30% di Glovo',
  'Glovo vi prende il 30% e solo il 15% (con MyCity) sui prodotti venduti.',
  // Il nostro nome conta anche dentro una parentesi con le sue cifre. (Senza virgole: la virgola spezza la frase.)
  'Il 15% sugli ordini (noi dal 2027 il 10%) contro il 30% di Glovo',
];
const TITOLI_ONESTI_VERDI = [
  'MyCity vs Glovo: il 30% sugli ordini con Glovo, il 10% con noi.',
  'MyCity contro Glovo: 30% sugli ordini a Glovo, 10% a MyCity.',
  'I nostri numeri: il 30% sugli ordini lo prende Glovo, noi il 10%.',
  'Il nostro confronto: 1.500 € al mese per un’agenzia, 100 € con noi.',
  'Noi a confronto: il 30% sugli ordini lo trattiene Glovo, il 10% noi.',
  'Listino a confronto: il 30% sugli ordini lo prende Glovo, il 10% MyCity.',
  // Noi e un concorrente nello stesso titolo: nessuna etichetta.
  'MyCity e Glovo: il 30% sugli ordini lo prende Glovo, il 10% noi.',
  // L'etichetta presenta solo la prima cifra: il 30% dopo il canone è di Glovo.
  'Noi: 100 € al mese e il 30% lo prende Glovo sugli ordini.',
  // Una parentesi senza cifre è un cartellino: dice di chi è la cifra accanto.
  'Commissione: 30% (Glovo), 10% (MyCity).',
  'Sugli ordini si paga il 30% (Glovo) oppure il 10% (MyCity).',
  'Abbonamento mensile: 5,99 € (Glovo Prime) contro 100 € (MyCity)',
  'Commissione media delle app: 30% sugli ordini (Glovo 2025)',
  // L'incasso fra parentesi resta padrone, e «Costo» senza il nostro nome non vince da solo.
  'Con gli ordini online: + 450 € al mese (incasso stimato su 30 ordini)',
  'Costo stimato del negozio: 450 € al mese di incasso in più',
  'Il 10% sugli ordini (100 € su 1.000 € di vendite) invece del 30% di Glovo.',
];

test('un’etichetta rende nostra una cifra e non la regala mai: complementi, maiuscole e verbi restano rossi', () => {
  for (const f of ETICHETTE_SBAGLIATE_ROSSE) {
    assert.ok(importiFuoriListino(f, CANONE).length > 0, `«${f}»: il prezzo è nostro e sbagliato, doveva essere rosso`);
  }
  for (const f of PERCENTUALI_SBAGLIATE_ROSSE) {
    assert.ok(percentualiFuoriListino(f, 10).map((v) => v.importo).includes('15%'), `«${f}»: il 15% è nostro`);
  }
  for (const [f, nostra] of PERCENTUALI_COL_CONTO_ROSSE) {
    assert.ok(percentualiFuoriListino(f, 10).map((v) => v.importo).includes(nostra), `«${f}»: il ${nostra} è nostro`);
  }
});

test('una riga lunga con duemila parentesi aperte si giudica in fretta', () => {
  // Qui ci vogliono circa 0,2 secondi. La prima versione della quarta passata ci metteva 13 secondi su 500 pezzi,
  // quella di partenza 23 su 1.000. Senza la memoria delle parti servono 3 secondi, senza il tetto dei 60 caratteri 17.
  const riga = 'Abbonamento al mese ' + '(Glovo 15% sugli ordini '.repeat(2000);
  const inizio = Date.now();
  percentualiFuoriListino(riga, 10);
  importiFuoriListino(`${riga} 120 € al mese`, CANONE);
  const ms = Date.now() - inizio;
  assert.ok(ms < 2000, `ci ha messo ${ms} ms: il conto rifatto per ogni cifra è tornato`);
});

// Il quinto collaudo (6/12): il paragone si cerca negli ultimi 80 caratteri prima del concorrente. Con una fila
// di 75 spazi fra «rispetto a» e «Glovo» la finestra finiva negli spazi, Glovo si prendeva la cifra e una frase
// rossa prima della quarta passata tornava verde. Adesso gli spazi di fila contano come uno solo.
test('una fila di spazi fra «rispetto a» e il concorrente non nasconde il paragone', () => {
  const spazi = ' '.repeat(75);
  assert.deepEqual(percentualiFuoriListino(`Rispetto a${spazi}Glovo il 15% sugli ordini.`, 10).map((v) => v.importo), ['15%']);
  assert.deepEqual(percentualiFuoriListino(`Invece di${spazi}un${spazi}Glovo il 15% sugli ordini.`, 10).map((v) => v.importo), ['15%']);
  assert.ok(importiFuoriListino(`Rispetto a${'\t'.repeat(75)}Glovo costa 150 € al mese l’abbonamento.`, CANONE).length > 0);
});

test('un titolo di confronto o d’argomento, e un cartellino fra parentesi, non rubano la cifra del concorrente', () => {
  for (const f of TITOLI_ONESTI_VERDI) {
    const canone = 100; // il canone di queste frasi: «100 € con noi»
    assert.deepEqual(importiFuoriListino(f, canone), [], `«${f}»: gli importi sono del concorrente o giusti`);
    assert.deepEqual(percentualiFuoriListino(f, 10), [], `«${f}»: il 30% è del concorrente`);
  }
});

test('la parentesi: chi sta dentro con una cifra sua non possiede le cifre fuori, chi sta fuori sì', () => {
  // Dentro → fuori: Glovo fra parentesi non si prende il nostro canone sbagliato.
  assert.deepEqual(importiFuoriListino('Abbonamento: 120 € al mese (Glovo vi prende il 30%)', CANONE).map((v) => v.importo), ['120 €']);
  // Fuori → dentro: frasi vere del repo (consegne/sdg-premium/analisi.md, l'archivio delle ricerche).
  assert.deepEqual(importiFuoriListino(`L'abbonamento a ${CANONE} € costa circa un ventesimo di un'agenzia completa (oltre 2.000 € al mese secondo Cronoshare).`, CANONE), []);
  assert.deepEqual(percentualiFuoriListino('Glovo trattiene il 25-35% per ordine (media 30%) ai negozi.', 10), []);
  assert.deepEqual(percentualiFuoriListino('La nostra commissione è il 10% (Glovo trattiene in media il 30%).', 10), []);
});

// ——— Terza passata, minori (nuovo 5 del secondo collaudo): un prezzo senza il simbolo, una percentuale diversa
// da quella del registro, le tre fasce nominate senza articolo.

test('un canone scritto senza € («a 300 al mese») è un prezzo; «circa 30 al mese» e «fino a 10 al mese» no', () => {
  for (const f of ['L’abbonamento Premium a 300 al mese', 'L’abbonamento costa 300 al mese', 'Il canone: 250 al mese']) {
    assert.ok(importiFuoriListino(f, CANONE).length > 0, `«${f}» doveva essere fuori listino`);
  }
  for (const f of ['Una storia al giorno, circa 30 al mese.', 'Video: fino a 10 al mese.', `L’abbonamento costa ${CANONE} al mese.`, 'Con la versione gratis 15 contenuti, circa 4 a settimana, e 30 foto al mese.']) {
    assert.deepEqual(importiFuoriListino(f, CANONE), [], `«${f}» non è un prezzo sbagliato`);
  }
});

test('una percentuale sul venduto diversa da quella del registro è rossa; quelle dei concorrenti e le statistiche no', () => {
  const pc = FATTI.commissione;
  assert.equal(pc, 10);
  for (const f of ['Il 15% su quello che vendi.', 'Prendiamo il 12% sugli ordini.', 'Sui prodotti venduti tramite MyCity il 20%.']) {
    assert.ok(percentualiFuoriListino(f, pc).length > 0, `«${f}» doveva essere rossa`);
  }
  for (const f of [`Il ${pc}% sui prodotti venduti tramite MyCity.`, 'Glovo prende il 30% su ogni ordine.', 'Il 70% dei clienti cerca il negozio su Google.', 'Le vendite del sabato crescono del 15%.', 'Un’agenzia vi prende il 25% sul venduto, noi il 10%.']) {
    assert.deepEqual(percentualiFuoriListino(f, pc), [], `«${f}» è giusta`);
  }
});

test('le tre fasce si riconoscono anche senza articolo, con la parola che le annuncia o col prezzo accanto', () => {
  for (const f of ['Con la fascia Business hai i video.', 'Scegli l’abbonamento Business.', 'L’abbonamento Premium a 300 al mese.', 'Vi consigliamo l’abbonamento Premium.', 'Business 200 €', 'Premium: 300 € al mese', 'Base, Business o Premium: scegli tu.', 'Il pacchetto Premium comprende tutto.']) {
    assert.ok(fasciaVecchiaNominata(f), `«${f}» nomina una fascia di prima`);
  }
  for (const f of ['La scheda Google Business la sistemiamo noi.', 'Colleghiamo la pagina a Meta Business Suite.', 'Rispondi su WhatsApp Business.', 'Base croccante e crema al pistacchio.', 'Un caffè di qualità premium.', 'Una base solida per il 2027.']) {
    assert.equal(fasciaVecchiaNominata(f), null, `«${f}» non nomina le fasce di prima`);
  }
});

// ——— Terza passata, minore n.11 del primo collaudo: la mappa dell'azienda aveva «100 euro» scritto fisso nel
// programma e «il 10% sugli ordini che porta lui». Adesso le sue righe sui prezzi nascono da `listinoInParole`, che
// legge il registro: con un canone diverso nel registro, la mappa dice il canone nuovo.
test('il listino detto in parole (la mappa dell’azienda) segue il registro, e dice il 10% sui prodotti venduti tramite MyCity', () => {
  const listino = listinoDalRegistro(REGISTRO);
  const oggi = listinoInParole(listino);
  // Dal 06/12/2026 alle 23:05 (tabella dei limiti firmata da Nicola) l'abbonamento non è più «tutto illimitato»:
  // vale N volte la versione gratis, e N si legge dal registro.
  assert.equal(typeof listino.fattore, 'number', 'il registro vero dice «N volte la versione gratis»');
  assert.match(oggi.servizi, new RegExp(`l'abbonamento costa ${CANONE} euro al mese e vale ${listino.fattore} volte la versione gratis, col primo mese gratis\\.`));
  assert.match(oggi.servizi, /Tutti e due i livelli dei servizi hanno un limite al mese/);
  assert.match(oggi.sdg, new RegExp(`l'abbonamento da ${CANONE} euro al mese$`));
  assert.match(oggi.commissione, new RegExp(`Sui prodotti venduti tramite MyCity resta il ${FATTI.commissione}%`));
  const altro = listinoInParole({ canone: 120, commissione: 12, primoMeseGratis: false, fattore: 7 });
  assert.match(altro.servizi, /costa 120 euro al mese e vale 7 volte la versione gratis\.$/, 'senza il primo mese gratis nel registro, la pagina non lo promette');
  for (const x of [oggi, altro, listinoInParole({ canone: 120, commissione: 12, primoMeseGratis: true, fattore: null })]) {
    assert.equal(senzaLimiteIn(`${x.servizi} ${x.sdg} ${x.commissione}`), null, `nessuna parola «senza limite» nel listino detto in parole: «${x.servizi}»`);
  }
  assert.match(listinoInParole({ canone: 120, commissione: 12, primoMeseGratis: true, fattore: null }).servizi, /limiti più alti che il registro oggi non dice/, 'un fattore che il registro non dice non si inventa');
  assert.doesNotMatch(`${altro.servizi} ${altro.sdg}`, /\b100\b/);
  assert.match(altro.commissione, /il 12%/);
  const muto = listinoInParole({ canone: null, commissione: null });
  assert.doesNotMatch(`${muto.servizi} ${muto.sdg} ${muto.commissione}`, /\d+\s*(?:euro|%)/, 'un prezzo che il registro non dice non si inventa');
  assert.match(muto.servizi, /non dice/);
});

// ——— La tabella dei limiti (Nicola, 06/12/2026 alle 23:05). Fino a quel giorno l'abbonamento era «tutto
// illimitato» e la regola guardava solo la versione gratis: «Gratis per sempre, o tutto illimitato a 100 € al
// mese» passava in tutti e tre i controlli. Adesso è rossa per tutti e due i livelli. Le frasi che dicono «senza
// limiti» di altro (la vetrina, gli orari, Glovo Prime, la manleva) o che lo negano restano verdi: un freno che
// suona sulla verità si impara a zittire.
const ROSSE_ILLIMITATO = [
  'Gratis per sempre, o tutto illimitato a 100 € al mese.',
  'Tutto illimitato, con l’abbonamento.',
  'L’abbonamento costa 100 € al mese, tutto illimitato.',
  'Non pagate niente e avete tutto illimitato con l’abbonamento.',
  'Video illimitati a 100 € al mese.',
  'Non c’è nessun limite con l’abbonamento.',
  'Con l’abbonamento storie senza limiti e contenuti sempre a disposizione.',
  'La versione gratis: foto e video illimitati, per sempre.',
];
const VERDI_ILLIMITATO = [
  'L’abbonamento non è illimitato: vale 10 volte la versione gratis.',
  'L’abbonamento non è più senza limiti: ha un limite al mese anche lui.',
  'Su MyCity vendi senza limiti di prodotti; l’abbonamento costa 100 € al mese.',
  'Con Glovo Prime le consegne sono illimitate, con l’abbonamento hai 150 contenuti.',
  'Ritiro in negozio gratis, senza limiti di orario.',
  'Stare su MyCity è gratis: carica prodotti senza limiti.',
  'Manleva senza limite, solo per il servizio MyCity.',
  // I video illimitati sono di Glovo Prime, non dell'abbonamento detto dopo la virgola (collaudo del 06/12/2026, M2).
  'Glovo Prime ha i video illimitati, l’abbonamento ne dà 100.',
];

test('«illimitato» è rosso per tutti e due i livelli, nella regola comune, nella proposta e nel foglio della visita (tabella del 06/12/2026)', () => {
  for (const f of ROSSE_ILLIMITATO) {
    assert.ok(senzaLimiteNelListino(f).length > 0, `regola comune: «${f}» deve essere rossa`);
    assert.ok(difettiKitVisita(f, FATTI).some((d) => d.regola === 'limite'), `foglio della visita: «${f}» deve essere rossa`);
    const d = JSON.parse(JSON.stringify(DATI));
    d.perche_consigliato = f;
    assert.ok(controlla(d, CANONI, PAGAMENTO).some((e) => /illimitat/.test(e)), `proposta (testo per il venditore): «${f}» deve essere rossa`);
  }
});

test('«senza limiti» negato, o detto di altro che non sia il listino, resta verde (tabella del 06/12/2026)', () => {
  for (const f of VERDI_ILLIMITATO) {
    assert.deepEqual(senzaLimiteNelListino(f), [], `regola comune: «${f}» deve restare verde`);
    assert.deepEqual(difettiKitVisita(f, FATTI).filter((d) => d.regola === 'limite'), [], `foglio della visita: «${f}» deve restare verde`);
  }
});

// Il registro è l'unica casa dei numeri: se Nicola cambia un limite, chi legge vede il numero nuovo, e se un numero
// sparisce o i due fatti si contraddicono, chi legge si ferma invece di stamparne uno a memoria.
const conValore = (id, cambia) => ({
  ...REGISTRO,
  fatti: REGISTRO.fatti.map((f) => (f.id === id ? { ...f, valore: cambia(f.valore) } : f)),
});

test('i limiti dei due livelli si leggono dal registro, numero per numero, e un numero cambiato arriva a chi legge', () => {
  const l = listinoDalRegistro(REGISTRO);
  assert.deepEqual(l.problemi, [], 'il registro vero si legge senza problemi');
  for (const livello of ['gratis', 'abbonamento']) {
    for (const [campo, v] of Object.entries(l.limiti[livello])) assert.notEqual(v, null, `limiti.${livello}.${campo} letto dal registro`);
  }
  assert.ok(l.limiti.abbonamento.foto > l.limiti.gratis.foto && l.limiti.abbonamento.contenuti > l.limiti.gratis.contenuti, 'l’abbonamento vale di più');
  const pa = REGISTRO.fatti.find((f) => f.id === 'pricing.abbonamento').valore;
  const foto = l.limiti.abbonamento.foto;
  assert.ok(pa.includes(`${foto} foto`), 'il numero delle foto dell’abbonamento sta scritto nel fatto');
  // Nicola alza le foto dell'abbonamento: il numero nuovo arriva, senza toccare il codice.
  const piu = listinoDalRegistro(conValore('pricing.abbonamento', (v) => v.replace(/(②[\s\S]*?)\b300 foto\b/, '$1250 foto')));
  assert.equal(piu.limiti.abbonamento.foto, 250);
  assert.equal(piu.limiti.gratis.foto, l.limiti.gratis.foto, 'la versione gratis non cambia');
  // Il fattore sparisce: il problema esce, il numero no.
  const senzaFattore = listinoDalRegistro(conValore('pricing.abbonamento', (v) => v.replace(/\b\d+ volte la versione gratis\b/g, 'molto di più')));
  assert.equal(senzaFattore.fattore, null);
  assert.ok(senzaFattore.problemi.some((p) => p.campo === 'fattore'));
  // Sparisce la sezione dell'abbonamento: tutti i suoi limiti escono null, e chi legge si ferma.
  const senzaSezione = listinoDalRegistro(conValore('pricing.abbonamento', (v) => v.replace(/②\s*L'ABBONAMENTO/, 'L’ALTRO LIVELLO')));
  assert.equal(senzaSezione.limiti.abbonamento, null);
  assert.ok(senzaSezione.problemi.some((p) => p.campo === 'limiti.abbonamento'));
  // Le foto della versione gratis cambiano in un fatto e non nell'altro: non coincidono, il numero esce null.
  const storti = listinoDalRegistro(conValore('pricing.abbonamento', (v) => v.replace(/(①[\s\S]*?)\b30 foto\b/, '$160 foto')));
  assert.equal(storti.limiti.gratis.foto, null);
  assert.ok(storti.problemi.some((p) => p.campo === 'foto' && /non coincidono/.test(p.messaggio)));
});
