// AR-584 — il frontmatter `tools:` è l'unica parte del mansionario che la piattaforma esegue. Il 4/12 sei senior
// non l'avevano (ereditavano ogni strumento della sessione, anche quelli che scrivono su database e GitHub) e il
// senior che i workflow usano come «quello che legge e basta» (qa) aveva Write ed Edit. La regola adesso è un dato
// (`accesso` in cervello/archetipi-senior.json) e il guardiano del registro la verifica fino al codice d'uscita.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { strumentiFuoriContratto } from "../agent-registry-check.mjs";
import { REPO, creaRegistroFinto, lanciaRegistro, togli } from "./banco-registro-finto.mjs";

const AGENTI = join(REPO, ".claude", "agents");
const MAPPA = JSON.parse(readFileSync(join(REPO, "cervello", "archetipi-senior.json"), "utf8"));
const scheda = (file, tools) => ({ file, testo: `---\nname: ${file}\n${tools == null ? "" : `tools: ${tools}\n`}model: sonnet\n---\nCorpo.\n` });

test("il metro: senza tools eredita tutto; chi legge non ha Write/Edit; chi scrive sì; un accesso inventato è un errore", () => {
  const contratti = { a: { accesso: "legge" }, b: { accesso: "legge" }, c: { accesso: "scrive" }, d: { accesso: "boh" }, e: { accesso: "legge" } };
  const fuori = strumentiFuoriContratto(
    [scheda("a", "Read, Grep, Bash, Write"), scheda("b", "Read, Grep, Glob, Bash"), scheda("c", "Read, Write, Edit"), scheda("d", "Read"), scheda("e", "All tools"), scheda("f", null)],
    contratti
  );
  const per = Object.fromEntries(fuori.map((f) => [f.file, f.motivo]));
  assert.deepEqual(per, { a: "legge_ma_scrive", d: "accesso_sconosciuto", e: "legge_ma_scrive", f: "senza_tools" });
});

test("sul parco vero: ogni senior dichiara i suoi strumenti, e chi legge e basta non ha Write né Edit", () => {
  const schede = readdirSync(AGENTI).filter((f) => f.endsWith(".md")).map((f) => ({ file: f.slice(0, -3), testo: readFileSync(join(AGENTI, f), "utf8") }));
  assert.deepEqual(strumentiFuoriContratto(schede, MAPPA.senior), []);
});

test("qa, il tipo che i workflow usano per leggere e basta, è «legge» nella mappa: niente Write/Edit, Bash sì per lanciare le prove", () => {
  const ondata = readFileSync(join(REPO, ".claude", "workflows", "ondata-sito.js"), "utf8");
  const tipoControlla = (ondata.match(/TIPO_CONTROLLA = \(args && args\.tipo_controlla\) \|\| "([a-z-]+)"/) || [])[1];
  const tipoCostruisce = (ondata.match(/TIPO_COSTRUISCE = \(args && args\.tipo_costruisce\) \|\| "([a-z-]+)"/) || [])[1];
  assert.equal(tipoControlla, "qa", "il default di chi legge in ondata-sito.js è cambiato: aggiorna la mappa");
  assert.equal(MAPPA.senior[tipoControlla].accesso, "legge");
  assert.equal(MAPPA.senior[tipoCostruisce].accesso, "scrive", "chi costruisce deve poter scrivere, o l'ondata si ferma");
  const tools = readFileSync(join(AGENTI, "qa.md"), "utf8").match(/^tools: (.*)$/m)[1].split(",").map((s) => s.trim());
  assert.ok(!tools.includes("Write") && !tools.includes("Edit"), tools.join(", "));
  assert.ok(tools.includes("Bash"), "la lente B lancia le prove: senza Bash il collaudo non gira");
});

test("innesto: sul guardiano vero un senior «legge» con Write fa drift, e sparisce quando la mappa dice «scrive»", () => {
  const mappa = (accesso) => JSON.stringify({ senior: { alfa: { accesso }, beta: { accesso: "scrive" } } });
  const dirLegge = creaRegistroFinto({
    extra: {
      ".claude/agents/alfa.md": "---\nname: alfa\ndescription: Usa per vendere ai negozi\ntools: Read, Write\nmodel: sonnet\n---\n## 🚪 Quando chiamarmi\nUsa per vendere ai negozi.\n\nCorpo.\n",
      "cervello/archetipi-senior.json": mappa("legge"),
    },
  });
  const dirScrive = creaRegistroFinto({
    extra: {
      ".claude/agents/alfa.md": "---\nname: alfa\ndescription: Usa per vendere ai negozi\ntools: Read, Write\nmodel: sonnet\n---\n## 🚪 Quando chiamarmi\nUsa per vendere ai negozi.\n\nCorpo.\n",
      "cervello/archetipi-senior.json": mappa("scrive"),
    },
  });
  try {
    const rosso = lanciaRegistro(dirLegge);
    assert.deepEqual(rosso.json?.strumenti_fuori_contratto?.map((s) => `${s.file}:${s.motivo}`), ["alfa:legge_ma_scrive"], rosso.out);
    assert.equal(rosso.json.drift_totale, 1, rosso.out);
    assert.equal(rosso.rc, 1);
    const verde = lanciaRegistro(dirScrive);
    assert.equal(verde.json?.drift_totale, 0, verde.out);
    assert.equal(verde.rc, 0);
  } finally {
    togli(dirLegge);
    togli(dirScrive);
  }
});

test("innesto: un senior senza `tools:` fa drift anche senza mappa (eredita ogni strumento della sessione)", () => {
  const dir = creaRegistroFinto({
    extra: { ".claude/agents/beta.md": "---\nname: beta\ndescription: Usa per proteggere i dati\nmodel: sonnet\n---\n## 🚪 Quando chiamarmi\nUsa per proteggere i dati.\n\nCorpo.\n" },
  });
  try {
    const r = lanciaRegistro(dir);
    assert.deepEqual(r.json?.strumenti_fuori_contratto?.map((s) => `${s.file}:${s.motivo}`), ["beta:senza_tools"], r.out);
    assert.equal(r.rc, 1);
  } finally {
    togli(dir);
  }
});
