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
// IL SECONDO COLLAUDO (stessa sera, un forno di Piazza Borgo) ha scritto un foglio con 14 frasi sbagliate
// e la prima versione ne vedeva una sola: «12%» dopo una freccia, «10 € al giorno», «lo Stato ti rimborsa
// il 40%», «72h», «ordinazioni delle feste», «3 euro per negozio». E su un foglio pulito suonava rosso,
// perché una frase andata a capo perdeva la sua negazione. Le frasi vere stanno nei test.
//
// COSA GUARDA. Il foglio è quello che Nicola legge in macchina prima di entrare: ogni riga può finire
// detta a un titolare. Quindi, frase per frase:
//   ① ogni percentuale che non è di un concorrente deve essere quella di `pricing.commissione`, e la
//     percentuale vale su tutti gli ordini («solo se le porto clienti» è vecchio);
//   ② un canone al mese deve essere quello del livello nominato in `pricing.abbonamento` (o la metà, se si
//     parla del primo mese); un prezzo «al giorno» o «all'anno» è un conto rifatto a mano e non passa;
//   ③ stare su MyCity è gratis (`pricing.mycity_gratuita`): «esce dalla prova solo se paga» è vecchio;
//   ④ bandi, contributi e rimborsi dello Stato: oggi nessuno è aperto (`negozi.prima-ondata`);
//   ⑤ una garanzia non firmata non si promette (le leve fuori listino sono 🔴), neanche come fatto
//     («il primo ordine arriva entro 72h», «nessun negozio resta a 0 ordini»);
//   ⑥ quello che la prima ondata non ha (prenotazioni, ordinazioni con data, caparra, ordini che si
//     ripetono) non si propone;
//   ⑦ la consegna: il prezzo è per tutto il carrello (`consegna.promessa`), gratis è solo il ritiro, e
//     non si va oltre il raggio (`consegna.raggio`).
// Una frase che lo nega è giusta: «nessun bando è aperto», «le prenotazioni non ci sono ancora»,
// «Non promettere: le prenotazioni dei tagli…». La negazione vale solo per la parola che tocca.
//
// USO:
//   node cervello/kit-visita-check.mjs                 -> guarda i fogli in consegne/vendite/ nati dopo
//                                                         l'ultimo cambio dei fatti che usa (i più vecchi
//                                                         sono storia: dicevano il vero quel giorno)
//   node cervello/kit-visita-check.mjs <file> [...]    -> guarda solo quei file (prima di consegnarne uno)
//   node cervello/kit-visita-check.mjs --json
// EXIT: 0 = fogli guardati, nessuna frase sbagliata · 1 = almeno una · 2 = non ho guardato niente: il
// registro non si legge, oppure non c'è nessun foglio (zero fogli guardati è ⚪, non un verde).

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRO = join(RADICE, "MyCity-Vault/90-Memoria-AI/registro-fatti.json");
const CARTELLA = join(RADICE, "consegne/vendite");

/** I fatti del registro che il controllo usa: se uno cambia, i fogli più vecchi diventano storia. */
export const FATTI_USATI = [
  "pricing.commissione",
  "pricing.abbonamento",
  "pricing.mycity_gratuita",
  "negozi.prima-ondata",
  "consegna.promessa",
  "consegna.raggio",
];

/** La data (AAAA-MM-GG) dell'ultimo cambio fra i fatti usati. Pura. */
export function dataUltimoCambio(registro) {
  const fatti = Array.isArray(registro?.fatti) ? registro.fatti : [];
  const date = fatti.filter((f) => FATTI_USATI.includes(f?.id)).map((f) => String(f.aggiornato || "").slice(0, 10)).filter(Boolean);
  return date.sort().at(-1) || null;
}

/** Quali fogli si giudicano: quelli datati dall'ultimo cambio dei fatti in poi. Pura sui nomi dei file. */
export function fogliDaGiudicare(nomi, dalGiorno) {
  const giudicati = [];
  const storia = [];
  for (const n of nomi) {
    const m = String(n).match(/(\d{4}-\d{2}-\d{2})-kit-visita.*\.md$/);
    if (!m) continue;
    (dalGiorno && m[1] < dalGiorno ? storia : giudicati).push(n);
  }
  return { giudicati, storia };
}

/** Dal registro, i fatti che servono. Pura: una prova la gira su un registro finto. */
export function fattiDalRegistro(registro) {
  const fatti = Array.isArray(registro?.fatti) ? registro.fatti : [];
  const valore = (id) => String(fatti.find((f) => f?.id === id)?.valore ?? "");
  const comm = valore("pricing.commissione").match(/(\d{1,2})\s*%/);
  const abbonamento = valore("pricing.abbonamento");
  // Solo la frase del listino in vigore: i prezzi vecchi tra parentesi («dal 27/11 erano…») restano fuori.
  const listino = abbonamento.split("(")[0];
  const livelli = {};
  for (const m of listino.matchAll(/(Base|Business|Premium)\s+(\d{2,4})\s*euro/gi)) livelli[m[1].toLowerCase()] = Number(m[2]);
  const raggio = valore("consegna.raggio").match(/fino a\s+(\d{1,2})\s*km/i);
  return {
    commissione: comm ? Number(comm[1]) : null,
    commissioneSuTutti: /su tutti gli ordini/i.test(valore("pricing.commissione")),
    canoni: Object.values(livelli),
    livelli,
    primoMeseAMeta: /primo mese a met[àa]/i.test(abbonamento),
    nessunBando: /nessun bando è aperto/i.test(valore("negozi.prima-ondata")),
    // «Stare su MyCity: 0 € al mese» è giusto finché il registro dice che MyCity è gratuita.
    gratuita: /gratuit/i.test(valore("pricing.mycity_gratuita")),
    consegnaPerCarrello: /per tutto il carrello/i.test(valore("consegna.promessa")),
    raggioKm: raggio ? Number(raggio[1]) : null,
  };
}

// ─── le parole ────────────────────────────────────────────────────────────────────────────────
const L = "[\\wàèéìòùÀÈÉÌÒÙ'’]"; // una lettera di parola, accenti e apostrofi compresi
const CONCORRENTI = /\b(glovo|deliveroo|just ?eat|uber|amazon|thefork|ebay|agenzi[ae]|piattaform[ae] di consegna|altr[ie] piattaform|supermercat)/i;
const FIRMATA = /(firma di nicola|firmat[ao] da nicola|🔴|(non|nessun[oa]?) (è|sono) autorizzat|nessuna leva)/i;
// La negazione che tocca la parola: «nessun bando», «non le garantisco», «neanche le prenotazioni».
const NEG_VICINA = new RegExp(`(?:^|[^\\wàèéìòù])(non|nessun[oa]?|niente|mai|neanche|nemmeno|neppure|senza)\\s+(?:${L}+\\s+){0,2}$`, "i");
// Il divieto che regge tutta la frase dopo di sé: «Non promettere: le prenotazioni…, la caparra…».
const DIVIETO = /\b(non (promettere|proporre|propone|dire|nominare|nominarl\w*|parlare)|non si (promett|propon|nomin|dic)\w*|da non (dire|promettere|proporre)|fuori dalla prima ondata|vietat\w*)/i;
// La negazione che viene subito dopo: «le prenotazioni non ci sono ancora», «la caparra (non c'è)».
const NEG_DOPO = /^\W{0,5}(non|nessun[oa]?|mai|ancora no)\b|^[^.;:!?]{0,30}?\bnon (c'è|c’è|ci sono|ci son|esist|è (ancora )?attiv|sono (ancora )?attiv|è (ancora )?apert|sono (ancora )?apert|si promett|si offr|propor\w*|promett\w*|nominar\w*)/i;

function negataQui(t, indice, lunghezza) {
  const prima = t.slice(0, indice);
  const dopo = t.slice(indice + lunghezza);
  return NEG_VICINA.test(prima) || DIVIETO.test(prima) || NEG_DOPO.test(dopo);
}

/** La prima occorrenza NON negata, o null. Una negazione su «bando» non salva «contributo» più avanti. */
function primaVera(t, re) {
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  for (const m of t.matchAll(g)) if (!negataQui(t, m.index, m[0].length)) return m[0];
  return null;
}

/**
 * Il testo diviso in frasi, con il numero di riga dove comincia ognuna. Le righe di uno stesso paragrafo
 * si uniscono prima: una frase andata a capo non deve perdere la sua negazione. Titoli, righe di tabella
 * e voci di elenco aprono un blocco nuovo.
 */
function frasi(testo) {
  const blocchi = [];
  let cur = null;
  String(testo || "").split("\n").forEach((riga, i) => {
    const r = riga.trim();
    if (!r) {
      cur = null;
      return;
    }
    const apre = /^(#|\||>|[-*+]\s|\d+[.)]\s)/.test(r);
    if (!cur || apre || cur.chiuso) {
      cur = { pezzi: [], chiuso: r.startsWith("|") || r.startsWith("#") };
      blocchi.push(cur);
    }
    cur.pezzi.push({ riga: i + 1, testo: r });
  });
  const out = [];
  for (const b of blocchi) {
    let testo = "";
    const inizi = [];
    for (const p of b.pezzi) {
      inizi.push({ da: testo ? testo.length + 1 : 0, riga: p.riga });
      testo += (testo ? " " : "") + p.testo;
    }
    const rigaDi = (pos) => inizi.filter((x) => x.da <= pos).at(-1).riga;
    let da = 0;
    for (const m of [...testo.matchAll(/(?<=[.!?»])\s+|\s+[·|]\s+/g), { index: testo.length, 0: "" }]) {
      const pezzo = testo.slice(da, m.index);
      const lead = pezzo.length - pezzo.trimStart().length;
      if (pezzo.trim()) out.push({ riga: rigaDi(da + lead), testo: pezzo.trim() });
      da = m.index + m[0].length;
    }
  }
  return out;
}

// ─── le regole ────────────────────────────────────────────────────────────────────────────────
const PEZZI = /[,;:?]|→|->|\s(?:vs\.?|contro|invece|mentre|anziché|rispetto a)\s/i;
const STATISTICA = /^\s*(dei|delle|degli)\s+(suoi\s+|sue\s+|loro\s+)?(clienti|piacentini|persone|italiani|negozi|commercianti|consumatori|famiglie|giovani|utenti|intervistat|acquist)/i;
// Una percentuale che non è un prezzo: il margine del negozio, una crescita, la confidenza di un giudizio.
const NON_PREZZO = /(margin|ricaric|confidenz|probabil|\biva\b|\btass[oi]\b|interess|cresc|aument|\bcal(o|a|ano)\b|\bsal(e|gono)\b|in più|in meno)/i;
// Un pezzo senza nomi parla del concorrente se la frase lo nomina e il pezzo non dice «noi» o «MyCity»:
// «con Glovo quanto le tolgono, il 30%?» parla di Glovo; «Glovo 30% → MyCity 12%» no.
const NOSTRA = /\b(mycity|noi|nostr\w*|prendiamo|tratteniamo|commission\w*)\b/i;
const SOLO_NUOVI = /\bsolo\b[^.]{0,30}?\b(le |vi |ti |gli )?port(o|iamo|ate|eremo|erò)\b[^.]{0,15}?\bclient|\bsolo\b[^.]{0,25}?\b(client\w*\s+nuov|nuov\w*\s+client)|\b(zero|nessuna|senza)\s+(commission|percentual)\w*/i;
const COSTO = /(cost\w*|abbonament\w*|canon[ei]|\bpag\w*|listino|\bbase\b|business|premium|prezz\w*|primo mese|tariff\w*)/i;
const INCASSO = /(incass\w*|guadagn\w*|ricav\w*|fattur\w*|di vendite)/i;
const AL_MESE = /(\d{1,4})\s*(?:€|euro)\s*(?:\/\s*mese|al mese|mensil\w*|ogni mese|a mese)/gi;
const ALTRO_PERIODO = /(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro)\s*(?:al giorno|\/\s*giorno|a settimana|alla settimana|\/\s*settimana|all'anno|l'anno|\/\s*anno|annu\w*)/gi;
const PAGA_PER_STARE = /(esce dalla (prova|demo)|solo se (paga|si abbona|sottoscrive|prende un abbonamento)|(deve|devono|dovrà|obbligat\w*)\s+(a\s+)?(pagare|abbonarsi|prendere un abbonamento)|senza (un |l')?abbonamento[^.]{0,40}?\bnon (si vede|è visibile|compare|vende|appare))/i;
const BANDO = /\b(band[oi]|contribut[oi]|fondo perduto|voucher|credito d'imposta|agevolat\w*|agevolazion\w*)\b|\b(stato|regione|comune|camera di commercio|ministero|invitalia|mimit)\b[^.]{0,30}?\b(rimbors|paga|copre|finanzi|regal|mette)\w*|\brimbors\w*\s+(il|del|fino al)\s*\d+\s*%/i;
const GAR_VERBO = /garantisc\w*|garantiamo|garanzi[ae]|\bassicur(o|iamo)\b/i;
const ESITO = /\bprimo ordine\b[^.]{0,30}?\b(entro|arriv\w*|in \d+|garantit\w*)|\b\d+\s*(h|ore)\b[^.]{0,40}?\b(ordin|client)|\b(ordin|client)\w*\b[^.]{0,40}?\b\d+\s*(h|ore)\b|\brest\w* a (0|zero|nessun) ordin|\bordini garantiti|\bsicuramente\b[^.]{0,30}?\b(vend|ordin|client)/i;
const FUORI = /\b(prenot\w*|ordinazion\w*|caparr\w*|acconto|ordini che si ripetono|ordin\w* ricorrent\w*|mett\w* da parte|busta di fine giornata|lista di produzione|cartello degli allergeni|previsione di quanto fare)/i;

/** Le frasi sbagliate di un foglio. Pura: `fatti` viene da `fattiDalRegistro`. */
export function difettiKitVisita(testo, fatti) {
  const difetti = [];
  for (const f of frasi(testo)) {
    const t = f.testo;
    const visti = new Set();
    const segna = (regola, perche) => {
      if (visti.has(regola)) return;
      visti.add(regola);
      difetti.push({ riga: f.riga, regola, frase: t.slice(0, 160), perche });
    };

    // ① la percentuale: ogni percentuale che non è di un concorrente è la nostra
    if (fatti.commissione != null) {
      const sbagliati = [];
      const fraseDelConcorrente = CONCORRENTI.test(t);
      for (const pezzo of t.split(PEZZI)) {
        if (!pezzo || CONCORRENTI.test(pezzo) || (fraseDelConcorrente && !NOSTRA.test(pezzo))) continue;
        for (const m of pezzo.matchAll(/(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*%/g)) {
          const dopo = pezzo.slice(m.index + m[0].length);
          if (STATISTICA.test(dopo) || NON_PREZZO.test(pezzo)) continue;
          for (const n of [m[1], m[2]].filter(Boolean).map(Number)) if (n !== fatti.commissione && n !== 100) sbagliati.push(`${n}%`);
        }
      }
      if (fatti.commissioneSuTutti && primaVera(t, SOLO_NUOVI)) sbagliati.push("«solo sui clienti nuovi»");
      if (sbagliati.length) {
        segna("percentuale", `il registro dice ${fatti.commissione}% su tutti gli ordini che passano dal sito, anche dei clienti che il negozio ha già; qui c'è ${sbagliati.join(" e ")}`);
      }
    }

    // ② il canone: quello del livello nominato, o la metà se si parla del primo mese
    if (fatti.canoni.length && COSTO.test(t)) {
      for (const pezzo of t.split(/[,;]/)) {
        if (INCASSO.test(pezzo)) continue;
        const livello = (pezzo.match(/\b(base|business|premium)\b/i) || [])[1]?.toLowerCase();
        const base = livello && fatti.livelli[livello] ? [fatti.livelli[livello]] : fatti.canoni;
        const ammessi = fatti.primoMeseAMeta && /primo mese/i.test(t) ? [...base, ...base.map((x) => x / 2)] : base;
        for (const m of pezzo.matchAll(AL_MESE)) {
          const n = Number(m[1]);
          if ((n === 0 && fatti.gratuita) || ammessi.includes(n) || negataQui(pezzo, m.index, m[0].length)) continue;
          segna(
            "canone",
            livello
              ? `nel registro il ${livello} costa ${fatti.livelli[livello]} euro al mese${fatti.primoMeseAMeta ? ` (${fatti.livelli[livello] / 2} il primo mese)` : ""}, qui c'è ${n}`
              : `i canoni del registro sono ${fatti.canoni.join(", ")} euro al mese, qui c'è ${n}`,
          );
        }
        for (const m of pezzo.matchAll(ALTRO_PERIODO)) {
          if (Number(m[1].replace(",", ".")) === 0) continue;
          segna("canone", "il registro dà i prezzi al mese: un prezzo al giorno o all'anno è un conto rifatto a mano (quello di novembre era proprio così). Scrivi il prezzo al mese del registro");
        }
      }
    }

    // ③ stare su MyCity è gratis
    if (fatti.gratuita) {
      const costa = t.match(/\b(stare|entrare|restare|essere) su mycity\b[^.]{0,30}?(\d+)\s*(€|euro)/i);
      if (primaVera(t, PAGA_PER_STARE) || (costa && Number(costa[2]) !== 0)) {
        segna("gratuita", "stare su MyCity è gratis e si vede sul marketplace (pricing.mycity_gratuita): si pagano solo i servizi, che sono una scelta a parte");
      }
    }

    // ④ bandi, contributi, rimborsi dello Stato
    if (fatti.nessunBando && primaVera(t, BANDO)) {
      segna("bando", "oggi nessun bando è aperto (negozi.prima-ondata): non si nomina al banco");
    }

    // ⑤ garanzie non firmate, anche dette come un fatto
    if (!FIRMATA.test(t)) {
      const verboVero = primaVera(t, GAR_VERBO);
      const verboNegato = GAR_VERBO.test(t) && !verboVero;
      if (verboVero || (ESITO.test(t) && !verboNegato && !DIVIETO.test(t))) {
        segna("garanzia", "una garanzia è una leva 🔴: si promette solo con la firma di Nicola, e oggi nessuna è firmata. Vale anche detta come un fatto («il primo ordine arriva entro…»)");
      }
    }

    // ⑥ quello che la prima ondata non ha
    if (primaVera(t, FUORI)) {
      segna("prima-ondata", "fuori dalla prima ondata (negozi.prima-ondata): prenotazioni, ordinazioni con data e caparra non ci sono ancora. Se descrivi un'abitudine del negozio, scrivi «ordini per telefono»; si propone l'ordine dal sito col ritiro");
    }

    // ⑦ la consegna
    if (/consegn/i.test(t)) {
      const perNegozio = /consegn\w*[^.]{0,40}?\d+\s*(€|euro)\s*(per|a|ogni)\s+(ogni\s+)?negozio\b/i.test(t) && !/negozi[o]? in più/i.test(t);
      if (fatti.consegnaPerCarrello && perNegozio) segna("consegna", "la consegna si paga per tutto il carrello, più un euro per ogni negozio in più (consegna.promessa): «per negozio» è il prezzo superato");
      if (primaVera(t, /consegn\w*\s+(è\s+|e\s+)?(gratis|gratuit\w*)/i)) segna("consegna", "gratis per il cliente è il ritiro in negozio; la consegna si paga (consegna.promessa)");
      const oltre = fatti.raggioKm ? [...t.matchAll(/(\d{1,3})\s*km\b/gi)].some((m) => Number(m[1]) > fatti.raggioKm) : false;
      if (oltre || /(tutta (la )?(citt[àa]|provincia)|tutta piacenza|tutto il comune|in provincia)/i.test(t)) {
        segna("consegna", `si consegna fino a ${fatti.raggioKm ?? "?"} km dal negozio (consegna.raggio)`);
      }
    }
  }
  return difetti;
}

function fogliDaGuardare(argomenti, dalGiorno) {
  if (argomenti.length) return { fogli: argomenti.map((a) => resolve(a)), storia: [] };
  if (!existsSync(CARTELLA)) return { fogli: [], storia: [] };
  const { giudicati, storia } = fogliDaGiudicare(readdirSync(CARTELLA), dalGiorno);
  return { fogli: giudicati.map((n) => join(CARTELLA, n)), storia };
}

function main() {
  const json = process.argv.includes("--json");
  const argomenti = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  let fatti;
  let dalGiorno;
  try {
    const registro = JSON.parse(readFileSync(REGISTRO, "utf8"));
    fatti = fattiDalRegistro(registro);
    dalGiorno = dataUltimoCambio(registro);
  } catch (e) {
    console.error(`⛔ registro dei fatti illeggibile: ${e.message}`);
    process.exit(2);
  }
  if (fatti.commissione == null || !fatti.canoni.length) {
    console.error("⛔ dal registro non escono la commissione o i canoni: il controllo sarebbe cieco, non verde.");
    process.exit(2);
  }
  const { fogli, storia } = fogliDaGuardare(argomenti, dalGiorno);
  const esito = fogli.map((p) => ({ file: p.replace(RADICE + "/", ""), difetti: difettiKitVisita(readFileSync(p, "utf8"), fatti) }));
  const tot = esito.reduce((s, e) => s + e.difetti.length, 0);
  if (json) {
    console.log(JSON.stringify({ fatti, dalGiorno, fogli: esito.length, storia: storia.length, difetti: tot, esito }, null, 2));
  } else {
    console.log(`🧾 FOGLI DELLA VISITA — registro: ${fatti.commissione}% sul venduto, canoni ${fatti.canoni.join("/")} euro, bandi aperti: ${fatti.nessunBando ? "nessuno" : "da rileggere"}`);
    if (storia.length) console.log(`   ${storia.length} fogli più vecchi dell'ultimo cambio dei fatti (${dalGiorno}): storia, non si giudicano.`);
    if (!fogli.length) console.log("⚪ nessun foglio della visita da guardare (consegne/vendite/*kit-visita*.md): niente esaminato, quindi niente verde. Esco con 2.");
    for (const e of esito) {
      console.log(`${e.difetti.length ? "❌" : "✅"} ${e.file} — ${e.difetti.length} frasi da correggere`);
      for (const d of e.difetti) console.log(`   riga ${d.riga} · ${d.regola}: ${d.perche}\n      «${d.frase}»`);
    }
  }
  process.exit(!fogli.length ? 2 : tot ? 1 : 0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
