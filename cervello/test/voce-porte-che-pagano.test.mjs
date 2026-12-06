// Le prove del freno sulla durata dentro le porte che pagano la voce: prove-voce/voce.mjs e creativi/studio-social/genera-voce.mjs.
//
// PERCHÉ ESISTE. La presa F del 4/12/2026, 34,1 s, è stata fatta con voce.mjs diretto, senza nessun controllo, e tagliata dopo
// a voce già pagata. Il primo freno stava solo su prova-voce.sh: la porta vera restava aperta (collaudo del 5/12 sera, V4).
// Anche genera-voce.mjs paga ElevenLabs, una frase per scena.
// COSA CONTROLLA. Lanciando i programmi veri con un fetch finto (caricato con --import, segna ogni chiamata; nessuna rete):
//   · voce.mjs senza --copione non parte (2); con un copione rosso esce 1; con un testo che non viene dal copione esce 2;
//     in tutti e tre i casi fetch non viene chiamato. Con un copione verde lo chiama una volta e scrive la voce.
//   · voce.mjs con il copione detto due volte esce 2 (collaudo W3); con OPZIONI fuori dall'elenco chiuso, o speed diverso
//     da 1, esce 2 senza chiamare (W4, X5); con stability 0,5 chiama, e il corpo porta quella e basta. Con un modello che
//     non è ElevenLabs, un'istruzione libera o una regia di pause e velocità esce 2 senza chiamare (X4).
//   · genera-voce.mjs con un reel rosso esce 1 prima di caricare chi paga, e con le cifre esce 2. Con i pacchetti `ai` e
//     `@ai-sdk/gateway` finti (W5) arriva davvero al punto in cui si paga: un reel verde fa dire una frase per scena, un reel
//     rosso con una scena già fatta e le altre da fare si ferma lo stesso. Gira da una COPIA in una cartella temporanea:
//     scrive voci/<id> accanto a sé, e sotto mutazione non deve scrivere nel repo vero.
// Basta node: gira anche in CI. Uso: node --test cervello/test/voce-porte-che-pagano.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, copyFileSync, readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FRASI3, COPIONE_F, cartella, scrivi, attrezziFinti, righe } from "./copioni-voce.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = resolve(QUI, "..", "..");
const VOCE = join(RADICE, "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/voce.mjs");
const GENERA = join(RADICE, "creativi/studio-social/genera-voce.mjs");

function voce(args, copione, { opzioni, modello = "elevenlabs/eleven-v3" } = {}) {
  const dir = cartella("voce-porta-");
  const finti = attrezziFinti(dir);
  const out = join(dir, "voce.mp3");
  const conCopione = copione === undefined ? [] : ["--copione", scrivi(dir, "copione.json", copione)];
  const env = { ...finti.env };
  if (opzioni !== undefined) env.OPZIONI = opzioni; else delete env.OPZIONI;
  const r = spawnSync(process.execPath, ["--import", finti.importa, VOCE, ...conCopione, modello, "EXAVITQu4vr4xnSDxMaL", out, ...args], { encoding: "utf8", env, cwd: dir });
  const esito = { r, out: existsSync(out), fetch: righe(finti.segni.fetch), corpi: righe(finti.segni.corpi).map((c) => JSON.parse(c)) };
  rmSync(dir, { recursive: true, force: true });
  return esito;
}
const TESTO3 = "[serious] Il sei gennaio... queste luci si spengono. Arriva il mese vuoto.";
const TESTO_F = "Hai un negozio a Piacenza? il sei gennaio queste luci si spengono.";

test("voce.mjs senza --copione non parte e non chiama la voce", () => {
  const e = voce([TESTO3]);
  assert.equal(e.r.status, 2, e.r.stdout + e.r.stderr);
  assert.match(e.r.stderr, /Senza il copione non parto/);
  assert.deepEqual(e.fetch, []);
});

test("voce.mjs col copione 3 del 5/12 (rosso): esce 1 prima della chiamata a pagamento", () => {
  const e = voce([TESTO3], FRASI3);
  assert.equal(e.r.status, 1, e.r.stdout + e.r.stderr);
  assert.match(e.r.stdout, /ROSSO/);
  assert.deepEqual(e.fetch, [], "un copione rosso non deve arrivare a fetch");
  assert.equal(e.out, false);
});

test("voce.mjs con un copione verde ma un testo che non viene da lì: esce 2 senza chiamare", () => {
  const e = voce([TESTO3], COPIONE_F);
  assert.equal(e.r.status, 2, e.r.stdout + e.r.stderr);
  assert.deepEqual(e.fetch, []);
});

test("voce.mjs con un copione verde e il suo testo: chiama la voce una volta (finta) e la scrive", () => {
  const e = voce([TESTO_F], COPIONE_F);
  assert.equal(e.r.status, 0, e.r.stdout + e.r.stderr);
  assert.equal(e.fetch.length, 1, "il freno non deve fermare un copione verde");
  assert.equal(e.out, true);
});

test("voce.mjs col copione detto due volte: esce 2 senza chiamare (collaudo W3)", () => {
  const tutto = COPIONE_F.frasi.join(" ");
  for (const testo of [`${tutto} ${tutto}`, Array(12).fill("Hai un negozio a Piacenza?").join(" ")]) {
    const e = voce([testo], COPIONE_F);
    assert.equal(e.r.status, 2, e.r.stdout + e.r.stderr);
    assert.deepEqual(e.fetch, [], "misurerei una volta e pagherei due");
  }
});

test("voce.mjs: solo modelli ElevenLabs, nessuna istruzione libera, nella regia solo i toni (collaudo X4)", () => {
  const altro = voce([TESTO_F], COPIONE_F, { modello: "openai/gpt-4o-mini-tts" });
  assert.equal(altro.r.status, 2, altro.r.stdout + altro.r.stderr);
  assert.match(altro.r.stderr, /non è ElevenLabs/);
  const istruita = voce([TESTO_F, "Parla lentissimo, con lunghe pause fra le frasi"], COPIONE_F);
  assert.equal(istruita.r.status, 2, istruita.r.stdout + istruita.r.stderr);
  assert.match(istruita.r.stderr, /istruzioni/);
  const lenta = voce([COPIONE_F.frasi.filter((f) => !COPIONE_F.via.includes(f)).join(" [long pause] [slowly] ")], COPIONE_F);
  assert.equal(lenta.r.status, 2, lenta.r.stdout + lenta.r.stderr);
  assert.match(lenta.r.stdout, /regia/);
  for (const e of [altro, istruita, lenta]) assert.deepEqual(e.fetch, [], "nessuna chiamata");
  const tono = voce([`[serious] ${TESTO_F}`], COPIONE_F, { modello: "elevenlabs/eleven-v4" });
  assert.equal(tono.r.status, 0, tono.r.stdout + tono.r.stderr);
  assert.equal(tono.fetch.length, 1, "un tono ammesso e un modello ElevenLabs passano");
});

test("voce.mjs con OPZIONI: solo le impostazioni dell'elenco, speed solo 1 (collaudo W4, X5)", () => {
  for (const o of ['{"elevenlabs":{"voiceSettings":{"speed":0.7}}}', '{"elevenlabs":{"voiceSettings":{"stability":0.5,"rate":2}}}',
    '{"elevenlabs":{"voiceSettings":{"stability":3}}}', '{"elevenlabs":{"voiceSettings":{}},"openai":{"speed":0.5}}', "{non è json",
    // X5: la velocità infilata accanto a voiceSettings, con un altro nome
    '{"elevenlabs":{"voiceSettings":{},"voice_settings":{"speed":0.7}}}']) {
    const e = voce([TESTO_F], COPIONE_F, { opzioni: o });
    assert.equal(e.r.status, 2, `${o}: ${e.r.stdout}${e.r.stderr}`);
    assert.deepEqual(e.fetch, [], `${o}: nessuna chiamata`);
  }
  const buona = voce([TESTO_F], COPIONE_F, { opzioni: '{"elevenlabs":{"voiceSettings":{"stability":0.5,"speed":1}}}' });
  assert.equal(buona.r.status, 0, buona.r.stdout + buona.r.stderr);
  assert.deepEqual(buona.corpi[0].providerOptions, { elevenlabs: { voiceSettings: { stability: 0.5, speed: 1 } } });
});

/** genera-voce.mjs da una copia, con `ai` finto. `fatte`: le scene che hanno già il loro mp3 (un reel generato a metà). */
function genera(reel, { fatte = [] } = {}) {
  const dir = cartella("genera-voce-porta-");
  const finti = attrezziFinti(dir);
  const studio = join(dir, "creativi", "studio-social");
  mkdirSync(studio, { recursive: true });
  mkdirSync(join(dir, "cervello"), { recursive: true });
  copyFileSync(GENERA, join(studio, "genera-voce.mjs"));
  for (const f of ["durata-copione.mjs", "ora-piacenza.mjs"]) copyFileSync(join(RADICE, "cervello", f), join(dir, "cervello", f));
  const voci = join(studio, "voci", "reel-di-prova");
  if (fatte.length) mkdirSync(voci, { recursive: true });
  for (const k of fatte) writeFileSync(join(voci, `${k}.mp3`), "già fatta");
  const cal = scrivi(dir, "calendario.json", [{ id: "reel-di-prova", formato: "reel", giorno: "2027-01-02", ...reel }]);
  const r = spawnSync(process.execPath, ["--import", finti.importa, "--import", finti.senzaAttesa, join(studio, "genera-voce.mjs"), "--calendario", cal], { encoding: "utf8", env: finti.env, cwd: dir });
  const esito = {
    r, fetch: righe(finti.segni.fetch), dette: righe(finti.segni.voce), voci: existsSync(join(studio, "voci")),
    file: existsSync(voci) ? readdirSync(voci).sort() : [],
  };
  rmSync(dir, { recursive: true, force: true });
  return esito;
}
const scene = (frasi) => ({ scene: frasi.map((voce) => ({ voce })) });
const VERDE = ["Hai un negozio a Piacenza?", "Il sei gennaio queste luci si spengono.", "Scrivici ENTRO, in privato."];

test("genera-voce.mjs con un reel rosso: esce 1, non carica chi paga e non scrive niente", () => {
  const e = genera(scene(FRASI3.frasi));
  assert.equal(e.r.status, 1, e.r.stdout + e.r.stderr);
  assert.match(e.r.stdout, /ROSSO/);
  assert.match(e.r.stderr, /Non pago nessuna voce/);
  assert.deepEqual(e.fetch, []);
  assert.deepEqual(e.dette, [], "nessuna frase chiesta a ElevenLabs");
  assert.equal(e.voci, false, "nessuna cartella voci/ creata");
});

test("genera-voce.mjs con un reel verde arriva a pagare (ai finto): una frase per scena, e durate.json (W5)", () => {
  const e = genera(scene(VERDE));
  assert.equal(e.r.status, 0, e.r.stdout + e.r.stderr);
  assert.deepEqual(e.dette, VERDE, "il freno non deve fermare un reel verde, e ogni scena si paga una volta");
  assert.deepEqual(e.file, ["0.mp3", "1.mp3", "2.mp3", "durate.json"]);
});

test("genera-voce.mjs con un reel rosso generato a metà: si ferma lo stesso, non paga le scene mancanti (W5)", () => {
  const e = genera(scene(FRASI3.frasi), { fatte: [0] });
  assert.equal(e.r.status, 1, e.r.stdout + e.r.stderr);
  assert.match(e.r.stdout, /ROSSO/);
  assert.deepEqual(e.dette, [], "una scena già fatta non apre la porta alle altre tredici");
  assert.deepEqual(e.file, ["0.mp3"]);
  const verde = genera(scene(VERDE), { fatte: [0] });
  assert.equal(verde.r.status, 0, verde.r.stdout + verde.r.stderr);
  assert.deepEqual(verde.dette, VERDE.slice(1), "la scena già fatta non si ripaga");
});

test("genera-voce.mjs con una voce che ha le cifre: esce 2, non paga", () => {
  const e = genera({ scene: [{ voce: "Ore 20: la letterina, in stampatello." }] });
  assert.equal(e.r.status, 2, e.r.stdout + e.r.stderr);
  assert.match(e.r.stdout, /cifre o simboli/);
  assert.deepEqual(e.fetch, []);
});

test("genera-voce.mjs dice il freno prima di importare chi paga", () => {
  const testo = readFileSync(GENERA, "utf8");
  assert.ok(!/^import .* from 'ai';$/m.test(testo), "un import statico di 'ai' verrebbe caricato prima del freno");
});

// voce-gemini.mjs (6/12/2026): la terza porta che paga la voce, Gemini da Google o dall'AI Gateway di Vercel. Stesso freno.
const GEMINI = join(RADICE, "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/voce-gemini.mjs");
function gemini(testo, copione, { via = "vercel", stile } = {}) {
  const dir = cartella("voce-gemini-");
  const finti = attrezziFinti(dir);
  const out = join(dir, "presa.wav");
  const fileTesto = scrivi(dir, "testo.txt", testo);
  const conCopione = copione === undefined ? [] : ["--copione", scrivi(dir, "copione.json", copione)];
  const r = spawnSync(process.execPath, [GEMINI, ...conCopione, "--via", via, "Sulafat", out, fileTesto, ...(stile ? [stile] : [])], { encoding: "utf8", env: finti.env, cwd: dir });
  const esito = { r, out: existsSync(out), fetch: righe(finti.segni.fetch), corpi: righe(finti.segni.corpi).map((c) => JSON.parse(c)) };
  rmSync(dir, { recursive: true, force: true });
  return esito;
}

test("voce-gemini.mjs senza --copione non parte e non chiama la voce", () => {
  const e = gemini(TESTO_F);
  assert.equal(e.r.status, 2, e.r.stdout + e.r.stderr);
  assert.match(e.r.stderr, /Senza il copione non parto/);
  assert.deepEqual(e.fetch, []);
});

test("voce-gemini.mjs col copione 3 del 5/12 (rosso): esce 1 prima della chiamata a pagamento", () => {
  const e = gemini(TESTO3, FRASI3);
  assert.equal(e.r.status, 1, e.r.stdout + e.r.stderr);
  assert.match(e.r.stdout, /ROSSO/);
  assert.deepEqual(e.fetch, [], "un copione rosso non deve arrivare a fetch");
  assert.equal(e.out, false);
});

test("voce-gemini.mjs con uno stile fuori elenco: esce 2 senza chiamare (niente istruzioni libere)", () => {
  const e = gemini(TESTO_F, COPIONE_F, { stile: "lento" });
  assert.equal(e.r.status, 2, e.r.stdout + e.r.stderr);
  assert.deepEqual(e.fetch, []);
});

test("voce-gemini.mjs con un copione verde e il suo testo: chiama una volta (finta) e scrive un WAV", () => {
  const e = gemini(TESTO_F, COPIONE_F);
  assert.equal(e.r.status, 0, e.r.stdout + e.r.stderr);
  assert.equal(e.fetch.length, 1, "il freno non deve fermare un copione verde");
  assert.match(e.fetch[0], /ai-gateway\.vercel\.sh/);
  assert.equal(e.corpi[0].text, TESTO_F, "alla voce va il testo del copione, nient'altro");
  assert.equal(e.out, true);
});
