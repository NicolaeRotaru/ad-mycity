// Video veri fatti con l'AI: ogni foto di un reel eroe diventa una clip di 5 secondi che si muove (image-to-video).
// Parte dalla nostra foto (foto-ai/<id>.jpg), così lo stile resta lo stesso, e usa il movimento scritto in `video_ai`.
// Uso: NODE_USE_ENV_PROXY=1 node genera-video.mjs --calendario <file.json> [--id <reel>] [--da] [--a] [--max 8]
//      [--modello bytedance/seedance-v1.0-pro-fast] [--risoluzione 720x1280] [--prova]
// Scrive video-ai/<id>.mp4 e i fotogrammi pronti per il motore in video-ai/<id>/f0001.jpg… (1080×1920, 30 al secondo).
// ATTENZIONE: Vercel fa partire i video solo con almeno 10 $ caricati (card #289). Una clip costa da 0,10 a 0,25 $.
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
globalThis.AI_SDK_LOG_WARNINGS = false;
// Fermo dal 3/12/2026 12:50: Nicola, «ora creeremo contenuti video solo con vast, gli altri generatori non servono più».
// Lo script resta come archivio (non si cancella niente) ma non spende più credito dell'AI Gateway in video.
console.error('FERMO: dal 3/12/2026 i video si fanno solo su vast.ai (decisione di Nicola). Questo script dell\'AI Gateway non si usa più.');
process.exit(2);
const { experimental_generateVideo: generateVideo } = await import('ai');
const { createGateway } = await import('@ai-sdk/gateway');
const DIR = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const CAL = resolve(arg('calendario', ''));
const SOLO = arg('id', null), DA = arg('da', '0000'), A = arg('a', '9999');
const MODELLO = arg('modello', 'bytedance/seedance-v1.0-pro-fast');
const RIS = arg('risoluzione', '720x1280');
const MAX = Number(arg('max', 8));
const PROVA = process.argv.includes('--prova');
const OUT = join(DIR, 'video-ai');
mkdirSync(OUT, { recursive: true });
const gateway = createGateway({ apiKey: process.env.AI_GATEWAY_API_KEY || 'proxy-injected' });

const lavori = [];
for (const v of JSON.parse(readFileSync(CAL, 'utf8'))) {
  if (v.formato !== 'reel' || (SOLO && v.id !== SOLO) || v.giorno < DA || v.giorno > A) continue;
  for (const c of v.video_ai || []) {
    const foto = join(DIR, 'foto-ai', `${c.id}.jpg`);
    if (!existsSync(foto) || existsSync(join(OUT, `${c.id}.mp4`))) continue;
    lavori.push({ ...c, foto, voce: v.id });
  }
}
const daFare = lavori.slice(0, PROVA ? 1 : MAX);
console.log(`${lavori.length} clip possibili, ne faccio ${daFare.length} con ${MODELLO} a ${RIS}`);
const reg = existsSync(join(OUT, 'registro.json')) ? JSON.parse(readFileSync(join(OUT, 'registro.json'), 'utf8')) : {};
for (const c of daFare) {
  const t0 = Date.now();
  try {
    const prompt = `${c.prompt.replace(/no text[^.]*\.?/gi, '').trim()} Keep the exact look of the starting photo. No text, no letters, no logos, no identifiable faces.`;
    const r = await generateVideo({ model: gateway.videoModel(MODELLO), prompt: { image: readFileSync(c.foto), text: prompt }, aspectRatio: '9:16', resolution: RIS, duration: 5, maxRetries: 0 });
    const video = r.videos?.[0] || r.video;
    const file = join(OUT, `${c.id}.mp4`);
    writeFileSync(file, video.uint8Array);
    // fotogrammi per il motore: stessa misura dei reel, 30 al secondo
    const cart = join(OUT, c.id); mkdirSync(cart, { recursive: true });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30', '-q:v', '3', join(cart, 'f%04d.jpg')]);
    reg[c.id] = { modello: MODELLO, risoluzione: RIS, voce: c.voce, prompt, fotogrammi: readdirSync(cart).length, creata: new Date().toISOString() };
    console.log(`✓ ${c.id} in ${Math.round((Date.now() - t0) / 1000)} s`);
  } catch (e) {
    const m = String(e?.message || e);
    console.error(`✗ ${c.id}: ${m.slice(0, 220)}`);
    if (/minimum balance|credit|top-up|insufficient/i.test(m)) { console.error('FERMO: servono almeno 10 $ caricati sull\'AI Gateway (card #289).'); break; }
  }
}
writeFileSync(join(OUT, 'registro.json'), JSON.stringify(reg, null, 1));
