// Il piano di un reel: le scene in ordine, coi secondi, il tipo e il prompt. È il contratto fra chi decide la forma
// (il senior regista-virale, o Nicola) e il generatore. Qui si controlla e si completa, prima di spendere un centesimo.
// Le regole vengono dalle lezioni pagate il 3-4/12/2026 (skill video-virali, sezioni 4, 7 e 7-bis) e dal collaudo del 4/12.
import { isAbsolute, extname } from 'node:path';
import { aCapo } from './scritte.mjs';

// I movimenti di camera ammessi: uno per scena, scelto da menu, mai descritto a parole libere.
export const CAMERA = {
  ferma: 'static locked-off shot, fixed camera on a tripod, the background stays perfectly still',
  'avanti-lento': 'slow gentle push-in, the camera moves slowly forward, the background stays stable',
  'indietro-lento': 'slow gentle pull-back, the camera moves slowly backward, the background stays stable',
  'panoramica-sinistra': 'slow smooth pan to the left, steady horizon',
  'panoramica-destra': 'slow smooth pan to the right, steady horizon',
  'dall-alto': 'static top-down overhead shot, fixed camera on a tripod',
};

// Quello che non deve mai comparire, detto UNA volta qui: nel negativo, non nel positivo.
export const NEGATIVO_BASE = 'text, letters, numbers, watermark, subtitles, logo, signage, writing, extra fingers, deformed hands, morphing objects, objects appearing from nowhere, duplicated objects, warped background';
export const NEGATIVO_PERSONE = 'people, person, face, faces, portrait, crowd';

const TIPI = new Set(['genera', 'vero']);
// Le espressioni restano euristiche: fermano i casi comuni, non tutti (collaudo del 4/12, G12).
// Collaudo del 4/12/2026, N8: prima le espressioni fermavano «non-stick», «zero waste», «brandy», «10 mm di spessore»,
// «the loaf faces the window», «pane senza glutine» e lasciavano passare «neither… nor», «chalkboard», «price tag»,
// «Kodak Portra 400», «and puts», «;». Adesso ogni parola ha il suo contesto; i casi veri sono in test/giudice.test.mjs.
const RE_OBIETTIVO = new RegExp([
  String.raw`\b(?:1[4-9]|[2-9]\d|\d{3})\s?-?\s?mm\b(?!\s+(?:thick|wide|long|tall|high|deep|di\s+spessore|spess\w*))`, // «35mm»; «10 mm di spessore» è una misura
  String.raw`\b\d{2,3}\s?-?\s?millimet(?:er|re)s?\b`,
  String.raw`\bf\s?\/\s?\d+(?:[.,]\d)?\b|\bf\s?\d+[.,]\d\b|\bf\s?(?:2|4|8|11|16)\b`,  // «f/2», «f2.8», «f8»; «F1» (la formula uno) no
  String.raw`\bISO\s?\d{2,5}\b|\bobiettivo\b|\blens\b|\b1\/\d{2,4}\s?s\b|\bshutter\b|\bbokeh\b`,
  String.raw`\b(?:kodak|portra|fujifilm|canon|nikon|sony|leica|hasselblad|gopro|arri|red\s+epic)\b|\bEOS\s?R\d`, // marche e pellicole: finiscono scritte nell'immagine
].join('|'), 'i');
const RE_NEGAZIONE = new RegExp([
  String.raw`\b(?:no|not|without|never|nobody|none|nothing|no-one|absent|devoid|free of|niente|nessun[oa]?|neither|nor|except|excluding|exclude|avoid|avoiding|faceless|nameless|peopleless)\b`,
  String.raw`\bnon\b(?!-)`,                                  // «non-stick» è un aggettivo
  String.raw`\bzero\s+(?:people|persons?|humans?|hands?|faces?|persone|mani|volti)\b`, // «zero waste» è un negozio
  String.raw`\bsenza\b(?!\s+(?:glutine|lattosio|zucchero|zuccheri|sale|uova|conservanti|grassi|lievito|olio))`, // «pane senza glutine» è un prodotto
  String.raw`n't\b|\bsenz'`,
].join('|'), 'i'); // «no faces» chiama proprio i volti
const RE_PAROLE_RICHIAMO = new RegExp([
  String.raw`\bfaces?\b(?!\s+(?:the|a|an|toward|towards|away|left|right|up|down|forward|outward|inward|north|south|east|west|each)\b)`, // «a face» sì, «the loaf faces the window» no
  String.raw`\b(?:text|letter\w*|logos?|writing|watermark|signs?|signage|subtitles?|captions?|words?|typograph\w*|labels?|menu)\b|\bbrand(?:s|ed|ing)?\b`, // «brandy» è un liquore
  String.raw`\b(?:chalkboards?|blackboards?|whiteboards?|billboards?|placards?|posters?|banners?|price\s?tags?|tags?)\b|\bneon\s+(?:sign|shop|name|lett\w*|writing)`,
  String.raw`\bcartell\w*|\bscritt\w*|\binsegn\w*|\betichett\w*`,
].join('|'), 'i');
// «next to» è un posto, non un dopo. Due azioni: poi / dopo / prima… infine / «and» + un verbo d'azione / il punto e virgola
const RE_DUE_AZIONI = new RegExp([
  String.raw`\b(?:then|after that|afterwards?|and next|followed by|later on|poi|dopo|e infine|and finally|finally|lastly|eventually|before|prima di)\b`,
  String.raw`\bfirst\b.*\b(?:then|next|finally|lastly|and)\b`,
  String.raw`\band\s+(?:then\s+)?(?:puts?|picks?|places?|puts|sets?|turns?|opens?|closes?|walks?|takes?|cuts?|lifts?|pours?|adds?|wraps?|hands?|steps?|stands?|sits?|moves?|throws?|drops?)\b`,
  ';',
].join('|'), 'i');
const RE_NUMERO_OGGETTI = /\b([7-9]|[1-9]\d+)\s+[a-z]/i;                                       // gli oggetti uguali in tanti si moltiplicano

// I file ammessi: quelli che il generatore sa leggere. Una foto .heic dell'iPhone va prima convertita in .jpg.
const ESTENSIONI = { foto: ['.png', '.jpg', '.jpeg', '.webp'], video: ['.mp4', '.mov', '.m4v'], audio: ['.wav', '.mp3', '.m4a', '.aac', '.flac', '.ogg'] };
export const SECONDI_MAX_GENERATA = 4; // oltre, la clip deriva e costa il doppio: si spezza in due scene

const numero = (x) => typeof x === 'number' && Number.isFinite(x);
const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Un percorso di file del piano: relativo alla cartella del piano, senza «..», col tipo giusto. Ritorna l'errore o null. */
function erroreFile(valore, tipo) {
  if (typeof valore !== 'string' || !valore.trim()) return 'vuole il percorso di un file';
  if (isAbsolute(valore) || valore.split(/[\\/]/).includes('..')) return `«${valore}»: il percorso va scritto relativo alla cartella del piano, senza «..»`;
  if (!ESTENSIONI[tipo].includes(extname(valore).toLowerCase())) return `«${valore}»: il file deve essere ${ESTENSIONI[tipo].join(', ')}`;
  return null;
}

/** Controlla un piano. Ritorna { errori, avvisi }: con anche un solo errore il generatore non parte. */
export function controllaPiano(p) {
  const errori = [], avvisi = [];
  if (!p || typeof p !== 'object' || Array.isArray(p)) return { errori: ['il piano non è un oggetto'], avvisi };
  if (typeof p.id !== 'string' || !/^[a-z0-9-]+$/.test(p.id)) errori.push('id: serve un nome corto, minuscole, numeri e trattini');
  if (!p.obiettivo) errori.push('obiettivo: manca. Chi deve fare cosa dopo il video (per esempio «scrivere su WhatsApp per prenotare»)?');
  if (p.varianti !== undefined && !(Number.isInteger(p.varianti) && p.varianti >= 1 && p.varianti <= 6)) errori.push(`varianti: «${p.varianti}» non va; serve un numero intero da 1 a 6`);
  for (const campo of ['musica', 'voce']) {
    if (p[campo] === undefined) continue;
    const e = erroreFile(p[campo], 'audio');
    if (e) errori.push(`${campo}: ${e}`);
  }
  if (!Array.isArray(p.scene) || p.scene.length === 0) { errori.push('scene: nessuna scena'); return { errori, avvisi }; }

  const ids = new Set();
  p.scene.forEach((s, i) => {
    if (!s || typeof s !== 'object' || Array.isArray(s)) { errori.push(`scena ${i + 1}: non è un oggetto`); return; }
    const dove = `scena ${typeof s.id === 'string' && s.id ? s.id : i + 1}`;
    if (typeof s.id !== 'string' || !/^[a-z0-9-]+$/.test(s.id)) errori.push(`${dove}: l'id è un nome corto, minuscole, numeri e trattini`);
    else if (ids.has(s.id)) errori.push(`${dove}: id ripetuto`);
    ids.add(s.id);
    if (!TIPI.has(s.tipo)) errori.push(`${dove}: tipo «${s.tipo}» sconosciuto (genera | vero)`);
    // i numeri devono essere numeri: «"2"» fra virgolette moltiplicava la clip per sei (collaudo del 4/12, G6)
    if (!numero(s.secondi) || s.secondi <= 0) errori.push(`${dove}: secondi vuole un numero maggiore di zero, senza virgolette`);
    if (s.da !== undefined && (!numero(s.da) || s.da < 0)) errori.push(`${dove}: da vuole un numero di secondi, zero o più, senza virgolette`);
    if (s.persone !== undefined && typeof s.persone !== 'boolean') errori.push(`${dove}: persone vuole true o false, senza virgolette`);
    if (s.eroe !== undefined && typeof s.eroe !== 'boolean') errori.push(`${dove}: eroe vuole true o false, senza virgolette`);
    // il consenso vale per le persone vere ancora più che per quelle generate (collaudo del 4/12, G8)
    if (s.persone === true && !(typeof s.consenso === 'string' && s.consenso.trim())) errori.push(`${dove}: una persona riconoscibile vuole il consenso scritto (campo consenso: chi l'ha firmato e quando)`);
    if (s.scritta !== undefined) {
      if (typeof s.scritta !== 'string' || !s.scritta.trim()) errori.push(`${dove}: la scritta è un testo`);
      else { try { aCapo(s.scritta); } catch (e) { errori.push(`${dove}: ${e.message}`); } }
    }
    if (s.suono !== undefined && s.suono !== 'ripresa') {
      const e = erroreFile(s.suono, 'audio');
      if (e) errori.push(`${dove}.suono: ${e} (oppure «ripresa», per il suono vero della ripresa)`);
    }
    if (s.tipo === 'vero') {
      if (s.persone === undefined) errori.push(`${dove}: in una ripresa vera va detto se si vede una persona riconoscibile (persone: true o false)`);
      const e = s.video === undefined ? 'una scena vera vuole il file della ripresa' : erroreFile(s.video, 'video');
      if (e) errori.push(`${dove}: ${e}`);
      return;
    }
    if (s.tipo !== 'genera') return;
    // Collaudo del 4/12/2026, S12/N9: la clip generata dura quanto il preventivo (da 3,4 s in su) e parte sempre dal suo
    // inizio; con «da» il reel chiedeva un pezzo che la clip non ha, e lo si scopriva dopo il giro pagato.
    if (s.da !== undefined) errori.push(`${dove}: «da» vale solo per le riprese vere. Una clip generata parte sempre dal suo inizio: per un altro pezzo cambia il prompt o spezza la scena`);
    if (s.suono === 'ripresa') errori.push(`${dove}: una clip generata non ha un suono suo; il suono «ripresa» vale solo per le riprese vere`);
    if (!s.immagine && !s.immagine_prompt) errori.push(`${dove}: serve una foto (meglio vera) o la descrizione dell'immagine chiave`);
    for (const campo of ['immagine', 'immagine_fine']) {
      if (s[campo] === undefined) continue;
      const e = erroreFile(s[campo], 'foto');
      if (e) errori.push(`${dove}.${campo}: ${e}`);
    }
    if (!s.immagine) avvisi.push(`${dove}: l'immagine chiave sarà generata. Una foto vera del negozio inventa molto meno`);
    if (typeof s.prompt !== 'string' || !s.prompt.trim()) errori.push(`${dove}: manca il prompt del movimento`);
    if (s.immagine_prompt !== undefined && typeof s.immagine_prompt !== 'string') errori.push(`${dove}: immagine_prompt è un testo`);
    if (!Object.hasOwn(CAMERA, s.camera)) errori.push(`${dove}: camera «${s.camera}» non è nel menu (${Object.keys(CAMERA).join(', ')})`);
    if (numero(s.secondi) && s.secondi > SECONDI_MAX_GENERATA) errori.push(`${dove}: ${s.secondi} s di clip generata sono troppi (al massimo ${SECONDI_MAX_GENERATA}): più è lunga, più deriva. Spezzala in due scene`);
    else if (numero(s.secondi) && s.secondi > 3.5) avvisi.push(`${dove}: ${s.secondi} s di clip generata. Più è lunga, più deriva: meglio 2-3 s`);
    for (const [campo, testo] of [['prompt', s.prompt], ['immagine_prompt', s.immagine_prompt]]) {
      if (typeof testo !== 'string' || !testo) continue;
      if (RE_OBIETTIVO.test(testo)) errori.push(`${dove}.${campo}: niente obiettivi fotografici («35mm», «f/2»): finiscono scritti nell'immagine. Scrivi l'effetto («sfondo sfocato»)`);
      if (RE_NEGAZIONE.test(testo)) errori.push(`${dove}.${campo}: una negazione nel positivo richiama la cosa negata. Descrivi cosa si vede; quello da evitare va nel negativo`);
      if (RE_PAROLE_RICHIAMO.test(testo)) errori.push(`${dove}.${campo}: «${testo.match(RE_PAROLE_RICHIAMO)[0]}» nel positivo la fa comparire. Toglila`);
      if (RE_NUMERO_OGGETTI.test(testo)) avvisi.push(`${dove}.${campo}: tanti oggetti uguali si moltiplicano. Meno oggetti, o un mucchio fuori fuoco`);
    }
    if (typeof s.prompt === 'string' && RE_DUE_AZIONI.test(s.prompt)) errori.push(`${dove}.prompt: una scena, un'azione. «poi», «then», «and» + un'altra azione, «;» vogliono dire due scene`);
  });

  const durate = p.scene.map((s) => (s && numero(s.secondi) ? s.secondi : 0));
  const totale = durate.reduce((a, b) => a + b, 0);
  if (durate[0] > 2.5) errori.push(`gancio: la prima scena dura ${durate[0]} s; nei video che girano al secondo 2 è già successo qualcosa (massimo 2,5)`);
  if (mediana(durate) > 3.0) avvisi.push(`ritmo: una scena ogni ${mediana(durate).toFixed(1)} s in mediana; il bersaglio è 3,0 s o meno`);
  if (totale < 9 || totale > 30) errori.push(`durata: ${totale.toFixed(1)} s, fuori da 9-30 s`);
  // un reel muto è rosso: lo si dice adesso, non dopo il giro pagato (collaudo del 4/12, G14)
  if (!p.musica && !p.voce && !p.scene.some((s) => s && s.suono)) errori.push('audio: nessuna fonte di suono. Serve almeno la musica, la voce o il suono di una scena (un reel muto è rosso)');
  if (!p.scene.some((s) => s && s.tipo === 'vero')) avvisi.push('nessuna scena vera: il protagonista migliore è una persona vera del negozio. L\'AI fa il contorno');
  if (!p.chiusura) avvisi.push('chiusura: manca l\'azione finale («scrivici su WhatsApp», «mandalo a…»)');
  return { errori, avvisi };
}

/** I prompt che vanno davvero al modello, con la camera dal menu e il negativo completo. */
export function promptScena(s, { negativoWan = '' } = {}) {
  const persone = s.persone === true;
  const positivo = [s.prompt, CAMERA[s.camera], 'photorealistic, natural light, realistic physics, consistent objects'].filter(Boolean).join(', ');
  const negativo = [NEGATIVO_BASE, persone ? '' : NEGATIVO_PERSONE, s.negativo || '', negativoWan].filter(Boolean).join(', ');
  const immagine = s.immagine_prompt ? [s.immagine_prompt, 'vertical 9:16 photo, photorealistic, natural window light, shallow depth of field'].join(', ') : null;
  return { positivo, negativo, immagine, negativoImmagine: [NEGATIVO_BASE, persone ? '' : NEGATIVO_PERSONE].filter(Boolean).join(', ') };
}
