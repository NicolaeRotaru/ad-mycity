#!/usr/bin/env node
// 🧪 Le prove della potatura dei quaderni (cervello/pota-quaderno.mjs).
//
// La regola che conta: NON SI PERDE NIENTE. Ogni riga che esce dal quaderno vivo deve stare
// nell'archivio, parola per parola, e la data dell'ultimo esito non deve cambiare (la usano il turno,
// lo stampo e la pagella per sapere chi ha lavorato). Le prove girano su quaderni finti costruiti
// apposta e, in sola lettura, su tutti i quaderni veri.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { dataEsito, potatura, potaSulDisco, SEGNO_RIMANDO } from "../pota-quaderno.mjs";
import { radiceRepo, ultimoEsito } from "../prompt-senior.mjs";

const OGGI = "2026-12-09";

/** Un quaderno finto: n esiti a ritroso di 5 giorni l'uno, più una sezione di lezioni in fondo. */
function quadernoFinto(n, { lezioni = true } = {}) {
  const righe = ["---", "tipo: quaderno-memoria", "reparto: alfa", "---", "", "# 🧠 Quaderno di alfa", "", "## Esiti"];
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.parse(`${OGGI}T00:00:00Z`) - i * 5 * 86400000).toISOString().slice(0, 10);
    righe.push(`- ${d} 10:00 · lavoro numero ${i} · V4 C4 A4 K4 I3 M4 E3 (media 3.71)`);
    if (i % 7 === 0) righe.push(`  dettaglio del lavoro ${i}`);
  }
  if (lezioni) righe.push("", "## Lezioni vive", "- 2026-01-01 · lezione antica che deve restare · #regola");
  return righe.join("\n") + "\n";
}

/** Il multinsieme delle righe: serve a dire «nessuna riga persa, nessuna inventata». */
const conta = (righe) => {
  const m = new Map();
  for (const r of righe) m.set(r, (m.get(r) || 0) + 1);
  return m;
};

test("nessuna riga si perde: quaderno nuovo + archivio = quaderno vecchio", () => {
  const testo = quadernoFinto(60);
  const r = potatura(testo, { nome: "alfa", oggi: OGGI, quando: "2026-12-09 10:00" });
  assert.ok(r.cambiato, "60 esiti su 300 giorni e niente da spostare?");
  const dopo = r.nuovo.split("\n").filter((x) => !x.startsWith(SEGNO_RIMANDO));
  const insieme = conta([...dopo, ...r.storia].filter((x) => x !== ""));
  const prima = conta(testo.split("\n").filter((x) => x !== ""));
  assert.deepEqual(insieme, prima, "una riga è sparita o è stata inventata nella potatura");
});

test("la data dell'ultimo esito non cambia, e restano tutti quelli dell'ultimo mese", () => {
  const testo = quadernoFinto(60);
  const r = potatura(testo, { nome: "alfa", oggi: OGGI, quando: "2026-12-09 10:00", minimo: 3 });
  assert.equal(ultimoEsito(r.nuovo), ultimoEsito(testo));
  // A passo di 5 giorni, nella finestra di 30 giorni stanno 7 esiti (0, 5, … 30 giorni fa).
  assert.equal(r.restano.length, 7, `restano ${r.restano.length} esiti invece dei 7 dell'ultimo mese`);
});

test("sotto il minimo non si sposta niente, anche se tutto è vecchio", () => {
  const vecchio = quadernoFinto(10).replaceAll("2026-", "2025-");
  const r = potatura(vecchio, { nome: "alfa", oggi: OGGI, minimo: 20 });
  assert.equal(r.cambiato, false, "un quaderno con 10 esiti vecchi è stato svuotato");
});

test("le sezioni senza data restano nel quaderno, anche se parlano di cose vecchie", () => {
  const r = potatura(quadernoFinto(60), { nome: "alfa", oggi: OGGI, minimo: 5 });
  assert.match(r.nuovo, /## Lezioni vive\n- 2026-01-01 · lezione antica che deve restare/);
  assert.ok(!r.storia.some((x) => x.includes("lezione antica")), "una lezione viva è finita in archivio");
});

test("le righe di dettaglio viaggiano col loro esito", () => {
  const r = potatura(quadernoFinto(60), { nome: "alfa", oggi: OGGI, minimo: 5 });
  const i = r.storia.indexOf("- " + r.storia.find((x) => x.includes("lavoro numero 14 "))?.slice(2));
  assert.ok(i >= 0, "l'esito 14 doveva andare in archivio");
  assert.equal(r.storia[i + 1], "  dettaglio del lavoro 14", "il dettaglio si è staccato dal suo esito");
});

test("riconosce le tre forme di esito che stanno davvero nei quaderni", () => {
  assert.equal(dataEsito("- 2026-12-05 23:41 · lavoro · V4"), "2026-12-05");
  assert.equal(dataEsito("2026-08-21 15:20 · verifica avversariale"), "2026-08-21");
  assert.equal(dataEsito("# ESITO — @AD — 2026-07-02 10:19"), "2026-07-02");
  assert.equal(dataEsito(`${SEGNO_RIMANDO} 3 esiti dal 2026-01-01`), null, "il rimando non deve sembrare un esito");
  assert.equal(dataEsito("## Esiti"), null);
});

test("sul disco: archivio scritto prima, mai sovrascritto, e la seconda potatura non sposta niente", () => {
  const dir = mkdtempSync(join(tmpdir(), "pota-"));
  mkdirSync(join(dir, "memoria-squadra"), { recursive: true });
  writeFileSync(join(dir, "memoria-squadra/alfa.md"), quadernoFinto(60));
  const a = potaSulDisco("alfa", { radice: dir, oggi: OGGI, scrivi: true, minimo: 5, quando: "2026-12-09 10:00" });
  assert.ok(a.cambiato && existsSync(join(dir, a.archivio)), "l'archivio non c'è");
  const archivio = readFileSync(join(dir, a.archivio), "utf8");
  assert.match(archivio, /^---\ntipo: archivio-quaderno\n/);
  const b = potaSulDisco("alfa", { radice: dir, oggi: OGGI, scrivi: true, minimo: 5 });
  assert.equal(b.cambiato, false, "la seconda potatura ha spostato altro");
  assert.equal(readFileSync(join(dir, a.archivio), "utf8"), archivio, "l'archivio è stato toccato");
  // Una storia nuova con la stessa data finale si aggiunge in fondo, non sovrascrive.
  writeFileSync(join(dir, "memoria-squadra/alfa.md"), readFileSync(join(dir, "memoria-squadra/alfa.md"), "utf8").replace("## Esiti\n", `## Esiti\n- ${a.archivio.match(/al-(\d{4}-\d{2}-\d{2})/)[1]} 09:00 · rientrato tardi · V3 C3 A3 K3 I3 M3 E3 (media 3)\n`));
  potaSulDisco("alfa", { radice: dir, oggi: OGGI, scrivi: true, minimo: 5 });
  const dopo = readFileSync(join(dir, a.archivio), "utf8");
  assert.ok(dopo.startsWith(archivio), "l'archivio vecchio è stato riscritto invece che allungato");
  assert.match(dopo, /rientrato tardi/);
});

test("sui quaderni veri, in sola lettura: nessuna riga persa e ultimo esito invariato", () => {
  const radice = radiceRepo();
  const dir = join(radice, "memoria-squadra");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md") && x !== "README.md")) {
    const testo = readFileSync(join(dir, f), "utf8");
    const r = potatura(testo, { nome: f.slice(0, -3), oggi: OGGI, quando: "2026-12-09 10:00" });
    if (!r.cambiato) continue;
    assert.equal(ultimoEsito(r.nuovo), ultimoEsito(testo), `${f}: l'ultimo esito è cambiato`);
    const dopo = r.nuovo.split("\n").filter((x) => !x.startsWith(SEGNO_RIMANDO));
    assert.deepEqual(conta([...dopo, ...r.storia].filter((x) => x !== "")), conta(testo.split("\n").filter((x) => x !== "")), `${f}: righe perse`);
  }
});

test("un nome che esce dalla cartella dei quaderni non si pota (radiografia del 9/12)", () => {
  const radice = mkdtempSync(join(tmpdir(), "pota-nome-"));
  mkdirSync(join(radice, "memoria-squadra"), { recursive: true });
  const fuori = "---\nx: 1\n---\n## Esiti\n- 2020-01-01 10:00 · vecchio · V3 C3 A3 K3 I3 M3 E3 (media 3) · atteso 1 → reale 1 · #t\n";
  writeFileSync(join(radice, "CLAUDE.md"), fuori);
  for (const nome of ["../CLAUDE", "a/b", "", "Tech"]) {
    const r = potaSulDisco(nome, { radice, oggi: "2026-12-09", scrivi: true, minimo: 0, giorni: 1 });
    assert.ok(r.errore, `«${nome}» doveva essere rifiutato`);
  }
  assert.equal(readFileSync(join(radice, "CLAUDE.md"), "utf8"), fuori, "il file fuori dai quaderni è stato toccato");
});
