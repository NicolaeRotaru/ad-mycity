#!/usr/bin/env node
// Il generatore di video di MyCity: dal piano del reel al reel montato e controllato.
// Nicola, 4/12/2026: «l'obbiettivo di questa sessione è creare il generatore di video ai più avanzato che ci sia».
// Non si addestra un modello nuovo: si orchestra il meglio dei modelli aperti come fanno i generatori migliori
// (regia, più varianti per scena, un giudice automatico, il passaggio pieno sulle scene eroe, l'ingrandimento,
// il montaggio coi suoni veri e il controllo della forma). Leggi LEGGIMI.md.
//
// Comandi:
//   node genera.mjs controlla   <piano.json>
//   node genera.mjs prepara     <piano.json> --tetto <dollari> [--cartella <dir>]   prepara il lavoro per la scheda (🔴 accenderla)
//                               [--prova-corta <scena>]   la prova corta: una scena con ogni passo del lancio lungo (lancia.mjs la vuole prima)
//   node genera.mjs monta       <piano.json> --uscite <dir> --uscita <reel.mp4> [--esito esito.json] [--accetta-da-rifare scena,scena]
//                                                                                   montaggio + controllo della forma
//   node genera.mjs prova-finta <piano.json> [--cartella <dir>]                     tutta la catena senza scheda e senza spendere
// Uscita: 0 tutto bene, 1 il piano o il reel non passano, 2 uso sbagliato o un pezzo che non parte.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, mkdtempSync, renameSync } from 'node:fs';
import { join, resolve, dirname, relative, isAbsolute } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { controllaPiano } from './lib/piano.mjs';
import { preparaLavoro } from './lib/lavoro.mjs';
import { controllaTetto, leggiTetto, controllaPrezzoOra, controllaMinuti } from './lib/conto.mjs';
import { controllaGrafo } from './lib/comfy.mjs';
import { monta, controllaReel, controllaFile, NonSiMonta } from './lib/montaggio.mjs';
import { stimaProvaCorta } from './lib/freni.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));

function leggiPiano(file) {
  const percorso = resolve(file);
  if (!existsSync(percorso)) throw new Uso(`il piano ${file} non esiste`);
  return { piano: JSON.parse(readFileSync(percorso, 'utf8')), cartellaPiano: dirname(percorso) };
}
class Uso extends Error {}

/** Il piano e poi i suoi file (riprese vere, suoni): un file che manca è un avviso, uno sbagliato è un errore. */
function stampaControllo(piano, cartellaPiano) {
  const { errori, avvisi } = controllaPiano(piano);
  if (!errori.length && cartellaPiano) {
    const f = controllaFile(piano, cartellaPiano);
    errori.push(...f.errori); avvisi.push(...f.avvisi);
  }
  for (const e of errori) console.log(`❌ ${e}`);
  for (const a of avvisi) console.log(`⚠️  ${a}`);
  if (!errori.length) console.log(`✅ il piano «${piano.id}» si può generare (${piano.scene.length} scene, ${piano.scene.reduce((a, s) => a + s.secondi, 0)} s)`);
  return errori.length === 0;
}

/** esito.json della scheda: accanto alla cartella delle uscite, se non si dice altro. */
function leggiEsito(uscite, file) {
  const percorso = resolve(file || join(dirname(resolve(uscite)), 'esito.json'));
  return existsSync(percorso) ? JSON.parse(readFileSync(percorso, 'utf8')) : null;
}

/** Il risultato del controllo della forma, in una riga. */
function stampaForma(c, reel) {
  const rossi = c.referto?.rossi || [];
  console.log(`${c.verde ? '✅ forma verde' : '❌ forma rossa'}: ${reel}${c.motivo ? ` · ${c.motivo}` : ''}`);
  for (const x of rossi) console.log(`   ❌ ${x.regola}: ${x.testo}`);
  return c.verde ? 0 : 1;
}

/**
 * Una cartella che ha già l'esito di un giro NON si sovrascrive in silenzio con un lavoro diverso (collaudo del 4/12, N6):
 * la scheda troverebbe le clip già fatte e non le rifarebbe, con un prompt cambiato nel frattempo. Se il lavoro nuovo
 * non è lo stesso (clip e giudizio diversi) il vecchio esito, le uscite e il vecchio lavoro.json vanno in
 * archivio-<data>/ nella stessa cartella: si archivia, non si cancella.
 */
function archiviaSeDiverso(lavoro, cartella) {
  const esito = join(cartella, 'esito.json'), uscite = join(cartella, 'uscite'), vecchio = join(cartella, 'lavoro.json');
  if (!existsSync(esito) && !existsSync(uscite)) return;
  const firma = (l) => JSON.stringify([l?.clip, l?.clip_piene, l?.immagini, l?.ingressi,
    Object.fromEntries(Object.entries(l?.giudizio?.scene || {}).map(([id, g]) => [id, { ...g }]))]);
  let stesso = false;
  try { stesso = existsSync(vecchio) && firma(JSON.parse(readFileSync(vecchio, 'utf8'))) === firma(lavoro); } catch { stesso = false; }
  if (stesso) return;
  const ora = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
  const arch = join(cartella, `archivio-${ora}`);
  mkdirSync(arch, { recursive: true });
  for (const f of ['esito.json', 'uscite', 'lavoro.json', 'referto-prova-finta.json']) if (existsSync(join(cartella, f))) renameSync(join(cartella, f), join(arch, f));
  console.log(`🗄️  la cartella aveva già l'esito di un lavoro diverso: spostato in ${arch} (non si cancella niente)`);
}

/** Scrive la cartella del lavoro: lavoro.json, gli script della scheda, il giudice e le foto di partenza. */
export function scriviLavoro(lavoro, cartella, cartellaPiano) {
  archiviaSeDiverso(lavoro, cartella);
  for (const d of ['', 'ingressi', 'scheda', 'giudice']) mkdirSync(join(cartella, d), { recursive: true });
  for (const f of ['scheda/avvia.sh', 'scheda/esegui.py', 'giudice/giudice.py']) copyFileSync(join(QUI, f), join(cartella, f));
  for (const i of lavoro.ingressi) {
    const da = resolve(cartellaPiano, i.da);
    if (!existsSync(da)) throw new Uso(`manca la foto ${i.da}`);
    copyFileSync(da, join(cartella, 'ingressi', i.come));
  }
  for (const g of [...lavoro.immagini, ...lavoro.clip, ...lavoro.clip_piene]) {
    const err = controllaGrafo(g.grafo);
    if (err.length) throw new Error(`grafo ${g.prefisso} sbagliato: ${err.join('; ')}`);
  }
  writeFileSync(join(cartella, 'lavoro.json'), JSON.stringify(lavoro, null, 2));
  writeFileSync(join(cartella, 'COME-SI-LANCIA.txt'), [
    `Lavoro ${lavoro.id} · preventivo ${lavoro.preventivo.totale} $ (stima) · tetto firmato ${lavoro.tetto ?? 'NESSUNO: questo lavoro non gira sulla scheda'} $`,
    'Sulla scheda, dalla cartella del lavoro:',
    '  bash scheda/avvia.sh',
    '  python3 scheda/esegui.py --lavoro lavoro.json --comfy /workspace/ComfyUI --prezzo-ora <dollari all\'ora della scheda noleggiata>',
    'Per il lancio vero NON si fa a mano: lo fa lancia.mjs (noleggia, carica, segue, scarica, DISTRUGGE la scheda), staccato dal terminale:',
    `  cd creativi/generatore && NODE_USE_ENV_PROXY=1 setsid nohup node lancia.mjs lavori/${lavoro.id} --tetto ${lavoro.tetto ?? '<dollari>'} --credito-minimo <dollari> --via > lancio-${lavoro.id}.log 2>&1 < /dev/null &`,
    '  (🔴 spesa vera: serve la firma di Nicola. Senza --via fa solo il preventivo. Guardalo con: node lancia.mjs --stato. Dettagli in LEGGIMI.md.)',
    `  Prima del lancio lungo (più di 2 clip): la firma di Nicola nel registro, per questo lavoro e con una scadenza (node lancia.mjs --firma <dollari> --lavoro ${lavoro.prova_corta_di || lavoro.id} --scade "AAAA-MM-GG HH:MM" --nota "…"), poi la prova corta riuscita sulla stessa configurazione (genera.mjs prepara … --prova-corta <scena>, poi lancia.mjs). La spesa: node lancia.mjs --spese`,
    'esegui.py si ferma da solo quando finiscono i minuti che il tetto concede (tolti preparazione e chiusura).',
    'Uscita 0: tutte le scene buone. Uscita 1: qualche scena da rifare o mancante (lo dice). Uscita 2: niente tetto o tetto superato.',
    'Poi si riportano a casa uscite/ ed esito.json e si monta con: node genera.mjs monta <piano> --uscite uscite --uscita reel.mp4',
    '',
  ].join('\n'));
}

function preventivoLeggibile(p) {
  return `${p.totale} $ (ore ${p.costoOre} $ + traffico ${p.costoTraffico} $), circa ${p.minuti} minuti di scheda: ${p.nota}`;
}

// --- prova finta -------------------------------------------------------------------------------------------------
const ff = (args) => execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args]);

/** Le controfigure: file finti al posto di foto, riprese e audio che ancora non ci sono. Mai da pubblicare. */
export function controfigure(piano, cartellaPiano, cartella) {
  const dir = join(cartella, 'controfigure');
  mkdirSync(dir, { recursive: true });
  const nuovo = JSON.parse(JSON.stringify(piano));
  const sostituite = [];
  const manca = (f) => !f || !existsSync(resolve(cartellaPiano, f));
  nuovo.scene.forEach((s, i) => {
    if (s.tipo === 'genera' && s.immagine && manca(s.immagine)) {
      const f = join(dir, `${s.id}-foto.png`);
      ff(['-f', 'lavfi', '-i', `gradients=s=720x1280:seed=${i + 7}:speed=0`, '-frames:v', '1', '-vf', 'noise=alls=30:allf=0', f]);
      sostituite.push(`${s.immagine} → ${f}`); s.immagine = f;
    }
    if (s.tipo === 'vero' && manca(s.video)) {
      const f = join(dir, `${s.id}-ripresa.mp4`);
      const durata = (s.da ?? 0) + s.secondi + 0.5;
      ff(['-f', 'lavfi', '-i', `gradients=s=1080x1920:seed=${i + 50}:speed=0.02:d=${durata}:r=30`, '-vf', 'noise=alls=20:allf=t',
        '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', f]);
      sostituite.push(`${s.video} → ${f}`); s.video = f;
    }
    if (s.suono === 'ripresa' && s.tipo === 'vero' && sostituite.some((x) => x.endsWith(`${s.id}-ripresa.mp4`))) {
      // la ripresa finta non ha suono: le si mette sotto un rumore leggero, come il suono di una bottega
      const f = join(dir, `${s.id}-ripresa-con-suono.mp4`);
      ff(['-i', s.video, '-f', 'lavfi', '-i', `anoisesrc=c=pink:a=0.08:seed=${i}`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-shortest', f]);
      s.video = f;
    } else if (s.suono && s.suono !== 'ripresa' && manca(s.suono)) {
      const f = join(dir, `${s.id}-suono.wav`);
      ff(['-f', 'lavfi', '-i', `anoisesrc=d=${s.secondi}:c=pink:a=0.05:seed=${i}`, '-ac', '2', '-ar', '48000', f]);
      sostituite.push(`${s.suono} → ${f}`); s.suono = f;
    }
  });
  const totale = piano.scene.reduce((a, s) => a + s.secondi, 0);
  if (nuovo.musica && manca(nuovo.musica)) {
    const f = join(dir, 'musica.wav');
    ff(['-f', 'lavfi', '-i', `aevalsrc=0.12*sin(2*PI*220*t)*(0.6+0.4*sin(2*PI*2*t))+0.08*sin(2*PI*330*t)|0.12*sin(2*PI*277*t)*(0.6+0.4*sin(2*PI*2*t))+0.08*sin(2*PI*440*t):s=48000:d=${totale + 1}`, f]);
    sostituite.push(`${nuovo.musica} → ${f}`); nuovo.musica = f;
  }
  if (nuovo.voce && manca(nuovo.voce)) {
    const f = join(dir, 'voce.wav');
    ff(['-f', 'lavfi', '-i', `anoisesrc=d=${Math.max(1, totale - 1)}:c=brown:a=0.3:seed=3`, '-af', 'bandpass=f=900:w=1200,volume=2', '-ac', '2', '-ar', '48000', f]);
    sostituite.push(`${nuovo.voce} → ${f}`); nuovo.voce = f;
  }
  return { piano: nuovo, sostituite };
}

async function aspettaComfy(url, secondi = 20) {
  for (let i = 0; i < secondi * 10; i++) {
    try { const r = await fetch(`${url}/system_stats`); if (r.ok) return; } catch { /* non ancora */ }
    await new Promise((ok) => setTimeout(ok, 100));
  }
  throw new Error(`il ComfyUI finto non risponde su ${url}`);
}

async function provaFinta(file, opz) {
  const { piano, cartellaPiano } = leggiPiano(file);
  if (!stampaControllo(piano, cartellaPiano)) return 1;
  const cartella = resolve(opz.cartella || mkdtempSync(join(tmpdir(), `prova-finta-${piano.id}-`)));
  const cf = controfigure(piano, cartellaPiano, cartella);
  if (cf.sostituite.length) console.log(`🎭 controfigure al posto dei file che mancano (il reel NON è da pubblicare):\n   ${cf.sostituite.join('\n   ')}`);
  const lavoro = preparaLavoro(cf.piano, { tetto: null });
  scriviLavoro(lavoro, cartella, cartellaPiano);
  console.log(`💶 con una scheda vera costerebbe ${preventivoLeggibile(lavoro.preventivo)}`);

  const porta = 8200 + Math.floor(Math.random() * 600);
  const url = `http://127.0.0.1:${porta}`;
  const comfy = join(cartella, 'comfy');
  const servizio = spawn('python3', [join(QUI, 'prova', 'comfy_finto.py'), '--comfy', comfy, '--porta', String(porta)], { stdio: ['ignore', 'ignore', 'inherit'] });
  try {
    await aspettaComfy(url);
    // --prova-finta: il lavoro della prova non ha un tetto, e la scheda vera lo rifiuterebbe (collaudo del 4/12, G5)
    const r = spawnSync('python3', [join(cartella, 'scheda', 'esegui.py'), '--lavoro', join(cartella, 'lavoro.json'), '--comfy', comfy,
      '--url', url, '--salta-scarico', '--prova-finta', '--pausa', '0.2', '--attesa-max', '300'], { cwd: cartella, stdio: 'inherit' });
    if (r.status !== 0 && r.status !== 1) { console.log('❌ la scheda (finta) si è fermata: guarda i messaggi sopra'); return 1; }
  } finally {
    servizio.kill();
  }
  const esito = JSON.parse(readFileSync(join(cartella, 'esito.json'), 'utf8'));
  for (const [scena, s] of Object.entries(esito.scene)) {
    const voti = (s.voti || []).map((v) => `${v.file} ${v.voto}`).join(' · ');
    console.log(`🎬 ${scena}: ${s.stato} · vince ${s.vincitrice ?? 'nessuna'} (${s.voto ?? '—'}) · ingrandita con ${s.ingrandita ?? 'niente'}${voti ? ` · varianti: ${voti}` : ''}${s.piena ? ` · piena ${s.piena.voto ?? s.piena.errore}` : ''}`);
  }
  const reel = join(cartella, 'reel-prova-finta.mp4');
  try {
    monta(cf.piano, { cartellaPiano, uscite: join(cartella, 'uscite'), uscita: reel, filigrana: 'PROVA FINTA', esito, accetta: opz.accetta });
  } catch (e) {
    if (!(e instanceof NonSiMonta)) throw e;
    for (const x of e.errori) console.log(`❌ ${x}`);
    writeFileSync(join(cartella, 'referto-prova-finta.json'), JSON.stringify({ esito, controllo: null, montato: false, errori: e.errori, controfigure: cf.sostituite }, null, 2));
    return 1;
  }
  const c = controllaReel(reel);
  const codice = stampaForma(c, reel);
  writeFileSync(join(cartella, 'referto-prova-finta.json'), JSON.stringify({ esito, controllo: c.referto, montato: true, verde: c.verde, controfigure: cf.sostituite }, null, 2));
  return codice;
}

// --- comandi -----------------------------------------------------------------------------------------------------
function opzioni(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) throw new Uso(`${a} vuole un valore`);
      o[a.slice(2)] = v; i++;
    } else o._.push(a);
  }
  // le scene da rifare accettate a mano, separate da virgole
  o.accetta = o['accetta-da-rifare'] ? o['accetta-da-rifare'].split(',').map((x) => x.trim()).filter(Boolean) : [];
  return o;
}

async function principale(argv) {
  const [comando, ...resto] = argv;
  const o = opzioni(resto);
  const file = o._[0];
  if (!comando || !file) throw new Uso('uso: node genera.mjs controlla|prepara|monta|prova-finta <piano.json> [opzioni] (vedi LEGGIMI.md)');
  if (comando === 'controlla') { const { piano, cartellaPiano } = leggiPiano(file); return stampaControllo(piano, cartellaPiano) ? 0 : 1; }
  if (comando === 'prepara') {
    const { piano, cartellaPiano } = leggiPiano(file);
    if (!stampaControllo(piano, cartellaPiano)) return 1;
    const tetto = leggiTetto(o.tetto); // «2,5» vale come 2.5 (G17)
    // il prezzo all'ora della scheda che si noleggia: il preventivo e i minuti si contano a quel prezzo, non a quello di serie (collaudo bis, S6)
    const prezzoOra = o['prezzo-ora'] === undefined ? undefined : leggiTetto(o['prezzo-ora']);
    if (prezzoOra !== undefined) {
      const errPrezzo = controllaPrezzoOra(prezzoOra);
      if (errPrezzo) { console.log(`❌ ${errPrezzo}`); return 1; }
    }
    // --prova-corta <scena> (freno 3a di lancia.mjs, 5/12): lo stesso piano ridotto a UNA scena e una variante, con OGNI passo del
    // lancio lungo: la foto (se la scena la genera), la clip veloce, il passaggio pieno se il piano ha una scena eroe (la scena scelta
    // diventa eroe: 1 clip + 1 piena = 2 pezzi, resta corta), il giudizio e l'ingrandimento con SeedVR2, che esegui.py fa anche sotto
    // soglia perché lavoro.json dice «prova_corta» (collaudo del 5/12, S3). Meglio la scena più lunga del piano: clip più lunghe
    // vogliono più memoria. Se la scena scelta parte da una foto vera e il piano genera foto altrove, la prova fa anche la foto chiave
    // di una di quelle scene (solo la foto: 2 immagini al massimo, la prova resta corta), così apre i modelli delle foto e il lancio
    // lungo non la fa rifare (collaudo del 5/12, D4: il piano misto, foto vera più lunga e foto generate, non partiva mai).
    let daPreparare = piano, corta = null, soloFoto = [];
    if (o['prova-corta'] !== undefined) {
      const s = piano.scene.find((x) => x.id === o['prova-corta']);
      if (!s || s.tipo !== 'genera') throw new Uso(`--prova-corta vuole l'id di una scena generata del piano (${piano.scene.filter((x) => x.tipo === 'genera').map((x) => x.id).join(', ')})`);
      const eroe = piano.scene.some((x) => x.tipo === 'genera' && x.eroe === true);
      const fotoAltrove = s.immagine ? piano.scene.find((x) => x.tipo === 'genera' && x.id !== s.id && !x.immagine) : null;
      daPreparare = { ...piano, id: `${piano.id}-corta`, varianti: 1, scene: [{ ...s, eroe }, ...(fotoAltrove ? [fotoAltrove] : [])] };
      corta = { prova_corta: true, prova_corta_di: piano.id, prova_corta_scena: s.id, ...(fotoAltrove ? { prova_corta_foto_di: fotoAltrove.id } : {}) };
      soloFoto = fotoAltrove ? [fotoAltrove.id] : [];
    }
    const lavoro = preparaLavoro(daPreparare, { tetto: Number.isFinite(tetto) && tetto > 0 ? tetto : null, scheda: prezzoOra === undefined ? undefined : { prezzoOra }, soloFoto });
    // da che piano è nato: lancia.mjs lo usa per stampare il comando della prova corta senza segnaposti
    const daQui = relative(QUI, resolve(file));
    lavoro.piano = daQui && !daQui.startsWith('..') && !isAbsolute(daQui) ? daQui : resolve(file);
    if (corta) { Object.assign(lavoro, corta); console.log(`⏱️  la prova corta (${lavoro.immagini.length} foto, ${lavoro.clip.length} clip, ${lavoro.clip_piene.length} piena, SeedVR2): ${stimaProvaCorta(lavoro).testo}.`); }
    console.log(`💶 preventivo${prezzoOra === undefined ? ' (a 0,45 $/ora, il prezzo di serie: se la scheda costa altro passa --prezzo-ora)' : ` a ${prezzoOra} $/ora`}: ${preventivoLeggibile(lavoro.preventivo)}`);
    const errTetto = controllaTetto(lavoro.preventivo, tetto);
    if (errTetto) { console.log(`❌ ${errTetto}`); return 1; }
    const errMinuti = controllaMinuti(lavoro.preventivo, tetto, lavoro.scheda.prezzoOra);
    if (errMinuti) { console.log(`❌ ${errMinuti}`); return 1; }
    const cartella = resolve(o.cartella || join(QUI, 'lavori', lavoro.id));
    scriviLavoro(lavoro, cartella, cartellaPiano);
    console.log(`📦 lavoro pronto in ${cartella}: ${lavoro.clip.length} clip, ${lavoro.immagini.length} immagini, ${lavoro.clip_piene.length} passaggi pieni possibili.`);
    console.log('🔴 accendere la scheda spende soldi veri: serve la firma di Nicola sul tetto.');
    console.log([
      '',
      '################################################################',
      '⚠️  LA SCHEDA SI SPEGNE DA SOLA SOLO SE LA ACCENDI CON avvia.sh.',
      '   Sulla scheda:  PREZZO_ORA=<prezzo vero all\'ora> bash scheda/avvia.sh',
      '   avvia.sh accende un guardiano che DISTRUGGE la scheda quando i minuti del tetto sono finiti (con una DELETE su vast.ai, come il ponte: una scheda solo ferma paga ancora il disco).',
      '   Se mancano CONTAINER_ID o CONTAINER_API_KEY non parte (uscita 3): in quel caso la scheda la spegni TU,',
      '   dal tuo computer:  vastai destroy instance <ID dell\'istanza> -y   — o dal pannello di vast.ai, con il pulsante di distruzione.',
      '   Quando esegui.py finisce la scheda resta accesa e COSTA: riporta a casa uscite/ ed esito.json e distruggila subito.',
      '################################################################',
    ].join('\n'));
    return 0;
  }
  if (comando === 'monta') {
    if (!o.uscite || !o.uscita) throw new Uso('monta vuole --uscite <cartella della scheda> e --uscita <reel.mp4>');
    const { piano, cartellaPiano } = leggiPiano(file);
    const { errori } = controllaPiano(piano);
    if (errori.length) { for (const e of errori) console.log(`❌ ${e}`); return 1; }
    let r;
    try {
      // lavoro.json sta accanto a esito.json: l'esito deve essere di QUESTO lavoro (N6). Se non c'è, il montaggio lo dice.
      const fEsito = resolve(o.esito || join(dirname(resolve(o.uscite)), 'esito.json'));
      const fLavoro = join(dirname(fEsito), 'lavoro.json');
      r = monta(piano, { cartellaPiano, uscite: resolve(o.uscite), uscita: resolve(o.uscita), esito: leggiEsito(o.uscite, o.esito),
        lavoro: existsSync(fLavoro) ? JSON.parse(readFileSync(fLavoro, 'utf8')) : null, accetta: o.accetta,
        accettaNonIngrandite: (o['accetta-non-ingrandite'] || '').split(',').map((x) => x.trim()).filter(Boolean) });
    } catch (e) {
      if (!(e instanceof NonSiMonta)) throw e;
      for (const x of e.errori) console.log(`❌ ${x}`);
      return 1;
    }
    for (const a of r.avvisi || []) console.log(`⚠️  ${a}`);
    return stampaForma(controllaReel(r.uscita), r.uscita);
  }
  if (comando === 'prova-finta') return provaFinta(file, o);
  throw new Uso(`comando sconosciuto: ${comando}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principale(process.argv.slice(2)).then((code) => process.exit(code), (e) => {
    console.error(e instanceof Uso ? e.message : `errore: ${e.message}`);
    process.exit(2);
  });
}
