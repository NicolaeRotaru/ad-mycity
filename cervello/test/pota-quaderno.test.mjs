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
import { dataEsito, LETTORI, potatura, potaSulDisco, SEGNO_RIMANDO } from "../pota-quaderno.mjs";
import { spawnSync } from "node:child_process";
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
  // L'unica riga che cambia è il conto dell'intestazione, che dice gli esiti veri (collaudo del 9/12).
  const senzaConto = (s) => s.replace(/^esiti: \d+$/m, "esiti: N");
  assert.ok(senzaConto(dopo).startsWith(senzaConto(archivio)), "l'archivio vecchio è stato riscritto invece che allungato");
  assert.match(dopo, /rientrato tardi/);
  const veri = dopo.split("\n").filter((r) => dataEsito(r)).length;
  assert.match(dopo, new RegExp(`^esiti: ${veri}$`, "m"), "l'intestazione non conta gli esiti aggiunti");
  // Il quaderno torna com'era (un crash, un merge all'indietro) e si ripota: l'archivio non si doppia.
  writeFileSync(join(dir, "memoria-squadra/alfa.md"), quadernoFinto(60));
  potaSulDisco("alfa", { radice: dir, oggi: OGGI, scrivi: true, minimo: 5 });
  assert.equal(readFileSync(join(dir, a.archivio), "utf8"), dopo, "le stesse righe sono finite due volte in archivio");
});

test("sui quaderni veri, in sola lettura: nessuna riga persa e ultimo esito invariato", () => {
  const radice = radiceRepo();
  const dir = join(radice, "memoria-squadra");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md") && x !== "README.md")) {
    const testo = readFileSync(join(dir, f), "utf8");
    const r = potatura(testo, { nome: f.slice(0, -3), oggi: OGGI, quando: "2026-12-09 10:00" });
    if (!r.cambiato) continue;
    assert.equal(ultimoEsito(r.nuovo), ultimoEsito(testo), `${f}: l'ultimo esito è cambiato`);
    // Si toglie solo la nota NUOVA di questa potatura: una nota «Storia archiviata» di una potatura
    // precedente sta nel quaderno prima e dopo, e va contata come ogni altra riga (9/12, chat del
    // Worker tolta: con un quaderno già potato il filtro largo dava «righe perse» su un testo intatto).
    const dopo = r.nuovo.split("\n").filter((x) => x !== r.rimando);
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

// ── Collaudo del 9/12: le forme che i lettori contano e la potatura no ──

const testa = "---\ntipo: quaderno-memoria\n---\n## Esiti\n";
const date = (i, base = "2026-12-01") => new Date(Date.parse(`${base}T00:00:00Z`) + i * 864e5).toISOString().slice(0, 10);
const ultimiDi = (testo) => Object.fromEntries(Object.entries(LETTORI).map(([k, f]) => [k, f(testo)]));

test("qa-designer: 20 esiti senza trattino più nuovi non fanno archiviare l'unico che il turno vede", () => {
  const nudi = Array.from({ length: 20 }, (_, i) => `${date(20 - i, "2026-12-11")} 10:00 · lavoro nudo ${i} · atteso 1 → reale 1`);
  const testo = testa + nudi.join("\n") + "\n- 2026-12-05 10:00 · l'unico col trattino · V4 C4 A4 K4 I4 M4 E4 (media 4)\n";
  const r = potatura(testo, { nome: "qa-designer", oggi: "2027-01-10", minimo: 20, quando: "2027-01-10 10:00" });
  assert.deepEqual(ultimiDi(r.cambiato ? r.nuovo : testo), ultimiDi(testo), "un lettore ha visto la data cambiare");
});

test("devops-sre: le righe «- **data ora** —» e «- data —» sono esiti, e la data non torna indietro", () => {
  const righe = ["- 2026-12-08 — nota datata della settimana"];
  for (let i = 0; i < 30; i++) righe.push(`- **${date(-i, "2026-10-30")} 08:17** — lavoro ${i}`);
  righe.splice(1, 0, "- 2026-10-30 10:00 · esito vecchio · V3 C3 A3 K3 I3 M3 E3 (media 3)");
  const testo = testa + righe.join("\n") + "\n";
  assert.equal(dataEsito("- **2026-07-02 08:17** — fatto"), "2026-07-02");
  const r = potatura(testo, { nome: "devops-sre", oggi: "2026-12-09", minimo: 5, quando: "2026-12-09 10:00" });
  assert.ok(r.cambiato, "doveva spostare qualcosa");
  assert.deepEqual(ultimiDi(r.nuovo), ultimiDi(testo), "un lettore ha visto la data tornare indietro");
});

test("a parità di giorno conta l'ora: l'ultimo esito del giorno resta anche in un quaderno in ordine di tempo", () => {
  // Scritto in ordine di tempo, dal più vecchio: sei esiti del 15 e uno del 16 in fondo.
  const righe = Array.from({ length: 6 }, (_, i) => `- 2026-01-15 ${String(10 + i).padStart(2, "0")}:00 · lavoro ${i}`);
  righe.push("- 2026-01-16 09:00 · l'ultimo");
  const r = potatura(testa + righe.join("\n") + "\n", { nome: "qa", oggi: "2027-01-15", minimo: 3, giorni: 1, quando: "x" });
  assert.match(r.nuovo, /2026-01-15 15:00/, "è stato archiviato l'esito delle 15:00");
  assert.match(r.nuovo, /2026-01-15 14:00/);
  assert.doesNotMatch(r.nuovo, /2026-01-15 10:00/);
});

test("le note a margine e le «### Lezioni» restano nel quaderno anche sotto un esito vecchio", () => {
  const righe = ["- 2026-12-08 10:00 · nuovo · atteso 1 → reale 1", "- 2026-01-01 10:00 · vecchio · atteso 1 → reale 1", "  dettaglio rientrato del vecchio",
    "Regola permanente di Nicola: non si cancella niente.", "### Lezioni", "- la lezione che il senior deve rileggere"];
  const r = potatura(testa + righe.join("\n") + "\n", { nome: "x", oggi: "2026-12-09", minimo: 1, quando: "y" });
  assert.ok(r.cambiato);
  for (const resta of ["Regola permanente di Nicola", "### Lezioni", "la lezione che il senior deve rileggere"]) assert.ok(r.nuovo.includes(resta), `«${resta}» è finita in archivio`);
  assert.ok(r.storia.join("\n").includes("dettaglio rientrato del vecchio"), "il dettaglio rientrato doveva seguire il suo esito");
});

test("un numero sbagliato ferma il programma prima di scrivere", () => {
  const dir = mkdtempSync(join(tmpdir(), "pota-nan-"));
  mkdirSync(join(dir, "memoria-squadra"), { recursive: true });
  writeFileSync(join(dir, "memoria-squadra/alfa.md"), quadernoFinto(60));
  const prima = readFileSync(join(dir, "memoria-squadra/alfa.md"), "utf8");
  for (const argv of [["--minimo", "--scrivi"], ["--minimo", "abc", "--scrivi"], ["--giorni", "x", "--scrivi"]]) {
    const r = spawnSync(process.execPath, [join(radiceRepo(), "cervello/pota-quaderno.mjs"), "alfa", ...argv], { cwd: dir, encoding: "utf8", env: { ...process.env, AD_ROOT: dir } });
    assert.notEqual(r.status, 0, `«${argv.join(" ")}» è uscito con 0`);
  }
  assert.equal(readFileSync(join(dir, "memoria-squadra/alfa.md"), "utf8"), prima, "il quaderno è stato toccato");
});

// Secondo collaudo del 9/12: la guardia anti-doppioni confrontava pezzi di testo dentro un archivio solo.
const quadernoCon = (esiti) => ["# Quaderno di alfa", "", "## Esiti", ...esiti, "", "## Lezioni", "- resta"].join("\n") + "\n";
const tuttiGliEsiti = (d) => {
  const arch = join(d, "memoria-squadra/archivio");
  const testi = [readFileSync(join(d, "memoria-squadra/alfa.md"), "utf8"), ...(existsSync(arch) ? readdirSync(arch).map((f) => readFileSync(join(arch, f), "utf8")) : [])];
  return testi.join("\n").split("\n").filter((r) => /^- \d{4}-\d{2}-\d{2} \d{2}:\d{2} · /.test(r));
};

test("un esito che è l'inizio di uno già archiviato («lavoro 2» e «lavoro 21») non sparisce", () => {
  const d = mkdtempSync(join(tmpdir(), "pota-prefisso-"));
  mkdirSync(join(d, "memoria-squadra"), { recursive: true });
  writeFileSync(join(d, "memoria-squadra/alfa.md"), quadernoCon(["- 2026-12-08 10:00 · recente", ...Array.from({ length: 25 }, (_, i) => `- 2026-10-01 10:00 · lavoro ${i}`)]));
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 21, scrivi: true, quando: `${OGGI} 10:00` });
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 2, scrivi: true, quando: `${OGGI} 11:00` });
  const esiti = tuttiGliEsiti(d);
  assert.equal(esiti.length, 26, `erano 26 esiti, fra quaderno e archivio ne restano ${esiti.length}`);
  assert.ok(esiti.includes("- 2026-10-01 10:00 · lavoro 2"), "«lavoro 2» è sparito perché esiste «lavoro 21»");
});

test("un quaderno tornato com'era non doppia gli esiti in un archivio con un'altra data", () => {
  const d = mkdtempSync(join(tmpdir(), "pota-due-archivi-"));
  mkdirSync(join(d, "memoria-squadra"), { recursive: true });
  const g = (i) => new Date(Date.parse(`${OGGI}T00:00:00Z`) - i * 864e5).toISOString().slice(0, 10);
  const originale = quadernoCon(Array.from({ length: 60 }, (_, i) => `- ${g(i * 3)} 10:00 · lavoro n${i}`));
  writeFileSync(join(d, "memoria-squadra/alfa.md"), originale);
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 20, scrivi: true, quando: `${OGGI} 10:00` });
  // Il quaderno torna quello di prima (un merge all'indietro) e riceve 5 esiti nuovi.
  writeFileSync(join(d, "memoria-squadra/alfa.md"), originale.replace("## Esiti\n", "## Esiti\n" + [5, 4, 3, 2, 1].map((x) => `- 2026-12-1${x} 10:00 · nuovo ${x}`).join("\n") + "\n"));
  const r = potaSulDisco("alfa", { radice: d, oggi: "2026-12-16", minimo: 20, scrivi: true, quando: "2026-12-16 10:00" });
  const esiti = tuttiGliEsiti(d);
  assert.equal(esiti.length, 65, `gli esiti veri sono 65, fra quaderno e archivi se ne contano ${esiti.length}`);
  assert.equal(new Set(esiti).size, 65, "lo stesso esito sta in due archivi");
  assert.ok(r.giaInArchivio > 0, "il programma non ha detto che alcuni esiti erano già archiviati");
  assert.match(readFileSync(join(d, "memoria-squadra/alfa.md"), "utf8"), /erano già in archivio/, "il rimando nel quaderno non dice dove stanno gli esiti già archiviati");
});

// Terzo collaudo del 9/12: due minori nati dalla riparazione dell'archivio, più il rimando e l'uguale.
const nuovaCartella = (prefisso, testo) => {
  const d = mkdtempSync(join(tmpdir(), prefisso));
  mkdirSync(join(d, "memoria-squadra"), { recursive: true });
  writeFileSync(join(d, "memoria-squadra/alfa.md"), testo);
  return d;
};
const contaRighe = (d, re) => {
  const arch = join(d, "memoria-squadra/archivio");
  const testi = [readFileSync(join(d, "memoria-squadra/alfa.md"), "utf8"), ...(existsSync(arch) ? readdirSync(arch).map((f) => readFileSync(join(arch, f), "utf8")) : [])];
  return testi.join("\n").split("\n").filter((r) => re.test(r)).length;
};

test("lo stesso esito scritto due volte resta due volte anche se la potatura cade fra i due", () => {
  const gemello = "- 2026-11-01 10:00 · campagna di gennaio · atteso 240 pezzi → reale 240";
  const d = nuovaCartella("pota-gemelli-", quadernoCon(["- 2026-12-08 10:00 · recente", gemello, gemello, "- 2026-10-01 10:00 · vecchio 1", "- 2026-09-01 10:00 · vecchio 2"]));
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 2, scrivi: true, quando: `${OGGI} 10:00` });
  potaSulDisco("alfa", { radice: d, oggi: "2026-12-16", minimo: 1, scrivi: true, quando: "2026-12-16 10:00" });
  assert.equal(contaRighe(d, /· campagna di gennaio ·/), 2, "uno dei due esiti uguali è sparito fra quaderno e archivi");
  assert.equal(contaRighe(d, /^- \d{4}-\d{2}-\d{2} \d{2}:\d{2} · /), 5, "gli esiti erano 5");
});

test("blocchi «# ESITO» archiviati in due potature: un quaderno tornato com'era non li doppia", () => {
  const blocchi = Array.from({ length: 30 }, (_, i) => `# ESITO — lavoro ${i} — 2026-10-01 ${String(i).padStart(2, "0").slice(-2)}:${String(i).padStart(2, "0")}\ncorpo del lavoro ${i}\n`);
  const originale = ["# Quaderno di alfa", "", "## Esiti", ...blocchi.reverse(), "## Lezioni", "- resta"].join("\n") + "\n";
  const d = nuovaCartella("pota-titoli-", originale);
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 25, scrivi: true, quando: `${OGGI} 10:00` });
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 20, scrivi: true, quando: `${OGGI} 11:00` });
  writeFileSync(join(d, "memoria-squadra/alfa.md"), originale);
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 20, scrivi: true, quando: `${OGGI} 12:00` });
  assert.equal(contaRighe(d, /^# ESITO — /), 30, "i blocchi erano 30: il commento della potatura ne ha fatto riscrivere uno");
});

test("se tutti gli esiti che vanno erano già in archivio, il rimando punta a un archivio che esiste", () => {
  const g = (i) => new Date(Date.parse(`${OGGI}T00:00:00Z`) - (40 + i) * 864e5).toISOString().slice(0, 10);
  const originale = quadernoCon(Array.from({ length: 30 }, (_, i) => `- ${g(i)} 10:00 · lavoro n${i}`));
  const d = nuovaCartella("pota-rimando-", originale);
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 10, scrivi: true, quando: `${OGGI} 10:00` });
  writeFileSync(join(d, "memoria-squadra/alfa.md"), originale);
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 15, scrivi: true, quando: `${OGGI} 11:00` });
  const archivi = readdirSync(join(d, "memoria-squadra/archivio"));
  assert.equal(archivi.length, 1, `è nato un archivio senza esiti nuovi: ${archivi.join(", ")}`);
  const rimandi = readFileSync(join(d, "memoria-squadra/alfa.md"), "utf8").split("\n").filter((r) => r.startsWith(SEGNO_RIMANDO));
  for (const r of rimandi) for (const [, f] of r.matchAll(/memoria-squadra\/archivio\/([^`\s]+\.md)/g)) assert.ok(archivi.includes(f), `il rimando punta a ${f}, che non esiste`);
});

test("--minimo=50 vale come --minimo 50, e --minimo=abc ferma il programma", () => {
  const cli = (...a) => spawnSync(process.execPath, [join(radiceRepo(), "cervello/pota-quaderno.mjs"), "tech", ...a], { encoding: "utf8" });
  assert.equal(cli("--minimo=50").stdout, cli("--minimo", "50").stdout, "la forma con l'uguale dà un piano diverso");
  assert.equal(cli("--minimo=abc", "--scrivi").status, 2);
});

test("la guardia conta le copie, guarda l'esito intero e non le righe vuote in fondo", () => {
  const d = nuovaCartella("pota-chiave-", "x");
  mkdirSync(join(d, "memoria-squadra/archivio"), { recursive: true });
  // Nell'archivio c'è già: l'esito «uno» con il dettaglio A, e una copia sola di «doppio».
  writeFileSync(join(d, "memoria-squadra/archivio/alfa-fino-al-2026-10-02.md"),
    "---\ntipo: archivio-quaderno\nesiti: 2\n---\n\n# 📦 Storia del quaderno di alfa, fino al 2026-10-02\n> spostata\n- 2026-10-01 10:00 · uno\n  dettaglio A\n- 2026-10-02 10:00 · doppio\n");
  writeFileSync(join(d, "memoria-squadra/alfa.md"), quadernoCon([
    "- 2026-12-08 10:00 · recente",
    "- 2026-10-01 10:00 · uno", "  dettaglio B",     // stessa prima riga, esito diverso: va scritto (sta prima apposta)
    "- 2026-10-01 10:00 · uno", "  dettaglio A", "", // lo stesso esito, con una riga vuota in fondo: è già archiviato
    "- 2026-10-02 10:00 · doppio", "- 2026-10-02 10:00 · doppio", // due copie, una sola in archivio: una va scritta
  ]));
  potaSulDisco("alfa", { radice: d, oggi: OGGI, minimo: 1, scrivi: true, quando: `${OGGI} 10:00` });
  assert.equal(contaRighe(d, /^  dettaglio A$/), 1, "l'esito già archiviato è stato riscritto: le righe vuote in fondo contano");
  assert.equal(contaRighe(d, /^  dettaglio B$/), 1, "un esito con la stessa prima riga ma diverso è sparito");
  // Due copie nel quaderno e una in archivio: una delle due è quella già archiviata, l'altra si scrive. Totale 2.
  assert.equal(contaRighe(d, /· doppio$/), 2, "le copie non tornano: la guardia deve contare una copia per ogni copia archiviata");
});
