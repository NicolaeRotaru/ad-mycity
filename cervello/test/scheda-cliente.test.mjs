#!/usr/bin/env node
// La scheda del cliente dalla foto (26/11/2026) — i quattro controlli di cervello/scheda-cliente.mjs.
//
// COSA PROVA, sui dati veri di Ora del Gusto, La Ragazzetta e La Dolce Dispensa e su loro copie rotte apposta:
//   ① un dato senza fonte https (e non «non_trovato») ferma tutto: niente cifre orfane nella scheda;
//   ② un prezzo nella bozza del sito ferma tutto (gli orari «7.30-22.30» invece passano);
//   ③ se il registro dei fatti cambia il canone o il primo mese e il programma no, o se torna alla forma
//     delle tre fasce, si ferma: niente proposte col listino di ieri;
//   ④ il piano editoriale deve avere i contenuti promessi dal livello consigliato (15 con la versione gratis,
//     al massimo 10 video; con l'abbonamento non meno della versione gratis);
//   ⑤ le pagine escono con quello che il venditore e il cliente devono vedere;
//   ⑥ i dati presi dal web non possono mettere codice nelle pagine (link javascript:, colori o caratteri
//     che chiudono il blocco <style>);
//   ⑦ (26/11, la proposta prima del preventivo) la proposta ha i prezzi, spiega cosa cambia con ogni
//     abbonamento con una frase su misura per ognuno, dice come si paga leggendolo dal registro, e il
//     programma scrive proposta.html e non più preventivo.html;
//   ⑧ dopo il sì, --iscrizione dà al flusso 20 solo dati pubblici dell'attività, mai siti non confermati.
//
// NON-VACUITÀ (provata rompendo il programma apposta): togliendo la riga del controllo ①
// («un dato … vuole la fonte https») il caso ① diventa ROSSO; togliendo il confronto col registro il
// caso ③ diventa ROSSO.
//
// IL LISTINO DEL 05/12/2026. Le tre fasce (Base 100, Business 200, Premium 300, primo mese a metà) sono
// diventate due livelli: la versione gratis, per sempre, con un limite al mese, e l'abbonamento unico da 100
// euro al mese, col primo mese gratis. Rimettendo nel programma il listino vecchio
// (cervello/scheda-cliente.mjs del 05/12 prima del cambio), le prove ①-⑩ sotto diventano rosse.
//
// LA TABELLA DEI LIMITI DEL 06/12/2026 (23:05, firmata da Nicola). L'abbonamento non è più «tutto illimitato»:
// vale 10 volte la versione gratis, con un limite al mese per ogni servizio. Le prove che fino a ieri volevano
// VERDE una frase con «tutto illimitato» adesso la vogliono ROSSA (③bis, ③quinquies, ⑨, ⑪); quelle sui numeri
// vogliono i numeri della tabella, e per l'abbonamento un tetto (⑨bis, ④, ⑩). Misurato il 06/12/2026 con le
// mutazioni del lotto «2026-12-06 tabella dei limiti» in cervello/mutanti.json: rimettendo la regola
// «illimitato» solo sul gratis, com'era, quattro prove di questo file diventano rosse; togliendo il tetto
// dell'abbonamento o quello del piano, una.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { controlla, canoniDalRegistro, pagamentoDalRegistro, datiIscrizione, haPrezzo, paginaScheda, paginaProposta, paginaSito, FASCE, CONDIZIONI, controllaIlProgramma } from '../scheda-cliente.mjs';

const RADICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const leggi = (p) => JSON.parse(fs.readFileSync(path.join(RADICE, p), 'utf8'));
const REGISTRO = leggi('MyCity-Vault/90-Memoria-AI/registro-fatti.json');
const CANONI = canoniDalRegistro(REGISTRO);
const PAGAMENTO = pagamentoDalRegistro(REGISTRO);
const CLIENTI = ['consegne/clienti/2026-11-26-ora-del-gusto/dati.json', 'consegne/clienti/2026-11-26-la-ragazzetta/dati.json', 'consegne/clienti/2026-11-26-la-dolce-dispensa/dati.json'];
const copia = (o) => JSON.parse(JSON.stringify(o));
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Il registro con il fatto `id` cambiato da `cambia` (il registro vero non si tocca). */
const conFatto = (id, cambia, r = copia(REGISTRO)) => {
  const voce = r.fatti.find((f) => f.id === id);
  assert.ok(voce, `nel registro manca ${id}`);
  const prima = voce.valore;
  voce.valore = cambia(voce.valore);
  assert.notEqual(voce.valore, prima, `la modifica di prova a ${id} non ha cambiato niente: il registro ha cambiato parole`);
  return r;
};
const conAbbonamenti = (cambia) => conFatto('sdg.abbonamenti', cambia);
/** Gli errori della scheda di Ora del Gusto col registro `r`. */
const conRegistro = (r) => controlla(leggi(CLIENTI[0]), canoniDalRegistro(r), PAGAMENTO);

test('il registro VERO si legge col listino del 05/12 e la tabella dei limiti del 06/12, e i dati veri dei tre locali passano tutti i controlli', () => {
  assert.deepEqual(CANONI, {
    gratis: 0, abbonamento: 10000, primoMeseGratis: true, primoMeseUnaVolta: true, disdettaNelMeseGratis: true, commissione: 10, preavviso: 30, fattore: 10,
    limiti: {
      gratis: { visite: 1, foto: 30, video: 10, storieMese: 30, storieGiorno: 1, contenuti: 15, settimana: 4, canali: ['Instagram', 'Facebook'], recensioni: 10, aggiornamenti: 1, pagine: 5, modifiche: 2, rapporti: 1, rapportiOgni: 'mese', concorrenti: 6, domande: 1 },
      abbonamento: { visite: 2, foto: 300, video: 100, storieMese: 300, storieGiorno: 10, contenuti: 150, settimana: 33, canali: ['Instagram', 'Facebook', 'TikTok', 'Google'], recensioni: 100, aggiornamenti: 10, pagine: 7, modifiche: 20, rapporti: 1, rapportiOgni: 'settimana', concorrenti: 8, domande: 10 },
    },
    problemi: [],
  }, 'il registro non dà più la tabella del 06/12: la versione gratis e l’abbonamento da 100 euro coi loro limiti al mese, il primo mese gratis una volta sola, il 10%, i 30 giorni di preavviso');
  for (const f of CLIENTI) assert.deepEqual(controlla(leggi(f), CANONI, PAGAMENTO), [], f);
});

test('① un dato «da confermare» senza fonte ferma la scheda', () => {
  const d = copia(leggi(CLIENTI[0]));
  d.campi.find((c) => c.voce === 'Telefono del bar').fonte = null;
  assert.ok(controlla(d, CANONI, PAGAMENTO).some((e) => e.includes('Telefono del bar') && e.includes('fonte')));
  const n = copia(leggi(CLIENTI[0]));
  n.campi.push({ voce: 'Fax', valore: null, stato: 'non_trovato', fonte: null });
  assert.deepEqual(controlla(n, CANONI, PAGAMENTO), [], '«non_trovato» senza fonte è onesto, e passa');
  const f = copia(leggi(CLIENTI[0]));
  f.campi.push({ voce: 'Insegna', valore: 'Ora del Gusto', stato: 'confermato', fonte: 'foto' });
  assert.deepEqual(controlla(f, CANONI, PAGAMENTO), [], 'quello che il venditore legge sulla sua foto vale come fonte');
  assert.match(paginaScheda(f), /foto del venditore/);
});

test('② un prezzo nella bozza del sito la ferma, un orario no', () => {
  assert.equal(haPrezzo('Bar: dal lunedì al sabato, 7.30-22.30'), false);
  assert.equal(haPrezzo('Cappuccino e brioche a 2,50'), true);
  assert.equal(haPrezzo('Menu degustazione 35 €'), true);
  const d = copia(leggi(CLIENTI[1]));
  d.sito_bozza.cosa_offriamo[0].testo = 'Colazione completa a 4 euro.';
  assert.ok(controlla(d, CANONI, PAGAMENTO).some((e) => e.startsWith('bozza del sito')));
});

test('③ un canone o un primo mese cambiati nel registro e non nel programma fermano la proposta; il registro a tre fasce la rende cieca', () => {
  // Il canone nuovo scritto in tutti e due i fatti: il programma stampa ancora 100, si ferma.
  const r = conFatto('pricing.abbonamento', (v) => v.replace('uno solo: 100 euro al mese', 'uno solo: 120 euro al mese'), conAbbonamenti((v) => v.replace('unico da 100 euro al mese', 'unico da 120 euro al mese')));
  const errori = conRegistro(r);
  assert.ok(errori.some((e) => e.startsWith('canone Abbonamento: il registro dice 120 €')), errori.join(' | '));
  assert.ok(controlla(leggi(CLIENTI[0]), null, PAGAMENTO).some((e) => e.startsWith('registro dei fatti')));
  // Il primo mese: se il registro non lo dice più gratis, la proposta che lo promette si ferma.
  const m = conAbbonamenti((v) => v.replace('col primo mese gratis', 'col primo mese a metà prezzo'));
  assert.notEqual(canoniDalRegistro(m)?.primoMeseGratis, true);
  assert.ok(conRegistro(m).some((e) => e.startsWith('registro dei fatti') && e.includes('primo mese gratis')), conRegistro(m).join(' | '));
  // Il listino di prima, copiato dal registro del 02/12: tre fasce e primo mese a metà. Non si legge: cieco.
  const vecchio = conAbbonamenti(() => 'Tre abbonamenti per le attività: Base 100 euro, Business 200 euro, Premium 300 euro al mese, primo mese a metà prezzo, realizzati da SDG Agenzia.');
  assert.equal(canoniDalRegistro(vecchio), null, 'il registro a tre fasce deve dare null: la scheda si ferma invece di stampare il listino vecchio');
  assert.ok(controlla(leggi(CLIENTI[0]), canoniDalRegistro(vecchio), PAGAMENTO).some((e) => e.startsWith('registro dei fatti')));
});

test('③ il registro deve dire ogni numero che la pagina stampa: se uno manca, o i due fatti non coincidono, la proposta si ferma (collaudo del 05/12)', () => {
  assert.deepEqual(conRegistro(REGISTRO), [], 'col registro vero non c’è niente da dire');
  // Le tre rotture chieste dal collaudo.
  // Le foto e i video della versione gratis: in sdg.abbonamenti diventano «una volta sola», in pricing.abbonamento
  // spariscono dalla tabella. Tutti e due i casi fermano la proposta.
  const rotture = {
    'sdg.abbonamenti': (v) => v.replace('30 foto e 10 video al mese', '30 foto e 10 video una volta sola, all’iscrizione'),
    'pricing.abbonamento': (v) => v.replace('SDG passa 1 volta e fa 30 foto e 10 video;', 'SDG passa 1 volta e fa le foto e i video;'),
  };
  for (const [id, rompi] of Object.entries(rotture)) {
    const e = conRegistro(conFatto(id, rompi));
    assert.ok(e.some((x) => x.startsWith('registro dei fatti') && x.includes('foto')), `${id}: ${e.join(' | ')}`);
  }
  const dodici = conRegistro(conFatto('pricing.commissione', (v) => v.replace('10% sul venduto', '12% sul venduto')));
  assert.ok(dodici.some((x) => x.includes('il registro dice 12') && x.includes('10%')), dodici.join(' | '));
  const centoventi = conRegistro(conFatto('pricing.abbonamento', (v) => v.replace('uno solo: 100 euro al mese', 'uno solo: 120 euro al mese')));
  assert.ok(centoventi.some((x) => x.startsWith('registro dei fatti') && x.includes('non coincidono')), centoventi.join(' | '));
  // Gli altri numeri della pagina: contenuti, preavviso, una storia al giorno.
  const venti = conRegistro(conFatto('pricing.abbonamento', (v) => v.replace('15 contenuti (post', '20 contenuti (post'), conAbbonamenti((v) => v.replaceAll('15 contenuti al mese', '20 contenuti al mese'))));
  assert.ok(venti.some((x) => x.includes('20') && x.includes('15')), venti.join(' | '));
  const sessanta = conRegistro(conFatto('pricing.abbonamento', (v) => v.replace('30 giorni di preavviso', '60 giorni di preavviso'), conAbbonamenti((v) => v.replace('30 giorni di preavviso', '60 giorni di preavviso'))));
  assert.ok(sessanta.some((x) => x.includes('60') && x.includes('30')), sessanta.join(' | '));
  const storie = conRegistro(conAbbonamenti((v) => v.replace('una storia al giorno', 'due storie al giorno')));
  assert.ok(storie.some((x) => x.startsWith('registro dei fatti') && x.includes('storia al giorno')), storie.join(' | '));
  // Un numero che il programma stampa e il registro non dice (una sessione ogni 3 mesi) ferma la proposta.
  const servizi = FASCE.gratis.servizi;
  try {
    FASCE.gratis.servizi = [...servizi, ['Foto', 'Una sessione di foto ogni 3 mesi.']];
    const e = conRegistro(REGISTRO);
    assert.ok(e.some((x) => x.startsWith('programma') && x.includes('«3»')), e.join(' | '));
  } finally {
    FASCE.gratis.servizi = servizi;
  }
  // La tabella dei limiti (06/12/2026): se Nicola cambia nel registro un numero dell'abbonamento, il fattore, le
  // pagine o i canali, e il programma stampa ancora quelli di prima, la proposta si ferma.
  const cambiati = [
    ['le foto dell’abbonamento', conFatto('pricing.abbonamento', (v) => v.replace('fa 300 foto e 100 video', 'fa 250 foto e 100 video')), /«300 foto e 100 video» \(l’abbonamento\), il registro dice 250/],
    ['il fattore', conFatto('pricing.abbonamento', (v) => v.replace('10 volte la versione gratis', '8 volte la versione gratis'), conAbbonamenti((v) => v.replace('con 10 volte i limiti', 'con 8 volte i limiti'))), /«10 volte la versione gratis» .*il registro dice 8 \(fattore\)/],
    ['le pagine dell’abbonamento', conFatto('pricing.abbonamento', (v) => v.replace('sito fino a 7 pagine', 'sito fino a 9 pagine')), /«fino a 7 pagine» \(l’abbonamento\), il registro dice 9/],
    ['i canali della versione gratis', conFatto('pricing.abbonamento', (v) => v.replace('su Instagram e Facebook;', 'su Instagram, Facebook e TikTok;')), /«su Instagram e Facebook» \(la versione gratis\)/],
    ['il ritmo dell’analisi', conFatto('pricing.abbonamento', (v) => v.replace('1 rapporto a settimana', '1 rapporto al mese')), /«rapporto a settimana» \(l’abbonamento\)/],
  ];
  for (const [cosa, r, atteso] of cambiati) {
    const e = conRegistro(r);
    assert.ok(e.some((x) => x.startsWith('programma') && atteso.test(x)), `${cosa}: ${e.join(' | ')}`);
  }
});

test('③bis un canone vecchio scritto nel testo libero ferma la proposta (collaudo del 27/11), anche quelli del listino a tre fasce', () => {
  const d = copia(leggi(CLIENTI[0]));
  d.obiezioni = [{ obiezione: '500 euro al mese sono tanti.', risposta: 'Si parte gratis.' }];
  const errori = controlla(d, CANONI, PAGAMENTO);
  assert.ok(errori.some((e) => e.startsWith('prezzo vecchio o sbagliato')), errori.join(' | '));
  // 200 era il Business e 50 il primo mese del Base: dal 05/12 sono prezzi vecchi.
  for (const vecchio of ['200 euro al mese sono tanti.', 'Il primo mese sono 50 euro al mese.']) {
    d.obiezioni = [{ obiezione: vecchio, risposta: 'Si parte gratis.' }];
    assert.ok(controlla(d, CANONI, PAGAMENTO).some((e) => e.startsWith('prezzo vecchio')), vecchio);
  }
  d.obiezioni = [{ obiezione: 'Costa troppo.', risposta: 'Si parte gratis; l’abbonamento è 100 euro al mese, e il primo mese è gratis.' }];
  assert.deepEqual(controlla(d, CANONI, PAGAMENTO).filter((e) => e.includes('obiezioni')), [], 'il canone di oggi e il primo mese gratis passano');
  d.obiezioni = [{ obiezione: 'Un\'agenzia mi chiede 1.500 € al mese.', risposta: 'Con noi si parte gratis.' }];
  assert.ok(!controlla(d, CANONI, PAGAMENTO).some((e) => e.startsWith('prezzo vecchio')), 'il prezzo di un concorrente da 1.500 € non si legge come 500 €');
  // Collaudo del 05/12: i prezzi scritti nella forma di tutti i giorni, senza «al mese».
  const naturali = ['Business 200 €', 'Con Business 200 € avete anche i video', 'L’abbonamento costa 120 euro', 'Il primo mese costa 50 euro', 'Primo mese 50 €', '100 € al giorno', '| Al mese | 0 € | 120 € |', '| Primo mese | 0 € | 50 € |', 'L’abbonamento costa 100 euro e il primo mese 50', '€ 300 al mese'];
  for (const t of naturali) {
    const p = copia(leggi(CLIENTI[0]));
    p.proposta.cosa_facciamo[0].con_noi = t;
    assert.ok(controlla(p, CANONI, PAGAMENTO).some((e) => e.startsWith('prezzo vecchio o sbagliato')), `«${t}» doveva fermare la proposta`);
  }
  for (const t of ['L’abbonamento costa 100 € al mese e vale 10 volte la versione gratis.', 'Il primo mese dell’abbonamento è gratis, poi 100 € al mese.', '| Primo mese | 0 € | gratis |']) {
    const p = copia(leggi(CLIENTI[0]));
    p.proposta.cosa_facciamo[0].con_noi = t;
    assert.deepEqual(controlla(p, CANONI, PAGAMENTO), [], `«${t}» è giusto`);
  }
  // Fino al 06/12 «tutto illimitato» accanto al canone giusto passava: dalla tabella dei limiti il prezzo è giusto,
  // la promessa no.
  const ill = copia(leggi(CLIENTI[0]));
  ill.proposta.cosa_facciamo[0].con_noi = 'L’abbonamento costa 100 € al mese, tutto illimitato.';
  const ei = controlla(ill, CANONI, PAGAMENTO);
  assert.ok(!ei.some((e) => e.startsWith('prezzo')), 'il canone è giusto');
  assert.ok(ei.some((e) => e.includes('l’abbonamento non dà «illimitato»') && e.includes('cosa_facciamo')), ei.join(' | '));
});

test('③quinquies promesse e numeri si controllano in tutti i testi per il cliente, non solo su_misura (collaudo del 05/12)', () => {
  const rompi = (cambia) => { const d = copia(leggi(CLIENTI[2])); cambia(d); return controlla(d, CANONI, PAGAMENTO); };
  assert.equal(leggi(CLIENTI[2]).consigliato, 'gratis');
  const a = rompi((d) => { d.perche_consigliato_cliente = 'Per voi la versione gratis: foto e video illimitati.'; });
  assert.ok(a.some((e) => e.includes('«illimitati»') && e.includes('perche_consigliato_cliente')), a.join(' | '));
  const b = rompi((d) => { d.proposta.cosa_facciamo[3].con_noi = '60 foto e 20 video al mese, fatti da SDG'; });
  assert.ok(b.some((e) => e.includes('«60 foto»') && e.includes('cosa_facciamo')), b.join(' | '));
  assert.ok(b.some((e) => e.includes('«20 video»')), b.join(' | '));
  const c = rompi((d) => { d.proposta.primi_30_giorni[0].cosa = 'Vi presentiamo il vostro referente.'; });
  assert.ok(c.some((e) => e.includes('«referente»') && e.includes('primi_30_giorni')), c.join(' | '));
  // Referente e incontri il registro non li promette in nessun livello: neanche con l'abbonamento.
  for (const frase of ['Fino a 150 contenuti al mese, e un referente tutto vostro.', 'Fino a 100 video al mese, e un incontro al mese per leggere i numeri.']) {
    const e = rompi((d) => { d.proposta.su_misura.abbonamento = frase; });
    assert.ok(e.some((x) => x.includes('proposta.su_misura.abbonamento') && /«(referente|incontro)»/.test(x)), `${frase}: ${e.join(' | ')}`);
  }
  const s = rompi((d) => { d.proposta.su_misura.gratis = 'Il sito web fatto bene, e l’analisi di mercato ogni settimana, con 4 contenuti a settimana.'; });
  assert.ok(s.some((x) => x.includes('ogni settimana') && x.includes('versione gratis')), s.join(' | '));
  // La visita di SDG per le foto e i video è vera: non si ferma. E una frase sull'abbonamento dice quanto vale.
  assert.deepEqual(rompi((d) => { d.proposta.su_misura.gratis = 'SDG viene a trovarvi ogni mese in laboratorio per 30 foto e 10 video, e 4 contenuti a settimana.'; }), []);
  assert.deepEqual(rompi((d) => { d.perche_consigliato_cliente = 'Per voi la versione gratis, con una storia al giorno. Se vi serve di più, l’abbonamento vale 10 volte tanto: fino a 10 storie al giorno.'; }), []);
  // Fino al 06/12 «l’abbonamento è tutto illimitato» qui era verde; dalla tabella dei limiti è una promessa falsa.
  const ill = rompi((d) => { d.perche_consigliato_cliente = 'Per voi la versione gratis, con una storia al giorno. Se vi serve di più, l’abbonamento è tutto illimitato.'; });
  assert.ok(ill.some((e) => e.includes('l’abbonamento non dà «illimitato»') && e.includes('perche_consigliato_cliente')), ill.join(' | '));
});

test('③ter nel testo libero il «primo mese a metà» e i nomi delle tre fasce fermano la proposta', () => {
  // Le frasi vere dei dati.json del 26/11, copiate come sono.
  const d = copia(leggi(CLIENTI[0]));
  d.obiezioni = [{ obiezione: 'Siamo appena aperti.', risposta: 'Il primo mese costa la metà e non c\'è vincolo: si disdice con 30 giorni di preavviso.' }];
  assert.ok(controlla(d, CANONI, PAGAMENTO).some((e) => e.startsWith('primo mese a metà nel testo «obiezioni[0].risposta»')));
  d.obiezioni = [{ obiezione: 'Costa troppo.', risposta: 'Il Base parte da 100 euro, e si sale quando si vuole.' }];
  assert.ok(controlla(d, CANONI, PAGAMENTO).some((e) => e.startsWith('fascia di prima') && e.includes('«Il Base»')));
  const c = copia(leggi(CLIENTI[2]));
  c.perche_consigliato_cliente = 'Per voi consigliamo il Business: 3 contenuti a settimana con 2 video della decorazione.';
  assert.ok(controlla(c, CANONI, PAGAMENTO).some((e) => e.startsWith('fascia di prima nel testo «perche_consigliato_cliente»')));
  // «Google Business» e «di base» non sono le fasce di prima.
  const g = copia(leggi(CLIENTI[0]));
  g.attenzione.push('La scheda Google Business va controllata prima di entrare: di base gli orari sono sbagliati.');
  assert.deepEqual(controlla(g, CANONI, PAGAMENTO), []);
});

test('④ il piano editoriale mantiene la promessa del livello consigliato', () => {
  const d = copia(leggi(CLIENTI[0]));
  assert.equal(d.consigliato, 'gratis');
  d.proposta.piano.righe.pop();
  assert.ok(controlla(d, CANONI, PAGAMENTO).some((e) => e.includes('14 contenuti, la versione gratis ne promette 15')));
  const v = copia(leggi(CLIENTI[0]));
  v.proposta.piano.righe.forEach((r, i) => { if (i < 11) r.formato = 'Reel'; });
  assert.ok(controlla(v, CANONI, PAGAMENTO).some((e) => e.includes('11 video, la versione gratis ne dà al massimo 10')));
  // 10 video stanno nel limite.
  const dieci = copia(leggi(CLIENTI[0]));
  dieci.proposta.piano.righe.forEach((r, i) => { r.formato = i < 10 ? 'Reel' : 'Post'; });
  assert.deepEqual(controlla(dieci, CANONI, PAGAMENTO), []);
  // L'abbonamento ha un tetto (tabella del 06/12/2026): il piano non può mostrare meno della versione gratis, né
  // più contenuti o più video di quelli che l'abbonamento dà in un mese.
  const a = copia(leggi(CLIENTI[0]));
  a.consigliato = 'abbonamento';
  assert.deepEqual(controlla(a, CANONI, PAGAMENTO), []);
  a.proposta.piano.righe.pop();
  assert.ok(controlla(a, CANONI, PAGAMENTO).some((e) => e.includes('meno dei 15 della versione gratis')));
  const tante = (n, video) => {
    const x = copia(leggi(CLIENTI[0]));
    x.consigliato = 'abbonamento';
    const riga = x.proposta.piano.righe[0];
    x.proposta.piano.righe = Array.from({ length: n }, (_, i) => ({ ...riga, formato: i < video ? 'Reel' : 'Post' }));
    return controlla(x, CANONI, PAGAMENTO).filter((e) => e.startsWith('piano editoriale'));
  };
  assert.deepEqual(tante(CANONI.limiti.abbonamento.contenuti, CANONI.limiti.abbonamento.video), [], '150 contenuti con 100 video stanno nel tetto');
  assert.ok(tante(CANONI.limiti.abbonamento.contenuti + 1, 0).some((e) => e.includes('151 contenuti, l’abbonamento ne dà al massimo 150')));
  assert.ok(tante(120, CANONI.limiti.abbonamento.video + 1).some((e) => e.includes('101 video, l’abbonamento ne dà al massimo 100')));
  // Gli id di prima si leggono: Base vale come versione gratis, Business e Premium come abbonamento (terza passata:
  // chi pagava una fascia passa all'abbonamento). Che Business porti all'abbonamento lo prova «⑪ terza passata».
  const p = copia(leggi(CLIENTI[0]));
  p.consigliato = 'premium';
  assert.deepEqual(controlla(p, CANONI, PAGAMENTO), []);
  p.consigliato = 'business';
  assert.deepEqual(controlla(p, CANONI, PAGAMENTO), []);
  p.consigliato = 'oro';
  assert.ok(controlla(p, CANONI, PAGAMENTO).some((e) => e.startsWith('livello consigliato sconosciuto')));
});

test('⑥ i dati presi dal web non possono iniettare codice nelle pagine', () => {
  const d = copia(leggi(CLIENTI[0]));
  d.fonti.push({ titolo: 'trappola', url: 'javascript:alert(1)' });
  d.sito_bozza.palette.accento = 'red}</style><script>alert(1)</script>';
  d.sito_bozza.font.titoli = 'X"><script>';
  const e = controlla(d, CANONI, PAGAMENTO);
  assert.ok(e.some((x) => x.startsWith('fonte «trappola»')), e.join(' | '));
  assert.ok(e.some((x) => x.includes('colore «accento»')));
  assert.ok(e.some((x) => x.includes('carattere «titoli»')));
  const n = copia(leggi(CLIENTI[0]));
  n.campi.push({ voce: 'Link strano', valore: null, stato: 'non_trovato', fonte: 'javascript:alert(1)' });
  n.fonti.push({ titolo: 'trappola', url: 'javascript:alert(1)' });
  assert.doesNotMatch(paginaScheda(n), /javascript:/, 'nessun link che non sia https');
});

test('⑤ le pagine dicono quello che serve, e la scheda resta interna', () => {
  const d = leggi(CLIENTI[1]);
  const scheda = paginaScheda(d);
  assert.match(scheda, /Scheda interna per il venditore/);
  assert.match(scheda, /Cosa ha, cosa non ha, cosa va migliorato/);
  assert.match(scheda, /Domande da fare al titolare/);
  assert.match(scheda, /Consigliato: Gratis · 0 € al mese<\/span><span class="chip">Per sempre, con un limite al mese/);
  const prev = paginaProposta(d, PAGAMENTO);
  assert.doesNotMatch(prev, /Scheda interna/, 'la proposta per il cliente non porta le note interne');
  // Due livelli, non tre: la versione gratis e l'abbonamento da 100 euro col primo mese gratis.
  assert.equal((prev.match(/<article class="fascia/g) ?? []).length, 2);
  assert.match(prev, /<b>0 €<\/b> al mese<\/p><p class="nota">Per sempre, con un limite al mese/);
  assert.match(prev, /<b>100 €<\/b> al mese<\/p><p class="nota">Il primo mese è gratis/);
  assert.doesNotMatch(prev, /la metà|Il primo mese \d|200 €<\/b>|300 €<\/b>|>Base<|>Business<|>Premium</, 'niente del listino a tre fasce');
  // Il 10% sui prodotti venduti tramite MyCity resta anche con l'abbonamento (pricing.commissione, 26/11).
  assert.match(prev, /sui prodotti venduti tramite MyCity resta il 10%/);
  assert.match(prev, /Il primo mese dell’abbonamento è gratis/);
  assert.doesNotMatch(prev, /[Nn]essuna percentuale su quello che vendi/);
  assert.equal((prev.match(/<td class="quando">/g) ?? []).length, 15);
  assert.match(prev, /<iframe[^>]+srcdoc=/);
  const sito = paginaSito(d);
  assert.match(sito, /^<!doctype html>/);
  assert.match(sito, /anteprima non pubblicata/);
  assert.match(sito, /"@type":"Restaurant"/);
});

test('⑦ la proposta: prezzi, cosa cambia fra gratis e abbonamento, come si paga; il preventivo dopo il sì', () => {
  assert.match(PAGAMENTO ?? '', /contanti/, 'il registro dice che per ora si paga in contanti (sdg.pagamento, 26/11)');
  const d = leggi(CLIENTI[0]);
  const html = paginaProposta(d, PAGAMENTO);
  assert.match(html, /<h2>Gratis o abbonamento: cosa cambia per voi<\/h2>/);
  for (const id of ['gratis', 'abbonamento']) assert.ok(html.includes(esc(d.proposta.su_misura[id])), `la frase su misura di «${id}» è nella proposta`);
  assert.match(html, /<th scope="col" class="scelta">Gratis · consigliato<\/th>/, 'la colonna del consigliato si vede');
  assert.match(html, /<th scope="col">Abbonamento<\/th>/);
  // La tabella «cosa cambia» ha due colonne di livelli, più quella dei nomi delle righe.
  const tabella = html.match(/<table class="cambia">[\s\S]*?<\/table>/)[0];
  assert.equal((tabella.match(/<th scope="col"/g) ?? []).length, 3);
  // Le parole di Nicola, e nessuna quantità della proposta vecchia.
  assert.ok(html.includes('Il sito web fatto bene'));
  assert.ok(html.includes('L’analisi di mercato e di business'));
  // Tabella del 06/12/2026: l'abbonamento vale 10 volte la versione gratis, coi suoi numeri; niente «illimitato».
  assert.ok(html.includes('vale 10 volte la versione gratis'));
  for (const t of ['SDG passa 2 volte al mese e fa 300 foto e 100 video', '150 contenuti al mese su Instagram, Facebook, TikTok e Google', 'SDG passa 1 volta al mese e fa 30 foto e 10 video']) assert.ok(html.includes(t), t);
  assert.doesNotMatch(html.replace(/<iframe[\s\S]*?<\/iframe>/, ''), /illimitat|senza limit|sempre a disposizione/i);
  assert.doesNotMatch(html, /Una pagina col vostro nome|Una sessione all’avvio|8 contenuti al mese|referente tutto vostro|SDG Agenzia/);
  assert.match(html, /<b>100 €<\/b> al mese/);
  assert.ok(html.includes(PAGAMENTO.replace(/&/g, '&amp;')), 'come si paga, preso dal registro');
  // Il link del preventivo dei servizi è fermo finché il sito non ha il listino del 05/12: la proposta non lo promette.
  assert.doesNotMatch(html, /preventivo con un link|basta accettarlo|Accetto il preventivo/);
  assert.match(html, /ditelo a chi vi ha portato questa proposta: vi iscriviamo noi/);
  // Rotture apposta: manca una frase, due frasi uguali, il registro senza sdg.pagamento.
  const a = copia(d); delete a.proposta.su_misura.abbonamento;
  assert.ok(controlla(a, CANONI, PAGAMENTO).some((e) => e.includes('con l’abbonamento (proposta.su_misura.abbonamento)')));
  const b = copia(d); b.proposta.su_misura.gratis = b.proposta.su_misura.abbonamento;
  assert.ok(controlla(b, CANONI, PAGAMENTO).some((e) => e.includes('la stessa frase')));
  const r = copia(REGISTRO); r.fatti = r.fatti.filter((f) => f.id !== 'sdg.pagamento');
  assert.equal(pagamentoDalRegistro(r), null);
  assert.ok(controlla(d, CANONI, pagamentoDalRegistro(r)).some((e) => e.includes('sdg.pagamento')));
  // Il programma vero scrive proposta.html e non preventivo.html.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'proposta-'));
  fs.copyFileSync(path.join(RADICE, CLIENTI[1]), path.join(tmp, 'dati.json'));
  const uscita = execFileSync(process.execPath, [path.join(RADICE, 'cervello', 'scheda-cliente.mjs'), tmp], { encoding: 'utf8' });
  assert.match(uscita, /scheda, proposta e bozza del sito/);
  assert.deepEqual(fs.readdirSync(tmp).sort(), ['bozza-sito.html', 'dati.json', 'proposta.html', 'scheda.html']);
  fs.rmSync(tmp, { recursive: true, force: true });
});

// ⑦bis — COME SI PAGA ARRIVA AL CLIENTE PAROLA PER PAROLA (terza passata, 06/12/2026). Il difetto che tiene, grave:
// il testo di `sdg.pagamento` finisce nella proposta tale e quale, e nessuno lo confrontava col listino. Il secondo
// collaudo ha messo il canone a 120 nei due fatti dell'abbonamento e nel programma, lasciando `sdg.pagamento` com'era:
// il programma usciva 0 e la stessa pagina diceva «120 € al mese» e «L'abbonamento da 100 euro al mese». E col testo
// vecchio, «paga in contanti al primo servizio», cioè dentro il mese gratis, usciva 0 lo stesso. Queste prove fanno
// girare il programma vero, da una copia in una cartella temporanea (il programma ricava il registro da dove sta: una
// prova che gli cambia il registro vicino non deve toccare quello vero), e guardano l'uscita e le pagine scritte.
// Togliendo da `controlla` il confronto di sdg.pagamento col listino, le due prove rosse escono 0 e falliscono.
/** Il programma vero in una cartella temporanea, col registro cambiato da `cambiaRegistro` e il programma da `cambiaProgramma`. */
function programmaInCopia({ cambiaRegistro = (r) => r, cambiaProgramma = (s) => s, cambiaDati = (t) => t } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pagamento-'));
  fs.mkdirSync(path.join(tmp, 'cervello'));
  for (const f of ['scheda-cliente.mjs', 'casa-memoria.mjs', 'listino-registro.mjs']) {
    const sorgente = fs.readFileSync(path.join(RADICE, 'cervello', f), 'utf8');
    fs.writeFileSync(path.join(tmp, 'cervello', f), f === 'scheda-cliente.mjs' ? cambiaProgramma(sorgente) : sorgente);
  }
  fs.mkdirSync(path.join(tmp, 'MyCity-Vault', '90-Memoria-AI'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'MyCity-Vault', '90-Memoria-AI', 'registro-fatti.json'), JSON.stringify(cambiaRegistro(copia(REGISTRO))));
  const cliente = path.join(tmp, 'cliente');
  fs.mkdirSync(cliente);
  fs.writeFileSync(path.join(cliente, 'dati.json'), cambiaDati(fs.readFileSync(path.join(RADICE, CLIENTI[0]), 'utf8')));
  let stato = 0;
  let uscita = '';
  try {
    uscita = execFileSync(process.execPath, [path.join(tmp, 'cervello', 'scheda-cliente.mjs'), cliente], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (e) {
    stato = e.status ?? 1;
    uscita = `${e.stdout ?? ''}${e.stderr ?? ''}`;
  }
  const pagine = fs.readdirSync(cliente).filter((f) => f.endsWith('.html'));
  fs.rmSync(tmp, { recursive: true, force: true });
  return { stato, uscita, pagine };
}
const conPagamento = (testo) => (r) => conFatto('sdg.pagamento', () => testo, r);

test('⑦bis il canone a 120 nei due fatti e nel programma, con sdg.pagamento che dice ancora 100: niente proposta, exit 1', () => {
  // Il banco: col registro e il programma veri il programma scrive le tre pagine ed esce 0.
  const vero = programmaInCopia();
  assert.equal(vero.stato, 0, vero.uscita);
  assert.deepEqual(vero.pagine.sort(), ['bozza-sito.html', 'proposta.html', 'scheda.html']);
  const centoventi = programmaInCopia({
    cambiaRegistro: (r) => conFatto('pricing.abbonamento', (v) => v.replace('uno solo: 100 euro al mese', 'uno solo: 120 euro al mese'), conFatto('sdg.abbonamenti', (v) => v.replace('unico da 100 euro al mese', 'unico da 120 euro al mese'), r)),
    cambiaProgramma: (s) => { const t = s.replace("centesimi: 10000, primoMeseGratis: true", "centesimi: 12000, primoMeseGratis: true"); assert.notEqual(t, s, 'il programma ha cambiato forma: la prova non sa più dove mettere il canone'); return t; },
    // Chi cambia il canone aggiorna anche i testi del venditore: l'unico 100 che resta è quello di sdg.pagamento.
    cambiaDati: (t) => t.replaceAll('100 euro', '120 euro'),
  });
  assert.match(PAGAMENTO, /100 euro al mese/, 'sdg.pagamento non dice più «100 euro al mese»: la prova va riletta');
  assert.equal(centoventi.stato, 1, `doveva fermarsi: sdg.pagamento dice 100 e il canone è 120\n${centoventi.uscita}`);
  assert.match(centoventi.uscita, /sdg\.pagamento dice «100 euro»/);
  assert.deepEqual(centoventi.pagine, [], 'con un problema non si scrive nessuna pagina');
});

test('⑦bis un sdg.pagamento che contraddice il primo mese gratis o la versione gratis ferma la proposta', () => {
  // Il testo vecchio del fatto (caccia del 05/12/2026 23:46), copiato com'è: si pagava «al primo servizio».
  const vecchio = 'Per ora l’abbonamento si paga in contanti, di persona: il pagamento online sul sito arriva più avanti. Chi si iscrive a distanza paga in contanti al primo servizio, a chi va comunque sul posto (per esempio SDG per le foto e i video): Nicola non va dal cliente.';
  const r = programmaInCopia({ cambiaRegistro: conPagamento(vecchio) });
  assert.equal(r.stato, 1, `il testo vecchio doveva fermare la proposta\n${r.uscita}`);
  assert.match(r.uscita, /primo mese dell’abbonamento è gratis/);
  assert.match(r.uscita, /«al primo servizio»/);
  assert.deepEqual(r.pagine, []);
  // Le altre contraddizioni, a livello di funzione: si paga subito, la versione gratis si paga, un canone diverso.
  const d = leggi(CLIENTI[0]);
  for (const [testo, atteso] of [
    [PAGAMENTO.replace('dal secondo mese si paga', 'si paga subito'), /«subito»/],
    [`${PAGAMENTO} Anche la versione gratis si paga in contanti, a fine mese.`, /fa pagare la versione gratis/],
    [PAGAMENTO.replace('100 euro al mese', '150 euro al mese'), /«150 euro»/],
    [PAGAMENTO.replace('ha il primo mese gratis', 'ha il primo mese a metà prezzo'), /primo mese/],
  ]) {
    assert.notEqual(testo, PAGAMENTO, 'il fatto sdg.pagamento ha cambiato parole: la prova va riletta');
    const e = controlla(d, CANONI, testo);
    assert.ok(e.some((x) => x.includes('sdg.pagamento') && atteso.test(x)), `«${testo}»: ${e.join(' | ')}`);
  }
  assert.deepEqual(controlla(d, CANONI, PAGAMENTO), [], 'il testo di oggi passa');
});

test('⑧ dopo il sì: i dati per il flusso 20 sono solo quelli pubblici, mai un sito non confermato', () => {
  const d = leggi(CLIENTI[0]);
  const x = datiIscrizione(d);
  assert.deepEqual(Object.keys(x).sort(), ['citta', 'indirizzo', 'nome', 'tipo']);
  assert.equal(x.nome, 'Ora del Gusto');
  assert.equal(x.sito, undefined, 'i tre siti di Ora del Gusto sono «da confermare»: non partono');
  const c = copia(d);
  c.campi.push({ voce: 'Sito ufficiale', valore: 'oradelgusto.it', stato: 'confermato', fonte: 'https://oradelgusto.it' });
  assert.equal(datiIscrizione(c).sito, 'https://oradelgusto.it');
  const n = copia(leggi(CLIENTI[1]));
  n.campi.find((k) => k.voce === 'Indirizzo').stato = 'non_trovato';
  assert.equal(datiIscrizione(n).indirizzo, undefined, 'un indirizzo non trovato non parte');
});

test('⑨ dal collaudo del 26/11: promesse sbagliate, iscrizione pulita, dati vecchi', () => {
  const d = leggi(CLIENTI[0]);
  // promesse che la versione gratis non mantiene: i numeri sono quelli di Nicola (05/12), e niente «illimitato»
  const a = copia(d); a.proposta.su_misura.gratis = 'Tutto illimitato: 8 post al mese, 2 video e 5 foto, e due storie al giorno.';
  const ea = controlla(a, CANONI, PAGAMENTO);
  assert.ok(ea.some((e) => e.includes('la versione gratis non dà «illimitato»')), ea.join(' | '));
  assert.ok(ea.some((e) => e.includes('«8 post» con la versione gratis')), ea.join(' | '));
  assert.ok(ea.some((e) => e.includes('«2 video» con la versione gratis')), ea.join(' | '));
  assert.ok(ea.some((e) => e.includes('«5 foto» con la versione gratis')), ea.join(' | '));
  assert.ok(ea.some((e) => e.includes('«due storie al giorno» con la versione gratis')), ea.join(' | '));
  // la frase del Business del 26/11, copiata com'è: 3 a settimana era il ritmo vecchio, oggi sono circa 4
  const b = copia(d); b.proposta.su_misura.gratis = 'Un sito di più pagine (colazione, pasticceria, aperitivo); 3 contenuti a settimana, con 2 video del banco della colazione.';
  const eb = controlla(b, CANONI, PAGAMENTO);
  assert.ok(eb.some((e) => e.includes('«3 contenuti a settimana» con la versione gratis')), eb.join(' | '));
  // i numeri giusti passano; l'abbonamento (tabella del 06/12/2026) li dà «fino a»: sotto il tetto passa
  const ok = copia(d);
  ok.proposta.su_misura.gratis = 'Il sito web fatto bene; 15 contenuti al mese, 4 contenuti a settimana, 1 storia al giorno, 30 storie al mese, 30 foto e 10 video.';
  ok.proposta.su_misura.abbonamento = 'Fino a 40 contenuti al mese se servono, e un video per ognuno degli 8 eventi.';
  assert.deepEqual(controlla(ok, CANONI, PAGAMENTO), []);
  // ⑨bis — fino al 06/12 «Tutto illimitato» qui era verde: adesso è rosso, e un numero sopra il tetto anche.
  const ill = copia(d); ill.proposta.su_misura.abbonamento = 'Tutto illimitato: 40 contenuti al mese se servono, e un video per ognuno degli 8 eventi.';
  const eil = controlla(ill, CANONI, PAGAMENTO);
  assert.ok(eil.some((e) => e.includes('l’abbonamento non dà «illimitato»') && e.includes('proposta.su_misura.abbonamento')), eil.join(' | '));
  const sopra = copia(d); sopra.proposta.su_misura.abbonamento = '200 contenuti al mese, 400 foto e 150 video, 12 storie al giorno, sito di 9 pagine e risposte a 300 recensioni.';
  const es = controlla(sopra, CANONI, PAGAMENTO);
  for (const t of ['«200 contenuti» con l’abbonamento', '«400 foto» con l’abbonamento', '«150 video» con l’abbonamento', '«12 storie al giorno» con l’abbonamento', '«risposte a 300 recensioni» con l’abbonamento']) {
    assert.ok(es.some((e) => e.includes(t) && e.includes('fino a')), `${t}: ${es.join(' | ')}`);
  }
  // Con la versione gratis i contenuti vanno solo su Instagram e Facebook.
  const tik = copia(d); tik.proposta.su_misura.gratis = 'Il sito web fatto bene, e 15 contenuti al mese anche su TikTok.';
  assert.ok(controlla(tik, CANONI, PAGAMENTO).some((e) => e.includes('solo su Instagram e Facebook')), 'TikTok con la versione gratis');
  // gli id di prima nel blocco su_misura FERMANO la scheda: il testo scritto per le tre fasce non va mai in pagina
  // (collaudo del 05/12). Il «consigliato» di prima invece si legge ancora.
  const vecchie = copia(d); vecchie.proposta.su_misura = { base: 'Un sito unico di una pagina; 8 contenuti al mese su Facebook e Instagram.', business: 'Un sito di più pagine; 3 contenuti a settimana, con 2 video del banco.', premium: 'Il banco fotografato e filmato ogni mese, e un incontro al mese.' };
  const ev = controlla(vecchie, CANONI, PAGAMENTO);
  assert.ok(ev.some((e) => e.includes('da riscrivere sul listino del 05/12') && e.includes('base, business, premium')), ev.join(' | '));
  const ids = copia(d); ids.proposta.su_misura = { business: d.proposta.su_misura.gratis, premium: d.proposta.su_misura.abbonamento };
  assert.ok(controlla(ids, CANONI, PAGAMENTO).some((e) => e.includes('da riscrivere sul listino del 05/12')), 'anche con frasi giuste, le chiavi di prima si riscrivono');
  const mista = copia(d); mista.proposta.su_misura.premium = 'Il banco fotografato e filmato ogni mese, e un incontro al mese.';
  assert.ok(controlla(mista, CANONI, PAGAMENTO).some((e) => e.includes('da riscrivere sul listino del 05/12')), 'una chiave vecchia accanto alle nuove ferma lo stesso');
  assert.doesNotMatch(paginaProposta(vecchie, PAGAMENTO), /8 contenuti al mese|incontro al mese|3 contenuti a settimana/, 'il testo vecchio non va mai in pagina');
  const cons = copia(d); cons.consigliato = 'business';
  assert.deepEqual(controlla(cons, CANONI, PAGAMENTO), [], 'il «consigliato» di prima resta leggibile');
  // iscrizione: mai un sito di elenco o di un vicino, mai un recapito, mai un indirizzo incerto
  const t = copia(d); t.campi.push({ voce: 'Sito 1', valore: 'tripadvisor.it/Restaurant-ora', stato: 'confermato', fonte: 'https://www.tripadvisor.it/Restaurant-ora' });
  t.campi.find((c) => c.voce === 'Sito 1' && c.stato === 'da_confermare').stato = 'confermato';
  assert.equal(datiIscrizione(t).sito, undefined, 'un sito letto su un elenco non parte');
  const v = copia(d); v.campi.push({ voce: 'Sito del vicino (Pizzium)', valore: 'pizzium.com', stato: 'confermato', fonte: 'https://pizzium.com' });
  assert.equal(datiIscrizione(v).sito, undefined, 'il sito di un vicino non parte');
  const due = copia(d); due.campi.push({ voce: 'Sito ufficiale', valore: 'oradelgusto.it', stato: 'confermato', fonte: 'https://oradelgusto.it' }, { voce: 'Sito 2', valore: 'oradelgusto.eatbu.com', stato: 'confermato', fonte: 'https://oradelgusto.eatbu.com' });
  due.campi = due.campi.filter((c) => !(c.voce === 'Sito 2' && c.stato === 'da_confermare'));
  assert.equal(datiIscrizione(due).sito, undefined, 'con due siti confermati non ne parte nessuno');
  const tel = copia(d); tel.tipo = 'Bar, cell. 333 123 4567';
  assert.throws(() => datiIscrizione(tel), /numero o un'email/);
  const fr = copia(d); fr.campi.find((c) => c.voce === 'Indirizzo').stato = 'frammento';
  assert.equal(datiIscrizione(fr).indirizzo, undefined, 'un indirizzo che è solo un indizio non parte');
  // dati vecchi: il blocco «preventivo» si legge ancora, e l'errore dice cosa fare
  const vecchio = copia(d); vecchio.preventivo = vecchio.proposta; delete vecchio.proposta; delete vecchio.preventivo.su_misura;
  assert.ok(controlla(vecchio, CANONI, PAGAMENTO).some((e) => e.includes('ora si chiama «proposta»')));
  const misto = copia(vecchio); misto.proposta = { su_misura: d.proposta.su_misura };
  assert.deepEqual(controlla(misto, CANONI, PAGAMENTO), [], 'aggiungere solo proposta.su_misura a un dati.json vecchio basta');
  // su telefono il consigliato si vede anche senza l'intestazione
  assert.match(paginaProposta(d, PAGAMENTO), /data-l="Gratis · consigliato"/);
});

test('⑪ terza passata (minori del secondo collaudo): chi nega l’abbonamento parla del gratis, i sinonimi, le percentuali, le fasce senza articolo', () => {
  const rompi = (consigliato, cambia) => { const d = copia(leggi(CLIENTI[2])); d.consigliato = consigliato; cambia(d); return controlla(d, CANONI, PAGAMENTO); };
  // Nuovo 3: le due frasi del collaudo, verdi perché «abbonament» faceva scegliere il metro dell'abbonamento.
  for (const consigliato of ['gratis', 'abbonamento']) {
    const a = rompi(consigliato, (d) => { d.perche_consigliato_cliente = 'Si parte senza abbonamento: foto e video illimitati.'; });
    assert.ok(a.some((e) => e.includes('la versione gratis non dà «illimitati»')), `${consigliato}: ${a.join(' | ')}`);
    const b = rompi(consigliato, (d) => { d.perche_consigliato_cliente = 'Non serve l’abbonamento: 60 foto e 20 video al mese anche gratis.'; });
    assert.ok(b.some((e) => e.includes('«60 foto» con la versione gratis')) && b.some((e) => e.includes('«20 video» con la versione gratis')), `${consigliato}: ${b.join(' | ')}`);
  }
  // Una frase coi due livelli si giudica parte per parte.
  const m = rompi('abbonamento', (d) => { d.perche_consigliato_cliente = 'Con la versione gratis 60 foto al mese, con l’abbonamento tutto illimitato.'; });
  assert.ok(m.some((e) => e.includes('«60 foto» con la versione gratis')), m.join(' | '));
  // Nuovo 6: i sinonimi.
  const casi = [
    ['gratis', 'Con la versione gratis una visita nel locale ogni settimana.', /visite ogni settimana/],
    ['gratis', 'Con la versione gratis avete una persona dedicata.', /persona dedicata/],
    ['gratis', 'Con la versione gratis post infiniti.', /«infiniti»/],
    ['abbonamento', 'Con l’abbonamento fino a 150 contenuti, e una riunione al mese.', /riunioni/],
    ['abbonamento', 'Con l’abbonamento tutto illimitato, e il primo mese è gratis.', /l’abbonamento non dà «illimitato»/],
    ['abbonamento', 'Con l’abbonamento post infiniti.', /«infiniti»/],
  ];
  for (const [consigliato, frase, atteso] of casi) {
    const e = rompi(consigliato, (d) => { d.perche_consigliato_cliente = frase; });
    assert.ok(e.some((x) => atteso.test(x)), `«${frase}»: ${e.join(' | ')}`);
  }
  // Nuovo 5, nella proposta: la percentuale e le fasce senza articolo.
  const p = rompi('gratis', (d) => { d.proposta.cosa_facciamo[0].con_noi = 'Il 15% su quello che vendete tramite MyCity.'; });
  assert.ok(p.some((e) => e.startsWith('percentuale sbagliata') && e.includes('«15%»')), p.join(' | '));
  const f = rompi('gratis', (d) => { d.obiezioni = [{ obiezione: 'Cosa mi consigliate?', risposta: 'Vi consigliamo l’abbonamento Premium.' }]; });
  assert.ok(f.some((e) => e.startsWith('fascia di prima') && e.includes('abbonamento Premium')), f.join(' | '));
  // Le frasi giuste restano verdi. Fino al 06/12 qui c'erano «L’abbonamento è tutto illimitato…» e «Tutto
  // illimitato, con l’abbonamento.»: dalla tabella dei limiti sono rosse (sotto), e al loro posto ci sono le frasi
  // che negano o che dicono «senza limiti» di altro.
  for (const frase of ['L’abbonamento vale 10 volte la versione gratis, e il primo mese è gratis.', 'L’abbonamento non è illimitato: vale 10 volte la versione gratis.', 'Stare su MyCity è gratis: caricate prodotti senza limiti.', 'Sui prodotti venduti tramite MyCity resta il 10%.', 'SDG viene una volta al mese per le 30 foto e i 10 video, e i post sono 4 a settimana.', 'La scheda Google Business la sistemiamo noi.']) {
    assert.deepEqual(rompi('gratis', (d) => { d.perche_consigliato_cliente = frase; }), [], frase);
  }
  for (const frase of ['L’abbonamento è tutto illimitato, e il primo mese è gratis.', 'Tutto illimitato, con l’abbonamento.']) {
    for (const consigliato of ['gratis', 'abbonamento']) {
      const e = rompi(consigliato, (d) => { d.perche_consigliato_cliente = frase; });
      assert.ok(e.some((x) => x.includes('l’abbonamento non dà «illimitato»')), `${consigliato}, «${frase}»: ${e.join(' | ')}`);
    }
  }
  // n.11: il «consigliato» Business di un dati.json vecchio è l'abbonamento, come per Caffè di Piacenza.
  const vecchio = copia(leggi(CLIENTI[0])); vecchio.consigliato = 'business';
  assert.match(paginaProposta(vecchio, PAGAMENTO), /data-l="Abbonamento · consigliato"/);
});

test('⑩ i testi dei due livelli usano solo le quantità della tabella di Nicola (06/12/2026), e le condizioni il primo mese gratis', () => {
  assert.deepEqual(Object.keys(FASCE), ['gratis', 'abbonamento']);
  assert.equal(FASCE.gratis.centesimi, 0);
  assert.equal(FASCE.abbonamento.centesimi, 10000);
  // In ogni livello i soli numeri ammessi sono quelli della sua riga nella tabella del registro (più il fattore e
  // il canone). Fino al 06/12 l'abbonamento non aveva numeri, perché era «tutto illimitato»: adesso li ha tutti.
  const numeri = (f) => [...JSON.stringify({ inPratica: f.inPratica, servizi: f.servizi, perChi: f.perChi }).matchAll(/\d+/g)].map((m) => Number(m[0]));
  for (const id of ['gratis', 'abbonamento']) {
    const ammessi = new Set([...Object.values(CANONI.limiti[id]).filter((x) => typeof x === 'number'), CANONI.fattore]);
    for (const n of numeri(FASCE[id])) assert.ok(ammessi.has(n), `numero non detto dal registro (${id}): ${n}`);
  }
  for (const n of [300, 100, 150, 10, 7, 20, 8, 2]) assert.ok(numeri(FASCE.abbonamento).includes(n), `l’abbonamento stampa il suo ${n}`);
  assert.match(CONDIZIONI, /Il primo mese dell’abbonamento è gratis/);
  assert.doesNotMatch(CONDIZIONI, /metà/);
  assert.match(CONDIZIONI, /30 giorni di preavviso/);
  // Il programma controlla se stesso prima di scrivere: nessuno dei due livelli dice «illimitato» da nessuna parte
  // (né in «Per chi», né nelle righe dei servizi), ogni numero è quello del registro, e le condizioni non
  // promettono la carta (spenta: sdg.pagamento).
  const listino = canoniDalRegistro(REGISTRO);
  assert.deepEqual(controllaIlProgramma(listino), []);
  const livello = (id, cambia) => { const f = copia(FASCE); cambia(f[id]); return controllaIlProgramma(listino, { fasce: f }); };
  for (const id of ['gratis', 'abbonamento']) {
    assert.ok(livello(id, (g) => { g.perChi = 'Per chi vuole tutto: tutto illimitato.'; }).some((e) => e.includes('illimitato')), id);
    assert.ok(livello(id, (g) => { g.servizi = [...g.servizi, ['Il resto', 'Tutto illimitato, sempre a disposizione.']]; }).some((e) => /illimitato|sempre a disposizione/i.test(e)), id);
  }
  // Fino al 06/12 «Il resto: Tutto illimitato» era la riga giusta dell'abbonamento: il programma di allora, con
  // l'abbonamento senza numeri e senza limite, si ferma.
  assert.ok(livello('abbonamento', (g) => { delete g.limite; }).some((e) => e.includes('non ha un limite al mese')));
  // Un numero dell'abbonamento sbagliato nel programma (200 video invece di 100) lo ferma.
  assert.ok(livello('abbonamento', (g) => { g.inPratica.foto = g.inPratica.foto.replace('100 video', '200 video'); }).some((e) => e.startsWith('programma') && e.includes('200')));
  assert.ok(livello('abbonamento', (g) => { g.limite.contenuti = 1000; }).some((e) => e.includes('contenuti 1000, il registro 150')));
  assert.ok(controllaIlProgramma(listino, { condizioni: `${CONDIZIONI} Si paga con carta.` }).some((e) => e.includes('carta')));
  assert.ok(controllaIlProgramma(listino, { cambia: { gratis: 'L’abbonamento è tutto illimitato.', abbonamento: 'L’abbonamento vale 12 volte la versione gratis.' } }).some((e) => e.includes('illimitato')));
  for (const id of ['gratis', 'abbonamento']) {
    for (const f of Object.values(FASCE[id].inPratica).concat(FASCE[id].perChi, FASCE[id].servizi.flat())) assert.doesNotMatch(f, /illimitat|senza limit|sempre a disposizione/i, f);
  }
  assert.doesNotMatch(CONDIZIONI, /carta|bancomat/i);
  // Sul lato SDG si dice «la vostra attività», mai «il vostro negozio» (sdg.lessico, 27/11).
  const html = paginaProposta(leggi(CLIENTI[2]), PAGAMENTO);
  assert.doesNotMatch(html.replace(/<iframe[\s\S]*?<\/iframe>/, ''), /\b(tuo|vostro) negozio\b/i);
});

// Collaudo del 06/12/2026 (M2): togliendo questi tre controlli dal programma, nessuna prova diventava rossa.
test('il programma della proposta controlla «una al giorno», «una volta sola» e la disdetta nel mese gratis (collaudo del 06/12/2026, M2)', () => {
  assert.deepEqual(controllaIlProgramma(CANONI), [], 'il programma di oggi è verde');
  // L'abbonamento dà fino a 10 storie al giorno: «una al giorno» nel suo testo è il numero della versione gratis.
  const f = copia(FASCE);
  f.abbonamento.inPratica.piano = f.abbonamento.inPratica.piano.replace(/fino a \d+ al giorno/, 'una al giorno');
  assert.notEqual(f.abbonamento.inPratica.piano, FASCE.abbonamento.inPratica.piano, 'la frase del piano dell’abbonamento è cambiata: la prova va riletta');
  assert.ok(controllaIlProgramma(CANONI, { fasce: f }).some((e) => e.includes('una al giorno')));
  // Il registro dice che il primo mese gratis vale una volta sola per attività, e che si può disdire anche in quel
  // mese: le condizioni stampate devono dirlo.
  const senzaUnaVolta = CONDIZIONI.replace(', una volta sola per attività', '');
  assert.notEqual(senzaUnaVolta, CONDIZIONI);
  assert.ok(controllaIlProgramma(CANONI, { condizioni: senzaUnaVolta }).some((e) => e.includes('una volta sola')));
  const senzaDisdetta = CONDIZIONI.replace(', e si può disdire anche in quel mese', '');
  assert.notEqual(senzaDisdetta, CONDIZIONI);
  assert.ok(controllaIlProgramma(CANONI, { condizioni: senzaDisdetta }).some((e) => e.includes('disdire anche nel mese gratis')));
});
