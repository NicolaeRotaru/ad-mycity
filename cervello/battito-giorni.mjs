// IL BATTITO DELL'UFFICIO, dalla parte della macchina (9/12/2026, Nicola: «migliora l'ufficio, dai il massimo»).
// La pagina /ufficio del Pannello mostrava «Il battito · ultimi 60 giorni: da collegare» e, nella scheda di ogni
// senior, «Attività · ultimi 30 giorni: dato da collegare»: nessuno contava gli esiti giorno per giorno.
// chiusura-loop.mjs legge già tutti i quaderni; con questa funzione scrive anche quanti esiti per giorno ha ognuno,
// e il Pannello li legge da un file solo (auto-coscienza/chiusura-loop.json), senza aprire 200 quaderni.
// Pura: la prova è cervello/test/battito-giorni.test.mjs.
import { nowPiacenza } from "./git-github.mjs";
/** Quanti giorni di storia porta il battito dell'Ufficio (il grafico della pagina ne mostra 60). */
export const GIORNI_BATTITO = 60;

/**
 * Date dei quaderni («AAAA-MM-GG» o «AAAA-MM-GG HH:MM», ora di Piacenza) → { giorno: quanti } per gli ultimi
 * GIORNI_BATTITO giorni fino a `oggi` compreso. Le date nel futuro restano fuori: un orologio sbagliato non
 * accende un giorno che non c'è stato. Pura: la prova la chiama con un `oggi` finto.
 */
export function contaPerGiorno(date, oggi = nowPiacenza().slice(0, 10), giorni = GIORNI_BATTITO) {
  const t = Date.parse(`${oggi}T12:00:00Z`);
  if (!Number.isFinite(t)) return {};
  const dal = new Date(t - (giorni - 1) * 86400000).toISOString().slice(0, 10);
  const out = {};
  for (const d of date) {
    const g = String(d).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g) || g < dal || g > oggi) continue;
    out[g] = (out[g] || 0) + 1;
  }
  return out;
}
