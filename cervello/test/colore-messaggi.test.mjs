// Prova grande dei senior, 10/12/2026: i senior provati non devono più trovare scritto nel loro mansionario che
// un messaggio a un cliente o a un negozio vero è giallo. Rossa sui mansionari di prima (9 sbagli in sette senior),
// verde dopo la correzione. La prova del comportamento resta la riprova del senior in una sessione nuova.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { righeSbagliate } from '../colore-messaggi.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'colore-messaggi.mjs');
const PROVATI = 'content-social,dispute,analista,contabilita,account-negozi,onboarding-negozi,vendite';

test('AR-1439 — i sette senior corretti non chiamano più giallo un messaggio a un negozio o a un cliente', () => {
  const r = spawnSync(process.execPath, [SCRIPT, '--solo', PROVATI], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout);
});

test('AR-1439 — la riga di prima di account-negozi viene trovata (il controllo diventa rosso)', () => {
  const vecchia = '- 🟡 **Fai e avvisi**: contattare un commerciante reale (check-in, win-back negozio';
  assert.equal(righeSbagliate(vecchia).length, 1);
  const dir = mkdtempSync(join(tmpdir(), 'colore-'));
  writeFileSync(join(dir, 'finto.md'), `# finto\n${vecchia}\n`);
  const r = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8', env: { ...process.env, COLORE_MESSAGGI_DIR: dir } });
  assert.equal(r.status, 1);
});

test('una riga che dice rosso, o una fattura, non è un falso allarme', () => {
  assert.equal(righeSbagliate('- 🔴 anche i messaggi: scrivere a un cliente o a un negozio vero è rosso, mai 🟡').length, 0);
  assert.equal(righeSbagliate('- 🟡 Emettere/inviare una fattura reale (verso cliente o venditore)').length, 0);
});
