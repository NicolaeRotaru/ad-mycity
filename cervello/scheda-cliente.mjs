#!/usr/bin/env node
// LA SCHEDA DEL CLIENTE DALLA FOTO — 26/11/2026.
//
// Nicola, 26/11: «faccio la foto al negozio … in automatico deve crearsi la scheda del cliente e fare
// tutte le analisi … questa scheda serve al venditore per avere un'idea chiara di quello che ha, non ha,
// di potenziale … Invece nel preventivo ci deve essere già l'anteprima: un piano editoriale già fatto,
// una bozza del sito seguendo gli standard, i punti deboli, forti, e tutto quello che possiamo offrire».
//
// 26/11/2026, più tardi — Nicola: «prima del preventivo si farà la proposta … il preventivo lo si crea
// solo quando si ha l'ok dall'imprenditore … che gli daremo tramite link, e lui basterà accettare».
// «Nella proposta si vedono i prezzi», e «bisogna spiegare la personalizzazione del prodotto in base
// all'abbonamento»; «paga con i contanti per il momento». Quindi DUE MOMENTI:
//   ① la PROPOSTA, subito dalla foto o dal nome: le tre pagine qui sotto, prezzi compresi;
//   ② il PREVENTIVO, solo dopo il sì del titolare: è il link col codice del sito (flusso 20 di n8n),
//     che il titolare apre e accetta. Questo programma lo prepara e basta: `--iscrizione` stampa i
//     dati pubblici da dare al flusso 20.
//     ⛔ Dal 05/12/2026 il momento ② è FERMO per i servizi: il preventivo del sito (mycity,
//     app/preventivo/[codice], lib/agenzia/preventivo.ts) mostra ancora le tre fasce e il primo mese a metà,
//     senza la versione gratis. Finché il sito non ha il listino del 05/12 il link dei servizi non si manda:
//     al sì del titolare la sessione lo scrive a Nicola (brief consegne/sessioni/2026-12-05-listino-gratis-e-
//     abbonamento.md). Per «solo MyCity», il marketplace senza servizi, `--iscrizione` resta com'è.
//
// La sessione che riceve la foto fa la ricerca e scrive UN file di dati (`dati.json`). Questo programma
// lo controlla e ne fa sempre le stesse tre pagine:
//   · scheda.html      → per il venditore, interna: ha / non ha / da migliorare / potenziale / offerta;
//   · proposta.html    → per il cliente: punti forti e deboli, bozza del sito, piano editoriale, cosa
//                        cambia fra la versione gratis e l’abbonamento, i prezzi e come si paga;
//   · bozza-sito.html  → la bozza del sito a schermo intero (la stessa che la proposta mostra nel telefono).
//
// 05/12/2026 verso le 23:00 — Nicola cambia il listino: le tre fasce (Base, Business, Premium) diventano DUE
// livelli. La versione GRATIS, per sempre, con un limite al mese, e l'ABBONAMENTO unico da 100 euro al mese
// col primo mese gratis (registro dei fatti: pricing.abbonamento, sdg.abbonamenti). Le cartelle fatte prima
// scrivono ancora `base`, `business`, `premium`: si leggono, Base come la versione gratis, Business e Premium
// come l'abbonamento (ID_VECCHI, qui sotto: il perché è lì).
//
// 06/12/2026 alle 23:05 — Nicola firma la tabella dei limiti: l'abbonamento non è più «tutto illimitato», vale
// 10 volte la versione gratis, con un numero per ogni servizio (visite di SDG, foto e video, storie, contenuti e
// canali, Google, sito, analisi). Ogni numero che la proposta stampa sta nella tabella del registro, e il programma
// lo controlla prima di scrivere (`controllaIlProgramma`). Una promessa «illimitata» adesso è falsa per tutti e due i
// livelli, e ferma la proposta.
//
// I CONTROLLI (se uno fallisce, niente pagine ed exit 1):
//   ① ogni dato ha uno stato vero (confermato · da_confermare · frammento · non_trovato) e, se non è
//     «non_trovato», l'indirizzo https della pagina da cui viene (o "foto", se l'ha letto il venditore
//     sulla foto che ha scattato): niente dati orfani;
//   ② nella bozza del sito niente prezzi (stessa regola del sito: lib/agenzia/bozza-sito-ad.ts);
//   ③ il canone dell'abbonamento, il primo mese gratis e i limiti di ogni livello sono quelli del registro dei
//     fatti (pricing.abbonamento, sdg.abbonamenti): se Nicola li cambia lì e qui no, o se il registro cambia
//     forma, il programma si ferma invece di stampare una proposta vecchia. Nel testo libero non passano i
//     canoni di prima, il «primo mese a metà», i nomi delle tre fasce né «illimitato» per nessun livello;
//   ④ il piano editoriale mantiene la promessa del livello consigliato: con la versione gratis 15
//     contenuti al mese e al massimo 10 video; con l'abbonamento non meno della versione gratis e non più
//     del suo limite al mese (tabella del 06/12/2026);
//   ⑤ la personalizzazione: per OGNI livello una frase su misura per questo cliente
//     (`proposta.su_misura.gratis|abbonamento`), diverse fra loro e con i numeri del livello;
//   ⑥ come si paga lo dice il registro dei fatti (sdg.pagamento): se manca, niente proposta.
//
// Uso:  node cervello/scheda-cliente.mjs consegne/clienti/<cartella>        (scrive le tre pagine)
//       node cervello/scheda-cliente.mjs consegne/clienti/<cartella> --solo-controlla
//       node cervello/scheda-cliente.mjs consegne/clienti/<cartella> --iscrizione   (dopo il sì a «solo MyCity»: i dati per il flusso 20)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { RADICE_REPO, CARTELLE_MEMORIA } from './casa-memoria.mjs';
import { listinoDalRegistro, importiFuoriListino, percentualiFuoriListino, fasciaVecchiaNominata, partiConLivello, pagamentoFuoriListino, senzaLimiteNelListino, numeroDi, SENZA_LIMITE, PRIMO_MESE_A_META } from './listino-registro.mjs';

// Il registro dei fatti si LEGGE e basta: questo programma scrive solo nella cartella del cliente.
const REGISTRO = path.join(RADICE_REPO, CARTELLE_MEMORIA[0], '90-Memoria-AI', 'registro-fatti.json');

// I due livelli del listino (05/12/2026) con la tabella dei limiti firmata da Nicola il 06/12/2026 alle 23:05
// (pricing.abbonamento, sezioni «① GRATIS» e «② L'ABBONAMENTO»). Ogni numero qui sotto è nella tabella, e il
// programma lo controlla prima di scrivere (`controllaIlProgramma`): se Nicola cambia un limite nel registro e qui
// no, la proposta si ferma. «Il sito web fatto bene» e «l'analisi di mercato e di business» sono parole di Nicola.
// Fino al 06/12 l'abbonamento diceva «tutto illimitato e sempre a disposizione»: adesso vale 10 volte la versione
// gratis, e nessuno dei due livelli promette niente «senza limite». «Con l'AI accanto per il resto» Nicola lo ha
// detto per la versione gratis: resta una nota interna, la proposta al cliente non lo nomina (la scheda della visita
// lo mette fra le parole da non dire). Il sito, lib/agenzia/preventivo.ts, il 05/12 ha ancora le tre fasce: lo
// porta ai due livelli il reparto tech.
export const FASCE = {
  gratis: {
    nome: 'Gratis', il: 'la versione gratis', con: 'con la versione gratis', centesimi: 0,
    // Il limite al mese della versione gratis (tabella del 06/12/2026). `settimana` è il ritmo dei contenuti, ricavato
    // dai 15 al mese (cervello/listino-registro.mjs, limitiDellaSezione): serve a giudicare le frasi del venditore.
    limite: { visite: 1, foto: 30, video: 10, storieMese: 30, storieGiorno: 1, contenuti: 15, settimana: 4, canali: ['Instagram', 'Facebook'], recensioni: 10, aggiornamenti: 1, pagine: 5, modifiche: 2, rapporti: 1, rapportiOgni: 'mese', concorrenti: 6, domande: 1 },
    inPratica: {
      sito: 'Il sito web fatto bene, fino a 5 pagine, con 2 modifiche al mese',
      piano: '15 contenuti al mese su Instagram e Facebook, e 30 storie, una al giorno',
      foto: 'SDG passa 1 volta al mese e fa 30 foto e 10 video',
      google: 'Risposte a 10 recensioni al mese e 1 aggiornamento della scheda',
      analisi: 'L’analisi di mercato e di business: 1 rapporto al mese con 6 concorrenti, e 1 domanda',
    },
    notaPrezzo: 'Per sempre, con un limite al mese',
    perChi: 'Per partire senza pagare niente: tutti i servizi, con un limite al mese.',
    servizi: [
      ['Foto e video', 'SDG passa 1 volta al mese e fa 30 foto e 10 video.'],
      ['Storie', '30 storie al mese, una al giorno.'],
      ['Contenuti', '15 contenuti al mese su Instagram e Facebook: post, caroselli e reel.'],
      ['Google', 'Risposte a 10 recensioni al mese e 1 aggiornamento della scheda.'],
      ['Sito web', 'Il sito web fatto bene, fino a 5 pagine, con 2 modifiche al mese.'],
      ['Analisi', '1 rapporto al mese con 6 concorrenti, e 1 domanda.'],
    ],
  },
  abbonamento: {
    nome: 'Abbonamento', il: 'l’abbonamento', con: 'con l’abbonamento', centesimi: 10000, primoMeseGratis: true,
    // Il limite al mese dell'abbonamento (tabella del 06/12/2026): 10 volte la versione gratis, tranne le visite di
    // SDG, le pagine del sito e i concorrenti (scelta dell'AD firmata da Nicola). È un tetto: il venditore può
    // proporre meno, mai di più.
    limite: { visite: 2, foto: 300, video: 100, storieMese: 300, storieGiorno: 10, contenuti: 150, settimana: 35, canali: ['Instagram', 'Facebook', 'TikTok', 'Google'], recensioni: 100, aggiornamenti: 10, pagine: 7, modifiche: 20, rapporti: 1, rapportiOgni: 'settimana', concorrenti: 8, domande: 10 },
    inPratica: {
      sito: 'Il sito web fatto bene, fino a 7 pagine, con 20 modifiche al mese',
      piano: '150 contenuti al mese su Instagram, Facebook, TikTok e Google, e 300 storie, fino a 10 al giorno',
      foto: 'SDG passa 2 volte al mese e fa 300 foto e 100 video',
      google: 'Risposte a 100 recensioni al mese e 10 aggiornamenti della scheda',
      analisi: 'L’analisi di mercato e di business: 1 rapporto a settimana con 8 concorrenti, e 10 domande al mese',
    },
    notaPrezzo: 'Il primo mese è gratis',
    perChi: 'Per chi vuole di più: 10 volte la versione gratis.',
    servizi: [
      ['Foto e video', 'SDG passa 2 volte al mese e fa 300 foto e 100 video.'],
      ['Storie', '300 storie al mese, fino a 10 al giorno.'],
      ['Contenuti', '150 contenuti al mese su Instagram, Facebook, TikTok e Google.'],
      ['Google', 'Risposte a 100 recensioni al mese e 10 aggiornamenti della scheda.'],
      ['Sito web', 'Il sito web fatto bene, fino a 7 pagine, con 20 modifiche al mese.'],
      ['Analisi', '1 rapporto a settimana con 8 concorrenti, e 10 domande al mese.'],
      ['Il primo mese', 'Gratis, una volta sola per attività: si paga dal secondo mese.'],
    ],
  },
};
/**
 * Gli id delle tre fasce di prima (fino al 05/12/2026) nel «consigliato» di un dati.json vecchio: Base → gratis,
 * Business e Premium → abbonamento. Il Business va all'abbonamento come ha deciso Nicola per l'unico abbonato vero
 * (pricing.abbonamento: Caffè di Piacenza, che aveva il Business a 200 euro, passa all'abbonamento da 100), e come
 * propone il brief al sito (consegne/sessioni/2026-12-05-listino-gratis-e-abbonamento.md). Fino alla seconda passata
 * il Business andava alla versione gratis: un venditore che consigliava il Business si trovava proposto il gratis.
 */
export const ID_VECCHI = { base: 'gratis', business: 'abbonamento', premium: 'abbonamento' };
/** Il livello di oggi per un id scritto in un dati.json, nuovo o vecchio; `null` se non è nessuno dei due. */
export const livelloDi = (id) => (Object.hasOwn(FASCE, id ?? '') ? id : ID_VECCHI[id]) ?? null;
/**
 * La frase su misura di ogni livello: solo `gratis` e `abbonamento`. Le frasi scritte per le tre fasce di prima
 * (`base`, `business`, `premium`) non si leggono più e fermano la scheda (collaudo del 05/12/2026): promettevano
 * quantità che il listino nuovo non ha, e non devono mai finire in pagina.
 */
export function suMisura(pv) {
  const sm = pv?.su_misura ?? {};
  return { gratis: sm.gratis, abbonamento: sm.abbonamento };
}
// Stare su MyCity è gratis (pricing.mycity_gratuita). Il 10% sui prodotti venduti tramite MyCity resta anche con
// l'abbonamento (pricing.commissione, Nicola 26/11/2026). Il primo mese dell'abbonamento è gratis (05/12/2026), una
// volta sola per attività, e si può disdire anche in quel mese (pricing.abbonamento, 06/12/2026).
export const CONDIZIONI = 'Stare su MyCity è gratis. Nessun vincolo di durata: si disdice quando si vuole, con 30 giorni di preavviso. Il primo mese dell’abbonamento è gratis, una volta sola per attività, e si può disdire anche in quel mese. Su quello che vendete al banco non prendiamo niente; sui prodotti venduti tramite MyCity resta il 10%, che paga la consegna e il servizio.';

// La frase sopra la tabella «cosa cambia», secondo il livello consigliato. Il programma la controlla come le altre
// (`controllaIlProgramma`): «10 volte» è il fattore del registro.
export const CAMBIA = {
  gratis: 'La bozza del sito e il piano editoriale che avete visto sopra sono quelli della versione gratis, che vi consigliamo per partire: non costa niente, e ha un limite al mese. L’abbonamento vale 10 volte la versione gratis: ecco cosa cambia, in pratica.',
  abbonamento: 'La bozza del sito e il piano editoriale che avete visto sopra sono quelli dell’abbonamento, che vi consigliamo: vale 10 volte la versione gratis. Tutti e due i livelli hanno un limite al mese: ecco cosa cambia, in pratica.',
};

const STATI = {
  confermato: 'Confermato',
  da_confermare: 'Da confermare',
  frammento: 'Solo un indizio',
  non_trovato: 'Non trovato',
};
const VIDEO = /reel|video/i;

// ———————————————————————————————————————————————— controlli

/** Un prezzo dentro un testo: «12 €», «€ 5», «9,50», «10 euro». Gli orari («7.30», «22:30») no. */
export function haPrezzo(t) {
  const s = String(t ?? '').replace(/\b\d{1,2}[.:]\d{2}\b/g, ' ');
  return /€|\beuro\b|\b\d+,\d{2}\b/i.test(s);
}

/**
 * Il listino scritto nel registro dei fatti, letto da `sdg.abbonamenti` E da `pricing.abbonamento` (più
 * `pricing.commissione`): i canoni in centesimi, il primo mese, il preavviso, la percentuale, quante volte
 * l'abbonamento vale la versione gratis e i limiti al mese di tutti e due i livelli (tabella del 06/12/2026,
 * cervello/listino-registro.mjs). Si legge solo la forma del 05/12/2026: se il registro torna a tre fasce o cambia
 * le parole, esce `null` e la scheda si ferma, cieca. Un numero che un fatto non dice, o che i due fatti dicono
 * diverso, esce `null` e finisce in `problemi`: anche lì la scheda si ferma.
 */
export function canoniDalRegistro(registro) {
  const l = listinoDalRegistro(registro);
  if (!l.forma) return null;
  return {
    gratis: 0,
    abbonamento: l.canone == null ? null : l.canone * 100,
    primoMeseGratis: l.primoMeseGratis,
    primoMeseUnaVolta: l.primoMeseUnaVolta,
    disdettaNelMeseGratis: l.disdettaNelMeseGratis,
    commissione: l.commissione,
    preavviso: l.preavviso,
    fattore: l.fattore,
    limiti: l.limiti,
    problemi: l.problemi.map((p) => p.messaggio),
  };
}

// I numeri che il programma stampa di suo nei testi di un livello, ognuno con la sua unità: la pagina ne stampa solo
// di questi tipi, e ognuno deve essere il limite di QUEL livello nella tabella del registro.
const NUMERI_DEL_LIVELLO = [
  [/\bpassa (\d+) volt[ae]\b/gi, ['visite']],
  [/\b(\d+) foto e (\d+) video\b/gi, ['foto', 'video']],
  [/\b(\d+) storie\b/gi, ['storieMese']],
  [/\bfino a (\d+) al giorno\b/gi, ['storieGiorno']],
  [/\b(\d+) contenuti\b/gi, ['contenuti']],
  [/\brisposte a (\d+) recensioni\b/gi, ['recensioni']],
  [/\b(\d+) aggiornament[oi]\b/gi, ['aggiornamenti']],
  [/\bfino a (\d+) pagine\b/gi, ['pagine']],
  [/\b(\d+) modific(?:a|he)\b/gi, ['modifiche']],
  [/\b(\d+) rapport[oi]\b/gi, ['rapporti']],
  [/\b(\d+) concorrenti\b/gi, ['concorrenti']],
  [/\b(\d+) domand[ae]\b/gi, ['domande']],
];
// I numeri che valgono per tutto il listino: la percentuale, il preavviso, quante volte la versione gratis.
const NUMERI_GENERALI = [
  [/\b(\d+)\s*%/g, ['commissione']],
  [/\b(\d+) giorni di preavviso\b/gi, ['preavviso']],
  [/\b(\d+) volte la versione gratis\b/gi, ['fattore']],
];
const CANALI = /\bsu ((?:Instagram|Facebook|TikTok|Google)(?:(?:,\s*|\s+e\s+)(?:Instagram|Facebook|TikTok|Google))*)\b/g;
const elenco = (xs) => [...(xs ?? [])].sort().join(', ');

/**
 * Il programma si controlla da solo prima di scrivere (collaudo del 05/12/2026; tabella dei limiti del 06/12/2026):
 * ogni numero che stampa di suo (FASCE e CONDIZIONI) deve essere quello del registro per il suo livello, e un numero
 * che il registro non dice ferma la pagina; i canali dei contenuti sono quelli della tabella; nessuno dei due livelli
 * dice «illimitato»; le condizioni dicono quello che il registro dice del primo mese e non promettono la carta, che è
 * spenta. `fasce` e `condizioni` si passano solo nelle prove.
 */
export function controllaIlProgramma(listino, { fasce = FASCE, condizioni = CONDIZIONI, cambia = CAMBIA } = {}) {
  if (!listino) return [];
  const errori = [];
  const generale = (campo) => (campo === 'commissione' ? listino.commissione : campo === 'preavviso' ? listino.preavviso : listino.fattore);
  const sostituisci = (testo, tabella, valoreDi, dove) => tabella.reduce((resto, [re, campi]) => resto.replace(re, (tutto, ...gruppi) => {
    campi.forEach((campo, i) => {
      const v = valoreDi(campo);
      if (Number(gruppi[i]) !== v) errori.push(`programma: la pagina stampa «${tutto}»${dove}, il registro dice ${v ?? 'niente'} (${campo})`);
    });
    return ' ';
  }), testo);
  const resti = [];
  for (const [id, f] of Object.entries(fasce)) {
    const L = listino.limiti?.[id];
    const dove = ` (${f.il ?? id})`;
    const testi = [f.perChi, f.notaPrezzo, ...Object.values(f.inPratica ?? {}), ...(f.servizi ?? []).flat()].filter(Boolean).map(String);
    for (const t of testi) {
      if (/\buna (?:storia )?al giorno\b/i.test(t) && L?.storieGiorno !== 1) errori.push(`programma: la pagina stampa «una al giorno»${dove}, il registro dice ${L?.storieGiorno ?? 'niente'} storie al giorno`);
      const ogni = t.match(/\brapport[oi] (al mese|a settimana)\b/i);
      if (ogni && (ogni[1].toLowerCase() === 'al mese' ? 'mese' : 'settimana') !== L?.rapportiOgni) errori.push(`programma: la pagina stampa «${ogni[0]}»${dove}, il registro dice un rapporto ogni ${L?.rapportiOgni ?? 'niente'}`);
      for (const m of t.matchAll(CANALI)) {
        const detti = m[1].split(/\s*,\s*|\s+e\s+/);
        if (elenco(detti) !== elenco(L?.canali)) errori.push(`programma: la pagina stampa i contenuti «su ${m[1]}»${dove}, il registro dice su ${L?.canali?.join(', ') ?? 'niente'}`);
      }
      const resto = sostituisci(sostituisci(t, NUMERI_DEL_LIVELLO, (campo) => L?.[campo], dove), NUMERI_GENERALI, generale, dove);
      resti.push([resto, t]);
      for (const re of SENZA_LIMITE) if (re.test(t)) errori.push(`programma: ${f.il ?? id} dice «${t.match(re)[0]}» in «${t}», ma ha un limite al mese`);
    }
    // Il limite che il programma usa per controllare le promesse del venditore.
    for (const [campo, n] of Object.entries(f.limite ?? {})) {
      const r = L?.[campo];
      if (Array.isArray(n) ? elenco(n) !== elenco(r) : r !== n) errori.push(`programma: il limite ${f.il ?? id} dice ${campo} ${Array.isArray(n) ? n.join(', ') : n}, il registro ${Array.isArray(r) ? r.join(', ') : r ?? 'niente'}`);
    }
    if (!f.limite) errori.push(`programma: ${f.il ?? id} non ha un limite al mese, e il registro dal 06/12/2026 ne dà uno a tutti e due i livelli`);
  }
  for (const [t, dove] of [[condizioni, 'condizioni'], ...Object.entries(cambia ?? {}).map(([id, x]) => [x, `cosa cambia, ${id}`])].map(([x, d]) => [String(x), d])) {
    resti.push([sostituisci(t, NUMERI_GENERALI, generale, ` (${dove})`), t]);
    for (const re of SENZA_LIMITE) if (re.test(t)) errori.push(`programma: la pagina dice «${t.match(re)[0]}» in «${t}», ma tutti e due i livelli hanno un limite al mese`);
  }
  for (const [resto, t] of resti) for (const m of resto.matchAll(/\d+/g)) errori.push(`programma: la pagina stampa «${m[0]}» in «${t}», un numero che il registro non dice`);
  // Il primo mese: le condizioni dicono quello che dice il registro, né di più né di meno.
  const unaVolta = /\buna volta sola\b/i.test(condizioni);
  if (unaVolta && listino.primoMeseUnaVolta !== true) errori.push('programma: le condizioni dicono che il primo mese gratis vale una volta sola, e il registro non lo dice');
  if (!unaVolta && listino.primoMeseUnaVolta === true) errori.push('programma: il registro dice che il primo mese gratis vale una volta sola per attività, e le condizioni non lo dicono');
  const disdetta = /\bdisdire anche in quel mese\b|\bdisdire anche nel mese gratis\b/i.test(condizioni);
  if (disdetta && listino.disdettaNelMeseGratis !== true) errori.push('programma: le condizioni dicono che si può disdire anche nel mese gratis, e il registro non lo dice');
  if (!disdetta && listino.disdettaNelMeseGratis === true) errori.push('programma: il registro dice che si può disdire anche nel mese gratis, e le condizioni non lo dicono');
  if (/\bcarta\b|bancomat/i.test(condizioni)) errori.push('programma: le condizioni parlano di carta, ma per ora si paga in contanti (sdg.pagamento)');
  return errori;
}

/** Come si paga l'abbonamento, scritto nel registro dei fatti (sdg.pagamento), con le parole per il cliente. */
export function pagamentoDalRegistro(registro) {
  const fatti = registro?.fatti ?? registro;
  const voce = Array.isArray(fatti) ? fatti.find((f) => f.id === 'sdg.pagamento') : fatti?.['sdg.pagamento'];
  const v = String(voce?.valore ?? '').trim();
  return v || null;
}

/**
 * I testi della proposta. Fino al 26/11 il blocco si chiamava «preventivo»: si legge ancora, unito a
 * «proposta» (che vince campo per campo). Così chi aggiunge solo `proposta.su_misura` a un dati.json
 * vecchio non perde il piano editoriale.
 */
const proposta = (d) => ({ ...(d?.preventivo ?? {}), ...(d?.proposta ?? {}) });

/**
 * Cosa un livello NON dà, in parole che una frase su misura non può usare (collaudo del 26/11: una fascia
 * prometteva quello che non aveva e passava). Tutti e due i livelli hanno un limite al mese (tabella del
 * 06/12/2026): niente «illimitato», «infiniti», «a volontà», per nessuno dei due. Le parole stanno in
 * cervello/listino-registro.mjs, le stesse del calendario social e della scheda della visita; una parola negata
 * («l'abbonamento non è illimitato») non è una promessa.
 */
// Si giudica con la regola comune (`senzaLimiteNelListino`), la stessa del calendario e della scheda della visita:
// la parola conta solo se parla di un servizio del listino o di «tutto». «Stare su MyCity è gratis: caricate
// prodotti senza limiti» parla della vetrina, ed è vera.
const NON_DA_LIMITE = (id) => [[(t) => { const [x] = senzaLimiteNelListino(t, id); return x ? [x.parola] : null; }, 'ha un limite al mese (tabella del 06/12/2026)']];
// Il registro non promette un referente né incontri in nessun livello (collaudo del 05/12/2026), e nemmeno coi loro
// sinonimi: una persona dedicata, una riunione (terza passata, 06/12/2026). La visita di SDG per le foto e i video
// invece è vera, ogni mese: quella non si ferma.
const NON_PROMESSO = [
  [/\breferent\w*/i, 'il registro non promette un referente in nessun livello'],
  [/\bincontr\w*/i, 'il registro non promette incontri in nessun livello'],
  [/\briunion\w*/i, 'il registro non promette riunioni in nessun livello'],
  [/\bpersona\s+(?:dedicat\w*|di riferimento|tutta (?:vostra|per voi|sua))|\baccount manager\b|\bconsulente\s+(?:dedicat\w*|personal\w*)/i, 'il registro non promette una persona dedicata in nessun livello'],
];
// «Una visita nel locale ogni settimana»: SDG passa 1 volta al mese con la versione gratis e 2 con l'abbonamento, e il
// registro non dice visite ogni settimana. «4 contenuti a settimana» invece è il ritmo dei post, ed è giusto.
const VISITA_SETTIMANALE = /\b(?:visit\w*|passiamo|passa|veniamo|viene|vengono|sopralluog\w*)\b[^.;]{0,40}?(?<!(?:contenuti|post|storie|video|foto)\s)\b(?:ogni|alla|a|per)\s+settimana\b|\bvisit\w*\s+settimanal\w*/i;
const NON_DA = {
  // L'analisi della versione gratis è 1 rapporto al mese: «ogni settimana» è dell'abbonamento.
  gratis: [...NON_DA_LIMITE('gratis'), ...NON_PROMESSO, [/\b(?:analisi|resoconto|rapporto)\b[^.;]{0,40}?\bogni settimana\b/i, 'l’analisi della versione gratis è un rapporto al mese, non ogni settimana'], [VISITA_SETTIMANALE, 'SDG passa una volta al mese per le foto e i video: il registro non dice visite ogni settimana']],
  abbonamento: [...NON_DA_LIMITE('abbonamento'), ...NON_PROMESSO, [VISITA_SETTIMANALE, 'SDG passa due volte al mese per le foto e i video: il registro non dice visite ogni settimana']],
};
const PAROLA_NUMERO = String.raw`(\d+|una|due|tre|quattro|cinque|sei|sette|otto|nove|dieci)`;
// I numeri che una frase del venditore può promettere, ognuno col limite della tabella a cui si confronta.
const NUMERI_PROMESSI = [
  [/\brispo\w*\s+a\s+(\d+)\s+recensioni\b/gi, 'recensioni', 'risposte a recensioni'],
  [/\b(\d+)\s+aggiornament[oi]\b/gi, 'aggiornamenti', 'aggiornamenti della scheda Google'],
  [/\b(\d+)\s+pagine\b/gi, 'pagine', 'pagine del sito'],
  [/\b(\d+)\s+modific(?:a|he)\b/gi, 'modifiche', 'modifiche del sito'],
  [/\b(\d+)\s+concorrenti\b/gi, 'concorrenti', 'concorrenti nell’analisi'],
  [/\b(\d+)\s+domand[ae]\b/gi, 'domande', 'domande all’analisi'],
  [/\b(\d+)\s+rapport[oi]\b/gi, 'rapporti', 'rapporti dell’analisi'],
  [new RegExp(String.raw`\b${PAROLA_NUMERO}\s+visit[ae]\b|\b(?:passa|passiamo|veniamo|viene)\s+${PAROLA_NUMERO}\s+volt[ae]\b`, 'gi'), 'visite', 'visite di SDG'],
];

/**
 * Le promesse di una frase che il livello non mantiene: le parole di NON_DA, e i numeri fuori dal limite del livello
 * (tabella del 06/12/2026, pricing.abbonamento). La versione gratis promette quei numeri esatti; l'abbonamento li dà
 * «fino a»: un numero più piccolo è un piano su misura, uno più grande una promessa falsa. Anche i canali: con la
 * versione gratis i contenuti vanno solo su Instagram e Facebook. `dove` dice in quale campo del dati.json correggere.
 */
function promesseSbagliate(id, frase, dove, prefisso = 'personalizzazione') {
  const f = FASCE[id];
  const errori = [];
  for (const [cerca, perche] of NON_DA[id] ?? []) {
    const m = typeof cerca === 'function' ? cerca(frase) : frase.match(cerca);
    if (m) errori.push(`${prefisso}: ${f.il} non dà «${m[0]}»: ${perche} (${dove})`);
  }
  const L = f.limite;
  if (!L) return errori;
  const tetto = id === 'abbonamento';
  const sbaglia = (n, limite) => n == null || limite == null || (tetto ? n > limite : n !== limite);
  const fino = tetto ? 'fino a ' : '';
  // «i primi 3 contenuti» conta quelli della prima settimana, non promette 3 contenuti al mese: non si confronta.
  frase = frase.replace(/\b(?:prim|ultim)[ieao]\s+\d+\s+(?:contenuti|post|video|foto|stori[ae])\b/gi, ' ');
  for (const m of frase.matchAll(/(\d+)\s+(?:contenuti|post)(\s+(?:a|alla|ogni|per)\s+settimana)?/gi)) {
    if (sbaglia(Number(m[1]), m[2] ? L.settimana : L.contenuti)) errori.push(`${prefisso}: «${m[0]}» ${f.con}, che ne dà ${fino}${L.contenuti} al mese, circa ${L.settimana} a settimana (${dove})`);
  }
  for (const m of frase.matchAll(/(\d+)\s+video/gi)) {
    if (sbaglia(Number(m[1]), L.video)) errori.push(`${prefisso}: «${m[0]}» ${f.con}, che ne dà ${fino}${L.video} al mese (${dove})`);
  }
  for (const m of frase.matchAll(/(\d+)\s+foto/gi)) {
    if (sbaglia(Number(m[1]), L.foto)) errori.push(`${prefisso}: «${m[0]}» ${f.con}, che ne dà ${fino}${L.foto} al mese (${dove})`);
  }
  const storie = `${L.storieGiorno === 1 ? 'una storia' : `${fino}${L.storieGiorno} storie`} al giorno, ${fino}${L.storieMese} al mese`;
  for (const m of frase.matchAll(new RegExp(String.raw`${PAROLA_NUMERO}\s+stori[ae]\s+al giorno`, 'gi'))) {
    if (sbaglia(numeroDi(m[1]), L.storieGiorno)) errori.push(`${prefisso}: «${m[0]}» ${f.con}, che dà ${storie} (${dove})`);
  }
  for (const m of frase.matchAll(/(\d+)\s+stori[ae]\b(?!\s+al giorno)/gi)) {
    if (sbaglia(Number(m[1]), L.storieMese)) errori.push(`${prefisso}: «${m[0]}» ${f.con}, che dà ${storie} (${dove})`);
  }
  for (const [re, campo, nome] of NUMERI_PROMESSI) {
    for (const m of frase.matchAll(re)) {
      const n = numeroDi(m[1] ?? m[2]);
      if (sbaglia(n, L[campo])) errori.push(`${prefisso}: «${m[0]}» ${f.con}, che dà ${fino}${L[campo]} ${nome} al mese (${dove})`);
    }
  }
  for (const canale of ['Instagram', 'Facebook', 'TikTok', 'Google']) {
    if ((L.canali ?? []).includes(canale)) continue;
    const m = frase.match(new RegExp(String.raw`\b(?:contenut\w*|post|reel|carosell\w*|video|stori[ae])\b[^.;]{0,60}?\bsu\b[^.;]{0,40}?\b${canale}\b`, 'i'));
    if (m) errori.push(`${prefisso}: «${m[0]}» ${f.con}, che pubblica i contenuti solo su ${(L.canali ?? []).join(' e ')} (${dove})`);
  }
  return errori;
}

/** Le frasi di un testo: ognuna si giudica da sola (una riga di tabella è una frase). */
const frasiDi = (t) => String(t ?? '').split(/(?<=[.!?])\s+|\n+/).map((x) => x.trim()).filter(Boolean);

// Nei testi per il cliente queste parti DESCRIVONO (com'è oggi l'attività, le didascalie dei post per i suoi
// clienti, le date): non promettono niente. «Su Google ci sono 45 foto» non è una promessa di 45 foto.
const NON_PROMESSE = new Set(['su_misura', 'forti', 'deboli', 'oggi', 'tema', 'righe', 'mese', 'quando', 'data']);
/**
 * I testi in cui si promette qualcosa al cliente, fuori da su_misura (collaudo del 05/12/2026: «foto e video
 * illimitati» o «60 foto e 20 video al mese» passavano in perche_consigliato_cliente e in cosa_facciamo): il perché
 * per il cliente, le risposte alle obiezioni che il venditore dice a voce, e la proposta.
 */
function testiAlCliente(d) {
  const out = [];
  const raccogli = (v, dove) => {
    if (typeof v === 'string') out.push([v, dove]);
    else if (Array.isArray(v)) v.forEach((x, i) => raccogli(x, `${dove}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!NON_PROMESSE.has(k)) raccogli(x, `${dove}.${k}`);
  };
  raccogli(d?.perche_consigliato_cliente, 'perche_consigliato_cliente');
  (d?.obiezioni ?? []).forEach((o, i) => raccogli(o?.risposta, `obiezioni[${i}].risposta`));
  raccogli(proposta(d), 'proposta');
  return out;
}

/**
 * Le parti di una frase da giudicare, ognuna col suo livello: quello che nomina, se ne nomina uno; se no quello
 * consigliato. «Senza abbonamento» e «non serve l'abbonamento» parlano della versione gratis (nuovo 3 del secondo
 * collaudo, 06/12/2026: prima ogni frase con «abbonament» si giudicava col metro dell'abbonamento, anche quando lo
 * negava). Una frase che nomina tutti e due i livelli si giudica parte per parte (cervello/listino-registro.mjs).
 */
function partiDaGiudicare(frase, consigliato) {
  const parti = partiConLivello(frase, consigliato);
  const nominati = new Set(parti.map((p) => p.nominato).filter(Boolean));
  if (nominati.size <= 1) return [{ testo: frase, livello: [...nominati][0] ?? consigliato }];
  return parti.map((p) => ({ testo: p.testo, livello: p.livello }));
}

export function controlla(d, canoni, pagamento) {
  const errori = [];
  const https = (u) => typeof u === 'string' && /^https:\/\/[^\s]+$/.test(u);
  // La foto scattata dal venditore è una prova di prima mano: vale come fonte (fonte: "foto").
  const provato = (u) => https(u) || u === 'foto';
  for (const k of ['nome', 'tipo', 'citta', 'data', 'consigliato']) if (!d?.[k]) errori.push(`manca «${k}»`);
  if (d?.data && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(d.data)) errori.push('«data» va scritta AAAA-MM-GG HH:MM (regola dell’orario)');
  const livello = livelloDi(d?.consigliato);
  if (d?.consigliato && !livello) errori.push(`livello consigliato sconosciuto: «${d.consigliato}» (si scrive «gratis» o «abbonamento»)`);
  // ① niente dati orfani
  for (const c of d?.campi ?? []) {
    if (!STATI[c.stato]) errori.push(`«${c.voce}»: stato «${c.stato}» non ammesso`);
    else if (c.stato !== 'non_trovato' && !provato(c.fonte)) errori.push(`«${c.voce}»: un dato «${c.stato}» vuole la fonte https (o "foto")`);
  }
  for (const s of d?.social ?? []) {
    if (s.stato !== 'non_trovato' && !https(s.fonte)) errori.push(`social «${s.canale}»: senza fonte https`);
  }
  for (const x of d?.fonti ?? []) if (!https(x.url)) errori.push(`fonte «${x.titolo}»: solo indirizzi https`);
  // I colori e i caratteri della bozza finiscono dentro <style>: solo valori semplici, niente che chiuda il blocco.
  const colori = { ...(d?.sito_bozza?.palette ?? {}), sfondo_eroe: d?.sito_bozza?.sfondo_eroe, testo_eroe: d?.sito_bozza?.testo_eroe };
  for (const [k, v] of Object.entries(colori)) if (v != null && !/^#[0-9a-f]{6}$/i.test(v)) errori.push(`bozza del sito: il colore «${k}» va scritto #rrggbb`);
  for (const [k, v] of Object.entries(d?.sito_bozza?.font ?? {})) if (!/^[A-Za-z0-9 ]{2,40}$/.test(String(v))) errori.push(`bozza del sito: il carattere «${k}» ha un nome non ammesso`);
  // ② bozza del sito senza prezzi
  const b = d?.sito_bozza ?? {};
  const testiBozza = [b.claim, b.chi_siamo, b.dove_siamo, b.orari, ...(b.cosa_offriamo ?? []).flatMap((x) => [x.titolo, x.testo]),
    ...(b.extra ?? []).flatMap((x) => [x.titolo, x.testo])];
  for (const t of testiBozza) if (haPrezzo(t)) errori.push(`bozza del sito: c’è un prezzo in «${String(t).slice(0, 60)}» (i prezzi li scrive il titolare)`);
  // ③ listino uguale al registro: ogni numero che la pagina stampa lo dice il registro, in tutti e due i fatti
  // (sdg.abbonamenti e pricing.abbonamento), e il programma stampa quei numeri e non altri (collaudo del 05/12/2026).
  if (!canoni) errori.push('registro dei fatti: non trovo il listino del 05/12 in sdg.abbonamenti e pricing.abbonamento (la versione gratis e l’abbonamento unico): se ha cambiato forma, prima si aggiorna questo programma');
  else {
    for (const p of canoni.problemi ?? []) errori.push(`registro dei fatti: ${p}`);
    for (const [id, f] of Object.entries(FASCE)) {
      if (canoni[id] != null && canoni[id] !== f.centesimi) errori.push(`canone ${f.nome}: il registro dice ${canoni[id] / 100} €, il programma ${f.centesimi / 100} €`);
    }
    if (canoni.primoMeseGratis === true && !FASCE.abbonamento.primoMeseGratis) errori.push('primo mese: il registro dice che il primo mese dell’abbonamento è gratis, il programma non lo promette');
    if (canoni.primoMeseGratis !== true && FASCE.abbonamento.primoMeseGratis) errori.push('primo mese: il registro non dice più «il primo mese gratis», il programma lo promette');
    errori.push(...controllaIlProgramma(canoni));
  }
  // ③bis — un prezzo scritto a mano nel testo libero (obiezioni, risposte, gancio, proposta…) deve essere uno dei
  // canoni di oggi. Collaudo del 27/11/2026: dopo il cambio a 300/600/900 la scheda di Ora del Gusto diceva ancora
  // «500 euro al mese sono tanti». Collaudo del 05/12/2026: anche scritto alla buona, senza «al mese» («Business
  // 200 €», «L'abbonamento costa 120 euro», «Primo mese 50 €», «| Al mese | 0 € | 120 € |»). La regola sta in
  // cervello/listino-registro.mjs, la stessa del kit della visita e del calendario social.
  // ③ter — nel testo libero niente «primo mese a metà» e niente nomi delle tre fasce di prima.
  if (canoni) {
    const testi = [];
    const raccogli = (v, dove) => {
      if (typeof v === 'string') testi.push([v, dove]);
      else if (Array.isArray(v)) v.forEach((x, i) => raccogli(x, `${dove}[${i}]`));
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'fonti' && k !== 'sito_bozza') raccogli(x, dove ? `${dove}.${k}` : k);
    };
    raccogli(d, '');
    // I testi che la regola delle promesse già giudica (anche nel blocco «preventivo» dei dati.json di prima del 26/11).
    const alCliente = new Set(testiAlCliente(d).flatMap(([, dove]) => [dove, dove.replace(/^proposta\./, 'preventivo.')]));
    const canone = canoni.abbonamento == null ? null : canoni.abbonamento / 100;
    for (const [t, dove] of testi) {
      if (canone != null) {
        for (const frase of frasiDi(t)) {
          for (const x of importiFuoriListino(frase, canone)) errori.push(`prezzo vecchio o sbagliato nel testo «${dove}»: «${x.importo}» in «${frase.slice(0, 80)}» (${x.perche}; oggi la versione gratis costa 0 e l’abbonamento ${canone} euro al mese, col primo mese gratis)`);
        }
      }
      // La percentuale sul venduto è quella del registro: «il 15% su quello che vendete» no (terza passata, 06/12/2026).
      for (const frase of frasiDi(t)) {
        for (const x of percentualiFuoriListino(frase, canoni.commissione)) errori.push(`percentuale sbagliata nel testo «${dove}»: «${x.importo}» in «${frase.slice(0, 80)}» (${x.perche})`);
      }
      if (PRIMO_MESE_A_META.test(t)) errori.push(`primo mese a metà nel testo «${dove}»: «${t.match(PRIMO_MESE_A_META)[0]}» (dal 05/12/2026 il primo mese dell’abbonamento è gratis)`);
      // Le fasce si riconoscono anche senza articolo: «l'abbonamento Premium», «Business 200 €» (terza passata, 06/12/2026).
      const vecchia = fasciaVecchiaNominata(t);
      if (vecchia) errori.push(`fascia di prima nel testo «${dove}»: «${vecchia}» (dal 05/12/2026 ci sono la versione gratis e l’abbonamento, le tre fasce non si vendono più)`);
      // ③quater — «illimitato» anche nei testi per il venditore (06/12/2026): il perché del consiglio, il gancio, le
      // note. Il venditore li ripete al banco. Qui si guarda solo una frase che parla del listino (cervello/listino-
      // registro.mjs, senzaLimiteNelListino); i testi per il cliente li guarda la regola delle promesse, qui sotto.
      if (!alCliente.has(dove)) {
        for (const frase of frasiDi(t)) {
          for (const x of senzaLimiteNelListino(frase)) errori.push(`promessa illimitata nel testo «${dove}»: «${x.parola}» in «${x.parte.slice(0, 80)}» (dal 06/12/2026 ${x.livello === 'gratis' ? 'la versione gratis' : 'l’abbonamento'} ha un limite al mese: tabella in pricing.abbonamento)`);
        }
      }
    }
  }
  // ④ piano editoriale = promessa del livello consigliato
  const f = FASCE[livello];
  const righe = proposta(d).piano?.righe ?? [];
  if (f) {
    const video = righe.filter((r) => VIDEO.test(r.formato)).length;
    const gratis = FASCE.gratis.limite;
    if (livello === 'gratis') {
      if (righe.length !== f.limite.contenuti) errori.push(`piano editoriale: ${righe.length} contenuti, ${f.il} ne promette ${f.limite.contenuti} al mese`);
    } else {
      // L'abbonamento vale 10 volte la versione gratis: il piano non mostra meno della versione gratis, e non più del
      // suo limite al mese (tabella del 06/12/2026; fino al 06/12 era «tutto illimitato» e non aveva un tetto).
      if (righe.length < gratis.contenuti) errori.push(`piano editoriale: ${righe.length} contenuti, meno dei ${gratis.contenuti} della versione gratis: ${f.il} vale di più e non può mostrare di meno`);
      if (righe.length > f.limite.contenuti) errori.push(`piano editoriale: ${righe.length} contenuti, ${f.il} ne dà al massimo ${f.limite.contenuti} al mese`);
    }
    if (video > f.limite.video) errori.push(`piano editoriale: ${video} video, ${f.il} ne dà al massimo ${f.limite.video} al mese`);
  }
  // ⑤ la personalizzazione per livello: una frase su misura per ognuno, e diverse tra loro. Le frasi scritte per le
  // tre fasce di prima fermano la scheda: si riscrivono, non si traducono (collaudo del 05/12/2026).
  const chiaviVecchie = Object.keys(proposta(d).su_misura ?? {}).filter((k) => Object.hasOwn(ID_VECCHI, k));
  if (chiaviVecchie.length) errori.push(`personalizzazione: proposta.su_misura ha ancora le frasi delle tre fasce di prima (chiavi ${chiaviVecchie.join(', ')}): da riscrivere sul listino del 05/12, con le chiavi «gratis» e «abbonamento»`);
  const sm = suMisura(proposta(d));
  const ids = Object.keys(FASCE);
  const frasi = ids.map((id) => String(sm[id] ?? '').trim());
  const vecchio = d?.preventivo && !d?.proposta ? ' — il blocco «preventivo» dei dati fatti prima del 26/11 ora si chiama «proposta»: rinominalo e aggiungi su_misura' : '';
  ids.forEach((id, i) => {
    if (frasi[i].length < 20) errori.push(`personalizzazione: manca cosa riceve questo cliente ${FASCE[id].con} (proposta.su_misura.${id})${vecchio}`);
    else errori.push(...promesseSbagliate(id, frasi[i], `proposta.su_misura.${id}`));
  });
  if (frasi.every((x) => x.length >= 20) && new Set(frasi).size < frasi.length) errori.push('personalizzazione: i due livelli hanno la stessa frase, ognuno deve dire cosa cambia');
  // ⑤bis le promesse negli altri testi per il cliente: ogni frase si giudica col livello che nomina, se no con quello
  // consigliato. «L’abbonamento dà 300 foto al mese» passa anche se si consiglia la versione gratis, «60 foto con la
  // versione gratis» no; dal 06/12/2026 «illimitato» non passa per nessuno dei due livelli.
  for (const [t, dove] of testiAlCliente(d)) {
    for (const frase of frasiDi(t)) {
      for (const p of partiDaGiudicare(frase, livello ?? 'gratis')) {
        for (const e of promesseSbagliate(p.livello, p.testo, dove, 'promessa')) if (!errori.includes(e)) errori.push(e);
      }
    }
  }
  // ⑥ come si paga: dal registro dei fatti, mai scritto a memoria. Il testo arriva al cliente parola per parola,
  // quindi si confronta col listino: ogni importo è 0 o il canone, il primo mese è gratis e non si paga prima, la
  // versione gratis non si paga (terza passata, 06/12/2026: col canone a 120 e sdg.pagamento a 100 la stessa pagina
  // diceva tutti e due i numeri, e il testo vecchio «al primo servizio» passava).
  if (!pagamento) errori.push('registro dei fatti: non trovo come si paga l’abbonamento (sdg.pagamento)');
  else if (canoni) {
    const listino = { canone: canoni.abbonamento == null ? null : canoni.abbonamento / 100, primoMeseGratis: canoni.primoMeseGratis === true, forma: true };
    for (const p of pagamentoFuoriListino(pagamento, listino)) errori.push(`registro dei fatti: ${p} (sdg.pagamento va nella proposta parola per parola: si corregge il fatto, con Nicola)`);
  }
  return errori;
}

/** Il dominio di un indirizzo, o `null` se non è un indirizzo: un sito che non si legge non parte. */
const host = (u) => {
  const s = /^https?:\/\//i.test(String(u)) ? String(u) : `https://${u}`;
  return URL.canParse(s) ? new URL(s).hostname.replace(/^www\./, '').toLowerCase() || null : null;
};
/** Un recapito di persona dentro un testo: un'email, o un numero di telefono (almeno 8 cifre di fila, anche con spazi). */
const haRecapito = (v) => /@[a-z0-9-]+\.[a-z]{2,}/i.test(v) || (String(v).match(/[\d+][\d .\/-]*\d/g) ?? []).some((x) => x.replace(/\D/g, '').length >= 8);

/**
 * Dopo il sì del titolare: i dati PUBBLICI dell'attività per il flusso 20 di n8n («Iscrivi il cliente in
 * MyCity»), che crea il negozio nascosto e il link col preventivo. Mai dati del titolare: un numero o
 * un'email nel nome, nel tipo o nell'indirizzo ferma tutto. L'indirizzo entra solo se è «confermato» o
 * «da confermare» (non un indizio). Il sito entra solo se è UNO, con la voce «Sito» (o «Sito 1», «Sito
 * ufficiale»), «confermato», e la pagina da cui viene è il sito stesso: mai una pagina di elenco, mai il
 * sito di un vicino. Se i siti confermati sono più d'uno, non ne parte nessuno.
 */
export function datiIscrizione(d) {
  const campi = d?.campi ?? [];
  const indirizzo = campi.find((c) => /^indirizzo$/i.test(c.voce) && ['confermato', 'da_confermare'].includes(c.stato) && c.valore);
  const siti = campi.filter((c) => /^sito(\s+(\d+|ufficiale))?$/i.test(c.voce) && c.stato === 'confermato' && c.valore
    && /^https:\/\//.test(c.fonte ?? '') && host(c.fonte) && host(c.fonte) === host(String(c.valore).split(/\s/)[0]));
  const dati = { nome: String(d.nome).trim(), citta: String(d.citta ?? 'Piacenza').trim(), tipo: String(d.tipo ?? '').slice(0, 80).trim() };
  if (indirizzo && d.indirizzo) dati.indirizzo = String(d.indirizzo).slice(0, 200);
  if (siti.length === 1) dati.sito = `https://${host(siti[0].fonte)}`;
  for (const [k, v] of Object.entries(dati)) {
    if (k !== 'sito' && haRecapito(v)) throw new Error(`iscrizione: in «${k}» c'è un numero o un'email («${v}»): al flusso 20 vanno solo dati pubblici dell'attività, mai recapiti di persone`);
  }
  return dati;
}

// ———————————————————————————————————————————————— pagine

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const euro = (c) => (c / 100).toLocaleString('it-IT', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
/** Il prezzo di un livello in breve: «0 € al mese» o «100 € al mese». */
const prezzoBreve = (f) => `${euro(f.centesimi)} al mese`;
const lista = (xs, cls = '') => (xs?.length ? `<ul class="${cls}">${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="vuoto">Niente da dire, per ora.</p>');
const dominio = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const fonte = (u) => (u === 'foto' ? '<span class="fonte">foto del venditore</span>' : /^https:\/\//.test(u ?? '') ? `<a class="fonte" href="${esc(u)}" target="_blank" rel="noopener">${esc(dominio(u))}</a>` : '<span class="fonte nessuna">nessuna fonte</span>');

const TOKENS = `
/* Layout: una colonna di lettura larga 64rem, blocchi che si affiancano solo dove il confronto aiuta. */
:root{--panna:#FBF7F0;--carta:#FFFFFF;--inchiostro:#2C2A28;--tenue:#6B625A;--riga:#E7DED2;--cotto:#C0492C;--senape:#E8A33D;--oliva:#5A7C42;--bordeaux:#B82A28;--chip:#F3ECE2;
--display:"Fraunces",Georgia,"Times New Roman",serif;--testo:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--panna:#1E1B19;--carta:#272320;--inchiostro:#F2ECE4;--tenue:#B5AAA0;--riga:#3A342F;--cotto:#E0765A;--senape:#F0B95E;--oliva:#8DB06F;--bordeaux:#E5736E;--chip:#332D29;color-scheme:dark}}
:root[data-theme="dark"]{--panna:#1E1B19;--carta:#272320;--inchiostro:#F2ECE4;--tenue:#B5AAA0;--riga:#3A342F;--cotto:#E0765A;--senape:#F0B95E;--oliva:#8DB06F;--bordeaux:#E5736E;--chip:#332D29;color-scheme:dark}
body{background:var(--panna);color:var(--inchiostro);font:15px/1.6 var(--testo);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:0 3rem}
.pagina{max-width:64rem;margin:0 auto;display:grid;gap:2.25rem}
h1,h2,h3{font-family:var(--display);font-weight:600;line-height:1.15;text-wrap:balance;margin:0}
h1{font-size:clamp(2rem,6vw,3.1rem)}h2{font-size:1.45rem}h3{font-size:1.05rem}
p{margin:0}ul{margin:0;padding-left:1.15rem;display:grid;gap:.35rem}
a{color:var(--cotto)}a:focus-visible{outline:2px solid var(--senape);outline-offset:2px}
.occhiello{font-size:.74rem;letter-spacing:.09em;text-transform:uppercase;color:var(--tenue);font-weight:600}
.testata{padding-block:2.2rem 0;display:grid;gap:.8rem}
.chips{display:flex;flex-wrap:wrap;gap:.4rem}.chip{background:var(--chip);border-radius:99px;padding:.18rem .7rem;font-size:.8rem}
.chip.forte{background:var(--cotto);color:var(--panna)}
.sezione{display:grid;gap:.9rem}
.riquadro{background:var(--carta);border:1px solid var(--riga);border-radius:14px;padding:1.1rem 1.2rem;display:grid;gap:.6rem;min-width:0}
.griglia{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(15.5rem,1fr))}
.tabella{overflow-x:auto;border:1px solid var(--riga);border-radius:14px;background:var(--carta)}
table{border-collapse:collapse;width:100%;font-size:.92rem}th,td{text-align:left;padding:.6rem .8rem;border-bottom:1px solid var(--riga);vertical-align:top}
th{font-size:.74rem;letter-spacing:.07em;text-transform:uppercase;color:var(--tenue);font-weight:600}tr:last-child td{border-bottom:0}
.stato{display:inline-block;border-radius:99px;padding:.05rem .55rem;font-size:.76rem;white-space:nowrap;border:1px solid currentColor}
.stato.confermato{color:var(--oliva)}.stato.da_confermare{color:var(--senape)}.stato.frammento{color:var(--tenue)}.stato.non_trovato{color:var(--bordeaux)}
.fonte{font-size:.8rem;color:var(--tenue)}.fonte.nessuna{font-style:italic}
.vuoto{color:var(--tenue);font-style:italic}
.nota{font-size:.85rem;color:var(--tenue)}
@media (max-width:560px){.pila thead{display:none}.pila tr{display:grid;gap:.25rem;padding:.7rem .8rem;border-bottom:1px solid var(--riga)}.pila tr:last-child{border-bottom:0}.pila td{border:0;padding:0}}
.misure{display:flex;flex-wrap:wrap;gap:1rem}.misura{display:grid;gap:.1rem}.misura b{font-family:var(--display);font-size:1.7rem;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:no-preference){.riquadro{transition:border-color .2s}.riquadro:hover{border-color:var(--senape)}}
`;
const FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap">';
const testa = (titolo, css = '') => `<title>${esc(titolo)}</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n${FONT}\n<style>${TOKENS}${css}</style>\n`;

export function paginaScheda(d) {
  const f = FASCE[livelloDi(d.consigliato)];
  const righe = (d.campi ?? []).map((c) => `<tr><td>${esc(c.voce)}</td><td>${c.valore ? esc(c.valore) : '<span class="vuoto">—</span>'}</td><td><span class="stato ${esc(c.stato)}">${esc(STATI[c.stato])}</span></td><td>${fonte(c.fonte)}</td></tr>`).join('');
  const social = (d.social ?? []).map((s) => `<tr><td>${esc(s.canale)}</td><td><span class="stato ${s.stato === 'non_trovato' ? 'non_trovato' : 'da_confermare'}">${esc(s.livello ?? STATI[s.stato])}</span></td><td>${esc(s.giudizio ?? '')}</td><td>${fonte(s.fonte)}</td></tr>`).join('');
  const sito = d.sito ?? {};
  const misure = (sito.numeri ?? []).map((n) => `<div class="misura"><b>${esc(n.valore)}</b><span class="nota">${esc(n.nome)}${n.su ? ` su ${esc(n.su)}` : ''}</span></div>`).join('');
  const offerta = (d.offerta ?? []).map((o) => `<div class="riquadro"><h3>${esc(o.servizio)}</h3><p>${esc(o.perche)}</p></div>`).join('');
  const obiezioni = (d.obiezioni ?? []).map((o) => `<div class="riquadro"><p><b>«${esc(o.obiezione)}»</b></p><p>${esc(o.risposta)}</p></div>`).join('');
  const fonti = (d.fonti ?? []).filter((x) => /^https:\/\//.test(x.url ?? '')).map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titolo)}</a> <span class="fonte">${esc(dominio(x.url))}</span></li>`).join('');
  const css = `.trenta{background:var(--inchiostro);color:var(--panna);border-radius:16px;padding:1.3rem 1.4rem;display:grid;gap:.6rem}.trenta .occhiello{color:var(--senape)}.trenta ul{gap:.45rem}
.colonne{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))}.colonne h3{display:flex;gap:.45rem;align-items:center}
.pallino{width:.65rem;height:.65rem;border-radius:50%;display:inline-block}.ha .pallino{background:var(--oliva)}.nonha .pallino{background:var(--bordeaux)}.migliora .pallino{background:var(--senape)}
.interno{border:1px dashed var(--cotto);color:var(--cotto);border-radius:10px;padding:.5rem .8rem;font-size:.85rem}`;
  return `${testa(`Scheda ${d.nome}`, css)}
<div class="pagina">
<header class="testata">
  <p class="interno">Scheda interna per il venditore: non si mostra e non si manda al cliente. La proposta da mostrare è a parte.</p>
  <span class="occhiello">Scheda cliente · ${esc(d.data)}</span>
  <h1>${esc(d.nome)}</h1>
  <p>${esc(d.tipo)} · ${esc(d.indirizzo ?? d.citta)}</p>
  <div class="chips"><span class="chip">${esc(d.stato_mycity ?? 'Non ancora su MyCity')}</span><span class="chip forte">Consigliato: ${esc(f.nome)} · ${esc(prezzoBreve(f))}</span><span class="chip">${esc(f.notaPrezzo)}</span></div>
</header>

<section class="trenta"><span class="occhiello">In 30 secondi, prima di entrare</span>${lista(d.in_30_secondi)}<p><b>Il gancio per aprire:</b> ${esc(d.gancio)}</p></section>

<section class="sezione"><h2>Cosa ha, cosa non ha, cosa va migliorato</h2>
<div class="colonne"><div class="riquadro ha"><h3><span class="pallino"></span>Ha già</h3>${lista(d.ha)}</div>
<div class="riquadro nonha"><h3><span class="pallino"></span>Non ha</h3>${lista(d.non_ha)}</div>
<div class="riquadro migliora"><h3><span class="pallino"></span>Da migliorare</h3>${lista(d.migliorare)}</div></div></section>

<section class="sezione"><h2>I dati dell’attività</h2><p class="nota">Ogni dato dice da dove viene e quanto è sicuro. «Da confermare» vuol dire letto in un elenco o in un giornale, non ancora visto dal titolare.</p>
<div class="tabella"><table class="pila"><thead><tr><th>Voce</th><th>Valore</th><th>Quanto è sicuro</th><th>Fonte</th></tr></thead><tbody>${righe}</tbody></table></div></section>

<section class="sezione"><h2>Reputazione</h2><div class="riquadro"><p>${esc(d.reputazione?.sintesi ?? '')}</p></div>
<div class="colonne"><div class="riquadro"><h3>Cosa piace</h3>${lista(d.reputazione?.positivi)}</div><div class="riquadro"><h3>Cosa non piace</h3>${lista(d.reputazione?.negativi)}</div></div></section>

<section class="sezione"><h2>Sito e social di oggi</h2>
<div class="riquadro"><h3>Sito · livello «${esc(sito.livello ?? 'non visto')}»</h3>${misure ? `<div class="misure">${misure}</div>` : ''}<p>${esc(sito.giudizio ?? '')}</p>${sito.fonte ? `<p class="nota">Misura: ${fonte(sito.fonte)}</p>` : ''}</div>
<div class="tabella"><table class="pila"><thead><tr><th>Canale</th><th>Livello</th><th>Cosa si vede</th><th>Fonte</th></tr></thead><tbody>${social}</tbody></table></div></section>

<section class="sezione"><h2>Potenziale</h2><div class="riquadro">${lista(d.potenziale)}</div></section>
<section class="sezione"><h2>Cosa possiamo offrire, e perché</h2><div class="griglia">${offerta}</div><p class="nota">Consigliato: <b>${esc(f.il)}</b>. ${esc(d.perche_consigliato ?? '')}</p></section>
<section class="sezione"><h2>Domande da fare al titolare</h2><div class="riquadro">${lista(d.domande)}</div></section>
<section class="sezione"><h2>Obiezioni probabili</h2><div class="griglia">${obiezioni}</div></section>
<section class="sezione"><h2>Attenzione</h2><div class="riquadro">${lista(d.attenzione)}</div></section>
<section class="sezione"><h2>Fonti</h2><div class="riquadro"><ul>${fonti}</ul></div></section>
</div>`;
}

export function paginaSito(d, { incorporata = false } = {}) {
  const b = d.sito_bozza ?? {};
  const p = { fondo: '#F7F1E8', testo: '#2B211C', accento: '#9C3D1E', tenue: '#6E6058', carta: '#FFFFFF', ...(b.palette ?? {}) };
  const font = { titoli: 'Fraunces', testo: 'Inter', ...(b.font ?? {}) };
  const famiglie = [...new Set([font.titoli, font.testo])].map((n) => `family=${encodeURIComponent(n).replace(/%20/g, '+')}:wght@400;600`).join('&');
  const offerte = (b.cosa_offriamo ?? []).map((o) => `<article class="voce"><h3>${esc(o.titolo)}</h3><p>${esc(o.testo)}</p></article>`).join('');
  const extra = (b.extra ?? []).map((o) => `<section class="blocco"><h2>${esc(o.titolo)}</h2><p>${esc(o.testo)}</p></section>`).join('');
  const schema = { '@context': 'https://schema.org', '@type': b.schema_tipo ?? 'LocalBusiness', name: d.nome, address: b.contatti?.indirizzo, telephone: b.contatti?.telefono || undefined, openingHours: b.orari_schema || undefined };
  const corpo = `
<div class="nastro">Bozza di MyCity per ${esc(d.nome)} · anteprima non pubblicata · ogni testo è da confermare dal titolare</div>
<header class="eroe"><div class="dentro"><p class="sopra">${esc(b.sopra_titolo ?? d.tipo)}</p><h1>${esc(d.nome)}</h1><p class="claim">${esc(b.claim)}</p>
<div class="azioni"><span class="bottone">${esc(b.azione ?? 'Chiama')}</span>${b.contatti?.telefono ? `<span class="numero">${esc(b.contatti.telefono)}</span>` : ''}</div>
${b.lingue?.length > 1 ? `<p class="lingue">${b.lingue.map((l) => esc(l.toUpperCase())).join(' · ')}</p>` : ''}</div></header>
<main class="dentro">
<section class="blocco"><h2>Chi siamo</h2><p>${esc(b.chi_siamo)}</p></section>
<figure class="foto"><span>${esc(b.foto_segnaposto ?? `Qui una foto del locale, scattata da SDG`)}</span></figure>
<section class="blocco"><h2>Cosa offriamo</h2><div class="voci">${offerte}</div></section>
${extra}
<section class="blocco"><h2>Dove siamo e orari</h2><p>${esc(b.dove_siamo)}</p><p class="orari">${esc(b.orari)}</p></section>
<section class="blocco"><h2>Contatti</h2><p>${esc(b.contatti?.indirizzo ?? '')}</p>${b.contatti?.telefono ? `<p>Telefono: ${esc(b.contatti.telefono)}</p>` : ''}${b.contatti?.altro ? `<p>${esc(b.contatti.altro)}</p>` : ''}</section>
</main>
<footer class="dentro piede"><p>${esc(d.nome)} · ${esc(b.contatti?.indirizzo ?? d.citta)}</p><p>Foto: le scatta SDG, il partner di MyCity per foto e video. Qui al loro posto ci sono colori pieni.</p></footer>
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`;
  const css = `*{box-sizing:border-box}body{margin:0;background:${p.fondo};color:${p.testo};font:16px/1.65 "${font.testo}",system-ui,sans-serif}
h1,h2,h3{font-family:"${font.titoli}",Georgia,serif;font-weight:600;line-height:1.1;margin:0;text-wrap:balance}
.dentro{max-width:46rem;margin:0 auto;padding-left:max(18px,env(safe-area-inset-left,0px));padding-right:max(18px,env(safe-area-inset-right,0px))}
.nastro{background:${p.testo};color:${p.fondo};font-size:.75rem;text-align:center;padding:.45rem 1rem;letter-spacing:.02em}
.eroe{background:${b.sfondo_eroe ?? p.accento};color:${b.testo_eroe ?? '#FFFFFF'};padding-block:3.2rem 2.6rem}
.eroe .dentro{display:grid;gap:.8rem}.sopra{font-size:.78rem;letter-spacing:.12em;text-transform:uppercase;opacity:.85;margin:0}
.eroe h1{font-size:clamp(2.4rem,9vw,3.6rem)}.claim{font-size:1.15rem;max-width:30rem;margin:0}
.azioni{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center}.bottone{background:${b.testo_eroe ?? '#FFFFFF'};color:${b.sfondo_eroe ?? p.accento};border-radius:99px;padding:.6rem 1.2rem;font-weight:600}
.numero{font-weight:600;letter-spacing:.02em}.lingue{font-size:.8rem;opacity:.85;margin:0}
main{display:grid;gap:2.2rem;padding-block:2.4rem}.blocco{display:grid;gap:.7rem}.blocco h2{font-size:1.6rem;color:${p.accento}}.blocco p{margin:0}
.voci{display:grid;gap:.8rem;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))}.voce{background:${p.carta};border-radius:12px;padding:1rem;display:grid;gap:.35rem;border:1px solid ${p.tenue}33}
.voce h3{font-size:1.1rem}.foto{margin:0;aspect-ratio:16/10;max-width:100%;border-radius:14px;background:linear-gradient(135deg,${p.accento},${p.testo});display:flex;align-items:flex-end;padding:1rem}.foto span{color:#fff;font-size:.85rem;opacity:.9}.orari{color:${p.tenue}}.piede{padding-block:1.6rem 2.4rem;border-top:1px solid ${p.tenue}44;font-size:.85rem;color:${p.tenue};display:grid;gap:.3rem}.piede p{margin:0}`;
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(d.nome)} · bozza del sito</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${famiglie}&display=swap"><style>${css}</style>`;
  if (incorporata) return `<!doctype html><html lang="it"><head>${head}</head><body>${corpo}</body></html>`;
  return `<!doctype html>\n<html lang="it">\n<head>${head}</head>\n<body>${corpo}</body>\n</html>\n`;
}

export function paginaProposta(d, pagamento) {
  const pv = proposta(d);
  const consigliato = livelloDi(d.consigliato);
  const sm = suMisura(pv);
  // La personalizzazione (Nicola, 26/11): cosa cambia, in pratica, per QUESTO cliente con ogni livello.
  const ids = Object.keys(FASCE);
  const cella = (id, testo) => `<td data-l="${esc(FASCE[id].nome)}${id === consigliato ? ' · consigliato' : ''}"${id === consigliato ? ' class="scelta"' : ''}>${esc(testo)}</td>`;
  const riga = (titolo, testoDi) => `<tr><th scope="row">${esc(titolo)}</th>${ids.map((id) => cella(id, testoDi(id))).join('')}</tr>`;
  const cambia = [
    riga('Per voi, in pratica', (id) => sm[id] ?? ''),
    riga('Il sito', (id) => FASCE[id].inPratica.sito),
    riga('Il piano editoriale', (id) => FASCE[id].inPratica.piano),
    riga('Foto e video', (id) => FASCE[id].inPratica.foto),
    riga('Google', (id) => FASCE[id].inPratica.google),
    riga('L’analisi', (id) => FASCE[id].inPratica.analisi),
  ].join('');
  const testaCambia = ids.map((id) => `<th scope="col"${id === consigliato ? ' class="scelta"' : ''}>${esc(FASCE[id].nome)}${id === consigliato ? ' · consigliato' : ''}</th>`).join('');
  const fasce = Object.entries(FASCE).map(([id, f]) => `<article class="fascia${id === consigliato ? ' scelta' : ''}">
<div class="cima"><h3>${esc(f.nome)}</h3>${id === consigliato ? '<span class="chip forte">Consigliato per voi</span>' : ''}</div>
<p class="prezzo"><b>${euro(f.centesimi)}</b> al mese</p><p class="nota">${esc(f.notaPrezzo)}</p><p>${esc(f.perChi)}</p>
<dl>${f.servizi.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></article>`).join('');
  const confronto = (pv.cosa_facciamo ?? []).map((r) => `<tr><td>${esc(r.tema)}</td><td>${esc(r.oggi)}</td><td>${esc(r.con_noi)}</td></tr>`).join('');
  const piano = (pv.piano?.righe ?? []).map((r) => `<tr><td class="quando">${esc(r.data)}</td><td><span class="formato${VIDEO.test(r.formato) ? ' video' : ''}">${esc(r.formato)}</span></td><td><b>${esc(r.tema)}</b><br><span class="didascalia">${esc(r.testo)}</span></td></tr>`).join('');
  const passi = (pv.primi_30_giorni ?? []).map((r) => `<li><b>${esc(r.quando)}</b> — ${esc(r.cosa)}</li>`).join('');
  const sito = paginaSito(d, { incorporata: true });
  const css = `.saluto{font-size:1.08rem;max-width:44rem}
.duo{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))}.forti h3{color:var(--oliva)}.deboli h3{color:var(--cotto)}
.vetrina{display:grid;gap:1.4rem;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:start}@media (max-width:760px){.vetrina{grid-template-columns:1fr}}
.telefono{justify-self:center;width:min(100%,330px);aspect-ratio:9/18.5;border-radius:38px;padding:12px;background:var(--inchiostro);box-shadow:0 18px 40px #0003;max-width:100%}
.telefono iframe{width:100%;height:100%;border:0;border-radius:28px;background:#fff}
.standard{display:grid;gap:.5rem}.standard li{list-style:none;padding-left:1.4rem;position:relative}.standard li::before{content:"✓";position:absolute;left:0;color:var(--oliva);font-weight:700}.standard ul{padding-left:0}
.formato{display:inline-block;font-size:.76rem;border-radius:99px;padding:.05rem .55rem;background:var(--chip);white-space:nowrap}.formato.video{background:var(--cotto);color:var(--panna)}
.quando{white-space:nowrap;font-variant-numeric:tabular-nums}.didascalia{color:var(--tenue)}
.fasce{display:grid;gap:1rem;grid-template-columns:repeat(auto-fit,minmax(16.5rem,1fr))}
.fascia{background:var(--carta);border:1px solid var(--riga);border-radius:16px;padding:1.2rem;display:grid;gap:.55rem;align-content:start}
.fascia.scelta{border:2px solid var(--cotto)}.cima{display:flex;justify-content:space-between;gap:.5rem;align-items:center;flex-wrap:wrap}
.prezzo b{font-family:var(--display);font-size:1.9rem}
dl{margin:.3rem 0 0;display:grid;gap:.45rem}dt{font-size:.74rem;letter-spacing:.07em;text-transform:uppercase;color:var(--tenue);font-weight:600}dd{margin:0;font-size:.92rem}
.passi{display:grid;gap:.6rem}.firma{border-top:1px solid var(--riga);padding-top:1rem;font-size:.9rem;color:var(--tenue)}
.cambia th[scope=row]{font-size:.8rem;color:var(--tenue);font-weight:600;white-space:nowrap}.cambia .scelta{background:color-mix(in srgb,var(--cotto) 9%,transparent)}
.cambia thead th.scelta{color:var(--cotto)}.cambia tbody tr:first-child td{font-weight:500}
@media (max-width:560px){.cambia thead{display:none}.cambia tr{display:grid;gap:.35rem;padding:.75rem .8rem;border-bottom:1px solid var(--riga)}.cambia tr:last-child{border-bottom:0}
.cambia th,.cambia td{border:0;padding:0}.cambia td{padding:.15rem .4rem;border-radius:6px}.cambia td::before{content:attr(data-l) ": ";font-weight:600;color:var(--tenue)}}
.paga{border-left:3px solid var(--senape);padding:.55rem .8rem;background:var(--carta);border-radius:0 10px 10px 0}`;
  return `${testa(`Proposta per ${d.nome}`, css)}
<div class="pagina">
<header class="testata"><span class="occhiello">Proposta di MyCity · ${esc(d.data.slice(0, 10).split('-').reverse().join('/'))}</span>
<h1>${esc(d.nome)}, ecco cosa faremmo per voi</h1>
<p class="saluto">${esc(pv.saluto)}</p></header>

<section class="sezione"><h2>Cosa abbiamo visto</h2><p class="nota">Lo abbiamo letto in rete, nei giornali e nelle recensioni pubbliche. Se qualcosa non torna, ce lo dite e lo correggiamo.</p>
<div class="duo"><div class="riquadro forti"><h3>I vostri punti forti</h3>${lista(pv.forti)}</div><div class="riquadro deboli"><h3>Dove perdete clienti oggi</h3>${lista(pv.deboli)}</div></div></section>

<section class="sezione"><h2>Cosa vi manca oggi, e cosa facciamo noi</h2>
<div class="tabella"><table class="pila"><thead><tr><th>Cosa</th><th>Oggi</th><th>Con noi</th></tr></thead><tbody>${confronto}</tbody></table></div></section>

<section class="sezione"><h2>La bozza del vostro sito</h2>
<div class="vetrina"><div class="telefono"><iframe title="Bozza del sito di ${esc(d.nome)}" srcdoc="${esc(sito)}" loading="lazy"></iframe></div>
<div class="riquadro standard"><h3>Gli standard che rispetta</h3><ul>${(pv.standard_sito ?? []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
<p class="nota">È una bozza scritta con quello che abbiamo trovato: testi, orari e foto li sistemiamo con voi. <a href="bozza-sito.html" target="_blank" rel="noopener">Apri la bozza a schermo intero</a>.</p></div></div></section>

<section class="sezione"><h2>Il piano editoriale di ${esc(pv.piano?.mese ?? 'questo mese')}</h2>
<p class="nota">${esc(pv.piano?.nota ?? '')}</p>
<div class="tabella"><table class="pila"><thead><tr><th>Quando</th><th>Formato</th><th>Il contenuto</th></tr></thead><tbody>${piano}</tbody></table></div></section>

<section class="sezione"><h2>Gratis o abbonamento: cosa cambia per voi</h2>
<p class="nota">${esc(CAMBIA[consigliato] ?? CAMBIA.gratis)}</p>
<div class="tabella"><table class="cambia"><thead><tr><th scope="col"><span class="nota">Cosa</span></th>${testaCambia}</tr></thead><tbody>${cambia}</tbody></table></div></section>

<section class="sezione"><h2>Quanto costa</h2><p class="nota">${esc(CONDIZIONI)}</p><p class="paga">${esc(pagamento)}</p><div class="fasce">${fasce}</div>
<p class="nota">${esc(d.perche_consigliato_cliente ?? '')}</p></section>

<section class="sezione"><h2>I primi 30 giorni</h2><div class="riquadro"><ul class="passi">${passi}</ul></div></section>

<p class="firma">I servizi li realizza SDG, il partner di MyCity per foto, video, social e web. Questa proposta è un’anteprima: nulla viene pubblicato senza il vostro sì. Se vi convince, ditelo a chi vi ha portato questa proposta: vi iscriviamo noi.</p>
</div>`;
}

// ———————————————————————————————————————————————— avvio

function principale(argv) {
  const cartella = argv[0];
  if (!cartella) { console.error('Uso: node cervello/scheda-cliente.mjs <cartella con dati.json> [--solo-controlla | --iscrizione]'); return 2; }
  const dati = JSON.parse(fs.readFileSync(path.join(cartella, 'dati.json'), 'utf8'));
  const registro = JSON.parse(fs.readFileSync(REGISTRO, 'utf8'));
  const canoni = canoniDalRegistro(registro);
  const pagamento = pagamentoDalRegistro(registro);
  const errori = controlla(dati, canoni, pagamento);
  if (errori.length) { console.error(`✗ ${dati.nome ?? cartella}: ${errori.length} problemi\n  · ${errori.join('\n  · ')}`); return 1; }
  if (argv.includes('--solo-controlla')) { console.log(`✓ ${dati.nome}: i dati passano i controlli`); return 0; }
  // Dopo il sì del titolare: solo i dati per il flusso 20, niente pagine.
  if (argv.includes('--iscrizione')) {
    try { console.log(JSON.stringify(datiIscrizione(dati), null, 2)); return 0; } catch (e) { console.error(`✗ ${e.message}`); return 1; }
  }
  fs.writeFileSync(path.join(cartella, 'scheda.html'), paginaScheda(dati));
  fs.writeFileSync(path.join(cartella, 'proposta.html'), paginaProposta(dati, pagamento));
  fs.writeFileSync(path.join(cartella, 'bozza-sito.html'), paginaSito(dati));
  const n = (dati.campi ?? []).length; const conf = (dati.campi ?? []).filter((c) => c.stato === 'confermato').length;
  console.log(`✓ ${dati.nome}: scheda, proposta e bozza del sito scritti in ${cartella} · ${n} dati, ${conf} confermati · consigliato ${FASCE[livelloDi(dati.consigliato)].il}`);
  console.log('  Al sì del titolare: per i servizi si scrive a Nicola, il link del preventivo è fermo finché il sito non ha il listino del 05/12. Per «solo MyCity» --iscrizione dà i dati per il flusso 20.');
  if (fs.existsSync(path.join(cartella, 'preventivo.html'))) console.log('  ⚠ c’è ancora preventivo.html del modello vecchio: la proposta adesso è proposta.html. Toglilo con «git rm preventivo.html»: la storia di git lo conserva.');
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(principale(process.argv.slice(2)));
