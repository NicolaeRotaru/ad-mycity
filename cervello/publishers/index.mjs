// index.mjs — Registro dei publisher: mappa "canale" → funzione pubblica().
// Lo scheduler (autopilot.mjs) sceglie il publisher giusto leggendo il campo `canale` della voce.
//
// AR-074/AR-109 — oltre a pubblica(), ogni publisher dichiara due cose che lo scheduler DEVE
// sapere prima di far partire un invio, e che la voce del calendario NON può auto-dichiarare:
//   · coloreMinimo(voce) → il rischio REALE del canale (post pubblico = 🟡, email a un cliente = 🔴)
//   · destinatario(voce) → a chi arriva davvero, per il controllo allowlist prima del LIVE
// Un publisher che non le esporta è trattato come 🔴 senza destinatario noto: fail-closed, così
// aggiungere un canale nuovo non apre per distrazione una porta di invio automatico.

import { pubblica as telegram, coloreMinimo as cmTelegram, destinatario as dTelegram } from "./telegram.mjs";
import { pubblica as email, coloreMinimo as cmEmail, destinatario as dEmail } from "./email.mjs";
import { pubblica as gbp, coloreMinimo as cmGbp, destinatario as dGbp } from "./gbp.mjs";
import { pubblica as facebook, coloreMinimo as cmFacebook, destinatario as dFacebook } from "./facebook.mjs";
import { pubblica as instagram, coloreMinimo as cmInstagram, destinatario as dInstagram } from "./instagram.mjs";
// AR-210 — il controllo d'onestà, la stessa funzione pura che usa la riga di comando. Importarla non
// fa girare niente: onesta-check.mjs parte solo se è lanciato.
import { giudica } from "../onesta-check.mjs";

// Le mani così come sono nei loro file. NON si esportano: da fuori si passa solo dalle porte
// guardate qui sotto (PUBLISHERS), così nessun chiamante nuovo trova la porta senza guardia.
const MANI = {
  telegram,
  email,
  gbp,
  "google-business": gbp, // alias comodo
  facebook,
  instagram,
};

// ─────────────────────────────────────────────────────────────────────────────
// AR-210 — LE PORTE VERSO IL PUBBLICO E LE GUARDIE CHE OGNUNA DEVE AVERE, IN UN POSTO SOLO.
//
// Il controllo d'onestà esisteva ma sorvegliava una porta sola (i file di consegna, e nel Pannello
// l'email): dall'autopilota il testo usciva senza passare da lì. La causa di sistema non era la
// porta dimenticata, era che nessuno teneva l'elenco «quali porte toccano il pubblico e quali guardie
// hanno» — le difese si aggiungevano dove era appena successo un problema.
// Qui c'è l'elenco, e accanto la misura: `guardieMancanti(canale)` ESEGUE ogni guardia sulla porta
// (non cerca parole nei file), e l'autopilota non usa una porta a cui ne manca una.
// ─────────────────────────────────────────────────────────────────────────────

/** Le guardie che ogni porta verso il pubblico deve avere, col perché. */
export const GUARDIE_RICHIESTE = Object.freeze({
  "colore-minimo": "il rischio vero del canale, che la voce del calendario non può abbassare (AR-074/AR-109)",
  destinatario: "a chi arriva davvero, per il controllo dell'elenco dei destinatari ammessi prima del LIVE (AR-103)",
  onesta: "il testo passa dal controllo d'onestà prima di uscire: segnaposto, numeri senza fonte, scarsità inventata (AR-210)",
});

/**
 * Con che metro si giudica il testo di ogni canale. L'email arriva a una persona vera: è una
 * «lettera», il metro severo deciso da Nicola il 28/8. I post sono «contenuto». Un canale che non
 * è scritto qui prende il metro più severo (fail-closed).
 */
const METRO_ONESTA = {
  email: "lettera",
  telegram: "contenuto",
  gbp: "contenuto",
  "google-business": "contenuto",
  facebook: "contenuto",
  instagram: "contenuto",
};

/**
 * Il testo che esce da una voce supera il controllo d'onestà? PURA (niente rete, niente disco).
 * Si giudica quello che il pubblico legge: l'oggetto (email) e il testo. Il nome passato al metro è
 * fisso, «(autopilot)»: un nome preso dalla voce potrebbe farla passare per memoria storica, che il
 * metro per contratto non giudica.
 * @returns {{ok: boolean, motivo: string, violazioni: Array}}
 */
export function esaminaTestoPubblico(voce = {}) {
  const pezzi = [voce.subject, voce.testo].filter((x) => typeof x === "string" && x.trim());
  if (!pezzi.length) return { ok: false, motivo: "la voce non ha testo: non c'è niente da giudicare, quindi niente da pubblicare", violazioni: [] };
  let g;
  try {
    g = giudica("(autopilot)", pezzi.join("\n"), METRO_ONESTA[chiave(voce.canale)] || "lettera");
  } catch (e) {
    return { ok: false, motivo: `il controllo d'onestà non è riuscito a giudicare il testo: ${e?.message || e}`, violazioni: [] };
  }
  const violazioni = Array.isArray(g?.violazioni) ? g.violazioni : [];
  if (g?.natura !== "altro" && !violazioni.length) {
    return { ok: false, motivo: `il controllo d'onestà non ha giudicato il testo (ambito «${g?.natura}»)`, violazioni };
  }
  if (!violazioni.length) return { ok: true, motivo: "", violazioni };
  const motivo = violazioni
    .map((v) => `${v.regola}${v.esempi?.length ? ` (${v.esempi.map((e) => `«${String(e).trim()}»`).join(", ")})` : ""}`)
    .join(" · ");
  return { ok: false, motivo: `il controllo d'onestà ha trovato: ${motivo}`, violazioni };
}

/**
 * La porta guardata: prima l'onestà, poi la mano. Chi importa PUBLISHERS non può pubblicare un testo
 * che il controllo boccia, anche se non passa dall'autopilota.
 */
function conGuardiaOnesta(canale, mano) {
  const porta = async (voce, ctx) => {
    const o = esaminaTestoPubblico({ ...voce, canale: voce?.canale ?? canale });
    if (!o.ok) return { canale, stato: "bloccato-onesta", dettaglio: o.motivo };
    return mano(voce, ctx);
  };
  porta.guardie = Object.freeze(["onesta"]);
  return porta;
}

export const PUBLISHERS = Object.fromEntries(Object.entries(MANI).map(([k, mano]) => [k, conGuardiaOnesta(k, mano)]));

// Colore minimo e destinatario per canale. Le chiavi seguono PUBLISHERS (alias inclusi).
const COLORE_MINIMO = {
  telegram: cmTelegram,
  email: cmEmail,
  gbp: cmGbp,
  "google-business": cmGbp,
  facebook: cmFacebook,
  instagram: cmInstagram,
};

const DESTINATARIO = {
  telegram: dTelegram,
  email: dEmail,
  gbp: dGbp,
  "google-business": dGbp,
  facebook: dFacebook,
  instagram: dInstagram,
};

function chiave(canale) {
  return String(canale || "").toLowerCase();
}

export function publisherPer(canale) {
  return PUBLISHERS[chiave(canale)];
}

// Colore minimo del canale. Canale sconosciuto o publisher che non lo dichiara → 🔴 (fail-closed).
export function coloreMinimoPer(canale, voce = {}) {
  const f = COLORE_MINIMO[chiave(canale)];
  if (typeof f !== "function") return "🔴";
  const c = f(voce);
  return c === "🟢" || c === "🟡" || c === "🔴" ? c : "🔴";
}

// Destinatario reale del canale. Sconosciuto → "" (l'allowlist lo rifiuterà: fail-closed).
export function destinatarioPer(canale, voce = {}) {
  const f = DESTINATARIO[chiave(canale)];
  if (typeof f !== "function") return "";
  return String(f(voce) || "");
}

export const CANALI_DISPONIBILI = Object.keys(PUBLISHERS);

/** Una voce che ogni controllo d'onestà deve bocciare: la sonda con cui si misura la guardia. */
const SONDA_DISONESTA = Object.freeze({ id: "sonda-guardie", testo: "Già 500 famiglie ordinano ogni settimana. [NOME]", utm: {} });

/**
 * Le guardie che MANCANO alla porta di un canale, misurate eseguendole. Mai una dichiarazione:
 *   · colore-minimo → il publisher esporta la funzione, e risponde con un colore vero;
 *   · destinatario  → il publisher esporta la funzione;
 *   · onesta        → la porta, data la sonda disonesta in prova a secco, la ferma PRIMA della mano.
 * Async perché la porta lo è. Nessuna rete: in prova a secco nessuna mano esce di casa.
 * @returns {Promise<string[]>} i nomi delle guardie mancanti (vuoto = porta a posto)
 */
export async function guardieMancanti(canale, { porte = PUBLISHERS, colori = COLORE_MINIMO, destinatari = DESTINATARIO } = {}) {
  const k = chiave(canale);
  const mancano = [];
  const cm = colori[k];
  let colore = null;
  try { colore = typeof cm === "function" ? cm({ ...SONDA_DISONESTA, canale: k }) : null; } catch { colore = null; }
  if (!["🟢", "🟡", "🔴"].includes(colore)) mancano.push("colore-minimo");
  if (typeof destinatari[k] !== "function") mancano.push("destinatario");
  const porta = porte[k];
  let fermata = false;
  if (typeof porta === "function") {
    try {
      const r = await porta({ ...SONDA_DISONESTA, canale: k }, { live: false, log: () => {} });
      fermata = r?.stato === "bloccato-onesta";
    } catch { fermata = false; }
  }
  if (!fermata) mancano.push("onesta");
  return mancano;
}

/**
 * Tutte le porte verso il pubblico, ognuna con le guardie che le mancano. Il controllo che fallisce
 * se una porta ne è priva: chi chiama guarda `prive.length`.
 * @returns {Promise<{porte: number, prive: Array<{canale: string, mancano: string[]}>}>}
 */
export async function portePriveDiGuardie(opzioni = {}) {
  const porte = opzioni.porte || PUBLISHERS;
  const prive = [];
  for (const canale of Object.keys(porte)) {
    const mancano = await guardieMancanti(canale, opzioni);
    if (mancano.length) prive.push({ canale, mancano });
  }
  return { porte: Object.keys(porte).length, prive };
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-193 (b) — IL PUNTO D'AGGANCIO DEL LETTORE DEI RISULTATI.
//
// Pubblicavamo e non misuravamo: un post uscito non tornava mai indietro come dato. Il lettore vero
// (metriche del post a 24 ore e a 7 giorni) chiede le chiavi dei canali social, che oggi non ci sono:
// non si costruisce una chiamata che nessuno può provare. Si costruisce il posto dove si aggancia,
// e l'autopilota che lo usa: quando un canale avrà il suo lettore, basta scriverlo qui.
// Un lettore è `async (voce, ctx) => ({ letto_il, metriche })`, con `voce.riferimento` = l'id del post.
// ─────────────────────────────────────────────────────────────────────────────
const LETTORI = {};

/** Il lettore dei risultati del canale, o null se non è ancora collegato. */
export function lettorePer(canale) {
  const f = LETTORI[chiave(canale)];
  return typeof f === "function" ? f : null;
}
