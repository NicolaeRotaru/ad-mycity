// Il debito dichiarato dello stampo porta, per ogni gruppo, un proprietario e una data di revisione.
// Dichiarare senza scadenza e' una rinuncia. Qui si prova che nel file ogni gruppo di `debito` ha i campi,
// e che un valore e' o una data vera o la dichiarazione onesta «da assegnare» (mai un nome o una data
// senza fonte). Il freno sulla data (rosso se superata) vive in cervello/stampo-check.mjs, che non e' questo file.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASELINE = join(dirname(fileURLToPath(import.meta.url)), "..", "stampo-baseline.json");

export function gruppiSenzaScadenza(baseline) {
  const gruppi = new Set(Object.values(baseline.debito || {}).flat());
  const rientro = baseline.rientro || {};
  const guasti = [];
  for (const g of gruppi) {
    const r = rientro[g];
    if (!r || typeof r !== "object") { guasti.push(`${g}: nessuna riga in rientro`); continue; }
    if (!r.owner || typeof r.owner !== "string") guasti.push(`${g}: manca owner`);
    const d = r.rivedere_entro;
    const data = typeof d === "string" && /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/.test(d) && !Number.isNaN(Date.parse(d.replace(" ", "T")));
    if (!data && d !== "da assegnare") guasti.push(`${g}: rivedere_entro non e' una data ne' «da assegnare» (${JSON.stringify(d)})`);
  }
  return guasti;
}

test("ogni gruppo di debito dello stampo ha un proprietario e una data di revisione (o dice «da assegnare»)", () => {
  const b = JSON.parse(readFileSync(BASELINE, "utf8"));
  assert.ok(Object.keys(b.debito).length > 0, "il debito dichiarato non e' vuoto");
  assert.deepEqual(gruppiSenzaScadenza(b), []);
});

test("la prova diventa rossa se un gruppo di debito entra senza i campi", () => {
  const b = JSON.parse(readFileSync(BASELINE, "utf8"));
  const guasto = structuredClone(b);
  guasto.debito.nuovo_agente = ["difetto_nuovo_senza_scadenza"];
  assert.match(gruppiSenzaScadenza(guasto).join("|"), /difetto_nuovo_senza_scadenza: nessuna riga/);
  const storto = structuredClone(b);
  storto.rientro.kit_sottile.rivedere_entro = "presto";
  assert.match(gruppiSenzaScadenza(storto).join("|"), /kit_sottile: rivedere_entro/);
  delete storto.rientro.kit_sottile.owner;
  assert.match(gruppiSenzaScadenza(storto).join("|"), /kit_sottile: manca owner/);
});
