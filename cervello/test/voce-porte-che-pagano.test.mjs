// Le prove del freno sulla durata dentro le porte che pagano la voce: prove-voce/voce.mjs e creativi/studio-social/genera-voce.mjs.
//
// PERCHÉ ESISTE. La presa F del 4/12/2026, 34,1 s, è stata fatta con voce.mjs diretto, senza nessun controllo, e tagliata dopo
// a voce già pagata. Il primo freno stava solo su prova-voce.sh: la porta vera restava aperta (collaudo del 5/12 sera, V4).
// Anche genera-voce.mjs paga ElevenLabs, una frase per scena.
// COSA CONTROLLA. Lanciando i programmi veri con un fetch finto (caricato con --import, segna ogni chiamata; nessuna rete):
//   · voce.mjs senza --copione non parte (2); con un copione rosso esce 1; con un testo che non viene dal copione esce 2;
//     in tutti e tre i casi fetch non viene chiamato. Con un copione verde lo chiama una volta e scrive la voce.
//   · genera-voce.mjs con un reel rosso esce 1 prima di caricare chi paga, e con le cifre esce 2. Gira da una COPIA in una
//     cartella temporanea: scrive voci/<id> accanto a sé, e sotto mutazione non deve scrivere nel repo vero.
// Basta node: gira anche in CI. Uso: node --test cervello/test/voce-porte-che-pagano.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, copyFileSync, readFileSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FRASI3, COPIONE_F, cartella, scrivi, attrezziFinti, righe } from "./copioni-voce.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = resolve(QUI, "..", "..");
const VOCE = join(RADICE, "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/voce.mjs");
const GENERA = join(RADICE, "creativi/studio-social/genera-voce.mjs");

function voce(args, copione) {
  const dir = cartella("voce-porta-");
  const finti = attrezziFinti(dir);
  const out = join(dir, "voce.mp3");
  const conCopione = copione === undefined ? [] : ["--copione", scrivi(dir, "copione.json", copione)];
  const r = spawnSync(process.execPath, ["--import", finti.importa, VOCE, ...conCopione, "elevenlabs/eleven-v3", "EXAVITQu4vr4xnSDxMaL", out, ...args], { encoding: "utf8", env: finti.env, cwd: dir });
  const esito = { r, out: existsSync(out), fetch: righe(finti.segni.fetch) };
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

function genera(reel) {
  const dir = cartella("genera-voce-porta-");
  const finti = attrezziFinti(dir);
  mkdirSync(join(dir, "creativi", "studio-social"), { recursive: true });
  mkdirSync(join(dir, "cervello"), { recursive: true });
  copyFileSync(GENERA, join(dir, "creativi", "studio-social", "genera-voce.mjs"));
  for (const f of ["durata-copione.mjs", "ora-piacenza.mjs"]) copyFileSync(join(RADICE, "cervello", f), join(dir, "cervello", f));
  const cal = scrivi(dir, "calendario.json", [{ id: "reel-di-prova", formato: "reel", giorno: "2027-01-02", ...reel }]);
  const r = spawnSync(process.execPath, ["--import", finti.importa, join(dir, "creativi", "studio-social", "genera-voce.mjs"), "--calendario", cal], { encoding: "utf8", env: finti.env, cwd: dir });
  const esito = { r, fetch: righe(finti.segni.fetch), voci: existsSync(join(dir, "creativi", "studio-social", "voci")) };
  rmSync(dir, { recursive: true, force: true });
  return esito;
}

test("genera-voce.mjs con un reel da 33,9 s: esce 1, non carica chi paga e non scrive niente", () => {
  const e = genera({ scene: FRASI3.frasi.map((voce) => ({ voce })) });
  assert.equal(e.r.status, 1, e.r.stdout + e.r.stderr);
  assert.match(e.r.stdout, /ROSSO/);
  assert.match(e.r.stderr, /Non pago nessuna voce/);
  assert.deepEqual(e.fetch, []);
  assert.equal(e.voci, false, "nessuna cartella voci/ creata");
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
