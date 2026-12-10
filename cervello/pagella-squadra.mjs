#!/usr/bin/env node
// 🧑‍💼 LA PAGELLA DELLA SQUADRA — ogni senior uno per uno, misurato dai file e non a impressione.
//
// PERCHÉ ESISTE (Nicola, 9/12/2026: «risolvi tutte le undici cose che oggi non fanno i senior»).
// L'audit del 9/12 aveva trovato undici difetti, e quasi tutti avevano la stessa radice: nessuno
// guardava la squadra senior per senior. Questo programma è lo strumento del capo del personale:
// legge i quaderni (con il loro archivio), l'organigramma, la panchina, le sentinelle, la Sala
// Operativa, i voti rifatti da lui e il file del gusto di Nicola, e dice per ognuno cosa non va.
//
// Le misure, una per ciascuno dei difetti che si possono contare:
//   ① chi lavora: senior con almeno un esito negli ultimi 30 giorni (il numero del capo in OKR-Squadra)
//   ② i motori di soldi fermi da più di 30 giorni
//   ③ la quota dell'AD: quanti esiti dell'ultimo mese li ha scritti l'AD invece che un senior
//   ④ lo scarto fra il voto che il senior si è dato e quello rifatto dal capo (voti-indipendenti.json)
//   ⑤ l'impatto dichiarato: quanti esiti hanno un numero nell'«atteso»
//   ⑥ le sentinelle: quanti senior hanno un allarme che li fa partire da soli
//   ⑦ la Sala Operativa: giorni dall'ultima riga
//   ⑧ il gusto di Nicola: verdetti per mestiere nel TASTE-FILE
//   ⑨ i quaderni più grandi di 20 KB (memoria morta riletta a ogni chiamata)
//
// Uso:
//   node cervello/pagella-squadra.mjs            # la pagella in parole
//   node cervello/pagella-squadra.mjs --json     # per il capo del personale e per il Pannello
// Sola lettura. Non fallisce mai (exit 0): misura, non blocca.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { elencoSenior, radiceRepo } from "./prompt-senior.mjs";
import { ORGANIGRAMMA } from "./deferral-agenti.mjs";
import { leggiScorecard, LETTERE, impattoDichiarato } from "./scorecard-rubrica.mjs";

export { impattoDichiarato };
import { giorniDa, motoriDiSoldi, panchinaDiOggi, PANCHINA, GIORNI_MOTORE_FERMO } from "./turno-senior.mjs";

export const VOTI_INDIPENDENTI = "MyCity-Vault/90-Memoria-AI/voti-indipendenti.json";
export const SENTINELLE = "cervello/sentinelle.md";
export const SALA = "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md";
export const GUSTO = "MyCity-Vault/07-Agenti/TASTE-FILE-NICOLA.md";
export const SOGLIA_KB = 20;
/** Su quanti esiti recenti si misurano voto e impatto: la forma di adesso, non la media della vita. */
export const ULTIMI = 10;

const leggi = (p) => {
  try {
    return readFileSync(p, "utf8");
  } catch {
    return null;
  }
};

// Con o senza trattino: qa-designer scrive gli esiti senza (collaudo del 9/12, 18 esiti che la pagella non vedeva).
const RE_ESITO = /^\s*(?:[-*]\s+)?(\d{4}-\d{2}-\d{2})(?:\s+(\d{2}:\d{2}))?\s*·\s*(.+)$/;

/**
 * Gli esiti di un testo (quaderno o archivio), il più recente per primo.
 * @returns {{data:string, ora:string, contesto:string, voto:object, atteso:string, impatto:boolean, riga:string}[]}
 */
export function esitiDi(testo) {
  const fuori = [];
  for (const r of String(testo ?? "").split("\n")) {
    const m = r.match(RE_ESITO);
    if (!m) continue;
    const corpo = m[3];
    const pezzoVoto = (corpo.match(/\bV[1-5]\s+C[1-5]\s+A[1-5]\s+K[1-5]\s+I[1-5]\s+M[1-5]\s+E[1-5]\b/) || [])[0] || "";
    const atteso = ((corpo.match(/·\s*atteso\s*:?\s+(.*?)(?:\s*→|\s*·\s*reale\b|$)/i) || [])[1] || "").trim();
    const contesto = corpo.split(" · ")[0].trim();
    fuori.push({
      data: m[1],
      ora: m[2] || "",
      contesto,
      nascita: rigaDiNascita(contesto),
      notizia: rispostaAllaNotizia(corpo),
      voto: leggiScorecard(pezzoVoto),
      atteso,
      impatto: impattoDichiarato(atteso),
      riga: r.trim(),
    });
  }
  return fuori.sort((a, b) => (a.data + a.ora < b.data + b.ora ? 1 : a.data + a.ora > b.data + b.ora ? -1 : 0));
}

/**
 * La riga di nascita non è un lavoro: la scrive l'AD quando crea il senior. Il 9/12 il capo del
 * personale ha trovato che 11 dei 45 «al lavoro nel mese» avevano solo quella: i veri erano 34.
 */
export function rigaDiNascita(contesto) {
  return /^(nascita|nasce|nato|nata)\b/i.test(String(contesto || "").trim()) || /riga di nascita/i.test(String(contesto || ""));
}

/**
 * La risposta a una notizia (cervello/notizia.mjs) prova che il senior si accende quando lo chiamano, non
 * che ha lavorato nel mese: il capo del personale, 10/12, la vuole in una colonna a parte, se no il numero
 * «chi lavora» sale senza che nessuno lavori di più. La riconosce dal tag #notizia (o #notizia-n-…).
 */
export function rispostaAllaNotizia(corpo) {
  return /(^|\s)#notizia(-n-[0-9a-f]+)?(?=\s|$)/i.test(String(corpo || ""));
}

/** Quaderno + tutti i suoi archivi: la storia intera, per contare senza perdere la parte potata. */
export function storiaDi(nome, radice) {
  const pezzi = [leggi(join(radice, "memoria-squadra", `${nome}.md`)) || ""];
  const dir = join(radice, "memoria-squadra", "archivio");
  if (existsSync(dir)) for (const f of readdirSync(dir).sort()) if (f.startsWith(`${nome}-fino-al-`)) pezzi.push(leggi(join(dir, f)) || "");
  return pezzi.join("\n");
}

/**
 * I senior che hanno almeno una sentinella, dalla colonna «Reparto» delle tabelle di sentinelle.md.
 * Una cella come «finanza/AD» o «capo-del-personale, builder-automazioni» conta per ognuno.
 */
export function senioriConSentinella(testo, senior) {
  const nomi = new Set(senior);
  const fuori = new Set();
  for (const r of String(testo ?? "").split("\n")) {
    if (!r.trim().startsWith("|")) continue;
    const celle = r.split("|").map((c) => c.trim());
    const cella = celle[3] || "";
    for (const pezzo of cella.split(/[\/,+&]| e /)) {
      const k = pezzo.replace(/[@*`]/g, "").trim().toLowerCase();
      if (nomi.has(k)) fuori.add(k);
    }
  }
  return fuori;
}

/** Giorni dall'ultima riga datata della Sala Operativa (null se la Sala non c'è o non ha date). */
export function giorniSala(testo, oggi) {
  let ultima = null;
  for (const m of String(testo ?? "").matchAll(/^\s*[-*]\s+(\d{4}-\d{2}-\d{2})/gm)) if (!ultima || m[1] > ultima) ultima = m[1];
  return ultima ? { ultima, giorni: giorniDa(ultima, oggi) } : null;
}

/** I verdetti di Nicola per mestiere, dal log del TASTE-FILE. */
export function gustoPerMestiere(testo) {
  const per = {};
  for (const m of String(testo ?? "").matchAll(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} · \[([a-z][a-z0-9-]*)\]/gm)) per[m[1]] = (per[m[1]] || 0) + 1;
  return per;
}

/**
 * Lo scarto fra il voto del senior e quello rifatto dal capo del personale.
 * Positivo = il senior si è dato più di quanto meritava.
 * @param {string|null} testoJson  voti-indipendenti.json
 */
export function scartiVoti(testoJson) {
  let voti = [];
  try {
    voti = JSON.parse(testoJson || "{}").voti || [];
  } catch {
    voti = [];
  }
  const perSenior = {};
  const perAsse = Object.fromEntries(LETTERE.map((l) => [l, []]));
  const tutti = [];
  for (const v of voti) {
    const s = leggiScorecard(v.voto_senior);
    const c = leggiScorecard(v.voto_capo);
    if (!s.ok || !c.ok || !v.senior) continue;
    const d = Math.round((s.media - c.media) * 100) / 100;
    (perSenior[v.senior] ||= []).push(d);
    tutti.push(d);
    for (const l of LETTERE) perAsse[l].push(s.voti[l] - c.voti[l]);
  }
  const media = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null);
  return {
    rivisti: tutti.length,
    scartoMedio: media(tutti),
    perSenior: Object.fromEntries(Object.entries(perSenior).map(([k, xs]) => [k, { rivisti: xs.length, scarto: media(xs) }])),
    perAsse: Object.fromEntries(LETTERE.map((l) => [l, media(perAsse[l])])),
  };
}

const sottrai = (oggi, n) => new Date(Date.parse(`${oggi}T00:00:00Z`) - n * 86400000).toISOString().slice(0, 10);
const mediaDi = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null);

/**
 * La pagella intera.
 * @param {{radice?:string, oggi?:string}} opz
 */
export function pagellaSquadra(opz = {}) {
  const radice = opz.radice || radiceRepo();
  const oggi = opz.oggi || new Date().toISOString().slice(0, 10);
  const limite = sottrai(oggi, 30);
  const senior = elencoSenior(radice);
  const motori = motoriDiSoldi(leggi(join(radice, ORGANIGRAMMA)), senior);
  const panchina = panchinaDiOggi(leggi(join(radice, PANCHINA)), oggi);
  const conSentinella = senioriConSentinella(leggi(join(radice, SENTINELLE)), senior);
  const scarti = scartiVoti(leggi(join(radice, VOTI_INDIPENDENTI)));

  const schede = [];
  for (const key of senior) {
    const esiti = esitiDi(storiaDi(key, radice));
    const recenti = esiti.slice(0, ULTIMI);
    const tipizzati = recenti.filter((e) => e.voto.ok);
    const pQ = join(radice, "memoria-squadra", `${key}.md`);
    const kb = existsSync(pQ) ? Math.round(statSync(pQ).size / 1024) : 0;
    const ultimo = esiti[0]?.data || null;
    const s = {
      key,
      motore: motori.includes(key),
      panchina: panchina.attivi.has(key),
      sentinella: conSentinella.has(key),
      ultimo,
      giorniFermo: ultimo ? giorniDa(ultimo, oggi) : null,
      esiti: esiti.length,
      esiti30: esiti.filter((e) => e.data >= limite).length,
      lavori30: esiti.filter((e) => e.data >= limite && !e.nascita && !e.notizia).length,
      notizie30: esiti.filter((e) => e.data >= limite && e.notizia).length,
      voto: mediaDi(tipizzati.map((e) => e.voto.media)),
      impattoI: mediaDi(tipizzati.map((e) => e.voto.voti.I)),
      conImpatto: recenti.filter((e) => e.impatto).length,
      misurati: recenti.length,
      kb,
      scarto: scarti.perSenior[key]?.scarto ?? null,
      problemi: [],
    };
    if (s.panchina) s.problemi.push("in panchina");
    else if (!ultimo) s.problemi.push("mai un esito");
    else if (!esiti.some((e) => !e.nascita)) s.problemi.push("solo la riga di nascita");
    else if (s.giorniFermo > 30) s.problemi.push(`fermo da ${s.giorniFermo} giorni`);
    if (s.motore && ultimo && s.giorniFermo > GIORNI_MOTORE_FERMO) s.problemi.push("motore di soldi fermo");
    if (s.misurati >= 3 && s.conImpatto / s.misurati < 0.5) s.problemi.push(`impatto non dichiarato in ${s.misurati - s.conImpatto} esiti su ${s.misurati}`);
    if (kb > SOGLIA_KB) s.problemi.push(`quaderno di ${kb} KB`);
    if (s.scarto !== null && s.scarto >= 0.5) s.problemi.push(`si è dato ${s.scarto} punti più del capo`);
    schede.push(s);
  }

  // ③ La quota dell'AD sugli esiti dell'ultimo mese: l'AD è fra i quaderni come «ad».
  const esitiAd30 = esitiDi(storiaDi("ad", radice)).filter((e) => e.data >= limite).length;
  const esitiSenior30 = schede.reduce((n, s) => n + s.esiti30, 0);
  const tot30 = esitiAd30 + esitiSenior30;

  const attivi = schede.filter((s) => !s.panchina);
  const recentiTutti = schede.reduce((n, s) => n + s.misurati, 0);
  const conImpattoTutti = schede.reduce((n, s) => n + s.conImpatto, 0);
  const sala = giorniSala(leggi(join(radice, SALA)), oggi);

  return {
    oggi,
    squadra: {
      senior: senior.length,
      inPanchina: panchina.attivi.size,
      conEsito30: schede.filter((s) => s.esiti30 > 0).length,
      conLavoro30: schede.filter((s) => s.lavori30 > 0).length,
      risposteNotizie30: schede.reduce((n, s) => n + s.notizie30, 0),
      maiUnEsito: schede.filter((s) => !s.ultimo && !s.panchina).length,
      motoriFermi: schede.filter((s) => s.problemi.includes("motore di soldi fermo")).map((s) => ({ key: s.key, giorni: s.giorniFermo })),
      quotaAD: { esitiAd30, esitiSenior30, percento: tot30 ? Math.round((esitiAd30 / tot30) * 100) : null },
      impatto: { conNumero: conImpattoTutti, su: recentiTutti, percento: recentiTutti ? Math.round((conImpattoTutti / recentiTutti) * 100) : null },
      conSentinella: attivi.filter((s) => s.sentinella).length,
      senzaSentinella: attivi.filter((s) => !s.sentinella).length,
      sala,
      voti: scarti,
      gusto: gustoPerMestiere(leggi(join(radice, GUSTO))),
      quaderniGrandi: schede.filter((s) => s.kb > SOGLIA_KB).map((s) => ({ key: s.key, kb: s.kb })),
    },
    schede,
  };
}

if (process.argv[1] && process.argv[1].endsWith("pagella-squadra.mjs")) {
  const p = pagellaSquadra();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(p, null, 2));
    process.exit(0);
  }
  const q = p.squadra;
  const righe = [
    `🧑‍💼 PAGELLA DELLA SQUADRA — ${p.oggi}`,
    "",
    `① Hanno lavorato nell'ultimo mese ${q.conLavoro30} senior su ${q.senior}, senza contare le righe di nascita e le risposte alle notizie (con quelle ${q.conEsito30}; risposte alle notizie nel mese: ${q.risposteNotizie30}). In panchina ${q.inPanchina}, mai un esito ${q.maiUnEsito}.`,
    `② Motori di soldi fermi da più di ${GIORNI_MOTORE_FERMO} giorni: ${q.motoriFermi.length ? q.motoriFermi.map((m) => `${m.key} (${m.giorni} giorni)`).join(", ") : "nessuno"}.`,
    `③ Esiti dell'ultimo mese scritti dall'AD: ${q.quotaAD.esitiAd30} su ${q.quotaAD.esitiAd30 + q.quotaAD.esitiSenior30}${q.quotaAD.percento !== null ? `, il ${q.quotaAD.percento}%` : ""}.`,
    `④ Voti rifatti dal capo del personale: ${q.voti.rivisti}${q.voti.scartoMedio !== null ? `, scarto medio ${q.voti.scartoMedio} punti (positivo = il senior si dà di più)` : ""}.`,
    `⑤ Esiti recenti con un numero nell'atteso: ${q.impatto.conNumero} su ${q.impatto.su}${q.impatto.percento !== null ? `, il ${q.impatto.percento}%` : ""}.`,
    `⑥ Senior con una sentinella che li fa partire da soli: ${q.conSentinella}; senza: ${q.senzaSentinella}.`,
    `⑦ Sala Operativa: ${q.sala ? `ultima riga il ${q.sala.ultima}, ${q.sala.giorni} giorni fa` : "non leggibile"}.`,
    `⑧ Verdetti di Nicola nel file del gusto: ${Object.entries(q.gusto).map(([k, n]) => `${k} ${n}`).join(", ") || "nessuno"}.`,
    `⑨ Quaderni oltre ${SOGLIA_KB} KB: ${q.quaderniGrandi.length ? q.quaderniGrandi.map((x) => `${x.key} ${x.kb} KB`).join(", ") : "nessuno"}.`,
    "",
    "I motori di soldi, uno per uno:",
    ...p.schede.filter((s) => s.motore && !s.panchina).map((s) => `   · ${s.key}: ${s.ultimo ? `ultimo esito ${s.ultimo}, ${s.esiti30} nel mese` : "mai un esito"}${s.voto !== null ? `, voto medio ${s.voto}` : ""}${s.problemi.filter((x) => x !== "mai un esito").length ? ` — ${s.problemi.filter((x) => x !== "mai un esito").join("; ")}` : ""}`),
  ];
  console.log(righe.join("\n"));
}
