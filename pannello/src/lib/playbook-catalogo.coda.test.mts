import { test } from "node:test";
import assert from "node:assert/strict";
import { PLAYBOOKS } from "./playbook-catalogo.ts";

// IL DIFETTO, misurato l'11/12 sulla coda vera: 14 compiti dell'arsenale dicevano «Accoda in
// AZIONI-PRONTE». Quel file Nicola non lo vede: il Pannello legge solo AZIONI-IN-ATTESA.md.
// Risultato: 39 blocchi fermi in AZIONI-PRONTE.md dall'1/7 al 24/8/2026, mai arrivati sulla card.
// Questa prova diventa rossa se un compito torna a mandare le mosse nel file che nessuno guarda.

test("nessun playbook manda le mosse in AZIONI-PRONTE, il file che il Pannello non legge", () => {
  const colpevoli = PLAYBOOKS.filter((p) => /AZIONI-PRONTE/.test(p.compito)).map((p) => p.id);
  assert.deepEqual(colpevoli, [], `compiti che accodano nel file morto: ${colpevoli.join(", ")}`);
});

test("ogni playbook che accoda manda nella coda vera AZIONI-IN-ATTESA.md, con i due campi della card", () => {
  const accodano = PLAYBOOKS.filter((p) => /accod/i.test(p.compito));
  assert.ok(accodano.length > 0, "nessun compito accoda: la prova non misurerebbe niente");
  for (const p of accodano) {
    assert.match(p.compito, /MyCity-Vault\/90-Memoria-AI\/AZIONI-IN-ATTESA\.md/, `${p.id}: non dice dove accodare`);
    assert.match(p.compito, /Cosa cambia:/, `${p.id}: manca «Cosa cambia:»`);
    assert.match(p.compito, /Se va bene:/, `${p.id}: manca «Se va bene:»`);
  }
});
