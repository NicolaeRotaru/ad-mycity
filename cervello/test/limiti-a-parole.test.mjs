#!/usr/bin/env node
// LE PROVE DEI LIMITI DETTI A PAROLE — collaudo del 06/12/2026 sulla tabella dei limiti (lavoro del commit 6b980601d).
//
// IL DIFETTO CHE TENGONO (grave). Dal 06/12/2026 alle 23:05 l'abbonamento da 100 € al mese vale 10 volte la
// versione gratis, con un limite al mese (fatto `pricing.abbonamento`). Il controllo nato quella sera fermava
// «illimitato» solo quando la frase nominava il livello, e solo con poche parole. Il collaudo ha trovato le forme
// che passavano, tutte frasi che un venditore o un social scrive da solo:
//   - il livello detto prima e la promessa dopo: «L'abbonamento costa 100 € al mese. È illimitato.»;
//   - le parole di tutti i giorni: «non ha limiti», «quanto vuoi», «tutti i post che vuoi», «zero limiti»;
//   - la slide col titolo «Abbonamento · 100 € al mese» e il testo «Tutto illimitato e sempre a disposizione.»;
//   - la tabella girata (i livelli nelle righe), l'elenco sotto «Abbonamento», il paragrafo sotto «## L'abbonamento»;
//   - i numeri oltre la tabella: «500 foto e 200 video», «20 video al giorno», «35 contenuti a settimana»;
//   - il PDF della scheda della visita, rimasto con «Senza limite» in tre celle mentre la pagina era giusta.
// La cura è una regola sola in cervello/listino-registro.mjs (`senzaLimiteNelTesto`, `numeriNelTesto`), usata dalla
// proposta, dal calendario social e dal foglio della visita. Le frasi sono copiate dal collaudo come sono.
//
// LE FRASI ONESTE RESTANO VERDI. Una frase negata («nessuno dei servizi è illimitato»), una che parla d'altro (la
// vetrina, gli orari, il ritiro) e una sui concorrenti (Glovo Prime) non sono difetti: un freno che suona su quelle
// si impara a zittire in due giorni.
//
// I NUMERI SI LEGGONO DAL REGISTRO. Le prove sui numeri prendono i limiti da `registro-fatti.json`: se Nicola cambia
// la tabella, le frasi «al limite» si spostano con lei, e quelle molto sopra restano rosse.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { senzaLimiteNelListino, senzaLimiteNelTesto, numeriNelTesto, listinoDalRegistro, livelloNominato } from '../listino-registro.mjs';
import { difettiKitVisita, fattiDalRegistro, testoDaHtml, testoDaPdf, frasiDellaPaginaFuoriDalPdf, frasiDellaPaginaFuoriDa } from '../kit-visita-check.mjs';
import { controlla, canoniDalRegistro, pagamentoDalRegistro, controllaIlProgramma, FASCE } from '../scheda-cliente.mjs';

const RADICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leggi = (p) => fs.readFileSync(path.join(RADICE, p), 'utf8');
const REGISTRO = JSON.parse(leggi('MyCity-Vault/90-Memoria-AI/registro-fatti.json'));
const LISTINO = listinoDalRegistro(REGISTRO);
const FATTI = fattiDalRegistro(REGISTRO);
const CANONI = canoniDalRegistro(REGISTRO);
const PAGAMENTO = pagamentoDalRegistro(REGISTRO);
const A = LISTINO.limiti.abbonamento;
const copia = (o) => JSON.parse(JSON.stringify(o));
const kit = (testo, regola) => difettiKitVisita(testo, FATTI).filter((d) => d.regola === regola);

// ———————————————————————————————————————————————— le parole

const ROSSE = [
  "L'abbonamento è illimitato.",
  "L'abbonamento da 100 € al mese è illimitato.",
  "Con l'abbonamento hai tutto senza limiti.",
  "L'abbonamento non ha limiti.",
  "Con l'abbonamento non hai limiti.",
  "Con l'abbonamento pubblichi quanto vuoi.",
  "Con l'abbonamento fai tutti i post che vuoi.",
  "Con l'abbonamento i contenuti sono a volontà.",
  "Con l'abbonamento le foto sono infinite.",
  "Con l'abbonamento nessun tetto ai post.",
  "Con l'abbonamento i post non hanno un tetto.",
  "L'abbonamento è sempre a disposizione.",
  "Con l'abbonamento zero limiti.",
  "Con l'abbonamento niente limiti.",
  'Abbonamento: limiti? Nessuno.',
  "Con l'abbonamento puoi chiedere tutto quello che ti serve, senza contare.",
  "Con l'abbonamento hai foto e video senza fine.",
  'Abbonamento 100 € al mese: unlimited.',
  "Con l'abbonamento i video non finiscono mai.",
  'Con la versione gratis hai storie illimitate.',
  'Gratis per sempre, o tutto illimitato a 100 € al mese.',
  'Per 100 € al mese hai tutto illimitato.',
  'Con 100 euro al mese avete tutto illimitato.',
  'Il canone è di 100 € e i contenuti sono illimitati.',
  "Con l'abbonamento: contenuti illimitati.",
  "L'abbonamento non è più limitato: è illimitato.",
  "Non pagate niente e avete tutto illimitato con l'abbonamento.",
  "Non solo: con l'abbonamento è tutto illimitato.",
  "Con l'abbonamento non c'è nessun limite.",
  "Con l'abbonamento avete foto e video ILLIMITATI.",
  'Con l’abbonamento i contenuti sono illimitati.',
  "Con l'abbonamento i reel sono senza limite.",
  "Con l'abbonamento il sito ha pagine illimitate.",
  "Con l'abbonamento le modifiche al sito sono illimitate.",
  "Con l'abbonamento SDG viene tutte le volte che vuoi.",
  'Abbonamento: visite di SDG illimitate.',
];

const VERDI = [
  'La vetrina su MyCity non ha limiti di prodotti.',
  'Glovo Prime: consegne illimitate.',
  'Non è illimitato.',
  "L'abbonamento non è illimitato: vale 10 volte la versione gratis.",
  "L'abbonamento non è illimitato.",
  'Stare su MyCity è gratis: caricate prodotti senza limiti.',
  'La consegna è senza limiti di orario.',
  'Glovo Prime ha le consegne illimitate a 9,99 € al mese.',
  "L'abbonamento ha un limite al mese, come la versione gratis: niente è illimitato.",
  "Con l'abbonamento nessuno dei servizi è illimitato.",
  'Il ritiro in negozio è gratis e senza limiti.',
  'Stare su MyCity è gratis, per sempre e senza limiti di prodotti.',
  "L'abbonamento vale 10 volte la versione gratis, non è infinito.",
  "Attenzione: l'abbonamento non è più illimitato.",
  "Nemmeno l'abbonamento è illimitato.",
  // Le virgolette non tolgono la negazione: è la regola del brief dei social, scritta per dire cosa NON si scrive.
  'Non si scrive mai «illimitato» accanto all’abbonamento.',
  // «concorrente» è un servizio dell'analisi: il limite di un concorrente non è il nostro.
  "Con l'abbonamento l'analisi guarda 8 concorrenti: Glovo Prime ha le consegne illimitate.",
];

test('le forme naturali di «senza limiti» sono rosse, frase per frase e nel foglio della visita (collaudo del 06/12/2026, G3)', () => {
  for (const f of ROSSE) {
    assert.ok(senzaLimiteNelListino(f).length > 0, `regola comune: «${f}» deve essere rossa`);
    assert.ok(kit(`# Foglio\n\n${f}`, 'limite').length > 0, `foglio della visita: «${f}» deve essere rossa`);
  }
});

test('le frasi negate, quelle d’altro e quelle sui concorrenti restano verdi (collaudo del 06/12/2026, M1)', () => {
  for (const f of VERDI) {
    assert.deepEqual(senzaLimiteNelListino(f), [], `regola comune: «${f}» deve restare verde`);
    assert.deepEqual(kit(`# Foglio\n\n${f}`, 'limite'), [], `foglio della visita: «${f}» deve restare verde`);
  }
});

test('il livello detto prima vale per la frase dopo, nello stesso paragrafo (G3 a)', () => {
  for (const t of ["L'abbonamento costa 100 € al mese. È illimitato.", "L'abbonamento costa 100 € al mese: è illimitato.", "L'abbonamento costa 100 € al mese. Pubblichi quanto vuoi."]) {
    assert.ok(senzaLimiteNelTesto(t).length > 0, `«${t}» deve essere rossa`);
    assert.ok(kit(`# Foglio\n\n${t}`, 'limite').length > 0, `foglio della visita: «${t}» deve essere rossa`);
  }
  // Una frase su un'altra cosa in mezzo non porta il livello: «Il sito è pronto in una settimana.» parla del sito.
  assert.deepEqual(senzaLimiteNelTesto('La vetrina è gratis. Il ritiro in negozio è senza limiti.'), []);
});

test('il titolo, l’elenco e la tabella danno il livello a quello che sta sotto (G7)', () => {
  const rossi = {
    'tabella coi livelli in colonna': '| Listino | Versione gratis | Abbonamento |\n|---|---|---|\n| Storie | Una al giorno | Senza limite |',
    'tabella coi livelli nelle righe': '| Livello | Prezzo al mese | Cosa comprende |\n|---|---|---|\n| Gratis, per sempre | 0 € | Con un limite al mese |\n| Abbonamento | 100 € (primo mese gratis) | Tutto illimitato e sempre a disposizione |',
    'tabella coi servizi in colonna': '| Livello | Storie | Contenuti |\n|---|---|---|\n| Gratis | 30 | 15 |\n| Abbonamento | Senza limite | Senza limite |',
    'tabella senza riga di trattini': '| Listino | Gratis | Abbonamento |\n\n| Storie | Una al giorno | Senza limite |',
    'elenco sotto «Abbonamento»': '- **Abbonamento, 100 € al mese.**\n  - Storie: senza limite.\n  - Foto e video: illimitati.',
    'elenco aperto da «Con l’abbonamento:»': "Con l'abbonamento:\n\n- storie senza limite;\n- foto e video a volontà.",
    'paragrafo sotto «## L’abbonamento»': "## L'abbonamento\n\nTutto illimitato e sempre a disposizione.",
  };
  for (const [nome, t] of Object.entries(rossi)) {
    assert.ok(senzaLimiteNelTesto(t).length > 0, `${nome}: deve essere rossa`);
    assert.ok(kit(`# Foglio\n\n${t}`, 'limite').length > 0, `foglio della visita, ${nome}: deve essere rossa`);
  }
  const verdi = {
    'tabella col «non illimitato»': '| Listino | Versione gratis | Abbonamento |\n|---|---|---|\n| Storie | Una al giorno | Non illimitato: fino a 10 al giorno |',
    'concorrente in colonna': '| Cosa | Gratis | Abbonamento | Glovo Prime |\n|---|---|---|---|\n| Consegne | - | - | Illimitate |',
    'titolo d’altro': "## L'abbonamento\n\nVale 10 volte la versione gratis.\n\n## La vetrina\n\nSenza limiti di prodotti.",
  };
  for (const [nome, t] of Object.entries(verdi)) assert.deepEqual(senzaLimiteNelTesto(t), [], `${nome}: deve restare verde`);
  // Sotto «Da non dire mai» le frasi vietate sono giuste: il foglio le elenca per vietarle.
  assert.deepEqual(kit("# Foglio\n\n## Da non dire mai\n\n- «Tutto illimitato» con l'abbonamento.\n- «L'abbonamento non ha limiti».", 'limite'), []);
});

test('la pagina HTML tiene titoli ed elenchi dentro elenchi: la scheda scritta in HTML si legge come quella in markdown (G7)', () => {
  const rosse = [
    "<h1>Foglio</h1><h2>L'abbonamento</h2><p>Tutto illimitato e sempre a disposizione.</p>",
    '<h1>Foglio</h1><ul><li><b>Abbonamento, 100 € al mese.</b><ul><li>Storie: senza limite.</li><li>Foto e video: illimitati.</li></ul></li></ul>',
    '<h1>Foglio</h1><table><tr><th>Livello</th><th>Storie</th></tr><tr><td>Gratis</td><td>30</td></tr><tr><td>Abbonamento</td><td>Senza limite</td></tr></table>',
  ];
  for (const h of rosse) assert.ok(kit(testoDaHtml(h), 'limite').length > 0, `deve essere rossa: ${h}`);
  // Un elenco d'altro dopo quello dell'abbonamento non eredita il livello.
  assert.deepEqual(kit(testoDaHtml('<h1>Foglio</h1><ul><li>Abbonamento: 100 € al mese.</li></ul><h2>La vetrina</h2><ul><li>Prodotti senza limiti.</li></ul>'), 'limite'), []);
});

// ———————————————————————————————————————————————— i numeri

test('i numeri oltre la tabella sono rossi, anche detti al giorno o a settimana (G5, G6)', () => {
  const rossi = [
    "Con l'abbonamento SDG passa 4 volte al mese e fa 500 foto e 200 video.",
    'Con la versione gratis: 50 contenuti al mese e 3 storie al giorno.',
    "Con l'abbonamento i contenuti vanno anche su LinkedIn e YouTube.",
    'Con la versione gratis i contenuti vanno anche su TikTok e Google.',
    "Con l'abbonamento l'analisi arriva ogni giorno, con 20 concorrenti.",
    "Con l'abbonamento: 20 video al giorno.",
    "Con l'abbonamento 50 video a settimana.",
    "Con l'abbonamento 80 foto a settimana.",
    "Con l'abbonamento 100 storie a settimana.",
    "Con l'abbonamento 6 post al giorno.",
    "Con l'abbonamento 5 rapporti al mese.",
    'Con la versione gratis 2 visite di SDG al mese.',
  ];
  for (const f of rossi) {
    assert.ok(numeriNelTesto(f, LISTINO).length > 0, `regola comune: «${f}» deve essere rossa`);
    assert.ok(kit(`# Foglio\n\n${f}`, 'numeri').length > 0, `foglio della visita: «${f}» deve essere rossa`);
  }
  const verdi = [
    `Con l'abbonamento fino a ${A.foto} foto e ${A.video} video al mese.`,
    `Con l'abbonamento fino a ${A.storieGiorno} storie al giorno.`,
    'Con la versione gratis una storia al giorno.',
    "Con l'abbonamento fino a 3 video al giorno.",
    // Un rapporto a settimana fa 4 rapporti al mese: è giusto (M1).
    "Con l'abbonamento 4 rapporti al mese.",
    'Con la versione gratis 1 visita di SDG al mese.',
    "Con l'abbonamento SDG viene due volte al mese.",
    // Telegram e WhatsApp sono dove il titolare approva, non dove si pubblica.
    'Prepariamo i contenuti e li facciamo approvare al titolare su Telegram, con l’abbonamento.',
    // L'abbonamento detto col suo fattore: «10 volte la versione gratis» è l'abbonamento, non la versione gratis.
    `L'offerta che vale ${LISTINO.fattore} volte la versione gratis dà ${A.foto} foto e ${A.video} video al mese.`,
  ];
  for (const f of verdi) {
    assert.deepEqual(numeriNelTesto(f, LISTINO).map((x) => x.detto), [], `regola comune: «${f}» deve restare verde`);
    assert.deepEqual(kit(`# Foglio\n\n${f}`, 'numeri'), [], `foglio della visita: «${f}» deve restare verde`);
  }
  assert.equal(livelloNominato(`vale ${LISTINO.fattore} volte la versione gratis`), 'abbonamento');
});

test('il tetto a settimana dell’abbonamento non supera il mese nemmeno a 31 giorni (M4)', () => {
  const tetto = Math.floor((A.contenuti * 7) / 31);
  assert.equal(A.settimana, tetto, `il tetto a settimana è ${A.contenuti} × 7 / 31, per difetto`);
  assert.equal(FASCE.abbonamento.limite.settimana, tetto, 'il programma della proposta usa lo stesso tetto');
  assert.deepEqual(numeriNelTesto(`Con l'abbonamento ${tetto} contenuti a settimana.`, LISTINO), []);
  const sopra = numeriNelTesto(`Con l'abbonamento ${tetto + 2} contenuti a settimana.`, LISTINO);
  assert.equal(sopra.length, 1, `${tetto + 2} a settimana fa più di ${A.contenuti} in un mese di 31 giorni`);
  assert.match(sopra[0].perche, new RegExp(`fino a ${tetto} a settimana`), 'il messaggio al venditore dice il tetto giusto');
  // Il programma con il tetto di prima (35) si ferma.
  const f = copia(FASCE);
  f.abbonamento.limite.settimana = 35;
  assert.ok(controllaIlProgramma(CANONI, { fasce: f }).some((e) => /settimana 35/.test(e)));
});

test('il messaggio al venditore dice «1 visita», non «1 visite» (M1)', () => {
  const [x] = numeriNelTesto('Con la versione gratis 2 visite di SDG al mese.', LISTINO);
  assert.match(x.perche, /\b1 visita di SDG\b/);
  assert.doesNotMatch(x.perche, /\b1 visite\b/);
});

// ———————————————————————————————————————————————— la proposta al cliente

const DOLCE = JSON.parse(leggi('consegne/clienti/2026-11-26-la-dolce-dispensa/dati.json'));
const proposta = (campo, testo) => {
  const d = copia(DOLCE);
  const parti = campo.split('.');
  let o = d;
  for (const p of parti.slice(0, -1)) o = o[p];
  o[parti.at(-1)] = testo;
  return controlla(d, CANONI, PAGAMENTO);
};

test('la proposta al cliente ferma le stesse frasi, nel testo su misura e in quello per il venditore (G3, G5, G6)', () => {
  assert.deepEqual(controlla(copia(DOLCE), CANONI, PAGAMENTO), [], 'la proposta di La Dolce Dispensa è verde: senza questo le prove rosse non dicono niente');
  const rosse = [
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta: l’abbonamento non ha limiti.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, quanti ne volete.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, tutti i video che volete.'],
    ['proposta.su_misura.abbonamento', 'Fino a 400 foto e 150 video al mese, per ogni torta.'],
    ['proposta.su_misura.abbonamento', 'SDG passa 4 volte al mese per i video delle torte.'],
    ['proposta.su_misura.abbonamento', 'Quattro visite al mese per i video delle torte.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta e fino a 20 storie al giorno.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta e il sito con 12 pagine.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta e un rapporto ogni giorno con 15 concorrenti.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, anche su YouTube e LinkedIn.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, e SDG viene ogni volta che serve.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, e risposte a 300 recensioni.'],
    ['proposta.su_misura.abbonamento', `Un video per ogni torta, ${Math.floor((A.contenuti * 7) / 31) + 2} contenuti a settimana.`],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, 6 post al giorno.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta: 50 video a settimana.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta e 2 visite a settimana.'],
    ['proposta.su_misura.gratis', 'Il sito web fatto bene, e i reel delle torte su TikTok, una storia al giorno.'],
    ['proposta.su_misura.gratis', 'Il sito web fatto bene, con 8 pagine e una storia al giorno.'],
    ['proposta.su_misura.gratis', 'Il sito web fatto bene, 2 visite di SDG al mese e una storia al giorno.'],
    ['perche_consigliato_cliente', 'Per voi consigliamo la versione gratis. Se vi serve di più, l’abbonamento costa 100 euro al mese. È illimitato.'],
    ['perche_consigliato', 'Consiglio la versione gratis; l’abbonamento da 100 euro al mese non ha limiti.'],
    ['gancio', 'Natale è fra quattro settimane: con l’abbonamento i video sono illimitati.'],
    ['proposta.piano.nota', '15 contenuti, circa 4 a settimana. Con l’abbonamento sarebbero illimitati.'],
  ];
  for (const [campo, testo] of rosse) assert.ok(proposta(campo, testo).length > 0, `${campo}: «${testo}» deve essere rossa`);
  const verdi = [
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, fino a 100 video al mese, e fino a 10 storie al giorno.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta: l’abbonamento non è illimitato, ma 100 video al mese bastano.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta e 4 rapporti al mese sui concorrenti.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta, e 4 contenuti a settimana su TikTok.'],
    ['proposta.su_misura.abbonamento', 'Un video per ogni torta e due visite di SDG al mese.'],
    ['perche_consigliato_cliente', 'Per voi consigliamo la versione gratis: la vetrina su MyCity non ha limiti di prodotti, e una storia al giorno.'],
  ];
  for (const [campo, testo] of verdi) assert.deepEqual(proposta(campo, testo), [], `${campo}: «${testo}» deve restare verde`);
});

// ———————————————————————————————————————————————— il calendario social

const CONTROLLO = path.join(RADICE, 'creativi/studio-social/controlla-calendario.mjs');
const CALENDARIO = path.join(RADICE, 'consegne/social/sdg/calendario-gennaio-2027.json');

/** Mette ogni caso in un pezzo diverso del calendario verde di gennaio e lancia il controllo una volta sola. */
function calendarioCon(casi) {
  const pezzi = JSON.parse(fs.readFileSync(CALENDARIO, 'utf8'));
  const usati = new Set();
  const prendi = (ok, nome) => {
    const p = pezzi.find((v) => !usati.has(v) && ok(v));
    assert.ok(p, `nel calendario di gennaio non c'è più un pezzo libero per ${nome}`);
    usati.add(p);
    return p;
  };
  const ids = casi.map(({ dove, titolo, testo }) => {
    if (dove === 'didascalia') {
      const p = prendi((v) => typeof v.didascalia === 'string' && v.didascalia.length > 0, dove);
      p.didascalia += `\n\n${testo}`;
      return p.id;
    }
    if (dove === 'slide') {
      const p = prendi((v) => v.formato === 'carosello' && v.slide?.length > 1, dove);
      p.slide[1] = { ...p.slide[1], titolo, testo };
      return p.id;
    }
    if (dove === 'scene') {
      const p = prendi((v) => v.formato === 'reel' && v.scene?.length > 2, dove);
      p.scene[1].testo = titolo;
      p.scene[2].testo = testo;
      return p.id;
    }
    const p = prendi((v) => v.formato === 'storia' && v.storia, dove);
    p.storia.testo = testo;
    return p.id;
  });
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'limiti-calendario-')), 'calendario.json');
  fs.writeFileSync(file, JSON.stringify(pezzi));
  const r = spawnSync(process.execPath, [CONTROLLO, file], { encoding: 'utf8' });
  const errori = `${r.stdout}\n${r.stderr}`.split('\n').filter((l) => l.includes('ERRORE · '));
  return { stato: r.status, uscita: `${r.stdout}${r.stderr}`, errori: ids.map((id) => errori.filter((l) => l.includes(`ERRORE · ${id}:`))) };
}

test('il calendario legge la slide col suo titolo e le scene del reel insieme (G4), e i numeri della tabella (G5)', () => {
  const casi = [
    { dove: 'slide', titolo: 'Abbonamento · 100 € al mese', testo: 'Tutto illimitato e sempre a disposizione.' },
    { dove: 'slide', titolo: "L'abbonamento", testo: 'Senza limiti.' },
    { dove: 'scene', titolo: "Oppure l'abbonamento", testo: 'Tutto illimitato' },
    { dove: 'storia', testo: 'Abbonamento: tutto illimitato.' },
    { dove: 'didascalia', testo: "L'abbonamento costa 100 € al mese. È illimitato." },
    { dove: 'didascalia', testo: "Con l'abbonamento pubblichi quanto vuoi." },
    { dove: 'didascalia', testo: "Con l'abbonamento SDG passa 4 volte e fa 500 foto e 200 video al mese." },
    { dove: 'didascalia', testo: 'Gratis per sempre: 50 contenuti al mese e 3 storie al giorno.' },
    { dove: 'didascalia', testo: 'Con la versione gratis i contenuti vanno anche su TikTok e Google.' },
    { dove: 'didascalia', testo: "Con l'abbonamento: 20 video al giorno." },
    { dove: 'didascalia', testo: 'Abbonamento 100 € al mese: illimitato.' },
  ];
  const { stato, errori, uscita } = calendarioCon(casi);
  assert.equal(stato, 1, uscita);
  casi.forEach((c, i) => assert.ok(errori[i].length > 0, `${c.dove}: ${c.titolo ? `«${c.titolo}» + ` : ''}«${c.testo}» doveva fermare il pezzo\n${uscita}`));
});

test('il calendario lascia passare le frasi oneste (G4, M1)', () => {
  const casi = [
    { dove: 'didascalia', testo: 'La vetrina su MyCity non ha limiti di prodotti.' },
    { dove: 'didascalia', testo: 'Glovo Prime: consegne illimitate.' },
    { dove: 'didascalia', testo: "L'abbonamento non è illimitato: vale 10 volte la versione gratis." },
    { dove: 'didascalia', testo: 'Non è illimitato.' },
    { dove: 'didascalia', testo: "Con l'abbonamento nessuno dei servizi è illimitato." },
    { dove: 'slide', titolo: 'Abbonamento · 100 € al mese', testo: `Fino a ${A.foto} foto e ${A.video} video al mese.` },
    { dove: 'scene', titolo: "Oppure l'abbonamento", testo: '10 volte la versione gratis' },
  ];
  const { stato, uscita } = calendarioCon(casi);
  assert.equal(stato, 0, uscita);
});

// ———————————————————————————————————————————————— le copie vive e il PDF

/** Tutte le stringhe di un JSON, ognuna come un testo a sé. */
const stringhe = (o) => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(stringhe) : o && typeof o === 'object' ? Object.values(o).flatMap(stringhe) : []);

test('SUL REPO VERO: le copie vive corrette dal collaudo non promettono «senza limiti» né numeri oltre la tabella (G1, M7)', () => {
  const copie = [
    'consegne/sdg-premium/analisi.json',
    'consegne/sdg-premium/analisi.md',
    'consegne/social/BRIEF-SOCIAL.md',
    'consegne/strategia/2026-12-05-cosa-offriamo-ai-negozi-oggi.md',
    'consegne/vendite/2026-11-26-scheda-visita.md',
    'consegne/vendite/2026-11-26-scheda-visita.html',
    'consegne/sessioni/2026-12-05-listino-gratis-e-abbonamento.md',
  ];
  for (const p of copie) {
    const grezzo = leggi(p);
    const testi = p.endsWith('.json') ? stringhe(JSON.parse(grezzo)) : [p.endsWith('.html') ? testoDaHtml(grezzo) : grezzo];
    assert.deepEqual(testi.flatMap((t) => senzaLimiteNelTesto(t)).map((x) => x.frase), [], `${p} promette un livello senza limiti`);
    assert.deepEqual(testi.flatMap((t) => numeriNelTesto(t, LISTINO)).map((x) => x.frase), [], `${p} promette un numero oltre la tabella`);
  }
  // L'analisi di SDG fino al collaudo diceva «e non ha limiti»: rimessa, la prova diventa rossa.
  const analisi = stringhe(JSON.parse(leggi('consegne/sdg-premium/analisi.json'))).find((s) => /pacchetti base da 300-700 €/.test(s));
  assert.ok(analisi, 'la frase del confronto coi pacchetti delle agenzie non c’è più: la prova va riletta');
  assert.ok(senzaLimiteNelTesto(analisi.replace(/pacchetti base da 300-700 €[^.]*\./, 'pacchetti base da 300-700 € e non ha limiti.')).length > 0);
});

test('una pagina cambiata e un PDF rimasto com’era si vedono, anche senza pdftotext (G8)', () => {
  const pagina = '<h2>Quanto costa</h2><table><tr><th>Listino</th><th>Versione gratis</th><th>Abbonamento</th></tr><tr><td>Storie</td><td>Una al giorno</td><td>Fino a 10 al giorno</td></tr></table><p>Il primo mese è gratis.</p>';
  // Il PDF stampato dalla pagina: gli a capo, le maiuscole e le virgolette della stampa non contano.
  assert.deepEqual(frasiDellaPaginaFuoriDa(pagina, ['QUANTO COSTA\nListino Versione gratis Abbonamento\nSTORIE Una al giorno Fino a 10 al\ngiorno\n« Il primo mese è gratis.']), []);
  // Il PDF di prima, con «Senza limite» nella cella: la cella nuova non c'è.
  assert.deepEqual(frasiDellaPaginaFuoriDa(pagina, ['QUANTO COSTA\nListino Versione gratis Abbonamento\nSTORIE Una al giorno Senza limite\nIl primo mese è gratis.']), ['Fino a 10 al giorno']);
  // Basta che una delle due letture la dica: pdftotext a volte sposta una parola, e l'altra lettura la tiene al suo posto.
  assert.deepEqual(frasiDellaPaginaFuoriDa(pagina, ['niente', 'Quanto costa Listino Versione gratis Abbonamento Storie Una al giorno Fino a 10 al giorno Il primo mese è gratis.']), []);
});

const pdftotext = spawnSync('pdftotext', ['-v'], { encoding: 'utf8' });
const SENZA_PDFTOTEXT = pdftotext.error ? 'pdftotext non c’è su questa macchina: il PDF non si legge da qui' : false;
const SCHEDA = path.join(RADICE, 'consegne/vendite/2026-11-26-scheda-visita');

test('SUL REPO VERO: il PDF della scheda della visita è stampato dalla pagina di oggi (G8)', { skip: SENZA_PDFTOTEXT }, () => {
  const html = fs.readFileSync(`${SCHEDA}.html`, 'utf8');
  assert.deepEqual(frasiDellaPaginaFuoriDalPdf(html, `${SCHEDA}.pdf`), [], 'il PDF non dice quello che dice la pagina: va ristampato dalla pagina');
  assert.deepEqual(kit(testoDaPdf(`${SCHEDA}.pdf`), 'limite'), [], 'il PDF promette un livello senza limiti');
  // La pagina cambia e il PDF no: la cella che fino al 06/12 diceva «Senza limite» torna nella pagina, e il PDF
  // di oggi non la dice. La prova non è vuota.
  const cella = html.match(/<td>[^<]*fino a [^<]*video[^<]*<\/td>/i);
  assert.ok(cella, 'nella pagina non c’è più la cella delle foto e dei video dell’abbonamento: la prova va riletta');
  const cambiata = html.replace(cella[0], '<td>Senza limite</td>');
  assert.ok(frasiDellaPaginaFuoriDalPdf(cambiata, `${SCHEDA}.pdf`).includes('Senza limite'));
});

test('SUL REPO VERO: nessun PDF vivo promette un livello senza limiti (G8)', { skip: SENZA_PDFTOTEXT }, () => {
  const pdf = execFileSync('git', ['ls-files', '*.pdf'], { cwd: RADICE, encoding: 'utf8' }).split('\n').filter((p) => p && !p.startsWith('docs/ricerca/'));
  assert.ok(pdf.includes('consegne/vendite/2026-11-26-scheda-visita.pdf'), 'il PDF della scheda della visita non è più fra i PDF vivi: la prova va riletta');
  for (const p of pdf) {
    const testo = testoDaPdf(path.join(RADICE, p));
    assert.notEqual(testo, null, `${p} non si legge`);
    assert.deepEqual(senzaLimiteNelTesto(testo).map((x) => x.frase), [], `${p} promette un livello senza limiti`);
  }
  // La riga che c'era nel PDF fino al 06/12, letta come la legge pdftotext: rossa.
  assert.ok(senzaLimiteNelTesto('« Si parte gratis, per sempre, con un limite al mese. Se vuole tutto senza limiti, l\'abbonamento costa 100 € al mese, e il primo mese è gratis.').length > 0);
});
