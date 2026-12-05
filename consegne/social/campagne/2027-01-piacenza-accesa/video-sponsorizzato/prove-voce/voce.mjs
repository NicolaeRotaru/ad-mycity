// Genera una voce con l'AI Gateway di Vercel (ElevenLabs, Microsoft, Fish…). È SPESA VERA: è la porta che paga.
// uso: node voce.mjs --copione <copione.json> <modello> <voce|-> <file.mp3> <testo> [istruzioni]
//
// Freno sulla durata (5/12/2026 sera, lezione L-2026-1205-09, collaudo V4). La presa F del 4/12 da 34,1 s è
// stata fatta proprio da qui, senza nessun controllo, e poi tagliata a voce già pagata. Adesso, prima della
// chiamata a pagamento: senza `--copione` non parte (exit 2); con un copione che sfora 29,5 s esce 1; con un
// testo che non viene da quel copione esce 2 (cervello/durata-copione.mjs). prova-voce.sh lo eredita da solo.
// La sola via d'uscita è un «deroga_durata» firmato da Nicola dentro il copione.
// Exit: 0 voce scritta · 1 copione rosso o chiamata fallita · 2 non ho potuto misurare (manca il copione, testo che non torna…)
import { writeFileSync } from 'node:fs';
import { controllaPrimaDiPagare } from '../../../../../../cervello/durata-copione.mjs';

const argv = process.argv.slice(2);
const ic = argv.indexOf('--copione');
const copione = ic >= 0 ? argv[ic + 1] : undefined;
const resto = ic >= 0 ? argv.filter((_, i) => i !== ic && i !== ic + 1) : argv;
const [model, voice, out, text, instructions] = resto;
if (!copione || !model || !out || !text) {
  console.error('Uso: node voce.mjs --copione <copione.json> <modello> <voce|-> <file.mp3> <testo> [istruzioni]');
  console.error('Senza il copione non parto: prima di pagare devo sapere quanto durerà il reel.');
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
if (instructions) body.instructions = instructions;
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
