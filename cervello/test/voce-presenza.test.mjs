// Le prove del freno sulla presenza della voce dei reel (prove-voce/parlato.py, referto «prosodia»): la parte che gira ovunque.
//
// PERCHÉ ESISTE. Il 5/12/2026 alle 19:18 Nicola ha detto che la voce del reel «sembra anestetizzata». Il direttore della voce
// ha misurato che la rifinitura di allora (+1,5 dB a 210 Hz, −1 dB a 3,5 kHz, −2 dB sopra 8 kHz) toglieva 1,6 dB nella banda
// della presenza. Nessun numero lo diceva prima che lo sentisse Nicola. Lezione L-2026-1205-03.
// COSA CONTROLLA. Basta python3: niente numpy, niente ffmpeg, quindi gira anche nella CI.
//   · rumore rosa e una voce finta, rifiniti con la catena vecchia → rosso; con CATENA_RIFINITURA di parlato.py → verde;
//     con la catena di oggi più un taglio degli acuti (lowpass a 5 kHz) → rosso per gli acuti (collaudo V9);
//   · i bordi delle soglie, i filtri che il modello non sa leggere, le pause storte del copione (V7);
//   · parlato.py vero esce 2, non 1, quando non può lavorare: senza numpy, senza ffmpeg, senza presa o cartella, con le pause
//     negative (V8). L'1 vuol dire solo «presenza persa». La pausa negativa si ferma per la pausa, anche senza numpy (W6).
// Il resto, che ha bisogno di ffmpeg e numpy (il modello contro ffmpeg vero, parlato.py su una presa finta), sta in
// voce-presenza-vera.test.mjs, che senza quegli attrezzi si dichiara non eseguito per intero (collaudo V3).
// Nessun rumore senza seme: gli spettri sono formule. Uso: node --test cervello/test/voce-presenza.test.mjs
// Senza python3 esce con «1..0 # SKIP» (⚪, non verde).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const PROVE = resolve(QUI, "..", "..", "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce");
const PARLATO = join(PROVE, "parlato.py");
// la rifinitura del 4-5/12 che toglieva presenza, parola per parola (riassunto della sessione del reel)
const VECCHIA = "highpass=f=70,equalizer=f=210:t=q:w=0.9:g=1.5,equalizer=f=3500:t=q:w=1.4:g=-1,highshelf=f=8000:g=-2";

const gira = (cmd, args, opz = {}) => spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opz });
if (gira("python3", ["-c", "pass"]).status !== 0) {
  console.log("1..0 # SKIP python3 assente: non posso leggere parlato.py, la presenza della voce NON è stata provata");
  process.exit(0);
}
const PYTHON = gira("python3", ["-c", "import sys; print(sys.executable)"]).stdout.trim();

// Carica parlato.py come modulo (il programma vero parte solo da riga di comando) e stampa JSON.
const CARICA = `
import importlib.util, json, sys
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('parlato', sys.argv[1]); p = importlib.util.module_from_spec(spec); spec.loader.exec_module(p)
`;
function python(codice, ...args) {
  const r = gira("python3", ["-I", "-c", CARICA + codice, PARLATO, ...args]);
  assert.equal(r.status, 0, `python è uscito ${r.status}: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

const PURO = `
vecchia = sys.argv[2]
freq = [k * 44100 / 2048 for k in range(1025)]
rosa = [0.0 if f == 0 else 1 / f for f in freq]
voce = [0.0] * 1025            # armoniche di 200 Hz con ampiezza 1/k: il pendio di una voce
for k in range(1, 111):
    if 200 * k < 22050: voce[round(200 * k / (44100 / 2048))] += 1 / k ** 2
def rifinisci(P, catena):
    return [x * 10 ** (g / 10) for x, g in zip(P, p.risposta_catena_db(catena, freq))]
def solo_banda(db, lo, hi):    # un guadagno piatto solo in una banda: il bordo della soglia
    return [x * 10 ** ((db if lo <= f < hi else 0) / 10) for x, f in zip(rosa, freq)]
out = {'catena': p.CATENA_RIFINITURA}
for nome, P in (('rosa', rosa), ('voce', voce)):
    out[nome] = {'vecchia': p.presenza(P, rifinisci(P, vecchia), freq), 'nuova': p.presenza(P, rifinisci(P, p.CATENA_RIFINITURA), freq),
                 'senza_acuti': p.presenza(P, rifinisci(P, p.CATENA_RIFINITURA + ',lowpass=f=5000'), freq)}
out['meno07'] = p.presenza(rosa, solo_banda(-0.7, 2000, 4000), freq)
out['meno03'] = p.presenza(rosa, solo_banda(-0.3, 2000, 4000), freq)
out['acuti_meno15'] = p.presenza(rosa, solo_banda(-1.5, 4000, 10000), freq)
out['acuti_meno05'] = p.presenza(rosa, solo_banda(-0.5, 4000, 10000), freq)
out['muta'] = p.presenza([0.0] * 1025, [0.0] * 1025, freq)
out['volume'] = p.risposta_catena_db('loudnorm=I=-16:TP=-1.5', [1000.0, 3000.0])
errori = {}
for c in ('treble=g=-3:f=6000', 'acompressor', 'equalizer=3000'):
    try: p.risposta_catena_db(c, [1000.0]); errori[c] = None
    except ValueError as e: errori[c] = str(e)
out['errori'] = errori
out['pause'] = {n: p.pause_storte(c) for n, c in (
    ('buone', {'pausa': {'a': 0.3, 'b': 0}, 'pausa_base': 0.24}), ('negativa', {'pausa': {'a': -1}}), ('stringa', {'pausa': {'a': '0.4'}}),
    ('vero', {'pausa': {'a': True}}), ('base', {'pausa_base': -0.1}))}
print(json.dumps(out))
`;
const PURI = python(PURO, VECCHIA);

test("① catena vecchia → rosso, catena di parlato.py → verde (calcolo puro, rumore rosa e voce finta)", () => {
  for (const nome of ["rosa", "voce"]) {
    const { vecchia, nuova } = PURI[nome];
    assert.equal(vecchia.verdetto, "rosso", `${nome}: la rifinitura del 5/12 toglieva presenza e deve restare rossa (${vecchia.delta_db} dB)`);
    assert.equal(vecchia.verdetto_banda, "rosso", `${nome}: già la sola banda 2-4 kHz è rossa`);
    assert.ok(vecchia.delta_db < -0.5, `${nome}: ${vecchia.delta_db}`);
    assert.equal(nuova.verdetto, "verde", `${nome}: la catena di parlato.py (${PURI.catena}) toglie presenza: ${nuova.delta_db} dB, acuti ${nuova.acuti.delta_db}`);
    assert.ok(nuova.delta_db >= -0.5, `${nome}: ${nuova.delta_db}`);
  }
});

test("① la catena di oggi con gli acuti tagliati sopra 5 kHz è rossa per gli acuti, anche se la banda 2-4 kHz regge (V9)", () => {
  for (const nome of ["rosa", "voce"]) {
    const s = PURI[nome].senza_acuti;
    assert.equal(s.verdetto_banda, "verde", `${nome}: la banda 2-4 kHz da sola non lo vede (${s.delta_db} dB)`);
    assert.equal(s.acuti.verdetto, "rosso", `${nome}: acuti ${s.acuti.delta_db} dB`);
    assert.equal(s.verdetto, "rosso");
  }
});

test("① le soglie: −0,7 dB in 2-4 kHz è rosso, −0,3 verde; −1,5 dB in 4-10 kHz è rosso, −0,5 verde; senza energia non è verde", () => {
  assert.equal(PURI.meno07.verdetto, "rosso", JSON.stringify(PURI.meno07));
  assert.equal(PURI.meno03.verdetto, "verde", JSON.stringify(PURI.meno03));
  assert.equal(PURI.acuti_meno15.verdetto, "rosso", JSON.stringify(PURI.acuti_meno15.acuti));
  assert.equal(PURI.acuti_meno05.verdetto, "verde", JSON.stringify(PURI.acuti_meno05.acuti));
  assert.equal(PURI.muta.verdetto, "non misurata", "zero energia misurata non è un verde");
});

test("① un filtro che non so modellare non si ignora; il volume sì (non cambia il colore)", () => {
  assert.deepEqual(PURI.volume.map((x) => Math.round(x * 1000) / 1000), [0, 0]);
  for (const [c, e] of Object.entries(PURI.errori)) assert.ok(e, `«${c}» doveva dare errore, invece il modello l'ha preso per buono`);
});

test("① le pause del copione devono essere secondi da zero in su (V7)", () => {
  assert.deepEqual(PURI.pause.buone, []);
  for (const n of ["negativa", "stringa", "vero", "base"]) assert.equal(PURI.pause[n].length, 1, `${n}: ${JSON.stringify(PURI.pause[n])}`);
});

test("① parlato.py --catena stampa la catena: prova-voce.sh la prende da lì", () => {
  const r = gira("python3", ["-I", PARLATO, "--catena"]);
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), PURI.catena);
});

// parlato.py vero, quando non può lavorare. Qualunque sia l'ambiente (con o senza numpy e ffmpeg) l'uscita deve essere 2.
function parlato(args, { env, python = "python3" } = {}) {
  return gira(python, ["-I", PARLATO, ...args], env ? { env } : {});
}
test("① parlato.py esce 2 quando non può lavorare, mai 1 (V8)", () => {
  const dir = mkdtempSync(join(tmpdir(), "voce-presenza-"));
  try {
    const copione = join(dir, "copione.json");
    writeFileSync(copione, JSON.stringify({ frasi: ["Ciao a tutti.", "Scrivici ENTRO."] }));
    const neg = join(dir, "negativa.json");
    writeFileSync(neg, JSON.stringify({ frasi: ["Ciao a tutti.", "Scrivici ENTRO."], pausa: { "Ciao a tutti.": -1 } }));
    const presa = join(dir, "presa.mp3");
    writeFileSync(presa, "non è audio");
    const casi = {
      "senza numpy": gira(PYTHON, ["-I", "-S", PARLATO, presa, dir, copione]),
      "senza ffmpeg": parlato([presa, dir, copione], { python: PYTHON, env: { PATH: "" } }),
      "presa che non c'è": parlato([join(dir, "non-ce.mp3"), dir, copione]),
      "cartella che non c'è": parlato([presa, join(dir, "non-ce"), copione]),
      "copione rotto": parlato([presa, dir, join(dir, "non-ce.json")]),
      "pausa negativa": parlato([presa, dir, neg]),
      "presa che non è audio": parlato([presa, dir, copione]),
    };
    for (const [nome, r] of Object.entries(casi)) {
      assert.equal(r.status, 2, `${nome}: è uscito ${r.status}: ${r.stderr}`);
      assert.match(r.stderr, /Non ho potuto preparare la voce/, `${nome}: deve dire che il lavoro non è fatto, non che la presenza è persa`);
    }
    assert.match(casi["senza numpy"].stderr, /numpy/);
    // la pausa negativa deve fermarsi PER la pausa, non per la presa finta o per gli attrezzi che mancano: parlato.py
    // controlla i dati prima di numpy e ffmpeg, così questo caso guarda il cancello delle pause anche nella CI (W6)
    assert.match(casi["pausa negativa"].stderr, /pause che non sono secondi da zero in su: «Ciao a tutti\.» = -1/);
    const negPovera = gira(PYTHON, ["-I", "-S", PARLATO, presa, dir, neg]);
    assert.equal(negPovera.status, 2);
    assert.match(negPovera.stderr, /pause che non sono secondi/, "senza numpy il cancello delle pause c'è lo stesso");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
