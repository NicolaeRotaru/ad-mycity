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
import { importiFuoriListino, percentualiFuoriListino, fasciaVecchiaNominata, listinoDalRegistro, listinoInParole } from '../listino-registro.mjs';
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
const DUE_PUNTI_ONESTE = [
  `Abbonamento: ${CANONE} € al mese (Glovo vi prende il 30%)`,
  'Un’agenzia: 1.500 € al mese, e nessun risultato garantito',
  'Incasso in più: 45 € al giorno',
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
  // La percentuale di un concorrente annunciato dai due punti resta sua.
  assert.deepEqual(percentualiFuoriListino('Glovo: il 30% su ogni ordine', 10), []);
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
  // E le etichette vere dei concorrenti restano loro.
  assert.deepEqual(importiFuoriListino('Glovo Prime in Italia: circa 5,99 € al mese.', CANONE), []);
  assert.deepEqual(percentualiFuoriListino('Confronto: Glovo: 30% sugli ordini, MyCity: 10%.', 10), []);
});

// ——— Quarta passata, secondo e terzo giro del collaudo (06/12/2026). Un'etichetta è un NOME breve: un verbo
// («Incassa di più»), un aggettivo («Agenzie care», «Glovo addio») o «SDG» non danno la cifra agli altri. Al
// contrario, un titolo con noi e un concorrente insieme non la dà a noi, e nemmeno un titolo d'argomento
// («I nostri numeri») o un'etichetta nostra quando il concorrente è attaccato alla cifra («… con Glovo Prime»).
const ETICHETTE_SBAGLIATE_ROSSE = [
  'Incassa di più: 120 € al mese e i clienti restano tuoi.',
  'Guadagna tempo: 120 € al mese, al resto pensiamo noi.',
  'Agenzie care: 150 € al mese da noi, tutto compreso.',
  'Agenzia SDG: 120 € al mese.',
  'Prezzo: 120 € al mese (Glovo vi prende il 30%)',
  'Abbonamento: 120 € al mese per un supermercato',
  'Il nostro confronto: 120 € al mese con noi, 1.500 € con un’agenzia',
  // Il concorrente attaccato alla cifra non la ruba se ha una cifra sua subito dopo.
  'Abbonamento: 120 € al mese con Glovo invece paghi il 30%',
];
const PERCENTUALI_SBAGLIATE_ROSSE = [
  'Glovo addio: il 15% sugli ordini e basta.',
  'Glovo: il 30% sugli ordini e il 15% sui prodotti venduti tramite MyCity',
];
const TITOLI_ONESTI_VERDI = [
  'MyCity vs Glovo: il 30% sugli ordini con Glovo, il 10% con noi.',
  'MyCity contro Glovo: 30% sugli ordini a Glovo, 10% a MyCity.',
  'I nostri numeri: il 30% sugli ordini lo prende Glovo, noi il 10%.',
  'Il nostro confronto: 1.500 € al mese per un’agenzia, 100 € con noi.',
  'Abbonamento: 5,99 € al mese con Glovo Prime, gratis la nostra versione base.',
];

test('l’etichetta è un nome breve: verbi, aggettivi e «SDG» non danno la nostra cifra agli altri', () => {
  for (const f of ETICHETTE_SBAGLIATE_ROSSE) {
    assert.ok(importiFuoriListino(f, CANONE).length > 0, `«${f}»: il prezzo è nostro e sbagliato, doveva essere rosso`);
  }
  for (const f of PERCENTUALI_SBAGLIATE_ROSSE) {
    assert.deepEqual(percentualiFuoriListino(f, 10).map((v) => v.importo), ['15%'], `«${f}»: il 15% è nostro`);
  }
});

test('un titolo con noi e un concorrente, o d’argomento, non ruba la cifra del concorrente', () => {
  for (const f of TITOLI_ONESTI_VERDI) {
    const canone = 100; // il canone di queste frasi: «100 € con noi»
    assert.deepEqual(importiFuoriListino(f, canone), [], `«${f}»: gli importi sono del concorrente o giusti`);
    assert.deepEqual(percentualiFuoriListino(f, 10), [], `«${f}»: il 30% è del concorrente`);
  }
});

test('la parentesi chiude in un senso solo: chi sta dentro non possiede le cifre fuori, chi sta fuori sì', () => {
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
  const oggi = listinoInParole(listinoDalRegistro(REGISTRO));
  assert.match(oggi.servizi, new RegExp(`abbonamento solo da ${CANONE} euro al mese, tutto illimitato, col primo mese gratis\\.`));
  assert.match(oggi.sdg, new RegExp(`l'abbonamento da ${CANONE} euro al mese$`));
  assert.match(oggi.commissione, new RegExp(`Sui prodotti venduti tramite MyCity resta il ${FATTI.commissione}%`));
  const altro = listinoInParole({ canone: 120, commissione: 12, primoMeseGratis: false });
  assert.match(altro.servizi, /da 120 euro al mese, tutto illimitato\.$/, 'senza il primo mese gratis nel registro, la pagina non lo promette');
  assert.doesNotMatch(`${altro.servizi} ${altro.sdg}`, /\b100\b/);
  assert.match(altro.commissione, /il 12%/);
  const muto = listinoInParole({ canone: null, commissione: null });
  assert.doesNotMatch(`${muto.servizi} ${muto.sdg} ${muto.commissione}`, /\d+\s*(?:euro|%)/, 'un prezzo che il registro non dice non si inventa');
  assert.match(muto.servizi, /non dice/);
});
