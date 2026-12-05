#!/usr/bin/env node
// ⏱️ DURATA DEL COPIONE — quanto dura il reel si misura PRIMA di pagare la voce.
//
// PERCHÉ ESISTE. Lo standard vuole un reel di 30 secondi al massimo. È andato oltre due volte di fila.
// Il 4/12/2026 la presa intera della voce F durava 34,1 s: tre frasi tolte dopo, a voce già pagata,
// per arrivare a 29,1. Il 5/12 il copione `copione-frasi3.json` (14 frasi, 83 parole, pause per
// 3,55 s) era stimato 32,6 s con una voce finta, e anche il piano B 31,3 s («Entrare è gratis.» in
// `via`). La riunione si era scritta una sua soglia, «se supera i 32», diversa da quella dello
// standard. Lezione L-2026-1205-09: il copione si misura in sillabe prima di firmarlo.
//
// COSA CONTROLLA. La durata del reel che `parlato.py` monterà da quel copione:
//   sillabe delle frasi dette (tolte quelle in `via`) ÷ 5,42 sillabe al secondo
//   + le pause DENTRO le frasi: 0,4 s per un punto, un «?» o un «!» a metà frase; 0,3 s per «...», «…»,
//     «:», «;», «—»; 0,2 s per una virgola (i segni in fondo alla frase non contano: lì vale la pausa sotto)
//   + le pause FRA le frasi dette (`pausa[frase]`, se manca `pausa_base`, se manca 0,30 come parlato.py)
//   + 0,9 s di coda (parlato.py chiude con 0,12 s di dissolvenza e 0,7 s d'aria)
//   + solo per i reel fatti scena per scena (genera-voce.mjs, una chiamata per frase): 0,4 s per ogni
//     scena con la voce, l'attacco e il silenzio che ogni pezzo porta con sé (vedi LA TARATURA).
// Se la stima supera il tetto di 29,5 s è rosso. La chiamano le due porte che pagano: prove-voce/voce.mjs
// (senza `--copione` non parte) e prova-voce.sh; anche creativi/studio-social/genera-voce.mjs, reel per reel.
// Con `--testo` controlla anche che il testo che si sta per pagare sia fatto di frasi di QUEL
// copione, e ognuna non più volte di quante il copione la dice (collaudo W3): altrimenti si misurerebbe
// un copione e se ne pagherebbe un altro, o lo stesso due volte. L'apostrofo curvo vale quello dritto.
//
// LE SILLABE. Gruppi di vocali, «MyCity» e «My City» contati come «maisiti»: la regola di `sillabe()`
// in parlato.py, e la stessa con cui è stata misurata la velocità. Non è la sillabazione della
// grammatica («gennaio» fa 2, non 3; niente sinalefe fra le parole): la velocità è tarata su quel
// conto, quindi le due cose vanno insieme. In più di parlato.py (collaudo del 5/12 sera, V6):
//   · le sigle si leggono lettera per lettera: le parole senza vocali («QR» = cu-erre, «SMS» = esse-
//     emme-esse, «PDF») e le poche sigle con vocali di SIGLE_CON_VOCALI («AI», «URL», «PMI», «IGP»…). Tutto
//     il resto si legge come parola, maiuscolo o no: lo standard chiede tre parole in maiuscolo dove
//     battere («PERÒ», «PUÒ», «MESE»), e non vanno compitate (collaudo W1). «IVA» si dice «iva»;
//   · un dominio si legge col «punto»: «mycity.it» = mai-si-ti-pun-to-it, 6;
//   · «ok» = o-kei, 2; l'apostrofo unisce («c'è» = 1);
//   · conto anche á í ú â ê î ô û (rare): una vocale in più alza la stima, mai la abbassa.
// Cifre e simboli («10», «%», «€», «@»…) non li indovino: esco 2 e chiedo di scriverli come si dicono.
//
// LA TARATURA (misurata il 5/12/2026 sera, sulle voci vere del repo).
//   · Il costo per scena, 0,4 s, solo per i reel di genera-voce (collaudo W2, 5/12/2026 sera). Sui cinque
//     reel ElevenLabs v3 misurabili con le voci già fatte (creativi/studio-social/voci/<id>/durate.json)
//     la voce vera, contata come la somma dei pezzi più 0,3 s fra l'uno e l'altro, supera la stima senza
//     costo per scena fino a 0,39 s per scena: mc-2026-12-06-virale 27,67 contro 24,95 (8 scene),
//     sdg-2026-12-10-virale 25,60 contro 22,86 (7), sdg-2026-12-14-virale 29,29 contro 27,55 (8). Con
//     0,4 s tutti e cinque stanno sotto la stima; il più stretto è sdg-2026-12-10 (25,66 contro 25,60).
//     ⚠️ Il prezzo, contato dal terzo collaudo su 10 voci ElevenLabs già fatte (le 5 della taratura e 5
//     fuori campione; in tre di queste il collaudo ha scritto le cifre in lettere). Nessuna voce vera
//     supera la stima, ma 5 su 10 escono rosse e tutte e 10 stanno sotto 29,5 s:
//       taratura      mc-2026-12-03 21,76 → 26,87 verde · mc-2026-12-06 27,67 → 28,15 verde ·
//                     sdg-2026-12-06 22,23 → 25,07 verde · sdg-2026-12-10 25,60 → 25,66 verde ·
//                     sdg-2026-12-14 29,29 → 30,75 ROSSO
//       fuori campione sdg-2026-12-04 27,39 → 30,67 ROSSO · mc-2026-12-10 28,56 → 30,46 ROSSO ·
//                     mc-2026-12-12 26,30 → 27,90 verde · campagna del 7/12 voce A 29,01 → 31,90 ROSSO ·
//                     campagna del 7/12 voce C 27,36 → 31,90 ROSSO (stesso testo della A: 4 testi rossi su 9)
//     Il silenzio che porta ogni pezzo varia molto da un reel all'altro: una costante tarata sul caso
//     peggiore è giusta per quello e troppo severa per gli altri. Sbaglia dal lato sicuro (non fa pagare
//     niente che non doveva); la scelta fra tenerla e abbassarla è di Nicola (collaudo X1). Il montaggio
//     arrotonda ogni scena al mezzo secondo in su, quindi qualcuno di quei rossi può essere giusto per il
//     reel montato: non è misurato. I reel fatti con Kokoro (altro motore, non passano da qui) restano
//     sopra la stima già senza costo per scena.
//   · Velocità 5,42 sillabe al secondo: la voce standard, `creativi/studio-social/voci/
//     mc-2026-12-07-campagna-parlato/battute.json` (13 frasi, 136 sillabe in 25,09 s di parlato).
//     ⚠️ È anche l'unica voce con i tempi frase per frase: sul totale delle sillabe la prova è
//     circolare. Per frase l'errore medio è 0,21 s (da −0,38 a +0,37 s, da −29% a +20%): le frasi
//     corte rallentano, quelle medie corrono. Sul reel intero (copione F) la stima dà 29,47 s e il
//     montato vero 29,14 s: +0,33 s. Quelle 13 frasi non hanno punteggiatura dentro.
//   · Le pause dentro la frase: misurate sulla stessa presa F (F-donna-parlato.mp3), dove il copione
//     F taglia proprio su quei segni. Dopo un punto 0,32-0,55 s (media 0,42 su 7), dopo «?» 0,42,
//     dopo «...» 0,22 e 0,42, dopo «:» 0,33, dopo «,» 0,28 e 0,12. parlato.py accorcia solo le pause
//     FRA le frasi: quelle dentro restano come sono. Controprova (collaudo, copione F-unite.json:
//     le stesse parole con tre coppie unite da «,» e «...»): montato vero 29,23 s, stima 29,45 s.
//     Prima di questa regola la stima diceva 28,75 s, sotto il vero.
//   · Controprova indipendente della velocità, stessa voce A ma presa del 4/12 a pezzi
//     (`mc-2026-12-07-campagna-voceA/durate.json`): 129 sillabe in 26,91 s, la stima sta SOTTO di
//     1,2-1,6 s (circa −5%). Una lettura più lenta della voce standard può sforare anche con la stima
//     verde: il margine del tetto (29,5 contro 30) copre circa l'1,7%.
//   · 5,42 è anche il valore più prudente che non dà un falso rosso sul solo reel vero: con 5,41 il
//     copione F, approvato da Nicola e montato a 29,14 s, uscirebbe rosso. Il tetto 29,5 non è una
//     misura: è la scelta della lezione, mezzo secondo sotto lo standard.
//
// LA SOLA VIA D'USCITA. Un campo `deroga_durata` nel copione:
//   "deroga_durata": { "frase": "<la frase di Nicola, parola per parola>", "data": "AAAA-MM-GG HH:MM",
//                      "fino_a": 31.5 }
// Vale solo se ha tutte e tre le cose: la frase (almeno due parole), una data vera con l'ora e non nel
// futuro (ora di Piacenza), e `fino_a`, i secondi che Nicola ha concesso: al massimo 40 s, e uguale a uno
// dei numeri che la frase scrive IN CIFRE (collaudo W7 e X2: «fino a 34 secondi» con `fino_a: 1e9`, «Ok, vai.»
// con `fino_a: 40`). Una frase senza cifre non basta: i secondi li scrive Nicola. Sopra `fino_a` la deroga non
// copre più: un copione allungato dopo la firma torna rosso. Il comando la stampa SEMPRE, anche
// quando la stima è sotto il tetto. Nessuno la scrive al posto di Nicola.
//
// 🟢 Sola lettura: legge il copione, non scrive niente e non chiama nessun servizio.
//
// Uso:
//   node cervello/durata-copione.mjs <copione.json>                  -> referto
//   node cervello/durata-copione.mjs <copione.json> --json           -> JSON
//   node cervello/durata-copione.mjs <copione.json> --testo "<testo>" -> anche: il testo viene da questo copione?
//   node cervello/durata-copione.mjs <copione.json> --tetto 29.5     -> un altro tetto (solo per provare)
// Exit: 0 = verde (stima sotto il tetto, o deroga firmata) · 1 = rosso · 2 = non ho potuto misurare
//       (copione che non c'è o non si legge, nessuna frase detta, cifre o simboli che non so contare,
//       pause che non sono secondi ≥ 0, testo che non viene dal copione: se la durata è già rossa
//       resta 1, e lo dico insieme). Zero frasi misurate non è un verde.

import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { msDaTimbro, timbroOra } from "./ora-piacenza.mjs";

export const VELOCITA = 5.42; // sillabe al secondo, voce standard (vedi LA TARATURA)
export const CODA = 0.9; // secondi dopo l'ultima parola
export const TETTO = 29.5; // secondi: mezzo secondo sotto lo standard dei 30
export const PAUSA_BASE = 0.3; // la stessa di parlato.py quando il copione non la dice
// pause dentro una frase, in secondi (vedi LA TARATURA)
export const PAUSA_DENTRO = { fine: 0.4, sospesa: 0.3, virgola: 0.2 };
export const COSTO_SCENA = 0.4; // secondi per scena con la voce, solo per i reel fatti scena per scena (vedi LA TARATURA)
export const FINO_A_MASSIMO = 40; // secondi: una deroga oltre questo non vale, qualunque cosa dica

const VOCALI = /[aeiouàèéìòóùáíúâêîôû]+/g;
const HA_VOCALE = /[aeiouàèéìòóùáíúâêîôû]/i;
const NON_CONTABILI = /[0-9%€$£&@+=#*/\\]/;
// sillabe di ogni lettera detta da sola: a, bi, ci, di, e, effe, gi, acca, i, i lunga, cappa, elle, emme…
const LETTERE = { a: 1, b: 1, c: 1, d: 1, e: 1, f: 2, g: 1, h: 2, i: 1, j: 3, k: 2, l: 2, m: 2, n: 2, o: 1, p: 1, q: 1, r: 2, s: 2, t: 1, u: 1, v: 1, w: 3, x: 1, y: 3, z: 2 };
// le sole sigle CON vocali che si dicono lettera per lettera (scritte in maiuscolo). Quelle senza vocali
// («QR», «SMS», «PDF») si riconoscono da sole; tutte le altre parole in maiuscolo si leggono come parole.
export const SIGLE_CON_VOCALI = new Set("AI IA UE ID URL USB ASL CEO PMI IGP CNA ATM CIE".split(" "));
// («POV» resta parola: letta così va d'accordo con la voce vera. «USA» pure: in maiuscolo può essere il verbo.)

// La regia ammessa fra parentesi quadre: solo i toni, presi dai tag del copione 3 (prove-voce/testo-frasi3.txt,
// 5/12/2026). Pause e velocità («[long pause]», «[slowly]») allungano la voce senza che la stima lo veda: escono 2
// (collaudo X4). Un tono nuovo si aggiunge qui, dopo averlo sentito.
export const TONI_AMMESSI = new Set(["serious", "excited", "warmly", "cheerfully", "confident"]);
/** I tag di regia che non sono un tono ammesso, così come sono scritti. */
export function regiaStorta(testo) {
  return (String(testo ?? "").match(/\[[^\]]*\]/g) || []).filter((t) => !TONI_AMMESSI.has(t.slice(1, -1).trim().toLowerCase()));
}

/** Toglie la regia fra parentesi quadre («[serious]»): non si dice. */
export function senzaRegia(testo) {
  return String(testo ?? "").replace(/\[[^\]]*\]/g, " ");
}

/** Il testo come si dice: MyCity e My City → maisiti, i domini col «punto», l'apostrofo che unisce. */
function comeSiDice(testo) {
  return senzaRegia(testo)
    .replace(/my\s*city/gi, "maisiti")
    .replace(/\b([\p{L}]+(?:\.[\p{L}]{2,})+)\b/gu, (d) => d.split(".").join(" punto "))
    .replace(/['’‘ʼ`´]/g, "");
}

function sillabeParola(p) {
  if (/^ok$/i.test(p)) return 2; // o-kei
  const sigla = !HA_VOCALE.test(p) || SIGLE_CON_VOCALI.has(p);
  if (sigla) return [...p.toLowerCase()].reduce((s, c) => s + (LETTERE[c] || 1), 0);
  return (p.toLowerCase().match(VOCALI) || []).length;
}

/** Sillabe di una frase: gruppi di vocali come `sillabe()` di parlato.py, più sigle e domini (almeno 1). */
export function contaSillabe(testo) {
  const parole = comeSiDice(testo).match(/\p{L}+/gu) || [];
  return Math.max(1, parole.reduce((s, p) => s + sillabeParola(p), 0));
}

/** Le pause dentro una frase: i segni a metà frase, non quelli in fondo. « - » fra due spazi vale «—» (W9). */
export function pauseDentro(testo) {
  const dentro = senzaRegia(testo).trim().replace(/[\s.,;:!?…—–"'»”)-]+$/u, "");
  let s = 0;
  for (const m of dentro.match(/\.{2,}|…|[:;—–]|\s-(?=\s)|[.!?](?=\s)|,/g) || []) {
    s += m === "," ? PAUSA_DENTRO.virgola : /^[.!?]$/.test(m) ? PAUSA_DENTRO.fine : PAUSA_DENTRO.sospesa;
  }
  return s;
}

/**
 * Una deroga vale solo con: la frase di Nicola (almeno due parole), una data vera con l'ora e non nel
 * futuro, e `fino_a` (i secondi concessi, al massimo 40, e uno dei numeri che la frase scrive in cifre);
 * e solo se la stima sta entro `fino_a`.
 */
export function valutaDeroga(deroga, stima, { adessoMs = Date.now() } = {}) {
  if (deroga === undefined || deroga === null) return null;
  const frase = typeof deroga?.frase === "string" ? deroga.frase.trim() : "";
  const data = typeof deroga?.data === "string" ? deroga.data.trim() : "";
  const fino = deroga?.fino_a;
  const no = (perche) => ({ valida: false, perche, frase, data, ...(fino !== undefined ? { fino_a: fino } : {}) });
  if (frase.split(/\s+/).filter(Boolean).length < 2 || frase.length < 6) return no("manca la frase di Nicola, parola per parola (almeno due parole)");
  const ms = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(data) ? msDaTimbro(data) : NaN;
  if (!Number.isFinite(ms) || timbroOra(new Date(ms)) !== data) return no("manca una data vera con l'ora (AAAA-MM-GG HH:MM, ora di Piacenza)");
  if (ms > adessoMs + 60_000) return no(`la data ${data} è nel futuro`);
  if (!(typeof fino === "number" && Number.isFinite(fino) && fino > 0)) return no("manca «fino_a», i secondi che Nicola ha concesso: senza, la deroga varrebbe per qualunque durata");
  if (fino > FINO_A_MASSIMO) return no(`«fino_a» = ${virgola(fino)} s: oltre ${FINO_A_MASSIMO} s non è più un reel, nessuna deroga lo copre`);
  const scritti = (frase.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => Number(n.replace(",", ".")));
  if (!scritti.length) return no("la frase di Nicola non scrive i secondi in cifre: senza, «fino_a» lo deciderebbe chi scrive il copione");
  if (!scritti.some((n) => Math.abs(n - fino) < 0.005)) return no(`«fino_a» = ${virgola(fino)} s, ma la frase di Nicola dice ${scritti.map((n) => virgola(n)).join(" o ")}: vale il numero che ha scritto lui`);
  if (stima > fino) return no(`la stima ${virgola(stima)} s supera i ${virgola(fino)} s concessi`);
  return { valida: true, perche: "", frase, data, fino_a: fino };
}

const secondi = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;

/**
 * La stima pura: nessun file, nessun servizio. Riceve il copione già letto.
 * Ritorna { misurabile, perche?, frasi_dette, sillabe, parlato_s, pause_dentro_s, pause_s, scene_s, coda_s, stima_s,
 *           tetto_s, sopra_s, verdetto: "verde"|"rosso"|"deroga"|"non-misurato", deroga, avvisi, togliendo }.
 */
export function stimaDurata(copione, { velocita = VELOCITA, coda = CODA, tetto = TETTO, adessoMs = Date.now() } = {}) {
  const avvisi = [];
  const frasi = Array.isArray(copione?.frasi) ? copione.frasi : null;
  if (!frasi) return nonMisurato("il copione non ha l'elenco «frasi»");
  const via = new Set(Array.isArray(copione.via) ? copione.via : []);
  for (const v of via) if (!frasi.includes(v)) avvisi.push(`in «via» c'è una frase che non è nel copione: «${v}» (non toglie niente)`);
  const pausa = copione.pausa && typeof copione.pausa === "object" ? copione.pausa : {};
  for (const k of Object.keys(pausa)) if (!frasi.includes(k)) avvisi.push(`in «pausa» c'è una frase che non è nel copione: «${k}» (parlato.py la ignora)`);
  const storte = Object.entries(pausa).filter(([, v]) => !secondi(v));
  if (storte.length) return nonMisurato(`pause che non sono secondi da zero in su: ${storte.map(([k, v]) => `«${k}» = ${JSON.stringify(v)}`).join(", ")}`);
  if (copione.pausa_base !== undefined && !secondi(copione.pausa_base)) return nonMisurato(`«pausa_base» = ${JSON.stringify(copione.pausa_base)} non è un numero di secondi da zero in su`);
  if (copione.costo_scena !== undefined && !secondi(copione.costo_scena)) return nonMisurato(`«costo_scena» = ${JSON.stringify(copione.costo_scena)} non è un numero di secondi da zero in su`);
  const perScena = copione.costo_scena ?? 0;
  const base = copione.pausa_base ?? PAUSA_BASE;
  const dette = frasi.filter((f) => typeof f === "string" && !via.has(f));
  if (!dette.length) return nonMisurato("nessuna frase da dire: zero frasi misurate non è un verde");
  const regia = frasi.filter((f) => typeof f === "string").flatMap(regiaStorta);
  if (regia.length) return nonMisurato(`regia che non è un tono: ${[...new Set(regia)].join(" ")}. Pause e velocità allungano la voce e io non le misuro; ammessi solo ${[...TONI_AMMESSI].map((t) => `[${t}]`).join(" ")}`);
  const strane = dette.filter((f) => NON_CONTABILI.test(senzaRegia(f)));
  if (strane.length) return nonMisurato(`cifre o simboli che non so contare in sillabe: ${strane.map((f) => `«${f}»`).join(", ")}. Scrivili in lettere, come si dicono`);

  const conto = (elenco) => {
    const sillabe = elenco.reduce((s, f) => s + contaSillabe(f), 0);
    const dentro = elenco.reduce((s, f) => s + pauseDentro(f), 0);
    const pause = elenco.slice(0, -1).reduce((s, f) => s + (f in pausa ? pausa[f] : base), 0);
    const parlato = sillabe / velocita;
    const scene = elenco.length * perScena;
    return { sillabe, parlato, dentro, pause, scene, stima: parlato + dentro + pause + scene + coda };
  };
  const c = conto(dette);
  const sopra = c.stima - tetto;
  const deroga = valutaDeroga(copione.deroga_durata, c.stima, { adessoMs });
  if (deroga && !deroga.valida) avvisi.push(`c'è un «deroga_durata» che non vale: ${deroga.perche}`);
  const verdetto = sopra <= 0 ? "verde" : deroga?.valida ? "deroga" : "rosso";

  // Cosa fare se è rosso: le frasi che, messe da sole in «via», bastano a stare sotto il tetto.
  const togliendo = sopra > 0
    ? dette
        .map((f) => ({ frase: f, sillabe: contaSillabe(f), stima_s: arrot(conto(dette.filter((x) => x !== f)).stima) }))
        .filter((x) => x.stima_s <= tetto)
        .sort((a, b) => a.sillabe - b.sillabe)
    : [];

  return {
    misurabile: true,
    frasi_dette: dette.length,
    frasi_tolte: frasi.length - dette.length,
    parole: dette.reduce((s, f) => s + senzaRegia(f).trim().split(/\s+/).filter(Boolean).length, 0),
    sillabe: c.sillabe,
    velocita,
    parlato_s: arrot(c.parlato),
    pause_dentro_s: arrot(c.dentro),
    pause_s: arrot(c.pause),
    scene_s: arrot(c.scene),
    coda_s: coda,
    stima_s: arrot(c.stima),
    tetto_s: tetto,
    sopra_s: arrot(sopra),
    sillabe_da_togliere: sopra > 0 ? Math.ceil(sopra * velocita) : 0,
    verdetto,
    deroga,
    avvisi,
    togliendo,
  };

  function nonMisurato(perche) {
    return { misurabile: false, perche, verdetto: "non-misurato", avvisi, deroga: valutaDeroga(copione?.deroga_durata, 0, { adessoMs }) };
  }
}

// Chi copia il testo da un documento cambia i segni senza cambiare le parole né le pause (W8, X3): l'apostrofo
// curvo vale quello dritto; le virgolette di ogni tipo non si dicono e si tolgono; ogni lineetta fra due parole
// («—», «–», « - ») vale « — »; «…» vale «...», con o senza spazio dopo. Il trattino dentro una parola resta.
const normale = (t) => senzaRegia(t).toLowerCase()
  .replace(/[’‘ʼ`´]/g, "'")
  .replace(/["«»“”„‟‹›]/g, "")
  .replace(/\s*[–—‒―]\s*|\s+-\s+/g, " — ")
  .replace(/…/g, "...").replace(/\s*\.{3,}\s*/g, "... ")
  .replace(/\s+/g, " ").trim();

/**
 * Il testo che si sta per pagare è fatto di frasi di questo copione, una dopo l'altra?
 * (In qualunque ordine e anche solo alcune: una prova di voce può dirne un pezzo.)
 * Ogni frase al massimo tante volte quante il copione la dice: il copione detto due volte costa il
 * doppio e dura il doppio di quello misurato (collaudo W3).
 */
export function testoDalCopione(testo, copione) {
  const tutte = (Array.isArray(copione?.frasi) ? copione.frasi : []).filter((f) => typeof f === "string").map(normale).filter(Boolean);
  const restano = new Map();
  for (const f of tutte) restano.set(f, (restano.get(f) || 0) + 1);
  const frasi = [...restano.keys()].sort((a, b) => b.length - a.length);
  const t = normale(testo);
  if (!t) return { ok: false, perche: "il testo è vuoto" };
  const regia = regiaStorta(testo);
  if (regia.length) return { ok: false, perche: `nel testo c'è regia che non è un tono (${[...new Set(regia)].join(" ")}): pause e velocità allungano la voce misurata` };
  let p = 0;
  while (p < t.length) {
    if (t[p] === " ") { p++; continue; }
    const f = frasi.find((x) => t.startsWith(x, p) && (p + x.length === t.length || t[p + x.length] === " "));
    if (!f) return { ok: false, perche: `«${t.slice(p, p + 60)}…» non è una frase del copione` };
    if (restano.get(f) === 0) return { ok: false, perche: `«${f.slice(0, 60)}» è detta più volte di quante la dice il copione: pagherei più voce di quella misurata` };
    restano.set(f, restano.get(f) - 1);
    p += f.length;
  }
  return { ok: true, perche: "" };
}

/**
 * Il copione di un reel del calendario (creativi/studio-social/genera-voce.mjs): una frase per scena
 * con la voce, 0,3 s fra le scene (il minimo che `allinea_durate()` lascia dopo ogni voce), e 0,4 s per
 * ogni scena: ogni pezzo pagato da solo porta con sé attacco e silenzio (vedi LA TARATURA, collaudo W2).
 */
export function copioneDelReel(reel) {
  const frasi = (Array.isArray(reel?.scene) ? reel.scene : []).map((s) => s?.voce).filter((v) => typeof v === "string" && v.trim());
  return { frasi, pausa_base: 0.3, costo_scena: COSTO_SCENA, ...(reel?.deroga_durata !== undefined ? { deroga_durata: reel.deroga_durata } : {}) };
}

function arrot(n) {
  return Math.round(n * 100) / 100;
}
function virgola(n, cifre = 2) {
  return Number(n).toFixed(cifre).replace(".", ",");
}

/** Il referto da leggere a voce: stima, tetto, e cosa fare. */
export function referto(r, nome = "il copione") {
  const righe = [];
  if (r.deroga) {
    righe.push(r.deroga.valida
      ? `📝 DEROGA FIRMATA (${r.deroga.data}): «${r.deroga.frase}» — vale fino a ${virgola(r.deroga.fino_a)} s`
      : `📝 C'è una deroga che NON vale (${r.deroga.perche}): «${r.deroga.frase || "senza frase"}»${r.deroga.data ? ` (${r.deroga.data})` : ""}`);
  }
  if (!r.misurabile) {
    righe.push(`⚪ Non ho potuto stimare la durata di ${nome}: ${r.perche}.`);
    righe.push("   Non genero niente: una durata non misurata non è un verde.");
  } else {
    // La testa dice la DURATA: il controllo del testo, se fallisce, ha la sua riga più sotto.
    const durata = r.sopra_s <= 0 ? "verde" : r.deroga?.valida ? "deroga" : "rosso";
    const testa = durata === "verde"
      ? `✅ Durata stimata di ${nome}: ${virgola(r.stima_s)} s · tetto ${virgola(r.tetto_s, 1)} s → sotto il tetto di ${virgola(-r.sopra_s)} s`
      : durata === "deroga"
        ? `🟠 Durata stimata di ${nome}: ${virgola(r.stima_s)} s · tetto ${virgola(r.tetto_s, 1)} s → sopra di ${virgola(r.sopra_s)} s, passa SOLO per la deroga qui sopra`
        : `🔴 Durata stimata di ${nome}: ${virgola(r.stima_s)} s · tetto ${virgola(r.tetto_s, 1)} s → ROSSO, ${virgola(r.sopra_s)} s di troppo`;
    righe.push(testa);
    righe.push(`   ${r.frasi_dette} frasi dette (${r.frasi_tolte} in «via»), ${r.parole} parole, ${r.sillabe} sillabe ÷ ${virgola(r.velocita)} al secondo = ${virgola(r.parlato_s)} s di voce · pause dentro le frasi ${virgola(r.pause_dentro_s)} s · pause fra le frasi ${virgola(r.pause_s)} s${r.scene_s ? ` · attacco e silenzio di ${r.frasi_dette} scene ${virgola(r.scene_s)} s` : ""} · coda ${virgola(r.coda_s, 1)} s`);
    if (durata === "rosso") {
      righe.push(`   Cosa fare: togli almeno ${r.sillabe_da_togliere} sillabe (circa ${Math.ceil(r.sillabe_da_togliere / 1.8)} parole), oppure metti una frase in «via».`);
      if (r.togliendo.length) {
        righe.push("   Da sola in «via» basta una di queste:");
        for (const x of r.togliendo.slice(0, 3)) righe.push(`     · «${x.frase}» → ${virgola(x.stima_s)} s`);
      } else righe.push("   Nessuna frase da sola basta: servono più tagli.");
      righe.push("   Non genero niente. L'unica via d'uscita è un campo «deroga_durata» nel copione, con la frase di Nicola, la data e l'ora, e «fino_a».");
    }
  }
  if (r.testo && !r.testo.ok) {
    righe.push(`⚪ Il testo che sto per pagare non viene da questo copione: ${r.testo.perche}.`);
    righe.push("   Misurerei un copione e ne pagherei un altro: non genero niente finché testo e copione non dicono le stesse frasi.");
  }
  for (const a of r.avvisi || []) righe.push(`   ⚠️ ${a}`);
  return righe.join("\n");
}

export function codice(r) {
  if (!r.misurabile) return 2;
  if (r.verdetto === "rosso") return 1;
  if (r.testo && !r.testo.ok) return 2;
  return r.verdetto === "verde" || r.verdetto === "deroga" ? 0 : 2;
}

/**
 * Il controllo completo che fa chi sta per pagare: legge il copione, stima, confronta il testo.
 * Ritorna { codice: 0|1|2, referto, r }. Lo usano il comando qui sotto, voce.mjs e genera-voce.mjs.
 */
export function controllaPrimaDiPagare(percorso, { testo, tetto = TETTO, adessoMs = Date.now() } = {}) {
  const nome = basename(String(percorso ?? "copione"));
  let copione;
  try {
    copione = JSON.parse(readFileSync(percorso, "utf8"));
  } catch (e) {
    const r = { misurabile: false, perche: `non riesco a leggere ${percorso} (${e.code || e.message})`, verdetto: "non-misurato", avvisi: [], deroga: null };
    return { codice: 2, referto: referto(r, nome), r };
  }
  if (!Number.isFinite(tetto) || tetto <= 0) {
    const r = { misurabile: false, perche: `il tetto «${tetto}» non è un numero di secondi`, verdetto: "non-misurato", avvisi: [], deroga: null };
    return { codice: 2, referto: referto(r, nome), r };
  }
  const r = stimaDurata(copione, { tetto, adessoMs });
  if (testo !== undefined) {
    // Il testo che si paga deve venire dal copione misurato. Se il copione è già rosso resta rosso
    // (e lo dico insieme); se è verde, un testo che non viene da lì vuol dire «non ho misurato».
    const t = testoDalCopione(testo, copione);
    r.testo = t;
    if (!t.ok && r.verdetto !== "rosso") r.verdetto = "non-misurato";
  }
  return { codice: codice(r), referto: referto(r, nome), r };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2);
  const valore = (nome) => { const i = arg.indexOf(nome); return i >= 0 ? arg[i + 1] : undefined; };
  const json = arg.includes("--json");
  const testo = valore("--testo");
  const tettoArg = valore("--tetto");
  const percorso = arg.find((a, i) => !a.startsWith("--") && !["--testo", "--tetto"].includes(arg[i - 1]));
  if (!percorso) {
    console.error("Uso: node cervello/durata-copione.mjs <copione.json> [--json] [--testo \"<testo>\"] [--tetto 29.5]");
    process.exit(2);
  }
  const esito = controllaPrimaDiPagare(percorso, { testo, tetto: tettoArg === undefined ? TETTO : Number(tettoArg) });
  console.log(json ? JSON.stringify(esito.r, null, 1) : esito.referto);
  process.exit(esito.codice);
}
