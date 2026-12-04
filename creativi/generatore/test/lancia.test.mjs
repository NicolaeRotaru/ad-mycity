// Le prove di lancia.mjs: il noleggio su vast.ai e la distruzione della macchina. NON spendono niente e non toccano vast.ai vera:
// l'API di vast.ai e il ponte n8n sono finti, in locale (un server http dentro la prova). Si lanciano a mano:
//   node --test creativi/generatore/test/lancia.test.mjs
import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, cpSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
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
  prezzoVero: 0.47, istanze: [], chiamate: [], carichi: {}, modalita: 'ok', polls: 0, ...o,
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
    if (p === '/api/v0/bundles/') return json(res, { offers: [S.offerta] });
    if (p === '/api/v1/instances/') return json(res, { instances: S.istanze });
    if (req.method === 'PUT' && p.startsWith('/api/v0/asks/')) {
      const b = JSON.parse(testo);
      S.noleggio = b;
      S.istanze.push({ id: 999, label: b.label, dph_total: S.prezzoVero, inet_down_cost: S.offerta.inet_down_cost, actual_status: 'running', public_ipaddr: '127.0.0.1', ports: { '8080/tcp': [{ HostPort: String(porta) }] } });
      return json(res, { success: true, new_contract: 999 });
    }
    if (p === '/api/v0/instances/999/' && req.method === 'GET') return json(res, { instances: S.istanze.find((i) => i.id === 999) || {} });
    if (p === '/api/v0/instances/999/' && req.method === 'DELETE') { S.istanze = S.istanze.filter((i) => i.id !== 999); return json(res, { success: true }); }
    if (p === '/ponte') {
      const { url, dati } = JSON.parse(testo);
      const resto = new URL(url).pathname.split('/').slice(2).join('/'); // dopo il segreto
      S.segreti = [...(S.segreti || []), new URL(url).pathname.split('/')[1]];
      if (resto.startsWith('carica/')) { S.carichi[resto.slice(7)] = Buffer.from(dati, 'base64'); return json(res, { ok: true }); }
      if (resto === 'esegui') return S.modalita === 'esegui-cade' ? json(res, { errore: 'boom: il lavoro non parte' }) : json(res, { ok: true });
      if (resto === 'stato') {
        S.polls++;
        const fine = S.modalita === 'ok' && S.polls >= 3 ? { uscita: 0 } : null;
        return json(res, { stato: { esito: { stato: fine ? 'concluso' : 'in_corso', scene: { portico: 'buona' } }, elenco: [{ p: 'lavoro/uscite/portico/vincitrice.mp4', b: 5, m: 1 }], fine, spegnimento: 'a-mano: finto' }, registro: '', lanciato: true });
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
function lancia(cartella, args = [], env = {}) {
  const figlio = spawn('node', [LANCIA, cartella, ...args], {
    env: { ...process.env, NODE_USE_ENV_PROXY: '', HTTP_PROXY: '', HTTPS_PROXY: '', http_proxy: '', https_proxy: '', NO_PROXY: '127.0.0.1',
      VAST_API: `http://127.0.0.1:${porta}/api/v0`, PONTE_URL: `http://127.0.0.1:${porta}/ponte`, LANCIA_PAUSA_MS: '1', ...env },
  });
  let uscita = '';
  figlio.stdout.on('data', (d) => { uscita += d; }); figlio.stderr.on('data', (d) => { uscita += d; });
  const finito = new Promise((ok) => figlio.on('close', (codice) => ok({ codice, uscita })));
  return { figlio, finito, uscitaOra: () => uscita };
}
const ARGS = ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '8'];
const delete_ = () => S.chiamate.filter((c) => c === 'DELETE /api/v0/instances/999/').length;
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
