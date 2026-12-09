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
import { leggiConvocati, motoriFermi, panchinaDiOggi, turnoDelGiro, PANCHINA } from "../turno-senior.mjs";

const OGGI = "2026-12-09";
const quaderno = (data) => `---\ntipo: quaderno-memoria\n---\n## Esiti\n- ${data} 10:00 · lavoro · V4 C4 A4 K4 I3 M4 E3 (media 3.71)\n`;

/** Repo finto: quattro motori nell'organigramma e otto altri senior senza quaderno. */
function repo({ quaderni = {}, panchina = null, sala = "" }) {
  const dir = mkdtempSync(join(tmpdir(), "motori-"));
  for (const d of [".claude/agents", "MyCity-Vault/05-Soldi-Rischi", "MyCity-Vault/07-Agenti", "MyCity-Vault/90-Memoria-AI", "memoria-squadra"]) mkdirSync(join(dir, d), { recursive: true });
  const motori = ["alfa", "beta", "gamma", "delta"];
  const altri = ["o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8"];
  for (const a of [...motori, ...altri]) writeFileSync(join(dir, `.claude/agents/${a}.md`), `---\nname: ${a}\n---\nSono ${a}.`);
  writeFileSync(join(dir, ORGANIGRAMMA), `**💰 Motori di soldi & crescita** (i più importanti):\n${motori.map((m) => `- 🧪 **${m}** — vende.`).join("\n")}\n\n**🛡️ Fondamenta:**\n`);
  writeFileSync(join(dir, "CLAUDE.md"), "# finto");
  writeFileSync(join(dir, "MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md"), "");
  writeFileSync(join(dir, "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md"), sala);
  for (const [chi, data] of Object.entries(quaderni)) writeFileSync(join(dir, `memoria-squadra/${chi}.md`), quaderno(data));
  if (panchina) writeFileSync(join(dir, PANCHINA), JSON.stringify({ panchina }));
  return dir;
}

test("un motore fermo da più di 30 giorni passa davanti agli altri motori", () => {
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

// ── Collaudo del 9/12: le prove giravano solo con 6 senior, e il turno del lunedì ne usa 4 o 3 ──

const giorniDal = (inizio, n, passo = 1) => Array.from({ length: n }, (_, i) => new Date(Date.parse(`${inizio}T00:00:00Z`) + i * passo * 864e5).toISOString().slice(0, 10));

test("con 3, 4 e 6 senior il posto del motore fermo c'è tutti i giorni (prima, con 4: mai)", () => {
  const dir = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-08-01", gamma: "2026-08-31" } });
  for (const quanti of [3, 4, 6]) {
    for (const g of giorniDal("2026-12-09", 14)) {
      const { turno } = turnoDelGiro({ radice: dir, oggi: g, quanti });
      assert.ok(turno.some((v) => v.motivo === "motore-fermo"), `con ${quanti} senior il ${g} il motore fermo è rimasto fuori`);
      assert.ok(turno.some((v) => v.key === "alfa"), `con ${quanti} senior il ${g} è sparito il capofila`);
    }
  }
});

test("con 6 senior il motore fermo non si mangia il posto della rotazione", () => {
  const dir = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-08-01", gamma: "2026-12-05", delta: "2026-12-06" } });
  for (const g of giorniDal("2026-12-09", 7)) {
    const motori = turnoDelGiro({ radice: dir, oggi: g, quanti: 6 }).turno.filter((v) => v.motore);
    assert.ok(motori.length >= 3, `il ${g} solo ${motori.length} motori su 3 posti`);
    assert.ok(motori.some((v) => v.motivo === "motore-di-soldi" && v.key !== "alfa"), `il ${g} non c'è il motore della rotazione`);
  }
});

test("il posto del motore fermo va al PIÙ fermo, quello col quaderno fermo da più giorni", () => {
  const dir = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-08-01", gamma: "2026-08-31", delta: "2026-07-01" } });
  const fermo = turnoDelGiro({ radice: dir, oggi: OGGI, quanti: 4 }).turno.find((v) => v.motivo === "motore-fermo")?.key;
  assert.equal(fermo, "delta", "delta è fermo dal 1/7, più di beta (1/8) e di gamma (31/8): il posto era suo");
});

test("con N fermi, se chi lavora scrive l'esito, ognuno è chiamato entro N lunedì, anche quando rientrano fra i fermi", () => {
  // Secondo collaudo del 9/12: scegliendo per posizione in una lista che cambia, due fermi restavano fuori per mesi.
  // Qui ogni lunedì il fermo chiamato lavora e scrive l'esito; alfa diventa fermo il 6/1, a turno già partito.
  const dir = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-08-01", gamma: "2026-08-31", delta: "2026-07-01" } });
  const chiamati = [];
  for (const lunedi of giorniDal("2026-12-14", 10, 7)) {
    const k = turnoDelGiro({ radice: dir, oggi: lunedi, quanti: 4 }).turno.find((v) => v.motivo === "motore-fermo")?.key;
    chiamati.push(`${lunedi} ${k || "-"}`);
    if (k) writeFileSync(join(dir, `memoria-squadra/${k}.md`), quaderno(lunedi));
  }
  const primo = (chi) => chiamati.findIndex((r) => r.endsWith(` ${chi}`));
  for (const chi of ["beta", "gamma", "delta"]) assert.ok(primo(chi) >= 0 && primo(chi) < 3, `${chi} non è stato chiamato nei primi 3 lunedì: ${chiamati.join(" · ")}`);
  // alfa è motori[0] e ha già il posto 1 ogni giorno: il posto 2 non deve sprecarsi su di lui.
  assert.ok(!chiamati.some((r) => r.endsWith(" alfa")), `il posto del fermo è andato ad alfa, che lavora già dal posto 1: ${chiamati.join(" · ")}`);
  // Dopo il primo giro nessuno resta fuori più di N lunedì di fila: lo stesso nome non torna prima degli altri.
  const nomi = chiamati.map((r) => r.split(" ")[1]).filter((n) => n !== "-");
  for (let i = 0; i + 2 < nomi.length; i++) assert.equal(new Set(nomi.slice(i, i + 3)).size, 3, `in tre lunedì di fila è tornato lo stesso fermo: ${chiamati.join(" · ")}`);
});

test("nel giro di ogni giorno, che non scrive esiti, il fermo resta lo stesso finché non lavora; la rotazione cambia", () => {
  const dir = repo({ quaderni: { alfa: "2026-12-07", beta: "2026-08-01", gamma: "2026-08-31", delta: "2026-07-01" } });
  const turni = giorniDal("2026-12-09", 7).map((g) => turnoDelGiro({ radice: dir, oggi: g, quanti: 4 }).turno);
  assert.deepEqual([...new Set(turni.map((t) => t.find((v) => v.motivo === "motore-fermo")?.key))], ["delta"]);
  const giro = new Set(turni.map((t) => t.filter((v) => v.motivo !== "motore-fermo").map((v) => v.key).join(",")));
  assert.ok(giro.size > 1, "in una settimana il resto del turno non è mai cambiato");
});

test("un passaggio da raccogliere passa anche dalla panchina", () => {
  const sala = "- 2026-12-08 10:00 · @alfa · PASSO-A · @o2 — raccogli il pezzo";
  const dir = repo({ quaderni: { alfa: "2026-12-07" }, panchina: [{ senior: "o2", rivedere_entro: "2027-03-09" }], sala });
  const o2 = turnoDelGiro({ radice: dir, oggi: OGGI }).turno.find((v) => v.key === "o2");
  assert.equal(o2?.motivo, "passaggio-da-raccogliere", "la panchina ha bloccato un lavoro vero che aspettava proprio lui");
});

test("la panchina vale ancora il giorno della revisione, e scade il giorno dopo", () => {
  const testo = JSON.stringify({ panchina: [{ senior: "a", rivedere_entro: OGGI }] });
  assert.deepEqual([...panchinaDiOggi(testo, OGGI).attivi], ["a"]);
  assert.deepEqual(panchinaDiOggi(testo, "2026-12-10").scaduti, ["a"]);
});

test("--convoca: le due forme, la chiocciola, e i nomi sbagliati detti invece che spariti", () => {
  const senior = ["marketing", "seo", "vendite"];
  assert.deepEqual(leggiConvocati(["--convoca", "marketing,@seo"], senior), { convocati: ["marketing", "seo"], sconosciuti: [] });
  assert.deepEqual(leggiConvocati(["--convoca=marketing"], senior), { convocati: ["marketing"], sconosciuti: [] });
  assert.deepEqual(leggiConvocati(["--convoca", "marketng,vendite"], senior), { convocati: ["vendite"], sconosciuti: ["marketng"] });
});

test("--quanti vale anche nella forma --quanti=4, e un valore che non è un numero ferma il programma", async () => {
  const { spawnSync } = await import("node:child_process");
  const cli = (...a) => spawnSync(process.execPath, [join(radiceRepo(), "cervello/turno-senior.mjs"), ...a], { encoding: "utf8" });
  assert.match(cli("--quanti=4").stdout, /in turno oggi \(4 di /, "--quanti=4 è stato ignorato");
  for (const v of [["--quanti=abc"], ["--quanti=4.5"], ["--quanti", "0"], ["--quanti=-3"], ["--quanti"]]) {
    assert.equal(cli(...v).status, 2, `«${v.join(" ")}» ha dato un turno invece di fermarsi`);
  }
});
