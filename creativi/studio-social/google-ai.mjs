// Le tre funzioni di Google per i contenuti social, chiamate con la chiave Gemini di Nicola (richiesta del 4/12/2026:
// «aggiungi le altre 3 funzioni di google»): voce (Gemini TTS), video con l'audio dentro (Veo), musica (Lyria).
//
// La chiave NON sta qui né sul disco: la mette il proxy del contenitore nell'intestazione x-goog-api-key.
// Nicola la aggiunge una volta nelle impostazioni dell'ambiente (Network secrets → host generativelanguage.googleapis.com,
// intestazione x-goog-api-key). Senza, l'ingresso nativo risponde 401 e questo programma lo dice in chiaro.
//
// Uso (da questa cartella, nei contenitori cloud con NODE_USE_ENV_PROXY=1):
//   node google-ai.mjs prova                       → quali delle tre funzioni rispondono con questa chiave (gratis)
//   node google-ai.mjs voce --calendario <json> --id <reel> [--voce Aoede] [--modello gemini-2.5-flash-preview-tts] [--dentro-voci]
//        legge il reel DI FILA con la regia scritta (tono, ritmo, respiri), poi lo taglia per scena nelle pause.
//        Esce in voci-google/<reel>/<n>.mp3 + durate.json (stesso formato di voci/). Con --dentro-voci va in voci/
//        e la voce che c'era si ARCHIVIA in voci-archiviate/ (non si cancella niente).
//   node google-ai.mjs video --prompt "…" [--foto foto-ai/<id>.jpg] [--secondi 8] [--modello …] --out <file.mp4> --via
//   node google-ai.mjs musica --prompt "…" [--modello lyria-3-clip-preview] --out <file> --via
//   Video e musica sono A PAGAMENTO (nel piano gratuito il limite è 0, misurato il 4/12): senza --via non partono,
//   e --via vuol dire spesa vera, quindi serve la firma di Nicola (🔴).
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const argv = process.argv.slice(2);
const cmd = argv[0];
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const VIA = argv.includes('--via');
const ora = () => new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' });
const log = (...m) => console.log(`[${ora()}]`, ...m);

async function google(metodo, percorso, corpo, binario = false) {
  const r = await fetch(percorso.startsWith('http') ? percorso : BASE + percorso, {
    method: metodo, redirect: 'follow',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': 'il-proxy-mette-quella-vera' },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  if (binario && r.ok) return Buffer.from(await r.arrayBuffer());
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { testo: t.slice(0, 300) }; }
  if (!r.ok) {
    const msg = (Array.isArray(j) ? j[0] : j)?.error?.message || t.slice(0, 300);
    const e = new Error(`${r.status}: ${msg.slice(0, 400)}`);
    e.status = r.status;
    if (r.status === 401 || (r.status === 403 && /API key/i.test(msg))) e.spiega = 'la chiave non arriva: va aggiunta nelle impostazioni dell\'ambiente con l\'intestazione x-goog-api-key';
    else if (r.status === 429 && /limit: 0/.test(msg)) e.spiega = 'nel piano gratuito questo modello ha limite 0: serve la fatturazione attiva su Google (spesa vera)';
    else if (r.status === 429) e.spiega = 'troppe richieste per il piano gratuito: riprova fra un minuto';
    else if (r.status === 404) e.spiega = 'modello non disponibile per questa chiave';
    throw e;
  }
  return j;
}

// PCM 16 bit (quello che restituisce Gemini TTS) → wav
function wavDaPcm(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
function audioDa(j) {
  const part = (j.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
  if (!part) throw new Error('nessun audio nella risposta: ' + JSON.stringify(j).slice(0, 300));
  const mime = part.inlineData.mimeType || '';
  const buf = Buffer.from(part.inlineData.data, 'base64');
  if (/L16|pcm/i.test(mime)) return { buf: wavDaPcm(buf, Number((mime.match(/rate=(\d+)/) || [])[1] || 24000)), est: 'wav' };
  return { buf, est: /mpeg|mp3/.test(mime) ? 'mp3' : /wav/.test(mime) ? 'wav' : 'bin' };
}
const durata = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// ---------- prova: chi risponde con questa chiave ----------
if (cmd === 'prova') {
  const esito = {};
  try {
    const l = await google('GET', '/models?pageSize=200');
    const ids = (l.models || []).map((m) => m.name.replace('models/', ''));
    esito.chiave = `arriva (${ids.length} modelli visibili)`;
    esito.modelli_voce = ids.filter((i) => /tts/.test(i));
    esito.modelli_video = ids.filter((i) => /veo/.test(i));
    esito.modelli_musica = ids.filter((i) => /lyria/.test(i));
  } catch (e) { esito.chiave = e.spiega || e.message; console.log(JSON.stringify(esito, null, 1)); process.exit(1); }
  try {
    const j = await google('POST', `/models/${arg('modello', 'gemini-2.5-flash-preview-tts')}:generateContent`, corpoVoce('Di\' con calma: ciao, sono la prova della voce.', arg('voce', 'Aoede')));
    const a = audioDa(j); esito.voce = `funziona (${a.buf.length} byte di audio)`;
  } catch (e) { esito.voce = e.spiega || e.message; }
  esito.video = esito.modelli_video?.length ? 'il modello c\'è; la prova vera costa, quindi parte solo con «video … --via»' : 'nessun modello Veo visibile con questa chiave (serve il piano a pagamento)';
  try { await google('POST', `/models/${esito.modelli_musica?.[0] || 'lyria-3-clip-preview'}:generateContent`, { contents: [{ parts: [{ text: 'test' }] }], generationConfig: { responseModalities: ['AUDIO'] } }); esito.musica = 'risponde'; }
  catch (e) { esito.musica = e.spiega || e.message; }
  console.log(JSON.stringify(esito, null, 1));
  process.exit(0);
}

function corpoVoce(testo, voce) {
  return { contents: [{ parts: [{ text: testo }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voce } } } } };
}

// Le pause della lettura di fila (ffmpeg silencedetect) → dove tagliare fra una scena e l'altra.
// Per ogni confine c'è un punto atteso (in proporzione alle lettere lette fin lì): vince la pausa
// che sta vicina a quel punto ed è lunga; i tagli restano in ordine.
function pauseDi(file) {
  // ffmpeg scrive i silenzi su stderr
  const r = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-']).stderr.toString();
  const p = []; let inizio = null;
  for (const riga of r.split('\n')) {
    const a = riga.match(/silence_start: ([\d.]+)/); if (a) inizio = Number(a[1]);
    const b = riga.match(/silence_end: ([\d.]+)/); if (b && inizio !== null) { p.push({ da: inizio, a: Number(b[1]) }); inizio = null; }
  }
  return p;
}
function scegliTagli(pz, frasi, totale) {
  const lettere = frasi.map((f) => f.replace(/[^\p{L}\p{N}]/gu, '').length);
  const tot = lettere.reduce((a, b) => a + b, 0);
  const attesi = []; let c = 0;
  for (let i = 0; i < frasi.length - 1; i++) { c += lettere[i]; attesi.push((c / tot) * totale); }
  // programmazione dinamica: confine i → pausa j, j crescente, punteggio = lunghezza − distanza dall'atteso
  const P = pz.filter((p) => p.da > 0.3 && p.a < totale - 0.3);
  const n = attesi.length, m = P.length;
  if (m < n) return null;
  const punteggio = (i, j) => Math.min(P[j].a - P[j].da, 0.8) * 2 - Math.abs((P[j].da + P[j].a) / 2 - attesi[i]);
  const best = Array.from({ length: n }, () => new Array(m).fill(-Infinity));
  const da = Array.from({ length: n }, () => new Array(m).fill(-1));
  for (let j = 0; j < m; j++) best[0][j] = punteggio(0, j);
  for (let i = 1; i < n; i++) {
    let mx = -Infinity, arg = -1;
    for (let j = 0; j < m; j++) {
      if (j > 0 && best[i - 1][j - 1] > mx) { mx = best[i - 1][j - 1]; arg = j - 1; }
      if (arg >= 0) { best[i][j] = mx + punteggio(i, j); da[i][j] = arg; }
    }
  }
  let j = best[n - 1].indexOf(Math.max(...best[n - 1]));
  const scelti = [];
  for (let i = n - 1; i >= 0; i--) { scelti.unshift(P[j]); j = da[i][j]; }
  // il taglio sta poco dopo l'inizio della pausa: la scena tiene il suo respiro, la successiva parte pulita
  return scelti.map((p) => Math.min(p.da + 0.18, (p.da + p.a) / 2));
}

// ---------- voce ----------
if (cmd === 'voce') {
  const cal = JSON.parse(readFileSync(arg('calendario'), 'utf8'));
  const id = arg('id');
  const v = cal.find((x) => x.id === id);
  if (!v) { log(`Reel ${id} non trovato nel calendario.`); process.exit(1); }
  const frasiTutte = v.scene.map((s) => (s.voce || '').trim());
  const idx = frasiTutte.map((f, k) => (f ? k : -1)).filter((k) => k >= 0);
  const frasi = idx.map((k) => frasiTutte[k]);
  const voce = arg('voce', v.marchio === 'sdg' ? 'Charon' : 'Aoede');
  const modello = arg('modello', 'gemini-2.5-flash-preview-tts');
  // la regia: come la direbbe una persona vera in un vocale, non uno speaker
  const regia = arg('regia', v.marchio === 'sdg'
    ? 'Leggi in italiano come un uomo sui 35 anni del nord Italia che spiega una cosa a un amico al bar: rilassato, sicuro, con un sorriso nella voce, piccoli respiri fra le frasi. Non fare lo speaker radiofonico, non leggere.'
    : 'Leggi in italiano come una donna sui 30 anni di Piacenza che manda un vocale a un\'amica: calda, ironica, con un sorriso nella voce, ritmo naturale, piccoli respiri e pause vere fra una frase e l\'altra, un filo di complicità sulle battute. Non fare la speaker radiofonica, non fare la pubblicità, non leggere.');
  const testo = `${regia}\n\n${frasi.join('\n')}`;
  log(`Voce ${id}: ${frasi.length} frasi, voce ${voce}, modello ${modello}.`);
  const j = await google('POST', `/models/${modello}:generateContent`, corpoVoce(testo, voce)).catch((e) => { log(`Non riuscita: ${e.spiega || e.message}`); process.exit(1); });
  const a = audioDa(j);
  const cart = join(DIR, argv.includes('--dentro-voci') ? 'voci' : 'voci-google', id);
  if (existsSync(join(cart, 'durate.json'))) {
    mkdirSync(join(DIR, 'voci-archiviate'), { recursive: true });
    renameSync(cart, join(DIR, 'voci-archiviate', `${id}-prima-di-google-${new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '')}`));
  }
  mkdirSync(cart, { recursive: true });
  const tutta = join(cart, `_di-fila.${a.est}`);
  writeFileSync(tutta, a.buf);
  const tot = durata(tutta);
  const tagli = frasi.length > 1 ? scegliTagli(pauseDi(tutta), frasi, tot) : [];
  if (!tagli) { log(`Le pause trovate sono meno delle scene: tengo la lettura intera in ${tutta} e non taglio.`); process.exit(1); }
  const bordi = [0, ...tagli, tot];
  const durate = frasiTutte.map(() => 0);
  idx.forEach((k, n) => {
    const f = join(cart, `${k}.mp3`);
    execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', tutta, '-ss', bordi[n].toFixed(3), '-to', bordi[n + 1].toFixed(3), '-af', 'afade=t=in:d=0.01,areverse,afade=t=in:d=0.01,areverse', '-ar', '44100', '-b:a', '128k', f]);
    durate[k] = Number(durata(f).toFixed(3));
  });
  writeFileSync(join(cart, 'durate.json'), JSON.stringify({ modello: `Google ${modello}, voce ${voce} (letta di fila, tagliata nelle pause)`, durate, testi: frasiTutte, regia }, null, 1));
  log(`Fatto: ${cart} · ${tot.toFixed(1)} s in tutto · scene ${durate.filter(Boolean).map((d) => d.toFixed(1)).join(' / ')}`);
  process.exit(0);
}

// ---------- video (Veo) e musica (Lyria): a pagamento ----------
if (cmd === 'video' || cmd === 'musica') {
  if (!VIA) { log(`${cmd === 'video' ? 'Veo' : 'Lyria'} è a pagamento: aggiungi --via solo con la firma di Nicola (spesa vera).`); process.exit(0); }
  const out = arg('out'); if (!out) { log('Manca --out <file>.'); process.exit(1); }
  mkdirSync(dirname(out), { recursive: true });
  if (cmd === 'musica') {
    const j = await google('POST', `/models/${arg('modello', 'lyria-3-clip-preview')}:generateContent`, { contents: [{ parts: [{ text: arg('prompt') }] }], generationConfig: { responseModalities: ['AUDIO'] } })
      .catch((e) => { log(`Non riuscita: ${e.spiega || e.message}`); process.exit(1); });
    const a = audioDa(j);
    const f = out.replace(/\.[a-z0-9]+$/i, '') + '.' + a.est;
    writeFileSync(f, a.buf);
    log(`Musica: ${f} (${durata(f).toFixed(1)} s)`);
    process.exit(0);
  }
  const istanza = { prompt: arg('prompt') };
  if (arg('foto')) istanza.image = { bytesBase64Encoded: readFileSync(arg('foto')).toString('base64'), mimeType: 'image/jpeg' };
  const modello = arg('modello', 'veo-3.1-generate-preview');
  const op = await google('POST', `/models/${modello}:predictLongRunning`, { instances: [istanza], parameters: { aspectRatio: '9:16', durationSeconds: Number(arg('secondi', 8)) } })
    .catch((e) => { log(`Non riuscita: ${e.spiega || e.message}`); process.exit(1); });
  log(`Veo al lavoro (${op.name}).`);
  let st = op;
  for (let i = 0; i < 60 && !st.done; i++) { await new Promise((r) => setTimeout(r, 10000)); st = await google('GET', `/${op.name}`); }
  if (!st.done) { log('Veo non ha finito in 10 minuti.'); process.exit(1); }
  if (st.error) { log(`Veo ha rifiutato: ${JSON.stringify(st.error).slice(0, 300)}`); process.exit(1); }
  const uri = st.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
  if (!uri) { log('Nessun video nella risposta: ' + JSON.stringify(st.response).slice(0, 300)); process.exit(1); }
  writeFileSync(out, await google('GET', uri, null, true));
  log(`Video: ${out} (${durata(out).toFixed(1)} s)`);
  process.exit(0);
}

console.log('Comandi: prova · voce · video · musica (vedi l\'intestazione del file).');
