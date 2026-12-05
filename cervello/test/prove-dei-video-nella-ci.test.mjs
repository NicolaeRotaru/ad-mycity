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
// COSA PROVA. Non cerca parole nel workflow: ESEGUE i suoi due script, scritti in un file come fa GitHub,
// con la shell che GitHub userebbe. La shell si ricava dal YAML con la regola di GitHub: `shell:` del
// passo, poi `defaults.run.shell` del job, poi quello del workflow; se non c'è niente, `bash -e {0}`.
//   ⓪ Ogni passo con un `run:` dichiara una shell con `-e` e `pipefail`. E ogni script deve reggere anche
//      con `bash -e` nudo: le due difese si provano una alla volta.
//   ① Sul repo vero, con un `node` finto che segna soltanto cosa gli chiedono di lanciare. Ogni file di
//      prova sotto creativi/ deve comparire una volta. «File di prova» lo decide `famigliaDi`, la stessa
//      regola di `prove-non-eseguite.mjs`: `.test.*`, `.spec.*`, `.prova.*`, `.bats`. Una cartella di
//      prove nuova che il passo non raccoglie, o una famiglia che il passo non sa lanciare, è rossa qui.
//   ② Su alberi finti, col `node` vero. Il passo deve fare rosso con: una prova rossa, una saltata (anche
//      annidata), una «da fare», un file uscito prima di registrare le sue prove, uno che stampa solo
//      «1..0 # SKIP» (voce-presenza-vera senza numpy), zero prove trovate. E deve restare verde con un
//      test che si CHIAMA «… # SKIP …»: quello non è un salto.
//   ③ Il workflow parte quando cambia creativi/, sulle richieste verso main e sul push su main. Niente
//      `!` nei paths, niente `branches-ignore`, niente `types:` che lasci fuori l'apertura o l'aggiornamento
//      di una richiesta. Nessun `if:` o `continue-on-error` può spegnere un passo.
//   ④ Il passo degli strumenti fallisce se manca ffmpeg, ffprobe, node o se python non ha ciò che serve.
//   ⑤ Ogni file fuori da creativi/ che i programmi delle cartelle con prove importano è nei `paths`.
//   E due prove di cervello/test/ girano nel workflow (5/12, richiesta del coordinatore): freni-vast, che
//   prova i freni di spesa di creativi/generatore/, e voce-presenza-vera, che prova parlato.py di prove-voce/
//   con ffmpeg e numpy. ① è rosso se una delle due esce dal passo; ⑤ se lei o i suoi programmi escono dai paths.
//
// LA STORIA DEL PRIMO COLLAUDO (5/12, bocciato), perché non si rifaccia. La prima versione lanciava gli
// script con `bash --noprofile --norc -eo pipefail` e lo chiamava «le opzioni di GitHub». Lo erano solo con
// `shell: bash` scritto, e il workflow non lo scriveva: GitHub avrebbe usato `bash -e`, senza pipefail, e il
// codice di `tee` (0) avrebbe coperto ogni rosso. La prova era verde su una shell che la CI non usa.
// Scorciatoie, voce 13: «la finta CI che non somiglia a quella vera».
//
// ⚠️ IL LETTORE YAML È UN SOTTOINSIEME, DICHIARATO. Niente libreria (nella casa non ce n'è una per node, e
// un freno che chiede `npm install` è cieco dove serve). Legge: `run: |`, `|-`, `|+` con un commento
// dopo, `run:` su una riga, nomi dei passi con o senza virgolette, `shell:` e `defaults.run.shell` nella
// forma a blocchi. Davanti a ciò che non sa leggere — `run: >`, `|2`, `defaults:` in linea, una shell
// personalizzata senza `{0}` — si FERMA con l'errore «forma YAML che non so leggere»: rosso rumoroso, mai
// un verde su uno script letto male. Confrontato con PyYAML 6.0.3 sul file del 5/12: script identici.
//
// NON-VACUITÀ, eseguita il 5/12 su copie del workflow, ognuna poi rimessa identica: elenco e uscite nel
// referto del lotto. Fra le mutazioni rosse: `defaults` tolto, `shell: bash -e {0}`, `set -o pipefail`
// tolto, il controllo «ok 1 - <file>» tolto, la glob ristretta, `|| true`, la regex dei salti senza spazi.
//
// 🟢 Sola lettura sul repo: scrive soltanto in una cartella temporanea, e la cancella.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, delimiter, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { famigliaDi } from "../prove-non-eseguite.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WORKFLOW = ".github/workflows/test-creativi.yml";
/** I nomi dei due passi che questa prova esegue. Se li rinomini nel workflow, rinominali qui. */
const PASSO_PROVE = "Prove di creativi, una alla volta";
const PASSO_STRUMENTI = "Gli strumenti ci sono davvero";
const CARTELLA = "creativi";
/**
 * Le prove di cervello/test/ che provano programmi FUORI da cervello/ e girano anche nel workflow dei video
 * (5/12, richiesta del coordinatore). Nella CI del cervello una non parte quando cambia solo creativi/,
 * l'altra senza ffmpeg e numpy si dichiara saltata. Accanto, i programmi che provano: devono far partire il
 * workflow quando cambiano. Una prova nuova di questo tipo si aggiunge qui E nel passo del workflow.
 */
const PROVE_DI_CERVELLO = {
  "cervello/test/freni-vast.test.mjs": ["creativi/generatore/lancia.mjs", "creativi/generatore/lib/freni.mjs"],
  "cervello/test/voce-presenza-vera.test.mjs": ["consegne/social/campagne/2027-01-piacenza-accesa/video-sponsorizzato/prove-voce/parlato.py"],
};

const BASE = mkdtempSync(join(tmpdir(), "prove-video-ci-"));
after(() => rmSync(BASE, { recursive: true, force: true }));

/** Il bash vero, per percorso assoluto: le prove degli strumenti girano con un PATH ridotto apposta. */
const BASH = (() => {
  const r = spawnSync("sh", ["-c", "command -v bash"], { encoding: "utf8" });
  return (r.stdout || "").trim() || "/bin/bash";
})();

// ─────────────────────────────────────────────────────────────────────────────
// IL LETTORE DEL WORKFLOW (sottoinsieme dichiarato in cima)
// ─────────────────────────────────────────────────────────────────────────────

export class FormaNonLetta extends Error {}

const rientro = (r) => r.length - r.trimStart().length;

/** Un valore scalare su una riga: senza commento in coda e senza virgolette intorno. */
export function valore(grezzo = "") {
  let v = String(grezzo).trim();
  if (/^["']/.test(v)) {
    const chiusa = v.indexOf(v[0], 1);
    if (chiusa === -1) throw new FormaNonLetta(`virgolette non chiuse: ${v}`);
    return v.slice(1, chiusa);
  }
  return v.replace(/\s+#.*$/, "").trim();
}

/** Le righe di un blocco che inizia DOPO la riga `i` e ha rientro maggiore di `soglia`. */
function bloccoSotto(righe, i, soglia) {
  const out = [];
  for (const r of righe.slice(i + 1)) {
    if (r.trim() && rientro(r) <= soglia) break;
    out.push(r);
  }
  return out;
}

/** La shell scritta in un blocco `defaults:` che sta a rientro `colonna`, o `null`. */
function shellDeiDefault(righe, colonna) {
  const i = righe.findIndex((r) => rientro(r) === colonna && /^\s*defaults:/.test(r));
  if (i === -1) return null;
  if (!/^\s*defaults:\s*(#.*)?$/.test(righe[i])) throw new FormaNonLetta(`defaults in linea: ${righe[i].trim()}`);
  const sotto = bloccoSotto(righe, i, colonna);
  const j = sotto.findIndex((r) => /^\s*run:/.test(r));
  if (j === -1) return null;
  if (!/^\s*run:\s*(#.*)?$/.test(sotto[j])) throw new FormaNonLetta(`defaults.run in linea: ${sotto[j].trim()}`);
  const dentro = bloccoSotto(sotto, j, rientro(sotto[j]));
  const s = dentro.find((r) => /^\s*shell:/.test(r));
  return s ? valore(s.replace(/^\s*shell:/, "")) : null;
}

/**
 * Il passo `- name: <nome>`: le sue righe, il testo del suo `run:` già senza rientro, e la shell con cui
 * GitHub lo lancerebbe (passo → job → workflow; `null` = non scritta da nessuna parte).
 */
export function passoDelWorkflow(yaml, nome) {
  const righe = String(yaml).split("\n");
  const i = righe.findIndex((r) => {
    const m = r.match(/^\s*-\s+name:\s*(.+?)\s*$/);
    return m && valore(m[1]) === nome;
  });
  if (i === -1) return null;
  const trattino = rientro(righe[i]);
  const corpo = [righe[i], ...bloccoSotto(righe, i, trattino)];

  let run = null;
  const k = corpo.findIndex((r) => /^\s*run:/.test(r));
  if (k !== -1) {
    const [, spazio, coda] = corpo[k].match(/^(\s*)run:(.*)$/);
    const resto = coda.trim();
    const blocco = resto.match(/^\|([-+]?)\s*(#.*)?$/);
    if (blocco) {
      const dentro = bloccoSotto(corpo, k, spazio.length);
      const piene = dentro.filter((r) => r.trim());
      const min = piene.length ? Math.min(...piene.map(rientro)) : 0;
      run = dentro.map((r) => r.slice(min)).join("\n");
    } else if (/^[|>]/.test(resto) || resto === "" || /^#/.test(resto)) {
      throw new FormaNonLetta(`run: «${resto}» nel passo «${nome}»: questo lettore sa leggere solo \`run: |\` o un run su una riga`);
    } else {
      run = valore(resto);
    }
  }

  const sh = corpo.find((r) => rientro(r) === trattino + 2 && /^\s*shell:/.test(r));
  let shell = sh ? valore(sh.replace(/^\s*shell:/, "")) : null;
  if (shell === null) {
    // il job che contiene il passo: l'ultima intestazione a due spazi prima del passo
    let testa = -1;
    for (let j = i; j >= 0; j--) if (/^ {2}[A-Za-z0-9_-]+:\s*$/.test(righe[j])) { testa = j; break; }
    if (testa !== -1) shell = shellDeiDefault([righe[testa], ...bloccoSotto(righe, testa, 2)], 4);
  }
  if (shell === null) shell = shellDeiDefault(righe, 0);
  return { corpo, run, shell };
}

/** Tutti i nomi dei passi che hanno un `run:`. Un passo con `run:` senza nome è un rosso a parte. */
export function passiConRun(yaml) {
  const righe = String(yaml).split("\n");
  const nomi = [];
  const senzaNome = [];
  for (const [i, r] of righe.entries()) {
    if (/^\s*-\s+run:/.test(r)) senzaNome.push(i + 1);
    const m = r.match(/^\s*-\s+name:\s*(.+?)\s*$/);
    if (!m) continue;
    const corpo = bloccoSotto(righe, i, rientro(r));
    if (corpo.some((c) => /^\s*run:/.test(c))) nomi.push(valore(m[1]));
  }
  return { nomi, senzaNome };
}

/**
 * Il comando con cui GitHub lancia lo script di un passo, dalla tabella della sua documentazione
 * («shell» nei workflow): non scritta → `bash -e {0}`; `bash` → `bash --noprofile --norc -eo pipefail {0}`;
 * `sh` → `sh -e {0}`; una stringa con `{0}` → quella, col file al posto di `{0}`.
 */
export function comandoDiGitHub(shell, file) {
  if (shell === null || shell === undefined) return [BASH, "-e", file];
  if (shell === "bash") return [BASH, "--noprofile", "--norc", "-eo", "pipefail", file];
  if (shell === "sh") return ["sh", "-e", file];
  if (!shell.includes("{0}")) throw new FormaNonLetta(`shell «${shell}»: senza {0} non so come la lancerebbe GitHub`);
  const parti = shell.trim().split(/\s+/).map((p) => (p === "{0}" ? file : p));
  if (parti[0] === "bash") parti[0] = BASH;
  return parti;
}

/** La shell ferma lo script al primo errore (`-e`) e legge il rosso dentro le pipe (`pipefail`)? */
export function shellSicura(comando) {
  const opzioni = comando.slice(1, -1);
  const errexit = opzioni.some((a) => /^-[a-zA-Z]*e[a-zA-Z]*$/.test(a));
  const pipefail = opzioni.some((a, i) => a === "pipefail" && /^-[a-zA-Z]*o$/.test(opzioni[i - 1] || ""));
  return { errexit, pipefail };
}

/** Le voci di un elenco `<chiave>:` dentro le righe di un evento, senza virgolette. */
function voci(righe, chiave) {
  const i = righe.findIndex((r) => new RegExp(`^\\s*${chiave}:`).test(r));
  if (i === -1) return null;
  const inLinea = righe[i].match(/:\s*\[(.*)\]\s*$/);
  if (inLinea) return inLinea[1].split(",").map((v) => valore(v)).filter(Boolean);
  const fuori = [];
  for (const r of righe.slice(i + 1)) {
    const m = r.match(/^\s*-\s*(.+?)\s*$/);
    if (!m) break;
    fuori.push(valore(m[1]));
  }
  return fuori;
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

/** Un filtro `paths` di GitHub (`*`, `**`, `?`) contro un percorso relativo. */
export function combacia(filtro, percorso) {
  let re = "";
  for (let i = 0; i < filtro.length; i++) {
    const c = filtro[i];
    if (c === "*" && filtro[i + 1] === "*") { re += ".*"; i++; }
    else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`).test(percorso);
}

// ─────────────────────────────────────────────────────────────────────────────
// ESECUZIONE, COME LA FA GITHUB
// ─────────────────────────────────────────────────────────────────────────────

let contatore = 0;
/** Scrive lo script in un file e lo lancia col comando di GitHub per quella shell. */
function esegui(script, shell, { cwd, path, extra = {} }) {
  const file = join(BASE, `passo-${++contatore}.sh`);
  writeFileSync(file, script);
  const env = { ...process.env, ...extra, PATH: path };
  // Dentro la suite questa prova gira sotto `node --test`, che mette NODE_TEST_CONTEXT nell'ambiente: un
  // `node --test` nipote lo erediterebbe e parlerebbe il protocollo binario del padre invece del TAP.
  // Sul runner di GitHub questa variabile non c'è: toglierla è ciò che rende la prova uguale alla CI.
  delete env.NODE_TEST_CONTEXT;
  const [cmd, ...args] = comandoDiGitHub(shell, file);
  return spawnSync(cmd, args, { cwd, env, encoding: "utf8", timeout: 90_000 });
}

const testoWorkflow = () => {
  assert.ok(existsSync(join(REPO, WORKFLOW)), `${WORKFLOW} non c'è più: le prove di creativi/ tornano a non girare da nessuna parte`);
  return readFileSync(join(REPO, WORKFLOW), "utf8");
};

function passo(nome) {
  const p = passoDelWorkflow(testoWorkflow(), nome);
  assert.ok(p, `in ${WORKFLOW} non trovo il passo «${nome}»: se l'hai rinominato, rinominalo anche in questa prova`);
  assert.ok(p.run && p.run.trim(), `il passo «${nome}» non ha un run: non lancia niente`);
  return p;
}

/**
 * Le due shell con cui ogni script si prova: quella che GitHub userebbe col workflow com'è, e `bash -e`
 * nudo — la shell che GitHub usa quando `shell:` sparisce. Se lo script regge solo con la prima, la difesa
 * è una sola e un ritocco al YAML la spegne.
 */
function shellDaProvare(p) {
  return [
    [`la shell del workflow (${p.shell === null ? "non scritta" : p.shell})`, p.shell],
    ["bash -e, la shell di GitHub quando shell: manca", null],
  ];
}

const NODE_VERO = dirname(process.execPath);
const pathCon = (davanti) => `${davanti}${delimiter}${process.env.PATH}`;

// ─────────────────────────────────────────────────────────────────────────────
// I FILE DI PROVA, CERCATI SUL DISCO: la controprova, indipendente dalla glob
// ─────────────────────────────────────────────────────────────────────────────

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

// ═════════════════════════════════════════════════════════════════════════════
// ⓪ LA SHELL
// ═════════════════════════════════════════════════════════════════════════════

test("⓪ ogni passo con un run: è lanciato con -e e pipefail (la shell scritta, non ereditata)", () => {
  const yaml = testoWorkflow();
  const { nomi, senzaNome } = passiConRun(yaml);
  assert.deepEqual(senzaNome, [], `passi con run: e senza nome alle righe ${senzaNome.join(", ")}: dagli un nome, così questa prova li vede`);
  assert.ok(nomi.includes(PASSO_PROVE) && nomi.includes(PASSO_STRUMENTI), `mancano i passi «${PASSO_PROVE}» o «${PASSO_STRUMENTI}»`);
  for (const nome of nomi) {
    const p = passoDelWorkflow(yaml, nome);
    const comando = comandoDiGitHub(p.shell, "{file}");
    const { errexit, pipefail } = shellSicura(comando);
    assert.ok(errexit && pipefail,
      `il passo «${nome}» GitHub lo lancia con «${comando.join(" ").replace(BASH, "bash")}»: ` +
      `${pipefail ? "" : "senza pipefail il codice di `cmd | tee` è quello di tee, cioè 0 (collaudo del 5/12, C1); "}` +
      `${errexit ? "" : "senza -e un comando che fallisce non ferma il passo; "}scrivi \`shell: bash\` nei defaults del workflow`);
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// ① LA COPERTURA SUL REPO VERO
// ═════════════════════════════════════════════════════════════════════════════

test("① ogni file di prova sotto creativi/, e le prove di cervello/test/ dei video, vengono lanciati dal passo, una volta", () => {
  const p = passo(PASSO_PROVE);
  const sottoCreativi = proveSotto(REPO);
  assert.ok(sottoCreativi.length > 0, "sotto creativi/ non trovo nessuna prova: la controprova non ha niente da confrontare");
  for (const f of Object.keys(PROVE_DI_CERVELLO)) {
    assert.ok(existsSync(join(REPO, f)), `${f} non c'è più: se ha cambiato nome, aggiorna PROVE_DI_CERVELLO e il passo del workflow`);
  }
  const attese = [...sottoCreativi, ...Object.keys(PROVE_DI_CERVELLO)];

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

  const r = esegui(p.run, p.shell, { cwd: REPO, path: pathCon(bin), extra: { REGISTRO_LANCI: registro } });
  assert.equal(r.status, 0, `col node finto tutto verde il passo deve uscire 0, invece esce ${r.status}:\n${(r.stdout + r.stderr).slice(-1500)}`);

  const lanciate = readFileSync(registro, "utf8").split("\n").filter(Boolean).filter((a) => famigliaDi(basename(a)));
  const fuori = attese.filter((f) => !lanciate.includes(f));
  assert.deepEqual(fuori, [],
    `${fuori.length} prove il passo non le lancia: ${fuori.join(", ")}. Sono il caso del 4/12, una prova che diventa rossa dove nessuno guarda.`);
  const doppie = lanciate.filter((f, i) => lanciate.indexOf(f) !== i);
  assert.deepEqual(doppie, [], `prove lanciate due volte: ${doppie.join(", ")}`);
});

// ═════════════════════════════════════════════════════════════════════════════
// ② IL VERDETTO DEL PASSO, SU ALBERI FINTI COL NODE VERO
// ═════════════════════════════════════════════════════════════════════════════

const T = 'import { test } from "node:test";\n';
const VERDE = `${T}test("verde", () => {});\n`;

/** Un albero finto con i file dati: `{ "creativi/a/test/x.test.mjs": "<sorgente>" }`. */
function alberoFinto(nome, file) {
  const dir = join(BASE, nome);
  // Le due prove di cervello/test/ che il passo lancia sempre: verdi, salvo che il caso le sostituisca.
  const conCervello = { ...Object.fromEntries(Object.keys(PROVE_DI_CERVELLO).map((f) => [f, VERDE])), ...file };
  for (const [rel, src] of Object.entries(conCervello)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), src);
  }
  mkdirSync(join(dir, CARTELLA), { recursive: true });
  return dir;
}

// Un test che si CHIAMA «# SKIP» non è un salto: node scrive il nome con «\\#», e il passo non deve
// confonderlo con la direttiva (collaudo del 5/12, C3).
const NOMI_COI_CANCELLETTI = `${T}test("il giudice # SKIP se manca OpenCV", () => {});\ntest("la scritta # TODO resta", () => {});\n`;
const ROSSA = `${T}test("rossa apposta", () => { throw new Error("rossa apposta"); });\n`;
// La forma vera delle prove del generatore: un `describe` intero saltato quando manca OpenCV.
// Node NON lo conta in «# skipped»: per questo è la variante che conta provare.
const SALTATA = 'import { test, describe } from "node:test";\ndescribe("il giudice", { skip: "manca OpenCV" }, () => { test("dentro", () => {}); });\ntest("verde", () => {});\n';
// Un salto dentro un test, come scheda.test.mjs:355 e generatore.test.mjs:429 (collaudo del 5/12, C6).
const SALTATA_DENTRO = `${T}test("fuori", async (t) => { await t.test("dentro", { skip: "manca il font" }, () => {}); await t.test("verde", () => {}); });\n`;
const DA_FARE = `${T}test("in attesa", { todo: "dopo" }, () => { throw new Error("spenta"); });\n`;
// Il caso naturale del «verde muto» (collaudo del 5/12, C2): un programma condiviso perde la guardia «lanciato
// da riga di comando», stampa l'uso ed esce con 0 quando la prova lo importa. Node conta il file come UNA
// prova passata, e la prova vera non arriva mai al suo assert.
const PROGRAMMA_SENZA_GUARDIA = 'console.log("uso: node misura.mjs <file>");\nprocess.exit(0);\nexport const durata = (s) => Math.round(s);\n';
// La forma di voce-presenza-vera.test.mjs quando manca numpy o ffmpeg: si dichiara saltata per intero e non
// registra nessun test. Node la conta «ok 1 - <file>», una prova passata: qui deve essere rossa.
const DICHIARATA_SALTATA = 'console.log("1..0 # SKIP manca numpy: parlato.py vero NON è stato lanciato");\n';
const PROVA_DEL_PROGRAMMA = `${T}import { durata } from "../misura.mjs";\nimport assert from "node:assert/strict";\ntest("12 secondi sono 12", () => { assert.equal(durata(11.4), 12); });\n`;

const ALBERI = {
  verdi: { "creativi/uno/test/a.test.mjs": VERDE, "creativi/due/test/b.test.mjs": NOMI_COI_CANCELLETTI },
  rossa: { "creativi/uno/test/a.test.mjs": VERDE, "creativi/due/dentro/test/rossa.test.mjs": ROSSA },
  saltata: { "creativi/uno/test/s.test.mjs": SALTATA },
  saltataDentro: { "creativi/uno/test/s.test.mjs": SALTATA_DENTRO },
  daFare: { "creativi/uno/test/t.test.mjs": DA_FARE },
  senzaCasi: { "creativi/strumento/misura.mjs": PROGRAMMA_SENZA_GUARDIA, "creativi/strumento/test/misura.test.mjs": PROVA_DEL_PROGRAMMA },
  dichiarataSaltata: { "creativi/uno/test/a.test.mjs": VERDE, "cervello/test/voce-presenza-vera.test.mjs": DICHIARATA_SALTATA },
  vuoto: {},
};

function verdetto(nomeAlbero) {
  const p = passo(PASSO_PROVE);
  const dir = alberoFinto(`albero-${nomeAlbero}`, ALBERI[nomeAlbero]);
  return shellDaProvare(p).map(([etichetta, shell]) => {
    const r = esegui(p.run, shell, { cwd: dir, path: pathCon(NODE_VERO) });
    return { etichetta, status: r.status, uscita: (r.stdout || "") + (r.stderr || "") };
  });
}

test("② tutte verdi, anche con «# SKIP» nel nome di un test: il passo esce 0 (altrimenti i rossi qui sotto non vorrebbero dire niente)", () => {
  for (const v of verdetto("verdi")) {
    assert.equal(v.status, 0, `[${v.etichetta}] due prove verdi devono dare un passo verde, invece esce ${v.status}:\n${v.uscita.slice(-1500)}`);
  }
});

test("② una prova rossa, anche in una cartella più profonda, fa rosso il passo e si chiama per nome", () => {
  for (const v of verdetto("rossa")) {
    assert.notEqual(v.status, 0, `[${v.etichetta}] una prova rossa è uscita verde: è il difetto C1 del collaudo del 5/12\n${v.uscita.slice(-1500)}`);
    assert.match(v.uscita, /prova rossa: creativi\/due\/dentro\/test\/rossa\.test\.mjs/, `[${v.etichetta}] il rosso deve dire quale prova`);
  }
});

test("② un describe saltato fa rosso il passo: in CI saltare vuol dire che manca uno strumento", () => {
  for (const v of verdetto("saltata")) {
    assert.notEqual(v.status, 0, `[${v.etichetta}] una prova saltata è uscita verde: il verde coprirebbe meno di quanto dice\n${v.uscita.slice(-1500)}`);
  }
});

test("② un salto annidato dentro un test fa rosso il passo", () => {
  for (const v of verdetto("saltataDentro")) {
    assert.notEqual(v.status, 0, `[${v.etichetta}] un sotto-test saltato è uscito verde\n${v.uscita.slice(-1500)}`);
  }
});

test("② una prova «da fare» fa rosso il passo: è una prova spenta senza dirlo", () => {
  for (const v of verdetto("daFare")) {
    assert.notEqual(v.status, 0, `[${v.etichetta}] una prova todo (che fallisce senza contare) è uscita verde\n${v.uscita.slice(-1500)}`);
  }
});

test("② un file che esce prima di registrare le sue prove fa rosso il passo (il verde muto)", () => {
  for (const v of verdetto("senzaCasi")) {
    assert.notEqual(v.status, 0,
      `[${v.etichetta}] il programma importato è uscito con 0 prima dei test, node ha contato «ok 1 - <file>» e il passo l'ha dato verde\n${v.uscita.slice(-1500)}`);
    assert.match(v.uscita, /nessun caso eseguito/, `[${v.etichetta}] il rosso deve dire perché`);
  }
});

test("② una prova di cervello/test/ che si dichiara saltata per intero («1..0 # SKIP») fa rosso il passo", () => {
  for (const v of verdetto("dichiarataSaltata")) {
    assert.notEqual(v.status, 0, `[${v.etichetta}] voce-presenza-vera senza numpy è uscita verde: qui gli attrezzi ci sono, un salto vuol dire che non si sono installati\n${v.uscita.slice(-1500)}`);
    assert.match(v.uscita, /prova rossa: cervello\/test\/voce-presenza-vera\.test\.mjs/, `[${v.etichetta}] il rosso deve dire quale prova`);
  }
});

test("② zero prove trovate sotto creativi/ non è un verde, anche se le due di cervello/test/ ci sono", () => {
  for (const v of verdetto("vuoto")) {
    assert.notEqual(v.status, 0, `[${v.etichetta}] il passo non ha trovato nessuna prova ed è uscito verde: zero esaminate non è un verde`);
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// ③ QUANDO PARTE, E COSA LO PUÒ SPEGNERE
// ═════════════════════════════════════════════════════════════════════════════

const TIPI_NECESSARI = ["opened", "synchronize", "reopened"];

test("③ il workflow parte quando cambia creativi/, sulle richieste e sul push su main", () => {
  const eventi = eventiDelWorkflow(testoWorkflow());
  assert.ok(eventi, `non so leggere la sezione «on:» di ${WORKFLOW} (scritta su una riga sola?): non posso dire quando parte`);
  for (const evento of ["pull_request", "push"]) {
    assert.ok(eventi[evento], `${WORKFLOW} non parte su «${evento}»: il rosso del 4/12 resterebbe invisibile su quella strada`);
    const righe = eventi[evento];
    const rami = voci(righe, "branches");
    if (rami) assert.ok(rami.includes("main"), `«${evento}» filtra i rami e main non c'è: ${rami.join(", ")}`);
    assert.equal(voci(righe, "branches-ignore"), null, `«${evento}» ha un branches-ignore: può lasciare fuori main senza che si veda`);
    const percorsi = voci(righe, "paths");
    if (percorsi) {
      assert.ok(percorsi.includes(`${CARTELLA}/**`),
        `«${evento}» parte solo per ${percorsi.join(", ")}: un cambio a creativi/ (come controlla-reel v3) non lo farebbe partire`);
      const negati = percorsi.filter((v) => v.startsWith("!"));
      assert.deepEqual(negati, [], `«${evento}» esclude dei percorsi con «!»: le prove di quelle cartelle non partirebbero sui loro cambi`);
    }
    assert.equal(voci(righe, "paths-ignore"), null, `«${evento}» ha un paths-ignore: può escludere creativi/ senza che si veda`);
    const tipi = voci(righe, "types");
    if (tipi) {
      const mancano = TIPI_NECESSARI.filter((t) => !tipi.includes(t));
      assert.deepEqual(mancano, [], `«${evento}» parte solo per ${tipi.join(", ")}: una richiesta aperta o aggiornata non lancerebbe le prove`);
    }
  }
});

test("③ niente può spegnere un passo in silenzio: nessun if:, nessun continue-on-error", () => {
  const codice = testoWorkflow().split("\n").filter((r) => !/^\s*#/.test(r));
  const spegnitori = codice.filter((r) => /^\s*(-\s+)?(if|continue-on-error):/.test(r));
  assert.deepEqual(spegnitori.map((r) => r.trim()), [],
    "un if: o un continue-on-error può far saltare le prove o far passare un rosso: se serve davvero, spiegalo qui e restringi questo controllo");
});

// ═════════════════════════════════════════════════════════════════════════════
// ④ IL PASSO DEGLI STRUMENTI
// ═════════════════════════════════════════════════════════════════════════════

/** Un PATH ridotto: pochi attrezzi veri di base, più gli strumenti finti indicati. */
function binStrumenti(nome, finti) {
  const bin = join(BASE, `strumenti-${nome}`);
  mkdirSync(bin, { recursive: true });
  for (const attrezzo of ["head", "cat", "grep", "sed", "tr", "cut", "env", "sleep", "mktemp", "rm", "basename", "dirname", "printf"]) {
    const r = spawnSync("sh", ["-c", `command -v ${attrezzo}`], { encoding: "utf8" });
    const vero = (r.stdout || "").trim();
    if (vero.startsWith("/")) symlinkSync(vero, join(bin, attrezzo));
  }
  for (const [strumento, uscita] of Object.entries(finti)) {
    writeFileSync(join(bin, strumento), `#!/bin/sh\necho "${strumento} finto"\nexit ${uscita}\n`, { mode: 0o755 });
  }
  return bin;
}

test("④ il passo degli strumenti si ferma se ne manca uno (ffmpeg, ffprobe, node, python con ciò che serve)", () => {
  const p = passo(PASSO_STRUMENTI);
  const tutti = { node: 0, ffmpeg: 0, ffprobe: 0, python3: 0 };
  const casi = [
    ["tutti", tutti, 0],
    ["senza-ffmpeg", { ...tutti, ffmpeg: null }, 1],
    ["senza-ffprobe", { ...tutti, ffprobe: null }, 1],
    ["senza-node", { ...tutti, node: null }, 1],
    ["python-senza-opencv", { ...tutti, python3: 1 }, 1],
  ];
  for (const [nome, finti, atteso] of casi) {
    const presenti = Object.fromEntries(Object.entries(finti).filter(([, u]) => u !== null));
    const bin = binStrumenti(nome, presenti);
    for (const [etichetta, shell] of shellDaProvare(p)) {
      const r = esegui(p.run, shell, { cwd: BASE, path: bin });
      const uscita = (r.stdout || "") + (r.stderr || "");
      if (atteso === 0) assert.equal(r.status, 0, `[${etichetta}] con tutti gli strumenti il passo deve passare, invece esce ${r.status}:\n${uscita.slice(-800)}`);
      else assert.notEqual(r.status, 0, `[${etichetta}] caso «${nome}»: lo strumento manca e il passo è passato lo stesso\n${uscita.slice(-800)}`);
    }
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// ⑤ I FILE FUORI DA CREATIVI/ CHE LE PROVE USANO
// ═════════════════════════════════════════════════════════════════════════════

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(['"])([^'"\n]+)\1/g;
const CODICE = /\.(mjs|cjs|js)$/;

/**
 * I file fuori da creativi/ raggiunti dagli import (statici, dinamici con stringa, require) a partire dalle
 * prove e da ogni programma della cartella che le contiene (`creativi/generatore/` per
 * `creativi/generatore/test/x.test.mjs`): le prove lanciano quei programmi, non solo li importano.
 * Non vede un percorso costruito a runtime (`join(REPO, "cervello", …)`): limite dichiarato.
 */
export function importFuori(radice, altreRadici = []) {
  const radici = new Set(altreRadici.map((f) => join(radice, f)));
  for (const prova of proveSotto(radice)) {
    radici.add(join(radice, prova));
    const cartellaProva = dirname(join(radice, prova));
    const progetto = basename(cartellaProva) === "test" ? dirname(cartellaProva) : cartellaProva;
    const scendi = (dir) => {
      for (const v of readdirSync(dir, { withFileTypes: true })) {
        if (v.name === "node_modules" || v.name.startsWith(".")) continue;
        if (v.isDirectory()) scendi(join(dir, v.name));
        else if (CODICE.test(v.name)) radici.add(join(dir, v.name));
      }
    };
    scendi(progetto);
  }
  const visti = new Set();
  const fuori = new Map();
  const coda = [...radici];
  while (coda.length) {
    const f = coda.pop();
    if (visti.has(f)) continue;
    visti.add(f);
    let src;
    try { src = readFileSync(f, "utf8"); } catch { continue; }
    for (const m of src.matchAll(IMPORT)) {
      if (!m[2].startsWith(".")) continue;
      const t = resolve(dirname(f), m[2]);
      if (!existsSync(t) || !statSync(t).isFile()) continue;
      const rel = relative(radice, t).split(sep).join("/");
      if (!rel.startsWith(`${CARTELLA}/`)) {
        if (!fuori.has(rel)) fuori.set(rel, new Set());
        fuori.get(rel).add(relative(radice, f).split(sep).join("/"));
      }
      if (CODICE.test(t)) coda.push(t);
    }
  }
  return fuori;
}

test("⑤ ogni file fuori da creativi/ che le prove usano fa partire il workflow: import, prove di cervello/test/ e i loro programmi", () => {
  const fuori = importFuori(REPO, Object.keys(PROVE_DI_CERVELLO));
  for (const [prova, programmi] of Object.entries(PROVE_DI_CERVELLO)) {
    const src = readFileSync(join(REPO, prova), "utf8");
    if (!fuori.has(prova)) fuori.set(prova, new Set(["il passo del workflow, che la lancia"]));
    for (const prog of programmi) {
      assert.ok(existsSync(join(REPO, prog)), `${prog} non c'è più: aggiorna PROVE_DI_CERVELLO`);
      assert.ok(src.includes(dirname(prog).split("/").slice(-2).join("/")) || src.includes(basename(prog)),
        `${prova} non nomina più ${prog}: l'elenco PROVE_DI_CERVELLO è invecchiato`);
      if (!prog.startsWith(`${CARTELLA}/`)) {
        if (!fuori.has(prog)) fuori.set(prog, new Set());
        fuori.get(prog).add(prova);
      }
    }
  }
  const eventi = eventiDelWorkflow(testoWorkflow());
  assert.ok(eventi, "non so leggere la sezione «on:»");
  for (const evento of ["pull_request", "push"]) {
    const percorsi = voci(eventi[evento] || [], "paths");
    if (!percorsi) continue; // nessun filtro: parte su tutto
    const scoperti = [...fuori.keys()].filter((f) => !percorsi.some((filtro) => combacia(filtro, f)));
    assert.deepEqual(scoperti, [],
      `«${evento}»: ${scoperti.map((f) => `${f} (serve a ${[...fuori.get(f)].join(", ")})`).join("; ")} non è nei paths. ` +
      "Se cambia, le prove dei video che lo usano non partono, e il rosso esce alla richiesta dopo come se fosse colpa sua (voce 44, un piano più su).");
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// IL LETTORE, PROVATO SU WORKFLOW FINTI COSTRUITI QUI
// ═════════════════════════════════════════════════════════════════════════════

test("il lettore legge davvero: script, shell (passo → job → workflow), eventi, filtri, e si ferma su ciò che non sa leggere", () => {
  // Se il lettore sbagliasse, le prove sopra girerebbero su uno script sbagliato e passerebbero per caso.
  const finto = [
    "on:",
    "  pull_request:",
    "    branches: [main]",
    "    paths:",
    '      - "creativi/**"',
    "  push:",
    "    branches: [main]",
    "defaults:",
    "  run:",
    "    shell: bash",
    "jobs:",
    "  x:",
    "    defaults:",
    "      run:",
    "        shell: sh",
    "    steps:",
    "      - name: Prima",
    "        run: echo prima",
    "      # un commento fra i passi",
    `      - name: "${PASSO_PROVE}"`,
    "        shell: bash -e {0}",
    "        run: | # lo script",
    "          echo uno",
    "",
    "          if true; then",
    "            echo due",
    "          fi",
    "      - name: Dopo",
    "        run: echo dopo",
  ].join("\n");
  const p = passoDelWorkflow(finto, PASSO_PROVE);
  assert.equal(p.run.trim(), "echo uno\n\nif true; then\n  echo due\nfi");
  assert.equal(p.shell, "bash -e {0}", "la shell del passo vince");
  assert.equal(passoDelWorkflow(finto, "Prima").shell, "sh", "poi quella del job");
  assert.equal(passoDelWorkflow(finto.replace("    defaults:\n      run:\n        shell: sh\n", ""), "Prima").shell, "bash", "poi quella del workflow");
  assert.equal(passoDelWorkflow(finto.replace(/defaults:\n {2}run:\n {4}shell: bash\n/, "").replace("    defaults:\n      run:\n        shell: sh\n", ""), "Prima").shell, null, "e se non c'è niente, null");
  assert.equal(passoDelWorkflow(finto, "Nessuno"), null);
  assert.deepEqual(passiConRun(finto).nomi, ["Prima", PASSO_PROVE, "Dopo"]);

  assert.deepEqual(comandoDiGitHub(null, "f").slice(1), ["-e", "f"]);
  assert.deepEqual(comandoDiGitHub("bash", "f").slice(1), ["--noprofile", "--norc", "-eo", "pipefail", "f"]);
  assert.deepEqual(shellSicura(comandoDiGitHub("bash", "f")), { errexit: true, pipefail: true });
  assert.deepEqual(shellSicura(comandoDiGitHub(null, "f")), { errexit: true, pipefail: false });
  assert.deepEqual(shellSicura(comandoDiGitHub("bash -e {0}", "f")), { errexit: true, pipefail: false });
  assert.deepEqual(shellSicura(comandoDiGitHub("bash {0}", "f")), { errexit: false, pipefail: false });
  assert.deepEqual(shellSicura(comandoDiGitHub("bash -e -o pipefail {0}", "f")), { errexit: true, pipefail: true });

  for (const [forma, riga] of [["piegato", "        run: >"], ["rientro esplicito", "        run: |2"]]) {
    assert.throws(() => passoDelWorkflow(finto.replace("        run: | # lo script", riga), PASSO_PROVE), FormaNonLetta, `run ${forma}: deve fermarsi, non leggere male`);
  }
  const senzaJob = finto.replace("    defaults:\n      run:\n        shell: sh\n", "");
  assert.throws(() => passoDelWorkflow(senzaJob.replace("defaults:\n  run:\n    shell: bash", "defaults: { run: { shell: bash } }"), "Dopo"), FormaNonLetta,
    "defaults in linea: deve fermarsi, non far finta che la shell non ci sia");
  assert.throws(() => comandoDiGitHub("bash -e", "f"), FormaNonLetta);

  const ev = eventiDelWorkflow(finto);
  assert.deepEqual(voci(ev.pull_request, "paths"), ["creativi/**"]);
  assert.deepEqual(voci(ev.push, "branches"), ["main"]);
  assert.equal(voci(ev.push, "paths"), null);

  assert.ok(combacia("creativi/**", "creativi/generatore/test/a.test.mjs"));
  assert.ok(combacia("cervello/ora-piacenza.mjs", "cervello/ora-piacenza.mjs"));
  assert.ok(combacia("cervello/*.mjs", "cervello/ora-piacenza.mjs"));
  assert.ok(!combacia("cervello/*.mjs", "cervello/vps/x.mjs"));
  assert.ok(!combacia("creativi/**", "cervello/ora-piacenza.mjs"));
});
