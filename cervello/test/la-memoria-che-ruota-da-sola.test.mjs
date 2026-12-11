// AR-199 · AR-561 (seconda metà) · AR-622 · AR-747 · AR-808 — la memoria che ruota da sola.
//
// La malattia: i file che la macchina rilegge a ogni giro (STATO, SALA-OPERATIVA, RITMO) crescono e
// niente li alleggerisce. La potatura c'era come comando a parte, e nessuno la lanciava; lo spostamento
// automatico di STATO guardava la sezione sbagliata (le note nuove si scrivono IN CIMA) e diceva
// «✅ sposto 0 voci» col file a 199.497 caratteri. Il 28/7 i file erano stati potati a mano: il 11/12
// erano di nuovo il doppio del tetto.
//
// La cura che si prova qui: `peso-contesto.mjs --ruota` sposta i blocchi più vecchi in Storico/ quando
// un file passa la soglia, con un rimando che non si accumula; non perde una riga; non archivia una
// richiesta di revisione senza risposta; i tetti nascono dopo il taglio, col margine, e non salgono mai;
// e il cancello si ferma quando un file che sa ruotare esce dal campo visivo.
//
// Le prove girano su banchi finti con la forma dei file veri (titoli datati e voci della Sala, note in
// cima con i `---` fra una e l'altra come in STATO), e l'ultima gira il comando vero su una COPIA:
// la rotazione ricava i percorsi da PESO_REPO e non deve mai toccare la memoria vera.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BERSAGLIO_RUOTA,
  MARCA_RIMANDO,
  MINIMO_BLOCCHI,
  SOGLIA_RUOTA,
  rivediAperta,
  ruota,
  tettiAggiornati,
} from "../peso-contesto.mjs";
import { verdettoCampoVisivo } from "../campo-visivo-memoria.mjs";
import { revisioniTraPari, righeSala } from "../sala-regole.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const byte = (s) => Buffer.byteLength(s, "utf8");

// Il conto delle righe si fa QUI, in un altro modo da `integro()` che la rotazione usa: una prova che
// chiede la risposta alla stessa funzione che controlla sbaglia insieme a lei (scorciatoia 34).
function righePiene(...testi) {
  const m = new Map();
  for (const t of testi) for (const r of t.split("\n")) {
    if (!r.trim() || r.includes(MARCA_RIMANDO)) continue;
    m.set(r, (m.get(r) || 0) + 1);
  }
  return m;
}
function stesseRighe(prima, dopo) {
  const a = righePiene(prima);
  const b = righePiene(...dopo);
  const perse = [...a].filter(([r, n]) => (b.get(r) || 0) < n).map(([r]) => r);
  const doppie = [...b].filter(([r, n]) => (a.get(r) || 0) < n).map(([r]) => r);
  return { perse, doppie };
}

const corpo = (i) => `lavoro numero ${i}: ${"parole vere di una voce della squadra, ".repeat(6)}`;

/** La Sala come è davvero: intestazione, titoli `### data — …`, voci `- data · @chi · TIPO · …`. */
function salaFinta({ blocchi = 160, rivediAperta: aperta = true } = {}) {
  const testa = [
    "---", "tipo: canale-squadra", "---", "", "# 🛰️ SALA OPERATIVA", "",
    "## Come si scrive (1 riga)", "`AAAA-MM-GG HH:MM · @reparto · TIPO · messaggio`", "", "",
  ];
  const righe = [...testa];
  for (let i = 0; i < blocchi; i++) {
    const g = new Date(Date.UTC(2026, 6, 29) + i * 86400000).toISOString().slice(0, 10);
    righe.push(`### ${g} 10:00 — giro numero ${i}`);
    righe.push(`- ${g} 10:00 · @ad · FATTO · ${corpo(i)}`);
    if (i === 0 && aperta) righe.push(`- ${g} 10:00 · @ad · RIVEDI · @finanza — il costo marginale per negozio, mai misurato`);
    if (i === 3) righe.push(`- ${g} 10:05 · @ad · RIVEDI · @legale — rileggi il contratto`);
    if (i === 5) righe.push(`- ${g} 11:00 · @legale · FATTO · riletto il contratto, va bene`);
    righe.push(`- ${g} 10:30 · @marketing · FACCIO · ${corpo(i)}`);
    righe.push("");
  }
  return righe.join("\n");
}

/** STATO come è davvero: note nuove in cima, `---` fra alcune note, poi la tabella che non si tocca. */
function statoFinto({ note = 400 } = {}) {
  const righe = ["---", "tipo: stato", "aggiornato: 2026-12-11 00:04", "---", ""];
  for (let i = 0; i < note; i++) {
    const d = new Date(Date.UTC(2026, 11, 11, 0, 4) - i * 12 * 3600000).toISOString();
    righe.push(`> 🟢 **${d.slice(0, 10)} ${d.slice(11, 16)} — nota numero ${i}.**`, ">", `> ${corpo(i)}`, "");
    if (i % 40 === 39) righe.push("---", "");
  }
  righe.push("## I numeri chiave, come li ho misurati l'ultima volta", "", "| Numero | Oggi |", "|---|---|", "| Ordini creati | **2** |", "", "---", "");
  righe.push("## Passaggi precedenti", "", "> 🔧 **22/8 20:25 — Lotto 49, una voce vecchia.**", "");
  return righe.join("\n");
}

function trattieniSala(testo) {
  const aperte = revisioniTraPari(righeSala(testo)).elenco_senza_risposta;
  return (blocco) => rivediAperta(righeSala(blocco), aperte);
}

test("la Sala sopra soglia: escono i blocchi più vecchi, non si perde una riga, e la domanda senza risposta resta", () => {
  const sala = salaFinta();
  assert.ok(byte(sala) > SOGLIA_RUOTA, "il banco deve stare sopra la soglia, altrimenti non prova niente");
  const r = ruota(sala, "diario-in-fondo", { trattieni: trattieniSala(sala), destinazione: "Storico/SALA-OPERATIVA-2026-12.md" });
  assert.ok(r.spostati > 0, r.motivo);
  assert.ok(r.dopo <= BERSAGLIO_RUOTA, `il vivo deve tornare sotto ${BERSAGLIO_RUOTA}: è ${r.dopo}`);
  // non si pota più del necessario: il vivo è vicino al bersaglio, non svuotato fino al minimo
  assert.ok(r.dopo > BERSAGLIO_RUOTA - 3000, `potato troppo: ${r.dopo} byte su un bersaglio di ${BERSAGLIO_RUOTA}`);
  const { perse, doppie } = stesseRighe(sala, [r.vivo, r.storico]);
  assert.deepEqual(perse, [], "righe sparite");
  assert.deepEqual(doppie, [], "righe doppie");
  // l'ultimo blocco, dove le altre sessioni scrivono, resta vivo
  assert.match(r.vivo, /giro numero 159/);
  assert.doesNotMatch(r.storico, /giro numero 159/);
  // la richiesta a @finanza non ha risposta: resta nel file vivo, al suo posto
  assert.match(r.vivo, /RIVEDI · @finanza/);
  assert.doesNotMatch(r.storico, /RIVEDI · @finanza/);
  // quella a @legale ha avuto risposta: è chiusa, e va in archivio con il suo blocco
  assert.match(r.storico, /RIVEDI · @legale/);
  // la rotazione non nasconde il debito: il contatore delle revisioni vede ancora la richiesta aperta
  assert.equal(revisioniTraPari(righeSala(r.vivo)).senza_risposta, 1);
  assert.equal(r.vivo.split("\n").filter((x) => x.includes(MARCA_RIMANDO)).length, 1, "un rimando, uno solo");
});

test("due rotazioni di fila, con voci nuove in mezzo: il rimando non si accumula e niente si perde", () => {
  const sala = salaFinta();
  const r1 = ruota(sala, "diario-in-fondo", { trattieni: trattieniSala(sala) });
  const aggiunte = Array.from({ length: 160 }, (_, i) => `### 2027-01-${String((i % 28) + 1).padStart(2, "0")} 09:00 — nuovo ${i}\n- 2027-01-01 09:00 · @ad · FATTO · ${corpo(1000 + i)}\n`).join("\n");
  const secondo = `${r1.vivo}\n${aggiunte}`;
  assert.ok(byte(secondo) > SOGLIA_RUOTA, "il banco della seconda rotazione deve ripassare la soglia");
  const r2 = ruota(secondo, "diario-in-fondo", { trattieni: trattieniSala(secondo) });
  assert.ok(r2.spostati > 0, r2.motivo);
  assert.equal(r2.vivo.split("\n").filter((x) => x.includes(MARCA_RIMANDO)).length, 1, "il rimando si rigenera, non si somma");
  const { perse, doppie } = stesseRighe(`${sala}\n${aggiunte}`, [r2.vivo, r1.storico, r2.storico]);
  assert.deepEqual(perse, []);
  assert.deepEqual(doppie, []);
  assert.match(r2.vivo, /nuovo 159/);
});

test("STATO: escono le note in fondo (le più vecchie), anche oltre i `---`, e la tabella dei numeri non si tocca", () => {
  const stato = statoFinto();
  assert.ok(byte(stato) > SOGLIA_RUOTA);
  const r = ruota(stato, "note-in-cima", { destinazione: "Storico/STATO-2026-12.md" });
  assert.ok(r.spostati > 0, r.motivo);
  assert.ok(r.dopo <= BERSAGLIO_RUOTA, `STATO deve tornare sotto il bersaglio: ${r.dopo}`);
  assert.match(r.vivo, /nota numero 0\./, "la nota più nuova resta");
  assert.doesNotMatch(r.storico, /nota numero 0\./);
  assert.match(r.storico, /nota numero 399\./, "la più vecchia esce");
  assert.doesNotMatch(r.vivo, /nota numero 399\./);
  assert.match(r.vivo, /## I numeri chiave[\s\S]*\| Ordini creati \| \*\*2\*\* \|/, "la tabella resta intera");
  assert.match(r.vivo, /## Passaggi precedenti\n\n> 🔧 \*\*22\/8 20:25/);
  const { perse, doppie } = stesseRighe(stato, [r.vivo, r.storico]);
  assert.deepEqual(perse, []);
  assert.deepEqual(doppie, []);
  // il rimando sta fra l'ultima nota tenuta e la tabella
  const iRimando = r.vivo.indexOf(MARCA_RIMANDO);
  assert.ok(iRimando > 0 && iRimando < r.vivo.indexOf("## I numeri chiave"));
});

test("sotto la soglia non si tocca niente, e il minimo di blocchi resta anche quando non basta", () => {
  const piccolo = statoFinto({ note: 20 });
  assert.ok(byte(piccolo) <= SOGLIA_RUOTA);
  const r = ruota(piccolo, "note-in-cima");
  assert.equal(r.spostati, 0);
  assert.equal(r.vivo, piccolo);

  // dodici blocchi enormi: per stare sotto il bersaglio ne dovrebbero uscire undici, ma ne restano dieci
  const enorme = Array.from({ length: 12 }, (_, i) => `## Report della sera · 2026-08-${String(i + 10)} 18:00\n${"x".repeat(12000)}\n`).join("\n");
  const r2 = ruota(`# Ritmo\n\n${enorme}`, "diario-in-fondo");
  assert.equal(r2.spostati, 12 - MINIMO_BLOCCHI, r2.motivo);
});

test("i tetti nascono dopo il taglio col margine, quelli dei file che ruotano non scendono sotto la soglia, e nessuno sale", () => {
  const misure = { "a.md": 1000, "b.md": 5000, "c.md": 900, "STATO.md": 59982, "SALA.md": 59050 };
  const tetti = { "b.md": 4000, "c.md": 2000, "SALA.md": 138535, "STATO.md": 122210 };
  const t = tettiAggiornati(misure, tetti, { ruotati: ["STATO.md", "SALA.md"] });
  assert.equal(t.tetti["a.md"], 1250, "un file scoperto prende il peso di oggi più il 25%");
  assert.equal(t.tetti["b.md"], 4000, "un file già sopra il tetto non vede il suo tetto alzarsi");
  assert.equal(t.tetti["c.md"], 1125, "un tetto largo scende al peso più il margine");
  assert.equal(t.tetti["SALA.md"], Math.ceil(SOGLIA_RUOTA * 1.25), "un file che ruota respira fino alla soglia più il margine");
  assert.equal(t.tetti["STATO.md"], 122210, "e un tetto già più basso di così resta com'è");
  for (const [f, v] of Object.entries(tetti)) assert.ok(t.tetti[f] <= v, `${f}: il tetto è salito da ${v} a ${t.tetti[f]}`);
  assert.deepEqual(t.nati, ["a.md"]);
});

test("il freno del cancello: un file che sa ruotare e esce dal campo ferma tutto, anche sotto il tetto del lotto", () => {
  const ruotabile = verdettoCampoVisivo({ fuoriCampo: 500, sopra: [{ nome: "SALA-OPERATIVA.md", eccesso: 500 }], tetto: 109275 });
  assert.equal(ruotabile.esito, "violazione");
  assert.match(ruotabile.motivo, /peso-contesto\.mjs --ruota/);
  // un referto che non ha rotazione resta debito contato, come prima
  const referto = verdettoCampoVisivo({ fuoriCampo: 500, sopra: [{ nome: "RADIOGRAFIA-MACCHINA.md", eccesso: 500 }], tetto: 109275 });
  assert.equal(referto.esito, "debito");
});

test("il comando vero su una copia: scrive lo storico, alleggerisce i vivi, non tocca la memoria vera", () => {
  const vera = join(REPO, "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md");
  const impronta = () => (existsSync(vera) ? createHash("sha256").update(readFileSync(vera)).digest("hex") : "assente");
  const primaVera = impronta();
  const dir = mkdtempSync(join(tmpdir(), "mycity-ruota-"));
  try {
    const mem = join(dir, "MyCity-Vault/90-Memoria-AI");
    mkdirSync(mem, { recursive: true });
    const sala = salaFinta();
    const stato = statoFinto();
    writeFileSync(join(mem, "SALA-OPERATIVA.md"), sala);
    writeFileSync(join(mem, "STATO.md"), stato);
    const env = { ...process.env, PESO_REPO: dir, PESO_MESE: "2026-12" };
    const secco = spawnSync("node", [join(REPO, "cervello/peso-contesto.mjs"), "--ruota", "--dry-run"], { cwd: REPO, encoding: "utf8", env });
    assert.equal(secco.status, 0, `${secco.stdout}${secco.stderr}`);
    assert.equal(readFileSync(join(mem, "SALA-OPERATIVA.md"), "utf8"), sala, "a secco non scrive");
    assert.equal(existsSync(join(mem, "Storico")), false);

    const vero = spawnSync("node", [join(REPO, "cervello/peso-contesto.mjs"), "--ruota"], { cwd: REPO, encoding: "utf8", env });
    assert.equal(vero.status, 0, `${vero.stdout}${vero.stderr}`);
    const salaDopo = readFileSync(join(mem, "SALA-OPERATIVA.md"), "utf8");
    const storicoSala = readFileSync(join(mem, "Storico/SALA-OPERATIVA-2026-12.md"), "utf8");
    assert.ok(byte(salaDopo) <= BERSAGLIO_RUOTA);
    assert.match(salaDopo, /RIVEDI · @finanza/, "il comando vero tiene viva la domanda senza risposta");
    assert.match(storicoSala, /Niente è stato cancellato/);
    const { perse, doppie } = stesseRighe(sala, [salaDopo, storicoSala.split("\n").slice(9).join("\n")]);
    assert.deepEqual(perse, []);
    assert.deepEqual(doppie, []);
    assert.ok(byte(readFileSync(join(mem, "STATO.md"), "utf8")) <= BERSAGLIO_RUOTA);
    // RITMO non c'è nella copia: è un ⚪ detto, non un errore
    assert.match(vero.stdout, /RITMO\.md: non c'è/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.equal(impronta(), primaVera, "la memoria vera non doveva cambiare");
});

test("il referto accorciato: quello che è uscito dal file vivo sta, riga per riga, nella copia che il rimando nomina", () => {
  const vivo = readFileSync(join(REPO, "MyCity-Vault/90-Memoria-AI/RADIOGRAFIA-MACCHINA.md"), "utf8");
  const m = vivo.match(/`(consegne\/audit\/[^`]+\.md)`/);
  assert.ok(m, "il file vivo deve dire dove sta il referto intero");
  const copia = readFileSync(join(REPO, m[1]), "utf8");
  // ogni riga del file vivo che non fa parte del rimando sta anche nella copia: il vivo è un pezzo del referto
  const iRimando = vivo.indexOf("## 📦 Il resto del referto");
  assert.ok(iRimando > 0);
  for (const r of vivo.slice(0, iRimando).split("\n")) if (r.trim()) assert.ok(copia.includes(r), `riga che la copia non ha: ${r.slice(0, 80)}`);
  // e la copia porta anche il resto: i bloccanti, i gravi e i minori
  for (const sezione of ["## 🔴 I bloccanti", "## 🟠 I gravi", "## 🟡 I minori"]) assert.ok(copia.includes(sezione), `la copia non ha ${sezione}`);
});

test("un file nuovo entra nel contesto senza tetto: --scoperti lo dice ed esce 1, col tetto esce 0", () => {
  // È la forma di AR-747 messa in scena da capo, su un banco: il giro comincia a citare un file nuovo,
  // nessuno gli dà un massimo. Il metro deve poterlo dire a un cancello senza tirarsi dietro la coda.
  const dir = mkdtempSync(join(tmpdir(), "mycity-scoperti-"));
  try {
    mkdirSync(join(dir, "cervello"), { recursive: true });
    mkdirSync(join(dir, "MyCity-Vault/90-Memoria-AI"), { recursive: true });
    writeFileSync(join(dir, "cervello/giro.md"), "Rileggi `MyCity-Vault/90-Memoria-AI/NUOVO.md` a ogni giro.\n");
    writeFileSync(join(dir, "MyCity-Vault/90-Memoria-AI/NUOVO.md"), "x".repeat(300));
    const tetti = join(dir, "tetti.json");
    writeFileSync(tetti, JSON.stringify({ tetti: {} }));
    const env = { ...process.env, PESO_REPO: dir, PESO_TETTI: tetti };
    const senza = spawnSync("node", [join(REPO, "cervello/peso-contesto.mjs"), "--scoperti"], { cwd: REPO, encoding: "utf8", env });
    assert.equal(senza.status, 1, `${senza.stdout}${senza.stderr}`);
    assert.match(senza.stdout, /NUOVO\.md/);
    writeFileSync(tetti, JSON.stringify({ tetti: { "MyCity-Vault/90-Memoria-AI/NUOVO.md": 375 } }));
    const con = spawnSync("node", [join(REPO, "cervello/peso-contesto.mjs"), "--scoperti"], { cwd: REPO, encoding: "utf8", env });
    assert.equal(con.status, 0, `${con.stdout}${con.stderr}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
