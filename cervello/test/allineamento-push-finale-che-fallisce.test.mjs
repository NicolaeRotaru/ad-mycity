#!/usr/bin/env node
// AR-738 — «Se il push finale dell'allineamento fallisce, il server dice lo stesso che ha finito.»
//
// IL FATTO. Il ciclo di push finale di `cervello/vps/aggiorna-cervello.sh` chiudeva con un avviso su
// stderr («✗ Push fallito — controlla GIT_PUSH_TOKEN») e poi tirava dritto fino a «✓ Allineamento
// completato» ed `exit 0`. watch-main legge l'uscita: con 0 segna lo SHA come applicato e non ci
// riprova più, mentre la memoria è rimasta sul server. È AR-311, che il ciclo dei commit pendenti ha
// già curato uscendo con 5 («commit del server non pubblicati»): qui mancava.
//
// COME. Copione VERO, git vero, remoto vero (banco-pubblicazione-git-vero.mjs). Il remoto rifiuta i
// push con un gancio `pre-receive`, com'è GitHub con un token scaduto o un ramo protetto. Il copione
// arriva al push finale col commit della riconciliazione da pubblicare.
//
// COSA PROVA:
//   ① il remoto rifiuta → uscita 5, niente «Allineamento completato», la causa scritta dove watch-main
//      la legge, e main sul remoto fermo;
//   ② controllo: il remoto accetta → uscita 0 e il commit arriva davvero su main (il banco arriva
//      fino al push finale: senza questo caso ① potrebbe essere verde per un motivo qualsiasi).
//
// NON-VACUITÀ (provata): togliendo `exit "$_rc_finale"` dal ramo d'uscita del push finale, il caso ①
// diventa rosso — uscita 0 e «✓ Allineamento completato» con la memoria rimasta sul server.

import assert from "node:assert/strict";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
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

prova("① il remoto rifiuta il push finale → uscita 5, nessun «completato», causa scritta", () => {
  const b = banco();
  try {
    const gancio = join(b.origin, "hooks", "pre-receive");
    writeFileSync(gancio, '#!/bin/sh\necho "rifiutato dal banco (come GitHub con un token scaduto)" >&2\nexit 1\n');
    chmodSync(gancio, 0o755);
    const prima = b.testaRemota();
    const r = lanciaAllineamento(b);
    assert.ok(b.pushSuMain().length > 0, `il copione non è arrivato al push finale: il banco non ha misurato niente\n${r.tutto.slice(-600)}`);
    assert.equal(b.testaRemota(), prima, "il remoto doveva rifiutare: il banco non è nella scena giusta");
    assert.equal(r.status, 5, `uscita attesa 5 (watch-main NON segna lo SHA), arrivata ${r.status}\n${r.tutto.slice(-600)}`);
    assert.doesNotMatch(r.out, /Allineamento completato/, "dichiara finito un allineamento la cui memoria non è uscita");
    const causa = join(b.server, ".git", "mycity-allineamento-causa");
    assert.ok(existsSync(causa), "la causa non è scritta dove watch-main la legge: fuori dal server non si saprebbe perché");
    assert.match(readFileSync(causa, "utf8"), /push finale/);
  } finally {
    b.pulisci();
  }
});

prova("② controllo: il remoto accetta → uscita 0 e il commit della riconciliazione è su main", () => {
  const b = banco();
  try {
    const r = lanciaAllineamento(b);
    assert.equal(r.status, 0, `uscita attesa 0, arrivata ${r.status}\n${r.tutto.slice(-600)}`);
    assert.match(b.oggettoRemoto(), /^riconcilia:/, "il push finale non ha pubblicato niente");
    assert.match(r.out, /Allineamento completato/);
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
