#!/usr/bin/env node
// R04 · «Lo script di installazione del server riporta indietro il repo senza guardare se c'è lavoro
// non salvato».
//
// IL FATTO. In cervello/vps/setup.sh, quando il repo c'è già, il codice si riallinea con
// `git checkout -f` e `git reset --hard origin/<ramo>`: la memoria scritta e non committata sparisce.
//
// COME SI PROVA. setup.sh intero non si può lanciare in una prova (crea utenti, installa pacchetti,
// scrive in /opt). Si esegue il SUO blocco del riallineamento, quello che comincia con
// `if [ -d "$APP_DIR/.git" ]; then` e finisce col primo `fi` in colonna zero, su un repo git
// temporaneo: un origin nudo, una copia di lavoro con memoria scritta e non salvata, e l'origin più
// avanti di un commit. Poi si guarda una cosa sola: la memoria esiste ancora da qualche parte
// (nella cartella o nella stash) e il codice si è riallineato?
// La variante scomoda è quella del server: HOME vuota, nessuna identità git configurata.
//
// NON-VACUITÀ. Col blocco com'era (fetch, checkout -f, reset --hard) la modifica a STATO.md sparisce:
// il primo caso e l'ultimo diventano rossi.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SETUP = join(REPO, "cervello", "vps", "setup.sh");
const MODULO = join(REPO, "cervello", "scritture-a-rischio.mjs");
const SPORCO = "scritto dall'AD alle 03:10, non ancora salvato\n";
const NUOVO = "appunto nuovo del giro\n";

/** Il blocco del riallineamento, preso dal setup.sh vero. */
function bloccoRiallineamento() {
  const righe = readFileSync(SETUP, "utf8").split("\n");
  const inizio = righe.findIndex((r) => r === 'if [ -d "$APP_DIR/.git" ]; then');
  assert.ok(inizio >= 0, "in setup.sh non trovo il blocco del riallineamento");
  const fine = righe.findIndex((r, i) => i > inizio && r === "fi");
  assert.ok(fine > inizio, "il blocco del riallineamento non si chiude");
  const blocco = righe.slice(inizio, fine + 1).join("\n");
  // La prova lancia questo testo: non deve poter toccare niente fuori dalla cartella temporanea.
  assert.doesNotMatch(blocco, /\/opt|chown|sudo|\brm\s/, "il blocco del riallineamento fa più che usare git sul repo: la prova non lo lancia");
  return blocco;
}

const ambienteBase = (home) => {
  const env = { ...process.env, HOME: home, GIT_CONFIG_NOSYSTEM: "1", GIT_TERMINAL_PROMPT: "0" };
  for (const k of Object.keys(env)) if (/^GIT_(AUTHOR|COMMITTER)_|^EMAIL$|^GIT_DIR$|^GIT_WORK_TREE$/.test(k)) delete env[k];
  return env;
};

function git(cwd, args, env) {
  const r = spawnSync("git", ["-c", "user.name=fixture", "-c", "user.email=fixture@prova.invalid", ...args], { cwd, encoding: "utf8", env });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout;
}

/** Un origin nudo, una copia di lavoro clonata prima, e l'origin più avanti di un commit sul codice. */
function preparaServer({ sporca = true } = {}) {
  const radice = mkdtempSync(join(tmpdir(), "r04-setup-"));
  const home = join(radice, "home");
  mkdirSync(home);
  const env = ambienteBase(home);
  const origin = join(radice, "origin.git");
  spawnSync("git", ["init", "-q", "--bare", "-b", "main", origin], { env });
  const seme = join(radice, "seme");
  git(radice, ["clone", "-q", origin, seme], env);
  mkdirSync(join(seme, "cervello"), { recursive: true });
  mkdirSync(join(seme, "MyCity-Vault"), { recursive: true });
  copyFileSync(MODULO, join(seme, "cervello", "scritture-a-rischio.mjs"));
  writeFileSync(join(seme, "MyCity-Vault", "STATO.md"), "v1\n");
  writeFileSync(join(seme, "codice.txt"), "c1\n");
  git(seme, ["add", "-A"], env);
  git(seme, ["commit", "-qm", "primo"], env);
  git(seme, ["push", "-q", "origin", "HEAD:main"], env);
  const app = join(radice, "app");
  git(radice, ["clone", "-q", origin, app], env);
  writeFileSync(join(seme, "codice.txt"), "c2\n");
  git(seme, ["commit", "-qam", "il codice va avanti"], env);
  git(seme, ["push", "-q", "origin", "HEAD:main"], env);
  if (sporca) {
    writeFileSync(join(app, "MyCity-Vault", "STATO.md"), SPORCO);
    writeFileSync(join(app, "MyCity-Vault", "nuovo.md"), NUOVO);
  }
  return { radice, app, origin, env };
}

function riallinea({ app, origin, env }, { PATH = env.PATH } = {}) {
  return spawnSync("bash", ["-c", `set -euo pipefail\n${bloccoRiallineamento()}\n`], {
    encoding: "utf8",
    env: { ...env, PATH, APP_DIR: app, CLONE_URL: origin, REPO_BRANCH: "main" },
    timeout: 60_000,
  });
}

/** Il contenuto di un file della copia di lavoro: dalla cartella, o dalla stash più recente. */
function ritrova(app, env, percorso) {
  if (existsSync(join(app, percorso))) {
    const t = readFileSync(join(app, percorso), "utf8");
    if (t === SPORCO || t === NUOVO) return t;
  }
  const stash = spawnSync("git", ["stash", "list"], { cwd: app, encoding: "utf8", env }).stdout.trim();
  if (!stash) return null;
  for (const ref of ["stash@{0}", "stash@{0}^3"]) {
    const r = spawnSync("git", ["show", `${ref}:${percorso}`], { cwd: app, encoding: "utf8", env });
    if (r.status === 0 && (r.stdout === SPORCO || r.stdout === NUOVO)) return r.stdout;
  }
  return null;
}

test("memoria scritta e non salvata: il riallineamento la mette da parte, e il codice si riallinea", () => {
  const s = preparaServer();
  const r = riallinea(s);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(ritrova(s.app, s.env, "MyCity-Vault/STATO.md"), SPORCO, `la modifica a STATO.md è sparita\n${r.stdout}\n${r.stderr}`);
  assert.equal(ritrova(s.app, s.env, "MyCity-Vault/nuovo.md"), NUOVO, "il file nuovo è sparito");
  assert.equal(readFileSync(join(s.app, "codice.txt"), "utf8"), "c2\n", "il codice non si è riallineato");
  const lista = spawnSync("git", ["stash", "list"], { cwd: s.app, encoding: "utf8", env: s.env }).stdout;
  assert.match(lista, /memoria non salvata/, "la stash deve avere un nome che si capisce");
});

test("albero pulito: niente stash e il codice si riallinea (il freno non blocca tutto per stare tranquillo)", () => {
  const s = preparaServer({ sporca: false });
  const r = riallinea(s);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(readFileSync(join(s.app, "codice.txt"), "utf8"), "c2\n");
  assert.equal(spawnSync("git", ["stash", "list"], { cwd: s.app, encoding: "utf8", env: s.env }).stdout.trim(), "");
});

/** Una cartella di comandi finta: i link ai programmi veri che il blocco usa, e `node` solo se richiesto. */
function cartellaComandi({ conNode }) {
  const dir = mkdtempSync(join(tmpdir(), "r04-bin-"));
  const dove = (nome) => {
    const r = spawnSync("bash", ["-c", `command -v ${nome}`], { encoding: "utf8" });
    return r.status === 0 ? r.stdout.trim().split("\n")[0] : null;
  };
  for (const nome of ["git", "date", "sh", "bash", "cat", "sed", "env"]) {
    const vero = dove(nome);
    if (vero && isAbsolute(vero)) symlinkSync(vero, join(dir, nome));
  }
  if (conNode) symlinkSync(process.execPath, join(dir, "node"));
  return dir;
}

test("senza node la decisione non c'è: vale il caso prudente, e la memoria si mette da parte lo stesso", () => {
  const senza = cartellaComandi({ conNode: false });
  assert.ok(!existsSync(join(senza, "node")), "la cartella finta non deve avere node");
  assert.ok(existsSync(join(senza, "git")), "la cartella finta deve avere git");
  const s = preparaServer();
  const r = riallinea(s, { PATH: senza });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(ritrova(s.app, s.env, "MyCity-Vault/STATO.md"), SPORCO, `senza node la modifica è sparita\n${r.stderr}`);
  assert.equal(readFileSync(join(s.app, "codice.txt"), "utf8"), "c2\n");
});

test("con node nel PATH finto il riallineamento regge uguale (la cartella finta basta al blocco)", () => {
  const con = cartellaComandi({ conNode: true });
  const s = preparaServer();
  const r = riallinea(s, { PATH: con });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(ritrova(s.app, s.env, "MyCity-Vault/STATO.md"), SPORCO, `con node la modifica è sparita\n${r.stderr}`);
  assert.equal(readFileSync(join(s.app, "codice.txt"), "utf8"), "c2\n");
});

test("se mettere da parte non riesce, il codice NON si riallinea e la memoria resta nella cartella", () => {
  const s = preparaServer();
  // Un ref che occupa il posto di refs/stash: la stash non si può salvare.
  git(s.app, ["update-ref", "refs/stash/blocco", "HEAD"], s.env);
  const r = riallinea(s);
  assert.equal(readFileSync(join(s.app, "MyCity-Vault", "STATO.md"), "utf8"), SPORCO, `la memoria è stata buttata\n${r.stderr}`);
  assert.equal(readFileSync(join(s.app, "codice.txt"), "utf8"), "c1\n", "con la memoria non messa da parte il codice non doveva muoversi");
  assert.match(r.stderr, /NON si riallinea/);
});
