#!/usr/bin/env node
// 🏠🏠 AR-797 e AR-832 — IL CANCELLO VERO SI FERMA QUANDO UN PASSO NUOVO NASCE ROTTO SUL RUNNER.
//
// `cervello/due-case.mjs` è un passo del cancello. La sua prova di prima (`due-case.test.mjs`) copre il
// MOTORE: lancia il guardiano a mano. Il caso ⑥ dell'altro banco controllava l'aggancio leggendo il
// sorgente del cancello, e se la riga mancava ripiegava su una voce nel registro dei motivi: togliendo
// la riga che lo aggancia, restava verde. Misurato il 4/12, e il cancello alla riga dell'aggancio citava
// questo file, che non esisteva.
//
// Qui gira il cancello VERO (`cervello/cancello-lotto.mjs --veloce --json`) su un deposito finto col
// cervello vero dentro, e si legge il passo di due-case dal suo verdetto. Tre domande:
//   ① un lotto che aggiunge un passo SANO → il passo di due-case esce 0 (il freno sa diventare verde);
//   ② un lotto che aggiunge un passo che legge un file ignorato da git (verde qui, rosso sul runner,
//      è AR-506) → il passo di due-case esce 1 e il cancello è ok:false (il freno frena);
//   ③ AR-832: un passo che chiede a git com'era il deposito a LUGLIO esce 0 anche nella casa spoglia,
//      perché la casa porta la storia vera — non per il tampone ⚪.
// Togliere la riga dell'aggancio dal cancello rende rossi tutti e tre: il passo non c'è più.
//
// Si lancia con: node --test cervello/test/due-case-agganciato.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { verdettoDueCase } from "../due-case.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ENV = { ...process.env };
for (const k of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "DUE_CASE_DENTRO", "AD_REPO"]) delete ENV[k];

const git = (dir, args, env = {}) => {
  const r = spawnSync("git", args, { cwd: dir, encoding: "utf8", timeout: 120_000, env: { ...ENV, ...env } });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
};

/** La riga del cancello dopo cui il lotto finto aggiunge il suo passo. Non è quella di due-case:
 *  se l'aggancio sparisce, il passo finto entra lo stesso, e la prova misura l'aggancio, non l'innesto. */
const DOPO_QUESTA = `    passi.push(esegui("prove in bash senza esecutore (tetto)", "node", ["cervello/debito-prove-bash.mjs"]));`;

/**
 * Un deposito finto col cervello vero: una scheda sola nel cantiere (così il cancello arriva ai passi),
 * un commit di LUGLIO e un commit di base, origin/main sulla base. Poi il lotto: un passo nuovo nel
 * cancello e il suo script, committati come li vede il runner.
 */
function depositoConLotto(scriptDelPasso, { fileIgnorato = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "due-case-agganciato-"));
  cpSync(join(REPO, "cervello"), join(dir, "cervello"), {
    recursive: true,
    filter: (s) => !s.includes(`${"cervello"}/test`) && !s.includes(`${"cervello"}/vps`) && !/\/_tmp_/.test(s),
  });
  mkdirSync(join(dir, "cervello/test"), { recursive: true });
  writeFileSync(join(dir, "cervello/test/prova-finta.test.mjs"), "// AR-925 — il caso che dimostra questo difetto vive qui.\n");
  writeFileSync(join(dir, "cervello/mutanti.json"), `${JSON.stringify({ mutanti: [] }, null, 1)}\n`);
  writeFileSync(
    join(dir, "cervello/tetti-lotto.json"),
    `${JSON.stringify({ puntatori_popolazione: 1, puntatori_scollegati: 0, prova_con_or: 99, mutazione_mancante: 99, prova_debole: 999 }, null, 1)}\n`,
  );
  mkdirSync(join(dir, "MyCity-Vault/90-Memoria-AI/auto-coscienza"), { recursive: true });
  const cantiere = { difetti: [{ id: "AR-925", stato: "chiuso", gravita: "grave", titolo: "una scheda", verifica: { tipo: "comando", comando: "node cervello/test/prova-finta.test.mjs" } }] };
  writeFileSync(join(dir, "MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json"), `${JSON.stringify(cantiere, null, 1)}\n`);
  writeFileSync(join(dir, ".gitignore"), "cervello/_tmp_*\nnode_modules/\n");
  writeFileSync(join(dir, "LUGLIO.md"), "una riga scritta a luglio\n");

  git(dir, ["init", "-q", "-b", "main"]);
  git(dir, ["config", "user.email", "prova@example.com"]);
  git(dir, ["config", "user.name", "Prova"]);
  git(dir, ["config", "commit.gpgsign", "false"]);
  // Il commit di luglio: il passato che un passo può chiedere, e che una casa nata ieri non ha.
  git(dir, ["add", "LUGLIO.md"]);
  git(dir, ["commit", "-q", "--no-verify", "-m", "luglio"], { GIT_AUTHOR_DATE: "2026-07-01T10:00:00+02:00", GIT_COMMITTER_DATE: "2026-07-01T10:00:00+02:00" });
  git(dir, ["add", "-A"]);
  git(dir, ["commit", "-q", "--no-verify", "-m", "base"]);
  git(dir, ["update-ref", "refs/remotes/origin/main", git(dir, ["rev-parse", "HEAD"])]);

  // IL LOTTO: un passo nuovo nel cancello, e il suo script.
  const cancello = join(dir, "cervello/cancello-lotto.mjs");
  const testo = readFileSync(cancello, "utf8");
  if (!testo.includes(DOPO_QUESTA)) throw new Error("la riga d'innesto del lotto finto non c'è più nel cancello: aggiorna DOPO_QUESTA");
  writeFileSync(cancello, testo.replace(DOPO_QUESTA, `${DOPO_QUESTA}\n    passi.push(esegui("passo nuovo del lotto finto", "node", ["cervello/passo-del-lotto.mjs"]));`));
  writeFileSync(join(dir, "cervello/passo-del-lotto.mjs"), scriptDelPasso);
  git(dir, ["add", "-A"]);
  git(dir, ["commit", "-q", "--no-verify", "-m", "il lotto"]);
  // Il file che esiste solo qui: ignorato da git, quindi sul runner (e nella casa spoglia) non c'è.
  if (fileIgnorato) writeFileSync(join(dir, "cervello/_tmp_solo-qui.json"), "{}\n");
  return dir;
}

/** Il cancello VERO, e si legge quello che legge la CI: il verdetto e il passo di due-case. */
function cancelloVero(dir) {
  const r = spawnSync(process.execPath, [join(dir, "cervello/cancello-lotto.mjs"), "--veloce", "--json"], {
    cwd: dir,
    encoding: "utf8",
    timeout: 600_000,
    maxBuffer: 64 * 1024 * 1024,
    env: ENV,
  });
  let j;
  try {
    j = JSON.parse(r.stdout);
  } catch {
    throw new Error(`il cancello non ha prodotto JSON leggibile:\n${(r.stdout || "").slice(0, 800)}\n${(r.stderr || "").slice(0, 800)}`);
  }
  const passo = (j.passi || []).find((p) => String(p.comando).includes("due-case.mjs"));
  return { verdetto: j, passo };
}

const conDeposito = (script, opzioni, fn) => {
  const dir = depositoConLotto(script, opzioni);
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

const SANO = "process.exit(0);\n";
const LEGGE_UN_FILE_IGNORATO = `import { existsSync } from "node:fs";\nprocess.exit(existsSync("cervello/_tmp_solo-qui.json") ? 0 : 1);\n`;
// Passa dalla porta della storia (`storiaDelRepo`), come i passi che il tampone di AR-832 assolveva.
const CHIEDE_DI_LUGLIO = [
  `import { spawnSync } from "node:child_process";`,
  `import { storiaDelRepo } from "./storia-git.mjs";`,
  `if (!storiaDelRepo(process.cwd()).intera) process.exit(2);`,
  `const r = spawnSync("git", ["log", "-1", "--before=2026-07-15", "--format=%H"], { encoding: "utf8" });`,
  `process.exit(r.status === 0 && r.stdout.trim() ? 0 : 2);`,
  "",
].join("\n");

test("① un lotto con un passo SANO: il passo di due-case nel cancello VERO esce 0", () => {
  conDeposito(SANO, {}, (dir) => {
    const { passo } = cancelloVero(dir);
    assert.ok(passo, "due-case non è fra i passi del cancello: l'aggancio è sparito, e un controllo nuovo può nascere rotto senza che nessuno lo veda");
    assert.equal(passo.codice, 0, `su un passo sano deve uscire 0, uscito ${passo.codice}:\n${(passo.uscita || "").slice(0, 900)}`);
    assert.equal(passo.fallito, false);
    assert.equal(passo.cieco, false, "e non ⚪: ha guardato davvero il passo nuovo");
  });
});

test("② un lotto con un passo verde qui e rosso sul runner (AR-506): due-case esce 1 e il cancello si ferma", () => {
  conDeposito(LEGGE_UN_FILE_IGNORATO, { fileIgnorato: true }, (dir) => {
    // Il passo finto, qui, è verde: è la condizione che rende il difetto invisibile a chi lo scrive.
    const qui = spawnSync(process.execPath, ["cervello/passo-del-lotto.mjs"], { cwd: dir });
    assert.equal(qui.status, 0, "il passo del lotto deve essere verde in casa, o il caso non mette in scena il difetto");
    const { verdetto, passo } = cancelloVero(dir);
    assert.ok(passo, "due-case non è fra i passi del cancello: l'aggancio è sparito");
    assert.equal(passo.codice, 1, `il passo nasce rotto sul runner: due-case deve uscire 1, uscito ${passo.codice}:\n${(passo.uscita || "").slice(0, 900)}`);
    assert.equal(passo.fallito, true, "1 deve contare come fallito, o il freno non frena");
    assert.equal(verdetto.ok, false, "e il cancello non deve consegnare");
    assert.match(passo.uscita || "", /passo nuovo del lotto finto/, "l'accusa nomina il passo giusto");
  });
});

test("③ AR-832 — un passo che chiede di LUGLIO esce 0 nella casa spoglia: la casa porta la storia vera", () => {
  conDeposito(CHIEDE_DI_LUGLIO, {}, (dir) => {
    const qui = spawnSync(process.execPath, ["cervello/passo-del-lotto.mjs"], { cwd: dir });
    assert.equal(qui.status, 0, "in casa il commit di luglio c'è");
    const { passo } = cancelloVero(dir);
    assert.ok(passo, "due-case non è fra i passi del cancello");
    assert.equal(
      passo.codice,
      0,
      `con la storia vera nella casa spoglia il passo esce 0 anche lì: un ⚪ qui vorrebbe dire che la casa è tornata «nata ieri». Uscito ${passo.codice}:\n${(passo.uscita || "").slice(0, 900)}`,
    );
  });
});

test("AR-832 — con la storia VERA nella casa, il 2 di chi chiede del passato è un'accusa; il ⚪ resta solo senza", () => {
  assert.equal(verdettoDueCase({ casa: 0, spoglia: 2, chiedeIlPassato: true, storiaIntera: true }).esito, "nasce-rotto", "la casa ha la storia: il 2 racconta il runner, non la casa");
  assert.equal(verdettoDueCase({ casa: 0, spoglia: 2, chiedeIlPassato: true, storiaIntera: false }).esito, "non-misurato", "storia ricopiata a metà (clone superficiale): il tampone resta");
  assert.equal(verdettoDueCase({ casa: 0, spoglia: 2, chiedeIlPassato: true }).esito, "non-misurato", "non so com'è la storia: il tampone resta");
  assert.equal(verdettoDueCase({ casa: 0, spoglia: 1, chiedeIlPassato: true, storiaIntera: false }).esito, "nasce-rotto", "l'1 resta rosso per tutti");
});
