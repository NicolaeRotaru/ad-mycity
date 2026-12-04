// uso: node voce.mjs <modello> <voce|-> <file.mp3> <testo> [istruzioni]
import { writeFileSync } from 'node:fs';
const [model, voice, out, text, instructions] = process.argv.slice(2);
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
