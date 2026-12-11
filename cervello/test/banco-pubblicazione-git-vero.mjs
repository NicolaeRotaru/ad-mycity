// Banco condiviso dalle prove della catena di pubblicazione (AR-396 · AR-737 · AR-738).
//
// PERCHÉ UN GIT VERO. Le prove di prima usavano un `git` finto che rispondeva a comando: contava le
// domande sul ramo e diceva «main» alla prima e «HEAD» alla seconda. Così lo stacco di HEAD non era
// legato al rebase ma al numero d'ordine della domanda, e spostare il controllo in un punto
// sbagliato lasciava la prova verde (ricontrollo del 4/12 su AR-396). Qui git è quello vero, con un
// remoto vero (un deposito «bare» in una cartella temporanea): rebase, conflitti, push e
// fast-forward si comportano come sul server.
//
// LE SOLE TRE COSE FINTE, ognuna è un caso che sul server capita da solo e in laboratorio no:
//   · BANCO_ABORT_FALLISCE=1   → `git rebase --abort` esce 128 SENZA annullare: l'albero resta a metà
//                                rebase (il server l'ha stampato: «rebase rc=1, abort rc=128»).
//   · BANCO_STACCA_DOPO_REBASE=1 → subito DOPO un rebase riuscito qualcun altro stacca HEAD (una
//                                sessione o un copione che lavora nella stessa cartella). È legato al
//                                rebase, non al numero di domande: prima del rebase HEAD è su main.
//   · il registro: ogni push annota se in quel momento c'era un rebase in corso e dove stava HEAD.
// Tutto il resto passa al git vero.

import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_AD = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const GIT_VERO = execFileSync("bash", ["-c", "command -v git"], { encoding: "utf8" }).trim();

/** I copioni che l'allineamento carica davvero, copiati com'è oggi il repo. */
const COPIONI = [
  "cervello/vps/aggiorna-cervello.sh",
  "cervello/allineamento-esito.sh",
  "cervello/gate-pubblicazione.sh",
  "cervello/esito-scrittura.mjs",
  "cervello/ora-piacenza.mjs",
  "cervello/scritture-a-rischio.mjs",
  "cervello/riconcilia-perimetro.mjs",
];

export const ARCHIVIO = "MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json";

// L'auto-fix FINTO: fa quello che fa il vero (riscrive l'archivio dei difetti, che la riconciliazione
// poi committa e il ciclo di push finale pubblica). Se il banco lo chiede, simula anche un altro
// pubblicatore che nello stesso momento spinge su main una modifica allo STESSO archivio: è la gara
// che porta il rebase del push finale in conflitto.
const AUTO_FIX_FINTO = `import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const F = ${JSON.stringify(ARCHIVIO)};
writeFileSync(F, JSON.stringify({ difetti: [{ id: "AR-1", stato: "chiuso", da: "riconciliazione del server" }] }, null, 2) + "\\n");
const altro = process.env.BANCO_ALTRO_CLONE;
if (altro) {
  const git = (...a) => execFileSync(process.env.BANCO_GIT_VERO, a, { cwd: altro, stdio: "ignore" });
  writeFileSync(altro + "/" + F, JSON.stringify({ difetti: [{ id: "AR-1", stato: "aperto", da: "un altro pubblicatore" }] }, null, 2) + "\\n");
  git("commit", "-qam", "un altro pubblicatore scrive lo stesso archivio");
  git("push", "-q", "origin", "HEAD:main");
}
`;

const GIT_DEL_BANCO = `#!/usr/bin/env bash
REAL="\${BANCO_GIT_VERO:?}"; LOG="\${BANCO_LOG:?}"
a=("$@"); i=0
while [ "$i" -lt "\${#a[@]}" ]; do
  case "\${a[$i]}" in -c|-C) i=$((i + 2)) ;; -*) i=$((i + 1)) ;; *) break ;; esac
done
sub="\${a[$i]:-}"; nxt="\${a[$((i + 1))]:-}"
if [ "$sub" = rebase ] && [ "$nxt" = --abort ]; then
  echo "ABORT" >> "$LOG"
  if [ "\${BANCO_ABORT_FALLISCE:-0}" = 1 ]; then echo "error: could not abort (banco)" >&2; exit 128; fi
  exec "$REAL" "$@"
fi
if [ "$sub" = push ]; then
  ic=0
  for d in rebase-merge rebase-apply; do
    p="$("$REAL" rev-parse --git-path "$d" 2>/dev/null)"; [ -n "$p" ] && [ -d "$p" ] && ic=1
  done
  echo "PUSH in_corso=$ic head=$("$REAL" rev-parse --abbrev-ref HEAD 2>/dev/null) verso=\${a[$((\${#a[@]} - 1))]}" >> "$LOG"
  exec "$REAL" "$@"
fi
if [ "$sub" = rebase ] && [ "$nxt" = FETCH_HEAD ]; then
  "$REAL" "$@"; rc=$?
  echo "REBASE rc=$rc" >> "$LOG"
  if [ "$rc" = 0 ] && [ "\${BANCO_STACCA_DOPO_REBASE:-0}" = 1 ]; then
    "$REAL" checkout -q --detach && echo "STACCATO" >> "$LOG"
  fi
  exit "$rc"
fi
exec "$REAL" "$@"
`;

const g = (cwd, ...args) => execFileSync(GIT_VERO, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

/**
 * Monta: un remoto «bare» con main, il clone del server, e un secondo clone («altro») che fa la
 * parte degli altri pubblicatori. Il server parte pulito e sul ramo main.
 */
export function banco() {
  const base = mkdtempSync(join(tmpdir(), "pubblicazione-vera-"));
  const origin = join(base, "origin.git");
  const semina = join(base, "semina");
  const server = join(base, "server");
  const altro = join(base, "altro");
  const bin = join(base, "bin");
  const log = join(base, "git.log");

  execFileSync(GIT_VERO, ["init", "-q", "--bare", "-b", "main", origin]);
  execFileSync(GIT_VERO, ["init", "-q", "-b", "main", semina]);
  for (const d of [semina]) {
    g(d, "config", "user.email", "t@t");
    g(d, "config", "user.name", "t");
  }
  const scrivi = (radice, rel, testo) => {
    mkdirSync(dirname(join(radice, rel)), { recursive: true });
    writeFileSync(join(radice, rel), testo);
  };
  for (const rel of COPIONI) {
    mkdirSync(dirname(join(semina, rel)), { recursive: true });
    copyFileSync(join(REPO_AD, rel), join(semina, rel));
  }
  scrivi(semina, "cervello/auto-fix.mjs", AUTO_FIX_FINTO);
  scrivi(semina, "cervello/worker.sh", "v1\n");
  scrivi(semina, "MyCity-Vault/90-Memoria-AI/STATO.md", "base\n");
  scrivi(semina, ARCHIVIO, `${JSON.stringify({ difetti: [{ id: "AR-1", stato: "aperto" }] }, null, 2)}\n`);
  g(semina, "add", "-A");
  g(semina, "commit", "-q", "-m", "base");
  g(semina, "push", "-q", origin, "HEAD:main");

  for (const d of [server, altro]) {
    execFileSync(GIT_VERO, ["clone", "-q", "--branch", "main", origin, d]);
    g(d, "config", "user.email", "t@t");
    g(d, "config", "user.name", "t");
  }

  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "git"), GIT_DEL_BANCO);
  // Da root il copione si ri-lancia via sudo come utente del server: qui ci presentiamo non-root.
  writeFileSync(join(bin, "id"), '#!/usr/bin/env bash\n[ "${1:-}" = -un ] && { echo tester; exit 0; }\nexec /usr/bin/id "$@"\n');
  chmodSync(join(bin, "git"), 0o755);
  chmodSync(join(bin, "id"), 0o755);
  writeFileSync(log, "");

  return {
    base,
    origin,
    server,
    altro,
    bin,
    log,
    g,
    scrivi,
    testaRemota: () => g(origin, "rev-parse", "main").trim(),
    oggettoRemoto: () => g(origin, "log", "-1", "--format=%s", "main").trim(),
    registro: () => readFileSync(log, "utf8").split("\n").filter(Boolean),
    /** I push che il copione ha tentato verso main (il ramo di salvataggio è un'altra cosa). */
    pushSuMain: () => readFileSync(log, "utf8").split("\n").filter((r) => r.startsWith("PUSH ") && / verso=HEAD:main$/.test(r)),
    ambiente: (extra = {}) => ({
      ...process.env,
      PATH: `${bin}:${process.env.PATH}`,
      BANCO_GIT_VERO: GIT_VERO,
      BANCO_LOG: log,
      ...extra,
    }),
    pulisci: () => rmSync(base, { recursive: true, force: true }),
  };
}

/** Fa girare il copione VERO di allineamento dentro il clone del server. */
export function lanciaAllineamento(b, extra = {}) {
  const r = spawnSync("bash", ["cervello/vps/aggiorna-cervello.sh"], {
    cwd: b.server,
    encoding: "utf8",
    timeout: 120_000,
    env: b.ambiente({
      REPO: b.server,
      GIT_BRANCH: "main",
      GIT_REMOTE_URL: b.origin,
      GIT_PUSH_TOKEN: "finto",
      GIT_REPO: "finto/finto",
      AGGIORNA_SKIP_RESTART: "1",
      GIT_NET_TIMEOUT: "20",
      ...extra,
    }),
  });
  return { status: r.status, out: r.stdout || "", tutto: `${r.stdout || ""}${r.stderr || ""}` };
}
