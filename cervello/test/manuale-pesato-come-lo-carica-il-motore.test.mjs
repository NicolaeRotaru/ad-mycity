// AR-200 — la bilancia del manuale pesava il FILE CLAUDE.md, non quello che il motore carica. Il 4/12 una riga
// sola in coda, «@MyCity-Vault/07-Agenti/ORGANIGRAMMA.md», aggiungeva 48.592 byte a ogni turno di ogni agente e
// il guardiano restava verde. E il controllo «description copiata parola per parola», chiesto dal fix, non
// esisteva. Qui si prova tutti e due sul guardiano vero, su un repo finto, fino al codice d'uscita.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { descrizioneDelFrontmatter, descrizioniCopiate, espandiImport, testoCaricatoDalMotore, TETTO_MANUALE_BYTE } from "../agent-registry-check.mjs";
import { REPO, creaRegistroFinto, lanciaRegistro, togli } from "./banco-registro-finto.mjs";

test("espandiImport segue gli @import come il motore: non dentro il codice, non file inesistenti, niente giri infiniti", () => {
  const disco = {
    "/r/a.md": "AAA @b.md",
    "/r/b.md": "BBB @a.md",
    "/r/c.md": "CCC",
    "/r/d.md": "DDD",
    "/r/e.md": "EEE",
  };
  const leggi = (p) => disco[p] ?? null;
  const testo = "inizio @a.md\n`@c.md` fra apici\n```\n@d.md nel blocco\n```\nfine @e.md. e @nonc-e.md";
  const r = espandiImport(testo, { leggi, dir: "/r" });
  assert.deepEqual(r.importati.sort(), ["/r/a.md", "/r/b.md", "/r/e.md"]);
  assert.match(r.testo, /AAA/);
  assert.match(r.testo, /BBB/);
  assert.match(r.testo, /EEE/);
  assert.doesNotMatch(r.testo, /CCC|DDD/);
});

test("descrizioniCopiate trova la description ricopiata anche accorciata o con gli a capo cambiati", () => {
  const desc = "Usa per la retention e il ciclo di vita del cliente — email, push, win-back, segmenti RFM e sequenze automatiche dopo il primo ordine, con la misura del riacquisto a 30 giorni";
  const copiaAccorciata = `# Manuale\n- crm:\n  ${desc.slice(10, 150).replace(/ /g, "\n  ")}\n`;
  assert.deepEqual(descrizioniCopiate(copiaAccorciata, { crm: desc }).map((c) => c.nome), ["crm"]);
  assert.deepEqual(descrizioniCopiate("# Manuale\nIl crm cura i clienti.\n", { crm: desc }), []);
});

test("sul repo vero: il testo che il motore carica sta sotto il tetto e non ricopia nessuna description", () => {
  const caricato = testoCaricatoDalMotore(REPO);
  assert.ok(caricato.file.includes("CLAUDE.md"));
  assert.ok(Buffer.byteLength(caricato.testo) <= TETTO_MANUALE_BYTE, `${Buffer.byteLength(caricato.testo)} byte caricati`);
  const agenti = join(REPO, ".claude", "agents");
  const descrizioni = Object.fromEntries(readdirSync(agenti).filter((f) => f.endsWith(".md")).map((f) => [f.slice(0, -3), descrizioneDelFrontmatter(readFileSync(join(agenti, f), "utf8"))]));
  assert.ok(Object.values(descrizioni).filter((d) => d.length >= 60).length > 150, "le description non si leggono più: il controllo sarebbe muto");
  assert.deepEqual(descrizioniCopiate(caricato.testo, descrizioni), []);
});

test("innesto: una riga «@organigramma» in coda al manuale fa passare il tetto e il guardiano vero esce 1", () => {
  const organigrammaGrosso = "- 🧪 **alfa** — vende.\n- 🔒 **beta** — protegge.\n" + "Riga di organigramma che pesa.\n".repeat(700);
  const conImport = creaRegistroFinto({
    claude: "# Manuale\nRegole per tutti.\n@MyCity-Vault/07-Agenti/ORGANIGRAMMA.md\n",
    extra: { "MyCity-Vault/07-Agenti/ORGANIGRAMMA.md": organigrammaGrosso },
  });
  const senzaImport = creaRegistroFinto({
    claude: "# Manuale\nRegole per tutti. L'organigramma sta in MyCity-Vault/07-Agenti/ORGANIGRAMMA.md\n",
    extra: { "MyCity-Vault/07-Agenti/ORGANIGRAMMA.md": organigrammaGrosso },
  });
  try {
    const rosso = lanciaRegistro(conImport);
    assert.ok(rosso.json, rosso.out);
    assert.equal(rosso.json.peso_manuale.oltre, true, JSON.stringify(rosso.json.peso_manuale));
    assert.deepEqual(rosso.json.peso_manuale.importati, ["MyCity-Vault/07-Agenti/ORGANIGRAMMA.md"]);
    assert.equal(rosso.rc, 1);
    const verde = lanciaRegistro(senzaImport);
    assert.equal(verde.json?.drift_totale, 0, verde.out);
    assert.equal(verde.rc, 0);
  } finally {
    togli(conImport);
    togli(senzaImport);
  }
});

test("innesto: la description di un senior ricopiata nel manuale fa drift sul guardiano vero", () => {
  const lunga = "Usa per vendere ai negozi del centro storico di Piacenza con visite, dossier del negozio, prova gratuita di trenta giorni e chiusura del primo ordine";
  const extra = { ".claude/agents/alfa.md": `---\nname: alfa\ndescription: ${lunga}\ntools: Read\nmodel: sonnet\n---\n## 🚪 Quando chiamarmi\n${lunga}.\n\nCorpo.\n` };
  const copiato = creaRegistroFinto({ claude: `# Manuale\nPer le vendite: ${lunga}.\n`, extra });
  const pulito = creaRegistroFinto({ claude: "# Manuale\nPer le vendite chiedi al senior giusto.\n", extra });
  try {
    const rosso = lanciaRegistro(copiato);
    assert.deepEqual(rosso.json?.descrizioni_copiate?.map((c) => c.nome), ["alfa"], rosso.out);
    assert.equal(rosso.rc, 1);
    const verde = lanciaRegistro(pulito);
    assert.deepEqual(verde.json?.descrizioni_copiate, [], verde.out);
    assert.equal(verde.rc, 0, verde.out);
  } finally {
    togli(copiato);
    togli(pulito);
  }
});
