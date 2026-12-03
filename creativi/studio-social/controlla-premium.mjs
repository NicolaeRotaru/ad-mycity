#!/usr/bin/env node
// Il controllo dello standard Premium (Nicola, 2/12/2026: «l'impegno che hai messo adesso dovrai tenerlo come standard»).
// Prima era «solo testo» (regola ㉕): questo programma diventa ROSSO se una settimana di contenuti non è Premium.
//
// Uso (da questa cartella):
//   node controlla-premium.mjs --calendario ../../consegne/social/mycity/calendario-30-giorni.json \
//        [--calendario ../../consegne/social/sdg/calendario-30-giorni.json] --da 2026-12-03 --a 2026-12-09 \
//        [--uscite output] [--studio .] [--collaudi ../../consegne/social] [--json]
// Uscita: 0 = verde, 1 = rosso (almeno una regola non rispettata), 2 = uso sbagliato.
//
// Le regole (ognuna ha un codice, che compare nelle righe rosse):
//   foto         almeno metà dei pezzi di ogni marchio con foto realistica o video (file in foto-ai/ o video-ai/)
//   reel-eroe    almeno 2 reel eroe con voce ogni settimana del calendario e per marchio (1 se l'ultima ha meno di 4 giorni);
//                voci/<id>/durate.json allineato alle scene parlate (durate per indice, stesso testo); accanto al reel
//                voce-usata.json (lo scrive rendi.mjs) uguale a quella voce
//   feed         ogni giorno e per marchio almeno un reel, carosello o post
//   storie       ogni giorno e per marchio almeno 2 storie; ogni storia con storia.mp4 (che si apre) e storia.jpg
//   reel-file    ogni reel con reel.mp4 e copertina.jpg, lungo fra 9 e 30 secondi
//   audio        il reel a −14 LUFS (±1,5)
//   slide        caroselli e post con le loro immagini, e nessuna immagine in più rimasta da un montaggio vecchio
//   testi        ogni pezzo con testi.md
//   etichetta-ai testi.md dice «SÌ» all'etichetta AI quando il pezzo usa foto, video o voce AI
//   segnaposti   nessun «[DA VALIDARE]» (anche minuscolo) né «{{» nei testi a schermo e in testi.md
//   onesta-sdg   nei testi di SDG mai «AI», «IA» né «intelligenza artificiale» (in maiuscolo: «ai clienti» va bene)
//   collaudo     ogni giorno dentro un file di collaudo del marchio (frontmatter tipo: collaudo, da:, a:, marchi:, esito:),
//                e il più recente (data:) con un esito che comincia con corretto / via libera / regge / approvato / pronto
// --elenco <file> scrive i pezzi controllati (marchio/giorno/id): pacchetto.sh impacchetta solo quelli.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const tutti = (k) => argv.flatMap((a, i) => (a === `--${k}` && argv[i + 1] ? [argv[i + 1]] : []));
const arg = (k, d) => tutti(k)[0] ?? d;
const JSON_OUT = argv.includes('--json');
const ELENCO = arg('elenco', null); // file dove scrivere i pezzi controllati (marchio/giorno/id), uno per riga: pacchetto.sh impacchetta solo quelli

const CALENDARI = tutti('calendario');
const DA = arg('da'), A = arg('a');
const STUDIO = resolve(arg('studio', QUI));
const USCITE = resolve(STUDIO, arg('uscite', 'output'));
const COLLAUDI = resolve(STUDIO, arg('collaudi', '../../consegne/social'));
const DATA = /^\d{4}-\d{2}-\d{2}$/;
if (!CALENDARI.length || !DATA.test(DA || '') || !DATA.test(A || '') || DA > A) {
  console.error('Uso: node controlla-premium.mjs --calendario <file.json> [--calendario …] --da AAAA-MM-GG --a AAAA-MM-GG [--uscite output] [--studio .] [--collaudi dir] [--json]');
  process.exit(2);
}

const rossi = [], avvisi = [];
const rosso = (regola, chi, cosa) => rossi.push({ regola, chi, cosa });

// ── il calendario ──────────────────────────────────────────────────────────────────────────────
const TUTTE = CALENDARI.flatMap((f) => {
  const c = JSON.parse(readFileSync(resolve(f), 'utf8'));
  return Array.isArray(c) ? c : c.voci || [];
});
const voci = TUTTE.filter((v) => v.giorno >= DA && v.giorno <= A && v.stato !== 'bozza' && v.stato !== 'scartato');
if (!voci.length) { console.error(`Nessun pezzo fra ${DA} e ${A}: niente da controllare.`); process.exit(2); }
// I marchi si prendono da TUTTO il calendario, non dai pezzi rimasti nell'intervallo: un marchio messo tutto in bozza
// deve dare rosso (giorni senza pezzi), non sparire dal controllo mentre i suoi file restano in output/.
const marchi = [...new Set(TUTTE.map((v) => v.marchio).filter(Boolean))].sort();
const attivo = (v) => v.stato !== 'bozza' && v.stato !== 'scartato';

const giorni = [];
for (let d = new Date(`${DA}T12:00:00Z`); d <= new Date(`${A}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) giorni.push(d.toISOString().split('T')[0]);

const SEGNAPOSTO = /\[DA VALIDARE[^\]]*\]|\{\{[^}]*\}?\}?/i;
const cartella = (v) => join(USCITE, v.marchio, v.giorno, v.id);
const c = (v, f) => join(cartella(v), f);

// ── foto e video: la stessa logica di rendi.mjs ────────────────────────────────────────────────
const fotoProprie = (v) => (v.foto_ai || []).filter((f) => existsSync(join(STUDIO, 'foto-ai', `${f.id}.jpg`))).length;
const videoPropri = (v) => (v.video_ai || []).filter((x) => existsSync(join(STUDIO, 'video-ai', x.id, 'f0001.jpg'))).length;
function haFoto(v) {
  if (fotoProprie(v) || videoPropri(v)) return true;
  // una storia senza foto sua prende la foto del pezzo del feed dello stesso giorno (rendi.mjs, fotoDelGiorno)
  if (v.formato === 'storia' && !v.storia?.foto) {
    const feed = TUTTE.find((x) => x.giorno === v.giorno && x.marchio === v.marchio && x.formato !== 'storia');
    return Boolean(feed && fotoProprie(feed));
  }
  return false;
}
// rendi.mjs legge durate[k] come la voce della scena k (null = scena muta): il file deve avere una durata > 0 per
// ogni scena parlata, nessuna per le mute, e (se c'è) lo stesso testo della scena. Altrimenti le frasi slittano.
function haVoce(v, dire = false) {
  const scene = v.scene || [];
  if (!scene.some((s) => s.voce)) return false;
  const f = join(STUDIO, 'voci', v.id, 'durate.json');
  if (!existsSync(f)) return false;
  let d;
  try { d = JSON.parse(readFileSync(f, 'utf8')); } catch (e) {
    // un file delle voci rotto non è «nessuna voce» detto in silenzio: lo si dice, una volta
    if (!rotti.has(v.id)) { rotti.add(v.id); rosso('reel-eroe', v.id, `voci/${v.id}/durate.json illeggibile: ${e.message}`); }
    return false;
  }
  const dur = d.durate || [], testi = d.testi || [];
  const norm = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const guasto = scene.map((s, k) => {
    if (s.voce && !(Number(dur[k]) > 0)) return `la scena ${k + 1} è parlata ma non ha durata`;
    if (!s.voce && Number(dur[k]) > 0) return `la scena ${k + 1} è muta ma ha una voce: le frasi sono slittate`;
    if (s.voce && testi.length && norm(testi[k]) !== norm(s.voce)) return `la scena ${k + 1} dice «${s.voce}» ma la voce registrata dice «${testi[k] ?? ''}»: rifai la voce`;
    return null;
  }).find(Boolean) || (dur.length > scene.length ? `durate.json ha ${dur.length} voci per ${scene.length} scene` : null);
  if (guasto) { if (dire && !rotti.has(v.id)) { rotti.add(v.id); rosso('reel-eroe', v.id, guasto); } return false; }
  return true;
}
const rotti = new Set();

// ── 1. foto realistica in almeno metà dei pezzi ────────────────────────────────────────────────
for (const m of marchi) {
  const vm = voci.filter((v) => v.marchio === m);
  const conFoto = vm.filter(haFoto).length;
  if (conFoto * 2 < vm.length) rosso('foto', m, `${conFoto} pezzi su ${vm.length} con foto realistica o video: ne servono almeno ${Math.ceil(vm.length / 2)}`);
}

// ── 2. reel eroe con voce, 2 ogni 7 giorni ─────────────────────────────────────────────────────
// Le settimane sono quelle del calendario del marchio (dal suo primo giorno), non dell'intervallo chiesto: così
// controllare un giorno solo guarda la sua settimana intera, e un reel senza voce non passa a fette.
for (const m of marchi) {
  const tutteM = TUTTE.filter((v) => v.marchio === m && attivo(v)).map((v) => v.giorno).sort();
  if (!tutteM.length) continue;
  const inizio = new Date(`${tutteM[0]}T12:00:00Z`), fine = tutteM.at(-1);
  const blocchi = new Map();
  for (const g of giorni) {
    const n = Math.floor((new Date(`${g}T12:00:00Z`) - inizio) / 864e5 / 7);
    if (n < 0 || g > fine) continue;
    if (!blocchi.has(n)) {
      const b = [];
      for (let k = 0; k < 7; k++) { const d = new Date(inizio); d.setUTCDate(d.getUTCDate() + n * 7 + k); const x = d.toISOString().split('T')[0]; if (x <= fine) b.push(x); }
      blocchi.set(n, b);
    }
  }
  for (const s of blocchi.values()) {
    const richiesti = s.length >= 4 ? 2 : 1;
    const reel = TUTTE.filter((v) => v.marchio === m && v.formato === 'reel' && attivo(v) && s.includes(v.giorno));
    const eroi = reel.filter((v) => haVoce(v, true));
    if (eroi.length < richiesti) rosso('reel-eroe', `${m} ${s[0]}…${s.at(-1)}`, `${eroi.length} reel eroe con voce nella settimana del calendario: ne servono ${richiesti} (voci/<id>/durate.json allineato alle scene parlate)`);
  }
}

// ── 3. ritmo: un pezzo del feed e almeno 2 storie al giorno ────────────────────────────────────
for (const m of marchi) for (const g of giorni) {
  const vg = voci.filter((v) => v.marchio === m && v.giorno === g);
  if (!vg.some((v) => v.formato !== 'storia')) rosso('feed', `${m} ${g}`, 'nessun reel, carosello o post nel giorno');
  const st = vg.filter((v) => v.formato === 'storia').length;
  if (st < 2) rosso('storie', `${m} ${g}`, `${st} storie nel calendario: ne servono almeno 2`);
}

// ── 4. i file di ogni pezzo ────────────────────────────────────────────────────────────────────
const sonda = (f, cmd) => { try { return cmd(f); } catch { return null; } };
const durata = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim());
function loudness(f) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-filter_complex', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = [...String(r.stderr).matchAll(/I:\s+(-?[\d.]+|-inf)\s+LUFS/g)].at(-1);
  return m && m[1] !== '-inf' ? Number(m[1]) : null;
}
const haAudio = (f) => sonda(f, (x) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', x], { encoding: 'utf8' }).trim().length > 0);

for (const v of voci) {
  const chi = v.id;
  // segnaposti e onestà nei testi che si vedono: si guardano nel calendario anche se il pezzo non è ancora reso
  const aSchermo = [];
  (function raccogli(o, k) {
    if (['foto_ai', 'video_ai', 'da_confermare', 'musica'].includes(k)) return;
    if (typeof o === 'string') aSchermo.push(o);
    else if (Array.isArray(o)) o.forEach((x) => raccogli(x));
    else if (o && typeof o === 'object') for (const [kk, x] of Object.entries(o)) raccogli(x, kk);
  })(v);
  const seg = aSchermo.join('\n').match(SEGNAPOSTO);
  if (seg) rosso('segnaposti', chi, `segnaposto nel calendario: «${seg[0]}»`);
  if (v.marchio === 'sdg') {
    const ai = aSchermo.join('\n').match(/\bAI\b|\bA\.I\.|\bIA\b|\bI\.A\.|[Ii]ntelligenza [Aa]rtificiale/); // maiuscole: «ai clienti» è una preposizione
    if (ai) rosso('onesta-sdg', chi, `per SDG non si dice «${ai[0]}»: si dice «la tua attività»`);
  }
  if (!existsSync(cartella(v))) { rosso('testi', chi, `manca la cartella delle uscite (${v.marchio}/${v.giorno}/${v.id}): il pezzo non è stato reso`); continue; }
  if (v.formato === 'reel') {
    for (const f of ['reel.mp4', 'copertina.jpg']) if (!existsSync(c(v, f))) rosso('reel-file', chi, `manca ${f}`);
    if (existsSync(c(v, 'reel.mp4'))) {
      const d = sonda(c(v, 'reel.mp4'), durata);
      const dv = join(STUDIO, 'voci', v.id, 'durate.json');
      if ((v.scene || []).some((x) => x.voce) && existsSync(dv)) {
        // rendi.mjs scrive accanto al reel la voce che ha usato: se manca o è diversa, il reel non ha questa voce
        const impronta = (f) => { try { const j = JSON.parse(readFileSync(f, 'utf8')); return JSON.stringify([j.durate || [], j.testi || []]); } catch { return 'illeggibile'; } };
        const usata = c(v, 'voce-usata.json');
        if (!existsSync(usata)) rosso('reel-eroe', chi, 'manca voce-usata.json accanto al reel: è stato montato senza voce o da un motore vecchio. Rimonta il reel');
        else if (impronta(usata) !== impronta(dv)) rosso('reel-eroe', chi, 'il reel è stato montato con una voce diversa da quella di adesso (voce-usata.json ≠ voci/<id>/durate.json). Rimonta il reel');
      }
      if (!(d >= 9 && d <= 30)) rosso('reel-file', chi, `il reel dura ${d == null ? '?' : d.toFixed(1)} s: deve stare fra 9 e 30`);
      if (!haAudio(c(v, 'reel.mp4'))) rosso('audio', chi, 'il reel non ha audio');
      else {
        const l = loudness(c(v, 'reel.mp4'));
        if (l == null || Math.abs(l + 14) > 1.5) rosso('audio', chi, `volume ${l == null ? 'non misurabile' : `${l.toFixed(1)} LUFS`}: deve stare a −14 (±1,5)`);
      }
    }
  } else if (v.formato === 'storia') {
    for (const f of ['storia.mp4', 'storia.jpg']) if (!existsSync(c(v, f))) rosso('storie', chi, `manca ${f}`);
    if (existsSync(c(v, 'storia.mp4')) && !(sonda(c(v, 'storia.mp4'), durata) > 0)) rosso('storie', chi, 'storia.mp4 non si apre: rimontala (il pacchetto si fermerebbe a metà)');
  } else {
    const n = (v.slide || []).length || 1;
    const nomi = v.formato === 'post' && n === 1 ? ['post.png'] : Array.from({ length: n }, (_, k) => `slide-${String(k + 1).padStart(2, '0')}.png`);
    const mancano = nomi.filter((f) => !existsSync(c(v, f)));
    if (mancano.length) rosso('slide', chi, `mancano ${mancano.join(', ')}`);
    const rotte = nomi.filter((f) => existsSync(c(v, f)) && !sonda(c(v, f), (x) => execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width', '-of', 'csv=p=0', x], { encoding: 'utf8' }).trim().split('\n').some((w) => Number(w) > 0)));
    if (rotte.length) rosso('slide', chi, `immagini che non si aprono: ${rotte.join(', ')}`);
    const inPiu = readdirSync(cartella(v)).filter((f) => /^(slide-\d+|post)\.png$/.test(f) && !nomi.includes(f));
    if (inPiu.length) rosso('slide', chi, `immagini in più rimaste da un montaggio vecchio: ${inPiu.join(', ')} (archiviale fuori da output/)`);
  }
  // testi.md ed etichetta AI
  const t = existsSync(c(v, 'testi.md')) ? readFileSync(c(v, 'testi.md'), 'utf8') : null;
  if (t == null) rosso('testi', chi, 'manca testi.md');
  else if (haFoto(v) || haVoce(v)) {
    const riga = t.split('\n').find((r) => /Etichetta AI/i.test(r)) || '';
    if (!/Etichetta AI:\*{0,2}\s*SÌ/i.test(riga)) rosso('etichetta-ai', chi, 'usa foto, video o voce AI ma testi.md non chiede l\'etichetta AI («Etichetta AI: SÌ»)');
  }
  if (t != null && !seg) {
    // in testi.md le «cose da confermare» possono citare un segnaposto: il resto no
    const s2 = t.replace(/## Da confermare prima di pubblicare[\s\S]*?(?=\n## |\n> |$)/, '').match(SEGNAPOSTO);
    if (s2) rosso('segnaposti', chi, `segnaposto in testi.md: «${s2[0]}»`);
  }
}

// ── 5. il collaudo indipendente della settimana ────────────────────────────────────────────────
function frontmatter(testo) {
  const m = testo.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  return Object.fromEntries(m[1].split('\n').map((r) => r.match(/^([\w-]+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2].trim()]));
}
const collaudi = [];
(function cerca(dir, livello) {
  if (!existsSync(dir) || livello > 2) return;
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) cerca(p, livello + 1);
    else if (/collaudo.*\.md$/i.test(n)) {
      const fm = frontmatter(readFileSync(p, 'utf8'));
      if (fm.tipo === 'collaudo' && DATA.test(fm.da || '') && DATA.test(fm.a || '')) collaudi.push({ file: p, ...fm });
    }
  }
})(COLLAUDI, 0);
const marchiDi = (k) => (k.marchi ? k.marchi.toLowerCase().replace(/[[\]"']/g, '').split(/[,\s]+/).filter(Boolean) : null);
// L'esito passa solo se COMINCIA con una parola buona: le frasi negative si possono scrivere in mille modi
// («non regge», «respinto», «da rivedere»), quelle buone sono poche. Se più collaudi coprono lo stesso giorno,
// decide il più recente (campo data:, a parità il nome del file).
const BUONO = /^\s*(corrett|via libera|regge|approvat|pronto)/i;
// …e senza riserve: «regge con riserva», «approvato solo in parte», «pronto? no», «via libera (fermo restando…)» non bastano
const RISERVA = /riserv|in parte|\?|\bse\b|\bnon\b|\bno\b|rifar|restando|tranne|salvo|\bma\b|\bperò\b|eccett/i;
const recente = (a, b) => String(b.data || '').localeCompare(String(a.data || '')) || b.file.localeCompare(a.file);
for (const m of marchi) {
  const scoperti = [], negativi = new Map();
  for (const g of giorni) {
    if (!voci.some((v) => v.marchio === m && v.giorno === g)) continue;
    const copre = collaudi.filter((k) => k.da <= g && k.a >= g && (!marchiDi(k) || marchiDi(k).includes(m))).sort(recente);
    if (!copre.length) scoperti.push(g);
    else if (!BUONO.test(copre[0].esito || '') || RISERVA.test(copre[0].esito || '')) negativi.set(copre[0].file, copre[0].esito || '(nessun esito)');
  }
  if (scoperti.length) rosso('collaudo', m, `${scoperti.length} giorni senza collaudo indipendente (${scoperti[0]}…${scoperti.at(-1)}): serve un file collaudo*.md in ${COLLAUDI} con frontmatter tipo: collaudo, data:, da:, a:, marchi:, esito:`);
  for (const [f, e] of negativi) rosso('collaudo', m, `il collaudo più recente, ${f.split('/').pop()}, dice «${e}»: l'esito deve cominciare con «corretto», «via libera», «regge», «approvato» o «pronto», senza riserve`);
}

// ── il referto ─────────────────────────────────────────────────────────────────────────────────
const conFoto = voci.filter(haFoto).length;
if (ELENCO) writeFileSync(ELENCO, voci.map((v) => `${v.marchio}/${v.giorno}/${v.id}`).join('\n') + '\n');
const referto = { da: DA, a: A, pezzi: voci.length, con_foto: conFoto, marchi, verde: rossi.length === 0, rossi, avvisi };
if (JSON_OUT) console.log(JSON.stringify(referto, null, 1));
else {
  console.log(`Standard Premium, ${DA} → ${A}: ${voci.length} pezzi di ${marchi.join(' e ')}, ${conFoto} con foto realistica o video.`);
  if (!rossi.length) console.log('VERDE: lo standard Premium c\'è.');
  else {
    console.log(`ROSSO: ${rossi.length} problemi.`);
    for (const r of rossi) console.log(`  ✗ [${r.regola}] ${r.chi}: ${r.cosa}`);
  }
  for (const a of avvisi) console.log(`  ! ${a}`);
}
process.exit(rossi.length ? 1 : 0);
