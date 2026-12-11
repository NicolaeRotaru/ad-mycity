#!/usr/bin/env node
// AR-737 — «Nel ciclo di pubblicazione dell'allineamento il rebase ha tre esiti e ne viene letto zero.»
//
// IL FATTO. In `cervello/vps/aggiorna-cervello.sh` la catena `rebase || rebase --abort || true` viveva
// in DUE cicli di push, non in uno: nel ciclo finale (quello che la scheda nominava) e nel ciclo dei
// commit pendenti (dove `git rebase --abort 2>/dev/null || true` chiudeva i due rami del risolutore).
// Se anche l'abort fallisce, l'albero resta A METÀ REBASE: HEAD staccato su un avanzamento PARZIALE,
// che per il remoto è un fast-forward. `git push url HEAD:main` passa, e su main finisce metà della
// pila — oppure niente, e il copione scrive lo stesso «pubblicati».
//
// COME. Si fa girare il copione VERO su un deposito git vero con un remoto vero (vedi
// banco-pubblicazione-git-vero.mjs). L'unica cosa finta è l'abort che fallisce, il caso che sul server
// è stato stampato per giorni: «rebase rc=1, abort rc=128». Non si legge il sorgente: si guarda dove
// sta main sul remoto e se il copione ha spinto verso main con un rebase in corso.
//
// COSA PROVA:
//   ① ciclo dei commit pendenti, due commit, il secondo in conflitto, abort che fallisce → main sul
//      remoto NON si muove (prima ci finiva il primo commit da solo: metà pila), uscita 5;
//   ② ciclo finale, l'archivio della riconciliazione in gara con un altro pubblicatore, abort che
//      fallisce → nessun push verso main a metà rebase, niente «pubblicati», uscita 5;
//   ③ controllo: senza conflitti i due cicli pubblicano davvero (il freno non blocca tutto).
//
// NON-VACUITÀ (provata rompendo il fix apposta): rimettendo nel ciclo finale la catena
// `rebase || abort || true` al posto di `pubblica_memoria` il caso ② diventa rosso (push verso main con
// il rebase in corso, uscita 0); scavalcando il freno `pronto_per_il_push` nel ciclo dei pendenti il
// caso ① diventa rosso (main sul remoto avanza col solo primo commit).

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { banco, lanciaAllineamento } from "./banco-pubblicazione-git-vero.mjs";

const casi = [];
const prova = (nome, fn) => {
  try {
    fn();
    casi.push({ nome, ok: true });
  } catch (e) {
    casi.push({ nome, ok: false, err: (e.message || String(e)).split("\n")[0] });
  }
};

/** Il server ha due commit non pubblicati; il secondo tocca lo stesso file che un altro ha già spinto su main. */
function pilaInConflitto(b) {
  b.scrivi(b.altro, "MyCity-Vault/90-Memoria-AI/STATO.md", "scritto su main da un'altra sessione\n");
  b.g(b.altro, "commit", "-qam", "un'altra sessione aggiorna lo STATO");
  b.g(b.altro, "push", "-q", "origin", "HEAD:main");
  b.scrivi(b.server, "MyCity-Vault/90-Memoria-AI/diario-del-giro.md", "il giro di stanotte\n");
  b.g(b.server, "add", "-A");
  b.g(b.server, "commit", "-q", "-m", "giro AD: diario");
  b.scrivi(b.server, "MyCity-Vault/90-Memoria-AI/STATO.md", "scritto dal server\n");
  b.g(b.server, "commit", "-qam", "giro AD: STATO");
  return b.testaRemota();
}

prova("① commit pendenti: abort che fallisce a metà pila → main sul remoto NON riceve metà lavoro", () => {
  const b = banco();
  try {
    const prima = pilaInConflitto(b);
    const r = lanciaAllineamento(b, { BANCO_ABORT_FALLISCE: "1" });
    assert.ok(b.registro().includes("ABORT"), `il copione non è arrivato all'abort: il banco non ha misurato niente\n${r.tutto.slice(-600)}`);
    assert.equal(
      b.testaRemota(),
      prima,
      `main sul remoto è avanzato a «${b.oggettoRemoto()}»: è partito un avanzamento PARZIALE della pila (AR-737)`,
    );
    assert.deepEqual(b.pushSuMain(), [], "il copione ha spinto verso main con l'albero a metà rebase");
    assert.equal(r.status, 5, `uscita attesa 5 (commit fermi, lo SHA non si segna), arrivata ${r.status}\n${r.tutto.slice(-600)}`);
  } finally {
    b.pulisci();
  }
});

prova("② push finale: abort che fallisce → nessun push a metà rebase, nessun «pubblicati», uscita 5", () => {
  const b = banco();
  try {
    const r = lanciaAllineamento(b, { BANCO_ALTRO_CLONE: b.altro, BANCO_ABORT_FALLISCE: "1" });
    assert.ok(b.registro().includes("ABORT"), `il push finale non è arrivato all'abort: il banco non ha misurato niente\n${r.tutto.slice(-600)}`);
    const aMeta = b.pushSuMain().filter((p) => p.includes("in_corso=1"));
    assert.deepEqual(aMeta, [], "push verso main con un rebase in corso: la catena «rebase || abort || true» è viva");
    assert.doesNotMatch(r.out, /pubblicati su GitHub/, "dichiara pubblicato un lavoro che non è arrivato");
    assert.doesNotMatch(r.out, /Allineamento completato/, "dichiara finito un allineamento che ha lasciato la memoria qui");
    assert.equal(r.status, 5, `uscita attesa 5, arrivata ${r.status}\n${r.tutto.slice(-600)}`);
  } finally {
    b.pulisci();
  }
});

prova("③ controllo: senza conflitti i due cicli pubblicano davvero (il freno non è un muro)", () => {
  const b = banco();
  try {
    b.scrivi(b.server, "MyCity-Vault/90-Memoria-AI/diario-del-giro.md", "il giro di stanotte\n");
    b.g(b.server, "add", "-A");
    b.g(b.server, "commit", "-q", "-m", "giro AD: diario");
    const r = lanciaAllineamento(b);
    assert.equal(r.status, 0, `uscita attesa 0, arrivata ${r.status}\n${r.tutto.slice(-800)}`);
    assert.match(b.oggettoRemoto(), /^riconcilia:/, "il commit della riconciliazione non è arrivato su main: il ciclo finale non ha pubblicato");
    const storia = b.g(b.origin, "log", "--format=%s", "main");
    assert.match(storia, /giro AD: diario/, "il commit pendente del server non è arrivato su main");
    assert.equal(existsSync(join(b.server, ".git", "mycity-allineamento-causa")), false, "resta una causa di fallimento dopo un giro riuscito");
  } finally {
    b.pulisci();
  }
});

let falliti = 0;
for (const c of casi) {
  console.log(`${c.ok ? "  ok" : "not ok"} - ${c.nome}${c.ok ? "" : `\n      ${c.err}`}`);
  if (!c.ok) falliti++;
}
console.log(`# pass ${casi.length - falliti}\n# fail ${falliti}`);
process.exit(falliti ? 1 : 0);
