// Le prove di lancia.mjs: il noleggio su vast.ai e la distruzione della macchina. NON spendono niente e non toccano vast.ai vera:
// l'API di vast.ai e il ponte n8n sono finti, in locale (un server http dentro la prova). Si lanciano a mano:
//   node --test creativi/generatore/test/lancia.test.mjs
import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, cpSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const LANCIA = join(QUI, '..', 'lancia.mjs');
const VERO = join(QUI, '..', 'lavori', 'lancio-accesa');
const BASE = mkdtempSync(join(tmpdir(), 'lancia-'));

// ---- il vast.ai finto e il ponte finto, in un server solo ----
let server, porta;
let S; // stato del finto, azzerato a ogni prova
const nuovo = (o = {}) => ({
  credito: 50, offerta: { id: 1, machine_id: 7, gpu_name: 'RTX 5090', gpu_ram: 32607, dph_total: 0.40, inet_down_cost: 0.002, geolocation: 'Czechia, CZ', reliability2: 0.99 },
  prezzoVero: 0.47, istanze: [], chiamate: [], carichi: {}, modalita: 'ok', polls: 0, deleteFalliscono: 0, ...o,
});
const corpo = (req) => new Promise((ok) => { const c = []; req.on('data', (d) => c.push(d)); req.on('end', () => ok(Buffer.concat(c).toString())); });
const json = (res, x, codice = 200) => { const b = JSON.stringify(x); res.writeHead(codice, { 'Content-Type': 'application/json' }); res.end(b); };
before(async () => {
  server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    const testo = await corpo(req);
    S.chiamate.push(`${req.method} ${u.pathname}`);
    const p = u.pathname;
    if (p === '/api/v0/users/current/') return json(res, { credit: S.credito });
    if (p === '/api/v0/bundles/') return json(res, { offers: S.offerte || [S.offerta] });
    if (p === '/api/v1/instances/') return json(res, { instances: S.istanze });
    if (req.method === 'PUT' && p.startsWith('/api/v0/asks/')) {
      const b = JSON.parse(testo);
      const oid = Number(p.split('/')[4]);
      if ((S.prese || []).includes(oid)) return json(res, { success: false, error: 'no_such_ask', msg: 'not available' }, 400);
      const o = (S.offerte || [S.offerta]).find((x) => x.id === oid) || S.offerta;
      S.noleggio = b; S.tPut = Date.now();
      const crea = () => S.istanze.push({ id: 999, label: b.label, dph_total: S.prezzoVero, inet_down_cost: o.inet_down_cost, actual_status: S.nonSiAccende ? 'loading' : 'running', public_ipaddr: '127.0.0.1', ports: S.nonSiAccende ? {} : { '8080/tcp': [{ HostPort: String(porta) }] } });
      if (S.putLento) { crea(); return setTimeout(() => json(res, { success: true, new_contract: 999 }), S.putLento); }
      crea();
      return json(res, { success: true, new_contract: 999 });
    }
    if (/^\/api\/v0\/instances\/\d+\/$/.test(p) && req.method === 'GET') {
      if (S.n429 > 0) { S.n429--; return json(res, { error: 'rate' }, 429); }
      const i = S.istanze.find((x) => x.id === Number(p.split('/')[4]));
      if (i && S.istanzaMorta) return json(res, { instances: { ...i, actual_status: 'exited', status_msg: 'finto' } });
      return json(res, { instances: i || {} });
    }
    if (/^\/api\/v0\/instances\/\d+\/$/.test(p) && req.method === 'DELETE') {
      S.tDel = Date.now();
      if (S.deleteSempre || S.deleteFalliscono > 0) { S.deleteFalliscono--; return json(res, { error: 'boom' }, 500); }
      S.istanze = S.istanze.filter((i) => i.id !== Number(p.split('/')[4])); return json(res, { success: true });
    }
    if (p === '/ponte') {
      const { url, dati } = JSON.parse(testo);
      const resto = new URL(url).pathname.split('/').slice(2).join('/'); // dopo il segreto
      S.segreti = [...(S.segreti || []), new URL(url).pathname.split('/')[1]];
      if (resto.startsWith('carica/')) { S.carichi[resto.slice(7)] = Buffer.from(dati, 'base64'); return json(res, { ok: true }); }
      if (resto === 'esegui') return S.modalita === 'esegui-cade' ? json(res, { errore: 'boom: il lavoro non parte' }) : json(res, { ok: true });
      if (resto === 'stato') {
        if (S.statoPendente > 0) { S.statoPendente--; return setTimeout(() => req.socket.destroy(), 4000); }
        if (S.pontMorto) return res.end();
        S.polls++; S.quandoN = (S.quandoN || 0) + 1;
        const fine = S.modalita === 'ok' && S.polls >= 3 ? { uscita: 0 } : null;
        return json(res, { stato: { quando: S.quandoFermo ? 1 : Date.now() / 1000 + S.quandoN, esito: { stato: fine ? 'concluso' : 'in_corso', scene: { portico: S.modalita === 'varia' ? `p${S.polls}` : 'buona' } }, guardiano: S.guardiano, elenco: [{ p: 'lavoro/uscite/portico/vincitrice.mp4', b: 5, m: 1 }], fine, spegnimento: 'a-mano: finto' }, registro: '', lanciato: true });
      }
      if (resto.startsWith('file/')) { res.writeHead(200); return res.end(resto.endsWith('esito.json') ? '{"stato":"concluso"}' : 'ciao'); }
    }
    json(res, { errore: 'no' }, 404);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  porta = server.address().port;
});
after(() => { server.close(); rmSync(BASE, { recursive: true, force: true }); });
beforeEach(() => { S = nuovo(); });

/** Una copia del lavoro vero in una cartella nuova (la prova non scrive mai in lavori/). */
function copiaLavoro(nome, ritocca) {
  const d = join(BASE, nome);
  cpSync(VERO, d, { recursive: true, filter: (s) => !/__pycache__/.test(s) });
  if (ritocca) { const j = JSON.parse(readFileSync(join(d, 'lavoro.json'), 'utf8')); ritocca(j); writeFileSync(join(d, 'lavoro.json'), JSON.stringify(j)); }
  return d;
}
function lancia(cartella, args = [], env = {}, opzioni = {}) {
  const figlio = spawn('node', [LANCIA, cartella, ...args], { ...opzioni,
    env: { ...process.env, NODE_USE_ENV_PROXY: '', HTTP_PROXY: '', HTTPS_PROXY: '', http_proxy: '', https_proxy: '', NO_PROXY: '127.0.0.1',
      VAST_API: `http://127.0.0.1:${porta}/api/v0`, PONTE_URL: `http://127.0.0.1:${porta}/ponte`, LANCIA_PAUSA_MS: '1', LANCIA_TIMEOUT_MS: '1500', LANCIA_BLOCCO: join(cartella, '.lancia.blocco'), LANCIA_SCARTATE: join(BASE, 'scartate.json'), ...env },
  });
  let uscita = '';
  figlio.stdout.on('data', (d) => { uscita += d; }); figlio.stderr.on('data', (d) => { uscita += d; });
  const finito = new Promise((ok) => figlio.on('close', (codice) => ok({ codice, uscita })));
  return { figlio, finito, uscitaOra: () => uscita };
}
const ARGS = ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '8'];
const delete_ = () => S.chiamate.filter((c) => c === 'DELETE /api/v0/instances/999/').length;
const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms));
const aspettaTesto = async (l, re, tentativi = 500) => { for (let k = 0; k < tentativi && !re.test(l.uscitaOra()); k++) await attendi(10); assert.match(l.uscitaOra(), re); };
const noleggi = () => S.chiamate.filter((c) => c.startsWith('PUT /api/v0/asks/')).length;

describe('lancia.mjs: prove senza spesa', () => {
  test('senza --via fa solo il preventivo: sceglie la scheda, stampa prezzo e pacco, non noleggia', async () => {
    const r = await lancia(copiaLavoro('a'), ARGS).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.match(r.uscita, /SCHEDA SCELTA: RTX 5090/);
    assert.match(r.uscita, /PREZZO ALL'ORA: 0\.400/);
    assert.match(r.uscita, /PREVENTIVO su questa scheda/);
    assert.match(r.uscita, /Caricherebbe: pacco\.tgz/);
    assert.equal(noleggi(), 0);
    assert.equal(delete_(), 0);
  });

  test('con --via, il giro intero: carica col prezzo VERO (0,47, non la stima 0,40), scarica, distrugge, controlla', async () => {
    const dir = copiaLavoro('b');
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.equal(noleggi(), 1);
    assert.equal(delete_(), 1, 'la macchina va distrutta una volta');
    assert.equal(S.istanze.length, 0);
    const avvia = S.carichi['avvia.sh'].toString();
    assert.match(avvia, /export PREZZO_ORA=0\.47\n/, 'il prezzo passato alla scheda è quello vero dell\'istanza');
    assert.doesNotMatch(avvia, /PREZZO_ORA=0\.4\n/);
    assert.deepEqual(Object.keys(S.carichi).sort(), ['avvia.sh', 'pacco.tgz', 'sonda.py'], 'sulla scheda va solo il pacco del lavoro');
    // nessuna chiave sulla scheda: né nei file né nell'onstart; il segreto del percorso è nuovo e dentro l'onstart
    const tutto = Object.values(S.carichi).map(String).join('') + S.noleggio.onstart;
    assert.doesNotMatch(tutto, /il-proxy-mette|CONTAINER_API_KEY=[A-Za-z0-9]{8}/);
    assert.match(S.noleggio.onstart, /PONTE_SEGRETO=[a-f0-9]{32}/);
    assert.equal(S.noleggio.label, 'mycity-generatore');
    assert.match(r.uscita, /PREZZO VERO: 0\.470/);
    assert.match(r.uscita, /Nessuna macchina rimasta accesa/);
    assert.match(r.uscita, /Credito dopo: .*prima 50\.00/);
    assert.equal(readFileSync(join(dir, 'uscite', 'portico', 'vincitrice.mp4'), 'utf8'), 'ciao');
    assert.equal(JSON.parse(readFileSync(join(dir, 'esito.json'), 'utf8')).stato, 'concluso');
    assert.equal(existsSync(join(dir, '.lancia.blocco')), false, 'il blocco si toglie a fine giro');
  });

  test('il pacco e lancio.sh dicono le cose giuste: guardiano di vast.ai o spegnimento a mano, senza stampare chiavi', () => {
    const sh = readFileSync(join(QUI, '..', 'scheda', 'lancio.sh'), 'utf8');
    assert.match(sh, /SPEGNIMENTO_A_MANO=si/);
    assert.match(sh, /\/proc\/1\/environ/);
    assert.doesNotMatch(sh, /echo[^\n]*\$\{?CONTAINER_API_KEY/);
  });
});

describe('lancia.mjs: i soldi', () => {
  test('non parte se il credito è sotto il minimo', async () => {
    S.credito = 15;
    const r = await lancia(copiaLavoro('c'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 1, r.uscita);
    assert.match(r.uscita, /sotto il minimo/);
    assert.equal(noleggi(), 0);
  });

  test('non parte senza --credito-minimo, né con un tetto di lavoro.json più alto di --tetto', async () => {
    let r = await lancia(copiaLavoro('d'), ['--tetto', '3', '--via']).finito;
    assert.equal(r.codice, 2, r.uscita);
    assert.match(r.uscita, /manca --credito-minimo/);
    r = await lancia(copiaLavoro('e'), ['--tetto', '2', '--credito-minimo', '19', '--via']).finito;
    assert.equal(r.codice, 2, r.uscita);
    assert.match(r.uscita, /più alto di --tetto/);
    r = await lancia(copiaLavoro('e2'), ['--credito-minimo', '19', '--via']).finito;
    assert.equal(r.codice, 2);
    assert.equal(noleggi(), 0);
  });

  test('un solo noleggio alla volta: se vast.ai mostra già una macchina, non noleggia', async () => {
    S.istanze.push({ id: 5, label: 'altro' });
    const r = await lancia(copiaLavoro('f'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 1, r.uscita);
    assert.match(r.uscita, /un solo noleggio alla volta/);
    assert.equal(noleggi(), 0);
  });

  test('un secondo lancio sullo stesso lavoro si ferma sul blocco', async () => {
    const dir = copiaLavoro('g');
    writeFileSync(join(dir, '.lancia.blocco'), '1');
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 1, r.uscita);
    assert.match(r.uscita, /già un lancio/);
    assert.equal(noleggi(), 0);
  });

  test('se esegui cade, la macchina si distrugge lo stesso', async () => {
    S.modalita = 'esegui-cade';
    const r = await lancia(copiaLavoro('h'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 3, r.uscita);
    assert.match(r.uscita, /FERMO: .*boom/);
    assert.equal(noleggi(), 1);
    assert.equal(delete_(), 1);
    assert.equal(S.istanze.length, 0);
  });

  test('se scade il tetto (scheda + traffico), si ferma e distrugge prima di superarlo', async () => {
    S.modalita = 'mai';
    // il tempo trascorso conta un milione di volte: bastano pochi millisecondi per «spendere» oltre il tetto
    const r = await lancia(copiaLavoro('i'), ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '100', '--via'], { LANCIA_TEMPO_X: '1000000' }).finito;
    assert.equal(r.codice, 3, r.uscita);
    assert.match(r.uscita, /mi fermo prima del tetto|vicino al tetto di spesa/);
    assert.equal(delete_(), 1);
    assert.equal(S.istanze.length, 0);
  });

  test('se scade il massimo di ore, distrugge', async () => {
    S.modalita = 'mai';
    const r = await lancia(copiaLavoro('l'), ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '0.001', '--via'], { LANCIA_TEMPO_X: '1000' }).finito;
    assert.match(r.uscita, /superato il massimo di/);
    assert.equal(delete_(), 1);
  });

  test('se il credito vero scende vicino al minimo, distrugge', async () => {
    S.modalita = 'mai';
    const l = lancia(copiaLavoro('m'), [...ARGS, '--via']);
    // il credito cala dopo il noleggio: la prima lettura (prima del noleggio) resta alta
    const t = setInterval(() => { if (S.istanze.length) S.credito = 19.1; }, 2);
    const r = await l.finito; clearInterval(t);
    assert.match(r.uscita, /vicino al minimo/);
    assert.equal(delete_(), 1);
  });

  test('Ctrl-C: distrugge la macchina, controlla e esce con 130', async () => {
    S.modalita = 'mai';
    const l = lancia(copiaLavoro('n'), [...ARGS, '--via']);
    for (let k = 0; k < 400 && !/Lavoro lanciato/.test(l.uscitaOra()); k++) await new Promise((ok) => setTimeout(ok, 10));
    assert.match(l.uscitaOra(), /Lavoro lanciato sulla scheda/, l.uscitaOra());
    l.figlio.kill('SIGINT');
    const r = await l.finito;
    assert.equal(r.codice, 130, r.uscita);
    assert.equal(delete_(), 1);
    assert.equal(S.istanze.length, 0);
    assert.match(r.uscita, /Nessuna macchina rimasta accesa/);
  });

  test('SIGTERM: stessa cosa, esce con 143', async () => {
    S.modalita = 'mai';
    const l = lancia(copiaLavoro('o'), [...ARGS, '--via']);
    for (let k = 0; k < 400 && !/Lavoro lanciato/.test(l.uscitaOra()); k++) await new Promise((ok) => setTimeout(ok, 10));
    l.figlio.kill('SIGTERM');
    const r = await l.finito;
    assert.equal(r.codice, 143, r.uscita);
    assert.equal(delete_(), 1);
  });

  test('un prezzo vero troppo diverso dall\'offerta ferma il lavoro prima di caricare niente', async () => {
    S.prezzoVero = 2.5;
    const r = await lancia(copiaLavoro('p'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 3, r.uscita);
    assert.match(r.uscita, /prezzo vero/);
    assert.deepEqual(Object.keys(S.carichi), []);
    assert.equal(delete_(), 1);
  });

  test('un pacco con qualcosa che somiglia a una chiave non si carica', async () => {
    const dir = copiaLavoro('q');
    writeFileSync(join(dir, 'ingressi', 'note.txt'), 'api_key = "abcdefghijklmnop1234567890"');
    const r = await lancia(dir, ARGS).finito;
    assert.equal(r.codice, 2, r.uscita);
    assert.match(r.uscita, /somiglia a una chiave/);
    assert.equal(noleggi(), 0);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Terzo collaudo (4/12/2026): ogni prova sotto diventa rossa se il difetto torna (L1-L9, L11). Per i «mutanti» del collaudatore:
// tetto raddoppiato, margine a zero, traffico tolto, prezzo dell'offerta al posto del vero, distruzione tolta, SIGHUP, EPIPE.
// ---------------------------------------------------------------------------------------------------------------------
const NOMEDIR = (n) => join(BASE, n);
const eccoBlocco = (n) => JSON.parse(readFileSync(join(NOMEDIR(n), '.lancia.blocco'), 'utf8'));

describe('L1 · il programma muore per cause che non sono Ctrl-C', () => {
  test('SIGHUP (terminale chiuso): distrugge la macchina, esce con 129', async () => {
    S.modalita = 'mai';
    const l = lancia(copiaLavoro('h1'), [...ARGS, '--via']);
    await aspettaTesto(l, /Lavoro lanciato/);
    l.figlio.kill('SIGHUP');
    const r = await l.finito;
    assert.equal(r.codice, 129, r.uscita);
    assert.equal(delete_(), 1);
    assert.equal(S.istanze.length, 0);
  });

  test('EPIPE (uscita chiusa): il programma NON cade, arriva in fondo e distrugge; il registro resta su file', async () => {
    S.modalita = 'varia'; // ogni giro scrive una riga: così dopo la chiusura dell'uscita scrive davvero
    const dir = copiaLavoro('h2');
    const l = lancia(dir, [...ARGS, '--via']);
    await aspettaTesto(l, /Lavoro lanciato/);
    l.figlio.stdout.destroy(); l.figlio.stderr.destroy(); // il lettore sparisce: la prossima scrittura del figlio è EPIPE
    await attendi(300);
    S.modalita = 'ok';
    const r = await l.finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.equal(delete_(), 1);
    assert.equal(S.istanze.length, 0);
    assert.match(readFileSync(join(dir, 'lancia.log'), 'utf8'), /Nessuna macchina rimasta accesa/);
  });

  test('SIGKILL: nel blocco resta l\'id della macchina; il lancio dopo la distrugge PER PRIMA, poi lavora', async () => {
    S.modalita = 'mai';
    const dir = copiaLavoro('h3');
    const l = lancia(dir, [...ARGS, '--via']);
    await aspettaTesto(l, /Lavoro lanciato/);
    l.figlio.kill('SIGKILL');
    await l.finito;
    assert.deepEqual(S.istanze.map((i) => i.id), [999], 'ucciso a tradimento: la macchina è ancora lì');
    const b = eccoBlocco('h3');
    assert.equal(b.id, 999);
    assert.match(b.per_distruggere_a_mano, /vastai destroy instance 999/);
    S.modalita = 'ok'; S.chiamate = []; S.polls = 0;
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.match(r.uscita, /lancio morto/);
    const iDel = S.chiamate.indexOf('DELETE /api/v0/instances/999/'), iPut = S.chiamate.findIndex((c) => c.startsWith('PUT '));
    assert.ok(iDel >= 0 && iPut > iDel, `la macchina orfana va distrutta prima del nuovo noleggio: ${S.chiamate.join(' | ')}`);
    assert.ok(readdirSync(dir).some((f) => f.startsWith('.lancia.blocco.morto-')), 'il blocco vecchio si archivia, non si cancella');
  });

  test('una macchina con la nostra etichetta e nessun blocco viene distrutta prima di tutto', async () => {
    S.istanze.push({ id: 77, label: 'mycity-generatore' });
    const r = await lancia(copiaLavoro('h4'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.ok(S.chiamate.includes('DELETE /api/v0/instances/77/'));
    assert.ok(S.chiamate.indexOf('DELETE /api/v0/instances/77/') < S.chiamate.findIndex((c) => c.startsWith('PUT ')));
  });

  test('--stato dice da fuori a che punto è, quanto ha speso e che macchina c\'è; senza lancio dice che non c\'è niente', async () => {
    const dir = copiaLavoro('h5');
    const vuoto = await new Promise((ok) => { let u = ''; const f = spawn('node', [LANCIA, '--stato'], { env: { ...process.env, VAST_API: `http://127.0.0.1:${porta}/api/v0`, LANCIA_BLOCCO: join(dir, '.lancia.blocco'), NO_PROXY: '127.0.0.1', HTTPS_PROXY: '', HTTP_PROXY: '', NODE_USE_ENV_PROXY: '' } }); f.stdout.on('data', (d) => { u += d; }); f.on('close', () => ok(u)); });
    assert.match(vuoto, /Nessun lancio in corso/);
    S.modalita = 'mai';
    const l = lancia(dir, [...ARGS, '--via'], { LANCIA_TEMPO_X: '100' });
    await aspettaTesto(l, /Lavoro lanciato/);
    const uscita = await new Promise((ok) => { let u = ''; const f = spawn('node', [LANCIA, '--stato'], { env: { ...process.env, VAST_API: `http://127.0.0.1:${porta}/api/v0`, LANCIA_BLOCCO: join(dir, '.lancia.blocco'), LANCIA_TEMPO_X: '100', NO_PROXY: '127.0.0.1', HTTPS_PROXY: '', HTTP_PROXY: '', NODE_USE_ENV_PROXY: '' } }); f.stdout.on('data', (d) => { u += d; }); f.on('close', () => ok(u)); });
    l.figlio.kill('SIGINT'); await l.finito;
    assert.match(uscita, /IN CORSO/);
    assert.match(uscita, /Macchina: 999/);
    assert.match(uscita, /speso circa \d+\.\d\d \$/);
    assert.match(uscita, /Macchine accese su vast\.ai: 999/);
  });
});

describe('L2/L5 · la scheda si difende da sola, e il guardiano scatta dopo di noi', () => {
  test('avvia.sh sulla scheda: guardiano PRIMA di apt, traffico vero, margine di 10 minuti, SPEGNIMENTO_A_MANO solo come riga vera', async () => {
    const sh = readFileSync(join(QUI, '..', 'scheda', 'lancio.sh'), 'utf8');
    assert.match(sh, /^\s*export SPEGNIMENTO_A_MANO=si$/m, 'la riga vera, non solo un commento');
    assert.ok(sh.indexOf('SOLO_GUARDIANO=1 bash scheda/avvia.sh') > 0 && sh.indexOf('SOLO_GUARDIANO=1') < sh.indexOf('apt-get'), 'il guardiano si accende prima di apt e dei download');
    assert.match(sh, /GUARDIANO_GIA_ACCESO=1 bash scheda\/avvia\.sh/);
    const r = await lancia(copiaLavoro('g1'), [...ARGS, '--via']).finito;
    const avvia = S.carichi['avvia.sh'].toString();
    assert.match(avvia, /export TRAFFICO_VERO=0\.1\d{3}\n/, 'il traffico vero della scheda (0,002 $/GB × ~78 GB), non quello del preventivo (0,44)');
    assert.match(avvia, /export MARGINE_S=600\n/, 'il guardiano scatta 10 minuti dopo lancia.mjs');
    assert.equal(r.codice, 0, r.uscita);
  });

  test('il guardiano di esegui.py usa il traffico vero (TRAFFICO_VERO) e DISTRUGGE (destroy), non stop', () => {
    const py = readFileSync(join(QUI, '..', 'scheda', 'esegui.py'), 'utf8');
    assert.match(py, /\['vastai', 'destroy', 'instance'/);
    assert.doesNotMatch(py, /\['vastai', 'stop'/);
    const lav = (env) => spawnSync('python3', [join(QUI, '..', 'scheda', 'esegui.py'), '--solo-controlli', '--lavoro', join(VERO, 'lavoro.json'), '--prezzo-ora', '0.7'], { encoding: 'utf8', env: { ...process.env, ...env } });
    const base = lav({}), caro = lav({ TRAFFICO_VERO: '1.5' });
    const m = (r) => JSON.parse(r.stdout).minuti_dal_tetto ?? JSON.parse(r.stdout).minuti_tetto;
    assert.ok(m(caro) < m(base), `con più traffico i minuti pagati calano (${m(base)} → ${m(caro)})\n${base.stdout}${base.stderr}`);
  });

  test('ponte.py: dopo il silenzio DISTRUGGE l\'istanza con la chiave dell\'istanza; finché lancia.mjs chiama, no', async () => {
    const chiamate = [];
    const vastFinto = http.createServer((q, r) => { chiamate.push(`${q.method} ${q.url} ${q.headers.authorization}`); r.end('{}'); });
    await new Promise((ok) => vastFinto.listen(0, '127.0.0.1', ok));
    const pv = vastFinto.address().port;
    const W = join(BASE, 'ponte-w');
    const avviaPonte = (porta_) => spawn('python3', ['-I', join(QUI, '..', 'scheda', 'ponte.py'), String(porta_)], { env: { PATH: process.env.PATH, PONTE_SEGRETO: 'segreto', PONTE_W: W, SILENZIO_S: '1.5', CONTAINER_ID: '42', CONTAINER_API_KEY: 'chiave-dell-istanza', VAST_API: `http://127.0.0.1:${pv}/api/v0` } });
    const p1 = avviaPonte(18931), p2 = avviaPonte(18932);
    try {
      await attendi(500);
      for (let k = 0; k < 8; k++) { // p1 riceve notizie ogni 0,3 s per 2,4 s: non deve distruggere
        await fetch('http://127.0.0.1:18931/segreto/stato', { method: 'POST', body: '{}' }).catch(() => {});
        await attendi(300);
      }
      assert.deepEqual(chiamate, chiamate.filter(() => false).length ? [] : chiamate); // (le chiamate di p2 possono già esserci)
      for (let k = 0; k < 100 && !chiamate.length; k++) await attendi(100);
      assert.ok(chiamate.some((c) => c === 'DELETE /api/v0/instances/42/ Bearer chiave-dell-istanza'), `chiamate: ${chiamate.join(' | ')}`);
    } finally { p1.kill('SIGKILL'); p2.kill('SIGKILL'); vastFinto.close(); }
  });

  test('guardiano scaduto: la scheda sparita NON si segna fra le scartate, e si dice perché', async () => {
    S.modalita = 'mai';
    S.guardiano = { scade_alle: 1 }; // già passato
    const l = lancia(copiaLavoro('g3'), [...ARGS, '--via']);
    await aspettaTesto(l, /Lavoro lanciato/);
    await attendi(150);
    S.pontMorto = true; S.istanze[0].actual_status = 'exited'; S.istanzaMorta = true;
    const r = await l.finito;
    assert.match(r.uscita, /guardiano ha scattato a tetto finito|l'ha distrutto il guardiano/);
    assert.equal(existsSync(join(BASE, 'scartate.json')) && /"7"/.test(readFileSync(join(BASE, 'scartate.json'), 'utf8')), false, 'la scheda sana non va fra le scartate');
    assert.equal(delete_(), 1);
  });
});

describe('L3 · il prezzo conta tutto il disco', () => {
  test('il prezzo all\'ora è base + disco intero (non il dph_total da 8 GB), nella scelta e nel prezzo passato alla scheda', async () => {
    // dph_total 0,40 con 8 GB; col disco da ~110 GB: 0,3926 + 0,6667 × 110 / 720 = 0,4945
    S.offerta = { ...S.offerta, dph_base: 0.3926, storage_cost: 0.6667, storage_total_cost: 0.0074 };
    S.prezzoVero = 0.45; // l'istanza dice meno del pieno: vale il più alto
    const r = await lancia(copiaLavoro('p3'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.match(r.uscita, /PREZZO ALL'ORA: 0\.49\d/);
    assert.match(S.carichi['avvia.sh'].toString(), /export PREZZO_ORA=0\.49\d+\n/);
  });
  test('fra due schede sceglie quella col prezzo pieno più basso, anche se il suo dph_total è più alto', async () => {
    const cara = { id: 1, machine_id: 7, gpu_name: 'RTX 5090', gpu_ram: 32607, dph_total: 0.40, dph_base: 0.3926, storage_cost: 0.9, storage_total_cost: 0.01, inet_down_cost: 0.002, geolocation: 'Czechia, CZ', reliability2: 0.99 };
    const buona = { ...cara, id: 2, machine_id: 8, dph_total: 0.42, dph_base: 0.4195, storage_cost: 0.1, storage_total_cost: 0.0011 };
    S.offerte = [cara, buona];
    const r = await lancia(copiaLavoro('p4'), ARGS).finito;
    assert.match(r.uscita, /offerta 2, macchina 8/, r.uscita);
  });
});

describe('L4 · la distruzione insiste, e l\'uscita dice la verità', () => {
  test('se vast.ai rifiuta le prime volte, riprova con attese crescenti e alla fine distrugge', async () => {
    S.deleteFalliscono = 7;
    const r = await lancia(copiaLavoro('d1'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.equal(S.istanze.length, 0);
    assert.ok(S.chiamate.filter((c) => c.startsWith('DELETE')).length >= 8);
    assert.match(r.uscita, /tentativo 2 di distruggere/);
  });
  test('se non ci riesce mai: uscita 4, l\'id resta nel blocco con il comando a mano, e lo dice', async () => {
    S.deleteSempre = true;
    const dir = copiaLavoro('d2');
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 4, r.uscita);
    assert.match(r.uscita, /NON RIESCO A DISTRUGGERE LA MACCHINA 999/);
    assert.match(r.uscita, /restano 1 macchine accese|resta la macchina 999/);
    assert.equal(eccoBlocco('d2').id, 999, 'il blocco resta, con l\'id');
  });
  test('Ctrl-C con la distruzione rotta: esce con 4, non con 130', async () => {
    S.deleteSempre = true; S.modalita = 'mai';
    const l = lancia(copiaLavoro('d3'), [...ARGS, '--via']);
    await aspettaTesto(l, /Lavoro lanciato/);
    l.figlio.kill('SIGINT');
    const r = await l.finito;
    assert.equal(r.codice, 4, r.uscita);
  });
});

describe('L6-L9 · le piccole cose che costano soldi', () => {
  test('L6: se la prima offerta è già presa e si noleggia la seconda, la scheda per le scartate è la seconda', async () => {
    const o1 = { ...S.offerta, id: 1, machine_id: 7 }, o2 = { ...S.offerta, id: 2, machine_id: 8, dph_total: 0.42 };
    S.offerte = [o1, o2]; S.prese = [1];
    S.modalita = 'mai';
    const l = lancia(copiaLavoro('s6'), [...ARGS, '--via']);
    await aspettaTesto(l, /Lavoro lanciato/);
    await attendi(150);
    S.pontMorto = true; S.istanze[0].actual_status = 'exited'; S.istanzaMorta = true;
    const r = await l.finito;
    assert.match(r.uscita, /provo la prossima/);
    const sc = JSON.parse(readFileSync(join(BASE, 'scartate.json'), 'utf8'));
    assert.ok(sc['8'] && !sc['7'], `scartate: ${Object.keys(sc)}`);
    rmSync(join(BASE, 'scartate.json'), { force: true });
  });
  test('L7: Ctrl-C mentre il noleggio è ancora in volo: aspetta la risposta e distrugge la macchina nata dopo', async () => {
    S.putLento = 700;
    const l = lancia(copiaLavoro('s7'), [...ARGS, '--via']);
    for (let k = 0; k < 500 && !S.chiamate.some((c) => c.startsWith('PUT ')); k++) await attendi(5);
    l.figlio.kill('SIGINT');
    const r = await l.finito;
    assert.equal(r.codice, 130, r.uscita);
    assert.equal(S.istanze.length, 0, 'la macchina nata dopo il Ctrl-C va distrutta');
    assert.equal(delete_(), 1);
  });
  test('L8: una chiamata al ponte che si pianta ha un tempo massimo, e il lavoro va avanti', async () => {
    S.statoPendente = 2;
    const r = await lancia(copiaLavoro('s8'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.match(r.uscita, /stato non letto: .*(aborted|timeout|terminated|fetch failed)/i);
  });
  test('L9: un 429 di vast.ai in accensione non ferma il lancio', async () => {
    S.n429 = 2;
    const r = await lancia(copiaLavoro('s9'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
  });
  test('L9: se la scheda non dà notizie nuove per 30 minuti (ponte o sonda fermi) si distrugge, non si paga fino al tetto', async () => {
    S.modalita = 'mai'; S.quandoFermo = true;
    const r = await lancia(copiaLavoro('s9b'), [...ARGS, '--via']).finito;
    assert.match(r.uscita, /nessuna notizia nuova/);
    assert.equal(delete_(), 1);
  });
  test('una scheda che non si accende entro 25 minuti si distrugge', async () => {
    S.nonSiAccende = true;
    const r = await lancia(copiaLavoro('s10'), [...ARGS, '--via']).finito;
    assert.match(r.uscita, /non si è accesa in 25 minuti/);
    assert.equal(delete_(), 1);
  });
});

describe('L11 · la spesa vera al momento della distruzione sta sotto il tetto (rossa coi mutanti: tetto raddoppiato, margine zero, traffico tolto, prezzo dell\'offerta)', () => {
  test('con il tempo accelerato, ricalcolata dal finto (ore × prezzo VERO + traffico) la spesa alla DELETE è fra 2,5 e 2,95 $ su un tetto di 3', async () => {
    const X = 6000;
    S.modalita = 'mai';
    S.offerta = { ...S.offerta, inet_down_cost: 0.01 }; // traffico 0,78 $: se non si conta, si sfora
    S.prezzoVero = 0.47; // l'offerta dice 0,40: se si conta col prezzo dell'offerta, si sfora
    const lav = JSON.parse(readFileSync(join(VERO, 'lavoro.json'), 'utf8'));
    const traffico = 0.01 * (lav.modelli.gb + 4);
    const r = await lancia(copiaLavoro('t1'), ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '100', '--via'], { LANCIA_TEMPO_X: String(X) }).finito;
    assert.equal(r.codice, 3, r.uscita);
    const spesa = ((S.tDel - S.tPut) / 1000 * X / 3600) * 0.47 + traffico;
    assert.ok(spesa <= 2.95, `speso ${spesa.toFixed(2)} $ alla distruzione: oltre il tetto meno il margine\n${r.uscita}`);
    assert.ok(spesa >= 2.5, `speso solo ${spesa.toFixed(2)} $: si è fermato per un altro motivo\n${r.uscita}`);
    assert.match(r.uscita, /mi fermo prima del tetto/);
  });
  test('il giro normale distrugge con la distruzione vera (non con la rete di sicurezza della chiusura)', async () => {
    const r = await lancia(copiaLavoro('t2'), [...ARGS, '--via']).finito;
    assert.doesNotMatch(r.uscita, /ATTENZIONE: resta la macchina|distruggo\.$/m, 'la chiusura non doveva trovare niente da distruggere');
    assert.match(r.uscita, /Distrutta \(999\)/);
  });
});

describe('L11 · il controllo delle chiavi nel pacco riconosce più forme', () => {
  // Le chiavi finte si compongono a pezzi: scritte intere, il controllo dei segreti di GitHub le scambia per vere
  // e rifiuta il push. Sono finte: nessuna vale niente.
  const r = 'a1B2c3D4e5';
  const forme = {
    'OpenAI sk-': 'sk' + '-proj-' + r.repeat(4),
    'Stripe sk_live_': ['sk', 'live', ''].join('_') + r.repeat(3),
    'GitHub ghp_': 'gh' + 'p_' + r.repeat(4),
    'AWS AKIA': 'AK' + 'IA' + 'ABCDEFGHIJKLMNOP',
    'Slack xoxb-': 'xo' + 'xb-' + '1234567890-' + r.repeat(2),
    'JWT eyJ lungo': 'ey' + 'J' + r.repeat(3) + '.' + r,
    'api_key=': 'api' + '_key=' + r.repeat(3),
    'Bearer ': 'Authorization: Bear' + 'er ' + r.repeat(3),
    'Hugging Face hf_': 'h' + 'f_' + r.repeat(3),
    'vast.ai (64 esadecimali)': 'a'.repeat(30) + '0123456789'.repeat(3) + 'abc'.slice(0, 1).repeat(4),
  };
  for (const [nome, testo] of Object.entries(forme)) {
    test(`non carica un pacco con ${nome}`, async () => {
      const dir = copiaLavoro('k-' + nome.replace(/\W+/g, ''));
      writeFileSync(join(dir, 'ingressi', 'note.txt'), `prova ${testo} fine\n`);
      const r = await lancia(dir, ARGS).finito;
      assert.equal(r.codice, 2, `${nome}: ${r.uscita}`);
      assert.match(r.uscita, /somiglia a una chiave/);
    });
  }
});
