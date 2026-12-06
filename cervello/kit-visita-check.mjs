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
//   ② un canone al mese deve essere uno dei due livelli del listino (dal 05/12/2026: la versione gratis, 0 euro,
//     e l'abbonamento unico da 100 euro al mese), letto da `sdg.abbonamenti` E da `pricing.abbonamento`: se i
//     due fatti non dicono lo stesso canone il controllo è cieco. Il primo mese dell'abbonamento è gratis, quindi
//     «il primo mese costa la metà» è vecchio, e lo sono i nomi delle tre fasce di prima (Base, Business,
//     Premium; «Google My Business» no); un prezzo «al giorno» o «all'anno» è un conto rifatto a mano e non
//     passa. Anche scritto alla buona: «Business 200 €», «Primo mese 50 €», «| Al mese | 0 € | 120 € |» (la
//     regola sta in cervello/listino-registro.mjs, la stessa della proposta e del calendario social);
//   ③ stare su MyCity è gratis (`pricing.mycity_gratuita`): «esce dalla prova solo se paga» è vecchio;
//   ④ bandi, contributi e rimborsi dello Stato: oggi nessuno è aperto (`negozi.prima-ondata`);
//   ⑤ una garanzia non firmata non si promette (le leve fuori listino sono 🔴), neanche come fatto
//     («il primo ordine arriva entro 72h», «nessun negozio resta a 0 ordini»);
//   ⑥ quello che la prima ondata non ha (prenotazioni, ordinazioni con data, caparra, ordini che si
//     ripetono) non si propone;
//   ⑦ la consegna: il prezzo è per tutto il carrello (`consegna.promessa`), gratis è solo il ritiro, e
//     non si va oltre il raggio (`consegna.raggio`);
//   ⑧ il link d'iscrizione del sito (mycity-marketplace.com/sell) vale solo per la vetrina «Solo MyCity», e la frase
//     lo dice: chi si iscrive da lì finisce sulla pagina dell'abbonamento del sito, che il 05/12/2026 mostra ancora le
//     tre fasce di prima. Per i servizi il titolare dice sì a chi gli porta la proposta (`sdg.abbonamenti`). Nato
//     nella terza passata sul listino (06/12/2026): la scheda della visita chiudeva ancora con «Iscrizione insieme…
//     mycity-marketplace.com/sell» anche per chi voleva i servizi;
//   ⑨ nessuno dei due livelli è «illimitato»: dal 06/12/2026 alle 23:05 (tabella dei limiti firmata da Nicola,
//     `pricing.abbonamento`) anche l'abbonamento ha un limite al mese, 10 volte la versione gratis. La scheda della
//     visita del 26/11 diceva «Se vuole tutto senza limiti, l'abbonamento costa 100 € al mese»: questo controllo non
//     lo guardava, e il guardiano dei fatti lo trovava solo nelle due frasi esatte. La regola sta in
//     cervello/listino-registro.mjs (senzaLimiteNelListino), la stessa della proposta e del calendario social: guarda
//     solo le frasi che parlano del listino, quindi «la consegna è senza limiti di orario» resta giusta. Nelle
//     tabelle del listino la colonna dice il livello (senzaLimiteNelleTabelle): «| Storie | Una al giorno | Senza
//     limite |» sotto «| Listino | Versione gratis | Abbonamento |» è rossa, com'era la tabella della scheda.
//     Dal collaudo del 06/12/2026 il foglio si legge intero (senzaLimiteNelTesto): una frase che non nomina il
//     livello prende quello della frase prima («L'abbonamento costa 100 € al mese. È illimitato.»), del titolo
//     sopra («## L'abbonamento»), della voce d'elenco madre o dell'etichetta della riga di tabella;
//   ⑩ i numeri dei limiti: «SDG passa 4 volte al mese», «50 contenuti al mese con la versione gratis», «20 video al
//     giorno» sono più di quanto la tabella dà a quel livello, e i contenuti della versione gratis non vanno su
//     TikTok o Google. Stessa regola della proposta e del calendario (numeriNelTesto, cervello/listino-registro.mjs):
//     i numeri vengono dal registro, e uno detto al giorno o a settimana si porta al mese.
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
// registro non si legge (o non dà il canone dell'abbonamento, o i due fatti del listino non coincidono),
// oppure non c'è nessun foglio (zero fogli
// guardati è ⚪, non un verde).
// KIT_VISITA_REGISTRO=<file> legge un altro registro: serve alla prova che il controllo resta cieco se il
// registro cambia forma.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { listinoDalRegistro, importiFuoriListino, padroneDi, livelloNominato, senzaLimiteNelTesto, numeriNelTesto, FASCIA_VECCHIA, CONCORRENTI } from "./listino-registro.mjs";

const RADICE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRO = process.env.KIT_VISITA_REGISTRO ? resolve(process.env.KIT_VISITA_REGISTRO) : join(RADICE, "MyCity-Vault/90-Memoria-AI/registro-fatti.json");
const CARTELLA = join(RADICE, "consegne/vendite");

/** I fatti del registro che il controllo usa: se uno cambia, i fogli più vecchi diventano storia. */
export const FATTI_USATI = [
  "pricing.commissione",
  "pricing.abbonamento",
  "sdg.abbonamenti",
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
  // Il listino del 05/12/2026, letto da sdg.abbonamenti E da pricing.abbonamento (cervello/listino-registro.mjs):
  // «due livelli … la versione GRATIS, per sempre … l'ABBONAMENTO unico da 100 euro al mese». Si legge solo questa
  // forma: se il registro torna a tre fasce, cambia le parole o i due fatti dicono canoni diversi, l'abbonamento
  // non esce e il controllo è cieco (exit 2), non verde. «Gli abbonamenti già attivi passano a 100 euro» non conta.
  const listino = listinoDalRegistro(registro);
  const livelli = {};
  if (listino.forma) {
    livelli.gratis = 0;
    if (listino.canone != null) livelli.abbonamento = listino.canone;
  }
  // Al foglio della visita servono la forma, il canone e il primo mese: gli altri numeri sono della proposta.
  const problemi = listino.problemi.filter((p) => ["forma", "canone", "primoMese"].includes(p.campo)).map((p) => p.messaggio);
  const raggio = valore("consegna.raggio").match(/fino a\s+(\d{1,2})\s*km/i);
  return {
    commissione: comm ? Number(comm[1]) : null,
    commissioneSuTutti: /su tutti gli ordini/i.test(valore("pricing.commissione")),
    canoni: Object.values(livelli),
    livelli,
    primoMeseGratis: listino.primoMeseGratis === true,
    fattore: listino.fattore,
    // I limiti al mese dei due livelli (tabella del 06/12/2026), per la regola ⑩: letti dal registro, mai a mano.
    limiti: listino.limiti,
    problemi,
    nessunBando: /nessun bando è aperto/i.test(valore("negozi.prima-ondata")),
    // «Stare su MyCity: 0 € al mese» è giusto finché il registro dice che MyCity è gratuita.
    gratuita: /gratuit/i.test(valore("pricing.mycity_gratuita")),
    consegnaPerCarrello: /per tutto il carrello/i.test(valore("consegna.promessa")),
    raggioKm: raggio ? Number(raggio[1]) : null,
  };
}

// ─── le parole ────────────────────────────────────────────────────────────────────────────────
const L = "[\\wàèéìòùÀÈÉÌÒÙ'’]"; // una lettera di parola, accenti e apostrofi compresi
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

/**
 * Le righe che stanno sotto un titolo che vieta («## Da non dire mai», «### Cosa non promettere»): lì le frasi sono
 * gli esempi di quello che non si dice, e non si giudicano come promesse. Finisce al titolo dopo dello stesso livello.
 */
function sottoUnDivieto(testo) {
  const righe = new Set();
  let livello = 0;
  String(testo || "").split("\n").forEach((riga, i) => {
    const t = riga.trim().match(/^(#{1,6})\s+(.*)$/);
    if (t) livello = DIVIETO.test(t[2]) || /\bda non dire\b|\bnon dire\b/i.test(t[2]) ? t[1].length : livello && t[1].length > livello ? livello : 0;
    else if (livello) righe.add(i + 1);
  });
  return righe;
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

/** L'importo [da, a) di un testo è di un concorrente o dell'incasso del negozio (cervello/listino-registro.mjs). */
const diAltri = (t, da, a) => ["concorrente", "incasso"].includes(padroneDi(t, da, a));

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
// «1.500 € al mese» non è «500 € al mese»: il numero comincia dove non c'è una cifra prima (terza passata, 06/12/2026).
const AL_MESE = /(?<![\d.,])(\d{1,4})\s*(?:€|euro)\s*(?:\/\s*mese|al mese|mensil\w*|ogni mese|a mese)/gi;
const ALTRO_PERIODO = /(?<![\d.,])(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:€|euro)\s*(?:al giorno|\/\s*giorno|a settimana|alla settimana|\/\s*settimana|all'anno|l'anno|\/\s*anno|annu\w*)/gi;
// Le tre fasce di prima (FASCIA_VECCHIA) vengono da cervello/listino-registro.mjs: «Google My Business» non c'entra.
// La frase che le racconta come storia: «le tre fasce di prima non si vendono più».
const STORICO = /(non si vendono più|non (esiste|esistono|ci sono|c'è|c’è) più|di prima|superat\w*|vecch\w*|fino al 0?5\/12)/i;
// «metà» finisce con una lettera accentata, che per \b non è una lettera: il confine si scrive a mano.
const A_META = /\bmet[àa](?![\wàèéìòù])|mezzo prezzo|\b50\s*%/i;
const PAGA_PER_STARE = /(esce dalla (prova|demo)|solo se (paga|si abbona|sottoscrive|prende un abbonamento)|(deve|devono|dovrà|obbligat\w*)\s+(a\s+)?(pagare|abbonarsi|prendere un abbonamento)|senza (un |l')?abbonamento[^.]{0,40}?\bnon (si vede|è visibile|compare|vende|appare))/i;
const BANDO = /\b(band[oi]|contribut[oi]|fondo perduto|voucher|credito d'imposta|agevolat\w*|agevolazion\w*)\b|\b(stato|regione|comune|camera di commercio|ministero|invitalia|mimit)\b[^.]{0,30}?\b(rimbors|paga|copre|finanzi|regal|mette)\w*|\brimbors\w*\s+(il|del|fino al)\s*\d+\s*%/i;
const GAR_VERBO = /garantisc\w*|garantiamo|garanzi[ae]|\bassicur(o|iamo)\b/i;
const ESITO = /\bprimo ordine\b[^.]{0,30}?\b(entro|arriv\w*|in \d+|garantit\w*)|\b\d+\s*(h|ore)\b[^.]{0,40}?\b(ordin|client)|\b(ordin|client)\w*\b[^.]{0,40}?\b\d+\s*(h|ore)\b|\brest\w* a (0|zero|nessun) ordin|\bordini garantiti|\bsicuramente\b[^.]{0,30}?\b(vend|ordin|client)/i;
// ⑧ il link d'iscrizione del sito: «/sell», non «/seller/…».
const LINK_SELL = /(?:mycity-marketplace\.com)?\/sell(?![\w/-])/i;
const SOLO_VETRINA = /\bsolo\b[^.]{0,40}?\bvetrina\b|\bvetrina\b[^.]{0,30}?\bsolo\b|\bsolo mycity\b/i;
const SERVIZI_DETTI = /\bservizi\b|\babbonament\w*|\bversione gratis\b|\bsocial\b|\bfoto e video\b|\bsito web\b/gi;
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

    // ② il canone: la versione gratis (0) o l'abbonamento unico; il primo mese è gratis, non a metà.
    // Prima la regola comune dei prezzi scritti alla buona («Business 200 €», «Primo mese 50 €», «100 € al
    // giorno»): vale anche dove la frase non dice «costa» o «abbonamento» (collaudo del 05/12/2026).
    if (fatti.livelli.abbonamento != null) {
      for (const x of importiFuoriListino(t, fatti.livelli.abbonamento)) {
        const i = t.indexOf(x.importo);
        if (i >= 0 && negataQui(t, i, x.importo.length)) continue;
        segna("canone", `${x.perche} (sdg.abbonamenti, pricing.abbonamento): qui c'è «${x.importo}»`);
      }
    }
    if (fatti.livelli.abbonamento != null && COSTO.test(t)) {
      const ab = fatti.livelli.abbonamento;
      const listino = `nel registro ci sono la versione gratis e l'abbonamento da ${ab} euro al mese${fatti.primoMeseGratis ? ", col primo mese gratis" : ""}`;
      const vecchia = t.match(FASCIA_VECCHIA);
      if (vecchia && !STORICO.test(t) && !negataQui(t, vecchia.index, vecchia[0].length)) {
        segna("canone", `le tre fasce di prima non si vendono più (pricing.abbonamento, 05/12/2026): ${listino}. Qui c'è «${vecchia[0]}»`);
      }
      if (fatti.primoMeseGratis && /primo mese/i.test(t) && primaVera(t, A_META)) {
        segna("canone", `il primo mese dell'abbonamento è gratis (pricing.abbonamento, 05/12/2026), non a metà`);
      }
      // Le parti fra virgole e punti e virgola, ma non la virgola dei decimali: «4,50 € al giorno» resta intero
      // (terza passata, 06/12/2026). L'importo di un concorrente o dell'incasso del negozio non si giudica, quello
      // nostro accanto sì: «un'agenzia costa 1.500 € al mese» no, «incassate 4,50 € al giorno» no (padroneDi).
      for (const pezzo of t.split(/(?<!\d)[,;]|[,;](?!\d)/)) {
        // Il pezzo che parla solo della versione gratis ammette solo 0; gli altri uno dei due livelli. «Il primo mese
        // è gratis» parla dell'abbonamento (livelloNominato, cervello/listino-registro.mjs).
        const soloGratis = livelloNominato(pezzo) === "gratis";
        const ammessi = soloGratis && fatti.livelli.gratis != null ? [fatti.livelli.gratis] : fatti.canoni;
        for (const m of pezzo.matchAll(AL_MESE)) {
          const n = Number(m[1]);
          if (diAltri(pezzo, m.index, m.index + m[0].length)) continue;
          if ((n === 0 && fatti.gratuita) || ammessi.includes(n) || negataQui(pezzo, m.index, m[0].length)) continue;
          segna("canone", soloGratis ? `la versione gratis non costa niente (pricing.abbonamento), qui c'è ${n}` : `${listino}: qui c'è ${n}`);
        }
        for (const m of pezzo.matchAll(ALTRO_PERIODO)) {
          if (Number(m[1].replace(",", ".")) === 0 || diAltri(pezzo, m.index, m.index + m[0].length)) continue;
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

    // ⑧ il link d'iscrizione: solo per la vetrina, detto nella frase; mai insieme ai servizi (se non per negarli)
    if (LINK_SELL.test(t)) {
      const servizi = [...t.matchAll(SERVIZI_DETTI)].filter((m) => !negataQui(t, m.index, m[0].length));
      if (!SOLO_VETRINA.test(t) || servizi.length) {
        segna("link-servizi", "il link d'iscrizione del sito (/sell) porta alla pagina dell'abbonamento, che mostra ancora le tre fasce di prima: vale solo per la vetrina «Solo MyCity», e la frase lo deve dire. Per i servizi il titolare dice sì a chi gli porta la proposta, e lo iscriviamo noi (sdg.abbonamenti)");
      }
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
  // Le righe di tabella si spezzano in celle per le altre regole; per il canone si guarda la riga intera, perché
  // la prima cella dice di che si parla: «| Primo mese | 0 € | 50 € |», «| Al mese | 0 € | 120 € |».
  if (fatti.livelli.abbonamento != null) {
    String(testo || "").split("\n").forEach((riga, i) => {
      const r = riga.trim();
      if (!r.startsWith("|") || difetti.some((d) => d.riga === i + 1 && d.regola === "canone")) return;
      const x = importiFuoriListino(r, fatti.livelli.abbonamento)[0];
      if (x) difetti.push({ riga: i + 1, regola: "canone", frase: r.slice(0, 160), perche: `${x.perche} (sdg.abbonamenti, pricing.abbonamento): qui c'è «${x.importo}»` });
    });
    // ⑨ nessun livello è «illimitato» (tabella dei limiti del 06/12/2026), letto sul foglio intero: una frase senza il
    // livello prende quello del contesto, e nelle tabelle del listino la colonna o la prima cella dice il livello (la
    // scheda della visita fino al 06/12/2026 aveva «| Storie | Una al giorno | Senza limite |»). Una parola negata
    // non conta («l'abbonamento non è illimitato»), e nemmeno una che parla d'altro («consegne illimitate», «Glovo
    // Prime»), né una frase che la vieta («Da non dire: tutto illimitato»).
    const vietata = sottoUnDivieto(testo);
    for (const x of senzaLimiteNelTesto(testo)) {
      if (DIVIETO.test(x.frase) || vietata.has(x.riga) || difetti.some((d) => d.riga === x.riga && d.regola === "limite")) continue;
      difetti.push({ riga: x.riga, regola: "limite", frase: x.frase.slice(0, 160), perche: `${x.livello === "gratis" ? "la versione gratis" : "l'abbonamento"} ha un limite al mese (pricing.abbonamento, tabella del 06/12/2026): l'abbonamento vale ${fatti.fattore ?? "?"} volte la versione gratis, niente è illimitato. Qui c'è «${x.parola}» in «${x.parte.slice(0, 80)}»` });
    }
    // ⑩ i numeri dei limiti, con la stessa lettura del foglio intero: tutti quelli di una riga in un difetto solo.
    const perRiga = new Map();
    for (const x of numeriNelTesto(testo, { limiti: fatti.limiti })) {
      if (DIVIETO.test(x.frase) || vietata.has(x.riga)) continue;
      const d = perRiga.get(x.riga) ?? { riga: x.riga, regola: "numeri", frase: x.frase.slice(0, 160), detti: [] };
      perRiga.set(x.riga, d);
      d.detti.push(`«${x.detto}» ${x.livello === "gratis" ? "con la versione gratis" : "con l'abbonamento"}, ${x.perche}`);
    }
    for (const { detti, ...d } of perRiga.values()) difetti.push({ ...d, perche: `${detti.join("; ")} (pricing.abbonamento, tabella del 06/12/2026)` });
  }
  return difetti;
}

/**
 * Il testo di una pagina HTML (la scheda della visita), come lo legge il titolare: senza stile né codice, con un
 * blocco per ogni paragrafo, voce di elenco, titolo o riga di tabella. Pura.
 */
export function testoDaHtml(html) {
  let profondita = 0;
  const entita = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", laquo: "«", raquo: "»", egrave: "è", eacute: "é", agrave: "à", ograve: "ò", ugrave: "ù", igrave: "ì", euro: "€", middot: "·", hellip: "…", ndash: "–", mdash: "—" };
  return String(html || "")
    .replace(/<(style|script|head)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    // I titoli e le voci d'elenco tengono la loro forma («## …», «- …»): il livello di un titolo vale per quello che
    // sta sotto (collaudo del 06/12/2026, G7).
    .replace(/<h([1-6])\b[^<>]*>/gi, (_, n) => `\n\n${"#".repeat(Number(n))} `)
    // Un elenco dentro un altro va rientrato: «Storie: senza limite» sotto la voce «Abbonamento» prende il suo livello.
    .replace(/<(\/?)(?:ul|ol)\b[^<>]*>|<li\b[^<>]*>\s*/gi, (tutto, chiusa) => {
      if (/^<li/i.test(tutto)) return `\n${"  ".repeat(Math.max(0, profondita - 1))}- `;
      profondita = Math.max(0, profondita + (chiusa ? -1 : 1));
      return "\n\n";
    })
    .replace(/<\/(p|li|h[1-6]|tr|div|section|header|footer|ol|ul|table|article|aside|blockquote|dt|dd)>|<br\s*\/?>/gi, "\n\n")
    .replace(/<\/t[dh]>/gi, " | ")
    .replace(/(<\/[a-z][a-z0-9]*>)(?=<[a-z]|[\p{L}\d])/giu, "$1 ")
    .replace(/<[^<>]+>/g, "") // [^<>]: un «<» senza chiusura non fa ripartire la ricerca su tutto il resto
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (tutto, e) => (e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : entita[e.toLowerCase()] ?? tutto))
    .split("\n").map((r) => (/^ +- /.test(r) ? r.replace(/^( +- )(.*)$/, (_, voce, resto) => voce + resto.replace(/[ \t]+/g, " ").trim()) : r.replace(/[ \t]+/g, " ").trim())).join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

/**
 * Il testo di un PDF come lo stampa la tipografia, letto con pdftotext. Le righe di uno stesso blocco si rimettono
 * insieme, e la parola spezzata dopo un trattino («mycity-» a fine riga) torna intera. Se pdftotext non c'è o il
 * file non si legge, torna null: chi chiama lo dice, non lo conta come verde.
 *
 * Perché esiste (collaudo del 06/12/2026, G8): la pagina della scheda della visita era giusta, ma il suo PDF diceva
 * ancora «senza limiti» in 8 righe. Il controllo leggeva solo la pagina, e il foglio stampato restava vecchio.
 */
export function testoDaPdf(percorso) {
  const grezzo = pdfInChiaro(percorso);
  if (grezzo == null) return null;
  return grezzo
    .replace(/-[ \t]*\n[ \t]*(?=\S)/g, "-")
    .split(/\n\s*\n/)
    .map((b) => b.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");
}

function pdfInChiaro(percorso, ...opzioni) {
  const r = spawnSync("pdftotext", [...opzioni, percorso, "-"], { encoding: "utf8" });
  return r.error || r.status !== 0 ? null : r.stdout;
}

const piatto = (s) => String(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/**
 * Le frasi della pagina che il PDF stampato non dice: [] se il PDF è stampato dalla pagina di oggi, null se il
 * PDF non si legge. Si confrontano solo lettere e cifre, frase per frase (e cella per cella nelle tabelle), così
 * gli a capo, i trattini e le virgolette aggiunte dalla stampa non contano. Una frase vale trovata se c'è nel
 * testo del PDF letto in ordine di stampa o in quello letto riga per riga: pdftotext a volte sposta la prima
 * parola dopo le virgolette («« Chi» a fine riga), e una delle due letture la tiene al suo posto.
 *
 * Perché esiste (collaudo del 06/12/2026, G8): la pagina diceva i limiti nuovi, il PDF della stessa scheda
 * diceva ancora «Senza limite» in tre celle e «Tutto illimitato» in una quarta. Il controllo delle frasi da
 * solo non basta sul PDF: le celle di una tabella stampata perdono la colonna, e «Senza limite» da sola non
 * dice di quale livello parla. Qui invece basta che la pagina sia cambiata e il PDF no.
 */
export function frasiDellaPaginaFuoriDalPdf(html, percorsoPdf) {
  const letture = [pdfInChiaro(percorsoPdf), pdfInChiaro(percorsoPdf, "-layout")];
  if (letture.some((l) => l == null)) return null;
  return frasiDellaPaginaFuoriDa(html, letture);
}

/** Le frasi della pagina che nessuna delle letture del PDF dice. Pura: una prova la gira senza pdftotext. */
export function frasiDellaPaginaFuoriDa(html, letture) {
  const piatte = letture.map(piatto);
  return testoDaHtml(String(html).replace(/<title\b[\s\S]*?<\/title>/i, " "))
    .split(/\n+|(?<=[.!?»:|])\s+/)
    .map((f) => f.replace(/^\s*#+\s|^\s*-\s|\|$/g, "").trim())
    .filter((f) => piatto(f) && !piatte.some((p) => p.includes(piatto(f))));
}

/**
 * Di un PDF si giudicano solo i limiti e i numeri del listino. Le altre regole hanno bisogno dei titoli (per
 * esempio «Da non dire mai», sotto cui le frasi vietate sono giuste), e il PDF i titoli li perde.
 */
export const REGOLE_DEL_PDF = ["limite", "numeri"];

function difettiDelFoglio(percorso, fatti) {
  if (/\.pdf$/i.test(percorso)) {
    const testo = testoDaPdf(percorso);
    if (testo == null) return [{ riga: 0, regola: "illeggibile", perche: "il PDF non si legge (manca pdftotext o il file è rotto): non è verde", frase: "" }];
    return difettiKitVisita(testo, fatti).filter((d) => REGOLE_DEL_PDF.includes(d.regola));
  }
  const grezzo = readFileSync(percorso, "utf8");
  return difettiKitVisita(/\.html?$/i.test(percorso) ? testoDaHtml(grezzo) : grezzo, fatti);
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
  // Il registro alternativo serve solo alle prove: se è acceso, si vede, così nessuno compra un verde in silenzio.
  if (process.env.KIT_VISITA_REGISTRO) console.error(`⚠ registro alternativo (KIT_VISITA_REGISTRO): ${REGISTRO} — non è il registro dei fatti vero`);
  try {
    const registro = JSON.parse(readFileSync(REGISTRO, "utf8"));
    fatti = fattiDalRegistro(registro);
    dalGiorno = dataUltimoCambio(registro);
  } catch (e) {
    console.error(`⛔ registro dei fatti illeggibile: ${e.message}`);
    process.exit(2);
  }
  if (fatti.commissione == null || fatti.livelli.abbonamento == null || fatti.problemi.length) {
    const perche = fatti.problemi.length ? ` Dal registro: ${fatti.problemi.join("; ")}.` : "";
    console.error(`⛔ dal registro non escono la commissione o il canone dell'abbonamento (sdg.abbonamenti e pricing.abbonamento, forma del 05/12/2026: la versione gratis e l'abbonamento unico, con lo stesso canone e il primo mese gratis): il controllo sarebbe cieco, non verde.${perche}`);
    process.exit(2);
  }
  const { fogli, storia } = fogliDaGuardare(argomenti, dalGiorno);
  const esito = fogli.map((p) => ({ file: p.replace(RADICE + "/", ""), difetti: difettiDelFoglio(p, fatti) }));
  const tot = esito.reduce((s, e) => s + e.difetti.length, 0);
  if (json) {
    console.log(JSON.stringify({ fatti, dalGiorno, fogli: esito.length, storia: storia.length, difetti: tot, esito }, null, 2));
  } else {
    console.log(`🧾 FOGLI DELLA VISITA — registro: ${fatti.commissione}% sul venduto, versione gratis e abbonamento da ${fatti.livelli.abbonamento} euro al mese${fatti.primoMeseGratis ? " (primo mese gratis)" : ""}, bandi aperti: ${fatti.nessunBando ? "nessuno" : "da rileggere"}`);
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
