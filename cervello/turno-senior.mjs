#!/usr/bin/env node
// 🎽 CHI VA IN TURNO OGGI — l'elenco dei senior che il giro mette al lavoro, preso dai DATI.
//
// PERCHÉ ESISTE (lotto corsia G — AR-187, AR-620, AR-126).
//
// ① Il motore che ogni giorno produce le mosse da firmare chiamava SEI nomi scritti a mano dentro
//    .claude/workflows/giro-operativo.js. L'organigramma è passato da quarantadue a centoventi senior e quella riga
//    non è mai stata riaperta: 114 senior su 120 non sono mai entrati in turno. Creare un agente e
//    metterlo al lavoro erano due atti separati, e solo il primo aveva una procedura.
//
// ② Quando un senior passa il lavoro a un collega (`PASSO-A @collega` nella Sala Operativa) nessuno
//    lo raccoglie: sei passaggi su sette caduti nel vuoto, tutti verso lo stesso collega, tutti mai
//    convocati. Un passaggio non raccolto non è una dimenticanza del collega: è che **nessun motore
//    lo rimette in turno**. Qui il passaggio pendente diventa il primo motivo di convocazione.
//
// ③ Il focus di ogni motore conteneva le entità scritte a mano nel .js — un negozio scartato e un
//    ordine annullato — e nessun guardiano poteva accorgersene, perché il controllo di coerenza dei
//    fatti non guarda dentro .claude/workflows. Qui il focus si compone dal numero che il senior
//    possiede in OKR-Squadra e dai fatti vivi del registro: nessuna entità è scritta in questo file.
//
// Tutto quello che c'è qui è una funzione pura sui file veri: si può provare senza far girare il
// giro (che costa e sveglia il modello). Il workflow chiama e basta.
//
// Uso da riga di comando:
//   node cervello/turno-senior.mjs              # chi va in turno oggi e perché
//   node cervello/turno-senior.mjs --handoff    # i passaggi lasciati cadere nel vuoto
//   node cervello/turno-senior.mjs --json

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { elencoSenior, radiceRepo, ultimoEsito, percorsiSenior } from "./prompt-senior.mjs";
import { ORGANIGRAMMA } from "./deferral-agenti.mjs";

/** Quanti senior mette al lavoro un giro. Sei come oggi: il tetto è il costo, non l'organigramma. */
export const QUANTI_PER_GIRO = 6;
/** Oltre questo, un passaggio è archeologia: si segnala, non si convoca. */
export const GIORNI_HANDOFF_VIVO = 90;
/** Un motore di soldi senza un esito da più di così è «fermo»: passa davanti agli altri (9/12/2026). */
export const GIORNI_MOTORE_FERMO = 30;
/** La panchina: i senior che il turno non chiama per rotazione finché la data di revisione non scade. */
export const PANCHINA = "MyCity-Vault/90-Memoria-AI/panchina-senior.json";

/** Chi non è un reparto: l'umano e l'AD stessa non si mettono in turno. */
const NON_REPARTI = new Set(["nicola", "ad", "tutti", "team", "squadra"]);

const leggiSePresente = (p) => {
  try {
    return readFileSync(p, "utf8");
  } catch {
    return null;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// ① IL NUMERO CHE OGNUNO POSSIEDE — letto da OKR-Squadra, non ricopiato
// ─────────────────────────────────────────────────────────────────────────────

/**
 * I senior che possiedono un numero, dalla tabella di OKR-Squadra.md.
 * Il nome si riconosce per intero (`qa-designer` non è `qa`), quindi i nomi lunghi si provano prima.
 * @param {string} testoOkr
 * @param {string[]} senior
 * @returns {{key:string, kpi:string, target:string}[]}
 */
export function senioriDaOkr(testoOkr, senior) {
  const nomi = [...senior].sort((a, b) => b.length - a.length);
  const visti = new Set();
  const fuori = [];
  for (const riga of String(testoOkr || "").split("\n")) {
    if (!riga.trim().startsWith("|")) continue;
    const celle = riga.split("|").map((c) => c.trim());
    if (celle.length < 4) continue;
    const prima = celle[1] || "";
    if (/^-+$/.test(prima) || /^senior$/i.test(prima)) continue; // intestazione e riga di separazione
    const key = nomi.find((n) => new RegExp(`(^|[^a-z0-9-])${n}([^a-z0-9-]|$)`).test(prima));
    if (!key || visti.has(key)) continue;
    visti.add(key);
    fuori.push({ key, kpi: celle[2] || "", target: celle[3] || "" });
  }
  return fuori;
}

/**
 * I motori di soldi, letti dall'organigramma (le sezioni «Motori di soldi & crescita»). Il roster
 * stava in CLAUDE.md fino al 25/10/2026; adesso vive in MyCity-Vault/07-Agenti/ORGANIGRAMMA.md.
 *
 * Serve a non ribaltare il difetto: aprire il turno a tutti i 120 senza una quota riservata ai
 * motori significherebbe che per venti giri di fila lavorano solo i reparti fermi da sempre — e il
 * giro operativo, che è il motore dei soldi dell'azienda, smetterebbe di occuparsi di ordini e
 * negozi. Metà turno resta sui soldi, metà apre la squadra.
 *
 * La fonte è il manuale che l'AD già mantiene: nessun elenco di nomi vive in questo file.
 * @param {string} testoOrganigramma
 * @param {string[]} senior
 * @returns {string[]}
 */
export function motoriDiSoldi(testoOrganigramma, senior) {
  const fuori = [];
  let dentro = false;
  for (const riga of String(testoOrganigramma || "").split("\n")) {
    const intestazione = /^\s*\*\*/.test(riga) && /:\s*$|\)\s*:\s*$|:\*\*|\*\*\s*\(/.test(riga);
    if (intestazione) dentro = /Motori di soldi/i.test(riga);
    if (!dentro || !/^\s*[-*]\s/.test(riga)) continue;
    // Solo il PRIMO nome in grassetto: è il soggetto della voce. Gli altri della riga sono i rimandi
    // «(→ per questo usa @altro)», e prenderli faceva passare per motore di soldi mezza azienda —
    // security compariva fra i motori solo perché un motore le rimanda i webhook.
    const m = riga.match(/\*\*([a-z][a-z0-9-]+)\*\*/);
    if (m && senior.includes(m[1]) && !fuori.includes(m[1])) fuori.push(m[1]);
  }
  return fuori;
}

/**
 * Da dove sono arrivati i motori di soldi: «letta», «mancante» (il file non c'è o non si legge) o
 * «senza-motori» (il file c'è ma nessuna sezione «Motori di soldi» porta un senior vero, cioè la nota
 * ha cambiato forma). Gli ultimi due sono ciechi: zero motori non vuol dire «nessun motore».
 * @param {string|null} testoOrganigramma
 * @param {string[]} motori
 */
export function statoFonteMotori(testoOrganigramma, motori) {
  if (testoOrganigramma == null) return "mancante";
  return motori.length ? "letta" : "senza-motori";
}

/**
 * I motori di soldi fermi, nell'ordine dell'organigramma (che è la priorità dichiarata).
 * Nicola, 9/12/2026: «risolvi tutte le undici cose che oggi non fanno i senior», la seconda. Il 9/12
 * marketing era fermo da 142 giorni, crm-lifecycle e growth-monetizzazione da 107, account-negozi da
 * 99, mentre il posto «il più dimenticato» del turno andava sempre ai motori MAI usati (retail-media,
 * city-manager…): mestieri che oggi non servono, davanti a quelli che fanno incassare.
 * @param {string[]} motori  nell'ordine dell'organigramma
 * @param {Map<string,string|null>} esiti
 * @param {string} oggi
 */
export function motoriFermi(motori, esiti, oggi, giorni = GIORNI_MOTORE_FERMO) {
  return motori.filter((k) => esiti.get(k) && giorniDa(esiti.get(k), oggi) > giorni);
}

// ─────────────────────────────────────────────────────────────────────────────
// ①-bis LA PANCHINA — chi oggi non serve non si prende un posto del turno
// ─────────────────────────────────────────────────────────────────────────────

/**
 * I senior in panchina OGGI. Una voce vale solo fino a `rivedere_entro`: dopo quella data il senior
 * torna nella rotazione da solo, così la panchina non diventa un licenziamento silenzioso.
 * Un senior in panchina resta chiamabile: lo convoca l'AD, o un collega gli passa un lavoro.
 * @param {string|null} testoJson
 * @param {string} oggi
 * @returns {{attivi:Set<string>, scaduti:string[], voci:object[]}}
 */
export function panchinaDiOggi(testoJson, oggi) {
  let voci = [];
  try {
    voci = (JSON.parse(testoJson || "{}").panchina || []).filter((v) => v && v.senior);
  } catch {
    voci = [];
  }
  const attivi = new Set();
  const scaduti = [];
  for (const v of voci) {
    if (v.rivedere_entro && String(v.rivedere_entro).slice(0, 10) >= oggi) attivi.add(v.senior);
    else scaduti.push(v.senior);
  }
  return { attivi, scaduti, voci };
}

// ─────────────────────────────────────────────────────────────────────────────
// ② I PASSAGGI CADUTI NEL VUOTO — chi aspetta una risposta da un collega (AR-620)
// ─────────────────────────────────────────────────────────────────────────────

/** Tutte le menzioni `@qualcuno` di una riga, in minuscolo. */
const menzioni = (riga) => (riga.match(/@([A-Za-z][A-Za-z0-9_-]*)/g) || []).map((x) => x.slice(1).toLowerCase());

/**
 * I passaggi di lavoro scritti nella Sala Operativa, con chi li ha lasciati e a chi.
 * Formati veri visti nel file: `· @seo · PASSO-A · @tech — testo` e `· @frontend-dev · PASSO-A @Nicola · testo`.
 * @param {string} testoSala
 * @param {{senior:string[]}} ctx
 * @returns {{data:string, da:string, a:string, testo:string, riga:number}[]}
 */
export function handoffDellaSala(testoSala, ctx = {}) {
  const senior = ctx.senior || elencoSenior();
  const fuori = [];
  for (const [i, riga] of String(testoSala || "").split("\n").entries()) {
    if (!/PASSO-A/.test(riga)) continue;
    const data = (riga.match(/(\d{4}-\d{2}-\d{2})/) || [])[1];
    if (!data) continue;
    const [prima, dopo] = riga.split("PASSO-A");
    const da = menzioni(prima).find((m) => senior.includes(m) || NON_REPARTI.has(m)) || "";
    const testo = String(dopo || "").replace(/^[\s·—–:-]+/, "").trim();
    for (const a of new Set(menzioni(dopo))) {
      if (!senior.includes(a) || a === da) continue; // a Nicola/AD non si "passa" un turno
      fuori.push({ data, da, a, testo: testo.slice(0, 300), riga: i + 1 });
    }
  }
  return fuori;
}

/** Le righe della Sala con chi le ha scritte e quando: serve per sapere se un collega si è fatto vivo. */
export function vociDellaSala(testoSala, ctx = {}) {
  const senior = ctx.senior || elencoSenior();
  const fuori = [];
  for (const riga of String(testoSala || "").split("\n")) {
    const data = (riga.match(/(\d{4}-\d{2}-\d{2})/) || [])[1];
    if (!data) continue;
    const autore = menzioni(riga.split("PASSO-A")[0]).find((m) => senior.includes(m));
    if (autore) fuori.push({ data, autore });
  }
  return fuori;
}

/**
 * I passaggi che nessuno ha raccolto: il collega non ha più scritto niente nella Sala da quel giorno
 * in poi. È il criterio più generoso possibile verso il collega — gli basta essersi fatto vivo, non
 * serve che abbia chiuso il lavoro — ed è già abbastanza per trovarne sei su sette caduti nel vuoto.
 * @param {string} testoSala
 * @param {{senior?:string[], oggi?:string, giorniMax?:number}} ctx
 */
export function handoffPendenti(testoSala, ctx = {}) {
  const senior = ctx.senior || elencoSenior();
  const oggi = ctx.oggi || new Date().toISOString().slice(0, 10);
  const giorniMax = ctx.giorniMax ?? GIORNI_HANDOFF_VIVO;
  const tutti = handoffDellaSala(testoSala, { senior });
  const voci = vociDellaSala(testoSala, { senior });
  const pendenti = tutti.filter((h) => {
    if (giorniDa(h.data, oggi) > giorniMax) return false;
    return !voci.some((v) => v.autore === h.a && v.data >= h.data);
  });
  // Il più vecchio per primo: chi aspetta da più tempo entra in turno prima.
  return pendenti.sort((x, y) => (x.data < y.data ? -1 : x.data > y.data ? 1 : 0));
}

// ─────────────────────────────────────────────────────────────────────────────
// ③ CHI È FERMO — l'ultima riga ESITO di ogni quaderno
// ─────────────────────────────────────────────────────────────────────────────

/** Giorni fra due date AAAA-MM-GG. Se la data manca, un numero grande: «fermo da sempre». */
export function giorniDa(data, oggi) {
  if (!data) return 99999;
  const a = Date.parse(`${data}T00:00:00Z`);
  const b = Date.parse(`${oggi}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 99999;
  return Math.round((b - a) / 86400000);
}

/**
 * L'ultimo ESITO di ogni senior: la prova che ha lavorato davvero. Un quaderno fermo è il segnale
 * che quel senior non entra mai in turno — il metro che mancava (l'organigramma era misurato in
 * anagrafica: esiste, ha un KPI, non è doppione; mai in attività).
 * @param {string} radice
 * @param {string[]} senior
 * @returns {Map<string, string|null>}
 */
export function ultimiEsitiSenior(radice = radiceRepo(), senior = elencoSenior(radice)) {
  const m = new Map();
  for (const nome of senior) {
    const p = percorsiSenior(nome, radice);
    m.set(nome, ultimoEsito(leggiSePresente(p.quaderno)));
  }
  return m;
}

/**
 * I senior che non lasciano una riga ESITO da troppo tempo: o è una posizione da chiudere, o è uno
 * che nessun motore ha mai convocato. È il metro che mancava — l'organigramma era misurato in
 * anagrafica (esiste, ha un KPI, non è doppione) e mai in attività (AR-187).
 * @param {{radice?:string, oggi?:string, giorni?:number}} opzioni
 * @returns {{key:string, ultimo:string|null, fermoDa:number|null}[]}
 */
export function senioriFermi(opzioni = {}) {
  const radice = opzioni.radice || radiceRepo();
  const oggi = opzioni.oggi || new Date().toISOString().slice(0, 10);
  const giorni = opzioni.giorni ?? 30;
  const senior = elencoSenior(radice);
  const esiti = ultimiEsitiSenior(radice, senior);
  return senior
    .map((key) => ({ key, ultimo: esiti.get(key) || null, fermoDa: esiti.get(key) ? giorniDa(esiti.get(key), oggi) : null }))
    .filter((v) => v.ultimo === null || v.fermoDa > giorni)
    .sort((a, b) => (b.fermoDa ?? 1e9) - (a.fermoDa ?? 1e9));
}

// ─────────────────────────────────────────────────────────────────────────────
// ④ IL TURNO — chi lavora oggi, e con che focus
// ─────────────────────────────────────────────────────────────────────────────

/** Ruota una lista in base al giorno: a parità di attesa, ogni giro parte da un punto diverso. */
export function rotazioneDelGiorno(lista, oggi) {
  if (!lista.length) return [];
  const giorno = Math.max(0, Math.floor(Date.parse(`${oggi}T00:00:00Z`) / 86400000)) || 0;
  const k = giorno % lista.length;
  return [...lista.slice(k), ...lista.slice(0, k)];
}

/**
 * I convocati della riga di comando: `--convoca a,b` oppure `--convoca=a,b` (collaudo del 9/12: la seconda
 * forma e i nomi sbagliati sparivano senza avviso). Un nome che non è un senior torna in `sconosciuti`.
 */
export function leggiConvocati(argv, senior) {
  const nomi = [];
  argv.forEach((x, i) => {
    if (x === "--convoca") nomi.push(String(argv[i + 1] || ""));
    else if (String(x).startsWith("--convoca=")) nomi.push(String(x).slice("--convoca=".length));
  });
  const tutti = nomi.join(",").split(",").map((s) => s.trim().replace(/^@/, "")).filter(Boolean);
  const noti = new Set(senior);
  return { convocati: tutti.filter((n) => noti.has(n)), sconosciuti: tutti.filter((n) => !noti.has(n)) };
}

/** Il focus di un senior in turno: il suo numero + il motivo per cui è stato chiamato oggi. */
export function focusDelTurno(voce) {
  const righe = [];
  if (voce.motivo === "passaggio-da-raccogliere" && voce.handoff) {
    righe.push(
      `RACCOGLI IL PASSAGGIO che @${voce.handoff.da} ti ha lasciato il ${voce.handoff.data} e che nessuno ha ancora preso:`,
      `«${voce.handoff.testo}»`,
      "Prima mossa: chiudilo, oppure dì in una riga perché non si può e chi deve decidere. Un passaggio lasciato cadere costa più di un lavoro fatto male."
    );
  }
  if (voce.kpi) {
    righe.push(`Il numero che possiedi (OKR-Squadra): ${voce.kpi}${voce.target ? ` — target: ${voce.target}` : ""}.`);
  } else {
    righe.push("Non possiedi ancora un numero in OKR-Squadra: proponi TU quale numero possiedi e la prima mossa che lo muove.");
  }
  if (voce.motivo === "motore-fermo") {
    righe.push(
      `Sei un motore di soldi e il tuo quaderno è fermo da ${voce.fermoDa} giorni: porta UNA mossa che fa incassare entro 2-4 settimane, con il negozio o il cliente vero a cui serve.`
    );
  }
  if (voce.motivo === "rotazione") {
    righe.push(
      voce.fermoDa === null
        ? "Non hai mai lasciato una riga ESITO nel tuo quaderno: è il tuo primo turno."
        : `Il tuo quaderno è fermo da ${voce.fermoDa} giorni: sei in turno per rotazione, non per emergenza.`
    );
  }
  righe.push("Proponi le mosse a più alto ritorno per l'azienda ORA, fondate sui dati reali. Se un dato manca, dillo: non inventarlo.");
  // Le tre cose che il 9/12 non faceva quasi nessuno: dire il numero che si sposta, lasciare traccia ai
  // colleghi, chiudere il loop. Stanno qui perché il focus è l'unico testo che ogni senior in turno legge.
  righe.push(
    "Dichiara il numero che sposti: «atteso» con un numero e la sua unità (ordini, euro, negozi, ore risparmiate). Un lavoro senza impatto dichiarato torna indietro nella pagella.",
    "Alla fine scrivi UNA riga nella Sala Operativa: `- AAAA-MM-GG HH:MM · @tuo-nome · FATTO · …` oppure `· PASSO-A · @collega — …`. E registra l'esito con chiusura-loop."
  );
  return righe.join("\n");
}

/**
 * L'elenco dei senior in turno, dai dati. Ordine di priorità:
 *   ① chi l'AD convoca esplicitamente (sentinella scattata, richiesta di Nicola)
 *   ② chi ha un passaggio di un collega non ancora raccolto (AR-620)
 *   ③ i motori di soldi fino a metà turno: il capofila, il PIÙ FERMO (il quaderno fermo da più giorni,
 *      oltre i 30), la rotazione del giorno, il più dimenticato — il giro resta il motore dei ricavi
 *   ✋ chi è in panchina (MyCity-Vault/90-Memoria-AI/panchina-senior.json) non entra per ③ ④ ⑤
 *   ④ rotazione fra chi possiede un numero in OKR-Squadra, il più fermo per primo
 *   ⑤ riempimento con gli altri senior, il più fermo per primo (così nessuno resta fuori per sempre)
 *
 * @param {{radice?:string, oggi?:string, quanti?:number, convocati?:string[]}} opzioni
 * @returns {{turno:object[], copertura:object}}  `copertura.motoriCieco` dice se la fonte dei motori mancava
 */
export function turnoDelGiro(opzioni = {}) {
  const radice = opzioni.radice || radiceRepo();
  const oggi = opzioni.oggi || new Date().toISOString().slice(0, 10);
  const quanti = opzioni.quanti ?? QUANTI_PER_GIRO;
  const senior = elencoSenior(radice);
  const okr = senioriDaOkr(leggiSePresente(join(radice, "MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md")), senior);
  const perOkr = new Map(okr.map((o) => [o.key, o]));
  // La casa dei motori è una nota del vault, che Nicola apre in Obsidian e può rinominare o svuotare.
  // Il manuale non lo rinominava nessuno; questa sì. Senza fonte la quota dei motori sparisce e il
  // turno resta pieno di altri reparti: sembra un turno normale, e invece il giro ha smesso di
  // occuparsi dei soldi. Perciò lo stato della fonte esce in `copertura`, e non solo il risultato.
  const testoOrganigramma = leggiSePresente(join(radice, ORGANIGRAMMA));
  const motori = motoriDiSoldi(testoOrganigramma, senior);
  const fonteMotori = statoFonteMotori(testoOrganigramma, motori);
  const sala = leggiSePresente(join(radice, "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md"));
  const pendenti = handoffPendenti(sala, { senior, oggi });
  const esiti = ultimiEsitiSenior(radice, senior);
  const panchina = panchinaDiOggi(leggiSePresente(join(radice, PANCHINA)), oggi);

  const scelti = new Map();
  // Convocati e passaggi passano anche dalla panchina: lì c'è un lavoro vero che aspetta proprio lui.
  const PASSANO_LA_PANCHINA = new Set(["convocato", "passaggio-da-raccogliere"]);
  const aggiungi = (key, motivo, tetto, extra = {}) => {
    if (!senior.includes(key) || scelti.has(key) || scelti.size >= Math.min(tetto, quanti)) return;
    if (panchina.attivi.has(key) && !PASSANO_LA_PANCHINA.has(motivo)) return;
    const o = perOkr.get(key);
    const fermoDa = esiti.get(key) ? giorniDa(esiti.get(key), oggi) : null;
    const voce = { key, motivo, kpi: o?.kpi || "", target: o?.target || "", fermoDa, motore: motori.includes(key), ...extra };
    voce.focus = focusDelTurno(voce);
    scelti.set(key, voce);
  };

  for (const c of opzioni.convocati || []) aggiungi(c, "convocato", quanti);

  // ⛔ I PASSAGGI NON POSSONO PRENDERSI TUTTO IL TURNO — 21/8.
  //
  // Il conto, misurato sul repo vero: nella Sala Operativa ci sono NOVE passaggi pendenti e nel
  // turno ci stanno SEI. Venivano aggiunti per primi e senza tetto, quindi riempivano da soli ogni
  // posto disponibile — gli stessi sei nomi, tutti i giorni, e tutto il codice della rotazione qui
  // sotto non veniva mai raggiunto. Su centoventi senior, centoquattordici non entravano in turno
  // MAI, e nessun conteggio lo diceva: il turno era pieno, quindi sembrava sano.
  //
  // Un passaggio resta pendente finché qualcuno non lo raccoglie. Se nessuno lo raccoglie, quel
  // nome si è comprato un posto fisso per sempre: la coda non è una convocazione, è un'eredità.
  //
  // Il tetto è lo stesso mestiere della quota dei motori di soldi, dieci righe più sotto, e per la
  // stessa ragione già scritta lì: *un criterio solo li avrebbe schiacciati*. Metà turno ai
  // passaggi, metà sempre libera per chi è fermo da più tempo e per chi non è mai stato chiamato.
  // E dentro la loro metà i passaggi RUOTANO anche fra loro: nove pendenti su tre posti, presi
  // sempre nello stesso ordine, sono comunque tre nomi fissi — il difetto in piccolo. Con la
  // rotazione del giorno, in tre giri passano tutti e nove.
  const quotaPassaggi = Math.max(1, Math.floor(quanti / 2));
  for (const h of rotazioneDelGiorno(pendenti, oggi)) aggiungi(h.a, "passaggio-da-raccogliere", quotaPassaggi, { handoff: h });

  // Il più fermo per primo; a parità, l'ordine ruota col giorno così ogni giro ne pesca altri.
  const perAttesa = (a, b) => {
    const fa = esiti.get(a) ? giorniDa(esiti.get(a), oggi) : 99999;
    const fb = esiti.get(b) ? giorniDa(esiti.get(b), oggi) : 99999;
    return fb - fa;
  };
  const inCoda = (lista) => rotazioneDelGiorno(lista, oggi).sort(perAttesa);

  // Metà turno ai motori di soldi, e dentro quella metà tre criteri diversi apposta:
  //   · il capofila dell'organigramma (il primo elencato in ORGANIGRAMMA.md: è la priorità dichiarata);
  //   · uno che ruota col giorno, così in una settimana passano tutti;
  //   · il più dimenticato, che è il modo in cui un motore smette di esistere senza che nessuno lo dica.
  // Un criterio solo li avrebbe schiacciati: per attesa lavorerebbero solo i mai usati, per ordine
  // solo i primi due — ed è la stessa forma del difetto che stiamo curando, con un'altra faccia.
  const quotaMotori = Math.max(1, Math.ceil(quanti / 2));
  let motoriPresi = 0;
  const aggiungiMotore = (key, tetto, motivo = "motore-di-soldi") => {
    if (motoriPresi >= tetto) return;
    const prima = scelti.size;
    aggiungi(key, motivo, quanti);
    if (scelti.size > prima) motoriPresi++;
  };
  // I posti si contano UNO PER UNO (collaudo del 9/12): prima il tetto era cumulativo, e con un turno da 4 il
  // posto del motore fermo non scattava mai (60 giorni su 60), con 6 si mangiava quello della rotazione.
  //   posto 1: il capofila;
  //   posto 2: il motore PIÙ FERMO, cioè quello col quaderno fermo da più giorni, oltre i 30. Lavora,
  //            scrive l'esito, esce dai fermi, e il lunedì dopo tocca al prossimo: con N fermi ognuno è
  //            chiamato entro N lunedì. Chi supera i 30 giorni si mette in fila dietro a chi è fermo da
  //            più tempo (secondo collaudo del 9/12: scegliere per posizione in una lista che cambia
  //            lasciava fuori per mesi growth-monetizzazione e ads-performance). Nel giro di ogni giorno,
  //            che non scrive esiti, il posto resta al più fermo finché non lavora: la varietà la dà il posto 3.
  //   posto 3: la rotazione del giorno fra tutti i motori;
  //   gli altri: il più dimenticato (anche i motori mai usati). Quando ci sono dei fermi scatta solo nei
  //            turni da sette posti in su. Col turno del lunedì, che ne ha quattro, un motore mai usato non entra
  //            da qui: può entrare dalla rotazione OKR (④), dal riempimento (⑤) o perché convocato. Il terzo
  //            collaudo del 9/12 l'ha misurato: 4 su 11 in 26 lunedì, 6 su 11 in 52.
  // Un motore mai usato non è «fermo»: oggi sono mestieri che non servono ancora, e quelli fuori tempo
  // stanno in panchina. Se nessuno è fermo, il posto 2 va alla rotazione come prima.
  if (motori.length) aggiungiMotore(motori[0], 1);
  const fermi = motoriFermi(motori, esiti, oggi);
  const piuFermi = [...fermi].sort((a, b) => giorniDa(esiti.get(b), oggi) - giorniDa(esiti.get(a), oggi));
  for (const k of piuFermi) aggiungiMotore(k, Math.min(2, quotaMotori), "motore-fermo");
  for (const k of rotazioneDelGiorno(motori, oggi)) aggiungiMotore(k, Math.min(fermi.length ? 3 : 2, quotaMotori));
  for (const k of inCoda(motori)) aggiungiMotore(k, quotaMotori);

  for (const k of inCoda(okr.map((o) => o.key))) aggiungi(k, "rotazione", quanti);
  for (const k of inCoda(senior.filter((s) => !perOkr.has(s)))) aggiungi(k, "mai-in-turno", quanti);

  const turno = [...scelti.values()];
  return {
    turno,
    copertura: {
      senior: senior.length,
      perGiro: quanti,
      motoriInTurno: turno.filter((v) => v.motore).length,
      motoriFermi: motoriFermi(motori, esiti, oggi).length,
      inPanchina: [...panchina.attivi],
      panchinaScaduta: panchina.scaduti,
      giriPerPassareTutti: quanti > 0 ? Math.ceil(senior.length / quanti) : 0,
      passaggiPendenti: pendenti.length,
      fonteMotori,
      motoriCieco: fonteMotori !== "letta",
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CLI
// ─────────────────────────────────────────────────────────────────────────────

if (process.argv[1] && process.argv[1].endsWith("turno-senior.mjs")) {
  const radice = radiceRepo();
  const argv = process.argv.slice(2);
  if (argv.includes("--fermi")) {
    const fermi = senioriFermi({ radice });
    if (argv.includes("--json")) console.log(JSON.stringify(fermi, null, 2));
    else {
      console.log(`🪑 ${fermi.length} senior su ${elencoSenior(radice).length} senza una riga ESITO da oltre 30 giorni:\n`);
      for (const f of fermi.slice(0, 30)) console.log(`   · @${f.key} — ${f.ultimo ? `ultimo esito ${f.ultimo} (${f.fermoDa} giorni fa)` : "mai"}`);
      if (fermi.length > 30) console.log(`   … e altri ${fermi.length - 30}`);
      console.log("\n   O è una posizione da chiudere, o è uno che nessun motore ha mai convocato.");
    }
    process.exit(0);
  }
  if (argv.includes("--handoff")) {
    const sala = leggiSePresente(join(radice, "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md"));
    const p = handoffPendenti(sala, { senior: elencoSenior(radice) });
    if (argv.includes("--json")) console.log(JSON.stringify(p, null, 2));
    else if (!p.length) console.log("✅ nessun passaggio lasciato cadere: ogni collega si è fatto vivo.");
    else {
      console.log(`⚠️ ${p.length} passaggi mai raccolti:\n`);
      for (const h of p) console.log(`   · ${h.data} · @${h.da} → @${h.a} — ${h.testo.slice(0, 90)}`);
    }
    process.exit(0);
  }
  // --convoca a,b: chi l'AD chiama per nome (per esempio i senior di una sentinella scattata).
  const { convocati, sconosciuti } = leggiConvocati(argv, elencoSenior(radice));
  if (sconosciuti.length) console.error(`⚠️ --convoca: non sono nomi di senior, li salto: ${sconosciuti.join(", ")}`);
  // --quanti N: quanti senior in turno (il turno del lunedì ne usa 4 dentro il tetto di 0,9 milioni di token).
  // Vale anche la forma --quanti=4 (secondo collaudo del 9/12: prima la ignorava e dava il turno da 10).
  const iQ = argv.findIndex((x) => x === "--quanti" || x.startsWith("--quanti="));
  const testoQ = iQ < 0 ? null : argv[iQ].includes("=") ? argv[iQ].split("=")[1] : argv[iQ + 1];
  const quanti = testoQ != null && /^\d+$/.test(testoQ) && Number(testoQ) > 0 ? Number(testoQ) : undefined;
  if (iQ >= 0 && quanti === undefined) { console.error(`--quanti vuole un numero intero maggiore di zero, non «${testoQ ?? ""}».`); process.exit(2); }
  const { turno, copertura } = turnoDelGiro({ radice, convocati, quanti });
  if (argv.includes("--json")) {
    console.log(JSON.stringify({ turno, copertura }, null, 2));
  } else {
    console.log(`🎽 in turno oggi (${turno.length} di ${copertura.senior} senior · tutti passano in ${copertura.giriPerPassareTutti} giri):\n`);
    for (const v of turno) console.log(`   · @${v.key} — ${v.motivo}${v.kpi ? ` · ${v.kpi}` : ""}`);
    if (copertura.inPanchina.length) console.log(`\n   ✋ in panchina fino alla revisione: ${copertura.inPanchina.join(", ")}`);
    if (copertura.panchinaScaduta.length) console.log(`   ⏰ panchina scaduta, tornano in rotazione: ${copertura.panchinaScaduta.join(", ")}`);
    if (copertura.passaggiPendenti) console.log(`\n   ⚠️ ${copertura.passaggiPendenti} passaggi fra colleghi ancora da raccogliere`);
    if (copertura.motoriCieco) console.log(`\n   ⛔ motori di soldi CIECHI (${copertura.fonteMotori}): ${ORGANIGRAMMA} non li porta, il turno non ha la quota dei soldi`);
  }
}
