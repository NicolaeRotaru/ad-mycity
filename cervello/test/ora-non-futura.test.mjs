// Le prove del guardiano delle ore nel futuro (cervello/ora-non-futura.mjs).
// Nate dall'errore ripetuto del 5/12/2026: frontmatter con un'ora più avanti di quella vera («19:50» scritto alle 19:36).
// La mutazione che lo dimostra sta in cervello/mutanti.json (lezione L-2026-1205-01).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, utimesSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dataDichiarata, oraNelFuturo, controlla } from "../ora-non-futura.mjs";
import { msDaTimbro, timbroOra } from "../ora-piacenza.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const doc = (data) => `---\ndata: ${data}\ntipo: riunione\n---\n\n# Titolo\n`;
const ADESSO = msDaTimbro("2026-12-05 19:46");

test("legge solo il «data» del frontmatter, con l'ora", () => {
  assert.equal(dataDichiarata(doc("2026-12-05 19:36")), "2026-12-05 19:36");
  assert.equal(dataDichiarata("---\ndata: 2026-12-05\n---\n"), null, "senza ora non c'è niente da misurare");
  assert.equal(dataDichiarata("# Titolo\n\ndata: 2026-12-05 23:59\n"), null, "fuori dal frontmatter non conta");
});

test("il caso vero del 5/12: «19:50» in un file scritto alle 19:36 è rosso, anche guardato alle 20:00", () => {
  const scrittoAlle = msDaTimbro("2026-12-05 19:36");
  const r = oraNelFuturo({ testo: doc("2026-12-05 19:50"), mtimeMs: scrittoAlle, adessoMs: msDaTimbro("2026-12-05 20:00") });
  assert.ok(r, "deve accorgersene");
  assert.equal(r.oltre, "ultima modifica");
  assert.equal(r.minuti, 14);
});

test("un'ora più avanti di adesso è rossa", () => {
  const r = oraNelFuturo({ testo: doc("2026-12-05 20:05"), mtimeMs: undefined, adessoMs: ADESSO });
  assert.ok(r);
  assert.equal(r.oltre, "adesso");
});

test("l'ora giusta, o un minuto avanti per un arrotondamento, passa", () => {
  assert.equal(oraNelFuturo({ testo: doc("2026-12-05 19:36"), mtimeMs: msDaTimbro("2026-12-05 19:36"), adessoMs: ADESSO }), null);
  assert.equal(oraNelFuturo({ testo: doc("2026-12-05 19:38"), mtimeMs: msDaTimbro("2026-12-05 19:36"), adessoMs: ADESSO }), null);
  assert.equal(oraNelFuturo({ testo: doc("2026-11-30 08:00"), mtimeMs: ADESSO, adessoMs: ADESSO }), null);
});

test("da riga di comando: rosso con un file sbagliato, verde con quelli giusti", () => {
  const dir = mkdtempSync(join(tmpdir(), "ora-futura-"));
  try {
    const buono = join(dir, "buono.md"), cattivo = join(dir, "cattivo.md");
    writeFileSync(buono, doc("2026-12-01 10:00"));
    writeFileSync(cattivo, doc("2099-01-01 10:00"));
    assert.equal(controlla([dir], { adessoMs: Date.now() }).sbagliati.length, 1);
    const prog = join(QUI, "..", "ora-non-futura.mjs");
    let codice = 0;
    try { execFileSync(process.execPath, [prog, dir], { stdio: "pipe" }); } catch (e) { codice = e.status; }
    assert.equal(codice, 1, "un'ora nel futuro deve dare exit 1");
    rmSync(cattivo);
    // un file con una data passata e un'ultima modifica di un'ora fa resta verde
    const unOraFa = (Date.now() - 3600000) / 1000;
    utimesSync(buono, unOraFa, unOraFa);
    execFileSync(process.execPath, [prog, dir], { stdio: "pipe" });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

const PROG = join(QUI, "..", "ora-non-futura.mjs");
const esce = (args, opz = {}) => { try { execFileSync(process.execPath, [PROG, ...args], { stdio: "pipe", ...opz }); return 0; } catch (e) { return e.status; } };

test("da riga di comando: l'ora già passata ma dopo l'ultima modifica è rossa (il caso del 5/12 guardato più tardi)", () => {
  // Collaudo del 5/12, D3a: se controlla() non passasse l'ultima modifica, questo file uscirebbe verde.
  const dir = mkdtempSync(join(tmpdir(), "ora-futura-"));
  try {
    const f = join(dir, "voce.md");
    writeFileSync(f, doc(timbroOra(new Date(Date.now() - 30 * 60000))));
    const unOraFa = (Date.now() - 60 * 60000) / 1000;
    utimesSync(f, unOraFa, unOraFa);
    assert.equal(esce([dir]), 1, "data 30 minuti fa, file toccato un'ora fa: deve essere rosso");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("quattro minuti oltre l'ultima modifica sono già rossi (SCALETTA «17:45» scritta alle 17:40)", () => {
  // Collaudo del 5/12, D3b: con la tolleranza alzata a 10 minuti questo passerebbe.
  const r = oraNelFuturo({ testo: doc("2026-12-05 17:44"), mtimeMs: msDaTimbro("2026-12-05 17:40"), adessoMs: msDaTimbro("2026-12-05 20:00") });
  assert.ok(r, "4 minuti oltre: rosso");
  assert.equal(r.minuti, 4);
});

test("un percorso con una lettera accentata viene letto anche quando la lista la dà git", () => {
  // Collaudo del 5/12, D1: senza -z git metteva il nome fra virgolette e il file veniva saltato in silenzio.
  const dir = mkdtempSync(join(tmpdir(), "ora-futura-git-"));
  try {
    execFileSync("git", ["init", "-q", dir], { stdio: "pipe" });
    mkdirSync(join(dir, "attività"));
    writeFileSync(join(dir, "attività", "x.md"), doc("2099-01-01 10:00"));
    const r = controlla([], { radice: dir, adessoMs: Date.now() });
    assert.equal(r.sbagliati.length, 1, "il file accentato deve essere letto e trovato");
    assert.equal(r.saltati.length, 0);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("zero file con un'ora da controllare non è un verde: esce 2", () => {
  // Collaudo del 5/12, D2.
  const dir = mkdtempSync(join(tmpdir(), "ora-futura-vuota-"));
  try {
    assert.equal(esce([dir]), 2, "cartella vuota");
    writeFileSync(join(dir, "senza-data.md"), "---\ntipo: nota\n---\n\n# Titolo\n");
    assert.equal(esce([dir]), 2, "file senza data");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("una data dopo 3100 caratteri di frontmatter viene ancora letta", () => {
  // Secondo collaudo del 5/12: con la lettura ridotta a 3000 caratteri questa data sparirebbe.
  const lungo = "---\nnota: " + "x".repeat(3100) + "\ndata: 2099-01-01 10:00\n---\n";
  assert.equal(dataDichiarata(lungo), "2099-01-01 10:00");
  const dir = mkdtempSync(join(tmpdir(), "ora-futura-lungo-"));
  try {
    writeFileSync(join(dir, "lungo.md"), lungo);
    assert.equal(controlla([dir], { adessoMs: Date.now() }).sbagliati.length, 1, "letto dal file, non solo dal testo");
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("legge anche BOM, «Data :» maiuscolo con lo spazio e l'ora a una cifra", () => {
  assert.equal(dataDichiarata("\uFEFF" + doc("2026-12-05 19:36")), "2026-12-05 19:36");
  assert.equal(dataDichiarata("---\nData : 2026-12-05 9:50\n---\n"), "2026-12-05 09:50");
});
