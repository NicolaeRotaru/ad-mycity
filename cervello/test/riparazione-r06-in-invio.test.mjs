// R06-007 (secondo giro) — niente post doppi e niente lock rubati.
//  · il segno «in invio» sta sul disco PRIMA che il publisher parta: un crash fra il segno e il
//    publisher, o un esito che non si salva, non fa ripartire la voce al giro dopo (va a Nicola);
//  · un lock vuoto e giovane si rispetta; un lock morto, vuoto e vecchio, o con un pid riusato da
//    ore si riprende; un furto in corso blocca il secondo che ci prova.
// Publisher FINTO (la modalità «reale» è iniettata, i publisher veri non partono mai), file temporanei,
// nessuna rete, nessuna chiave, AUTOPILOT_LIVE spento.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync, mkdirSync, utimesSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "r06-in-invio-"));
process.env.AUTOPILOT_LOG_DIR = join(dir, "log");
process.env.AUTOPILOT_DECISIONI = join(dir, "decisioni.md");
process.env.AUTOPILOT_CALENDARIO = join(dir, "cal-non-usato.json");
process.env.AUTOPILOT_CODA = join(dir, "coda-non-usata.md");
delete process.env.AUTOPILOT_LIVE;

const AUTOPILOT = join(dirname(fileURLToPath(import.meta.url)), "..", "autopilot.mjs");
const { giro } = await import(AUTOPILOT);
const cancelloAperto = async () => ({ live: true, motivo: "finto" });
const voce = (id) => ({ id, data: "2026-01-01", canale: "telegram", titolo: id, testo: "Nota interna.", colore: "verde", stato: "programmato" });
const leggi = (f) => Object.fromEntries(JSON.parse(readFileSync(f, "utf8")).voci.map((v) => [v.id, v]));
function scenario(voci) {
  const calendario = join(dir, `cal-${Math.random().toString(36).slice(2)}.json`);
  const coda = join(dir, `coda-${Math.random().toString(36).slice(2)}.md`);
  writeFileSync(calendario, JSON.stringify({ voci }, null, 2));
  const viste = [];
  const publisherPer = () => async (v) => { viste.push(v.id); return { canale: v.canale, stato: "inviato" }; };
  return { calendario, coda, viste, opz: { live: true, calendario, coda, publisherPer, cancello: cancelloAperto } };
}

test("quando il publisher parte, sul disco la voce è già «in invio»", async () => {
  const s = scenario([voce("uno")]);
  let sulDisco = null;
  await giro(true, { ...s.opz, publisherPer: () => async (v) => { sulDisco = leggi(s.calendario).uno.stato; return { canale: v.canale, stato: "inviato" }; } });
  assert.equal(sulDisco, "in_invio");
  assert.equal(leggi(s.calendario).uno.stato, "pubblicato");
});

test("crash fra il segno e il publisher: al giro dopo la voce non riparte, va a Nicola come esito incerto", async () => {
  const s = scenario([voce("uno")]);
  // Un processo a parte fa il giro e MUORE dentro il publisher (process.exit), senza salvare l'esito.
  const figlio = `const { giro } = await import(${JSON.stringify(pathToFileURL(AUTOPILOT).href)});
await giro(true, { live: true, calendario: ${JSON.stringify(s.calendario)}, coda: ${JSON.stringify(s.coda)},
  cancello: async () => ({ live: true }), publisherPer: () => async () => { process.exit(9); } });`;
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", figlio], { env: process.env, encoding: "utf8", timeout: 60_000 });
  assert.equal(r.status, 9, `il figlio doveva morire dentro il publisher: ${r.stderr}`);
  assert.equal(leggi(s.calendario).uno.stato, "in_invio", "il crash lascia il segno sul disco");

  const esito = await giro(true, s.opz);
  assert.deepEqual(s.viste, [], "la voce forse uscita NON si ripubblica");
  assert.equal(leggi(s.calendario).uno.stato, "incerto");
  assert.equal(esito.incerte, 1);
  assert.match(readFileSync(s.coda, "utf8"), /ESITO INCERTO/);
  await giro(true, s.opz);
  assert.equal((readFileSync(s.coda, "utf8").match(/ESITO INCERTO/g) || []).length, 1, "a Nicola arriva una volta sola");
});

test("uscita ma l'esito non si salva: il giro si ferma e al giro dopo non la rimanda", async () => {
  const s = scenario([voce("uno"), voce("due")]);
  let fotoConSegno = null;
  const rompiCalendario = () => async (v) => {
    s.viste.push(v.id);
    fotoConSegno = readFileSync(s.calendario, "utf8"); // qui dentro c'è già «in invio»
    rmSync(s.calendario);
    mkdirSync(s.calendario); // il salvataggio dell'esito ora fallisce
    return { canale: v.canale, stato: "inviato" };
  };
  await giro(true, { ...s.opz, publisherPer: rompiCalendario });
  assert.deepEqual(s.viste, ["uno"], "dopo un salvataggio fallito il giro si ferma");
  rmSync(s.calendario, { recursive: true });
  writeFileSync(s.calendario, fotoConSegno); // il disco com'era: «in invio»

  s.viste.length = 0;
  await giro(true, s.opz);
  assert.deepEqual(s.viste, ["due"], "la prima, già uscita, non riparte; la seconda sì");
  assert.equal(leggi(s.calendario).uno.stato, "incerto");
});

test("un esito senza invio (manca la chiave) rimette la voce com'era", async () => {
  const s = scenario([voce("uno")]);
  await giro(true, { ...s.opz, publisherPer: () => async (v) => ({ canale: v.canale, stato: "manca-chiave" }) });
  assert.equal(leggi(s.calendario).uno.stato, "programmato");
});

test("un lock vuoto e giovane si rispetta: chi lo sta scrivendo è vivo", async () => {
  const s = scenario([voce("uno")]);
  writeFileSync(`${s.calendario}.lock`, "");
  const r = await giro(true, s.opz);
  assert.equal(r.partito, false);
  assert.deepEqual(s.viste, []);
});

test("un lock vuoto e vecchio si riprende", async () => {
  const s = scenario([voce("uno")]);
  const lock = `${s.calendario}.lock`;
  writeFileSync(lock, "");
  const tre = new Date(Date.now() - 3 * 60 * 60_000);
  utimesSync(lock, tre, tre);
  await giro(true, s.opz);
  assert.deepEqual(s.viste, ["uno"]);
  assert.ok(!existsSync(lock));
});

test("un pid vivo con un lock di tre ore fa è un pid riusato: non blocca il giro", async () => {
  const s = scenario([voce("uno")]);
  writeFileSync(`${s.calendario}.lock`, JSON.stringify({ pid: process.pid, avviato: new Date(Date.now() - 3 * 60 * 60_000).toISOString() }));
  await giro(true, s.opz);
  assert.deepEqual(s.viste, ["uno"]);
});

test("un pid vivo con un lock recente blocca; un furto già in corso blocca il secondo", async () => {
  const s = scenario([voce("uno")]);
  const lock = `${s.calendario}.lock`;
  writeFileSync(lock, JSON.stringify({ pid: process.pid, avviato: new Date().toISOString() }));
  assert.equal((await giro(true, s.opz)).partito, false);

  const morto = spawnSync(process.execPath, ["-e", "0"]).pid;
  writeFileSync(lock, JSON.stringify({ pid: morto, avviato: new Date().toISOString() }));
  writeFileSync(`${lock}.furto`, "12345"); // un altro giro lo sta riprendendo adesso
  assert.equal((await giro(true, s.opz)).partito, false, "due giri non riprendono insieme lo stesso lock morto");
  assert.deepEqual(s.viste, []);
  rmSync(`${lock}.furto`);
  await giro(true, s.opz);
  assert.deepEqual(s.viste, ["uno"], "finito il furto altrui, il lock morto si riprende");
});

test("lock ripreso a metà giro: il giro derubato si ferma, nessun post doppio, e non cancella il lock del ladro", async () => {
  const s = scenario([voce("uno"), voce("due")]);
  const lock = `${s.calendario}.lock`;
  const uscite = [];
  let liberaB, dentroB;
  const bAspetta = new Promise((r) => { liberaB = r; });
  const bDentro = new Promise((r) => { dentroB = r; });
  let giroB = null;
  const pubB = () => async (v) => {
    uscite.push(`B:${v.id}`);
    if (v.id === "due") { dentroB(); await bAspetta; }
    return { canale: v.canale, stato: "inviato" };
  };
  const pubA = () => async (v) => {
    uscite.push(`A:${v.id}`);
    if (v.id === "uno") {
      // Mentre A è dentro «uno», il suo lock sembra di un pid riusato (avviato tre ore fa, prima del
      // processo che lo tiene) e un secondo giro lo riprende ed entra.
      writeFileSync(lock, JSON.stringify({ pid: process.pid, avviato: new Date(Date.now() - 3 * 60 * 60_000).toISOString() }));
      giroB = giro(true, { ...s.opz, publisherPer: pubB });
      await bDentro;
    }
    return { canale: v.canale, stato: "inviato" };
  };
  await giro(true, { ...s.opz, publisherPer: pubA });
  assert.ok(existsSync(lock), "A finito non ha cancellato il lock di B");
  const terzo = await giro(true, s.opz);
  assert.equal(terzo.partito, false, "con B ancora dentro un terzo giro non entra");
  liberaB();
  await giroB;
  assert.deepEqual(uscite.sort(), ["A:uno", "B:due"], "ogni voce esce una volta sola");
  assert.ok(!existsSync(lock), "B finito toglie il suo lock");
});

test("l'avviso di esito incerto non si ripete a ogni giro se il calendario non si salva", async () => {
  const s = scenario([{ ...voce("uno"), stato: "in_invio" }]);
  // Il calendario si legge ma non si salva: il file temporaneo della scrittura atomica è una cartella.
  mkdirSync(`${s.calendario}.${process.pid}.tmp`);
  for (let i = 0; i < 3; i++) await giro(true, s.opz);
  const avvisi = existsSync(s.coda) ? (readFileSync(s.coda, "utf8").match(/ESITO INCERTO/g) || []).length : 0;
  assert.equal(avvisi, 0, "senza lo stato «incerto» sul disco l'avviso non parte: si riprova, non si ripete");
  assert.equal(leggi(s.calendario).uno.stato, "in_invio", "resta «in invio»: non si ripubblica");
  rmSync(`${s.calendario}.${process.pid}.tmp`, { recursive: true });
  await giro(true, s.opz);
  assert.equal((readFileSync(s.coda, "utf8").match(/ESITO INCERTO/g) || []).length, 1, "appena si salva, l'avviso parte una volta");
  assert.deepEqual(s.viste, []);
});

test("una voce che l'onestà ferma non passa mai da «in invio»", async () => {
  const s = scenario([{ ...voce("uno"), testo: "Da noi trovi [DA COMPILARE] ogni mattina." }]);
  await giro(true, s.opz);
  const v = leggi(s.calendario).uno;
  assert.equal(v.inInvioIl, undefined, "nessun segno scritto per una voce bloccata");
  assert.equal(v.stato, "programmato");
  assert.deepEqual(s.viste, []);
});

test("il lock è passato a un altro giro che non ha ancora toccato le voci: il giro di prima si ferma lo stesso", async () => {
  const s = scenario([voce("uno"), voce("due")]);
  const lock = `${s.calendario}.lock`;
  const pubA = () => async (v) => {
    s.viste.push(v.id);
    // Un altro giro vivo ha il lock adesso (un gettone diverso), ma «due» sul disco è ancora programmata.
    if (v.id === "uno") writeFileSync(lock, JSON.stringify({ pid: process.pid, avviato: new Date(Date.now() + 1000).toISOString() }));
    return { canale: v.canale, stato: "inviato" };
  };
  await giro(true, { ...s.opz, publisherPer: pubA });
  assert.deepEqual(s.viste, ["uno"], "senza il lock non si pubblica «due»");
  assert.equal(leggi(s.calendario).due.stato, "programmato");
  assert.ok(existsSync(lock), "il lock dell'altro giro non si tocca");
  rmSync(lock);
});
