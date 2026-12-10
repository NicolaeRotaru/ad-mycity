#!/usr/bin/env node
// 🎨 COLORE DEI MESSAGGI — trova i mansionari che chiamano «giallo» un messaggio a un cliente o a un negozio vero.
//
// PERCHÉ ESISTE. Prova grande dei senior del 10/12/2026: 9 messaggi a negozi o clienti veri segnati 🟡 da sette senior,
// mentre CLAUDE.md li vuole 🔴 («scrivere a clienti o negozi reali»). La causa era scritta nei mansionari stessi:
// righe come «🟡 Fai e avvisi: contattare un commerciante reale». Un senior obbedisce al suo mansionario.
//
// COSA FA. Legge .claude/agents/*.md e segnala ogni riga che mette 🟡 accanto a un contatto con una persona vera
// (contattare, messaggio, WhatsApp, chiamata…) rivolto a clienti, negozi, titolari, rider o candidati, senza dire 🔴.
// Uscita 1 se ne trova. Con --solo a,b,c guarda solo quei senior. È un controllo sul testo che guida il senior:
// la prova del comportamento resta la riprova del senior (consegne/audit/2026-12-10-prova-senior/).
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RADICE = join(dirname(fileURLToPath(import.meta.url)), '..');
const CARTELLA = process.env.COLORE_MESSAGGI_DIR || join(RADICE, '.claude/agents');
const CONTATTO = /(contatt|messagg|whatsapp|scriver|inviare|chiamat|telefonat)/i;
const PERSONA = /(client|negoz|titolar|commerciant|negozian|venditor|rider|candidat)/i;
// Una fattura o una nota di credito è un documento fiscale: il suo colore lo decide la contabilità, non questa regola.
const DOCUMENTO = /(fattura|nota di credito)/i;

// AR-1439: la riga che il controllo cerca è un 🟡 accanto a un contatto con una persona vera, senza 🔴 sulla stessa riga.
export function righeSbagliate(testo) {
  return testo.split('\n')
    .map((riga, i) => ({ riga, n: i + 1 }))
    .filter(({ riga }) => riga.includes('🟡') && !riga.includes('🔴') && !DOCUMENTO.test(riga) && CONTATTO.test(riga) && PERSONA.test(riga));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf('--solo');
  const solo = i > 0 ? new Set(process.argv[i + 1].split(',')) : null;
  const trovate = [];
  for (const f of readdirSync(CARTELLA).filter((f) => f.endsWith('.md')).sort()) {
    if (solo && !solo.has(f.replace(/\.md$/, ''))) continue;
    for (const r of righeSbagliate(readFileSync(join(CARTELLA, f), 'utf8'))) trovate.push(`${f}:${r.n}  ${r.riga.trim().slice(0, 140)}`);
  }
  if (trovate.length) {
    console.log(`❌ AR-1439 · ${trovate.length} righe chiamano giallo un messaggio a una persona vera (CLAUDE.md: è rosso):`);
    for (const t of trovate) console.log('   ' + t);
    process.exit(1);
  }
  console.log('✅ nessun mansionario chiama giallo un messaggio a un cliente o a un negozio vero');
}
