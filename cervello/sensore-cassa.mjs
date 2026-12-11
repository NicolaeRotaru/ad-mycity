#!/usr/bin/env node
// sensore-cassa.mjs — sensore del rischio esistenziale n.1: CASSA / RUNWAY.
// 🟢 Sola lettura verso l'esterno. NON scrive sul DB marketplace: scrive solo cassa-runway.json nel vault.
//
// Risolve AR-016: "la cassa uccide prima del conto economico" non aveva né KPI, né sensore, né sentinella.
// Stima il runway (mesi di autonomia) = cassa disponibile / burn mensile, e lascia un artefatto + segnale
// così la sentinella "runway < 3 mesi" può allertare finanza/Nicola.
//
// Uso:
//   node cervello/sensore-cassa.mjs            -> report leggibile
//   node cervello/sensore-cassa.mjs --json     -> output JSON (per giro.sh / sentinelle)
//
// Exit: 0 = ok/attenzione/sconosciuto · 1 = runway critico (< soglia)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { segnaleDa } from "./misura-o-cieco.mjs"; // una mappa esaustiva: chi non è nominato non prende il verde
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scriviStatoSensore } from "./stato-sensori.mjs";
import { STATO_ALLARME, firmaCausa, verdettoAllarme } from "./presa-in-carico.mjs";
import { ripetizioni } from "./regole-sensori.mjs"; // AR-748: il testo della domanda cambia con le ripetizioni
import { scriviTestoAtomico } from "./scrivi-json.mjs"; // la card passa dalla penna condivisa (freno della sola lettura)
import { fileMemoria, fileMemoriaDaLeggere } from "./casa-memoria.mjs";
import { prossimoNumero } from "./pausa-coda.mjs";
// ⚠️ coda-e-archivio.mjs NON si importa qui in cima: importa git-github.mjs, che appena caricato legge
// le chiavi del server (AR-962). Si carica pigro dentro accodaDomandaBurn, solo quando il sensore gira.

// AR-962 — git-github.mjs, appena caricato, legge cervello/vps/.env e mette nel processo le chiavi
// del server (Stripe, database). Importato qui in cima, le portava dentro chiunque importasse questo
// file solo per le sue funzioni pure: il guardiano del glossario, la prova della cassa incompleta.
// Adesso si carica soltanto quando il sensore gira davvero, dalla riga di comando (main).
const AD_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."); // lo stesso valore di git-github.mjs
let gitGithub = null;
const caricaGitGithub = async () => (gitGithub ??= await import("./git-github.mjs"));

const JSON_MODE = process.argv.includes("--json");
const RETRIES = 3;
const RETRY_MS = 2000;
const SOGLIA_ALLERTA_MESI = 3;

const OUT_PATH = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza/cassa-runway.json");
// AR-190 — le fonti della STIMA del burn. Puntabili altrove per la prova, mai per cambiare i numeri.
const ABBONAMENTI_PATH = process.env.SENSORE_CASSA_ABBONAMENTI || join(AD_ROOT, "cervello/abbonamenti.json");
const REGISTRO_FATTI_PATH = process.env.SENSORE_CASSA_REGISTRO_FATTI || join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/registro-fatti.json");
const COSTO_AI_PATH = process.env.SENSORE_CASSA_COSTO_AI || join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza/costo-ai.json");
const CODA_REL = process.env.SENSORE_CASSA_CODA_FILE || "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md";
/** Dopo quanti giorni senza burn dichiarato la domanda va in coda a Nicola, con la stima pronta. */
export const GIORNI_PRIMA_DELLA_DOMANDA = 7;

// ═════════════════════════════════════════════════════════════
// 💶 AR-282 — LA CASSA NON È «IL SALDO CHE SO LEGGERE»
//
// Fino a oggi «cassa disponibile» voleva dire una cosa sola: i soldi fermi su Stripe. Non perché
// fosse la definizione giusta, ma perché era l'unica API già collegata — la DISPONIBILITÀ DEL DATO
// aveva deciso il KPI. Il numero sbagliava in tutte e due le direzioni: sottostima oggi (ignora i
// soldi in banca) e sovrastimerebbe domani (conta i soldi che sono dei negozi, non nostri).
//
// Il danno vero non è l'imprecisione: è che il PRIMO allarme rosso sul rischio numero uno sarebbe
// stato un falso allarme, e sarebbe arrivato proprio nel giorno in cui Nicola avesse finalmente
// collegato il burn. La lezione che avrebbe imparato: «quando collego un sensore, la macchina si
// mette a urlare». È il modo più rapido per far spegnere un sensore.
//
// La regola che ne esce, e che vale per ogni sensore di questa casa:
//   ⛔ UN SENSORE INCOMPLETO NON PUÒ EMETTERE UN ROSSO.
// Finché una componente della formula manca, lo stato è «parziale» — mai «critico» — e l'output
// dice sempre quali pezzi ci sono e quali no.
// ═════════════════════════════════════════════════════════════

/**
 * Le tre componenti della cassa disponibile, ciascuna con la sua fonte e il suo «manca».
 * PURA: le si passano i valori già letti, non li va a prendere.
 *
 * cassa disponibile = liquidità in banca (dichiarata da Nicola) + saldo Stripe AL NETTO dei payout
 * dovuti ai negozi. I soldi dei negozi transitano da noi: non sono nostri e non fanno runway.
 */
export function componentiCassa({ stripeEur = null, bancaEur = null, payoutDovutiEur = null } = {}) {
  const componenti = [
    { nome: "stripe", eur: num(stripeEur), incluso: num(stripeEur) !== null, perche: "saldo Stripe (available + pending)" },
    { nome: "banca", eur: num(bancaEur), incluso: num(bancaEur) !== null, perche: "liquidità aziendale, la dichiara Nicola (CASSA_BANCA_EUR)" },
    { nome: "payout_dovuti", eur: num(payoutDovutiEur), incluso: num(payoutDovutiEur) !== null, perche: "quanto dobbiamo ai negozi: si SOTTRAE, perché non sono soldi nostri" },
  ];
  const mancanti = componenti.filter((c) => !c.incluso).map((c) => c.nome);
  const completa = mancanti.length === 0;

  let totale = null;
  if (num(stripeEur) !== null || num(bancaEur) !== null) {
    totale = (num(stripeEur) ?? 0) + (num(bancaEur) ?? 0) - (num(payoutDovutiEur) ?? 0);
    totale = Math.round(totale * 100) / 100;
  }
  return { totale_eur: totale, componenti, mancanti, completa };
}

/**
 * Lo STATO della cassa. È qui, e non dentro `main`, perché un test lo deve poter eseguire: la
 * clausola «un sensore incompleto non emette un rosso» è la difesa, e una difesa che vive dentro
 * una funzione async che fa rete non la prova nessuno.
 */
export function statoCassa({ cassa, burnEur = null, soglia = SOGLIA_ALLERTA_MESI } = {}) {
  const burn = num(burnEur);
  const cassaEur = cassa?.totale_eur ?? null;
  const runway = cassaEur !== null && burn !== null && burn > 0 ? Math.round((cassaEur / burn) * 10) / 10 : null;

  if (runway === null) {
    return { stato: "sconosciuto", runway_mesi: null, motivo: `runway non calcolabile: manca ${cassaEur === null ? "la cassa" : "il burn mensile"}` };
  }
  if (!cassa.completa) {
    // ⛔ LA CLAUSOLA. Con una componente mancante il numero è per costruzione sbagliato: può
    // sembrare critico senza esserlo. Si dice «parziale» e si dichiara cosa manca.
    return {
      stato: "parziale",
      runway_mesi: runway,
      motivo: `runway ${runway} mesi calcolato SENZA ${cassa.mancanti.join(" e ")}: un sensore incompleto non può emettere un rosso, quindi non lo emette`,
    };
  }
  return {
    stato: runway < soglia ? "critico" : runway < 6 ? "attenzione" : "ok",
    runway_mesi: runway,
    motivo: `runway ${runway} mesi su tutte e tre le componenti (banca + Stripe − payout dovuti)`,
  };
}

/**
 * Il burn mensile del sensore: il valore che Nicola dichiara in BURN_MENSILE_EUR, letto così com'è.
 * PURA. Sta qui, e non dentro `main`, perché il registro dei KPI deve poter nominare la funzione
 * che lo calcola (AR-962): prima nasceva in due righe di main, e il registro lo dava a statoCassa.
 */
export function burnMensile(valore) {
  const burnRaw = valore == null ? undefined : String(valore).trim();
  return burnRaw && !Number.isNaN(Number(burnRaw)) ? Number(burnRaw) : null;
}

// ═════════════════════════════════════════════════════════════
// 🔥 AR-190 — IL BURN NON SI ASPETTA PER SEMPRE: SI STIMA, E SI CHIEDE CON LA STIMA IN MANO
//
// Il runway è rimasto «sconosciuto» per centinaia di giri perché il burn era un numero da scrivere
// a mano in una variabile del server, e quel numero non è mai arrivato. La regola «nessun numero
// senza fonte» era stata letta come «nessun numero stimato»: ma una stima che dichiara le sue fonti
// è legittima. Quindi due campi, sempre separati:
//   · burn_mensile_eur — il DICHIARATO da Nicola (variabile BURN_MENSILE_EUR, o il campo
//     `burn_dichiarato` di cervello/abbonamenti.json). È l'unico che entra nel runway;
//   · burn_stimato_eur — la STIMA, somma delle sole voci con una fonte ricontrollabile. Non entra mai
//     nel runway e non può far suonare nessun rosso: serve a fare la domanda giusta.
// E se il dichiarato manca da più di GIORNI_PRIMA_DELLA_DOMANDA giorni, il sensore mette in coda la
// domanda a Nicola con la stima già pronta («è circa 302 euro al mese?»), invece di ripetere
// «non calcolabile».
// ═════════════════════════════════════════════════════════════

/** I fatti del registro come mappa id → valore (il registro è una lista, o un oggetto con `fatti`). */
function fattiPerId(registroFatti) {
  const lista = Array.isArray(registroFatti) ? registroFatti : Array.isArray(registroFatti?.fatti) ? registroFatti.fatti : [];
  const m = new Map();
  for (const f of lista) if (f && f.id) m.set(String(f.id), String(f.valore ?? ""));
  return m;
}

/**
 * La spesa per l'IA in euro, SE costo-ai.json la porta. Oggi conta token e non euro: col piano Max
 * la spesa per l'IA è l'abbonamento fisso, già fra le voci. Un numero di token non diventa euro qui:
 * sarebbe una cifra inventata con un cambio inventato.
 */
export function spesaAiEuro(costoAi) {
  const giorni = Array.isArray(costoAi?.storico_giorni) ? costoAi.storico_giorni : [];
  const conEuro = [costoAi?.oggi, ...giorni].filter((g) => g && Number.isFinite(Number(g.costo_eur)));
  if (!conEuro.length) {
    return { eur_mese: null, perche: "costo-ai.json conta token, non euro: con il piano Max la spesa per l'IA è l'abbonamento fisso, già fra le voci" };
  }
  const ultimi30 = conEuro.slice(0, 30);
  const somma = ultimi30.reduce((t, g) => t + Number(g.costo_eur), 0);
  return { eur_mese: Math.round(somma * 100) / 100, perche: `somma di costo_eur degli ultimi ${ultimi30.length} giorni in costo-ai.json` };
}

/**
 * LA STIMA DEL BURN. PURA: entrano i documenti già letti, esce la somma delle voci verificate.
 *
 * Una voce entra solo se la sua fonte la conferma ADESSO: il fatto citato esiste nel registro, la
 * frase `cita` compare nel suo valore, e la frase contiene l'importo. Così la stima non può
 * sopravvivere al fatto che la regge: cambia il registro, la voce esce da sola.
 */
export function burnStimato({ abbonamenti = null, registroFatti = null, costoAi = null } = {}) {
  const fatti = fattiPerId(registroFatti);
  const contate = [];
  const scartate = [];
  for (const v of Array.isArray(abbonamenti?.voci) ? abbonamenti.voci : []) {
    const eur = num(v?.eur_mese);
    const f = v?.fonte || {};
    const id = String(v?.id || "(senza id)");
    let perche = null;
    if (eur === null || eur <= 0) perche = "importo mancante o non positivo";
    else if (!f.fatto || !f.cita) perche = "senza una fonte ricontrollabile (fatto + frase citata)";
    else if (!String(f.file || "").endsWith("registro-fatti.json")) perche = `fonte ${f.file || "?"}: si ricontrollano solo i fatti del registro`;
    else if (!fatti.has(String(f.fatto))) perche = `il fatto ${f.fatto} non c'è più nel registro`;
    else if (!fatti.get(String(f.fatto)).includes(String(f.cita))) perche = `il fatto ${f.fatto} non dice più «${f.cita}»`;
    else if (!new RegExp(`(^|[^0-9])${String(eur).replace(".", "[.,]")}([^0-9]|$)`).test(String(f.cita))) perche = `la frase citata «${f.cita}» non contiene l'importo ${eur}`;
    if (perche) scartate.push({ id, perche });
    else contate.push({ id, nome: v.nome || id, eur_mese: eur, fonte: `${f.file}#${f.fatto}` });
  }
  const ai = spesaAiEuro(costoAi);
  const voci = ai.eur_mese !== null ? [...contate, { id: "spesa-ai", nome: "Spesa IA a consumo", eur_mese: ai.eur_mese, fonte: "costo-ai.json" }] : contate;
  const eur = voci.length ? Math.round(voci.reduce((t, x) => t + x.eur_mese, 0) * 100) / 100 : null;
  return {
    eur_mese: eur,
    etichetta: "STIMA dalle voci con fonte: non è il burn dichiarato da Nicola e non entra nel runway",
    voci,
    scartate,
    spesa_ai: ai,
  };
}

/** Il burn DICHIARATO: la variabile d'ambiente vince, poi il campo scritto dopo la risposta di Nicola. */
export function burnDichiarato({ env = {}, abbonamenti = null } = {}) {
  const daEnv = burnMensile(env.BURN_MENSILE_EUR);
  if (daEnv !== null) return { eur: daEnv, fonte: "variabile BURN_MENSILE_EUR" };
  const d = abbonamenti?.burn_dichiarato;
  const daFile = num(d?.eur_mese);
  if (daFile !== null && daFile > 0) return { eur: daFile, fonte: `cervello/abbonamenti.json (${d.fonte || "fonte non scritta"}, ${d.quando || "data non scritta"})` };
  return { eur: null, fonte: null };
}

/**
 * Da quando manca il burn dichiarato. Se il documento di prima lo diceva, si tiene quella data; se
 * il documento di prima esisteva già senza burn, il burn mancava ALMENO da lì (è il dato più vecchio
 * che si può provare); altrimenti da adesso. Mai una data più vecchia di quella che si può provare.
 */
export function burnMancanteDal({ dichiaratoEur = null, precedente = null, quando = null } = {}) {
  if (dichiaratoEur !== null) return null;
  if (precedente?.burn_mancante_dal) return String(precedente.burn_mancante_dal);
  if (precedente && precedente.burn_mensile_eur == null && precedente.data) return String(precedente.data);
  return quando;
}

const msDa = (t) => {
  const m = String(t || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0)) : NaN;
};

/** Serve la domanda a Nicola? PURA. Solo se il dichiarato manca e manca da abbastanza giorni. */
export function domandaBurn({ dichiaratoEur = null, mancanteDal = null, adessoMs = Date.now(), giorni = GIORNI_PRIMA_DELLA_DOMANDA } = {}) {
  if (dichiaratoEur !== null) return { serve: false, giorni_senza: 0, perche: "il burn è dichiarato" };
  const da = msDa(mancanteDal);
  if (!Number.isFinite(da)) return { serve: false, giorni_senza: null, perche: "non so da quando manca il burn: non chiedo su una data che non leggo" };
  const g = Math.floor((adessoMs - da) / 86_400_000);
  return g >= giorni
    ? { serve: true, giorni_senza: g, perche: `il burn dichiarato manca da ${g} giorni (soglia ${giorni})` }
    : { serve: false, giorni_senza: g, perche: `il burn manca da ${g} giorni, sotto la soglia di ${giorni}` };
}

export const MARCA_CARD_BURN = "<!-- burn-dichiarato-mancante -->";
const marcaSoglia = (n) => `<!-- burn-soglia:${n} -->`;

/**
 * Il testo della card. PURA. Cambia con le ripetizioni (AR-748): fra due soglie è identico, passata
 * una soglia cambia parole — «manca da 5 giri» e «manca da 400 giri» non sono la stessa domanda.
 */
export function cardBurn({ numero, stima, giri = 0, mancanteDal = null, giorniSenza = null, adesso = "" } = {}) {
  const rip = ripetizioni(giri);
  const eur = stima?.eur_mese;
  const cifra = eur !== null && eur !== undefined ? `${eur} euro` : null;
  const titolo = cifra ? `Dimmi se le spese fisse del mese sono circa ${cifra}` : "Dimmi quanto spende MyCity ogni mese per restare accesa";
  const elenco = (stima?.voci || []).map((v) => `${v.nome} ${v.eur_mese} euro`).join(", ");
  const quanto = giorniSenza !== null ? `da ${giorniSenza} giorni (almeno dal ${String(mancanteDal || "?").slice(0, 10)})` : "da tempo";
  const scorciatoia = rip.tono === "cronica" && cifra
    ? ` La scorciatoia: rispondi «sì» e scrivo ${cifra} come tuo dato; da quel giorno il conto dei mesi di cassa riparte da solo.`
    : "";
  return [
    MARCA_CARD_BURN,
    marcaSoglia(rip.soglia),
    "",
    `### 🟡 #${numero} — ${titolo} · ⏳ accodata ${adesso}`,
    "",
    `**Cosa cambia:** per sapere quanti mesi di soldi restano serve una cifra: quanto spende MyCity ogni mese. Quella cifra la può dare solo tu, e manca ${quanto}. ${rip.frase || ""} ${cifra ? `Intanto l'ho stimata dalle voci che hanno una fonte scritta: ${elenco}, in tutto ${cifra} al mese. È una stima, non un tuo dato: finché non la confermi non entra nel conto.` : "Non ho voci con una fonte scritta per stimarla: mi serve la tua cifra."}${scorciatoia}`,
    "",
    `**Se va bene:** mi rispondi «sì» oppure la cifra giusta. La scrivo come tuo dato in cervello/abbonamenti.json e il conto dei mesi di cassa torna calcolabile al giro dopo. Se una voce non la paghi più (per esempio il server spento dal 24/11), dimmelo e la tolgo.`,
    "",
    "**Nota tecnica:** difetti AR-190 e AR-748. La stima è il campo burn_stimato_eur di cassa-runway.json, separato dal burn dichiarato (burn_mensile_eur). La card la scrive `node cervello/sensore-cassa.mjs`: una sola, e il testo cambia solo quando le ripetizioni passano una soglia.",
    "- **Colore:** 🟡 (una domanda: non muove soldi e non scrive a nessuno)",
    "- **Reparto:** finanza",
    "- **Origine:** `{origine:sensore-cassa, difetti:AR-190+AR-748}`",
    "",
    "---",
    "",
  ].join("\n");
}

/**
 * La coda con la domanda dentro. PURA: entra il testo della coda, esce il testo nuovo e cosa è
 * successo. Una card sola: se c'è già e la soglia è la stessa, non si tocca niente; se la soglia è
 * cambiata, si riscrive DENTRO la stessa card, con lo stesso numero.
 *
 * @returns {{ testo: string, azione: "nuova"|"rinfrescata"|"invariata" }}
 */
export function codaConDomandaBurn(testoCoda, { numeroNuovo, ...dati } = {}) {
  const coda = String(testoCoda || "");
  const dove = coda.indexOf(MARCA_CARD_BURN);
  const soglia = ripetizioni(dati.giri).soglia;
  if (dove < 0) {
    const card = cardBurn({ numero: numeroNuovo, ...dati });
    const punto = coda.indexOf("\n### ");
    const testo = punto < 0 ? `${coda}\n${card}` : `${coda.slice(0, punto)}\n${card}${coda.slice(punto)}`;
    return { testo, azione: "nuova" };
  }
  // La card finisce con la sua riga «---»: tagliare alla marca della card dopo mangerebbe le card
  // che una marca non ce l'hanno.
  const chiusa = coda.indexOf("\n---\n", dove);
  const fine = chiusa < 0 ? coda.length : chiusa + "\n---\n".length;
  const blocco = coda.slice(dove, fine);
  if (blocco.includes(marcaSoglia(soglia))) return { testo: coda, azione: "invariata" };
  const numero = (blocco.match(/^### \S+ #(\d+)/m) || [])[1] || numeroNuovo;
  const nuovo = cardBurn({ numero, ...dati }).replace(/(### .*?)$/m, `$1 · 🔄 refresh ${dati.adesso || ""}`.trimEnd());
  return { testo: coda.slice(0, dove) + nuovo + coda.slice(fine), azione: "rinfrescata" };
}

/**
 * IL DOCUMENTO che il sensore scrive in cassa-runway.json, costruito da valori già letti.
 * PURA: niente rete, niente disco, niente chiavi. `main` legge Stripe, l'ambiente e il documento di
 * prima, e passa qui i valori. Il guardiano del glossario (AR-962) la chiama con valori finti per
 * sapere quali campi consegna il sensore, SENZA lanciarlo: lanciato, il sensore legge le chiavi del
 * server e, con le chiavi, scrive la memoria e manda un segnale al database. Un campo nuovo
 * aggiunto qui compare da solo nella vetrina della cassa.
 */
export function documentoCassa({ quando = null, stripe = { eur: null, nota: "" }, bancaEur = null, payoutDovutiEur = null, burnRaw = null, burnFonte = null, stima = null, precedente = null, giriPrecedenti = 0, presa = null, adessoMs = Date.now() } = {}) {
  // AR-282 — le tre componenti, ognuna con la sua fonte. Nessuna scrittura: sola lettura, sempre.
  const cassa = componentiCassa({
    stripeEur: stripe.eur,
    bancaEur,       // la dichiara Nicola: è l'unica fonte che ce l'ha
    payoutDovutiEur,
  });
  const cassaEur = cassa.totale_eur;

  const burnEur = burnMensile(burnRaw);
  // AR-190 — la stima viaggia accanto al dichiarato, mai al suo posto: il runway la ignora.
  const mancanteDal = burnMancanteDal({ dichiaratoEur: burnEur, precedente, quando });
  const domanda = domandaBurn({ dichiaratoEur: burnEur, mancanteDal, adessoMs });

  const verdetto = statoCassa({ cassa, burnEur, soglia: SOGLIA_ALLERTA_MESI });
  const runwayMesi = verdetto.runway_mesi;
  const stato = verdetto.stato;

  // AR-039: contatore di cecità del sensore-cassa. Persiste per quanti giri consecutivi la cassa
  // è "sconosciuta" (Stripe non collegato o BURN_MENSILE_EUR non impostato), così la non-funzionalità
  // del sensore non resta invisibile e una sentinella può allertare 🟡 sotto soglia.
  // Il conto dei giri di prima lo rilegge `main` dal documento scritto l'ultima volta.
  let giriSconosciuto = Number(giriPrecedenti) || 0;
  giriSconosciuto = stato === "sconosciuto" ? giriSconosciuto + 1 : 0; // AR-039

  const allarme = verdettoAllarme({
    acceso: stato === "sconosciuto" || stato === "critico" || stato === "parziale",
    giriConsecutivi: giriSconosciuto,
    presaInCarico: presa,
    adessoMs,
    // AR-285 ④: la firma è la CAUSA, non il contatore. Con «cieco da 256 giri» dentro, la firma
    // cambiava a ogni giro e il dedup non agganciava mai — per questo la card si duplicava.
    firma: firmaCausa({ sensore: "cassa-runway", causa: `${stato}: mancano ${cassa.mancanti.join("+") || "niente"}${burnEur == null ? "+burn" : ""}` }),
  });

  const note = [
    stripe.nota,
    `componenti incluse: ${cassa.componenti.filter((c) => c.incluso).map((c) => c.nome).join(", ") || "nessuna"}`,
    cassa.mancanti.length ? `componenti MANCANTI: ${cassa.mancanti.join(", ")}` : null,
    burnEur == null ? "burn mensile non impostato (env BURN_MENSILE_EUR): runway non calcolabile" : `burn ${burnEur}€/mese`,
    allarme.stato === STATO_ALLARME.IN_CARICO ? `preso in carico: ${allarme.motivo}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const stripeOk = cassaEur != null;
  const burnOk = burnEur != null && burnEur > 0;
  const istruzioni =
    stato === "critico"
      ? "RUNWAY CRITICO: allerta finanza/Nicola. Priorità assoluta a incasso/riduzione burn."
      : stato === "sconosciuto"
        ? stripeOk && !burnOk
          ? `Runway non calcolabile da ${giriSconosciuto} giri (AR-039): Stripe ok (cassa ${cassaEur}€), manca solo il burn mensile dichiarato da Nicola${stima?.eur_mese != null ? ` — stima pronta da confermare: ${stima.eur_mese}€/mese (burn_stimato_eur)` : ""}.`
          : !stripeOk && burnOk
            ? `Runway non calcolabile da ${giriSconosciuto} giri (AR-039): collega STRIPE_SECRET_KEY nel .env del VPS (burn già impostato: ${burnEur}€/mese).`
            : `Runway non calcolabile da ${giriSconosciuto} giri (AR-039): collega STRIPE_SECRET_KEY e imposta BURN_MENSILE_EUR nel .env del VPS.`
        : "Runway sotto controllo: rivedi al prossimo giro.";

  const doc = {
    _cosa_e:
      "💶 CASSA / RUNWAY — mesi di autonomia = cassa disponibile / burn mensile. Rischio esistenziale n.1 (AR-016). Lo scrive cervello/sensore-cassa.mjs; una sentinella allerta sotto soglia. Sola lettura verso Stripe.",
    data: quando,
    cassa_disponibile_eur: cassaEur,
    // AR-282: la formula non è più «il saldo che so leggere». Chi legge questo file vede sempre
    // quali pezzi ci sono e quali mancano, senza doverli dedurre.
    formula: "cassa disponibile = banca (dichiarata da Nicola) + Stripe − payout dovuti ai negozi",
    componenti_cassa: cassa.componenti,
    componenti_mancanti: cassa.mancanti,
    misura_completa: cassa.completa,
    fonte_cassa: cassa.componenti.filter((c) => c.incluso).map((c) => c.nome).join(" + ") || "non disponibile",
    burn_mensile_eur: burnEur,
    // AR-190 — dichiarato e stimato, separati. La stima ha la sua etichetta e le sue voci con fonte.
    burn_dichiarato_fonte: burnEur !== null ? burnFonte || "variabile BURN_MENSILE_EUR" : null,
    burn_stimato_eur: stima?.eur_mese ?? null,
    burn_stimato: stima ? { etichetta: stima.etichetta, voci: stima.voci, scartate: stima.scartate, spesa_ai: stima.spesa_ai } : null,
    burn_mancante_dal: mancanteDal,
    domanda_burn: { serve: domanda.serve, giorni_senza: domanda.giorni_senza, perche: domanda.perche },
    runway_mesi: runwayMesi,
    soglia_allerta_mesi: SOGLIA_ALLERTA_MESI,
    stato,
    stato_perche: verdetto.motivo,
    giri_sconosciuto: giriSconosciuto, // AR-039: da quanti giri consecutivi la cassa è "sconosciuta"
    // AR-285: l'allarme adesso ha una via d'uscita dichiarata, e una scadenza che lo riapre.
    allarme: { stato: allarme.stato, suona: allarme.suona, priorita: allarme.priorita, giorni_in_attesa: allarme.giorni_in_attesa, giorni_alla_scadenza: allarme.giorni_alla_scadenza, firma: allarme.firma, motivo: allarme.motivo },
    presa_in_carico: presa || null,
    note,
    istruzioni,
  };
  return { doc, cassa, burnEur, verdetto, allarme, giriSconosciuto, note, istruzioni, domanda, mancanteDal };
}

function num(x) {
  if (x === null || x === undefined || String(x).trim() === "") return null;
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function conRetry(fn) {
  let last = "";
  for (let i = 1; i <= RETRIES; i++) {
    try {
      const r = await fn();
      if (r.ok) return r;
      last = r.dettaglio || "fallito";
    } catch (e) {
      last = e.message || String(e);
    }
    if (i < RETRIES) await sleep(RETRY_MS);
  }
  return { ok: false, dettaglio: `${last} (dopo ${RETRIES} tentativi)` };
}

// Cassa disponibile da Stripe balance (available + pending), in euro. null se la chiave manca.
async function cassaStripe() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return { eur: null, nota: "STRIPE_SECRET_KEY assente — cassa Stripe non leggibile" };
  const r = await conRetry(async () => {
    const res = await fetch("https://api.stripe.com/v1/balance", {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) {
      const t = await res.text();
      return { ok: false, dettaglio: `HTTP ${res.status}: ${t.slice(0, 120)}` };
    }
    return { ok: true, data: await res.json() };
  });
  if (!r.ok) return { eur: null, nota: r.dettaglio };
  const somma = (arr) => (Array.isArray(arr) ? arr.reduce((s, x) => s + (x.amount || 0), 0) : 0);
  const centesimi = somma(r.data.available) + somma(r.data.pending);
  return { eur: Math.round(centesimi) / 100, nota: "Stripe balance (available + pending)" };
}

async function main() {
  const { nowPiacenza, stampSegnale } = await caricaGitGithub();
  const quando = nowPiacenza();

  const stripe = await cassaStripe();

  // AR-039: il contatore di cecità persiste fra un giro e l'altro, nel documento di prima.
  let giriPrecedenti = 0;
  let precedente = null;
  if (existsSync(OUT_PATH)) {
    try {
      precedente = JSON.parse(readFileSync(OUT_PATH, "utf8"));
      giriPrecedenti = Number(precedente.giri_sconosciuto) || 0;
    } catch {
      giriPrecedenti = 0;
    }
  }

  // AR-190 — il burn dichiarato (variabile o risposta di Nicola scritta nel file) e la STIMA dalle
  // voci con fonte. Un file che manca o non si legge dà una stima vuota, mai una cifra di ripiego.
  const abbonamenti = leggiJson(ABBONAMENTI_PATH);
  const dichiarato = burnDichiarato({ env: process.env, abbonamenti });
  const stima = burnStimato({ abbonamenti, registroFatti: leggiJson(REGISTRO_FATTI_PATH), costoAi: leggiJson(COSTO_AI_PATH) });

  // ── AR-285 — LA PRESA IN CARICO ────────────────────────────────────────────────────────────────
  // Questa sentinella suona da 256 giri sulla stessa identica cosa. Adesso c'è un modo dichiarato
  // di chiuderla — «lo so, ci penso, entro il …» — e un modo di riaprirla da sola quando quella
  // data passa. Si scrive con:
  //   node cervello/sensore-cassa.mjs --prendo-in-carico "chiedo il saldo in banca" --fino 2026-09-15
  const presaSalvata = presaInCaricoDaFile(OUT_PATH);
  const presa = presaInCaricoDaArgv() || presaSalvata;

  // AR-962: il documento lo costruisce una funzione pura, la stessa che il guardiano del glossario
  // esegue con valori finti. Qui le si passano i valori veri.
  const { doc, cassa, burnEur, verdetto, allarme, giriSconosciuto, note, istruzioni, domanda, mancanteDal } = documentoCassa({
    quando,
    stripe,
    bancaEur: process.env.CASSA_BANCA_EUR,
    payoutDovutiEur: process.env.PAYOUT_DOVUTI_EUR,
    burnRaw: dichiarato.eur,
    burnFonte: dichiarato.fonte,
    stima,
    precedente,
    giriPrecedenti,
    presa,
    adessoMs: Date.now(),
  });
  const cassaEur = cassa.totale_eur;
  const runwayMesi = verdetto.runway_mesi;
  const stato = verdetto.stato;

  // AR-281 — la cassa si scrive solo dove la si può MISURARE. Senza STRIPE_SECRET_KEY questo script
  // produce comunque un documento ("cassa sconosciuta"): scriverlo da una sessione cloud senza chiavi
  // significa spegnere in git il runway misurato sul VPS e far suonare una sentinella per finta.
  const esitoScrittura = scriviStatoSensore(OUT_PATH, doc, {
    ambienteConfigurato: Boolean(process.env.STRIPE_SECRET_KEY),
    motivo: "STRIPE_SECRET_KEY assente: questo ambiente non può misurare la cassa",
    scrittoDa: "sensore-cassa.mjs",
  });

  const sintesi =
    runwayMesi != null ? `runway ${runwayMesi} mesi (${stato})` : `runway sconosciuto da ${giriSconosciuto} giri (${note})`; // AR-039
  if (esitoScrittura.scritto) {
    await stampSegnale(
      "cassa-runway",
      // La catena di ternari mandava al Pannello «ok» per lo stato «attenzione» — cioè runway sotto
      // i sei mesi, il rischio numero uno di questa azienda, letto come tutto a posto. La mappa qui
      // sotto è esaustiva e chi non è nominato non prende il verde.
      // AR-285: un allarme PRESO IN CARICO, con una scadenza scritta, smette di squillare — ma non
      // diventa verde: resta «warn» silenziato, e alla scadenza torna da solo.
      allarme.stato === STATO_ALLARME.IN_CARICO
        ? "warn"
        : segnaleDa(stato, { critico: "errore", attenzione: "warn", sconosciuto: "warn", parziale: "warn", ok: "ok" }),
      `${sintesi} · ${quando}`
    ).catch(() => {});
  }

  // AR-190 + AR-748 — la domanda a Nicola, con la stima pronta. Non dipende dalla chiave Stripe: il
  // burn lo dichiara lui, non Stripe. Una card sola; il testo cambia solo quando le ripetizioni
  // passano una soglia. `--senza-coda` per chi vuole solo leggere.
  if (domanda.serve && !process.argv.includes("--senza-coda")) {
    const esito = await accodaDomandaBurn({ stima, giri: giriSconosciuto, mancanteDal, giorniSenza: domanda.giorni_senza, adesso: quando });
    doc.domanda_burn.coda = esito;
    if (!JSON_MODE) console.log(`📝 Domanda sul burn a Nicola: ${esito}`);
  }

  if (JSON_MODE) {
    console.log(JSON.stringify(doc, null, 2));
  } else {
    console.log(`\n💶 SENSORE CASSA / RUNWAY — ${quando}\n`);
    console.log(`Cassa disponibile: ${cassaEur != null ? cassaEur + " €" : "— (non leggibile)"}`);
    console.log(`  formula:         ${doc.formula}`);
    for (const c of cassa.componenti) console.log(`   ${c.incluso ? "✅" : "⚪"} ${c.nome.padEnd(14)} ${c.incluso ? c.eur + " €" : "— manca"}  (${c.perche})`);
    console.log(`Burn mensile:      ${burnEur != null ? burnEur + " € (dichiarato: " + doc.burn_dichiarato_fonte + ")" : "— (non dichiarato)"}`);
    console.log(`Burn STIMATO:      ${stima.eur_mese != null ? stima.eur_mese + " €/mese da " + stima.voci.length + " voci con fonte" : "— nessuna voce con fonte"}${stima.scartate.length ? ` · scartate: ${stima.scartate.map((x) => x.id).join(", ")}` : ""} (non entra nel runway)`);
    console.log(`Runway:            ${runwayMesi != null ? runwayMesi + " mesi" : "— (sconosciuto)"}  [${stato}] — ${verdetto.motivo}`);
    console.log(`Allarme:           ${allarme.suona ? "🔔 suona" : "🤫 zitto"} [${allarme.stato}] — ${allarme.motivo}`);
    console.log(`\n${istruzioni}`);
    console.log(`\n${esitoScrittura.spiegazione}`);
  }

  // AR-282: «critico» adesso può nascere SOLO da una misura completa (vedi `statoCassa`), quindi
  // questo 1 non è più il falso allarme che aspettava il giorno in cui Nicola collega un sensore.
  process.exit(stato === "critico" ? 1 : 0);
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-285 — dove vive la presa in carico, e come la si scrive
// ─────────────────────────────────────────────────────────────────────────────
// Sta dentro cassa-runway.json, il file che questo sensore possiede già: nessun registro nuovo da
// tenere allineato. `--fino` è OBBLIGATORIA — senza scadenza non è una presa in carico, è un
// interruttore, e `verdettoAllarme` la rifiuta.
function presaInCaricoDaArgv(argv = process.argv.slice(2)) {
  const i = argv.indexOf("--prendo-in-carico");
  if (i === -1) return null;
  const j = argv.indexOf("--fino");
  const fino = j !== -1 ? argv[j + 1] : "";
  return { da: gitGithub.nowPiacenza().slice(0, 10), motivo: argv[i + 1] || "", fino: fino || "" };
}

/** Un JSON letto o null: null vuol dire «non l'ho potuto leggere», mai «vuoto». */
function leggiJson(path) {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    console.error(`⚠️  ${path} illeggibile (${e?.message || e}): la stima del burn lo ignora.`);
    return null;
  }
}

/**
 * Scrive (o rinfresca) la domanda sul burn nella coda di Nicola. La penna è quella condivisa: una
 * prova la devia in una sabbiera con MYCITY_MEMORIA_ROOT, e la memoria in sola lettura la ferma.
 * Torna «nuova» | «rinfrescata» | «invariata» | «non scritta: …».
 */
async function accodaDomandaBurn(dati) {
  const daLeggere = fileMemoriaDaLeggere(CODA_REL, { env: process.env, esiste: existsSync });
  const testoCoda = existsSync(daLeggere) ? readFileSync(daLeggere, "utf8") : "";
  // Pigro apposta (AR-962): chi importa questo file per le sue funzioni pure non deve trascinarsi
  // dietro git-github.mjs e le chiavi del server.
  const { testoArchivioDi } = await import("./coda-e-archivio.mjs");
  let testoArchivio = "";
  try {
    testoArchivio = testoArchivioDi(daLeggere);
  } catch (e) {
    return `non scritta: l'archivio delle card non si legge (${e?.code ?? e?.message}), non scelgo un numero già speso`;
  }
  const { testo, azione } = codaConDomandaBurn(testoCoda, { numeroNuovo: prossimoNumero(testoCoda, testoArchivio), ...dati });
  if (azione === "invariata") return azione;
  const scritto = scriviTestoAtomico(fileMemoria(CODA_REL, { env: process.env }), testo);
  return scritto ? azione : "non scritta: la memoria è in sola lettura";
}

function presaInCaricoDaFile(path) {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8"))?.presa_in_carico || null;
  } catch (e) {
    // Un file illeggibile non è «nessuna presa in carico»: è un buco, e va detto ad alta voce.
    console.error(`⚠️  cassa-runway.json illeggibile (${e?.message || e}): la presa in carico salvata non l'ho potuta rileggere.`);
    return null;
  }
}

// Import-safe (AR-282/AR-285): un test deve poter importare `componentiCassa` e `statoCassa` senza
// far partire una lettura di rete e una scrittura nel vault. Prima `main()` girava al solo import.
if (import.meta.url === `file://${process.argv[1]}`) main().catch(async (e) => {
  console.error("ERRORE sensore-cassa:", e.message || e);
  await caricaGitGithub()
    .then((g) => g.stampSegnale("cassa-runway", "errore", `crash: ${(e.message || e).toString().slice(0, 200)}`))
    .catch((err) => console.error(`⚠️  segnale di crash non inviato al Pannello: ${err?.message || err}`));
  process.exit(1);
});
