/**
 * LA ROTTA DEL COMPITO CON GLI ALLEGATI, PROVATA DA FUORI (collaudo del 10/12/2026).
 *
 * Il collaudo ha cambiato la rotta in trenta punti: undici cambi restavano verdi, perché le prove guardavano solo le
 * funzioni di supporto e non la rotta. Fra quelli: il contenuto di un file scritto nella coda, gli allegati che non
 * arrivano a n8n, l'avviso «allegati persi» mai mostrato, il filtro degli id tolto. Qui si chiama la rotta vera, come
 * la chiama il telefono, con il database e n8n finti: si guarda cosa parte davvero verso l'uno e verso l'altro.
 *
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-compito-rotta.test.mts
 *
 * La rotta importa `@/…` e `next/server`: il caricatore qui sotto insegna a Node le regole del bundler di Next
 * (la stessa strada di cervello/test/c1-atto-una-volta-sola.test.mjs).
 */
import { registerHooks } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { existsSync } from "node:fs";
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith("@/")) {
      const base = join(SRC, spec.slice(2));
      for (const e of [".ts", ".tsx", "/index.ts", ""]) {
        if (!existsSync(base + e)) continue;
        const json = (base + e).endsWith(".json") ? { importAttributes: { ...ctx.importAttributes, type: "json" } } : {};
        return { url: pathToFileURL(base + e).href, shortCircuit: true, ...json };
      }
    }
    try {
      return next(spec, ctx);
    } catch (errore: any) {
      if (errore?.code !== "ERR_MODULE_NOT_FOUND" && errore?.code !== "ERR_UNSUPPORTED_DIR_IMPORT") throw errore;
      for (const x of spec.startsWith(".") ? [".ts", ".tsx", "/index.ts"] : [".js", ".mjs"]) {
        try {
          return next(spec + x, ctx);
        } catch {
          /* provo il prossimo */
        }
      }
      throw errore;
    }
  },
});

const PASSWORD = "una-password-lunga-abbastanza-2026";
const N8N = "https://n8n.finto/webhook/compito";
const SEGRETO = "segreto-finto-lungo-per-la-prova-della-rotta";
process.env.SUPABASE_URL = "http://memoria.finta";
process.env.SUPABASE_SERVICE_KEY = "chiave-finta";
process.env.PANNELLO_PASSWORD = PASSWORD;

const b64 = (byte: number[], resto = 0) => Buffer.concat([Buffer.from(byte), Buffer.alloc(resto, 7)]).toString("base64");
const JPEG = b64([0xff, 0xd8, 0xff, 0xe0, 0, 16], 900);
const PDF = Buffer.concat([Buffer.from("%PDF-1.7\n"), Buffer.alloc(1200, 32)]).toString("base64");
const FOTO = { nome: "banco.jpg", tipo: "immagine", mime: "image/jpeg", base64: JPEG };
const LISTINO = { nome: "listino.pdf", tipo: "documento", mime: "application/pdf", base64: PDF };
const UFF = "aaaaaaaa-1111-4111-8111-111111111111";

type Chiamata = { url: string; metodo: string; corpo: any };
let chiamate: Chiamata[] = [];
let righe: Record<string, any>[] = [];
let memoriaGiu = false;
/** come risponde n8n: «nuovo» conferma quanti allegati ha preso, «vecchio» è il 28 di prima che non lo dice */
let n8n: "nuovo" | "vecchio" | "giu" = "nuovo";

const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { "Content-Type": "application/json" } });
beforeEach(() => {
  chiamate = [];
  righe = [];
  memoriaGiu = false;
  n8n = "nuovo";
  process.env.N8N_COMPITI_URL = N8N;
  process.env.N8N_COMPITI_SEGRETO = SEGRETO;
  globalThis.fetch = (async (url: string | URL | Request, opts?: RequestInit) => {
    const u = String(url);
    const metodo = opts?.method ?? "GET";
    let corpo: any = null;
    try {
      corpo = opts?.body ? JSON.parse(String(opts.body)) : null;
    } catch {
      corpo = String(opts?.body);
    }
    chiamate.push({ url: u, metodo, corpo });
    if (u.startsWith(N8N)) {
      if (n8n === "giu") return json({ errore: "spento" }, 500);
      const n = Array.isArray(corpo?.allegati) ? corpo.allegati.length : 0;
      return json(n8n === "nuovo" ? { ok: true, lavoro_id: corpo?.lavoro_id, allegati: n } : { ok: true, lavoro_id: corpo?.lavoro_id }, 202);
    }
    if (!u.startsWith("http://memoria.finta/")) return json({}, 404);
    if (memoriaGiu) return json({ message: "giù" }, 500);
    if (metodo === "POST") {
      const riga = { id: "bbbbbbbb-2222-4222-8222-222222222222", created_at: "2026-12-10T15:00:00Z", updated_at: "2026-12-10T15:00:00Z", ...corpo };
      righe.push(riga);
      return json([riga], 201);
    }
    if (metodo === "PATCH") {
      const id = /id=eq\.([^&]+)/.exec(u)?.[1];
      const riga = righe.find((r) => r.id === id);
      if (!riga) return json([]);
      Object.assign(riga, corpo, { updated_at: "2026-12-10T15:00:05Z" });
      return json([riga]);
    }
    return json(righe);
  }) as typeof fetch;
});

async function richiesta(percorso: string, { metodo = "GET", corpo, headers = {} }: { metodo?: string; corpo?: unknown; headers?: Record<string, string> } = {}) {
  const { NextRequest } = await import("next/server");
  const { creaSessione, COOKIE_ACCESSO } = await import("@/lib/accesso");
  const h: Record<string, string> = { ...headers, cookie: `${COOKIE_ACCESSO}=${await creaSessione(PASSWORD, Date.now())}` };
  if (corpo !== undefined) h["content-type"] = "application/json";
  return new NextRequest(`http://pannello.test${percorso}`, { method: metodo, headers: h, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
}
async function manda(corpo: Record<string, unknown>) {
  const { POST } = await import("@/app/api/ufficio/compito/route");
  const r = await POST(await richiesta("/api/ufficio/compito", { metodo: "POST", corpo }));
  return { status: r.status, j: (await r.json().catch(() => null)) as any };
}
const scritteInCoda = () => chiamate.filter((c) => c.metodo === "POST" && c.url.includes("/rest/v1/lavori"));
const versoN8n = () => chiamate.filter((c) => c.url.startsWith(N8N));

test("con due allegati: nella coda solo i nomi, a n8n i file interi, e la chat li vede nel messaggio", async () => {
  const { status, j } = await manda({ senior: "AD", testo: "Guarda il banco e il listino: cosa cambieresti?", allegati: [FOTO, LISTINO] });
  assert.equal(status, 200, JSON.stringify(j));
  assert.equal(j.ok, true);
  assert.equal(j.via, "ad");
  const coda = scritteInCoda();
  assert.equal(coda.length, 1);
  const inCoda = JSON.stringify(coda[0].corpo);
  assert.match(coda[0].corpo.richiesta, /Allegati di Nicola: banco\.jpg · listino\.pdf/);
  // il contenuto dei file non entra MAI nella coda: né il base64 intero, né un pezzo
  assert.ok(!inCoda.includes(JPEG.slice(0, 64)) && !inCoda.includes(PDF.slice(0, 64)), "un pezzo di file è finito nella coda");
  const n = versoN8n();
  assert.equal(n.length, 1);
  assert.deepEqual(
    n[0].corpo.allegati.map((a: any) => [a.nome, a.tipo, a.base64 === (a.tipo === "immagine" ? JPEG : PDF)]),
    [
      ["banco.jpg", "immagine", true],
      ["listino.pdf", "documento", true],
    ],
  );
  assert.deepEqual(j.compito.allegati, ["banco.jpg", "listino.pdf"]);
  assert.equal(j.avviso, undefined, "n8n ha confermato tutti e due: niente avviso");
});

test("senza allegati il corpo per n8n non ha il campo, come prima del 10/12", async () => {
  const { j } = await manda({ senior: "AD", testo: "Fai il punto sugli ordini di oggi" });
  assert.equal(j.ok, true);
  assert.equal("allegati" in versoN8n()[0].corpo, false);
  assert.doesNotMatch(scritteInCoda()[0].corpo.richiesta, /Allegati di Nicola/);
});

test("il 28 di prima non conferma gli allegati: la chat lo scrive, nella risposta e nella riga della coda", async () => {
  n8n = "vecchio";
  const { j } = await manda({ senior: "AD", testo: "Guarda la foto del banco", allegati: [FOTO] });
  assert.equal(j.ok, true);
  assert.match(j.avviso, /non sono arrivati all'AD/);
  const patch = chiamate.find((c) => c.metodo === "PATCH");
  assert.match(String(patch?.corpo?.risultato), /non sono arrivati all'AD/, "Nicola rileggendo la chat deve vederlo anche dopo");
});

test("con la strada n8n spenta gli allegati si rifiutano PRIMA di scrivere nella coda", async () => {
  delete process.env.N8N_COMPITI_SEGRETO;
  const { status, j } = await manda({ senior: "AD", testo: "Guarda la foto del banco", allegati: [FOTO] });
  assert.equal(status, 400);
  assert.match(j.error, /solo dalla strada di n8n/);
  assert.equal(scritteInCoda().length, 0, "un compito a metà è rimasto nella coda");
  // senza allegati, invece, il compito resta in coda come sempre
  const senza = await manda({ senior: "AD", testo: "Fai il punto sugli ordini" });
  assert.equal(senza.j.via, "coda");
});

test("un file finto o troppi file: 400 col motivo, e la coda resta pulita", async () => {
  const finto = { ...LISTINO, base64: JPEG }; // una foto chiamata PDF
  for (const allegati of [[finto], [FOTO, FOTO, FOTO, FOTO, FOTO], "non una lista", [{ nome: "", tipo: "testo", contenuto: "x" }]]) {
    const { status, j } = await manda({ senior: "AD", testo: "Guarda questi file", allegati });
    assert.equal(status, 400, JSON.stringify(allegati).slice(0, 80));
    assert.ok(j.error.length > 10);
  }
  assert.equal(scritteInCoda().length, 0);
  assert.equal(versoN8n().length, 0);
});

test("la lettura leggera degli stati passa al database solo id veri (UUID), mai un filtro scritto da fuori", async () => {
  const { GET } = await import("@/app/api/ufficio/compito/route");
  const storti = ["abc", "x' or 1=1", `${UFF}&richiesta=like.*`, `${UFF}),id.neq.(0`];
  const r = await GET(await richiesta(`/api/ufficio/compito?stati=${encodeURIComponent([...storti, UFF.toUpperCase()].join(","))}`));
  assert.equal(r.status, 200);
  const letture = chiamate.filter((c) => c.url.includes("/rest/v1/lavori"));
  assert.equal(letture.length, 1);
  const filtro = /id=in\.\(([^)]*)\)/.exec(decodeURIComponent(letture[0].url))?.[1] ?? "";
  assert.equal(filtro, UFF, letture[0].url);
  chiamate = [];
  await GET(await richiesta(`/api/ufficio/compito?stati=${encodeURIComponent(storti.join(","))}`));
  assert.equal(chiamate.length, 0, "senza id veri la memoria non si tocca");
});

test("con la coda illeggibile la lista non risponde mai 304, anche se la pagina manda un'impronta", async () => {
  const { GET } = await import("@/app/api/ufficio/compito/route");
  const { impronta } = await import("@/lib/ufficio/etag");
  memoriaGiu = true;
  const r = await GET(await richiesta("/api/ufficio/compito", { headers: { "if-none-match": impronta({ compiti: null }) } }));
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { compiti: null });
});
