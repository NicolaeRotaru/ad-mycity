// AR-741 — LA REGOLA DEL TETTO DI SPESA, IN UN POSTO SOLO.
//
// Il difetto: la regola «speso ≥ soglia × budget, e speso > 0» era scritta due volte — in
// `sentinella-budget.mjs` (che misura e propone lo STOP) e in `consenso-azione.mjs` (il cancello che
// ferma l'invio). Due copie di un freno non sono un freno: il giorno che una cambia, l'altra continua
// a decidere con la regola vecchia e tutte e due stampano verde.
//
// Non era un'ipotesi. Le due copie leggevano già la soglia in modo diverso:
//   · la sentinella:  `typeof soglia_stop === "number" ? soglia_stop : 1.0` → soglia 0 resta 0
//                     (ogni euro speso ferma il reparto);
//   · il cancello:    `Number(soglia_stop ?? 1) || 1` → soglia 0 diventava 1 (cento per cento).
// Con `"soglia_stop": 0` la sentinella diceva STOP e il cancello lasciava partire la spesa.
//
// Adesso la sentinella misura e propone, il cancello legge e ferma, ma la regola è questa.
// Modulo puro: niente disco, niente rete.

export const SOGLIA_STOP_PREDEFINITA = 1;

/**
 * La soglia di STOP del registro. Un numero finito e non negativo vale così com'è (anche 0, che è la
 * soglia più severa); tutto il resto — assente, testo, negativo — torna al cento per cento.
 * @param {any} registro
 * @returns {number}
 */
export function sogliaStop(registro) {
  const s = registro?.soglia_stop;
  return typeof s === "number" && Number.isFinite(s) && s >= 0 ? s : SOGLIA_STOP_PREDEFINITA;
}

/**
 * Il verdetto per una voce del registro, con la soglia già decisa.
 * @param {{budget?: any, speso?: any}} voce
 * @param {number} soglia
 * @returns {{budget: number, speso: number, usato: number, percentuale: number|null, stop: boolean}}
 */
export function verdettoVoce(voce, soglia) {
  const budget = Number(voce?.budget) || 0;
  const speso = Number(voce?.speso) || 0;
  const usato = budget > 0 ? speso / budget : speso > 0 ? Infinity : 0;
  const stop = usato >= soglia && speso > 0;
  return { budget, speso, usato, percentuale: budget > 0 ? Math.round(usato * 100) : null, stop };
}

/**
 * Un reparto è in stop? È la domanda del cancello di consenso (AR-208), fail-closed sul registro
 * illeggibile: al buio non parte nessuna spesa.
 * @param {any} registro il registro dei budget già letto, o null se non si è potuto leggere
 * @param {string} reparto
 * @returns {{stop: boolean, motivo: string, misurabile: boolean}}
 */
export function repartoInStop(registro, reparto) {
  const nome = String(reparto || "").trim();
  if (!nome) return { stop: false, misurabile: false, motivo: "azione senza reparto dichiarato: il tetto di spesa non ha su cosa applicarsi" };
  if (registro == null) {
    // Un registro dei budget che non si legge NON è un registro senza sfori. È il tetto dei soldi:
    // al buio si sta fermi.
    return { stop: true, misurabile: false, motivo: `budget dei reparti non leggibile → fail-closed: nessuna spesa parte al buio` };
  }
  const r = (registro.reparti || {})[nome];
  if (!r) return { stop: false, misurabile: false, motivo: `reparto "${nome}" non ha un budget dichiarato: niente tetto, niente stop` };
  const soglia = sogliaStop(registro);
  const v = verdettoVoce(r, soglia);
  if (v.stop) {
    return {
      stop: true,
      misurabile: true,
      motivo: `reparto "${nome}" in STOP budget: speso ${v.speso}€ su ${v.budget}€ (tetto al ${Math.round(soglia * 100)}%) → non parte niente, nemmeno firmato, finché Nicola non rialza il tetto`,
    };
  }
  return { stop: false, misurabile: true, motivo: `reparto "${nome}" sotto il tetto (${v.speso}€ / ${v.budget}€)` };
}
