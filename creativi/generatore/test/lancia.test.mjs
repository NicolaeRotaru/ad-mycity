// Le prove di lancia.mjs: il noleggio su vast.ai e la distruzione della macchina. NON spendono niente e non toccano vast.ai vera:
// l'API di vast.ai e il ponte n8n sono finti, in locale (un server http dentro la prova). Si lanciano a mano:
//   node --test creativi/generatore/test/lancia.test.mjs
import { test, describe, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, cpSync, readdirSync, mkdirSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { configurazione, improntaDi, timbroOra, lavoroDi } from '../lib/freni.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const LANCIA = join(QUI, '..', 'lancia.mjs');
const BASE = mkdtempSync(join(tmpdir(), 'lancia-'));
// Il lavoro di partenza lo prepara la prova stessa con «genera.mjs prepara»: lavori/ non sta nel deposito (è ignorata da git) e una copia
// vecchia lì dentro farebbe provare script che sulla scheda non andrebbero più (terzo collaudo).
const VERO = join(BASE, 'lavoro-base');
const prep = spawnSync('node', [join(QUI, '..', 'genera.mjs'), 'prepara', join(QUI, '..', 'piani', 'lancio-piacenza-accesa.json'), '--tetto', '3', '--cartella', VERO], { encoding: 'utf8' });
if (prep.status !== 0) throw new Error(`prepara non è riuscito: ${prep.stdout}${prep.stderr}`);

function attendi(ms) { return new Promise((ok) => setTimeout(ok, ms)); }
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
    if (p === '/api/v1/instances/') { if (S.elencoLentoDopoDelete && S.tDel) await attendi(S.elencoLentoDopoDelete); return json(res, { instances: S.istanze }); }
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
        (S.tStato ||= []).push(Date.now());
        if (S.statoPendente > 0) { S.statoPendente--; return setTimeout(() => req.socket.destroy(), 4000); }
        if (S.pontMorto) return res.end();
        S.polls++; S.quandoN = (S.quandoN || 0) + 1;
        const fine = S.modalita === 'ok' && S.polls >= 3 ? { uscita: 0 } : null;
        return json(res, { stato: { quando: S.quandoFermo ? 1 : Date.now() / 1000 + S.quandoN, esito: { stato: fine ? 'concluso' : 'in_corso', scene: { portico: S.modalita === 'varia' ? `p${S.polls}` : 'buona' } }, guardiano: S.guardiano, elenco: S.elenco || [{ p: 'lavoro/uscite/portico/vincitrice.mp4', b: 5, m: 1 }], fine, spegnimento: S.spegnimento ?? 'guardiano-sulla-scheda: finto' }, registro: '', lanciato: true });
      }
      if (resto.startsWith('file/')) { S.fileChiesti = [...(S.fileChiesti || []), resto.slice(5)]; (S.tFile ||= []).push(Date.now()); if (S.fileLento) await attendi(S.fileLento); res.writeHead(200); return res.end(resto.endsWith('esito.json') ? '{"stato":"concluso"}' : 'ciao'); }
    }
    json(res, { errore: 'no' }, 404);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  porta = server.address().port;
});
after(() => { for (const f of VIVI) { try { f.kill('SIGKILL'); } catch { /* già morto */ } } server.close(); rmSync(BASE, { recursive: true, force: true }); });
beforeEach(() => { S = nuovo(); });

/** Una copia del lavoro vero in una cartella nuova (la prova non scrive mai in lavori/). */
function copiaLavoro(nome, ritocca) {
  const d = join(BASE, nome);
  cpSync(VERO, d, { recursive: true, filter: (s) => !/__pycache__/.test(s) });
  if (ritocca) { const j = JSON.parse(readFileSync(join(d, 'lavoro.json'), 'utf8')); ritocca(j); writeFileSync(join(d, 'lavoro.json'), JSON.stringify(j)); }
  return d;
}
const VIVI = new Set(); // R8: nessun lancia.mjs di prova resta vivo quando le prove finiscono (uno ha scritto 17,6 GB di registro)
// I freni di spesa (lib/freni.mjs) vogliono una firma nel registro e, per il lancio lungo, una prova corta riuscita. Queste prove guardano
// altro: ogni lancio trova una firma nuova da 20 $ e una prova corta valida per il lavoro, nel registro e nella prova DELLA SUA CARTELLA
// (mai quelli veri del generatore). I freni stessi li provano cervello/test/freni-vast.test.mjs, che girano nella CI.
function preparaFreni(cartella) {
  const registro = join(cartella, 'registro-spese.jsonl'), fileProva = join(cartella, 'prova-corta-ok.json');
  const L = JSON.parse(readFileSync(join(cartella, 'lavoro.json'), 'utf8'));
  const conf = configurazione(L, { dir: join(QUI, '..') }), impronta = improntaDi(conf);
  const quando = timbroOra();
  if (!existsSync(fileProva)) {
    writeFileSync(fileProva, JSON.stringify({ versione: 1, quando, lancio: 'prova-finta', impronta, configurazione: conf, scheda: { gpu: 'RTX 5090', gpu_ram_mb: 24000 } }));
    writeFileSync(registro, JSON.stringify({ tipo: 'noleggio', fase: 'chiuso', quando, lancio: 'prova-finta', esito: 'riuscito', prova_corta_ok: true, impronta, corto: true, credito_prima: 50, credito_dopo: 50, costo: 0 }) + '\n', { flag: 'a' });
  }
  const scade = timbroOra(new Date(Date.now() + 86400000));
  // una sessione nuova a ogni lancio: le prove qui cambiano il credito finto da un caso all'altro, e una salita sarebbe una ricarica
  writeFileSync(registro, JSON.stringify({ tipo: 'firma', quando, tetto_totale: 20, lavoro: lavoroDi(L), scade, da: quando, nota: 'firma finta delle prove', nuova_sessione: true }) + '\n', { flag: 'a' });
  return { LANCIA_REGISTRO_SPESE: registro, LANCIA_PROVA_CORTA: fileProva };
}
function lancia(cartella, args = [], env = {}, opzioni = {}) {
  const freni = existsSync(join(cartella, 'lavoro.json')) ? preparaFreni(cartella) : {};
  const figlio = spawn('node', [LANCIA, cartella, ...args], { ...opzioni,
    env: { ...process.env, NODE_USE_ENV_PROXY: '', HTTP_PROXY: '', HTTPS_PROXY: '', http_proxy: '', https_proxy: '', NO_PROXY: '127.0.0.1',
      VAST_API: `http://127.0.0.1:${porta}/api/v0`, PONTE_URL: `http://127.0.0.1:${porta}/ponte`, LANCIA_PAUSA_MS: '1', LANCIA_TIMEOUT_MS: '1500', LANCIA_BLOCCO: join(cartella, '.lancia.blocco'), LANCIA_SCARTATE: join(cartella, 'scartate.json'), ...freni, ...env },
  });
  let uscita = '';
  figlio.stdout.on('data', (d) => { uscita += d; }); figlio.stderr.on('data', (d) => { uscita += d; });
  VIVI.add(figlio); const finito = new Promise((ok) => figlio.on('close', (codice) => { VIVI.delete(figlio); ok({ codice, uscita }); }));
  return { figlio, finito, uscitaOra: () => uscita };
}
const ARGS = ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '8'];
const delete_ = () => S.chiamate.filter((c) => c === 'DELETE /api/v0/instances/999/').length;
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

  test('un secondo lancio sullo stesso lavoro si ferma sul blocco del primo, che è vivo', async () => {
    S.modalita = 'mai';
    const dir = copiaLavoro('g');
    const primo = lancia(dir, [...ARGS, '--via']);
    await aspettaTesto(primo, /Lavoro lanciato/);
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 1, r.uscita);
    assert.match(r.uscita, /già un lancio/);
    assert.equal(noleggi(), 1, 'solo il primo ha noleggiato');
    primo.figlio.kill('SIGINT'); await primo.finito;
  });

  test('un blocco con un pid che ora è un altro programma (pid riusato dopo un SIGKILL) non ferma il lancio nuovo', async () => {
    const dir = copiaLavoro('g0');
    writeFileSync(join(dir, '.lancia.blocco'), JSON.stringify({ pid: 1, id: null }));
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.match(r.uscita, /lancio morto/);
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

  for (const tipo of ['eccezione', 'promessa']) {
    test(`un errore imprevisto (${tipo} non presa) a lavoro avviato: distrugge la macchina, esce con 3`, async () => {
      S.modalita = 'mai';
      const r = await lancia(copiaLavoro('h6' + tipo), [...ARGS, '--via'], { LANCIA_PROVA_ECCEZIONE: tipo }).finito;
      assert.equal(r.codice, 3, r.uscita);
      assert.equal(delete_(), 1);
      assert.equal(S.istanze.length, 0);
    });
  }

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
  test('avvia.sh sulla scheda: guardiano PRIMA di apt, traffico vero, margine unico (MARGINE_GUARDIANO_S), SPEGNIMENTO_A_MANO solo come riga vera', async () => {
    const sh = readFileSync(join(QUI, '..', 'scheda', 'lancio.sh'), 'utf8');
    assert.match(sh, /^\s*export SPEGNIMENTO_A_MANO=si$/m, 'la riga vera, non solo un commento');
    assert.ok(sh.indexOf('SOLO_GUARDIANO=1 bash scheda/avvia.sh') > 0 && sh.indexOf('SOLO_GUARDIANO=1') < sh.indexOf('apt-get'), 'il guardiano si accende prima di apt e dei download');
    assert.match(sh, /GUARDIANO_GIA_ACCESO=1 bash scheda\/avvia\.sh/);
    const r = await lancia(copiaLavoro('g1'), [...ARGS, '--via']).finito;
    const avvia = S.carichi['avvia.sh'].toString();
    assert.match(avvia, /export TRAFFICO_VERO=0\.1\d{3}\n/, 'il traffico vero della scheda (0,002 $/GB × ~78 GB), non quello del preventivo (0,44)');
    assert.match(avvia, /export MARGINE_S=0\n/, 'il guardiano scatta al tetto esatto, senza margine che lo porti oltre i dollari firmati');
    const nol = Number(avvia.match(/export NOLEGGIATA_ALLE=(\d+)\n/)[1]);
    assert.ok(Math.abs(nol - Date.now() / 1000) < 60, 'il guardiano conta dall\'ora del noleggio');
    assert.equal(r.codice, 0, r.uscita);
  });

  test('L5/R2/R7 · il guardiano VERO (esegui.py --guardiano) scatta DOPO lancia.mjs e mai oltre il tetto, col prezzo più alto ammesso; e lo stesso conto di esegui.py accetta la scheda che lancia.mjs ha accettato', async () => {
    S.prezzoVero = 1.2; // sopra il massimo di 1 $/h ma dentro il 25% che il programma tollera: prima esegui.py rifiutava quel che lancia.mjs accettava
    const r = await lancia(copiaLavoro('g5'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    const avvia = S.carichi['avvia.sh'].toString();
    const v = (n) => Number(avvia.match(new RegExp(`export ${n}=([0-9.]+)`))[1]);
    const prezzo = v('PREZZO_ORA'), traffico = v('TRAFFICO_VERO'), margine = v('MARGINE_S');
    const amb = { ...process.env, TRAFFICO_VERO: String(traffico) };
    // R7: i conti dei minuti sulla scheda danno l'ok (uscita 0) alla scheda che il programma ha accettato
    const ctl = spawnSync('python3', [join(QUI, '..', 'scheda', 'esegui.py'), '--solo-controlli', '--lavoro', join(VERO, 'lavoro.json'), '--prezzo-ora', String(prezzo)], { encoding: 'utf8', env: amb });
    assert.equal(ctl.status, 0, `esegui.py rifiuta una scheda che lancia.mjs ha accettato: ${ctl.stdout}${ctl.stderr}`);
    // R2: il guardiano vero, acceso con gli stessi numeri; si legge QUANDO scatta (scade_alle - acceso_alle), non si rifà il conto a mano
    const dir = copiaLavoro('g5g');
    const acceso = 1e9;
    const g = spawn('python3', ['-I', join(QUI, '..', 'scheda', 'esegui.py'), '--guardiano', '--lavoro', join(dir, 'lavoro.json'), '--prezzo-ora', String(prezzo), '--acceso-alle', String(acceso), '--margine-s', String(margine), '--riprova-s', '60'], { env: { ...amb, CONTAINER_ID: '', CONTAINER_API_KEY: '' }, stdio: 'ignore' });
    try {
      for (let k = 0; k < 100 && !existsSync(join(dir, 'guardiano.json')); k++) await attendi(50);
      const gj = JSON.parse(readFileSync(join(dir, 'guardiano.json'), 'utf8'));
      const guardianoS = gj.scade_alle - gj.acceso_alle; // dal noleggio (NOLEGGIATA_ALLE è la sua origine)
      const lanciaS = ((3 - 0.2 - traffico) / prezzo) * 3600; // dove lancia.mjs si ferma: tetto meno il margine di 0,2 $
      assert.ok(guardianoS - lanciaS >= 540, `il guardiano scatta solo ${Math.round(guardianoS - lanciaS)} s dopo lancia.mjs`);
      assert.ok((guardianoS / 3600) * prezzo + traffico <= 3.0001, `se lancia.mjs muore il guardiano chiude a ${((guardianoS / 3600) * prezzo + traffico).toFixed(2)} $, oltre i 3 firmati`);
    } finally { g.kill('SIGKILL'); }
  });

  test('esegui.py conta col traffico VERO passato da lancia.mjs (non il più alto): più traffico, meno minuti; meno del preventivo, più minuti; un non-numero ferma tutto', () => {
    const lav = (env) => spawnSync('python3', [join(QUI, '..', 'scheda', 'esegui.py'), '--solo-controlli', '--lavoro', join(VERO, 'lavoro.json'), '--prezzo-ora', '0.7'], { encoding: 'utf8', env: { ...process.env, ...env } });
    const m = (r) => JSON.parse(r.stdout).minuti_tetto;
    const base = lav({}), caro = lav({ TRAFFICO_VERO: '0.9' }), economico = lav({ TRAFFICO_VERO: '0.01' });
    assert.ok(m(caro) < m(base) - 30, `con più traffico i minuti pagati calano (${m(base)} → ${m(caro)})\n${base.stdout}${base.stderr}`);
    assert.ok(m(economico) > m(base) + 30, 'con il traffico vero più basso di quello del preventivo il guardiano usa quello vero: scatta dopo il programma, non prima');
    assert.notEqual(lav({ TRAFFICO_VERO: 'nan' }).status, 0, 'un traffico che non è un numero ferma tutto');
  });

  test('ponte.py: dopo il silenzio DISTRUGGE l\'istanza con la chiave dell\'istanza; finché lancia.mjs chiama, no', async () => {
    const chiamate = [];
    const vastFinto = http.createServer((q, r) => { chiamate.push(`${q.method} ${q.url} ${q.headers.authorization}`); r.end('{}'); });
    await new Promise((ok) => vastFinto.listen(0, '127.0.0.1', ok));
    const pv = vastFinto.address().port;
    const W = join(BASE, 'ponte-w');
    const avviaPonte = (porta_, id) => spawn('python3', ['-I', join(QUI, '..', 'scheda', 'ponte.py'), String(porta_)], { env: { PATH: process.env.PATH, PONTE_SEGRETO: 'segreto', PONTE_W: W + id, SILENZIO_S: '1.5', CONTAINER_ID: id, CONTAINER_API_KEY: 'chiave-' + id, VAST_API: `http://127.0.0.1:${pv}/api/v0` } });
    const attivo = avviaPonte(18931, '41'), muto = avviaPonte(18932, '42');
    try {
      await attendi(500);
      // «attivo» riceve notizie ogni 0,3 s finché «muto» (che non ne riceve) non ha distrutto la sua istanza: l'altro non deve aver distrutto la sua
      // le notizie che non arrivano si contano: se «attivo» non ne riceve nessuna, la prova non dimostra niente e diventa rossa
      let arrivate = 0, perse = 0;
      for (let k = 0; k < 100 && !chiamate.some((c) => /instances\/42\//.test(c)); k++) {
        await fetch('http://127.0.0.1:18931/segreto/stato', { method: 'POST', body: '{}' }).then(() => arrivate++, () => perse++);
        await attendi(300);
      }
      assert.ok(arrivate > 0, `nessuna notizia è arrivata al ponte «attivo» (${perse} perse): la prova non vede la differenza fra i due ponti`);
      assert.ok(chiamate.includes('DELETE /api/v0/instances/42/ Bearer chiave-42'), `chiamate: ${chiamate.join(' | ')}`);
      assert.ok(!chiamate.some((c) => /instances\/41\//.test(c)), `l'istanza che riceve notizie non va distrutta: ${chiamate.join(' | ')}`);
      // poi il silenzio arriva anche per lui
      for (let k = 0; k < 100 && !chiamate.some((c) => /instances\/41\//.test(c)); k++) await attendi(100);
      assert.ok(chiamate.includes('DELETE /api/v0/instances/41/ Bearer chiave-41'), `chiamate: ${chiamate.join(' | ')}`);
    } finally { attivo.kill('SIGKILL'); muto.kill('SIGKILL'); vastFinto.close(); }
  });

  test('R5 · ponte.py: un 200 con success falso NON è una distruzione (riprova); il filo di guardia sopravvive a una traccia che non si scrive', async () => {
    const chiamate = [], pingFalliti = [];
    const vastFinto = http.createServer((q, r) => { chiamate.push(`${q.method} ${q.url}`); const n = chiamate.length; if (n === 1) { r.writeHead(404); return r.end('{}'); } r.writeHead(200); r.end(JSON.stringify({ success: n >= 4 })); });
    await new Promise((ok) => vastFinto.listen(0, '127.0.0.1', ok));
    const W = join(BASE, 'ponte-r5');
    mkdirSync(join(W, 'out'), { recursive: true });
    mkdirSync(join(W, 'out', 'spento-per-silenzio.txt')); // una CARTELLA al posto del file di traccia: scriverlo fallisce, come con il disco pieno
    const p = spawn('python3', ['-I', join(QUI, '..', 'scheda', 'ponte.py'), '18934'], { env: { PATH: process.env.PATH, PONTE_SEGRETO: 'x', PONTE_W: W, SILENZIO_S: '0.5', CONTAINER_ID: '7', CONTAINER_API_KEY: 'k', VAST_API: `http://127.0.0.1:${vastFinto.address().port}/api/v0` } });
    try {
      // appena parte la prima distruzione, il programma «torna a chiamare» ogni 0,1 s: azzera il conto del silenzio, quindi i tentativi 2 e 3 possono venire
      // solo dal ripetersi DENTRO la distruzione (success falso = non riuscita), non da un nuovo silenzio
      for (let k = 0; k < 150 && chiamate.length < 4; k++) {
        if (chiamate.length) await fetch('http://127.0.0.1:18934/x/stato', { method: 'POST', body: '{}' }).catch((e) => { pingFalliti.push(e.message); });
        await attendi(100);
      }
      assert.deepEqual(pingFalliti, [], 'i richiami al ponte devono arrivare');
      assert.ok(chiamate.length >= 4, `con 404 e success falso doveva riprovare: ${chiamate.length} chiamate`);
      const prima = chiamate.length;
      for (let k = 0; k < 150 && chiamate.length === prima; k++) await attendi(100); // dopo un altro silenzio il filo di guardia è ancora vivo e distrugge di nuovo
      assert.ok(chiamate.length > prima, 'il filo di guardia è morto per la traccia che non si scrive');
    } finally { p.kill('SIGKILL'); vastFinto.close(); }
  });

  test('ponte.py parte con 20 minuti di silenzio di serie (non 40, non di più)', async () => {
    const W = join(BASE, 'ponte-serie');
    const p = spawn('python3', ['-I', join(QUI, '..', 'scheda', 'ponte.py'), '18933'], { env: { PATH: process.env.PATH, PONTE_SEGRETO: 'x', PONTE_W: W } });
    try {
      for (let k = 0; k < 100 && !existsSync(join(W, 'out', 'ponte-avviato.json')); k++) await attendi(50);
      assert.equal(JSON.parse(readFileSync(join(W, 'out', 'ponte-avviato.json'), 'utf8')).silenzio_s, 1200);
    } finally { p.kill('SIGKILL'); }
  });

  test('lancio.sh vero, su una scheda finta: il guardiano è già VIVO quando parte apt (prima dei download), e usa il traffico vero', async () => {
    await lancia(copiaLavoro('g6'), [...ARGS, '--via']).finito; // per avere l'avvia.sh e il pacco che lancia.mjs caricherebbe
    const W = join(BASE, 'scheda-finta'); const BIN = join(W, 'bin');
    mkdirSync(BIN, { recursive: true }); mkdirSync(join(W, 'work'), { recursive: true });
    const seSlash = (t) => t.replace(/\/work(?=[\/ "')]|$)/gm, join(W, 'work'));
    const ieri = Math.floor(Date.now() / 1000) - 600; // il noleggio è di 10 minuti fa: più vecchio dell'avvio del contenitore, e il guardiano deve contare da lì
    writeFileSync(join(W, 'work', 'avvia.sh'), seSlash(S.carichi['avvia.sh'].toString()).replace(/export NOLEGGIATA_ALLE=\d+/, `export NOLEGGIATA_ALLE=${ieri}`));
    writeFileSync(join(W, 'work', 'pacco.tgz'), S.carichi['pacco.tgz']);
    const stub = (n, corpo) => { writeFileSync(join(BIN, n), `#!/bin/sh\n${corpo}\n`, { mode: 0o755 }); };
    const LAV = join(W, 'work', 'out', 'lavoro');
    stub('apt-get', `if [ -f "${LAV}/guardiano.json" ] && kill -0 "$(python3 -c 'import json;print(json.load(open("${LAV}/guardiano.json"))["pid"])')" 2>/dev/null; then echo VIVO > "${W}/apt.txt"; else echo ASSENTE > "${W}/apt.txt"; fi`);
    stub('git', 'exit 1'); stub('pip', 'exit 0'); stub('ps', 'echo 30'); // il contenitore «parte da 30 secondi»
    const r = spawnSync('bash', [join(W, 'work', 'avvia.sh')], { encoding: 'utf8', env: { PATH: `${BIN}:${process.env.PATH}`, HOME: W, CONTAINER_ID: '', CONTAINER_API_KEY: '' }, timeout: 60000 });
    let pid = null;
    try {
      assert.equal(readFileSync(join(W, 'apt.txt'), 'utf8').trim(), 'VIVO', `il guardiano non c'era quando è partito apt\n${r.stdout}${r.stderr}`);
      const g = JSON.parse(readFileSync(join(LAV, 'guardiano.json'), 'utf8')); pid = g.pid;
      const lav = JSON.parse(readFileSync(join(LAV, 'lavoro.json'), 'utf8'));
      const trafficoVero = Number(S.carichi['avvia.sh'].toString().match(/TRAFFICO_VERO=([0-9.]+)/)[1]);
      assert.ok(Math.abs(g.pagato_s - ((lav.tetto - trafficoVero) / 0.47) * 3600) < 2, `i minuti pagati dal guardiano non usano il traffico vero: ${g.pagato_s}`);
      assert.ok(Math.abs(g.acceso_alle - ieri) < 3, `il guardiano conta dal noleggio (${ieri}), non dall'avvio del contenitore: ${g.acceso_alle}`);
    } finally { if (pid) { try { process.kill(pid, 'SIGKILL'); } catch { /* già morto */ } } }
  });

  test('sonda.py (sulla scheda) mette esito.json nell\'elenco dei file da riportare a casa, come le clip: se il guardiano distrugge la scheda resta l\'ultimo', async () => {
    const W = join(BASE, 'sonda-w'); mkdirSync(join(W, 'out', 'lavoro', 'uscite'), { recursive: true });
    writeFileSync(join(W, 'out', 'lavoro', 'esito.json'), '{"stato":"in_corso"}');
    writeFileSync(join(W, 'sonda.py'), readFileSync(join(QUI, '..', 'scheda', 'sonda.py'), 'utf8').replace(/\/work/g, W));
    const p = spawn('python3', ['-I', join(W, 'sonda.py')]);
    try {
      for (let k = 0; k < 200 && !existsSync(join(W, 'out', 'stato.json')); k++) await attendi(50);
      const st = JSON.parse(readFileSync(join(W, 'out', 'stato.json'), 'utf8'));
      assert.ok(st.elenco.some((f) => f.p === 'lavoro/esito.json'), JSON.stringify(st.elenco));
    } finally { p.kill('SIGKILL'); }
  });

  test('guardiano scaduto: la scheda sparita NON si segna fra le scartate, e si dice perché', async () => {
    S.modalita = 'mai';
    S.guardiano = { scade_alle: Date.now() / 1000 + 0.4 }; // scade fra poco; la scheda sparisce subito dopo (sensore «scaduto e ancora viva»: oltre 120 s, qui non scatta)
    const l = lancia(copiaLavoro('g3'), [...ARGS, '--via']);
    await aspettaTesto(l, /Lavoro lanciato/);
    await attendi(700);
    S.pontMorto = true; S.istanze[0].actual_status = 'exited'; S.istanzaMorta = true; // il guardiano ha scattato: la scheda non risponde più
    const r = await l.finito;
    assert.match(r.uscita, /guardiano ha scattato a tetto finito|l'ha distrutto il guardiano/);
    assert.equal(existsSync(join(BASE, 'g3', 'scartate.json')) && /"7"/.test(readFileSync(join(BASE, 'g3', 'scartate.json'), 'utf8')), false, 'la scheda sana non va fra le scartate');
    assert.equal(delete_(), 1);
  });
});

describe('R3/R4 · lo scarico nel giro ha una scadenza e guarda i soldi; la scheda senza difensore non si usa', () => {
  const sei = () => Array.from({ length: 6 }, (_, i) => ({ p: `lavoro/uscite/portico/clip-${i}.mp4`, b: 5, m: 1 }));
  test('R3 · sei file che non arrivano: il programma torna a controllare i soldi entro la scadenza dello scarico, non dopo file × tentativi', async () => {
    S.modalita = 'mai'; S.fileLento = 4000; S.elenco = sei();
    const l = lancia(copiaLavoro('r3a'), [...ARGS, '--via']);
    for (let k = 0; k < 800 && !(S.tFile || []).length; k++) await attendi(10);
    const t0 = S.tFile[0];
    for (let k = 0; k < 1000 && !(S.tStato || []).some((t) => t > t0); k++) await attendi(10);
    const dopo = (S.tStato || []).find((t) => t > t0);
    l.figlio.kill('SIGINT'); await l.finito;
    assert.ok(dopo, 'dopo lo scarico il programma non ha più riletto lo stato');
    assert.ok(dopo - t0 < 3500, `fra il primo file chiesto e il controllo seguente sono passati ${dopo - t0} ms: lo scarico non ha scadenza`);
  });
  test('R3 · la spesa che arriva al limite DURANTE lo scarico lo interrompe: i file che restano non si chiedono', async () => {
    S.modalita = 'mai'; S.fileLento = 700; S.elenco = sei();
    const r = await lancia(copiaLavoro('r3b'), ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '100', '--via'], { LANCIA_TEMPO_X: '40000' }).finito;
    assert.equal(r.codice, 3, r.uscita);
    assert.match(r.uscita, /scarico fermato: la spesa è arrivata al limite/);
    assert.equal(S.istanze.length, 0);
  });
  test('R4 · una scheda che dice «spegnimento a mano» (nessun difensore sulla scheda): il programma non va avanti, scarica e distrugge', async () => {
    S.modalita = 'mai'; S.spegnimento = 'a-mano: CONTAINER_ID/CONTAINER_API_KEY assenti';
    const r = await lancia(copiaLavoro('r4a'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 3, r.uscita);
    assert.match(r.uscita, /NON c'è un difensore/);
    assert.equal(delete_(), 1);
    assert.equal(S.istanze.length, 0);
  });
  test('R4 · il guardiano doveva aver distrutto da più di 2 minuti e la scheda risponde ancora: lo dice e distrugge il programma', async () => {
    S.modalita = 'mai'; S.guardiano = { scade_alle: Date.now() / 1000 - 600 };
    const r = await lancia(copiaLavoro('r4b'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 3, r.uscita);
    assert.match(r.uscita, /IL GUARDIANO SULLA SCHEDA DOVEVA GIÀ AVER DISTRUTTO/);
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
    S.deleteFalliscono = 10; // ogni chiamata a vast.ai riprova da sé 4 volte: 10 rifiuti sono tre chiamate di distruzione
    const r = await lancia(copiaLavoro('d1'), [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.equal(S.istanze.length, 0);
    assert.ok(S.chiamate.filter((c) => c.startsWith('DELETE')).length >= 11);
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
    const sc = JSON.parse(readFileSync(join(BASE, 's6', 'scartate.json'), 'utf8'));
    assert.ok(sc['8'] && !sc['7'], `scartate: ${Object.keys(sc)}`);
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
    S.modalita = 'mai';
    const l = lancia(copiaLavoro('s8'), [...ARGS, '--via'], { LANCIA_TIMEOUT_MS: '300' });
    await aspettaTesto(l, /Lavoro lanciato/);
    S.statoPendente = 3; // le tre prove della chiamata restano appese (4 s l'una): senza un tempo massimo il lancio aspetterebbe 12 s, col massimo di 0,3 s no
    await aspettaTesto(l, /stato non letto: .*(aborted|timeout|terminated|fetch failed)/i, 1500);
    S.modalita = 'ok';
    const r = await l.finito;
    assert.equal(r.codice, 0, r.uscita);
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

describe('L10 · una scheda in malafede non scrive fuori dalla cartella del lavoro', () => {
  const FUORI = (n) => join(BASE, n); // fuori dalla cartella del lavoro (BASE/<nome lavoro>)
  test('nomi con «..», percorsi assoluti e nomi strani: rifiutati PRIMA di chiedere il file alla scheda; i file normali arrivano', async () => {
    S.elenco = [
      { p: 'lavoro/uscite/portico/vincitrice.mp4', b: 5, m: 1 },
      { p: 'lavoro/uscite/../../fuori-1.txt', b: 5, m: 1 },
      { p: 'lavoro/uscite/portico/../../../fuori-2.txt', b: 5, m: 1 },
      { p: 'lavoro/uscite/..', b: 5, m: 1 },
      { p: join(BASE, 'fuori-3.txt'), b: 5, m: 1 },
      { p: 'lavoro/uscite/a\\..\\..\\fuori-4.txt', b: 5, m: 1 },
      { p: 'lavoro/uscite//x.txt', b: 5, m: 1 },
      { p: 'lavoro/uscite/x\0y', b: 5, m: 1 },
    ];
    const dir = copiaLavoro('l10a');
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    for (const n of ['fuori-1.txt', 'fuori-2.txt', 'fuori-3.txt', 'fuori-4.txt']) assert.equal(existsSync(FUORI(n)), false, `${n} è stato scritto fuori dalla cartella del lavoro`);
    assert.equal(readFileSync(join(dir, 'uscite', 'portico', 'vincitrice.mp4'), 'utf8'), 'ciao', 'il file normale arriva');
    assert.deepEqual((S.fileChiesti || []).filter((f) => /\.\.|fuori|\\|\0|\/\//.test(f)), [], 'i nomi cattivi non sono nemmeno stati chiesti alla scheda');
    assert.match(r.uscita, /rifiutato/);
  });
  test('una cartella di destinazione che è un collegamento (symlink) verso fuori: non si scrive attraverso', async () => {
    const dir = copiaLavoro('l10b');
    const fuori = FUORI('l10b-fuori'); mkdirSync(fuori, { recursive: true });
    symlinkSync(fuori, join(dir, 'log-scheda')); // lo scarico finale scrive esegui.log, avvia.log… in log-scheda/
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.deepEqual(readdirSync(fuori), [], 'niente è passato attraverso il collegamento');
    assert.match(r.uscita, /collegamento/);
  });
  test('un file di destinazione che è un collegamento verso un file fuori: non si sovrascrive', async () => {
    const dir = copiaLavoro('l10c');
    const fuori = FUORI('l10c-fuori.txt'); writeFileSync(fuori, 'originale');
    mkdirSync(join(dir, 'log-scheda'), { recursive: true });
    symlinkSync(fuori, join(dir, 'log-scheda', 'esegui.log'));
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.equal(readFileSync(fuori, 'utf8'), 'originale');
  });
});

describe('L9 · una scheda che non parte non si riprende, e lo scarico di emergenza ha un massimo vero', () => {
  test('una scheda che non si accende in 25 minuti finisce fra le scartate: il lancio dopo non riprende la stessa', async () => {
    S.nonSiAccende = true;
    const dir = copiaLavoro('s11');
    await lancia(dir, [...ARGS, '--via']).finito;
    const sc = JSON.parse(readFileSync(join(dir, 'scartate.json'), 'utf8'));
    assert.ok(sc['7'], `scartate: ${Object.keys(sc)}`);
    S.nonSiAccende = false; S.chiamate = [];
    const r = await lancia(dir, ARGS).finito; // preventivo: la macchina scartata non è più fra le adatte
    assert.match(r.uscita, /Nessuna scheda adatta|adatte dentro il tetto: 0/);
  });
  test('L8 · fermo per il tetto con i file della scheda che si piantano: lo scarico di emergenza si ferma alla sua scadenza e la macchina si distrugge subito', async () => {
    S.modalita = 'mai'; S.fileLento = 4000;
    S.elenco = Array.from({ length: 6 }, (_, i) => ({ p: `lavoro/uscite/portico/clip-${i}.mp4`, b: 5, m: 1 }));
    const r = await lancia(copiaLavoro('s12'), ['--tetto', '3', '--credito-minimo', '19', '--max-ore', '100', '--via'], { LANCIA_TEMPO_X: '1000000' }).finito;
    assert.equal(r.codice, 3, r.uscita);
    assert.ok(S.tDel - S.tPut < 9000, `la distruzione è arrivata dopo ${S.tDel - S.tPut} ms: lo scarico non si è fermato alla scadenza`);
    assert.equal(S.istanze.length, 0);
  });
});

describe('L1 · il pacco e la chiusura', () => {
  test('un lavoro con gli script della scheda più vecchi di quelli del generatore (guardiano che FERMA) non si lancia', async () => {
    const dir = copiaLavoro('v1');
    writeFileSync(join(dir, 'scheda', 'esegui.py'), readFileSync(join(dir, 'scheda', 'esegui.py'), 'utf8').replace('def guardiano(a):', '# copia vecchia\ndef guardiano(a):'));
    const r = await lancia(dir, ARGS).finito;
    assert.equal(r.codice, 2, r.uscita);
    assert.match(r.uscita, /copia vecchia/);
    assert.equal(noleggi(), 0);
  });
  test('un SIGHUP mentre la chiusura controlla le macchine NON fa uscire a metà: il controllo finale arriva in fondo e il blocco si toglie', async () => {
    S.elencoLentoDopoDelete = 700;
    const dir = copiaLavoro('v2');
    const l = lancia(dir, [...ARGS, '--via']);
    await aspettaTesto(l, /Distrutta \(999\)/, 1500);
    l.figlio.kill('SIGHUP');
    const r = await l.finito;
    assert.match(r.uscita, /Nessuna macchina rimasta accesa/);
    assert.match(r.uscita, /Credito dopo/);
    assert.equal(S.istanze.length, 0);
    assert.equal(existsSync(join(dir, '.lancia.blocco')), false, 'macchina distrutta e controllata: il blocco si toglie');
  });
  test('il comando scritto nella LEGGIMI (setsid nohup, uscita su file, stdin chiuso) lancia davvero e porta il giro in fondo; COME-SI-LANCIA.txt rimanda a lancia.mjs', async () => {
    const leggimi = readFileSync(join(QUI, '..', 'LEGGIMI.md'), 'utf8');
    const riga = leggimi.split('\n').find((r) => /^NODE_USE_ENV_PROXY=1 setsid nohup node lancia\.mjs lavori\/lancio-accesa .* --via > \S+ 2>&1 < \/dev\/null &$/.test(r));
    assert.ok(riga, 'la LEGGIMI deve dire il comando esatto per lanciare staccato');
    const dir = copiaLavoro('v4');
    const logFile = join(BASE, 'v4.log');
    const comando = riga.replace('NODE_USE_ENV_PROXY=1 ', '').replace('node lancia.mjs', `node ${LANCIA}`).replace('lavori/lancio-accesa', dir).replace(/> \S+ 2>&1/, `> ${logFile} 2>&1`);
    const sh = spawn('bash', ['-c', comando], { cwd: join(QUI, '..'), env: { ...process.env, NODE_USE_ENV_PROXY: '', HTTP_PROXY: '', HTTPS_PROXY: '', http_proxy: '', https_proxy: '', NO_PROXY: '127.0.0.1', VAST_API: `http://127.0.0.1:${porta}/api/v0`, PONTE_URL: `http://127.0.0.1:${porta}/ponte`, LANCIA_PAUSA_MS: '1', LANCIA_BLOCCO: join(dir, '.lancia.blocco'), LANCIA_SCARTATE: join(dir, 'scartate.json'), ...preparaFreni(dir) } });
    await new Promise((ok) => sh.on('close', ok));
    for (let k = 0; k < 1500 && !(existsSync(logFile) && /Nessuna macchina rimasta accesa/.test(readFileSync(logFile, 'utf8'))); k++) await attendi(10);
    assert.match(readFileSync(logFile, 'utf8'), /Nessuna macchina rimasta accesa/);
    assert.equal(S.istanze.length, 0);
    assert.match(readFileSync(join(dir, 'COME-SI-LANCIA.txt'), 'utf8'), /lancia\.mjs/);
  });
  test('il blocco dice «noleggio in volo» PRIMA di chiedere la macchina, così un SIGKILL proprio lì lascia una traccia', async () => {
    S.putLento = 1500;
    const dir = copiaLavoro('v3');
    const l = lancia(dir, [...ARGS, '--via']);
    for (let k = 0; k < 500 && !S.chiamate.some((c) => c.startsWith('PUT ')); k++) await attendi(5);
    const b = eccoBlocco('v3');
    assert.equal(b.fase, 'noleggio');
    l.figlio.kill('SIGKILL'); await l.finito;
    // il lancio dopo trova la macchina nata dopo il SIGKILL, per etichetta, e la distrugge
    await attendi(1600);
    assert.equal(S.istanze.length, 1);
    S.putLento = 0; S.chiamate = [];
    const r = await lancia(dir, [...ARGS, '--via']).finito;
    assert.equal(r.codice, 0, r.uscita);
    assert.ok(S.chiamate.includes('DELETE /api/v0/instances/999/'));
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
