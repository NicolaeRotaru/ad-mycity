// AR-411 — la firma di Nicola resta attaccata alla card giusta anche quando la macchina ne ritocca
// il titolo, e non si attacca mai a una card diversa.
//
// Il difetto: l'identità di una card era l'impronta del suo titolo, timbro dell'ora compreso. La
// macchina ritocca i titoli («aggiornata 2026-12-09 03:58», una parola corretta): la card diventava
// un'altra, tornava «da decidere», e la firma restava appesa al vecchio id. La formula viveva in due
// copie a mano (Pannello ed esecutore). Queste prove eseguono i DUE lettori veri — il Pannello
// (`parseAzioniAttesa`) e l'esecutore (`blocchiCoda`/`trovaAzione`) — su code finte e sulla coda vera.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lettoreDellaCabina } from "../coda-cabina.mjs";
import { blocchiCoda, trovaAzione, verificaIdentita } from "../consenso-azione.mjs";
import { NUMERO_PONTE, hashTitolo, identitaCondivise, parseHeading } from "../../pannello/src/lib/identita-card.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");
const CODA_VERA = join(REPO, "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md");

async function pannello() {
  const l = await lettoreDellaCabina();
  assert.ok(!l.cieco, `lettore della Cabina cieco: ${l.cieco}`);
  return l.parse;
}

const NUOVA = (coda) => `# Coda

### 🔴 #${NUOVO} — Paga il fornaio per la prima consegna · ⏳ accodata 2026-12-12 09:10 · @operations
- Canale: email · IN ATTESA DI FIRMA
${coda}
### 🟡 #312 — Chiedi al Comune il bando · ⏳ accodata 2026-12-04 14:53 · @relazioni-istituzionali
- IN ATTESA DI FIRMA
`;
const NUOVO = NUMERO_PONTE + 1;

test("una card nuova resta la stessa quando la macchina ne ritocca il titolo (Pannello ed esecutore)", async () => {
  const parse = await pannello();
  const prima = NUOVA("");
  const dopo = prima.replace(
    "Paga il fornaio per la prima consegna · ⏳ accodata 2026-12-12 09:10",
    "Paga il fornaio per la sua prima consegna · ⏳ accodata 2026-12-12 09:10 · aggiornata 2026-12-13 07:42",
  );
  const idPannelloPrima = parse(prima).find((a) => a.cartellino === String(NUOVO))?.numero;
  const idPannelloDopo = parse(dopo).find((a) => a.cartellino === String(NUOVO))?.numero;
  assert.ok(idPannelloPrima, "il Pannello deve leggere la card nuova");
  assert.equal(idPannelloDopo, idPannelloPrima, "ritoccato il titolo, per il Pannello è la stessa card: la decisione resta sua");
  const idEsecutoreDopo = blocchiCoda(dopo).find((b) => b.cartellino === String(NUOVO))?.id;
  assert.equal(idEsecutoreDopo, idPannelloPrima, "l'esecutore cerca la firma sotto lo stesso id che il Pannello ha usato per registrarla");
  assert.equal(trovaAzione(dopo, idPannelloPrima)?.cartellino, String(NUOVO), "l'id firmato ieri apre la card ritoccata oggi");
});

test("le card nate prima del ponte tengono l'id di prima: nessuna decisione già presa si stacca", async () => {
  const parse = await pannello();
  const md = NUOVA("");
  const vecchia = parse(md).find((a) => a.cartellino === "312");
  const h = parseHeading("### 🟡 #312 — Chiedi al Comune il bando · ⏳ accodata 2026-12-04 14:53 · @relazioni-istituzionali");
  assert.equal(vecchia?.numero, hashTitolo(h.data, h.reparto, h.titolo), "per una card ≤ ponte l'id è l'impronta di sempre");
});

test("sulla coda vera i due lettori danno lo stesso id a ogni card, e le vecchie non cambiano id", async () => {
  const parse = await pannello();
  const md = readFileSync(CODA_VERA, "utf8");
  const esecutore = new Map(blocchiCoda(md).map((b) => [b.cartellino || b.heading, b]));
  const carte = parse(md).filter((a) => a.cartellino);
  assert.ok(carte.length > 20, `troppo poche card lette dalla coda vera (${carte.length}): la prova non prova`);
  for (const a of carte) {
    const b = esecutore.get(a.cartellino);
    assert.ok(b, `l'esecutore non trova la card #${a.cartellino}`);
    assert.equal(b.id, a.numero, `card #${a.cartellino}: Pannello ed esecutore non danno lo stesso id`);
    if (Number(a.cartellino) <= NUMERO_PONTE) {
      const h = parseHeading(b.heading);
      assert.equal(a.numero, hashTitolo(h.data, h.reparto, h.titolo), `card #${a.cartellino}: l'id di una card già esistente è cambiato`);
    }
  }
  assert.deepEqual(
    identitaCondivise(blocchiCoda(md).map((b) => ({ id: b.id, cartellino: b.cartellino, titolo: parseHeading(b.heading).titolo }))),
    [],
    "sulla coda vera due card diverse non devono mai avere lo stesso id",
  );
});

test("il verso pericoloso: due card diverse con lo stesso numero non prendono mai la stessa identità", async () => {
  const parse = await pannello();
  const md = `### 🔴 #${NUOVO} — Paga il fornaio · ⏳ accodata 2026-12-12 09:10 · @operations
- IN ATTESA DI FIRMA

### 🔴 #${NUOVO} — Rimborsa il cliente di via Roma · ⏳ accodata 2026-12-12 11:00 · @customer-care
- IN ATTESA DI FIRMA
`;
  const ids = parse(md).map((a) => a.numero);
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1], "due card diverse col numero ripetuto devono avere id diversi");
  assert.ok(!ids.includes(`C${NUOVO}`), "nessuna delle due può prendersi l'id del numero: non sappiamo di quale sia");
  assert.equal(trovaAzione(md, String(NUOVO)), null, "«ok <numero>» su un numero ripetuto non apre niente: ambiguo = non trovato");
  const esecutore = blocchiCoda(md).map((b) => b.id);
  assert.deepEqual(esecutore, ids, "l'esecutore arriva agli stessi due id del Pannello");
});

test("un numero ripetuto fra una riga-tabella e un'intestazione è ambiguo anche lui", () => {
  const md = `| ${NUOVO} | 2026-12-12 10:00 | @ads | Spendi 100 euro | 🔴 | testo | ads | in attesa |

### 🔴 #${NUOVO} — Paga il fornaio · ⏳ accodata 2026-12-12 09:10 · @operations
- IN ATTESA DI FIRMA
`;
  const ids = blocchiCoda(md).map((b) => b.id);
  assert.equal(new Set(ids).size, 2, "riga-tabella e intestazione con lo stesso numero devono restare due card distinte");
  assert.equal(trovaAzione(md, String(NUOVO)), null);
});

test("una card dentro un commento HTML è un esempio: l'esecutore non la trova, come il Pannello", async () => {
  const parse = await pannello();
  const md = `<!--\n### 🔴 #${NUOVO + 5} — Esempio di card · ⏳ accodata 2026-01-01 00:00 · @ad\n- IN ATTESA DI FIRMA\n-->\n`;
  assert.equal(parse(md).length, 0);
  assert.equal(trovaAzione(md, String(NUOVO + 5)), null, "un esempio commentato non è una casella che un invio può agganciare");
});

test("il guardiano diventa rosso quando una card aperta cambia identità, e tace quando il cambio è accettato", () => {
  const md = NUOVA("");
  const foto = { carte: Object.fromEntries(blocchiCoda(md).filter((b) => b.cartellino).map((b) => [b.cartellino, b.id])) };
  assert.deepEqual(verificaIdentita(md, foto).cambiate, [], "niente cambiato, niente rosso");
  const ritoccata = md.replace("Chiedi al Comune il bando", "Chiedi al Comune il bando dei negozi");
  const v = verificaIdentita(ritoccata, foto);
  assert.equal(v.cambiate.length, 1, "la card vecchia ritoccata ha cambiato id: il guardiano lo deve dire");
  assert.equal(v.cambiate[0].cartellino, "312");
  const accettata = { ...foto, accettate: { 312: { id: v.cambiate[0].a } } };
  assert.deepEqual(verificaIdentita(ritoccata, accettata).cambiate, [], "un cambio accettato con un motivo non torna rosso");
  assert.deepEqual(verificaIdentita(md.replace("Paga il fornaio", "Paga subito il fornaio"), foto).cambiate, [], "la card nuova ritoccata non cambia id");
});

test("il comando del guardiano: prima foto, rosso sul ritocco senza riscrivere la foto, verde quando torna com'era", () => {
  const dir = mkdtempSync(join(tmpdir(), "identita-"));
  const coda = join(dir, "AZIONI-IN-ATTESA.md");
  const foto = join(dir, "identita.json");
  const env = { ...process.env, AZIONI_CODA_FILE: coda, IDENTITA_CARD_FILE: foto };
  const lancia = () => spawnSync(process.execPath, [join(REPO, "cervello/consenso-azione.mjs"), "identita"], { env, encoding: "utf8" });
  writeFileSync(coda, NUOVA(""));
  const r1 = lancia();
  assert.equal(r1.status, 0, r1.stderr);
  const scattata = readFileSync(foto, "utf8");
  writeFileSync(coda, NUOVA("").replace("Chiedi al Comune il bando", "Chiedi al Comune il bando nuovo"));
  const r2 = lancia();
  assert.equal(r2.status, 1, `il ritocco di una card vecchia deve fermare il guardiano:\n${r2.stdout}${r2.stderr}`);
  assert.match(r2.stderr, /#312/);
  assert.equal(readFileSync(foto, "utf8"), scattata, "da rosso la foto non si riscrive: resterebbe rosso solo un giro");
  writeFileSync(coda, NUOVA(""));
  assert.equal(lancia().status, 0, "titolo rimesso com'era: verde");
});
