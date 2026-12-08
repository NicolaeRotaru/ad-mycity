// La chat centrale dell'ufficio (Nicola, 8/12/2026: «una chat centrale in cui posso chiedere qualcosa ed
// il dipendente che se ne occupa si mette a lavoro»). Qui c'è solo la scelta di CHI se ne occupa: è la
// stessa ricerca «chi lo sa fare» della casella in alto, e se nessuno ha quelle parole nel mansionario
// il compito va all'AD, che sceglie lui. La partenza è quella di sempre: POST /api/ufficio/compito.
import { chiSaFare, type Candidato, type ProfiloSenior } from "./abilita";

export type SceltaChat = { nome: string; perche: string; altri: Candidato[] };

export const PERCHE_AD =
  "Nessun senior ha queste parole nel suo mansionario: lo prende l'AD e sceglie lui chi lo fa.";

/**
 * Chi si occupa della richiesta scritta in chat. `scelto` è il nome che Nicola ha toccato per cambiare
 * persona: vale solo se è l'AD o un senior che esiste. Sotto i 3 caratteri non c'è ancora una richiesta.
 */
export function chiSeNeOccupa(testo: string, profili: ProfiloSenior[], scelto?: string | null): SceltaChat | null {
  const t = testo.trim();
  if (t.length < 3) return null;
  const candidati = chiSaFare(t, profili, 4);
  if (scelto && (scelto === "AD" || profili.some((p) => p.nome === scelto))) {
    const c = candidati.find((x) => x.nome === scelto);
    return {
      nome: scelto,
      perche: scelto === "AD" ? "L'hai dato all'AD: sceglie lui chi lo fa." : c?.perche ?? "L'hai scelto tu.",
      altri: candidati.filter((x) => x.nome !== scelto).slice(0, 3),
    };
  }
  if (!candidati.length) return { nome: "AD", perche: PERCHE_AD, altri: [] };
  const [primo, ...resto] = candidati;
  return { nome: primo.nome, perche: primo.perche, altri: resto.slice(0, 3) };
}
