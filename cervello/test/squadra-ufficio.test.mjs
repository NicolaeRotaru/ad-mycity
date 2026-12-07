// La squadra disegnata nell'ufficio del Pannello (/ufficio) viene da .claude/agents e da AGENTI.md.
// Nate dal collaudo del 6/12: rompendo la lettura dei membri, 78 senior finivano in «Senza squadra» e
// nessuna prova diventava rossa; una cartella vuota riscriveva una squadra di zero persone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { genera } from "../genera-squadra-ufficio.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(QUI, "..", "genera-squadra-ufficio.mjs");

function cartella(agenti, organigramma) {
  const dir = mkdtempSync(join(tmpdir(), "squadra-"));
  mkdirSync(join(dir, "agents"));
  for (const [file, testo] of Object.entries(agenti)) writeFileSync(join(dir, "agents", file), testo);
  writeFileSync(join(dir, "AGENTI.md"), organigramma);
  return { agenti: join(dir, "agents"), organigramma: join(dir, "AGENTI.md") };
}
const agente = (nome) => `---\nname: ${nome}\ndescription: Usa per ${nome}.\n---\n`;
const ORG = "## 🗂️ Organigramma\n\n**Engineering:**\n- **tech** — fix\n- **qa** — prove\n\n- 💼 **Vendite:** vendite\n\n## Dettaglio nucleo\n";

test("squadra.json nel repo è quello che il generatore produce oggi (gira anche nella CI)", () => {
  const r = spawnSync(process.execPath, [SCRIPT, "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});

test("le due forme dell'organigramma mettono ognuno nella sua stanza; chi manca va in «Senza squadra»", () => {
  const f = cartella({ "tech.md": agente("tech"), "qa.md": agente("qa"), "vendite.md": agente("vendite"), "dpo.md": agente("dpo") }, ORG);
  const s = genera(f.agenti, f.organigramma);
  const dove = Object.fromEntries(s.stanze.flatMap((st) => st.membri.map((m) => [m.nome, st.titolo])));
  assert.equal(dove.tech, "Engineering");
  assert.equal(dove.qa, "Engineering");
  assert.equal(dove.vendite, "Vendite");
  assert.equal(dove.dpo, "Senza squadra");
  assert.equal(s.totale, 4);
});

test("una cartella vuota o un nome che non torna fermano il generatore invece di riscrivere la squadra", () => {
  const vuota = cartella({}, ORG);
  assert.throws(() => genera(vuota.agenti, vuota.organigramma), /nessun senior/);
  const storto = cartella({ "tech.md": agente("tecnico") }, ORG);
  assert.throws(() => genera(storto.agenti, storto.organigramma), /frontmatter/);
});

// ── Cosa sa fare (Nicola, 7/12/2026: la lista delle cose che sa fare ogni dipendente, nel profilo) ──
const MANSIONARIO = `---
name: grant-writer
description: Usa per bandi — stesura della domanda, business plan di progetto; requisiti di ammissibilità (→ trovare bandi = **relazioni-istituzionali**)
model: opus
---

## 🚪 Quando chiamarmi (smistamento)

Usa per bandi. Delega qui per «scrivi la domanda del bando / siamo ammissibili / scrivi la domanda del bando». (→ trovare bandi/relazioni con gli enti = **relazioni-istituzionali**; contributi = **finanza-agevolata**; un collega che non esiste = **fantasma**; io stesso = **grant-writer**) Deferral (owner unico): il conto in euro → business-case-negozio

Sei il Grant Writer senior. Delega qui per «questa frase è nel terzo paragrafo e non conta».

## Cosa fai
Scrivi i bandi. Delega qui per «non è nello smistamento».
`;

test("il profilo prende dal mansionario vero competenze, richieste tipiche e rimandi, e li porta in squadra.json", () => {
  const f = cartella(
    {
      "grant-writer.md": MANSIONARIO,
      "relazioni-istituzionali.md": agente("relazioni-istituzionali"),
      "finanza-agevolata.md": agente("finanza-agevolata"),
      "business-case-negozio.md": agente("business-case-negozio"),
    },
    ORG,
  );
  const s = genera(f.agenti, f.organigramma);
  const gw = s.stanze.flatMap((st) => st.membri).find((m) => m.nome === "grant-writer");
  assert.equal(gw.modello, "opus");
  assert.deepEqual(gw.sa_fare, ["stesura della domanda", "business plan di progetto", "requisiti di ammissibilità"]);
  // il doppione sparisce, e le frasi fuori dallo smistamento non entrano
  assert.deepEqual(gw.richieste, ["scrivi la domanda del bando", "siamo ammissibili"]);
  // solo colleghi che esistono, mai sé stesso, e l'etichetta senza il preambolo «Deferral (owner unico):»
  assert.deepEqual(gw.rimanda, [
    { per: "trovare bandi/relazioni con gli enti", a: "relazioni-istituzionali" },
    { per: "contributi", a: "finanza-agevolata" },
    { per: "il conto in euro", a: "business-case-negozio" },
  ]);
  // un mansionario senza queste forme dà liste vuote, non inventate
  const altro = s.stanze.flatMap((st) => st.membri).find((m) => m.nome === "finanza-agevolata");
  assert.deepEqual([altro.sa_fare, altro.richieste, altro.rimanda, altro.modello], [[], [], [], null]);
});

test("nella squadra vera quasi tutti hanno cosa sa fare, e ogni rimando porta a un collega che esiste", async () => {
  const { readFileSync } = await import("node:fs");
  const s = JSON.parse(readFileSync(join(QUI, "..", "..", "pannello", "src", "lib", "ufficio", "squadra.json"), "utf8"));
  const tutti = s.stanze.flatMap((st) => st.membri);
  const nomi = new Set(tutti.map((m) => m.nome));
  assert.ok(tutti.filter((m) => m.richieste.length).length >= 125, "le richieste tipiche mancano a troppi senior");
  assert.ok(tutti.filter((m) => m.sa_fare.length).length >= 125, "le competenze mancano a troppi senior");
  for (const m of tutti) for (const r of m.rimanda) assert.ok(nomi.has(r.a) && r.a !== m.nome, `${m.nome} rimanda a «${r.a}»`);
});

test("le liste non si spezzano dentro le parentesi, e le etichette dei rimandi restano intere (collaudo del 7/12)", async () => {
  const { competenzeDa, rimandiDa } = await import("../genera-squadra-ufficio.mjs");
  assert.deepEqual(
    competenzeDa("Usa per verificare — test dei flussi (onboarding, catalogo, consegna), regressioni; il catalogo vivo («costa», «ci penso»)."),
    ["test dei flussi (onboarding, catalogo, consegna)", "regressioni", "il catalogo vivo («costa», «ci penso»)"],
  );
  const nomi = new Set(["frontend-dev", "innovation-lab", "montatore-video", "cro"]);
  assert.deepEqual(
    rimandiDa(
      "(→ scrivere il codice della schermata, dei componenti e della scheda prodotto = **frontend-dev**; prototipi 0→1 su tecnologie nuove = **innovation-lab**; A/B test = **cro**)",
      nomi,
      "ux-designer",
    ),
    [
      { per: "scrivere il codice della schermata, dei componenti e della scheda prodotto", a: "frontend-dev" },
      { per: "prototipi 0-1 su tecnologie nuove", a: "innovation-lab" },
      { per: "A/B test", a: "cro" },
    ],
  );
  // Nella squadra vera: nessuna voce con le parentesi spaiate, nessuna etichetta che comincia da un numero.
  const { readFileSync } = await import("node:fs");
  const squadra = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "pannello", "src", "lib", "ufficio", "squadra.json"), "utf8"));
  const membri = squadra.stanze.flatMap((s) => s.membri);
  const spaiate = membri.flatMap((m) => m.sa_fare.filter((x) => (x.match(/\(/g) || []).length !== (x.match(/\)/g) || []).length).map((x) => `${m.nome}: ${x}`));
  assert.deepEqual(spaiate, []);
  const mozze = membri.flatMap((m) => m.rimanda.filter((r) => /^\d/.test(r.per)).map((r) => `${m.nome}: ${r.per}`));
  assert.deepEqual(mozze, []);
});
