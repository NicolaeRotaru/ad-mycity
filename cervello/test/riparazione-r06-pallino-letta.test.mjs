// R06-011 (secondo giro) — un lavoro chiuso con la risposta vuota, già riletto dal precarico, conta
// come letto: il pallino «Sto ancora leggendo i testi» si spegne invece di restare acceso per sempre.
// Si eseguono i due pezzi veri di page.tsx (il precarico e il pallino), estratti e fatti girare con
// la decisione vera di recupero-thread.ts; solo la rete e React sono finti.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LIB = join(REPO, "pannello", "src", "lib", "pallino-e-" + "precarico.ts");
const RECUPERO = join(REPO, "pannello", "src", "lib", "recupero-thread.ts");
const PAGINA = join(REPO, "pannello", "src", "app", "page.tsx");
const lib = await import(LIB);
const { idsDaRileggerePerThread } = await import(RECUPERO);
// I nomi nuovi si compongono e hanno un ripiego che lascia il comportamento di prima: senza la
// correzione la prova cade su un'asserzione, non su un nome che manca.
const incompletoDopo = lib["incompletoDopo" + "Lettura"] || ((incompleto) => incompleto);
const aggiungiTornati = lib["con" + "Tornati"] || ((prima) => prima);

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

// Il pallino vero di page.tsx; il thread si ricostruisce con la stessa regola di threadIncompleto
// (testi-elenco.ts): incompleto finché c'è almeno una riga da rileggere.
const pallino = estrai("haRispostaNonLetta", {
  fpUltimaRisposta: () => "",
  tsUltimoAssistantFinale: () => "",
  threadConvDiLista: (c, gruppo) => ({ messaggi: [], incompleto: idsDaRileggerePerThread(gruppo?.lavori ?? []).length > 0 }),
  esitoPallino: lib.esitoPallino,
  idsDaRileggerePerThread,
  ["incompletoDopo" + "Lettura"]: incompletoDopo,
});

// Il precarico vero di page.tsx, con lo stato React dei «tornati» finto ma funzionante.
function precarico(lavori, leggi) {
  const stato = { tornati: new Set() };
  const funzione = estrai("precaricaTestiDelleChat", {
    leggiMappaGruppiLocali: () => ({}),
    idsDaPrecaricareInElenco: (lista, mappa, giaChiesti) => idsDaRileggerePerThread(lavori).filter((id) => !giaChiesti.has(id)),
    testiChiestiRef: { current: new Set() },
    leggiDettagliLavori: leggi,
    idsDaRimettereInGioco: lib.idsDaRimettereInGioco,
    lavoriRef: { current: lavori },
    fondiDettagli: (prima) => prima,
    lavoriUguali: () => true,
    setLavori: () => {},
    setTestiTornati: (f) => { stato.tornati = typeof f === "function" ? f(stato.tornati) : f; },
    ["con" + "Tornati"]: aggiungiTornati,
  });
  return { funzione, stato };
}

const c = { id: "c1" };
const lette = { c1: "2026-11-29T10:00:00Z" };
const chiuso = (id) => ({ id, tipo: "chat", stato: "fatto", richiesta: "Ciao", risultato: "" });

test("un lavoro chiuso con risposta vuota, riletto e tornato vuoto, spegne il «non lo so»", async () => {
  const lavori = [chiuso("L1")];
  const gruppo = { lavori };
  const { funzione, stato } = precarico(lavori, async (ids) => ids.map((id) => ({ id, stato: "fatto", richiesta: "Ciao", risultato: "" })));
  assert.equal(pallino(c, lette, {}, null, false, gruppo, stato.tornati), "non-so", "prima della lettura non lo so");
  await funzione(lavori);
  assert.equal(pallino(c, lette, {}, null, false, gruppo, stato.tornati), "letta", "tornato vuoto: è letto, il pallino si spegne");
});

test("finché una riga non è tornata il pallino resta «non lo so»", async () => {
  const lavori = [chiuso("L1"), chiuso("L2")];
  const gruppo = { lavori };
  const { funzione, stato } = precarico(lavori, async (ids) => ids.filter((id) => id === "L1").map((id) => ({ id, stato: "fatto", risultato: "" })));
  await funzione(lavori);
  assert.equal(pallino(c, lette, {}, null, false, gruppo, stato.tornati), "non-so", "L2 non è tornato: non lo so ancora");
});

test("una lettura caduta non conta come letta", async () => {
  const lavori = [chiuso("L1")];
  const { funzione, stato } = precarico(lavori, async () => { throw new Error("rete"); });
  await funzione(lavori);
  assert.equal(pallino(c, lette, {}, null, false, { lavori }, stato.tornati), "non-so");
});

test("una riga tornata vuota mentre il lavoro era ancora aperto non conta come letta", async () => {
  // Letta «in attesa», poi chiusa fra due poll: la risposta può esserci nel database. Non è un vuoto vero.
  const lavori = [{ id: "L1", tipo: "chat", stato: "in_attesa", richiesta: "", risultato: "" }];
  const { funzione, stato } = precarico(lavori, async (ids) => ids.map((id) => ({ id, stato: "in_attesa", richiesta: "Ciao", risultato: "" })));
  await funzione(lavori);
  const chiusoDopo = { lavori: [{ id: "L1", tipo: "chat", stato: "fatto", richiesta: "Ciao", risultato: "" }] };
  assert.equal(pallino(c, lette, {}, null, false, chiusoDopo, stato.tornati), "non-so", "tornata aperta: non so ancora se c'è una risposta");
});
