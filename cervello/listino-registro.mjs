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
//
// LA TABELLA DEI LIMITI (06/12/2026 alle 23:05, firmata da Nicola). L'abbonamento da 100 euro al mese non è più
// «tutto illimitato»: vale 10 volte la versione gratis, con un numero per ogni servizio (visite di SDG, foto e
// video, storie, contenuti e canali, Google, sito, analisi). Il registro li dice in `pricing.abbonamento`, nelle
// sezioni «① GRATIS» e «② L'ABBONAMENTO»: `listinoDalRegistro` li legge tutti, per tutti e due i livelli, e un
// numero che manca rende cieco chi legge. E da qui una promessa «illimitata» è falsa per TUTTI e due i livelli
// (`senzaLimiteIn`, `senzaLimiteNelListino`): fino al 06/12 era giusta per l'abbonamento, e la regola guardava
// solo la versione gratis.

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
// «10 volte la versione gratis» (pricing.abbonamento) · «10 volte i limiti della versione gratis» (sdg.abbonamenti).
const FATTORE = /\b(\d+)\s+volte\s+(?:i\s+limiti\s+del)?la\s+versione\s+gratis\b/i;

const NUMERO_PAROLA = { un: 1, una: 1, uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10 };
/** «30» → 30, «una» → 1, «due» → 2; null se non è un numero. */
export const numeroDi = (s) => (s == null ? null : /^\d+$/.test(s) ? Number(s) : NUMERO_PAROLA[String(s).toLowerCase()] ?? null);

/**
 * Il pezzo di `pricing.abbonamento` che descrive un livello (tabella del 06/12/2026): «① GRATIS …» fino a «②», e
 * «② L'ABBONAMENTO …» fino al primo punto che chiude la frase. null se il fatto non ha quella sezione.
 */
export function sezioneDelLivello(testo, livello) {
  const t = String(testo ?? '');
  const m = livello === 'gratis'
    ? t.match(/①\s*gratis\b([\s\S]*?)(?=②|$)/i)
    : t.match(/②\s*l['’]abbonamento\b([\s\S]*?)(?:\.(?=\s|$)|$)/i);
  return m ? m[1] : null;
}

/** I nomi dei limiti, come li dice chi legge un problema. */
export const NOMI_LIMITI = {
  visite: 'le visite di SDG («SDG passa N volte»)',
  foto: 'le foto («N foto e N video»)',
  video: 'i video («N foto e N video»)',
  storieMese: 'le storie al mese («N storie»)',
  storieGiorno: 'le storie al giorno («una al giorno», «fino a N al giorno»)',
  contenuti: 'i contenuti al mese («N contenuti»)',
  canali: 'i canali dei contenuti («N contenuti … su Instagram e Facebook»)',
  recensioni: 'le recensioni («risposte a N recensioni»)',
  aggiornamenti: 'gli aggiornamenti della scheda Google («N aggiornamenti»)',
  pagine: 'le pagine del sito («fino a N pagine»)',
  modifiche: 'le modifiche del sito («N modifiche»)',
  rapporti: 'i rapporti dell’analisi («N rapporto», «N rapporto a settimana»)',
  concorrenti: 'i concorrenti dell’analisi («N concorrenti»)',
  domande: 'le domande dell’analisi («N domande»)',
};

/**
 * I limiti al mese di un livello, letti dalla sua sezione di `pricing.abbonamento`. Ogni campo che la sezione non
 * dice esce null. `rapportiOgni` è «mese» o «settimana» («1 rapporto» · «1 rapporto a settimana»); `settimana` sono i
 * contenuti a settimana, ricavati dai contenuti al mese (il registro non lo dice più dal 06/12/2026). Per la versione
 * gratis è il ritmo «circa N a settimana»: contenuti × 7 / 30, arrotondato (15 → circa 4, come diceva il registro
 * fino al 06/12). Per l'abbonamento è un tetto, e non deve superare il tetto al mese nemmeno in un mese di 31 giorni:
 * contenuti × 7 / 31, per difetto (150 → 33; con 7/30 arrotondato era 35, e 35 × 31 / 7 fa 155, oltre i 150).
 */
export function limitiDellaSezione(sez, livello = 'gratis') {
  if (!sez) return null;
  const num = (re) => { const m = sez.match(re); return m ? numeroDi(m[1]) : null; };
  const fv = sez.match(/\b(\d+)\s+foto\s+e\s+(\d+)\s+video\b/i);
  const giorno = sez.match(/\bstorie\b[^;]*?\b(\d+|una|due|tre|quattro|cinque)\s+al giorno\b/i);
  const rapporto = sez.match(/\b(\d+|un|uno)\s+rapport[oi]\b(\s+(?:a|alla|ogni)\s+settimana\b)?/i);
  const canali = sez.match(/\bcontenuti\b[^;]*?\bsu\s+([^;()]+?)\s*(?:;|$)/i);
  const contenuti = num(/\b(\d+)\s+contenuti\b/i);
  return {
    visite: num(/\bpassa\s+(\d+|una|due|tre|quattro)\s+volt[ae]\b/i),
    foto: fv ? Number(fv[1]) : null,
    video: fv ? Number(fv[2]) : null,
    storieMese: num(/\b(\d+)\s+storie\b/i),
    storieGiorno: giorno ? numeroDi(giorno[1]) : null,
    contenuti,
    settimana: contenuti == null ? null : livello === 'abbonamento' ? Math.floor((contenuti * 7) / 31) : Math.round((contenuti * 7) / 30),
    canali: canali ? canali[1].split(/\s*,\s*|\s+e\s+/).map((s) => s.trim()).filter(Boolean) : null,
    recensioni: num(/\brisposte\s+a\s+(\d+)\s+recensioni\b/i),
    aggiornamenti: num(/\b(\d+|un|uno)\s+aggiornament[oi]\b/i),
    pagine: num(/\bfino\s+a\s+(\d+)\s+pagine\b/i),
    modifiche: num(/\b(\d+)\s+modific(?:a|he)\b/i),
    rapporti: rapporto ? numeroDi(rapporto[1]) : null,
    rapportiOgni: rapporto ? (rapporto[2] ? 'settimana' : 'mese') : null,
    concorrenti: num(/\b(\d+)\s+concorrenti\b/i),
    domande: num(/\b(\d+)\s+domand[ae]\b/i),
  };
}

/**
 * Il listino com'è scritto nel registro, numero per numero. Ogni numero che la proposta stampa deve venire da
 * qui: se un fatto non lo dice, o se `sdg.abbonamenti` e `pricing.abbonamento` dicono due cose diverse, il
 * numero esce `null` e il problema finisce in `problemi` (chi legge si ferma).
 *   forma                 · tutti e due i fatti sono nella forma del 05/12 (due livelli, la versione gratis)
 *   canone                · euro al mese dell'abbonamento, uguale nei due fatti
 *   fattore               · quante volte la versione gratis vale l'abbonamento («10 volte»), uguale nei due fatti
 *   primoMeseGratis       · tutti e due i fatti dicono che il primo mese è gratis
 *   primoMeseUnaVolta     · `pricing.abbonamento` dice che il primo mese gratis vale una volta sola per attività
 *   disdettaNelMeseGratis · `pricing.abbonamento` dice che si può disdire anche nel mese gratis
 *   preavviso             · giorni di preavviso per la disdetta, uguali nei due fatti
 *   commissione           · la percentuale di `pricing.commissione`
 *   limiti                · { gratis, abbonamento }: i limiti al mese di ogni livello (tabella del 06/12/2026, solo
 *                           `pricing.abbonamento`, che ha la tabella). Della versione gratis, la storia al giorno, i
 *                           contenuti, le foto e i video li dice anche `sdg.abbonamenti`, e devono coincidere.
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
  // La tabella dei limiti (06/12/2026) sta in pricing.abbonamento, una sezione per livello. Un campo che manca è un
  // problema: chi legge si ferma invece di stampare un numero inventato.
  const limiti = {};
  for (const livello of ['gratis', 'abbonamento']) {
    const sez = sezioneDelLivello(fonti['pricing.abbonamento'], livello);
    const l = limitiDellaSezione(sez, livello);
    if (!l) {
      problemi.push({ campo: `limiti.${livello}`, messaggio: `pricing.abbonamento non ha la sezione ${livello === 'gratis' ? '«① GRATIS»' : '«② L’ABBONAMENTO»'} con i limiti al mese (tabella del 06/12/2026)` });
      limiti[livello] = null;
      continue;
    }
    for (const [campo, nome] of Object.entries(NOMI_LIMITI)) {
      if (l[campo] == null) problemi.push({ campo: `limiti.${livello}.${campo}`, messaggio: `pricing.abbonamento non dice ${nome} ${livello === 'gratis' ? 'della versione gratis' : 'dell’abbonamento'}` });
    }
    limiti[livello] = l;
  }
  // Della versione gratis, sdg.abbonamenti dice anche la storia al giorno, i contenuti, le foto e i video: devono
  // essere gli stessi numeri della tabella (se un fatto li cambia e l'altro no, chi legge si ferma).
  const g = limiti.gratis;
  const ancheInSdg = [
    ['storieGiorno', '«una storia al giorno»', (t) => (/\buna storia al giorno\b/i.test(t) ? 1 : null)],
    ['contenuti', '«N contenuti al mese»', numero(/\b(\d+)\s+contenuti al mese\b/i)],
    ['foto', '«N foto e N video al mese»', numero(/\b(\d+)\s+foto e \d+\s+video al mese\b/i)],
    ['video', '«N foto e N video al mese»', numero(/\b\d+\s+foto e (\d+)\s+video al mese\b/i)],
  ];
  for (const [campo, nome, leggi] of ancheInSdg) {
    const sdg = leggi(fonti['sdg.abbonamenti']);
    if (sdg == null) problemi.push({ campo, messaggio: `sdg.abbonamenti non dice ${nome} della versione gratis` });
    else if (g && g[campo] != null && g[campo] !== sdg) problemi.push({ campo, messaggio: `${nome} della versione gratis: sdg.abbonamenti dice ${sdg}, pricing.abbonamento ${g[campo]}: non coincidono` });
    if (g && (sdg == null || (g[campo] != null && g[campo] !== sdg))) g[campo] = null;
  }
  const pa = fonti['pricing.abbonamento'];
  return {
    forma,
    canone: dueVolte('canone', 'il canone dell’abbonamento unico («abbonamento unico da N euro al mese»)', numero(CANONE)),
    fattore: dueVolte('fattore', '«N volte la versione gratis»', numero(FATTORE)),
    primoMeseGratis: dueVolte('primoMese', '«il primo mese gratis»', (t) => (/\bprimo mese\b[^.]{0,30}?\bgratis\b/i.test(t) ? true : null)),
    primoMeseUnaVolta: /\bprimo mese\b[^.]{0,60}?\buna volta sola per attivit/i.test(pa),
    disdettaNelMeseGratis: /\bdisdir\w*\s+anche\s+nel\s+mese\s+gratis\b|\bdisdetta\s+anche\s+nel\s+mese\s+gratis\b/i.test(pa),
    preavviso: dueVolte('preavviso', '«N giorni di preavviso»', numero(/\b(\d+)\s+giorni di preavviso\b/i)),
    commissione: unaVolta('commissione', 'pricing.commissione', 'la percentuale sul venduto («N%»)', numero(/\b(\d{1,2})\s*%/)),
    limiti,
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
  // Dal 06/12/2026 l'abbonamento ha i suoi limiti: vale N volte la versione gratis, e N lo dice il registro. Due
  // frasi e non una (in una sola erano 31 parole), e parole diverse da `sdg`, che la mappa stampa nella stessa pagina.
  const costa = l.canone != null ? `costa ${l.canone} euro al mese` : 'costa un canone che il registro oggi non dice (`pricing.abbonamento`, da sistemare)';
  const quanto = l.fattore != null
    ? ` e vale ${l.fattore} volte la versione gratis`
    : ', con limiti più alti che il registro oggi non dice (`pricing.abbonamento`, da sistemare)';
  return {
    sdg: `realizza i servizi (sito, social, foto e video, analisi) in due livelli, la versione gratis e l'abbonamento ${canone}`,
    servizi: `Tutti e due i livelli dei servizi hanno un limite al mese. La versione gratis non costa niente, l'abbonamento ${costa}${quanto}${primoMese}.`,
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

// ———————————————————————————————————————————————— nessun livello è «senza limite»
//
// Fino al 06/12/2026 questa regola guardava solo la versione gratis: l'abbonamento era «tutto illimitato», e
// dirlo era giusto. Dal 06/12 alle 23:05 (tabella dei limiti firmata da Nicola) anche l'abbonamento ha un limite
// al mese, 10 volte la versione gratis: una promessa «illimitata» è falsa per tutti e due i livelli.

/**
 * Le parole che dicono «senza limite»: nessuno dei due livelli le può usare, perché tutti e due hanno un limite al
 * mese. Il collaudo del 06/12/2026 ha trovato le forme naturali che passavano: «non ha limiti», «quanto vuoi»,
 * «tutti i post che vuoi», «zero limiti», «niente limiti», «non hanno un tetto», «senza fine», «non finiscono mai»,
 * «tutte le volte che vuoi», «unlimited».
 */
export const SENZA_LIMITE = [/illimitat\w*/i, /senza (?:alcun |nessun )?limit\w*/i, /sempre a disposizione/i, /\binfinit\w*/i, /\ba volont[àa](?![\wàèéìòù])/i, /\bquant[ieo] ne vole\w*/i, /\bsenza tetto\b/i, /\bnessun (?:limite|tetto)\b/i,
  /\bnon (?:ha|hai|hanno|avete|abbiamo|c['’]è|ci sono)\s+(?:(?:un|uno|una|alcun\w*|nessun\w*|dei|degli|delle)\s+)?(?:limit\w*|tett[oi])\b/i,
  /\b(?:zero|niente) (?:limit\w*|tett[oi])\b/i, /\bsenza (?:fine|contare)\b/i, /\bnon finisc\w* mai\b/i, /\bunlimited\b/i,
  /\blimit\w*\s*\?\s*nessun\w*/i];
// «Quanto vuoi», «tutti i post che volete», «ogni volta che serve»: dicono «senza limite» solo se la frase non mette
// lei un tetto («tutti i post che vuoi, fino a 150 al mese» è giusto).
const A_SCELTA = [/\bquant[oaie] (?:ne )?(?:vuoi|volete|vuole|vogliono|desideri|desiderate)\b/i,
  /\btutt[ieao] (?:i|le|gli|quell[oaie]|ciò)\s+(?:[a-zàèéìòù]+\s+)?che (?:vuoi|volete|vuole|vogliono|desideri|desiderate)\b/i,
  /\bogni volta che (?:vuoi|volete|vuole|serve|servono|ti serve|vi serve|le serve)\b/i];
const ENTRO_IL_LIMITE = /\bfino a\s+\d|\bentro\b|\bnel limite\b|\bnei limiti\b|\bdentro il limite\b|\b(?:fra|tra) i\s+\d/i;
// La parola che porta già la sua negazione: «nessun limite», «non ha limiti», «zero limiti», «niente limiti». In
// italiano una negazione prima non la annulla («non c'è nessun limite» resta senza limite).
const NEGA_DA_SOLA = /^(?:nessun|non\b|zero\b|niente\b)/i;

// La negazione che tocca la parola, nella stessa frase e a non più di tre parole: «non è illimitato», «non è più
// senza limiti», «niente è illimitato», «nessuno dei servizi è illimitato». Una congiunzione in mezzo apre un'altra
// frase: in «Non pagate niente e avete tutto illimitato» il «niente» non tocca l'«illimitato».
const NEGA_PRIMA = /(?:^|[^\wàèéìòù])(?:non|né|neanche|nemmeno|neppure|mai|niente|nulla|nessun[oa]?)\s+(?:(?!(?:e|ed|ma|o|oppure|però|poi|anzi)\s)[\wàèéìòù'’]+\s+){0,3}$/i;

// «Senza limiti di prodotti», «senza limite di orario», «non ha limiti di tempo»: il limite è di un'altra cosa, non di
// un servizio del listino. «Senza limiti di foto» invece resta una promessa sul listino.
const DI_COSA = /^\s+(?:di|d['’])\s*(?:(?:il|lo|la|i|gli|le|l['’])\s*)?([a-zàèéìòù]+)/i;
const DI_SERVIZIO = /^(?:pubblic|richiest|intervent|lavor|uscit|scatt|ripres|post\b|stori|foto|video|reel|contenut|visit|modific|pagin|recension|aggiornament|rapport|analis|domand|concorrent|serviz)/i;
const limiteDiAltro = (t, m) => {
  if (!/limit|tett/i.test(m[0])) return false;
  const d = t.slice(m.index + m[0].length).match(DI_COSA);
  return !!d && !DI_SERVIZIO.test(d[1]);
};

/**
 * La prima parola «senza limite» di un testo che nessuna negazione tocca, come un risultato di `match` (con
 * `index`), o null. «L'abbonamento non è illimitato: vale 10 volte la versione gratis» → null.
 */
export function senzaLimiteIn(testo) {
  const t = String(testo ?? '');
  let primo = null;
  for (const re of [...SENZA_LIMITE, ...A_SCELTA]) {
    if (A_SCELTA.includes(re) && ENTRO_IL_LIMITE.test(t)) continue;
    for (const m of t.matchAll(globale(re))) {
      // Le virgolette non staccano la negazione: «non si scrive mai «illimitato»» la nega lo stesso.
      if (!NEGA_DA_SOLA.test(m[0]) && NEGA_PRIMA.test(t.slice(Math.max(0, m.index - 80), m.index).replace(/[«»"“”]/g, ' '))) continue;
      if (limiteDiAltro(t, m)) continue;
      if (!primo || m.index < primo.index) primo = m;
      break;
    }
  }
  return primo;
}

// La frase parla del listino dei servizi: lo nomina in chiaro, o dice un canone al mese. «Ritiro gratis» o
// «stare su MyCity è gratis» parlano d'altro, e lì «senza limiti» può essere giusto.
const PARLA_DEL_LISTINO = /\babbonament\w*|\bversione gratis\b|\blivello gratis\b|\bgratis per sempre\b|\bservizi gratis\b|\bcanon[ei]\b|\bprimo mese\b[^.;]{0,30}?\bgratis\b|(?<![\d.,])\d+(?:[.,]\d+)?\s?(?:€|euro\b)\s*(?:al mese|\/\s*mese|mensil\w*)|€\s?\d+\s*(?:al mese|\/\s*mese|mensil\w*)/i;
// I servizi che i due livelli limitano, e «tutto»: «foto e video illimitati», «tutto illimitato», «SDG viene ogni
// volta che serve». «Consegne illimitate», «prodotti senza limiti», «manleva senza limite» non parlano di un servizio
// del listino.
const SERVIZIO_DEL_LISTINO = /\b(?:tutt[oiae]|contenut\w*|pubblic\w*|post|stori[ae]|foto|video|reel|carosell\w*|visit\w*|uscit\w*|modific\w*|pagin\w*|recension\w*|aggiornament\w*|rapport\w*|analis\w*|domand\w*|concorrent\w*|serviz\w*|sito|siti|social|scheda|ripres\w*|scatt\w*|livell\w*|abbonament\w*|sdg)\b/i;
// Le parole che non dicono di che cosa si parla: in «L'abbonamento, che è illimitato, costa 100 €» o in «Abbonamento
// 100 € al mese: illimitato» la parte dopo la virgola o i due punti ha per soggetto il livello, anche se non lo nomina.
const RIEMPITIVO = /^(?:e|ed|è|é|sono|sei|siete|che|ma|anche|sempre|davvero|proprio|poi|quindi|così|ovviamente|naturalmente|insomma|cioè|il|lo|la|i|gli|le|l|un|una|uno|al|alla|allo|ai|a|per|mese|mesi|giorno|giorni|settimana|settimane|ogni|ci|ne|qui|tu|voi|te|vi|ti|le|hai|avete|ha|hanno|puoi|potete|può|tutto|tutti|tutte|ok|sì|si)$/i;
const soloLaPromessa = (testo, m) => (testo.slice(0, m.index) + ' ' + testo.slice(m.index + m[0].length)).split(/[^\p{L}\d]+/u).filter(Boolean).every((w) => RIEMPITIVO.test(w));

/**
 * Le parole «senza limite» dette di uno dei due livelli in una frase: [{ parola, parte, livello }]. Si guarda solo
 * una frase che parla del listino (o, con `predefinito`, una frase che chi chiama sa già essere sul listino); in
 * quella, le parti che parlano di un livello (`partiConLivello`). Una parte che non nomina il livello conta se parla
 * di un servizio del listino o di «tutto», o se ha il livello per soggetto sottinteso («…: illimitato», «…, ed è
 * illimitato»); una parola che appartiene a un concorrente («Glovo Prime ha le consegne illimitate») non conta, e
 * nemmeno una negata («l'abbonamento non è illimitato»).
 */
export function senzaLimiteNelListino(frase, predefinito = null) {
  const t = String(frase ?? '');
  if (!predefinito && !PARLA_DEL_LISTINO.test(t)) return [];
  const fuori = [];
  for (const { testo, livello, nominato } of partiConLivello(t, predefinito)) {
    if (livello !== 'gratis' && livello !== 'abbonamento') continue;
    const m = senzaLimiteIn(testo);
    if (!m) continue;
    if (!nominato && !SERVIZIO_DEL_LISTINO.test(testo) && !soloLaPromessa(testo, m)) continue;
    if (padroneDi(testo, m.index, m.index + m[0].length) === 'concorrente') continue;
    fuori.push({ parola: m[0], parte: testo, livello });
  }
  return fuori;
}

/**
 * Le parole «senza limite» nelle TABELLE del listino: [{ riga, parola, cella, livello, testo }]. Una tabella col
 * listino ha un'intestazione che nomina i due livelli, una colonna ciascuno («| Listino | Versione gratis |
 * Abbonamento |»); ogni cella sotto parla del livello della sua colonna, anche se non lo nomina. Così «| Storie |
 * Una al giorno | Senza limite |», com'era la scheda della visita fino al 06/12/2026, è rossa, mentre la stessa riga
 * letta come frase non nomina nessun livello. Una riga è una tabella se ha almeno due «|»: quella delle pagine
 * html lette come testo («Storie | Una al giorno | Senza limite |») e quella del markdown. Le righe vuote fra due
 * righe di tabella non chiudono la tabella (le pagine html lette come testo ne mettono una dopo ogni riga); una riga
 * di testo sì, e anche la riga «| --- |» sotto un'intestazione che non nomina i due livelli (è un'altra tabella).
 * Anche la tabella girata, con un livello per riga: lì la prima cella dice il livello di tutta la riga.
 */
export function senzaLimiteNelleTabelle(testo) {
  const fuori = [];
  let colonne = null;
  let primaEraIntestazione = false;
  String(testo ?? '').split('\n').forEach((grezza, i) => {
    const r = grezza.trim();
    if (!r) return;
    if ((r.match(/\|/g) ?? []).length < 2) { colonne = null; primaEraIntestazione = false; return; }
    const celle = r.split('|').map((c) => c.trim());
    if (r.startsWith('|')) celle.shift();
    if (celle.length && celle[celle.length - 1] === '') celle.pop();
    if (celle.every((c) => /^:?-{2,}:?$/.test(c))) {
      if (!primaEraIntestazione) colonne = null;
      primaEraIntestazione = false;
      return;
    }
    const livelli = celle.map(livelloNominato);
    primaEraIntestazione = livelli.includes('gratis') && livelli.includes('abbonamento');
    if (primaEraIntestazione) {
      colonne = livelli;
      return;
    }
    // La tabella girata, un livello per riga (collaudo del 06/12/2026, G7): «| Abbonamento | 100 € | Tutto illimitato
    // e sempre a disposizione |». La prima cella dice il livello, le altre parlano di quello.
    const etichetta = colonne ? null : unSoloLivello(celle[0]);
    if (!colonne && !etichetta) return;
    celle.forEach((cella, k) => {
      const livello = colonne ? colonne[k] : k > 0 ? etichetta : null;
      if (livello !== 'gratis' && livello !== 'abbonamento') return;
      const m = senzaLimiteIn(cella);
      if (!m || padroneDi(cella, m.index, m.index + m[0].length) === 'concorrente') return;
      fuori.push({ riga: i + 1, parola: m[0], cella, livello, testo: r });
    });
  });
  return fuori;
}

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
  // «10 volte la versione gratis» parla dell'abbonamento, che vale 10 volte la versione gratis (06/12/2026).
  if (/\babbonament/i.test(p) || globale(PRIMO_MESE_GRATIS).test(p) || FATTORE.test(p)) return 'abbonamento';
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
 * Il livello di un pezzo che ne nomina uno solo, o null: se non ne nomina, o se li nomina tutti e due («Gratis o
 * abbonamento?»). Serve ai titoli, alle voci d'elenco e alle etichette di tabella, che danno il livello a quello che
 * sta sotto. «Il primo mese è gratis» e «10 volte la versione gratis» parlano dell'abbonamento, non dei due livelli.
 */
export function unSoloLivello(pezzo) {
  const l = livelloNominato(pezzo);
  if (l !== 'abbonamento') return l;
  const resto = String(pezzo ?? '').replace(globale(ABBONAMENTO_NEGATO), ' ').replace(globale(PRIMO_MESE_GRATIS), ' ').replace(globale(FATTORE), ' ');
  return /\bgratis\b|\bgratuit\w*/i.test(resto) ? null : l;
}

// ———————————————————————————————————————————————— il livello che dà il contesto

const RIGA_DI_TABELLA = (r) => (r.match(/\|/g) ?? []).length >= 2;
const celleDi = (r) => {
  const celle = r.split('|').map((c) => c.trim());
  if (r.startsWith('|')) celle.shift();
  if (celle.length && celle[celle.length - 1] === '') celle.pop();
  return celle;
};
const ultimoCon = (pila) => [...pila].reverse().find((x) => x.livello)?.livello ?? null;

/**
 * Le frasi di un testo (markdown, o una pagina letta come testo), ognuna col livello che le dà il contesto quando
 * non ne nomina uno lei. In ordine: la frase prima nello stesso paragrafo, se parla del listino («L'abbonamento costa
 * 100 € al mese. È illimitato.»); la voce d'elenco madre; la riga che apre l'elenco («Con l'abbonamento:»); il titolo
 * sopra («## L'abbonamento»); infine `predefinito`. Nelle tabelle, la cella sotto la colonna di un livello prende
 * quel livello (`cella: 'colonna'`), e le altre celle l'etichetta della riga («| Abbonamento | 100 € | … |»).
 * Le righe di un paragrafo si uniscono prima, come fa il foglio della visita: una frase andata a capo non perde la
 * sua negazione. Esce [{ riga, frase, contesto, cella }]. Pura (collaudo del 06/12/2026, G4 e G7).
 */
export function frasiColLivello(testo, predefinito = null) {
  const out = [];
  const titoli = [];
  let elenco = [];
  let apertura = null;
  let colonne = null;
  let primaEraIntestazione = false;
  let blocco = null;
  const daSopra = () => ultimoCon(titoli) ?? predefinito;
  const chiudi = () => {
    if (!blocco) return;
    let t = '';
    const inizi = [];
    for (const p of blocco.righe) {
      inizi.push({ da: t ? t.length + 1 : 0, riga: p.riga });
      t += (t ? ' ' : '') + p.testo;
    }
    const rigaDi = (pos) => inizi.filter((x) => x.da <= pos).at(-1).riga;
    let porta = null;
    let da = 0;
    // «Limiti? Nessuno.»: la risposta secca resta attaccata alla sua domanda, se no «Nessuno.» da sola non dice niente.
    for (const m of [...t.matchAll(/(?<=[.!…])\s+|(?<=\?)\s+(?!(?:nessun\w*|zero|niente)\b)/gi), { index: t.length, 0: '' }]) {
      const pezzo = t.slice(da, m.index);
      const inizio = da + (pezzo.length - pezzo.trimStart().length);
      da = m.index + m[0].length;
      const frase = pezzo.trim();
      if (!frase) continue;
      out.push({ riga: rigaDi(inizio), frase, contesto: porta ?? blocco.contesto, cella: null });
      if (PARLA_DEL_LISTINO.test(frase)) porta = partiConLivello(frase).map((p) => p.nominato).filter(Boolean).at(-1) ?? porta;
    }
    if (blocco.paragrafo) apertura = /:\s*$/.test(t) ? unSoloLivello(t) : null;
    blocco = null;
  };
  String(testo ?? '').split('\n').forEach((grezza, i) => {
    const riga = i + 1;
    const r = grezza.trim();
    if (!r) { chiudi(); return; }
    if (!RIGA_DI_TABELLA(r)) { colonne = null; primaEraIntestazione = false; }
    else {
      chiudi();
      const celle = celleDi(r);
      if (celle.every((c) => /^:?-{2,}:?$/.test(c))) {
        if (!primaEraIntestazione) colonne = null;
        primaEraIntestazione = false;
        return;
      }
      const livelli = celle.map(livelloNominato);
      const intestazione = livelli.includes('gratis') && livelli.includes('abbonamento');
      primaEraIntestazione = intestazione;
      if (intestazione) colonne = livelli;
      const etichetta = unSoloLivello(celle[0]);
      celle.forEach((cella, k) => {
        if (!cella) return;
        const col = !intestazione && colonne && ['gratis', 'abbonamento'].includes(colonne[k]) ? colonne[k] : null;
        const diRiga = !col && !colonne && k > 0 && etichetta ? etichetta : null;
        out.push({ riga, frase: cella, contesto: col ?? diRiga ?? daSopra(), cella: col ? 'colonna' : diRiga ? 'riga' : 'tabella' });
      });
      return;
    }
    const titolo = r.match(/^(#{1,6})\s+(.*)$/);
    if (titolo) {
      chiudi();
      const profondita = titolo[1].length;
      while (titoli.length && titoli.at(-1).profondita >= profondita) titoli.pop();
      out.push({ riga, frase: titolo[2], contesto: daSopra(), cella: null });
      titoli.push({ profondita, livello: unSoloLivello(titolo[2]) });
      elenco = [];
      apertura = null;
      return;
    }
    const voce = grezza.match(/^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (voce) {
      chiudi();
      const rientro = voce[1].replace(/\t/g, '    ').length;
      while (elenco.length && elenco.at(-1).rientro >= rientro) elenco.pop();
      const madre = ultimoCon(elenco) ?? apertura ?? daSopra();
      elenco.push({ rientro, livello: unSoloLivello(voce[2]) ?? madre });
      blocco = { righe: [{ riga, testo: voce[2] }], contesto: madre };
      return;
    }
    const citazione = r.startsWith('>');
    const t = r.replace(/^>\s?/, '');
    if (blocco && !citazione) { blocco.righe.push({ riga, testo: t }); return; }
    chiudi();
    // Un paragrafo rientrato dopo un elenco è il seguito di una voce; uno a margine chiude l'elenco.
    const seguito = /^\s{2,}/.test(grezza) && elenco.length > 0;
    if (!seguito) elenco = [];
    blocco = { righe: [{ riga, testo: t }], contesto: seguito ? ultimoCon(elenco) ?? apertura ?? daSopra() : daSopra(), paragrafo: !seguito };
  });
  chiudi();
  return out;
}

/**
 * Le parole «senza limite» di un testo intero, frase per frase col livello del contesto (`frasiColLivello`), più le
 * tabelle del listino (`senzaLimiteNelleTabelle`): [{ riga, frase, parola, parte, livello }]. È la regola comune
 * della proposta, del calendario social e del foglio della visita (collaudo del 06/12/2026).
 */
export function senzaLimiteNelTesto(testo, predefinito = null) {
  const fuori = [];
  for (const { riga, frase, contesto, cella } of frasiColLivello(testo, predefinito)) {
    // Le celle sotto la colonna di un livello, o in una riga che lo nomina nella prima cella, le giudica
    // `senzaLimiteNelleTabelle`: una barriera sola, così ognuna ha la sua prova.
    if (cella === 'colonna' || cella === 'riga') continue;
    for (const x of senzaLimiteNelListino(frase, contesto)) fuori.push({ ...x, riga, frase });
  }
  for (const x of senzaLimiteNelleTabelle(testo)) fuori.push({ riga: x.riga, frase: x.testo, parola: x.parola, parte: x.cella, livello: x.livello });
  return fuori.sort((a, b) => a.riga - b.riga);
}

// ———————————————————————————————————————————————— i numeri dei limiti

// Quante volte un periodo sta in un mese, contando dalla parte che non fa mai superare il tetto: quello che una frase
// promette al giorno o a settimana si moltiplica per il mese più lungo (31 giorni, cioè 31/7 settimane); il tetto al
// giorno o a settimana della tabella per il mese più corto (28 giorni, 4 settimane). Collaudo del 06/12/2026, G6:
// «20 video al giorno» o «50 video a settimana» si confrontavano coi 100 video al mese come se fossero al mese.
const NEL_MESE_AL_PIU = { giorno: 31, settimana: 31 / 7, mese: 1 };
const NEL_MESE_ALMENO = { giorno: 28, settimana: 4, mese: 1 };
const PERIODO_DETTO = /^((?:\s+(?!(?:e|ed|o|oppure|ma|con|più|fino|poi|anche|circa)\s)[a-zàèéìòù'’]+){0,3}?)\s+(al giorno|ogni giorno|per giorno|a giorno|giornalier\w*|quotidian\w*|a settimana|alla settimana|ogni settimana|per settimana|settimanal\w*|al mese|ogni mese|per mese|a mese|mensil\w*)(?![a-zàèéìòù])/i;
const periodoDi = (s) => (/giorn|quotidian/i.test(s) ? 'giorno' : /settiman/i.test(s) ? 'settimana' : 'mese');
const PER = { giorno: 'al giorno', settimana: 'a settimana', mese: 'al mese' };
const NUMERO = String.raw`(\d+|un|una|uno|due|tre|quattro|cinque|sei|sette|otto|nove|dieci)`;
// Le quantità che una frase può promettere, ognuna col suo limite. `salta` è un pezzo che sta fra la quantità e il suo
// periodo («30 foto e 10 video al mese»: il mese vale anche per le foto).
const QUANTITA = [
  { re: new RegExp(String.raw`\b${NUMERO}\s+(?:contenut[oi]|post)\b`, 'gi'), campo: 'contenuti' },
  { re: new RegExp(String.raw`\b${NUMERO}\s+video\b`, 'gi'), campo: 'video' },
  { re: new RegExp(String.raw`\b${NUMERO}\s+foto\b`, 'gi'), campo: 'foto', salta: /^\s+e\s+\S+\s+video\b/i },
  { re: new RegExp(String.raw`\b${NUMERO}\s+stori[ae]\b`, 'gi'), campo: 'storie' },
  { re: new RegExp(String.raw`\b${NUMERO}\s+visit[ae]\b|\b(?:passa|passiamo)\s+${NUMERO}\s+volt[ae]\b|\b(?:sdg|noi)\s+(?:viene|veniamo|torna|torniamo)\s+${NUMERO}\s+volt[ae]\b`, 'gi'), campo: 'visite' },
  { re: new RegExp(String.raw`\brisp\w*\s+a\s+${NUMERO}\s+recension[ei]\b`, 'gi'), campo: 'recensioni' },
  { re: new RegExp(String.raw`\b${NUMERO}\s+aggiornament[oi]\b`, 'gi'), campo: 'aggiornamenti' },
  { re: new RegExp(String.raw`\b${NUMERO}\s+pagin[ae]\b`, 'gi'), campo: 'pagine', fisso: true },
  { re: new RegExp(String.raw`\b${NUMERO}\s+modific(?:a|he)\b`, 'gi'), campo: 'modifiche' },
  { re: new RegExp(String.raw`\b${NUMERO}\s+concorrent[ei]\b`, 'gi'), campo: 'concorrenti', fisso: true },
  { re: new RegExp(String.raw`\b${NUMERO}\s+domand[ae]\b`, 'gi'), campo: 'domande' },
  { re: new RegExp(String.raw`\b${NUMERO}\s+rapport[oi]\b`, 'gi'), campo: 'rapporti' },
];
// «L'analisi arriva ogni giorno»: un rapporto per quel periodo, anche senza il numero.
const ANALISI_OGNI = /\b(?:analisi|rapport[oi]|resocont[oi])\b((?:(?!\b(?:stori|post|contenut|foto|video|visit|recension|aggiornament|modific|pagin)\w*)[^.;\d]){0,40}?)\b(ogni giorno|al giorno|quotidian\w*|giornalier\w*|ogni settimana|a settimana|alla settimana|settimanal\w*)(?![a-zàèéìòù])/gi;
const NOMI = {
  contenuti: ['contenuto', 'contenuti'], video: ['video', 'video'], foto: ['foto', 'foto'], storie: ['storia', 'storie'],
  visite: ['visita di SDG', 'visite di SDG'], recensioni: ['risposta a una recensione', 'risposte a recensioni'],
  aggiornamenti: ['aggiornamento della scheda Google', 'aggiornamenti della scheda Google'], pagine: ['pagina del sito', 'pagine del sito'],
  modifiche: ['modifica del sito', 'modifiche del sito'], concorrenti: ['concorrente nell’analisi', 'concorrenti nell’analisi'],
  domande: ['domanda all’analisi', 'domande all’analisi'], rapporti: ['rapporto dell’analisi', 'rapporti dell’analisi'],
};
const nomeDi = (campo, n) => NOMI[campo][n === 1 ? 0 : 1];
// I canali dei contenuti: quelli della tabella, più quelli che nessun livello ha. WhatsApp e Telegram no: sono dove
// arriva l'anteprima da approvare («li fa approvare al titolare su Telegram», analisi di SDG), non canali dei contenuti.
const CANALI_NOTI = ['Instagram', 'Facebook', 'TikTok', 'Google', 'YouTube', 'LinkedIn', 'Pinterest', 'Threads', 'Twitter', 'Snapchat'];
const CANALE = CANALI_NOTI.join('|');
// «I contenuti … su TikTok e Google»: il contenuto e il «su» nella stessa frase, senza un altro servizio in mezzo
// («15 contenuti e risposte a 10 recensioni su Google» parla delle recensioni).
const SU_CANALI = new RegExp(String.raw`\b(?:contenut\w*|post|reel|carosell\w*|video|stori[ae])\b((?:(?!\b(?:recension|scheda|sito|siti|pagin|analisi|rapport|concorrent|domand|modific|aggiornament|approv)\w*)[^.;]){0,60}?)\bsu\s+((?:${CANALE})(?:(?:\s*,\s*|\s+(?:e|o|oppure)\s+)(?:anche\s+)?(?:${CANALE}))*)\b`, 'gi');
const elencoDetto = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} e ${xs.at(-1)}`);

/** Il limite a cui si confronta una quantità detta in un periodo: { limite, ogni } (ogni null: non ha periodo). */
function limitePer(campo, periodo, L) {
  if (campo === 'contenuti') return periodo === 'settimana' ? { limite: L.settimana, ogni: 'settimana' } : { limite: L.contenuti, ogni: 'mese' };
  if (campo === 'storie') return periodo === 'giorno' ? { limite: L.storieGiorno, ogni: 'giorno' } : { limite: L.storieMese, ogni: 'mese' };
  if (campo === 'rapporti') return { limite: L.rapporti, ogni: L.rapportiOgni };
  if (campo === 'pagine' || campo === 'concorrenti') return { limite: L[campo], ogni: null };
  return { limite: L[campo], ogni: 'mese' };
}

/**
 * Una quantità che il livello non dà. Col tetto (l'abbonamento, e tutti e due i livelli nel foglio della visita e nel
 * calendario) passa ogni numero fino al limite; senza (la versione gratis nella proposta) solo il numero esatto della
 * tabella, nel suo periodo. Detta in un altro periodo, si porta al mese col conto che non supera mai il tetto.
 */
function oltre(n, periodo, limite, ogni, tetto) {
  if (n == null || limite == null) return true;
  if (!ogni || periodo === ogni) return (tetto ? n > limite : n !== limite);
  if (!tetto) return true;
  return n * NEL_MESE_AL_PIU[periodo] > limite * NEL_MESE_ALMENO[ogni];
}

/**
 * Le quantità di una frase che un livello non dà (tabella del 06/12/2026, pricing.abbonamento): [{ detto, campo,
 * perche }]. `L` sono i limiti del livello letti dal registro (`listinoDalRegistro(...).limiti[livello]`). `tetto`:
 * il numero detto può essere più piccolo del limite (vero per l'abbonamento; la versione gratis nella proposta
 * promette i numeri esatti). Anche i canali: un contenuto «su TikTok» che il livello non pubblica lì. Prima stava
 * solo nella proposta (cervello/scheda-cliente.mjs): dal collaudo del 06/12/2026 (G5) la usano anche il foglio della
 * visita e il calendario social.
 */
export function numeriOltreIlLimite(frase, L, { tetto = true } = {}) {
  if (!L) return [];
  // «i primi 3 contenuti» conta quelli della prima settimana, non promette 3 contenuti al mese: non si confronta.
  const t = String(frase ?? '').replace(/\b(?:prim|ultim)[ieao]\s+\d+\s+(?:contenuti|post|video|foto|stori[ae])\b/gi, (x) => ' '.repeat(x.length));
  const fino = tetto ? 'fino a ' : '';
  const fuori = [];
  const perche = (campo, limite, ogni) => {
    if (campo === 'contenuti') return `che ne dà ${fino}${L.contenuti} al mese, ${tetto ? 'fino a' : 'circa'} ${L.settimana} a settimana`;
    if (campo === 'storie') return `che dà ${L.storieGiorno === 1 ? 'una storia' : `${fino}${L.storieGiorno} storie`} al giorno, ${fino}${L.storieMese} al mese`;
    return `che dà ${fino}${limite ?? 'niente'} ${nomeDi(campo, limite)}${ogni ? ` ${PER[ogni]}` : ''}`;
  };
  const giudica = (campo, n, periodo, detto, da, a) => {
    if (['concorrente', 'incasso'].includes(padroneDi(t, da, a))) return;
    const { limite, ogni } = limitePer(campo, periodo, L);
    if (oltre(n, periodo, limite, ogni, tetto)) fuori.push({ detto, campo, perche: perche(campo, limite, ogni) });
  };
  for (const { re, campo, salta, fisso } of QUANTITA) {
    for (const m of t.matchAll(re)) {
      const parola = m.slice(1).find((x) => x != null);
      let fine = m.index + m[0].length;
      const s = salta ? t.slice(fine).match(salta) : null;
      const p = fisso ? null : t.slice(fine + (s ? s[0].length : 0)).match(PERIODO_DETTO);
      // «un video per ogni torta», «le tre domande difficili» non sono una quantità del listino: un numero scritto in
      // lettere conta solo col periodo detto («una storia al giorno», «quattro visite al mese»).
      if (!/^\d/.test(parola) && !p) continue;
      const periodo = p ? periodoDi(p[2]) : 'mese';
      if (p && periodo !== 'mese' && !s) fine += p[0].length;
      giudica(campo, numeroDi(parola), periodo, t.slice(m.index, fine).trim(), m.index, m.index + m[0].length);
    }
  }
  for (const m of t.matchAll(ANALISI_OGNI)) giudica('rapporti', 1, periodoDi(m[2]), m[0].trim(), m.index, m.index + m[0].length);
  if (L.canali) {
    for (const m of t.matchAll(SU_CANALI)) {
      const detti = m[2].split(/\s*,\s*|\s+(?:e|o|oppure)\s+/i).map((c) => c.replace(/^anche\s+/i, '').trim());
      const fuoriCanali = detti.filter((c) => !L.canali.some((k) => k.toLowerCase() === c.toLowerCase()));
      if (fuoriCanali.length) fuori.push({ detto: m[0].trim(), campo: 'canali', perche: `che pubblica i contenuti solo su ${elencoDetto(L.canali)}` });
    }
  }
  return fuori;
}

/**
 * Le quantità di una frase fuori dal limite del livello di cui parla: [{ detto, campo, perche, livello }]. Si guarda
 * una frase che parla del listino (o, con `predefinito`, una che chi chiama sa già essere sul listino); se nomina un
 * livello solo, la frase intera con quello; se li nomina tutti e due, parte per parte. `listino` è
 * `listinoDalRegistro(...)`: i numeri vengono dal registro, mai scritti a mano. Col tetto per tutti e due i livelli:
 * è la regola del foglio della visita e del calendario.
 */
export function numeriFuoriListino(frase, listino, predefinito = null) {
  const t = String(frase ?? '');
  if (!predefinito && !PARLA_DEL_LISTINO.test(t)) return [];
  const parti = partiConLivello(t, predefinito);
  const nominati = new Set(parti.map((p) => p.nominato).filter(Boolean));
  const pezzi = nominati.size <= 1 ? [{ testo: t, livello: [...nominati][0] ?? predefinito }] : parti;
  const fuori = [];
  for (const { testo, livello } of pezzi) {
    for (const x of numeriOltreIlLimite(testo, listino?.limiti?.[livello])) fuori.push({ ...x, livello });
  }
  return fuori;
}

/** Le quantità fuori limite di un testo intero, frase per frase col livello del contesto: [{ riga, frase, detto, … }]. */
export function numeriNelTesto(testo, listino, predefinito = null) {
  const fuori = [];
  for (const { riga, frase, contesto } of frasiColLivello(testo, predefinito)) {
    for (const x of numeriFuoriListino(frase, listino, contesto)) fuori.push({ ...x, riga, frase });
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
