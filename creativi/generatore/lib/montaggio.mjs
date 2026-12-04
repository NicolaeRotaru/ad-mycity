// Il montaggio finale: dalle clip vincitrici (e dalle riprese vere) al reel 1080×1920 pronto per il controllo della forma.
// La ricetta viene dalle lezioni del 3-4/12/2026 (skill video-virali, sezioni 6 e 7-bis):
//   - ogni scena tagliata alla sua durata, portata a 1080×1920 e 30 fotogrammi al secondo;
//   - una correzione colore leggera e uguale per tutte (contrasto +4%, saturazione +5%) e una grana fine che si muove:
//     la grana nasconde la plastica tipica delle clip generate e lega le riprese vere a quelle generate;
//   - le scritte nella zona sicura: mai nel 14% alto né nel 30% basso, dove Instagram mette nome, didascalia e bottoni;
//   - l'audio: i suoni delle scene sul taglio, la voce 0,3 s dopo l'inizio, la musica sotto la voce;
//   - il volume in due passate: si misura, poi si porta a −14 LUFS con picco vero −1,5 dBTP.
// Il reel montato passa sempre da creativi/studio-social/controlla-reel.mjs: se è rosso, non è finito.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';

export const FORMATO = { w: 1080, h: 1920, fps: 30 };
export const GRADO = 'eq=contrast=1.04:saturation=1.05,noise=alls=6:allf=t,unsharp=5:5:0.35';
export const FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf';
export const ZONA_SICURA = { alto: 0.14, basso: 0.30 };

function ff(args, cosa) {
  const r = spawnSync('ffmpeg', ['-nostdin', '-y', '-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 600_000 });
  if (r.error) throw new Error(`ffmpeg non parte (${cosa}): ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg fallisce (${cosa}): ${(r.stderr || '').trim().split('\n').slice(-3).join(' · ')}`);
  return r;
}

/** Va a capo da sola: righe di al massimo `max` caratteri, al massimo tre righe. */
export function aCapo(testo, max = 18) {
  const righe = [];
  for (const parola of String(testo).trim().split(/\s+/)) {
    const ultima = righe[righe.length - 1];
    if (ultima && (ultima + ' ' + parola).length <= max) righe[righe.length - 1] = ultima + ' ' + parola;
    else righe.push(parola);
  }
  if (righe.length > 3) throw new Error(`scritta troppo lunga per un reel («${testo}»): al massimo tre righe da ${max} caratteri`);
  return righe.join('\n');
}

/**
 * Da dove prende ogni scena il suo video.
 * @param {object} piano  il piano del reel
 * @param {string} cartellaPiano  la cartella del piano (i percorsi delle riprese vere sono relativi a lei)
 * @param {string} uscite  la cartella delle uscite della scheda (uscite/<scena>/vincitrice.mp4)
 */
export function sorgenti(piano, cartellaPiano, uscite) {
  return piano.scene.map((s) => {
    const file = s.tipo === 'vero' ? resolve(cartellaPiano, s.video) : join(uscite, s.id, 'vincitrice.mp4');
    if (!existsSync(file)) throw new Error(`scena ${s.id}: manca ${file}${s.tipo === 'genera' ? ' (la scheda non ha consegnato la vincitrice)' : ''}`);
    return { scena: s, file, da: Number(s.da ?? 0) };
  });
}

/** Il grafo ffmpeg del video: scene tagliate, formato unico, colore, grana, scritte nella zona sicura, poi in fila. */
export function filtroVideo(pezzi, fileScritte, fileFiligrana = null) {
  const { w, h, fps } = FORMATO;
  const yMin = Math.round(h * ZONA_SICURA.alto), yMax = Math.round(h * (1 - ZONA_SICURA.basso));
  const catene = pezzi.map((p, i) => {
    let c = `[${i}:v]trim=start=${p.da}:duration=${p.scena.secondi},setpts=PTS-STARTPTS,`
      + `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1,fps=${fps},format=yuv420p,${GRADO}`;
    if (fileScritte[i]) {
      // la scritta sta sopra il 30% basso: il suo fondo tocca yMax, e non sale mai oltre yMin
      c += `,drawtext=fontfile=${FONT}:textfile=${fileScritte[i]}:fontsize=72:line_spacing=12:fontcolor=white`
        + `:borderw=5:bordercolor=black@0.85:x=(w-text_w)/2:y=max(${yMin}\\,${yMax}-text_h)`;
    }
    return `${c}[v${i}]`;
  });
  // la filigrana marca i reel che non vanno pubblicati (la prova finta): in alto a sinistra, sopra tutto
  const filigrana = fileFiligrana ? `,drawtext=fontfile=${FONT}:textfile=${fileFiligrana}:fontsize=54:fontcolor=red:borderw=4:bordercolor=white:x=40:y=${yMin + 20}` : '';
  return `${catene.join(';')};${pezzi.map((_, i) => `[v${i}]`).join('')}concat=n=${pezzi.length}:v=1:a=0${filigrana}[v]`;
}

/**
 * Monta il reel.
 * @returns {{ uscita: string, secondi: number, loudnorm: object }}
 */
export function monta(piano, { cartellaPiano, uscite, uscita, filigrana = null }) {
  const pezzi = sorgenti(piano, cartellaPiano, uscite);
  const totale = pezzi.reduce((a, p) => a + p.scena.secondi, 0);
  const tmp = mkdtempSync(join(tmpdir(), 'monta-'));
  try {
    // 1) il video, senza audio
    const scritte = pezzi.map((p, i) => {
      if (!p.scena.scritta) return null;
      const f = join(tmp, `scritta${i}.txt`);
      writeFileSync(f, aCapo(p.scena.scritta));
      return f;
    });
    let fileFiligrana = null;
    if (filigrana) { fileFiligrana = join(tmp, 'filigrana.txt'); writeFileSync(fileFiligrana, filigrana); }
    const video = join(tmp, 'video.mp4');
    ff([...pezzi.flatMap((p) => ['-i', p.file]), '-filter_complex', filtroVideo(pezzi, scritte, fileFiligrana), '-map', '[v]',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FORMATO.fps), video], 'video');

    // 2) l'audio: suoni sulle scene, voce 0,3 s dopo l'inizio, musica sotto
    const ingressi = [], rami = [];
    let inizio = 0;
    for (const p of pezzi) {
      if (p.scena.suono) {
        // «ripresa»: il suono vero della ripresa stessa, dallo stesso punto del video (il suono migliore che c'è)
        const dalVideo = p.scena.suono === 'ripresa';
        const k = ingressi.push(dalVideo ? p.file : resolve(cartellaPiano, p.scena.suono)) - 1;
        const ms = Math.round(inizio * 1000);
        rami.push(`[${k}:a]atrim=start=${dalVideo ? p.da : 0}:duration=${p.scena.secondi},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,adelay=${ms}|${ms}[s${k}]`);
      }
      inizio += p.scena.secondi;
    }
    if (piano.voce) {
      const k = ingressi.push(resolve(cartellaPiano, piano.voce)) - 1;
      rami.push(`[${k}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=300|300[s${k}]`);
    }
    if (piano.musica) {
      const k = ingressi.push(resolve(cartellaPiano, piano.musica)) - 1;
      const sotto = piano.voce ? 0.22 : 0.8; // sotto una voce la musica scende di ~13 dB
      rami.push(`[${k}:a]atrim=duration=${totale},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=${sotto},afade=t=out:st=${Math.max(0, totale - 0.6)}:d=0.6[s${k}]`);
    }
    if (!ingressi.length) throw new Error('nessun audio: serve almeno la musica, la voce o i suoni delle scene (un reel muto è rosso)');
    for (const f of ingressi) if (!existsSync(f)) throw new Error(`manca il file audio ${f}`);
    const etichette = rami.map((r) => r.slice(r.lastIndexOf('[')));
    const misto = join(tmp, 'misto.wav');
    ff([...ingressi.flatMap((f) => ['-i', f]), '-filter_complex',
      `${rami.join(';')};${etichette.join('')}amix=inputs=${etichette.length}:normalize=0:duration=longest,asetpts=N/SR/TB,apad=whole_dur=${totale}[a]`,
      // la lunghezza la fissa -t: un atrim dopo amix e apad, su ffmpeg 6.1, tagliava il misto a 2 s (prova finta del 4/12)
      '-map', '[a]', '-t', String(totale), '-c:a', 'pcm_s24le', '-ar', '48000', misto], 'audio');

    // 3) il volume in due passate: prima si misura, poi si corregge in modo lineare (niente pompaggio)
    const misura = ff(['-i', misto, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], 'misura del volume');
    const testo = misura.stderr.slice(misura.stderr.lastIndexOf('{'));
    const m = JSON.parse(testo.slice(0, testo.indexOf('}') + 1));
    const ln = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;

    // 4) insieme: video copiato, audio corretto, lunghi uguali
    const fine = resolve(uscita);
    ff(['-i', video, '-i', misto, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `${ln},aresample=48000`,
      '-c:a', 'aac', '-b:a', '192k', '-t', String(totale), '-movflags', '+faststart', fine], 'unione');
    return { uscita: fine, secondi: totale, loudnorm: m };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

export const CONTROLLO_REEL = resolve(dirname(new URL(import.meta.url).pathname), '..', '..', 'studio-social', 'controlla-reel.mjs');

/** Il cancello: il reel montato passa dal controllo della forma. */
export function controllaReel(file, extra = []) {
  const r = spawnSync(process.execPath, [CONTROLLO_REEL, file, '--json', ...extra], { encoding: 'utf8', timeout: 600_000 });
  let referto = null;
  try { referto = JSON.parse(r.stdout).referti[0]; } catch { /* niente JSON: uso sbagliato o strumenti mancanti */ }
  return { esito: r.status, referto, stderr: r.stderr };
}
