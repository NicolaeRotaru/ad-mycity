#!/usr/bin/env node
// Il guardiano dei puntatori di prova: l'ancoraggio che poggia sul commento in testa al file NON conta
// come copertura. In questa casa l'intestazione col nome del difetto non si sposta mai, quindi la
// variante da provare è quella SCOMODA: il caso emigra in un altro file, l'intestazione resta. Lì il
// freno non può vedere l'estrazione — e allora deve dirlo: il puntatore va fra le CIECHE, mai fra le
// viste, e il verde se lo dichiara addosso. Funzioni vere del guardiano, file finti iniettati: nessun
// file del repo e nessun registro vero.

import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const P = await import(join(QUI, "..", "puntatori-scollegati.mjs"));

const INTESTAZIONE_RIMASTA = [
  "#!/usr/bin/env node",
  "// ZZ-9001 — il caso che dimostrava questo difetto è emigrato in un altro file.",
  "// L'intestazione è rimasta al suo posto, come vuole la regola di casa.",
  'import { test } from "node:test";',
  'test("un caso di un altro difetto", () => {});',
  "",
].join("\n");

const NOME_SOLO_NEL_CASO = ['import { test } from "node:test";', 'test("ZZ-9002 il caso vero", () => {});', ""].join("\n");

const NOME_IN_TESTA_E_NEL_CASO = [
  "// ZZ-9003 — intestazione",
  'import { test } from "node:test";',
  'test("ZZ-9003 il caso vero", () => {});',
  "",
].join("\n");

const FILE = {
  "cervello/test/a.test.mjs": INTESTAZIONE_RIMASTA,
  "cervello/test/b.test.mjs": NOME_SOLO_NEL_CASO,
  "cervello/test/c.test.mjs": NOME_IN_TESTA_E_NEL_CASO,
};
const leggi = (f) => (f in FILE ? FILE[f] : null);
const esiste = (f) => f in FILE;
const scheda = (id, file) => ({ id, stato: "chiuso", verifica: { tipo: "comando", comando: `node --test ${file}` } });

test("il caso emigrato con l'intestazione rimasta è CIECO, non coperto", () => {
  const r = P.scollegati([scheda("ZZ-9001", "cervello/test/a.test.mjs")], leggi, esiste);
  assert.equal(r.controllati, 1);
  assert.equal(r.scollegati.length, 0, "il nome è ancora nel file: da qui il freno non può accusarlo");
  assert.equal(r.viste, 0, "un nome che sta solo nell'intestazione non è un'estrazione che vedo");
  assert.equal(r.cieche, 1, "è il posto esatto in cui resto verde mentre la prova non guarda più niente");
});

test("il nome in testa vince anche quando c'è pure sul caso: l'intestazione resta, quindi resta cieco", () => {
  assert.equal(P.doveAncora(NOME_IN_TESTA_E_NEL_CASO, "ZZ-9003"), "intestazione");
  const r = P.scollegati([scheda("ZZ-9003", "cervello/test/c.test.mjs")], leggi, esiste);
  assert.equal(r.viste, 0);
  assert.equal(r.cieche, 1);
});

test("solo il nome sulle righe dei casi conta come visto", () => {
  const r = P.scollegati([scheda("ZZ-9002", "cervello/test/b.test.mjs")], leggi, esiste);
  assert.equal(r.viste, 1);
  assert.equal(r.cieche, 0);
});

test("il verde con l'intestazione rimasta si dichiara addosso la cecità, col numero", () => {
  const schede = [scheda("ZZ-9001", "cervello/test/a.test.mjs"), scheda("ZZ-9002", "cervello/test/b.test.mjs")];
  const r = P.scollegati(schede, leggi, esiste);
  const v = P.verdettoPuntatori({
    quanti: r.scollegati.length,
    tetto: 0,
    ciechi: 0,
    ciechiSorvegliati: 0,
    tettoCiechi: 0,
    controllati: r.controllati,
    popolazione: r.popolazione,
    popolazioneDichiarata: r.popolazione,
    cieche: r.cieche,
    grigie: r.grigie,
    viste: r.viste,
  });
  assert.equal(v.esito, "ok");
  assert.match(v.motivo, /la vedo su 1 di 2/, "il verde dice su quante l'estrazione la vede davvero");
  assert.match(v.motivo, /su 1 il nome resta nell'intestazione/, "e su quante resta verde comunque");
  const c = P.copertura(r);
  assert.match(c, /1 VISTE \(50%/);
  assert.match(c, /1 CIECHE \(50%/, "la riga della copertura non chiama copertura l'intestazione");
});

test("il caso emigrato SENZA intestazione col nome invece si accusa", () => {
  const senzaNome = { "cervello/test/d.test.mjs": 'import { test } from "node:test";\ntest("un altro caso", () => {});\n' };
  const r = P.scollegati([scheda("ZZ-9004", "cervello/test/d.test.mjs")], (f) => senzaNome[f] ?? null, (f) => f in senzaNome);
  assert.equal(r.scollegati.length, 1);
  const v = P.verdettoPuntatori({ quanti: 1, tetto: 0, controllati: 1, popolazione: 1, popolazioneDichiarata: 1 });
  assert.equal(v.esito, "violazione");
});
