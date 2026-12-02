// Voce narrante in italiano per i reel che hanno il campo `voce` nelle scene (ElevenLabs v3 via AI Gateway).
// Uso: NODE_USE_ENV_PROXY=1 node genera-voce.mjs --calendario <file.json> [--id <reel>] [--da] [--a]
// Scrive voci/<id-reel>/<n>.mp3 (una frase per scena) e voci/<id-reel>/durate.json. Costa circa 1-2 centesimi a reel.
// La voce è fatta con l'AI: nel testo del post e con l'etichetta della piattaforma va detto.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { generateSpeech } from 'ai';
import { createGateway } from '@ai-sdk/gateway';
globalThis.AI_SDK_LOG_WARNINGS = false;
const DIR = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const CAL = resolve(arg('calendario', ''));
const SOLO = arg('id', null), DA = arg('da', '0000'), A = arg('a', '9999');
const MODELLO = arg('modello', 'elevenlabs/eleven-v3');
const gateway = createGateway({ apiKey: process.env.AI_GATEWAY_API_KEY || 'proxy-injected' });
const durata = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

const voci = JSON.parse(readFileSync(CAL, 'utf8')).filter((v) => v.formato === 'reel' && (!SOLO || v.id === SOLO) && v.giorno >= DA && v.giorno <= A && (v.scene || []).some((s) => s.voce));
for (const v of voci) {
  const cart = join(DIR, 'voci', v.id);
  mkdirSync(cart, { recursive: true });
  const durate = [];
  for (const [k, sc] of v.scene.entries()) {
    const f = join(cart, `${k}.mp3`);
    if (!sc.voce) { durate.push(0); continue; }
    if (!existsSync(f)) {
      // col credito gratuito ElevenLabs accetta 5 frasi al minuto: una ogni 13 secondi, e se dice «troppe» si aspetta un minuto
      for (let prova = 1; ; prova++) {
        try {
          const { audio } = await generateSpeech({ model: gateway.speechModel(MODELLO), text: sc.voce, language: 'it', maxRetries: 0 });
          writeFileSync(f, audio.uint8Array);
          break;
        } catch (e) {
          if (prova < 4 && /rate limit|429/i.test(String(e?.message || e))) { await new Promise((r) => setTimeout(r, 65000)); continue; }
          throw e;
        }
      }
      await new Promise((r) => setTimeout(r, 13000));
    }
    durate.push(Number(durata(f).toFixed(3)));
  }
  writeFileSync(join(cart, 'durate.json'), JSON.stringify({ modello: MODELLO, durate, testi: v.scene.map((s) => s.voce || '') }, null, 1));
  console.log(`✓ ${v.id}: ${durate.filter(Boolean).length} frasi, ${durate.reduce((a, b) => a + b, 0).toFixed(1)} s di voce`);
}
