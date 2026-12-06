// La squadra disegnata nell'ufficio del Pannello (/ufficio) viene da .claude/agents e da AGENTI.md.
// Nate dal collaudo del 6/12: rompendo la lettura dei membri, 78 senior finivano in «Senza squadra» e
// nessuna prova diventava rossa; una cartella vuota riscriveva una squadra di zero persone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { genera } from "../genera-squadra-ufficio.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(QUI, "..", "genera-squadra-ufficio.mjs");

function cartella(agenti, organigramma) {
  const dir = mkdtempSync(join(tmpdir(), "squadra-"));
  mkdirSync(join(dir, "agents"));
  for (const [file, testo] of Object.entries(agenti)) writeFileSync(join(dir, "agents", file), testo);
  writeFileSync(join(dir, "AGENTI.md"), organigramma);
  return { agenti: join(dir, "agents"), organigramma: join(dir, "AGENTI.md") };
}
const agente = (nome) => `---\nname: ${nome}\ndescription: Usa per ${nome}.\n---\n`;
const ORG = "## 🗂️ Organigramma\n\n**Engineering:**\n- **tech** — fix\n- **qa** — prove\n\n- 💼 **Vendite:** vendite\n\n## Dettaglio nucleo\n";

test("squadra.json nel repo è quello che il generatore produce oggi (gira anche nella CI)", () => {
  const r = spawnSync(process.execPath, [SCRIPT, "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});

test("le due forme dell'organigramma mettono ognuno nella sua stanza; chi manca va in «Senza squadra»", () => {
  const f = cartella({ "tech.md": agente("tech"), "qa.md": agente("qa"), "vendite.md": agente("vendite"), "dpo.md": agente("dpo") }, ORG);
  const s = genera(f.agenti, f.organigramma);
  const dove = Object.fromEntries(s.stanze.flatMap((st) => st.membri.map((m) => [m.nome, st.titolo])));
  assert.equal(dove.tech, "Engineering");
  assert.equal(dove.qa, "Engineering");
  assert.equal(dove.vendite, "Vendite");
  assert.equal(dove.dpo, "Senza squadra");
  assert.equal(s.totale, 4);
});

test("una cartella vuota o un nome che non torna fermano il generatore invece di riscrivere la squadra", () => {
  const vuota = cartella({}, ORG);
  assert.throws(() => genera(vuota.agenti, vuota.organigramma), /nessun senior/);
  const storto = cartella({ "tech.md": agente("tecnico") }, ORG);
  assert.throws(() => genera(storto.agenti, storto.organigramma), /frontmatter/);
});
