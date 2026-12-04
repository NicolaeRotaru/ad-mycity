// Il piano di un reel: le scene in ordine, coi secondi, il tipo e il prompt. È il contratto fra chi decide la forma
// (il senior regista-virale, o Nicola) e il generatore. Qui si controlla e si completa, prima di spendere un centesimo.
// Le regole vengono dalle lezioni pagate il 3-4/12/2026 (skill video-virali, sezioni 4, 7 e 7-bis).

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
const RE_OBIETTIVO = /\b\d{2,3}\s?mm\b|\bf\s?\/\s?\d|\bISO\s?\d{2,5}\b|\bobiettivo\b|\blens\b/i; // «35mm f/2» finisce scritto nell'immagine
const RE_NEGAZIONE = /\b(no|not|without|never|senza|niente|nessun[oa]?|non)\b/i;              // «no faces» chiama proprio i volti
const RE_PAROLE_RICHIAMO = /\b(faces?|text|letters?|logos?|writing|watermark|signs?|subtitles?)\b/i;
const RE_DUE_AZIONI = /\b(then|after that|poi|dopo|e infine|and finally)\b/i;
const RE_NUMERO_OGGETTI = /\b([7-9]|[1-9]\d+)\s+[a-z]/i;                                       // gli oggetti uguali in tanti si moltiplicano

const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Controlla un piano. Ritorna { errori, avvisi }: con anche un solo errore il generatore non parte. */
export function controllaPiano(p) {
  const errori = [], avvisi = [];
  if (!p || typeof p !== 'object') return { errori: ['il piano non è un oggetto'], avvisi };
  if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) errori.push('id: serve un nome corto, minuscole, numeri e trattini');
  if (!p.obiettivo) errori.push('obiettivo: manca. Chi deve fare cosa dopo il video (per esempio «scrivere su WhatsApp per prenotare»)?');
  if (!Array.isArray(p.scene) || p.scene.length === 0) { errori.push('scene: nessuna scena'); return { errori, avvisi }; }

  const ids = new Set();
  p.scene.forEach((s, i) => {
    const dove = `scena ${s.id || i + 1}`;
    if (!s.id) errori.push(`${dove}: manca l'id`);
    else if (ids.has(s.id)) errori.push(`${dove}: id ripetuto`);
    ids.add(s.id);
    if (!TIPI.has(s.tipo)) errori.push(`${dove}: tipo «${s.tipo}» sconosciuto (genera | vero)`);
    if (!(s.secondi > 0)) errori.push(`${dove}: secondi mancanti`);
    if (s.tipo === 'vero') {
      if (!s.video) errori.push(`${dove}: una scena vera vuole il file della ripresa`);
      return;
    }
    if (s.tipo !== 'genera') return;
    if (!s.immagine && !s.immagine_prompt) errori.push(`${dove}: serve una foto (meglio vera) o la descrizione dell'immagine chiave`);
    if (!s.immagine) avvisi.push(`${dove}: l'immagine chiave sarà generata. Una foto vera del negozio inventa molto meno`);
    if (!s.prompt) errori.push(`${dove}: manca il prompt del movimento`);
    if (!(s.camera in CAMERA)) errori.push(`${dove}: camera «${s.camera}» non è nel menu (${Object.keys(CAMERA).join(', ')})`);
    if (s.secondi > 3.5) avvisi.push(`${dove}: ${s.secondi} s di clip generata. Più è lunga, più deriva: meglio 2-3 s`);
    for (const [campo, testo] of [['prompt', s.prompt], ['immagine_prompt', s.immagine_prompt]]) {
      if (!testo) continue;
      if (RE_OBIETTIVO.test(testo)) errori.push(`${dove}.${campo}: niente obiettivi fotografici («35mm», «f/2»): finiscono scritti nell'immagine. Scrivi l'effetto («sfondo sfocato»)`);
      if (RE_NEGAZIONE.test(testo)) errori.push(`${dove}.${campo}: una negazione nel positivo richiama la cosa negata. Descrivi cosa si vede; quello da evitare va nel negativo`);
      if (RE_PAROLE_RICHIAMO.test(testo)) errori.push(`${dove}.${campo}: «${testo.match(RE_PAROLE_RICHIAMO)[0]}» nel positivo la fa comparire. Toglila`);
      if (RE_NUMERO_OGGETTI.test(testo)) avvisi.push(`${dove}.${campo}: tanti oggetti uguali si moltiplicano. Meno oggetti, o un mucchio fuori fuoco`);
    }
    if (s.prompt && RE_DUE_AZIONI.test(s.prompt)) errori.push(`${dove}.prompt: una scena, un'azione. «poi», «then» vuol dire due scene`);
    if (s.persone === true && !s.consenso) errori.push(`${dove}: una persona riconoscibile vuole il consenso scritto (campo consenso)`);
  });

  const durate = p.scene.map((s) => s.secondi || 0);
  const totale = durate.reduce((a, b) => a + b, 0);
  if (durate[0] > 2.5) errori.push(`gancio: la prima scena dura ${durate[0]} s; nei video che girano al secondo 2 è già successo qualcosa (massimo 2,5)`);
  if (mediana(durate) > 3.0) avvisi.push(`ritmo: una scena ogni ${mediana(durate).toFixed(1)} s in mediana; il bersaglio è 3,0 s o meno`);
  if (totale < 9 || totale > 30) errori.push(`durata: ${totale.toFixed(1)} s, fuori da 9-30 s`);
  if (!p.scene.some((s) => s.tipo === 'vero')) avvisi.push('nessuna scena vera: il protagonista migliore è una persona vera del negozio. L\'AI fa il contorno');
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
