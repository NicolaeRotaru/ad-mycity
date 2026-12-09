/**
 * Come si mostra una risposta nella chat dell'ufficio (Nicola, 9/12/2026): titoli veri, sezioni chiuse nelle
 * risposte lunghe, il punto sempre aperto, «Chi ci ha lavorato» in fondo.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-risposta.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { dividiRisposta, SOGLIA_LUNGA, TITOLI_APERTI } from "./ufficio/risposta.ts";
import { preparaCompito } from "./ufficio/compito.ts";

const lungo = (parola: string) => `${parola} `.repeat(Math.ceil(SOGLIA_LUNGA / 4));

test("una risposta lunga con i titoli: il punto e «Cosa non ho verificato» aperti, il resto chiuso", () => {
  const testo = [
    "## Il punto adesso",
    "Ho finito il lavoro sul SEO.",
    "- **Fatto:** dieci senior hanno consegnato.",
    "- **Tocca a te:** collegare Search Console.",
    "",
    "## Cosa non ho verificato",
    "Il sito vero non si apre da qui.",
    "",
    "## 1. Dove siamo oggi",
    lungo("oggi"),
    "",
    "## Cosa può andare in prima pagina",
    "Le ricerche col nome.",
    "",
    "## Dettagli tecnici",
    "`app/negozio/[slug]/page.tsx`",
  ].join("\n");
  const d = dividiRisposta(testo);
  assert.equal(d.lunga, true);
  assert.deepEqual(
    d.sezioni.map((s) => [s.titolo, s.aperta]),
    [
      ["Il punto adesso", true],
      ["Cosa non ho verificato", true],
      ["1. Dove siamo oggi", false],
      ["Cosa può andare in prima pagina", false],
      ["Dettagli tecnici", false],
    ],
  );
  assert.match(d.sezioni[0].corpo, /\*\*Tocca a te:\*\*/);
  assert.equal(d.inizio, "");
});

test("una risposta corta resta tutta aperta, anche se ha i titoli", () => {
  const d = dividiRisposta("## Il punto adesso\nFatto.\n\n## Sezione A\nUno.\n\n## Sezione B\nDue.");
  assert.equal(d.lunga, false);
  assert.equal(d.sezioni.length, 3);
});

test("una risposta senza titoli è solo testo, senza sezioni", () => {
  const d = dividiRisposta("Sì, l'ho fatto: il post è nel calendario.");
  assert.deepEqual(d, { inizio: "Sì, l'ho fatto: il post è nel calendario.", sezioni: [], piede: [], lunga: false });
});

test("«Chi ci ha lavorato» e «Colleghi sentiti» vanno in fondo, ovunque siano scritti e con qualunque grassetto", () => {
  const d = dividiRisposta("Testo.\n- **Colleghi sentiti:** finanza, lo sconto regge\n\n## Dettagli tecnici\nUn comando.\nChi ci ha lavorato: seo, analista");
  assert.deepEqual(d.piede, ["Colleghi sentiti: finanza, lo sconto regge", "Chi ci ha lavorato: seo, analista"]);
  assert.equal(d.inizio, "Testo.");
  assert.equal(d.sezioni[0].corpo, "Un comando.");
});

test("le righe di separazione spariscono: «Testo» sopra «---» non diventa un titolo", () => {
  const d = dividiRisposta("Testo\n---\nAltro\n\n────────────────────────\n\nFine");
  assert.equal(d.inizio, "Testo\nAltro\n\nFine");
});

test("dentro un blocco di codice un «##» non è un titolo", () => {
  const d = dividiRisposta("Prima.\n```\n## non è un titolo\n---\n```\nDopo.");
  assert.equal(d.sezioni.length, 0);
  assert.match(d.inizio, /## non è un titolo\n---/);
});

test("le risposte scritte prima della regola: «Il punto adesso» da solo e i titoli in maiuscolo contano come titoli", () => {
  const d = dividiRisposta("Il punto adesso\n\nFatto. Tutto a posto.\n\n2. COSA PUÒ ANDARE IN PRIMA PAGINA, E QUANDO\n\nLe ricerche col nome.\nSEO\nok");
  assert.deepEqual(
    d.sezioni.map((s) => s.titolo),
    ["Il punto adesso", "2. COSA PUÒ ANDARE IN PRIMA PAGINA, E QUANDO"],
  );
  // «SEO» da solo resta testo: troppo corto per essere un titolo.
  assert.match(d.sezioni[1].corpo, /SEO\nok$/);
});

test("le regole di scrittura e la chat si parlano: i blocchi che il compito chiede sono quelli che la chat tiene aperti", () => {
  const SQUADRA = { stanze: [{ titolo: "Crescita", membri: [{ nome: "seo" }] }] };
  for (const corpo of [{ senior: "seo", testo: "Trova le parole" }, { senior: "AD", testo: "Fai il punto" }, { stanza: "Crescita", testo: "Analizza" }]) {
    const r = preparaCompito(corpo, SQUADRA, new Date("2026-12-09T22:00:00Z"));
    assert.ok(r.ok);
    // Ogni titolo che il compito chiede con «## » e che la chat tiene sempre aperto deve esistere davvero.
    const chiesti = [...r.richiesta.matchAll(/«## ([^»]+)»/g)].map((m) => m[1]);
    assert.ok(chiesti.includes("Il punto adesso") && chiesti.includes("Cosa non ho verificato") && chiesti.includes("Dettagli tecnici"), `titoli chiesti: ${chiesti}`);
    for (const t of ["Il punto adesso", "Cosa non ho verificato"]) assert.ok(TITOLI_APERTI.includes(t));
    const finta = chiesti.map((t) => `## ${t}\n${lungo("x")}`).join("\n\n");
    const d = dividiRisposta(finta);
    assert.deepEqual(
      d.sezioni.filter((s) => s.aperta).map((s) => s.titolo),
      ["Il punto adesso", "Cosa non ho verificato"],
    );
  }
});
