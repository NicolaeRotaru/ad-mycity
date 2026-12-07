// IL LISTINO DAL REGISTRO DEI FATTI, E I PREZZI SCRITTI A MANO — una porta sola (05/12/2026).
// 🟢 Puro: non legge file e non scrive niente. Riceve il registro già letto, o un testo.
//
// PERCHÉ ESISTE. Il 05/12/2026 Nicola ha cambiato il listino: la versione gratis, per sempre, con un limite al
// mese, e l'abbonamento unico da 100 euro al mese col primo mese gratis (fatti `pricing.abbonamento` e
// `sdg.abbonamenti`). Il primo collaudo del lavoro ha trovato due buchi:
//   · la scheda del cliente confrontava col registro solo il canone, mentre stampava di suo 15 contenuti, 30
//     foto, 10 video, il 10% e i 30 giorni di preavviso: se Nicola ne cambiava uno, la proposta stampava il
//     numero vecchio senza accorgersene;
//   · i prezzi scritti nella forma di tutti i giorni passavano: «Business 200 €», «il primo mese costa 50 euro»,
//     «100 € al giorno», una riga di tabella «| Al mese | 0 € | 120 € |».
// La scheda (`cervello/scheda-cliente.mjs`), il foglio della visita (`cervello/kit-visita-check.mjs`) e il
// calendario social (`creativi/studio-social/controlla-calendario.mjs`) leggono tutti da qui: due funzioni
// che rispondono alla stessa domanda in due modi sono due risposte diverse, e vince quella comoda.

/** Il testo di un fatto del registro, o '' se non c'è. */
export function valoreFatto(registro, id) {
  const fatti = registro?.fatti ?? registro;
  const voce = Array.isArray(fatti) ? fatti.find((f) => f?.id === id) : fatti?.[id];
  return String(voce?.valore ?? '');
}

// La forma del listino del 05/12/2026: «due livelli», con la versione gratis per sempre.
const FORMA = (t) => /\bdue livelli\b/i.test(t) && /\bversione gratis\b|\bgratis\b,?\s+per sempre/i.test(t);
// «l'ABBONAMENTO unico da 100 euro al mese» (sdg.abbonamenti) · «L'ABBONAMENTO, uno solo: 100 euro al mese» (pricing.abbonamento).
// «Gli abbonamenti già attivi passano a 100 euro» non conta: «abbonamenti» non è «abbonamento».
const CANONE = /\babbonamento\b[^.]{0,20}?\b(?:uno solo|unico)\b[^.\d]{0,15}?(\d{2,4})\s*euro\s+al\s+mese/i;

/**
 * Il listino com'è scritto nel registro, numero per numero. Ogni numero che la proposta stampa deve venire da
 * qui: se un fatto non lo dice, o se `sdg.abbonamenti` e `pricing.abbonamento` dicono due cose diverse, il
 * numero esce `null` e il problema finisce in `problemi` (chi legge si ferma).
 *   forma            · tutti e due i fatti sono nella forma del 05/12 (due livelli, la versione gratis)
 *   canone           · euro al mese dell'abbonamento, uguale nei due fatti
 *   primoMeseGratis  · tutti e due i fatti dicono che il primo mese è gratis
 *   preavviso        · giorni di preavviso per la disdetta, uguali nei due fatti
 *   commissione      · la percentuale di `pricing.commissione`
 *   limite           · il limite al mese della versione gratis: una storia al giorno, N contenuti, N foto e N
 *                      video al mese (uguali nei due fatti); circa N storie al mese e circa N a settimana (solo
 *                      `pricing.abbonamento`, che ha il dettaglio)
 */
export function listinoDalRegistro(registro) {
  const fonti = { 'sdg.abbonamenti': valoreFatto(registro, 'sdg.abbonamenti'), 'pricing.abbonamento': valoreFatto(registro, 'pricing.abbonamento') };
  const problemi = [];
  const dueVolte = (campo, nome, leggi) => {
    const letti = Object.entries(fonti).map(([id, t]) => [id, leggi(t)]);
    const muti = letti.filter(([, x]) => x == null).map(([id]) => id);
    if (muti.length) {
      problemi.push({ campo, messaggio: `${muti.join(' e ')} non ${muti.length > 1 ? 'dicono' : 'dice'} ${nome}` });
      return null;
    }
    if (letti[0][1] !== letti[1][1]) {
      problemi.push({ campo, messaggio: `${nome}: sdg.abbonamenti dice ${letti[0][1]}, pricing.abbonamento ${letti[1][1]}: non coincidono` });
      return null;
    }
    return letti[0][1];
  };
  const unaVolta = (campo, id, nome, leggi) => {
    const x = leggi(id === 'pricing.commissione' ? valoreFatto(registro, id) : fonti[id]);
    if (x == null) problemi.push({ campo, messaggio: `${id} non dice ${nome}` });
    return x;
  };
  const numero = (re) => (t) => { const m = t.match(re); return m ? Number(m[1]) : null; };
  const forma = FORMA(fonti['sdg.abbonamenti']) && FORMA(fonti['pricing.abbonamento']);
  if (!forma) problemi.push({ campo: 'forma', messaggio: 'sdg.abbonamenti e pricing.abbonamento non sono tutti e due nella forma del 05/12/2026 (due livelli, la versione gratis per sempre)' });
  const fotoVideo = dueVolte('fotoVideo', '«N foto e N video al mese»', (t) => { const m = t.match(/\b(\d+)\s+foto e (\d+)\s+video al mese\b/i); return m ? `${m[1]} foto e ${m[2]} video` : null; });
  const [foto, video] = fotoVideo ? fotoVideo.match(/\d+/g).map(Number) : [null, null];
  return {
    forma,
    canone: dueVolte('canone', 'il canone dell’abbonamento unico («abbonamento unico da N euro al mese»)', numero(CANONE)),
    primoMeseGratis: dueVolte('primoMese', '«il primo mese gratis»', (t) => (/\bprimo mese\b[^.]{0,30}?\bgratis\b/i.test(t) ? true : null)),
    preavviso: dueVolte('preavviso', '«N giorni di preavviso»', numero(/\b(\d+)\s+giorni di preavviso\b/i)),
    commissione: unaVolta('commissione', 'pricing.commissione', 'la percentuale sul venduto («N%»)', numero(/\b(\d{1,2})\s*%/)),
    limite: {
      storieGiorno: dueVolte('storieGiorno', '«una storia al giorno»', (t) => (/\buna storia al giorno\b/i.test(t) ? 1 : null)),
      storieMese: unaVolta('storieMese', 'pricing.abbonamento', '«una storia al giorno (circa N al mese)»', numero(/\buna storia al giorno \(circa (\d+) al mese\)/i)),
      contenuti: dueVolte('contenuti', '«N contenuti al mese»', numero(/\b(\d+)\s+contenuti al mese\b/i)),
      settimana: unaVolta('settimana', 'pricing.abbonamento', '«N contenuti al mese (circa N a settimana)»', numero(/\bcontenuti al mese \(circa (\d+) a settimana\)/i)),
      foto,
      video,
    },
    problemi,
  };
}

/**
 * Il listino detto in parole, per le pagine che lo raccontano (la mappa dell'azienda): canone, primo mese e
 * percentuale vengono dal registro, mai scritti a mano. Un valore che il registro non dice resta detto come
 * «non si legge», mai come un numero (terza passata sul listino, 06/12/2026: la mappa aveva «100 euro» fisso e
 * «il 10% sugli ordini che porta lui», mentre il registro dice «sui prodotti venduti tramite MyCity»). Pura.
 */
export function listinoInParole(listino) {
  const l = listino || {};
  const canone = l.canone != null ? `da ${l.canone} euro al mese` : 'dal canone che il registro oggi non dice (`pricing.abbonamento`, da sistemare)';
  const primoMese = l.primoMeseGratis === true ? ', col primo mese gratis' : '';
  return {
    sdg: `realizza i servizi (sito, social, foto e video, analisi) in due livelli, la versione gratis e l'abbonamento ${canone}`,
    servizi: `I servizi hanno due livelli: la versione gratis, con un limite al mese, e un abbonamento solo ${canone}, tutto illimitato${primoMese}.`,
    commissione: l.commissione != null
      ? `Sui prodotti venduti tramite MyCity resta il ${l.commissione}%, perché la consegna va pagata. Su quello che il negozio vende da solo, niente.`
      : 'La percentuale sui prodotti venduti tramite MyCity non si legge dal registro (`pricing.commissione`, da sistemare).',
  };
}

// ———————————————————————————————————————————————— i prezzi scritti a mano

/** Le tre fasce di prima, col nome maiuscolo. «di base», «Google Business», «Google My Business» non c'entrano. */
export const FASCIA_VECCHIA = /(?<![Gg]oogle\s(?:[Mm]y\s)?)\b(Base|Business|Premium)\b/;
/** Le tre fasce col loro articolo («il Business», «dal Base»): la forma più stretta, per i testi dei social. */
export const FASCIA_VECCHIA_CON_ARTICOLO = /\b(?:[Ii]l|[Aa]l|[Dd]al|[Dd]el|[Nn]el|[Cc]ol|[Ss]ul|[Uu]n|[Ll]o|[Cc]on)\s+(Base|Business|Premium)\b/;
// «metà» finisce con una lettera accentata, che per \b non è una lettera: il confine si scrive a mano.
/** Il primo mese a metà, in tutte le forme viste: «costa la metà», «a metà prezzo», «a mezzo prezzo», «al 50%». */
export const PRIMO_MESE_A_META = /\bprimo mese\b[^.;]{0,40}?(?:\bmet[àa](?![\wàèéìòù])|mezzo prezzo|50\s*%)/i;
/** Chi parla di un concorrente parla di prezzi suoi: «Glovo prende il 30%», «un'agenzia mi chiede 1.500 € al mese». */
export const CONCORRENTI = /\b(glovo|deliveroo|just ?eat|uber|amazon|thefork|ebay|agenzi[ae]|piattaform[ae] di consegna|altr[ie] piattaform|supermercat)/i;
/**
 * Un incasso del negozio non è un prezzo nostro: «45 euro al giorno di incasso in più». Il fatturato sì, la fattura
 * no: «l'abbonamento con fattura da 120 €» è un prezzo nostro (terza passata, 06/12/2026).
 */
export const INCASSO = /(incass\w*|guadagn\w*|ricav\w*|fatturat\w*|di vendite)/i;

const NUM = String.raw`\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?`;
const IMPORTO = new RegExp(String.raw`(?<![\d.,])(?:€\s?(${NUM})|(${NUM})\s?(?:€|euro\b))`, 'gi');
const PERIODO = /^\s*(?:al giorno|\/\s*giorno|a giornata|a settimana|alla settimana|\/\s*settimana|all['’]anno|l['’]anno|\/\s*anno|annu\w*)/i;
// Un importo è del listino se la frase parla di abbonamento, canone, fasce, listino o mesi.
const CONTESTO = /\babbonament\w*|\bcanon[ei]\b|\bfasc(?:ia|e)\b|\blistino\b|\bmes[ei]\b|\bmensil\w*/i;
// «il primo mese 50», anche senza il simbolo dell'euro; «primo mese, 30 giorni» e «primo mese al 50%» no.
const PRIMO_MESE_NUMERO = /\bprimo mese\b[^\d,;.|]{0,20}?(\d{1,4})(?![\d.,]*\s*(?:giorni|%))/gi;
// Un canone scritto senza il simbolo: «l'abbonamento a 300 al mese», «costa 300 al mese», «il canone: 250 al mese».
// «circa 30 al mese» (le storie) e «fino a 10 al mese» (i video) non sono prezzi: manca la parola del prezzo.
const PREZZO_SENZA_EURO = /(?:\bcost(?:a|ano|ava|erà|i)\b|\bpag(?:a|ano|ate|hi|hiamo|are)\b|\bprezz[oi]\b|\bcanon[ei]\b|\btariff[ae]\b|(?<!\bfino\s)\ba\b|\bda\b)\s*:?\s*(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:al\s+mese|\/\s*mese|mensil\w*|ogni\s+mese)\b/gi;

// ———————————————————————————————————————————————— di chi è un importo
//
// LA TERZA PASSATA (06/12/2026). Fino a qui una frase che nominava un concorrente o un incasso si saltava intera:
// «Rispetto a Glovo, l'abbonamento costa 150 € al mese» passava, nella proposta e nel foglio della visita. Adesso si
// guarda di chi è ogni importo, nella sua parte di frase (fra due virgole, due punti, punti e virgola, frecce):
// · del concorrente, se la parola più vicina all'importo è un concorrente («Un'agenzia vi chiede 1.500 €»);
// · dell'incasso del negozio, se la più vicina è un incasso («incassate 4,50 € al giorno»);
// · nostro, se la più vicina è abbonamento, canone, «noi», listino, il primo mese, MyCity, SDG o una fascia.
// Un concorrente nominato per paragone («rispetto a Glovo», «meno di un'agenzia») non possiede niente: il prezzo
// accanto è il nostro. «SDG Agenzia» è il nome di prima del nostro partner, non un concorrente.

// I confini di una parte della frase. La virgola e i due punti dentro un numero («4,50 €», «7:30») non contano.
const CONFINE = /(?<!\d)[,:]|[,:](?!\d)|[;|]|→|->|\s[–—-]\s/g;
const NOSTRO = /\babbonament\w*|\bcanon[ei]\b|\bnoi\b|\bnostr[aoie]\b|\blistino\b|\bversione gratis\b|\bprimo mese\b|\bmycity\b|\bsdg\b|\b(?:Base|Business|Premium)\b/gi;
const PARAGONE = /(?:\brispetto\s+a(?:l|ll[ae'’]|gli|i)?|\bmeno\s+d[ie]\w*|\bpiù\s+d[ie]\w*|\binvece\s+d[ie]\w*|\banzich[éeè]|\bal\s+posto\s+d[ie]\w*|\ba\s+differenza\s+d[ie]\w*|\bcontro|\bcome|\bin\s+confronto\s+a\w*)\s*['’]?\s*(?:(?:un|una|uno|la|il|lo|gli|le|i|l)\s*['’]?\s*)?$/i;
const globale = (re) => new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);

/** La parte della frase che contiene [da, a): fra il confine prima e quello dopo. */
function parteDi(t, da, a) {
  let s = 0;
  let e = t.length;
  for (const m of t.matchAll(CONFINE)) {
    if (m.index + m[0].length <= da) s = m.index + m[0].length;
    else if (m.index >= a) { e = m.index; break; }
  }
  return [s, e];
}

// LA QUARTA PASSATA (06/12/2026, scelta di Nicola: «Continua»). I due punti sono un confine, ma quello che sta PRIMA
// dei due punti può essere un'ETICHETTA che possiede la cifra DOPO: «Abbonamento: 120 € al mese (Glovo vi prende il
// 30%)» è il nostro prezzo, anche se la parola più vicina al 120 è Glovo. Vale in un verso solo: l'etichetta di un
// concorrente o dell'incasso non toglie la cifra al giudizio (il perché è qui sotto).
//
// IL COLLAUDO DELLA QUARTA PASSATA (06/12/2026) ha bocciato tre versioni di fila, e sempre per lo stesso motivo:
// ogni regola che dava la cifra a chi sta prima dei due punti apriva un buco nuovo. «Dimentica Glovo: 120 € al mese»,
// «Incassa di più: 120 €», «L'agenzia di quartiere: 120 € al mese» (cioè noi) e «GLOVO ADDIO: il 15%» regalavano a un
// concorrente o all'incasso un nostro prezzo sbagliato. Nel terzo giro erano 25 frasi su 56. Adesso la regola va in
// una direzione sola:
// · l'etichetta prima dei due punti può solo rendere NOSTRA una cifra, mai regalarla ad altri. È nostra se è un nome
//   breve (al massimo cinque parole, senza cifre, «?» o «!») che comincia con noi o col nostro prezzo: «Abbonamento»,
//   «Il nostro canone», «Prezzo MyCity», «Noi». «SDG» la rende nostra dovunque stia;
// · i titoli di confronto e d'argomento non sono etichette: «MyCity vs Glovo», «Noi a confronto», «I nostri numeri».
//   Lì la frase si legge come se i due punti non ci fossero;
// · un'etichetta nostra vince sulla prima cifra dopo i due punti, se prima della cifra nessuno rivendica niente.
//   «Prezzo pieno:», «Costo:» senza il nostro nome entrano solo nella gara di vicinanza;
// · un concorrente dentro una parentesi che non è un cartellino non possiede le cifre fuori. In «Prezzo: 120 € al
//   mese (Glovo vi prende il 30%)» Glovo possiede il 30% e non il 120. Un cartellino è una parentesi senza cifre e
//   di tre parole al massimo: in «30% (Glovo), 10% (MyCity)» il 30% resta di Glovo. La parentesi si legge intera,
//   anche quando una virgola o i due punti la spezzano: «120 € (Glovo, invece, il 30%)».
// IL QUARTO GIRO (06/12/2026) ha trovato l'unica eccezione alla direzione sola: la parentesi toglieva anche l'incasso.
// In «Paghi il 15% sui prodotti venduti (150 € su 1.000 € di vendite) invece del 30% di Glovo» il 15% era
// dell'incasso, e quindi si giudicava; tolto l'incasso vinceva Glovo, e la frase passava. Adesso la parentesi
// toglie solo il concorrente. Così ogni cambio rispetto alla versione di partenza porta verso il rosso: un
// concorrente in meno lascia la cifra a noi, all'incasso o a nessuno, e un'etichetta nostra la dà a noi.
// Il prezzo della scelta, pagato apposta: le etichette oneste dei concorrenti restano rosse, come prima della quarta
// passata. «Glovo: il 30% su ogni ordine» e «Un'agenzia: 1.500 € al mese» fermano la proposta, e chi scrive le
// riformula («Glovo prende il 30% su ogni ordine»). Un rosso in più si vede e si corregge; un prezzo sbagliato che
// passa arriva al cliente.
const TESTA_ETICHETTA = new RegExp(String.raw`^(?:${NOSTRO.source}|prezz\w*|cost[oi]\b|tariff\w*|quot[ae]\b)`, 'i');
const TITOLO_DI_CONFRONTO = /\b(?:confront\w*|paragon\w*|numeri)\b/i;
const ARTICOLO = /^(?:(?:il|lo|la|i|gli|le|un|una|uno)\s+|(?:l|un|dell|dall|all)['’]\s*)/i;

/**
 * L'etichetta NOSTRA prima dei due punti che aprono la parte [s, …), o null. Torna `{ x, y, forte }`: dove sta la
 * parola che la fa nostra, e se vince da sola sulla cifra (nomina noi) o entra nella gara di vicinanza (solo
 * «Prezzo», «Costo», «Tariffa», «Quota»: «Costo stimato del negozio: 450 € di incasso» resta dell'incasso).
 */
export function etichettaDi(t, s) {
  if (s === 0 || t[s - 1] !== ':') return null;
  const [da] = parteDi(t, s - 1, s - 1);
  const grezzo = t.slice(da, s - 1);
  const testo = grezzo.trim();
  if (!testo || /[\d?!]/.test(testo) || testo.split(/\s+/).length > 8) return null;
  if (TITOLO_DI_CONFRONTO.test(testo)) return null;
  const inizio = da + grezzo.indexOf(testo);
  const sdg = testo.match(/\bsdg\b/i);
  if (sdg) return { x: inizio + sdg.index, y: inizio + sdg.index + sdg[0].length, forte: true };
  if (CONCORRENTI.test(testo)) return null; // noi e un concorrente nello stesso titolo: nessuna etichetta
  const nudo = testo.replace(ARTICOLO, '').replace(/^nostr[aoie]\s+/i, '');
  const testa = nudo.match(TESTA_ETICHETTA);
  if (!testa || /^nostr[aoie]\b/i.test(nudo)) return null;
  const nostro = [...testo.matchAll(globale(NOSTRO))][0];
  if (nostro) return { x: inizio + nostro.index, y: inizio + nostro.index + nostro[0].length, forte: true };
  const salto = testo.length - nudo.length;
  return { x: inizio + salto, y: inizio + salto + testa[0].length, forte: false };
}

// Quello che serve per giudicare una parte di frase si calcola una volta per testo e per parte. Rifarlo per ogni
// cifra rendeva il controllo lentissimo su una riga lunga: 12.000 caratteri con 500 parentesi, 13 secondi.
let memoTesto = null;
let memoChiuse = null;
const memoParti = new Map();

/** Per ogni «(» del testo, dove si chiude: la «)» che la chiude, o la fine del testo. */
function chiuseDi(t) {
  if (memoChiuse) return memoChiuse;
  const chiuse = new Map();
  const aperte = [];
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '(') aperte.push(i);
    else if (t[i] === ')' && aperte.length) chiuse.set(aperte.pop(), i);
  }
  for (const p of aperte) chiuse.set(p, t.length);
  memoChiuse = chiuse;
  return chiuse;
}

/**
 * Gli ultimi `quanti` caratteri di t[da, fino), con ogni fila di spazi ridotta a uno solo.
 * Il paragone (PARAGONE) e «sdg» si leggono uguali: \s* e \s+ accettano uno spazio come una fila.
 * Il costo resta piccolo: si torna indietro al massimo di 80 caratteri pieni, più gli spazi in mezzo.
 */
function codaCompatta(t, da, fino, quanti = 80) {
  const pezzi = [];
  let i = fino;
  while (i > da && pezzi.length < quanti) {
    if (/\s/.test(t[i - 1])) {
      while (i > da && /\s/.test(t[i - 1])) i--;
      pezzi.push(' ');
    } else pezzi.push(t[--i]);
  }
  return pezzi.reverse().join('');
}

/** I candidati padroni della parte [s, e) e, per ogni posizione, la «(» aperta più interna contando da s (o -1). */
function parteCalcolata(t, s, e) {
  if (t !== memoTesto) { memoTesto = t; memoChiuse = null; memoParti.clear(); }
  const chiave = `${s}:${e}`;
  const fatta = memoParti.get(chiave);
  if (fatta) return fatta;
  const pezzo = t.slice(s, e);
  const candidati = [];
  for (const m of pezzo.matchAll(NOSTRO)) candidati.push(['noi', s + m.index, s + m.index + m[0].length]);
  for (const m of pezzo.matchAll(globale(CONCORRENTI))) {
    // Bastano gli ultimi 80 caratteri: le parole del paragone sono corte, e guardarle tutte costava tempo.
    // Contati senza gli spazi ripetuti (quinto collaudo, 6/12): con 75 spazi fra «rispetto a» e «Glovo»
    // la finestra non vedeva più il paragone, e una cifra rossa prima tornava verde.
    const prima = codaCompatta(t, s, s + m.index);
    if (PARAGONE.test(prima)) continue; // «rispetto a Glovo»: il prezzo accanto è il nostro
    candidati.push([/sdg\s*$/i.test(prima) ? 'noi' : 'concorrente', s + m.index, s + m.index + m[0].length]);
  }
  for (const m of pezzo.matchAll(globale(INCASSO))) candidati.push(['incasso', s + m.index, s + m.index + m[0].length]);
  const dentro = new Int32Array(e - s + 1);
  const pila = [];
  for (let i = s; i <= e; i++) {
    dentro[i - s] = pila.length ? pila[pila.length - 1] : -1;
    if (t[i] === '(') pila.push(i);
    else if (t[i] === ')') pila.pop();
  }
  const calcolata = { candidati, dentro };
  memoParti.set(chiave, calcolata);
  return calcolata;
}

/**
 * Una parentesi è un cartellino se dice solo di chi è la cifra accanto: al massimo tre parole e nessuna cifra, a
 * parte un anno («(Glovo 2025)» è la fonte, non un conto).
 */
function cartellino(t, p) {
  const fine = chiuseDi(t).get(p);
  if (fine - p > 60) return false; // tre parole non arrivano a 60 caratteri, e non si legge il resto del testo
  const dentro = t.slice(p + 1, fine);
  return !/\d/.test(dentro.replace(/\b(?:19|20)\d\d\b/g, '')) && dentro.trim().split(/\s+/).length <= 3;
}

/**
 * Di chi è il pezzo di testo [da, a) di una frase: 'noi', 'concorrente', 'incasso', o null se la sua parte di frase
 * non nomina nessuno. Prima l'etichetta nostra e le parentesi, con le regole qui sopra; poi vince la parola più
 * vicina, e a pari distanza vince «noi» (meglio un rosso in più che un prezzo sbagliato che passa).
 */
export function padroneDi(t, da, a) {
  const [s, e] = parteDi(t, da, a);
  const { candidati, dentro } = parteCalcolata(t, s, e);
  const parentesi = (pos) => dentro[pos - s];
  const qui = parentesi(da);
  // Un concorrente chiuso in una parentesi che non è un cartellino non possiede le cifre fuori di lì. Solo il
  // concorrente: togliere l'incasso farebbe vincere un concorrente lontano su una nostra percentuale.
  const conta = ([c, x]) => {
    if (c !== 'concorrente') return true;
    const p = parentesi(x);
    return p === -1 || p === qui || cartellino(t, p);
  };
  const vicini = candidati.filter(conta);
  // L'etichetta sta fuori da ogni parentesi e presenta solo la prima cifra dopo i due punti. Non vale se la cifra
  // ha subito dopo il cartellino di un concorrente: «Abbonamento mensile: 5,99 € (Glovo Prime)».
  let etichetta = qui === -1 && !/\d/.test(t.slice(s, da)) ? etichettaDi(t, s) : null;
  if (etichetta) {
    const dopo = t.slice(a, a + 120).match(/^\s*(?:al mese\s*)?\(/i);
    if (dopo && CONCORRENTI.test(t.slice(a + dopo[0].length, chiuseDi(t).get(a + dopo[0].length - 1))) && cartellino(t, a + dopo[0].length - 1)) etichetta = null;
  }
  if (etichetta) {
    if (etichetta.forte && !vicini.some(([, , y]) => y <= da)) return 'noi';
    vicini.push(['noi', etichetta.x, etichetta.y]);
  }
  let chi = null;
  let distanza = Infinity;
  for (const [c, x, y] of vicini) {
    const d = y <= da ? da - y : x >= a ? x - a : 0;
    if (d < distanza || (d === distanza && c === 'noi')) { chi = c; distanza = d; }
  }
  return chi;
}
const diAltri = (t, da, a) => ['concorrente', 'incasso'].includes(padroneDi(t, da, a));
// «noi 300 €»: un importo detto da noi è un prezzo nostro anche senza «al mese».
const NOI = /\bnoi\b|\bnostr[aoie]\b/i;

/**
 * Gli importi di una frase (o di una riga di tabella) che il listino non ha. Regola: un importo in euro legato
 * ad abbonamento, canone, mese, fascia, listino o «noi» vale solo se è 0 o il canone; il primo mese solo 0
 * («gratis»); un prezzo al giorno, alla settimana o all'anno non vale mai, se non è 0. L'importo di un concorrente
 * o dell'incasso del negozio non si giudica (`padroneDi`), gli altri della stessa frase sì. Torna `[{ importo, perche }]`.
 */
export function importiFuoriListino(frase, canone) {
  const t = String(frase ?? '');
  const ammessi = new Set([0, canone].filter((x) => x != null));
  const listino = `i soli importi del listino sono 0 (la versione gratis) e ${canone ?? '?'} euro al mese (l’abbonamento)`;
  const primoMese = 'il primo mese dell’abbonamento è gratis: nessun importo';
  // In una riga di tabella la prima cella dice di che si parla: «| Primo mese | 0 € | 50 € |».
  const primaCella = t.trim().startsWith('|') ? t.split('|').map((x) => x.trim()).filter(Boolean)[0] ?? '' : '';
  const soloZero = /primo mese|al giorno/i.test(primaCella);
  const fuori = [];
  for (const m of t.matchAll(IMPORTO)) {
    const fine = m.index + m[0].length;
    if (diAltri(t, m.index, fine)) continue;
    const n = Number((m[1] ?? m[2]).replace(/\./g, '').replace(',', '.'));
    const prima = t.slice(0, m.index);
    const dopo = t.slice(fine);
    if (PERIODO.test(dopo)) {
      if (n !== 0) fuori.push({ importo: `${m[0].trim()}${dopo.match(PERIODO)[0]}`, perche: 'un prezzo al giorno, alla settimana o all’anno è un conto rifatto a mano: il listino dà i prezzi al mese' });
      continue;
    }
    // «il primo mese costa 50 euro»: il primo mese nella stessa frase, senza virgola o «poi» in mezzo.
    const pm = prima.match(/\bprimo mese\b([^,;.|]*)$/i);
    if (soloZero || (pm && pm[1].length <= 30 && !/\b(poi|dopo|dal secondo)\b/i.test(pm[1]))) {
      if (n !== 0) fuori.push({ importo: m[0].trim(), perche: primoMese });
      continue;
    }
    const [s, e] = parteDi(t, m.index, fine);
    const et = etichettaDi(t, s); // «Noi: 120 €, un'agenzia: 1.500 €»: il «noi» dell'etichetta conta
    if ((CONTESTO.test(t) || FASCIA_VECCHIA.test(t) || NOI.test(t.slice(s, e)) || (et && NOI.test(t.slice(et.x, et.y)))) && !ammessi.has(n)) fuori.push({ importo: m[0].trim(), perche: listino });
  }
  for (const m of t.matchAll(PREZZO_SENZA_EURO)) {
    const i = m.index + m[0].search(/\d/); // la parola del prezzo non ha cifre: la prima cifra è l'importo
    if (diAltri(t, i, i + m[1].length)) continue;
    const n = Number(m[1].replace(',', '.'));
    if (/\bprimo mese\b[^,;.|]{0,30}$/i.test(t.slice(0, m.index))) continue; // ci pensa la regola del primo mese, qui sotto
    if (!ammessi.has(n)) fuori.push({ importo: m[0].trim(), perche: `${listino}: un canone si scrive col simbolo dell’euro, ma anche senza resta un prezzo` });
  }
  for (const m of t.matchAll(PRIMO_MESE_NUMERO)) {
    const i = m.index + m[0].lastIndexOf(m[1]);
    if (diAltri(t, i, i + m[1].length)) continue;
    if (Number(m[1]) !== 0 && !fuori.some((x) => x.perche === primoMese)) fuori.push({ importo: m[0].trim(), perche: primoMese });
  }
  return fuori;
}

// ———————————————————————————————————————————————— la percentuale sul venduto

const PERCENTUALE = /(?<![\d.,])(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:%|per\s?cento\b)/gi;
// «il 70% dei clienti»: una statistica, non un prezzo.
const STATISTICA = /^\s*(?:dei|delle|degli|di|del|della|sui|sulle)\s+(?:suoi\s+|sue\s+|loro\s+|vostri\s+|vostre\s+)?(?:clienti|piacentini|persone|italiani|negozi|commercianti|consumatori|famiglie|giovani|utenti|intervistat|acquist|ricerche|recensioni|visite)/i;
// Una percentuale che non è un prezzo: il margine, una crescita, uno sconto, il primo mese (ci pensa PRIMO_MESE_A_META).
const NON_PREZZO = /(margin|ricaric|confidenz|probabil|\biva\b|\btass[oi]\b|interess|cresc|aument|\bcal(?:o|a|ano)\b|\bsal(?:e|gono)\b|in più|in meno|scont|primo mese|met[àa])/i;
// La frase parla della nostra percentuale sul venduto.
const SUL_VENDUTO = /\bvend\w*|\bordin\w*|\bcommission\w*|\bpercentual\w*|\bprendiamo\b|\btratteniamo\b|\bincass\w*/i;

/**
 * Le percentuali sul venduto di una frase che non sono quella del registro (`pricing.commissione`). Non si giudicano
 * quelle di un concorrente, le statistiche («il 70% dei clienti»), le crescite e gli sconti, né le percentuali di una
 * frase che non parla di vendite o ordini. Torna `[{ importo, perche }]` (nuovo 5 del secondo collaudo, 06/12/2026).
 */
export function percentualiFuoriListino(frase, commissione) {
  const t = String(frase ?? '');
  if (commissione == null || !SUL_VENDUTO.test(t)) return [];
  const fuori = [];
  for (const m of t.matchAll(PERCENTUALE)) {
    const fine = m.index + m[0].length;
    if (padroneDi(t, m.index, fine) === 'concorrente') continue;
    if (STATISTICA.test(t.slice(fine))) continue;
    const [s, e] = parteDi(t, m.index, fine);
    if (NON_PREZZO.test(t.slice(s, e))) continue;
    const n = Number(m[1].replace(',', '.'));
    if (n !== commissione && n !== 100) fuori.push({ importo: m[0].trim(), perche: `sul venduto tramite MyCity la percentuale è il ${commissione}% (pricing.commissione)` });
  }
  return fuori;
}

// ———————————————————————————————————————————————— le tre fasce di prima, nominate in ogni modo

const NOME_FASCIA = String.raw`(Base|Business|Premium|BASE|BUSINESS|PREMIUM)`;
const NON_PRIMA = String.raw`(?<!(?:[Gg]oogle|[Mm]eta|[Ww]hats[Aa]pp|[Ll]inked[Ii]n|[Yy]ou[Tt]ube|[Ss]potify|[Aa]mazon|[Mm]y)\s)`;
const NON_DOPO = String.raw`(?!\s+(?:Suite|Manager|Profile|Plan|Model|Class|Center|Hub|School|Angel)\b)`;
const FASCIA_NOMINATA = new RegExp([
  // con l'articolo, la forma di prima: «il Business», «dal Base»
  String.raw`\b(?:[Ii]l|[Aa]l|[Dd]al|[Dd]el|[Nn]el|[Cc]ol|[Ss]ul|[Uu]n|[Ll]o|[Cc]on)\s+${NOME_FASCIA}\b${NON_DOPO}`,
  // con la parola che la annuncia: «la fascia Business», «l'abbonamento Premium», «il pacchetto Base»
  String.raw`\b(?:[Ff]asci[ae]|[Aa]bbonament[oi]|[Pp]ian[oi]|[Pp]acchett[oi]|[Ll]ivell[oi]|[Oo]fferta|[Tt]ariff[ae])\s+(?:["«“']\s*)?${NOME_FASCIA}\b${NON_DOPO}`,
  // col prezzo accanto: «Business 200 €», «Premium: 300 € al mese», «Premium a 300 al mese»
  String.raw`${NON_PRIMA}\b${NOME_FASCIA}\b\s*(?:[:(–—-]\s*|(?:a|da|costa|è|per)\s+)?(?:€\s?\d{2,4}(?!\d)|\d{2,4}(?:[.,]\d{1,2})?\s*(?:€|euro\b|al mese|\/\s*mese|mensil))`,
  // due fasce in fila: «Base, Business o Premium»
  String.raw`${NON_PRIMA}\b${NOME_FASCIA}\b\s*(?:,|\/|\be\b|\bo\b)\s*${NOME_FASCIA}\b`,
].join('|'));

/**
 * Il primo nome delle tre fasce di prima in un testo, o null. Le fasce si riconoscono con l'articolo («il Business»),
 * con la parola che le annuncia («l'abbonamento Premium», «la fascia Business»), col prezzo accanto («Business 200 €»,
 * «Premium a 300 al mese») o in fila («Base, Business o Premium»). «Google Business», «Meta Business Suite»,
 * «WhatsApp Business», «base croccante» e «qualità premium» no (nuovo 5 del secondo collaudo, 06/12/2026).
 */
export function fasciaVecchiaNominata(testo) {
  const m = String(testo ?? '').match(FASCIA_NOMINATA);
  return m ? m[0].trim() : null;
}

// ———————————————————————————————————————————————— la versione gratis non è «senza limite»

/** Le parole che dicono «senza limite»: la versione gratis ha un limite al mese e non le può usare. */
export const SENZA_LIMITE = [/illimitat\w*/i, /senza (?:alcun |nessun )?limit\w*/i, /sempre a disposizione/i, /\binfinit\w*/i, /\ba volont[àa](?![\wàèéìòù])/i, /\bquant[ieo] ne vole\w*/i, /\bsenza tetto\b/i, /\bnessun (?:limite|tetto)\b/i];

// «senza abbonamento», «non serve l'abbonamento»: chi lo nega parla della versione gratis.
const ABBONAMENTO_NEGATO = /\b(?:senza|niente|nessun|non\s+serve|non\s+servono|non\s+occorre|non\s+c['’]è\s+bisogno\s+d\w*|neanche|nemmeno|non\s+è\s+necessari\w*)\s+(?:(?:l['’]|un|alcun|di|dell['’])\s*)?abbonament\w*/gi;
// «il primo mese è gratis» parla dell'abbonamento, non della versione gratis.
const PRIMO_MESE_GRATIS = /\bprimo mese\b[^,;:.]{0,30}?\bgratis\b/gi;

// Un prezzo diverso da zero: la versione gratis non ne ha, quindi il pezzo parla dell'abbonamento («o tutto
// illimitato a 100 € al mese»).
const PREZZO_PIENO = /€\s?0*[1-9]|(?<![\d.,])0*[1-9]\d*(?:[.,]\d+)?\s?(?:€|euro\b)/i;

/** Il livello che un pezzo di testo nomina: 'abbonamento', 'gratis' o null. */
export function livelloNominato(pezzo) {
  let p = String(pezzo ?? '');
  const negato = globale(ABBONAMENTO_NEGATO).test(p);
  p = p.replace(globale(ABBONAMENTO_NEGATO), ' ');
  if (/\babbonament/i.test(p) || globale(PRIMO_MESE_GRATIS).test(p)) return 'abbonamento';
  if (negato || /\bversione gratis\b|\blivello gratis\b|\bgratis\b|\bgratuit\w*/i.test(p)) return 'gratis';
  if (PREZZO_PIENO.test(p)) return 'abbonamento';
  return null;
}
// «Gratis per sempre, oppure tutto illimitato»: la parte che comincia con «o», «oppure», «altrimenti» è l'altro
// livello, non lo stesso della parte prima.
const ALTERNATIVA = /^(?:o|oppure|altrimenti|invece|o invece|o se no|se no)\b/i;
const ALTRO = { gratis: 'abbonamento', abbonamento: 'gratis' };

/**
 * Le parti di una frase, ognuna col livello di cui parla: quello che nomina; se non ne nomina e la frase ne nomina
 * uno solo, quello; se no quello della parte prima, o `predefinito`. Una parte che comincia con «o», «oppure» è
 * l'altro livello rispetto alla parte prima. Così «Si parte senza abbonamento: foto e video
 * illimitati» parla tutta della versione gratis, e in «Con la versione gratis 60 foto, con l'abbonamento tutto
 * illimitato» le due parti hanno ognuna il suo (nuovo 3 del secondo collaudo, 06/12/2026).
 */
export function partiConLivello(frase, predefinito = null) {
  const t = String(frase ?? '');
  const pezzi = [];
  let da = 0;
  for (const m of [...t.matchAll(CONFINE), { index: t.length, 0: '' }]) {
    const p = t.slice(da, m.index);
    if (p.trim()) pezzi.push(p.trim());
    da = m.index + m[0].length;
  }
  const nominati = new Set(pezzi.map(livelloNominato).filter(Boolean));
  const unico = nominati.size === 1 ? [...nominati][0] : null;
  const out = [];
  let prima = null;
  for (const p of pezzi) {
    const suo = livelloNominato(p);
    const altro = !suo && prima && ALTERNATIVA.test(p) ? ALTRO[prima] : null;
    const livello = suo ?? altro ?? unico ?? prima ?? predefinito;
    out.push({ testo: p, livello, nominato: suo });
    if (suo) prima = suo;
  }
  return out;
}

/**
 * Le parole «senza limite» dette della versione gratis in una frase: [{ parola, parte }]. Si guardano solo le parti
 * che parlano della versione gratis (`partiConLivello`), così «l'abbonamento è tutto illimitato» resta giusto.
 */
export function senzaLimiteNelGratis(frase, predefinito = null) {
  const fuori = [];
  for (const { testo, livello } of partiConLivello(frase, predefinito)) {
    if (livello !== 'gratis') continue;
    for (const re of SENZA_LIMITE) { const m = testo.match(re); if (m) fuori.push({ parola: m[0], parte: testo }); }
  }
  return fuori;
}

// ———————————————————————————————————————————————— come si paga (sdg.pagamento)

// Pagare prima della fine del mese gratis: «al primo servizio», «all'iscrizione», «subito», «dal primo giorno».
const PAGA_SUBITO = /\bal primo servizio\b|\ball['’]iscrizione\b|\balla firma\b|\bal (?:primo )?sì\b|\bin anticipo\b|\bsubito\b|\bdal primo giorno\b|\bprima d[ie]l?\s+(?:iniziare|partire|cominciare|primo servizio)\b|\bil primo mese si paga\b|\bprimo mese\b(?:(?!gratis)[^.:;,]){0,20}?\b(?:costa|si paga|pagat\w*|a metà)\b/gi;
const SI_PAGA = /\b(?:si paga|paga|pagate|pagano|pagare|costa|costano|a pagamento)\b|€|\beuro\b/i;
const NON_SI_PAGA = /\bnon\b|\bniente\b|\bnulla\b|\bzero\b|\b0\s*(?:€|euro)/i;

/**
 * I problemi del testo di `sdg.pagamento`, che la proposta stampa al cliente parola per parola (terza passata,
 * 06/12/2026: il secondo collaudo ha rimesso il canone a 120 nei due fatti e nel programma, e la stessa pagina diceva
 * «120 € al mese» e «L'abbonamento da 100 euro al mese»; e col testo vecchio, «paga in contanti al primo servizio»,
 * tutto restava verde). Regola:
 *   ① ogni importo del testo è 0 o il canone del registro, con o senza «al mese»;
 *   ② se il listino ha il primo mese gratis, il testo lo dice e non fa pagare prima («al primo servizio», «subito»…);
 *   ③ la versione gratis non si paga: nessuna frase che la nomina dice che si paga.
 * `listino` = { canone, primoMeseGratis, forma } (da `listinoDalRegistro`). Torna un elenco di frasi, vuoto se va bene.
 */
export function pagamentoFuoriListino(testo, listino) {
  const t = String(testo ?? '').trim();
  if (!t) return ['sdg.pagamento è vuoto: la proposta non saprebbe dire come si paga'];
  const canone = listino?.canone ?? null;
  const problemi = [];
  const frasi = t.split(/(?<=[.!?])\s+/);
  for (const frase of frasi) {
    for (const m of frase.matchAll(IMPORTO)) {
      const n = Number((m[1] ?? m[2]).replace(/\./g, '').replace(',', '.'));
      if (n !== 0 && n !== canone) problemi.push(`sdg.pagamento dice «${m[0].trim()}», ma il canone del registro è ${canone ?? '?'} euro al mese (e la versione gratis 0)`);
    }
    for (const x of importiFuoriListino(frase, canone)) {
      if (!problemi.some((p) => p.includes(`«${x.importo}»`))) problemi.push(`sdg.pagamento dice «${x.importo}»: ${x.perche}`);
    }
    if (PRIMO_MESE_A_META.test(frase)) problemi.push(`sdg.pagamento dice «${frase.match(PRIMO_MESE_A_META)[0]}», ma il primo mese dell’abbonamento è gratis`);
    if (listino?.forma && /\b(?:versione|livello) gratis\b|\bgratis per sempre\b|\bchi (?:è|resta|sceglie la versione) gratis\b/i.test(frase) && SI_PAGA.test(frase) && !NON_SI_PAGA.test(frase)) {
      problemi.push(`sdg.pagamento fa pagare la versione gratis: «${frase}»`);
    }
  }
  if (listino?.primoMeseGratis) {
    if (!/\bprimo mese\b[^.]{0,40}?\bgratis\b/i.test(t)) problemi.push('sdg.pagamento non dice che il primo mese dell’abbonamento è gratis, e il registro lo dice');
    for (const subito of t.matchAll(PAGA_SUBITO)) problemi.push(`sdg.pagamento fa pagare prima che finisca il mese gratis: «${subito[0]}»`);
  }
  return problemi;
}
