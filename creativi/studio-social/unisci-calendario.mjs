#!/usr/bin/env node
// Unisce le parti di un calendario social (quella dell'AD e quella dei senior) in un calendario solo,
// in ordine di giorno e ora. Nato il 3/12/2026 per gennaio 2027.
// Uso: node unisci-calendario.mjs <uscita.json> <parte1.json> <parte2.json> ...
// Si ferma (esce 1) se due parti hanno la stessa voce (stesso id): una parte non ne copre mai un'altra.
import { readFileSync, writeFileSync } from 'node:fs';

const [uscita, ...parti] = process.argv.slice(2);
if (!uscita || !parti.length) { console.error('uso: node unisci-calendario.mjs <uscita.json> <parte1.json> [parte2.json ...]'); process.exit(2); }
const visti = new Map();
const tutte = [];
for (const p of parti) {
  const voci = JSON.parse(readFileSync(p, 'utf8'));
  for (const v of voci) {
    if (visti.has(v.id)) { console.error(`voce doppia ${v.id}: in ${visti.get(v.id)} e in ${p}`); process.exit(1); }
    visti.set(v.id, p);
    tutte.push(v);
  }
}
const peso = (v) => (v.formato === 'storia' ? 1 : 0);
tutte.sort((x, y) => x.giorno.localeCompare(y.giorno) || x.ora.localeCompare(y.ora) || peso(x) - peso(y) || x.id.localeCompare(y.id));
writeFileSync(uscita, JSON.stringify(tutte, null, 1) + '\n');
console.log(`${tutte.length} voci da ${parti.length} parti → ${uscita}`);
