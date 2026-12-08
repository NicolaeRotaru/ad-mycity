// Le prove del freno sulla durata dentro prove-voce/prova-voce.sh, il programma che chiede il credito e paga le prove di voce.
//
// PERCHÉ ESISTE. Il 4/12/2026 la presa intera durava 34,1 s, il 5/12 il copione 3 sforava i 30 s: la durata si è vista dopo
// aver preparato la spesa (lezione L-2026-1205-09). Il collaudo del 5/12 sera ha trovato due regole del programma senza
// prova (V2): togliere il controllo del testo, o contare l'uscita 2 come verde, lasciava tutto verde. E una seconda copia
// della catena della rifinitura (V10), e un apostrofo che rompeva lo script (V12).
// COSA CONTROLLA. Lanciando il programma VERO, con curl, fetch e ffmpeg finti che segnano se qualcuno li chiama:
//   · un copione rosso, uno verde senza le frasi della prova, uno con le cifre: si fermano PRIMA di curl;
//   · un copione verde arriva al credito; col credito finto a 9,99 $ chiama la voce tre volte (fetch finto, nessuna rete) e
//     rifinisce con la catena di parlato.py, la stessa, più il volume;
//   · un testo con l'apostrofo, dritto o curvo, non rompe niente (V12, W8).
// Se mancano bash o python3 la prova esce «1..0 # SKIP» (⚪, non verde). Nessuna voce vera, nessuna spesa.
// Uso: node --test cervello/test/prova-voce-freno.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FRASI3, COPIONE_F, cartella, scrivi, attrezziFinti, righe } from "./copioni-voce.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const PROVE = resolve(QUI, "..", "..", "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce");
const PROVA_VOCE = join(PROVE, "prova-voce.sh");
const mancano = ["bash", "python3"].filter((c) => spawnSync(c, ["-c", c === "bash" ? "true" : "pass"]).status !== 0);
if (mancano.length) {
  console.log(`1..0 # SKIP manca ${mancano.join(" e ")}: prova-voce.sh NON è stato lanciato, il freno sulla spesa NON è provato qui`);
  process.exit(0);
}

/** Lancia prova-voce.sh vero in una cartella temporanea, con gli attrezzi finti. */
function spesa(copione, { argomenti, saldo = "0.00", env = {} } = {}) {
  const dir = cartella("prova-voce-freno-");
  const finti = attrezziFinti(dir, { saldo });
  const out = join(dir, "uscita");
  const args = argomenti || [out, scrivi(dir, "copione.json", copione)];
  const r = spawnSync("bash", [PROVA_VOCE, ...args], { encoding: "utf8", env: { ...finti.env, ...env }, cwd: dir });
  return { r, dir, out, finti, curl: existsSync(finti.segni.curl), fetch: righe(finti.segni.fetch) };
}
// il copione verde è fatto del testo stesso della prova, così regge anche se un giorno quel testo cambia
const testoProva = () => readFileSync(join(PROVE, "testo-prova.txt"), "utf8").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
const conPulizia = (fn) => () => { const x = fn(); try { x.verifica(); } finally { rmSync(x.dir, { recursive: true, force: true }); } };

test("il copione 3 del 5/12: esce 1 e NON chiede nemmeno il credito", conPulizia(() => {
  const s = spesa(FRASI3);
  return { dir: s.dir, verifica() {
    assert.equal(s.r.status, 1, s.r.stdout + s.r.stderr);
    assert.match(s.r.stdout, /ROSSO/);
    assert.equal(s.curl, false, "il credito si guarda solo DOPO la durata: un copione rosso non deve arrivare a curl");
    assert.equal(existsSync(s.out), false, "non genera niente, nemmeno la cartella");
  } };
}));

test("un copione verde che non ha le frasi della prova: esce 2 senza curl (collaudo V2, il testo pagato viene dal copione)", conPulizia(() => {
  const s = spesa(COPIONE_F);
  return { dir: s.dir, verifica() {
    assert.equal(s.r.status, 2, s.r.stdout + s.r.stderr);
    assert.match(s.r.stdout, /non viene da questo copione/);
    assert.equal(s.curl, false, "misurare un copione e pagarne un altro è il buco che il controllo del testo chiude");
  } };
}));

test("un copione con le cifre: esce 2 senza curl (collaudo V2, non misurato non è verde)", conPulizia(() => {
  const s = spesa({ frasi: ["Il 6 gennaio le luci si spengono."] });
  return { dir: s.dir, verifica() {
    assert.equal(s.r.status, 2, s.r.stdout + s.r.stderr);
    assert.equal(s.curl, false, "un'uscita 2 della stima ferma come un rosso");
  } };
}));

test("senza copione esce 2: senza copione non si spende", conPulizia(() => {
  const s = spesa(null, { argomenti: ["uscita", "v4"] });
  return { dir: s.dir, verifica() {
    assert.equal(s.r.status, 2, s.r.stdout + s.r.stderr);
    assert.equal(s.curl, false);
  } };
}));

test("un copione che sta nei 30 s passa la durata e si ferma al credito finto a zero", conPulizia(() => {
  const s = spesa({ frasi: [testoProva()] });
  return { dir: s.dir, verifica() {
    assert.equal(s.curl, true, `la durata ha fermato un copione verde: ${s.r.stdout}${s.r.stderr}`);
    assert.equal(s.r.status, 1, "il credito finto è zero: deve fermarsi lì");
    assert.match(s.r.stdout, /Credito dell'AI Gateway/);
    assert.deepEqual(s.fetch, [], "nessuna voce chiamata");
  } };
}));

test("col credito finto a 9,99 $: tre voci (fetch finto) e la rifinitura con la catena di parlato.py, una fonte sola (V10)", conPulizia(() => {
  const s = spesa({ frasi: [testoProva()] }, { saldo: "9.99" });
  return { dir: s.dir, verifica() {
    assert.equal(s.r.status, 0, s.r.stdout + s.r.stderr);
    assert.equal(s.fetch.length, 3, "P1, P2 e P3: tre chiamate alla voce, tutte finte");
    assert.deepEqual(readdirSync(s.out).sort(), ["P1-A-creativa.mp3", "P2-A-naturale.mp3", "P3-B-naturale.mp3"]);
    const catena = spawnSync("python3", ["-I", join(PROVE, "parlato.py"), "--catena"], { encoding: "utf8" }).stdout.trim();
    assert.match(catena, /^highpass=/, "parlato.py --catena deve stampare la catena");
    const filtri = righe(s.finti.segni.ffmpeg).filter((_, i, a) => a[i - 1] === "-af");
    assert.equal(filtri.length, 3, righe(s.finti.segni.ffmpeg).join(" "));
    for (const f of filtri) assert.equal(f, `${catena},loudnorm=I=-16:TP=-1.5`, "le versioni «-rifinita» devono suonare come il video");
  } };
}));

for (const [nome, testo] of [["dritto (V12)", "[warmly] C'è tempo fino al sei. L'ordine arriva in bici."], ["curvo, copiato da un documento (W8)", "[warmly] C’è tempo fino al sei. L’ordine arriva in bici."]]) {
  test(`un apostrofo ${nome} nel testo della prova non rompe niente e non ferma un copione buono`, conPulizia(() => {
    const dir0 = cartella("prova-voce-testo-");
    const file = scrivi(dir0, "testo.txt", testo);
    const s = spesa({ frasi: ["C'è tempo fino al sei.", "L'ordine arriva in bici."] }, { env: { TESTO_PROVA: file } });
    rmSync(dir0, { recursive: true, force: true });
    return { dir: s.dir, verifica() {
      assert.equal(s.curl, true, `${s.r.stdout}${s.r.stderr}`);
      assert.match(s.r.stdout, /Credito dell'AI Gateway/);
    } };
  }));
}
