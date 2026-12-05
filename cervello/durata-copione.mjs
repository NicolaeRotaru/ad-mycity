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
//   + le pause fra le frasi dette (`pausa[frase]`, se manca `pausa_base`, se manca 0,30 come parlato.py)
//   + 0,9 s di coda (parlato.py chiude con 0,12 s di dissolvenza e 0,7 s d'aria).
// Se la stima supera il tetto di 29,5 s è rosso: chi la chiama (prova-voce.sh) non genera niente.
// Con `--testo` controlla anche che il testo che si sta per pagare sia fatto di frasi di QUEL
// copione: altrimenti si misurerebbe un copione e se ne pagherebbe un altro.
//
// LE SILLABE. Gruppi di vocali, «MyCity» contato come «maisiti»: la stessa regola di `sillabe()` in
// parlato.py, e la stessa con cui è stata misurata la velocità. Non è la sillabazione della
// grammatica («gennaio» fa 2, non 3; niente sinalefe fra le parole): conta una sillaba per ogni
// gruppo di vocali, e la velocità è tarata su quel conto, quindi le due cose vanno insieme.
// In più delle vocali di parlato.py conto anche á í ú â ê î ô û (rare): una vocale in più alza la
// stima, mai la abbassa.
//
// LA TARATURA (misurata il 5/12/2026 sera, sulle voci vere del repo).
//   · Velocità 5,42 sillabe al secondo: la voce standard, `creativi/studio-social/voci/
//     mc-2026-12-07-campagna-parlato/battute.json` (13 frasi, 136 sillabe in 25,09 s di parlato).
//     ⚠️ È anche l'unica voce con i tempi frase per frase: sul totale delle sillabe la prova è
//     circolare. Per frase l'errore medio è 0,21 s (da −0,38 a +0,37 s, da −29% a +20%): le frasi
//     corte rallentano, quelle medie corrono. Sul reel intero (copione F) la stima dà 29,47 s e il
//     montato vero 29,14 s: +0,33 s.
//   · Controprova indipendente, stessa voce A ma presa del 4/12 a pezzi (`mc-2026-12-07-campagna-
//     voceA/durate.json`): 129 sillabe in 26,91 s, la stima sta SOTTO di 1,2-1,6 s (circa −5%). Una
//     lettura più lenta della voce standard può sforare anche con la stima verde: il margine del
//     tetto (29,5 contro 30) copre circa l'1,7%.
//   · 5,42 è anche il valore più prudente che non dà un falso rosso sul solo reel vero: con 5,41 il
//     copione F, approvato da Nicola e montato a 29,14 s, uscirebbe rosso. Il tetto 29,5 non è una
//     misura: è la scelta della lezione, mezzo secondo sotto lo standard.
//
// LA SOLA VIA D'USCITA. Un campo `deroga_durata` nel copione:
//   "deroga_durata": { "frase": "<la frase di Nicola, parola per parola>", "data": "AAAA-MM-GG HH:MM",
//                      "fino_a": 31.5 }   ← facoltativo: se c'è, la deroga vale solo fino a quei secondi
// Senza frase o senza data e ora la deroga non vale. Se c'è, il comando la stampa SEMPRE, anche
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
//       testo che non viene dal copione: se la durata è già rossa resta 1, e lo dico insieme).
//       Zero frasi misurate non è un verde.

import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const VELOCITA = 5.42; // sillabe al secondo, voce standard (vedi LA TARATURA)
export const CODA = 0.9; // secondi dopo l'ultima parola
export const TETTO = 29.5; // secondi: mezzo secondo sotto lo standard dei 30
export const PAUSA_BASE = 0.3; // la stessa di parlato.py quando il copione non la dice

const VOCALI = /[aeiouàèéìòóùáíúâêîôû]+/g;
const NON_CONTABILI = /[0-9%€$£&@+=#*/\\]/;

/** Toglie la regia fra parentesi quadre («[serious]»): non si dice. */
export function senzaRegia(testo) {
  return String(testo ?? "").replace(/\[[^\]]*\]/g, " ");
}

/** Sillabe di una frase: gruppi di vocali, come `sillabe()` di parlato.py (almeno 1). */
export function contaSillabe(testo) {
  const t = senzaRegia(testo).toLowerCase().replace(/mycity/g, "maisiti");
  return Math.max(1, (t.match(VOCALI) || []).length);
}

/** Una deroga vale solo con la frase di Nicola e con data e ora; se dice `fino_a`, solo fin lì. */
export function valutaDeroga(deroga, stima) {
  if (deroga === undefined || deroga === null) return null;
  const frase = typeof deroga?.frase === "string" ? deroga.frase.trim() : "";
  const data = typeof deroga?.data === "string" ? deroga.data.trim() : "";
  const fino = deroga?.fino_a;
  if (!frase) return { valida: false, perche: "manca la frase di Nicola", frase, data };
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(data)) return { valida: false, perche: "manca la data con l'ora (AAAA-MM-GG HH:MM)", frase, data };
  if (fino !== undefined && !(typeof fino === "number" && Number.isFinite(fino))) return { valida: false, perche: "«fino_a» non è un numero di secondi", frase, data };
  if (typeof fino === "number" && stima > fino) return { valida: false, perche: `la stima ${virgola(stima)} s supera i ${virgola(fino)} s concessi`, frase, data, fino_a: fino };
  return { valida: true, perche: "", frase, data, ...(typeof fino === "number" ? { fino_a: fino } : {}) };
}

/**
 * La stima pura: nessun file, nessun servizio. Riceve il copione già letto.
 * Ritorna { misurabile, perche?, frasi_dette, sillabe, parlato_s, pause_s, coda_s, stima_s, tetto_s,
 *           sopra_s, verdetto: "verde"|"rosso"|"deroga"|"non-misurato", deroga, avvisi, togliendo }.
 */
export function stimaDurata(copione, { velocita = VELOCITA, coda = CODA, tetto = TETTO } = {}) {
  const avvisi = [];
  const frasi = Array.isArray(copione?.frasi) ? copione.frasi : null;
  if (!frasi) return nonMisurato("il copione non ha l'elenco «frasi»");
  const via = new Set(Array.isArray(copione.via) ? copione.via : []);
  for (const v of via) if (!frasi.includes(v)) avvisi.push(`in «via» c'è una frase che non è nel copione: «${v}» (non toglie niente)`);
  const pausa = copione.pausa && typeof copione.pausa === "object" ? copione.pausa : {};
  for (const k of Object.keys(pausa)) if (!frasi.includes(k)) avvisi.push(`in «pausa» c'è una frase che non è nel copione: «${k}» (parlato.py la ignora)`);
  const base = typeof copione.pausa_base === "number" ? copione.pausa_base : PAUSA_BASE;
  const dette = frasi.filter((f) => typeof f === "string" && !via.has(f));
  if (!dette.length) return nonMisurato("nessuna frase da dire: zero frasi misurate non è un verde");
  const strane = dette.filter((f) => NON_CONTABILI.test(senzaRegia(f)));
  if (strane.length) return nonMisurato(`cifre o simboli che non so contare in sillabe: ${strane.map((f) => `«${f}»`).join(", ")}. Scrivili in lettere, come si dicono`);

  const conto = (elenco) => {
    const sillabe = elenco.reduce((s, f) => s + contaSillabe(f), 0);
    const pause = elenco.slice(0, -1).reduce((s, f) => s + (typeof pausa[f] === "number" ? pausa[f] : base), 0);
    const parlato = sillabe / velocita;
    return { sillabe, parlato, pause, stima: parlato + pause + coda };
  };
  const c = conto(dette);
  const sopra = c.stima - tetto;
  const deroga = valutaDeroga(copione.deroga_durata, c.stima);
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
    pause_s: arrot(c.pause),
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
    return { misurabile: false, perche, verdetto: "non-misurato", avvisi, deroga: valutaDeroga(copione?.deroga_durata, 0) };
  }
}

const normale = (t) => senzaRegia(t).toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Il testo che si sta per pagare è fatto di frasi di questo copione, una dopo l'altra?
 * (In qualunque ordine e anche solo alcune: una prova di voce può dirne un pezzo.)
 */
export function testoDalCopione(testo, copione) {
  const frasi = (Array.isArray(copione?.frasi) ? copione.frasi : []).map(normale).filter(Boolean).sort((a, b) => b.length - a.length);
  const t = normale(testo);
  if (!t) return { ok: false, perche: "il testo è vuoto" };
  let p = 0;
  while (p < t.length) {
    if (t[p] === " ") { p++; continue; }
    const f = frasi.find((x) => t.startsWith(x, p) && (p + x.length === t.length || t[p + x.length] === " "));
    if (!f) return { ok: false, perche: `«${t.slice(p, p + 60)}…» non è una frase del copione` };
    p += f.length;
  }
  return { ok: true, perche: "" };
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
      ? `📝 DEROGA FIRMATA (${r.deroga.data}): «${r.deroga.frase}»${r.deroga.fino_a !== undefined ? ` — vale fino a ${virgola(r.deroga.fino_a)} s` : ""}`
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
    righe.push(`   ${r.frasi_dette} frasi dette (${r.frasi_tolte} in «via»), ${r.parole} parole, ${r.sillabe} sillabe ÷ ${virgola(r.velocita)} al secondo = ${virgola(r.parlato_s)} s di voce · pause ${virgola(r.pause_s)} s · coda ${virgola(r.coda_s, 1)} s`);
    if (durata === "rosso") {
      righe.push(`   Cosa fare: togli almeno ${r.sillabe_da_togliere} sillabe (circa ${Math.ceil(r.sillabe_da_togliere / 1.8)} parole), oppure metti una frase in «via».`);
      if (r.togliendo.length) {
        righe.push("   Da sola in «via» basta una di queste:");
        for (const x of r.togliendo.slice(0, 3)) righe.push(`     · «${x.frase}» → ${virgola(x.stima_s)} s`);
      } else righe.push("   Nessuna frase da sola basta: servono più tagli.");
      righe.push("   Non genero niente. L'unica via d'uscita è un campo «deroga_durata» nel copione, con la frase di Nicola, la data e l'ora.");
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2);
  const valore = (nome) => { const i = arg.indexOf(nome); return i >= 0 ? arg[i + 1] : undefined; };
  const json = arg.includes("--json");
  const testo = valore("--testo");
  const tettoArg = valore("--tetto");
  const percorso = arg.find((a, i) => !a.startsWith("--") && !["--testo", "--tetto"].includes(arg[i - 1]));
  const esci = (r, nome) => {
    if (json) console.log(JSON.stringify(r, null, 1));
    else console.log(referto(r, nome));
    process.exit(codice(r));
  };
  if (!percorso) {
    console.error("Uso: node cervello/durata-copione.mjs <copione.json> [--json] [--testo \"<testo>\"] [--tetto 29.5]");
    process.exit(2);
  }
  let copione;
  try {
    copione = JSON.parse(readFileSync(percorso, "utf8"));
  } catch (e) {
    esci({ misurabile: false, perche: `non riesco a leggere ${percorso} (${e.code || e.message})`, verdetto: "non-misurato", avvisi: [], deroga: null }, basename(String(percorso)));
  }
  const tetto = tettoArg === undefined ? TETTO : Number(tettoArg);
  if (!Number.isFinite(tetto) || tetto <= 0) esci({ misurabile: false, perche: `il tetto «${tettoArg}» non è un numero di secondi`, verdetto: "non-misurato", avvisi: [], deroga: null }, basename(percorso));
  const r = stimaDurata(copione, { tetto });
  if (testo !== undefined) {
    // Il testo che si paga deve venire dal copione misurato. Se il copione è già rosso resta rosso
    // (e lo dico insieme); se è verde, un testo che non viene da lì vuol dire «non ho misurato».
    const t = testoDalCopione(testo, copione);
    r.testo = t;
    if (!t.ok && r.verdetto !== "rosso") r.verdetto = "non-misurato";
  }
  esci(r, basename(percorso));
}
