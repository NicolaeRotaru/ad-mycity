#!/usr/bin/env node
// 🧭 IL CONTO DELLE SKILL DICE A QUALE DOMANDA RISPONDE — AR-729.
//
// LA STORIA. Da AR-701 il guardiano delle capacità conta le skill che il REPO dichiara (tracciate in
// git), non quelle sul disco: giusto, perché il verdetto non deve cambiare con la macchina su cui
// gira. Ma `.gitignore` esclude `.claude/skills/*` tranne poche eccezioni, e il referto diceva solo
// il numero. Il lettore vedeva «5» (oggi 16) con 81 cartelle sul disco e doveva indovinare perché:
// un numero giusto che risponde a una domanda diversa da quella che ci si fa.
//
// COSA PROVA:
//   ① la funzione pura dice «N su T, le altre K non appartengono al repo», e cosa succede al buio;
//   ② il guardiano vero mette quella frase e quei numeri nel referto, e tornano col conto di git e
//      del disco fatto qui per conto nostro;
//   ③ il caso scomodo: una cartella-skill depositata dall'ambiente fa salire SOLO il conto «fuori dal
//      repo» — il numero delle skill e il drift restano fermi (AR-701 non si disfa).
//
// Uso: node cervello/test/skill-fuori-dal-repo-dichiarate.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { dichiarazioneSkill, refertoCapacita } from "../guardiano-capacita.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");
const SKILLS = join(REPO, ".claude", "skills");
const INTRUSA = join(SKILLS, "zzz-intrusa-ar729");

const AMBIENTE = { ...process.env };
delete AMBIENTE.SUPABASE_URL;
delete AMBIENTE.SUPABASE_SERVICE_KEY;

function guardiano() {
  const r = spawnSync(process.execPath, [join(REPO, "cervello/guardiano-capacita.mjs"), "--json"], {
    cwd: REPO,
    env: AMBIENTE,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  assert.notEqual(r.status, null, `il guardiano non è partito: ${r.error?.message}`);
  return JSON.parse(r.stdout);
}

function skillTracciate() {
  const r = spawnSync("git", ["ls-files", "-z", "--", ".claude/skills"], { cwd: REPO, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const nomi = new Set();
  for (const p of r.stdout.split("\0")) {
    const m = /^\.claude\/skills\/([^/]+)\//.exec(p);
    if (m) nomi.add(m[1]);
  }
  return nomi;
}

const cartelleSulDisco = () =>
  readdirSync(SKILLS, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

test("① la frase dice quante ne dichiara il repo, su quante, e che le altre non gli appartengono", () => {
  const d = dichiarazioneSkill({ tracciate: ["a", "b"], sulDisco: ["a", "b", "c", "d"] });
  assert.equal(d.n_repo, 2);
  assert.equal(d.n_disco, 4);
  assert.deepEqual(d.fuori, ["c", "d"]);
  assert.ok(d.nota.startsWith("2 su 4: le altre 2 "), d.nota);
  assert.ok(d.nota.includes("non appartengono al repo"), d.nota);
  assert.ok(d.nota.includes("scelta di Nicola"), "la decisione resta sua, e il referto lo dice");

  const tutte = dichiarazioneSkill({ tracciate: ["a", "b"], sulDisco: ["b", "a"] });
  assert.deepEqual(tutte.fuori, []);
  assert.ok(tutte.nota.includes("tutte dichiarate dal repo"), tutte.nota);

  // Una tracciata che sul disco manca non fa sparire niente: il totale è l'unione.
  const mancante = dichiarazioneSkill({ tracciate: ["a", "b"], sulDisco: ["a", "x"] });
  assert.ok(mancante.nota.startsWith("2 su 3: le altre 1 "), mancante.nota);

  const buio = dichiarazioneSkill({ tracciate: ["a"], sulDisco: null });
  assert.equal(buio.n_disco, null, "disco illeggibile: un numero, no");
  assert.ok(buio.nota.includes("non so quante altre"), buio.nota);
});

test("① il referto ha le stesse chiavi anche quando non ha potuto misurare", () => {
  const cieco = refertoCapacita({ quando: "x", verdetto: { stato: "cieco" } });
  for (const k of ["n_skill_sul_disco", "skill_fuori_dal_repo", "nota_skill"]) {
    assert.ok(k in cieco, `manca ${k} nel referto del cieco`);
    assert.equal(cieco[k], null);
  }
});

test("② il guardiano vero scrive la frase nel referto, e i numeri tornano con git e col disco", () => {
  const dati = guardiano();
  const repo = skillTracciate();
  const disco = cartelleSulDisco();
  const fuori = disco.filter((n) => !repo.has(n)).length;
  const totale = new Set([...repo, ...disco]).size;
  assert.equal(dati.n_skill, repo.size, "il conto delle skill resta quello del repo");
  assert.equal(dati.n_skill_sul_disco, disco.length);
  assert.equal(dati.skill_fuori_dal_repo, fuori);
  if (fuori) assert.ok(dati.nota_skill.startsWith(`${repo.size} su ${totale}: le altre ${fuori} `), dati.nota_skill);
  else assert.ok(dati.nota_skill.includes("tutte dichiarate dal repo"), dati.nota_skill);
});

test("③ una cartella depositata dall'ambiente muove SOLO il conto «fuori dal repo»", () => {
  assert.equal(existsSync(INTRUSA), false, "la cartella di prova esisteva già: qualcuno non ha pulito");
  const prima = guardiano();
  mkdirSync(INTRUSA, { recursive: true });
  writeFileSync(join(INTRUSA, "SKILL.md"), "---\nname: zzz-intrusa-ar729\ndescription: depositata dall'ambiente\n---\n");
  try {
    const dopo = guardiano();
    assert.equal(dopo.n_skill, prima.n_skill, "il conto del repo non si muove (AR-701)");
    assert.equal(dopo.drift_totale, prima.drift_totale, "il drift non si muove (AR-701)");
    assert.equal(dopo.skill_fuori_dal_repo, prima.skill_fuori_dal_repo + 1, "la cartella nuova è dichiarata fuori dal repo");
    assert.equal(dopo.n_skill_sul_disco, prima.n_skill_sul_disco + 1);
    assert.ok(dopo.nota_skill.includes(`le altre ${prima.skill_fuori_dal_repo + 1} `), dopo.nota_skill);
  } finally {
    rmSync(INTRUSA, { recursive: true, force: true });
  }
});
