#!/usr/bin/env node
// 📏 AR-728 — il referto della visita è per metà testo del generatore (misurato da AR-504) e per metà
// il campo `detto` che ogni controllo scrive per conto suo. Quelle frasi non passavano mai dal
// misuratore della leggibilità: ogni controllo nuovo poteva rimettere debito nel file che legge Nicola.
//
// Qui il misuratore vero (si-capisce.mjs, col glossario vero) gira su OGNI detto del referto vero
// (salute.json, tutte le case che l'hanno scritto) e sui detti dei controlli nati in questo lotto.
// Il tetto scende e non risale: le frasi si riscrivono una per una, quelle nuove non entrano.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GLOSSARIO, misura, parolePeggioNoteAGlossario } from "../si-capisce.mjs";
import { dettiDelReferto, giudicaContestazioni, giudicaForzature, misuraDetti } from "../salute.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const OPZIONI = { noteAGlossario: parolePeggioNoteAGlossario(REPO), testoGlossario: readFileSync(join(REPO, GLOSSARIO), "utf8") };
const REFERTO = JSON.parse(readFileSync(join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/salute.json"), "utf8"));

/**
 * IL TETTO. Misurato l'11/12/2026 sul referto vero: 7 punti difficili su 51 detti, tutti «incisi»
 * (elenchi appiccicati dopo i due punti). Si abbassa quando una frase viene riscritta; non si alza.
 * Se la prova dice «sei sotto il tetto», abbassalo al numero nuovo nello stesso commit.
 */
const TETTO = 7;

test("il misuratore vede davvero una frase difficile (altrimenti il tetto non misura niente)", () => {
  const brutta = [{ id: "finto", detto: "il controllo (quello del giro, che gira la sera, quando il server, che è spento, risponde) dice che i file (sei, tutti vecchi) sono fermi" }];
  const r = misuraDetti(brutta, { misura, opzioni: OPZIONI });
  assert.equal(r.misurati, 1);
  assert.ok(r.problemi.length >= 1, "una frase con quattro incisi passa pulita: il misuratore non sta misurando");
});

test("ogni detto del referto vero passa dal misuratore, e il debito non supera il tetto", () => {
  const voci = dettiDelReferto(REFERTO);
  assert.ok(voci.length >= 10, `il referto vero ha solo ${voci.length} detti: il banco non è realistico`);
  const r = misuraDetti(voci, { misura, opzioni: OPZIONI });
  assert.equal(r.misurati, voci.filter((v) => String(v.detto || "").trim()).length, "un detto è rimasto fuori dalla misura");
  const elenco = r.problemi.map((p) => `${p.id} · ${p.tipo} · ${p.trovato}`).join("\n");
  assert.ok(r.problemi.length <= TETTO, `${r.problemi.length} punti difficili nei detti, il tetto è ${TETTO}:\n${elenco}`);
  if (r.problemi.length < TETTO) console.log(`# sotto il tetto: ${r.problemi.length} < ${TETTO} — abbassa TETTO a ${r.problemi.length}`);
});

test("i controlli nati in questo lotto nascono senza debito", () => {
  const out = (o) => ({ partito: true, code: 0, out: JSON.stringify(o) });
  const adesso = Date.UTC(2026, 11, 11, 10, 0);
  const casi = [
    giudicaForzature(out({ letto: true, totale: 40, bypass: 1, tutti_bypass: [{ quando: "2026-12-11 09:15", sha: "57a2855fc", esito: "bypass" }] }), { adessoMs: adesso }),
    giudicaForzature(out({ letto: true, totale: 40, bypass: 0, tutti_bypass: [] }), { adessoMs: adesso }),
    giudicaForzature(out({ letto: false }), { adessoMs: adesso }),
    giudicaForzature(out({ letto: true, totale: 0, bypass: 0, tutti_bypass: [] }), { adessoMs: adesso }),
    giudicaContestazioni(out({ stato: "non_configurato", aperte: [] })),
    giudicaContestazioni(out({ stato: "cieco", aperte: [], perche: "HTTP 401" })),
    giudicaContestazioni(out({ stato: "sano", aperte: [], perche: "12 contestazioni lette su Stripe, nessuna aspetta una risposta" })),
    giudicaContestazioni(out({ stato: "allerta", aperte: [{ id: "dp_1", scade: "2026-12-17 09:00" }], coda: "nuova" })),
  ].map((e, i) => ({ id: `nati-${i}`, detto: e.detto }));
  const r = misuraDetti(casi, { misura, opzioni: OPZIONI });
  assert.equal(r.misurati, 8);
  assert.deepEqual(r.problemi, [], `i detti nuovi portano debito: ${JSON.stringify(r.problemi)}`);
});
