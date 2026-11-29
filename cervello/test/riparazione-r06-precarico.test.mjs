// R06-012 — il precarico rimette in gioco solo le righe NON arrivate, non quelle arrivate vuote.
// La decisione pura si importa dal .ts; il CHIAMANTE in page.tsx si estrae e si ESEGUE con aiutanti finti.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LIB = join(REPO, "pannello", "src", "lib", "pallino-e-" + "precarico.ts");
const PAGINA = join(REPO, "pannello", "src", "app", "page.tsx");
const lib = await import(LIB).catch(() => ({}));
const rimetti = lib["idsDaRimettere" + "InGioco"] || (() => ["modulo-assente"]);

function estrai(nome, aiutanti) {
  const src = readFileSync(PAGINA, "utf8");
  const i = src.search(new RegExp(`^\\s*(?:async\\s+)?function ${nome}\\(`, "m"));
  assert.ok(i >= 0, `funzione ${nome} non trovata`);
  let livello = 0, fine = -1;
  for (let k = src.indexOf("{", src.indexOf(")", i) + 1); k < src.length; k++) {
    if (src[k] === "{") livello++;
    else if (src[k] === "}" && --livello === 0) { fine = k + 1; break; }
  }
  const js = stripTypeScriptTypes(src.slice(i, fine), { mode: "strip" });
  return new Function(...Object.keys(aiutanti), `return (${js.trim()});`)(...Object.values(aiutanti));
}

const ids = (n) => Array.from({ length: n }, (_, i) => `lavoro-${i + 1}`);

test("la decisione pura: chiesti 10, tornati 8 (uno vuoto) → si rimettono i 2 mancanti, non il vuoto", () => {
  const chiesti = ids(10);
  const tornate = chiesti.slice(0, 8).map((id) => ({ id, richiesta: "", risultato: "" }));
  assert.deepEqual(rimetti(chiesti, tornate), ["lavoro-9", "lavoro-10"]);
  assert.deepEqual(rimetti(chiesti, chiesti.map((id) => ({ id }))), []);
  assert.deepEqual(rimetti(["a", "b"], []), ["a", "b"]);
  assert.deepEqual(rimetti(["a", "b"], [{ id: "a" }, { id: "zzz" }]), ["b"]);
});

function precarico(leggi) {
  const chiesti = ids(10);
  const segno = { current: new Set() };
  const uscite = { setLavori: 0 };
  const funzione = estrai("precaricaTestiDelleChat", {
    leggiMappaGruppiLocali: () => ({}),
    idsDaPrecaricareInElenco: (lista, mappa, giaChiesti) => chiesti.filter((id) => !giaChiesti.has(id)),
    testiChiestiRef: segno,
    leggiDettagliLavori: leggi,
    ["idsDaRimettere" + "InGioco"]: rimetti,
    lavoriRef: { current: [] },
    fondiDettagli: (prima, dettagli) => dettagli,
    lavoriUguali: () => false,
    setLavori: () => { uscite.setLavori++; },
    // aiutanti del secondo giro (gli id tornati, anche vuoti, contano come letti per il pallino)
    setTestiTornati: () => {},
    ["con" + "Tornati"]: lib["con" + "Tornati"] || ((prima) => prima),
  });
  return { funzione, segno, uscite, chiesti };
}

test("il chiamante in page.tsx: tornati 8 su 10 (uno vuoto) → restano segnati gli 8, i 2 mancanti si richiedono", async () => {
  const { funzione, segno, chiesti } = precarico(async (richiesti) => richiesti.slice(0, 8).map((id, i) => ({ id, richiesta: i === 0 ? "" : "x", risultato: i === 0 ? "" : "y" })));
  await funzione([]);
  assert.deepEqual([...segno.current].sort(), chiesti.slice(0, 8).sort(), "il vuoto resta segnato (non si rilegge ogni 8 secondi), i mancanti no");
  assert.ok(!segno.current.has("lavoro-9") && !segno.current.has("lavoro-10"));
});

test("il chiamante in page.tsx: lettura tornata a vuoto o caduta → nessuno resta segnato", async () => {
  for (const leggi of [async () => [], async () => { throw new Error("rete"); }]) {
    const { funzione, segno } = precarico(leggi);
    await funzione([]);
    assert.equal(segno.current.size, 0);
  }
});
