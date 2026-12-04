#!/usr/bin/env node
// Il controllo della FORMA virale di un reel (Nicola, 4/12/2026: «trasformarli identici a quelli dei video che vanno
// virali» e «salvare tutta questa conoscenza per usarla come standard»). È il freno dello standard della skill
// `video-virali`: diventa ROSSO se il reel non ha la forma dei video che girano, misurata sul file e non a occhio.
//
// Perché esiste: il 4/12 i quattro reel «virali» di MyCity del 19, 23, 25 e 29/12 erano verdi per controlla-premium.mjs,
// ma misurati avevano la prima inquadratura lunga 3,6-4,4 s (ritmo mediano ~3,4 s a inquadratura).
// Instagram chiede il gancio nei primi 3 secondi e misura quanti restano dopo 3 s: un'inquadratura ferma di 4 s lo spreca.
//
// Seconda versione, 4/12/2026 pomeriggio: il collaudo indipendente (qa) aveva bocciato la prima con 13 difetti. Le lezioni:
//   1. si misura quello che si VEDE e si SENTE, non quello che dice l'etichetta del file: la durata è quella dei
//      fotogrammi decodificati, le misure tengono conto della rotazione e dei pixel non quadrati, un file rotto è rosso;
//   2. «in apertura» è una FINESTRA (il primo secondo), non un istante: un fotogramma diverso o 0,1 s di suono non
//      bastano a spegnere tre regole;
//   3. un taglio è un CAMBIO D'INQUADRATURA, non uno sbalzo di luce: si confrontano piccole copie dei fotogrammi con la
//      luminosità tolta, si uniscono i passaggi di pochi decimi (scorrimenti, zoom, passaggi dal nero) e si vedono le
//      dissolvenze con un confronto a distanza di 0,8 s. Un lampo che torna all'immagine di prima non è un taglio.
//
// Uso:
//   node controlla-reel.mjs <reel.mp4> [altri.mp4 …] [--json] [--piano-sequenza]
//        [--min-durata 9] [--max-durata 30] [--primo-taglio 2.5] [--ritmo 3.0] [--max-inquadratura 8]
// Uscita: 0 = verde, 1 = rosso (almeno una regola non rispettata), 2 = uso sbagliato, strumenti mancanti o file che
// non si apre. Con più file vince il 2: «non ho potuto controllare tutto» pesa più di un rosso.
//
// Le regole (il codice compare nelle righe rosse):
//   file-integro       il video si decodifica tutto, senza errori: un file troncato non passa
//   risoluzione        almeno 1080×1920 in 9:16, come si VEDE (rotazione e pixel non quadrati compresi)
//   durata             i secondi di video veri fra --min-durata e --max-durata (9-30, come lo standard Premium)
//   tracce             audio e video lunghi uguali (±1 s): altrimenti il reel finisce con un fermo immagine o muto
//   gancio             la prima inquadratura vera (quelle sotto 0,3 s non contano) finisce entro --primo-taglio (2,5 s)
//   ritmo              inquadratura mediana non più lunga di --ritmo secondi (3,0). È un'IPOTESI da misurare sui nostri
//                      numeri (la ricerca del 4/12 non ha trovato studi seri sul ritmo dei tagli): si corregge coi dati
//   inquadratura-lunga nessuna inquadratura oltre --max-inquadratura secondi (8): la mediana da sola nasconde 17 s fermi
//   audio-subito       c'è l'audio e nel primo secondo il muto non supera mezzo secondo (anche se la traccia parte dopo)
//   volume             −14 LUFS (±1,5) integrati e picco vero non oltre −1 dBTP; l'audio mono si misura come lo sente
//                      chi ascolta in stereo
//   nero               nel primo secondo il nero non supera 0,2 s
//   giro               (solo avviso, non rosso) l'ultimo fotogramma somiglia al primo: il video «gira» e si rivede
// --piano-sequenza: il reel è un'unica ripresa vera (il titolare che parla in camera, il pane tagliato dal vivo).
//   Salta «gancio», «ritmo» e «inquadratura-lunga» e lo scrive nel referto: il gancio lì lo fa la persona.
//
// Cosa NON vede (scritto per non fidarsi troppo del verde): un video piccolo ingrandito a 1080×1920 passa la
// risoluzione; un video orizzontale con le bande nere dentro un 1080×1920 passa; una panoramica a frusta verso
// un'inquadratura nuova conta come un cambio d'inquadratura (per chi guarda lo è); come Instagram tratti davvero
// rotazione, pixel non quadrati e audio in ritardo è dedotto da ffmpeg, non da un caricamento vero.
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const SOGLIE_PREDEFINITE = {
  minDurata: 9, maxDurata: 30, primoTaglio: 2.5, ritmo: 3.0, maxInquadratura: 8,
  lufs: -14, lufsTolleranza: 1.5, piccoMax: -1.0,
  finestraApertura: 1.0, mutoMax: 0.5, neroMax: 0.2, tracceTolleranza: 1.0,
};

// Il rilevatore dei tagli lavora su copie piccolissime dei fotogrammi (32×56, 30 al secondo), con la luminosità media
// e il contrasto tolti: così un'insegna che lampeggia o un cambio di luce non sembrano un taglio.
// Tarato il 4/12 sui 5 reel veri (tagli guardati a occhio) e sui 47 casi del collaudo: vedi la prova d'oro in test/.
export const TAGLIO = {
  fps: 30, larghezza: 32, altezza: 56,
  netto: 0.25,          // distanza fra fotogrammi vicini oltre la quale c'è un cambio (i movimenti dentro una clip: ≤ 0,16)
  tenuta: 0.3,          // s: il cambio deve TENERE: se entro 0,3 s l'immagine torna quella di prima, era un lampo
  gruppo: 0.2,          // s: cambi a meno di 0,2 s l'uno dall'altro sono lo stesso passaggio (scorrimento, zoom, nero)
  passaggioMax: 1.0,    // s: un «passaggio» più lungo è movimento continuo della camera, non un taglio
  morbido: 0.4,         // s: le dissolvenze si vedono confrontando il fotogramma 0,4 s prima con quello 0,4 s dopo…
  morbidoSoglia: 0.5,   //    …se sono diversi abbastanza (una scritta che cambia sulla stessa clip arriva a 0,37)…
  morbidoRapporto: 3,   //    …e molto più diversi di quanto la camera si muova appena prima e appena dopo…
  morbidoLontano: 2,    //    …e di quanto si muova più in là (0,8-1,2 s): una dissolvenza finisce, un movimento continua
  micro: 0.3,           // s: un'inquadratura più corta non conta (copertina di un fotogramma, nero di passaggio)
  area: 0.1,            // parte dell'immagine che deve cambiare (pixel che cambiano di più di 24 su 255): una scritta
                        // grande che compare su un fondo pieno cambia 0,01-0,04 dell'immagine e non è un taglio. I tagli
                        // veri dei reel cambiano 0,66-0,99; due clip quasi uguali della stessa via (29/12) 0,14-0,17
};

const TEMPO_MAX_MS = 300_000; // nessun ffmpeg resta appeso per sempre su un file enorme

function ff(bin, args, binario = false) {
  const r = spawnSync(bin, args, { encoding: binario ? 'buffer' : 'utf8', maxBuffer: 1 << 30, timeout: TEMPO_MAX_MS });
  if (r.error) {
    if (r.error.code === 'ENOENT') throw new Error(`${bin} non è installato`);
    if (r.error.code === 'ETIMEDOUT') throw new Error(`${bin} non ha finito in ${TEMPO_MAX_MS / 1000} s`);
    throw new Error(`${bin} non si avvia: ${r.error.message}`);
  }
  return r;
}

const num = (x) => (x === undefined || x === null || x === 'N/A' || x === '' ? null : Number(x));

/** Quello che dice il contenitore, corretto per come si VEDE: rotazione e pixel non quadrati. */
export function sonda(f) {
  const r = ff('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]);
  if (r.status !== 0) throw new Error(`ffprobe non apre il file: ${(r.stderr || '').trim().slice(0, 200)}`);
  const j = JSON.parse(r.stdout || '{}');
  const flussi = j.streams || [];
  const formato = j.format?.format_name || '';
  if (/image2|_pipe$|^png|^mjpeg/.test(formato)) throw new Error(`è un'immagine (${formato}), non un video`);
  const v = flussi.find((s) => s.codec_type === 'video' && s.disposition?.attached_pic !== 1);
  if (!v) throw new Error('nessuna traccia video (al massimo una copertina)');
  // ffprobe può uscire con 0 e larghezza 0 su un file rotto (trappola del 3/12): si guarda il numero.
  if (!(v.width > 0) || !(v.height > 0)) throw new Error('nessuna traccia video leggibile (larghezza 0)');
  const a = flussi.find((s) => s.codec_type === 'audio');
  const [sn, sd] = String(v.sample_aspect_ratio || '1:1').split(':').map(Number);
  const sar = sn > 0 && sd > 0 ? sn / sd : 1;
  const rot = num((v.side_data_list || []).find((x) => x.rotation !== undefined)?.rotation) ?? num(v.tags?.rotate) ?? 0;
  let w = Math.round(v.width * sar), h = v.height;
  if (Math.abs(rot) % 180 === 90) [w, h] = [h, w];
  return {
    indiceVideo: v.index,
    w, h, wCodificata: v.width, hCodificata: v.height, sar, rotazione: rot,
    durataContenitore: num(j.format?.duration) ?? 0,
    durataVideoDichiarata: num(v.duration) ?? num(j.format?.duration) ?? 0,
    inizioVideo: num(v.start_time) ?? 0,
    audio: a ? { indice: a.index, canali: a.channels ?? 2, durata: num(a.duration) ?? num(j.format?.duration) ?? 0, inizio: num(a.start_time) ?? 0 } : null,
  };
}

/** Decodifica il video in copie piccole: le misure vengono da qui, non dal contenitore. */
export function decodifica(f, indiceVideo, t = TAGLIO) {
  const r = ff('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-map', `0:${indiceVideo}`, '-an', '-vf',
    `fps=${t.fps},scale=${t.larghezza}:${t.altezza}:flags=area,format=rgb24`, '-f', 'rawvideo', 'pipe:1'], true);
  const errori = (r.stderr || Buffer.alloc(0)).toString('utf8').split('\n').map((x) => x.trim()).filter(Boolean);
  const n = t.larghezza * t.altezza * 3;
  const fotogrammi = [];
  const dati = r.stdout || Buffer.alloc(0);
  for (let o = 0; o + n <= dati.length; o += n) fotogrammi.push(prepara(dati.subarray(o, o + n)));
  return { fotogrammi, errori, esito: r.status, durata: fotogrammi.length / t.fps };
}

/** Un fotogramma come vettore con la luminosità media e il contrasto tolti (più la media, per le tinte unite). */
export function prepara(rgb) {
  const n = rgb.length;
  let s = 0, s2 = 0;
  for (let i = 0; i < n; i += 3) {
    const y = 0.299 * rgb[i] + 0.587 * rgb[i + 1] + 0.114 * rgb[i + 2];
    s += y; s2 += y * y;
  }
  const media = s / (n / 3);
  const dev = Math.sqrt(Math.max(0, s2 / (n / 3) - media * media));
  const scala = Math.max(8, dev);
  const z = new Float32Array(n);
  for (let i = 0; i < n; i++) z[i] = (rgb[i] - media) / scala;
  return { z, media, dev, rgb: Uint8Array.from(rgb) };
}

/** Quanta parte dell'immagine cambia davvero fra due fotogrammi (0-1), sui colori veri e non normalizzati. */
export function areaCambiata(a, b, soglia = 24) {
  let c = 0;
  for (let i = 0; i < a.rgb.length; i += 3) {
    const d = Math.max(Math.abs(a.rgb[i] - b.rgb[i]), Math.abs(a.rgb[i + 1] - b.rgb[i + 1]), Math.abs(a.rgb[i + 2] - b.rgb[i + 2]));
    if (d > soglia) c++;
  }
  return c / (a.rgb.length / 3);
}

/** Distanza fra due fotogrammi: forme e colori, non luce. Sulle tinte unite (niente forme) conta la luce. */
export function distanza(a, b) {
  let s = 0;
  for (let i = 0; i < a.z.length; i++) s += Math.abs(a.z[i] - b.z[i]);
  const piatto = Math.max(0, 1 - Math.max(a.dev, b.dev) / 12);
  return s / a.z.length + (piatto * Math.abs(a.media - b.media)) / 64;
}

/**
 * Trova i cambi d'inquadratura. Ritorna i secondi dei tagli (prima dell'unione delle inquadrature troppo corte).
 * @param {{z:Float32Array,media:number,dev:number}[]} fs fotogrammi preparati, a t.fps al secondo
 */
export function trovaTagli(fs, t = TAGLIO) {
  const N = fs.length;
  if (N < 3) return [];
  const cache = new Map();
  const D = (i, j) => {
    if (i < 0 || j < 0 || i >= N || j >= N) return null;
    const k = i * N + j;
    if (!cache.has(k)) cache.set(k, distanza(fs[i], fs[j]));
    return cache.get(k);
  };
  const J = Math.round(t.tenuta * t.fps);
  // tenuta: fra il fotogramma prima del confine e i successivi (e viceversa) la differenza resta alta per 0,3 s
  const tiene = (prima, dopo) => {
    let m = Infinity;
    for (let j = 0; j <= J; j++) {
      const x = D(prima, dopo + j); if (x !== null) m = Math.min(m, x);
      const y = D(prima - j, dopo); if (y !== null) m = Math.min(m, y);
    }
    return m;
  };
  // 1) cambi netti e passaggi brevi: confini dove l'immagine cambia e non torna
  const netti = [];
  for (let i = 1; i < N; i++) if (D(i - 1, i) > t.netto && tiene(i - 1, i) > t.netto) netti.push(i);
  // anche dentro uno scorrimento ogni fotogramma è nuovo: i confini vicini sono un solo passaggio
  const eventi = [];
  const G = Math.round(t.gruppo * t.fps);
  for (const i of netti) {
    const ultimo = eventi[eventi.length - 1];
    if (ultimo && i - ultimo.fine <= G) ultimo.fine = i; else eventi.push({ inizio: i, fine: i });
  }
  const tagli = [];
  for (const e of eventi) {
    if ((e.fine - e.inizio) / t.fps > t.passaggioMax) continue; // movimento continuo della camera
    if (tiene(e.inizio - 1, e.fine) <= t.netto) continue;      // prima e dopo il passaggio è la stessa immagine
    if (areaCambiata(fs[e.inizio - 1], fs[Math.min(N - 1, e.fine + J)]) <= t.area) continue; // è cambiata solo una scritta
    tagli.push({ f: e.inizio, tipo: 'netto' }); // il taglio è dove l'immagine nuova comincia a vedersi
  }
  // 2) dissolvenze: il fotogramma 0,4 s prima e quello 0,4 s dopo sono diversi, e la camera intanto era quasi ferma.
  //    Una sola distanza, di proposito: a 0,8 s si vedrebbero anche le dissolvenze di 1,5 s, ma anche lo scorrimento
  //    di una pagina sul telefono (reel del 22/12, 16,2 s), che per l'occhio è la stessa inquadratura. Una dissolvenza
  //    oltre il secondo può sfuggire: l'errore va verso il rosso (il reel sembra più lento), mai verso il verde.
  for (const scala of [1]) {
    const K = Math.round(t.morbido * scala * t.fps), S = Math.round(K / 2);
    let corsa = null;
    const chiudi = () => {
      if (!corsa) return;
      const vicino = tagli.some((x) => Math.abs(x.f - corsa.picco) <= K + S);
      const cambia = areaCambiata(fs[corsa.picco - K], fs[corsa.picco + K]) > t.area;
      if (!vicino && cambia && corsa.fine - corsa.inizio >= 2) tagli.push({ f: (corsa.inizio + corsa.fine) / 2, tipo: 'dissolvenza' });
      corsa = null;
    };
    for (let i = K + S; i < N - K - S; i++) {
      const g = D(i - K, i + K);
      const mossa = Math.max(0.02, D(i - K - S, i - K), D(i + K, i + K + S));
      // il movimento lontano, su 0,4 s, portato a 0,8 s (×2): con la camera che scorre regolare vale quanto g
      const lontano = 2 * Math.max(D(i - 3 * K, i - 2 * K) ?? 0, D(i + 2 * K, i + 3 * K) ?? 0);
      if (g > t.morbidoSoglia && g > t.morbidoRapporto * mossa && g > t.morbidoLontano * lontano) {
        if (!corsa) corsa = { inizio: i, fine: i, picco: i, g };
        corsa.fine = i;
        if (g > corsa.g) { corsa.g = g; corsa.picco = i; }
      } else chiudi();
    }
    chiudi();
  }
  return tagli.map((x) => x.f / t.fps).sort((a, b) => a - b);
}

/** Dai tagli alle inquadrature; quelle sotto t.micro secondi si uniscono alla successiva (all'ultima, la precedente). */
export function inquadrature(tagli, durata, t = TAGLIO) {
  let confini = [0, ...tagli.filter((x) => x > 0 && x < durata), durata];
  let cambiato = true;
  while (cambiato && confini.length > 2) {
    cambiato = false;
    for (let k = 0; k < confini.length - 1; k++) {
      if (confini[k + 1] - confini[k] < t.micro) {
        // si toglie il confine che chiude l'inquadratura corta (o quello che la apre, se è l'ultima)
        confini.splice(k + 1 < confini.length - 1 ? k + 1 : k, 1);
        cambiato = true;
        break;
      }
    }
  }
  return { tagli: confini.slice(1, -1), durate: confini.slice(1).map((x, i) => x - confini[i]) };
}

export function mediana(xs) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Quanto di [0, finestra] è coperto dagli intervalli (inizio, fine). */
export function copertura(intervalli, finestra) {
  let s = 0;
  for (const [a, b] of intervalli) s += Math.max(0, Math.min(b, finestra) - Math.max(a, 0));
  return s;
}

function intervalli(testo, chiaveInizio, chiaveFine, scarto = 0) {
  const out = [];
  let aperto = null;
  const re = new RegExp(`(${chiaveInizio}|${chiaveFine})\\s*:\\s*(-?[\\d.]+)`, 'g');
  for (const m of testo.matchAll(re)) {
    const x = Number(m[2]) - scarto;
    if (m[1] === chiaveInizio) aperto = x;
    else if (aperto !== null) { out.push([aperto, x]); aperto = null; }
  }
  if (aperto !== null) out.push([aperto, Infinity]);
  return out;
}

/** Secondi di muto nel primo `finestra`: la traccia che parte in ritardo si riempie di silenzio, come fa il lettore. */
function mutoInApertura(f, s, finestra) {
  const r = ff('ffmpeg', ['-nostdin', '-i', f, '-map', `0:${s.audio.indice}`, '-vn', '-af',
    'aresample=async=1:first_pts=0,silencedetect=noise=-35dB:d=0.2', '-f', 'null', '-']);
  const err = r.stderr || '';
  if (r.status !== 0) throw new Error(`ffmpeg non legge l'audio: ${err.trim().split('\n').pop()}`);
  // il ritardo dell'audio rispetto al video conta come muto anche se il riempimento non c'è
  const ritardo = Math.max(0, s.audio.inizio - s.inizioVideo);
  const muti = intervalli(err, 'silence_start', 'silence_end');
  if (ritardo > 0) muti.push([0, ritardo]);
  return Math.min(finestra, copertura(muti, finestra));
}

function volume(f, s) {
  const filtro = s.audio.canali === 1 ? 'ebur128=peak=true:dualmono=true' : 'ebur128=peak=true';
  const r = ff('ffmpeg', ['-nostdin', '-i', f, '-map', `0:${s.audio.indice}`, '-vn', '-af', filtro, '-f', 'null', '-']);
  const err = r.stderr || '';
  if (r.status !== 0) throw new Error(`ffmpeg non misura il volume: ${err.trim().split('\n').pop()}`);
  const sommario = err.slice(err.lastIndexOf('Summary:'));
  const i = sommario.match(/I:\s+(-?[\d.]+|-inf)\s+LUFS/);
  const p = sommario.match(/True peak:[\s\S]*?Peak:\s+(-?[\d.]+|-inf)\s+dBFS/);
  const n = (m) => (!m ? null : m[1] === '-inf' ? -Infinity : Number(m[1]));
  return { lufs: n(i), picco: n(p) };
}

function neroInApertura(f, s, finestra) {
  const r = ff('ffmpeg', ['-nostdin', '-i', f, '-map', `0:${s.indiceVideo}`, '-an', '-vf', 'blackdetect=d=0.1:pix_th=0.10', '-f', 'null', '-']);
  const err = r.stderr || '';
  if (r.status !== 0) throw new Error(`ffmpeg non legge il video: ${err.trim().split('\n').pop()}`);
  return copertura(intervalli(err, 'black_start', 'black_end', s.inizioVideo), finestra);
}

function somiglianzaGiro(f, s, durata) {
  // SSIM fra il primo e l'ultimo fotogramma (rimpiccioliti): misura se il finale torna all'inizio.
  const fine = Math.max(0, durata - 0.1).toFixed(2);
  const r = ff('ffmpeg', ['-nostdin', '-v', 'info', '-i', f, '-ss', fine, '-i', f, '-filter_complex',
    `[0:${s.indiceVideo}]trim=end_frame=1,scale=180:320,setpts=PTS-STARTPTS[a];[1:${s.indiceVideo}]trim=end_frame=1,scale=180:320,setpts=PTS-STARTPTS[b];[a][b]ssim`,
    '-frames:v', '1', '-f', 'null', '-']);
  const m = (r.stderr || '').match(/All:([\d.]+)/);
  return m ? Number(m[1]) : null;
}

const due = (x) => Number(x.toFixed(2));

export function controlla(file, SOGLIE = SOGLIE_PREDEFINITE, opzioni = {}) {
  const ref = { file, rossi: [], avvisi: [], misure: {} };
  const f = resolve(file); // un percorso assoluto non si confonde mai con un'opzione di ffmpeg («-reel.mp4»)
  if (!existsSync(f)) { ref.errore = 'il file non esiste'; return ref; }
  if (!statSync(f).isFile()) { ref.errore = 'non è un file'; return ref; }
  try {
    const s = sonda(f);
    const dec = decodifica(f, s.indiceVideo);
    if (dec.fotogrammi.length < 2) { ref.errore = `si decodificano solo ${dec.fotogrammi.length} fotogrammi: non è un video`; return ref; }
    const m = ref.misure;
    const rosso = (regola, testo) => ref.rossi.push({ regola, testo });
    const durata = dec.durata;
    m.risoluzione = `${s.w}×${s.h}`;
    if (s.rotazione || s.sar !== 1) m.codificata = `${s.wCodificata}×${s.hCodificata}, rotazione ${s.rotazione}°, pixel ${s.sar.toFixed(2)}:1`;
    m.durata = due(durata);
    m.durataContenitore = due(s.durataContenitore);

    const mancano = s.durataVideoDichiarata - durata;
    if (dec.esito !== 0 || dec.errori.length || mancano > Math.max(0.5, 0.05 * s.durataVideoDichiarata)) {
      const perche = dec.errori.length ? `errore di decodifica «${dec.errori[0].slice(0, 120)}»` : `ffmpeg esce con ${dec.esito}`;
      rosso('file-integro', mancano > 0.5 ? `si vedono ${due(durata)} s di video su ${due(s.durataVideoDichiarata)} dichiarati: il file è tagliato o rotto` : perche);
    }

    const nove16 = Math.abs(s.w / s.h - 9 / 16) < 0.01;
    if (s.w < 1080 || s.h < 1920 || !nove16) rosso('risoluzione', `si vede ${s.w}×${s.h}: serve almeno 1080×1920 in 9:16`);
    if (durata < SOGLIE.minDurata || durata > SOGLIE.maxDurata) {
      rosso('durata', `${m.durata} s di video: deve stare fra ${SOGLIE.minDurata} e ${SOGLIE.maxDurata} s`);
    }

    const grezzi = trovaTagli(dec.fotogrammi);
    const q = inquadrature(grezzi, durata);
    m.tagli = q.tagli.map(due);
    m.primaInquadratura = due(q.durate[0]);
    m.inquadraturaMediana = due(mediana(q.durate));
    m.inquadraturaPiuLunga = due(Math.max(...q.durate));
    if (opzioni.pianoSequenza) {
      ref.avvisi.push({ regola: 'piano-sequenza', testo: 'ripresa unica dichiarata: gancio e ritmo non misurati, il gancio lo fa la persona' });
    } else {
      if (m.primaInquadratura > SOGLIE.primoTaglio) {
        rosso('gancio', `la prima inquadratura dura ${m.primaInquadratura} s: il primo cambio deve arrivare entro ${SOGLIE.primoTaglio} s`);
      }
      if (m.inquadraturaMediana > SOGLIE.ritmo) {
        rosso('ritmo', `inquadratura mediana ${m.inquadraturaMediana} s: il ritmo chiede ${SOGLIE.ritmo} s o meno`);
      }
      if (m.inquadraturaPiuLunga > SOGLIE.maxInquadratura) {
        rosso('inquadratura-lunga', `un'inquadratura dura ${m.inquadraturaPiuLunga} s: nessuna oltre ${SOGLIE.maxInquadratura} s`);
      }
    }

    if (!s.audio) {
      rosso('audio-subito', 'il reel non ha una traccia audio');
    } else {
      const muto = mutoInApertura(f, s, SOGLIE.finestraApertura);
      m.mutoIniziale = due(muto);
      if (muto > SOGLIE.mutoMax) rosso('audio-subito', `nel primo secondo ${due(muto)} s sono muti: il suono parte col primo fotogramma`);
      const v = volume(f, s);
      m.lufs = v.lufs;
      m.piccoVero = v.picco;
      if (s.audio.canali === 1) ref.avvisi.push({ regola: 'mono', testo: 'audio mono: misurato come lo sente chi ascolta in stereo' });
      if (v.lufs === null || !(Math.abs(v.lufs - SOGLIE.lufs) <= SOGLIE.lufsTolleranza)) {
        rosso('volume', `${v.lufs} LUFS: serve ${SOGLIE.lufs} (±${SOGLIE.lufsTolleranza})`);
      }
      if (v.picco !== null && v.picco > SOGLIE.piccoMax) rosso('volume', `picco vero ${v.picco} dBTP: non oltre ${SOGLIE.piccoMax}`);
      m.durataAudio = due(s.audio.durata);
      if (Math.abs(s.audio.durata + s.audio.inizio - s.inizioVideo - durata) > SOGLIE.tracceTolleranza) {
        rosso('tracce', `audio ${due(s.audio.durata)} s, video ${due(durata)} s: il reel finisce con un fermo immagine o muto`);
      }
    }

    const nero = neroInApertura(f, s, SOGLIE.finestraApertura);
    m.neroIniziale = due(nero);
    if (nero > SOGLIE.neroMax) rosso('nero', `${due(nero)} s di nero nel primo secondo: il primo fotogramma dev'essere già il gancio`);

    const giro = somiglianzaGiro(f, s, durata);
    m.giroSomiglianza = giro;
    if (giro === null) ref.avvisi.push({ regola: 'giro', testo: 'non sono riuscito a confrontare il primo e l\'ultimo fotogramma' });
    else if (giro < 0.35) ref.avvisi.push({ regola: 'giro', testo: `il finale non torna all'inizio (somiglianza ${giro.toFixed(2)})` });
  } catch (e) {
    ref.errore = e.message;
  }
  return ref;
}

// --- uso da riga di comando -------------------------------------------------------------------------------------
const OPZIONI_NUMERO = { '--min-durata': 'minDurata', '--max-durata': 'maxDurata', '--primo-taglio': 'primoTaglio', '--ritmo': 'ritmo', '--max-inquadratura': 'maxInquadratura' };

export function leggiArgomenti(argv) {
  const SOGLIE = { ...SOGLIE_PREDEFINITE };
  const opzioni = { json: false, pianoSequenza: false };
  const files = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a in OPZIONI_NUMERO) {
      const v = argv[++i];
      // solo numeri decimali scritti per esteso: niente vuoti, negativi, «0x10», «1e3» o «Infinity»
      if (v === undefined || !/^\d+(\.\d+)?$/.test(v)) return { errore: `${a} vuole un numero positivo (es. 2.5), non «${v ?? ''}»` };
      SOGLIE[OPZIONI_NUMERO[a]] = Number(v);
      continue;
    }
    if (a === '--json') { opzioni.json = true; continue; }
    if (a === '--piano-sequenza') { opzioni.pianoSequenza = true; continue; }
    if (a === '--') { files.push(...argv.slice(i + 1)); break; }
    if (a.startsWith('--')) return { errore: `opzione sconosciuta: ${a}` };
    files.push(a);
  }
  for (const k of ['primoTaglio', 'ritmo', 'maxInquadratura', 'maxDurata']) if (!(SOGLIE[k] > 0)) return { errore: `${k} deve essere più di zero` };
  if (SOGLIE.minDurata >= SOGLIE.maxDurata) return { errore: `la durata minima (${SOGLIE.minDurata}) deve stare sotto la massima (${SOGLIE.maxDurata})` };
  if (!files.length) return { errore: 'Uso: node controlla-reel.mjs <reel.mp4> [altri.mp4 …] [--json] [--piano-sequenza]' };
  return { SOGLIE, opzioni, files };
}

function principale() {
  const arg = leggiArgomenti(process.argv.slice(2));
  if (arg.errore) { console.error(arg.errore); process.exit(2); }
  for (const bin of ['ffprobe', 'ffmpeg']) {
    const r = spawnSync(bin, ['-version'], { encoding: 'utf8' });
    if (r.error || r.status !== 0) { console.error(`${bin} non è installato: serve per misurare il reel`); process.exit(2); }
  }
  const referti = arg.files.map((f) => controlla(f, arg.SOGLIE, arg.opzioni));
  const rotto = referti.some((r) => r.errore);
  const rossi = referti.some((r) => r.rossi.length);
  if (arg.opzioni.json) {
    console.log(JSON.stringify({ soglie: arg.SOGLIE, referti }, null, 2));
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
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) principale();
