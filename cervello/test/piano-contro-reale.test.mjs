// AR-161 — il piano di crescita a 12 mesi prometteva 80 ordini a luglio, ne sono arrivati 0, e
// nessuno confrontava piano e realtà. Adesso i dodici traguardi sono previsioni nel registro della
// calibrazione e si chiudono da sole a fine mese leggendo la casa unica dei fatti.
//
// Le prove eseguono il registro VERO (che i traguardi ci siano, con i numeri del piano vero) e il
// comando VERO `scadute` — quello che il giro lancia a ogni passata — su una copia, con la radice
// della memoria deviata così la memoria vera non si tocca.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DA_CLASSIFICARE, chiudiDaSola, misuraAutomatica, problemiRegistro, traguardiDalPiano, voceDalTraguardo } from "../calibrazione.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PIANO = join(REPO, "consegne/strategia/PIANO-CRESCITA-12-MESI.md");
const CALIB = "MyCity-Vault/90-Memoria-AI/auto-coscienza/calibrazione.json";
const FATTI = "MyCity-Vault/90-Memoria-AI/registro-fatti.json";

const luglio = voceDalTraguardo({ mese: "2026-07", negozi: 1, ordini: 80 }, "2026-12-11 10:00");

test("i dodici traguardi del piano vero sono nel registro vero, con i numeri del piano", () => {
  const traguardi = traguardiDalPiano(readFileSync(PIANO, "utf8"));
  assert.equal(traguardi.length, 12);
  assert.deepEqual(traguardi[0], { mese: "2026-07", negozi: 1, ordini: 80 }, "luglio: 80 ordini, la promessa che la scheda cita");
  const registro = JSON.parse(readFileSync(join(REPO, CALIB), "utf8")).registro;
  for (const t of traguardi) {
    const v = registro.find((e) => e.id === `CAL-PIANO-${t.mese.replace("-", "")}-ordini`);
    assert.ok(v, `il traguardo ${t.mese} non è nel registro: nessuno lo confronterà con la realtà`);
    assert.equal(v.atteso, t.ordini, `${t.mese}: l'atteso deve essere il numero del piano`);
    assert.ok(v.misura_automatica, `${t.mese}: senza misura automatica non si chiude da solo`);
  }
});

test("un traguardo mancato si chiude da solo ma «da-classificare», e il guardiano chiede la causa", () => {
  const fatti = [{ id: "northstar.consegnati", valore: "0", aggiornato: "2026-12-01 09:00" }];
  const chiusa = chiudiDaSola(luglio, fatti, "2026-12-11 10:00");
  assert.ok(chiusa, "luglio è finito e il fatto copre la fine del mese: si deve chiudere da solo");
  assert.equal(chiusa.reale, 0);
  assert.equal(chiusa.stato, DA_CLASSIFICARE, "0 contro 80 è un traguardo mancato, ma la causa non la decide una formula");
  assert.ok(chiusa.fonte.includes("northstar.consegnati"), "il numero dice da dove viene");
  assert.equal(problemiRegistro({ registro: [chiusa] }).problemi.length, 1, "chiuso senza causa, il giro si ferma finché qualcuno non classifica");
});

test("un fatto vecchio non chiude niente: nessun numero inventato", () => {
  // È il caso VERO di oggi: northstar.consegnati è fermo al 7 luglio, prima della fine di luglio.
  const fattiVeri = JSON.parse(readFileSync(join(REPO, FATTI), "utf8")).fatti;
  const m = misuraAutomatica(luglio, fattiVeri);
  if (m.reale == null) {
    assert.match(m.motivo, /non copre la fine del mese|serve il fatto|manca il fatto/);
    assert.equal(chiudiDaSola(luglio, fattiVeri, "2026-12-11 10:00"), null);
  }
  const vecchio = [{ id: "northstar.consegnati", valore: "0", aggiornato: "2026-07-07 00:29" }];
  assert.equal(chiudiDaSola(luglio, vecchio, "2026-12-11 10:00"), null, "un totale del 7 luglio non dice niente di tutto luglio");
  const totalePositivo = [{ id: "northstar.consegnati", valore: "12", aggiornato: "2026-12-01 09:00" }];
  assert.equal(chiudiDaSola(luglio, totalePositivo, "2026-12-11 10:00"), null, "12 ordini da sempre non dicono quanti a luglio");
  const delMese = [...totalePositivo, { id: "ordini.mese.2026-07", valore: "75", aggiornato: "2026-08-01 08:00" }];
  assert.equal(chiudiDaSola(luglio, delMese, "2026-12-11 10:00")?.stato, "azzeccata", "75 contro 80 sta nella tolleranza del 25%");
  assert.equal(chiudiDaSola({ ...luglio, entro: "2026-12-31" }, delMese, "2026-12-11 10:00"), null, "un mese non finito non si chiude");
});

test("il giro (comando `scadute`) chiude da solo i mesi finiti, e `valida` si ferma finché non si dà la causa", () => {
  const radice = mkdtempSync(join(tmpdir(), "piano-reale-"));
  mkdirSync(dirname(join(radice, CALIB)), { recursive: true });
  const reg = JSON.parse(readFileSync(join(REPO, CALIB), "utf8"));
  writeFileSync(join(radice, CALIB), JSON.stringify(reg, null, 2));
  const fatti = JSON.parse(readFileSync(join(REPO, FATTI), "utf8"));
  fatti.fatti = fatti.fatti.map((f) => (f.id === "northstar.consegnati" ? { ...f, valore: "0", aggiornato: "2026-12-01 09:00" } : f));
  writeFileSync(join(radice, FATTI), JSON.stringify(fatti, null, 2));
  const env = { ...process.env, MYCITY_MEMORIA_ROOT: radice };
  delete env.SUPABASE_URL;
  delete env.SUPABASE_SERVICE_KEY;
  delete env.MYCITY_MEMORIA_SOLA_LETTURA;
  const lancia = (...a) => spawnSync(process.execPath, [join(REPO, "cervello/calibrazione.mjs"), ...a], { env, encoding: "utf8", cwd: REPO });
  const r = lancia("scadute");
  assert.equal(r.status, 0, r.stderr);
  const dopo = JSON.parse(readFileSync(join(radice, CALIB), "utf8")).registro;
  const lug = dopo.find((e) => e.id === "CAL-PIANO-202607-ordini");
  assert.equal(lug.reale, 0, "luglio chiuso dai fatti: 0 ordini");
  assert.equal(lug.stato, DA_CLASSIFICARE);
  assert.equal(lancia("valida").status, 1, "un traguardo mancato senza causa ferma il gate del giro");
  for (const e of dopo.filter((x) => x.stato === DA_CLASSIFICARE)) {
    assert.equal(lancia("classifica", `--id=${e.id}`, "--causa=modello", "--causa-nota=il piano era uno scenario ottimistico mai ancorato ai dati").status, 0);
  }
  assert.equal(lancia("valida").status, 0, "classificati, il giro riparte");
});
