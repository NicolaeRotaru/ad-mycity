#!/usr/bin/env node
// 🧾 IL FOGLIO DELLA VISITA DICE SOLO QUELLO CHE È VERO OGGI — il controllo della squadra conquista negozi.
// 🟢 Sola lettura: NON scrive nel vault, NON fa git. Legge il registro dei fatti e i fogli della visita.
//
// PERCHÉ ESISTE. Il 3/12/2026 il collaudo della squadra nuova ha fatto un foglio di visita vero, per una
// macelleria storica di Stradone Farnese. Seguendo i mansionari in modo normale, il foglio stava per
// dire al banco un contributo dello Stato chiuso a luglio e una garanzia «primo ordine in 72 ore» mai
// firmata. Avrebbe proposto anche le prenotazioni di Natale, che la prima ondata non ha. Il materiale
// più comodo da copiare era vecchio: il kit di vendite di giugno, la stampa tascabile di luglio con
// «abbonamento 50€/mese». Il guardiano dei fatti non lo vedeva: cerca frasi precise, non questi casi.
//
// COSA GUARDA. Il foglio è quello che Nicola legge in macchina prima di entrare: ogni riga può finire
// detta a un titolare. Quindi, frase per frase:
//   ① una percentuale detta come «nostra» deve essere quella di `pricing.commissione`;
//   ② un canone al mese deve essere uno dei tre di `pricing.abbonamento`;
//   ③ bandi e contributi: oggi nessuno è aperto (`negozi.prima-ondata`), quindi non si nominano;
//   ④ una garanzia non firmata non si promette (le leve fuori listino sono 🔴);
//   ⑤ quello che la prima ondata non ha (prenotazioni, caparra, ordini che si ripetono) non si propone.
// Una frase che lo nega («nessun bando è aperto», «le prenotazioni non ci sono ancora») è giusta.
//
// USO:
//   node cervello/kit-visita-check.mjs                 -> guarda tutti i fogli in consegne/vendite/
//   node cervello/kit-visita-check.mjs <file> [...]    -> guarda solo quei file (prima di consegnarne uno)
//   node cervello/kit-visita-check.mjs --json
// EXIT: 0 = nessuna frase sbagliata · 1 = almeno una · 2 = il registro non si legge (un controllo cieco
// non è un verde).

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRO = join(RADICE, "MyCity-Vault/90-Memoria-AI/registro-fatti.json");
const CARTELLA = join(RADICE, "consegne/vendite");

/** Dal registro, i tre numeri che servono. Pura: una prova la gira su un registro finto. */
export function fattiDalRegistro(registro) {
  const fatti = Array.isArray(registro?.fatti) ? registro.fatti : [];
  const valore = (id) => String(fatti.find((f) => f?.id === id)?.valore ?? "");
  const comm = valore("pricing.commissione").match(/(\d{1,2})\s*%/);
  // Solo la frase del listino in vigore: i prezzi vecchi tra parentesi («dal 27/11 erano…») restano fuori.
  const listino = valore("pricing.abbonamento").split("(")[0];
  const canoni = [...listino.matchAll(/(?:Base|Business|Premium)\s+(\d{2,4})\s*euro/gi)].map((m) => Number(m[1]));
  return {
    commissione: comm ? Number(comm[1]) : null,
    canoni,
    nessunBando: /nessun bando è aperto/i.test(valore("negozi.prima-ondata")),
    // «Stare su MyCity: 0 € al mese» è giusto finché il registro dice che MyCity è gratuita.
    gratuita: /gratuit/i.test(valore("pricing.mycity_gratuita")),
  };
}

const CONCORRENTI = /\b(glovo|deliveroo|just ?eat|uber|amazon|thefork|ebay|agenzi[ae]|piattaform[ae] di consegna|altr[ie] piattaform)/i;
const NOSTRA = /\b(mycity|noi|prendiamo|tratteniamo|sul venduto|commission[ei]|percentuale|ci paga|paga a noi)\b/i;
const NEGAZIONE = /\b(nessun[oa]?|non|niente|mai|neanche|nemmeno|neppure|fuori dalla prima ondata|ancora no)\b/i;
const FIRMATA = /(firma di nicola|firmat[ao] da nicola|🔴|non (è|sono) autorizzat|nessuna leva)/i;

/**
 * La negazione vale solo se tocca la parola: subito prima («nessun bando», «non le garantisco») o subito
 * dopo («le prenotazioni non ci sono»). Un «non» lontano non salva la frase: «io non sparisco dopo la
 * firma: le garantisco il primo ordine» resta una garanzia.
 */
function negata(t, re) {
  const m = re.exec(t);
  if (!m) return false;
  const prima = t.slice(Math.max(0, m.index - 14), m.index);
  const dopo = t.slice(m.index + m[0].length, m.index + m[0].length + 12);
  return NEGAZIONE.test(prima) || /^\W{0,3}(non|ancora no)\b/i.test(dopo);
}

/** Il testo diviso in frasi, con il numero di riga dove comincia ognuna. */
function frasi(testo) {
  const out = [];
  String(testo || "").split("\n").forEach((riga, i) => {
    for (const pezzo of riga.split(/(?<=[.!?»])\s+|\s+[·|]\s+/)) {
      if (pezzo.trim()) out.push({ riga: i + 1, testo: pezzo.trim() });
    }
  });
  return out;
}

/** Le frasi sbagliate di un foglio. Pura: `fatti` viene da `fattiDalRegistro`. */
export function difettiKitVisita(testo, fatti) {
  const difetti = [];
  const segna = (f, regola, perche) => difetti.push({ riga: f.riga, regola, frase: f.testo.slice(0, 160), perche });
  for (const f of frasi(testo)) {
    const t = f.testo;
    // ① la nostra percentuale
    // Pezzo per pezzo: «Glovo prende il 30%, noi prendiamo il 10-15%» mette insieme il concorrente e noi.
    const sbagliati = [];
    for (const pezzo of t.split(/[,;:?]/)) {
      if (!NOSTRA.test(pezzo) || CONCORRENTI.test(pezzo) || fatti.commissione == null) continue;
      const numeri = [...pezzo.matchAll(/(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s*%/g)].flatMap((m) => [m[1], m[2]].filter(Boolean).map(Number));
      sbagliati.push(...numeri.filter((n) => n !== fatti.commissione));
    }
    if (sbagliati.length) segna(f, "percentuale", `il registro dice ${fatti.commissione}%, qui c'è ${sbagliati.join(" e ")}%`);
    // ② il canone al mese
    for (const m of t.matchAll(/(\d{1,4})\s*(?:€|euro)\s*(?:\/\s*mese|al mese|mensil[ei]|ogni mese)/gi)) {
      const n = Number(m[1]);
      if (fatti.canoni.length && !fatti.canoni.includes(n) && !(n === 0 && fatti.gratuita) && !negata(t, new RegExp(m[0].replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")))) {
        segna(f, "canone", `i canoni del registro sono ${fatti.canoni.join(", ")} euro al mese, qui c'è ${n}`);
      }
    }
    // ③ bandi e contributi
    const BANDO = /\b(band[oi]|contribut[oi]|fondo perduto)\b/i;
    if (BANDO.test(t) && fatti.nessunBando && !negata(t, BANDO)) {
      segna(f, "bando", "oggi nessun bando è aperto (negozi.prima-ondata): non si nomina al banco");
    }
    // ④ garanzie non firmate
    const GARANZIA = /(garantisc|garantiamo|garanzia|\b\d+\s*ore\b.*\bprimo ordine|\bprimo ordine\b.*\b\d+\s*ore\b)/i;
    if (GARANZIA.test(t) && !FIRMATA.test(t) && !negata(t, GARANZIA)) {
      segna(f, "garanzia", "una garanzia è una leva 🔴: si promette solo con la firma di Nicola, e oggi nessuna è firmata");
    }
    // ⑤ quello che la prima ondata non ha
    const FUORI = /\b(prenotazion[ei]|prenota(re|te)? i tagli|caparra|ordini che si ripetono)\b/i;
    if (FUORI.test(t) && !negata(t, FUORI)) {
      segna(f, "prima-ondata", "fuori dalla prima ondata (negozi.prima-ondata): non si propone come se ci fosse");
    }
  }
  return difetti;
}

function fogliDaGuardare(argomenti) {
  if (argomenti.length) return argomenti.map((a) => resolve(a));
  if (!existsSync(CARTELLA)) return [];
  return readdirSync(CARTELLA).filter((n) => /kit-visita.*\.md$/.test(n)).map((n) => join(CARTELLA, n));
}

function main() {
  const json = process.argv.includes("--json");
  const argomenti = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  let fatti;
  try {
    fatti = fattiDalRegistro(JSON.parse(readFileSync(REGISTRO, "utf8")));
  } catch (e) {
    console.error(`⛔ registro dei fatti illeggibile: ${e.message}`);
    process.exit(2);
  }
  if (fatti.commissione == null || !fatti.canoni.length) {
    console.error("⛔ dal registro non escono la commissione o i canoni: il controllo sarebbe cieco, non verde.");
    process.exit(2);
  }
  const fogli = fogliDaGuardare(argomenti);
  const esito = fogli.map((p) => ({ file: p.replace(RADICE + "/", ""), difetti: difettiKitVisita(readFileSync(p, "utf8"), fatti) }));
  const tot = esito.reduce((s, e) => s + e.difetti.length, 0);
  if (json) {
    console.log(JSON.stringify({ fatti, fogli: esito.length, difetti: tot, esito }, null, 2));
  } else {
    console.log(`🧾 FOGLI DELLA VISITA — registro: ${fatti.commissione}% sul venduto, canoni ${fatti.canoni.join("/")} euro, bandi aperti: ${fatti.nessunBando ? "nessuno" : "da rileggere"}`);
    if (!fogli.length) console.log("⚪ nessun foglio della visita da guardare (consegne/vendite/*kit-visita*.md): niente esaminato, quindi niente verde.");
    for (const e of esito) {
      console.log(`${e.difetti.length ? "❌" : "✅"} ${e.file} — ${e.difetti.length} frasi da correggere`);
      for (const d of e.difetti) console.log(`   riga ${d.riga} · ${d.regola}: ${d.perche}\n      «${d.frase}»`);
    }
  }
  process.exit(tot ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
