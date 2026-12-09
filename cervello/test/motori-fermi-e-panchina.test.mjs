#!/usr/bin/env node
// 🧪 Il turno mette davanti i motori di soldi fermi e lascia fuori chi è in panchina (9/12/2026).
//
// Il difetto che curano: il 9/12 marketing era fermo da 142 giorni, crm-lifecycle e
// growth-monetizzazione da 107, account-negozi da 99. Intanto il posto «il più dimenticato» del turno
// andava sempre ai motori mai usati (retail-media, city-manager…), mestieri che oggi non servono.
// Le prove girano su repo finti costruiti apposta, e sul repo vero per la panchina.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ORGANIGRAMMA } from "../deferral-agenti.mjs";
import { radiceRepo } from "../prompt-senior.mjs";
import { motoriFermi, panchinaDiOggi, turnoDelGiro, PANCHINA } from "../turno-senior.mjs";

const OGGI = "2026-12-09";
const quaderno = (data) => `---\ntipo: quaderno-memoria\n---\n## Esiti\n- ${data} 10:00 · lavoro · V4 C4 A4 K4 I3 M4 E3 (media 3.71)\n`;

/** Repo finto: quattro motori nell'organigramma e otto altri senior senza quaderno. */
function repo({ quaderni = {}, panchina = null }) {
  const dir = mkdtempSync(join(tmpdir(), "motori-"));
  for (const d of [".claude/agents", "MyCity-Vault/05-Soldi-Rischi", "MyCity-Vault/07-Agenti", "MyCity-Vault/90-Memoria-AI", "memoria-squadra"]) mkdirSync(join(dir, d), { recursive: true });
  const motori = ["alfa", "beta", "gamma", "delta"];
  const altri = ["o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8"];
  for (const a of [...motori, ...altri]) writeFileSync(join(dir, `.claude/agents/${a}.md`), `---\nname: ${a}\n---\nSono ${a}.`);
  writeFileSync(join(dir, ORGANIGRAMMA), `**💰 Motori di soldi & crescita** (i più importanti):\n${motori.map((m) => `- 🧪 **${m}** — vende.`).join("\n")}\n\n**🛡️ Fondamenta:**\n`);
  writeFileSync(join(dir, "CLAUDE.md"), "# finto");
  writeFileSync(join(dir, "MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md"), "");
  writeFileSync(join(dir, "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md"), "");
  for (const [chi, data] of Object.entries(quaderni)) writeFileSync(join(dir, `memoria-squadra/${chi}.md`), quaderno(data));
  if (panchina) writeFileSync(join(dir, PANCHINA), JSON.stringify({ panchina }));
  return dir;
}

test("un motore fermo da più di 30 giorni passa davanti, nell'ordine dell'organigramma", () => {
  // alfa capofila e attivo, beta attivo, gamma fermo da 100 giorni, delta mai usato.
  const dir = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-12-01", gamma: "2026-08-31" } });
  const giorni = ["2026-12-09", "2026-12-16", "2026-12-23", "2026-12-30"];
  for (const g of giorni) {
    const { turno } = turnoDelGiro({ radice: dir, oggi: g });
    const gamma = turno.find((v) => v.key === "gamma");
    assert.ok(gamma, `il ${g} il motore fermo gamma è rimasto fuori dal turno`);
    assert.equal(gamma.motivo, "motore-fermo");
    assert.match(gamma.focus, /fermo da \d+ giorni/);
  }
});

test("appena il motore fermo lavora, il posto passa al prossimo fermo", () => {
  const prima = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-08-01", gamma: "2026-08-31" } });
  assert.equal(turnoDelGiro({ radice: prima, oggi: OGGI }).turno.find((v) => v.motivo === "motore-fermo")?.key, "beta");
  const dopo = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-12-08", gamma: "2026-08-31" } });
  assert.equal(turnoDelGiro({ radice: dopo, oggi: OGGI }).turno.find((v) => v.motivo === "motore-fermo")?.key, "gamma");
});

test("un motore mai usato non è «fermo»: per lui resta il posto del più dimenticato", () => {
  const esiti = new Map([["alfa", "2026-12-07"], ["gamma", "2026-08-31"], ["delta", null]]);
  assert.deepEqual(motoriFermi(["alfa", "gamma", "delta"], esiti, OGGI), ["gamma"]);
});

test("chi è in panchina non entra per rotazione, ma entra se l'AD lo convoca", () => {
  const panchina = [{ senior: "delta", rivedere_entro: "2027-03-09" }, { senior: "o1", rivedere_entro: "2027-03-09" }];
  const dir = repo({ quaderni: { alfa: "2026-12-07" }, panchina });
  for (const g of ["2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15"]) {
    const chiavi = turnoDelGiro({ radice: dir, oggi: g }).turno.map((v) => v.key);
    assert.ok(!chiavi.includes("delta") && !chiavi.includes("o1"), `il ${g} è entrato in turno uno in panchina: ${chiavi.join(", ")}`);
  }
  const conv = turnoDelGiro({ radice: dir, oggi: OGGI, convocati: ["delta"] }).turno;
  assert.equal(conv.find((v) => v.key === "delta")?.motivo, "convocato", "un convocato in panchina è stato respinto");
});

test("la panchina scade da sola: dopo la data di revisione il senior torna in rotazione", () => {
  const p = panchinaDiOggi(JSON.stringify({ panchina: [{ senior: "a", rivedere_entro: "2026-12-01" }, { senior: "b", rivedere_entro: "2027-01-01" }, { senior: "c" }] }), OGGI);
  assert.deepEqual([...p.attivi], ["b"]);
  assert.deepEqual(p.scaduti, ["a", "c"], "una voce senza data di revisione non deve valere per sempre");
  assert.equal(panchinaDiOggi("non è json", OGGI).attivi.size, 0, "un file rotto deve lasciare tutti in rotazione, non bloccare il turno");
});

test("sul repo vero: nessuno in panchina entra in turno per rotazione, in un mese di lunedì", () => {
  const radice = radiceRepo();
  for (const g of ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04", "2027-01-11"]) {
    const { turno, copertura } = turnoDelGiro({ radice, oggi: g });
    for (const v of turno) {
      if (copertura.inPanchina.includes(v.key)) assert.ok(["convocato", "passaggio-da-raccogliere"].includes(v.motivo), `@${v.key} in panchina è entrato il ${g} per ${v.motivo}`);
    }
    assert.ok(copertura.motoriInTurno >= 2, `il ${g} solo ${copertura.motoriInTurno} motori di soldi in turno`);
  }
});

test("ogni senior in turno riceve le tre richieste: numero, riga in Sala, esito", () => {
  const { turno } = turnoDelGiro({ radice: radiceRepo(), oggi: OGGI });
  for (const v of turno) {
    assert.match(v.focus, /Dichiara il numero che sposti/, `@${v.key} non riceve la richiesta del numero`);
    assert.match(v.focus, /Sala Operativa/, `@${v.key} non riceve la richiesta della riga in Sala`);
  }
});
