#!/usr/bin/env node
// Sonda leggera del volano di auto-coscienza — 4 invarianti deterministici.
// 🟢 Sola lettura sui dati esterni; scrive auto-radiografia.json (blocco sonda) + storico-salute.json.
//
// Risolve chiusura-volano: monitora tasso_applicazione, cadenza giro, sentinelle, loop.
// Se tasso < 0.3 per 3 giri consecutivi → flag serve_radiografia_completa.
//
// Uso:
//   node cervello/sonda-volano.mjs
//   node cervello/sonda-volano.mjs --json

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { AD_ROOT, nowPiacenza, stampSegnale } from "./git-github.mjs";
import { loopVivo, previsioneValida, provaBusiness as calcolaProvaBusiness } from "./volano-regole.mjs";
// AR-149 — la soglia del volano e il verdetto «il loop chiude» arrivano da UNA casa sola. Qui c'era
// `tasso > 0` mentre `tasso-lezioni.mjs` bocciava sotto 0,3: con il tasso vero al 17% questo file
// scriveva `loop_chiude: true` nella Cabina mentre l'altro suonava l'allarme, 42 giri di fila.
import { SOGLIA_APPLICAZIONE, verdettoVolano } from "./volano-numeri.mjs";
// AR-150 — un esperimento «misurato» la cui stessa nota dice che il gate non è mai scattato non è
// una prova che la macchina impara: è un verbale di un test mai fatto.
import { esperimentoProvaApprendimento, esperimentiNonTestati } from "./esperimenti-regole.mjs";
import { provaSoddisfatta } from "./prove-regole.mjs";
import { mediaCoperta, perLoStorico } from "./misura-parziale.mjs";
import { msDaTimbro } from "./ora-piacenza.mjs";
import { contaDifetti } from "./stati-cantiere.mjs"; // AR-726: il conto dei difetti ha UNA casa

const JSON_MODE = process.argv.includes("--json");
// Deviabile per le prove (AR-726): la sonda va eseguita intera su un registro finto, senza scrivere
// nella radiografia vera.
const VAULT = process.env.SONDA_VOLANO_VAULT || join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza");
const RAD_PATH = join(VAULT, "auto-radiografia.json");
const STORICO_PATH = join(VAULT, "storico-salute.json");
const APP_PATH = join(VAULT, "apprendimento.json");
const CECITA_PATH = join(VAULT, "sensori-cecita.json");
const BRIEF_PATH = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/ultimo-briefing.json");

function readJson(path, fallback = {}) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(path, data) {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n", "utf8");
}

/**
 * AR-571 — «il fix è già nel codice» si MISURA, non si legge da un campo che dice altro.
 *
 * Il difetto, e perché è il peggiore trovato finora. La sonda classificava come (b) CHIUSO-IN-CODICE
 * ogni difetto con `verifica.presente === true`. Ma in `auto-fix.mjs` quel campo non dice «il fix
 * c'è»: dice **con che verso si legge la prova** — `const vuolePresente = v.presente !== false`,
 * default `true`. È la specifica di cosa ci si aspetta, scritta quando il difetto NASCE, non il
 * risultato di una misura. Siccome quasi ogni fix consiste nell'AGGIUNGERE qualcosa, quasi ogni
 * difetto nasce con `presente: true` — e la sonda lo accreditava come già risolto, per sempre.
 *
 * Il conto, misurato sul cantiere vero il 2026-08-10: 84 difetti su 220 non chiusi erano accreditati
 * «già risolti, aspettano solo il merge». Rieseguendo la prova sui file di oggi: **84 su 84 false**
 * — 76 col pattern assente dal file, 8 che puntano a un file che non esiste più. Zero vere. Su quel
 * conto la macchina calcolava il proprio voto di salute e la lista di «cosa resta da decidere».
 *
 * La malattia, in una riga: **un campo che dice "cosa mi aspetto" letto da un altro come "cosa ho
 * misurato"**. Due lettori, un campo, due significati opposti — e il secondo non guarda nessun file.
 *
 * La cura: qui la prova si riesegue davvero, con lo stesso metro di `auto-fix` (`provaSoddisfatta`
 * da prove-regole.mjs — una regola, una casa: due copie divergerebbero, AR-344). E si accredita SOLO
 * ciò che si è potuto leggere: file assente, prova a comando, prova umana → non è un credito, resta
 * (a) aperto davvero. Non si accredita ciò che non si è misurato — cieco non è verde.
 *
 * Pura (il lettore di file entra dal parametro) apposta: è la regola che ha fatto danno e va potuta
 * eseguire in un test senza toccare il disco.
 *
 * @param {object} d difetto del cantiere
 * @param {(percorsoRelativo: string) => string|null} leggiFile ritorna il testo, o null se illeggibile/assente
 */
export function provaPresenteOra(d, leggiFile) {
  const v = d && typeof d.verifica === "object" ? d.verifica : null;
  if (!v) return false;
  if (v.tipo === "umano") return false; // (c): lo decide un umano, non un credito
  if (v.comando) return false; // prova comportamentale: la sonda non esegue comandi, quindi non la accredita
  if (!v.file || !v.pattern) return false; // niente da misurare → niente da accreditare
  const testo = leggiFile(v.file);
  if (testo === null || testo === undefined) return false; // non letto = non misurato = non accreditato
  return provaSoddisfatta(v, testo);
}

/** Il lettore vero, quello che la sonda usa in produzione. `null` = assente o illeggibile. */
function leggiFileDelRepo(percorsoRelativo) {
  try {
    const p = join(AD_ROOT, percorsoRelativo);
    return existsSync(p) ? readFileSync(p, "utf8") : null;
  } catch {
    return null;
  }
}

/**
 * AR-357 — il voto salute come MEDIA DEI PILASTRI, con la copertura attaccata.
 *
 * Il difetto: qui il filtro era `Number.isFinite(v) && v > 0`, nato per scartare i valori MANCANTI.
 * Ma il voto per dimensione è `Math.max(0, 100 - somma pesi)` e SATURA a 0: uno zero non è un dato
 * mancante, è un disastro misurato. Buttarlo fuori dalla media significa che **il voto sale quando
 * le aree peggiorano** — misurato il 29/7 sui dati veri: 8 dimensioni, cinque a 0, media col filtro
 * 23, media onesta 9. Quattordici punti regalati, e sempre di più man mano che altre affondano.
 *
 * Pura ed esportata apposta: è la regola che ha fatto danno, e va potuta eseguire in un test.
 */
export function votoPilastri(rad) {
  const dims = Array.isArray(rad?.dimensioni) ? rad.dimensioni : [];
  // `null` = non misurata (campo assente/non numerico). Lo ZERO passa: è una misura.
  // ⚠️ `Number(null)` vale 0 e `Number("")` pure: usare Number() da solo qui rifarebbe il difetto al
  // contrario — un campo MANCANTE diventerebbe uno zero misurato e abbasserebbe il voto per finta.
  const valori = dims.map((d) => {
    const v = d?.voto;
    if (v === null || v === undefined || v === "" || typeof v === "boolean") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  });
  return mediaCoperta(valori, { totale: dims.length, unita: "dimensioni", nome: "voto salute (media dei pilastri)" });
}

/**
 * Il voto da scrivere nello storico, con la sua copertura — mai un numero nudo.
 *
 * Ordine: ① la radiografia completa offre una misura vera (>0) → quella, copertura piena;
 * ② altrimenti la media ONESTA dei pilastri, con quante dimensioni ci sono entrate;
 * ③ se non c'è nemmeno una dimensione misurata → NON si inventa un 72: si riporta l'ultimo voto
 * misurato davvero, marcato `voto_misurato: false`. Un numero stampato senza aver misurato è la
 * stessa malattia vista da un'altra faccia.
 */
export function votoPerLoStorico(rad, serie = []) {
  const grezzo = Number(rad?.voto_salute_architettura);
  if (Number.isFinite(grezzo) && grezzo > 0) {
    return { voto: grezzo, voto_copertura: "radiografia", voto_parziale: false, voto_misurato: true, motivo: "voto della radiografia completa" };
  }
  const m = votoPilastri(rad);
  if (!m.cieco) {
    const s = perLoStorico(m);
    return {
      voto: Math.round(s.valore),
      voto_copertura: s.copertura,
      voto_parziale: s.parziale,
      voto_misurato: true,
      motivo: m.motivo,
    };
  }
  const ultimoNoto = [...(Array.isArray(serie) ? serie : [])].reverse().find((v) => Number(v?.voto_salute) > 0);
  const riportato = Number(ultimoNoto?.voto_salute);
  return {
    voto: Number.isFinite(riportato) ? riportato : null,
    voto_copertura: `0/${m.totale}`,
    voto_parziale: false,
    voto_misurato: false,
    motivo: `${m.motivo} → riportato l'ultimo voto misurato davvero, non ri-misurato qui`,
  };
}

/**
 * AR-576 — IL TREND SI CALCOLA DALLA SERIE, NON SI COPIA DA UN CAMPO SCRITTO A MANO.
 *
 * Il 12/8 il voto è sceso da 45 a 4 in un giorno e `auto-radiografia.json` diceva trend «=»: quel
 * campo lo scriveva la radiografia completa una volta, e nessuno lo ricalcolava più. Il Pannello
 * mostrava a Nicola un precipizio con sopra scritto «stabile». Qui il trend nasce dagli ultimi due
 * GIORNI dello storico, e due voti su scale diverse (radiografia completa contro media dei pilastri)
 * non si confrontano: si dice «scala cambiata», non un numero che mischia due metri.
 *
 * PURA. Il testo resta corto e senza punteggiatura, come lo vuole la riga del Pannello.
 */
export const TREND_SOGLIA_PUNTI = 3;

const scalaDelVoto = (p) => {
  const c = p?.voto_copertura;
  if (c === null || c === undefined || String(c).trim() === "") return null;
  if (String(c) === "radiografia") return "radiografia";
  return /^\d+\/\d+$/.test(String(c)) ? "pilastri" : String(c);
};

export function trendSalute(serie, { soglia = TREND_SOGLIA_PUNTI } = {}) {
  // Solo i punti MISURATI: un voto riportato (auto-fix che ricopia l'ultimo noto, o una sonda che non
  // ha potuto misurare) non è un'osservazione nuova, e confrontarlo farebbe nascere un «=» finto.
  const misurato = (p) => p.voto_riportato !== true && p.voto_misurato !== false;
  const punti = (Array.isArray(serie) ? serie : []).filter((p) => p && p.data && misurato(p));
  const ultimo = punti[punti.length - 1];
  if (!ultimo) return { trend: "n/d", motivo: "nello storico non c'è nessun voto misurato" };
  const giorno = (p) => String(p.data).slice(0, 10);
  const prima = [...punti].reverse().find((p) => giorno(p) < giorno(ultimo));
  if (!prima) return { trend: "n/d", motivo: "nello storico c'è un giorno solo: non c'è un prima con cui confrontare" };
  const a = Number(prima.voto_salute);
  const b = Number(ultimo.voto_salute);
  const base = { da: { data: giorno(prima), voto: a }, a: { data: giorno(ultimo), voto: b } };
  if (!Number.isFinite(a) || !Number.isFinite(b)) return { trend: "n/d", ...base, motivo: "uno dei due voti non è un numero" };
  const sa = scalaDelVoto(prima);
  const sb = scalaDelVoto(ultimo);
  const delta = Math.round(b - a);
  if (sa === null || sb === null) {
    return { trend: "scala non dichiarata", ...base, delta, motivo: `da ${a} a ${b}, ma uno dei due voti non dice su che scala è stato fatto: non li confronto` };
  }
  if (sa !== sb) {
    return { trend: "scala cambiata", ...base, delta, motivo: `da ${a} (${sa}) a ${b} (${sb}): due scale diverse non si confrontano` };
  }
  if (Math.abs(delta) < soglia) return { trend: "=", ...base, delta, motivo: `da ${a} a ${b}: meno di ${soglia} punti` };
  return { trend: delta > 0 ? `↑ +${delta}` : `↓ ${delta}`, ...base, delta, motivo: `da ${a} a ${b} sulla stessa scala (${sb})` };
}

/**
 * Lo storico col punto nuovo e il trend ricalcolato su quello storico. PURA: `main` la chiama e poi
 * scrive i due file. Il punto nuovo entra solo se cambia qualcosa di decidibile (stesso dedup di
 * prima); il trend si scrive SEMPRE, perché un trend vecchio è esattamente la bugia di AR-576.
 *
 * @returns {{ serie: object[], scriviStorico: boolean, trend: object }}
 */
export function storicoETrend({ serie = [], nuovoSnap }) {
  const ultimoSnap = serie[serie.length - 1];
  const cambia =
    !ultimoSnap ||
    ultimoSnap.data !== nuovoSnap.data ||
    ultimoSnap.nota !== nuovoSnap.nota ||
    (ultimoSnap.firma ?? "") !== (nuovoSnap.firma ?? "") ||
    ultimoSnap.voto_salute !== nuovoSnap.voto_salute;
  const nuova = cambia ? [...serie, nuovoSnap].slice(-90) : serie;
  return { serie: nuova, scriviStorico: cambia, trend: trendSalute(nuova) };
}

/**
 * Da un timbro di Piacenza all'istante vero. `null` se non si legge.
 *
 * L'offset era scritto a mano (`+02:00`): l'ora legale, vera da fine marzo a fine ottobre e falsa
 * di un'ora negli altri cinque mesi. Sopra questo numero stanno le soglie di freschezza della sonda
 * del volano: d'inverno ogni misura risultava più vecchia di un'ora del vero. Adesso l'offset lo
 * chiede al fuso l'orologio di casa, che sa da solo quando scatta il cambio d'ora.
 *
 * @param {string} dataStr "AAAA-MM-DD HH:MM"
 */
function parsePiacenza(dataStr) {
  if (!dataStr) return null;
  const m = String(dataStr).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return null;
  const [, y, mo, d, h = "12", mi = "00"] = m;
  const t = msDaTimbro(`${y}-${mo}-${d} ${h}:${mi}`);
  return Number.isFinite(t) ? new Date(t) : null;
}

export function oreFa(dataStr) {
  const d = parsePiacenza(dataStr);
  if (!d || Number.isNaN(d.getTime())) return Infinity;
  return (Date.now() - d.getTime()) / 3600000;
}

/**
 * AR-726 — QUANTI DIFETTI RESTANO SI CONTA DALLA LISTA, NON DAL RIASSUNTO SCRITTO NEL FILE.
 *
 * La sonda leggeva `cantiere.meta.aperti` e `cantiere.meta.chiusi`: numeri scritti dentro il registro
 * da chi l'ha toccato per ultimo, con la sua definizione. Il 15/8 `meta.aperti` contava solo le schede
 * etichettate «aperto» (184) mentre il lavoro che restava era 240 — e la sonda scriveva nello storico
 * il numero piccolo, dalla parte comoda. Qui si chiede a `contaDifetti` (stati-cantiere.mjs), come fanno
 * gli altri scrittori: `da_fare` = tutto ciò che non è chiuso. Una lista illeggibile dà `null`, non zero.
 */
export function contiDelCantiere(cantiere) {
  const c = contaDifetti(cantiere?.difetti);
  return { aperti: c.da_fare, chiusi: c.chiusi, letto: c.letto, motivo: c.motivo };
}

function main() {
  const quando = nowPiacenza();
  const app = readJson(APP_PATH);
  const cecita = readJson(CECITA_PATH);
  const brief = readJson(BRIEF_PATH);
  const rad = readJson(RAD_PATH, {
    data: quando,
    tipo: "completa",
    voto_salute_architettura: 72,
    trend: "=",
    sintesi: "",
    dimensioni: [],
    sonda: {},
  });
  const storico = readJson(STORICO_PATH, { serie: [] });
  const cantiere = readJson(join(VAULT, "cantiere-difetti.json"));
  const calibr = readJson(join(VAULT, "calibrazione.json"));
  const autoMig = readJson(join(VAULT, "auto-miglioramento.json"));

  // AR-013: il volano non deve AUTO-CERTIFICARSI leggendo un numero che l'LLM scrive a mano.
  // "loop chiude" richiede PROVE deterministiche di chiusura, non solo tasso_applicazione > 0:
  //   (a) almeno un difetto del cantiere è passato a 'chiuso', OPPURE
  //   (b) la calibrazione ha almeno una previsione registrata (previsto-vs-reale), OPPURE
  //   (c) c'è almeno un esperimento di auto-miglioramento MISURATO.
  // AR-052: la prova di vita del loop guarda la RECENCY (finestra), non lo stock all-time.
  // AR-063: e conta solo previsioni CHIUSE con esito (apprendimento), non righe ancora aperte (intenzione).
  const finestraGg = 14; // AR-052: finestra di recency (giorni)
  const oreFinestra = finestraGg * 24;
  const tasso = Number(app.meta?.tasso_applicazione ?? 0);
  const contiCantiere = contiDelCantiere(cantiere); // AR-726: dalla lista, mai dal meta del file
  const difettiChiusi = contiCantiere.chiusi; // all-time, per storico/output
  const difettiCantiere = Array.isArray(cantiere.difetti) ? cantiere.difetti : [];
  const difettiChiusiRecenti = difettiCantiere.filter(
    (d) => d && d.stato === "chiuso" && oreFa(d.chiuso_il) <= oreFinestra
  ).length; // AR-052
  // AR-063: solo previsioni con esito reale (azzeccata/mancata), non la mera esistenza di righe.
  // AR-180 — il filtro è quello CONDIVISO, non uno rifatto a mano: la sonda contava come prova
  // proprio le righe che calibrazione.mjs dichiara «previsioni non sono mai state» (36 su 42, nate
  // pescando il primo numero di una frase di diario), più quelle banali, quelle misurate da un
  // sensore cieco e quelle nate già chiuse. Chi legge un registro per ricavarne una prova deve usare
  // il filtro del modulo che quel registro lo possiede.
  const previsioniChiuse = Array.isArray(calibr.registro) ? calibr.registro.filter(previsioneValida) : [];
  const previsioniChiuseRecenti = previsioniChiuse.filter((e) => oreFa(e.chiuso_il) <= oreFinestra); // AR-052
  const calibrazionePiena = previsioniChiuseRecenti.length > 0;
  const previsioniAperteRecenti = Array.isArray(calibr.registro)
    ? calibr.registro.filter((e) => e && e.stato === "aperta" && oreFa(e.creato) <= oreFinestra)
    : [];
  // AR-052 + AR-063 + AR-150. La terza condizione è nuova ed è quella che mancava: `stato:"misurato"`
  // è una parola che il motore si scrive da solo. Nove esperimenti su quindici la portavano, e la
  // loro stessa nota diceva «mai testata: il gate non è mai partito». Un esperimento non eseguito
  // che vale come prova di apprendimento è la bugia più costosa del volano.
  const esperimentiMisurati =
    Array.isArray(autoMig.esperimenti) &&
    autoMig.esperimenti.some(
      (e) =>
        e &&
        (e.stato === "misurato" || e.data_misura) &&
        oreFa(e.data_misura || e.chiuso_il) <= oreFinestra &&
        esperimentoProvaApprendimento(e)
    );
  const nonTestati = esperimentiNonTestati(autoMig.esperimenti);
  const esperimentiAperti = Array.isArray(autoMig.esperimenti)
    ? autoMig.esperimenti.filter((e) => e && e.stato === "aperto")
    : [];
  // AR-177 — la prova di business è SOLO roba chiusa e misurata. Prima qui dentro c'erano anche le
  // previsioni APERTE e gli esperimenti APERTI: siccome un cancello hard del giro obbliga a tenerne
  // sempre almeno uno aperto, `loop_chiude` era vero PER COSTRUZIONE — non poteva dire di no nemmeno
  // in teoria. Aprire una previsione non è chiuderla: è il contrario.
  const provaBusiness = calcolaProvaBusiness({ calibrazionePiena, esperimentiMisurati });
  const provaArchitettura = difettiChiusiRecenti > 0;
  const provaChiusura = provaBusiness || provaArchitettura;
  const volano = verdettoVolano({ tasso, provaBusiness, provaArchitettura });
  const loopChiude = volano.chiude;
  // Le aperte non si buttano: diventano un segnale SEPARATO. «Non chiude» con dieci previsioni
  // aperte è vero ma incompleto, e un segnale incompleto viene ignorato. Solo, questa è la prova che
  // la macchina ci sta provando — non che sta imparando.
  const intenzioniAperte = previsioniAperteRecenti.length + esperimentiAperti.length;
  const loopVivoOra = loopVivo({ intenzioniAperte, provaBusiness, provaArchitettura });

  const oreBrief = oreFa(brief.data);
  const oreRad = oreFa(rad.data);
  const giroACadenza = oreBrief <= 6;

  const sensori = cecita.sensori || {};
  const maxCecita = Number(cecita.meta?.max_giri_ciechi ?? 0);
  const sensoriOk = Number(cecita.meta?.sensori_ok ?? 0);
  const sentinelleScattano = maxCecita >= 3 || sensoriOk === 0;

  // ═══ Voto provvisorio 'pending-merge' + firma dello stato DECIDIBILE (fix alert-fatigue) ═══
  // Regola-radice della card: un difetto aperto può stare in 3 stati diversi, ma la sonda li
  // trattava tutti come "aperti" → il voto restava congelato e la sentinella salute_bassa
  // ri-scattava a ogni giro su una condizione già interamente in coda (alert fatigue).
  //   (a) APERTO DAVVERO      → la prova del fix NON è soddisfatta adesso
  //   (b) CHIUSO-IN-CODICE    → la prova del fix è soddisfatta adesso: manca solo il merge+deploy
  //   (c) BLOCCANTE UMANO     → dipende SOLO da un'azione umana già in AZIONI-IN-ATTESA (verifica.tipo === "umano")
  // Fix: (1) accredita i (b) in un voto_provvisorio 'pending-merge'; (2) la firma di stato è
  // la SOLA lista dei (a) — l'unico lavoro NUOVO da decidere. (b) aspettano il merge, (c)
  // aspettano Nicola: nessuno dei due è "nuovo da decidere". Firma vuota = niente da decidere.
  const PESO_GRAVITA = { bloccante: 25, grave: 10, minore: 3 };
  const difetti = Array.isArray(cantiere.difetti) ? cantiere.difetti : [];
  const apertiDifetti = difetti.filter((d) => d && d.stato !== "chiuso");
  const isPendingMerge = (d) => provaPresenteOra(d, leggiFileDelRepo); // (b)
  const isBloccanteUmano = (d) => d.verifica && d.verifica.tipo === "umano"; // (c)
  const isApertoDavvero = (d) => !isPendingMerge(d) && !isBloccanteUmano(d); // (a)
  const penalita = (arr) => arr.reduce((s, d) => s + (PESO_GRAVITA[d.gravita] || 0), 0);
  const pendingMerge = apertiDifetti.filter(isPendingMerge);
  const bloccantiUmani = apertiDifetti.filter(isBloccanteUmano);
  const apertiDavvero = apertiDifetti.filter(isApertoDavvero);
  // Scala cantiere (100 − penalità), l'unica in cui "accredito i pending-merge" e il "−25 a
  // bloccante" hanno senso. Diagnostica: NON tocca voto_salute_architettura (media dei 12 pilastri).
  const votoPieno = Math.max(0, 100 - penalita(apertiDifetti)); // pessimistico: tutto conta finché non è merge+deploy
  const votoProvvisorio = Math.max(0, 100 - penalita(apertiDavvero) - penalita(bloccantiUmani)); // accredita i (b)
  const saluteFirma = apertiDavvero.map((d) => d.id).filter(Boolean).sort().join(",");

  // Traccia giri consecutivi con tasso basso
  rad.sonda_meta = rad.sonda_meta || {};
  const prevBassi = Number(rad.sonda_meta.giri_tasso_basso || 0);
  const giriTassoBasso = volano.sopra_soglia ? 0 : prevBassi + 1;
  const serveRadiografiaCompleta = giriTassoBasso >= 3 || oreRad > 240;

  let verdetto = "ok";
  if (giriTassoBasso >= 3 || oreRad > 240) verdetto = "serve-completa";
  else if (!loopChiude || !giroACadenza || maxCecita >= 3 || !volano.sopra_soglia) verdetto = "attenzione";

  const sonda = {
    data: quando,
    loop_chiude: loopChiude,
    tasso_applicazione: tasso,
    soglia_applicazione: SOGLIA_APPLICAZIONE, // AR-149: la soglia che ha deciso, scritta accanto al verdetto
    tasso_sopra_soglia: volano.sopra_soglia,  // AR-149: «non chiude» per mancanza di prove ≠ per lezioni non usate
    prova_chiusura: provaChiusura,
    finestra_recency_gg: finestraGg, // AR-052
    difetti_chiusi: difettiChiusi,
    difetti_chiusi_recenti: difettiChiusiRecenti, // AR-052
    calibrazione_piena: calibrazionePiena,
    loop_vivo: loopVivoOra,          // AR-177: c'è attività (informativo)
    intenzioni_aperte: intenzioniAperte, // AR-177: le aperte, fuori dalla prova
    previsioni_aperte_recenti: previsioniAperteRecenti.length,
    esperimenti_aperti: esperimentiAperti.length,
    prova_business: provaBusiness,
    prova_architettura: provaArchitettura,
    esperimenti_misurati: esperimentiMisurati,
    esperimenti_non_testati: nonTestati.length,           // AR-150
    esperimenti_non_testati_ids: nonTestati.map((e) => e.id).filter(Boolean),
    giro_a_cadenza: giroACadenza,
    sentinelle_scattano: sentinelleScattano,
    ore_da_ultima_completa: Math.round(oreRad),
    ore_da_ultimo_briefing: Math.round(oreBrief),
    max_giri_ciechi_sensori: maxCecita,
    giri_tasso_basso: giriTassoBasso,
    serve_radiografia_completa: serveRadiografiaCompleta,
    // Voto provvisorio 'pending-merge' + scomposizione a/b/c dei difetti (scala cantiere).
    salute_stato: "pending-merge",
    voto_provvisorio: votoProvvisorio,
    voto_pieno: votoPieno,
    pending_merge: pendingMerge.length,   // (b) chiusi-in-codice: accreditati nel provvisorio
    aperti_davvero: apertiDavvero.length, // (a) l'unico lavoro NUOVO da decidere
    bloccanti_umani: bloccantiUmani.length, // (c) già in AZIONI-IN-ATTESA
    salute_firma: saluteFirma,            // firma dello stato decidibile (ID dei (a))
    verdetto,
    nota: [
      loopChiude ? "loop chiude (con prova)" : volano.motivo,
      nonTestati.length ? `${nonTestati.length} esperimenti dichiarati misurati e mai testati` : null,
      giroACadenza ? `briefing ${Math.round(oreBrief)}h fa` : `briefing STALE (${Math.round(oreBrief)}h)`,
      maxCecita >= 3 ? `cecità sensori ${maxCecita} giri` : `sensori max cecità ${maxCecita}`,
      `salute pending-merge ${votoProvvisorio}/100 (floor ${votoPieno}): ${apertiDavvero.length} aperti-davvero · ${pendingMerge.length} in attesa merge · ${bloccantiUmani.length} bloccanti umani`,
      giriTassoBasso >= 3 ? "tasso basso 3+ giri → radiografia completa" : null,
    ]
      .filter(Boolean)
      .join(" · "),
  };

  // AR-357 — calcolato PRIMA di scrivere, così la copertura finisce anche nel blocco `sonda` che la
  // Cabina legge: un voto senza la sua copertura, ovunque compaia, è un voto parziale letto come intero.
  const misuraPilastri = votoPilastri(rad);
  const misuraVoto = votoPerLoStorico(rad, storico.serie || []);
  sonda.voto_salute = misuraVoto.voto;
  sonda.voto_salute_copertura = misuraVoto.voto_copertura;
  sonda.voto_salute_parziale = misuraVoto.voto_parziale;
  sonda.voto_salute_misurato = misuraVoto.voto_misurato;
  sonda.voto_salute_motivo = misuraVoto.motivo;
  sonda.nota += ` · voto salute ${misuraPilastri.etichetta}`;

  rad.sonda = sonda;
  rad.sonda_meta = { giri_tasso_basso: giriTassoBasso, aggiornato: quando };

  // La SERIE storica resta sulla scala del voto completa (media dei 12 pilastri) per coerenza:
  // il voto_provvisorio (scala cantiere) viaggia come campo diagnostico a parte, non mescolato.
  // Baco 2026-07-07: la completa aveva scritto voto_salute_architettura=0 e ogni sonda ha copiato
  // 0 nello storico per 4 giorni (Andamento a zero). Un voto non valido (<=0/NaN) NON si propaga:
  // si ricalcola dalla media dei pilastri — la stessa scala — e solo in ultima istanza 72.
  // AR-357: la media NON scarta più gli zeri (uno zero è un disastro misurato) e si porta dietro la
  // copertura fin dentro lo snapshot — un voto calcolato su 3 dimensioni di 8 non passa più per un
  // voto sull'intera macchina. Vedi votoPilastri()/votoPerLoStorico() in cima al file.
  const voto = misuraVoto.voto;
  const difettiAperti = contiCantiere.aperti; // AR-726: tutto ciò che non è chiuso, contato adesso
  const oggi = quando.slice(0, 10);
  const nuovoSnap = {
    data: oggi,
    voto_salute: voto,
    // AR-357 — la copertura viaggia SEMPRE accanto al voto: chi legge lo storico deve poter vedere
    // su quante dimensioni è stata fatta la media, altrimenti «31 su 17 di 24» si legge «31».
    voto_copertura: misuraVoto.voto_copertura,
    voto_parziale: misuraVoto.voto_parziale,
    voto_misurato: misuraVoto.voto_misurato,
    voto_provvisorio: votoProvvisorio,
    voto_pieno: votoPieno,
    firma: saluteFirma,
    difetti_aperti: difettiAperti,
    difetti_chiusi: difettiChiusi,
    pending_merge: pendingMerge.length,
    aperti_davvero: apertiDavvero.length,
    bloccanti_umani: bloccantiUmani.length,
    tipo: "sonda",
    nota: sonda.nota,
  };
  // Dedup del punto storico: nuovo snapshot solo se cambia lo stato DECIDIBILE (firma) o il voto —
  // non un punto identico a ogni giro su condizione invariata. AR-576: e il trend della radiografia
  // si ricalcola da quello storico a ogni giro, invece di restare il «=» scritto a mano l'11/8.
  const st = storicoETrend({ serie: storico.serie || [], nuovoSnap });
  rad.trend = st.trend.trend;
  rad.trend_calcolato = { ...st.trend, quando, da: "storico-salute.json (cervello/sonda-volano.mjs)" };
  writeJson(RAD_PATH, rad);
  if (st.scriviStorico) {
    storico.serie = st.serie;
    writeJson(STORICO_PATH, storico);
  }

  stampSegnale(
    "sonda-volano",
    verdetto === "ok" ? "ok" : "warn",
    `${verdetto} · tasso ${Math.round(tasso * 100)}% · ${quando}`
  );

  const out = { quando, sonda, serve_radiografia_completa: serveRadiografiaCompleta };

  if (JSON_MODE) {
    console.log(JSON.stringify(out, null, 2));
  } else {
    console.log(`\n🩻 SONDA VOLANO — ${quando}\n`);
    console.log(`Loop chiude:        ${loopChiude ? "✅" : "❌"} (tasso ${Math.round(tasso * 100)}%)`);
    console.log(`Giro a cadenza:     ${giroACadenza ? "✅" : "❌"} (briefing ${Math.round(oreBrief)}h fa)`);
    console.log(`Sentinelle:         ${sentinelleScattano ? "⚠️  scattate" : "✅ quiete"}`);
    console.log(`Salute pending-merge:${votoProvvisorio}/100 (floor ${votoPieno}) — ${apertiDavvero.length} aperti-davvero · ${pendingMerge.length} in attesa merge · ${bloccantiUmani.length} bloccanti umani`);
    // AR-357 — la copertura si STAMPA, non si nasconde nel JSON: `${misuraPilastri}` chiama toString()
    // della Misura, che include sempre «su N/M dimensioni».
    console.log(`Voto salute (storico): ${misuraPilastri} → ${voto ?? "non misurato"}${misuraVoto.voto_misurato ? "" : " (riportato, NON ri-misurato)"}`);
    console.log(`Firma stato decidibile: ${saluteFirma || "(vuota → niente di nuovo da decidere)"}`);
    console.log(`Verdetto:           ${verdetto}`);
    if (serveRadiografiaCompleta) {
      console.log("\n→ Accoda 🟡 radiografia completa di sé (ritmo settimanale o su comando).");
    }
  }

  process.exit(verdetto === "ok" ? 0 : verdetto === "attenzione" ? 0 : 1);
}

// Gira solo se lanciato direttamente. Prima `main()` partiva anche su import: chiunque volesse
// PROVARE `votoPilastri` faceva scrivere auto-radiografia.json e storico-salute.json come effetto
// collaterale del test. È la stessa trappola già annotata in volano-regole.mjs per calibrazione.mjs
// — e una regola che non si può provare senza sporcare la memoria non viene provata.
if (import.meta.url === `file://${process.argv[1]}`) main();
