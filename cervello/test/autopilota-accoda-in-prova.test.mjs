// AR-386 — in prova a vuoto lo scheduler dei contenuti non metteva in coda niente: l'accodamento
// stava dentro il ramo LIVE, e il riepilogo diceva «accodate: 0», che si legge «non ce n'erano».
//
// Si ESEGUE lo scheduler vero su calendari in cartelle temporanee. Il caso scomodo è quello di tutti
// i giorni: le chiavi non ci sono, quindi si gira SEMPRE in prova a vuoto — e il calendario vero ha
// sei voci scadute, cinque gialle e una rossa. Si gira anche su una copia di quello.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { giro } from "../autopilot.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ONESTO = "Il pane appena sfornato del centro storico, ora a casa tua con MyCity.";

function banco(voci) {
  const dir = mkdtempSync(join(tmpdir(), "ar386-"));
  const calendario = join(dir, "calendario.json");
  writeFileSync(calendario, JSON.stringify({ voci }, null, 2));
  return { dir, calendario, coda: join(dir, "coda.md"), logDir: join(dir, "log"), decisioni: join(dir, "DECISIONI.md") };
}
const carte = (coda) => (readFileSync(coda, "utf8").match(/^## \[AUTOPILOT\]/gm) || []).length;
const leggi = (f) => JSON.parse(readFileSync(f, "utf8")).voci;
const muto = () => {};

test("AR-386 · sul calendario VERO, in prova a vuoto, le sei voci non verdi arrivano in coda", async () => {
  const b = banco([]);
  writeFileSync(b.calendario, readFileSync(join(REPO, "cervello/calendario-editoriale.json"), "utf8"));
  const vere = leggi(b.calendario).filter((v) => v.stato === "programmato");
  assert.ok(vere.length >= 1, "il calendario vero non ha più voci programmate: la prova va riancorata, non saltata");
  const righe = [];
  const conti = await giro({ tutto: true, live: false, ...b, log: (s) => righe.push(s) });
  // Porte vere, guardie vere, onestà vera: in prova a vuoto nessuna mano esce di casa.
  assert.equal(conti.daAccodare, vere.length, righe.join("\n"));
  assert.equal(conti.accodate, vere.length, righe.join("\n"));
  assert.equal(carte(b.coda), vere.length);
  for (const v of leggi(b.calendario).filter((x) => vere.some((y) => y.id === x.id))) {
    assert.equal(v.stato, "programmato", "accodata non vuol dire uscita");
    assert.match(String(v.accodata?.impronta || ""), /^[0-9a-f]{16}$/, `la voce ${v.id} non porta il segno «accodata»`);
  }
  assert.match(righe.join("\n"), new RegExp(`accodate ora: ${vere.length} su ${vere.length} da accodare`));
});

test("AR-386 · al giro dopo la stessa card NON si riscrive; se il testo cambia, la proposta si rifà", async () => {
  const b = banco([
    { id: "g1", data: "2026-01-01", canale: "facebook", titolo: "Post uno", testo: ONESTO, colore: "giallo", stato: "programmato" },
    { id: "r1", data: "2026-01-01", canale: "email", to: "cliente@esempio.invalid", titolo: "Mail", subject: "Novità", testo: ONESTO, colore: "rosso", stato: "programmato" },
  ]);
  const primo = await giro({ tutto: true, live: false, ...b, log: muto });
  assert.equal(primo.accodate, 2);
  const secondo = await giro({ tutto: true, live: false, ...b, log: muto });
  assert.equal(secondo.accodate, 0);
  assert.equal(secondo.giaInCoda, 2);
  assert.equal(carte(b.coda), 2, "la stessa card riscritta a ogni giro riempie la coda di doppioni");
  // In LIVE vale lo stesso: prima la card si riscriveva a ogni passaggio.
  const terzo = await giro({ tutto: true, live: true, ...b, log: muto });
  assert.equal(terzo.giaInCoda, 2);
  assert.equal(carte(b.coda), 2);

  const dati = JSON.parse(readFileSync(b.calendario, "utf8"));
  dati.voci[0].testo = `${ONESTO} Da oggi anche la focaccia.`;
  writeFileSync(b.calendario, JSON.stringify(dati, null, 2));
  const quarto = await giro({ tutto: true, live: false, ...b, log: muto });
  assert.equal(quarto.accodate, 1, "un testo cambiato è una proposta nuova");
  assert.equal(carte(b.coda), 3);
});

test("AR-386 · il riepilogo distingue «nessuna da accodare» da «non ho accodato»", async () => {
  // a) niente di non verde: lo dice così
  const a = banco([{ id: "v1", data: "2026-01-01", canale: "telegram", testo: ONESTO, colore: "verde", stato: "programmato" }]);
  const righeA = [];
  const ca = await giro({ tutto: true, live: false, ...a, log: (s) => righeA.push(s) });
  assert.equal(ca.daAccodare, 0);
  assert.match(righeA.join("\n"), /da accodare: nessuna/);

  // b) una voce da accodare e la coda che non si scrive (al suo posto c'è una cartella): lo dice
  const b = banco([{ id: "g1", data: "2026-01-01", canale: "facebook", testo: ONESTO, colore: "giallo", stato: "programmato" }]);
  mkdirSync(b.coda);
  const righeB = [];
  const cb = await giro({ tutto: true, live: false, ...b, log: (s) => righeB.push(s) });
  assert.equal(cb.daAccodare, 1);
  assert.equal(cb.accodate, 0);
  assert.equal(cb.nonScritte, 1);
  assert.match(righeB.join("\n"), /accodate ora: 0 su 1 da accodare/);
  assert.match(righeB.join("\n"), /coda non scrivibile: 1/);
  assert.equal(leggi(b.calendario)[0].accodata, undefined, "non scritta in coda = non marcata: al giro dopo si riprova");
});
