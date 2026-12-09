#!/usr/bin/env node
// 🧪 Le prove della pagella della squadra (cervello/pagella-squadra.mjs).
//
// La pagella è lo strumento del capo del personale: se conta male, il capo mette al lavoro le
// persone sbagliate. Qui si prova che ogni misura segue i FILE: un repo finto con quaderni,
// archivio, sentinelle, Sala, voti rifatti e gusto costruiti apposta, e i numeri attesi a mano.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ORGANIGRAMMA } from "../deferral-agenti.mjs";
import { PANCHINA } from "../turno-senior.mjs";
import { impattoDichiarato, pagellaSquadra, rigaDiNascita, scartiVoti, senioriConSentinella, VOTI_INDIPENDENTI, SENTINELLE, SALA, GUSTO } from "../pagella-squadra.mjs";
import { radiceRepo } from "../prompt-senior.mjs";

const OGGI = "2026-12-09";
const riga = (data, contesto, voto, atteso = "") => `- ${data} 10:00 · ${contesto} · ${voto}${atteso ? ` · atteso ${atteso} → reale x` : ""}`;
const quaderno = (...righe) => `---\ntipo: quaderno-memoria\n---\n## Esiti\n${righe.join("\n")}\n`;

function repo() {
  const dir = mkdtempSync(join(tmpdir(), "pagella-"));
  for (const d of [".claude/agents", "MyCity-Vault/07-Agenti", "MyCity-Vault/90-Memoria-AI", "memoria-squadra/archivio", "cervello"]) mkdirSync(join(dir, d), { recursive: true });
  for (const a of ["vendite", "marketing", "seo", "notaio", "tech"]) writeFileSync(join(dir, `.claude/agents/${a}.md`), `---\nname: ${a}\n---\n`);
  writeFileSync(join(dir, "CLAUDE.md"), "# finto");
  writeFileSync(join(dir, ORGANIGRAMMA), "**💰 Motori di soldi & crescita**:\n- **vendite** — v.\n- **marketing** — m.\n\n**🛡️ Fondamenta:**\n");
  const V4 = "V4 C4 A4 K4 I4 M4 E4 (media 4)";
  const V5 = "V5 C5 A5 K5 I5 M5 E5 (media 5)";
  // vendite: due esiti nel mese, uno con numero e uno senza.
  writeFileSync(join(dir, "memoria-squadra/vendite.md"), quaderno(riga("2026-12-05", "pitch", V4, "3 negozi"), riga("2026-11-20", "lista", V4, "la lista regge")));
  // marketing: fermo da agosto, con la storia in archivio.
  writeFileSync(join(dir, "memoria-squadra/marketing.md"), quaderno("> 📦 Storia archiviata: 1 esiti"));
  writeFileSync(join(dir, "memoria-squadra/archivio/marketing-fino-al-2026-08-01.md"), `---\ntipo: archivio-quaderno\n---\n${riga("2026-08-01", "piano", V5, "100 iscritti")}\n`);
  // tech: un quaderno grande, tutto nel mese.
  writeFileSync(join(dir, "memoria-squadra/tech.md"), quaderno(...Array.from({ length: 300 }, (_, i) => riga("2026-12-01", `fix ${i} ${"x".repeat(60)}`, V5, "0 errori"))));
  // l'AD: tre esiti nel mese.
  writeFileSync(join(dir, "memoria-squadra/ad.md"), quaderno(riga("2026-12-08", "a", V4), riga("2026-12-07", "b", V4), riga("2026-12-06", "c", V4)));
  writeFileSync(join(dir, PANCHINA), JSON.stringify({ panchina: [{ senior: "notaio", rivedere_entro: "2027-03-01" }] }));
  writeFileSync(join(dir, SENTINELLE), "| Segnale | Soglia | Reparto | Azione | Colore |\n|---|---|---|---|---|\n| calo | 30% | vendite/AD | x | 🟢 |\n| fermo | 30g | capo-del-personale, seo | y | 🟡 |\n");
  writeFileSync(join(dir, SALA), "- 2026-11-16 01:41 · @operations · PASSO-A · Nicola\n- 2026-11-10 · @seo · FATTO · x\n");
  writeFileSync(join(dir, VOTI_INDIPENDENTI), JSON.stringify({ voti: [{ senior: "vendite", voto_senior: V5, voto_capo: V4 }] }));
  writeFileSync(join(dir, GUSTO), "2026-12-02 21:42 · [video] · COSA: a\n\n2026-12-03 10:00 · [vendite] · COSA: b\n2026-12-04 10:00 · [vendite] · COSA: c\n");
  return dir;
}

test("ogni misura della squadra segue i file", () => {
  const p = pagellaSquadra({ radice: repo(), oggi: OGGI });
  const q = p.squadra;
  assert.equal(q.senior, 5);
  assert.equal(q.inPanchina, 1);
  assert.equal(q.conEsito30, 2, "hanno lavorato nel mese vendite e tech");
  assert.equal(q.maiUnEsito, 1, "seo non ha mai un esito; notaio è in panchina e non conta");
  assert.deepEqual(q.motoriFermi, [{ key: "marketing", giorni: 130 }], "marketing è fermo dal 1/8, letto dall'archivio");
  assert.deepEqual(q.quotaAD, { esitiAd30: 3, esitiSenior30: 302, percento: 1 });
  assert.equal(q.conSentinella, 2, "vendite e seo hanno una sentinella; capo-del-personale non è nel repo finto");
  assert.deepEqual(q.sala, { ultima: "2026-11-16", giorni: 23 });
  assert.deepEqual(q.gusto, { video: 1, vendite: 2 });
  assert.deepEqual(q.quaderniGrandi.map((x) => x.key), ["tech"]);
  assert.equal(q.voti.rivisti, 1);
  assert.equal(q.voti.scartoMedio, 1);
});

test("la scheda di un senior porta i suoi problemi con le parole giuste", () => {
  const p = pagellaSquadra({ radice: repo(), oggi: OGGI });
  const s = Object.fromEntries(p.schede.map((x) => [x.key, x]));
  assert.ok(s.marketing.problemi.includes("motore di soldi fermo"));
  assert.equal(s.marketing.esiti, 1, "l'esito in archivio deve contare: la potatura non cancella la storia");
  assert.deepEqual(s.notaio.problemi, ["in panchina"]);
  assert.ok(s.seo.problemi.includes("mai un esito"));
  assert.ok(s.vendite.problemi.includes("si è dato 1 punti più del capo"));
  assert.ok(s.tech.problemi.some((x) => /quaderno di \d+ KB/.test(x)));
});

test("l'impatto è dichiarato solo se c'è un numero che non sia una data", () => {
  assert.equal(impattoDichiarato("circa 107 voci"), true);
  assert.equal(impattoDichiarato("pulsante sotto i 10 secondi"), true);
  assert.equal(impattoDichiarato("la nota del lunedì regge"), false);
  assert.equal(impattoDichiarato("pronto entro il 7/12 alle 10:00"), false);
  assert.equal(impattoDichiarato("pronto il 2026-12-14"), false);
  assert.equal(impattoDichiarato(""), false);
});

test("le sentinelle contano per ogni reparto della cella, e i voti rotti non contano", () => {
  const t = "| a | b | finanza/AD | x | 🔴 |\n| a | b | @vendite, `crm-lifecycle` | x | 🟡 |";
  assert.deepEqual([...senioriConSentinella(t, ["finanza", "vendite", "crm-lifecycle", "seo"])].sort(), ["crm-lifecycle", "finanza", "vendite"]);
  const s = scartiVoti(JSON.stringify({ voti: [{ senior: "a", voto_senior: "bello", voto_capo: "V3 C3 A3 K3 I3 M3 E3" }] }));
  assert.equal(s.rivisti, 0, "un voto in prosa non si confronta");
  assert.equal(scartiVoti("rotto").rivisti, 0);
});

test("sul repo vero la pagella gira, e il numero del capo è nella scala giusta", () => {
  const p = pagellaSquadra({ radice: radiceRepo(), oggi: OGGI });
  assert.equal(p.schede.length, p.squadra.senior);
  assert.ok(p.squadra.conEsito30 > 0 && p.squadra.conEsito30 <= p.squadra.senior);
  assert.ok(p.squadra.sala, "la Sala Operativa non si legge");
});

test("la riga di nascita non conta come lavoro (il conto vero del 9/12: 34, non 45)", () => {
  const dir = repo();
  writeFileSync(join(dir, ".claude/agents/negoziatore.md"), "---\nname: negoziatore\n---\n");
  writeFileSync(join(dir, "memoria-squadra/negoziatore.md"), quaderno(riga("2026-12-03", "Nascita del senior nella squadra conquista negozi", "V4 C4 A4 K3 I3 M4 E4 (media 3.71)")));
  const p = pagellaSquadra({ radice: dir, oggi: OGGI });
  assert.equal(p.squadra.conEsito30, 3, "con la nascita contano vendite, tech e negoziatore");
  assert.equal(p.squadra.conLavoro30, 2, "senza la nascita restano vendite e tech");
  assert.ok(p.schede.find((s) => s.key === "negoziatore").problemi.includes("solo la riga di nascita"));
});

test("le forme della nascita che stanno davvero nei quaderni", () => {
  assert.equal(rigaDiNascita("Nascita del senior dei siti dei clienti"), true);
  assert.equal(rigaDiNascita("Nasce il senior capo-del-personale"), true);
  assert.equal(rigaDiNascita("Correzione della riga di nascita del 4/12"), true);
  assert.equal(rigaDiNascita("Imbuto dei preventivi degli agenti"), false);
  assert.equal(rigaDiNascita("Rinascita del quartiere, post per il negozio"), false);
});

// ── Collaudo del 9/12 ──

test("la pagella vede gli esiti senza trattino e l'«atteso:» coi due punti", async () => {
  const { esitiDi } = await import("../pagella-squadra.mjs");
  const e = esitiDi("## Esiti\n2026-12-07 10:00 · reel corretto · V4 C4 A4 K4 I4 M4 E4 (media 4) · atteso: 3 reel passati → reale 3\n- 2026-12-05 09:00 · altro · atteso 2 negozi → reale 1\n");
  assert.equal(e.length, 2, "l'esito senza trattino non è stato letto");
  assert.equal(e[0].atteso, "3 reel passati");
  assert.equal(e[0].impatto, true);
  const r = esitiDi("## Esiti\n- 2026-12-07 10:00 · lavoro · atteso: pronto per lunedì · reale: 3 negozi\n");
  assert.equal(r[0].atteso, "pronto per lunedì", "l'«atteso» si è preso anche il pezzo «· reale»");
  assert.equal(r[0].impatto, false, "il numero del «reale» è stato contato come impatto dichiarato");
});

test("l'impatto è un numero che misura: un rapporto sì, una data o un codice no", async () => {
  const { impattoDichiarato: f } = await import("../scorecard-rubrica.mjs");
  for (const s of ["4/4 difetti chiusi", "5/5 pilastri", "4/12 vicini", "4/4 finding", "6/8 riparati", "10/12 completati", "5/5 ok", "zero errori", "3 negozi in più", "+12% scontrino"]) assert.equal(f(s), true, `«${s}» doveva contare`);
  for (const s of ["PR #1234 unita", "entro il 9 dicembre", "2026-12-09T10:00 pronto", "chiudo AR-1435", "entro il 4/12 il pacchetto", "card 42 fatta", "9/12 consegnato", "17/7 (ultima prova)", "6/7 già fatto", "3/7 15:38 pronto", "v2.3 rilasciata", "node 22 aggiornato"]) assert.equal(f(s), false, `«${s}» non doveva contare`);
});

test("chi registra un esito senza numero riceve l'avviso, chi lo mette no", async () => {
  const { avvisoImpatto } = await import("../scorecard-rubrica.mjs");
  assert.match(avvisoImpatto("fatto bene").join("\n"), /Impatto non dichiarato/);
  assert.deepEqual(avvisoImpatto("4/4 difetti chiusi"), []);
});
