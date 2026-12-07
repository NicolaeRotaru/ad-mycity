#!/usr/bin/env node
// Rifà le misure dell'analisi dei «200 difetti» (5/12/2026) dai file veri, senza agenti.
// Uso: node consegne/audit/2026-12-05-lezioni-duecento/misura.mjs [--json]
// Legge: le decisioni della campagna del 4/12 e il registro del sito. Scrive fatti.json accanto a sé.
// Attenzione: il registro cambia. Una voce chiusa dopo il 5/12 esce dal conto «ancora aperte»; le classi
// (A-D) si calcolano dai tentativi scritti PRIMA della campagna (si salta il campo riparazione_05_12).
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chiaveDi, tentativiDi, ESITI_DI_NICOLA, TETTO_TENTATIVI } from "../../../cervello/riparazione-sessioni.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, "..", "..", "..");
const leggi = (p) => JSON.parse(readFileSync(join(RADICE, p), "utf8"));
const dec = leggi("consegne/riparazioni/2026-12-04-duecento/decisioni.json").decisioni;
const reg = leggi("MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-marketplace.json").problemi;
const perChiave = new Map(reg.map((d) => [chiaveDi("sito", d), d]));
const CAMPO_DELLA_CAMPAGNA = "riparazione_05_12";

const classe = (d) => {
  const t = tentativiDi(Object.fromEntries(Object.entries(d ?? {}).filter(([k]) => k !== CAMPO_DELLA_CAMPAGNA)));
  if (t.some((x) => x.nicola)) return "A · già scritta «Nicola» o «non è codice»";
  const f = t.filter((x) => x.fallito).length;
  if (f >= TETTO_TENTATIVI) return "B · due tentativi falliti o più";
  if (f === 1) return "C · un tentativo fallito";
  return "D · mai tentata (o solo riparata senza unione)";
};
const classi = {};
for (const x of dec) {
  const c = classe(perChiave.get(x.chiave));
  classi[c] ??= { voci: 0, chiuse: 0, esiti: {} };
  classi[c].voci++;
  if (x.decisione === "si_chiude") classi[c].chiuse++;
  classi[c].esiti[x.esito] = (classi[c].esiti[x.esito] ?? 0) + 1;
}
// il collaudo sulle voci riparate, per gravità
const collaudo = {};
for (const x of dec.filter((x) => x.esito === "riparato")) {
  collaudo[x.gravita] ??= {};
  collaudo[x.gravita][x.verdetto ?? "senza collaudo"] = (collaudo[x.gravita][x.verdetto ?? "senza collaudo"] ?? 0) + 1;
}
// perché le mai tentate non chiuse sono rimaste aperte (dal «perché» di applica)
const motivi = {};
for (const x of dec) {
  if (!classe(perChiave.get(x.chiave)).startsWith("D") || !/parziale|serve_file_altrui/.test(x.esito)) continue;
  const t = String(x.perche ?? "");
  const m = /prova comune|prove comuni|prova condivisa/i.test(t) ? "prova comune di più sessioni"
    : /migraz|999z|\bSQL\b|ALTER |CREATE /i.test(t) ? "serve una migrazione (vietata nelle onde)"
    : /Vercel|segreto|variabile d|chiave/i.test(t) ? "serve un segreto o un'impostazione"
    : /serve_file_altrui|file di R\d|altra sessione|di un'altra/i.test(t) ? "file di un'altra sessione" : "altro";
  motivi[m] = (motivi[m] ?? 0) + 1;
}
const fatti = {
  _cosa_e: "Le misure dell'analisi del 5/12 sulle campagne dei 200 difetti. Rigenerato da misura.mjs.",
  campagna_4_12: { voci_date: dec.length, si_chiudono: dec.filter((x) => x.decisione === "si_chiude").length, gia_riparate: dec.filter((x) => x.decisione === "gia_riparato_prima").length },
  classi_per_tentativi_di_prima: classi,
  collaudo_delle_riparate_per_gravita: collaudo,
  mai_tentate_rimaste_aperte_perche: motivi,
  esiti_che_dicono_nicola: [...ESITI_DI_NICOLA],
};
writeFileSync(join(QUI, "fatti.json"), JSON.stringify(fatti, null, 2) + "\n");
if (process.argv.includes("--json")) console.log(JSON.stringify(fatti, null, 2));
else {
  for (const [c, v] of Object.entries(classi).sort()) console.log(`${c}: ${v.voci} voci, ${v.chiuse} chiuse (${Math.round((100 * v.chiuse) / v.voci)}%)`);
  console.log("collaudo:", JSON.stringify(collaudo));
  console.log("mai tentate rimaste aperte:", JSON.stringify(motivi));
}
