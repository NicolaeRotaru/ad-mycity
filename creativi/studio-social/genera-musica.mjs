// Musica originale vera (ElevenLabs Music via AI Gateway): un brano per umore, da cui rendi.mjs taglia i pezzi dei reel.
// Uso: NODE_USE_ENV_PROXY=1 node genera-musica.mjs <umore> ["descrizione in inglese"]  → musica-vera/<umore>.mp3
// Un brano lungo costa circa 0,37 $ e serve molti reel: ogni reel ne prende un tratto diverso.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSpeech } from 'ai';
import { createGateway } from '@ai-sdk/gateway';
globalThis.AI_SDK_LOG_WARNINGS = false;
const DIR = dirname(fileURLToPath(import.meta.url));
const gateway = createGateway({ apiKey: process.env.AI_GATEWAY_API_KEY || 'proxy-injected' });
const DESCRIZIONI = {
  caldo: 'Warm acoustic Italian folk instrumental, mandolin and soft piano, gentle percussion, cozy winter morning, 92 bpm, no vocals',
  natalizio: 'Joyful Italian Christmas instrumental, sleigh bells, celesta, pizzicato strings and warm accordion, cozy festive old town at night, 104 bpm, no vocals',
  energico: 'Confident modern instrumental, punchy hip hop drums, deep bass, bright synth plucks, sleek night city mood for a creative agency, 112 bpm, no vocals',
  ironico: 'Playful quirky instrumental, pizzicato strings, bassoon and light percussion, comedic timing, 110 bpm, no vocals',
  calmo: 'Calm ambient instrumental, soft felt piano and warm pads, foggy dawn, 76 bpm, no vocals',
};
const umore = process.argv[2] || 'caldo';
const testo = process.argv[3] || DESCRIZIONI[umore];
mkdirSync(join(DIR, 'musica-vera'), { recursive: true });
const { audio } = await generateSpeech({ model: gateway.speechModel('elevenlabs/music-v2.5'), text: testo, maxRetries: 0, providerOptions: { elevenlabs: { musicLengthMs: 75000 } } });
writeFileSync(join(DIR, 'musica-vera', `${umore}.mp3`), audio.uint8Array);
console.log('musica', umore, audio.uint8Array.length, 'byte');
