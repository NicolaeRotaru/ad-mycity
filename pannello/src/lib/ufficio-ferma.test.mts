/**
 * Fermare un messaggio già mandato dall'ufficio (Nicola, 10/12/2026: «aggiungi la funzione che si può fermare un
 * messaggio già inviato»).
 *
 * Il difetto: un messaggio della chat, una volta partito verso n8n, passava «in corso» in pochi secondi, e da lì non
 * c'era più modo di fermarlo: il tasto «Annulla» c'era solo per «in coda», e nella chat non c'era niente. La risposta
 * arrivava comunque, fino a mezz'ora dopo.
 *
 * Questa prova gira il giro vero contro un database finto che applica i filtri del compare-and-set come Postgres:
 * un messaggio in corso si ferma, la risposta che n8n rimanda dopo NON lo riapre, e a n8n si risponde 200 così il
 * flusso non ritenta. Prova anche che i messaggi già finiti non si «fermano» e che la conversazione lo dice all'AD.
 *
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-ferma.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { esitoSuRigaChiusa, idDaFermare, notaFermato, oraPiacenzaBreve, rispostaFermaMancata, siPuoFermare, STATI_FERMABILI } from "./ufficio/ferma.ts";
import { contestoChat } from "./ufficio/chat.ts";
import { preparaCompito } from "./ufficio/compito.ts";

// store.ts legge l'indirizzo della memoria quando si carica: le chiavi finte vanno messe PRIMA di importarlo.
process.env.SUPABASE_URL = "http://memoria.finta";
process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
const store = await import("./store.ts");

const ID = "3f2b8c1e-0a4d-4e5f-9a7b-1c2d3e4f5a6b";
type Riga = { id: string; created_at: string; updated_at: string; stato: string; richiesta: string; risultato: string; esperto: string };

/** Un database finto con UNA riga, che applica davvero `id=eq.`, `stato=in.(…)` e `richiesta=like.[ufficio]*` sul PATCH. */
function databaseConUnaRiga(riga: Riga) {
  globalThis.fetch = (async (url: string | URL | Request, opts?: RequestInit) => {
    const u = new URL(String(url));
    const metodo = opts?.method ?? "GET";
    const id = u.searchParams.get("id")?.replace(/^eq\./, "");
    const combacia = id === riga.id;
    if (metodo === "GET") return json(combacia ? [riga] : []);
    const stati = (u.searchParams.get("stato") ?? "").replace(/^in\.\(|\)$/g, "").split(",");
    const like = u.searchParams.get("richiesta");
    const passaLike = !like || (like === "like.[ufficio]*" && riga.richiesta.startsWith("[ufficio]"));
    if (!combacia || !stati.includes(riga.stato) || !passaLike) return json([]);
    Object.assign(riga, JSON.parse(String(opts?.body)));
    return json([riga]);
  }) as typeof fetch;
  return riga;
}
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "Content-Type": "application/json" } });
const rigaUfficio = (stato: string, risultato = ""): Riga => ({
  id: ID,
  created_at: "2026-12-09T23:47:00Z",
  updated_at: "2026-12-09T23:47:00Z",
  stato,
  richiesta: "[ufficio] Compito dato da Nicola dall'ufficio del Pannello a security.\nChat: c1\nIl compito:\nmuovi per gli uffici solo per farmi vedere che lo sai fare",
  risultato,
  esperto: "security",
});

test("si fermano solo i messaggi in coda o in corso", () => {
  assert.deepEqual([...STATI_FERMABILI], ["in_attesa", "in_corso"]);
  assert.equal(siPuoFermare("in_attesa"), true);
  assert.equal(siPuoFermare("in_corso"), true);
  for (const s of ["fatto", "errore", "annullato", "", null, undefined]) assert.equal(siPuoFermare(s), false, String(s));
});

test("l'id del messaggio deve essere un id della coda: niente filtri infilati nell'indirizzo", () => {
  assert.equal(idDaFermare({ id: ` ${ID} ` }), ID);
  for (const corpo of [null, [], {}, { id: 3 }, { id: "abc" }, { id: `${ID},altro` }, { id: "*" }]) assert.equal(idDaFermare(corpo), null, JSON.stringify(corpo));
});

test("la nota dice chi l'ha fermato e quando, con l'ora di Piacenza", () => {
  const quando = new Date("2026-12-09T23:47:00Z"); // 00:47 del 10/12 a Piacenza
  assert.equal(oraPiacenzaBreve(quando), "10/12 alle 00:47");
  assert.equal(notaFermato(quando), "Fermato da Nicola il 10/12 alle 00:47. Se la risposta arriva dopo, non compare qui.");
});

test("il giro vero: il messaggio in corso si ferma e la risposta che arriva dopo non lo riapre", async () => {
  const riga = databaseConUnaRiga(rigaUfficio("in_corso", "L'AD ci sta lavorando sul tuo piano Max, passando da n8n."));

  // 1. Nicola preme «Ferma»: lo stesso compare-and-set della rotta /api/ufficio/compito/ferma.
  const fermata = await store.cambiaCompitoUfficioSeStato(ID, [...STATI_FERMABILI], { stato: "annullato", risultato: notaFermato(new Date("2026-12-09T23:48:00Z")) });
  assert.ok(fermata && fermata !== "non_collegata", "il messaggio in corso deve fermarsi");
  assert.equal(riga.stato, "annullato");
  assert.match(riga.risultato, /^Fermato da Nicola il 10\/12 alle 00:48/);

  // 2. n8n rimanda la risposta dell'AD: lo stesso compare-and-set della rotta dell'esito non trova niente da cambiare.
  const tardiva = await store.cambiaCompitoUfficioSeStato(ID, ["in_attesa", "in_corso"], { stato: "fatto", risultato: "Ecco il giro per gli uffici…" });
  assert.equal(tardiva, null, "la risposta tardiva non deve cambiare la riga");
  assert.equal(riga.stato, "annullato");
  assert.doesNotMatch(riga.risultato, /giro per gli uffici/);

  // 3. A n8n si risponde 200 «ignorato»: così il flusso 28 non ritenta e non suona l'allarme di flusso rotto.
  const risposta = esitoSuRigaChiusa(await store.getLavoroById(ID));
  assert.equal(risposta.status, 200);
  assert.equal(risposta.corpo.ignorato, true);

  // 4. Un secondo «Ferma» (da un'altra scheda) non fa danni: la rotta dice «era già fermo».
  const ancora = await store.cambiaCompitoUfficioSeStato(ID, [...STATI_FERMABILI], { stato: "annullato", risultato: "altro" });
  assert.equal(ancora, null);
  const mancata = rispostaFermaMancata(await store.getLavoroById(ID));
  assert.equal(mancata.status, 200);
  assert.equal(mancata.corpo.gia, true);
  assert.match(riga.risultato, /^Fermato da Nicola/, "il secondo tocco non riscrive la nota");
});

test("un messaggio che ha già risposto non si ferma, e la rotta dice perché", async () => {
  const riga = databaseConUnaRiga(rigaUfficio("fatto", "Fatto: ecco la risposta."));
  const fermata = await store.cambiaCompitoUfficioSeStato(ID, [...STATI_FERMABILI], { stato: "annullato", risultato: "x" });
  assert.equal(fermata, null);
  assert.equal(riga.stato, "fatto");
  const r = rispostaFermaMancata(await store.getLavoroById(ID));
  assert.equal(r.status, 409);
  assert.match(String(r.corpo.error), /risposta è arrivata/);
  assert.equal(rispostaFermaMancata({ stato: "errore", richiesta: "[ufficio] x" }).status, 409);
});

test("si fermano solo i messaggi dell'ufficio: un altro lavoro della coda resta com'è", async () => {
  const riga = databaseConUnaRiga({ ...rigaUfficio("in_corso"), richiesta: "Giro del mattino" });
  const fermata = await store.cambiaCompitoUfficioSeStato(ID, [...STATI_FERMABILI], { stato: "annullato", risultato: "x" });
  assert.equal(fermata, null);
  assert.equal(riga.stato, "in_corso");
  assert.equal(rispostaFermaMancata(await store.getLavoroById(ID)).status, 404);
  assert.equal(rispostaFermaMancata(null).status, 404);
});

test("la porta dell'esito scarta in silenzio SOLO le risposte ai messaggi fermati", () => {
  assert.equal(esitoSuRigaChiusa({ stato: "annullato", richiesta: "[ufficio] x" }).status, 200);
  assert.equal(esitoSuRigaChiusa({ stato: "fatto", richiesta: "[ufficio] x" }).status, 409);
  assert.equal(esitoSuRigaChiusa({ stato: "annullato", richiesta: "Giro del mattino" }).status, 409);
  assert.equal(esitoSuRigaChiusa(null).status, 409);
});

test("nella chat, il messaggio fermato si dice all'AD: non resta «ancora senza risposta»", () => {
  const CHAT = "11111111-2222-4333-8444-555555555555";
  const SQUADRA = { stanze: [{ titolo: "Engineering", membri: [{ nome: "security" }] }] };
  const p = preparaCompito({ senior: "security", testo: "muovi per gli uffici solo per farmi vedere che lo sai fare", chat: CHAT }, SQUADRA as never, new Date("2026-12-09T23:47:00Z"));
  assert.ok(p.ok, "prova storta");
  if (!p.ok) return;
  const r = { ...rigaUfficio("annullato", notaFermato(new Date("2026-12-09T23:48:00Z"))), richiesta: p.richiesta };
  const testo = contestoChat([r], CHAT);
  assert.match(testo, /fermato da Nicola prima della risposta/);
  assert.doesNotMatch(testo, /ancora senza risposta/);
});
