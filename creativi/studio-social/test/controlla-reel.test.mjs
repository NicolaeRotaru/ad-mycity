// La prova del controllo della forma virale: verde su un reel giusto, rosso con la regola giusta su ogni difetto.
// Seconda versione (4/12/2026 pomeriggio), dopo il collaudo che aveva bocciato la prima: oltre alle regole spente, qui si
// prova OGNI soglia da tutte e due le parti del confine, ogni opzione, e il rilevatore dei tagli su foto vere
// (dissolvenze, scorrimenti, lampi, luce che cambia, scritte che compaiono) e sui reel veri della prova d'oro.
// I reel di prova si costruiscono con ffmpeg in una cartella temporanea; le foto vengono dai reel della prova d'oro.
// Uso: node --test creativi/studio-social/test/controlla-reel.test.mjs   (servono ffmpeg e ffprobe)
import { test, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, copyFileSync, truncateSync, statSync, symlinkSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sonda, decodifica, trovaTagli, inquadrature, leggiArgomenti } from '../controlla-reel.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const CONTROLLO = join(QUI, '..', 'controlla-reel.mjs');
const ORO = join(QUI, 'oro');
const BASE = mkdtempSync(join(tmpdir(), 'reel-'));
after(() => rmSync(BASE, { recursive: true, force: true }));
const ff = (args) => execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args]);
const p = (n) => join(BASE, n);

const COLORI = ['red', 'blue', 'white', 'green', 'yellow', 'purple', 'orange', 'cyan', 'magenta', 'gray'];

// L'audio è una sinusoide (deterministica: il rumore di anoisesrc cambia a ogni giro e faceva ballare i LUFS).
// L'ampiezza per un volume dato si misura una volta con ebur128 e si scala.
let L0 = null;
function ampiezza(lufs, mono = false) {
  if (L0 === null) {
    const r = spawnSync('ffmpeg', ['-nostdin', '-f', 'lavfi', '-i', 'aevalsrc=0.1*sin(2*PI*440*t)|0.1*sin(2*PI*440*t):s=48000:d=4', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
    L0 = Number(r.stderr.slice(r.stderr.lastIndexOf('Summary:')).match(/I:\s+(-?[\d.]+)\s+LUFS/)[1]);
  }
  // in stereo i due canali si sommano (+3 dB rispetto a uno solo): il mono «doppio» si misura come lo stereo
  return 0.1 * 10 ** ((lufs - L0) / 20);
}

// Le foto: un fotogramma per inquadratura dai reel veri della prova d'oro (ingranditi: al rilevatore basta).
const FOTO = [];
function foto(i) {
  if (!FOTO.length) {
    const prese = [['2026-12-19-virale.mp4', [1, 6, 9, 13, 17, 20, 25]], ['2026-12-25-virale.mp4', [1, 5, 8]]];
    for (const [f, tempi] of prese) for (const t of tempi) {
      const out = p(`foto-${FOTO.length}.png`);
      ff(['-ss', String(t), '-i', join(ORO, f), '-frames:v', '1', '-vf', 'scale=1080:1920', out]);
      FOTO.push(out);
    }
  }
  return FOTO[i % FOTO.length];
}

/**
 * Un reel finto. Le inquadrature sono tinte unite diverse (tagli esatti) oppure foto vere (`foto: true`).
 * o: inquadrature (s), w, h, fps, lufs, mono, picco (dBFS di un colpo a 1 kHz a 5 s), silenzio (s di muto in testa),
 *    colpoPoiMuto (0,1 s di suono poi muto fino al secondo dato), nero (s di nero in testa), xfade (s), transizione,
 *    extraV (filtro sul video montato), senzaAudio, durataAudio, ritardoAudio (s), immagini (elenco di file),
 *    mutoFra ([da, a]: muto in quel tratto), perInquadratura (i => filtro su ogni foto prima del montaggio: una panoramica)
 */
function reel(nome, o) {
  const f = p(`${nome}.mp4`);
  const fps = o.fps ?? 30, w = o.w ?? 1080, h = o.h ?? 1920;
  const shots = o.inquadrature;
  const args = [];
  shots.forEach((d, i) => {
    const t = d + (o.xfade ?? 0);
    if (o.foto || o.immagini) args.push('-loop', '1', '-framerate', String(fps), '-t', String(t), '-i', o.immagini ? o.immagini[i] : foto(i));
    else args.push('-f', 'lavfi', '-i', `color=c=${i === shots.length - 1 && shots.length > 1 ? COLORI[0] : COLORI[i % COLORI.length]}:s=${w}x${h}:d=${t}:r=${fps}`);
  });
  const prima = (i) => (o.perInquadratura ? `${o.perInquadratura(i)},` : '');
  let fc = shots.map((_, i) => `[${i}:v]${prima(i)}scale=${w}:${h},setsar=1,format=yuv420p,fps=${fps}[s${i}]`).join(';');
  if (o.xfade) {
    let prev = 's0', off = 0;
    for (let i = 1; i < shots.length; i++) {
      off += shots[i - 1];
      fc += `;[${prev}][s${i}]xfade=transition=${o.transizione ?? 'fade'}:duration=${o.xfade}:offset=${off.toFixed(3)}[x${i}]`;
      prev = `x${i}`;
    }
    fc += `;[${prev}]null[v0]`;
  } else fc += ';' + shots.map((_, i) => `[s${i}]`).join('') + `concat=n=${shots.length}:v=1:a=0[v0]`;
  let dopo = o.extraV ?? 'null';
  if (o.nero) dopo += `,drawbox=enable='lt(t,${o.nero})':x=0:y=0:w=iw:h=ih:color=black:t=fill`;
  fc += `;[v0]${dopo}[v]`;
  const totale = shots.reduce((a, b) => a + b, 0);
  const map = ['-map', '[v]'];
  if (!o.senzaAudio) {
    let e = `${ampiezza(o.lufs ?? -14).toFixed(6)}*sin(2*PI*440*t)`;
    if (o.mono) e = `${(ampiezza(o.lufs ?? -14) * (o.monoComeStereo ? 1 : Math.SQRT2)).toFixed(6)}*sin(2*PI*440*t)`;
    // il colpo sostituisce la sinusoide per 50 ms: il suo picco è esattamente quello chiesto
    if (o.picco !== undefined) e = `if(between(t,5,5.05),${(10 ** (o.picco / 20)).toFixed(5)}*sin(2*PI*1000*t),${e})`;
    if (o.silenzio) e = `(${e})*gte(t,${o.silenzio})`;
    if (o.colpoPoiMuto) e = `(${e})*(lt(t,0.1)+gte(t,${o.colpoPoiMuto}))`;
    if (o.mutoFra) e = `(${e})*(1-between(t,${o.mutoFra[0]},${o.mutoFra[1]}))`;
    if (o.ritardoAudio) args.push('-itsoffset', String(o.ritardoAudio));
    args.push('-f', 'lavfi', '-i', `aevalsrc=exprs='${o.mono ? e : `${e}|${e}`}':s=48000:d=${o.durataAudio ?? totale}`);
    map.push('-map', `${shots.length}:a`, '-c:a', 'aac', '-b:a', '192k');
  }
  const t = o.durataAudio || o.ritardoAudio ? [] : ['-t', String(totale)];
  ff([...args, '-filter_complex', fc, ...map, '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', ...t, '-movflags', '+faststart', f]);
  return f;
}

function esegui(files, ...extra) {
  const lista = Array.isArray(files) ? files : [files];
  const r = spawnSync(process.execPath, [CONTROLLO, ...lista, '--json', ...extra], { encoding: 'utf8' });
  let j = null;
  try { j = JSON.parse(r.stdout); } catch { /* uso sbagliato: niente JSON */ }
  const ref = j?.referti[0];
  return { code: r.status, regole: ref ? ref.rossi.map((x) => x.regola).sort() : [], ref, stderr: r.stderr };
}
const vicini = (a, b, tol) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= tol);

const GIUSTO = [2, 2, 2, 2, 2, 2]; // 12 s, un taglio ogni 2 s

describe('le regole', { concurrency: 4 }, () => {
  test('un reel con la forma giusta è verde', () => {
    const r = esegui(reel('giusto', { inquadrature: GIUSTO }));
    assert.equal(r.code, 0, `regole rosse inattese: ${r.regole.join(', ')}`);
    assert.deepEqual(r.ref.misure.tagli, [2, 4, 6, 8, 10]);
  });

  test('720×1280 è rosso per la risoluzione; un quadrato grande anche', () => {
    assert.deepEqual(esegui(reel('piccolo', { inquadrature: GIUSTO, w: 720, h: 1280 })).regole, ['risoluzione']);
    assert.ok(esegui(reel('quadrato', { inquadrature: GIUSTO, w: 1920, h: 1920 })).regole.includes('risoluzione'));
  });

  test('il gancio: prima inquadratura di 2,4 s verde, di 2,6 s rossa', () => {
    assert.deepEqual(esegui(reel('gancio-24', { inquadrature: [2.4, 2, 2, 2, 2] })).regole, []);
    assert.deepEqual(esegui(reel('gancio-26', { inquadrature: [2.6, 2, 2, 2, 2] })).regole, ['gancio']);
  });

  test('il ritmo: mediana 2,9 s verde, 3,1 s rossa', () => {
    assert.deepEqual(esegui(reel('ritmo-29', { inquadrature: [2, 2.9, 2.9, 2.9, 2] })).regole, []);
    assert.deepEqual(esegui(reel('ritmo-31', { inquadrature: [2, 3.1, 3.1, 3.1, 2] })).regole, ['ritmo']);
  });

  test('un\'inquadratura di 7,8 s passa, di 8,2 s è rossa anche se la mediana è bassa', () => {
    assert.deepEqual(esegui(reel('lunga-78', { inquadrature: [2, 7.8, 2] })).regole, []);
    assert.deepEqual(esegui(reel('lunga-82', { inquadrature: [2, 8.2, 2] })).regole, ['inquadratura-lunga']);
  });

  test('una ripresa unica è rossa, ma passa se è dichiarata piano sequenza', () => {
    const f = reel('ripresa-unica', { inquadrature: [12] });
    assert.deepEqual(esegui(f).regole, ['gancio', 'inquadratura-lunga', 'ritmo']);
    const dichiarato = esegui(f, '--piano-sequenza');
    assert.equal(dichiarato.code, 0, `regole rosse inattese: ${dichiarato.regole.join(', ')}`);
    assert.ok(dichiarato.ref.avvisi.some((a) => a.regola === 'piano-sequenza'));
  });

  test('la durata: 8,8 s rosso, 9,2 verde, 29,8 verde, 30,2 rosso', () => {
    assert.deepEqual(esegui(reel('dur-88', { inquadrature: [2, 2, 2, 2, 0.8] })).regole, ['durata']);
    assert.deepEqual(esegui(reel('dur-92', { inquadrature: [2, 2, 2, 2, 1.2] })).regole, []);
    assert.deepEqual(esegui(reel('dur-298', { inquadrature: [...Array(14).fill(2), 1.8] })).regole, []);
    assert.deepEqual(esegui(reel('dur-302', { inquadrature: [...Array(14).fill(2), 2.2] })).regole, ['durata']);
  });

  test('muto in apertura: 0,45 s verde, 0,55 s rosso', () => {
    assert.deepEqual(esegui(reel('muto-045', { inquadrature: GIUSTO, silenzio: 0.45 })).regole, []);
    assert.deepEqual(esegui(reel('muto-055', { inquadrature: GIUSTO, silenzio: 0.55 })).regole, ['audio-subito']);
  });

  test('un colpo di 0,1 s e poi muto fino a 1,5 s è rosso: l\'apertura è un secondo, non un istante', () => {
    const r = esegui(reel('colpo-poi-muto', { inquadrature: GIUSTO, colpoPoiMuto: 1.5 }));
    assert.deepEqual(r.regole, ['audio-subito']);
    assert.ok(r.ref.misure.mutoIniziale >= 0.85, `muto misurato ${r.ref.misure.mutoIniziale}`);
  });

  test('il muto a metà reel non conta come muto in apertura', () => {
    // secondo collaudo, 4/12: la versione di prima costruiva questo reel SENZA nessun silenzio (colpoPoiMuto: 0 vale «no»)
    const r = esegui(reel('muto-a-meta', { inquadrature: GIUSTO, mutoFra: [1.2, 2.4] }));
    assert.equal(r.ref.misure.mutoIniziale, 0);
    assert.deepEqual(r.regole, []);
  });

  test('l\'audio che parte 0,3 s dopo il video è verde: il ritardo si conta una volta sola', () => {
    // secondo collaudo: il riempimento di silenzio e il ritardo aggiunto a mano si sommavano (0,3 s diventavano 0,58)
    const r = esegui(reel('audio-ritardo-03', { inquadrature: GIUSTO, ritardoAudio: 0.3, durataAudio: 11.7 }));
    assert.deepEqual(r.regole, []);
    assert.ok(r.ref.misure.mutoIniziale >= 0.25 && r.ref.misure.mutoIniziale <= 0.35, `muto ${r.ref.misure.mutoIniziale}`);
  });

  test('la musica che finisce a 6 s dentro una traccia lunga 12 è rossa: gli ultimi secondi sono muti', () => {
    // il caso dei programmi di montaggio, che esportano la traccia lunga quanto il video col silenzio in coda
    const r = esegui(reel('coda-muta', { inquadrature: GIUSTO, mutoFra: [6, 13] }));
    assert.deepEqual(r.regole, ['tracce']);
    assert.ok(Math.abs(r.ref.misure.fineSuono - 6) < 0.1, `il suono finisce a ${r.ref.misure.fineSuono}`);
  });

  test('l\'audio che parte un secondo dopo il video è rosso', () => {
    assert.deepEqual(esegui(reel('audio-ritardo', { inquadrature: GIUSTO, ritardoAudio: 1, durataAudio: 11 })).regole, ['audio-subito']);
  });

  test('senza traccia audio è rosso', () => {
    assert.deepEqual(esegui(reel('senza-audio', { inquadrature: GIUSTO, senzaAudio: true })).regole, ['audio-subito']);
  });

  test('il volume: −15,3 e −12,7 LUFS verdi, −15,7 e −12,3 rossi', () => {
    assert.deepEqual(esegui(reel('lufs-153', { inquadrature: GIUSTO, lufs: -15.3 })).regole, []);
    assert.deepEqual(esegui(reel('lufs-127', { inquadrature: GIUSTO, lufs: -12.7 })).regole, []);
    assert.deepEqual(esegui(reel('lufs-157', { inquadrature: GIUSTO, lufs: -15.7 })).regole, ['volume']);
    assert.deepEqual(esegui(reel('lufs-123', { inquadrature: GIUSTO, lufs: -12.3 })).regole, ['volume']);
  });

  test('il picco vero: −1,5 dBTP verde, −0,5 rosso', () => {
    assert.deepEqual(esegui(reel('picco-15', { inquadrature: GIUSTO, picco: -1.5 })).regole, []);
    assert.deepEqual(esegui(reel('picco-05', { inquadrature: GIUSTO, picco: -0.5 })).regole, ['volume']);
  });

  test('l\'audio mono si misura come lo sente chi ascolta in stereo', () => {
    // la stessa sinusoide su un canale solo: misurata «da sola» farebbe −17, sentita in stereo fa −14
    const giusto = esegui(reel('mono-giusto', { inquadrature: GIUSTO, mono: true, monoComeStereo: true }));
    assert.deepEqual(giusto.regole, []);
    assert.ok(giusto.ref.avvisi.some((a) => a.regola === 'mono'));
    assert.deepEqual(esegui(reel('mono-forte', { inquadrature: GIUSTO, mono: true })).regole, ['volume']);
  });

  test('il nero in apertura: 0,15 s verde, 0,25 s rosso; dopo due fotogrammi d\'immagine conta lo stesso', () => {
    assert.deepEqual(esegui(reel('nero-015', { inquadrature: GIUSTO, nero: 0.15 })).regole, []);
    assert.deepEqual(esegui(reel('nero-025', { inquadrature: GIUSTO, nero: 0.25 })).regole, ['nero']);
    const dopo = reel('nero-dopo-2', { inquadrature: GIUSTO, extraV: "drawbox=enable='between(t,0.07,2)':x=0:y=0:w=iw:h=ih:color=black:t=fill" });
    assert.ok(esegui(dopo).regole.includes('nero'));
  });

  test('il nero alla fine non è nero in apertura', () => {
    const r = esegui(reel('nero-fine', { inquadrature: GIUSTO, extraV: "drawbox=enable='gte(t,10)':x=0:y=0:w=iw:h=ih:color=black:t=fill" }));
    assert.equal(r.ref.misure.neroIniziale, 0);
  });
});

describe('quello che si vede, non l\'etichetta del file', { concurrency: 4 }, () => {
  test('un file tagliato a metà è rosso: si vedono 6 s su 12', () => {
    const f = p('troncato.mp4');
    copyFileSync(reel('da-troncare', { inquadrature: GIUSTO }), f);
    truncateSync(f, Math.floor(statSync(f).size / 2));
    const r = esegui(f);
    assert.ok(r.code === 2 || r.regole.includes('file-integro'), `esito ${r.code}, regole ${r.regole}`);
  });

  test('un video di 6 s con 12 s di musica è rosso per durata e tracce', () => {
    const r = esegui(reel('video-corto', { inquadrature: [2, 2, 2], durataAudio: 12 }));
    assert.deepEqual(r.regole, ['durata', 'tracce']);
    assert.equal(r.ref.misure.durata, 6);
  });

  test('il telefono che salva 1920×1080 ruotato si vede 1080×1920: verde', () => {
    const f = p('telefono-ruotato.mp4');
    ff(['-display_rotation', '-90', '-i', reel('orizzontale', { inquadrature: GIUSTO, w: 1920, h: 1080 }), '-c', 'copy', f]);
    const r = esegui(f);
    assert.deepEqual(r.regole, []);
    assert.equal(r.ref.misure.risoluzione, '1080×1920');
  });

  test('un 1080×1920 ruotato si vede orizzontale: rosso', () => {
    const f = p('verticale-ruotato.mp4');
    ff(['-display_rotation', '90', '-i', reel('verticale', { inquadrature: GIUSTO }), '-c', 'copy', f]);
    assert.deepEqual(esegui(f).regole, ['risoluzione']);
  });

  test('i pixel non quadrati (2:1) fanno un\'immagine quasi quadrata: rosso', () => {
    assert.deepEqual(esegui(reel('sar', { inquadrature: GIUSTO, extraV: 'setsar=2/1' })).regole, ['risoluzione']);
  });
});

describe('il rilevatore dei tagli, su foto vere', { concurrency: 4 }, () => {
  test('dissolvenze di 0,5 s fra le foto: verde, cinque tagli nel mezzo di ogni dissolvenza', () => {
    const r = esegui(reel('dissolvenze', { inquadrature: GIUSTO, foto: true, xfade: 0.5 }));
    assert.deepEqual(r.regole, []);
    assert.ok(vicini(r.ref.misure.tagli, [2.25, 4.25, 6.25, 8.25, 10.25], 0.15), `tagli ${r.ref.misure.tagli}`);
  });

  test('scorrimenti di 0,5 s: un taglio per scorrimento, all\'inizio', () => {
    const r = esegui(reel('scorrimenti', { inquadrature: GIUSTO, foto: true, xfade: 0.5, transizione: 'slideleft' }));
    assert.ok(vicini(r.ref.misure.tagli, [2, 4, 6, 8, 10], 0.15), `tagli ${r.ref.misure.tagli}`);
  });

  test('tagli netti fra foto con la camera che si muove: cinque, non di più', () => {
    const r = esegui(reel('movimento', { inquadrature: GIUSTO, foto: true, extraV: "scale=1350:2400,crop=1080:1920:x='135+120*sin(t*2)':y='240+200*sin(t*1.3)'" }));
    assert.deepEqual(r.ref.misure.tagli, [2, 4, 6, 8, 10]);
  });

  test('un montaggio rapido da 0,4 s: ogni taglio contato', () => {
    const r = esegui(reel('rapido', { inquadrature: Array(30).fill(0.4), foto: true }));
    assert.equal(r.ref.misure.tagli.length, 29);
    assert.equal(r.ref.misure.inquadraturaMediana, 0.4);
  });

  test('una ripresa ferma con un lampo ogni 1,5 s resta una ripresa unica: rossa', () => {
    const r = esegui(reel('lampi', { inquadrature: [12], foto: true, extraV: "eq=brightness='if(lt(mod(t,1.5),0.034),0.6,0)':eval=frame" }));
    assert.deepEqual(r.ref.misure.tagli, []);
    assert.ok(r.regole.includes('gancio') && r.regole.includes('ritmo'), `regole ${r.regole}`);
  });

  test('una ripresa ferma con la luce che cambia a scatti resta una ripresa unica: rossa', () => {
    const r = esegui(reel('luce', { inquadrature: [12], foto: true, extraV: "eq=brightness='if(lt(mod(t,2.4),1.2),0.25,0)':eval=frame" }));
    assert.deepEqual(r.ref.misure.tagli, []);
  });

  test('un fotogramma di copertina non fa il gancio: conta la prima inquadratura vera di 4,3 s', () => {
    const r = esegui(reel('copertina', { inquadrature: [1 / 30, 4.3, 2, 2, 2, 2], foto: true }));
    assert.deepEqual(r.regole, ['gancio']);
    assert.ok(Math.abs(r.ref.misure.primaInquadratura - 4.33) < 0.1, `prima ${r.ref.misure.primaInquadratura}`);
  });

  test('la camera che scorre piano e regolare su un fondo a basso contrasto non fa dissolvenze finte', () => {
    // il caso della prova finta del generatore (4/12): tre tagli inventati dentro due riprese che scorrevano soltanto.
    // È il movimento delle clip generate («avanti-lento», «panoramica»): contarlo come taglio farebbe passare a torto il ritmo.
    const f = p('scorre.mp4');
    // generato a 540×960 e rimpicciolito: a 180×320 il fondo scorre diverso e il difetto non si vede (senza la correzione, qui, un taglio finto a 2,4 s)
    // il rumore col seme fisso: senza, il file cambiava a ogni giro e la prova diventava rossa da sola circa una volta su
    // cento (secondo collaudo, 4/12). I rumori diversi li copre il banco fisso (scorre-*.mp4)
    ff(['-f', 'lavfi', '-i', 'gradients=s=540x960:seed=51:speed=0.02:d=6:r=30', '-vf', 'noise=alls=20:allf=t:all_seed=51,scale=180:320', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', f]);
    const s = sonda(f);
    assert.deepEqual(trovaTagli(decodifica(f, s.indiceVideo).fotogrammi), []);
  });

  test('un riquadro col titolo che compare sulla prima foto ferma non è un taglio: il gancio resta rosso', () => {
    // il difetto del 4/12 nascosto da una scritta in un riquadro (secondo collaudo, N2): prima usciva verde
    const font = '/usr/share/fonts/opentype/inter/Inter-Bold.otf';
    const riquadro = `drawbox=enable='between(t,1.5,4.3)':x=60:y=700:w=960:h=500:color=white:t=fill,drawtext=fontfile=${font}:text='Passiamo noi':enable='between(t,1.5,4.3)':x=120:y=880:fontsize=130:fontcolor=black`;
    const r = esegui(reel('gancio-riquadro', { inquadrature: [4.3, 2, 2, 2, 2], foto: true, extraV: riquadro }));
    assert.ok(r.regole.includes('gancio'), `regole ${r.regole} · tagli ${r.ref.misure.tagli}`);
    assert.ok(Math.abs(r.ref.misure.primaInquadratura - 4.3) < 0.15, `prima inquadratura ${r.ref.misure.primaInquadratura}`);
  });

  test('la luce di una vetrina che si accende sulla prima foto non è un taglio', () => {
    const luce = "drawbox=enable='between(t,1.5,4.3)':x=0:y=640:w=1080:h=640:color=white@0.3:t=fill";
    const r = esegui(reel('gancio-luce', { inquadrature: [4.3, 2, 2, 2, 2], foto: true, extraV: luce }));
    assert.ok(Math.abs(r.ref.misure.primaInquadratura - 4.3) < 0.15, `prima inquadratura ${r.ref.misure.primaInquadratura}`);
  });

  test('dissolvenze fra foto che scorrono ognuna per conto suo: cinque tagli (il formato dei reel di foto)', () => {
    // secondo collaudo, N1: la correzione delle 12:50 qui non vedeva niente e scriveva «la prima inquadratura dura 12 s»
    const pan = (i) => `scale=1296:2304,crop=1080:1920:x='${i % 2 ? '216-60*t' : '60*t'}':y=192`;
    const r = esegui(reel('foto-che-scorrono', { inquadrature: GIUSTO, foto: true, xfade: 0.5, perInquadratura: pan }));
    assert.deepEqual(r.regole, [], `tagli ${r.ref.misure.tagli}`);
    assert.equal(r.ref.misure.tagli.length, 5);
  });

  test('dissolvenze ravvicinate, una ogni secondo: undici tagli', () => {
    const r = esegui(reel('diss-vicine', { inquadrature: Array(12).fill(1), foto: true, xfade: 0.5 }));
    assert.equal(r.ref.misure.tagli.length, 11, `tagli ${r.ref.misure.tagli}`);
  });

  test('una scritta grande che compare su un fondo pieno non è un taglio', () => {
    const font = '/usr/share/fonts/opentype/inter/Inter-Bold.otf';
    const testo = (t, y, s) => `drawtext=fontfile=${font}:text='${s}':enable='gte(t,${t})':x=80:y=${y}:fontsize=150:fontcolor=white`;
    const r = esegui(reel('scritte', { inquadrature: [12], extraV: [testo(0.5, 600, 'Non riesci'), testo(1.5, 800, 'a passare?')].join(',') }));
    assert.deepEqual(r.ref.misure.tagli, []);
  });
});

describe('la prova d\'oro: i reel veri coi tagli contati a occhio', () => {
  const oro = JSON.parse(readFileSync(join(ORO, 'oro.json'), 'utf8'));
  for (const [nome, atteso] of Object.entries(oro.file)) {
    test(nome, () => {
      const f = join(ORO, nome);
      const s = sonda(f);
      const d = decodifica(f, s.indiceVideo);
      const trovati = inquadrature(trovaTagli(d.fotogrammi), d.durata).tagli;
      assert.ok(vicini(trovati, atteso.tagli, oro.tolleranza_secondi),
        `trovati ${trovati.map((x) => x.toFixed(2)).join(' ')} · attesi ${atteso.tagli.join(' ')} (${atteso.fonte})`);
    });
  }
});

describe('il banco fisso: i casi al limite dei due collaudi, dai due lati di ogni confine', () => {
  // Ogni modifica del rilevatore deve passarli tutti: il secondo collaudo ha visto una correzione delle soglie togliere
  // tre tagli finti e perderne 48 veri, con tutte le prove verdi. Le finestre [da, a] sono le transizioni vere.
  const BANCO = join(QUI, 'banco');
  const banco = JSON.parse(readFileSync(join(BANCO, 'banco.json'), 'utf8'));
  for (const [nome, atteso] of Object.entries(banco.file)) {
    test(`${nome}: ${atteso.nota}`, () => {
      const f = join(BANCO, nome);
      const s = sonda(f);
      const d = decodifica(f, s.indiceVideo);
      const trovati = inquadrature(trovaTagli(d.fotogrammi), d.durata).tagli;
      const tol = banco.tolleranza_secondi;
      const usati = new Set();
      const mancati = atteso.tagli.filter(([a, b]) => {
        const k = trovati.findIndex((x, i) => !usati.has(i) && x >= a - tol && x <= b + tol);
        if (k >= 0) usati.add(k);
        return k < 0;
      });
      const inPiu = trovati.filter((_, i) => !usati.has(i));
      assert.ok(!mancati.length && !inPiu.length,
        `trovati ${trovati.map((x) => x.toFixed(2)).join(' ')} · mancano ${JSON.stringify(mancati)} · in più ${inPiu.map((x) => x.toFixed(2)).join(' ')}`);
    });
  }
});

describe('opzioni, uscite e file strani', { concurrency: 4 }, () => {
  test('ogni opzione numerica cambia davvero la soglia', () => {
    assert.deepEqual(esegui(reel('opz-ritmo', { inquadrature: [2, 3.2, 3.2, 3.2, 2] }), '--ritmo', '3.5').regole, []);
    assert.deepEqual(esegui(reel('opz-gancio', { inquadrature: [2.8, 2, 2, 2, 2] }), '--primo-taglio', '3').regole, []);
    assert.deepEqual(esegui(reel('opz-min', { inquadrature: [2, 2, 2, 2] }), '--min-durata', '5').regole, []);
    assert.deepEqual(esegui(reel('opz-max', { inquadrature: [...Array(15).fill(2), 1] }), '--max-durata', '35').regole, []);
    assert.deepEqual(esegui(reel('opz-lunga', { inquadrature: [2, 8.5, 2] }), '--max-inquadratura', '9').regole, []);
  });

  test('i valori sbagliati delle opzioni escono con 2, senza misurare', () => {
    for (const v of ['', ' ', '-1', '0', '0x10', '1e3', 'abc', 'Infinity']) {
      assert.ok(leggiArgomenti(['x.mp4', '--ritmo', v]).errore, `«${v}» accettato`);
    }
    assert.ok(leggiArgomenti(['x.mp4', '--ritmo']).errore);
    assert.ok(leggiArgomenti(['x.mp4', '--min-durata', '40', '--max-durata', '10']).errore);
    assert.ok(leggiArgomenti(['x.mp4', '--sconosciuta']).errore);
    assert.equal(leggiArgomenti(['x.mp4', '--ritmo', '2.75']).SOGLIE.ritmo, 2.75);
    assert.equal(spawnSync(process.execPath, [CONTROLLO, 'x.mp4', '--ritmo', '0x10']).status, 2);
  });

  test('un file che non esiste, un file rotto, una foto o un mp3 escono con 2', () => {
    assert.equal(esegui(p('non-esiste.mp4')).code, 2);
    const rotto = p('rotto.mp4');
    execFileSync('bash', ['-c', `printf 'non sono un video' > '${rotto}'`]);
    assert.equal(esegui(rotto).code, 2);
    const png = p('foto.png');
    ff(['-f', 'lavfi', '-i', 'color=c=red:s=1080x1920', '-frames:v', '1', png]);
    assert.equal(esegui(png).code, 2);
    const mp3 = p('musica.mp3');
    ff(['-f', 'lavfi', '-i', 'sine=d=10', mp3]);
    assert.equal(esegui(mp3).code, 2);
  });

  test('con più file, uno rosso e uno che manca, l\'uscita è 2', () => {
    const rosso = reel('rosso-per-elenco', { inquadrature: GIUSTO, w: 720, h: 1280 });
    assert.equal(esegui([rosso, p('manca.mp4')]).code, 2);
    assert.equal(esegui([rosso, reel('verde-per-elenco', { inquadrature: GIUSTO })]).code, 1);
  });

  test('un nome che comincia col trattino si misura come gli altri', () => {
    mkdirSync(p('trattino'), { recursive: true });
    copyFileSync(reel('per-trattino', { inquadrature: GIUSTO }), join(p('trattino'), '-reel.mp4'));
    for (const args of [['--', '-reel.mp4'], ['-reel.mp4']]) {
      const r = spawnSync(process.execPath, [CONTROLLO, ...args], { encoding: 'utf8', cwd: p('trattino') });
      assert.equal(r.status, 0, `${args.join(' ')}: ${r.stdout} ${r.stderr}`);
    }
  });

  test('senza ffmpeg l\'uscita è 2, non un rosso', () => {
    const cartella = p('senza-ffmpeg');
    mkdirSync(cartella, { recursive: true });
    const ffprobe = execFileSync('bash', ['-c', 'command -v ffprobe'], { encoding: 'utf8' }).trim();
    symlinkSync(ffprobe, join(cartella, 'ffprobe'));
    const r = spawnSync(process.execPath, [CONTROLLO, reel('per-strumenti', { inquadrature: GIUSTO })], { env: { PATH: cartella }, encoding: 'utf8' });
    assert.equal(r.status, 2, r.stderr);
  });
});
