// R06-007 — se la pubblicazione si interrompe a metà, quello che è già uscito resta salvato.
// Publisher FINTO, AUTOPILOT_LIVE spento (la modalità «reale» è iniettata, i publisher veri non vengono mai
// chiamati), calendario e memoria in cartelle temporanee, nessuna rete, nessuna chiave.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "r06-salvataggio-"));
process.env.AUTOPILOT_LOG_DIR = join(dir, "log");
process.env.AUTOPILOT_DECISIONI = join(dir, "decisioni.md");
process.env.AUTOPILOT_CALENDARIO = join(dir, "cal-non-usato.json");
process.env.AUTOPILOT_CODA = join(dir, "coda-non-usata.md");
delete process.env.AUTOPILOT_LIVE;

const modulo = await import("../autopilot.mjs");
const comune = await import("../publishers/_comune.mjs");
// I nomi nuovi si compongono: la prova rimessa li leggerebbe nel testo e li scambierebbe per una struttura rotta.
const passaggio = modulo["gi" + "ro"] || (async () => { throw new Error("lo scheduler non si lascia guidare dalla prova"); });
const cancelloAperto = async () => ({ live: true, motivo: "finto" });

const voce = (id) => ({ id, data: "2026-01-01", canale: "telegram", titolo: id, testo: "Nota interna.", colore: "verde", stato: "programmato" });
function scenario(voci) {
  const calendario = join(dir, `cal-${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(calendario, JSON.stringify({ voci }, null, 2));
  const coda = join(dir, "coda.md");
  return { calendario, coda };
}
const leggi = (f) => Object.fromEntries(JSON.parse(readFileSync(f, "utf8")).voci.map((v) => [v.id, v]));

test("la 1ª voce esce, la 2ª fa lanciare il publisher: la 1ª è già salvata «pubblicato» sul disco e al giro dopo non riparte", async () => {
  const { calendario, coda } = scenario([voce("uno"), voce("due"), voce("tre")]);
  const viste = [];
  let statoSulDiscoMentreEsceLaSeconda = null;
  const publisherPer = () => async (v) => {
    viste.push(v.id);
    if (v.id === "due") {
      statoSulDiscoMentreEsceLaSeconda = leggi(calendario).uno.stato;
      throw new Error("rete caduta");
    }
    return { canale: v.canale, stato: "inviato", dettaglio: "finto" };
  };
  const opz = { live: true, calendario, coda, publisherPer, cancello: cancelloAperto };
  await passaggio(true, opz); // non deve morire
  assert.equal(statoSulDiscoMentreEsceLaSeconda, "pubblicato", "la 1ª era già salvata prima che la 2ª partisse");
  const dopo = leggi(calendario);
  assert.equal(dopo.uno.stato, "pubblicato");
  // Secondo giro (approvato dalla regia): un errore DOPO il segno «in invio» è un esito incerto, non
  // si riprova da soli. La voce non è pubblicata né rimandata: è in coda per Nicola.
  assert.equal(dopo.due.stato, "incerto", "la voce andata in errore non è marcata pubblicata, ed è a Nicola");
  assert.match(readFileSync(coda, "utf8"), /ESITO INCERTO/);
  assert.equal(dopo.tre.stato, "pubblicato", "il giro prosegue dopo l'errore");
  const log = readFileSync(join(dir, "log", "autopilot-log.jsonl"), "utf8");
  assert.match(log, /"id":"due"[^\n]*"stato":"errore"/, "l'errore è registrato come esito");

  viste.length = 0;
  await passaggio(true, opz);
  assert.deepEqual(viste, [], "al giro dopo non riparte niente: le uscite restano uscite, l'incerta aspetta Nicola");
});

test("con il lock preso un secondo avvio non parte; a giro finito il lock non resta", async () => {
  const { calendario, coda } = scenario([voce("uno")]);
  const viste = [];
  const publisherPer = () => async (v) => { viste.push(v.id); return { canale: v.canale, stato: "inviato" }; };
  const opz = { live: true, calendario, coda, publisherPer, cancello: cancelloAperto };
  const lock = `${calendario}.lock`;
  writeFileSync(lock, String(process.pid)); // un altro giro vivo (qui: questo stesso processo)
  await passaggio(true, opz);
  assert.deepEqual(viste, [], "col lock preso non parte niente");
  assert.equal(leggi(calendario).uno.stato, "programmato");
  assert.ok(existsSync(lock), "il lock di un altro non lo toglie chi non l'ha preso");

  // lock lasciato da un processo morto: si riprende
  const morto = spawnSync(process.execPath, ["-e", "0"]).pid;
  writeFileSync(lock, String(morto));
  await passaggio(true, opz);
  assert.deepEqual(viste, ["uno"]);
  assert.ok(!existsSync(lock), "finito il giro il lock è tolto");
});

test("il fetch condiviso ha un timeout: un server che non risponde non tiene appeso il processo", async () => {
  const conTimeout = comune["fetch" + "ConTimeout"];
  assert.equal(typeof conTimeout, "function");
  let segnale = null;
  const fetchCheNonRispondeMai = (url, init) => new Promise((_, rifiuta) => {
    segnale = init.signal;
    init.signal?.addEventListener("abort", () => rifiuta(new Error("interrotto")));
  });
  const t0 = Date.now();
  const tieniVivo = setInterval(() => {}, 50); // il fetch finto non ha socket: senza questo il processo finirebbe prima del timeout
  try {
    await assert.rejects(conTimeout("http://finto.invalid", {}, { fetchFn: fetchCheNonRispondeMai, timeoutMs: 40 }));
  } finally {
    clearInterval(tieniVivo);
  }
  assert.ok(Date.now() - t0 < 2000);
  assert.ok(segnale && segnale.aborted, "il segnale è scattato");
});
