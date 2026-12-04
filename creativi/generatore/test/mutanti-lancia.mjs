// La prova dei mutanti di lancia.mjs: rompe il programma apposta, un pezzo alla volta, su una COPIA, e rilancia test/lancia.test.mjs.
// Un mutante «ucciso» = almeno una prova è diventata rossa (bene). Un mutante «sopravvissuto» = tutte verdi: la prova non vede quella rottura.
//   node creativi/generatore/test/mutanti-lancia.mjs [parte-del-nome ...]     (da 20 a 30 minuti per l'elenco intero; non spende niente)
// Non gira con `node --test "…/*.test.mjs"` (il nome non finisce in .test.mjs). Il deposito non si tocca: si lavora in una cartella temporanea.
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const GEN = join(dirname(fileURLToPath(import.meta.url)), '..');
const filtro = process.argv.slice(2);

// [nome, file, da, a, nota]. «da» deve esserci una volta sola nel file, altrimenti il mutante non si applica (e lo dice).
const M = [
  // L1: il programma muore
  ['L1 senza gestore SIGHUP', 'lancia.mjs', "process.on('SIGHUP', () => interrompi('SIGHUP (terminale chiuso)', 129));", ''],
  ['L1 senza gestore degli errori di uscita (EPIPE)', 'lancia.mjs', "for (const f of [process.stdout, process.stderr]) f.on('error', () => { /* EPIPE: si va avanti */ });", ''],
  ['L1 senza gestore eccezioni non prese', 'lancia.mjs', "process.on('uncaughtException', (e) => { log('ERRORE NON PREVISTO:', e?.stack || String(e)); interrompi('errore non previsto', 3); });", ''],
  ['L1 senza gestore promesse respinte', 'lancia.mjs', "process.on('unhandledRejection', (e) => { log('PROMESSA RESPINTA:', e?.stack || String(e)); interrompi('promessa respinta', 3); });", ''],
  ['L1 l\'id non va nel blocco', 'lancia.mjs', "scriviBlocco({ id, offerta: o.id, macchina: o.machine_id, gpu: o.gpu_name });", ''],
  ['L1 il blocco non dice «noleggio in volo»', 'lancia.mjs', "scriviBlocco({ fase: 'noleggio', offerta_in_volo: o.id });", ''],
  ['L1 la chiusura può girare due volte (SIGHUP durante la chiusura esce a metà)', 'lancia.mjs', 'chiusuraP ??= chiusuraVera()', 'chiusa ? undefined : chiusuraVera()'],
  ['L1 pid riusato creduto vivo', 'lancia.mjs', "try { return /lancia/.test(readFileSync(`/proc/${pid}/cmdline`, 'latin1')); } catch { return true; }", 'return true;'],
  ['L1 pacco con script vecchi accettato', 'lancia.mjs', 'if (sha(qui) !== sha(li)) fermo(', 'if (false) fermo('],
  // L2: la scheda si difende
  ['L2 guardiano: stop invece di destroy', 'scheda/esegui.py', "['vastai', 'destroy', 'instance', cid, '--api-key', chiave]", "['vastai', 'stop', 'instance', cid, '--api-key', chiave]"],
  ['L2 guardiano: traffico vero ignorato', 'scheda/esegui.py', 'traffico = max(float(traffico), float(vero))', 'traffico = float(traffico)'],
  ['L2 guardiano: traffico vero al posto del più alto', 'scheda/esegui.py', 'traffico = max(float(traffico), float(vero))', 'traffico = float(vero)'],
  ['L2 lancia.mjs non passa il traffico vero', 'lancia.mjs', '\\nexport TRAFFICO_VERO=${Number(trafficoVero).toFixed(4)}', ''],
  ['L2 ponte.py non distrugge (GET invece di DELETE)', 'scheda/ponte.py', 'method="DELETE"', 'method="GET"'],
  ['L2 ponte.py distrugge un\'altra istanza', 'scheda/ponte.py', '"/instances/" + e["CONTAINER_ID"] + "/"', '"/instances/0/"'],
  ['L2 ponte.py senza la chiave dell\'istanza', 'scheda/ponte.py', '"Bearer " + e["CONTAINER_API_KEY"]', '"Bearer "'],
  ['L2 ponte.py silenzio di serie 40 minuti', 'scheda/ponte.py', '20 * 60', '40 * 60'],
  ['L2 ponte.py non conta le chiamate (distrugge anche se lancia.mjs chiama)', 'scheda/ponte.py', '        ultimo[0] = time.time()\n        n = int(', '        n = int('],
  ['L2 lancio.sh: il guardiano dopo apt', 'scheda/lancio.sh', 'SOLO_GUARDIANO=1 bash scheda/avvia.sh > $OUT/avvia.log 2>&1', 'true'],
  // L3
  ['L3 prezzo senza il disco', 'lancia.mjs', '(o.storage_cost * MIN_DISCO) / 720', '(o.storage_total_cost || 0)'],
  ['L3 prezzo dell\'istanza al posto del più alto', 'lancia.mjs', 'Math.max(daOfferta, prezzoIstanza)', 'prezzoIstanza'],
  // L4
  ['L4 la distruzione si arrende presto', 'lancia.mjs', 'if (atteso >= 720) return false;', 'if (atteso >= 5) return false;'],
  ['L4 Ctrl-C esce 130 anche se resta la macchina', 'lancia.mjs', 'process.exit(process.exitCode === 4 ? 4 : codice);', 'process.exit(codice);'],
  ['L4 uscita 4 tolta se restano macchine', 'lancia.mjs', "if (rimaste.length) process.exitCode = 4;", ''],
  // L5/tetto
  ['tetto raddoppiato nel controllo in corsa', 'lancia.mjs', 'if (sp > TETTO - margine)', 'if (sp > TETTO * 2 - margine)'],
  ['margine del tetto a zero', 'lancia.mjs', 'const margine = Math.min(0.2, TETTO * 0.25);', 'const margine = 0;'],
  ['traffico tolto dal conto in corsa', 'lancia.mjs', ' + costoGbVero * GB_MODELLI + costoUpVero * gbSu;', ' + costoUpVero * gbSu;'],
  ['conto in corsa col prezzo dell\'offerta', 'lancia.mjs', 'const speso = () => (secondiScorsi() / 3600) * prezzoVero', 'const speso = () => (secondiScorsi() / 3600) * sc.pieno'],
  ['credito vero non controllato in corsa', 'lancia.mjs', 'if (vero !== null && vero < CREDITO_MIN + 0.15)', 'if (false)'],
  ['ore massime non controllate', 'lancia.mjs', 'if (secondiScorsi() / 3600 > MAX_ORE)', 'if (false)'],
  ['L5 guardiano con margine di 600 s (oltre il tetto)', 'lancia.mjs', 'export MARGINE_S=0', 'export MARGINE_S=600'],
  ['L5 guardiano scaduto: la scheda sana va fra le scartate', 'lancia.mjs', 'const scadutoGuardiano = ultimoStato?.guardiano?.scade_alle && ultimoStato.guardiano.scade_alle < Date.now() / 1000;', 'const scadutoGuardiano = false;'],
  ['L5 esito.json non torna a casa a mano a mano', 'scheda/sonda.py', "r.append({'p': 'lavoro/esito.json', 'b': s.st_size, 'm': s.st_mtime})", 'pass'],
  // L6-L9
  ['L6 la scheda scartata è sempre la prima', 'lancia.mjs', 'id = r.new_contract; sc = o;', 'id = r.new_contract;'],
  ['L7 Ctrl-C non aspetta il noleggio in volo', 'lancia.mjs', 'if (inVolo) await Promise.race([inVolo.catch(() => {}), dorme(60000)]);', ''],
  ['L7 dopo il Ctrl-C si controlla una volta sola', 'lancia.mjs', 'giro < (interrotto ? 2 : 1)', 'giro < 1'],
  ['L8 il ponte senza tempo massimo', 'lancia.mjs', 'signal: AbortSignal.timeout(ms) });', 'signal: undefined });'],
  ['L8 vast.ai senza tempo massimo', 'lancia.mjs', 'signal: AbortSignal.timeout(TO(60000)),', ''],
  ['L8 lo scarico di emergenza senza scadenza', 'lancia.mjs', "if (Date.now() > scadenzaMs) { log('tempo per lo scarico finito: mi fermo qui'); return; }", ''],
  ['L8 scarico di emergenza: né scadenza fra i file né nella chiamata', 'lancia.mjs', ["if (Date.now() > scadenzaMs) { log('tempo per lo scarico finito: mi fermo qui'); return; }", 'Math.max(1, Math.min(TO(massimo), scadenzaMs - Date.now()))'], ['', 'TO(massimo)']],
  ['L9 un 429 non si riprova', 'lancia.mjs', '(r.status === 429 && k < 6) || ', ''],
  ['L9 nessun controllo «niente notizie da 30 minuti»', 'lancia.mjs', 'if (Date.now() - ultimaNotizia > 30 * 60e3 * PAUSA_X)', 'if (false)'],
  ['L9 la scheda che non si accende non va fra le scartate', 'lancia.mjs', "segnaScartata(sc, 'non si è accesa in 25 minuti'); ", ''],
  ['L9 limite di 25 minuti all\'accensione tolto', 'lancia.mjs', "if (attesa > 25 * 60 || Date.now() - t0 > 30 * 60e3)", 'if (false)'],
  ['prezzo vero troppo alto non fermato', 'lancia.mjs', 'if (prezzoVero > MAX_PREZZO * 1.25) throw', 'if (false) throw'],
  // L10 (due strati: un solo strato tolto è difesa in profondità e può sopravvivere)
  ['L10 nomi: controllo dei «..» tolto (resta il confronto dei percorsi)', 'lancia.mjs', "p.split('/').every((x) => x && x !== '.' && x !== '..')", 'true'],
  ['L10 percorso: confronto con la cartella tolto (restano i nomi)', 'lancia.mjs', 'if (!resolve(dest).startsWith(cartella + sep)) throw', 'if (false) throw'],
  ['L10 tutti e due i controlli sui nomi tolti', 'lancia.mjs', ['(!resolve(dest).startsWith(cartella + sep)) throw', "p.split('/').every((x) => x && x !== '.' && x !== '..')"], ['(false) throw', 'true']],
  ['L10 cartelle: i collegamenti non si guardano', 'lancia.mjs', "if (st) { if (st.isSymbolicLink() || !st.isDirectory()) throw new Error(`rifiuto di scrivere: ${cur} è un collegamento o non è una cartella`); } else mkdirSync(cur);", 'if (!st) mkdirSync(cur);'],
  ['L10 file: collegamento non guardato (resta O_NOFOLLOW)', 'lancia.mjs', "try { if (lstatSync(dest).isSymbolicLink()) throw new Error(`rifiuto di scrivere: ${dest} è un collegamento`); } catch (e) { if (e.code !== 'ENOENT') throw e; }", ''],
  ['L10 file: né lstat né O_NOFOLLOW', 'lancia.mjs', ["try { if (lstatSync(dest).isSymbolicLink()) throw new Error(`rifiuto di scrivere: ${dest} è un collegamento`); } catch (e) { if (e.code !== 'ENOENT') throw e; }", ' | (FS.O_NOFOLLOW || 0)'], ['', '']],
];

const copia = mkdtempSync(join(tmpdir(), 'mutanti-'));
const risultati = [];
try {
  for (const [nome, file, da, a] of M) {
    if (filtro.length && !filtro.some((f) => nome.includes(f))) continue;
    rmSync(join(copia, 'g'), { recursive: true, force: true });
    cpSync(GEN, join(copia, 'g'), { recursive: true, filter: (s) => !/__pycache__|\/lavori(\/|$)|\/collaudi(\/|$)/.test(s) });
    const dasa = Array.isArray(da) ? da : [da], asa = Array.isArray(a) ? a : [a];
    const f = join(copia, 'g', file);
    let t = readFileSync(f, 'utf8');
    let ok = true;
    dasa.forEach((x, i) => { const n = t.split(x).length - 1; if (n !== 1) { ok = false; console.log(`   (il pezzo ${i + 1} compare ${n} volte, non 1)`); } else t = t.replace(x, () => asa[i]); });
    if (!ok) { risultati.push([nome, 'NON APPLICATO']); console.log(`?? ${nome}: NON APPLICATO`); continue; }
    writeFileSync(f, t);
    const r = spawnSync('node', ['--test', join(copia, 'g', 'test', 'lancia.test.mjs')], { encoding: 'utf8', timeout: 300000 });
    const stato = r.status === 0 ? 'SOPRAVVISSUTO' : 'ucciso';
    risultati.push([nome, stato]);
    console.log(`${r.status === 0 ? '!!' : 'ok'} ${nome}: ${stato}${r.status === 0 ? '' : ` (${(r.stdout.match(/^# fail (\d+)/m) || [])[1] || '?'} prove rosse)`}`);
  }
} finally { rmSync(copia, { recursive: true, force: true }); }
const vivi = risultati.filter((x) => x[1] !== 'ucciso');
console.log(`\n${risultati.length} mutanti: ${risultati.length - vivi.length} uccisi, ${vivi.length} sopravvissuti o non applicati${vivi.length ? ': ' + vivi.map((x) => `${x[0]} [${x[1]}]`).join(' · ') : ''}`);
process.exit(vivi.length ? 1 : 0);
