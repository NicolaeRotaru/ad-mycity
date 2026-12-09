#!/usr/bin/env node
// Rimonta i senior nuovi del 9/12/2026 (da 135 a 200, 201 col capo del personale) dalle specifiche dell'AD.
// Il corpo di ogni senior (dalla SCHEDA MESTIERE alla parte comune) vive in UN posto solo: il suo file in
// .claude/agents/. Si corregge lì; questo script rifà intestazione, porta e parte comune intorno al corpo.
// I corpi della nascita, scritti dagli scrittori, sono archiviati in archivio/nascita.json (storia, non si leggono più).
// Scrive solo per i senior che hanno già il file e il kit: si può rilanciare quando si vuole, è idempotente.
//   - .claude/agents/<nome>.md       frontmatter + porta «Quando chiamarmi» + corpo + parte comune (da siti-clienti)
//   - ORGANIGRAMMA.md                una sezione per squadra, fra due segnaposti
//   - AGENTI.md                      una riga per squadra nell'elenco dei team, fra due segnaposti
//   - OKR-Squadra.md                 una riga KPI per senior, dopo la riga di analisi-clienti
// Uso: node consegne/audit/2026-12-09-senior-200/monta.mjs [--prova]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, "..", "..", "..");
const PROVA = process.argv.includes("--prova");
const spec = JSON.parse(readFileSync(join(QUI, "specifiche.json"), "utf8"));
const AGENTI = join(RADICE, ".claude", "agents");
const KIT = join(RADICE, "MyCity-Vault", "07-Agenti", "kit");
const ORG = join(RADICE, "MyCity-Vault", "07-Agenti", "ORGANIGRAMMA.md");
const MAPPA = join(RADICE, "MyCity-Vault", "07-Agenti", "AGENTI.md");
const OKR = join(RADICE, "MyCity-Vault", "05-Soldi-Rischi", "OKR-Squadra.md");
const INIZIO = "<!-- senior-200:inizio (generato da consegne/audit/2026-12-09-senior-200/monta.mjs) -->";
const FINE = "<!-- senior-200:fine -->";

const stampo = readFileSync(join(AGENTI, "siti-clienti.md"), "utf8");
const TOOLS = stampo.match(/^tools: .*$/m)[0];
const CODA = stampo.slice(stampo.indexOf("## ⚙️ Come AGISCI"));
if (!CODA.startsWith("## ⚙️ Come AGISCI")) throw new Error("parte comune non trovata nello stampo");

/** «il regista di produzione: sai…» → «Sei il **regista di produzione**: sai…» */
function chiSei(c) {
  const i = c.indexOf(":");
  const testa = c.slice(0, i), coda = c.slice(i);
  const m = testa.match(/^(il |lo |la |l'|i |gli |le |un |uno |una )(.*)$/);
  return m ? `Sei ${m[1]}**${m[2]}**${coda}` : `Sei **${testa}**${coda}`;
}
const rimandi = (r) => r.map(([t, a]) => `${t} = **${a}**`).join("; ");

function scheda(x, corpo) {
  const porta = `Usa per ${x.p}. Delega qui per "${x.q.join(" / ")}". (→ ${rimandi(x.r)})`;
  return [
    "---",
    `name: ${x.n}`,
    `description: ${x.d}`,
    TOOLS,
    "model: opus",
    "---",
    "",
    "## 🚪 Quando chiamarmi (smistamento)",
    "",
    porta,
    "",
    chiSei(x.c) + ".",
    "",
    corpo.trim(),
    "",
    "",
    CODA.trimEnd(),
    "",
  ].join("\n");
}

/** Il corpo dentro il file del senior: dalla SCHEDA MESTIERE fino a prima della parte comune. */
function corpoDalFile(n) {
  const t = readFileSync(join(AGENTI, `${n}.md`), "utf8");
  const a = t.indexOf("## 🎓 SCHEDA MESTIERE");
  const b = t.indexOf("## ⚙️ Come AGISCI", a);
  if (a < 0 || b < 0) throw new Error(`${n}: nel file mancano la SCHEDA MESTIERE o la parte comune`);
  return t.slice(a, b);
}

const pronti = spec.senior.filter(
  (x) => existsSync(join(AGENTI, `${x.n}.md`)) && existsSync(join(KIT, `${x.n}-KIT.md`)),
);
const scritti = [];
for (const x of pronti) {
  const corpo = corpoDalFile(x.n);
  const testo = scheda(x, corpo);
  const dove = join(AGENTI, `${x.n}.md`);
  if (!PROVA) writeFileSync(dove, testo);
  scritti.push(`${x.n} (${Buffer.byteLength(testo)} B)`);
}

// --- ORGANIGRAMMA: una sezione per squadra, solo coi senior montati
const montati = new Set(pronti.map((x) => x.n));
const perSquadra = (s) => spec.senior.filter((x) => x.s === Number(s) && montati.has(x.n));
let org = [INIZIO, ""];
for (const [s, q] of Object.entries(spec.squadre)) {
  const membri = perSquadra(s);
  if (!membri.length) continue;
  org.push(`## ${q.emoji} Squadra ${q.nome.toLowerCase()} — capofila ${q.capofila} (9/12/2026)`);
  org.push(`Nicola, 8/12/2026: «Fai arrivare i senior a 200». Perché questa squadra: ${q.perche}.`, "");
  for (const x of membri) org.push(`- ${x.e} **${x.n}** — ${x.o} (→ ${rimandi(x.r)})`);
  org.push("");
}
org.push(FINE);
org = org.join("\n");

function sostituisciBlocco(testo, blocco) {
  const a = testo.indexOf(INIZIO), b = testo.indexOf(FINE);
  if (a >= 0 && b > a) return testo.slice(0, a) + blocco + testo.slice(b + FINE.length);
  return testo.trimEnd() + "\n\n" + blocco + "\n";
}
const orgTesto = sostituisciBlocco(readFileSync(ORG, "utf8"), org);

// --- AGENTI.md: una riga per squadra, dopo la squadra servizi alle attività
let righe = [INIZIO];
for (const [s, q] of Object.entries(spec.squadre)) {
  const membri = perSquadra(s);
  if (!membri.length) continue;
  righe.push(`- ${q.emoji} **Squadra ${q.nome.toLowerCase()}** (capofila ${q.capofila}, 9/12/2026): ${membri.map((x) => x.n).join(" · ")} — ${q.perche}`);
}
righe.push(FINE);
let mappa = readFileSync(MAPPA, "utf8");
const ancora = mappa.match(/^- 🧩 \*\*Squadra servizi alle attività\*\*.*$/m);
if (!ancora) throw new Error("AGENTI.md: riga della squadra servizi non trovata");
if (mappa.includes(INIZIO)) mappa = sostituisciBlocco(mappa, righe.join("\n"));
else mappa = mappa.replace(ancora[0], ancora[0] + "\n" + righe.join("\n"));

// --- OKR: una riga per senior dopo analisi-clienti (prima si tolgono le righe già messe)
let okr = readFileSync(OKR, "utf8").split("\n");
const nomi = new Set(spec.senior.map((x) => x.n));
okr = okr.filter((r) => !(r.startsWith("| ") && nomi.has(r.split("|")[1].trim().split(" ").slice(1).join(" "))));
const dopo = okr.findIndex((r) => r.startsWith("| 🔎 analisi-clienti |"));
if (dopo < 0) throw new Error("OKR: riga di analisi-clienti non trovata");
const nuoveOkr = pronti.map((x) => `| ${x.e} ${x.n} | ${x.k[0]} | ${x.k[1]} | ${x.k[2]} |`);
okr.splice(dopo + 1, 0, ...nuoveOkr);

if (!PROVA) {
  writeFileSync(ORG, orgTesto);
  writeFileSync(MAPPA, mappa);
  writeFileSync(OKR, okr.join("\n"));
}
console.log(`${PROVA ? "[prova] " : ""}montati ${scritti.length} su ${spec.senior.length}: ${scritti.join(", ")}`);
const mancano = spec.senior.filter((x) => !montati.has(x.n)).map((x) => x.n);
if (mancano.length) console.log(`ancora senza file o kit: ${mancano.length}`);
