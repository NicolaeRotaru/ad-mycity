// AR-1515 — prove-oneste diventa cieco per sempre quando una prova viene spostata su un file nato dopo la
// scheda, e il cancello esce 2 su ogni richiesta (node --test, nessuna rete).
//
// Il caso vero, 11/12/2026. Dalle 21:22 (#1365, che ha convertito 15 prove a pattern su 16) il cancello
// usciva 2 su OGNI richiesta, anche su quelle che toccano solo la memoria (#1382, #1386). L'unica prova a
// pattern rimasta aperta, AR-352, è nata il 29/7 13:05 puntando a CLAUDE.md; il 5/11 (#930) il testo è
// passato in cervello/MANUALE-AD.md e la prova è stata spostata con lui. Il runner scarica la storia intera
// (`fetch-depth: 0`), ma il file di adesso alla nascita non c'era: «1 controllate, ZERO misurate». E il
// guardiano consigliava `git fetch --unshallow`, cioè mandava a cercare la cura nel checkout.
//
// La cura: il cantiere è sotto git, quindi la riga che ha portato la scheda dice dove guardava la prova il
// giorno in cui è nata. Lì si misura la prova di adesso.
//
// Ogni caso gira il guardiano VERO, da una COPIA del cervello in una cartella temporanea, su un deposito
// con le date della storia vera (catalogo delle scorciatoie, voci 13 e 35): mai il cantiere vero.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { avvisoPrimaDiChiudere } from "../prove-oneste.mjs";
import { istanteNascita, provaControllabile } from "../prove-regole.mjs";
import { verdettoChiusura } from "../chiusura-dichiarata.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");
const CANTIERE = "MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json";

function git(dir, args, data = null) {
  const env = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
  if (data) Object.assign(env, { GIT_AUTHOR_DATE: data, GIT_COMMITTER_DATE: data });
  const r = spawnSync("git", args, { cwd: dir, encoding: "utf8", env });
  assert.equal(r.status, 0, `git ${args.join(" ")} è fallito: ${r.stderr}`);
  return r.stdout.trim();
}

/** Un deposito vuoto col cervello vero copiato dentro (non tracciato: il guardiano lo legge dal disco). */
function deposito() {
  const dir = mkdtempSync(join(tmpdir(), "prova-spostata-"));
  cpSync(join(REPO, "cervello"), join(dir, "cervello"), {
    recursive: true,
    filter: (s) => !s.includes(`${"cervello"}/test`) && !s.includes(`${"cervello"}/vps`) && !/\/_tmp_/.test(s),
  });
  mkdirSync(join(dir, dirname(CANTIERE)), { recursive: true });
  writeFileSync(join(dir, ".gitignore"), "cervello/\n");
  git(dir, ["init", "-q", "-b", "main"]);
  git(dir, ["config", "user.email", "prova@example.com"]);
  git(dir, ["config", "user.name", "Prova"]);
  git(dir, ["config", "commit.gpgsign", "false"]);
  return dir;
}

function scrivi(dir, file, testo) {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), testo);
}

function cantiere(dir, difetti) {
  scrivi(dir, CANTIERE, `${JSON.stringify({ difetti }, null, 1)}\n`);
}

function commit(dir, messaggio, data) {
  git(dir, ["add", "-A"]);
  git(dir, ["commit", "-q", "--no-verify", "-m", messaggio], data);
}

function guardiano(dir, env = {}) {
  const r = spawnSync("node", [join(dir, "cervello/prove-oneste.mjs")], { cwd: dir, encoding: "utf8", timeout: 60_000, env: { ...process.env, ...env } });
  return { codice: r.status, uscita: `${r.stdout || ""}${r.stderr || ""}` };
}

// Il testo vero di CLAUDE.md alla nascita di AR-352 (la riga del comando, com'era il 29/7) e quello vero
// del manuale dopo il 5/11: il pattern di oggi non è vero su nessuno dei due.
const CLAUDE_ALLA_NASCITA =
  '- **"fai un giro"** → giro (`cervello/giro.md`): leggi i dati reali (Supabase MCP), controlla le sentinelle, scrivi briefing.\n';
const MANUALE_DOPO = '- **"fai un giro"** → `cervello/giro.md`; la memoria si pubblica su `main`.\n';
const PROVA_DI_OGGI = { pattern: '\\*\\*"fai un giro"\\*\\*[\\s\\S]{0,300}REST', presente: true };

/**
 * La storia di AR-352, con le sue date: un CLAUDE.md di giugno, la scheda che entra il 29/7 pomeriggio
 * (nata alle 13:05) puntando a CLAUDE.md, il manuale che nasce il 5/11 e la prova spostata lì.
 */
function storiaDiAR352(dir, { claudeAllaNascita = CLAUDE_ALLA_NASCITA, id = "AR-352" } = {}) {
  scrivi(dir, "CLAUDE.md", claudeAllaNascita);
  cantiere(dir, []);
  commit(dir, "giugno", "2026-06-20T10:00:00+02:00");
  const scheda = { id, titolo: "la riga del comando manda ancora all'MCP", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05" };
  cantiere(dir, [{ ...scheda, verifica: { file: "CLAUDE.md", ...PROVA_DI_OGGI } }]);
  commit(dir, "radiografia del 29/7", "2026-07-29T16:22:00+02:00");
  scrivi(dir, "CLAUDE.md", "il manuale è in due parti\n");
  scrivi(dir, "cervello-manuale/MANUALE-AD.md", MANUALE_DOPO);
  cantiere(dir, [{ ...scheda, verifica: { file: "cervello-manuale/MANUALE-AD.md", ...PROVA_DI_OGGI } }]);
  commit(dir, "il manuale in due parti", "2026-11-05T15:37:00+01:00");
  return scheda;
}

test("il caso che ha rotto: prova spostata su un file nato dopo la scheda ⇒ misurata dove stava alla nascita, uscita 0", () => {
  const dir = deposito();
  try {
    const scheda = storiaDiAR352(dir);
    // Una scheda aperta con una prova che gira, PRIMA di AR-352: l'avviso deve nominare la prova a pattern, non la prima aperta.
    cantiere(dir, [
      { id: "AR-020", gravita: "minore", stato: "aperto", nato: "2026-07-01 10:00", verifica: { comando: "node --test cervello/test/x.test.mjs" } },
      { ...scheda, verifica: { file: "cervello-manuale/MANUALE-AD.md", ...PROVA_DI_OGGI } },
    ]);
    commit(dir, "entra una scheda col comando", "2026-11-20T10:00:00+01:00");
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 0, `doveva misurare sul CLAUDE.md di allora, non dichiararsi cieco:\n${uscita}`);
    assert.match(uscita, /1 prove misurate su 1 controllate/);
    assert.match(uscita, /AR-352: cervello-manuale\/MANUALE-AD\.md → misurata su CLAUDE\.md/);
    // Collaudo del 12/12 (B2): la trappola dell'ultima prova si dice dove agisce chi chiude la scheda.
    assert.match(uscita, /AR-352 è l'ultima prova a pattern aperta[\s\S]*LAVORO-APERTO\.md/);
    assert.doesNotMatch(uscita, /AR-020 è l'ultima/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("la variante scomoda: la prova di oggi era GIÀ vera sul file di allora ⇒ uscita 1, e il motivo nomina quel file", () => {
  const dir = deposito();
  try {
    // Alla nascita CLAUDE.md diceva già «REST» subito dopo il comando: la prova spostata descrive il bug.
    storiaDiAR352(dir, { claudeAllaNascita: '- **"fai un giro"** → leggi i dati dal REST.\n' });
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 1, `una prova già vera alla nascita, solo spostata di file, deve restare rossa:\n${uscita}`);
    assert.match(uscita, /PROVE DISONESTE/);
    assert.match(uscita, /\(CLAUDE\.md: \//, "il motivo deve nominare il file dove il pattern era già vero, non quello di adesso");
    // Il «come si ripara» consiglia di cambiarla in un comando: è il gesto che lascia il guardiano a zero prove.
    assert.match(uscita, /⚠️ {2}AR-352 è l'ultima prova a pattern aperta\. Chiuderla o cambiarla/, "l'avviso serve anche col rosso");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("una scheda creata apposta con una prova già vera alla nascita ⇒ uscita 1 (il guardiano vede ancora)", () => {
  const dir = deposito();
  try {
    storiaDiAR352(dir);
    // Oggi: una scheda nuova, nata dopo l'ultimo commit, con una prova su un file che esiste già e che la
    // soddisfa già. È la forma esatta delle 91 schede del 27/7.
    const c = [
      { id: "AR-352", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05", verifica: { file: "cervello-manuale/MANUALE-AD.md", ...PROVA_DI_OGGI } },
      { id: "AR-9001", titolo: "finta", gravita: "minore", stato: "aperto", nato: "2026-11-06 09:00", verifica: { file: "CLAUDE.md", pattern: "in due parti", presente: true } },
    ];
    cantiere(dir, c);
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 1, uscita);
    assert.match(uscita, /AR-9001/);
    assert.doesNotMatch(uscita, /· AR-352 \[/, "AR-352 resta onesta: non va accusata insieme alla finta");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("scheda nata già puntando a un file che non c'era ⇒ resta cieca (2), e non consiglia un fetch con la storia intera", () => {
  const dir = deposito();
  try {
    scrivi(dir, "CLAUDE.md", "qualcosa\n");
    cantiere(dir, [{ id: "AR-7", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05", verifica: { file: "nuovo.md", pattern: "cura", presente: true } }]);
    commit(dir, "la scheda nasce puntando a un file futuro", "2026-07-29T16:22:00+02:00");
    scrivi(dir, "nuovo.md", "niente\n");
    commit(dir, "il file arriva dopo", "2026-11-05T15:37:00+01:00");
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 2, `dove non si sa dove guardava la prova alla nascita, si resta ciechi:\n${uscita}`);
    assert.match(uscita, /ZERO misurate/);
    assert.doesNotMatch(uscita, /--unshallow/, "con la storia intera il consiglio del fetch manda a cercare la cura nel posto sbagliato");
    assert.match(uscita, /La storia è intera/);
    assert.match(uscita, /Attenzione: è l'unica prova a pattern aperta\. Chiuderla o cambiarla/, "chi converte l'ultima prova deve sapere dove porta");
    assert.match(uscita, /1 prova punta a un file che alla nascita/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("il legame è per id esatto: AR-35 non prende il file di AR-352, e una scansione sola le data tutte e due", () => {
  const dir = deposito();
  try {
    scrivi(dir, "VECCHIO-A.md", "a\n");
    scrivi(dir, "VECCHIO-B.md", "b\n");
    cantiere(dir, []);
    commit(dir, "giugno", "2026-06-20T10:00:00+02:00");
    // AR-352 entra per prima (su A), AR-35 dopo (su B): un legame per prefisso darebbe A anche ad AR-35.
    const a352 = { id: "AR-352", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05" };
    const a35 = { id: "AR-35", gravita: "minore", stato: "aperto", nato: "2026-08-02 09:00" };
    cantiere(dir, [{ ...a352, verifica: { file: "VECCHIO-A.md", pattern: "cura", presente: true } }]);
    commit(dir, "entra AR-352", "2026-07-29T16:22:00+02:00");
    cantiere(dir, [
      { ...a352, verifica: { file: "VECCHIO-A.md", pattern: "cura", presente: true } },
      // Su B la prova di oggi era già vera alla nascita di AR-35: se il guardiano guardasse A, la perderebbe.
      { ...a35, verifica: { file: "VECCHIO-B.md", pattern: "b", presente: true } },
    ]);
    commit(dir, "entra AR-35", "2026-08-02T12:00:00+02:00");
    scrivi(dir, "NUOVO.md", "a b\n");
    cantiere(dir, [
      { ...a352, verifica: { file: "NUOVO.md", pattern: "cura", presente: true } },
      { ...a35, verifica: { file: "NUOVO.md", pattern: "b", presente: true } },
    ]);
    commit(dir, "tutte e due spostate su un file nuovo", "2026-11-05T15:37:00+01:00");
    // Ogni `log -S` rilegge tutte le versioni del cantiere (circa 1,8 s sul repo vero): git stesso dice
    // quante volte è stato lanciato, e una scansione per scheda farebbe mezzo minuto con 16 schede.
    const traccia = join(dir, "traccia-git.txt");
    const { codice, uscita } = guardiano(dir, { GIT_TRACE: traccia });
    const righe = existsSync(traccia) ? readFileSync(traccia, "utf8").match(/built-in: git log .*--pickaxe-regex.*/g) || [] : null;
    assert.equal(righe?.length, 1, "le due schede spostate si datano con UNA scansione del cantiere, non una per scheda");
    // Senza il perimetro la scansione rilegge ogni file di ogni commit: sul repo vero 16,8 s contro i 20 di git().
    assert.match(righe[0], /-- MyCity-Vault\/90-Memoria-AI\/auto-coscienza\/cantiere-difetti\.json\s*$/, "la scansione guarda solo il cantiere");
    assert.equal(codice, 1, uscita);
    assert.match(uscita, /2 misurate sul file a cui puntavano/);
    assert.match(uscita, /AR-35: NUOVO\.md → misurata su VECCHIO-B\.md/);
    assert.match(uscita, /AR-352: NUOVO\.md → misurata su VECCHIO-A\.md/);
    assert.match(uscita, /· AR-35 \[minore\][\s\S]*VECCHIO-B\.md: \/b\//);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("la scheda ricopiata due volte DOPO lo spostamento (una fusione di rami) ⇒ conta la prima volta che è entrata", () => {
  const dir = deposito();
  try {
    const scheda = storiaDiAR352(dir);
    const spostata = { ...scheda, verifica: { file: "cervello-manuale/MANUALE-AD.md", ...PROVA_DI_OGGI } };
    // Due rami che portano la stessa scheda si incontrano: per un commit ce n'è una copia in più, poi si
    // toglie. È successo davvero («due AR-444 diversi»), e il numero di righe con quell'id cambia due volte
    // dopo lo spostamento: chi prende l'ultimo cambio invece del primo vede il file di adesso e resta cieco.
    cantiere(dir, [spostata, { ...spostata }]);
    commit(dir, "fusione con una copia in più", "2026-11-20T10:00:00+01:00");
    cantiere(dir, [spostata]);
    commit(dir, "tolta la copia", "2026-11-20T11:00:00+01:00");
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 0, `la prova è entrata su CLAUDE.md il 29/7, e lì va misurata:\n${uscita}`);
    assert.match(uscita, /→ misurata su CLAUDE\.md/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("nessuna prova a pattern aperta ⇒ esce 2, e il consiglio dice la causa vera: niente da misurare, la scelta è di Nicola", () => {
  const dir = deposito();
  try {
    // Lo stato verso cui va il cantiere: AR-352 ha avuto la sua prova che gira, e di prove a pattern non ne restano.
    scrivi(dir, "CLAUDE.md", CLAUDE_ALLA_NASCITA);
    cantiere(dir, [{ id: "AR-352", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05", verifica: { comando: "node --test cervello/test/giro.test.mjs" } }]);
    commit(dir, "AR-352 con un comando", "2026-07-29T16:22:00+02:00");
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 2, uscita);
    assert.match(uscita, /nessuna prova a pattern aperta/);
    assert.match(uscita, /LAVORO-APERTO\.md/, "deve dire dove sta la scelta che manca");
    assert.doesNotMatch(uscita, /Si curano con una prova comportamentale/, "è il gesto che ha portato qui: non lo si prescrive");
    assert.doesNotMatch(uscita, /file che alla nascita/, "nessun file è nato dopo: non c'è nessuna prova");
    assert.doesNotMatch(uscita, /--unshallow/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("storia troncata davvero ⇒ il consiglio è il fetch, e solo lì", () => {
  const sorgente = deposito();
  const dir = mkdtempSync(join(tmpdir(), "prova-spostata-corta-"));
  try {
    storiaDiAR352(sorgente);
    rmSync(dir, { recursive: true, force: true });
    git(tmpdir(), ["clone", "-q", "--depth", "1", `file://${sorgente}`, dir]);
    // Senza «origin» il guardiano non può riprendersi la storia da solo: resta troncata, come su un clone tagliato.
    git(dir, ["remote", "remove", "origin"]);
    cpSync(join(sorgente, "cervello"), join(dir, "cervello"), { recursive: true });
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 2, uscita);
    assert.match(uscita, /per misurare serve quella intera \(git fetch --unshallow, o fetch-depth: 0 nel checkout\)/);
    assert.equal(uscita.match(/git fetch --unshallow/g)?.length, 1, `il consiglio del fetch si dà una volta:\n${uscita}`);
    assert.doesNotMatch(uscita, /La storia è intera/);
  } finally {
    rmSync(sorgente, { recursive: true, force: true });
    rmSync(dir, { recursive: true, force: true });
  }
});

test("il file di allora si misura alla NASCITA, non al commit in cui la scheda è entrata", () => {
  const dir = deposito();
  try {
    // Alle 13:05 del 29/7 CLAUDE.md diceva già «REST» dopo il comando (prova disonesta). Alle 18:00 qualcuno
    // l'ha tolto, e la scheda è entrata nel cantiere solo alle 19:22: al commit d'ingresso la prova sembra onesta.
    // Le ore stanno lontane dalle 13:05 sia in UTC sia a Roma: `nato` si legge nel fuso della macchina.
    scrivi(dir, "CLAUDE.md", '- **"fai un giro"** → leggi i dati dal REST.\n');
    cantiere(dir, []);
    commit(dir, "giugno", "2026-06-20T10:00:00+02:00");
    scrivi(dir, "CLAUDE.md", CLAUDE_ALLA_NASCITA);
    commit(dir, "tolto il REST nel pomeriggio", "2026-07-29T18:00:00+02:00");
    const scheda = { id: "AR-352", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05" };
    cantiere(dir, [{ ...scheda, verifica: { file: "CLAUDE.md", ...PROVA_DI_OGGI } }]);
    commit(dir, "radiografia del 29/7", "2026-07-29T19:22:00+02:00");
    scrivi(dir, "cervello-manuale/MANUALE-AD.md", MANUALE_DOPO);
    cantiere(dir, [{ ...scheda, verifica: { file: "cervello-manuale/MANUALE-AD.md", ...PROVA_DI_OGGI } }]);
    commit(dir, "il manuale in due parti", "2026-11-05T15:37:00+01:00");
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 1, `alla nascita la prova era già vera su CLAUDE.md:\n${uscita}`);
    assert.match(uscita, /\(CLAUDE\.md: \//);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ── Terzo giro (secondo collaudo del 12/12): le cause che non avevano una prova ────────────────────────────────────

/** Una scheda su un file che c'è da giugno: misurabile e onesta (il pattern non c'era alla nascita). */
function onesta(id, nato = "2026-07-29 13:05") {
  return { id, gravita: "minore", stato: "aperto", nato, verifica: { file: "CLAUDE.md", pattern: "riparato", presente: true } };
}

test("una nascita illeggibile o impossibile ⇒ cieco per la NASCITA, non per un file nato dopo", () => {
  for (const nato of ["29/07/2026 13:05", "2026-13-45 13:05", "2026-02-30 10:00", "2026-07-29 25:00"]) {
    const dir = deposito();
    try {
      scrivi(dir, "CLAUDE.md", "qualcosa\n");
      cantiere(dir, []);
      commit(dir, "giugno", "2026-06-20T10:00:00+02:00");
      cantiere(dir, [{ ...onesta("AR-8"), nato }]);
      // Oggi il pattern è vero: con una data impossibile git leggerebbe «adesso» e il guardiano misurerebbe il file di oggi.
      scrivi(dir, "CLAUDE.md", "riparato\n");
      commit(dir, "la scheda", "2026-07-29T16:22:00+02:00");
      const { codice, uscita } = guardiano(dir);
      assert.equal(codice, 2, `«${nato}» non è una nascita: non si misura niente\n${uscita}`);
      assert.match(uscita, /1 scheda non ha una nascita leggibile/, nato);
      assert.doesNotMatch(uscita, /file che alla nascita/, `${nato}: la causa è la data, non un file`);
      assert.doesNotMatch(uscita, /Si cura con una prova comportamentale|Attenzione/, `${nato}: correggere «nato» non chiude la prova`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  assert.equal(istanteNascita("2026-07-29 13:05"), "2026-07-29T13:05:00");
  assert.equal(istanteNascita("2028-02-29"), "2028-02-29T00:00:00", "il 29 febbraio di un anno bisestile c'è");
  for (const storta of ["2026-13-01", "2026-00-10", "2026-04-31", "2027-02-29", "2026-07-29 24:00", "2026-07-29 13:60"]) {
    assert.equal(istanteNascita(storta), null, storta);
  }
});

test("ciechi misti, uno per la nascita e uno per il file ⇒ ognuno con la sua frase, e nessun «Attenzione»", () => {
  const dir = deposito();
  try {
    scrivi(dir, "CLAUDE.md", "qualcosa\n");
    cantiere(dir, [{ ...onesta("AR-8"), nato: "ieri" }, { id: "AR-7", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05", verifica: { file: "nuovo.md", pattern: "cura", presente: true } }]);
    commit(dir, "due schede", "2026-07-29T16:22:00+02:00");
    scrivi(dir, "nuovo.md", "niente\n");
    commit(dir, "il file arriva dopo", "2026-11-05T15:37:00+01:00");
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 2, uscita);
    assert.match(uscita, /1 scheda non ha una nascita leggibile/);
    assert.match(uscita, /1 prova punta a un file che alla nascita/);
    assert.doesNotMatch(uscita, /Attenzione/, "le prove cieche per il file non sono tutte quelle aperte: una è cieca per la data");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("l'avviso c'è solo quando chiuderne una rende cieco il guardiano: due oneste no, una misurata su due sì", () => {
  const dir = deposito();
  try {
    scrivi(dir, "CLAUDE.md", "qualcosa\n");
    cantiere(dir, []);
    commit(dir, "giugno", "2026-06-20T10:00:00+02:00");
    cantiere(dir, [onesta("AR-8"), onesta("AR-9")]);
    commit(dir, "due schede oneste", "2026-07-29T16:22:00+02:00");
    const due = guardiano(dir);
    assert.equal(due.codice, 0, due.uscita);
    assert.match(due.uscita, /2 prove misurate su 2/);
    assert.doesNotMatch(due.uscita, /⚠️/, "chiudendone una resta l'altra: niente avviso");

    // Una misurata e una cieca (50%): chiudere la misurata manda il guardiano a 2, e va detto.
    cantiere(dir, [onesta("AR-8"), { id: "AR-7", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05", verifica: { file: "nuovo.md", pattern: "cura", presente: true } }]);
    commit(dir, "una diventa cieca", "2026-07-29T16:30:00+02:00");
    scrivi(dir, "nuovo.md", "niente\n");
    commit(dir, "il file arriva dopo", "2026-11-05T15:37:00+01:00");
    const meta = guardiano(dir);
    assert.equal(meta.codice, 0, meta.uscita);
    assert.match(meta.uscita, /1 prove misurate su 2/);
    assert.match(meta.uscita, /⚠️ {2}AR-8 è l'unica prova misurata su 2: chiuderne una/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.equal(avvisoPrimaDiChiudere({ controllate: 3, misurate: ["A", "B"] }), "", "2 su 3, chiusa una: 1 su 2, la metà basta");
  assert.match(avvisoPrimaDiChiudere({ controllate: 4, misurate: ["A", "B"] }), /^A, B sono le sole prove misurate su 4/);
  assert.equal(avvisoPrimaDiChiudere({ controllate: 2, misurate: [] }), "");
});

test("storia troncata e zero prove ⇒ niente consiglio del fetch: la storia non c'entra", () => {
  const sorgente = deposito();
  const dir = mkdtempSync(join(tmpdir(), "prova-spostata-corta-"));
  try {
    scrivi(sorgente, "CLAUDE.md", "qualcosa\n");
    cantiere(sorgente, [{ id: "AR-352", gravita: "minore", stato: "aperto", nato: "2026-07-29 13:05", verifica: { comando: "node --test cervello/test/giro.test.mjs" } }]);
    commit(sorgente, "uno", "2026-07-29T16:22:00+02:00");
    scrivi(sorgente, "CLAUDE.md", "altro\n");
    commit(sorgente, "due", "2026-11-05T15:37:00+01:00");
    rmSync(dir, { recursive: true, force: true });
    git(tmpdir(), ["clone", "-q", "--depth", "1", `file://${sorgente}`, dir]);
    git(dir, ["remote", "remove", "origin"]);
    cpSync(join(sorgente, "cervello"), join(dir, "cervello"), { recursive: true });
    const { codice, uscita } = guardiano(dir);
    assert.equal(codice, 2, uscita);
    assert.match(uscita, /nessuna prova a pattern aperta/);
    assert.doesNotMatch(uscita, /git fetch --unshallow/, `con zero prove un fetch non cambia niente:\n${uscita}`);
    assert.doesNotMatch(uscita, /NESSUNA prova è ricostruibile|il passato non c'è/, "con zero prove la storia tagliata non è la causa: non la si nomina");
  } finally {
    rmSync(sorgente, { recursive: true, force: true });
    rmSync(dir, { recursive: true, force: true });
  }
});

test("il cantiere vero: finché resta una sola prova a pattern aperta, la sua chiusura automatica è bloccata", () => {
  // Il secondo collaudo del 12/12 ha chiuso AR-352 con `auto-fix verifica --applica`, la porta che usa la skill
  // cantiere dopo ogni unione, e il cancello è andato a 2. L'avviso nell'uscita del guardiano lì non si vede.
  // Questa prova cambia insieme al guardiano il giorno che Nicola sceglie cosa deve dire con zero prove.
  const { difetti } = JSON.parse(readFileSync(join(REPO, CANTIERE), "utf8"));
  const aPattern = difetti.filter((d) => d && d.stato !== "chiuso" && provaControllabile(d.verifica));
  if (aPattern.length !== 1) return;
  const [ultima] = aPattern;
  const v = verdettoChiusura(ultima, "risolto");
  assert.equal(v.chiude, false, `${ultima.id} è l'ultima prova a pattern aperta e auto-fix la chiuderebbe: ${JSON.stringify(v)}`);
  assert.equal(v.bloccata, true);
  assert.match(ultima.chiusura_motivo, /LAVORO-APERTO\.md/, "il blocco dice dove sta la scelta");
});
