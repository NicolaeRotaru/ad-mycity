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
/** Un incasso del negozio non è un prezzo nostro: «45 euro al giorno di incasso in più». */
export const INCASSO = /(incass\w*|guadagn\w*|ricav\w*|fattur\w*|di vendite)/i;

const NUM = String.raw`\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?`;
const IMPORTO = new RegExp(String.raw`(?<![\d.,])(?:€\s?(${NUM})|(${NUM})\s?(?:€|euro\b))`, 'gi');
const PERIODO = /^\s*(?:al giorno|\/\s*giorno|a giornata|a settimana|alla settimana|\/\s*settimana|all['’]anno|l['’]anno|\/\s*anno|annu\w*)/i;
// Un importo è del listino se la frase parla di abbonamento, canone, fasce, listino o mesi.
const CONTESTO = /\babbonament\w*|\bcanon[ei]\b|\bfasc(?:ia|e)\b|\blistino\b|\bmes[ei]\b|\bmensil\w*/i;
// «il primo mese 50», anche senza il simbolo dell'euro; «primo mese, 30 giorni» e «primo mese al 50%» no.
const PRIMO_MESE_NUMERO = /\bprimo mese\b[^\d,;.|]{0,20}?(\d{1,4})(?![\d.,]*\s*(?:giorni|%))/gi;

/**
 * Gli importi di una frase (o di una riga di tabella) che il listino non ha. Regola: un importo in euro legato
 * ad abbonamento, canone, mese, fascia o listino vale solo se è 0 o il canone; il primo mese solo 0 («gratis»);
 * un prezzo al giorno, alla settimana o all'anno non vale mai, se non è 0. Una frase che nomina un concorrente o
 * un incasso del negozio non si giudica. Torna `[{ importo, perche }]`.
 */
export function importiFuoriListino(frase, canone) {
  const t = String(frase ?? '');
  if (CONCORRENTI.test(t) || INCASSO.test(t)) return [];
  const ammessi = new Set([0, canone].filter((x) => x != null));
  const listino = `i soli importi del listino sono 0 (la versione gratis) e ${canone ?? '?'} euro al mese (l’abbonamento)`;
  const primoMese = 'il primo mese dell’abbonamento è gratis: nessun importo';
  // In una riga di tabella la prima cella dice di che si parla: «| Primo mese | 0 € | 50 € |».
  const primaCella = t.trim().startsWith('|') ? t.split('|').map((x) => x.trim()).filter(Boolean)[0] ?? '' : '';
  const soloZero = /primo mese|al giorno/i.test(primaCella);
  const fuori = [];
  for (const m of t.matchAll(IMPORTO)) {
    const n = Number((m[1] ?? m[2]).replace(/\./g, '').replace(',', '.'));
    const prima = t.slice(0, m.index);
    const dopo = t.slice(m.index + m[0].length);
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
    if ((CONTESTO.test(t) || FASCIA_VECCHIA.test(t)) && !ammessi.has(n)) fuori.push({ importo: m[0].trim(), perche: listino });
  }
  for (const m of t.matchAll(PRIMO_MESE_NUMERO)) {
    if (Number(m[1]) !== 0 && !fuori.some((x) => x.perche === primoMese)) fuori.push({ importo: m[0].trim(), perche: primoMese });
  }
  return fuori;
}
