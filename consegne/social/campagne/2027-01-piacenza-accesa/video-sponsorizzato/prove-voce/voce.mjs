// Genera una voce con l'AI Gateway di Vercel (ElevenLabs, Microsoft, Fish…). È SPESA VERA: è la porta che paga.
// uso: node voce.mjs --copione <copione.json> <elevenlabs/modello> <voce|-> <file.mp3> <testo>
//
// Freno sulla durata (5/12/2026 sera, lezione L-2026-1205-09, collaudo V4). La presa F del 4/12 da 34,1 s è
// stata fatta proprio da qui, senza nessun controllo, e poi tagliata a voce già pagata. Adesso, prima della
// chiamata a pagamento: senza `--copione` non parte (exit 2); con un copione che sfora 29,5 s esce 1; con un
// testo che non viene da quel copione esce 2 (cervello/durata-copione.mjs). prova-voce.sh lo eredita da solo.
// La sola via d'uscita è un «deroga_durata» firmato da Nicola dentro il copione.
// OPZIONI (variabile d'ambiente, JSON) accetta solo `{"elevenlabs":{"voiceSettings":{...}}}` con stability,
// similarityBoost e style fra 0 e 1, useSpeakerBoost vero/falso, e speed solo uguale a 1: la stima è tarata a
// velocità 1, e «speed: 0.7» farebbe di 29,47 s circa 42 (collaudo W4). Ogni altra chiave esce 2, prima di pagare.
// Solo modelli «elevenlabs/…» e nessuna istruzione libera (collaudo X4): «Parla lentissimo» a un altro modello allunga
// la voce senza che la stima lo veda. La regia fra parentesi quadre la controlla il freno: solo i toni ammessi.
// Exit: 0 voce scritta · 1 copione rosso o chiamata fallita · 2 non ho potuto misurare (manca il copione, testo che non torna…)
import { writeFileSync } from 'node:fs';
import { controllaPrimaDiPagare } from '../../../../../../cervello/durata-copione.mjs';

const argv = process.argv.slice(2);
const ic = argv.indexOf('--copione');
const copione = ic >= 0 ? argv[ic + 1] : undefined;
const resto = ic >= 0 ? argv.filter((_, i) => i !== ic && i !== ic + 1) : argv;
const [model, voice, out, text, instructions] = resto;
if (!copione || !model || !out || !text) {
  console.error('Uso: node voce.mjs --copione <copione.json> <elevenlabs/modello> <voce|-> <file.mp3> <testo>');
  console.error('Senza il copione non parto: prima di pagare devo sapere quanto durerà il reel.');
  process.exit(2);
}
// Le opzioni si controllano PRIMA del freno: una velocità diversa da 1 cambia la durata che il freno misura.
const CHIAVI_VOCE = { stability: 'numero', similarityBoost: 'numero', style: 'numero', useSpeakerBoost: 'sì/no', speed: 'uno' };
function opzioniStorte(testo) {
  if (testo === undefined || testo === '') return null;
  let o;
  try { o = JSON.parse(testo); } catch (e) { return `OPZIONI non è JSON (${e.message})`; }
  const oggetto = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (!oggetto(o) || Object.keys(o).some((k) => k !== 'elevenlabs')) return 'OPZIONI accetta solo la chiave «elevenlabs»';
  if (!oggetto(o.elevenlabs) || Object.keys(o.elevenlabs).some((k) => k !== 'voiceSettings')) return 'in «elevenlabs» accetto solo «voiceSettings»';
  if (!oggetto(o.elevenlabs.voiceSettings)) return '«voiceSettings» deve essere un oggetto';
  for (const [k, v] of Object.entries(o.elevenlabs.voiceSettings)) {
    const tipo = CHIAVI_VOCE[k];
    if (!tipo) return `«${k}» non è fra le impostazioni che accetto (${Object.keys(CHIAVI_VOCE).join(', ')})`;
    if (tipo === 'numero' && !(typeof v === 'number' && v >= 0 && v <= 1)) return `«${k}» = ${JSON.stringify(v)}: deve essere un numero fra 0 e 1`;
    if (tipo === 'sì/no' && typeof v !== 'boolean') return `«${k}» = ${JSON.stringify(v)}: deve essere true o false`;
    if (tipo === 'uno' && v !== 1) return `«speed» = ${JSON.stringify(v)}: la stima della durata vale solo a velocità 1`;
  }
  return null;
}
const storte = !/^elevenlabs\/[\w.-]+$/.test(model) ? `il modello «${model}» non è ElevenLabs: la velocità della stima è misurata solo lì`
  : instructions !== undefined ? 'niente istruzioni libere al modello: un «parla piano» allunga la voce che ho misurato'
  : opzioniStorte(process.env.OPZIONI);
if (storte) {
  console.error(`Non chiamo la voce: ${storte}. Non ho misurato una voce così.`);
  process.exit(2);
}
const freno = controllaPrimaDiPagare(copione, { testo: text });
console.log(freno.referto);
if (freno.codice !== 0) {
  console.error('Non chiamo la voce: prima si sistema il copione (togli parole o metti una frase in «via»), poi si spende.');
  process.exit(freno.codice);
}

const body = { text, outputFormat: 'mp3', language: 'it' };
if (voice && voice !== '-') body.voice = voice;
if (process.env.OPZIONI) body.providerOptions = JSON.parse(process.env.OPZIONI);
const r = await fetch('https://ai-gateway.vercel.sh/v4/ai/speech-model', {
  method: 'POST',
  headers: { Authorization: 'Bearer x', 'ai-gateway-protocol-version': '0.0.1', 'ai-speech-model-specification-version': '4', 'ai-model-id': model, 'Content-Type': 'application/json' },
  body: JSON.stringify(body), signal: AbortSignal.timeout(120000),
});
const t = await r.text();
if (!r.ok) { console.error(r.status, t.slice(0, 400)); process.exit(1); }
const j = JSON.parse(t);
writeFileSync(out, Buffer.from(j.audio, 'base64'));
console.log('ok', out, (j.warnings || []).map((w) => w.message || JSON.stringify(w)).join(' | '));
