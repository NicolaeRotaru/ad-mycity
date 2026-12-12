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
  statoDelLavoro,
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

test("AR-560 — main FUSO dentro il ramo (il caso normale qui): il collaudo conta SOLO il mio lavoro e dice che la base si è mossa", () => {
  // La variante che il primo giro non copriva, trovata dal collaudo indipendente dell'11/12: dopo una
  // fusione il punto memorizzato e l'antenato comune stanno su due linee diverse, nessuno contiene
  // l'altro. Il primo giro guardava solo «il punto è PRIMA del comune», e qui contava 6 file di cui 5
  // di main, senza una parola.
  const d = deposito();
  try {
    d.g("checkout", "-q", "-b", "lavoro");
    d.scrivi("cervello/mio.mjs", "export const mio = 1;\n");
    const mio = d.commit("il mio lavoro");
    d.registro({ impronta: "vecchia", esito: "chiesto", giro: 1, da: mio });
    d.g("checkout", "-q", "main");
    for (const n of [1, 2, 3, 4, 5]) {
      d.scrivi(`MyCity-Vault/90-Memoria-AI/server-${n}.md`, `giro del server ${n}\n`);
      d.commit(`server ${n}`);
    }
    const nuovoMain = d.g("rev-parse", "HEAD");
    d.g("update-ref", "refs/remotes/origin/main", nuovoMain);
    d.g("checkout", "-q", "lavoro");
    d.g("merge", "-q", "--no-edit", "--no-ff", "origin/main");
    d.scrivi("cervello/mio.mjs", "export const mio = 2; // il lavoro di questo turno\n");

    const { base, nota } = baseDelCollaudo(d.leggiRegistro(), null, false, false, d.dir);
    assert.equal(base, nuovoMain, "dopo la fusione la base è l'antenato comune con origin/main, non il punto memorizzato");
    assert.match(nota || "", /la base si è mossa/, "e il referto lo dice");
    const r = collaudoAlloStop({ cwd: d.dir, delta: senzaSorvegliante });
    const testo = r.righe.join("\n");
    assert.match(testo, /1 file toccati/, `un file solo è mio; i cinque arrivati con la fusione no. Referto:\n${testo.slice(0, 300)}`);
    assert.match(testo, /la base si è mossa/);
  } finally {
    d.via();
  }
});

// ── AR-1018 · il tetto del terzo rosso ───────────────────────────────────────────────────────────
//
// Il rosso si conta quando il giro CHIESTO torna col lavoro cambiato (lo stop con `giaBloccato`),
// mai al «fatto» dopo. Il secondo collaudo indipendente dell'11/12 ha bocciato il primo giro: contando
// al «fatto», ogni richiesta nuova di Nicola diventava un rosso, alla quarta richiesta il cancello
// diceva «tetto» su lavoro mai ricontrollato, e dalla quinta taceva.

/** Lo stato del registro dopo un giro chiesto che ha corretto: impronta corretta, un rosso in più. */
const dopoUnaCorrezione = (impronta, giro, rossi) => ({ impronta, esito: "chiesto", giro, rossi, attesa: false, da: "B" });

test("AR-1018 — tre giri che correggono lo STESSO lavoro: il quarto non parte, la scelta passa a Nicola", () => {
  let v = verdettoCollaudo({ lavoro: true, impronta: "i1", registro: null });
  assert.deepEqual([v.azione, v.giro], ["chiedi", 1]);
  // Il giro 1 torna col lavoro cambiato: il rosso si misura qui.
  v = verdettoCollaudo({ lavoro: true, impronta: "i1c", registro: { impronta: "i1", esito: "chiesto", giro: 1, attesa: true, da: "B" }, giaBloccato: true });
  assert.deepEqual([v.azione, v.rosso, v.rossi], ["rimanda", true, 1]);
  // «Fatto» dopo, lavoro identico a quello corretto: stesso pezzo, giro 2.
  v = verdettoCollaudo({ lavoro: true, impronta: "i1c", registro: dopoUnaCorrezione("i1c", 1, 1) });
  assert.deepEqual([v.azione, v.giro, v.rossi], ["chiedi", 2, 1]);
  v = verdettoCollaudo({ lavoro: true, impronta: "i2c", registro: dopoUnaCorrezione("i2c", 2, 2) });
  assert.deepEqual([v.azione, v.giro, v.rossi], ["chiedi", 3, 2]);
  v = verdettoCollaudo({ lavoro: true, impronta: "i3c", registro: dopoUnaCorrezione("i3c", 3, 3) });
  assert.equal(v.azione, "tetto", `al terzo rosso sullo stesso pezzo il giro non riparte da solo (tetto ${TETTO_GIRI_ROSSI}); uscito ${JSON.stringify(v)}`);
});

test("AR-1018 — lavoro NUOVO dopo un giro che ha corretto è un altro pezzo: il conto dei rossi riparte", () => {
  const v = verdettoCollaudo({ lavoro: true, impronta: "richiesta-nuova", registro: dopoUnaCorrezione("i2c", 2, 2) });
  assert.deepEqual([v.azione, v.giro, v.rossi], ["chiedi", 1, undefined], "una richiesta nuova non è il terzo giro sullo stesso lavoro");
});

test("AR-1018 — dopo il tetto tace finché il lavoro è quello; al primo cambiamento riparte dal giro 1", () => {
  const registro = { impronta: "i4", esito: "tetto", giro: 3, rossi: 3, da: "B" };
  assert.equal(verdettoCollaudo({ lavoro: true, impronta: "i4", registro }).azione, "niente", "stesso stato: già passato a Nicola");
  const nuovo = verdettoCollaudo({ lavoro: true, impronta: "i5", registro });
  assert.deepEqual([nuovo.azione, nuovo.giro], ["chiedi", 1], "lavoro cambiato: il tetto non spegne il collaudo del lavoro dopo");
});

test("AR-1018 — un giro interrotto non conta come rosso, e un blocco per altri motivi nemmeno", () => {
  const chiesto = { impronta: "i3", esito: "chiesto", giro: 3, rossi: 2, attesa: true, da: "B" };
  const v = verdettoCollaudo({ lavoro: true, impronta: "i3", registro: chiesto });
  assert.deepEqual([v.azione, v.rossi], ["chiedi", 2], "il giro non è mai tornato: si richiede, il conto resta");
  const altro = verdettoCollaudo({ lavoro: true, impronta: "cambiata", registro: dopoUnaCorrezione("i2c", 2, 2), giaBloccato: true });
  assert.equal(altro.rosso, undefined, "il cancello è stato fermato da altro, non dal collaudo: non è un giro che ha corretto");
});

/** Il copione del collaudo indipendente, sul deposito vero: un «fatto» per stop, `giaBloccato` dopo un blocco. */
function stopper(d) {
  return (giaBloccato) => {
    const o = collaudoAlloStop({ cwd: d.dir, giaBloccato, delta: senzaSorvegliante });
    return { testo: (o.righe[0] || o.note[0] || ""), registro: d.leggiRegistro() };
  };
}

test("AR-1018 — sei richieste nuove di fila, ognuna corretta dal suo collaudo: mai il tetto, mai il silenzio", () => {
  const d = deposito();
  try {
    const stop = stopper(d);
    for (const compito of ["A", "B", "C", "D", "E", "F"]) {
      d.scrivi(`compito-${compito}.txt`, `lavoro ${compito}\n`);
      const fatto = stop(false);
      assert.match(fatto.testo, /^❌ COLLAUDO DEL LAVORO FINITO — giro 1,/, `la richiesta ${compito} è lavoro mai ricontrollato: va chiesto il giro 1. Uscito: ${fatto.testo.slice(0, 90)}`);
      d.scrivi(`compito-${compito}.txt`, `lavoro ${compito} corretto dal collaudo\n`);
      const ritorno = stop(true);
      assert.equal(ritorno.registro.rossi, 1, `il giro sulla richiesta ${compito} ha corretto: un rosso, non ${ritorno.registro.rossi}`);
    }
  } finally {
    d.via();
  }
});

test("AR-1018 — nel deposito vero: tre correzioni sullo stesso lavoro, il tetto ferma UNA volta, poi il lavoro nuovo riparte", () => {
  const d = deposito();
  try {
    const stop = stopper(d);
    d.scrivi("cervello/mio.mjs", "export const v = 0;\n");
    for (const giro of [1, 2, 3]) {
      const fatto = stop(false);
      assert.match(fatto.testo, new RegExp(`giro ${giro},`), `giro ${giro} atteso. Uscito: ${fatto.testo.slice(0, 90)}`);
      d.scrivi("cervello/mio.mjs", `export const v = ${giro}; // corretto dal giro ${giro}\n`);
      stop(true);
    }
    const tetto = stop(false);
    assert.match(tetto.testo, /^❌ COLLAUDO — TETTO RAGGIUNTO/, `al quarto «fatto» sullo stesso lavoro: tetto. Uscito: ${tetto.testo.slice(0, 90)}`);
    assert.match(tetto.testo, /la scelta passa a Nicola/);
    assert.doesNotMatch(tetto.testo, /rileggi il lavoro INTERO/, "non è un quarto giro travestito");
    assert.equal(stop(false).testo, "", "sullo stesso lavoro il cancello non ripete né il tetto né il giro");
    d.scrivi("cervello/altro.mjs", "export const nuovo = 1;\n");
    assert.match(stop(false).testo, /giro 1,/, "il lavoro nuovo dopo il tetto ha il suo collaudo");
  } finally {
    d.via();
  }
});

// ── Il cartellino non è lavoro da collaudare (11/12/2026) ─────────────────────────────────────────────

test("una riga nel cartellino, scritta dalla guardia a ogni chiamata di un senior, non chiede un collaudo e non cambia l'impronta", () => {
  const d = deposito();
  try {
    const cart = "MyCity-Vault/90-Memoria-AI/CARTELLINO.md";
    d.scrivi(cart, "# Il cartellino\n\n- 2026-12-11 20:00 · @dpo · FATTO · prima\n");
    d.commit("il cartellino c'è già");
    const prima = statoDelLavoro(null, d.dir);
    assert.equal(prima.lavoro, false);
    // L'AD chiama un senior che legge e basta: la guardia scrive la sua riga, e nient'altro cambia.
    d.scrivi(cart, "# Il cartellino\n\n- 2026-12-11 20:00 · @dpo · FATTO · prima\n- 2026-12-11 23:43 · @AD · AFFIDA-A · @tech · Collaudo\n");
    const dopo = statoDelLavoro(null, d.dir);
    assert.equal(dopo.lavoro, false, "la sola riga del cartellino è stata contata come lavoro");
    assert.equal(dopo.impronta, prima.impronta, "la riga del cartellino ha cambiato l'impronta del lavoro");
    assert.deepEqual(collaudoAlloStop({ cwd: d.dir, delta: senzaSorvegliante }).righe, [], "lo Stop chiede un collaudo per una riga del cartellino");
    // Il lavoro vero accanto si conta ancora, e la riga in più dopo non lo cambia.
    d.scrivi("cervello/mio.mjs", "export const mio = 1;\n");
    const conLavoro = statoDelLavoro(null, d.dir);
    assert.equal(conLavoro.lavoro, true);
    assert.equal(conLavoro.nFile, 1, "solo il file di lavoro, non il cartellino");
    d.scrivi(cart, readFileSync(join(d.dir, cart), "utf8") + "- 2026-12-11 23:50 · @AD · AFFIDA-A · @qa · Ricollaudo\n");
    assert.equal(statoDelLavoro(null, d.dir).impronta, conLavoro.impronta, "chiamare il collaudatore ha cambiato il lavoro da collaudare");
    // Un cartellino nato in questo turno (file nuovo) non è lavoro neanche lui.
    const e = deposito();
    try {
      e.scrivi(cart, "- 2026-12-11 23:43 · @AD · AFFIDA-A · @tech · x\n");
      assert.equal(statoDelLavoro(null, e.dir).lavoro, false);
    } finally {
      e.via();
    }
  } finally {
    d.via();
  }
});
