// 🛰️ LE REGOLE DEI SENSORI CHE NON ARRIVAVANO A NICOLA — cantiere macchina dell'11/12/2026.
//
// La malattia comune di questo lotto: un sensore che non misura viene contato come sano, oppure il
// suo rosso resta scritto in un file e non produce nessun evento. Qui stanno le decisioni pure che
// la curano, una per difetto, così una prova le può ESEGUIRE invece di cercarne la forma in un file.
//
//   · AR-588 — un occhio guasto da molti giri (il sito dei negozi in 503 da 219 giri) senza nessuna
//     card in coda che ne parli. La sentinella della cecità guardava solo i sensori «dati», il
//     guardiano dei sensori spenti diceva «li vede la sentinella cecità», e nessuno lo vedeva.
//   · AR-192 — il referto del sito (radiografia del marketplace) poteva invecchiare senza limite: la
//     sentinella gemella esisteva solo per la radiografia della macchina.
//   · AR-748 — un contatore che sale non produce eventi: «te l'ho chiesto 400 volte» non è la stessa
//     frase di «te l'ho chiesto 5 volte», quindi il testo deve cambiare con le ripetizioni.
//
// Nessuna dipendenza da rete o disco: entrano dati, escono decisioni.

import { FRESCO, NON_VISTO, STANTIO } from "./eta-referto.mjs";
import { msDaTimbro } from "./ora-piacenza.mjs";

// ─────────────────────────────────────────────────────────────────────────────
// AR-748 — LE RIPETIZIONI CAMBIANO IL TESTO
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Le soglie a cui una domanda ripetuta cambia parole. Fino a 100 crescono in fretta, poi una ogni
 * cento giri: un evento al giorno sarebbe rumore, uno solo a vita sarebbe silenzio.
 */
export const SOGLIE_RIPETIZIONE = [5, 10, 25, 50, 100];
const PASSO_DOPO_CENTO = 100;

/**
 * Da quante ripetizioni (giri) a quale «volta» siamo, e con che tono va detta.
 *
 * `soglia` è la firma stabile: resta uguale fra due soglie (il dedup non riaccoda la stessa frase),
 * cambia quando se ne passa una (la frase nuova è un evento nuovo). `volta` conta quante soglie sono
 * state passate: è il livello di insistenza, non il numero di card arrivate davvero a Nicola.
 *
 * @param {number} giri
 * @returns {{ soglia: number, volta: number, tono: "nessuno"|"prima"|"ancora"|"cronica", frase: string }}
 */
export function ripetizioni(giri) {
  const n = Math.max(0, Math.floor(Number(giri) || 0));
  if (n < SOGLIE_RIPETIZIONE[0]) return { soglia: 0, volta: 0, tono: "nessuno", frase: "" };
  let soglia = 0;
  let volta = 0;
  for (const s of SOGLIE_RIPETIZIONE) {
    if (n >= s) {
      soglia = s;
      volta += 1;
    }
  }
  if (n >= 2 * PASSO_DOPO_CENTO) {
    const centinaia = Math.floor(n / PASSO_DOPO_CENTO);
    soglia = centinaia * PASSO_DOPO_CENTO;
    volta += centinaia - 1;
  }
  const tono = volta <= 1 ? "prima" : n < 100 ? "ancora" : "cronica";
  // La frase dice da quanti giri manca il dato, mai «te l'ho chiesto N volte»: quante card siano
  // davvero arrivate a Nicola questo modulo non lo sa, e un numero che non so è un numero inventato.
  const frase =
    tono === "prima"
      ? `Il dato manca da ${n} giri.`
      : tono === "ancora"
        ? `Il dato manca da ${n} giri: la domanda è aperta da un po' e non ha ancora una risposta.`
        : `Il dato manca da ${n} giri: è una delle domande più vecchie della macchina. Ripeterla uguale non serve, quindi ti propongo una scorciatoia.`;
  return { soglia, volta, tono, frase };
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-588 — UN OCCHIO GUASTO DA MOLTI GIRI DEVE AVERE UNA CARD
// ─────────────────────────────────────────────────────────────────────────────

/** Da quanti giri ciechi un occhio guasto senza card diventa un buco della macchina. */
export const GIRI_CIECO_ORFANO = 10;

/** Il segno che una card parla di QUESTO sensore. Il nome scritto a caso in un'altra card non basta. */
export const marcaSensoreCieco = (nome) => `<!-- sensore-cieco:${nome} -->`;

/** Come si dice a voce il guasto di ogni occhio. Chi non è in elenco ha una frase generica, mai nessuna. */
const GUASTO_A_VOCE = {
  sito_uptime: "Il sito dei negozi non risponde",
  pannello_uptime: "Il Pannello non risponde",
  supabase_rest: "La macchina non legge più il database del sito",
  supabase_memoria: "La macchina non legge più la sua memoria",
  stripe_api: "La macchina non legge più i pagamenti",
  resend_api: "La macchina non vede più le email in uscita",
  n8n_health: "Il motore delle automazioni non risponde",
  telegram_bot: "Il bot degli avvisi non risponde",
};

export function guastoAVoce(nome) {
  return GUASTO_A_VOCE[nome] || `Un occhio della macchina («${nome}») è guasto`;
}

/** Che cosa guarda ogni occhio, detto a voce: serve al titolo quando il controllo è fermo. */
const OGGETTO_A_VOCE = {
  sito_uptime: "il sito dei negozi",
  pannello_uptime: "il Pannello",
  supabase_rest: "il database del sito",
  supabase_memoria: "la memoria della macchina",
  stripe_api: "Stripe",
  resend_api: "il servizio delle email",
  n8n_health: "il motore delle automazioni",
  telegram_bot: "il bot degli avvisi",
};

/** Dopo quante ore un registro dei sensori non riscritto è una fotografia vecchia (le 3 ore di M2-bis). */
export const ORE_MISURA_VECCHIA = 3;

const giornoMese = (t) => {
  const m = String(t || "").match(/^\d{4}-(\d{2})-(\d{2})/);
  return m ? `${Number(m[2])}/${Number(m[1])}` : String(t || "?");
};

/**
 * IL TITOLO DELLA CARD DI UN OCCHIO GUASTO. Pura.
 *
 * Il collaudo del cantiere l'ha bocciato così: «Il sito dei negozi non risponde da 219 giri» mentre
 * il conto era fermo dal 16/11 (mancava la variabile del sito) e quel giorno il sito rispondeva 200.
 * Il corpo della card lo diceva, il titolo no, e il titolo è il testo grosso che Nicola legge. Quando
 * l'ultima misura è vecchia il titolo dice che il CONTROLLO è fermo, non che il servizio è giù.
 */
export function titoloCardGuasto(o) {
  if (o?.misura_vecchia) {
    return `Controlla se ${OGGETTO_A_VOCE[o.nome] || `«${o.nome}»`} risponde: il controllo è fermo dal ${giornoMese(o.misura_vecchia)}`;
  }
  return `${guastoAVoce(o?.nome)} da ${o?.giri ?? "?"} giri`;
}

/**
 * Gli occhi guasti da troppi giri di cui NESSUNA card in coda parla.
 *
 * Il caso scomodo è proprio quello che è successo: il sensore non è un sensore «dati» (la sentinella
 * della cecità per costruzione non lo conta), non è «spento» (il guardiano dei sensori spenti lo
 * scarta come guasto), e quindi ogni guardiano lo passa al vicino. Qui non conta la classe del
 * sensore: conta che è cieco da tanto e che in coda non c'è chi se ne occupa.
 *
 * @param {Record<string, {stato?: string, giri_ciechi?: number, ultimo_ok?: string, dettaglio?: string, non_misurato_qui?: string}>} sensori
 * @param {string} testoCoda il testo di AZIONI-IN-ATTESA.md
 * @returns {Array<{nome: string, giri: number, ultimo_ok: string|null, dettaglio: string, misura_vecchia: string|null}>}
 */
export function cecitaOrfane(sensori, testoCoda = "", { soglia = GIRI_CIECO_ORFANO, aggiornato = null, adessoMs = Date.now(), oreVecchia = ORE_MISURA_VECCHIA } = {}) {
  // Il registro intero non riscritto da ore: ogni suo «cieco da N giri» è fermo a quella data.
  const msRegistro = aggiornato ? msDaTimbro(String(aggiornato).slice(0, 16)) : NaN;
  const registroVecchio = Number.isFinite(msRegistro) && adessoMs - msRegistro > oreVecchia * 3_600_000 ? String(aggiornato).slice(0, 16) : null;
  const orfani = [];
  for (const [nome, v] of Object.entries(sensori || {})) {
    if (String(v?.stato) !== "cieco") continue;
    const giri = Number(v?.giri_ciechi) || 0;
    if (giri < soglia) continue;
    if (String(testoCoda || "").includes(marcaSensoreCieco(nome))) continue;
    orfani.push({
      nome,
      giri,
      ultimo_ok: v?.ultimo_ok || null,
      dettaglio: String(v?.dettaglio || v?.ultimo_errore || "nessun dettaglio scritto"),
      // Se il registro dice che da qui non si è potuto rimisurare, il conto dei giri è fermo a quella
      // data: la card lo deve dire, o una fotografia vecchia passa per lo stato di adesso.
      misura_vecchia: v?.non_misurato_qui ? String(v.non_misurato_qui).slice(0, 16) : registroVecchio,
    });
  }
  return orfani.sort((a, b) => b.giri - a.giri);
}

/**
 * L'evento per la sentinella dei dati (M2-ter). Firma = elenco dei nomi: un sensore nuovo che si
 * guasta è un evento nuovo, lo stesso guasto che continua no.
 */
export function eventoCecitaOrfana(orfani) {
  if (!Array.isArray(orfani) || orfani.length === 0) return null;
  const primo = orfani[0];
  const elenco = orfani.map((o) => `${o.nome} (${o.giri} giri)`).join(", ");
  return {
    ambito: "macchina",
    chiave: "occhio_guasto_senza_card",
    // Un controllo fermo non è un servizio giù: rosso solo se almeno una misura è di adesso.
    colore: orfani.some((o) => !o.misura_vecchia) ? "🔴" : "🟡",
    reparto: "devops-sre",
    dedupPersistente: true,
    titolo: titoloCardGuasto(primo),
    firma: orfani.map((o) => o.nome).sort().join(","),
    prompt: `Sentinella macchina 🧠 — OCCHIO GUASTO SENZA PADRONE: ${elenco} ${orfani.length === 1 ? "è cieco" : "sono ciechi"} da troppi giri e in AZIONI-IN-ATTESA non c'è nessuna card che ne parli (sensori-cecita.json). Non è un sensore spento: era acceso e non risponde. Accoda la card con \`node cervello/sensori-spenti-check.mjs --accoda\`, poi cerca la causa (per il sito: stato del progetto su Vercel e /api/health). Ultimo ok di ${primo.nome}: ${primo.ultimo_ok || "mai"}.`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-192 — IL REFERTO DEL SITO HA UNA SCADENZA
// ─────────────────────────────────────────────────────────────────────────────

/** Oltre questi giorni il referto del sito (radiografia del marketplace) va rifatto. */
export const REFERTO_SITO_MAX_GG = 14;

/**
 * La sentinella gemella di «radiografia di sé vecchia», sul prodotto invece che sulla macchina.
 *
 * Entra il verdetto di `etaReferto` sul file del referto del sito. Il ⚪ (file assente, timbro
 * illeggibile) NON tace: «non so di quando è» non è «è fresco», ed è proprio il silenzio che ha
 * lasciato il sito fermo a tre settimane di età senza che nessuno lo rifacesse.
 *
 * @param {{stato: string, eta_ore: number|null, quando: string|null, perche: string}} verdetto
 */
export function eventoRefertoSito(verdetto, { maxGg = REFERTO_SITO_MAX_GG } = {}) {
  if (!verdetto || verdetto.stato === FRESCO) return null;
  const rilancia = "Rilancia la radiografia del marketplace (.claude/workflows/radiografia.js) e chiudi riga per riga quello che i fix hanno già sistemato (node cervello/chiudi-sito.mjs).";
  if (verdetto.stato === STANTIO) {
    const gg = Math.round((Number(verdetto.eta_ore) || 0) / 24);
    return {
      ambito: "macchina",
      chiave: "referto_sito_vecchio",
      colore: "🟡",
      reparto: "AD",
      cooldownOre: 24,
      dedupPersistente: true,
      titolo: `Il controllo del sito è vecchio di ${gg} giorni (oltre ${maxGg})`,
      // La firma è la data del referto: lo stesso referto vecchio non si riaccoda, uno nuovo che a
      // sua volta invecchia sì.
      firma: String(verdetto.quando || "vecchio"),
      prompt: `Sentinella macchina 🧠 — REFERTO DEL SITO SCADUTO: l'ultima radiografia del marketplace (radiografia-marketplace.json) è del ${verdetto.quando}, ${gg} giorni fa, oltre il limite di ${maxGg}. I difetti del prodotto che deve incassare restano una fotografia che invecchia. ${rilancia}`,
    };
  }
  if (verdetto.stato === NON_VISTO) {
    return {
      ambito: "macchina",
      chiave: "referto_sito_non_visto",
      colore: "🟡",
      reparto: "AD",
      cooldownOre: 24,
      dedupPersistente: true,
      titolo: "Non so di quando è il controllo del sito",
      firma: "non_visto",
      prompt: `Sentinella macchina 🧠 — REFERTO DEL SITO NON LEGGIBILE: ${verdetto.perche}. «Non so di quando è» non vuol dire che sia fresco. ${rilancia}`,
    };
  }
  return null;
}
