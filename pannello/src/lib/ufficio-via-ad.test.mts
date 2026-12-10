/**
 * La strada dei compiti dell'ufficio verso l'AD sul piano Max (n8n), 8/12/2026.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-via-ad.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { corpoPerN8n, leggiEsito, leggiRispostaInvio, scegliVia, URL_DI_SERIE, PERCORSO_ESITO } from "./ufficio/via-ad.ts";
import { decidiAccesso, difesaEsitoCompito } from "./serratura.ts";

const SEGRETO = "a".repeat(40);
const ID = "3f2b8c1e-0a4d-4e5f-9a7b-1c2d3e4f5a6b";

test("senza segreto, o con uno corto, il compito resta nella coda: niente parte a metà", () => {
  assert.equal(scegliVia({}).via, "coda");
  assert.equal(scegliVia({ segreto: "corto" }).via, "coda");
  assert.equal(scegliVia({ segreto: SEGRETO, url: "http://n8n.esempio/x" }).via, "coda");
  const v = scegliVia({ segreto: SEGRETO });
  assert.equal(v.via, "ad");
  assert.equal(v.via === "ad" && v.url, URL_DI_SERIE);
});

test("solo un 2xx con ok:true vale «preso»; un 4xx è certo, una risposta muta no", () => {
  assert.deepEqual(leggiRispostaInvio(202, { ok: true }), { preso: true, allegati: null });
  assert.deepEqual(leggiRispostaInvio(202, { ok: true, allegati: 2 }), { preso: true, allegati: 2 });
  assert.deepEqual(leggiRispostaInvio(202, { ok: true, allegati: "2" }), { preso: true, allegati: null });
  const r404 = leggiRispostaInvio(404, null);
  assert.equal(r404.preso === false && r404.certo, true);
  const muto = leggiRispostaInvio(200, { stato: "boh" });
  assert.equal(muto.preso === false && muto.certo, false);
});

test("il ritorno è la rotta dell'esito sul Pannello che ha ricevuto il compito", () => {
  const c = corpoPerN8n({ id: ID, chi: "tech", esperto: "tech", squadra: false, richiesta: "x", origine: "https://pannello.test" });
  assert.equal(c.ritorno, `https://pannello.test${PERCORSO_ESITO}`);
  assert.equal(c.lavoro_id, ID);
});

test("l'esito: ok con testo = fatto; ok vuoto o ok:false = errore; id storto o ok mancante = rifiuto", () => {
  const f = leggiEsito({ lavoro_id: ID, ok: true, risultato: "Ecco il post.", avvisi: ["foto mancante"] });
  assert.equal(f.ok && f.stato, "fatto");
  assert.match(f.ok ? f.risultato : "", /Ecco il post\.[\s\S]*foto mancante/);
  const vuoto = leggiEsito({ lavoro_id: ID, ok: true, risultato: "  " });
  assert.equal(vuoto.ok && vuoto.stato, "errore");
  const no = leggiEsito({ lavoro_id: ID, ok: false, errore: "l'AD non ha risposto in tempo" });
  assert.match(no.ok ? no.risultato : "", /non ha risposto in tempo/);
  assert.equal(leggiEsito({ lavoro_id: "x", ok: true, risultato: "a" }).ok, false);
  assert.equal(leggiEsito({ lavoro_id: ID, risultato: "a" }).ok, false);
  assert.equal(leggiEsito([]).ok, false);
});

test("la porta dell'esito: chiusa senza segreto (503), col segreto sbagliato, e al browser; aperta solo col segreto giusto", () => {
  assert.equal(difesaEsitoCompito({ segreto: undefined, header: { "x-mycity-segreto": SEGRETO } }).ammessa, false);
  const corto = difesaEsitoCompito({ segreto: "corto", header: { "x-mycity-segreto": "corto" } });
  assert.equal(corto.ammessa === false && corto.status, 503);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { "x-mycity-segreto": "b".repeat(40) } }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { "sec-fetch-site": "same-origin" } }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { authorization: `Bearer ${SEGRETO}` } }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto: SEGRETO, header: { "x-mycity-segreto": SEGRETO } }).ammessa, true);
});

test("l'esenzione vale solo per l'esito: la rotta che crea i compiti resta dietro la serratura", () => {
  const sconosciuto = (percorso: string) => decidiAccesso({ metodo: "POST", percorso, header: {}, tokenAtteso: "t" }).ammessa;
  assert.equal(sconosciuto("/api/ufficio/compito"), false);
  assert.equal(sconosciuto("/api/ufficio/compito/esito"), true, "passa la serratura: la difesa la esegue la rotta");
});

test("una risposta troppo lunga si taglia, ma le righe TROVATO, PRESO e CHIUSO in fondo restano", async () => {
  const { MAX_RISPOSTA, RIGHE_RICOPIATE, taglia } = await import("./ufficio/via-ad.ts");
  const { compitoPerCaccia, preparaCompito } = await import("./ufficio/compito.ts");
  const { presiNellaRisposta, chiusiNellaRisposta, trovatiNellaRisposta } = await import("./ufficio/caccia.ts");
  const fondo = [
    "TROVATO: giallo · Chiama il fornaio per confermare l'ordine — ordine fermo da 3 giorni nel database",
    "PRESO: @seo · t-6f152d entro 2026-12-20 · aspetto le foto",
    "**CHIUSO:** @seo · t-0a0b0c · scheda completata",
  ].join("\n");
  const lunga = `${"Il giro di oggi, parola per parola. ".repeat(Math.ceil(MAX_RISPOSTA / 36) + 100)}\n\n${fondo}`;
  assert.ok(lunga.length > MAX_RISPOSTA, "la prova deve superare il taglio");
  const t = taglia(lunga);
  assert.ok(t.length <= MAX_RISPOSTA, `tagliata a ${t.length}, il tetto è ${MAX_RISPOSTA}`);
  assert.ok(t.includes(RIGHE_RICOPIATE));
  assert.equal(taglia("corta"), "corta");
  // E passa dalla strada vera: l'esito tagliato diventa la risposta del compito, e la caccia la rilegge.
  const e = leggiEsito({ lavoro_id: "6f1c2a3b-1111-4222-8333-444455556666", ok: true, risultato: lunga });
  assert.ok(e.ok && e.risultato!.length <= MAX_RISPOSTA);
  const squadra = { stanze: [{ titolo: "Crescita", membri: [{ nome: "seo" }] }] };
  const p = preparaCompito({ senior: "seo", testo: "guarda le schede" }, squadra, new Date("2026-12-09T09:00:00Z"));
  assert.ok(p.ok);
  const c = compitoPerCaccia({ id: "r1", created_at: "2026-12-09T09:00:00Z", updated_at: "2026-12-09T09:30:00Z", stato: "fatto", richiesta: p.richiesta, risultato: e.ok ? e.risultato! : "" })!;
  const roster = new Set(["seo"]);
  assert.equal(presiNellaRisposta(c, roster)[0]?.entro, "2026-12-20");
  assert.equal(chiusiNellaRisposta(c)[0]?.esito, "scheda completata");
  assert.equal(trovatiNellaRisposta(c, roster).length, 1);
});

test("nel taglio restano le righe più recenti, entro un quarto dello spazio, in tutte le forme che la caccia legge", async () => {
  const { MAX_RISPOSTA, RIGHE_RICOPIATE, taglia } = await import("./ufficio/via-ad.ts");
  // La testa da sola supera il tetto (che è salito da 20.000 a 50.000): così anche la seconda prova taglia davvero.
  const testa = "Il giro di oggi, parola per parola. ".repeat(Math.ceil(MAX_RISPOSTA / 36) + 100);
  // Trecento righe TROVATO lunghe: non entrano tutte. Restano le ultime, e la risposta non supera il tetto.
  const tante = Array.from({ length: 300 }, (_, i) => `TROVATO: giallo · Rifai la scheda numero ${i} del forno — ${"campo vuoto, ".repeat(30)}catalogo del 9/12`);
  const t = taglia(`${testa}\n${tante.join("\n")}`);
  assert.ok(t.length <= MAX_RISPOSTA, `tagliata a ${t.length}, il tetto è ${MAX_RISPOSTA}`);
  const ricopiate = t.slice(t.indexOf(RIGHE_RICOPIATE));
  assert.ok(ricopiate.includes("scheda numero 299 del forno"), "l'ultima riga deve restare");
  assert.ok(!ricopiate.includes("scheda numero 0 del forno"), "la prima riga, la più vecchia, è quella che cede");
  assert.ok(ricopiate.length <= Math.floor(MAX_RISPOSTA / 4) + RIGHE_RICOPIATE.length + 4, "le righe ricopiate stanno in un quarto dello spazio");
  // Le forme col nome davanti, con l'emoji o col titolo si ricopiano come le legge la caccia.
  // Anche la promessa scritta in una forma che il lettore non sa leggere: la rete la vede, e il taglio non la perde.
  const fondo = ["seo: PRESO: t-6f152d entro 2026-12-20", "📌 PRESO: @seo · t-0a0b0c entro 2026-12-21", "### ✅ CHIUSO: @seo · t-0d0e0f · fatto", "Ho preso t-0f0f0f: lo finisco entro il 20/12"];
  const u = taglia(`${testa}\n${fondo.join("\n")}`);
  for (const r of fondo) assert.ok(u.slice(u.indexOf(RIGHE_RICOPIATE)).includes(r), r);
});

test("il taglio non spezza un'emoji a metà", async () => {
  const { MAX_RISPOSTA, taglia } = await import("./ufficio/via-ad.ts");
  for (let spinta = 0; spinta < 4; spinta++) {
    const t = taglia("x".repeat(spinta) + "🍞".repeat(MAX_RISPOSTA));
    const prima = t.charCodeAt(t.length - 2);
    assert.ok(!(prima >= 0xd800 && prima <= 0xdbff), `mezzo carattere prima dei puntini (spinta ${spinta})`);
    assert.ok(t.length <= MAX_RISPOSTA);
  }
});

test("la risposta lunga del 9/12 arriva intera, e gli avvisi in fondo non si perdono mai", async () => {
  const { MAX_RISPOSTA, MAX_AVVISI } = await import("./ufficio/via-ad.ts");
  // Il caso vero: 39.802 caratteri di risposta più 7 avvisi. Col tetto a 20.000 ne arrivavano 19.998,
  // senza i punti 5 e 6 e senza nessuno dei 7 avvisi.
  const corpo = "Il piano dei dieci senior per la prima pagina di Google. ".repeat(690) + "\n## 6. Cosa devi fare tu\nFINE-DEL-PIANO";
  assert.ok(corpo.length > 39_000 && corpo.length < 40_000, `la prova vuole circa 39.800 caratteri, sono ${corpo.length}`);
  const avvisi = Array.from({ length: 7 }, (_, i) => `avviso numero ${i + 1}: controlla il dominio`);
  const e = leggiEsito({ lavoro_id: ID, ok: true, risultato: corpo, avvisi });
  assert.ok(e.ok && e.stato === "fatto");
  if (!e.ok) return;
  assert.ok(e.risultato.includes("FINE-DEL-PIANO"), "il punto 6 deve arrivare");
  for (const a of avvisi) assert.ok(e.risultato.includes(a), `manca «${a}»`);
  assert.ok(!e.risultato.includes("Risposta tagliata"), "sotto il tetto non si dice «tagliata»");
  // Oltre il tetto: si taglia la risposta, ma gli avvisi restano tutti e la pagina dice che manca un pezzo.
  const enorme = leggiEsito({ lavoro_id: ID, ok: true, risultato: "x".repeat(MAX_RISPOSTA * 2), avvisi });
  assert.ok(enorme.ok);
  if (!enorme.ok) return;
  assert.ok(enorme.risultato.length <= MAX_RISPOSTA, `tagliata a ${enorme.risultato.length}, il tetto è ${MAX_RISPOSTA}`);
  for (const a of avvisi) assert.ok(enorme.risultato.includes(a), `oltre il tetto manca «${a}»`);
  assert.ok(enorme.risultato.includes("Risposta tagliata"), "il taglio si deve vedere");
  // Avvisi a valanga: hanno il loro quarto di spazio e non mangiano la risposta.
  const valanga = leggiEsito({ lavoro_id: ID, ok: true, risultato: "risposta vera. ".repeat(10), avvisi: ["a".repeat(MAX_RISPOSTA)] });
  assert.ok(valanga.ok && valanga.risultato.startsWith("risposta vera.") && valanga.risultato.length <= 10 * 15 + MAX_AVVISI);
  // Anche l'errore tiene i suoi avvisi.
  const err = leggiEsito({ lavoro_id: ID, ok: false, errore: "rete chiusa", avvisi });
  assert.ok(err.ok && err.stato === "errore" && err.risultato.includes(avvisi[6]));
});

test("il taglio non spezza un'emoji a metà, neanche con gli avvisi", async () => {
  const { MAX_RISPOSTA } = await import("./ufficio/via-ad.ts");
  for (let spost = 0; spost < 4; spost++) {
    const e = leggiEsito({ lavoro_id: ID, ok: true, risultato: "a".repeat(spost) + "🍞".repeat(MAX_RISPOSTA), avvisi: ["uno"] });
    assert.ok(e.ok);
    if (!e.ok) return;
    assert.ok(!/[\ud800-\udbff](?![\udc00-\udfff])/.test(e.risultato), `mezza emoji con spostamento ${spost}`);
    assert.ok(e.risultato.length <= MAX_RISPOSTA);
  }
});

test("collaudo del 10/12: gli avvisi che non ci stanno si contano, e il taglio non supera mai il tetto", async () => {
  const { MAX_RISPOSTA, MAX_AVVISI, taglia } = await import("./ufficio/via-ad.ts");
  const avvisi = Array.from({ length: 20 }, (_, i) => `avviso ${i + 1} ` + "x".repeat(900));
  const e = leggiEsito({ lavoro_id: ID, ok: true, risultato: "risposta corta", avvisi });
  assert.ok(e.ok);
  if (!e.ok) return;
  const blocco = e.risultato.slice(e.risultato.indexOf("Avvisi dell'AD:"));
  assert.ok(blocco.length <= MAX_AVVISI, `${blocco.length} oltre ${MAX_AVVISI}`);
  const tenuti = (blocco.match(/^- avviso \d+/gm) ?? []).length;
  assert.ok(tenuti < 20 && tenuti > 0);
  assert.ok(blocco.includes(`[altri ${20 - tenuti} avvisi tagliati`), "quelli che mancano si dicono");
  assert.ok(e.risultato.length <= MAX_RISPOSTA);
  // Tetti piccoli o storti: mai oltre.
  for (const max of [100, 10, 1, 0, -5]) assert.ok(taglia("parola ".repeat(5000), max).length <= Math.max(0, max), `tetto ${max}`);
});
