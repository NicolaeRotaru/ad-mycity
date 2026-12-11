// AR-181 — una previsione sbagliata non si archivia senza dire perché, da QUALUNQUE porta entri.
//
// Il difetto: l'obbligo della causa viveva nella porta comoda (`calibrazione.mjs esito`), e il ponte
// `da-loop` chiudeva direttamente come «mancata». Il ricontrollo del 4/12 aggiungeva il colpo di
// grazia: `valida` chiedeva la causa, ma nessuna prova diventava rossa se quel controllo spariva —
// la prova esistente provava la funzione pura, non che `valida` la chiamasse.
//
// Qui si esegue il comando VERO su una copia del registro vero (radice della memoria deviata con
// MYCITY_MEMORIA_ROOT, così la memoria vera non si tocca), passando da ogni porta: `valida`, il ponte
// `da-loop`, e la nuova `classifica`.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CAMPI_OBBLIGATORI, DA_CLASSIFICARE, problemiRegistro, problemiVoce } from "../calibrazione.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const REL = "MyCity-Vault/90-Memoria-AI/auto-coscienza/calibrazione.json";
const PONTE = "2026-07-28";

function banco(trasforma = (d) => d) {
  const radice = mkdtempSync(join(tmpdir(), "calib-causa-"));
  mkdirSync(dirname(join(radice, REL)), { recursive: true });
  const vero = JSON.parse(readFileSync(join(REPO, REL), "utf8"));
  writeFileSync(join(radice, REL), JSON.stringify(trasforma(vero), null, 2));
  const env = { ...process.env, MYCITY_MEMORIA_ROOT: radice };
  delete env.SUPABASE_URL;
  delete env.SUPABASE_SERVICE_KEY;
  delete env.MYCITY_MEMORIA_SOLA_LETTURA;
  const lancia = (...args) => spawnSync(process.execPath, [join(REPO, "cervello/calibrazione.mjs"), ...args], { env, encoding: "utf8", cwd: REPO });
  const leggi = () => JSON.parse(readFileSync(join(radice, REL), "utf8"));
  return { lancia, leggi };
}

const mancataNuova = (extra = {}) => ({
  id: "CAL-PROVA-mancata",
  reparto: "@vendite",
  azione: "prova",
  metrica: "ordini",
  atteso: 5,
  reale: 0,
  entro: "2026-12-01",
  stato: "mancata",
  fonte: "Supabase MCP",
  sensore_stato: "ok",
  creato: "2026-11-20 10:00",
  chiuso_il: "2026-12-01 10:00",
  ...extra,
});

test("`valida` sul registro vero più una mancata nuova senza causa: rosso; con la causa: verde", () => {
  const senza = banco((d) => ({ ...d, registro: [...d.registro, mancataNuova()] }));
  const r1 = senza.lancia("valida");
  assert.equal(r1.status, 1, `una mancata nuova senza causa deve fermare il giro:\n${r1.stdout}${r1.stderr}`);
  assert.match(r1.stderr, /CAL-PROVA-mancata/);
  const con = banco((d) => ({ ...d, registro: [...d.registro, mancataNuova({ causa: "mondo" })] }));
  assert.equal(con.lancia("valida").status, 0, "con una delle tre cause la voce è conforme");
});

test("il ponte da-loop non scrive più mancate senza perché: nasce «da-classificare», il giro si ferma, `classifica` lo sblocca", () => {
  const b = banco();
  const r = b.lancia("da-loop", "--reparto=@tech", "--azione=prova del ponte", "--atteso=5", "--reale=1");
  assert.equal(r.status, 0, r.stderr);
  const oss = b.leggi().osservazioni.at(-1);
  assert.equal(oss.stato, DA_CLASSIFICARE, "un esito fuori linea senza causa non può nascere «mancata»");
  assert.equal(b.lancia("valida").status, 1, "una voce da classificare ferma `valida`, cioè il gate del giro");
  const c = b.lancia("classifica", `--id=${oss.id}`, "--causa=dato", "--causa-nota=il sensore era cieco");
  assert.equal(c.status, 0, c.stderr);
  const dopo = b.leggi().osservazioni.find((o) => o.id === oss.id);
  assert.equal(dopo.stato, "mancata");
  assert.equal(dopo.causa, "dato");
  assert.equal(b.lancia("valida").status, 0, "classificata, il giro riparte");
});

test("il ponte con la causa già dichiarata chiude come mancata, con la causa", () => {
  const b = banco();
  b.lancia("da-loop", "--reparto=@tech", "--azione=prova", "--atteso=5", "--reale=1", "--causa=modello");
  const oss = b.leggi().osservazioni.at(-1);
  assert.equal(oss.stato, "mancata");
  assert.equal(oss.causa, "modello");
  assert.equal(b.lancia("valida").status, 0);
});

test("(c) ogni campo che la porta dichiara obbligatorio lo controlla anche il guardiano", () => {
  const buona = mancataNuova({ causa: "dato" });
  assert.deepEqual(problemiVoce(buona, PONTE), [], "la voce completa passa");
  for (const campo of CAMPI_OBBLIGATORI.chiusa) {
    const { [campo]: _via, ...senza } = buona;
    assert.ok(problemiVoce(senza, PONTE).length > 0, `una chiusa senza «${campo}» deve essere fermata dal guardiano`);
  }
  for (const campo of CAMPI_OBBLIGATORI.mancata) {
    const { [campo]: _via, ...senza } = buona;
    assert.ok(problemiVoce(senza, PONTE).length > 0, `una mancata senza «${campo}» deve essere fermata dal guardiano`);
  }
  assert.ok(CAMPI_OBBLIGATORI.mancata.includes("causa"), "la causa è fra gli obblighi della mancata");
});

test("lo storico prima del ponte resta esente, e si conta", () => {
  const vecchia = mancataNuova({ creato: "2026-07-14 00:47" });
  const { problemi, esenti } = problemiRegistro({ registro: [vecchia] }, PONTE);
  assert.deepEqual(problemi, []);
  assert.deepEqual(esenti, ["CAL-PROVA-mancata"]);
});

test("una voce «da-classificare» nel registro ferma il guardiano anche se ha fonte e sensore", () => {
  const { problemi } = problemiRegistro({ registro: [mancataNuova({ stato: DA_CLASSIFICARE })] }, PONTE);
  assert.equal(problemi.length, 1);
});
