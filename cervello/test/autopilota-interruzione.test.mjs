// AR-398 — se la pubblicazione si interrompeva a metà, la volta dopo ripartiva da capo e rimandava
// tutto: lo stato «pubblicato» viveva in memoria fino alla fine del giro, un errore di rete uccideva
// il processo, un server muto lo teneva appeso, e due giri insieme pubblicavano due volte.
//
// Il caso scomodo non si simula con un'eccezione gentile: il processo MUORE (SIGKILL) a metà giro,
// in un figlio vero, e poi si rifà il giro e si contano le chiamate. Nessuna rete: le porte sono
// finte, e dove serve il fetch vero di publishers/_comune.mjs, il fetch è sostituito nel figlio.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

import { giro, salvaCalendario, prendiLock } from "../autopilot.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const AUTOPILOT_URL = pathToFileURL(join(QUI, "..", "autopilot.mjs")).href;
const COMUNE_URL = pathToFileURL(join(QUI, "..", "publishers", "_comune.mjs")).href;
const INDEX_URL = pathToFileURL(join(QUI, "..", "publishers", "index.mjs")).href;
const ONESTO = "Il pane appena sfornato del centro storico, ora a casa tua con MyCity.";

function banco(ids) {
  const dir = mkdtempSync(join(tmpdir(), "ar398-"));
  const calendario = join(dir, "calendario.json");
  const voci = ids.map((id) => ({ id, data: "2026-01-01", canale: "telegram", testo: ONESTO, colore: "verde", stato: "programmato" }));
  writeFileSync(calendario, JSON.stringify({ _README: "non toccare", voci }, null, 2));
  return { dir, calendario, coda: join(dir, "coda.md"), logDir: join(dir, "log"), decisioni: join(dir, "DECISIONI.md") };
}
const leggi = (f) => JSON.parse(readFileSync(f, "utf8")).voci;
const base = { tutto: true, live: true, cancello: async () => ({ live: true, motivo: "prova" }), guardie: async () => ({ prive: [] }), log: () => {} };

function spia(comportamento = {}) {
  const chiamate = [];
  const porta = async (voce) => {
    chiamate.push(voce.id);
    const c = comportamento[voce.id];
    if (c === "lancia") throw new Error("rete giù");
    if (c === "incerto") return { canale: "telegram", stato: "errore", dettaglio: "nessuna risposta entro 15000 ms", incerto: true };
    if (c === "rifiuta") return { canale: "telegram", stato: "errore", dettaglio: "400 Bad Request" };
    return { canale: "telegram", stato: "inviato", dettaglio: "", riferimento: `msg-${voce.id}` };
  };
  return { porta, chiamate };
}

test("AR-398 · il processo muore a metà giro: le voci già uscite NON si rimandano al giro dopo", async () => {
  const b = banco(["v1", "v2", "v3"]);
  const figlio = join(b.dir, "figlio.mjs");
  writeFileSync(
    figlio,
    `const { giro } = await import(${JSON.stringify(AUTOPILOT_URL)});
const porta = async (voce) => {
  if (voce.id === "v2") process.kill(process.pid, "SIGKILL"); // muore DURANTE il secondo invio
  return { canale: "telegram", stato: "inviato", dettaglio: "", riferimento: "msg-" + voce.id };
};
await giro({ tutto: true, live: true, calendario: ${JSON.stringify(b.calendario)}, coda: ${JSON.stringify(b.coda)},
  logDir: ${JSON.stringify(b.logDir)}, decisioni: ${JSON.stringify(b.decisioni)}, porte: { telegram: porta },
  cancello: async () => ({ live: true, motivo: "prova" }), guardie: async () => ({ prive: [] }), log: () => {} });
`
  );
  const r = spawnSync(process.execPath, [figlio], { encoding: "utf8", timeout: 60_000 });
  assert.equal(r.signal, "SIGKILL", `il figlio doveva morire a metà: ${r.stdout}${r.stderr}`);

  const dopo = leggi(b.calendario);
  assert.equal(dopo.find((v) => v.id === "v1").stato, "pubblicato", "v1 è uscito: il disco lo deve sapere anche se il giro è morto");
  assert.equal(dopo.find((v) => v.id === "v1").riferimento, "msg-v1", "e porta il riferimento del post uscito (AR-193)");
  assert.equal(JSON.parse(readFileSync(b.calendario, "utf8"))._README, "non toccare", "il resto del file resta com'era");
  assert.ok(existsSync(`${b.calendario}.lock`), "il morto ha lasciato il suo lock: la prova deve passare anche da lì");

  // Il giro dopo: il lock del morto si riconosce e si sostituisce, e v1 non riparte.
  const { porta, chiamate } = spia();
  const conti = await giro({ ...base, ...b, porte: { telegram: porta } });
  assert.notEqual(conti.interrotto, "lock", "un lock di un processo morto non deve fermare per sempre l'autopilota");
  assert.deepEqual(chiamate, ["v2", "v3"], "v1 è stato rimandato: un post pubblico uscito due volte");
  assert.equal(existsSync(`${b.calendario}.lock`), false, "a giro finito il lock si rilascia");
});

test("AR-398 · una mano che lancia un'eccezione non uccide il giro: diventa un esito «errore»", async () => {
  const b = banco(["v1", "v2", "v3"]);
  const { porta, chiamate } = spia({ v2: "lancia" });
  const conti = await giro({ ...base, ...b, porte: { telegram: porta } });
  assert.deepEqual(chiamate, ["v1", "v2", "v3"], "dopo l'errore il giro deve andare avanti");
  assert.equal(conti.errori, 1);
  assert.equal(conti.pubblicate, 2);
  const v2 = leggi(b.calendario).find((v) => v.id === "v2");
  assert.equal(v2.stato, "programmato", "non è uscito: riprova al giro dopo");
  assert.match(v2.errore?.dettaglio || "", /rete giù/);
  const log = readFileSync(join(b.logDir, "autopilot-log.jsonl"), "utf8");
  assert.match(log, /"id":"v2".*"stato":"errore"/, "l'esito è registrato nel log");
});

test("AR-398 · una chiamata finita senza risposta non si rimanda da sola: la voce va «da-verificare»", async () => {
  const b = banco(["v1", "v2"]);
  const prima = spia({ v1: "incerto", v2: "rifiuta" });
  await giro({ ...base, ...b, porte: { telegram: prima.porta } });
  const dopo = leggi(b.calendario);
  assert.equal(dopo.find((v) => v.id === "v1").stato, "da-verificare", "può essere uscito: rimandarlo da solo rischia il doppio");
  assert.equal(dopo.find((v) => v.id === "v2").stato, "programmato", "un rifiuto netto del canale invece si riprova");
  const seconda = spia();
  await giro({ ...base, ...b, porte: { telegram: seconda.porta } });
  assert.deepEqual(seconda.chiamate, ["v2"]);
});

test("AR-398 · due giri insieme non pubblicano due volte (lock di file)", async () => {
  const b = banco(["v1", "v2", "v3"]);
  const { porta, chiamate } = spia();
  const lenta = async (voce, ctx) => {
    await new Promise((ok) => setTimeout(ok, 20));
    return porta(voce, ctx);
  };
  const [a, c] = await Promise.all([giro({ ...base, ...b, porte: { telegram: lenta } }), giro({ ...base, ...b, porte: { telegram: lenta } })]);
  assert.deepEqual(chiamate.sort(), ["v1", "v2", "v3"], `ogni voce una volta sola: ${JSON.stringify(chiamate)}`);
  assert.deepEqual([a.interrotto, c.interrotto].sort(), ["", "lock"]);

  // Un lock tenuto da un processo vivo ferma il giro; quello di un processo morto no.
  const b2 = banco(["w1"]);
  writeFileSync(`${b2.calendario}.lock`, JSON.stringify({ pid: process.pid, dal: "prova" }));
  const s2 = spia();
  const fermo = await giro({ ...base, ...b2, porte: { telegram: s2.porta } });
  assert.equal(fermo.interrotto, "lock");
  assert.deepEqual(s2.chiamate, []);
  const morto = spawnSync(process.execPath, ["-e", "console.log(process.pid)"], { encoding: "utf8" });
  writeFileSync(`${b2.calendario}.lock`, JSON.stringify({ pid: Number(morto.stdout.trim()), dal: "prova" }));
  const l = prendiLock(`${b2.calendario}.lock`);
  assert.equal(l.ok, true, l.motivo);
  l.rilascia();
});

test("AR-398 · il salvataggio è atomico e tocca solo le voci date", () => {
  const b = banco(["v1", "v2"]);
  const v1 = { ...leggi(b.calendario)[0], stato: "pubblicato", pubblicatoIl: "2026-01-01T10:00:00.000Z" };
  assert.equal(salvaCalendario(b.calendario, [v1]), true);
  const dati = JSON.parse(readFileSync(b.calendario, "utf8"));
  assert.equal(dati._README, "non toccare");
  assert.equal(dati.voci[0].stato, "pubblicato");
  assert.equal(dati.voci[1].stato, "programmato");
  assert.deepEqual(readdirSync(b.dir).filter((f) => f.includes(".tmp-")), [], "nessun file temporaneo resta in giro");
  // Un calendario che non si legge: non si scrive sopra a caso, si dice di no.
  writeFileSync(b.calendario, "{ rotto");
  assert.equal(salvaCalendario(b.calendario, [v1]), false);
  assert.equal(readFileSync(b.calendario, "utf8"), "{ rotto");
});

function figlioConFetch(dir, corpo, env = {}) {
  const f = join(dir, `figlio-${Math.random().toString(36).slice(2)}.mjs`);
  writeFileSync(
    f,
    `globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  if (u.startsWith("https://memoria.invalid/")) return new Response(JSON.stringify([{ valore: "off" }]), { status: 200 });
  // Un server muto: la connessione resta aperta (qui un timer acceso fa la parte della presa di rete,
  // che tiene vivo il processo come farebbe quella vera) e non arriva mai niente.
  if (u.startsWith("https://muto.invalid/")) return new Promise((_, no) => {
    const presa = setInterval(() => {}, 1000);
    init.signal?.addEventListener("abort", () => { clearInterval(presa); no(init.signal.reason); });
  });
  if (u.startsWith("https://rotto.invalid/")) throw new TypeError("fetch failed");
  if (u.startsWith("https://graph.facebook.com/")) return new Response(JSON.stringify({ id: "123_456" }), { status: 200 });
  throw new Error("rete vietata nella prova: " + u);
};
${corpo}`
  );
  return spawnSync(process.execPath, [f], {
    encoding: "utf8",
    timeout: 20_000,
    env: { ...process.env, AUTOPILOT_LIVE: "1", SUPABASE_URL: "https://memoria.invalid", SUPABASE_SERVICE_KEY: "finta", AUTOPILOT_FETCH_TIMEOUT_MS: "300", ...env },
  });
}

test("AR-398 · il fetch condiviso ha un tempo massimo e non lancia: un server muto diventa un esito «incerto»", () => {
  const dir = mkdtempSync(join(tmpdir(), "ar398-fetch-"));
  const r = figlioConFetch(
    dir,
    `const { postJSON } = await import(${JSON.stringify(COMUNE_URL)});
const t0 = Date.now();
const muto = await postJSON("https://muto.invalid/x", {}, {});
const rotto = await postJSON("https://rotto.invalid/x", {}, {});
console.log(JSON.stringify({ muto, rotto, ms: Date.now() - t0 }));`
  );
  assert.equal(r.status, 0, `il figlio non è uscito pulito (appeso o morto): ${r.stdout}${r.stderr}`);
  const j = JSON.parse(r.stdout.trim().split("\n").pop());
  assert.equal(j.muto.ok, false);
  assert.equal(j.muto.incerto, true, "un server muto: non so se è partito");
  assert.match(j.muto.text, /nessuna risposta entro 300 ms/);
  assert.equal(j.rotto.incerto, true);
  assert.match(j.rotto.text, /errore di rete/);
  assert.ok(j.ms < 5000, `il tempo massimo non ha tenuto: ${j.ms} ms`);
});

test("AR-193/AR-398 · la porta vera di Facebook, in LIVE col fetch finto, riporta il riferimento del post", () => {
  const dir = mkdtempSync(join(tmpdir(), "ar398-fb-"));
  const r = figlioConFetch(
    dir,
    `const { PUBLISHERS } = await import(${JSON.stringify(INDEX_URL)});
const e = await PUBLISHERS.facebook({ id: "p1", canale: "facebook", testo: ${JSON.stringify(ONESTO)} }, { live: true, log: () => {} });
console.log(JSON.stringify(e));`,
    { FB_PAGE_ID: "999", FB_PAGE_ACCESS_TOKEN: "finto", N8N_WEBHOOK_URL: "" }
  );
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
  const e = JSON.parse(r.stdout.trim().split("\n").pop());
  assert.equal(e.stato, "inviato");
  assert.equal(e.riferimento, "123_456", "senza il riferimento il risultato del post non si potrà mai leggere");
});
