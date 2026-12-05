// Le prove del guardiano delle ore nel futuro (cervello/ora-non-futura.mjs).
// Nate dall'errore ripetuto del 5/12/2026: frontmatter con un'ora più avanti di quella vera («19:50» scritto alle 19:36).
// La mutazione che lo dimostra sta in cervello/mutanti.json (lezione L-2026-1205-01).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, utimesSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dataDichiarata, oraNelFuturo, controlla } from "../ora-non-futura.mjs";
import { msDaTimbro } from "../ora-piacenza.mjs";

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
    // anche un file scritto «prima» della sua data: l'ultima modifica viene spostata indietro di un'ora
    const unOraFa = (Date.now() - 3600000) / 1000;
    utimesSync(buono, unOraFa, unOraFa);
    execFileSync(process.execPath, [prog, dir], { stdio: "pipe" });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
