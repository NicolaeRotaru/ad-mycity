#!/usr/bin/env node
// 🎬 LE PROVE DEI VIDEO GIRANO NELLA CI — uno dei sei freni firmati da Nicola il 5/12/2026.
//
// PERCHÉ ESISTE. Il 4/12 `creativi/studio-social/controlla-reel.mjs` è passato alla versione 3. Misurava
// la durata dell'audio in 11,98 secondi invece di 12, e la prova finta del generatore
// (`creativi/generatore/test/generatore.test.mjs`) è diventata rossa. In automatico non se n'è accorto
// nessuno: nessun workflow citava `creativi/`, e la suite del cervello lancia solo `cervello/test/`.
// Catalogo delle scorciatoie, voce 44: «il programma condiviso che cambia, e chi lo usa diventa rosso
// dove la CI non guarda».
//
// La cura è `.github/workflows/test-creativi.yml`. Questa prova impedisce che la cura si svuoti col tempo.
//
// COSA PROVA. Non cerca parole nel workflow: ESEGUE il suo passo «Prove di creativi, una alla volta»,
// con bash e le stesse opzioni che usa GitHub (`--noprofile --norc -eo pipefail`).
//   ① Sul repo vero, con un `node` finto che segna soltanto cosa gli chiedono di lanciare. Ogni file di
//      prova sotto creativi/ deve comparire una volta. «File di prova» lo decide `famigliaDi`, la stessa
//      regola di `prove-non-eseguite.mjs`: `.test.*`, `.spec.*`, `.prova.*`, `.bats`. Una cartella di
//      prove nuova che il passo non raccoglie, o una famiglia che il passo non sa lanciare, è rossa qui.
//   ② Su un albero finto, col `node` vero. Una prova rossa fa rosso il passo. Una prova saltata o «da
//      fare» pure: in CI saltare vuol dire che manca uno strumento. Zero prove trovate pure: zero
//      esaminate non è un verde. Senza ②, il passo potrebbe «lanciare» tutto e non guardare niente
//      (un `|| true`, un `node --check` al posto di `node --test`), e ① resterebbe verde.
//   ③ Il workflow parte quando cambia creativi/, sia sulle richieste verso main sia sul push su main;
//      e nessun `if:` o `continue-on-error` può spegnere il passo senza che si veda.
//
// NON-VACUITÀ, eseguita il 5/12: nove mutazioni del workflow, una alla volta, poi il file rimesso identico.
// Tutte e nove rosse. Fra queste:
//   - glob ristretta a `creativi/studio-social/test/*.test.mjs` → ① rosso, mancano le 5 prove del generatore;
//   - `shopt -s globstar` tolto → ① rosso, `**` non scende più nelle cartelle;
//   - `|| esito=$?` sostituito da `|| true` → ② rosso, la prova rossa esce verde;
//   - controllo delle saltate tolto → ② rosso, la prova saltata esce verde;
//   - `node --check` al posto di `node --test` → ② rosso;
//   - `creativi/**` tolto dai `paths:` delle richieste, o `pull_request` tolto → ③ rosso.
// E su un albero finto: una `.test.js` e una `.prova.mjs` nuove → ① rosso; una `.test.mjs` quattro cartelle
// sotto → verde, perché la glob la prende da sola.
//
// 🟢 Sola lettura sul repo: scrive soltanto in una cartella temporanea, e la cancella.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { famigliaDi } from "../prove-non-eseguite.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WORKFLOW = ".github/workflows/test-creativi.yml";
/** Il nome del passo che lancia le prove. Se lo rinomini nel workflow, rinominalo qui. */
const PASSO = "Prove di creativi, una alla volta";
const CARTELLA = "creativi";

const BASE = mkdtempSync(join(tmpdir(), "prove-video-ci-"));
after(() => rmSync(BASE, { recursive: true, force: true }));

const rientro = (r) => r.length - r.trimStart().length;

/**
 * Il passo `- name: <nome>` di un workflow: le sue righe e il testo del suo `run:`, già senza rientro.
 * Letto a mano, come fanno le altre prove dei workflow: un parser YAML sarebbe una dipendenza da
 * installare, e un freno che ha bisogno di `npm install` per girare è cieco proprio dove serve.
 */
export function passoDelWorkflow(yaml, nome) {
  const righe = String(yaml).split("\n");
  const i = righe.findIndex((r) => (r.match(/^\s*-\s+name:\s*(.+?)\s*$/) || [])[1] === nome);
  if (i === -1) return null;
  const trattino = rientro(righe[i]);
  const corpo = [righe[i]];
  for (const r of righe.slice(i + 1)) {
    if (r.trim() && rientro(r) <= trattino) break; // il passo dopo, o la fine dei passi
    corpo.push(r);
  }
  const k = corpo.findIndex((r) => /^\s*run:/.test(r));
  if (k === -1) return { corpo, run: null };
  const [, spazio, resto] = corpo[k].match(/^(\s*)run:\s*(.*?)\s*$/);
  if (resto && !/^[|>][-+]?$/.test(resto)) return { corpo, run: resto };
  const dentro = [];
  for (const r of corpo.slice(k + 1)) {
    if (r.trim() && rientro(r) <= spazio.length) break;
    dentro.push(r);
  }
  const piene = dentro.filter((r) => r.trim());
  const min = piene.length ? Math.min(...piene.map(rientro)) : 0;
  return { corpo, run: dentro.map((r) => r.slice(min)).join("\n") };
}

/** La sezione `on:` divisa per evento: `{ pull_request: [righe], push: [righe], … }`. */
export function eventiDelWorkflow(yaml) {
  const righe = String(yaml).split("\n");
  const i = righe.findIndex((r) => /^on:\s*$/.test(r));
  if (i === -1) return null;
  const eventi = {};
  let corrente = null;
  for (const r of righe.slice(i + 1)) {
    if (/^\S/.test(r)) break;
    if (!r.trim() || /^\s*#/.test(r)) continue;
    const m = r.match(/^ {2}([a-z_]+):/);
    if (m) {
      corrente = m[1];
      eventi[corrente] = [];
      continue;
    }
    if (corrente) eventi[corrente].push(r);
  }
  return eventi;
}

/** Le voci di un elenco `<chiave>:` dentro le righe di un evento, senza virgolette. */
function voci(righe, chiave) {
  const i = righe.findIndex((r) => new RegExp(`^\\s*${chiave}:`).test(r));
  if (i === -1) return null;
  const inLinea = righe[i].match(/:\s*\[(.*)\]\s*$/);
  if (inLinea) return inLinea[1].split(",").map((v) => v.trim().replace(/^["']|["']$/g, ""));
  const fuori = [];
  for (const r of righe.slice(i + 1)) {
    const m = r.match(/^\s*-\s*["']?([^"'#]+?)["']?\s*$/);
    if (!m) break;
    fuori.push(m[1]);
  }
  return fuori;
}

/** I file di prova sotto una cartella, cercati sul disco: la controprova, indipendente dalla glob. */
function proveSotto(radice, rel = CARTELLA) {
  const out = [];
  const scendi = (dir, r) => {
    for (const v of readdirSync(dir, { withFileTypes: true })) {
      if (v.name === "node_modules" || v.name === ".git") continue;
      if (v.isDirectory()) scendi(join(dir, v.name), `${r}/${v.name}`);
      else if (famigliaDi(v.name)) out.push(`${r}/${v.name}`);
    }
  };
  if (existsSync(join(radice, rel))) scendi(join(radice, rel), rel);
  return out.sort();
}

/** Esegue il `run:` del passo come lo esegue GitHub. `PATH` davanti a quello di sempre. */
function esegui(script, cwd, primaNelPath, extra = {}) {
  const env = { ...process.env, ...extra, PATH: `${primaNelPath}${delimiter}${process.env.PATH}` };
  // Dentro la suite questa prova gira sotto `node --test`, che mette NODE_TEST_CONTEXT nell'ambiente: un
  // `node --test` nipote lo erediterebbe e parlerebbe il protocollo binario del padre invece del TAP.
  // Sul runner di GitHub questa variabile non c'è: toglierla è ciò che rende la prova uguale alla CI.
  delete env.NODE_TEST_CONTEXT;
  return spawnSync("bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", script], {
    cwd, env, encoding: "utf8", timeout: 90_000,
  });
}

const testoWorkflow = () => readFileSync(join(REPO, WORKFLOW), "utf8");

function scriptDelPasso() {
  assert.ok(existsSync(join(REPO, WORKFLOW)), `${WORKFLOW} non c'è più: le prove di creativi/ tornano a non girare da nessuna parte`);
  const p = passoDelWorkflow(testoWorkflow(), PASSO);
  assert.ok(p, `in ${WORKFLOW} non trovo il passo «${PASSO}»: se l'hai rinominato, rinominalo anche in questa prova`);
  assert.ok(p.run && p.run.trim(), `il passo «${PASSO}» non ha un run: non lancia niente`);
  return p;
}

test("① ogni file di prova sotto creativi/ viene lanciato dal passo, una volta", () => {
  const { run } = scriptDelPasso();
  const attese = proveSotto(REPO);
  assert.ok(attese.length > 0, "sotto creativi/ non trovo nessuna prova: la controprova non ha niente da confrontare");

  const bin = join(BASE, "node-finto");
  mkdirSync(bin, { recursive: true });
  const registro = join(BASE, "lanci.txt");
  writeFileSync(registro, "");
  // Il `node` finto segna i suoi argomenti (non le opzioni) e risponde come un `node --test` verde.
  writeFileSync(join(bin, "node"), [
    "#!/bin/sh",
    'for a in "$@"; do case "$a" in -*) ;; *) printf "%s\\n" "$a" >> "$REGISTRO_LANCI" ;; esac; done',
    "printf 'TAP version 13\\nok 1 - finta\\n1..1\\n# tests 1\\n# pass 1\\n# fail 0\\n# skipped 0\\n# todo 0\\n'",
    "exit 0",
    "",
  ].join("\n"), { mode: 0o755 });

  const r = esegui(run, REPO, bin, { REGISTRO_LANCI: registro });
  assert.equal(r.status, 0, `col node finto tutto verde il passo deve uscire 0, invece esce ${r.status}:\n${(r.stdout + r.stderr).slice(-1500)}`);

  const lanciate = readFileSync(registro, "utf8").split("\n").filter(Boolean).filter((a) => famigliaDi(basename(a)));
  const fuori = attese.filter((f) => !lanciate.includes(f));
  assert.deepEqual(fuori, [],
    `${fuori.length} prove di creativi/ il passo non le lancia: ${fuori.join(", ")}. Sono il caso del 4/12, una prova che diventa rossa dove nessuno guarda.`);
  const doppie = lanciate.filter((f, i) => lanciate.indexOf(f) !== i);
  assert.deepEqual(doppie, [], `prove lanciate due volte: ${doppie.join(", ")}`);
});

/** Un albero finto con le prove date: `{ "creativi/a/test/x.test.mjs": "<sorgente>" }`. */
function alberoFinto(nome, file) {
  const dir = join(BASE, nome);
  for (const [rel, src] of Object.entries(file)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), src);
  }
  mkdirSync(join(dir, CARTELLA), { recursive: true });
  return dir;
}

const VERDE = 'import { test } from "node:test";\ntest("verde", () => {});\n';
const ROSSA = 'import { test } from "node:test";\ntest("rossa apposta", () => { throw new Error("rossa apposta"); });\n';
// La forma vera delle prove del generatore: un `describe` intero saltato quando manca OpenCV.
// Node NON lo conta in «# skipped»: per questo è la variante che conta provare.
const SALTATA = 'import { test, describe } from "node:test";\ndescribe("il giudice", { skip: "manca OpenCV" }, () => { test("dentro", () => {}); });\ntest("verde", () => {});\n';
const DA_FARE = 'import { test } from "node:test";\ntest("in attesa", { todo: "dopo" }, () => { throw new Error("spenta"); });\n';
const NODE_VERO = dirname(process.execPath);

test("② tutte verdi: il passo esce 0 (altrimenti i rossi qui sotto non vorrebbero dire niente)", () => {
  const { run } = scriptDelPasso();
  const dir = alberoFinto("verdi", { "creativi/uno/test/a.test.mjs": VERDE, "creativi/due/test/b.test.mjs": VERDE });
  const r = esegui(run, dir, NODE_VERO);
  assert.equal(r.status, 0, `due prove verdi devono dare un passo verde, invece esce ${r.status}:\n${(r.stdout + r.stderr).slice(-1500)}`);
});

test("② una prova rossa, anche in una cartella più profonda, fa rosso il passo e si chiama per nome", () => {
  const { run } = scriptDelPasso();
  const dir = alberoFinto("rossa", { "creativi/uno/test/a.test.mjs": VERDE, "creativi/due/dentro/test/rossa.test.mjs": ROSSA });
  const r = esegui(run, dir, NODE_VERO);
  assert.notEqual(r.status, 0, `una prova rossa è uscita verde:\n${(r.stdout + r.stderr).slice(-1500)}`);
  assert.match(r.stdout + r.stderr, /creativi\/due\/dentro\/test\/rossa\.test\.mjs/, "il rosso deve dire quale prova");
});

test("② un describe saltato fa rosso il passo: in CI saltare vuol dire che manca uno strumento", () => {
  const { run } = scriptDelPasso();
  const dir = alberoFinto("saltata", { "creativi/uno/test/s.test.mjs": SALTATA });
  const r = esegui(run, dir, NODE_VERO);
  assert.notEqual(r.status, 0, `una prova saltata è uscita verde: il verde coprirebbe meno di quanto dice\n${(r.stdout + r.stderr).slice(-1500)}`);
});

test("② una prova «da fare» fa rosso il passo: è una prova spenta senza dirlo", () => {
  const { run } = scriptDelPasso();
  const dir = alberoFinto("da-fare", { "creativi/uno/test/t.test.mjs": DA_FARE });
  const r = esegui(run, dir, NODE_VERO);
  assert.notEqual(r.status, 0, `una prova todo (che fallisce senza contare) è uscita verde\n${(r.stdout + r.stderr).slice(-1500)}`);
});

test("② zero prove trovate non è un verde", () => {
  const { run } = scriptDelPasso();
  const dir = alberoFinto("vuoto", {});
  const r = esegui(run, dir, NODE_VERO);
  assert.notEqual(r.status, 0, "il passo non ha trovato nessuna prova ed è uscito verde: zero esaminate non è un verde");
});

test("③ il workflow parte quando cambia creativi/, sulle richieste e sul push su main", () => {
  const eventi = eventiDelWorkflow(testoWorkflow());
  assert.ok(eventi, `non so leggere la sezione «on:» di ${WORKFLOW} (scritta su una riga sola?): non posso dire quando parte`);
  for (const evento of ["pull_request", "push"]) {
    assert.ok(eventi[evento], `${WORKFLOW} non parte su «${evento}»: il rosso del 4/12 resterebbe invisibile su quella strada`);
    const righe = eventi[evento];
    const rami = voci(righe, "branches");
    if (rami) assert.ok(rami.includes("main"), `«${evento}» filtra i rami e main non c'è: ${rami.join(", ")}`);
    const percorsi = voci(righe, "paths");
    if (percorsi) {
      assert.ok(percorsi.includes(`${CARTELLA}/**`),
        `«${evento}» parte solo per ${percorsi.join(", ")}: un cambio a creativi/ (come controlla-reel v3) non lo farebbe partire`);
    }
    assert.equal(voci(righe, "paths-ignore"), null, `«${evento}» ha un paths-ignore: può escludere creativi/ senza che si veda`);
  }
});

test("③ niente può spegnere il passo in silenzio: nessun if:, nessun continue-on-error", () => {
  const codice = testoWorkflow().split("\n").filter((r) => !/^\s*#/.test(r));
  const spegnitori = codice.filter((r) => /^\s*(-\s+)?(if|continue-on-error):/.test(r));
  assert.deepEqual(spegnitori.map((r) => r.trim()), [],
    "un if: o un continue-on-error può far saltare le prove o far passare un rosso: se serve davvero, spiegalo qui e restringi questo controllo");
});

test("il lettore del passo legge davvero, su un workflow finto costruito qui", () => {
  // Se il lettore sbagliasse, le prove sopra girerebbero su uno script sbagliato e passerebbero per caso.
  const finto = [
    "jobs:",
    "  x:",
    "    steps:",
    "      - name: Prima",
    "        run: echo prima",
    "      # un commento fra i passi",
    `      - name: ${PASSO}`,
    "        run: |",
    "          echo uno",
    "",
    "          if true; then",
    "            echo due",
    "          fi",
    "      - name: Dopo",
    "        run: echo dopo",
  ].join("\n");
  const p = passoDelWorkflow(finto, PASSO);
  assert.equal(p.run.trim(), "echo uno\n\nif true; then\n  echo due\nfi");
  assert.equal(passoDelWorkflow(finto, "Prima").run, "echo prima");
  assert.equal(passoDelWorkflow(finto, "Nessuno"), null);
  const ev = eventiDelWorkflow('on:\n  pull_request:\n    branches: [main]\n    paths:\n      - "creativi/**"\n  push:\n    branches: [main]\njobs:\n');
  assert.deepEqual(voci(ev.pull_request, "paths"), ["creativi/**"]);
  assert.deepEqual(voci(ev.push, "branches"), ["main"]);
  assert.equal(voci(ev.push, "paths"), null);
});
