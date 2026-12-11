// AR-290 — il gusto di Nicola doveva arrivare a ogni senior output-facing, ma la regola «chi lo usa» viveva in
// una riga del Taste File: l'11/12 la seguivano 6 output-facing su 47. Adesso la classe è un dato
// (cervello/archetipi-senior.json) e il guardiano dello stampo la misura: un output-facing senza aggancio, o un
// senior che la mappa non conosce (il prossimo nato), è un difetto nuovo e fa uscire 1.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { agganciaTaste, difettiArchetipo, DIFETTO } from "../stampo-metro.mjs";

const CERVELLO = join(dirname(fileURLToPath(import.meta.url)), "..");
const AGENTI = join(CERVELLO, "..", ".claude", "agents");
const MAPPA = JSON.parse(readFileSync(join(CERVELLO, "archetipi-senior.json"), "utf8"));
const NOMI = readdirSync(AGENTI).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();

test("la mappa conosce ogni senior e solo i senior che esistono", () => {
  assert.deepEqual(Object.keys(MAPPA.senior).sort(), NOMI);
  for (const [n, s] of Object.entries(MAPPA.senior)) {
    assert.ok(MAPPA.archetipi[s.archetipo], `${n}: archetipo ${s.archetipo} senza colonna nella matrice`);
    assert.equal(typeof s.output_facing, "boolean", n);
  }
});

test("chi il Taste File nomina in «Chi lo usa» è output-facing nella mappa (content, designer, copywriter, crm, pr, vendite, marketing)", () => {
  for (const n of ["content-social", "designer", "copywriter-campagne", "ai-copywriter", "crm-lifecycle", "pr-stampa", "vendite", "marketing"]) {
    assert.equal(MAPPA.senior[n]?.output_facing, true, n);
  }
  for (const n of ["finanza", "analista", "security"]) assert.equal(MAPPA.senior[n]?.output_facing, false, `${n}: lì il metro è la correttezza`);
});

test("oggi ogni output-facing aggancia davvero il Taste File nel corpo del suo mansionario", () => {
  const senza = Object.entries(MAPPA.senior)
    .filter(([, s]) => s.output_facing)
    .filter(([n]) => !agganciaTaste(readFileSync(join(AGENTI, `${n}.md`), "utf8")))
    .map(([n]) => n);
  assert.deepEqual(senza, []);
});

test("il metro: aggancio nel corpo sì, nella sola description no; senior sconosciuto = difetto", () => {
  const mappa = { senior: { a: { output_facing: true }, b: { output_facing: false } } };
  const conAggancio = "---\nname: a\n---\nCriticala contro il [[TASTE-FILE-NICOLA]].\n";
  const soloDescription = "---\nname: a\ndescription: usa il [[TASTE-FILE-NICOLA]]\n---\nCorpo senza gusto.\n";
  assert.deepEqual(difettiArchetipo("a", conAggancio, mappa), []);
  assert.deepEqual(difettiArchetipo("a", soloDescription, mappa), [DIFETTO.TASTE_HOOK_ASSENTE]);
  assert.deepEqual(difettiArchetipo("b", "---\n---\nniente\n", mappa), []);
  assert.deepEqual(difettiArchetipo("c", conAggancio, mappa), [DIFETTO.SENIOR_SENZA_ARCHETIPO]);
});

test("innesto: sul guardiano vero un output-facing senza aggancio e un senior nuovo fuori mappa escono come regressioni", () => {
  const dir = mkdtempSync(join(tmpdir(), "stampo-gusto-"));
  try {
    const ag = join(dir, "agents"); const kit = join(dir, "kit"); const sq = join(dir, "squadra"); const alt = join(dir, "alt");
    for (const d of [ag, kit, sq, alt]) mkdirSync(d, { recursive: true });
    const corpo = (gusto) => `---\nname: x\n---\n## 🎓 SCHEDA MESTIERE\nRUBRICA-LIVELLI scorecard RITUALE DI FINE\n${gusto ? "Critica contro il [[TASTE-FILE-NICOLA]].\n" : ""}`;
    writeFileSync(join(ag, "alfa.md"), corpo(true));
    writeFileSync(join(ag, "beta.md"), corpo(false));
    writeFileSync(join(ag, "gamma.md"), corpo(true));
    const mappa = join(dir, "archetipi.json");
    writeFileSync(mappa, JSON.stringify({ archetipi: {}, senior: { alfa: { output_facing: true }, beta: { output_facing: true } } }));
    const baseline = join(dir, "baseline.json");
    writeFileSync(baseline, JSON.stringify({ dichiarato_il: "2026-12-11 12:00", debito: {} }));
    const r = spawnSync(process.execPath, [join(CERVELLO, "stampo-check.mjs"), "--json"], {
      encoding: "utf8",
      env: { ...process.env, STAMPO_AGENTS_DIR: ag, STAMPO_KIT_DIR: kit, STAMPO_SQUADRA_DIR: sq, STAMPO_SQUADRA_DIR_ALT: alt, STAMPO_BASELINE: baseline, STAMPO_ARCHETIPI: mappa, SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" },
    });
    const j = JSON.parse(r.stdout);
    const reg = j.regressioni.map((x) => `${x.nome}:${x.difetto}`);
    assert.ok(reg.includes("beta:taste_hook_assente"), reg.join(", "));
    assert.ok(reg.includes("gamma:senior_senza_archetipo"), reg.join(", "));
    assert.ok(!reg.includes("alfa:taste_hook_assente"), reg.join(", "));
    assert.equal(r.status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("innesto: sul parco vero, senza la mappa leggibile, il guardiano è cieco (exit 2), non verde", () => {
  const r = spawnSync(process.execPath, [join(CERVELLO, "stampo-check.mjs"), "--json", "--sola-lettura"], {
    encoding: "utf8",
    env: { ...process.env, STAMPO_ARCHETIPI: join(tmpdir(), "non-esiste-archetipi.json"), SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" },
  });
  assert.equal(r.status, 2, r.stdout.slice(0, 500));
});

test("le due copie della matrice non divergono: i ● di STAMPO-SENIOR-PRO sono i vettori_primari della mappa", () => {
  const md = readFileSync(join(CERVELLO, "..", "MyCity-Vault", "07-Agenti", "STAMPO-SENIOR-PRO.md"), "utf8");
  const righe = md.split("\n");
  const inizio = righe.findIndex((r) => r.startsWith("| Vettore | AD | Soldi | Analitici | Tech | Fondamenta |"));
  assert.ok(inizio >= 0, "la tabella della matrice non si trova più");
  const colonne = ["AD", "Soldi", "Analitici", "Tech", "Fondamenta"];
  const vettori = [];
  for (const r of righe.slice(inizio + 2)) {
    if (!r.startsWith("|")) break;
    const celle = r.split("|").slice(1, -1).map((c) => c.trim());
    if (celle.slice(1).every((c) => c === "")) continue; // riga di gruppo («**Universali**»)
    vettori.push(celle);
  }
  assert.equal(vettori.length, 15, "la matrice ha 15 vettori");
  const ORDINE = ["metacognizione", "learning_agility", "documentazione", "resilienza", "attenzione_contesto", "foresight", "visione_cross_silo", "strategia_moat", "stakeholder_prewiring", "coerenza_cross_funzionale", "gestione_programma", "scalabilita_geografica", "capitale_relazionale", "coaching", "compliance_audit"];
  for (const [a, def] of Object.entries(MAPPA.archetipi)) {
    const c = colonne.indexOf(def.colonna_matrice);
    assert.ok(c >= 0, `${a}: colonna ${def.colonna_matrice} inesistente`);
    const primari = vettori.map((v, i) => (v[c + 1] === "●" ? ORDINE[i] : null)).filter(Boolean);
    assert.deepEqual(def.vettori_primari, primari, `${a} (${def.colonna_matrice})`);
  }
});
