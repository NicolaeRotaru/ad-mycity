// AR-193 — pubblichiamo e non misuriamo. La causa di sistema: la macchina controllava la PRESENZA dei
// numeri, non la loro ALIMENTAZIONE. Due pezzi qui:
//   (a) il guardiano dei KPI pretende la «fonte del dato» di ogni KPI, la confronta con quello che la
//       vetrina del cruscotto legge davvero, e tiene il debito ereditato sotto un tetto che scende;
//   (b) il ciclo pubblica → misura: il post uscito porta il suo riferimento, e l'autopilota chiama il
//       lettore dei risultati quando la regola del guardiano dice che è ora (lettore finto: le chiavi
//       social non ci sono, ed è il resto aperto).
// Si esegue la regola pura, il guardiano vero da riga di comando, e lo scheduler vero. Nessuna rete.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { fontiDeiKpi, KPI_SENZA_FONTE_EREDITATI, TIPI_DI_FONTE, pubblicazioniSenzaRitorno } from "../glossario-kpi-check.mjs";
import { giro } from "../autopilot.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const GUARDIANO = join(REPO, "cervello/glossario-kpi-check.mjs");
const registroVero = () => JSON.parse(readFileSync(join(REPO, "cervello/kpi-registro.json"), "utf8"));

function lancia(registro) {
  const env = { ...process.env };
  for (const k of ["KPI_REGISTRO_FILE", "GLOSSARIO_KPI_FILE", "KPI_PANNELLO_SRC", "CALENDARIO_EDITORIALE_FILE"]) delete env[k];
  if (registro) {
    const f = join(mkdtempSync(join(tmpdir(), "kpi-fonte-")), "registro.json");
    writeFileSync(f, JSON.stringify(registro));
    env.KPI_REGISTRO_FILE = f;
  }
  const r = spawnSync(process.execPath, [GUARDIANO, "--json"], { encoding: "utf8", env, timeout: 120_000 });
  let j = null;
  try { j = JSON.parse(r.stdout); } catch { j = null; }
  return { status: r.status, j, out: `${r.stdout}${r.stderr}` };
}
const tipi = (problemi, quali) => problemi.filter((p) => quali.includes(p.tipo)).map((p) => `${p.tipo}:${p.kpi}`).sort();
const DI_FONTE = ["senza-fonte", "fonte-illeggibile", "fonte-mai-letta", "tetto-da-abbassare"];

test("AR-193 (a) · sul registro vero: nessun rosso, e il debito si vede col suo numero (tetto = debito)", () => {
  const reg = registroVero();
  const r = fontiDeiKpi({ registro: reg });
  assert.deepEqual(r.problemi, []);
  assert.equal(r.tetto, KPI_SENZA_FONTE_EREDITATI.length);
  assert.equal(r.debito.length, reg.kpi.filter((k) => !k.fonte).length, "ogni KPI senza fonte conta nel debito, nessuno sparisce");
});

test("AR-193 (a) · un KPI NUOVO senza fonte è rosso subito: il debito non si allarga", () => {
  const reg = registroVero();
  reg.kpi.push({ id: "reach-post", nome: "Reach dei post", glossario: "x", file: "x.mjs", funzione: "f", esposizioni: [], campi: [] });
  assert.deepEqual(tipi(fontiDeiKpi({ registro: reg }).problemi, DI_FONTE), ["senza-fonte:reach-post"]);
});

test("AR-193 (a) · il tetto scende e non risale: un KPI del debito che riceve la fonte, o che sparisce, va tolto dall'elenco", () => {
  const reg = registroVero();
  reg.kpi.find((k) => k.id === "visite").fonte = { tipo: "posthog", dove: "$pageview" };
  reg.kpi = reg.kpi.filter((k) => k.id !== "rimborsi");
  assert.deepEqual(tipi(fontiDeiKpi({ registro: reg }).problemi, DI_FONTE), ["tetto-da-abbassare:rimborsi", "tetto-da-abbassare:visite"]);
  // Tolti dall'elenco, è verde: il debito è sceso di due.
  const eredi = KPI_SENZA_FONTE_EREDITATI.filter((id) => !["visite", "rimborsi"].includes(id));
  const r = fontiDeiKpi({ registro: reg, ereditati: eredi });
  assert.deepEqual(r.problemi, []);
  assert.equal(r.tetto, KPI_SENZA_FONTE_EREDITATI.length - 2);
});

test("AR-193 (a) · una fonte che non si legge, o dichiarata e mai letta dalla vetrina, è rossa", () => {
  const base = { nome: "n", glossario: "g", file: "f", funzione: "f", campi: [] };
  const reg = {
    kpi: [
      { ...base, id: "a", esposizioni: ["cruscotto"], fonte: { tipo: "boh", dove: "x" } },
      { ...base, id: "b", esposizioni: ["cruscotto"], fonte: { tipo: "supabase-marketplace", dove: "" } },
      { ...base, id: "c", esposizioni: ["cruscotto"], fonte: { tipo: "derivato", dove: "a, kpi-che-non-esiste" } },
      { ...base, id: "d", esposizioni: ["cruscotto"], fonte: { tipo: "supabase-marketplace", dove: "tabella_inventata" } },
      { ...base, id: "e", esposizioni: ["cruscotto"], fonte: [{ tipo: "supabase-marketplace", dove: "orders" }, { tipo: "posthog", dove: "$pageview" }] },
      { ...base, id: "f", esposizioni: ["cassa-runway"], fonte: { tipo: "dichiarazione", dove: "CASSA_BANCA_EUR" } },
    ],
  };
  const r = fontiDeiKpi({ registro: reg, fontiLette: ["supabase-marketplace:orders", "posthog"], ereditati: [] });
  assert.deepEqual(tipi(r.problemi, DI_FONTE), ["fonte-illeggibile:a", "fonte-illeggibile:b", "fonte-illeggibile:c", "fonte-mai-letta:d"]);
  assert.ok(Object.keys(TIPI_DI_FONTE).length >= 6);
});

test("AR-193 (a) · il guardiano VERO, sul registro vero: nessun rosso sulla fonte, e il debito nel rapporto", () => {
  // Non si pretende l'uscita 0: il verde del guardiano dipende anche dalle vetrine, che altri pezzi
  // cambiano (un campo nuovo della cassa è un rosso «fuori-registro» che non c'entra con la fonte).
  // Si pretende che la regola della fonte abbia girato e non abbia niente da dire.
  const r = lancia(null);
  assert.ok(r.j && (r.status === 0 || r.status === 1), r.out);
  assert.deepEqual(tipi(r.j.problemi, DI_FONTE), []);
  assert.equal(r.j.fonti.tetto, KPI_SENZA_FONTE_EREDITATI.length);
  assert.equal(r.j.conti.kpi_senza_fonte, r.j.fonti.debito.length);
});

test("AR-193 (a) · LA VARIANTE SCOMODA: un KPI rinominato in un refactor non scappa al controllo della fonte", () => {
  const reg = registroVero();
  reg.kpi.find((k) => k.id === "ordini").id = "ordini-v2";
  const r = lancia(reg);
  assert.equal(r.status, 1, r.out);
  assert.deepEqual(tipi(r.j.problemi, DI_FONTE), ["senza-fonte:ordini-v2", "tetto-da-abbassare:ordini"]);
});

test("AR-193 (a) · la fonte dichiarata si MISURA sulla rotta vera del Pannello: «orders» sì, una tabella inventata no", () => {
  const giusta = registroVero();
  giusta.kpi.find((k) => k.id === "ordini").fonte = { tipo: "supabase-marketplace", dove: "orders" };
  const r1 = lancia(giusta);
  assert.equal(r1.status, 1, r1.out);
  assert.deepEqual(tipi(r1.j.problemi, DI_FONTE), ["tetto-da-abbassare:ordini"], "orders la rotta la legge davvero: resta solo il tetto da abbassare");

  const finta = registroVero();
  finta.kpi.find((k) => k.id === "ordini").fonte = { tipo: "supabase-marketplace", dove: "tabella_inventata" };
  const r2 = lancia(finta);
  assert.deepEqual(tipi(r2.j.problemi, DI_FONTE), ["fonte-mai-letta:ordini", "tetto-da-abbassare:ordini"]);
});

test("AR-193 (b) · pubblica → misura: il post uscito porta il riferimento, e il lettore scrive il risultato dove il guardiano lo cerca", async () => {
  const dir = mkdtempSync(join(tmpdir(), "ar193-"));
  const calendario = join(dir, "calendario.json");
  writeFileSync(calendario, JSON.stringify({ voci: [{ id: "p1", data: "2026-01-01", canale: "telegram", testo: "Il pane appena sfornato, ora a casa tua.", colore: "verde", stato: "programmato" }] }));
  const b = { calendario, coda: join(dir, "coda.md"), logDir: join(dir, "log"), decisioni: join(dir, "DECISIONI.md") };
  const comuni = { tutto: true, cancello: async () => ({ live: true, motivo: "prova" }), guardie: async () => ({ prive: [] }), log: () => {} };
  const porta = async () => ({ canale: "telegram", stato: "inviato", dettaglio: "", riferimento: "msg-77" });
  await giro({ ...comuni, live: true, ...b, porte: { telegram: porta } });
  let v = JSON.parse(readFileSync(calendario, "utf8")).voci[0];
  assert.equal(v.stato, "pubblicato");
  assert.equal(v.riferimento, "msg-77");

  // Passano 25 ore: senza lettore il guardiano lo vede, e l'autopilota lo dice.
  const dati = JSON.parse(readFileSync(calendario, "utf8"));
  dati.voci[0].pubblicatoIl = new Date(Date.now() - 25 * 3_600_000).toISOString();
  writeFileSync(calendario, JSON.stringify(dati));
  assert.deepEqual(pubblicazioniSenzaRitorno({ voci: dati.voci }).problemi.map((p) => p.tipo), ["mai-letto"]);
  const senza = await giro({ ...comuni, live: false, ...b, porte: {} });
  assert.equal(senza.lettoriMancanti, 1, "un lettore che manca va contato, non taciuto");

  // Col lettore (finto: le chiavi social non ci sono) il ritorno si chiude.
  const lette = [];
  const lettore = async (voce) => {
    lette.push(voce.riferimento);
    return { letto_il: new Date().toISOString(), metriche: { visualizzazioni: 12 } };
  };
  const con = await giro({ ...comuni, live: false, ...b, porte: {}, lettori: () => lettore });
  assert.equal(con.letture, 1);
  assert.deepEqual(lette, ["msg-77"]);
  v = JSON.parse(readFileSync(calendario, "utf8")).voci[0];
  assert.equal(v.risultati?.[0]?.metriche?.visualizzazioni, 12);
  assert.deepEqual(pubblicazioniSenzaRitorno({ voci: [v] }).problemi, [], "letto a 24 ore: il guardiano non ha più niente da dire");
});
