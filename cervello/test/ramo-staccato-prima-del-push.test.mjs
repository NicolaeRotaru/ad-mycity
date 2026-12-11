#!/usr/bin/env node
// 🚧 AR-396 — «Il controllo del ramo prima di pubblicare sta prima del riallineamento, non prima
// dell'invio.»
//
// IL FATTO. `pubblica_memoria` (cervello/gate-pubblicazione.sh) controlla che HEAD sia sul ramo
// giusto prima di spingere la memoria su main. Fra il controllo e l'invio passano il fetch e il
// rebase, cioè le due operazioni che possono spostare HEAD: il controllo serve SOLO se sta dopo di
// loro, al confine dell'atto. Il codice di oggi lo mette lì.
//
// PERCHÉ QUESTO FILE È STATO RISCRITTO (11/12). La versione di prima usava un `git` finto che CONTAVA
// le domande sul ramo: «main» alla prima, «HEAD» dalla seconda in poi. Lo stacco era legato al numero
// d'ordine della domanda, non al rebase. Il verificatore del 4/12 ha spostato il controllo in testa
// al ciclo — PRIMA del fetch e del rebase — e la prova è rimasta verde: la domanda in testa al ciclo
// era la seconda, e il finto rispondeva «HEAD» anche se il rebase non era ancora avvenuto. Una prova
// che non distingue la posizione giusta da quella sbagliata non prova la posizione.
//
// COME, ADESSO. Git vero e remoto vero (banco-pubblicazione-git-vero.mjs). HEAD si stacca SOLO dopo
// un rebase riuscito, e solo perché il rebase è avvenuto: prima del rebase, chiunque guardi vede
// main. In questa scena l'unico controllo che può fermare il push è quello che guarda DOPO il rebase.
// La prova non legge il sorgente: guarda se main sul remoto si è mosso.
//
// NON-VACUITÀ (provata rompendo il fix apposta): spostando il ricontrollo del ramo in testa al ciclo,
// prima del fetch, il caso ① diventa ROSSO — il push parte da HEAD staccato e main sul remoto avanza,
// fast-forward, senza che nessuno se ne accorga. Lo stesso col ricontrollo tolto del tutto.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

import { REPO_AD, banco } from "./banco-pubblicazione-git-vero.mjs";

const GATE = join(REPO_AD, "cervello", "gate-pubblicazione.sh");

const casi = [];
const prova = (nome, fn) => {
  try {
    fn();
    casi.push({ nome, ok: true });
  } catch (e) {
    casi.push({ nome, ok: false, err: (e.message || String(e)).split("\n")[0] });
  }
};

/**
 * Il server ha un commit di memoria da pubblicare; main sul remoto è avanzato con un commit su un
 * ALTRO file, così il rebase lavora davvero (e riesce). Poi gira la funzione VERA.
 */
function pubblica({ staccaDopoRebase = false, ramoDiPartenza = "main" } = {}) {
  const b = banco();
  b.scrivi(b.altro, "cervello/worker.sh", "v2\n");
  b.g(b.altro, "commit", "-qam", "main avanza su un altro file");
  b.g(b.altro, "push", "-q", "origin", "HEAD:main");
  if (ramoDiPartenza !== "main") b.g(b.server, "checkout", "-q", "-b", ramoDiPartenza);
  b.scrivi(b.server, "MyCity-Vault/90-Memoria-AI/STATO.md", "scritto dal server\n");
  b.g(b.server, "commit", "-qam", "giro AD: memoria");
  const prima = b.testaRemota();
  const r = spawnSync("bash", ["-c", `. '${GATE}'; pubblica_memoria "$1" main 1 20`, "banco", b.origin], {
    cwd: b.server,
    encoding: "utf8",
    timeout: 60_000,
    env: b.ambiente({
      SCRIPT_DIR: join(REPO_AD, "cervello"),
      BANCO_STACCA_DOPO_REBASE: staccaDopoRebase ? "1" : "0",
    }),
  });
  const esito = {
    status: r.status,
    testo: `${r.stdout || ""}${r.stderr || ""}`,
    registro: b.registro(),
    pushSuMain: b.pushSuMain(),
    mainMosso: b.testaRemota() !== prima,
    oggetto: b.oggettoRemoto(),
  };
  b.pulisci();
  return esito;
}

prova("① HEAD si stacca SOLO dopo il rebase → zero push, main sul remoto fermo", () => {
  const r = pubblica({ staccaDopoRebase: true });
  // La scena dev'essere quella giusta: il rebase è avvenuto, ed è DOPO di lui che HEAD si è staccato.
  const iRebase = r.registro.indexOf("REBASE rc=0");
  const iStacco = r.registro.indexOf("STACCATO");
  assert.ok(iRebase >= 0 && iStacco === iRebase + 1, `scena sbagliata, il banco non ha misurato niente: ${r.registro.join(" → ")}`);
  assert.deepEqual(r.pushSuMain, [], `il push è partito con HEAD staccato: ${r.pushSuMain.join(" | ")}`);
  assert.equal(r.mainMosso, false, `main sul remoto è avanzato a «${r.oggetto}»: è arrivato un HEAD staccato, come fast-forward`);
  assert.equal(r.status, 1);
  assert.match(r.testo, /AR-396/, "chi legge deve sapere quale guardia l'ha fermato");
});

prova("② controllo: HEAD resta sul ramo → il push parte e la memoria arriva davvero su main", () => {
  // Se la funzione rifiutasse sempre, il caso ① non proverebbe niente.
  const r = pubblica({ staccaDopoRebase: false });
  assert.equal(r.pushSuMain.length, 1, `atteso un push, trovati: ${r.pushSuMain.join(" | ")}\n${r.testo.slice(-400)}`);
  assert.equal(r.oggetto, "giro AD: memoria", "la memoria del server non è arrivata su main");
  assert.equal(r.status, 0);
});

prova("③ ramo sbagliato già in partenza → fermato prima del ciclo, zero push", () => {
  // Il vecchio scenario: continua a valere, ma da solo NON distingue le due posizioni del controllo.
  const r = pubblica({ ramoDiPartenza: "fix/lotto" });
  assert.deepEqual(r.pushSuMain, []);
  assert.equal(r.mainMosso, false);
  assert.equal(r.status, 1);
});

let falliti = 0;
for (const c of casi) {
  console.log(`${c.ok ? "  ok" : "not ok"} - ${c.nome}${c.ok ? "" : `\n      ${c.err}`}`);
  if (!c.ok) falliti++;
}
console.log(`# pass ${casi.length - falliti}\n# fail ${falliti}`);
process.exit(falliti ? 1 : 0);
