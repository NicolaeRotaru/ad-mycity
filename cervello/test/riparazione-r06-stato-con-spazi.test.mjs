// R06 · una scheda con lo stato scritto con gli spazi deve contare uguale per il cervello e per il Pannello.
// Prima eChiuso del Pannello confrontava lo stato così com'era, eChiusa del cervello toglieva gli spazi:
// su " chiuso " i due totali dei chiusi divergevano di uno.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const pannello = await import(join(REPO, "pannello/src/lib/cantiere-snello.ts"));
const { contaDifetti, eChiusa } = await import(join(REPO, "cervello/stati-cantiere.mjs"));

test("uno stato scritto con gli spazi è chiuso anche per il Pannello", () => {
  const conSpazi = { stato: " chiuso " };
  assert.equal(eChiusa(conSpazi), true);
  assert.equal(pannello.eChiuso(conSpazi), true);
});

test("con gli spazi attorno allo stato i due conti dei chiusi e dei da fare coincidono", () => {
  const lista = [{ stato: " chiuso " }, { stato: " aperto " }, { stato: "chiuso" }, { stato: "in-corso " }];
  const suo = pannello.contaDifetti(lista);
  const mio = contaDifetti(lista);
  assert.equal(suo.chiusi, 2);
  assert.equal(suo.chiusi, mio.chiusi);
  assert.equal(suo.da_fare, mio.da_fare);
});
