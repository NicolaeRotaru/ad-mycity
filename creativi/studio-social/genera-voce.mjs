// Voce narrante in italiano per i reel che hanno il campo `voce` nelle scene (ElevenLabs v3 via AI Gateway).
// Uso: NODE_USE_ENV_PROXY=1 node genera-voce.mjs --calendario <file.json> [--id <reel>] [--da] [--a]
// Scrive voci/<id-reel>/<n>.mp3 (una frase per scena) e voci/<id-reel>/durate.json. Costa circa 1-2 centesimi a reel.
// La voce è fatta con l'AI: nel testo del post e con l'etichetta della piattaforma va detto.
// Freno sulla durata (5/12/2026 sera, lezione L-2026-1205-09, collaudo V4): è una porta che paga, quindi prima di chiamare
// ElevenLabs stima ogni reel che ha voci da fare (cervello/durata-copione.mjs, una frase per scena e 0,3 s fra le scene).
// Se un reel sfora 29,5 s non paga niente, per nessun reel, ed esce 1 (2 se non ha potuto misurare). Ogni pezzo fatto
// scena per scena porta attacco e silenzio: la stima conta 0,4 s per scena, tarati sui cinque reel ElevenLabs già fatti
// (collaudo W2). Un reel con qualche scena già fatta e altre da fare passa dal freno lo stesso (collaudo W5).
// La sola via d'uscita è un «deroga_durata» firmato da Nicola dentro il reel del calendario.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { stimaDurata, copioneDelReel, referto, codice } from '../../cervello/durata-copione.mjs';
globalThis.AI_SDK_LOG_WARNINGS = false;
const DIR = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const CAL = resolve(arg('calendario', ''));
const SOLO = arg('id', null), DA = arg('da', '0000'), A = arg('a', '9999');
const MODELLO = arg('modello', 'elevenlabs/eleven-v3');
const durata = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

const voci = JSON.parse(readFileSync(CAL, 'utf8')).filter((v) => v.formato === 'reel' && (!SOLO || v.id === SOLO) && v.giorno >= DA && v.giorno <= A && (v.scene || []).some((s) => s.voce));
// ① la durata, PRIMA di pagare: solo i reel che hanno almeno una voce ancora da fare
let fermo = 0;
for (const v of voci.filter((v) => v.scene.some((sc, k) => sc.voce && !existsSync(join(DIR, 'voci', v.id, `${k}.mp3`))))) {
  const r = stimaDurata(copioneDelReel(v));
  const c = codice(r);
  if (c !== 0 || r.verdetto === 'deroga') console.log(referto(r, `il reel ${v.id}`));
  if (c !== 0) fermo = fermo === 1 ? 1 : c;
}
if (fermo) {
  console.error('Non pago nessuna voce: prima si accorciano i reel qui sopra (o si toglie una scena parlata), poi si spende.');
  process.exit(fermo);
}
// ② solo adesso si carica chi paga
const { generateSpeech } = await import('ai');
const { createGateway } = await import('@ai-sdk/gateway');
const gateway = createGateway({ apiKey: process.env.AI_GATEWAY_API_KEY || 'proxy-injected' });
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
