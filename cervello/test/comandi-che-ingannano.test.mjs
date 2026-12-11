// AR-329 — ai comandi da incollare per Nicola finivano segnaposti travestiti da percorsi veri.
//
// Il 27/7 un `cd` su un percorso inventato è fallito in silenzio sul telefono di Nicola, e `nano` ha
// aperto un file omonimo fuori da MyCity. La regola sta in cervello/scrittura-umana.md; qui si prova il
// freno: `si-capisce.mjs`, il metro che si lancia su ogni bozza prima di consegnarla, la ferma.
// Le prove lanciano il comando VERO su bozze vere, compreso il documento già consegnato il 10/8 dove
// lo stesso errore si era ripresentato.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { comandiCheIngannano } from "../si-capisce.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = mkdtempSync(join(tmpdir(), "comandi-"));

function siCapisce(testo, nome) {
  const f = join(DIR, `${nome}.md`);
  writeFileSync(f, testo);
  return spawnSync(process.execPath, [join(REPO, "cervello/si-capisce.mjs"), f], { cwd: REPO, encoding: "utf8" });
}

const BOZZA = (comando) => `Ho sistemato il permesso.\n\n**Dettagli tecnici**\n\n\`\`\`bash\n${comando}\n\`\`\`\n`;

test("il comando del 27/7 ferma la bozza", () => {
  const r = siCapisce(BOZZA("cd /percorso/di/ad-mycity && nano .claude/settings.json"), "incidente");
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /percorso finto/);
});

test("le altre forme del segnaposto travestito, anche fra apici inversi nella prosa", () => {
  for (const c of [
    "nano /path/to/ad-mycity/.claude/settings.json",
    "cd /home/tuo-utente/ad-mycity && git pull",
    "cat /opt/esempio/registro.json",
  ]) {
    assert.ok(comandiCheIngannano(BOZZA(c)).some((x) => x.tipo === "comando-segnaposto"), `non visto: ${c}`);
  }
  const prosa = "Per sbloccare lancia `cd /percorso/della/repo && node cervello/giro.sh` dal server.";
  assert.ok(comandiCheIngannano(prosa).some((x) => x.tipo === "comando-segnaposto"), "il comando dentro la frase è incollabile uguale");
});

test("il percorso vero e il segnaposto impossibile da incollare passano", () => {
  // Il metro può fermare la bozza per altri motivi (è corta e tecnica): qui conta che NON la fermi per questo.
  assert.doesNotMatch(siCapisce(BOZZA("cd /opt/mycity/ad-mycity && nano .claude/settings.json"), "vero").stdout, /percorso finto|legali con &&/);
  assert.deepEqual(comandiCheIngannano(BOZZA("cd TUO_PERCORSO && nano .claude/settings.json")), []);
  assert.deepEqual(comandiCheIngannano(BOZZA("cd <cartella-del-repo> && git pull")), []);
  assert.deepEqual(comandiCheIngannano("Il file `cervello/percorso.mjs` decide il perimetro."), [], "un nome di file con la parola dentro non è un segnaposto");
});

test("un cd da solo su una riga, seguito da un altro comando, ferma la bozza: si legano con &&", () => {
  const separati = siCapisce(BOZZA("cd /opt/mycity/ad-mycity\nnano .claude/settings.json"), "separati");
  assert.equal(separati.status, 1, separati.stdout);
  assert.match(separati.stdout, /legali con &&/);
  assert.doesNotMatch(siCapisce(BOZZA("cd /opt/mycity/ad-mycity && nano .claude/settings.json"), "legati").stdout, /legali con &&/);
});

test("il documento consegnato il 10/8 aveva lo stesso errore, e il freno lo vede", () => {
  const vero = readFileSync(join(REPO, "consegne/sicurezza/2026-08-10-avvisi-permessi.md"), "utf8");
  if (!/\/percorso\/della\/repo/.test(vero)) return; // il documento è stato corretto: niente da riprovare
  const tipi = comandiCheIngannano(vero).map((x) => x.tipo);
  assert.ok(tipi.includes("comando-segnaposto"), "il cd sul percorso finto deve essere visto");
  assert.ok(tipi.includes("cd-senza-e-e"), "il cd da solo seguito da cp deve essere visto");
});
