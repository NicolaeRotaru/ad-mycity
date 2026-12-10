/**
 * Come si mostra una risposta nella chat dell'ufficio (Nicola, 9/12/2026): titoli veri, sezioni chiuse nelle
 * risposte lunghe, il punto sempre aperto, «Chi ci ha lavorato» in fondo.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-risposta-chat.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { dividiRisposta, SOGLIA_LUNGA, TITOLI_APERTI } from "./ufficio/risposta-chat.ts";
import { leggiCompito, NOTA_TAGLIO, preparaCompito, tagliaRisposta, TETTO_RISPOSTA } from "./ufficio/compito.ts";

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

  // Lunga con una sola sezione da chiudere: si chiude lo stesso, il punto resta aperto.
  const una = dividiRisposta(`## Il punto adesso\nFatto.\n\n## Dettagli tecnici\n${lungo("riga")}`);
  assert.equal(una.lunga, true);
});

test("una risposta senza titoli è solo testo, senza sezioni", () => {
  const d = dividiRisposta("Sì, l'ho fatto: il post è nel calendario.");
  assert.deepEqual(d, { inizio: "Sì, l'ho fatto: il post è nel calendario.", sezioni: [], piede: [], lunga: false, tagliata: false });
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

test("le risposte scritte prima della regola: «Il punto adesso» da solo è un titolo, il maiuscolo resta testo", () => {
  const d = dividiRisposta("Il punto adesso\n\nFatto. Tutto a posto.\n\n2. COSA PUÒ ANDARE IN PRIMA PAGINA, E QUANDO\n\nLe ricerche col nome.");
  assert.deepEqual(d.sezioni.map((s) => s.titolo), ["Il punto adesso"]);
  assert.match(d.sezioni[0].corpo, /2\. COSA PUÒ ANDARE IN PRIMA PAGINA, E QUANDO\n\nLe ricerche col nome\.$/);
});

// I difetti del collaudo del 10/12/2026: ognuno era testo che spariva o finiva nascosto in una sezione chiusa.
test("niente si perde: avvisi in maiuscolo, titoli vuoti, tabelle, sigle e righe sotto «Cosa devi fare» restano a schermo", () => {
  const casi = [
    "Testo.\n\nATTENZIONE: SOLDI VERI\n\n## Dettagli tecnici",
    "Prima.\n\nSTRIPE_SECRET_KEY\n\n## Altro\nCorpo.",
    "PRIMA RIGA IN MAIUSCOLO\nSECONDA RIGA IN MAIUSCOLO",
    "FATTO: PUBBLICATO IL POST SU INSTAGRAM",
    "1. IMPORTANTE DA FARE SUBITO\n2. poi il resto",
    "Le sigle:\n\nSEO, GDPR, IVA, SUAP, PEC",
    "| NEGOZIO | STATO ORDINE |\n|---|---|\n| Pane Quotidiano | aperto |",
    "## Cosa devi fare\nFIRMA IL CONTRATTO ENTRO VENERDÌ",
    "Fine del lavoro.\n\nRIGA FINALE IN MAIUSCOLO",
  ];
  for (const testo of casi) {
    const d = dividiRisposta(testo);
    const visto = [d.inizio, ...d.sezioni.flatMap((s) => [s.titolo, s.corpo])].join("\n");
    for (const riga of testo.split("\n")) {
      const r = riga.replace(/^#+\s*/, "").trim();
      if (r) assert.ok(visto.includes(r), `«${r}» sparisce da: ${JSON.stringify(testo)}`);
    }
  }
  // La firma sta nel riquadro sempre aperto, non in una sezione chiusa.
  const firma = dividiRisposta("## Cosa devi fare\nFIRMA IL CONTRATTO ENTRO VENERDÌ");
  assert.deepEqual(firma.sezioni, [{ titolo: "Cosa devi fare", corpo: "FIRMA IL CONTRATTO ENTRO VENERDÌ", aperta: true }]);
  // La tabella resta intera, nel testo: la sua testata non è un titolo.
  assert.equal(dividiRisposta(casi[6]).sezioni.length, 0);
});

test("una risposta corta con un titolo arriva intera alla chat: prima la bolla restava vuota", () => {
  const SQUADRA = { stanze: [{ titolo: "Crescita", membri: [{ nome: "seo" }] }] };
  const p = preparaCompito({ senior: "seo", testo: "Aggiorna la scheda" }, SQUADRA, new Date("2026-12-09T22:00:00Z"));
  assert.ok(p.ok);
  const risultato = "## Fatto\nHo aggiornato la scheda del fornaio.";
  const c = leggiCompito({ id: "x", created_at: "2026-12-09T22:00:00Z", updated_at: "2026-12-09T22:05:00Z", stato: "fatto", richiesta: p.richiesta, risultato });
  assert.equal(c?.risposta, risultato, "la risposta deve arrivare con i suoi a capo");
  const d = dividiRisposta(c?.risposta ?? "");
  assert.deepEqual(d.sezioni, [{ titolo: "Fatto", corpo: "Ho aggiornato la scheda del fornaio.", aperta: false }]);
});

test("«Chi ci ha lavorato:» da solo con i nomi in un elenco: i nomi vanno con la loro etichetta", () => {
  const d = dividiRisposta("Fatto.\n\nChi ci ha lavorato:\n- seo\n- analista\n\nUltima riga.");
  assert.deepEqual(d.piede, ["Chi ci ha lavorato: seo, analista"]);
  assert.equal(d.inizio, "Fatto.\n\nUltima riga.");
});

test("il taglio: blocco di codice chiuso, chi ci ha lavorato tenuto, avviso fuori da ogni sezione", () => {
  const testa = "## Il punto adesso\nFatto.\n\n## Dettagli tecnici\n```\n" + "x".repeat(TETTO_RISPOSTA);
  const intero = `${testa}\n\`\`\`\n\nChi ci ha lavorato: seo, tech`;
  const tagliata = tagliaRisposta(intero);
  assert.ok(tagliata.endsWith(NOTA_TAGLIO));
  const d = dividiRisposta(tagliata);
  assert.equal(d.tagliata, true);
  assert.deepEqual(d.piede, ["Chi ci ha lavorato: seo, tech"]);
  for (const s of d.sezioni) assert.ok(!s.corpo.includes("La risposta continuava"), `l'avviso è finito nella sezione «${s.titolo}»`);
  // Il blocco di codice tagliato a metà si chiude: dopo di lui non resta testo dentro il codice.
  assert.match(d.sezioni[1].corpo, /…\n```$/);
  assert.equal(tagliaRisposta("corta"), "corta");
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

test("gli «Avvisi dell'AD» in fondo restano a schermo: anche quando la risposta si taglia, e in una sezione aperta", () => {
  // Il Pannello li attacca in fondo (via-ad.ts, leggiEsito). Il 9/12 se ne erano persi 7 su 7; il collaudo del 10/12
  // ha visto che il taglio della chat, che tiene l'inizio, li avrebbe persi di nuovo.
  const avvisi = "Avvisi dell'AD:\n- non ho potuto spingere il ramo\n- la PR è rimasta in bozza";
  const lunga = `## Il punto adesso\nFatto.\n\n## Dettagli tecnici\n${"riga di dettaglio. ".repeat(1200)}\n\n${avvisi}`;
  assert.ok(lunga.length > TETTO_RISPOSTA);
  const tagliata = tagliaRisposta(lunga);
  assert.ok(tagliata.endsWith(NOTA_TAGLIO));
  assert.ok(tagliata.includes(avvisi), "gli avvisi devono restare interi");
  assert.ok(tagliata.length <= TETTO_RISPOSTA + NOTA_TAGLIO.length + 2, `troppo lunga: ${tagliata.length}`);
  const d = dividiRisposta(tagliata);
  const sez = d.sezioni.find((s) => s.titolo.startsWith("Avvisi dell'AD"));
  assert.ok(sez, "gli avvisi hanno una sezione loro");
  assert.equal(sez.aperta, true);
  assert.match(sez.corpo, /non ho potuto spingere il ramo/);
  assert.match(sez.corpo, /la PR è rimasta in bozza/);
  assert.equal(d.tagliata, true);

  // Anche senza taglio: dopo «Dettagli tecnici» (chiusa) gli avvisi non ci finiscono dentro.
  const media = `## Il punto adesso\nFatto.\n\n## Dettagli tecnici\n${"riga. ".repeat(400)}\n\n${avvisi}`;
  const dm = dividiRisposta(tagliaRisposta(media));
  assert.equal(dm.lunga, true);
  assert.equal(dm.sezioni.find((s) => s.titolo === "Dettagli tecnici")?.aperta, false);
  assert.equal(dm.sezioni.find((s) => s.titolo.startsWith("Avvisi dell'AD"))?.aperta, true);

  // La riga del taglio fatto al salvataggio (via-ad.ts, notaTaglio) prima degli avvisi: si tengono tutte e due.
  const salvata = `${"x".repeat(30_000)}\n\n[Risposta tagliata: l'AD ha scritto 70.000 caratteri, qui ne restano al massimo 50.000.]\n\n${avvisi}`;
  const ts = tagliaRisposta(salvata);
  assert.ok(ts.includes("[Risposta tagliata: l'AD ha scritto 70.000 caratteri"));
  assert.ok(ts.includes(avvisi));

  // Tanti avvisi lunghi e un corpo corto: gli avvisi prendono lo spazio che resta, e il taglio si dice.
  const tanti = `Fatto in breve.\n\nAvvisi dell'AD:\n${Array.from({ length: 20 }, (_, i) => `- avviso ${i + 1}: ${"a".repeat(900)}`).join("\n")}`;
  const tt = tagliaRisposta(tanti);
  assert.ok(tt.startsWith("Fatto in breve.\n\nAvvisi dell'AD:\n- avviso 1:"));
  assert.ok(tt.endsWith(NOTA_TAGLIO));
  assert.ok(tt.length <= TETTO_RISPOSTA + NOTA_TAGLIO.length, `troppo lunga: ${tt.length}`);
  assert.ok((tt.match(/- avviso \d+:/g) ?? []).length >= 16, "quasi tutti gli avvisi restano");

  // via-ad.ts ne ha già tolti e lo dice in fondo al blocco: quella riga resta anche dopo il taglio della chat.
  const conto = "[altri 6 avvisi tagliati: non ci stavano]";
  const giaTagliati = `${"y".repeat(15_000)}\n\nAvvisi dell'AD:\n${Array.from({ length: 14 }, (_, i) => `- avviso ${i + 1}: ${"b".repeat(850)}`).join("\n")}\n${conto}`;
  const tg = tagliaRisposta(giaTagliati);
  assert.ok(tg.endsWith(`…\n${conto}${NOTA_TAGLIO}`), "il conto degli avvisi tolti resta, dopo i puntini");
  assert.ok(tg.length <= TETTO_RISPOSTA + NOTA_TAGLIO.length + 2, `troppo lunga: ${tg.length}`);
});
