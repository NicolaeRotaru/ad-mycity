// Genera le foto realistiche dei contenuti con l'AI (Vercel AI Gateway), dalle descrizioni già scritte nei calendari.
// Uso:
//   node genera-foto.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json [--da 2026-12-03] [--a 2026-12-09]
//                        [--modello bfl/flux-2-klein-9b] [--modello-gancio bfl/flux-2-pro] [--max 40] [--prova]
// Modelli provati il 2/12/2026 sul credito gratuito di Vercel (5 $): funzionano flux-2-klein-9b (~0,015 $ a foto verticale),
// flux-2-pro (~0,045 $, il più realistico: lo usiamo per la prima foto dei reel e la copertina dei caroselli),
// mai-image-2.7-flash e recraft-v4.1-flash. Seedream, FLUX 3, GPT Image e Muse chiedono crediti a pagamento.
// Scrive foto-ai/<id>.jpg (già alla misura giusta: 1080×1920 per 9:16, 1080×1350 per 4:5) e foto-ai/registro.json
// (quale modello, quale descrizione, quando: la traccia di cosa è fatto con l'AI, per l'etichetta sulle piattaforme).
// La chiave NON sta qui: la mette il proxy della sessione sull'indirizzo ai-gateway.vercel.sh (credenziale salvata da Nicola).
// Nei contenitori cloud va lanciato con NODE_USE_ENV_PROXY=1: il fetch di Node, da solo, non passa dal proxy.
// Ogni foto si paga dai crediti dell'AI Gateway: --max limita quante se ne fanno in un giro (di base 40).
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { generateImage } from 'ai';
import { createGateway } from '@ai-sdk/gateway';

const DIR = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const CAL = resolve(arg('calendario', ''));
const DA = arg('da', '0000'), A = arg('a', '9999');
const MODELLO = arg('modello', 'bfl/flux-2-klein-9b');
const GANCIO = arg('modello-gancio', 'bfl/flux-2-pro');
const RIPIEGO = arg('ripiego', 'microsoft/mai-image-2.7-flash');
const MAX = Number(arg('max', 40));
const PROVA = process.argv.includes('--prova');
const OUT = join(DIR, 'foto-ai');
mkdirSync(OUT, { recursive: true });
// il proxy sostituisce questa chiave finta con quella vera salvata nell'ambiente
globalThis.AI_SDK_LOG_WARNINGS = false;
const gateway = createGateway({ apiKey: process.env.AI_GATEWAY_API_KEY || 'vck_segnaposto_il_proxy_mette_quella_vera' });

const STILE = {
  mycity: 'Editorial documentary photograph, natural warm light, terracotta, ochre and olive tones, gentle film grain, true-to-life textures, shot on full-frame camera. Emilia-Romagna small historic town mood, winter.',
  sdg: 'Cinematic editorial photograph, modern creative-agency mood, deep blacks, soft practical lights with subtle violet and lime accents, true-to-life textures, shot on full-frame camera.',
};
const VIETATO = 'No text, no letters, no logos, no watermark, no readable signs, no recognizable real landmark, no identifiable faces.';

const voci = JSON.parse(readFileSync(CAL, 'utf8')).filter((v) => v.giorno >= DA && v.giorno <= A);
const lavori = [];
for (const v of voci) {
  // la foto che si vede per prima (prima scena del reel, copertina del carosello) va col modello migliore
  const prima = v.formato === 'reel' ? (v.scene || []).find((s) => s.foto)?.foto : (v.slide || [])[0]?.foto;
  for (const f of v.foto_ai || []) {
    if (existsSync(join(OUT, `${f.id}.jpg`))) continue;
    lavori.push({ ...f, marchio: v.marchio, voce: v.id, gancio: f.id === prima });
  }
}
const reg = existsSync(join(OUT, 'registro.json')) ? JSON.parse(readFileSync(join(OUT, 'registro.json'), 'utf8')) : {};
const daFare = lavori.slice(0, PROVA ? 1 : MAX);
console.log(`${lavori.length} foto mancanti, ne faccio ${daFare.length} (${MODELLO}; copertine con ${GANCIO})`);

async function una(f) {
  const formato = f.formato === '4:5' ? '4:5' : f.formato === '1:1' ? '1:1' : '9:16';
  const [W, H] = formato === '4:5' ? [1080, 1350] : formato === '1:1' ? [1080, 1080] : [1080, 1920];
  const prompt = `${f.prompt.replace(/No text[^.]*\./gi, '').trim()} ${STILE[f.marchio] || STILE.mycity} ${VIETATO}`;
  let ultimoErrore = null;
  for (const modello of [f.gancio ? GANCIO : MODELLO, RIPIEGO]) {
    const [w, h] = formato === '9:16' ? [1088, 1920] : formato === '4:5' ? [1088, 1360] : [1088, 1088];
    // FLUX vuole larghezza e altezza fra le opzioni del fornitore, gli altri capiscono il rapporto
    for (const misura of [{ aspectRatio: formato, providerOptions: { blackForestLabs: { width: w, height: h } } }, { aspectRatio: formato }]) {
      try {
        const { image } = await generateImage({ model: gateway.imageModel(modello), prompt, ...misura, maxRetries: 1 });
        const grezza = join(OUT, `_${f.id}.${(image.mediaType || 'image/png').split('/')[1] || 'png'}`);
        writeFileSync(grezza, image.uint8Array);
        // alla misura giusta, ritagliata al centro, JPEG di qualità
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', grezza, '-vf', `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}`, '-q:v', '2', join(OUT, `${f.id}.jpg`)]);
        execFileSync('rm', ['-f', grezza]);
        reg[f.id] = { modello, formato, voce: f.voce, marchio: f.marchio, prompt, creata: new Date().toISOString() };
        console.log(`✓ ${f.id} (${modello})`);
        return true;
      } catch (e) { ultimoErrore = e; if (/auth|401|insufficient|quota|balance|top-up/i.test(String(e?.message || e)) && !/free tier/i.test(String(e?.message || e))) throw e; }
    }
  }
  console.error(`✗ ${f.id}: ${String(ultimoErrore?.message || ultimoErrore).slice(0, 200)}`);
  return false;
}

const coda = [...daFare];
let fatte = 0;
try {
  await Promise.all(Array.from({ length: Math.min(3, coda.length) }, async () => {
    while (coda.length) { const f = coda.shift(); if (await una(f)) fatte++; }
  }));
} catch (e) {
  console.error('FERMO:', String(e?.message || e).slice(0, 300));
  console.error('Se dice credenziale o crediti: la chiave dell\'AI Gateway manca o i crediti sono finiti. Comprare crediti è una spesa: decide Nicola.');
} finally {
  writeFileSync(join(OUT, 'registro.json'), JSON.stringify(reg, null, 1));
  console.log(`Fatte ${fatte} foto. Registro: foto-ai/registro.json`);
}
