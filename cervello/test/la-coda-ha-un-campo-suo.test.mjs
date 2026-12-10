// 10/12/2026 — Nicola, alle 01:04: «aumenta lo spazione della coda a 500.000». La coda era a 198.801 caratteri su
// 200.000 e le sessioni avevano smesso di accodare. Questa prova tiene la firma: la coda si legge
// intera fino a 500.000, e tutti gli altri file restano al campo comune di 200.000.
import { test } from "node:test";
import assert from "node:assert/strict";
import { TETTO_TESTO, TETTO_CODA, tettoDi, testoDaMisurare } from "../cancello-stop.mjs";
import { puntoCieco } from "../campo-visivo-memoria.mjs";

const CODA = "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md";

test("la coda ha 500.000 caratteri di campo, gli altri file restano a 200.000", () => {
  assert.equal(TETTO_CODA, 500_000);
  assert.equal(TETTO_TESTO, 200_000);
  assert.equal(tettoDi(CODA), 500_000);
  assert.equal(tettoDi("AZIONI-IN-ATTESA.md"), 500_000);
  assert.equal(tettoDi("MyCity-Vault/90-Memoria-AI/STATO.md"), 200_000);
  assert.equal(tettoDi("MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA-archivio.md"), 200_000);
  assert.equal(tettoDi(""), 200_000);
});

test("una coda da 300.000 caratteri si misura intera, un altro file uguale no", () => {
  const vecchio = "a".repeat(300_000);
  const nuovo = "a".repeat(299_999) + "b";
  const leggi = { ora: () => nuovo, pubblicato: () => vecchio, prima: () => vecchio };
  const coda = testoDaMisurare(CODA, leggi);
  assert.ok(coda, "la coda cambiata in fondo deve risultare cambiata: prima il taglio a 200.000 la nascondeva");
  assert.equal(coda.troncato, false);
  assert.equal(coda.contenuto.length, 300_000);
  // Lo stesso cambio in un file comune cade oltre il campo: il taglio lo rende invisibile.
  assert.equal(testoDaMisurare("MyCity-Vault/90-Memoria-AI/STATO.md", leggi), null);
  const altro = testoDaMisurare("MyCity-Vault/90-Memoria-AI/STATO.md", { ...leggi, pubblicato: () => "" });
  assert.equal(altro.troncato, true);
  assert.equal(altro.contenuto.length, 200_000);
});

test("oltre 500.000 anche la coda si dichiara tagliata", () => {
  const t = testoDaMisurare(CODA, { ora: () => "x".repeat(600_000), pubblicato: () => "", prima: () => "" });
  assert.equal(t.troncato, true);
  assert.equal(t.contenuto.length, 500_000);
});

test("il punto cieco conta la coda solo oltre i suoi 500.000", () => {
  assert.equal(puntoCieco([{ nome: "AZIONI-IN-ATTESA.md", caratteri: 300_000 }]).fuoriCampo, 0);
  assert.equal(puntoCieco([{ nome: "AZIONI-IN-ATTESA.md", caratteri: 600_000 }]).fuoriCampo, 100_000);
  assert.equal(puntoCieco([{ nome: "STATO.md", caratteri: 300_000 }]).fuoriCampo, 100_000);
  // Un campo passato da fuori vale per tutti, coda compresa: chi lo passa sa cosa chiede.
  assert.equal(puntoCieco([{ nome: "AZIONI-IN-ATTESA.md", caratteri: 300_000 }], { campo: 200_000 }).fuoriCampo, 100_000);
});
