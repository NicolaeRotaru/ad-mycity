// Le prove del freno sulla durata del copione: la stima e il comando (cervello/durata-copione.mjs).
// Le porte che pagano hanno le loro prove: prova-voce-freno.test.mjs (prova-voce.sh) e voce-porte-che-pagano.test.mjs
// (voce.mjs e genera-voce.mjs).
//
// PERCHÉ ESISTE. Lo standard vuole un reel di 30 secondi al massimo. Il 4/12/2026 la presa intera durava 34,1 s; il 5/12 il
// copione 3 (14 frasi, 83 parole, pause per 3,55 s) era stimato 32,6 s con una voce finta e 31,3 col piano B. In tutti e due i
// casi la durata si è vista dopo aver preparato la spesa. Lezione L-2026-1205-09.
// COSA CONTROLLA. Che la stima (sillabe ÷ 5,42 + pause dentro e fra le frasi + 0,9 s) dia i numeri giusti sui copioni veri di
// quei giorni e non stia mai sotto un montato vero, che oltre 29,5 s il comando esca 1, che la deroga valga solo firmata per
// intero, e che quello che non sa misurare esca 2. Dal secondo collaudo (5/12 notte): una parola in maiuscolo non si compita
// (W1), sui cinque reel ElevenLabs già fatti la stima non sta sotto la voce vera (W2), il testo non ripete il copione (W3),
// la deroga ha un tetto di 40 s e il numero di Nicola (W7), l'apostrofo curvo vale quello dritto (W8), « - » vale «—» (W9).
// Dal terzo collaudo: la deroga vuole i secondi in cifre (X2), virgolette e lineette non fermano (X3), nella regia
// solo i toni (X4), le sigle PMI, IGP, CNA, ATM e CIE (X6).
// Le risposte attese non vengono dalla funzione sotto esame: le sillabe sono quelle contate da sillabe() di parlato.py
// (un'altra implementazione, in Python), i secondi del montato li ha dati parlato.py sulla presa F vera.
// Le mutazioni che lo dimostrano stanno nel referto del 5/12 per cervello/mutanti.json.
// Uso: node --test cervello/test/durata-copione.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { rmSync, readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contaSillabe, pauseDentro, stimaDurata, testoDalCopione, valutaDeroga, codice, copioneDelReel, regiaStorta } from "../durata-copione.mjs";
import { msDaTimbro } from "../ora-piacenza.mjs";
import { FRASI3, COPIONE_F, F_UNITE, SILLABE_F_PYTHON, MONTATO_F, MONTATO_F_UNITE, REEL_ELEVENLABS, voceVera, cartella, scrivi } from "./copioni-voce.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const COMANDO = resolve(QUI, "..", "durata-copione.mjs");
const lancia = (args) => spawnSync(process.execPath, [COMANDO, ...args], { encoding: "utf8" });
const conVia = (cop, via) => ({ ...cop, via });
const ADESSO = msDaTimbro("2026-12-05 23:00");
const FIRMATA = { frase: "Va bene anche 34 secondi, è il reel di lancio.", data: "2026-12-05 22:50", fino_a: 34 };

test("le sillabe sono quelle di parlato.py (la velocità 5,42 è misurata con quel conto)", () => {
  const dette = COPIONE_F.frasi.filter((f) => !COPIONE_F.via.includes(f));
  assert.deepEqual(dette.map(contaSillabe), SILLABE_F_PYTHON);
  assert.equal(contaSillabe("[serious] Arriva il mese vuoto."), contaSillabe("Arriva il mese vuoto."), "la regia fra parentesi non si dice");
});

test("le sigle e i domini si contano come si dicono (collaudo V6)", () => {
  const attesi = { "MyCity": 3, "My City": 3, "MY CITY": 3, "mycity.it": 6, "QR": 3, "SMS": 6, "PDF": 4, "URL": 5, "USB": 4, "AI": 2, "ok": 2, "c'è": 1, "c’è": 1, "ENTRO": 2, "TUOI": 1,
    // X6: le sigle con le vocali che si dicono lettera per lettera; «POV» e «USA» restano parole
    "PMI": 4, "IGP": 3, "CNA": 4, "ATM": 4, "CIE": 3, "POV": 1, "USA": 2 };
  for (const [t, n] of Object.entries(attesi)) assert.equal(contaSillabe(t), n, `«${t}»: a voce sono ${n} sillabe`);
  assert.equal(contaSillabe("Scrivici su WhatsApp, o inquadra il QR."), contaSillabe("Scrivici su WhatsApp, o inquadra il") + 3);
});

test("una parola scritta in maiuscolo per batterla si legge come parola, non si compita (collaudo W1)", () => {
  for (const p of ["CHE", "SE", "VERO", "MESE", "PERÒ", "PUÒ", "DOPO", "MENO", "BAR", "IVA", "ENTRO", "ANCHE", "TUOI", "GRATIS", "SUBITO"]) {
    assert.equal(contaSillabe(`Scrivici ${p} adesso.`), contaSillabe(`Scrivici ${p.toLowerCase()} adesso.`), `«${p}» in maiuscolo non è una sigla`);
  }
  // il copione F con le tre parole battute in maiuscolo, come chiede lo standard: stessa stima, sempre verde
  const maiuscolo = (f) => f.replace("Però", "PERÒ").replace("può", "PUÒ").replace("niente", "NIENTE").replace("tuoi", "TUOI");
  const battuto = { ...COPIONE_F, frasi: COPIONE_F.frasi.map(maiuscolo), via: COPIONE_F.via.map(maiuscolo), pausa: Object.fromEntries(Object.entries(COPIONE_F.pausa).map(([k, v]) => [maiuscolo(k), v])) };
  assert.notDeepEqual(battuto.frasi, COPIONE_F.frasi);
  assert.equal(stimaDurata(battuto).stima_s, stimaDurata(COPIONE_F).stima_s);
  assert.equal(stimaDurata(battuto).verdetto, "verde");
});

test("le pause dentro una frase contano, quelle in fondo no (collaudo V1)", () => {
  assert.equal(pauseDentro("Il sei gennaio... queste luci si spengono."), 0.3);
  assert.equal(pauseDentro("Mandi le foto: la pagina la scriviamo noi."), 0.3);
  assert.equal(pauseDentro("Se non vendi, non paghi."), 0.2);
  assert.equal(pauseDentro("E arriva gennaio. La gente esce meno."), 0.4);
  assert.equal(pauseDentro("Hai un negozio? Allora scrivici."), 0.4);
  assert.equal(pauseDentro("La pagina te la prepariamo noi,"), 0, "la virgola in fondo è la pausa FRA le frasi");
  assert.equal(pauseDentro("Vai su mycity.it e scrivi."), 0, "il punto di un dominio non è una pausa");
  assert.equal(pauseDentro("Scrivici adesso - in privato."), pauseDentro("Scrivici adesso — in privato."), "il trattino della tastiera fra due spazi è la stessa pausa (W9)");
  assert.equal(pauseDentro("Scrivici adesso - in privato."), 0.3);
  assert.equal(pauseDentro("Il wi-fi è gratis."), 0, "il trattino dentro una parola non è una pausa");
});

test("il caso del collaudo: unire le frasi non regala secondi, la stima non scende sotto il montato vero (29,23 s)", () => {
  const r = stimaDurata(F_UNITE);
  assert.ok(r.stima_s >= MONTATO_F_UNITE, `stima ${r.stima_s} s sotto il montato vero ${MONTATO_F_UNITE} s: sarebbe un verde regalato`);
  assert.equal(r.pause_dentro_s, 0.7);
});

test("il caso vero del 5/12: il copione 3 è rosso (33,56 s), e anche il piano B (32,30 s)", () => {
  const r = stimaDurata(FRASI3);
  assert.equal(r.sillabe, 148);
  assert.equal(r.pause_s, 3.55);
  assert.equal(r.pause_dentro_s, 1.8, "un «...», tre «:» e tre virgole dentro le frasi");
  assert.ok(Math.abs(r.stima_s - (148 / 5.42 + 1.8 + 3.55 + 0.9)) < 0.01, String(r.stima_s));
  assert.equal(r.verdetto, "rosso");
  const b = stimaDurata(conVia(FRASI3, ["Entrare è gratis."]));
  assert.ok(Math.abs(b.stima_s - ((148 - 6) / 5.42 + 1.8 + 3.4 + 0.9)) < 0.01, String(b.stima_s));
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
  assert.ok(r.stima_s >= MONTATO_F, `la stima (${r.stima_s} s) non deve stare sotto il montato vero (${MONTATO_F} s)`);
  assert.ok(r.stima_s - MONTATO_F < 0.5, `la stima (${r.stima_s} s) sbaglia di troppo sul montato vero`);
});

test("il tetto è 29,5 s: un copione da 29,77 s è rosso (collaudo V10)", () => {
  const r = stimaDurata({ ...COPIONE_F, pausa: { ...COPIONE_F.pausa, "La tua vetrina può restare accesa.": 0.6 } });
  assert.ok(r.stima_s > 29.5 && r.stima_s < 30.5, String(r.stima_s));
  assert.equal(r.verdetto, "rosso");
});

test("la deroga vale solo con frase, data vera e passata, e «fino_a»; e solo fino a «fino_a» (collaudo V5)", () => {
  const conDeroga = (d, cop = FRASI3) => stimaDurata({ ...cop, deroga_durata: d }, { adessoMs: ADESSO });
  assert.equal(conDeroga(FIRMATA).verdetto, "deroga");
  const { fino_a, ...senzaFino } = FIRMATA;
  assert.equal(conDeroga(senzaFino).verdetto, "rosso", "senza «fino_a» la deroga varrebbe per qualunque durata");
  assert.equal(conDeroga({ ...FIRMATA, fino_a: "34" }).verdetto, "rosso", "«fino_a» deve essere un numero");
  assert.equal(conDeroga({ ...FIRMATA, fino_a: null }).verdetto, "rosso");
  assert.equal(conDeroga({ ...FIRMATA, fino_a: 33 }).verdetto, "rosso", "33,56 s supera i 33 concessi");
  assert.equal(conDeroga({ ...FIRMATA, data: "9999-99-99 99:99" }).verdetto, "rosso", "una data che non esiste non vale");
  assert.equal(conDeroga({ ...FIRMATA, data: "2026-02-30 10:00" }).verdetto, "rosso", "il 30 febbraio non esiste");
  assert.equal(conDeroga({ ...FIRMATA, data: "2026-12-06 09:15" }).verdetto, "rosso", "una firma nel futuro non vale");
  assert.equal(conDeroga({ ...FIRMATA, data: "2026-12-05" }).verdetto, "rosso", "senza l'ora non vale");
  assert.equal(conDeroga({ ...FIRMATA, frase: "x" }).verdetto, "rosso", "«x» non è una frase di Nicola");
  const lungo = { ...FRASI3, frasi: [...FRASI3.frasi, ...FRASI3.frasi.map((f) => `${f} Ancora.`)] };
  assert.equal(conDeroga(FIRMATA, lungo).verdetto, "rosso", "un copione allungato dopo la firma non è più coperto");
  assert.equal(valutaDeroga(FIRMATA, 33.56, { adessoMs: ADESSO }).valida, true);
  // W7: «fino_a» ha un tetto, ed è il numero che Nicola ha scritto
  assert.equal(conDeroga({ ...FIRMATA, fino_a: 1e9 }).verdetto, "rosso", "«fino_a: 1e9» non è una deroga, è un freno spento");
  assert.equal(conDeroga({ ...FIRMATA, frase: "Va bene fino a 41 secondi, è il lancio.", fino_a: 41 }).verdetto, "rosso", "oltre 40 s nessuna deroga copre");
  assert.equal(conDeroga({ ...FIRMATA, fino_a: 35 }).verdetto, "rosso", "la frase dice 34: «fino_a» 35 non è quello che ha firmato");
  assert.equal(conDeroga({ ...FIRMATA, frase: "Va bene fino a 33,6 secondi.", fino_a: 33.6 }).verdetto, "deroga", "la virgola dei decimali si legge");
  // X2: senza cifre nella frase i secondi li sceglierebbe chi scrive il copione, fino a 40
  for (const frase of ["Va bene così, è il reel di lancio.", "Ok, vai.", "Va bene fino a trentaquattro secondi."]) {
    const d = valutaDeroga({ ...FIRMATA, frase, fino_a: 34 }, 33.56, { adessoMs: ADESSO });
    assert.equal(d.valida, false, `«${frase}»: senza cifre la deroga non vale`);
    assert.match(d.perche, /in cifre/);
  }
});

test("il comando: rosso esce 1 con stima, tetto e cosa fare; la deroga si stampa sempre", () => {
  const dir = cartella("durata-copione-");
  try {
    const r = lancia([scrivi(dir, "c3.json", FRASI3)]);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /33,56 s/);
    assert.match(r.stdout, /tetto 29,5 s/);
    assert.match(r.stdout, /«via»/);
    const d = lancia([scrivi(dir, "c3d.json", { ...FRASI3, deroga_durata: FIRMATA })]);
    assert.equal(d.status, 0, d.stdout);
    assert.match(d.stdout, /DEROGA FIRMATA \(2026-12-05 22:50\): «Va bene anche 34 secondi, è il reel di lancio\.» — vale fino a 34,00 s/);
    const v = lancia([scrivi(dir, "fd.json", { ...COPIONE_F, deroga_durata: FIRMATA })]);
    assert.equal(v.status, 0);
    assert.match(v.stdout, /DEROGA FIRMATA/, "anche sotto il tetto la deroga si vede");
    const senza = lancia([scrivi(dir, "c3s.json", { ...FRASI3, deroga_durata: { frase: FIRMATA.frase, data: FIRMATA.data } })]);
    assert.equal(senza.status, 1);
    assert.match(senza.stdout, /NON vale \(manca «fino_a»/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("quello che non so misurare esce 2, non 0: file, cifre, % ed € da soli, pause negative, testo di un altro copione", () => {
  const dir = cartella("durata-copione-");
  try {
    const manca = lancia([join(dir, "non-ce.json")]);
    assert.equal(manca.status, 2);
    assert.match(manca.stdout, /Non ho potuto stimare la durata/, "deve saperlo dire, non andare in crash");
    for (const [nome, frase] of [["cifre", "Il 6 gennaio le luci si spengono."], ["percento", "Paghi il dieci % su quello che vendi."], ["euro", "Costa dieci € al mese."]]) {
      const r = lancia([scrivi(dir, `${nome}.json`, { frasi: [frase] })]);
      assert.equal(r.status, 2, `«${frase}»: ${r.stdout}`);
      assert.match(r.stdout, /cifre o simboli/);
    }
    const vuoto = lancia([scrivi(dir, "vuoto.json", { frasi: ["Ciao."], via: ["Ciao."] })]);
    assert.equal(vuoto.status, 2);
    for (const [nome, cop] of [
      ["neg", { ...FRASI3, pausa: { ...FRASI3.pausa, "Arriva il mese vuoto.": -3 } }],
      ["base-neg", { ...FRASI3, pausa: {}, pausa_base: -0.1 }],
      ["stringa", { ...FRASI3, pausa: { ...FRASI3.pausa, "Arriva il mese vuoto.": "0.4" } }],
    ]) {
      const r = lancia([scrivi(dir, `${nome}.json`, cop)]);
      assert.equal(r.status, 2, `${nome}: ${r.stdout}`);
      assert.match(r.stdout, /secondi da zero in su/);
    }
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

test("il testo pagato non può ripetere le frasi del copione (collaudo W3), e l'apostrofo curvo vale quello dritto (W8)", () => {
  const tutto = COPIONE_F.frasi.join(" ");
  assert.equal(testoDalCopione(tutto, COPIONE_F).ok, true);
  assert.equal(testoDalCopione(`${tutto} ${tutto}`, COPIONE_F).ok, false, "il copione detto due volte costa e dura il doppio di quello misurato");
  assert.equal(testoDalCopione(Array(12).fill("Hai un negozio a Piacenza?").join(" "), COPIONE_F).ok, false);
  assert.match(testoDalCopione(`${tutto} Hai un negozio a Piacenza?`, COPIONE_F).perche, /più volte/);
  assert.equal(testoDalCopione("Ciao. Ciao.", { frasi: ["Ciao.", "Ciao."] }).ok, true, "una frase che il copione dice due volte si può dire due volte");
  const dritto = { frasi: ["C'è tempo fino al sei.", "Dov'è la vetrina?"] };
  assert.equal(testoDalCopione("C’è tempo fino al sei. Dov’è la vetrina?", dritto).ok, true, "chi copia da un documento ha l'apostrofo curvo");
  assert.equal(testoDalCopione("Il sei gennaio… queste luci si spengono.", FRASI3).ok, true, "«…» vale «...»");
  // X3: virgolette, lineette e puntini attaccati non cambiano le parole né le pause
  const segni = { frasi: ["Dicono «basta» — e invece no.", "Ecco... ci siamo."] };
  for (const testo of ['Dicono "basta" — e invece no.', "Dicono “basta” – e invece no.", "Dicono «basta» - e invece no.", "Dicono basta—e invece no.", "Ecco...ci siamo.", "Ecco … ci siamo."]) {
    assert.equal(testoDalCopione(testo, segni).ok, true, `«${testo}» è lo stesso testo del copione`);
  }
  assert.equal(testoDalCopione("Il wi fi è gratis.", { frasi: ["Il wi-fi è gratis."] }).ok, false, "il trattino dentro una parola resta");
});

test("nella regia fra parentesi quadre passano solo i toni del copione 3: pause e velocità escono 2 (collaudo X4)", () => {
  const PROVE = resolve(QUI, "..", "..", "consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce");
  for (const f of ["testo-frasi3.txt", "testo-prova.txt"]) assert.deepEqual(regiaStorta(readFileSync(join(PROVE, f), "utf8")), [], `${f}: i suoi toni devono essere ammessi`);
  const tutto = COPIONE_F.frasi.join(" ");
  assert.equal(testoDalCopione(`[serious] ${tutto}`, COPIONE_F).ok, true);
  for (const tag of ["[long pause]", "[slowly]", "[pause]", "[Slowly]", "[sighs]"]) {
    const t = testoDalCopione(COPIONE_F.frasi.join(` ${tag} `), COPIONE_F);
    assert.equal(t.ok, false, `${tag} fra le frasi allunga la voce senza che la stima lo veda`);
    assert.match(t.perche, /regia/);
    assert.equal(codice(stimaDurata({ frasi: [`${tag} Ciao a tutti.`] })), 2, `${tag} dentro il copione: non lo so misurare`);
  }
});

test("il reel del calendario: una frase per scena con la voce, 0,3 s fra le scene e 0,4 s per scena", () => {
  const corto = { id: "r", scene: [{ voce: "Il sei gennaio queste luci si spengono." }, { voce: null }, { voce: "Scrivici ENTRO." }] };
  assert.deepEqual(copioneDelReel(corto).frasi, ["Il sei gennaio queste luci si spengono.", "Scrivici ENTRO."]);
  const r = stimaDurata(copioneDelReel(corto));
  assert.equal(r.verdetto, "verde");
  assert.equal(r.scene_s, 0.8, "due scene con la voce");
  assert.ok(Math.abs(r.stima_s - (r.sillabe / 5.42 + 0.3 + 0.8 + 0.9)) < 0.01, String(r.stima_s));
  assert.equal(codice(stimaDurata({ frasi: ["Ciao a tutti."], costo_scena: -0.4 })), 2, "un costo per scena negativo non si misura");
  assert.equal(stimaDurata(copioneDelReel({ scene: FRASI3.frasi.map((voce) => ({ voce })) })).verdetto, "rosso");
});

test("sui cinque reel ElevenLabs già fatti la stima non sta sotto la voce vera (collaudo W2)", () => {
  assert.equal(REEL_ELEVENLABS.length, 5);
  for (const reel of REEL_ELEVENLABS) {
    const r = stimaDurata(copioneDelReel({ scene: reel.voci.map((voce) => ({ voce })) }));
    assert.equal(r.misurabile, true, `${reel.id}: ${r.perche}`);
    const vero = voceVera(reel);
    assert.ok(r.stima_s >= vero, `${reel.id}: stima ${r.stima_s} s sotto la voce vera ${vero.toFixed(2)} s, un verde regalato`);
  }
  // il copione F approvato, una presa sola e non scena per scena, resta verde: il costo per scena non lo tocca
  assert.equal(stimaDurata(COPIONE_F).verdetto, "verde");
  assert.equal(stimaDurata(COPIONE_F).scene_s, 0);
});
