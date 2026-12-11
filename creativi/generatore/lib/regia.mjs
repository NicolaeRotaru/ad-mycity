// La regia dei video AI: un piano pensato come un film, controllato prima di spendere.
// Nicola, 11/12/2026: «insegna al reparto video AI… questa nuova funzione in cui il senior che si occupa della
// creazione dei video AI sappia generare questi generi di video». Il metodo sta nella skill `regia-ai`
// (.claude/skills/regia-ai/SKILL.md); qui c'è la parte che si può misurare.
//
// Cosa NON fa: non dice se un'idea spiazza. Quello lo giudicano il direttore creativo e Nicola.
// Misura la forma della regia: lo stile uguale in ogni scena, la svolta tardi, gli orari che scendono,
// le camere che cambiano, i gruppi di persone che il modello non sa fare, i concetti chiesti in una foto sola.

/** Le macchine del racconto (skill regia-ai, «Il menu dei meccanismi»). */
export const MECCANISMI = {
  'al-contrario': 'ogni scena è il momento prima della precedente: gli orari scendono, il finale spiega l\'inizio',
  'conto-alla-rovescia': 'un numero che scende verso un evento: la tensione sale, a zero arriva il gesto',
  'dettaglio-che-cambia': 'la stessa inquadratura che torna, ogni volta con una cosa diversa',
  'punto-di-vista': 'si crede di guardare da un punto, l\'ultima scena rivela chi guarda',
  'mistero-che-si-chiude': 'le tracce di qualcuno che non si vede mai, la risposta all\'ultima scena',
  anello: 'l\'ultima inquadratura è la prima: il video ricomincia da solo',
  'rima-visiva': 'forme che si richiamano da una scena all\'altra: il taglio scivola',
};

// Lezione del 7/12 (spot del Tropico): con quattro amici in scena il modello gira le teste e fonde le dita, in tutte
// e tre le varianti. «Di spalle» scritto nel prompt non basta: la composizione deve rendere impossibile il volto.
// Collaudo dell'11/12 (G1): una lista di parole sbagliava 27 frasi su 28. Qui si CONTANO le persone:
// rosso per un plurale di persona, per un numero davanti a una persona, per due persone diverse nominate.
// Le parole collettive ambigue («a couple of croissants», «il forno di famiglia») sono solo un avviso.
// Le persone nel prompt (collaudo dell'11/12, due giri rossi). Una lista di parole non riconosce le persone: ripara
// le frasi provate e lascia fuori le prossime. Per questo il rosso sta solo dove il filtro è preciso: un plurale di
// persona («bakers», «donne») o un numero scritto in lettere davanti a una persona («two bakers», «due donne»).
// Tutto il resto è un avviso. Il filtro è una rete, non una garanzia: il controllo vero resta l'occhio sui fotogrammi.
const PERSONA_UNA = [
  'man', 'woman', 'person', 'boy', 'girl', 'guy', 'lady', 'gentleman', 'baker', 'apprentice', 'chef', 'cook', 'waiter',
  'waitress', 'shopper', 'tourist', 'worker', 'owner', 'shopkeeper', 'vendor', 'butcher', 'barista', 'florist', 'barber',
  'pharmacist', 'hairdresser', 'client', 'customer', 'passer-by', 'passerby', 'pedestrian', 'cyclist', 'teenager', 'friend',
  'mother', 'father', 'daughter', 'son', 'grandmother', 'grandfather', 'grandma', 'grandpa', 'wife', 'husband', 'bride',
  'groom', 'student', 'child', 'kid', 'baby', 'someone', 'somebody',
  'uomo', 'donna', 'persona', 'ragazzo', 'ragazza', 'signora', 'signore', 'fornaio', 'fornaia', 'apprendista', 'cuoco', 'cuoca',
  'cameriere', 'cameriera', 'commesso', 'commessa', 'cliente', 'turista', 'passante', 'negoziante', 'titolare', 'macellaio',
  'barbiere', 'farmacista', 'nonna', 'nonno', 'nipote', 'madre', 'padre', 'figlia', 'figlio', 'mamma', 'papà', 'amico',
  'amica', 'bambino', 'bambina', 'bimbo', 'bimba', 'sposa', 'sposo', 'collega', 'qualcuno', 'qualcuna',
];
// Solo plurali che non sono anche un verbo: «cooks» è fuori, perché «the bread cooks slowly».
const PERSONE_TANTE = [
  'men', 'women', 'people', 'persons', 'boys', 'girls', 'guys', 'ladies', 'gentlemen', 'bakers', 'apprentices', 'chefs',
  'waiters', 'waitresses', 'shoppers', 'tourists', 'workers', 'owners', 'shopkeepers', 'vendors', 'butchers', 'baristas',
  'florists', 'barbers', 'hairdressers', 'clients', 'passers-by', 'passersby', 'pedestrians', 'cyclists', 'teenagers',
  'friends', 'mothers', 'fathers', 'daughters', 'sons', 'students', 'crowd', 'crowds', 'folks', 'diners', 'guests',
  'audience', 'visitors', 'locals', 'neighbours', 'neighbors', 'residents', 'musicians', 'dancers', 'singers',
  'colleagues', 'parents', 'grandparents', 'newlyweds',
  'uomini', 'donne', 'persone', 'ragazzi', 'ragazze', 'signori', 'fornai', 'fornaie', 'cuochi', 'cuoche', 'camerieri',
  'commessi', 'commesse', 'clienti', 'turisti', 'passanti', 'negozianti', 'nonni', 'amici', 'amiche', 'gente', 'folla',
  'musicisti', 'colleghi', 'colleghe', 'genitori', 'sposi', 'ospiti', 'avventori', 'visitatori', 'studenti', 'bimbi',
];
// Parole che possono essere persone o no: decide la parola dopo, e la decide l'occhio.
const AMBIGUE = ['children', 'kids', 'customers', 'family', 'families', 'couple', 'couples', 'group', 'team', 'staff',
  'bambini', 'famiglia', 'famiglie', 'coppia', 'gruppo', 'squadra', 'personale'];
// Parole che dicono che in scena c'è qualcun altro, anche se è nominata una persona sola.
const ALTRI = String.raw`(?:together|insieme|each other|a vicenda|crowded|busy with people|affollat\p{L}*|hands?\s+(?:a|an|the|over)\b|gives?\s|passes\s|serv(?:es|ing)|shav(?:es|ing)|greet(?:s|ing)|hug(?:s|ging)|kiss(?:es|ing)|chat(?:s|ting)|talk(?:s|ing)\s+(?:to|with)|porge|porgono|serve\s|saluta|abbraccia|chiacchiera|parla con|rade\s|brinda\p{L}*|toast(?:s|ing))`;
// Il numero in lettere: rosso. «sei» conta solo se lo segue subito un plurale di persona («sei il primo cliente» è il verbo).
const NUMERO_LETTERE = String.raw`(?:two|three|four|five|six|seven|eight|nine|ten|twelve|both|several|a dozen|dozens of|hundreds of|due|tre|quattro|cinque|sette|otto|nove|dieci|dodici|entrambi|entrambe|decine di)`;
// Le cifre: solo avviso, e non quando sono un orario o un anno («at 4 am», «alle 4», «in 1952»).
const CIFRA = String.raw`(?<![\p{L}\d:.,])(?<!\b(?:at|alle|ore|in|nel|dal|dalle|since|from|by|per|of)\s)\d{1,3}(?![\d:.,]|\s*(?:am|pm|a\.m\.|p\.m\.|h)\b)`;
const intera = (lista) => String.raw`(?<![\p{L}'’-])(?:${lista.join('|')})(?![\p{L}'’-])`;
const PERSONA = intera([...PERSONA_UNA, ...PERSONE_TANTE, ...AMBIGUE]);
const RE_UNA = new RegExp(intera(PERSONA_UNA), 'giu');
const RE_TANTE = new RegExp(intera(PERSONE_TANTE), 'iu');
const RE_AMBIGUA = new RegExp(intera(AMBIGUE), 'giu');
// «a couple of croissants», «una coppia di cornetti», «a group of loaves»: dopo «of/di» viene una cosa, non persone.
const RE_DI_COSA = new RegExp(String.raw`^\s+(?:of|di)\s+(?![\p{L}-]*\s*${PERSONA})`, 'iu');
const QUANTITA_DI = new Set(['couple', 'couples', 'coppia', 'group', 'gruppo']);
function ambiguaVera(t) {
  for (const m of t.matchAll(RE_AMBIGUA)) {
    if (QUANTITA_DI.has(m[0].toLowerCase()) && RE_DI_COSA.test(t.slice(m.index + m[0].length))) continue;
    return m;
  }
  return null;
}
const RE_NUMERO_PERSONA = new RegExp(String.raw`(?<![\p{L}])(?:${NUMERO_LETTERE}\s+(?:[\p{L}-]+\s+)?${PERSONA}|sei\s+${intera(PERSONE_TANTE)})`, 'iu');
const RE_CIFRA_PERSONA = new RegExp(String.raw`${CIFRA}\s+(?:[\p{L}-]+\s+)?${PERSONA}`, 'iu');
const RE_ALTRI = new RegExp(String.raw`(?<![\p{L}])${ALTRI}`, 'iu');
const RE_AFFOLLATO = /\b(?:crowded|busy with people)\b|affollat\p{L}*/iu;

/**
 * Quante persone nomina un testo: { troppe, ambigua }.
 * troppe = il pezzo che dice con certezza più persone (rosso); ambigua = il pezzo che le fa sospettare (avviso).
 */
export function contaPersone(testo) {
  const t = String(testo || '');
  const certo = t.match(RE_NUMERO_PERSONA) || t.match(RE_TANTE);
  if (certo) return { troppe: certo[0], ambigua: null };
  const diverse = [...new Set([...t.matchAll(RE_UNA)].map((m) => m[0].toLowerCase()))];
  if (diverse.length >= 2) return { troppe: null, ambigua: diverse.join(' e ') };
  const sospetto = t.match(RE_CIFRA_PERSONA) || ambiguaVera(t) || t.match(RE_AFFOLLATO)
    || (diverse.length === 1 ? t.match(RE_ALTRI) : null);
  return { troppe: null, ambigua: sospetto ? sospetto[0] : null };
}

// Lezione dell'11/12 (prova corta di «prima»): chiesto «a miniature dollhouse», il modello ha disegnato la stanza vera.
// Una svolta concettuale non sta dentro una foto sola: la fanno il montaggio, la scritta e il suono.
const RE_CONCETTO = /\b(?:miniature|dollhouse|diorama|tiny model|scale model|toy version|turns? out|reveals? that|transforms? into|turns? into|becomes?|morphs?|modellino|plastico|si trasforma|diventa)\b/i;

const ORARIO = /^(\d{1,2}):(\d{2})$/;

function numero(x) { return typeof x === 'number' && Number.isFinite(x); }
function normalizza(t) { return String(t).toLowerCase().replace(/[\s,.;]+/g, ' ').trim(); }
function parole(t) { return String(t).trim().split(/\s+/).filter(Boolean); }

/** Il valore di una scritta a orologio o a numero («03:17» → 197, «12» → 12); null se non è un numero. */
export function valoreScritta(s) {
  if (typeof s !== 'string') return null;
  const t = s.trim();
  const m = t.match(ORARIO);
  if (m) return Number(m[2]) < 60 ? Number(m[1]) * 60 + Number(m[2]) : null; // «03:99» non è un orario (collaudo 11/12, m3)
  if (/^\d+$/.test(t)) return Number(t);
  return null;
}

/** I tagli del piano: dove comincia e finisce ogni scena, in secondi. */
export function tagli(p) {
  const scene = Array.isArray(p?.scene) ? p.scene.filter((s) => s && typeof s === 'object' && !Array.isArray(s)) : [];
  let t = 0;
  const righe = scene.map((s) => {
    const d = numero(s?.secondi) && s.secondi > 0 ? s.secondi : 0;
    const r = { id: s?.id, inizio: +t.toFixed(3), fine: +(t + d).toFixed(3) };
    t += d;
    return r;
  });
  return { scene: righe, tagli: righe.slice(0, -1).map((r) => r.fine), totale: +t.toFixed(3) };
}

/** Controlla la regia di un piano. Ritorna { errori, avvisi }: con un errore il filmato non è pronto per la scheda. */
export function controllaRegia(p) {
  const errori = [], avvisi = [];
  if (!p || typeof p !== 'object' || Array.isArray(p)) return { errori: ['il piano non è un oggetto'], avvisi };
  const scene = Array.isArray(p.scene) ? p.scene.filter((s) => s && typeof s === 'object') : [];
  if (!scene.length) return { errori: ['scene: nessuna scena'], avvisi };
  const r = p.regia;
  if (!r || typeof r !== 'object' || Array.isArray(r)) {
    errori.push('regia: manca, o non è un blocco { … }. Un filmato senza regia è un reel: scrivi meccanismo, logline, stile, svolta e rima (skill regia-ai, «Dal brief al piano»)');
    return { errori, avvisi };
  }
  const ids = scene.map((s) => s.id);
  const { scene: tempi, totale } = tagli({ scene });

  // il meccanismo
  if (!Object.hasOwn(MECCANISMI, r.meccanismo)) errori.push(`regia.meccanismo: «${r.meccanismo}» non è nel menu (${Object.keys(MECCANISMI).join(', ')})`);

  // la logline: una frase, un'idea
  if (typeof r.logline !== 'string' || !r.logline.trim()) errori.push('regia.logline: manca. Una frase: cosa crede chi guarda all\'inizio e cosa scopre alla fine');
  else {
    const n = parole(r.logline).length;
    if (n < 8) errori.push(`regia.logline: ${n} parole sono poche per dire cosa crede chi guarda e cosa scopre (almeno 8)`);
    if (n > 30) errori.push(`regia.logline: ${n} parole sono troppe. Una frase, un'idea, al massimo 30 parole`);
  }

  // la bibbia del look: lo stesso stile, parola per parola, in ogni immagine chiave generata
  const generate = scene.filter((s) => s.tipo === 'genera');
  if (typeof r.stile !== 'string' || parole(r.stile).length < 6) {
    errori.push('regia.stile: serve la bibbia del look, almeno 6 parole (luogo e ora, due colori, una luce sola, la materia, la grana)');
  } else {
    const stile = normalizza(r.stile);
    const senza = generate.filter((s) => typeof s.immagine_prompt === 'string' && !normalizza(s.immagine_prompt).includes(stile)).map((s) => s.id);
    if (senza.length) errori.push(`regia.stile: lo stile non è identico nell'immagine chiave di ${senza.join(', ')}. Senza la stessa frase ogni scena esce da un film diverso`);
    if (!generate.some((s) => typeof s.immagine_prompt === 'string')) avvisi.push('stile: nessuna immagine chiave da generare, quindi lo stile non è stato controllato su niente. Con le foto vere conta il colore comune al montaggio');
    const foto = generate.filter((s) => s.immagine && !s.immagine_prompt).map((s) => s.id);
    if (foto.length) avvisi.push(`stile: ${foto.join(', ')} partono da una foto vera, che ha il suo look. Al montaggio stesso colore e stessa grana su tutte le clip`);
  }

  // la svolta: esiste, non è la prima scena, arriva tardi
  const iSvolta = ids.indexOf(r.svolta);
  if (iSvolta < 0) errori.push(`regia.svolta: «${r.svolta}» non è l'id di una scena. La svolta è la scena dove chi guarda capisce`);
  else if (iSvolta === 0) errori.push('regia.svolta: la svolta è la prima scena. Chi guarda capisce subito e non ha motivo di restare');
  else if (totale > 0 && tempi[iSvolta].inizio < 0.55 * totale - 1e-6) { // il 55% esatto è verde (collaudo 11/12, m1)
    errori.push(`regia.svolta: «${r.svolta}» comincia a ${tempi[iSvolta].inizio.toFixed(1)} s su ${totale.toFixed(1)}. Prima del 55% chi guarda ha già capito: spostala verso la fine`);
  }
  if (iSvolta > 0) {
    const s = scene[iSvolta];
    const testo = [s.immagine_prompt, s.prompt].filter((x) => typeof x === 'string').join(' ');
    if (RE_CONCETTO.test(testo)) avvisi.push(`svolta: «${testo.match(RE_CONCETTO)[0]}» chiede un concetto a una foto sola. L'11/12 il modellino è uscito come stanza vera: la svolta la fanno il montaggio, la scritta e il suono`);
  }

  // la rima: il finale torna all'inizio
  if (r.rima !== undefined) {
    if (!ids.includes(r.rima)) errori.push(`regia.rima: «${r.rima}» non è l'id di una scena`);
    else if (r.meccanismo === 'anello' && r.rima !== ids[0]) errori.push('regia.rima: nell\'anello il finale torna alla prima scena. Metti come rima l\'id della prima');
    else if (r.rima !== ids[0]) avvisi.push(`rima: il finale richiama «${r.rima}», non la prima scena. Un finale che torna all'inizio fa rivedere il video`);
  } else if (r.meccanismo === 'anello') errori.push('regia.rima: nell\'anello serve la rima, l\'id della prima scena');
  else avvisi.push('rima: manca. Un finale che torna all\'inizio fa rivedere il video');

  // gli orari che scendono, quando il racconto va all'indietro o conta alla rovescia
  if (r.meccanismo === 'al-contrario' || r.meccanismo === 'conto-alla-rovescia') {
    const valori = scene.map((s) => valoreScritta(s.scritta));
    const mancano = scene.filter((s, i) => valori[i] === null).map((s) => s.id);
    if (mancano.length) errori.push(`scritte: nel racconto «${r.meccanismo}» ogni scena porta un orario o un numero («03:17», «5»). Manca o non si legge in ${mancano.join(', ')}`);
    else {
      // al contrario si può passare la mezzanotte: da «00:10» a «23:50» il tempo scende di 20 minuti (collaudo 11/12, m2)
      const mezzanotte = (i) => r.meccanismo === 'al-contrario' && ORARIO.test(String(scene[i].scritta).trim()) && ORARIO.test(String(scene[i - 1].scritta).trim()) && valori[i] - valori[i - 1] >= 720;
      const sale = valori.findIndex((v, i) => i > 0 && v >= valori[i - 1] && !mezzanotte(i));
      if (sale > 0) errori.push(`scritte: «${scene[sale].scritta}» in ${scene[sale].id} non scende dopo «${scene[sale - 1].scritta}». Il tempo deve andare in una direzione sola`);
      if (r.meccanismo === 'conto-alla-rovescia' && valori[valori.length - 1] !== 0) avvisi.push('scritte: il conto alla rovescia non arriva a zero. Lo zero è il momento del gesto');
    }
  } else if (!scene.some((s) => typeof s.scritta === 'string' && s.scritta.trim())) {
    avvisi.push('scritte: nessuna. Un dispositivo a schermo (un orario, un contatore, una parola) tiene chi guarda in muto');
  }

  // le camere: lo stesso movimento per tutto il film non fa leggere i tagli
  const camere = generate.map((s) => s.camera).filter(Boolean);
  if (generate.length >= 3 && new Set(camere).size < 2) errori.push(`camere: tutte le scene generate usano «${camere[0]}». Alterna almeno due movimenti, o i tagli non si leggono`);
  for (let i = 2; i < scene.length; i++) {
    const tre = scene.slice(i - 2, i + 1);
    if (tre.every((s) => s.tipo === 'genera' && s.camera && s.camera === tre[0].camera)) {
      avvisi.push(`camere: ${tre.map((s) => s.id).join(', ')} hanno di fila la stessa camera «${tre[0].camera}». Cambiane una`);
      break;
    }
  }

  // le persone: un gruppo in scena il modello non lo sa fare
  for (const s of generate) {
    const testo = [s.immagine_prompt, s.prompt].filter((x) => typeof x === 'string').join(' ');
    const { troppe, ambigua } = contaPersone(testo);
    if (troppe) errori.push(`scena ${s.id}: «${troppe}» mette più persone in scena. Il 7/12 il modello ha girato le teste e fuso le dita: racconta con gli oggetti, o una persona sola, di spalle e lontana`);
    else if (ambigua) avvisi.push(`scena ${s.id}: «${ambigua}» può voler dire più persone. Se sono persone, il modello non le sa fare: riscrivi la scena con gli oggetti. Il filtro è una rete: guarda comunque i fotogrammi`);
  }

  // il suono: la colonna si scrive sui tagli
  if (!p.musica && !p.voce) errori.push('colonna: manca la musica. Un filmato si regge sul suono: scrivila sui tagli con suono/colonna-regia.py');
  return { errori, avvisi };
}
