// R06-011 — il pallino della risposta non letta ha tre esiti: con le righe mute dice «non lo so», non «letta».
// Due livelli: la decisione pura (importata dal .ts, Node 22 toglie i tipi) e il CHIAMANTE in page.tsx
// (la sua funzione viene estratta e ESEGUITA con aiutanti finti: prova che passa davvero `incompleto`).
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
const pallino = lib["esito" + "Pallino"] || (() => "modulo-assente");

// Estrae una funzione di primo livello da page.tsx (bilanciando le graffe) e la rende eseguibile.
function estrai(nome, aiutanti) {
  const src = readFileSync(PAGINA, "utf8");
  const i = src.search(new RegExp(`^\\s*(?:async\\s+)?function ${nome}\\(`, "m"));
  assert.ok(i >= 0, `funzione ${nome} non trovata`);
  let livello = 0, j = src.indexOf("{", src.indexOf(")", i) + 1), fine = -1;
  // salta le graffe dei tipi nella firma: la prima « {» dopo la parentesi di chiusura dei parametri
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") livello++;
    else if (src[k] === "}" && --livello === 0) { fine = k + 1; break; }
  }
  const js = stripTypeScriptTypes(src.slice(i, fine), { mode: "strip" });
  return new Function(...Object.keys(aiutanti), `return (${js.trim()});`)(...Object.values(aiutanti));
}

const base = { chatAperta: false, fp: "", fpLetta: undefined, lettaAt: "2026-11-29T10:00:00Z", tsUltimaRisposta: "", incompleto: false };

test("righe mute (nessuna risposta visibile, thread incompleto) → «non lo so», non «letta»", () => {
  assert.equal(pallino({ ...base, incompleto: true }), "non-so");
});

test("senza risposta e con il thread completo → letta; risposta nuova → non letta; già letta → letta", () => {
  assert.equal(pallino({ ...base }), "letta");
  const nuova = { ...base, fp: "5:Ciao!", tsUltimaRisposta: "2026-11-29T11:00:00Z" };
  assert.equal(pallino(nuova), "non-letta");
  assert.equal(pallino({ ...nuova, fpLetta: "5:Ciao!" }), "letta");
  assert.equal(pallino({ ...nuova, tsUltimaRisposta: "2026-11-29T09:00:00Z" }), "letta");
});

test("chat aperta a schermo, o mai letta → letta, anche se incompleta", () => {
  assert.equal(pallino({ ...base, incompleto: true, chatAperta: true }), "letta");
  assert.equal(pallino({ ...base, incompleto: true, lettaAt: undefined }), "letta");
});

test("il chiamante in page.tsx: con le righe mute e il thread incompleto il pallino torna «non lo so»", () => {
  const haRisposta = estrai("haRispostaNonLetta", {
    fpUltimaRisposta: () => "",
    tsUltimoAssistantFinale: () => "",
    threadConvDiLista: () => ({ messaggi: [], incompleto: true }),
    esitoPallino: pallino,
    // aiutanti del secondo giro (la riga già riletta conta come letta): qui nessuna riga è tornata
    idsDaRileggerePerThread: () => [],
    ["incompletoDopo" + "Lettura"]: lib["incompletoDopo" + "Lettura"] || ((x) => x),
  });
  const c = { id: "c1" };
  const lette = { c1: "2026-11-29T10:00:00Z" };
  assert.equal(haRisposta(c, lette, {}, null, false, undefined), "non-so");
  assert.equal(haRisposta(c, lette, {}, "c1", true, undefined), "letta", "chat aperta a schermo");
});

test("il chiamante in page.tsx: risposta nuova dopo l'ultima lettura → «non letta»", () => {
  const haRisposta = estrai("haRispostaNonLetta", {
    fpUltimaRisposta: () => "5:Ciao!",
    tsUltimoAssistantFinale: () => "2026-11-29T11:00:00Z",
    threadConvDiLista: () => ({ messaggi: [], incompleto: false }),
    esitoPallino: pallino,
    // aiutanti del secondo giro (la riga già riletta conta come letta): qui nessuna riga è tornata
    idsDaRileggerePerThread: () => [],
    ["incompletoDopo" + "Lettura"]: lib["incompletoDopo" + "Lettura"] || ((x) => x),
  });
  assert.equal(haRisposta({ id: "c1" }, { c1: "2026-11-29T10:00:00Z" }, {}, null, false, undefined), "non-letta");
});
