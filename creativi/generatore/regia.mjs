#!/usr/bin/env node
// La regia dei video AI: il piano di un filmato si controlla PRIMA di genera.mjs e prima di spendere.
// Il metodo: .claude/skills/regia-ai/SKILL.md. La parte misurabile: lib/regia.mjs.
//
// Comandi:
//   node regia.mjs controlla <piano.json> [--json]   la regia del piano (poi: node genera.mjs controlla <piano.json>)
//   node regia.mjs tagli     <piano.json> [--json]   i secondi di ogni scena e dei tagli, per la colonna e il montaggio
// Uscita: 0 verde, 1 la regia non passa, 2 uso sbagliato o un file che non si apre.
import { readFileSync } from 'node:fs';
import { controllaRegia, tagli, MECCANISMI } from './lib/regia.mjs';

const [comando, file, ...resto] = process.argv.slice(2);
const json = resto.includes('--json');

function esci(codice, testo) {
  if (testo) (codice === 2 ? console.error : console.log)(testo);
  process.exit(codice);
}

if (!['controlla', 'tagli'].includes(comando) || !file) {
  esci(2, 'Uso: node regia.mjs controlla|tagli <piano.json> [--json]\nI meccanismi: ' + Object.keys(MECCANISMI).join(', '));
}

let piano;
try {
  piano = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  esci(2, `Non riesco a leggere ${file}: ${e.message}`);
}

if (comando === 'tagli') {
  // un piano rotto non dà tagli: prima si ripara (collaudo 11/12, m7)
  const scene = Array.isArray(piano?.scene) ? piano.scene : [];
  const rotte = scene.map((s, i) => (s && typeof s === 'object' && typeof s.secondi === 'number' && s.secondi > 0 ? null : (s?.id || `scena ${i + 1}`))).filter(Boolean);
  if (!scene.length || rotte.length) esci(1, `❌ ${file}: ${scene.length ? `scene senza secondi validi: ${rotte.join(', ')}` : 'nessuna scena'}. Prima node regia.mjs controlla e genera.mjs controlla`);
  const t = tagli(piano);
  if (json) esci(0, JSON.stringify(t, null, 2));
  const righe = t.scene.map((s) => `  ${String(s.inizio.toFixed(1)).padStart(5)} → ${String(s.fine.toFixed(1)).padStart(5)} s  ${s.id}`);
  esci(0, [`${file}: ${t.totale.toFixed(1)} s, ${t.scene.length} scene`, ...righe, `Tagli a: ${t.tagli.map((x) => x.toFixed(2)).join(', ')} s`].join('\n'));
}

const { errori, avvisi } = controllaRegia(piano);
if (json) esci(errori.length ? 1 : 0, JSON.stringify({ file, verde: !errori.length, errori, avvisi }, null, 2));
const meccanismo = piano?.regia?.meccanismo && MECCANISMI[piano.regia.meccanismo] ? ` (${piano.regia.meccanismo}: ${MECCANISMI[piano.regia.meccanismo]})` : '';
const testo = [
  `${errori.length ? '❌' : '✅'} regia di ${file}${meccanismo}`,
  ...errori.map((e) => `  ❌ ${e}`),
  ...avvisi.map((a) => `  ⚠️  ${a}`),
  errori.length ? '' : '  Il programma misura la forma della regia, non se l\'idea spiazza: quello lo giudica il direttore creativo.',
].filter(Boolean).join('\n');
esci(errori.length ? 1 : 0, testo);
