// La prova del controllo Premium: verde su una settimana giusta, rossa (con la regola giusta) su ogni difetto.
// Le uscite vere non stanno nel deposito: qui si costruisce una settimana finta, piccola, in una cartella temporanea.
// Uso: node --test creativi/studio-social/test/controlla-premium.test.mjs   (servono ffmpeg e ffprobe, per i due reel finti)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, copyFileSync, readFileSync, existsSync, utimesSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const CONTROLLO = join(QUI, '..', 'controlla-premium.mjs');
const BASE = mkdtempSync(join(tmpdir(), 'premium-'));
const GIORNI = ['2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09'];

// tre video finti, fatti una volta: giusto (12 s, −14 LUFS), troppo piano, troppo corto
const VIDEO = {};
function video(nome, secondi, filtro) {
  const f = join(BASE, `${nome}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=c=black:s=108x192:d=${secondi}:r=10`,
    '-f', 'lavfi', '-i', `anoisesrc=d=${secondi}:c=pink:a=0.3`, '-af', filtro, '-ar', '48000', '-c:v', 'libx264', '-c:a', 'aac', '-shortest', f]);
  VIDEO[nome] = f;
}
const PNG = join(BASE, 'slide.png');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=white:s=108x135', '-frames:v', '1', PNG]);
video('giusto', 12, 'loudnorm=I=-14:TP=-1.5:LRA=11');
video('piano', 12, 'volume=-40dB');
video('corto', 5, 'loudnorm=I=-14:TP=-1.5:LRA=11');

// Una settimana Premium di un marchio: ogni giorno un pezzo del feed e due storie. Lunedì e giovedì il reel eroe.
function calendario(marchio) {
  const voci = [];
  GIORNI.forEach((g, i) => {
    const p = `${marchio}-${g}`;
    if (i === 0 || i === 3) {
      voci.push({ id: `${p}-virale`, marchio, giorno: g, formato: 'reel', titolo: 'Reel eroe', gancio: 'C\'era un negozio.',
        scene: [{ voce: 'C\'era un negozio.', testo: 'C\'era un negozio.', foto: `${p}-a` }, { voce: 'Ora riapre.', testo: 'Ora riapre.', foto: `${p}-b` }],
        foto_ai: [{ id: `${p}-a`, prompt: 'shutter' }, { id: `${p}-b`, prompt: 'street' }], stato: 'da_approvare' });
    } else if (i % 2) {
      voci.push({ id: `${p}-feed`, marchio, giorno: g, formato: 'carosello', titolo: 'Carosello',
        slide: [{ titolo: 'Uno', testo: 'Primo', foto: `${p}-a` }, { titolo: 'Due', testo: 'Secondo', foto: null }],
        foto_ai: [{ id: `${p}-a`, prompt: 'shop' }], stato: 'da_approvare' });
    } else {
      voci.push({ id: `${p}-feed`, marchio, giorno: g, formato: 'post', titolo: 'Post', slide: [{ titolo: 'Uno', testo: 'Solo', foto: `${p}-a` }],
        foto_ai: [{ id: `${p}-a`, prompt: 'bread' }], stato: 'da_approvare' });
    }
    // la prima storia ha la sua foto, la seconda prende quella del feed del giorno (come fa rendi.mjs)
    voci.push({ id: `${p}-storia-1`, marchio, giorno: g, formato: 'storia', storia: { testo: 'Buongiorno', foto: `${p}-s1` },
      foto_ai: [{ id: `${p}-s1`, prompt: 'fog' }], stato: 'da_approvare' });
    voci.push({ id: `${p}-storia-2`, marchio, giorno: g, formato: 'storia', storia: { testo: 'Sondaggio', adesivo: 'sondaggio', opzioni: ['Sì', 'No'] }, stato: 'da_approvare' });
  });
  return voci;
}

// Scrive studio (foto, voci, uscite) e collaudo per un calendario; `ritocca` cambia la settimana prima di scriverla.
let n = 0;
function settimana(marchio = 'mycity', ritocca = {}) {
  const dir = join(BASE, `caso-${++n}`), out = join(dir, 'output'), coll = join(dir, 'collaudi');
  mkdirSync(out, { recursive: true }); mkdirSync(join(dir, 'foto-ai')); mkdirSync(coll);
  const voci = calendario(marchio);
  (ritocca.calendario || (() => {}))(voci);
  for (const v of voci) {
    for (const f of v.foto_ai || []) writeFileSync(join(dir, 'foto-ai', `${f.id}.jpg`), 'jpg');
    const scene = (v.scene || []).filter((s) => s.voce);
    if (scene.length) { mkdirSync(join(dir, 'voci', v.id), { recursive: true }); writeFileSync(join(dir, 'voci', v.id, 'durate.json'), JSON.stringify({ durate: scene.map(() => 2.5) })); }
    const c = join(out, v.marchio, v.giorno, v.id); mkdirSync(c, { recursive: true });
    if (v.formato === 'reel') { copyFileSync(VIDEO.giusto, join(c, 'reel.mp4')); if (scene.length) writeFileSync(join(c, 'voce-usata.json'), JSON.stringify({ durate: scene.map(() => 2.5) })); writeFileSync(join(c, 'copertina.jpg'), 'jpg'); }
    else if (v.formato === 'storia') { copyFileSync(VIDEO.corto, join(c, 'storia.mp4')); writeFileSync(join(c, 'storia.jpg'), 'jpg'); }
    else if (v.formato === 'post') copyFileSync(PNG, join(c, 'post.png'));
    else v.slide.forEach((_, k) => copyFileSync(PNG, join(c, `slide-0${k + 1}.png`)));
    writeFileSync(join(c, 'testi.md'), `# ${v.titolo || v.id}\n\n- **Etichetta AI:** SÌ, accendi «Info AI»\n`);
  }
  writeFileSync(join(coll, 'collaudo-settimana-1.md'), `---\ntipo: collaudo\nda: 2026-12-03\na: 2026-12-09\nmarchi: ${marchio}\nesito: via libera\n---\n\n# Collaudo\n`);
  const cal = join(dir, 'calendario.json');
  writeFileSync(cal, JSON.stringify(voci));
  (ritocca.file || (() => {}))(dir, out, coll);
  return { dir, cal };
}
function controlla({ dir, cal }, extra = []) {
  const r = spawnSync('node', [CONTROLLO, '--calendario', cal, '--da', GIORNI[0], '--a', GIORNI.at(-1), '--studio', dir, '--uscite', 'output', '--collaudi', 'collaudi', '--json', ...extra], { encoding: 'utf8' });
  return { codice: r.status, referto: r.stdout ? JSON.parse(r.stdout) : null, err: r.stderr };
}
const regole = (r) => [...new Set(r.referto.rossi.map((x) => x.regola))].sort();
function rossoSu(caso, regola) {
  const r = controlla(caso);
  assert.equal(r.codice, 1, `atteso rosso su «${regola}», uscito ${r.codice}: ${r.err}`);
  assert.ok(regole(r).includes(regola), `atteso «${regola}», trovati: ${regole(r).join(', ')}`);
  return r;
}

test('una settimana Premium giusta è verde', () => {
  const r = controlla(settimana());
  assert.equal(r.codice, 0, JSON.stringify(r.referto?.rossi || r.err));
  assert.equal(r.referto.pezzi, 21);
  assert.equal(r.referto.con_foto, 21);
});

test('anche SDG giusto è verde', () => assert.equal(controlla(settimana('sdg')).codice, 0));

test('rosso con meno di metà dei pezzi con la foto', () => rossoSu(settimana('mycity', {
  file: (dir) => { rmSync(join(dir, 'foto-ai'), { recursive: true }); mkdirSync(join(dir, 'foto-ai')); },
}), 'foto'));

test('rosso con un solo reel eroe con voce nella settimana', () => rossoSu(settimana('mycity', {
  file: (dir) => rmSync(join(dir, 'voci', 'mycity-2026-12-06-virale'), { recursive: true }),
}), 'reel-eroe'));

test('rosso se la voce manca per una scena parlata', () => rossoSu(settimana('mycity', {
  file: (dir) => writeFileSync(join(dir, 'voci', 'mycity-2026-12-03-virale', 'durate.json'), JSON.stringify({ durate: [2.5, null] })),
}), 'reel-eroe'));

test('rosso se il reel è troppo piano', () => rossoSu(settimana('mycity', {
  file: (_, out) => copyFileSync(VIDEO.piano, join(out, 'mycity', '2026-12-03', 'mycity-2026-12-03-virale', 'reel.mp4')),
}), 'audio'));

test('rosso se il reel dura meno di 9 secondi', () => rossoSu(settimana('mycity', {
  file: (_, out) => copyFileSync(VIDEO.corto, join(out, 'mycity', '2026-12-06', 'mycity-2026-12-06-virale', 'reel.mp4')),
}), 'reel-file'));

test('rosso se manca la copertina del reel', () => rossoSu(settimana('mycity', {
  file: (_, out) => rmSync(join(out, 'mycity', '2026-12-03', 'mycity-2026-12-03-virale', 'copertina.jpg')),
}), 'reel-file'));

test('rosso se una storia non è stata resa', () => rossoSu(settimana('mycity', {
  file: (_, out) => rmSync(join(out, 'mycity', '2026-12-05', 'mycity-2026-12-05-storia-2', 'storia.mp4')),
}), 'storie'));

test('rosso se storia.mp4 è rotto', () => rossoSu(settimana('mycity', {
  file: (_, out) => writeFileSync(join(out, 'mycity', '2026-12-05', 'mycity-2026-12-05-storia-1', 'storia.mp4'), 'non è un video'),
}), 'storie'));

test('rosso con una sola storia in un giorno', () => rossoSu(settimana('mycity', {
  calendario: (v) => v.splice(v.findIndex((x) => x.id === 'mycity-2026-12-07-storia-2'), 1),
}), 'storie'));

test('rosso con un giorno senza pezzo del feed', () => rossoSu(settimana('mycity', {
  calendario: (v) => v.splice(v.findIndex((x) => x.id === 'mycity-2026-12-08-feed'), 1),
}), 'feed'));

test('rosso se manca una slide del carosello', () => rossoSu(settimana('mycity', {
  file: (_, out) => rmSync(join(out, 'mycity', '2026-12-04', 'mycity-2026-12-04-feed', 'slide-02.png')),
}), 'slide'));

test('rosso se testi.md non chiede l\'etichetta AI su una storia che usa la foto del giorno', () => rossoSu(settimana('mycity', {
  file: (_, out) => writeFileSync(join(out, 'mycity', '2026-12-04', 'mycity-2026-12-04-storia-2', 'testi.md'),
    '# Storia\n\n- **Etichetta AI:** non serve: illustrazioni disegnate, nessuna foto realistica\n'),
}), 'etichetta-ai'));

test('rosso se manca testi.md', () => rossoSu(settimana('mycity', {
  file: (_, out) => rmSync(join(out, 'mycity', '2026-12-09', 'mycity-2026-12-09-feed', 'testi.md')),
}), 'testi'));

test('rosso con [DA VALIDARE] nel testo a schermo', () => rossoSu(settimana('mycity', {
  calendario: (v) => { v.find((x) => x.id === 'mycity-2026-12-03-virale').scene[1].testo = '«anvein» [DA VALIDARE]'; },
}), 'segnaposti'));

test('rosso con {{ rimasto in una storia', () => rossoSu(settimana('mycity', {
  calendario: (v) => { v.find((x) => x.id === 'mycity-2026-12-05-storia-1').storia.testo = 'Ciao {{nome}}'; },
}), 'segnaposti'));

test('rosso con {{ rimasto in testi.md', () => rossoSu(settimana('mycity', {
  file: (_, out) => writeFileSync(join(out, 'mycity', '2026-12-06', 'mycity-2026-12-06-storia-1', 'testi.md'),
    '# Storia\n\n- **Etichetta AI:** SÌ\n\n## Didascalia\nCiao {{cliente}}\n'),
}), 'segnaposti'));

test('[DA VALIDARE] fra le cose da confermare non è un segnaposto a schermo', () => {
  const r = controlla(settimana('mycity', { calendario: (v) => { v[0].da_confermare = ['[DA VALIDARE] orario di Natale']; } }));
  assert.equal(r.codice, 0, JSON.stringify(r.referto?.rossi));
});

test('rosso se SDG dice «AI» a schermo', () => rossoSu(settimana('sdg', {
  calendario: (v) => { v.find((x) => x.formato === 'post').slide[0].testo = 'Il tuo profilo curato con l\'AI'; },
}), 'onesta-sdg'));

test('MyCity può dire «AI» (la regola vale solo per SDG)', () => {
  const r = controlla(settimana('mycity', { calendario: (v) => { v.find((x) => x.formato === 'post').slide[0].testo = 'Foto fatte con l\'AI'; } }));
  assert.equal(r.codice, 0, JSON.stringify(r.referto?.rossi));
});

test('rosso senza collaudo della settimana', () => rossoSu(settimana('mycity', {
  file: (_, __, coll) => rmSync(join(coll, 'collaudo-settimana-1.md')),
}), 'collaudo'));

test('rosso se il collaudo è di un\'altra settimana', () => rossoSu(settimana('mycity', {
  file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1.md'), '---\ntipo: collaudo\nda: 2026-11-20\na: 2026-11-26\n---\n'),
}), 'collaudo'));

test('rosso se il collaudo è di un altro marchio', () => rossoSu(settimana('mycity', {
  file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1.md'), '---\ntipo: collaudo\nda: 2026-12-03\na: 2026-12-09\nmarchi: sdg\n---\n'),
}), 'collaudo'));

test('rosso se il collaudo dice «da correggere»', () => rossoSu(settimana('mycity', {
  file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1.md'), '---\ntipo: collaudo\nda: 2026-12-03\na: 2026-12-09\nesito: da correggere prima di accodare\n---\n'),
}), 'collaudo'));

test('verde se il collaudo, a correzioni fatte, dice «corretto» (anche con fine riga Windows e marchi in maiuscolo)', () => {
  const r = controlla(settimana('mycity', {
    file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1.md'), '---\r\ntipo: collaudo\r\nda: 2026-12-03\r\na: 2026-12-09\r\nmarchi: [MyCity, SDG]\r\nesito: corretto\r\n---\r\n'),
  }));
  assert.equal(r.codice, 0, JSON.stringify(r.referto?.rossi));
});

for (const esito of ['non regge', 'respinto, rifare i reel', 'da rivedere', '', 'Regge con riserva: rifare 2 reel', 'pronto? no', 'Approvato solo in parte', 'Via libera (fermo restando i reel)', 'regge — da rivedere il reel 2', 'approvato, manca la copertina del reel 3']) {
  test(`rosso se l'esito del collaudo è «${esito}»`, () => rossoSu(settimana('mycity', {
    file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1.md'), `---\ntipo: collaudo\nda: 2026-12-03\na: 2026-12-09\nesito: ${esito}\n---\n`),
  }), 'collaudo'));
}

test('verde con le formule esatte, anche fra virgolette o in maiuscolo', () => {
  for (const esito of ['via libera', '"via libera"', 'Regge', 'corretto.', "'approvato'", 'pronto']) {
    const r = controlla(settimana('mycity', { file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1.md'), `---\ntipo: collaudo\nda: 2026-12-03\na: 2026-12-09\nesito: ${esito}\n---\n`) }));
    assert.equal(r.codice, 0, `${esito}: ${JSON.stringify(r.referto?.rossi)}`);
  }
});

test('decide il collaudo più recente: un ricollaudo bocciato batte il via libera vecchio', () => rossoSu(settimana('mycity', {
  file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1-ricollaudo.md'), '---\ntipo: collaudo\ndata: 2026-12-04 10:00\nda: 2026-12-03\na: 2026-12-09\nesito: non regge\n---\n'),
}), 'collaudo'));

test('rosso se il collaudo copre solo una parte dei giorni', () => rossoSu(settimana('mycity', {
  file: (_, __, coll) => writeFileSync(join(coll, 'collaudo-settimana-1.md'), '---\ntipo: collaudo\nda: 2026-12-09\na: 2026-12-09\nesito: via libera\n---\n'),
}), 'collaudo'));

test('rosso se un marchio del calendario è tutto in bozza nell\'intervallo', () => {
  const caso = settimana('mycity');
  const voci = JSON.parse(readFileSync(caso.cal, 'utf8'));
  const sdg = calendario('sdg').map((v) => ({ ...v, stato: 'bozza' }));
  writeFileSync(caso.cal, JSON.stringify([...voci, ...sdg]));
  const r = controlla(caso);
  assert.equal(r.codice, 1);
  assert.ok(r.referto.rossi.some((x) => x.chi.startsWith('sdg')), JSON.stringify(regole(r)));
});

test('un giorno solo guarda la settimana intera: un reel eroe senza voce non passa a fette', () => {
  const caso = settimana('mycity', { file: (dir) => rmSync(join(dir, 'voci', 'mycity-2026-12-06-virale'), { recursive: true }) });
  for (const g of GIORNI) {
    const r = spawnSync('node', [CONTROLLO, '--calendario', caso.cal, '--da', g, '--a', g, '--studio', caso.dir, '--collaudi', 'collaudi', '--json'], { encoding: 'utf8' });
    assert.equal(r.status, 1, `il ${g} è uscito verde`);
    assert.ok(JSON.parse(r.stdout).rossi.some((x) => x.regola === 'reel-eroe'));
  }
});

test('rosso se la voce registrata dice un\'altra frase della scena', () => rossoSu(settimana('mycity', {
  file: (dir) => writeFileSync(join(dir, 'voci', 'mycity-2026-12-03-virale', 'durate.json'), JSON.stringify({ durate: [2.5, 2.5], testi: ['C\'era un negozio.', 'Frase vecchia.'] })),
}), 'reel-eroe'));

test('rosso se una scena muta in testa fa slittare le voci', () => rossoSu(settimana('mycity', {
  calendario: (v) => { v.find((x) => x.id === 'mycity-2026-12-03-virale').scene.unshift({ testo: 'Apertura muta', foto: 'mycity-2026-12-03-a' }); },
}), 'reel-eroe'));

test('rosso se il reel è stato montato senza la voce (manca voce-usata.json)', () => rossoSu(settimana('mycity', {
  file: (_, out) => rmSync(join(out, 'mycity', '2026-12-03', 'mycity-2026-12-03-virale', 'voce-usata.json')),
}), 'reel-eroe'));

test('rosso se la voce è stata rifatta dopo il montaggio', () => rossoSu(settimana('mycity', {
  file: (dir) => writeFileSync(join(dir, 'voci', 'mycity-2026-12-06-virale', 'durate.json'), JSON.stringify({ durate: [2.9, 3.1] })),
}), 'reel-eroe'));

test('l\'ora dei file non conta: un output riportato con l\'ora vecchia resta verde', () => {
  const r = controlla(settimana('mycity', { file: (_, out) => {
    const f = join(out, 'mycity', '2026-12-03', 'mycity-2026-12-03-virale', 'reel.mp4'); utimesSync(f, new Date('2026-01-01'), new Date('2026-01-01'));
  } }));
  assert.equal(r.codice, 0, JSON.stringify(r.referto?.rossi));
});

test('rosso con [da validare] minuscolo', () => rossoSu(settimana('mycity', {
  calendario: (v) => { v.find((x) => x.formato === 'post').didascalia = 'Ecco il pane [da validare]'; },
}), 'segnaposti'));

test('SDG: «ai clienti» è una preposizione e resta verde, «IA» è rosso', () => {
  const ok = controlla(settimana('sdg', { calendario: (v) => { v.find((x) => x.formato === 'post').slide[0].testo = 'Rispondi ai clienti e ai messaggi'; } }));
  assert.equal(ok.codice, 0, JSON.stringify(ok.referto?.rossi));
  rossoSu(settimana('sdg', { calendario: (v) => { v.find((x) => x.formato === 'post').didascalia = 'Fatto con l\'IA'; } }), 'onesta-sdg');
});

test('rosso se una slide non si apre', () => rossoSu(settimana('mycity', {
  file: (_, out) => writeFileSync(join(out, 'mycity', '2026-12-04', 'mycity-2026-12-04-feed', 'slide-01.png'), 'png finto'),
}), 'slide'));

test('rosso se una slide in più è rimasta da un montaggio vecchio', () => rossoSu(settimana('mycity', {
  file: (_, out) => copyFileSync(PNG, join(out, 'mycity', '2026-12-04', 'mycity-2026-12-04-feed', 'slide-03.png')),
}), 'slide'));

test('pacchetto.sh impacchetta solo i pezzi controllati e si ferma sul rosso', () => {
  const caso = settimana('mycity', {
    file: (dir, out) => {
      for (const f of ['pacchetto.sh', 'controlla-premium.mjs']) copyFileSync(join(QUI, '..', f), join(dir, f));
      const orfano = join(out, 'mycity', '2026-12-05', 'mycity-vecchio-id'); mkdirSync(orfano, { recursive: true });
      writeFileSync(join(orfano, 'testi.md'), 'Ciao {{nome}}');
    },
  });
  const env = { ...process.env, CALENDARI: caso.cal, COLLAUDI: 'collaudi' };
  const r = spawnSync('bash', [join(caso.dir, 'pacchetto.sh'), GIORNI[0], GIORNI.at(-1)], { encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.ok(existsSync(join(caso.dir, 'output', 'pacchetto', 'mycity', '2026-12-03', 'mycity-2026-12-03-virale', 'reel.mp4')));
  assert.ok(!existsSync(join(caso.dir, 'output', 'pacchetto', 'mycity', '2026-12-05', 'mycity-vecchio-id')), 'la cartella orfana è finita nel pacchetto');
  // secondo giro dopo una correzione: una slide tolta e un pezzo rinominato non devono restare nel pacchetto
  const cal = JSON.parse(readFileSync(caso.cal, 'utf8'));
  cal.find((v) => v.id === 'mycity-2026-12-04-feed').slide.pop();
  rmSync(join(caso.dir, 'output', 'mycity', '2026-12-04', 'mycity-2026-12-04-feed', 'slide-02.png'));
  writeFileSync(caso.cal, JSON.stringify(cal));
  const r1 = spawnSync('bash', [join(caso.dir, 'pacchetto.sh'), GIORNI[0], GIORNI.at(-1)], { encoding: 'utf8', env });
  assert.equal(r1.status, 0, r1.stderr + r1.stdout);
  assert.ok(!existsSync(join(caso.dir, 'output', 'pacchetto', 'mycity', '2026-12-04', 'mycity-2026-12-04-feed', 'slide-02.jpg')), 'la slide tolta è rimasta nel pacchetto');
  assert.ok(existsSync(join(caso.dir, 'output', 'archivio-pacchetti')), 'il pacchetto vecchio non è stato archiviato');
  rmSync(join(caso.dir, 'collaudi', 'collaudo-settimana-1.md'));
  rmSync(join(caso.dir, 'output', 'pacchetto'), { recursive: true });
  const r2 = spawnSync('bash', [join(caso.dir, 'pacchetto.sh'), GIORNI[0], GIORNI.at(-1)], { encoding: 'utf8', env });
  assert.equal(r2.status, 1);
  assert.ok(!existsSync(join(caso.dir, 'output', 'pacchetto')), 'col rosso il pacchetto non si fa');
});

test('uso sbagliato: esce 2', () => {
  const r = spawnSync('node', [CONTROLLO, '--da', '2026-12-03'], { encoding: 'utf8' });
  assert.equal(r.status, 2);
});

test.after(() => rmSync(BASE, { recursive: true, force: true }));
