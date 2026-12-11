#!/usr/bin/env node
// 🔥 AR-190 — il runway era «sconosciuto» da centinaia di giri perché il burn era un numero da
// scrivere a mano, mai arrivato. Il sensore della cassa adesso calcola anche un burn STIMATO dalle
// sole voci con una fonte ricontrollabile, lo pubblica separato dal dichiarato, e se il dichiarato
// manca da più di 7 giorni mette in coda la domanda a Nicola con la stima pronta.
//
// Si esegue sui file VERI (cervello/abbonamenti.json, registro-fatti.json, costo-ai.json) e, per la
// coda, in una sabbiera (MYCITY_MEMORIA_ROOT): la coda di Nicola non si tocca, Stripe non si chiama.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  MARCA_CARD_BURN,
  burnDichiarato,
  burnStimato,
  documentoCassa,
  domandaBurn,
} from "../sensore-cassa.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const leggi = (rel) => JSON.parse(readFileSync(join(REPO, rel), "utf8"));
const ABB = leggi("cervello/abbonamenti.json");
const REG = leggi("MyCity-Vault/90-Memoria-AI/registro-fatti.json");
const COSTO = leggi("MyCity-Vault/90-Memoria-AI/auto-coscienza/costo-ai.json");
const ADESSO = Date.UTC(2026, 11, 11, 9, 30);

test("la stima somma SOLO voci confermate dal registro dei fatti, e lo dice", () => {
  const st = burnStimato({ abbonamenti: ABB, registroFatti: REG, costoAi: COSTO });
  assert.ok(st.voci.length >= 1, "nessuna voce con fonte: la stima non misura niente");
  const somma = Math.round(st.voci.reduce((t, v) => t + v.eur_mese, 0) * 100) / 100;
  assert.equal(st.eur_mese, somma);
  assert.match(st.etichetta, /STIMA/);
  const fatti = new Map((REG.fatti || REG).map((f) => [f.id, String(f.valore)]));
  for (const v of ABB.voci.filter((x) => st.voci.some((c) => c.id === x.id))) {
    assert.ok(fatti.get(v.fonte.fatto).includes(v.fonte.cita), `${v.id}: la frase citata non è nel fatto`);
  }
});

test("il caso scomodo: il fatto cambia e una voce non è più confermata → esce da sola", () => {
  const regCambiato = (REG.fatti || REG).map((f) => (f.id === "finanza.costi_infrastruttura" ? { ...f, valore: String(f.valore).replace("VPS 20", "VPS dismesso") } : f));
  const prima = burnStimato({ abbonamenti: ABB, registroFatti: REG });
  const dopo = burnStimato({ abbonamenti: ABB, registroFatti: regCambiato });
  assert.ok(dopo.scartate.some((s) => s.id === "vps"), "la voce del server doveva uscire");
  assert.equal(dopo.eur_mese, Math.round((prima.eur_mese - 20) * 100) / 100);
});

test("una voce senza fonte, o con un importo che la frase non contiene, non entra", () => {
  const abb = { voci: [
    { id: "senza", eur_mese: 99 },
    { id: "importo-falso", eur_mese: 999, fonte: { file: "MyCity-Vault/90-Memoria-AI/registro-fatti.json", fatto: "finanza.costi_infrastruttura", cita: "Claude 200" } },
  ] };
  const st = burnStimato({ abbonamenti: abb, registroFatti: REG });
  assert.equal(st.eur_mese, null, "nessuna cifra di ripiego: senza voci verificate la stima è vuota");
  assert.equal(st.scartate.length, 2);
});

test("costo-ai.json conta token: nessun euro inventato per l'IA", () => {
  const st = burnStimato({ abbonamenti: { voci: [] }, registroFatti: REG, costoAi: COSTO });
  assert.equal(st.spesa_ai.eur_mese, null);
  assert.equal(st.eur_mese, null);
});

test("dichiarato e stimato escono SEPARATI, e la stima non entra mai nel runway", () => {
  const stima = burnStimato({ abbonamenti: ABB, registroFatti: REG });
  const { doc } = documentoCassa({ quando: "2026-12-11 10:30", stripe: { eur: 5000, nota: "" }, bancaEur: 10000, payoutDovutiEur: 0, burnRaw: null, stima, adessoMs: ADESSO });
  assert.equal(doc.burn_mensile_eur, null, "il dichiarato manca: deve restare null");
  assert.equal(doc.burn_stimato_eur, stima.eur_mese);
  assert.equal(doc.runway_mesi, null, "una stima non fa runway: il rosso nascerebbe da un numero non confermato");
  assert.equal(doc.stato, "sconosciuto");
});

test("il burn dichiarato si legge dalla variabile o dalla risposta di Nicola scritta nel file", () => {
  assert.deepEqual(burnDichiarato({ env: { BURN_MENSILE_EUR: "310" }, abbonamenti: ABB }).eur, 310);
  const conRisposta = { ...ABB, burn_dichiarato: { eur_mese: 302, quando: "2026-12-12 09:00", fonte: "Nicola, card" } };
  const d = burnDichiarato({ env: {}, abbonamenti: conRisposta });
  assert.equal(d.eur, 302);
  const { doc } = documentoCassa({ quando: "2026-12-12 10:00", stripe: { eur: 5000 }, bancaEur: 10000, payoutDovutiEur: 0, burnRaw: d.eur, burnFonte: d.fonte, adessoMs: ADESSO });
  assert.equal(doc.runway_mesi, 49.7, "con il dichiarato il runway torna calcolabile");
  assert.equal(doc.domanda_burn.serve, false);
});

test("la domanda parte solo dopo 7 giorni senza dichiarato, e la data non si inventa", () => {
  const precVecchio = { data: "2026-09-01 11:46", burn_mensile_eur: null };
  const { doc } = documentoCassa({ quando: "2026-12-11 10:30", stripe: { eur: 0 }, precedente: precVecchio, adessoMs: ADESSO });
  assert.equal(doc.burn_mancante_dal, "2026-09-01 11:46", "manca almeno da quando il documento di prima lo diceva");
  assert.equal(doc.domanda_burn.serve, true);
  assert.equal(domandaBurn({ dichiaratoEur: null, mancanteDal: "2026-12-08 10:00", adessoMs: ADESSO }).serve, false, "3 giorni: ancora no");
  assert.equal(domandaBurn({ dichiaratoEur: null, mancanteDal: null, adessoMs: ADESSO }).serve, false, "senza una data leggibile non si chiede");
});

test("il sensore vero, lanciato senza chiavi: mette in coda UNA domanda con la stima, nella sabbiera", () => {
  const sab = mkdtempSync(join(tmpdir(), "mycity-burn-"));
  const rel = "MyCity-Vault/90-Memoria-AI/prova-coda-burn.md";
  const vera = join(REPO, "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md");
  const primaVera = existsSync(vera) ? statSync(vera).mtimeMs : null;
  const env = {
    ...process.env,
    MYCITY_MEMORIA_ROOT: sab,
    SENSORE_CASSA_CODA_FILE: rel,
    // Vuote, non assenti: così nessun .env del server può riempirle e far partire una chiamata vera.
    STRIPE_SECRET_KEY: "",
    BURN_MENSILE_EUR: "",
    CASSA_BANCA_EUR: "",
    PAYOUT_DOVUTI_EUR: "",
  };
  const gira = () => spawnSync(process.execPath, [join(REPO, "cervello/sensore-cassa.mjs"), "--json"], { cwd: REPO, encoding: "utf8", env });
  const r1 = gira();
  assert.equal(r1.status, 0, r1.stderr);
  const doc = JSON.parse(r1.stdout);
  assert.equal(doc.burn_mensile_eur, null);
  assert.ok(doc.burn_stimato_eur > 0, "la stima doveva esserci");
  assert.equal(doc.domanda_burn.serve, true, `la domanda non è partita: ${doc.domanda_burn.perche}`);
  const coda = readFileSync(join(sab, rel), "utf8");
  assert.ok(coda.includes(MARCA_CARD_BURN), "nessuna card in coda");
  assert.ok(coda.includes(`circa ${doc.burn_stimato_eur} euro`), "la card deve portare la stima pronta da confermare");

  const r2 = gira();
  assert.equal(JSON.parse(r2.stdout).domanda_burn.coda, "invariata", "al giro dopo, stessa soglia: la card non si riscrive");
  assert.equal(readFileSync(join(sab, rel), "utf8").split(MARCA_CARD_BURN).length - 1, 1, "una card sola");
  if (primaVera !== null) assert.equal(statSync(vera).mtimeMs, primaVera, "la coda vera di Nicola è stata toccata");
});

// ── AR-962 RICADUTO (collaudo dell'11/12, lente B) ───────────────────────────────────────────────
// La domanda sul burn aveva portato in cima a sensore-cassa.mjs un import di coda-e-archivio.mjs,
// che importa git-github.mjs: e git-github.mjs, appena caricato, legge le chiavi del server. Chi
// importava il sensore solo per le funzioni pure (il guardiano del glossario) se le trovava addosso.
// Si misura il CARICAMENTO VERO: un gancio di Node registra ogni modulo risolto nel processo figlio.

function moduliCaricati(daImportare) {
  const dir = mkdtempSync(join(tmpdir(), "mycity-spia-"));
  const log = join(dir, "caricati.log");
  const gancio = join(dir, "gancio.mjs");
  const registra = join(dir, "registra.mjs");
  writeFileSync(gancio, `import { appendFileSync } from "node:fs";\nexport async function resolve(s, c, n) { const r = await n(s, c); appendFileSync(${JSON.stringify(log)}, r.url + "\\n"); return r; }\n`);
  writeFileSync(registra, `import { register } from "node:module";\nimport { pathToFileURL } from "node:url";\nregister(pathToFileURL(${JSON.stringify(gancio)}));\n`);
  writeFileSync(log, "");
  const r = spawnSync(process.execPath, ["--import", registra, "--input-type=module", "-e", `await import(${JSON.stringify(daImportare)});`], { cwd: REPO, encoding: "utf8", timeout: 30_000 });
  assert.equal(r.status, 0, `import fallito: ${r.stderr}`);
  return readFileSync(log, "utf8").split("\n").filter(Boolean);
}

test("la spia vede davvero git-github.mjs quando qualcuno lo carica (controprova)", () => {
  const caricati = moduliCaricati(join(REPO, "cervello/coda-e-archivio.mjs"));
  assert.ok(caricati.some((u) => u.endsWith("/cervello/git-github.mjs")), "la spia non vede niente: la prova sotto non misurerebbe");
});

test("importare il sensore della cassa per le sue funzioni pure NON carica git-github.mjs (né le chiavi del server)", () => {
  const caricati = moduliCaricati(join(REPO, "cervello/sensore-cassa.mjs"));
  assert.ok(caricati.some((u) => u.endsWith("/cervello/sensore-cassa.mjs")), "il sensore non è stato caricato: la prova non misura");
  const colpevole = caricati.find((u) => u.endsWith("/cervello/git-github.mjs"));
  assert.equal(colpevole, undefined, "importare sensore-cassa.mjs carica git-github.mjs, che legge le chiavi del server (AR-962)");
});
