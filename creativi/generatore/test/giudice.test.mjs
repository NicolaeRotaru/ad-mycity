// Le prove del giudice, del montaggio e del controllo del piano che vengono dal secondo collaudo (4/12/2026, difetti N1-N13).
//   node --test creativi/generatore/test/giudice.test.mjs
// Ogni prova costruisce le sue clip con ffmpeg nel formato VERO della scheda (720×1280, 32 fotogrammi al secondo, 3,3 s) e
// diventa rossa se il difetto torna. Le clip «vere» sono pezzi di clip di Wan già pubblicate (test/oro), non immagini pulite.
// Cosa NON dicono: le clip di Wan 2.2 a piena qualità e il vero RIFE; il raddoppio dei fotogrammi qui è una media fra due vicini.
import { test, describe, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, mkdirSync, symlinkSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { controllaPiano } from '../lib/piano.mjs';
import { aCapo, caratteriMancanti } from '../lib/scritte.mjs';
import { controllaPromosse, controllaFile, monta, sorgenti, NonSiMonta, CONTROLLO_REEL, sonda } from '../lib/montaggio.mjs';
import { scriviLavoro } from '../genera.mjs';
import { preparaLavoro } from '../lib/lavoro.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..');
const ORO = join(RADICE, '..', 'studio-social', 'test', 'oro');
const ESEMPIO = join(RADICE, 'esempi', 'pane-quotidiano.json');
const BASE = mkdtempSync(join(tmpdir(), 'giudice-'));
after(() => rmSync(BASE, { recursive: true, force: true }));
const piano = () => JSON.parse(readFileSync(ESEMPIO, 'utf8'));
const python = (codice, ...args) => spawnSync('python3', ['-c', codice, ...args], { encoding: 'utf8', timeout: 300_000 });
const ff = (...args) => execFileSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', ...args]);
const haCv2 = python('import cv2, numpy').status === 0;
const senzaCv2 = haCv2 ? false : 'manca OpenCV (cv2): il giudice gira solo dove c\'è';

// ---------------------------------------------------------------------------------------------------------------------
describe('il giudice, sul formato vero della scheda: 32 fotogrammi al secondo', { skip: senzaCv2 }, () => {
  const dir = join(BASE, 'clip');
  const foto = join(dir, 'foto.png'), altra = join(dir, 'altra.png');
  const Z = "zoompan=z='1+0.00075*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=720x1280:fps=32"; // spinta in avanti, 105 fotogrammi
  const Z16 = "zoompan=z='1+0.0015*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=720x1280:fps=16";
  const N = ['-frames:v', '105', '-pix_fmt', 'yuv420p'];
  const MANO = (w, h) => `format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*lte(pow((X-${w / 2})/${w / 2},2)+pow((Y-${h / 2})/${h / 2},2),1)'`;
  const clips = []; // [nome, camera, secondi, inizio, persone]
  const nuova = (nome, camera, secondi, inizio = 0, persone = false) => { clips.push([nome, camera, secondi, inizio, persone]); return join(dir, `${nome}.mp4`); };
  /** Una clip: l'immagine (foto) ferma o mossa dal filtro, con eventuali ingressi in più. */
  const fai = (nome, camera, { vf, fc, extra = [], frames = 105, secondi = 2, inizio = 0, persone = false, entra = [] } = {}) => {
    const f = nuova(nome, camera, secondi, inizio, persone);
    const fine = ['-frames:v', String(frames), '-pix_fmt', 'yuv420p', f];
    if (fc) ff('-loop', '1', '-i', foto, ...entra, '-filter_complex', fc, ...fine);
    else ff('-loop', '1', '-i', foto, ...extra, '-vf', vf, ...fine);
    return f;
  };
  const colore = (c, s, d, fade) => ['-f', 'lavfi', '-i', `color=${c}:s=${s}:r=32:d=4,format=rgba${fade ? `,fade=t=in:st=${fade[0]}:d=${fade[1]}:alpha=1` : ''}`];
  const raddoppia = (nome, da) => { // come RIFE ×2: gli originali nelle posizioni pari, una media fra due vicini in mezzo
    const f = nuova(nome, ...clips.find((c) => c[0] === da).slice(1));
    ff('-i', join(dir, `${da}.mp4`), '-vf', 'minterpolate=fps=32:mi_mode=blend', '-pix_fmt', 'yuv420p', f);
    return f;
  };
  let voti;

  before(() => {
    mkdirSync(dir, { recursive: true });
    ff('-ss', '6', '-i', join(ORO, '2026-12-19-virale.mp4'), '-frames:v', '1', '-vf', 'scale=720:1280', foto);
    ff('-ss', '12', '-i', join(ORO, '2026-12-23-virale.mp4'), '-frames:v', '1', '-vf', 'scale=720:1280', altra);
    // --- buone --------------------------------------------------------------------------------------------------
    fai('pulita', 'avanti-lento', { vf: Z });
    fai('pan-lenta', 'panoramica-destra', { vf: "scale=1440:1280,crop=720:1280:x='40*t':y=0,fps=32" });
    // la luce che scalda il tagliere (scena del piano d'esempio, camera dall'alto): niente si muove, la luce sale dell'8% (N2)
    fai('luce-scalda', 'dall-alto', { vf: "fps=32,eq=brightness='0.08*t/3':eval=frame" });
    // vapore che sale sopra il centro, camera ferma (N2)
    ff('-f', 'lavfi', '-i', 'nullsrc=s=320x1400:r=32:d=4,geq=lum=\'255*random(1)\':cb=128:cr=128,gblur=sigma=14,eq=contrast=3', '-frames:v', '1', join(dir, 'fumo.png'));
    fai('vapore-ferma', 'ferma', { fc: "[1]format=gray,crop=320:500:0:'800-60*t',format=rgba,colorchannelmixer=rr=1:gg=1:bb=1:ar=0:ag=0.35:ab=0:aa=0[f];[0]fps=32[b];[b][f]overlay=x=200:y=300:shortest=1",
      entra: ['-loop', '1', '-i', join(dir, 'fumo.png')] });
    // una mano (6% dell'immagine) che va avanti e indietro sulla foto ferma: non compare niente (N3)
    fai('mano-ferma', 'ferma', { fc: `[0]fps=32[b];[b][1]overlay=x='260+180*sin(2*PI*t/2)':y=500:shortest=1`, entra: ['-f', 'lavfi', '-i', `color=0xd9a07a:s=200x280:r=32:d=4,${MANO(200, 280)}`] });
    fai('mano-texture', 'ferma', { fc: `[1]crop=200:280:300:400,${MANO(200, 280)}[m];[0]fps=32[b];[b][m]overlay=x='260+180*sin(2*PI*t/2)':y=500:shortest=1`, entra: ['-loop', '1', '-i', altra] });
    // --- spinte lente e lisce, sotto il pixel (N2): la spinta del 2% in 3,3 s che il menu delle camere chiede
    for (const z of ['0.02', '0.04']) {
      const f = nuova(`liscia-${z}`, 'avanti-lento', 2);
      const r = python(`import sys, subprocess, cv2\nfoto, dst, tot = sys.argv[1], sys.argv[2], float(sys.argv[3])\nimg = cv2.imread(foto); h, w = img.shape[:2]\n`
        + `p = subprocess.Popen(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', '32', '-i', '-', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)\n`
        + `for n in range(105):\n    M = cv2.getRotationMatrix2D((w / 2, h / 2), 0, 1 + tot * n / 104)\n    p.stdin.write(cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).tobytes())\np.stdin.close(); p.wait()`, foto, f, z);
      assert.equal(r.status, 0, r.stderr);
    }
    // pezzi di clip di Wan già pubblicate (crop 180×190 sopra le parole, riportato a 720×1280): il campione vero
    const vero = (nome, reel, da, durata) => { const f = nuova(`vero-${nome}`, 'avanti-lento', 2, 0, true);
      ff('-ss', String(da), '-i', join(ORO, `2026-12-${reel}.mp4`), '-t', String(durata), '-vf', 'crop=180:190:0:0,scale=720:1280:flags=lanczos', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', f); };
    vero('strada', '19-virale', 0.3, 3.4); vero('divano', '19-virale', 7.6, 3.1); vero('bottega', '19-virale', 18.7, 3.4);
    vero('saracinesca', '23-virale', 0.3, 3.4); vero('coltello', '23-virale', 10.0, 3.2); vero('vapore', '23-virale', 13.5, 3.2);
    vero('entra', '23-virale', 24.2, 3.4);   // una persona che entra: roba nuova che sbuca accanto a chi si muove (N3)
    // --- difettose ----------------------------------------------------------------------------------------------
    fai('ferma', 'avanti-lento', { vf: 'fps=32' });                                  // niente cambia (G15)
    fai('ferma-grana', 'dall-alto', { vf: 'fps=32,noise=alls=8:allf=t' });          // niente cambia, con la grana della compressione
    // il muro che si sposta, camera ferma chiesta (N5): tutta l'immagine, o solo la metà alta (il muro dietro il banco fermo)
    fai('muro-45', 'ferma', { vf: "scale=1440:1280,crop=720:1280:x='45*t':y=0,fps=32" });
    fai('muro-meta', 'ferma', { fc: "[0]split[a][b];[a]scale=1440:1280,crop=720:640:x='45*t':y=0,fps=32[alto];[b]crop=720:640:0:640,fps=32[basso];[alto][basso]vstack" });
    // comparse a basso contrasto, o piccole (N4): il 7% color legno in 2 s, il 4,2% bianco in 1 s
    fai('tenue-2', 'avanti-lento', { fc: `[0]${Z}[b];[b][1]overlay=x=216:y=512:shortest=1`, entra: colore('0x9a7a5a', '288x230', 4, [0.3, 2]) });
    fai('lenta-4', 'avanti-lento', { fc: `[0]${Z}[b];[b][1]overlay=x=250:y=520:shortest=1`, entra: colore('white', '236x196', 4, [0.5, 1]) });
    for (const d of [0.25, 0.5]) fai(`mezzo-${d}`, 'avanti-lento', { fc: `[0]${Z}[b];[b][1]overlay=x=216:y=512:shortest=1`, entra: colore('white', '288x230', 4, [0.5, d]) }); // un riquadro bianco (7%) che si accende in un attimo
    fai('colpo-3', 'avanti-lento', { vf: `${Z},drawbox=x=250:y=520:w=170:h=162:color=white:t=fill:enable='gte(t,1.0)'` });
    // un braccio scuro (8%) che entra dal bordo in un secondo e resta, sopra una spinta in avanti (N4)
    fai('braccio-avanti', 'avanti-lento', { fc: `[0]${Z}[b];[b][1]overlay=x='-300+300*clip(t-0.3\\,0\\,1)':y=600:shortest=1`, entra: colore('0x3a2a20', '300x240') });
    // sfarfallio e comparsa di colpo: nate a 16 fps, poi raddoppiate come fa RIFE (N1)
    fai('sfarf16', 'avanti-lento', { vf: `${Z16},eq=brightness='0.05*mod(n\\,2)':eval=frame`, frames: 53 });
    fai('colpo-tenue16', 'avanti-lento', { vf: `${Z16},drawbox=x=250:y=520:w=200:h=185:color=0x9a7a5a:t=fill:enable='gte(t,1.0)'`, frames: 53 });
    raddoppia('sfarf32', 'sfarf16'); raddoppia('colpo-tenue32', 'colpo-tenue16');
    // la stessa clip nata a 16 fps: i voti devono essere gli stessi (N1)
    fai('liscia-16', 'avanti-lento', { vf: "zoompan=z='1+0.0015*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=720x1280:fps=16", frames: 53 });
    // la finestra guardata: un difetto grosso (7%) di colpo a 2,3 s (fuori dai 2 s + 0,2) e a 2,1 s (dentro)
    const grosso = (t) => `${Z},drawbox=x=216:y=512:w=288:h=230:color=white:t=fill:enable='gte(t,${t})'`;
    fai('fuori-2.3', 'avanti-lento', { vf: grosso(2.3) });
    fai('dentro-2.1', 'avanti-lento', { vf: grosso(2.1) });
    // con inizio=1: un lampo prima della finestra (0,4-0,7 s) e uno dentro (da 1,5 s)
    fai('prima-0.5', 'avanti-lento', { vf: `${Z},drawbox=x=216:y=512:w=288:h=230:color=white:t=fill:enable='between(t,0.4,0.7)'`, inizio: 1 });
    fai('dentro-1.5', 'avanti-lento', { vf: grosso(1.5), inizio: 1 });
    // una clip più corta di quello che il reel usa (S12/N9): 53 fotogrammi a 16 fps = 3,3 s, ma la scena chiede da 2 a 5 s
    fai('troppo-corta', 'avanti-lento', { vf: Z16, frames: 53, secondi: 3, inizio: 2 });
    // lo stesso voto con 2 s e con 3 s di scena (N1): la spinta del 4% giudicata sui due pezzi
    nuova('liscia-0.04-3s', 'avanti-lento', 3);
    writeFileSync(join(dir, 'liscia-0.04-3s.mp4'), readFileSync(join(dir, 'liscia-0.04.mp4')));

    writeFileSync(join(BASE, 'batteria.py'), `import sys, json
from multiprocessing import Pool
sys.path.insert(0, sys.argv[1])
from giudice import giudica
def uno(c):
    n, cam, sec, ini, pers = c
    return n, giudica(sys.argv[2] + '/' + n + '.mp4', camera=cam, persone=pers, secondi=sec, inizio=ini)
if __name__ == '__main__':
    with Pool(4) as p:
        print(json.dumps(dict(p.map(uno, json.loads(sys.argv[3])))))
`);
    const r = spawnSync('python3', [join(BASE, 'batteria.py'), join(RADICE, 'giudice'), dir, JSON.stringify(clips)], { encoding: 'utf8', timeout: 900_000, maxBuffer: 64 << 20 });
    assert.equal(r.status, 0, r.stderr);
    voti = JSON.parse(r.stdout);
  });
  const dice = (n) => `${n}: ${voti[n].voto} · ${voti[n].motivi.join('; ')}`;
  const sotto = (...ns) => { for (const n of ns) assert.ok(voti[n].voto < 60, dice(n)); };
  const sopra = (...ns) => { for (const n of ns) assert.ok(voti[n].voto >= 60, dice(n)); };

  test('N1: le clip sono a 32 fotogrammi al secondo, come quelle della scheda', () => {
    const fps = (n) => Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', join(dir, `${n}.mp4`)], { encoding: 'utf8' }).trim().split('/').reduce((a, b) => a / b));
    assert.equal(fps('pulita'), 32); assert.equal(fps('sfarf32'), 32); assert.equal(fps('sfarf16'), 16);
  });

  test('N1: lo sfarfallio resta sfarfallio dopo il raddoppio dei fotogrammi (prima passava con 85)', () => {
    sotto('sfarf16', 'sfarf32');
    assert.ok(Math.abs(voti.sfarf16.misure.sfarfallio - voti.sfarf32.misure.sfarfallio) < 2, `${voti.sfarf16.misure.sfarfallio} contro ${voti.sfarf32.misure.sfarfallio}`);
  });

  test('N1: una comparsa di colpo non scompare dopo il raddoppio (prima prendeva 100)', () => {
    sotto('colpo-tenue16', 'colpo-tenue32');
  });

  test('N1: la stessa clip prende lo stesso voto a 16 e a 32 fps, e con 2 s o con 3 s di scena', () => {
    assert.ok(Math.abs(voti['liscia-0.04'].voto - voti['liscia-0.04-3s'].voto) <= 5, `2 s ${voti['liscia-0.04'].voto}, 3 s ${voti['liscia-0.04-3s'].voto}`);
    assert.ok(Math.abs(voti['liscia-0.04'].misure.sfondo - voti['liscia-0.04-3s'].misure.sfondo) < 0.03);
    sopra('liscia-16', 'pulita');
    assert.ok(Math.abs(voti['liscia-16'].voto - voti.pulita.voto) <= 10, dice('liscia-16') + ' contro ' + dice('pulita'));
  });

  test('N5: il muro che si sposta con la camera ferma viene bocciato; una panoramica chiesta come tale no', () => {
    sotto('muro-45', 'muro-meta');
    assert.ok(voti['muro-meta'].motivi.some((m) => m.includes('sfondo')), dice('muro-meta'));
    sopra('pan-lenta');
  });

  test('N4: una comparsa a basso contrasto, una piccola e un braccio che entra dal bordo vengono bocciati', () => {
    sotto('tenue-2', 'lenta-4', 'colpo-3', 'braccio-avanti', 'mezzo-0.25', 'mezzo-0.5');
    assert.ok(voti['braccio-avanti'].motivi.some((m) => m.includes('bordo')), dice('braccio-avanti'));
  });

  test('N3: una mano che si sposta sulla foto ferma non è un oggetto che compare', () => {
    sopra('mano-ferma', 'mano-texture');
  });

  test('N3: con persone nella scena una persona che entra passa; senza, una macchia che entra dal bordo no', () => {
    sopra('vero-entra');
    const r = python('import sys; sys.path.insert(0, sys.argv[1]); from giudice import giudica\nv = giudica(sys.argv[2], camera="avanti-lento", persone=True, secondi=2)\nw = giudica(sys.argv[3], camera="avanti-lento", persone=True, secondi=2)\nprint(v["voto"], w["voto"])',
      join(RADICE, 'giudice'), join(dir, 'braccio-avanti.mp4'), join(dir, 'mezzo-0.5.mp4'));
    assert.equal(r.status, 0, r.stderr);
    const [bracciaConPersone, riquadroConPersone] = r.stdout.trim().split(' ').map(Number);
    assert.ok(bracciaConPersone >= 60, `con persone nella scena il braccio che entra è una persona che entra: ${bracciaConPersone}`);
    assert.ok(riquadroConPersone < 60, `ma un riquadro grande che si accende dal nulla resta bocciato anche con le persone: ${riquadroConPersone}`);
  });

  test('N2: una spinta lenta e liscia, la luce che scalda e il vapore non sono clip ferme', () => {
    sopra('liscia-0.02', 'liscia-0.04', 'luce-scalda', 'vapore-ferma');
    assert.ok(!voti['liscia-0.02'].motivi.some((m) => m.includes('immobile')), dice('liscia-0.02'));
  });

  test('N2: una clip in cui non cambia niente, con o senza grana, è ancora ferma e sta sotto la soglia', () => {
    sotto('ferma', 'ferma-grana');
    assert.ok(voti.ferma.motivi.some((m) => m.includes('immobile')), dice('ferma'));
  });

  test('i pezzi veri di Wan (strada, divano, bottega, saracinesca, coltello, vapore) non prendono falsi allarmi', () => {
    sopra('vero-strada', 'vero-divano', 'vero-bottega', 'vero-saracinesca', 'vero-coltello', 'vero-vapore');
  });

  test('G3 e la finestra: conta solo il pezzo che il montaggio usa, con o senza inizio', () => {
    sopra('fuori-2.3', 'prima-0.5');       // il difetto sta fuori dai secondi guardati
    sotto('dentro-2.1', 'dentro-1.5');     // il difetto sta dentro
    assert.deepEqual(voti['dentro-1.5'].giudicato, { inizio: 1, secondi: 2 });
  });

  test('S12/N9: una clip più corta di quello che il reel usa prende 0, e lo dice', () => {
    assert.equal(voti['troppo-corta'].voto, 0, dice('troppo-corta'));
    assert.ok(voti['troppo-corta'].motivi[0].includes('dura'), dice('troppo-corta'));
  });
});

// ---------------------------------------------------------------------------------------------------------------------
describe('il piano e le scritte (N7, N8, S12/N9)', () => {
  test('S12/N9: «da» su una scena generata ferma il piano, con un errore chiaro; sulle riprese vere è libero', () => {
    const p = piano(); p.scene.find((s) => s.id === 'tagliere').da = 2.5;
    const e = controllaPiano(p).errori;
    assert.ok(e.some((x) => x.startsWith('scena tagliere') && x.includes('«da» vale solo per le riprese vere')), e.join('\n'));
    assert.deepEqual(controllaPiano(piano()).errori, []); // la scena «mani» (vera) ha da: 1.0
  });

  test('N7: le emoji nelle scritte si rifiutano prima di disegnarle, dicendo quali', () => {
    const p = piano(); p.scene[0].scritta = 'Pane fresco 🥖🥖';
    const e = controllaPiano(p).errori;
    assert.ok(e.some((x) => x.includes('NO GLYPH') && x.includes('U+1F956')), e.join('\n'));
    assert.throws(() => aCapo('❤️ amore'), /U\+FE0F/);
  });

  test('N12/G13: la parola più lunga che sta nel fotogramma è di 22 caratteri: 22 passano, 23 e 27 si fermano', () => {
    assert.doesNotThrow(() => aCapo('A'.repeat(22)));
    assert.throws(() => aCapo('A'.repeat(23)), /esce dal fotogramma/);
    assert.throws(() => aCapo('PANIFICIOQUOTIDIANOPIACENZA'), /esce dal fotogramma/);   // 27 lettere: con un limite di 30 passava ed usciva dal fotogramma
  });

  test('N7: le lettere accentate, la punteggiatura, l\'euro e il «%» passano', () => {
    for (const t of ['Caffè «test» 20% €', 'Sconto 20%: l\'offerta', 'Ω≈ç√∫', 'Il pane è già caldo — vieni', 'Sconto\tuno']) assert.deepEqual(caratteriMancanti(t), [], t);
  });

  // i prompt buoni che devono passare e quelli da fermare, dal secondo collaudo (N8)
  const buoni = [
    'steam rises from a non-stick pan on the stove', 'a zero waste shop shelf with glass jars of pasta', 'a glass of brandy on the wooden counter, warm light',
    'a 10 mm thick slice of bread falls gently on the board', 'the loaf faces the window, soft light', 'warm light, gluten-free bread on the counter',
    'pane senza glutine sul bancone, luce calda', 'a bowl of noodles, steam rising slowly', 'the baker\'s hands knead the dough, flour dust in the air',
    'the knife next to the board', 'the F1 dough rises slowly in the bowl', 'Nonna Rosa kneads the dough slowly',
  ];
  const daFermare = [
    ['neither people nor hands, just the bread', /negazione/], ['the bread, except for the hands', /negazione/], ['avoid people in the frame', /negazione/],
    ['a deserted counter, faceless mannequin', /negazione/], ['an empty shop, nobody around', /negazione/], ['zero people in the shop', /negazione/],
    ['a chalkboard with the daily prices', /compari/], ['a neon shop name glowing above the door', /compari/], ['a price tag on each loaf', /compari/],
    ['cartello con la scritta del forno', /compari/], ['the camera shows a face', /compari/],
    ['shot on Kodak Portra 400, Canon EOS R5', /obiettivi/], ['85 millimeter portrait look, 1/250s', /obiettivi/], ['a 50 mm lens look', /obiettivi/],
    ['a hand picks up the loaf and puts it in a paper bag', /un'azione/], ['the baker cuts the bread, before wrapping it', /un'azione/],
    ['the door opens; a customer walks in', /un'azione/], ['first the light warms the bread, finally steam rises', /un'azione/],
  ];
  for (const pr of buoni) {
    test(`N8: un prompt normale passa: «${pr}»`, () => {
      const p = piano(); p.scene[0].prompt = pr;
      assert.deepEqual(controllaPiano(p).errori.filter((x) => x.startsWith('scena pane.prompt')), []);
    });
  }
  for (const [pr, motivo] of daFermare) {
    test(`N8: un prompt da fermare si ferma: «${pr}»`, () => {
      const p = piano(); p.scene[0].prompt = pr;
      assert.ok(controllaPiano(p).errori.some((x) => x.startsWith('scena pane.prompt') && motivo.test(x)), `non fermato: ${pr}`);
    });
  }
});

// ---------------------------------------------------------------------------------------------------------------------
describe('il cancello del montaggio (N6, N10, N11, N13)', () => {
  const buona = (impronta, giudicato = { inizio: 0, secondi: 2.2 }) => ({ stato: 'buona', voto: 90, vincitrice: 'v1.mp4', impronta, giudicato });
  const scene = (p) => p.scene.filter((s) => s.tipo === 'genera');
  /** esito.json e lavoro.json costruiti a mano coi campi del contratto: impronta e giudicato nell'esito, giudizio.scene[id].impronta nel lavoro. */
  const coppia = (p, { giudicato } = {}) => {
    const esito = { scene: {}, finito: true }, lavoro = { giudizio: { scene: {} } };
    for (const s of scene(p)) {
      const imp = `${s.id}`.padEnd(16, 'a').slice(0, 16);
      lavoro.giudizio.scene[s.id] = { impronta: imp };
      esito.scene[s.id] = buona(imp, giudicato ?? { inizio: 0, secondi: s.secondi + 0.2 });
    }
    return { esito, lavoro };
  };

  test('N6: un esito legato al lavoro e che ha guardato i secondi giusti si monta', () => {
    const p = piano(); const { esito, lavoro } = coppia(p);
    assert.deepEqual(controllaPromosse(p, esito, [], lavoro), []);
  });

  test('N6: se dopo il giro allunghi una scena, la coda mai giudicata non entra nel reel (il caso del riquadro bianco a 12,9 s)', () => {
    const p = piano(); const { esito, lavoro } = coppia(p);
    p.scene.find((s) => s.id === 'tagliere').secondi = 3.2;          // il giudice aveva guardato 2,2 s
    const e = controllaPromosse(p, esito, [], lavoro);
    assert.ok(e.some((x) => x.startsWith('scena tagliere') && x.includes('nessuno')), e.join('\n'));
    assert.equal(e.filter((x) => !x.startsWith('scena tagliere')).length, 0, 'le altre scene restano in regola');
  });

  test('N6: una finestra che comincia dopo l\'inizio del pezzo usato, o senza finestra, si rifiuta', () => {
    const p = piano(); const a = coppia(p, { giudicato: { inizio: 0.5, secondi: 5 } });
    assert.ok(controllaPromosse(p, a.esito, [], a.lavoro).length > 0);
    const b = coppia(p); delete b.esito.scene.pane.giudicato;
    assert.ok(controllaPromosse(p, b.esito, [], b.lavoro).some((x) => x.includes('quale pezzo')));
  });

  test('N6: un esito senza impronta, o con un\'impronta di un altro lavoro, si rifiuta; lavoro.json mancante o vecchio anche', () => {
    const p = piano(); const { esito, lavoro } = coppia(p);
    const senza = structuredClone(esito); delete senza.scene.pane.impronta;
    assert.ok(controllaPromosse(p, senza, [], lavoro).some((x) => x.startsWith('scena pane') && x.includes('impronta')));
    const altro = structuredClone(esito); altro.scene.verdura.impronta = '0123456789abcdef';
    assert.ok(controllaPromosse(p, altro, [], lavoro).some((x) => x.startsWith('scena verdura') && x.includes('lavoro diverso')));
    assert.ok(controllaPromosse(p, esito, [], null).some((x) => x.includes('manca lavoro.json')));
    const vecchio = structuredClone(lavoro); delete vecchio.giudizio.scene.pane.impronta;
    assert.ok(controllaPromosse(p, esito, [], vecchio).some((x) => x.startsWith('scena pane') && x.includes('lavoro vecchio')));
  });

  test('N6: una scena da rifare accettata a mano deve comunque essere legata al lavoro', () => {
    const p = piano(); const { esito, lavoro } = coppia(p);
    esito.scene.verdura = { ...esito.scene.verdura, stato: 'da_rifare', voto: 40, motivi: ['qualcosa compare'] };
    assert.deepEqual(controllaPromosse(p, esito, ['verdura'], lavoro), []);
    esito.scene.verdura.impronta = 'ffffffffffffffff';
    assert.ok(controllaPromosse(p, esito, ['verdura'], lavoro).length > 0);
  });

  test('N6/N12: monta() stesso rifiuta una scena da rifare e un esito non legato (il cancello non è solo una funzione che nessuno chiama)', () => {
    const p = piano(); const { esito, lavoro } = coppia(p);
    const rifare = structuredClone(esito); rifare.scene.verdura = { stato: 'da_rifare', voto: 40, vincitrice: 'v1.mp4', motivi: ['x'], impronta: esito.scene.verdura.impronta, giudicato: esito.scene.verdura.giudicato };
    assert.throws(() => monta(p, { cartellaPiano: dirname(ESEMPIO), uscite: join(BASE, 'non-esiste', 'uscite'), uscita: join(BASE, 'x.mp4'), esito: rifare, lavoro }),
      (e) => e instanceof NonSiMonta && e.errori.some((x) => x.startsWith('scena verdura')));
    assert.throws(() => monta(p, { cartellaPiano: dirname(ESEMPIO), uscite: join(BASE, 'non-esiste', 'uscite'), uscita: join(BASE, 'x.mp4'), esito, lavoro: null }),
      (e) => e instanceof NonSiMonta && e.errori.some((x) => x.includes('lavoro.json')));
    const altro = structuredClone(esito); altro.scene.pane.impronta = '0'.repeat(16);
    assert.throws(() => monta(p, { cartellaPiano: dirname(ESEMPIO), uscite: join(BASE, 'non-esiste', 'uscite'), uscita: join(BASE, 'x.mp4'), esito: altro, lavoro }),
      (e) => e instanceof NonSiMonta && e.errori.some((x) => x.includes('lavoro diverso')));
  });

  test('N6: preparare un lavoro diverso in una cartella che ha già un esito sposta il vecchio in archivio, non lo sovrascrive', () => {
    const cartella = join(BASE, 'lavoro-archivio');
    const p = piano(); p.varianti = 2; p.scene = [{ ...p.scene[0], eroe: false }];
    scriviLavoro(preparaLavoro(p, { tetto: 5 }), cartella, dirname(ESEMPIO));
    mkdirSync(join(cartella, 'uscite', 'pane'), { recursive: true });
    writeFileSync(join(cartella, 'uscite', 'pane', 'v1.mp4'), 'x'); writeFileSync(join(cartella, 'esito.json'), '{"scene":{}}');
    // lo stesso lavoro con un tetto diverso: l'esito resta
    scriviLavoro(preparaLavoro(p, { tetto: 4 }), cartella, dirname(ESEMPIO));
    assert.ok(existsSync(join(cartella, 'esito.json')), 'lo stesso lavoro non archivia niente');
    // un prompt cambiato: l'esito vecchio non vale più
    p.scene[0].prompt += ', the crust crackles';
    scriviLavoro(preparaLavoro(p, { tetto: 4 }), cartella, dirname(ESEMPIO));
    assert.equal(existsSync(join(cartella, 'esito.json')), false);
    assert.equal(existsSync(join(cartella, 'uscite')), false);
    const arch = spawnSync('bash', ['-c', `ls -d ${cartella}/archivio-*/esito.json ${cartella}/archivio-*/uscite/pane/v1.mp4`], { encoding: 'utf8' });
    assert.equal(arch.status, 0, arch.stderr);
  });

  test('N10: il controllo della forma si trova anche da una cartella con lo spazio nel nome', () => {
    const dir = join(BASE, 'con spazio'); mkdirSync(dir, { recursive: true });
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', `const m = await import(${JSON.stringify(join(RADICE, 'lib', 'montaggio.mjs'))}); console.log(m.CONTROLLO_REEL)`], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(r.stdout.trim()), `non esiste: ${r.stdout}`);
    // e il percorso vero, caricando il modulo da una copia in una cartella con lo spazio
    const copia = join(BASE, 'copia con spazio'); mkdirSync(join(copia, 'generatore'), { recursive: true });
    cpSync(join(RADICE, 'lib'), join(copia, 'generatore', 'lib'), { recursive: true }); // una copia vera: un collegamento si risolverebbe nel percorso senza spazi
    symlinkSync(join(RADICE, '..', 'studio-social'), join(copia, 'studio-social'));
    const r2 = spawnSync(process.execPath, ['--input-type=module', '-e', `const m = await import(${JSON.stringify(join(copia, 'generatore', 'lib', 'montaggio.mjs'))}); console.log(m.CONTROLLO_REEL)`], { encoding: 'utf8' });
    assert.ok(!r2.stdout.includes('%20') && existsSync(r2.stdout.trim()), r2.stdout + r2.stderr);
  });

  test('N11: musica, voce e suoni si sondano prima di montare: un mp3 rotto o un file non audio è un errore chiaro', () => {
    const dir = join(BASE, 'audio-rotto'); mkdirSync(join(dir, 'audio'), { recursive: true });
    writeFileSync(join(dir, 'audio', 'rotta.mp3'), 'questo non è un mp3');
    ff('-f', 'lavfi', '-i', 'testsrc=s=64x64:r=10:d=1', '-pix_fmt', 'yuv420p', join(dir, 'audio', 'muta.mp3.mp4'));
    ff('-f', 'lavfi', '-i', 'sine=d=1', join(dir, 'audio', 'buona.wav'));
    const p = piano(); p.musica = 'audio/rotta.mp3'; p.voce = 'audio/buona.wav'; p.scene.find((s) => s.id === 'pane').suono = 'audio/rotta.mp3';
    const { errori } = controllaFile(p, dir);
    assert.ok(errori.some((x) => x.startsWith('musica') && x.includes('non si legge come audio')), errori.join('\n'));
    assert.ok(errori.some((x) => x.startsWith('scena pane') && x.includes('non si legge come audio')), errori.join('\n'));
    assert.ok(!errori.some((x) => x.startsWith('voce')), 'un wav buono non è un errore');
    assert.ok(controllaFile(p, dir, { mancantiSonoErrori: true }).errori.length >= 2);
    const q = piano(); q.voce = 'audio/buona.wav'; q.musica = 'audio/muta.mp3.mp4'.replace('.mp3.mp4', '.mp3.mp4');
    assert.equal(sonda(join(dir, 'audio', 'rotta.mp3')).leggibile, false);
  });

  test('N13: una scena «buona» non ingrandita non entra a 720×1280 in silenzio; una da rifare accettata sì, ma con un avviso', () => {
    const uscite = join(BASE, 'uscite-non-ingrandite'); mkdirSync(join(uscite, 'pane'), { recursive: true });
    writeFileSync(join(uscite, 'pane', 'v1.mp4'), 'x');
    const p = piano(); p.scene = [p.scene[0]];
    const esito = { scene: { pane: { stato: 'buona', vincitrice: 'v1.mp4' } } };
    assert.throws(() => sorgenti(p, dirname(ESEMPIO), uscite, esito), (e) => e instanceof NonSiMonta && /non l'ha ingrandita/.test(e.errori[0]) && e.errori[0].includes('--accetta-non-ingrandite pane'));
    const avvisi = [];
    assert.equal(sorgenti(p, dirname(ESEMPIO), uscite, esito, { accettaNonIngrandite: ['pane'], avvisi })[0].file, join(uscite, 'pane', 'v1.mp4'));
    assert.ok(avvisi.some((a) => a.includes('pane') && a.includes('non ingrandita')), avvisi.join('\n'));
    const rifare = { scene: { pane: { stato: 'da_rifare', vincitrice: 'v1.mp4' } } }; const av2 = [];
    sorgenti(p, dirname(ESEMPIO), uscite, rifare, { avvisi: av2 });
    assert.equal(av2.length, 1);
  });
});
