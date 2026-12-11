#!/usr/bin/env node
// 🧭 AR-560 e 🧱 AR-1018 — le due prove del collaudo di fine turno (`cervello/collaudo.mjs`).
//
// AR-560 · LA BASE CHE SI SPOSTA SOTTO I PIEDI. Il collaudo misurava il diff dal commit di partenza
// memorizzato al primo giro. Quando il ramo viene riportato su un main più nuovo (rebase, o reset dopo
// un'unione), quel commit vecchio resta un antenato di HEAD, e tutto quello che main ha fatto nel
// frattempo entrava nel collaudo come lavoro mio. Il caso vero: base del 4/8, main del 10/8, sei giorni
// di commit del server da «ricontrollare». Qui il caso si rigioca su un DEPOSITO FINTO vero: un commit
// mio, tre commit di main che vanno avanti, il ramo riportato sulla base nuova. Il collaudo deve
// contare un file solo — il mio — e dire che la base si è mossa.
//
// AR-1018 · IL GIRO CHE NON CONVERGE. L'hook ripeteva il collaudo finché un giro usciva a mani vuote,
// senza tetto. La regola della skill cantiere («Quando fermarsi») dice: al terzo rosso sullo stesso
// pezzo il giro dopo non parte da solo, la scelta passa a Nicola. Qui si prova che il tetto scatta al
// terzo giro che cambia il lavoro, che sullo stesso pezzo poi il cancello tace, e che un pezzo nuovo
// riparte dal giro 1.
//
// Si lancia con: node --test cervello/test/collaudo-base-che-si-sposta.test.mjs

import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  REGISTRO_COLLAUDO,
  TETTO_GIRI_ROSSI,
  ancoraAllaBaseVera,
  baseDelCollaudo,
  collaudoAlloStop,
  verdettoCollaudo,
} from "../collaudo.mjs";

const ENV = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" };
for (const k of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE"]) delete ENV[k];

/** Un deposito finto con la stessa forma del repo: `_tmp_` ignorati, il registro in `cervello/`. */
function deposito() {
  const dir = mkdtempSync(join(tmpdir(), "collaudo-base-"));
  const g = (...a) => execFileSync("git", ["-C", dir, ...a], { env: ENV, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const scrivi = (p, t) => {
    mkdirSync(join(dir, p, ".."), { recursive: true });
    writeFileSync(join(dir, p), t);
  };
  const commit = (msg) => {
    g("add", "-A");
    g("commit", "-q", "--no-verify", "-m", msg);
    return g("rev-parse", "HEAD");
  };
  g("init", "-q", "-b", "main");
  scrivi(".gitignore", "cervello/_tmp_*\n");
  scrivi("cervello/base.mjs", "export const base = 1;\n");
  const A = commit("base del 4/8");
  g("update-ref", "refs/remotes/origin/main", A);
  const registro = (voce) => writeFileSync(join(dir, REGISTRO_COLLAUDO), JSON.stringify(voce));
  const leggiRegistro = () => JSON.parse(readFileSync(join(dir, REGISTRO_COLLAUDO), "utf8"));
  return { dir, g, scrivi, commit, A, registro, leggiRegistro, via: () => rmSync(dir, { recursive: true, force: true }) };
}

const senzaSorvegliante = () => ({ esito: { voci: [] } });

// ── AR-560 · la base che si sposta ───────────────────────────────────────────────────────────────

test("AR-560 — ramo riportato su un main più nuovo: il collaudo conta SOLO il mio lavoro e dice che la base si è mossa", () => {
  const d = deposito();
  try {
    // Il mio lavoro, sul ramo, dalla base del 4/8.
    d.g("checkout", "-q", "-b", "lavoro");
    d.scrivi("cervello/mio.mjs", "export const mio = 1;\n");
    const W = d.commit("il mio lavoro");
    // Il primo giro di collaudo ha memorizzato la base del 4/8.
    d.registro({ impronta: "vecchia", esito: "chiesto", giro: 1, da: d.A });

    // Intanto main va avanti di tre commit del server, che io non ho scritto.
    d.g("checkout", "-q", "main");
    for (const n of [1, 2, 3]) {
      d.scrivi(`MyCity-Vault/90-Memoria-AI/server-${n}.md`, `giro del server ${n}\n`);
      d.commit(`server ${n}`);
    }
    const nuovoMain = d.g("rev-parse", "HEAD");
    d.g("update-ref", "refs/remotes/origin/main", nuovoMain);

    // Il ramo viene riportato sul main nuovo, col mio commit rigiocato sopra (rebase).
    d.g("checkout", "-q", "lavoro");
    d.g("reset", "-q", "--hard", nuovoMain);
    d.g("cherry-pick", W);

    // La base memorizzata è ancora un antenato di HEAD: è la condizione che faceva entrare main.
    d.g("merge-base", "--is-ancestor", d.A, "HEAD");

    const { base, nota } = baseDelCollaudo(d.leggiRegistro(), d.A, true, false, d.dir);
    assert.equal(base, nuovoMain, "la base deve salire all'antenato comune con origin/main, non restare al 4/8");
    assert.match(nota || "", /la base si è mossa/, "e il referto lo deve dire, non farlo in silenzio");

    const r = collaudoAlloStop({ da: d.A, turno: true, cwd: d.dir, delta: senzaSorvegliante });
    const testo = r.righe.join("\n");
    assert.match(testo, /1 file toccati/, `un file solo è mio (cervello/mio.mjs); i tre del server no. Referto:\n${testo}`);
    assert.match(testo, new RegExp(`git diff ${nuovoMain}`), "il diff da rileggere parte dalla base nuova");
    assert.match(testo, /la base si è mossa/, "la dichiarazione arriva nelle istruzioni del giro");
    assert.equal(d.leggiRegistro().da, nuovoMain, "e il registro ricorda la base vera per i giri dopo");
  } finally {
    d.via();
  }
});

test("AR-560 — ramo fermo: la base memorizzata resta quella, e non si dichiara niente", () => {
  const d = deposito();
  try {
    d.g("checkout", "-q", "-b", "lavoro");
    d.scrivi("cervello/mio.mjs", "export const mio = 1;\n");
    d.commit("il mio lavoro");
    d.registro({ impronta: "vecchia", esito: "chiesto", giro: 1, da: d.A });
    const { base, nota } = baseDelCollaudo(d.leggiRegistro(), d.A, true, false, d.dir);
    assert.equal(base, d.A);
    assert.equal(nota, null, "un avviso che compare sempre si impara a non leggerlo");
  } finally {
    d.via();
  }
});

test("AR-560 — un'ancora del turno PIÙ AVANTI dell'antenato comune resta lei: la base sale, non scende mai", () => {
  const d = deposito();
  try {
    d.g("checkout", "-q", "-b", "lavoro");
    d.scrivi("cervello/turno-di-ieri.mjs", "export const ieri = 1;\n");
    const ancora = d.commit("turno di ieri, già collaudato");
    d.scrivi("cervello/turno-di-oggi.mjs", "export const oggi = 1;\n");
    d.commit("turno di oggi");
    const { base, nota } = baseDelCollaudo(null, ancora, true, false, d.dir);
    assert.equal(base, ancora, "l'antenato comune è più indietro: scendere lì rimetterebbe nel collaudo il turno di ieri");
    assert.equal(nota, null);
    const r = collaudoAlloStop({ da: ancora, turno: true, cwd: d.dir, delta: senzaSorvegliante });
    assert.match(r.righe.join("\n"), /1 file toccati/, "solo il turno di oggi");
  } finally {
    d.via();
  }
});

test("AR-560 — senza origin/main né main la base resta la scelta, ma il limite si DICHIARA", () => {
  const v = ancoraAllaBaseVera({ scelta: "abc123", comune: null });
  assert.equal(v.base, "abc123");
  assert.match(v.nota, /non ho potuto calcolare l'antenato comune/, "una base non controllata non si spaccia per controllata");
});

// ── AR-1018 · il tetto del terzo rosso ───────────────────────────────────────────────────────────

test("AR-1018 — il terzo giro che cambia ancora lo stesso lavoro non chiede un quarto giro: passa a Nicola", () => {
  // La catena vera, giro per giro: chiedi → (corregge) → chiedi → (corregge) → chiedi → (corregge) → TETTO.
  let registro = null;
  let v = verdettoCollaudo({ lavoro: true, impronta: "i1", registro, base: "B" });
  assert.deepEqual([v.azione, v.giro], ["chiedi", 1]);
  registro = { impronta: "i1", esito: "chiesto", giro: 1, da: "B" };
  v = verdettoCollaudo({ lavoro: true, impronta: "i2", registro, base: "B" });
  assert.deepEqual([v.azione, v.giro, v.rossi], ["chiedi", 2, 1], "il primo giro ha corretto: un rosso");
  registro = { impronta: "i2", esito: "chiesto", giro: 2, rossi: 1, da: "B" };
  v = verdettoCollaudo({ lavoro: true, impronta: "i3", registro, base: "B" });
  assert.deepEqual([v.azione, v.giro, v.rossi], ["chiedi", 3, 2], "il secondo giro ha corretto: due rossi");
  registro = { impronta: "i3", esito: "chiesto", giro: 3, rossi: 2, da: "B" };
  v = verdettoCollaudo({ lavoro: true, impronta: "i4", registro, base: "B" });
  assert.equal(v.azione, "tetto", `al terzo rosso il giro non riparte da solo (tetto ${TETTO_GIRI_ROSSI}); uscito ${JSON.stringify(v)}`);
  assert.equal(v.rossi, 3);
});

test("AR-1018 — dopo il tetto lo stesso pezzo tace; un pezzo NUOVO riparte dal giro 1", () => {
  const registro = { impronta: "i4", esito: "tetto", giro: 3, rossi: 3, da: "B" };
  assert.equal(verdettoCollaudo({ lavoro: true, impronta: "i4", registro, base: "B" }).azione, "niente", "stesso stato: già passato a Nicola");
  assert.equal(verdettoCollaudo({ lavoro: true, impronta: "i5", registro, base: "B" }).azione, "niente", "stesso pezzo (stessa base), ritoccato ancora: non si richiede");
  const nuovo = verdettoCollaudo({ lavoro: true, impronta: "i9", registro, base: "C" });
  assert.deepEqual([nuovo.azione, nuovo.giro], ["chiedi", 1], "base nuova = lavoro nuovo: il suo collaudo parte da capo");
});

test("AR-1018 — un giro interrotto (impronta uguale) si richiede ma NON conta come rosso", () => {
  const registro = { impronta: "i3", esito: "chiesto", giro: 3, rossi: 2, da: "B" };
  const v = verdettoCollaudo({ lavoro: true, impronta: "i3", registro, base: "B" });
  assert.equal(v.azione, "chiedi", "il terzo giro non è mai tornato: si richiede, non si salta al tetto");
  assert.equal(v.rossi, 2);
});

test("AR-1018 — nel deposito vero: il tetto ferma UNA volta con il messaggio per Nicola, poi tace", () => {
  const d = deposito();
  try {
    d.g("checkout", "-q", "-b", "lavoro");
    d.scrivi("cervello/mio.mjs", "export const mio = 1;\n");
    d.commit("il mio lavoro");
    // Tre giri chiesti, due già rossi, e il terzo ha appena cambiato il lavoro (impronta diversa).
    d.registro({ impronta: "prima-della-correzione", esito: "chiesto", giro: 3, rossi: 2, da: d.A });
    const voci = [{ gravita: "grave", classe: "prova-accecata", file: "cervello/mio.mjs", riga: 1, cosa: "una voce grave rimasta" }];
    const r = collaudoAlloStop({ da: d.A, turno: true, cwd: d.dir, delta: () => ({ esito: { voci } }) });
    const testo = r.righe.join("\n");
    assert.match(testo, /^❌ COLLAUDO — TETTO RAGGIUNTO/, `deve fermare con ❌, o nessuno lo legge. Uscito:\n${testo}`);
    assert.match(testo, /la scelta passa a Nicola/);
    assert.match(testo, /1 voci gravi/, "le voci gravi rimaste vanno a Nicola insieme alla scelta");
    assert.doesNotMatch(testo, /rileggi il lavoro INTERO/, "non è un quarto giro travestito");
    assert.equal(d.leggiRegistro().esito, "tetto");

    const dopo = collaudoAlloStop({ da: d.A, turno: true, cwd: d.dir, delta: senzaSorvegliante });
    assert.deepEqual(dopo.righe, [], "sullo stesso pezzo il cancello non ripete né il tetto né il giro");
  } finally {
    d.via();
  }
});
