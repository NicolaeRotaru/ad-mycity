// Le prove del freno sulla presenza della voce dei reel (prove-voce/parlato.py, referto «prosodia»).
//
// PERCHÉ ESISTE. Il 5/12/2026 alle 19:18 Nicola ha detto che la voce del reel «sembra anestetizzata». Il direttore della voce
// ha misurato che la rifinitura di allora (+1,5 dB a 210 Hz, −1 dB a 3,5 kHz, −2 dB sopra 8 kHz) toglieva 1,6 dB nella banda
// della presenza. Nessun numero lo diceva prima che lo sentisse Nicola. Lezione L-2026-1205-03.
// COSA CONTROLLA. Che parlato.py, con la sua CATENA_RIFINITURA, non abbassi la banda 2-4 kHz di oltre 0,5 dB, e che la catena
// vecchia venga fermata. Tre strati, dal più povero al più vero:
//   ① calcolo puro (basta python3, niente numpy né ffmpeg: gira anche in CI): rumore rosa e una voce finta, rifiniti con la
//      catena vecchia → rosso; con quella di parlato.py → verde. Più i bordi della soglia e i filtri che non so modellare.
//   ② se c'è ffmpeg: il modello della catena coincide con ffmpeg vero, sulla risposta all'impulso (così ① prova il montato).
//   ③ se ci sono ffmpeg e numpy: parlato.py vero su una presa finta, senza ElevenLabs. Catena di oggi → esce 0 e scrive
//      intera.mp3; catena vecchia → esce 1 e NON scrive intera.mp3. Più la velocità (b) e il tono (c) misurati su numeri noti.
// Nessun rumore senza seme: la voce finta è una somma di armoniche con le fasi fisse (Schroeder), uguale a ogni giro.
// La mutazione che lo dimostra (la catena vecchia rimessa in parlato.py) sta nel referto del 5/12 per cervello/mutanti.json.
// Uso: node --test cervello/test/voce-presenza.test.mjs   ·   senza python3 esce con «1..0 # SKIP» (⚪, non verde).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, copyFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = resolve(QUI, "..", "..");
const PROVE = join(RADICE, "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce");
const PARLATO = join(PROVE, "parlato.py");
// la rifinitura del 4-5/12 che toglieva presenza, parola per parola (riassunto della sessione del reel)
const VECCHIA = "highpass=f=70,equalizer=f=210:t=q:w=0.9:g=1.5,equalizer=f=3500:t=q:w=1.4:g=-1,highshelf=f=8000:g=-2";

const gira = (cmd, args, opz = {}) => spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opz });
if (gira("python3", ["-c", "pass"]).status !== 0) {
  console.log("1..0 # SKIP python3 assente: non posso leggere parlato.py, la presenza della voce NON è stata provata");
  process.exit(0);
}
const C_E_FFMPEG = gira("ffmpeg", ["-version"]).status === 0;
const C_E_NUMPY = gira("python3", ["-I", "-c", "import numpy"]).status === 0;

// Carica parlato.py come modulo (il programma vero parte solo da riga di comando) e stampa JSON.
const CARICA = `
import importlib.util, json, sys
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
def solo_banda(db):            # un guadagno piatto solo fra 2 e 4 kHz: il bordo della soglia
    return [x * 10 ** ((db if 2000 <= f < 4000 else 0) / 10) for x, f in zip(rosa, freq)]
out = {'catena': p.CATENA_RIFINITURA}
for nome, P in (('rosa', rosa), ('voce', voce)):
    out[nome] = {'vecchia': p.presenza(P, rifinisci(P, vecchia), freq), 'nuova': p.presenza(P, rifinisci(P, p.CATENA_RIFINITURA), freq)}
out['meno07'] = p.presenza(rosa, solo_banda(-0.7), freq)
out['meno03'] = p.presenza(rosa, solo_banda(-0.3), freq)
out['muta'] = p.presenza([0.0] * 1025, [0.0] * 1025, freq)
out['volume'] = p.risposta_catena_db('loudnorm=I=-16:TP=-1.5', [1000.0, 3000.0])
errori = {}
for c in ('treble=g=-3:f=6000', 'acompressor', 'equalizer=3000'):
    try: p.risposta_catena_db(c, [1000.0]); errori[c] = None
    except ValueError as e: errori[c] = str(e)
out['errori'] = errori
print(json.dumps(out))
`;

test("① catena vecchia → rosso, catena di parlato.py → verde (calcolo puro, rumore rosa e voce finta)", () => {
  const r = python(PURO, VECCHIA);
  for (const nome of ["rosa", "voce"]) {
    const { vecchia, nuova } = r[nome];
    assert.equal(vecchia.verdetto, "rosso", `${nome}: la rifinitura del 5/12 toglieva presenza e deve restare rossa (${vecchia.delta_db} dB)`);
    assert.ok(vecchia.delta_db < -0.5, `${nome}: ${vecchia.delta_db}`);
    assert.equal(nuova.verdetto, "verde", `${nome}: la catena di parlato.py (${r.catena}) toglie presenza: ${nuova.delta_db} dB`);
    assert.ok(nuova.delta_db >= -0.5, `${nome}: ${nuova.delta_db}`);
  }
});

test("① la soglia è 0,5 dB: −0,7 dB nella sola banda è rosso, −0,3 è verde; senza energia non è verde", () => {
  const r = python(PURO, VECCHIA);
  assert.equal(r.meno07.verdetto, "rosso", JSON.stringify(r.meno07));
  assert.equal(r.meno03.verdetto, "verde", JSON.stringify(r.meno03));
  assert.equal(r.muta.verdetto, "non misurata", "zero energia misurata non è un verde");
});

test("① un filtro che non so modellare non si ignora; il volume sì (non cambia il colore)", () => {
  const r = python(PURO, VECCHIA);
  assert.deepEqual(r.volume.map((x) => Math.round(x * 1000) / 1000), [0, 0]);
  for (const [c, e] of Object.entries(r.errori)) assert.ok(e, `«${c}» doveva dare errore, invece il modello l'ha preso per buono`);
});

// La risposta all'impulso di ffmpeg vero, letta con una trasformata a mano (niente numpy), contro il modello di parlato.py.
const IMPULSO = `
import subprocess, struct, math, cmath
N = 8192
imp = struct.pack('<%dd' % N, *([1.0] + [0.0] * (N - 1)))
fr = [70, 100, 210, 500, 1000, 2000, 2500, 3000, 3500, 4000, 5000, 8000, 10000, 14000]
out = {}
for cat in (p.CATENA_RIFINITURA, sys.argv[2]):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-f', 'f64le', '-ar', '44100', '-ac', '1', '-i', '-', '-af', cat, '-f', 'f64le', '-'], input=imp, capture_output=True, check=True).stdout
    h = struct.unpack('<%dd' % (len(raw) // 8), raw)
    vere = [20 * math.log10(abs(sum(x * cmath.exp(-2j * math.pi * f / 44100 * n) for n, x in enumerate(h)))) for f in fr]
    out[cat] = max(abs(a - b) for a, b in zip(vere, p.risposta_catena_db(cat, fr)))
print(json.dumps(out))
`;

test("② il modello della catena coincide con ffmpeg vero (risposta all'impulso, 70 Hz-14 kHz)", { skip: C_E_FFMPEG ? false : "ffmpeg assente: il modello della catena NON è stato confrontato col montato" }, () => {
  const r = python(IMPULSO, VECCHIA);
  for (const [cat, scarto] of Object.entries(r)) assert.ok(scarto < 0.05, `«${cat}»: il modello sbaglia di ${scarto} dB rispetto a ffmpeg`);
});

// La presa finta: quattro frasi di armoniche (fasi fisse), separate da 0,5 s di silenzio. Le prime due a 200 Hz, le altre a
// 186,05 Hz: tono.py misura l'altezza a passi interi di campione (16000/80 e 16000/86), così il calo atteso è esatto,
// 12·log2(86/80) = 1,25 semitoni. La più veloce dice 6,0 sillabe al secondo, la più lenta 5,0.
const F2 = 16000 / 86;
const FRASI = [
  ["il sei gennaio queste luci si spengono.", 12, 5.0, 200],
  ["Però tu la serranda la alzi lo stesso.", 13, 5.5, 200],
  ["La tua vetrina può restare accesa.", 12, 6.0, F2],
  ["Paghi il dieci per cento solo su quello che vendi con noi.", 18, 5.2, F2],
];
const PRESA = `
import json, math, sys, wave
import numpy as np
SR = 44100
frasi = json.loads(sys.argv[2])
pezzi = [np.zeros(int(0.3 * SR))]
for testo, sill, vel, f0 in frasi:
    n = int(sill / vel * SR); t = np.arange(n) / SR; K = int(15000 // f0)
    y = sum(np.cos(2 * np.pi * f0 * k * t + np.pi * k * (k - 1) / K) / k for k in range(1, K + 1))
    rampa = np.minimum(1, np.minimum(np.arange(n), n - 1 - np.arange(n)) / (0.015 * SR))
    pezzi += [y * rampa, np.zeros(int(0.5 * SR))]
x = np.concatenate(pezzi); x *= 0.5 / np.abs(x).max()
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
print(json.dumps({'sillabe': [p.sillabe(f[0]) for f in frasi]}))
`;

function banco() {
  const dir = mkdtempSync(join(tmpdir(), "voce-presenza-"));
  const wav = join(dir, "presa.wav");
  const r = python(PRESA, JSON.stringify(FRASI), wav);
  assert.deepEqual(r.sillabe, FRASI.map((f) => f[1]), "le sillabe della presa finta devono essere quelle che parlato.py conta");
  writeFileSync(join(dir, "copione.json"), JSON.stringify({ origine: "presa finta della prova", frasi: FRASI.map((f) => f[0]), via: [], pausa_base: 0.3 }));
  return { dir, wav, copione: join(dir, "copione.json") };
}
const lancia = (script, b, out, copione = b.copione) => gira("python3", ["-I", script, b.wav, out, copione]);
const SENZA_SUONO = !C_E_FFMPEG ? "ffmpeg assente" : !C_E_NUMPY ? "numpy assente" : false;
const SALTO_SUONO = SENZA_SUONO && `${SENZA_SUONO}: parlato.py vero NON è stato lanciato, il freno è provato solo sul calcolo puro`;

test("③ parlato.py vero, catena di oggi: esce 0, scrive intera.mp3 e il referto «prosodia» verde", { skip: SALTO_SUONO }, () => {
  const b = banco();
  try {
    const out = join(b.dir, "oggi");
    mkdirSync(out, { recursive: true });
    const r = lancia(PARLATO, b, out);
    assert.equal(r.status, 0, `parlato.py è uscito ${r.status}: ${r.stderr}`);
    assert.ok(existsSync(join(out, "intera.mp3")) && existsSync(join(out, "battute.json")), readdirSync(out).join(", "));
    const pr = JSON.parse(readFileSync(join(out, "battute.json"), "utf8")).prosodia;
    assert.equal(pr.presenza.verdetto, "verde", JSON.stringify(pr.presenza));
    assert.ok(pr.presenza.delta_db > 0, `la catena di oggi dà squillo, invece: ${pr.presenza.delta_db} dB`);
    // (b) e (c): solo avvisi, ma i numeri devono essere giusti su una presa di cui li conosciamo
    assert.equal(pr.velocita.frasi_lunghe, 4);
    assert.ok(Math.abs(pr.velocita.rapporto - 6.0 / 5.0) < 0.05, `rapporto di velocità ${pr.velocita.rapporto}, atteso 1,2`);
    assert.ok(Math.abs(pr.tono.calo_st - 12 * Math.log2(86 / 80)) < 0.1, `calo del tono ${pr.tono.calo_st} st, atteso 1,25`);
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("③ parlato.py con la catena vecchia: esce 1, lo dice, e non scrive intera.mp3", { skip: SALTO_SUONO }, () => {
  const b = banco();
  try {
    const copia = join(b.dir, "copia");
    mkdirSync(copia, { recursive: true });
    const testo = readFileSync(PARLATO, "utf8");
    const riga = /^CATENA_RIFINITURA = '[^']*'$/gm;
    assert.equal((testo.match(riga) || []).length, 1, "parlato.py deve dire la catena una volta sola, in CATENA_RIFINITURA");
    writeFileSync(join(copia, "parlato.py"), testo.replace(riga, `CATENA_RIFINITURA = '${VECCHIA}'`));
    copyFileSync(join(PROVE, "tono.py"), join(copia, "tono.py"));
    const out = join(b.dir, "vecchia");
    mkdirSync(out, { recursive: true });
    const r = lancia(join(copia, "parlato.py"), b, out);
    assert.equal(r.status, 1, `con la rifinitura che toglie presenza doveva uscire 1, è uscito ${r.status}: ${r.stderr}`);
    assert.match(r.stderr, /ROSSO: la rifinitura toglie .* dB di presenza/);
    assert.ok(!existsSync(join(out, "intera.mp3")), "una voce senza presenza non deve arrivare al montaggio come intera.mp3");
    const pr = JSON.parse(readFileSync(join(out, "battute-presenza-persa.json"), "utf8")).prosodia;
    assert.equal(pr.presenza.verdetto, "rosso");
    assert.ok(pr.presenza.delta_db < -0.5, String(pr.presenza.delta_db));
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});

test("③ un copione con più frasi delle pause della presa: esce 2, non 0", { skip: SALTO_SUONO }, () => {
  const b = banco();
  try {
    const copione = join(b.dir, "copione-lungo.json");
    writeFileSync(copione, JSON.stringify({ frasi: [...FRASI.map((f) => f[0]), "Scrivici una parola sola.", "Ti rispondiamo noi.", "In privato."] }));
    const out = join(b.dir, "lungo");
    mkdirSync(out, { recursive: true });
    const r = lancia(PARLATO, b, out, copione);
    assert.equal(r.status, 2, `${r.status}: ${r.stderr}`);
    assert.match(r.stderr, /pezzi di voce e il copione ha 7 frasi/);
  } finally {
    rmSync(b.dir, { recursive: true, force: true });
  }
});
