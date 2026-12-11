// AR-351 · AR-289 — il debito dichiarato dello stampo era un condono: 101 difetti «noti», nessun proprietario,
// nessuna data, e il guardiano verde per sempre. I nove kit fotocopia del cluster banche/legale stavano lì dentro.
// Qui si prova che ogni gruppo di debito ha un proprietario vero e una data, e che OLTRE quella data il guardiano
// vero (cervello/stampo-check.mjs, sul parco vero) esce 1 — anche se qualcuno toglie il blocco `rientro`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { rientroDelDebito } from "../stampo-metro.mjs";
import { nowPiacenza } from "../git-github.mjs";

const CERVELLO = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASELINE = join(CERVELLO, "stampo-baseline.json");
const CHECK = join(CERVELLO, "stampo-check.mjs");
const NOMI = readdirSync(join(CERVELLO, "..", ".claude", "agents")).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3));
const leggiBaseline = () => JSON.parse(readFileSync(BASELINE, "utf8"));
const KIT_BANCHE_LEGALE = ["avvocato-civile", "business-plan-bancabile", "credito-impresa", "finanza-agevolata", "fondo-garanzia-pmi", "fundraising-equity", "investor-relations", "mediatore-creditizio", "rating-centrale-rischi"];

test("oggi il debito dichiarato regge: ogni gruppo ha un senior vero come proprietario e una data futura", () => {
  const fuori = rientroDelDebito({ baseline: leggiBaseline(), adesso: nowPiacenza(), nomiSenior: NOMI });
  assert.deepEqual(fuori, []);
});

test("AR-289 — i nove kit del cluster banche/legale sono nel debito, e il loro gruppo scade: dopo la data è rosso", () => {
  const b = leggiBaseline();
  for (const n of KIT_BANCHE_LEGALE) assert.ok((b.debito[n] || []).includes("kit_fotocopia"), `${n}: non è più nel debito kit_fotocopia`);
  const data = b.rientro.kit_fotocopia.rivedere_entro;
  const unMinutoDopo = new Date(Date.parse(data.replace(" ", "T") + ":00Z") + 60000).toISOString().slice(0, 16).replace("T", " ");
  const fuori = rientroDelDebito({ baseline: b, adesso: unMinutoDopo, nomiSenior: NOMI });
  const scaduti = fuori.filter((f) => f.motivo === "scaduto").map((f) => f.gruppo);
  assert.ok(scaduti.includes("kit_fotocopia"), JSON.stringify(fuori));
  assert.ok(scaduti.includes("kit_struttura_rotta"));
});

test("le dichiarazioni finte non passano: «da assegnare», un nome inventato, una data che non è una data, un gruppo senza riga", () => {
  const b = structuredClone(leggiBaseline());
  b.rientro.kit_sottile.owner = "da assegnare";
  b.rientro.galleria_senza_perche.owner = "pinco-pallino";
  b.rientro.modelli_mentali_poveri.rivedere_entro = "presto";
  b.debito["nuovo-senior"] = ["difetto_nuovo"];
  const motivi = Object.fromEntries(rientroDelDebito({ baseline: b, adesso: "2026-12-11 12:00", nomiSenior: NOMI }).map((f) => [f.gruppo, f.motivo]));
  assert.equal(motivi.kit_sottile, "senza_owner");
  assert.equal(motivi.galleria_senza_perche, "owner_sconosciuto");
  assert.equal(motivi.modelli_mentali_poveri, "data_non_valida");
  assert.equal(motivi.difetto_nuovo, "senza_riga");
});

/** Il guardiano vero sul parco vero, con una baseline modificata, senza scrivere niente. */
function guardianoCon(baselineModificata) {
  const dir = mkdtempSync(join(tmpdir(), "stampo-scadenza-"));
  try {
    const p = join(dir, "baseline.json");
    writeFileSync(p, JSON.stringify(baselineModificata, null, 2));
    const r = spawnSync(process.execPath, [CHECK, "--json", "--sola-lettura"], {
      encoding: "utf8",
      env: { ...process.env, STAMPO_BASELINE: p, SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" },
    });
    let json = null;
    try { json = JSON.parse(r.stdout); } catch { /* lo dice l'asserzione */ }
    return { rc: r.status, json, out: `${r.stdout}${r.stderr}`.slice(0, 1500) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("innesto: col gruppo dei kit scaduto il guardiano vero esce 1 e dice quale gruppo", () => {
  const b = structuredClone(leggiBaseline());
  b.rientro.kit_fotocopia.rivedere_entro = "2026-12-01 09:00";
  const r = guardianoCon(b);
  assert.ok(r.json, r.out);
  assert.ok(r.json.rientro_fuori.some((f) => f.gruppo === "kit_fotocopia" && f.motivo === "scaduto"), JSON.stringify(r.json.rientro_fuori));
  assert.equal(r.rc, 1, r.out);
});

test("innesto: togliere il blocco `rientro` non spegne il freno sul parco vero (ogni gruppo diventa «senza_riga»)", () => {
  const b = structuredClone(leggiBaseline());
  delete b.rientro;
  const r = guardianoCon(b);
  assert.ok(r.json, r.out);
  assert.ok(r.json.rientro_fuori.length >= 7, JSON.stringify(r.json.rientro_fuori));
  assert.ok(r.json.rientro_fuori.every((f) => f.motivo === "senza_riga"));
  assert.equal(r.rc, 1);
});
