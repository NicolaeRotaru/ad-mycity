// Trascrive un pezzo d'audio corto con Gemini, parola per parola (6/12/2026 sera, reel di lancio «Piacenza resta accesa»).
// Il proxy della sessione mette da solo la chiave di Google nell'intestazione x-goog-api-key: qui va un segnaposto.
// Si lancia con NODE_USE_ENV_PROXY=1 (il fetch di Node da solo non passa dal proxy: «fetch failed»).
// Piano gratuito: circa 15 richieste al minuto. Più blocchi di fila → una chiamata ogni 4,5 s, altrimenti 429.
// Uso: NODE_USE_ENV_PROXY=1 node trascrivi-gemini.mjs blocco-00.mp3 [blocco-01.mp3 …]
import { readFileSync } from 'node:fs';
const MODELLO = process.env.GEMINI_TRASCRIZIONE || 'gemini-3.5-flash-lite';
const file = process.argv.slice(2);
if (!file.length) { console.error('Uso: NODE_USE_ENV_PROXY=1 node trascrivi-gemini.mjs <audio.mp3> [...]'); process.exit(2); }
for (const [i, f] of file.entries()) {
  if (i) await new Promise((r) => setTimeout(r, 4500));
  const corpo = { contents: [{ parts: [{ inlineData: { mimeType: 'audio/mp3', data: readFileSync(f).toString('base64') } },
    { text: 'Trascrivi parola per parola in italiano questo breve audio. Solo le parole dette, su una riga, niente altro. Se non si capisce scrivi ???.' }] }] };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELLO}:generateContent`,
    { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': 'segnaposto' }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(90000) });
  const j = await r.json();
  if (!r.ok) { console.error(f, r.status, JSON.stringify(j).slice(0, 300)); process.exitCode = 1; continue; }
  console.log(f, '→', j?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim());
}
