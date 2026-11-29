// Riparazione R05: il riesame dell'ondata del sito, fatto girare su un motore finto (node --test).
// Legge .claude/workflows/ondata-sito.js per nome e lo compila come funzione asincrona; non importa
// prova-sito.mjs. Cio' che non vede: se i lavoratori veri seguono i prompt (vedi ondata-sito.test.mjs).

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const TESTO = readFileSync(join(QUI, "..", "..", ".claude", "workflows", "ondata-sito.js"), "utf8");
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const CORPO = new AsyncFunction("args", "agent", "parallel", "pipeline", "phase", "log", "budget", "workflow",
  TESTO.replace("export const meta", "const meta"));

const SCHEDE = {
  piano: "consegne/audit/finto.json",
  ondata: 2,
  pacchetti: [
    { chiave: "components/cart/Pay.tsx", file: ["components/cart/Pay.tsx"], rischio: "nessuno", lente: "frontend-ux",
      difetti: [{ chiave: "frontend-ux|pulsante sparito", titolo: "Pulsante sparito", gravita: "grave" }] },
  ],
  lenti_per_file: { "components/cart/Pay.tsx": "frontend-ux" },
};
const ARGS = { schede: SCHEDE, repo: "sito", radice_ad: "ad", base: "b0" };
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const NATO = { titolo: "Il rimborso parte due volte", gravita: "grave", dove: "lib/stripe/payout.ts:40", prova: "npx vitest run x", nato_dal_lotto: true };

async function lancia(scenario = () => undefined, args = ARGS) {
  const chiamate = [];
  let commit = 0;
  const agent = async (prompt, opts) => {
    chiamate.push({ label: opts.label });
    const r = scenario(opts.label, prompt, opts);
    if (r instanceof Error) throw r;
    if (r !== undefined) return r;
    if (/^(squadra|rifacimento|correzione)/.test(opts.label)) {
      const chiusi = [...prompt.matchAll(/"chiave":"([^"]+)"/g)].map((m) => m[1]);
      const pac = (args.schede?.pacchetti || []).find((p) => opts.label.endsWith(":" + slug(p.chiave)));
      return { ramo: "fix/x", worktree: "wt-" + opts.label.split(":")[1], commit: "c" + ++commit, chiusi, file_toccati: pac ? pac.file : [] };
    }
    if (opts.label.startsWith("verifica")) return { reale: true };
    return { regge: true, difetti: [] };
  };
  const parallel = (thunks) => Promise.all(thunks.map((t) => t()));
  const pipeline = (items, uno, due) => Promise.all(items.map(async (x) => due(await uno(x), x)));
  const esito = await CORPO(args, agent, parallel, pipeline, () => {}, () => {}, undefined, { runId: "run-finto" });
  return { esito, chiamate, etichette: chiamate.map((c) => c.label) };
}

test("un grave nato su un pacchetto gia' fermato da un altro riesame non lancia squadra ne' collaudi: resta aperto e ferma il ramo", async () => {
  // Un pacchetto con due file in due lenti: il riesame della prima cade (pacchetto fermo), quello della seconda
  // trova un grave nato. Prima la correzione partiva lo stesso su un ramo che non si ricuce.
  const schede = {
    ondata: 3,
    pacchetti: [{ chiave: "lib/uno/m.ts", file: ["lib/uno/m.ts", "lib/due/n.ts"], rischio: "nessuno", lente: "lente-uno", difetti: [{ chiave: "k1", titolo: "t", gravita: "grave" }] }],
    lenti_per_file: { "lib/uno/m.ts": "lente-uno", "lib/due/n.ts": "lente-due" },
  };
  const { esito, etichette } = await lancia((l) => {
    if (l === "riesame:lente-uno") return new Error("rete caduta");
    if (l === "riesame:lente-due") return { regge: false, difetti: [{ ...NATO, dove: "lib/due/n.ts:5" }] };
    return undefined;
  }, { ...ARGS, schede });
  assert.ok(etichette.some((l) => l === "riesame:lente-due"), "il riesame della seconda lente deve esserci stato");
  assert.deepEqual(etichette.filter((l) => /^correzione/.test(l) || (l.startsWith("collaudo") && l.includes("correzione"))), [], "nessun agente speso su un pacchetto gia' fermo");
  assert.notEqual(esito.pacchetti.find((p) => p.pacchetto === "lib/uno/m.ts").stato, "regge");
  assert.equal(esito.gravi_aperti.length, 1, "il grave non sparisce");
  assert.match(esito.gravi_aperti[0].perche, /gia' fermo/);
  assert.equal(esito.chiedi_a_nicola, true);
});

test("la riserva del riesame conta le lenti attese: con meno pacchetti che lenti e un tetto stretto nessun revisore resta senza posto", async () => {
  // Un solo pacchetto a rischio con tre file in tre lenti: servono tre revisori. Tetto 8: la riserva di UN
  // posto (min(4, pacchetti)) lasciava alle squadre i posti dei revisori, e un revisore saltava dal tetto.
  const schede = {
    ondata: 4,
    pacchetti: [{ chiave: "lib/s/m.ts", file: ["lib/s/m.ts", "lib/s/n.ts", "lib/s/o.ts"], rischio: "soldi", lente: "l1", difetti: [{ chiave: "k1", titolo: "t", gravita: "grave" }] }],
    lenti_per_file: { "lib/s/m.ts": "l1", "lib/s/n.ts": "l2", "lib/s/o.ts": "l3" },
  };
  let c = 0;
  const scenario = (l) => (l.startsWith("collaudo") && ++c <= 2 ? { regge: false, perche: "rosso", difetti: [] } : undefined);
  const stretto = await lancia(scenario, { ...ARGS, schede, max_agenti: 8 });
  assert.deepEqual(stretto.esito.agenti.saltati.filter((l) => l.startsWith("riesame")), [], "nessun revisore saltato dal tetto");
  assert.ok(stretto.esito.agenti.usati <= 8);
  c = 0;
  const largo = await lancia(scenario, { ...ARGS, schede, max_agenti: 9 });
  assert.equal(largo.etichette.filter((l) => l.startsWith("riesame")).length, 3, "un revisore per lente");
  assert.deepEqual(largo.esito.agenti.saltati, []);
});

test("un pacchetto dal piano senza file (file: []) tiene comunque il posto di un revisore: a tetto stretto il riesame non salta", async () => {
  // Il piano di schede-pacchetto da' file [] a ogni pacchetto con territorio «(...)» senza percorsi citati.
  // La riserva contava le lenti dei file del piano: zero lenti, zero posti, e il revisore saltava dal tetto.
  const schede = {
    ondata: 5,
    pacchetti: [{ chiave: "lib/v/m.ts", file: [], rischio: "soldi", lente: "l-v", difetti: [{ chiave: "k1", titolo: "t", gravita: "grave" }] }],
    lenti_per_file: { "lib/v/m.ts": "lv" },
  };
  const squadra = (l) => (/^squadra/.test(l) ? { ramo: "r", worktree: "wv", commit: "cv", chiusi: ["k1"], file_toccati: ["lib/v/m.ts"] } : undefined);
  for (let max = 1; max <= 8; max++) {
    let c = 0;
    const { esito } = await lancia((l) => (l.startsWith("collaudo") && ++c <= 2 ? { regge: false, perche: "rosso", difetti: [] } : squadra(l)), { ...ARGS, schede, max_agenti: max });
    const saltatiRiesame = esito.agenti.saltati.filter((l) => l.startsWith("riesame"));
    // Un posto per il riesame e' sempre tenuto: se il riesame e' saltato, e' perche' il tetto e' piu' stretto del
    // minimo possibile (squadra + collaudo + riesame = 3), non perche' le squadre si sono mangiate la riserva.
    if (max >= 3) assert.deepEqual(saltatiRiesame, [], "tetto " + max + ": il riesame deve avere il suo posto");
  }
});

test("la riserva del riesame ha il tetto di 4: con sei lenti attese si tengono quattro posti, non sei", async () => {
  // Un pacchetto a rischio con sei file in sei lenti: il riesame fonde le lenti in 4 revisori, quindi la riserva
  // e' min(4, 6) = 4. Tetto 7: una squadra e due collaudi hanno i loro tre posti, i revisori i quattro tenuti.
  // Senza il tetto la riserva sarebbe 6 e i collaudi salterebbero dal tetto per tenere due posti che nessuno usa.
  const file = ["lib/t/a.ts", "lib/t/b.ts", "lib/t/c.ts", "lib/t/d.ts", "lib/t/e.ts", "lib/t/f.ts"];
  const schede = {
    ondata: 6,
    pacchetti: [{ chiave: "lib/t/a.ts", file, rischio: "soldi", lente: "l1", difetti: [{ chiave: "k1", titolo: "t", gravita: "grave" }] }],
    lenti_per_file: Object.fromEntries(file.map((f, i) => [f, "lente-" + i])),
  };
  const r = await lancia(undefined, { ...ARGS, schede, max_agenti: 7 });
  assert.deepEqual(r.esito.agenti.saltati, [], "ne' la squadra, ne' i due collaudi, ne' un revisore saltati dal tetto");
  assert.equal(r.etichette.filter((l) => /^squadra/.test(l)).length, 1);
  assert.equal(r.etichette.filter((l) => l.startsWith("riesame")).length, 4, "sei lenti fuse in quattro revisori");
  assert.equal(r.esito.agenti.usati, 7);
});
