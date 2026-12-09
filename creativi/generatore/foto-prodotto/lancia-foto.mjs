// Foto da scheda Amazon con Qwen-Image-Edit-2509 su una scheda vast.ai noleggiata: noleggia, carica, esegue i job messi in lavoro/jobs/,
// scarica in lavoro/uscite/, e DISTRUGGE la macchina (alla fine, al tetto, o su qualunque errore/segnale). Un solo noleggio.
// Uso:  NODE_USE_ENV_PROXY=1 node lancia-foto.mjs --tetto 1.00      (touch lavoro/FINE per chiudere)
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, appendFileSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { randomBytes } from 'node:crypto';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const QUI = dirname(fileURLToPath(import.meta.url));
const LAV = join(QUI, 'lavoro'), USC = join(LAV, 'uscite'), JOBS = join(LAV, 'jobs');
const ARG = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const TETTO = Number(ARG('--tetto', '1.00'));
const SOLO_PREVENTIVO = process.argv.includes('--preventivo');
const VAST = 'https://console.vast.ai/api/v0', V1 = 'https://console.vast.ai/api/v1';
const PONTE = 'https://n8n-shdy.sliplane.app/webhook/vast-ponte-335bdc829bd5d8d43ed6cde9';
const IMMAGINE = 'pytorch/pytorch:2.7.1-cuda12.8-cudnn9-runtime', PORTA = 8080, DISCO = 70, GB_TRAFFICO = 33, MARGINE = 0.10;
const ora = () => new Date().toISOString().slice(11, 19);
const log = (...a) => { const r = `[${ora()}] ${a.join(' ')}`; console.log(r); try { appendFileSync(join(LAV, 'lancia.log'), r + '\n'); } catch {} };
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
async function vast(metodo, url, corpo, tent = 3) {
  for (let k = 0; ; k++) {
    try {
      const r = await fetch(url.startsWith('http') ? url : VAST + url, { method: metodo, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer il-proxy-mette-quella-vera' }, body: corpo ? JSON.stringify(corpo) : undefined, signal: AbortSignal.timeout(60000) });
      const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = { testo: t.slice(0, 200) }; }
      if (!r.ok) { if (metodo !== 'PUT' && (r.status >= 500 || r.status === 429) && k < tent) { await dorme(3000 * 2 ** k); continue; } throw new Error(`vast ${metodo} ${url.slice(0, 50)}: ${r.status} ${t.slice(0, 200)}`); }
      return j;
    } catch (e) { if (metodo !== 'PUT' && k < tent && !/vast /.test(e.message)) { await dorme(3000 * 2 ** k); continue; } throw e; }
  }
}
const credito = async () => (await vast('GET', '/users/current/')).credit;
const macchine = async () => (await vast('GET', `${V1}/instances/`)).instances || [];
const pieno = (o) => (Number.isFinite(o.dph_base) ? o.dph_base : o.dph_total) + (o.storage_cost * DISCO) / 720;
const VEL = [[/RTX PRO 6000/, 1.2], [/H100/, 1.5], [/6000Ada|L40S/, 1], [/RTX PRO 5000/, 0.9], [/L40\b/, 0.9], [/RTX 4090/, 1], [/A40|A6000/, 0.5]];
const vel = (o) => (VEL.find(([r]) => r.test(o.gpu_name)) || [0, 0.5])[1];
const stima = (o) => ({ minuti: 14 + 14 / vel(o), get tot() { return (this.minuti / 60) * pieno(o) + GB_TRAFFICO * o.inet_down_cost; } });
async function offerte() {
  const q = { gpu_ram: { gte: 46000 }, num_gpus: { eq: 1 }, rentable: { eq: true }, rented: { eq: false }, reliability2: { gte: 0.98 }, direct_port_count: { gte: 1 }, inet_down: { gte: 2000 }, disk_space: { gte: DISCO }, cpu_ram: { gte: 48000 }, cuda_max_good: { gte: 12.8 }, dph_total: { lte: 1.0 }, type: 'on-demand', order: [['dph_total', 'asc']] };
  const j = await vast('GET', `/bundles/?q=${encodeURIComponent(JSON.stringify(q))}`);
  return (j.offers || []).filter((o) => !/\b(CN|HK|RU)\b/.test(o.geolocation || '') && /RTX PRO|L40|A40|A6000|6000Ada|RTX 4090/.test(o.gpu_name) && !/CMP/.test(o.gpu_name)).sort((a, b) => stima(a).tot - stima(b).tot);
}
let id = null, base = null, S = randomBytes(16).toString('hex'), distrutta = false, finito = false;
async function distruggi(motivo) {
  if (!id || distrutta) return;
  log(`DISTRUGGO la macchina ${id} (${motivo})`);
  for (let k = 0; k < 8; k++) {
    try { const r = await vast('DELETE', `/instances/${id}/`, null, 1); if (r.success !== false) { distrutta = true; break; } } catch (e) { log('delete:', e.message); }
    await dorme(4000 * (k + 1));
  }
  try { const m = await macchine(); log(m.length ? `ATTENZIONE: restano macchine su vast.ai v1: ${m.map((i) => i.id)}` : 'Lista v1: nessuna macchina. Sparita.'); if (m.length === 0) distrutta = true; } catch (e) { log('lista v1 non letta:', e.message); }
}
async function chiudi(motivo, codice) { await distruggi(motivo); const c = await credito().catch(() => NaN); log(`Credito dopo: ${c}`); appendFileSync(join(QUI, 'registro-foto.jsonl'), JSON.stringify({ quando: new Date().toISOString(), id, motivo, credito_dopo: c }) + '\n'); process.exit(codice); }
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => chiudi('segnale ' + s, 130));
process.on('uncaughtException', (e) => { log('ERRORE:', e.stack || e); chiudi('errore', 3); });
process.on('unhandledRejection', (e) => { log('ERRORE:', e?.stack || e); chiudi('errore', 3); });

async function ponte(percorso, dati = null, bin = false, ms = 90000) {
  for (let k = 1; ; k++) {
    try {
      const r = await fetch(PONTE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: `${base}/${S}/${percorso}`, dati }), signal: AbortSignal.timeout(ms) });
      if (!r.ok) throw new Error(`${r.status}`);
      const b = Buffer.from(await r.arrayBuffer()); if (!b.length) throw new Error('vuota');
      return bin ? b : JSON.parse(b.toString());
    } catch (e) { if (k >= 3) throw new Error(`ponte ${percorso}: ${e.message}`); await dorme(k * 6000); }
  }
}

// ---- 1. preventivo
mkdirSync(USC, { recursive: true }); mkdirSync(JOBS, { recursive: true });
const c0 = await credito(); log(`Credito prima: ${c0} $. Tetto ${TETTO} $.`);
const gia = await macchine(); if (gia.length) { log(`Macchine già accese (${gia.map((i) => i.id)}): non noleggio.`); process.exit(1); }
const of = await offerte(); log(`${of.length} offerte adatte. Prime 5:`);
for (const o of of.slice(0, 5)) log(`  ${o.id} ${o.gpu_name} ${o.geolocation} pieno ${pieno(o).toFixed(3)} $/h, traffico ${o.inet_down_cost.toFixed(4)} $/GB, ${Math.round(o.inet_down)} Mbps, stima ${stima(o).minuti.toFixed(0)} min = ${stima(o).tot.toFixed(2)} $`);
if (SOLO_PREVENTIVO) process.exit(0);
// ---- 2. noleggio
const onstart = `mkdir -p /work && echo '${gzipSync(readFileSync(join(QUI, '..', 'scheda', 'ponte.py'))).toString('base64')}' | base64 -d | gunzip > /work/ponte.py && cd /work && PONTE_SEGRETO=${S} nohup python3 ponte.py ${PORTA} > /work/ponte.log 2>&1 &`;
let sc = null;
const scelta = ARG('--offerta', null);
const lista = scelta ? [...of.filter((o) => String(o.id) === scelta), ...of.filter((o) => String(o.id) !== scelta)] : of;
for (const o of lista.slice(0, 5)) {
  const tr = GB_TRAFFICO * o.inet_down_cost, min = Math.floor(((TETTO - tr - MARGINE) / pieno(o)) * 60);
  if (min < 40) { log(`offerta ${o.id}: solo ${min} minuti col tetto: salto`); continue; }
  try {
    const r = await vast('PUT', `/asks/${o.id}/`, { client_id: 'me', image: IMMAGINE, disk: DISCO, label: 'foto-prodotto', runtype: 'ssh_direc ssh_proxy', env: { [`-p ${PORTA}:${PORTA}`]: '1' }, onstart });
    if (r.new_contract) { id = r.new_contract; sc = { o, tr, min }; break; }
  } catch (e) { log(`offerta ${o.id} non presa: ${e.message.slice(0, 120)}`); }
}
if (!id) { log('nessuna offerta noleggiata'); process.exit(2); }
const t0 = Date.now(); writeFileSync(join(LAV, 'blocco.json'), JSON.stringify({ id, t0, per_distruggere: `DELETE ${VAST}/instances/${id}/` }));
log(`NOLEGGIATA ${id}: ${sc.o.gpu_name} ${sc.o.geolocation}, ${pieno(sc.o).toFixed(3)} $/h. Il tetto paga ${sc.min} minuti (traffico stimato ${sc.tr.toFixed(2)} $, margine ${MARGINE} $).`);
const SCAD_MS = t0 + sc.min * 60000;
const prezzo = pieno(sc.o);
try {
  let ist = {};
  for (let k = 0; ; k++) {
    if (Date.now() > t0 + 10 * 60000) throw new Error('ponte non risponde dopo 10 minuti dal noleggio');
    await dorme(15000);
    try { ist = (await vast('GET', `/instances/${id}/`)).instances || {}; } catch (e) { log('stato non letto', e.message); continue; }
    const p = ist.ports?.[`${PORTA}/tcp`]?.[0]?.HostPort;
    if (/^(error|exited)/.test(ist.actual_status || '')) throw new Error(`stato ${ist.actual_status} ${ist.status_msg}`);
    if (ist.actual_status === 'running' && ist.public_ipaddr && p) { base = `http://${String(ist.public_ipaddr).trim()}:${p}`; try { const s0 = await ponte('stato', null, false, 30000); if ('lanciato' in s0) break; } catch {} }
    if (k % 4 === 0) log(`attesa: ${ist.actual_status} ${ist.status_msg || ''}`.slice(0, 120));
  }
  const pvero = Number(ist.dph_total) > 0 ? Math.max(prezzo, Number(ist.dph_total)) : prezzo;
  log(`Accesa dopo ${Math.round((Date.now() - t0) / 1000)} s. Prezzo vero ${pvero.toFixed(4)} $/h.`);
  const scadEpoch = Math.floor(SCAD_MS / 1000) + 60; // il guardiano sulla scheda scatta 1 minuto DOPO il programma
  const avvia = `#!/bin/bash\nexport SCADENZA=${scadEpoch}\n` + readFileSync(join(QUI, 'scheda', 'avvia.sh'), 'utf8');
  await ponte('carica/avvia.sh', Buffer.from(avvia).toString('base64'), false, 120000);
  await ponte('carica/lavora.py', readFileSync(join(QUI, 'scheda', 'lavora.py')).toString('base64'), false, 120000);
  await ponte('carica/pacco.tgz', readFileSync(join(LAV, 'pacco.tgz')).toString('base64'), false, 120000);
  if (!(await ponte('esegui')).ok) throw new Error('esegui non partito');
  log('Lavoro lanciato.');
  const presi = new Map(), inviati = new Set(); let ultReg = '', ultFine = null;
  for (;;) {
    await dorme(20000);
    const spesoTempo = ((Date.now() - t0) / 3600000) * pvero, cr = await credito().catch(() => null);
    if (Date.now() > SCAD_MS) { log('TETTO RAGGIUNTO (minuti pagati dal tetto finiti)'); break; }
    if (cr !== null && c0 - cr > TETTO - 0.05) { log(`credito sceso di ${(c0 - cr).toFixed(3)}: mi fermo`); break; }
    let st = null;
    try { st = await ponte('stato', null, false, 45000); } catch (e) { log('stato:', e.message); }
    if (st) {
      const reg = (st.registro || '').trim().split('\n').slice(-6).join(' | ');
      if (reg !== ultReg) { log('scheda:', reg.slice(0, 600)); ultReg = reg; }
      if (st.stato?.pronto) {
        for (const f of readdirSync(JOBS).filter((x) => /^job-.*\.json$/.test(x) && !inviati.has(x))) { await ponte(`carica/${f}`, readFileSync(join(JOBS, f)).toString('base64')); inviati.add(f); log('job inviato:', f); }
        for (const e of st.stato.elenco || []) if (presi.get(e.p) !== e.b) { try { const b = await ponte('file/' + e.p, null, true, 120000); writeFileSync(join(USC, basename(e.p)), b); presi.set(e.p, e.b); log(`scaricato ${e.p} (${b.length} byte)`); } catch (x) { log('scarico:', x.message); } }
      }
      try { const f = await ponte('file/fine.json', null, true, 20000).catch(() => null); if (f && !ultFine) { ultFine = f.toString(); log('FINE.JSON della scheda:', ultFine); break; } } catch {}
    }
    log(`min ${((Date.now() - t0) / 60000).toFixed(1)}/${sc.min}  tempo ${spesoTempo.toFixed(3)} $ + traffico ≤ ${sc.tr.toFixed(2)} $  credito ${cr?.toFixed(3)}`);
    if (existsSync(join(LAV, 'FINE'))) { log('FINE richiesta: scarico tutto e chiudo'); try { await dorme(3000); const s2 = await ponte('stato'); for (const e of s2.stato?.elenco || []) if (presi.get(e.p) !== e.b) { const b = await ponte('file/' + e.p, null, true, 120000); writeFileSync(join(USC, basename(e.p)), b); presi.set(e.p, e.b); log('scaricato', e.p); } } catch (x) { log('scarico finale:', x.message); } break; }
  }
  for (const f of ['comfy.log', 'avvia.log', 'pip.log', 'scarichi.log']) { try { writeFileSync(join(LAV, 'log-' + f), await ponte('file/' + f, null, true, 30000)); } catch {} }
  await chiudi('lavoro finito', 0);
} catch (e) { log('ERRORE:', e.message); for (const f of ['comfy.log', 'scarichi.log', 'pip.log']) { try { writeFileSync(join(LAV, 'log-' + f), await ponte('file/' + f, null, true, 20000)); } catch {} } await chiudi('errore: ' + e.message, 3); }
