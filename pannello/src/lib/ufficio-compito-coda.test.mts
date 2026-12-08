/**
 * Il compito dato dall'ufficio arriva nella coda col NOME del senior (collaudo del 7/12/2026).
 *
 * Il difetto: `creaLavoroEsito` metteva `esperto` nel payload, ma `bodyJsonLavoro` ricostruisce il corpo
 * campo per campo e lo perdeva. Il compito per tech partiva senza nome, e sulla mappa si accendeva l'AD.
 * La prova di `preparaCompito` non lo vedeva, perché guardava l'uscita della funzione e non quello che
 * parte verso il database. Questa guarda proprio il corpo della richiesta HTTP, con un database finto.
 *
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-compito-coda.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { preparaCompito } from "./ufficio/compito.ts";

// store.ts legge l'indirizzo della memoria quando si carica: le chiavi finte vanno messe PRIMA di importarlo.
process.env.SUPABASE_URL = "http://memoria.finta";
process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
const store = await import("./store.ts");

const SQUADRA = { stanze: [{ titolo: "Engineering", membri: [{ nome: "tech" }] }] };

type Chiamata = { url: string; metodo: string; corpo: Record<string, unknown> | null };
function databaseFinto(risposta: (c: Chiamata) => Response): Chiamata[] {
  const chiamate: Chiamata[] = [];
  globalThis.fetch = (async (url: string | URL | Request, opts?: RequestInit) => {
    const c = { url: String(url), metodo: opts?.method ?? "GET", corpo: opts?.body ? JSON.parse(String(opts.body)) : null };
    chiamate.push(c);
    return risposta(c);
  }) as typeof fetch;
  return chiamate;
}
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "Content-Type": "application/json" } });
const RIGA = { id: "l1", created_at: "2026-12-07T22:31:00Z", updated_at: "2026-12-07T22:31:00Z", stato: "in_attesa", tipo: "analisi" };

test("il compito per un senior parte verso il database col suo nome in `esperto`", async () => {
  const chiamate = databaseFinto(() => json([{ ...RIGA, esperto: "tech" }], 201));
  const pronto = preparaCompito({ senior: "tech", testo: "Trova la causa del bug del carrello" }, SQUADRA, new Date("2026-12-07T22:31:00Z"));
  assert.ok(pronto.ok);
  if (!pronto.ok) return;
  const esito = await store.creaLavoroEsito(pronto.richiesta, "analisi", undefined, undefined, pronto.esperto || undefined);
  assert.ok(esito.ok);
  const scritture = chiamate.filter((c) => c.metodo === "POST" && c.url.endsWith("/rest/v1/lavori"));
  assert.equal(scritture.length, 1);
  assert.equal(scritture[0].corpo?.esperto, "tech", "il nome del senior non arriva al database: sulla mappa si muoverebbe l'AD");
  assert.match(String(scritture[0].corpo?.richiesta), /^\[ufficio\] Compito di Nicola per «tech»/);
  assert.equal(scritture[0].corpo?.stato, "in_attesa");
});

test("un compito per l'AD o per una stanza parte senza `esperto`: lo prende l'AD", async () => {
  const chiamate = databaseFinto(() => json([RIGA], 201));
  const pronto = preparaCompito({ senior: "AD", testo: "Scegli tu a chi darlo" }, SQUADRA, new Date());
  assert.ok(pronto.ok);
  if (!pronto.ok) return;
  await store.creaLavoroEsito(pronto.richiesta, "analisi", undefined, undefined, pronto.esperto || undefined);
  assert.equal(chiamate[0].corpo && "esperto" in chiamate[0].corpo, false);
});

test("leggere un'impostazione distingue «non c'è» da «non ho letto»", async () => {
  databaseFinto(() => json([{ valore: "2026-10-07T03:12:00Z" }]));
  assert.deepEqual(await store.leggiImpostazione("worker:ultimo:all"), { letto: true, valore: "2026-10-07T03:12:00Z" });
  databaseFinto(() => json([]));
  assert.deepEqual(await store.leggiImpostazione("worker:ultimo:all"), { letto: true, valore: null });
  databaseFinto(() => json({ message: "permesso negato" }, 401));
  assert.deepEqual(await store.leggiImpostazione("worker:ultimo:all"), { letto: false, valore: null });
});
