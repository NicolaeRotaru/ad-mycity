#!/usr/bin/env node
// 🧪 AR-598 — IL FRENO DELLA RICERCA VALE PER OGNI PORTA, NON SOLO PER IL GIRO.
//
// Il difetto: la regola firmata da Nicola il 10/8 («sotto 1 niente radiografie») era cablata in un
// ingresso solo, il giro. Le cinque radiografie non guardavano il freno: il 13/8 ne girava una col
// freno rosso, e il suo referto non lo nominava nemmeno.
//
// Perché eseguire i workflow e non cercare una parola dentro: un `tasso-chiusura` scritto in un
// commento farebbe passare un grep (era la prova vecchia, e il suo `sh -c` non partiva nemmeno). Qui
// ogni radiografia VERA gira in un motore finto: il passo del freno risponde col verdetto della
// funzione condivisa, e si conta quanti agenti di ricerca partono. Col freno tirato devono essere zero.
//
// Il caso scomodo: il workflow che chiede il verdetto per la porta SBAGLIATA (una copia incollata con
// «--porta prediagnosi» passerebbe sempre, perché prediagnosi non è ricerca) — la prova pretende che
// ogni workflow chieda il freno a nome suo.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PORTE_CHE_NON_CERCANO, PORTE_DI_RICERCA, decidiPorta } from "../freno-ricerca.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, "..", "..");
const WF = join(RADICE, ".claude", "workflows");
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

/** Esegue un workflow vero nel motore finto. `freno(porta)` decide cosa risponde il passo del freno. */
async function eseguiWorkflow(nome, freno) {
  const testo = readFileSync(join(WF, `${nome}.js`), "utf8");
  const corpo = new AsyncFunction("args", "agent", "parallel", "pipeline", "phase", "log", "budget", "workflow", testo.replace(/^export const meta/m, "const meta"));
  const chiamate = [];
  const portaChiesta = [];
  const agent = async (prompt, o = {}) => {
    chiamate.push({ prompt, ...o });
    if (o.label === "freno-ricerca") {
      const m = /node cervello\/freno-ricerca\.mjs --porta (\S+) --json/.exec(prompt);
      portaChiesta.push(m ? m[1] : null);
      return freno(m ? m[1] : null);
    }
    if (String(o.label || "").startsWith("rivedi:")) return { dimensione: o.label.slice("rivedi:".length), findings: [] };
    return { findings: [], difetti: [], zone_non_viste: [], scenari: [], ambiti: [], reale: false, perche: "finto", prova_regge: false };
  };
  const parallel = (thunks) => Promise.all(thunks.map((t) => t().catch(() => null)));
  const pipeline = (items, ...stadi) =>
    Promise.all(items.map(async (it, i) => { try { let r = it; for (const s of stadi) r = await s(r, it, i); return r; } catch { return null; } }));
  const risultato = await corpo({}, agent, parallel, pipeline, () => {}, () => {}, { total: null }, { runId: "finto" });
  return { risultato, chiamate, portaChiesta, ricerca: chiamate.filter((c) => c.label !== "freno-ricerca").length };
}

test("il censimento delle porte è chiuso: ogni workflow è dichiarato ricerca o non-ricerca, e solo una volta", () => {
  const sulDisco = readdirSync(WF).filter((f) => f.endsWith(".js") && statSync(join(WF, f)).isFile()).map((f) => basename(f, ".js"));
  assert.ok(sulDisco.length >= 9, `vedo solo ${sulDisco.length} workflow: la cartella è cambiata sotto i piedi`);
  for (const nome of sulDisco) {
    const ricerca = Object.hasOwn(PORTE_DI_RICERCA, nome);
    const non = Object.hasOwn(PORTE_CHE_NON_CERCANO, nome);
    assert.ok(ricerca !== non, `il workflow «${nome}» va dichiarato in UNA lista di cervello/freno-ricerca.mjs (ricerca o non-ricerca), col perché`);
  }
  for (const nome of [...Object.keys(PORTE_DI_RICERCA), ...Object.keys(PORTE_CHE_NON_CERCANO)])
    assert.ok(sulDisco.includes(nome), `la porta «${nome}» è censita ma il workflow non c'è più`);
});

test("la decisione condivisa: tirato ferma, libero lascia, cieco non ferma, porta ignota non parte", () => {
  assert.equal(decidiPorta("radiografia-totale", { rc: 1 }).fermo, true);
  assert.equal(decidiPorta("radiografia-totale", { rc: 1, referto: { detto: "chiudo 29 e ne apro 251" } }).detto.includes("chiudo 29 e ne apro 251"), true);
  assert.equal(decidiPorta("audit-pannello", { rc: 0 }).fermo, false);
  const cieco = decidiPorta("auto-radiografia", { rc: 2 });
  assert.equal(cieco.stato, "cieco");
  assert.equal(cieco.fermo, false);
  assert.equal(decidiPorta("ondata-snella", { rc: 1 }).fermo, false, "una porta di riparazione non si ferma col freno della ricerca");
  const ignota = decidiPorta("radiografia-nuova", { rc: 0 });
  assert.equal(ignota.fermo, true);
  assert.equal(ignota.stato, "cieco");
});

for (const nome of Object.keys(PORTE_DI_RICERCA)) {
  test(`«${nome}»: col freno tirato non parte nessun agente di ricerca, e il referto lo dice`, async () => {
    const { risultato, ricerca, portaChiesta } = await eseguiWorkflow(nome, (porta) => decidiPorta(porta, { rc: 1 }));
    assert.deepEqual(portaChiesta, [nome], `«${nome}» deve chiedere il freno a nome suo, una volta, prima di tutto`);
    assert.equal(ricerca, 0, `col freno tirato «${nome}» ha lanciato ${ricerca} agenti di ricerca`);
    assert.equal(risultato?.fermato_dal_freno, true);
    assert.match(String(risultato?.freno?.detto), /FRENO TIRATO/);
  });

  test(`«${nome}»: col freno libero la ricerca parte; se il passo del freno non risponde, non parte`, async () => {
    const libero = await eseguiWorkflow(nome, (porta) => decidiPorta(porta, { rc: 0 }));
    assert.ok(libero.ricerca > 0, `col freno libero «${nome}» non ha lanciato nessun agente: il freno è troppo largo`);
    const muto = await eseguiWorkflow(nome, () => null);
    assert.equal(muto.ricerca, 0, "senza verdetto del freno si è partiti alla cieca");
    assert.equal(muto.risultato?.fermato_dal_freno, true);
  });
}

test("il comando che i workflow lanciano dice lo stesso verdetto del freno del giro, e non riscrive niente", () => {
  const referto = join(RADICE, "MyCity-Vault/90-Memoria-AI/auto-coscienza/tasso-chiusura.json");
  let prima = null;
  try { prima = readFileSync(referto, "utf8"); } catch { prima = null; }
  const giro = spawnSync(process.execPath, [join(RADICE, "cervello/tasso-chiusura.mjs"), "--gate", "--sola-lettura"], { encoding: "utf8", timeout: 60_000 });
  const porta = spawnSync(process.execPath, [join(RADICE, "cervello/freno-ricerca.mjs"), "--porta", "radiografia-totale", "--json"], { encoding: "utf8", timeout: 90_000 });
  const v = JSON.parse(porta.stdout);
  if (giro.status === 1) assert.equal(v.stato, "fermo", "il giro è frenato e la radiografia no");
  else if (giro.status === 0) assert.equal(v.stato, "libero");
  else assert.equal(v.stato, "cieco");
  // Il verdetto sta nel JSON, non nel codice d'uscita: chi lo lancia è un agente, e un 1 gli sembrerebbe un errore.
  assert.equal(porta.status, 0, `il comando del freno deve uscire normale anche quando dice «fermo»: ${porta.stderr}`);
  let dopo = null;
  try { dopo = readFileSync(referto, "utf8"); } catch { dopo = null; }
  assert.equal(dopo, prima, "chiedere il freno ha riscritto il referto del tasso: doveva essere sola lettura");
});
