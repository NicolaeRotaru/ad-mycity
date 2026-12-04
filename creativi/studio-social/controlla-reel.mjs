#!/usr/bin/env node
// Il controllo della FORMA virale di un reel (Nicola, 4/12/2026: «trasformarli identici a quelli dei video che vanno
// virali» e «salvare tutta questa conoscenza per usarla come standard»). È il freno dello standard della skill
// `video-virali`: diventa ROSSO se il reel non ha la forma dei video che girano, misurata sul file e non a occhio.
//
// Perché esiste: il 4/12 i quattro reel «virali» di MyCity del 19, 23, 25 e 29/12 erano verdi per controlla-premium.mjs,
// ma misurati uscivano a 720×1280 e con la prima inquadratura lunga 3,6-4,4 s (ritmo mediano ~3,4 s a inquadratura).
// Instagram chiede il gancio nei primi 3 secondi e misura quanti restano dopo 3 s: un'inquadratura ferma di 4 s lo spreca.
//
// Uso:
//   node controlla-reel.mjs <reel.mp4> [altri.mp4 …] [--json] [--piano-sequenza]
//        [--min-durata 9] [--max-durata 30] [--primo-taglio 2.5] [--ritmo 3.0]
// Uscita: 0 = verde, 1 = rosso (almeno una regola non rispettata), 2 = uso sbagliato o file che non si apre.
//
// Le regole (il codice compare nelle righe rosse):
//   risoluzione   almeno 1080×1920, in 9:16
//   durata        fra --min-durata e --max-durata secondi (9-30, come lo standard Premium)
//   gancio        il primo cambio d'inquadratura entro --primo-taglio secondi (2,5): il primo colpo d'occhio cambia presto
//   ritmo         inquadratura mediana non più lunga di --ritmo secondi (3,0). È un'IPOTESI da misurare sui nostri
//                 numeri (la ricerca del 4/12 non ha trovato studi seri sul ritmo dei tagli): si corregge coi dati veri
//   audio-subito  c'è una traccia audio e il primo mezzo secondo non è muto (il suono parte col primo fotogramma)
//   volume        −14 LUFS (±1,5) integrati e picco vero non oltre −1 dBTP
//   nero          niente nero in apertura (il primo fotogramma è già il gancio)
//   giro          (solo avviso, non rosso) l'ultimo fotogramma somiglia al primo: il video «gira» e si rivede
// --piano-sequenza: il reel è un'unica ripresa vera (il titolare che parla in camera, il pane tagliato dal vivo).
//   Salta «gancio» e «ritmo» e lo scrive nel referto: il gancio lì lo fa la persona, non il taglio.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
const conValore = new Set(['--min-durata', '--max-durata', '--primo-taglio', '--ritmo']);
const opz = {};
const files = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (conValore.has(a)) { opz[a] = Number(argv[++i]); continue; }
  if (a === '--json' || a === '--piano-sequenza') { opz[a] = true; continue; }
  if (a.startsWith('--')) { console.error(`Opzione sconosciuta: ${a}`); process.exit(2); }
  files.push(a);
}
const SOGLIE = {
  minDurata: opz['--min-durata'] ?? 9,
  maxDurata: opz['--max-durata'] ?? 30,
  primoTaglio: opz['--primo-taglio'] ?? 2.5,
  ritmo: opz['--ritmo'] ?? 3.0,
  lufs: -14, lufsTolleranza: 1.5, piccoMax: -1.0,
};
for (const [k, v] of Object.entries(SOGLIE)) {
  if (!Number.isFinite(v)) { console.error(`Valore non numerico per ${k}`); process.exit(2); }
}
if (!files.length) {
  console.error('Uso: node controlla-reel.mjs <reel.mp4> [altri.mp4 …] [--json] [--piano-sequenza]');
  process.exit(2);
}

// La soglia dei tagli è tarata sui reel veri del 4/12 (19 e 23/12): a 0,12 su un fotogramma 180×320, con le
// dissolvenze unite in una finestra di 0,6 s, trova esattamente i 7 tagli che si vedono a occhio. A 0,25 ne perdeva
// metà (le dissolvenze sono morbide), a 0,06 contava come tagli i movimenti dentro la stessa clip.
const SOGLIA_TAGLIO = 0.12;
const FINESTRA_DISSOLVENZA = 0.6;

function ff(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw new Error(`${bin} non si avvia: ${r.error.message}`);
  return r;
}

function sonda(f) {
  const r = ff('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', f]);
  if (r.status !== 0) throw new Error(`ffprobe non apre il file: ${r.stderr.trim().slice(0, 200)}`);
  const j = JSON.parse(r.stdout);
  const v = (j.streams || []).find((s) => s.codec_type === 'video');
  const a = (j.streams || []).find((s) => s.codec_type === 'audio');
  // ffprobe può uscire con 0 e larghezza 0 su un file rotto (trappola del 3/12): si guarda il numero.
  if (!v || !(v.width > 0) || !(v.height > 0)) throw new Error('nessuna traccia video leggibile (larghezza 0)');
  return { w: v.width, h: v.height, durata: Number(j.format?.duration) || 0, audio: Boolean(a) };
}

function tagli(f) {
  const r = ff('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-an', '-vf',
    "scale=180:320,select='gte(scene,0)',metadata=print:file=-", '-f', 'null', '-']);
  const out = [];
  let t = null;
  for (const riga of (r.stdout || '').split('\n')) {
    const mt = riga.match(/pts_time:([\d.]+)/);
    if (mt) t = Number(mt[1]);
    const ms = riga.match(/scene_score=([\d.]+)/);
    if (ms && t !== null && Number(ms[1]) >= SOGLIA_TAGLIO) {
      if (!out.length || t - out[out.length - 1] > FINESTRA_DISSOLVENZA) out.push(t);
    }
  }
  return out;
}

function mediana(xs) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function volume(f) {
  const r = ff('ffmpeg', ['-nostdin', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const err = r.stderr || '';
  const sommario = err.slice(err.lastIndexOf('Summary:'));
  const i = sommario.match(/I:\s+(-?[\d.]+|-inf)\s+LUFS/);
  const p = sommario.match(/True peak:[\s\S]*?Peak:\s+(-?[\d.]+|-inf)\s+dBFS/);
  const num = (m) => (!m ? null : m[1] === '-inf' ? -Infinity : Number(m[1]));
  return { lufs: num(i), picco: num(p) };
}

function mutoAllInizio(f) {
  const r = ff('ffmpeg', ['-nostdin', '-i', f, '-vn', '-af', 'silencedetect=noise=-35dB:d=0.3', '-f', 'null', '-']);
  const err = r.stderr || '';
  const inizio = err.match(/silence_start:\s*(-?[\d.]+)/);
  if (!inizio || Number(inizio[1]) > 0.05) return 0;
  const fine = err.match(/silence_end:\s*([\d.]+)/);
  return fine ? Number(fine[1]) : Infinity;
}

function neroAllInizio(f) {
  const r = ff('ffmpeg', ['-nostdin', '-i', f, '-an', '-vf', 'blackdetect=d=0.1:pix_th=0.10', '-f', 'null', '-']);
  const m = (r.stderr || '').match(/black_start:\s*([\d.]+)\s+black_end:\s*([\d.]+)/);
  if (!m || Number(m[1]) > 0.05) return 0;
  return Number(m[2]) - Number(m[1]);
}

function somiglianzaGiro(f, durata) {
  // SSIM fra il primo e l'ultimo fotogramma (rimpiccioliti): misura se il finale torna all'inizio.
  const fine = Math.max(0, durata - 0.1).toFixed(2);
  const r = ff('ffmpeg', ['-nostdin', '-v', 'info', '-i', f, '-ss', fine, '-i', f, '-filter_complex',
    '[0:v]trim=end_frame=1,scale=180:320,setpts=PTS-STARTPTS[a];[1:v]trim=end_frame=1,scale=180:320,setpts=PTS-STARTPTS[b];[a][b]ssim',
    '-frames:v', '1', '-f', 'null', '-']);
  const m = (r.stderr || '').match(/All:([\d.]+)/);
  return m ? Number(m[1]) : null;
}

function controlla(f) {
  const ref = { file: f, rossi: [], avvisi: [], misure: {} };
  if (!existsSync(f)) { ref.errore = 'il file non esiste'; return ref; }
  let s;
  try { s = sonda(f); } catch (e) { ref.errore = e.message; return ref; }
  const m = ref.misure;
  m.risoluzione = `${s.w}×${s.h}`;
  m.durata = Number(s.durata.toFixed(2));
  const rosso = (regola, testo) => ref.rossi.push({ regola, testo });

  const nove16 = Math.abs(s.w / s.h - 9 / 16) < 0.01;
  if (s.w < 1080 || s.h < 1920 || !nove16) rosso('risoluzione', `${s.w}×${s.h}: serve almeno 1080×1920 in 9:16`);
  if (s.durata < SOGLIE.minDurata || s.durata > SOGLIE.maxDurata) {
    rosso('durata', `${m.durata} s: deve stare fra ${SOGLIE.minDurata} e ${SOGLIE.maxDurata} s`);
  }

  const t = tagli(f);
  const confini = [0, ...t, s.durata];
  const inquadrature = confini.slice(1).map((x, i) => x - confini[i]).filter((d) => d > 0.05);
  m.tagli = t.map((x) => Number(x.toFixed(2)));
  m.primaInquadratura = Number((t[0] ?? s.durata).toFixed(2));
  m.inquadraturaMediana = Number(mediana(inquadrature).toFixed(2));
  if (opz['--piano-sequenza']) {
    ref.avvisi.push({ regola: 'piano-sequenza', testo: 'ripresa unica dichiarata: gancio e ritmo non misurati, il gancio lo fa la persona' });
  } else {
    if (m.primaInquadratura > SOGLIE.primoTaglio) {
      rosso('gancio', `la prima inquadratura dura ${m.primaInquadratura} s: il primo cambio deve arrivare entro ${SOGLIE.primoTaglio} s`);
    }
    if (m.inquadraturaMediana > SOGLIE.ritmo) {
      rosso('ritmo', `inquadratura mediana ${m.inquadraturaMediana} s: il ritmo chiede ${SOGLIE.ritmo} s o meno`);
    }
  }

  if (!s.audio) {
    rosso('audio-subito', 'il reel non ha una traccia audio');
  } else {
    const muto = mutoAllInizio(f);
    m.mutoIniziale = Number.isFinite(muto) ? Number(muto.toFixed(2)) : 'tutto';
    if (muto > 0.5) rosso('audio-subito', `i primi ${Number.isFinite(muto) ? muto.toFixed(2) + ' s sono muti' : 'secondi sono tutti muti'}: il suono parte col primo fotogramma`);
    const v = volume(f);
    m.lufs = v.lufs;
    m.piccoVero = v.picco;
    if (v.lufs === null || !(Math.abs(v.lufs - SOGLIE.lufs) <= SOGLIE.lufsTolleranza)) {
      rosso('volume', `${v.lufs} LUFS: serve ${SOGLIE.lufs} (±${SOGLIE.lufsTolleranza})`);
    }
    if (v.picco !== null && v.picco > SOGLIE.piccoMax) rosso('volume', `picco vero ${v.picco} dBTP: non oltre ${SOGLIE.piccoMax}`);
  }

  const nero = neroAllInizio(f);
  m.neroIniziale = Number(nero.toFixed(2));
  if (nero > 0.2) rosso('nero', `${nero.toFixed(2)} s di nero in apertura: il primo fotogramma dev'essere già il gancio`);

  const giro = somiglianzaGiro(f, s.durata);
  m.giroSomiglianza = giro;
  if (giro !== null && giro < 0.35) ref.avvisi.push({ regola: 'giro', testo: `il finale non torna all'inizio (somiglianza ${giro.toFixed(2)})` });
  return ref;
}

const referti = files.map(controlla);
const rotto = referti.some((r) => r.errore);
const rossi = referti.some((r) => r.rossi.length);
if (opz['--json']) {
  console.log(JSON.stringify({ soglie: SOGLIE, referti }, null, 2));
} else {
  for (const r of referti) {
    if (r.errore) { console.log(`⚠️  ${r.file}: ${r.errore}`); continue; }
    const m = r.misure;
    console.log(`${r.rossi.length ? '❌' : '✅'} ${r.file} · ${m.risoluzione} · ${m.durata} s · prima inquadratura ${m.primaInquadratura} s · mediana ${m.inquadraturaMediana} s · ${m.lufs ?? '—'} LUFS`);
    for (const x of r.rossi) console.log(`   ❌ ${x.regola}: ${x.testo}`);
    for (const x of r.avvisi) console.log(`   ⚠️  ${x.regola}: ${x.testo}`);
  }
}
process.exit(rotto ? 2 : rossi ? 1 : 0);
