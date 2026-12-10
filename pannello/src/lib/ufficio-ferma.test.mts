/**
 * Fermare un messaggio già mandato dall'ufficio (Nicola, 10/12/2026: «aggiungi la funzione che si può fermare un
 * messaggio già inviato»).
 *
 * Il difetto: un messaggio della chat, una volta partito verso n8n, passava «in corso» in pochi secondi, e da lì non
 * c'era più modo di fermarlo: il tasto «Annulla» c'era solo per «in coda», e nella chat non c'era niente. La risposta
 * arrivava comunque, fino a mezz'ora dopo.
 *
 * Questa prova gira il giro vero contro un database finto che applica i filtri del compare-and-set come Postgres,
 * con le stesse funzioni che chiamano le due rotte (fermaMessaggio e rispostaEsito, collaudo del 10/12):
 * un messaggio in corso si ferma, la risposta che n8n rimanda dopo NON lo riapre, e a n8n si risponde 200 così il
 * flusso non ritenta. Prova anche che i messaggi già finiti non si «fermano» e che la conversazione lo dice all'AD.
 *
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-ferma.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { esitoSuRigaChiusa, fermaMessaggio, FERMA_INCERTO, idDaFermare, notaFermato, oraPiacenzaBreve, rispostaEsito, siPuoFermare, STATI_FERMABILI, testoDelMessaggio } from "./ufficio/ferma.ts";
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
const CHAT = "11111111-2222-4333-8444-555555555555";
const SQUADRA = { stanze: [{ titolo: "Engineering", membri: [{ nome: "security" }] }] };
const TESTO = "muovi per gli uffici\n\n- solo per farmi vedere\n- che lo sai fare";
// La richiesta vera, costruita come la costruisce la rotta che manda il compito.
const pronto = preparaCompito({ senior: "security", testo: TESTO, chat: CHAT }, SQUADRA as never, new Date("2026-12-09T23:47:00Z"));
if (!pronto.ok) throw new Error("prova storta: il compito non si prepara");
const RICHIESTA = pronto.richiesta;
const rigaUfficio = (stato: string, risultato = ""): Riga => ({
  id: ID,
  created_at: "2026-12-09T23:47:00Z",
  updated_at: "2026-12-09T23:47:00Z",
  stato,
  richiesta: RICHIESTA,
  risultato,
  esperto: "security",
});
/** Le mani della rotta ferma: quelle vere di store.ts, sopra il database finto. */
const mani = (adesso = "2026-12-09T23:48:00Z") => ({ cambia: store.cambiaCompitoUfficioSeStato, leggi: store.getLavoroById, adesso: () => new Date(adesso) });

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

  // 1. Nicola preme «Ferma»: lo stesso lavoro della rotta /api/ufficio/compito/ferma.
  const fermata = await fermaMessaggio({ id: ID }, mani());
  assert.equal(fermata.status, 200, JSON.stringify(fermata.corpo));
  assert.equal(riga.stato, "annullato");
  assert.match(riga.risultato, /^Fermato da Nicola il 10\/12 alle 00:48/);
  assert.equal(fermata.corpo.testo, TESTO, "torna il testo intero, a capo compresi, per rimetterlo nella casella");

  // 2. n8n rimanda la risposta dell'AD: lo stesso lavoro della porta dell'esito.
  const scritta = await store.cambiaCompitoUfficioSeStato(ID, ["in_attesa", "in_corso"], { stato: "fatto", risultato: "Ecco il giro per gli uffici…" });
  const risposta = await rispostaEsito(scritta, "fatto", () => store.getLavoroById(ID));
  assert.equal(riga.stato, "annullato", "la risposta tardiva non deve cambiare la riga");
  assert.doesNotMatch(riga.risultato, /giro per gli uffici/);
  // 3. A n8n si risponde 200 «ignorato»: così il flusso 28 non ritenta e non suona l'allarme di flusso rotto.
  assert.equal(risposta.status, 200);
  assert.equal(risposta.corpo.ignorato, true);

  // 4. Un secondo «Ferma» (da un'altra scheda) non fa danni: la rotta dice «era già fermo» e non riscrive la nota.
  const ancora = await fermaMessaggio({ id: ID }, mani("2026-12-09T23:59:00Z"));
  assert.equal(ancora.status, 200);
  assert.equal(ancora.corpo.gia, true);
  assert.match(riga.risultato, /alle 00:48/, "il secondo tocco non riscrive la nota");
});

test("la porta dell'esito, senza stop, salva la risposta come prima", async () => {
  const riga = databaseConUnaRiga(rigaUfficio("in_corso"));
  const scritta = await store.cambiaCompitoUfficioSeStato(ID, ["in_attesa", "in_corso"], { stato: "fatto", risultato: "Ecco la risposta." });
  const risposta = await rispostaEsito(scritta, "fatto", () => store.getLavoroById(ID));
  assert.deepEqual(risposta, { status: 200, corpo: { ok: true, stato: "fatto" } });
  assert.equal(riga.stato, "fatto");
  assert.equal((await rispostaEsito("non_collegata", "fatto", async () => null)).status, 503);
});

test("se la memoria non risponde, la rotta non dice «non è fermato»: dice che non lo sa", async () => {
  const esito = await fermaMessaggio({ id: ID }, { cambia: async () => "non_collegata" as const, leggi: async () => null, adesso: () => new Date() });
  assert.equal(esito.status, 503);
  assert.equal(esito.corpo.error, FERMA_INCERTO);
  assert.equal((await fermaMessaggio({ id: "*" }, mani())).status, 400);
});

test("un messaggio che ha già risposto non si ferma, e la rotta dice perché", async () => {
  const riga = databaseConUnaRiga(rigaUfficio("fatto", "Fatto: ecco la risposta."));
  const r = await fermaMessaggio({ id: ID }, mani());
  assert.equal(riga.stato, "fatto");
  assert.equal(r.status, 409);
  assert.match(String(r.corpo.error), /risposta è arrivata/);
  databaseConUnaRiga(rigaUfficio("errore", "Non è partito."));
  assert.equal((await fermaMessaggio({ id: ID }, mani())).status, 409);
});

test("si fermano solo i messaggi dell'ufficio: un altro lavoro della coda resta com'è", async () => {
  const riga = databaseConUnaRiga({ ...rigaUfficio("in_corso"), richiesta: "Giro del mattino\nIl compito:\nx" });
  const esito = await fermaMessaggio({ id: ID }, mani());
  assert.equal(riga.stato, "in_corso");
  assert.equal(esito.status, 404);
  const altro = await fermaMessaggio({ id: "00000000-0000-4000-8000-000000000000" }, mani());
  assert.equal(altro.status, 404);
});

test("la porta dell'esito scarta in silenzio SOLO le risposte ai messaggi fermati", () => {
  assert.equal(esitoSuRigaChiusa({ stato: "annullato", richiesta: "[ufficio] x" }).status, 200);
  assert.equal(esitoSuRigaChiusa({ stato: "fatto", richiesta: "[ufficio] x" }).status, 409);
  assert.equal(esitoSuRigaChiusa({ stato: "annullato", richiesta: "Giro del mattino" }).status, 409);
  assert.equal(esitoSuRigaChiusa(null).status, 409);
});

test("nella chat, il messaggio fermato si dice all'AD: non resta «ancora senza risposta»", () => {
  const testo = contestoChat([rigaUfficio("annullato", notaFermato(new Date("2026-12-09T23:48:00Z")))], CHAT);
  assert.match(testo, /fermato da Nicola prima della risposta/);
  assert.doesNotMatch(testo, /ancora senza risposta/);
});

test("il testo che torna nella casella è quello intero del messaggio", () => {
  assert.equal(testoDelMessaggio(RICHIESTA), TESTO);
  assert.equal(testoDelMessaggio("senza la riga del compito"), "");
  assert.equal(testoDelMessaggio(null), "");
});
