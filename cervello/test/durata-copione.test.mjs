// Le prove del freno sulla durata del copione (cervello/durata-copione.mjs, chiamato da prove-voce/prova-voce.sh).
//
// PERCHÉ ESISTE. Lo standard vuole un reel di 30 secondi al massimo. Il 4/12/2026 la presa intera durava 34,1 s; il 5/12 il
// copione 3 (14 frasi, 83 parole, pause per 3,55 s) era stimato 32,6 s con una voce finta e 31,3 col piano B. In tutti e due i
// casi la durata si è vista dopo aver preparato la spesa. Lezione L-2026-1205-09.
// COSA CONTROLLA. Che la stima (sillabe ÷ 5,42 + pause + 0,9 s) dia i numeri giusti sui copioni veri di quei giorni, che oltre
// 29,5 s il comando esca 1, e soprattutto che prova-voce.sh, il programma che spende, si fermi PRIMA di chiedere il credito.
// Le risposte attese non vengono dalla funzione sotto esame: le sillabe sono quelle contate da sillabe() di parlato.py
// (un'altra implementazione, in Python), i secondi del montato vengono da creativi/studio-social/voci/.../battute.json.
// I copioni sono copiati qui com'erano il 5/12 sera: quelli veri cambiano, la prova no.
// La mutazione che lo dimostra (prova-voce.sh senza la stima) sta nel referto del 5/12 per cervello/mutanti.json.
// Uso: node --test cervello/test/durata-copione.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync, rmSync, readFileSync, mkdirSync, chmodSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { contaSillabe, stimaDurata, testoDalCopione, valutaDeroga, codice } from "../durata-copione.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = resolve(QUI, "..", "..");
const COMANDO = join(RADICE, "cervello", "durata-copione.mjs");
const PROVA_VOCE = join(RADICE, "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/prova-voce.sh");

// Il copione 3 com'era il 5/12/2026 sera (copione-frasi3.json): 14 frasi, 83 parole, pause per 3,55 s.
const FRASI3 = {
  frasi: [
    "Il sei gennaio... queste luci si spengono.", "Arriva il mese vuoto.", "Ma tu la serranda la alzi lo stesso!",
    "Con MyCity ti ordinano anche a negozio chiuso.", "Mandi le foto: la pagina la scriviamo noi.", "Le consegne le facciamo noi, in bici.",
    "Entrare è gratis.", "Se non vendi, non paghi.", "Se vendi su MyCity, il dieci per cento.", "Anche dei clienti di sempre.",
    "E restano tuoi: vedi chi ti compra.", "La tua vetrina resta accesa.", "Scrivici una parola sola: ENTRO.", "Ti rispondiamo noi.",
  ],
  via: [],
  pausa: {
    "Il sei gennaio... queste luci si spengono.": 0.4, "Arriva il mese vuoto.": 0.35, "Ma tu la serranda la alzi lo stesso!": 0.25,
    "Con MyCity ti ordinano anche a negozio chiuso.": 0.25, "Mandi le foto: la pagina la scriviamo noi.": 0.2,
    "Le consegne le facciamo noi, in bici.": 0.3, "Entrare è gratis.": 0.15, "Se non vendi, non paghi.": 0.3,
    "Se vendi su MyCity, il dieci per cento.": 0.15, "Anche dei clienti di sempre.": 0.2, "E restano tuoi: vedi chi ti compra.": 0.45,
    "La tua vetrina resta accesa.": 0.35, "Scrivici una parola sola: ENTRO.": 0.2,
  },
  pausa_base: 0.3,
};
// Il copione della voce F (copione-F.json), da cui è nato il reel approvato da Nicola il 5/12 alle 07:41: montato 29,14 s.
const COPIONE_F = {
  frasi: ["Hai un negozio a Piacenza?", "Allora lo sai...", "il sei gennaio queste luci si spengono.", "E a gennaio la gente esce meno.",
    "Però tu la serranda la alzi lo stesso.", "Ecco:", "con MyCity i tuoi clienti possono ordinarti qualcosa anche quando sei chiuso.",
    "Entrare non ti costa niente.", "Paghi il dieci per cento solo su quello che vendi con noi.", "La pagina te la prepariamo noi,",
    "e le consegne le facciamo noi.", "E i clienti...", "restano tuoi.", "La tua vetrina può restare accesa.", "Scrivici ENTRO,", "in privato."],
  via: ["Allora lo sai...", "E a gennaio la gente esce meno.", "Ecco:"],
  pausa: { "Hai un negozio a Piacenza?": 0.36, "E i clienti...": 0.38, "La pagina te la prepariamo noi,": 0.17, "Scrivici ENTRO,": 0.17 },
};
// Sillabe delle 13 frasi dette della voce F, contate da sillabe() di parlato.py: 136 in 25,09 s di parlato = 5,42 al secondo.
const SILLABE_F_PYTHON = [9, 12, 13, 25, 9, 18, 11, 10, 4, 4, 12, 5, 4];
const MONTATO_F = 29.14; // durata di creativi/studio-social/voci/mc-2026-12-07-campagna-parlato/battute.json

const conVia = (cop, via) => ({ ...cop, via });
const lancia = (args, opz = {}) => spawnSync(process.execPath, [COMANDO, ...args], { encoding: "utf8", ...opz });
function cartella() {
  return mkdtempSync(join(tmpdir(), "durata-copione-"));
}
function scrivi(dir, nome, oggetto) {
  const p = join(dir, nome);
  writeFileSync(p, JSON.stringify(oggetto));
  return p;
}

test("le sillabe sono quelle di parlato.py (la velocità 5,42 è misurata con quel conto)", () => {
  const dette = COPIONE_F.frasi.filter((f) => !COPIONE_F.via.includes(f));
  assert.deepEqual(dette.map(contaSillabe), SILLABE_F_PYTHON);
  assert.equal(contaSillabe("MyCity"), 3, "MyCity si dice «mai-si-ti»");
  assert.equal(contaSillabe("[serious] Arriva il mese vuoto."), contaSillabe("Arriva il mese vuoto."), "la regia fra parentesi non si dice");
});

test("il caso vero del 5/12: il copione 3 è rosso (31,76 s), e anche il piano B (30,50 s)", () => {
  const r = stimaDurata(FRASI3);
  assert.equal(r.sillabe, 148);
  assert.equal(r.pause_s, 3.55);
  assert.ok(Math.abs(r.stima_s - (148 / 5.42 + 3.55 + 0.9)) < 0.01, String(r.stima_s));
  assert.equal(r.verdetto, "rosso");
  const b = stimaDurata(conVia(FRASI3, ["Entrare è gratis."]));
  assert.ok(Math.abs(b.stima_s - ((148 - 6) / 5.42 + 3.4 + 0.9)) < 0.01, String(b.stima_s));
  assert.equal(b.verdetto, "rosso", "il piano B del 5/12 sta ancora sopra 29,5 s");
});

test("il caso vero del 4/12: la presa intera della voce F (34,1 s veri) sarebbe stata rossa", () => {
  const r = stimaDurata(conVia(COPIONE_F, []));
  assert.equal(r.verdetto, "rosso");
  assert.ok(r.stima_s > 33, String(r.stima_s));
});

test("nessun falso rosso sul reel vero: il copione F sta sotto il tetto e la stima non è sotto il montato", () => {
  const r = stimaDurata(COPIONE_F);
  assert.equal(r.verdetto, "verde", `stima ${r.stima_s} s`);
  assert.ok(r.stima_s >= MONTATO_F, `la stima (${r.stima_s} s) non deve stare sotto il montato vero (${MONTATO_F} s): sarebbe un verde regalato`);
  assert.ok(r.stima_s - MONTATO_F < 0.5, `la stima (${r.stima_s} s) sbaglia di troppo sul montato vero`);
});

test("la deroga vale solo con la frase di Nicola, la data e l'ora, ed entro «fino_a» se c'è", () => {
  const firmata = { frase: "Va bene anche 32 secondi, è il reel di lancio.", data: "2026-12-06 09:15" };
  assert.equal(stimaDurata({ ...FRASI3, deroga_durata: firmata }).verdetto, "deroga");
  assert.equal(stimaDurata({ ...FRASI3, deroga_durata: { frase: firmata.frase } }).verdetto, "rosso", "senza data e ora non vale");
  assert.equal(stimaDurata({ ...FRASI3, deroga_durata: { frase: "", data: firmata.data } }).verdetto, "rosso", "senza la frase non vale");
  assert.equal(stimaDurata({ ...FRASI3, deroga_durata: { ...firmata, fino_a: 31 } }).verdetto, "rosso", "31,76 s supera i 31 concessi");
  assert.equal(valutaDeroga({ ...firmata, fino_a: 32 }, 31.76).valida, true);
});

test("il comando: rosso esce 1 con stima, tetto e cosa fare; la deroga si stampa sempre", () => {
  const dir = cartella();
  try {
    const r = lancia([scrivi(dir, "c3.json", FRASI3)]);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /31,76 s/);
    assert.match(r.stdout, /tetto 29,5 s/);
    assert.match(r.stdout, /«via»/);
    const d = lancia([scrivi(dir, "c3d.json", { ...FRASI3, deroga_durata: { frase: "Va bene così.", data: "2026-12-06 09:15" } })]);
    assert.equal(d.status, 0, d.stdout);
    assert.match(d.stdout, /DEROGA FIRMATA \(2026-12-06 09:15\): «Va bene così\.»/);
    const v = lancia([scrivi(dir, "fd.json", { ...COPIONE_F, deroga_durata: { frase: "Va bene così.", data: "2026-12-06 09:15" } })]);
    assert.equal(v.status, 0);
    assert.match(v.stdout, /DEROGA FIRMATA/, "anche sotto il tetto la deroga si vede");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("quello che non so misurare esce 2, non 0: file che non c'è, cifre, nessuna frase detta, testo di un altro copione", () => {
  const dir = cartella();
  try {
    const manca = lancia([join(dir, "non-ce.json")]);
    assert.equal(manca.status, 2);
    assert.match(manca.stdout, /Non ho potuto stimare la durata/, "deve saperlo dire, non andare in crash");
    const cifre = lancia([scrivi(dir, "cifre.json", { frasi: ["Paghi il 10% su quello che vendi."] })]);
    assert.equal(cifre.status, 2);
    assert.match(cifre.stdout, /cifre o simboli/);
    const vuoto = lancia([scrivi(dir, "vuoto.json", { frasi: ["Ciao."], via: ["Ciao."] })]);
    assert.equal(vuoto.status, 2);
    const altro = lancia([scrivi(dir, "f.json", COPIONE_F), "--testo", "[serious] Arriva il mese vuoto."]);
    assert.equal(altro.status, 2, "copione verde ma testo di un altro copione: non ho misurato quello che pago");
    const rossoAltro = lancia([scrivi(dir, "c3.json", FRASI3), "--testo", "Una frase che non c'è."]);
    assert.equal(rossoAltro.status, 1, "un copione rosso resta rosso");
    assert.match(rossoAltro.stdout, /non viene da questo copione/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.equal(codice({ misurabile: true, verdetto: "non-misurato" }), 2);
});

test("il testo pagato deve essere fatto di frasi del copione, anche solo alcune e con la regia", () => {
  assert.equal(testoDalCopione("[serious] Il sei gennaio... queste luci si spengono. Arriva il mese vuoto.\n[cheerfully] Ti rispondiamo noi.", FRASI3).ok, true);
  assert.equal(testoDalCopione("Ti risponde Nicola.", FRASI3).ok, false, "la frase vecchia, tolta il 5/12 sera, non viene più da questo copione");
});

// ——— Il programma che spende: prova-voce.sh, lanciato davvero, con un curl finto che segna se è stato chiamato ———
const C_E_BASH = spawnSync("bash", ["-c", "true"]).status === 0;
function spesa(copione, { argomenti } = {}) {
  const dir = cartella();
  const bin = join(dir, "bin");
  mkdirSync(bin);
  const segno = join(dir, "curl-chiamato");
  writeFileSync(join(bin, "curl"), `#!/bin/sh\necho "$@" >> "${segno}"\necho '{"balance":"0.00"}'\n`);
  chmodSync(join(bin, "curl"), 0o755);
  const out = join(dir, "uscita");
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
  delete env.AI_GATEWAY_API_KEY;
  delete env.VERCEL_OIDC_TOKEN;
  const args = argomenti || [out, scrivi(dir, "copione.json", copione)];
  const r = spawnSync("bash", [PROVA_VOCE, ...args], { encoding: "utf8", env, cwd: dir });
  return { r, dir, out, curl: existsSync(segno) };
}

test("prova-voce.sh col copione 3 del 5/12: esce 1 e NON chiede nemmeno il credito", { skip: C_E_BASH ? false : "bash assente: prova-voce.sh NON è stato lanciato" }, () => {
  const { r, dir, out, curl } = spesa(FRASI3);
  try {
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /ROSSO/);
    assert.equal(curl, false, "il credito si guarda solo DOPO la durata: un copione rosso non deve arrivare a curl");
    assert.equal(existsSync(out), false, "non genera niente, nemmeno la cartella");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("prova-voce.sh con un copione che sta nei 30 s passa la durata e arriva al credito (finto, a zero: niente spesa)", { skip: C_E_BASH ? false : "bash assente: prova-voce.sh NON è stato lanciato" }, () => {
  // il copione verde è fatto del testo stesso della prova, così regge anche se un giorno quel testo cambia
  const m = /^TESTO='([^']*)'/m.exec(readFileSync(PROVA_VOCE, "utf8"));
  assert.ok(m, "prova-voce.sh deve dire il testo della prova in TESTO='…'");
  const frase = m[1].replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
  const { r, dir, out, curl } = spesa({ frasi: [frase] });
  try {
    assert.equal(curl, true, `la durata ha fermato un copione verde: ${r.stdout}${r.stderr}`);
    assert.equal(r.status, 1, "il credito finto è zero: deve fermarsi lì");
    assert.match(r.stdout, /Credito dell'AI Gateway/);
    assert.deepEqual(existsSync(out) ? readdirSync(out) : [], [], "nessuna voce generata");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("prova-voce.sh senza copione esce 2: senza copione non si spende", { skip: C_E_BASH ? false : "bash assente: prova-voce.sh NON è stato lanciato" }, () => {
  const { r, dir, curl } = spesa(null, { argomenti: ["uscita", "v4"] });
  try {
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.equal(curl, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
