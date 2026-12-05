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
import { existsSync, mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { aCapo } from './scritte.mjs';

export { aCapo };

export const FORMATO = { w: 1080, h: 1920, fps: 30 };
export const GRADO = 'eq=contrast=1.04:saturation=1.05,noise=alls=6:allf=t,unsharp=5:5:0.35';
export const FONT = '/usr/share/fonts/opentype/inter/Inter-Bold.otf';
export const ZONA_SICURA = { alto: 0.14, basso: 0.30 };

function ff(args, cosa, cwd = undefined) {
  const r = spawnSync('ffmpeg', ['-nostdin', '-y', '-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 64 << 20, timeout: 600_000, cwd });
  if (r.error) throw new Error(`ffmpeg non parte (${cosa}): ${r.error.message}`);
  if (r.status !== 0) throw new Error(`ffmpeg fallisce (${cosa}): ${(r.stderr || '').trim().split('\n').slice(-3).join(' · ')}`);
  return r;
}

/** Un montaggio che non parte perché qualcosa non va nel piano o nei file: genera.mjs esce 1, non 2. */
export class NonSiMonta extends Error {
  constructor(errori) { super(errori.join('\n')); this.errori = errori; }
}

/** Durata e tracce di un file, con ffprobe. */
export function sonda(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', file], { encoding: 'utf8', timeout: 60_000 });
  if (r.error) throw new Error(`ffprobe non parte: ${r.error.message}`);
  if (r.status !== 0) return { leggibile: false };
  const j = JSON.parse(r.stdout || '{}');
  const tipi = (j.streams || []).map((x) => x.codec_type);
  return { leggibile: true, durata: Number(j.format?.duration) || 0, video: tipi.includes('video'), audio: tipi.includes('audio') };
}

/**
 * Le riprese vere e i file audio del piano, guardati prima di spendere e prima di montare (collaudo del 4/12, G14):
 * una ripresa più corta di quello che si chiede, o senza suono quando si vuole il suono della ripresa, prima si
 * scopriva dopo minuti di codifica, con un messaggio di ffmpeg che non diceva quale scena.
 * @param {boolean} [mancantiSonoErrori=false]  al montaggio un file che manca è un errore; prima è solo un avviso
 */
export function controllaFile(piano, cartellaPiano, { mancantiSonoErrori = false } = {}) {
  const errori = [], avvisi = [];
  const manca = (cosa) => (mancantiSonoErrori ? errori : avvisi).push(cosa);
  for (const s of piano.scene) {
    if (s.tipo === 'vero') {
      const f = resolve(cartellaPiano, s.video);
      if (!existsSync(f)) { manca(`scena ${s.id}: manca la ripresa ${s.video}`); continue; }
      const m = sonda(f);
      const serve = Number(s.da ?? 0) + s.secondi;
      if (!m.leggibile || !m.video) errori.push(`scena ${s.id}: la ripresa ${s.video} non si legge come video`);
      else if (m.durata + 0.05 < serve) errori.push(`scena ${s.id}: la ripresa dura ${m.durata.toFixed(2)} s, ma la scena ne chiede ${serve.toFixed(2)} (da ${Number(s.da ?? 0)} per ${s.secondi})`);
      if (m.leggibile && s.suono === 'ripresa' && !m.audio) errori.push(`scena ${s.id}: vuole il suono della ripresa, ma ${s.video} non ha l'audio`);
    }
    if (s.suono && s.suono !== 'ripresa') audio(resolve(cartellaPiano, s.suono), s.suono, `scena ${s.id}: il suono`, `scena ${s.id}: manca il suono ${s.suono}`);
  }
  for (const campo of ['musica', 'voce']) if (piano[campo]) audio(resolve(cartellaPiano, piano[campo]), piano[campo], `${campo}: il file`, `${campo}: manca il file ${piano[campo]}`);
  return { errori, avvisi };
  // un file audio che c'è deve anche leggersi e avere una traccia audio: prima un mp3 rotto si scopriva dopo la codifica del video (N11)
  function audio(f, nome, chi, mancaMsg) {
    if (!existsSync(f)) { manca(mancaMsg); return; }
    const m = sonda(f);
    if (!m.leggibile || !m.audio) errori.push(`${chi} ${nome} non si legge come audio (rotto, o è un altro tipo di file)`);
  }
}

/**
 * Il cancello del giudice (collaudo del 4/12, G1): una scena generata entra nel reel solo se la scheda l'ha data
 * «buona». Una scena da rifare entra solo se qualcuno l'ha guardata a schermo intero e la accetta per nome.
 * In più (N6) l'esito deve essere DI QUESTO lavoro e aver guardato il pezzo che il reel usa: l'impronta della scena
 * nell'esito è quella scritta in lavoro.json, e la finestra giudicata copre da..da+secondi. Se allunghi una scena dopo
 * il giro, o riporti un esito vecchio, il reel non si monta: la coda mai guardata non entra in silenzio.
 * @param {object|null} esito  esito.json della scheda
 * @param {string[]} accetta   le scene da rifare accettate a mano
 * @param {object|null} [lavoro]  lavoro.json della stessa cartella. null: manca, errore. undefined: il legame non si controlla
 *                                (solo per le prove sullo stato; monta() lo passa sempre)
 */
export function controllaPromosse(piano, esito, accetta = [], lavoro = undefined) {
  const errori = [];
  const generate = piano.scene.filter((s) => s.tipo === 'genera');
  for (const id of accetta) if (!generate.some((s) => s.id === id)) errori.push(`--accetta-da-rifare: la scena «${id}» non c'è, o non è generata`);
  if (!generate.length) return errori;
  if (!esito) return [...errori, 'manca esito.json della scheda: senza il voto del giudice le clip generate non entrano nel reel'];
  if (lavoro === null) errori.push('manca lavoro.json accanto a esito.json: senza, non so se l\'esito è di questo lavoro');
  for (const s of generate) {
    const st = esito.scene?.[s.id];
    if (!st) { errori.push(`scena ${s.id}: la scheda non l'ha giudicata`); continue; }
    if (st.stato === 'buona' || (accetta.includes(s.id) && st.vincitrice)) {
      if (lavoro !== undefined && lavoro !== null) errori.push(...controllaLegame(s, st, lavoro));
      continue;
    }
    const perche = st.motivo || (st.motivi || []).join('; ') || 'nessun motivo scritto';
    errori.push(`scena ${s.id}: il giudice l'ha data «${st.stato}»${st.voto !== undefined ? ` (voto ${st.voto})` : ''}: ${perche}. `
      + (st.vincitrice ? `Rifalla, oppure guardala a schermo intero e montala lo stesso con --accetta-da-rifare ${s.id}` : 'Va rifatta: non c\'è nessuna clip da montare'));
  }
  return errori;
}

/** L'esito di una scena appartiene al lavoro e ha guardato il pezzo che il reel usa (N6). */
function controllaLegame(s, st, lavoro) {
  const rifai = 'Rifai il giro della scheda per questa scena (o rigiudicala) prima di montare';
  const attesa = lavoro.giudizio?.scene?.[s.id]?.impronta;
  if (!attesa) return [`scena ${s.id}: lavoro.json non ha l'impronta della scena (è un lavoro vecchio): non posso sapere se l'esito è suo. ${rifai}`];
  if (!st.impronta) return [`scena ${s.id}: l'esito non porta l'impronta del lavoro (è di un giro vecchio, o di un altro lavoro). ${rifai}`];
  if (st.impronta !== attesa) return [`scena ${s.id}: l'esito è di un lavoro diverso da questo lavoro.json (impronta ${st.impronta}, attesa ${attesa}): prompt, camera, immagine o durata sono cambiati dopo il giudizio. ${rifai}`];
  const g = st.giudicato;
  if (!g || !Number.isFinite(g.inizio) || !Number.isFinite(g.secondi)) return [`scena ${s.id}: l'esito non dice quale pezzo il giudice ha guardato. ${rifai}`];
  const da = Number(s.da ?? 0), fino = da + s.secondi, eps = 1e-6;
  if (g.inizio > da + eps || g.inizio + g.secondi < fino - eps) {
    return [`scena ${s.id}: il reel usa i secondi da ${da} a ${fino}, ma il giudice ha guardato da ${g.inizio} a ${g.inizio + g.secondi}: il pezzo in più non l'ha visto nessuno. ${rifai}`];
  }
  return [];
}

/**
 * Da dove prende ogni scena il suo video.
 * @param {object} piano  il piano del reel
 * @param {string} cartellaPiano  la cartella del piano (i percorsi delle riprese vere sono relativi a lei)
 * @param {string} uscite  la cartella delle uscite della scheda (uscite/<scena>/vincitrice.mp4)
 */
export function sorgenti(piano, cartellaPiano, uscite, esito = null, { accettaNonIngrandite = [], avvisi = [] } = {}) {
  return piano.scene.map((s) => {
    let file = s.tipo === 'vero' ? resolve(cartellaPiano, s.video) : join(uscite, s.id, 'vincitrice.mp4');
    const st = esito?.scene?.[s.id];
    if (s.tipo === 'genera' && !existsSync(file) && st?.vincitrice) {
      // La vincitrice ingrandita manca. Una scena da rifare accettata a mano non è mai stata ingrandita: si monta la sua
      // variante piccola com'è, ma lo si dice. Una scena «buona» NON ingrandita è un giro rimasto a metà: non entra a
      // 720×1280 in silenzio in un reel da 1080×1920 (N13), salvo --accetta-non-ingrandite.
      if (st.stato === 'buona' && !accettaNonIngrandite.includes(s.id)) {
        throw new NonSiMonta([`scena ${s.id}: il giudice l'ha data buona ma la scheda non l'ha ingrandita (manca vincitrice.mp4): si monterebbe la variante piccola, a 720×1280. Rifai il giro, oppure montala così con --accetta-non-ingrandite ${s.id}`]);
      }
      file = join(uscite, s.id, st.vincitrice);
      avvisi.push(`scena ${s.id}: non ingrandita, si monta la variante a risoluzione piccola (${st.vincitrice})`);
    }
    if (!existsSync(file)) throw new NonSiMonta([`scena ${s.id}: manca ${file}${s.tipo === 'genera' ? ' (la scheda non ha consegnato la vincitrice)' : ''}`]);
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
      // la scritta sta sopra il 30% basso: il suo fondo tocca yMax, e non sale mai oltre yMin.
      // expansion=none: senza, «Sconto 20%» spariva e «%{n}» diventava il numero del fotogramma (collaudo del 4/12, G4)
      c += `,drawtext=fontfile=${FONT}:expansion=none:textfile=${fileScritte[i]}:fontsize=72:line_spacing=12:fontcolor=white`
        + `:borderw=5:bordercolor=black@0.85:x=(w-text_w)/2:y=max(${yMin}\\,${yMax}-text_h)`;
    }
    return `${c}[v${i}]`;
  });
  // la filigrana marca i reel che non vanno pubblicati (la prova finta): in alto a sinistra, sopra tutto
  const filigrana = fileFiligrana ? `,drawtext=fontfile=${FONT}:expansion=none:textfile=${fileFiligrana}:fontsize=54:fontcolor=red:borderw=4:bordercolor=white:x=40:y=${yMin + 20}` : '';
  return `${catene.join(';')};${pezzi.map((_, i) => `[v${i}]`).join('')}concat=n=${pezzi.length}:v=1:a=0${filigrana}[v]`;
}

/**
 * Il grafo ffmpeg dell'audio: ogni suono di scena parte sul taglio della sua scena (ritardato di quanto durano le
 * scene prima), la voce 0,3 s dopo l'inizio, la musica sotto (più bassa se c'è la voce) e sfumata alla fine.
 * @returns {{ ingressi: string[], rami: string[], etichette: string[] }}
 */
export function filtroAudio(piano, pezzi, cartellaPiano) {
  const totale = pezzi.reduce((a, p) => a + p.scena.secondi, 0);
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
  return { ingressi, rami, etichette: rami.map((r) => r.slice(r.lastIndexOf('['))) };
}

/**
 * Monta il reel. Prima i cancelli: le scene generate promosse dal giudice, le riprese e i file audio a posto.
 * @param {object} o
 * @param {object|null} o.esito    esito.json della scheda (serve se ci sono scene generate)
 * @param {string[]} [o.accetta]   scene da rifare accettate a mano, dopo averle guardate
 * @returns {{ uscita: string, secondi: number, loudnorm: object }}
 */
export function monta(piano, { cartellaPiano, uscite, uscita, filigrana = null, esito = null, accetta = [], lavoro = undefined, accettaNonIngrandite = [] }) {
  // lavoro.json sta accanto a esito.json, cioè accanto alla cartella delle uscite, se non lo si passa
  if (lavoro === undefined) {
    const f = join(dirname(resolve(uscite)), 'lavoro.json');
    lavoro = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  }
  const errori = [...controllaPromosse(piano, esito, accetta, lavoro), ...controllaFile(piano, cartellaPiano, { mancantiSonoErrori: true }).errori];
  if (errori.length) throw new NonSiMonta(errori);
  const avvisi = [];
  const pezzi = sorgenti(piano, cartellaPiano, uscite, esito, { accettaNonIngrandite, avvisi });
  const totale = pezzi.reduce((a, p) => a + p.scena.secondi, 0);
  // l'audio si prepara prima di codificare il video: un reel muto si ferma subito, non dopo due minuti (G14)
  const { ingressi, rami, etichette } = filtroAudio(piano, pezzi, cartellaPiano);
  if (!ingressi.length) throw new NonSiMonta(['nessun audio: serve almeno la musica, la voce o i suoni delle scene (un reel muto è rosso)']);
  const tmp = mkdtempSync(join(tmpdir(), 'monta-'));
  try {
    // 1) il video, senza audio
    // i file delle scritte si nominano col solo nome, e ffmpeg gira dentro la cartella temporanea: un percorso con «:»
    // o con l'apostrofo rompeva il filtro (collaudo del 4/12, G19)
    const scritte = pezzi.map((p, i) => {
      if (!p.scena.scritta) return null;
      writeFileSync(join(tmp, `scritta${i}.txt`), aCapo(p.scena.scritta));
      return `scritta${i}.txt`;
    });
    let fileFiligrana = null;
    if (filigrana) { fileFiligrana = 'filigrana.txt'; writeFileSync(join(tmp, fileFiligrana), filigrana); }
    const video = join(tmp, 'video.mp4');
    ff([...pezzi.flatMap((p) => ['-i', p.file]), '-filter_complex', filtroVideo(pezzi, scritte, fileFiligrana), '-map', '[v]',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FORMATO.fps), video], 'video', tmp);

    // 2) l'audio: suoni sulle scene, voce 0,3 s dopo l'inizio, musica sotto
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
    return { uscita: fine, secondi: totale, loudnorm: m, avvisi };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// fileURLToPath e non .pathname: con una cartella con lo spazio nel nome .pathname lascia «%20» e il controllo non si trova (N10)
export const CONTROLLO_REEL = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'studio-social', 'controlla-reel.mjs');

/**
 * Il cancello: il reel montato passa dal controllo della forma. È verde solo se il controllo ha guardato davvero il
 * file e l'ha promosso: un'uscita 0 senza referto non è verde (collaudo del 4/12, G16).
 */
export function controllaReel(file, extra = []) {
  const r = spawnSync(process.execPath, [CONTROLLO_REEL, file, '--json', ...extra], { encoding: 'utf8', timeout: 600_000 });
  let referto = null;
  try { referto = JSON.parse(r.stdout).referti[0]; } catch { /* niente JSON: uso sbagliato o strumenti mancanti */ }
  return { esito: r.status, ...verdeForma(r.status, referto), referto, stderr: r.stderr };
}

/** Zero cose guardate non è mai verde: serve l'uscita 0 E un referto con le misure. */
export function verdeForma(esito, referto) {
  const verde = esito === 0 && Boolean(referto?.misure);
  return { verde, motivo: verde || referto?.misure ? null : 'il controllo della forma non ha guardato niente (nessun referto)' };
}
