// Un comando: node creativi/stampa-2026-12/genera.mjs  → PDF + PNG in output/, copie PNG in anteprime/
import fs from 'fs'; import path from 'path';
import { chromium, AQUI } from './lib.mjs';
import { creaBorsone } from './borsone.mjs';

const out = path.join(AQUI, 'output'), ant = path.join(AQUI, 'anteprime');
for (const d of [out, ant, path.join(AQUI, 'sorgenti')]) fs.mkdirSync(d, { recursive: true });
const manifest = [];
const browser = await chromium.launch();
await creaBorsone(browser, out, manifest);
try { const { creaVolantini } = await import('./volantini.mjs'); await creaVolantini(browser, out, manifest); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
await browser.close();
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
for (const f of fs.readdirSync(out).filter(f => f.endsWith('.png'))) fs.copyFileSync(path.join(out, f), path.join(ant, f));
console.log('generati', manifest.length, 'PDF');
