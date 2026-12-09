// 🐣 ESITI DI UN QUADERNO — quali righe sono lavoro e quali sono la nascita del senior.
// Modulo puro: niente disco, niente rete. Lo usano la sonda (`chiusura-loop.mjs`) e la pagella
// (`pagella-squadra.mjs`), così le due contano con la STESSA regola.
//
// Il difetto (9/12/2026 verso le 18:30): ogni senior nuovo nasce con una riga nel suo quaderno,
// «Nascita del senior …» col tag `#assunzione-AAAA-MM-GG`, e la sonda la contava come un esito di
// lavoro. `utilizzo-senior.mjs` diceva «con almeno un ESITO: 141 (69% del roster)»; i senior con un
// lavoro vero erano 63 su 201. Un senior appena nato risultava «con esito» e «non fermo».
//
// Perché la regola guarda il TESTO e non il tag: lo stesso `#assunzione-2026-12-09` sta anche nel
// quaderno dell'AD, sulla riga in cui ha assunto i senior nuovi. Lì è il lavoro di chi assume, non la
// nascita di nessuno. Il testo «Nascita del senior …» invece sta solo nel quaderno di chi nasce.
//
// La controprova: una riga col tag che la regola NON riconosce come nascita finisce in `dubbie`. Nel
// quaderno di un senior vuol dire che la nascita è stata scritta con parole nuove e la regola non la
// vede: la sonda le elenca invece di contarle come lavoro in silenzio.

/**
 * La riga di nascita non è un lavoro: la scrive l'AD quando crea il senior. Il 9/12 il capo del
 * personale ha trovato che 11 dei 45 «al lavoro nel mese» avevano solo quella: i veri erano 34.
 * Conta come nascita anche la correzione della propria riga di nascita («Correzione della riga di
 * nascita del 4/12», regista-virale). Le parole devono stare all'INIZIO del contesto: il collaudo del
 * 9/12 ha bocciato la versione che le cercava ovunque, perché una riga di lavoro che racconta il conto
 * delle nascite («… non conta più la riga di nascita …») finiva fra le nascite, e il gate del giro
 * chiamava inadempiente chi aveva appena scritto il suo esito.
 * @param {string} contesto il primo pezzo della riga, dopo data e ora («Nascita del senior per …»).
 */
export function rigaDiNascita(contesto) {
  const c = String(contesto || "").trim();
  return /^(nascita|nasce|nato|nata)\b/i.test(c) || /^correzione della riga di nascita\b/i.test(c);
}

// «- 2026-12-09 03:14 · Nascita del senior … · V4 C5 …» → il pezzo dopo la data, fino al primo « · ».
const RE_CONTESTO = /^\s*(?:[-*]\s+)?\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?\s*·\s*(.+)$/;

/** Il contesto di una riga di esito, o null se la riga non ha la forma «data · contesto · …». */
export function contestoDiRiga(riga) {
  const m = String(riga ?? "").match(RE_CONTESTO);
  return m ? m[1].split(" · ")[0].trim() : null;
}

/**
 * Le righe di esito di un testo (quaderno o archivio), divise in lavoro e nascita. Una riga di esito
 * è quella che la sonda ha sempre contato: comincia con «- », ha una data, non è il segnaposto
 * «(ancora vuoto …». Qui cambia solo una cosa: la riga di nascita va nel suo mucchio.
 * @returns {{lavoro: string[], nascite: string[], dubbie: string[]}} le date (con l'ora, se c'è) delle
 *   righe; `dubbie` sono le righe di lavoro che portano il tag `#assunzione-…` (stanno anche in `lavoro`).
 */
export function righeDiEsito(testo) {
  const lavoro = [];
  const nascite = [];
  const dubbie = [];
  for (const riga of String(testo ?? "").split("\n")) {
    const t = riga.trim();
    if (!t.startsWith("- ")) continue;
    if (/ancora vuoto|placeholder/i.test(t)) continue;
    const m = t.match(/(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)/);
    if (!m) continue;
    const contesto = contestoDiRiga(t);
    if (contesto !== null && rigaDiNascita(contesto)) {
      nascite.push(m[1]);
      continue;
    }
    lavoro.push(m[1]);
    if (/#assunzione-\d{4}-\d{2}-\d{2}/.test(t)) dubbie.push(m[1]);
  }
  return { lavoro, nascite, dubbie };
}
