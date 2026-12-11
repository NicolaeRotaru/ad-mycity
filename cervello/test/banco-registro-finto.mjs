// Banco condiviso (11/12/2026, corsia «senior e stampo»): un repo finto pulito su cui il guardiano VERO del
// registro agenti esce verde. Le prove di AR-200, AR-584 e AR-1024 lo sporcano di una cosa sola alla volta e
// guardano il rosso arrivare fino al codice d'uscita. Stessa forma del banco di due-elenchi-un-solo-metro.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

export const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const REGISTRO = join(REPO, "cervello", "agent-registry-check.mjs");

/** Crea il repo finto e torna la sua cartella. `extra` = {percorso: testo} da aggiungere o sovrascrivere. */
export function creaRegistroFinto({ claude = "# Manuale\n", extra = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "mycity-registro-"));
  const scrivi = (rel, t) => { mkdirSync(join(dir, dirname(rel)), { recursive: true }); writeFileSync(join(dir, rel), t); };
  for (const [n, d] of [["alfa", "Usa per vendere ai negozi"], ["beta", "Usa per proteggere i dati"]]) {
    scrivi(`.claude/agents/${n}.md`, `---\nname: ${n}\ndescription: ${d}\ntools: Read\nmodel: sonnet\n---\n## 🚪 Quando chiamarmi\n${d}.\n\nCorpo.\n`);
  }
  scrivi("MyCity-Vault/07-Agenti/ORGANIGRAMMA.md", "- 🧪 **alfa** — vende.\n- 🔒 **beta** — protegge.\n");
  scrivi("MyCity-Vault/07-Agenti/AGENTI.md", "Mappa dei 2 senior: alfa, beta.\n");
  scrivi("MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md", "| alfa | ordini | 1 |\n| beta | incidenti | 0 |\n");
  scrivi("COMANDI.md", "# Comandi\n");
  scrivi("CLAUDE.md", claude);
  scrivi("cervello/sentinelle.md", "| Sentinella | soglia | chi | rimedio |\n");
  for (const [rel, t] of Object.entries(extra)) scrivi(rel, t);
  spawnSync("git", ["init", "-q"], { cwd: dir });
  spawnSync("git", ["add", "-A"], { cwd: dir });
  return dir;
}

export function togli(dir) {
  rmSync(dir, { recursive: true, force: true });
}

const leggiJson = (s) => { try { return JSON.parse(s); } catch { return null; } };

/** Lancia il guardiano vero sulla radice data, senza memoria collegata. */
export function lanciaRegistro(radice, env = {}) {
  const r = spawnSync(process.execPath, [REGISTRO, "--json"], {
    encoding: "utf8",
    env: { ...process.env, AGENT_REGISTRY_ROOT: radice, SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "", ...env },
  });
  return { rc: r.status, out: `${r.stdout}${r.stderr}`.slice(0, 2000), json: leggiJson(r.stdout) };
}

/** Come lanciaRegistro ma senza bloccare il processo (serve quando nello stesso processo gira un server). */
export function lanciaRegistroAsync(env = {}) {
  return new Promise((fatto) => {
    const p = spawn(process.execPath, [REGISTRO, "--json"], { env: { ...process.env, ...env } });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (rc) => fatto({ rc, out }));
  });
}
