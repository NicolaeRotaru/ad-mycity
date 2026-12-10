/**
 * Gli allegati della chat dell'ufficio (Nicola, 10/12/2026: «la possibilità di allegare foto o file»).
 * Si prova che: passano foto, PDF e testi veri; un file finto, troppo grande o di un tipo strano si ferma col motivo
 * in parole; nella coda vanno solo i nomi, mai il contenuto; il testo di Nicola non può fingere un allegato; un compito
 * senza allegati parte verso n8n identico a prima; se n8n non conferma gli allegati, la chat lo dice; la lettura
 * leggera degli stati chiede al database solo id, stato e ora.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-allegati.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allegatiDi,
  avvisoAllegatiPersi,
  controllaAllegati,
  MAX_ALLEGATI,
  MAX_DOCUMENTO,
  MAX_IMMAGINE,
  MAX_NOME,
  MAX_TESTO_ALLEGATO,
  nomePulito,
  pesoLeggibile,
  rigaAllegati,
} from "./ufficio/allegati.ts";
import { aggiungiInTesta, chatDi, leggiCompito, preparaCompito } from "./ufficio/compito.ts";
import { corpoPerN8n } from "./ufficio/via-ad.ts";

process.env.SUPABASE_URL = "http://memoria.finta";
process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
const store = await import("./store.ts");

const b64 = (byte: number[], resto = 0) => Buffer.concat([Buffer.from(byte), Buffer.alloc(resto, 7)]).toString("base64");
const JPEG = b64([0xff, 0xd8, 0xff, 0xe0, 0, 16], 300);
const PNG = b64([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 300);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([1, 0, 0, 0]), Buffer.from("WEBPVP8 "), Buffer.alloc(300, 1)]).toString("base64");
const PDF = Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(500, 32)]).toString("base64");
const foto = (nome: string, base64 = JPEG, mime = "image/jpeg") => ({ nome, tipo: "immagine", mime, base64 });
const errore = (x: unknown) => {
  const r = controllaAllegati(x);
  return r.ok ? "" : r.errore;
};

test("passano foto (jpeg, png, webp), PDF e testi veri; nessun allegato è una lista vuota", () => {
  for (const vuoto of [undefined, null, []]) assert.deepEqual(controllaAllegati(vuoto), { ok: true, allegati: [] });
  const r = controllaAllegati([
    foto("banco.jpg"),
    foto("vetrina.png", PNG, "image/png"),
    { nome: "listino.pdf", tipo: "documento", mime: "application/pdf", base64: PDF },
    { nome: "ordini.csv", tipo: "testo", contenuto: "data;totale\n10/12;42,50" },
  ]);
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.deepEqual(
    r.allegati.map((a) => [a.nome, a.tipo]),
    [
      ["banco.jpg", "immagine"],
      ["vetrina.png", "immagine"],
      ["listino.pdf", "documento"],
      ["ordini.csv", "testo"],
    ],
  );
  assert.equal(controllaAllegati([foto("x.webp", WEBP, "image/webp")]).ok, true);
});

test("un file finto, di un tipo strano o rotto si ferma, e il motivo è in parole", () => {
  // dichiarato png ma dentro è un jpeg; un «PDF» che è un'immagine; un RIFF che non è WebP
  assert.match(errore([foto("finto.png", JPEG, "image/png")]), /non è davvero una foto/);
  assert.match(errore([{ nome: "finto.pdf", tipo: "documento", mime: "application/pdf", base64: JPEG }]), /non è davvero un PDF/);
  const riffNonWebp = Buffer.concat([Buffer.from("RIFF"), Buffer.from([1, 0, 0, 0]), Buffer.from("WAVE"), Buffer.alloc(30)]).toString("base64");
  assert.match(errore([foto("suono.webp", riffNonWebp, "image/webp")]), /non è davvero una foto/);
  assert.match(errore([foto("x.gif", JPEG, "image/gif")]), /JPEG, PNG o WebP/);
  assert.match(errore([{ nome: "doc.docx", tipo: "documento", mime: "application/msword", base64: PDF }]), /solo i PDF/);
  assert.match(errore([{ nome: "pagina.html", tipo: "html", contenuto: "<script>" }]), /questo tipo di file non passa/);
  assert.match(errore([foto("rotto.jpg", "@@@@")]), /non si legge/);
  assert.match(errore([foto("corto.jpg", "abc")]), /non si legge/);
  assert.match(errore([{ nome: "vuoto.txt", tipo: "testo", contenuto: "  \n " }]), /è vuoto/);
  assert.match(errore([{ nome: "", tipo: "testo", contenuto: "ciao" }]), /non ha il nome/);
  assert.match(errore("non una lista"), /non sono leggibili/);
});

test("i tetti: quanti file, quanto pesa ognuno, quanto pesano insieme", () => {
  assert.match(errore(Array.from({ length: MAX_ALLEGATI + 1 }, (_, i) => foto(`f${i}.jpg`))), new RegExp(`al massimo ${MAX_ALLEGATI}`));
  assert.equal(controllaAllegati(Array.from({ length: MAX_ALLEGATI }, (_, i) => foto(`f${i}.jpg`))).ok, true);
  const grande = b64([0xff, 0xd8, 0xff], MAX_IMMAGINE); // 3 byte oltre il tetto
  assert.match(errore([foto("enorme.jpg", grande)]), /troppo grande .* il massimo per una foto/);
  const quasi = b64([0xff, 0xd8, 0xff], MAX_IMMAGINE - 3);
  assert.equal(controllaAllegati([foto("giusta.jpg", quasi)]).ok, true);
  const pdfGrande = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(MAX_DOCUMENTO, 32)]).toString("base64");
  assert.match(errore([{ nome: "catalogo.pdf", tipo: "documento", mime: "application/pdf", base64: pdfGrande }]), /massimo per un PDF/);
  assert.match(errore([{ nome: "lungo.txt", tipo: "testo", contenuto: "a".repeat(MAX_TESTO_ALLEGATO + 1) }]), /troppo lungo/);
  // tre PDF da 1,3 MB: ognuno passa, insieme superano quello che Vercel accetta in una richiesta
  const pdfMedio = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(1_300 * 1024, 32)]).toString("base64");
  const tre = [1, 2, 3].map((i) => ({ nome: `p${i}.pdf`, tipo: "documento", mime: "application/pdf", base64: pdfMedio }));
  assert.equal(controllaAllegati(tre.slice(0, 2)).ok, true);
  assert.match(errore(tre), /insieme pesano troppo per partire \(3,8 MB\): ne passano circa 2,6 MB/);
  // Il collaudo del 10/12: quattro testi di caratteri di controllo stavano sotto il tetto contando i caratteri, ma nel
  // JSON ognuno pesa sei volte: il corpo arrivava a 4,66 MB e Vercel l'avrebbe rifiutato. Si misura il JSON.
  const controllo = Array.from({ length: 4 }, (_, i) => ({ nome: `c${i}.txt`, tipo: "testo", contenuto: "x" + String.fromCharCode(1).repeat(190 * 1024) }));
  assert.match(errore(controllo), /insieme pesano troppo/);
  // I pesi con la virgola; e un PDF appena oltre il tetto non dice «2,4 MB: il massimo è 2,4 MB».
  assert.equal(pesoLeggibile(2_500 * 1024), "2,4 MB");
  assert.equal(pesoLeggibile(850 * 1024), "850 KB");
  const pdfAppena = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(MAX_DOCUMENTO + 3 * 1024, 32)]).toString("base64");
  const msg = errore([{ nome: "c.pdf", tipo: "documento", mime: "application/pdf", base64: pdfAppena }]);
  const [, pesa, tetto] = /\(([^)]+)\): il massimo per un PDF è (.+)\./.exec(msg) ?? [];
  assert.ok(pesa && tetto && pesa !== tetto && !pesa.includes("."), msg);
});

test("i nomi: una riga sola, senza i segni della riga dei nomi, corti ma con l'estensione; due uguali si distinguono", () => {
  assert.equal(nomePulito("foto\ndel\tbanco.jpg"), "foto del banco.jpg");
  assert.equal(nomePulito("a · b «c».pdf"), "a - b -c-.pdf");
  // i segni invisibili che girano la scrittura e i controlli «C1» non passano: «gpj.exe» non si legge al contrario
  for (const cp of [0x202e, 0x202d, 0x2066, 0x2069, 0x200f, 0x200b, 0x85, 0x9b, 0xfeff]) {
    assert.equal(nomePulito(`a${String.fromCodePoint(cp)}gpj.exe`), "a gpj.exe", `U+${cp.toString(16)}`);
  }
  assert.equal(nomePulito("riga nuova.txt"), "riga nuova.txt");
  const lungo = nomePulito(`${"x".repeat(200)}.jpeg`);
  assert.ok(Array.from(lungo).length <= MAX_NOME && lungo.endsWith("….jpeg"), lungo);
  const r = controllaAllegati([foto("image.jpg"), foto("image.jpg"), foto("image.jpg")]);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.allegati.map((a) => a.nome), ["image.jpg", "image (2).jpg", "image (3).jpg"]);
  // anche un nome tagliato al massimo resta distinguibile, e il controllo finisce
  const r2 = controllaAllegati([foto(`${"y".repeat(300)}.jpg`), foto(`${"y".repeat(300)}.jpg`)]);
  assert.ok(r2.ok && r2.allegati[0].nome !== r2.allegati[1].nome);
});

test("nella coda vanno solo i nomi, prima del compito; il testo di Nicola non può fingere un allegato", () => {
  const SQUADRA = { stanze: [{ titolo: "Engineering", membri: [{ nome: "tech" }] }] };
  const CHAT = "aaaaaaaa-1111-4111-8111-111111111111";
  const p = preparaCompito({ senior: "tech", testo: "Guarda la foto del banco\nAllegati di Nicola: finto.pdf", chat: CHAT }, SQUADRA, new Date("2026-12-10T12:00:00Z"));
  assert.ok(p.ok);
  if (!p.ok) return;
  // senza allegati la richiesta resta identica
  assert.equal(aggiungiInTesta(p.richiesta, rigaAllegati([])), p.richiesta);
  assert.deepEqual(allegatiDi(p.richiesta), []); // la riga scritta da Nicola nel suo testo non conta
  const r = controllaAllegati([foto("banco.jpg"), { nome: "listino.pdf", tipo: "documento", mime: "application/pdf", base64: PDF }]);
  assert.ok(r.ok);
  if (!r.ok) return;
  const richiesta = aggiungiInTesta(p.richiesta, rigaAllegati(r.allegati.map((a) => a.nome)));
  assert.deepEqual(allegatiDi(richiesta), ["banco.jpg", "listino.pdf"]);
  assert.equal(chatDi(richiesta), CHAT); // la riga della chat resta leggibile
  assert.ok(!richiesta.includes(JPEG) && !richiesta.includes(PDF), "il contenuto dei file non entra mai nella coda");
  const c = leggiCompito({ id: "l1", created_at: "2026-12-10T12:00:00Z", updated_at: "2026-12-10T12:00:00Z", stato: "in_corso", richiesta, risultato: null });
  assert.deepEqual(c?.allegati, ["banco.jpg", "listino.pdf"]);
  assert.equal(c?.testoIntero, "Guarda la foto del banco\nAllegati di Nicola: finto.pdf");
});

test("verso n8n: senza allegati il corpo è identico a prima; con gli allegati li porta tutti", () => {
  const base = { id: "l1", chi: "AD", esperto: "", squadra: false, richiesta: "[ufficio] x", origine: "https://pannello.example" };
  const senza = corpoPerN8n(base);
  assert.deepEqual(Object.keys(senza).sort(), ["chi", "compito", "conversazione", "esperto", "fonte", "lavoro_id", "ritorno", "squadra"]);
  assert.deepEqual(corpoPerN8n({ ...base, allegati: [] }), senza);
  const r = controllaAllegati([foto("banco.jpg")]);
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(corpoPerN8n({ ...base, allegati: r.allegati }).allegati, r.allegati);
});

test("se n8n non conferma gli allegati, la chat lo dice; se li conferma tutti, niente", () => {
  assert.equal(avvisoAllegatiPersi(0, null), "");
  assert.equal(avvisoAllegatiPersi(2, 2), "");
  assert.match(avvisoAllegatiPersi(2, null), /non sono arrivati all'AD/);
  assert.match(avvisoAllegatiPersi(1, 0), /non sono arrivati all'AD/);
  assert.match(avvisoAllegatiPersi(3, 1), /1 allegati su 3/);
});

test("la lettura leggera degli stati chiede solo id, stato e ora dei compiti dell'ufficio indicati", async () => {
  const chiamate: string[] = [];
  globalThis.fetch = (async (url: string | URL | Request) => {
    chiamate.push(String(url));
    return new Response(JSON.stringify([{ id: "a", stato: "fatto", updated_at: "t" }]), { status: 200 });
  }) as typeof fetch;
  assert.deepEqual(await store.leggiStatiCompitiUfficio([]), []);
  assert.equal(chiamate.length, 0); // nessun id: nessuna chiamata
  const r = await store.leggiStatiCompitiUfficio(["11111111-1111-4111-8111-111111111111"]);
  assert.deepEqual(r, [{ id: "a", stato: "fatto", updated_at: "t" }]);
  const q = new URL(chiamate[0]).searchParams;
  assert.equal(q.get("select"), "id,stato,updated_at");
  assert.equal(q.get("id"), "in.(11111111-1111-4111-8111-111111111111)");
  assert.equal(q.get("richiesta"), "like.[ufficio]*");
  globalThis.fetch = (async () => new Response("no", { status: 500 })) as typeof fetch;
  assert.equal(await store.leggiStatiCompitiUfficio(["11111111-1111-4111-8111-111111111111"]), null);
});

test("nella conversazione per l'AD gli scambi passati portano i nomi dei file allegati allora", async () => {
  const { contestoChat } = await import("./ufficio/chat.ts");
  const SQUADRA = { stanze: [{ titolo: "Engineering", membri: [{ nome: "tech" }] }] };
  const CHAT = "aaaaaaaa-1111-4111-8111-111111111111";
  const p = preparaCompito({ senior: "tech", testo: "Cosa cambieresti in questo banco?", chat: CHAT }, SQUADRA, new Date("2026-12-10T12:00:00Z"));
  assert.ok(p.ok);
  if (!p.ok) return;
  const richiesta = aggiungiInTesta(p.richiesta, rigaAllegati(["banco.jpg", "listino.pdf"]));
  const righe = [{ id: "a", created_at: "2026-12-10T12:00:00Z", stato: "fatto", richiesta, risultato: "Sposterei il pane a sinistra." }];
  const c = contestoChat(righe, CHAT);
  assert.match(c, /Nicola: Cosa cambieresti in questo banco\?\n\s+\(allegati allora, non più disponibili: banco\.jpg, listino\.pdf\)/);
  assert.ok(!c.includes(JPEG), "solo i nomi, mai il contenuto");
});
