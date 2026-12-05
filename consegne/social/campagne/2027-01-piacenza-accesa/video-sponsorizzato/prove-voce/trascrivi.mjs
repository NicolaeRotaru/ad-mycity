import { readFileSync } from 'node:fs';
const [model, file] = process.argv.slice(2);
const r = await fetch('https://ai-gateway.vercel.sh/v4/ai/transcription-model', {
  method: 'POST',
  headers: { Authorization: 'Bearer x', 'ai-gateway-protocol-version': '0.0.1', 'ai-transcription-model-specification-version': '4', 'ai-model-id': model, 'Content-Type': 'application/json' },
  body: JSON.stringify({ audio: readFileSync(file).toString('base64'), mediaType: 'audio/mpeg' }), signal: AbortSignal.timeout(120000),
});
const t = await r.text();
if (!r.ok) { console.error(file, r.status, t.slice(0, 300)); process.exit(1); }
console.log(file, '→', JSON.parse(t).text);
