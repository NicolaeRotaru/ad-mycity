// 🐣 LA RIGA DI NASCITA NON È UN LAVORO — la prova che il conto dei senior non si gonfia.
//
// Il difetto (misurato su main il 9/12/2026 verso le 18:30): `utilizzo-senior.mjs` diceva «con almeno
// un ESITO: 141 (69% del roster)». Togliendo le righe di nascita, i senior con un esito di lavoro vero
// erano 64 su 201 secondo il conto di Nicola (solo il testo «Nascita del senior»); 63 con la regola
// della pagella, che vale anche qui. Ogni senior nuovo nasce con una riga nel quaderno, «Nascita del
// senior …» col tag `#assunzione-AAAA-MM-GG`, e `chiusura-loop.mjs` la contava come un esito qualunque.
// Così un senior appena nato risultava «con esito» e «non fermo».
//
// Le prove girano sulla sonda VERA, copiata in una cartella finta: la radice se la calcola da dove sta
// il suo file, quindi la copia legge i quaderni finti e non quelli veri. La memoria non si scrive
// (MYCITY_MEMORIA_SOLA_LETTURA).
//
// Esegui: node --test cervello/test/riga-di-nascita.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CERVELLO = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Data e ora di adesso a Piacenza, nel formato dei quaderni: «2026-12-09 18:30». */
function adessoPiacenza() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

const quaderno = (nome, ...righe) =>
  `---\ntipo: quaderno-memoria\nreparto: ${nome}\n---\n\n# Quaderno di ${nome}\n\n## Esiti\n${righe.map((r) => `${r}\n`).join("")}`;

// La riga di nascita com'è davvero nei quaderni (abbonamenti-incassi, 9/12/2026 03:14).
const nascita = (quando) =>
  `- ${quando} · Nascita del senior per gli abbonamenti mensili dei servizi alle attività (Nicola, 9/12: «Fai arrivare i senior a 200», poi «parti») · V4 C5 A4 K5 I4 M4 E4 (media 4.29) · atteso mansionario e kit pronti → reale nato: mansionario, kit e quaderno; nessun lavoro vero ancora · #assunzione-2026-12-09`;
const lavoro = (quando) =>
  `- ${quando} · sollecito gentile al Caffè per il canone di dicembre · V4 C4 A4 K4 I4 M4 E4 (media 4.00) · atteso 1 pagamento → reale 1 pagamento · #incassi`;
// La riga dell'AD che ASSUME: porta lo stesso tag, ma è lavoro vero del direttore, non la sua nascita.
const assunzioneDellAd = (quando) =>
  `- ${quando} · senior da 135 a 200: 65 mansionari in 9 squadre, collaudo indipendente · V4 C5 A4 K4 I4 M5 E4 (media 4.29) · atteso i mansionari nuovi che passano lo stampo → reale tutti passano · #assunzione-2026-12-09 #squadra`;

/** Una casa finta: il cervello vero copiato, il roster e i quaderni dati. Ritorna la radice. */
function casaFinta({ roster, quaderni }) {
  const dir = mkdtempSync(join(tmpdir(), "nascita-"));
  cpSync(CERVELLO, join(dir, "cervello"), { recursive: true });
  mkdirSync(join(dir, ".claude/agents"), { recursive: true });
  for (const n of roster) writeFileSync(join(dir, ".claude/agents", `${n}.md`), `---\nname: ${n}\n---\n`);
  mkdirSync(join(dir, "memoria-squadra"), { recursive: true });
  for (const [n, t] of Object.entries(quaderni)) writeFileSync(join(dir, "memoria-squadra", `${n}.md`), t);
  return dir;
}

const ambiente = { ...process.env, MYCITY_MEMORIA_SOLA_LETTURA: "1", SUPABASE_URL: "", SUPABASE_SERVICE_KEY: "" };

function sonda(dir) {
  const r = spawnSync(process.execPath, [join(dir, "cervello", "chiusura-loop.mjs"), "--sonda", "--json"], { encoding: "utf8", env: ambiente });
  assert.equal(r.status, 0, `la sonda deve girare: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

test("un quaderno con la sola riga #assunzione conta zero esiti di lavoro, ed è fermo", () => {
  const oggi = adessoPiacenza();
  const dir = casaFinta({ roster: ["nato-oggi"], quaderni: { "nato-oggi": quaderno("nato-oggi", nascita(oggi)) } });
  try {
    const q = sonda(dir).quaderni.find((x) => x.reparto === "nato-oggi");
    assert.equal(q.righe_esito, 0, "la riga di nascita non è un esito di lavoro");
    assert.equal(q.nascita, true, "ma la nascita resta scritta, in un campo suo");
    assert.equal(q.ultimo_esito, null, "l'ultimo esito di lavoro non c'è: la data della nascita non lo sostituisce");
    assert.equal(q.fermo, true, "nato oggi e mai al lavoro: è fermo, non vivo");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("chi ha lavorato davvero conta solo il lavoro, e la freschezza viene dal lavoro", () => {
  const dir = casaFinta({
    roster: ["incassi"],
    // Il lavoro è vecchio di mesi, la riga di nascita (scritta tardi, a mano) è di oggi.
    quaderni: { incassi: quaderno("incassi", nascita(adessoPiacenza()), lavoro("2026-01-10 09:00")) },
  });
  try {
    const q = sonda(dir).quaderni.find((x) => x.reparto === "incassi");
    assert.equal(q.righe_esito, 1);
    assert.equal(q.nascita, true);
    assert.equal(q.ultimo_esito, "2026-01-10 09:00", "l'ultimo esito è quello di lavoro");
    assert.equal(q.fermo, true, "una nascita fresca non rende fresco un quaderno fermo da mesi");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("il tag #assunzione nel quaderno dell'AD resta lavoro: lì è chi assume, non chi nasce", () => {
  const oggi = adessoPiacenza();
  const dir = casaFinta({ roster: ["tech"], quaderni: { tech: quaderno("tech"), ad: quaderno("ad", assunzioneDellAd(oggi)) } });
  try {
    const s = sonda(dir);
    const ad = s.quaderni.find((x) => x.reparto === "ad");
    assert.equal(ad.righe_esito, 1, "assumere i senior nuovi è lavoro del direttore");
    assert.equal(ad.nascita, false);
    assert.equal(ad.fermo, false);
    assert.equal(s.quaderni.find((x) => x.reparto === "tech").vuoto, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("il riepilogo della sonda dice quanti hanno la sola riga di nascita", () => {
  const oggi = adessoPiacenza();
  const dir = casaFinta({
    roster: ["nato-a", "nato-b", "incassi", "muto"],
    quaderni: {
      "nato-a": quaderno("nato-a", nascita(oggi)),
      "nato-b": quaderno("nato-b", nascita(oggi)),
      incassi: quaderno("incassi", nascita("2026-12-01 10:00"), lavoro(oggi)),
      muto: quaderno("muto"),
    },
  });
  try {
    const s = sonda(dir);
    assert.equal(s.vuoti, 3, "vuoto vuol dire nessun esito di lavoro: i due nati e il muto");
    assert.equal(s.solo_nascita, 2, "di quei tre, due hanno la sola riga di nascita");
    assert.equal(s.vivi, 1, "vivo resta solo chi ha lavorato");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("utilizzo-senior conta i senior, non il direttore, e non conta le nascite", () => {
  const oggi = adessoPiacenza();
  const dir = casaFinta({
    roster: ["nato-a", "incassi", "muto"],
    quaderni: {
      "nato-a": quaderno("nato-a", nascita(oggi)),
      incassi: quaderno("incassi", lavoro(oggi)),
      muto: quaderno("muto"),
      ad: quaderno("ad", assunzioneDellAd(oggi)),
    },
  });
  try {
    const st = sonda(dir);
    // La sonda è in sola lettura: il file che utilizzo-senior legge lo scrive la prova, dalla sonda stessa.
    mkdirSync(join(dir, "MyCity-Vault/90-Memoria-AI/auto-coscienza"), { recursive: true });
    writeFileSync(join(dir, "MyCity-Vault/90-Memoria-AI/auto-coscienza/chiusura-loop.json"), JSON.stringify(st));
    const r = spawnSync(process.execPath, [join(dir, "cervello", "utilizzo-senior.mjs"), "--json"], { encoding: "utf8", env: ambiente });
    const u = JSON.parse(r.stdout);
    assert.equal(u.totale_agenti, 3, "i senior sono le schede in .claude/agents: l'AD non è uno di loro");
    assert.equal(u.con_almeno_un_esito, 1, "solo incassi ha lavorato");
    assert.equal(u.mai_un_esito, 2);
    assert.equal(u.solo_nascita, 1, "nato-a è nato e non ha mai lavorato");
    assert.ok(!u.top_consumatori.some((t) => t.reparto === "ad"), "il direttore non è fra i senior");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("la controprova: una nascita scritta con parole nuove non sparisce nel lavoro, la sonda la elenca", () => {
  const oggi = adessoPiacenza();
  // Nessuna delle parole che la regola conosce: la riga resta lavoro, ma porta il tag dell'assunzione.
  const nuova = `- ${oggi} · Assunto il senior per gli abbonamenti (Nicola, 9/12) · V4 C4 A4 K4 I4 M4 E4 (media 4.00) · atteso kit pronto → reale kit pronto · #assunzione-2026-12-09`;
  const dir = casaFinta({
    roster: ["scritto-male", "nato-a"],
    quaderni: { "scritto-male": quaderno("scritto-male", nuova), "nato-a": quaderno("nato-a", nascita(oggi)), ad: quaderno("ad", assunzioneDellAd(oggi)) },
  });
  try {
    const s = sonda(dir);
    assert.deepEqual(s.nascite_da_controllare, ["scritto-male"], "il senior con la riga dubbia sì; l'AD che assume e il nato riconosciuto no");
    assert.equal(s.quaderni.find((x) => x.reparto === "scritto-male").tag_assunzione_su_lavoro, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("una riga di lavoro che PARLA della riga di nascita resta lavoro (collaudo del 9/12)", () => {
  // Il collaudo ha bocciato la prima versione: «riga di nascita» in un punto qualsiasi del contesto bastava
  // a farla contare come nascita. Questa è la riga con cui l'AD chiude proprio questo lavoro.
  const oggi = adessoPiacenza();
  const chiusura = `- ${oggi} · Il conto dei senior al lavoro non conta più la riga di nascita: 63 su 201, non 141 · V4 C4 A4 K4 I4 M4 E4 (media 4.00) · atteso il conto senza le nascite → reale il conto senza le nascite · #squadra`;
  // E la correzione di una riga di nascita, com'è nel quaderno di regista-virale, resta parte della nascita.
  const correzione = `- 2026-12-05 22:07 · Correzione della riga di nascita del 4/12: la risoluzione era quella della copia leggera · V4 C4 A4 K4 I3 M4 E4 (media 3.86) · atteso 720x1280 → reale 1080x1920 · #video`;
  // Il secondo collaudo: le stesse parole della correzione, ma a metà frase, sono lavoro (uccide il mutante senza «^»).
  const lavoroSullaCorrezione = `- 2026-12-08 10:00 · Pagella: correzione della riga di nascita nel conto del mese · V4 C4 A4 K4 I4 M4 E4 (media 4.00) · atteso il conto giusto → reale il conto giusto · #squadra`;
  const dir = casaFinta({
    roster: ["tech", "regista"],
    quaderni: { tech: quaderno("tech", chiusura, lavoroSullaCorrezione), regista: quaderno("regista", correzione, nascita("2026-12-04 12:17")) },
  });
  try {
    const s = sonda(dir);
    const tech = s.quaderni.find((x) => x.reparto === "tech");
    assert.equal(tech.righe_esito, 2, "chi scrive «riga di nascita» a metà frase sta raccontando un lavoro");
    assert.equal(tech.righe_nascita, 0);
    assert.equal(tech.nascita, false);
    assert.equal(tech.fermo, false, "l'esito di oggi rende vivo il quaderno, e il gate non lo chiama inadempiente");
    const regista = s.quaderni.find((x) => x.reparto === "regista");
    assert.equal(regista.righe_esito, 0, "la correzione della propria riga di nascita non è un lavoro nuovo");
    assert.equal(regista.righe_nascita, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("una regola sola: la sonda e la pagella riconoscono la nascita con la stessa funzione", async () => {
  const pagella = await import("../pagella-squadra.mjs");
  const regola = await import("../esiti-quaderno.mjs");
  assert.equal(pagella.rigaDiNascita, regola.rigaDiNascita, "due regole diverse darebbero due numeri diversi in due schermi");
});
