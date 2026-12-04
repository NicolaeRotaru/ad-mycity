#!/usr/bin/env node
// Il controllo dei referti della radiografia delle quattro repo (4/12/2026).
// Le sessioni Q, N, G e M non hanno il programma del sito (radiografia-sessioni.mjs legge solo il registro del
// marketplace): questo è il loro valida-referto, più piccolo. Regola ㉕: quello che può fallire lo ferma un programma.
// Uso: node valida.mjs <referti/ID.json> [--finale]
// Uscita: 0 verde · 1 rosso · 2 non ho potuto leggere. Sola lettura.
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, basename } from "node:path";

const AREE = ["pagamenti", "accessi", "dati", "permessi", "API", "rilascio", "privacy", "altro"];
const TITOLO_RISERVATO = new RegExp(`^Falla di sicurezza da chiudere \\((${AREE.join("|")})\\): i dettagli restano fuori dal deposito pubblico finché non è chiusa\\.?$`);
const CAMPI_RISERVATA = new Set(["id", "trovato_da", "riservato", "titolo", "file", "severita", "dimensione", "repo", "prova_tipo", "prova_eseguita", "verificato", "verificato_da"]);
const SEVERITA = ["bloccante", "grave", "medio", "minore"];
const ESITI = ["ancora_vero", "non_piu_vero", "cambiato", "non_verificabile"];
const GUADAGNI = ["leggibilità", "peso", "sicurezza", "prestazioni", "affidabilità", "tipi", "prove"];

const file = process.argv[2];
const finale = process.argv.includes("--finale");
if (!file || !existsSync(file)) { console.error(`🔴 manca il referto: ${file}`); process.exit(2); }
let r;
try { r = JSON.parse(readFileSync(file, "utf8")); } catch (e) { console.error(`🔴 il referto non è JSON: ${e.message}`); process.exit(2); }

const rossi = [];
const id = basename(file, ".json");
if (r.sessione !== id) rossi.push(`«sessione» vale ${r.sessione}, il file dice ${id}`);
const lottiFile = join(dirname(file), "..", "lotti", `${id}.txt`);
// Q04 e M05 hanno anche le prove in un secondo elenco (<ID>t.txt, lotti T01…).
const leggi = (f) => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")[0]) : []);
const lottiAttesi = [...new Set([...leggi(lottiFile), ...leggi(lottiFile.replace(/\.txt$/, "t.txt"))])];
if (!lottiAttesi.length) rossi.push(`nessun lotto in ${lottiFile}`);
const fatti = new Map((r.lotti ?? []).map((l) => [l.id, l]));
for (const l of r.lotti ?? []) if (!["fatto", "non_fatto", "in_corso"].includes(l.esito)) rossi.push(`lotto ${l.id}: esito «${l.esito}»`);
for (const l of r.lotti ?? []) if (l.esito === "non_fatto" && !l.perche) rossi.push(`lotto ${l.id}: non_fatto senza il perché`);
const finita = r.finita === true || finale;
if (finita) {
  for (const l of lottiAttesi) if (!fatti.has(l) || fatti.get(l).esito === "in_corso") rossi.push(`lotto ${l} della scheda: manca o è ancora in corso`);
  if (!(Number(r.conto?.usd) > 0) && !r.conto?.usd_perche) rossi.push("conto.usd manca (o è zero) e usd_perche non dice perché");
}

const ids = [];
for (const d of r.difetti ?? []) {
  const cx = d.id ?? "(senza id)";
  ids.push(d.id);
  if (!SEVERITA.includes(d.severita)) rossi.push(`${cx}: severità «${d.severita}»`);
  if (d.riservato === true) {
    if (!TITOLO_RISERVATO.test(String(d.titolo ?? ""))) rossi.push(`${cx}: falla con il titolo fuori forma`);
    for (const k of Object.keys(d)) if (!CAMPI_RISERVATA.has(k)) rossi.push(`${cx}: falla con un campo in più («${k}»): i dettagli vanno solo in chat`);
    if (d.file !== "(nel referto privato)") rossi.push(`${cx}: falla con il file scritto`);
    continue;
  }
  for (const k of ["repo", "titolo", "file", "descrizione", "fix"]) if (!d[k]) rossi.push(`${cx}: manca «${k}»`);
  if (/\bAR-\d+|#\d+|\/[a-z-]+\.(m?js|tsx?)\b/.test(String(d.titolo ?? ""))) rossi.push(`${cx}: il titolo porta sigle o percorsi (si scrive come lo diresti a voce)`);
  if (["bloccante", "grave"].includes(d.severita)) {
    const comando = d.prova_tipo === "comando" && d.prova_eseguita === true && d.esito_prova;
    const umano = d.prova_tipo === "umano" && d.perche_umano;
    if (!comando && !umano) rossi.push(`${cx}: un ${d.severita} vuole una prova che gira (comando eseguito con esito) o «umano» col perché — l'asticella`);
    if (finita && d.verificato !== true) rossi.push(`${cx}: ${d.severita} non verificato da un agente nuovo (chi trova non conferma)`);
  }
}
for (const s of r.semplificazioni ?? []) {
  const cx = s.id ?? "(senza id)";
  ids.push(s.id);
  for (const k of ["repo", "titolo", "file", "come", "rischio", "prova_che_regge"]) if (!s[k]) rossi.push(`${cx}: manca «${k}»`);
  if (!(s.guadagno ?? []).length || (s.guadagno ?? []).some((g) => !GUADAGNI.includes(g))) rossi.push(`${cx}: «guadagno» va scelto fra ${GUADAGNI.join(", ")}`);
  if (!["basso", "medio", "alto"].includes(s.rischio)) rossi.push(`${cx}: rischio «${s.rischio}»`);
}
for (const s of r.scartati ?? []) { ids.push(s.id); if (!s.perche) rossi.push(`${s.id}: scartato senza il perché`); }
for (const c of r.ricontrolli ?? []) {
  if (!ESITI.includes(c.esito)) rossi.push(`ricontrollo ${c.id}: esito «${c.esito}»`);
  if (c.esito !== "non_piu_vero" && typeof c.falla !== "boolean") rossi.push(`ricontrollo ${c.id}: resta aperto e non dice se è una falla`);
  if (c.falla === true && ["prova", "esito_prova", "nota"].some((k) => c[k] && c[k] !== "(nel referto privato)")) rossi.push(`ricontrollo ${c.id}: falla con i dettagli scritti`);
  if (c.esito === "non_piu_vero" && ["bloccante", "grave"].includes(c.gravita) && finita && c.verificato !== true) rossi.push(`ricontrollo ${c.id}: chiusura di un ${c.gravita} senza verificatore`);
  if (c.esito === "non_piu_vero" && !(c.prova && c.esito_prova)) rossi.push(`ricontrollo ${c.id}: chiusura senza prova ed esito`);
}
// Gli id: ogni numero da 1 al più alto è un difetto, una semplificazione o uno scartato (nessuno sparisce).
const nums = ids.filter(Boolean).map((x) => Number(String(x).split("-").pop())).filter(Number.isFinite);
const max = Math.max(0, ...nums);
for (let n = 1; n <= max; n++) if (!nums.includes(n)) rossi.push(`l'id numero ${n} è sparito`);
if (new Set(nums).size !== nums.length) rossi.push("due voci con lo stesso id");

const conta = (sev) => (r.difetti ?? []).filter((d) => d.severita === sev).length;
console.log(`${id}: lotti ${[...fatti.values()].filter((l) => l.esito === "fatto").length}/${lottiAttesi.length} · difetti ${(r.difetti ?? []).length} (bloccanti ${conta("bloccante")}, gravi ${conta("grave")}, medi ${conta("medio")}, minori ${conta("minore")}) · semplificazioni ${(r.semplificazioni ?? []).length} · ricontrolli ${(r.ricontrolli ?? []).length} · scartati ${(r.scartati ?? []).length}`);
for (const x of rossi) console.log(`  🔴 ${x}`);
console.log(rossi.length ? `🔴 ${id}: ${rossi.length} problemi` : `✅ ${id}: verde`);
process.exit(rossi.length ? 1 : 0);
