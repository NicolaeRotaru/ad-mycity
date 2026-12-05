// Il controllo dei calendari social boccia i canoni del listino vecchio (05/12/2026).
// Nicola, 05/12/2026: i servizi sono gratis con un limite al mese, e c'è un abbonamento solo da 100 € al mese
// (fatto `pricing.abbonamento`). Fino a stasera `creativi/studio-social/controlla-calendario.mjs` lasciava passare
// 50, 150, 200 e 300 €: un post con «Business 200 €» sarebbe uscito verde. Questa prova diventa rossa se quei
// prezzi tornano nella lista dei prezzi ammessi.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RADICE = fileURLToPath(new URL("../..", import.meta.url));
const CONTROLLO = join(RADICE, "creativi", "studio-social", "controlla-calendario.mjs");
const CALENDARIO_VERDE = join(RADICE, "consegne", "social", "sdg", "calendario-gennaio-2027.json");
const ERRORE = "prezzo non del listino dei servizi";

function controllaConDidascalia(testo) {
  const pezzi = JSON.parse(readFileSync(CALENDARIO_VERDE, "utf8"));
  const pezzo = pezzi.find((p) => typeof p.didascalia === "string" && p.didascalia.length > 0);
  assert.ok(pezzo, "nel calendario di gennaio di SDG serve almeno un pezzo con la didascalia");
  pezzo.didascalia = `${pezzo.didascalia}\n\n${testo}`;
  const cartella = mkdtempSync(join(tmpdir(), "calendario-"));
  const file = join(cartella, "calendario.json");
  writeFileSync(file, JSON.stringify(pezzi));
  const r = spawnSync(process.execPath, [CONTROLLO, file], { encoding: "utf8" });
  return `${r.stdout}\n${r.stderr}`;
}

test("un canone del listino vecchio nella didascalia ferma il calendario", () => {
  for (const vecchio of ["Business 200 €", "Premium 300 €", "primo mese 50 €", "primo mese 150 €"]) {
    const uscita = controllaConDidascalia(vecchio);
    assert.match(uscita, new RegExp(ERRORE), `«${vecchio}» doveva essere bocciato`);
  }
});

test("il canone dell'abbonamento di oggi, 100 € al mese, passa", () => {
  const uscita = controllaConDidascalia("L'abbonamento costa 100 € al mese, tutto illimitato.");
  assert.doesNotMatch(uscita, new RegExp(ERRORE));
});
