// 🧾 LE PROVE DEL FOGLIO DELLA VISITA — nate dal collaudo della squadra conquista negozi, 3/12/2026.
//
// IL DIFETTO CHE DIFENDONO. Il collaudatore ha preparato una visita vera, a una macelleria storica di
// Stradone Farnese, seguendo i mansionari in modo normale. Il foglio stava per dire al banco tre cose
// false. Un contributo dello Stato chiuso a luglio. Una garanzia «primo ordine in 72 ore» che nessuno
// ha firmato. Le prenotazioni di Natale, che la prima ondata non ha. Le frasi venivano dal materiale più
// comodo da copiare: il kit di vendite di giugno e la stampa tascabile di luglio.
//
// LE PROVE CHE CONTANO sono le frasi VERE di quei file, copiate come sono: è la variante che capita da
// sola. Se una di queste torna verde, il foglio può di nuovo portare al banco un fatto vecchio.
// Le frasi giuste devono restare verdi: un freno che suona su «nessun bando è aperto» si impara a
// ignorare in due giorni.

import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { difettiKitVisita, fattiDalRegistro } from "../kit-visita-check.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = resolve(QUI, "../..");
const REGISTRO_VERO = JSON.parse(readFileSync(join(RADICE, "MyCity-Vault/90-Memoria-AI/registro-fatti.json"), "utf8"));

// Un registro finto con la stessa forma di quello vero, così le prove non dipendono dal listino di oggi.
const FINTO = {
  fatti: [
    { id: "pricing.commissione", valore: "10% sul venduto tramite la piattaforma, su TUTTI gli ordini." },
    { id: "pricing.abbonamento", valore: "Base 100 euro, Business 200 euro, Premium 300 euro (dal 27/11 erano 300, 600 e 900)." },
    { id: "negozi.prima-ondata", valore: "Fuori dalla prima ondata: caparra, prenotazioni. Contributi: oggi nessun bando è aperto." },
    { id: "pricing.mycity_gratuita", valore: "MyCity è gratuita per i negozi: entrare e stare su MyCity non costa niente." },
  ],
};
const F = fattiDalRegistro(FINTO);
const regole = (testo) => difettiKitVisita(testo, F).map((d) => d.regola);

test("il registro finto si legge: 10%, tre canoni, nessun bando — e i prezzi vecchi tra parentesi restano fuori", () => {
  assert.equal(F.commissione, 10);
  assert.deepEqual(F.canoni, [100, 200, 300]);
  assert.equal(F.nessunBando, true);
});

test("il registro VERO si legge: se cambia forma, il controllo diventa cieco e questa prova lo dice", () => {
  const vero = fattiDalRegistro(REGISTRO_VERO);
  assert.ok(Number.isInteger(vero.commissione), "pricing.commissione non dà più una percentuale");
  assert.ok(vero.canoni.length >= 1, "pricing.abbonamento non dà più i canoni Base/Business/Premium");
});

test("le frasi vere del kit di vendite di giugno diventano rosse", () => {
  assert.deepEqual(regole("È gratis iniziare, e c'è pure un contributo dello Stato se vuole."), ["bando"]);
  assert.deepEqual(regole("E le dico una cosa onesta: il contributo dello Stato chiude il 21 luglio, dopo si fa a spese sue."), ["bando"]);
  assert.deepEqual(regole("La differenza è che io non sparisco dopo la firma: le garantisco il primo ordine in 72 ore e se non arriva esce senza vincoli."), ["garanzia"]);
  assert.deepEqual(regole("Glovo prende il 30%, noi arriviamo alla sua bottega prendendo 10-15%."), ["percentuale"]);
});

test("la stampa tascabile di luglio diventa rossa: canone vecchio e percentuale vecchia", () => {
  assert.deepEqual(regole("Abbonamento 50€/mese, commissione solo sul venduto."), ["canone"]);
  assert.deepEqual(regole("MyCity trattiene il 12% sul venduto."), ["percentuale"]);
});

test("la proposta fuori dalla prima ondata diventa rossa", () => {
  assert.deepEqual(regole("Proponi la prenotazione dei tagli di Natale: è il dolore di dicembre."), ["prima-ondata"]);
  assert.deepEqual(regole("Con MyCity può chiedere la caparra sugli ordini grandi."), ["prima-ondata"]);
});

test("una negazione in coda non salva una garanzia", () => {
  assert.deepEqual(regole("Le garantisco il primo ordine in 72 ore, non si preoccupi."), ["garanzia"]);
});

test("le frasi giuste restano verdi", () => {
  const giuste = [
    "Stare su MyCity non costa niente: MyCity prende il 10% su tutti gli ordini che passano dal sito.",
    "Oggi nessun bando è aperto.",
    "Glovo le toglie il 30% su ogni consegna.",
    "Se vuole i servizi, il Base costa 100 euro al mese.",
    "Le prenotazioni non ci sono ancora: si parte dal ritiro in negozio.",
    "Una garanzia la può dare solo Nicola con la sua firma (🔴): oggi non è autorizzata.",
    "Non le garantisco ordini: le prometto che tra tre settimane guardiamo i numeri insieme.",
    "Non promettere neanche le prenotazioni di Natale, perché non fanno parte della prima ondata.",
    "- **Stare su MyCity:** 0 € al mese, nessun costo fisso.",
  ];
  for (const g of giuste) assert.deepEqual(regole(g), [], g);
});

test("da riga di comando: un foglio con un prezzo vecchio esce 1, uno pulito esce 0", () => {
  const dir = mkdtempSync(join(tmpdir(), "kit-visita-"));
  const sporco = join(dir, "2026-12-03-kit-visita-prova.md");
  const pulito = join(dir, "2026-12-03-kit-visita-pulito.md");
  writeFileSync(sporco, "# Kit visita\n\n## Il conto\nAbbonamento 50€/mese e il 10% sul venduto.\n");
  writeFileSync(pulito, "# Kit visita\n\n## Il conto\nStare su MyCity è gratis; MyCity prende il 10% sul venduto.\n");
  const script = join(RADICE, "cervello/kit-visita-check.mjs");
  const r1 = spawnSync(process.execPath, [script, sporco], { encoding: "utf8" });
  const r0 = spawnSync(process.execPath, [script, pulito], { encoding: "utf8" });
  assert.equal(r1.status, 1, r1.stdout + r1.stderr);
  assert.match(r1.stdout, /canone/);
  assert.equal(r0.status, 0, r0.stdout + r0.stderr);
});
