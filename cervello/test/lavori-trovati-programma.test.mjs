#!/usr/bin/env node
// 🔎 IL PROGRAMMA DEI LAVORI TROVATI, LANCIATO DAVVERO (terzo collaudo del 9/12/2026).
//
// Il collaudo aveva trovato tre strade del programma senza nessuna prova: `chiudi`, `prendo` e la riga che `prendo`
// stampa per i compiti dell'ufficio. Ogni mutazione lì restava viva. In più un lavoro preso dentro un compito non si
// poteva chiudere da riga di comando, e la seconda promessa senza motivo passava perché `prendo` non vede i compiti.
//
// Qui si lancia `node cervello/lavori-trovati.mjs` su un registro di prova (LAVORI_TROVATI_FILE): il registro vero
// non si tocca. E `carta-caccia.mjs` su cartelle di prova: vuota, assente, rotta, buona.
//
// Si esegue con: node --import ./cervello/test/hook-ts.mjs --test cervello/test/lavori-trovati-programma.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");
const PROGRAMMA = join(REPO, "cervello", "lavori-trovati.mjs");
const CARTA = join(REPO, "cervello", "carta-caccia.mjs");

function lancia(programma, args, env = {}) {
  const r = spawnSync(process.execPath, [programma, ...args], { cwd: REPO, encoding: "utf8", env: { ...process.env, ...env }, timeout: 60_000 });
  return { codice: r.status, fuori: r.stdout ?? "", errore: r.stderr ?? "" };
}

function registroDiProva() {
  const dir = mkdtempSync(join(tmpdir(), "lavori-trovati-"));
  const file = join(dir, "LAVORI-TROVATI.md");
  return { file, lt: (...args) => lancia(PROGRAMMA, args, { LAVORI_TROVATI_FILE: file }) };
}

test("un lavoro preso in un compito si chiude da riga di comando solo dicendo che arriva da lì, e da chi", () => {
  const { file, lt } = registroDiProva();
  const ignoto = lt("chiudi", "t-abc123", "fatto, scheda completata");
  assert.equal(ignoto.codice, 2);
  assert.match(ignoto.errore, /--dal-compito --senior <chi chiude>/);
  assert.match(ignoto.errore, /CHIUSO: @nome · t-abc123 · com'è finita/);
  assert.equal(lt("chiudi", "t-abc123", "fatto", "--dal-compito").codice, 2, "senza --senior non si sa chi chiude");
  const mago = lt("chiudi", "t-abc123", "fatto", "--dal-compito", "--senior", "mago");
  assert.equal(mago.codice, 2);
  assert.match(mago.errore, /non è nella squadra/);
  const ok = lt("chiudi", "t-abc123", "fatto, scheda completata", "--dal-compito", "--senior", "seo");
  assert.equal(ok.codice, 0, ok.errore);
  assert.match(readFileSync(file, "utf8"), /· @seo · CHIUSO · t-abc123 · fatto, scheda completata$/m);
  assert.match(ok.fuori, /CHIUSO: @seo · t-abc123 · fatto, scheda completata/);
});

test("trova con --cambia: la riga porta «Cosa cambia», e l'elenco lo stampa a parte", () => {
  const { file, lt } = registroDiProva();
  const r = lt("trova", "seo", "Completa la scheda Google del forno", "--perche", "3 campi vuoti (catalogo, 9/12)", "--cambia", "chi cerca un forno aperto la domenica lo trova", "--colore", "verde");
  assert.equal(r.codice, 0, r.errore);
  assert.match(readFileSync(file, "utf8"), / — 3 campi vuoti \(catalogo, 9\/12\)\. Cosa cambia: chi cerca un forno aperto la domenica lo trova · t-[0-9a-f]{6}$/m);
  const elenco = lt();
  assert.equal(elenco.codice, 0, elenco.errore);
  assert.match(elenco.fuori, /^ +3 campi vuoti \(catalogo, 9\/12\)$/m, "la prova si stampa senza «Cosa cambia» attaccato");
  assert.match(elenco.fuori, /^ +Cosa cambia: chi cerca un forno aperto la domenica lo trova$/m);
});

test("la riga nel formato di prima, senza «Cosa cambia», si legge ancora; e --cambia col prefisso della Carta non si perde", () => {
  const { file, lt } = registroDiProva();
  // La forma di prima del 10/12, come sta già nei registri e nelle risposte vere: titolo — prova · segno.
  const vecchia = lt("trova", "seo", "Rispondi alle due recensioni di novembre", "--perche", "due recensioni senza risposta da 12 giorni (scheda Google, 9/12)", "--colore", "giallo");
  assert.equal(vecchia.codice, 0, vecchia.errore);
  // Il registro ha un titolo «Cosa cambia per te»: si guarda solo la riga del lavoro.
  assert.doesNotMatch(readFileSync(file, "utf8"), /TROVATO.*Cosa cambia:/);
  const elenco = lt();
  assert.equal(elenco.codice, 0, elenco.errore);
  assert.match(elenco.fuori, /Rispondi alle due recensioni di novembre/);
  assert.doesNotMatch(elenco.fuori, /Cosa cambia:/, "una riga senza «Cosa cambia» non ne inventa uno");
  // Collaudo del 10/12: --cambia "Cosa cambia: …", copiato dalla Carta, dava exit 0 e una riga senza «Cosa cambia».
  const col = lt("trova", "seo", "Completa la scheda Google del forno", "--perche", "3 campi vuoti (catalogo, 9/12)", "--cambia", "Cosa cambia: chi cerca un forno lo trova", "--colore", "verde");
  assert.equal(col.codice, 0, col.errore);
  assert.match(readFileSync(file, "utf8"), / — 3 campi vuoti \(catalogo, 9\/12\)\. Cosa cambia: chi cerca un forno lo trova · t-[0-9a-f]{6}$/m);
});

test("trova, prendo, prendo senza motivo, prendo col motivo, chiudi: le regole sono quelle della casella", async () => {
  const { file, lt } = registroDiProva();
  const trovato = lt("trova", "seo", "Completa la scheda Google del forno", "--perche", "3 campi vuoti, visti il 9/12 nel catalogo", "--colore", "giallo");
  assert.equal(trovato.codice, 0, trovato.errore);
  const id = trovato.fuori.match(/\bt-[0-9a-f]{6}\b/)?.[0];
  assert.ok(id, trovato.fuori);
  assert.match(lt("trova", "seo", "Completa la scheda Google del forno", "--perche", "di nuovo 3 campi vuoti, visti il 9/12").fuori, /Già trovato/);

  const preso = lt("prendo", id, "--entro", "+3");
  assert.equal(preso.codice, 0, preso.errore);
  // La riga stampata per i compiti dell'ufficio: col nome davanti, e la caccia la rilegge com'è.
  const stampata = preso.fuori.match(/^Se questa sessione non pubblica la memoria, scrivi anche in fondo alla risposta: (PRESO: .+)$/m)?.[1];
  assert.match(stampata ?? "", new RegExp(`^PRESO: @seo · ${id} entro \\d{4}-\\d{2}-\\d{2}$`));
  const { moduli } = await import("../lavori-trovati.mjs");
  const c = await moduli();
  const adesso = new Date().toISOString();
  const compito = { id: "k1", creato: adesso, aggiornato: adesso, stato: "fatto", chi: "AD", squadra: false, testo: "x", esito: null, risposta: stampata };
  const letti = c.presiNellaRisposta(compito, new Set(["seo"]));
  assert.deepEqual(letti.map((p) => [p.id, p.chi]), [[id, "seo"]]);

  const senzaMotivo = lt("prendo", id, "--entro", "+5");
  assert.equal(senzaMotivo.codice, 2);
  assert.match(senzaMotivo.errore, /dì perché con --motivo/);
  const conMotivo = lt("prendo", id, "--entro", "+5", "--motivo", "il fornaio rientra lunedì");
  assert.equal(conMotivo.codice, 0, conMotivo.errore);
  assert.match(conMotivo.fuori, / · il fornaio rientra lunedì$/m);
  // Un lavoro altrui non si prende da qui: si passa dal registro della squadra.
  assert.equal(lt("prendo", id, "--entro", "+5", "--motivo", "x", "--senior", "tech").codice, 2);

  const chiuso = lt("chiudi", id, "fatto, scheda completata");
  assert.equal(chiuso.codice, 0, chiuso.errore);
  assert.match(lt("chiudi", id, "fatto").fuori, /Già chiuso/);
  assert.equal(lt("prendo", id, "--entro", "+5", "--motivo", "x").codice, 2, "un lavoro chiuso non si promette");
  const righe = readFileSync(file, "utf8").split("\n").filter((r) => r.startsWith("- "));
  assert.deepEqual(righe.map((r) => r.split(" · ")[2]), ["TROVATO", "PRESO", "PRESO", "CHIUSO"]);
});

test("la prima promessa dice che le promesse dei compiti da qui non si vedono", () => {
  const { lt } = registroDiProva();
  const r = lt("prendo", "t-0a0b0c", "--entro", "+3", "--senior", "seo");
  assert.equal(r.codice, 0, r.errore);
  assert.match(r.fuori, /già promesso in un compito dell'ufficio, da qui non lo vedo: senza motivo la data nuova non vale/);
});

test("un lavoro nato in un compito e preso dal registro: la seconda promessa vuole il motivo, e si chiude senza --dal-compito", () => {
  const { file, lt } = registroDiProva();
  assert.equal(lt("prendo", "t-0d0e0f", "--entro", "+3", "--senior", "seo").codice, 0);
  const seconda = lt("prendo", "t-0d0e0f", "--entro", "+6", "--senior", "seo");
  assert.equal(seconda.codice, 2, "la promessa di prima sta nel registro: senza motivo la data nuova non vale");
  assert.match(seconda.errore, /dì perché con --motivo/);
  const chiuso = lt("chiudi", "t-0d0e0f", "fatto, scheda completata");
  assert.equal(chiuso.codice, 0, chiuso.errore);
  assert.doesNotMatch(chiuso.fuori, /non lo vedo da qui/, "la promessa nel registro basta a riconoscere il segno");
  assert.match(readFileSync(file, "utf8"), /· @seo · CHIUSO · t-0d0e0f · fatto, scheda completata$/m);
  // Un segno che non c'è da nessuna parte si chiude con --dal-compito, ma il programma avverte di controllarlo.
  const ignoto = lt("chiudi", "t-999999", "fatto", "--dal-compito", "--senior", "seo");
  assert.equal(ignoto.codice, 0, ignoto.errore);
  assert.match(ignoto.fuori, /questo segno non lo vedo da qui/);
});

test("la Carta: cartella vuota o assente non è un verde, un mansionario senza la regola è rotto, uno buono passa", () => {
  const base = mkdtempSync(join(tmpdir(), "carta-caccia-"));
  const vuota = join(base, "vuota");
  mkdirSync(vuota);
  assert.equal(lancia(CARTA, [], { CARTA_CACCIA_DIR: vuota }).codice, 2);
  assert.equal(lancia(CARTA, [], { CARTA_CACCIA_DIR: join(base, "non-c-e") }).codice, 2);
  const rotta = join(base, "rotta");
  mkdirSync(rotta);
  writeFileSync(join(rotta, "nuovo.md"), "# Un mansionario senza la Carta del Dipendente\n");
  const r = lancia(CARTA, [], { CARTA_CACCIA_DIR: rotta });
  assert.equal(r.codice, 2);
  assert.match(r.errore, /non trovo la regola «2\. INIZIATIVA»/);
  const buona = join(base, "buona");
  mkdirSync(buona);
  copyFileSync(join(REPO, ".claude", "agents", "seo.md"), join(buona, "seo.md"));
  const ok = lancia(CARTA, [], { CARTA_CACCIA_DIR: buona });
  assert.equal(ok.codice, 0, ok.errore + ok.fuori);
  assert.match(ok.fuori, /1 mansionari su 1/);
});

test("le Carte vere hanno la riga della caccia com'è scritta oggi nel programma: se cambia, vanno riscritte", () => {
  const r = lancia(CARTA, []);
  assert.equal(r.codice, 0, `lancia «node cervello/carta-caccia.mjs --scrivi»: ${r.fuori.slice(0, 300)}${r.errore.slice(0, 300)}`);
  assert.match(r.fuori, /^✅ (\d+) mansionari su \1 hanno la caccia/m);
});
