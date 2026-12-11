// I pulsanti playbook devono mandare il lavoro nella coda che il Pannello MOSTRA.
//
// Perché esiste (11/12/2026): fino a oggi ogni compito dei playbook finiva con «Accoda in
// AZIONI-PRONTE». Quel file nel Pannello non lo legge nessuno: le card da firmare il Pannello le
// prende solo da `90-Memoria-AI/AZIONI-IN-ATTESA.md` (azioni-pronte.ts, readVaultFileEsito).
// Risultato misurato: la SEO locale e gli altri playbook hanno prodotto lavori da luglio che
// Nicola non ha mai visto. Questa prova diventa rossa se un playbook torna a dire AZIONI-PRONTE.
//
// Si lancia senza installare niente:  node --test pannello/src/lib/playbook-catalogo.test.mts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PLAYBOOKS } from "./playbook-catalogo.ts";

const CODA = "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md";

test("nessun playbook accoda in AZIONI-PRONTE (file che il Pannello non mostra)", () => {
  const ancora = PLAYBOOKS.filter((p) => /AZIONI-PRONTE/i.test(p.compito)).map((p) => p.id);
  assert.deepEqual(ancora, [], `playbook che mandano ancora il lavoro dove nessuno lo vede: ${ancora.join(", ")}`);
});

test("ogni playbook che accoda manda una card nella coda letta dal Pannello, nel formato delle card", () => {
  // «Radar concorrenti» (intelligence) non accoda: scrive solo in memoria, ed è giusto così.
  const accodano = PLAYBOOKS.filter((p) => /accod/i.test(p.compito));
  assert.ok(accodano.some((p) => p.id === "seo-domanda"), "il playbook SEO locale non accoda più nessuna card");
  for (const p of accodano) {
    assert.ok(p.compito.includes(CODA), `${p.id}: non dice di accodare in ${CODA}`);
    assert.match(p.compito, /grep/, `${p.id}: non chiede di cercare prima se la card c'è già`);
    assert.match(p.compito, /«Cosa cambia:»/, `${p.id}: manca la riga «Cosa cambia:»`);
    assert.match(p.compito, /«Se va bene:»/, `${p.id}: manca la riga «Se va bene:»`);
  }
});

test("la coda indicata dai playbook è la stessa che il Pannello legge per le card", () => {
  // Se un giorno il Pannello leggesse un altro file, il playbook tornerebbe a scrivere nel vuoto.
  const lettore = readFileSync(fileURLToPath(new URL("./azioni-pronte.ts", import.meta.url)), "utf8");
  const letto = CODA.replace(/^MyCity-Vault\//, "");
  assert.ok(lettore.includes(`readVaultFileEsito("${letto}")`), `azioni-pronte.ts non legge più ${letto}`);
});
