/**
 * Dare un compito a un dipendente: il testo che entra nella coda, e la lettura dei compiti già dati.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-compito.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { COME_LAVORA_AD, RIGA_TIMBRO, MARCA, MAX_TESTO, NOTA_TAGLIO, PAUSA_TOCCHI_MS, TETTO_RISPOSTA, TIMBRO, compitoDaFinire, ideePronte, leggiCompito, preparaCompito, quandoRoma, testoPerSessione, toccoInPausa } from "./ufficio/compito.ts";

const SQUADRA = {
  stanze: [
    { titolo: "Bandi", membri: [{ nome: "grant-writer" }, { nome: "finanza-agevolata" }] },
    { titolo: "Engineering", membri: [{ nome: "tech" }, { nome: "seo", richieste: ["SEO", "posizionamento per [categoria] a [zona]", "come ci troviamo su Google"] }] },
  ],
};
// 7 dicembre 2026, 22:31 UTC = 23:31 a Piacenza (ora solare)
const ADESSO = new Date("2026-12-07T22:31:00Z");

test("l'ora nel testo è quella di Piacenza, anche d'estate", () => {
  assert.equal(quandoRoma(ADESSO), "07/12/2026 alle 23:31");
  assert.equal(quandoRoma(new Date("2026-07-01T08:05:00Z")), "01/07/2026 alle 10:05");
});

test("un compito per un senior: lavoro col suo nome, affidato a lui, col cartellino e le regole", () => {
  const r = preparaCompito({ senior: "grant-writer", testo: "  Leggi il bando Hub urbano e dimmi se ci serve.  " }, SQUADRA, ADESSO);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.esperto, "grant-writer"); // l'omino giusto si muove quando il lavoro parte
  assert.equal(r.chi, "grant-writer");
  assert.equal(r.squadra, false);
  assert.ok(r.richiesta.startsWith(`${MARCA} Compito di Nicola per «grant-writer» (stanza Bandi) · dato dall'ufficio del Pannello il 07/12/2026 alle 23:31.`));
  assert.match(r.richiesta, /subagent_type: "grant-writer"/);
  // Il cartellino lo timbra il Pannello dalla riga «Timbro: @nome, @nome»: la routine non conserva file (11-12/12/2026).
  assert.ok(r.richiesta.includes(TIMBRO));
  // La riga per il Pannello col suo formato: senza, nessun compito timbra più nessuno.
  assert.ok(TIMBRO.includes(RIGA_TIMBRO) && RIGA_TIMBRO.includes("Timbro: @contabilita, @finanza"));
  assert.doesNotMatch(r.richiesta, /node cervello\/timbra\.mjs grant-writer/);
  assert.match(r.richiesta, /AZIONI-IN-ATTESA, senza eseguirlo/);
  assert.ok(r.richiesta.endsWith("\nIl compito:\nLeggi il bando Hub urbano e dimmi se ci serve."));
});

test("un compito per una stanza va all'AD, che lo divide fra i membri", () => {
  const r = preparaCompito({ stanza: "Bandi", testo: "Trovate i bandi aperti per le botteghe" }, SQUADRA, ADESSO);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.esperto, "");
  assert.equal(r.chi, "Bandi");
  assert.equal(r.squadra, true);
  assert.ok(r.richiesta.includes(RIGA_TIMBRO), "il compito di stanza non chiede la riga «Timbro:»");
  assert.match(r.richiesta, /^\[ufficio\] Compito di Nicola per la squadra «Bandi»/);
  assert.match(r.richiesta, /\(grant-writer, finanza-agevolata\)/);
});

test("un compito per l'AD: sceglie lui a chi darlo", () => {
  const r = preparaCompito({ senior: "AD", testo: "Chi mi prepara la visita di domani?" }, SQUADRA, ADESSO);
  assert.ok(r.ok && r.chi === "AD" && r.esperto === "" && /scegli tu il senior giusto/i.test(r.richiesta));
});

test("l'AD non fa il lavoro da solo: lo dà al senior, controlla la risposta e dice chi l'ha fatto (Nicola, 8/12/2026)", () => {
  const r = preparaCompito({ senior: "AD", testo: "Inserisci i 12 che hai detto" }, SQUADRA, ADESSO);
  assert.ok(r.ok);
  assert.ok(r.richiesta.includes(COME_LAVORA_AD), "le istruzioni dell'AD non sono nella richiesta");
  assert.ok(r.richiesta.includes(RIGA_TIMBRO), "il compito dato all'AD non chiede la riga «Timbro:»");
  assert.doesNotMatch(r.richiesta, /se è breve fallo tu/, "con le risposte brevi all'AD, «se è breve fallo tu» gli fa fare tutto da solo");
  assert.match(r.richiesta, /il lavoro lo fa un senior, non tu/);
  assert.match(r.richiesta, /strumento Task/);
  assert.match(r.richiesta, /leggi la sua risposta e controlla/);
  assert.match(r.richiesta, /è il seguito del lavoro di prima/);
  assert.match(r.richiesta, /Chi ci ha lavorato: …/);
  // Il compito di Nicola resta in fondo, dopo le istruzioni: n8n e la chat lo leggono da lì.
  assert.ok(r.richiesta.endsWith("\n\nIl compito:\nInserisci i 12 che hai detto"));
});

test("si rifiuta senza scrivere niente: testo vuoto o troppo lungo, nessuno o due destinatari, nomi che non esistono", () => {
  const no = (input: Record<string, unknown>, parola: RegExp) => {
    const r = preparaCompito(input, SQUADRA, ADESSO);
    assert.equal(r.ok, false);
    if (!r.ok) assert.match(r.errore, parola);
  };
  no({ senior: "tech", testo: "  " }, /Scrivi il compito/);
  no({ senior: "tech", testo: "ab" }, /Scrivi il compito/);
  // Dentro una chat già aperta basta «sì» (due lettere); una lettera sola no, e fuori dalla chat «sì» resta troppo poco.
  const chat = "0b6f2f8e-5d0a-4c3e-9a51-7f1c2d3e4f50";
  assert.equal(preparaCompito({ senior: "tech", testo: "sì", chat }, SQUADRA, ADESSO).ok, true);
  assert.equal(preparaCompito({ senior: "tech", testo: "ok", chat }, SQUADRA, ADESSO).ok, true);
  no({ senior: "tech", testo: "s", chat }, /Scrivi il compito/);
  no({ senior: "tech", testo: "sì", chat: "non-una-chat" }, /Scrivi il compito/);
  no({ senior: "tech", testo: "x".repeat(MAX_TESTO + 1) }, /troppo lungo/);
  no({ testo: "fai qualcosa" }, /a chi dare/);
  no({ senior: "tech", stanza: "Bandi", testo: "fai qualcosa" }, /a chi dare/);
  no({ senior: "inventato", testo: "fai qualcosa" }, /non c'è nella squadra/);
  no({ stanza: "Cucina", testo: "fai qualcosa" }, /non c'è nella squadra/);
  no({ senior: 42, testo: "fai qualcosa" }, /a chi dare/);
  assert.equal(preparaCompito({ senior: "tech", testo: "x".repeat(MAX_TESTO) }, SQUADRA, ADESSO).ok, true);
  // Un corpo che non è un oggetto (null, un numero, una lista) è un errore di chi chiama, non un crollo.
  for (const corpo of [null, undefined, 42, "testo", [{ senior: "tech", testo: "fai qualcosa" }]]) {
    const r = preparaCompito(corpo, SQUADRA, ADESSO);
    assert.equal(r.ok, false);
    if (!r.ok) assert.match(r.errore, /non leggibile/);
  }
});

test("i compiti dati si rileggono dalla coda: chi, testo, stato, esito; gli altri lavori no", () => {
  const p = preparaCompito({ senior: "tech", testo: "Trova la causa del bug del carrello" }, SQUADRA, ADESSO);
  assert.ok(p.ok);
  if (!p.ok) return;
  const riga = { id: "l1", created_at: "2026-12-07T22:31:00Z", updated_at: "2026-12-07T22:40:00Z", stato: "fatto", richiesta: p.richiesta, risultato: "Trovata: il prezzo arrotondato.\n\nDettagli…" };
  assert.deepEqual(leggiCompito(riga), {
    id: "l1",
    creato: "2026-12-07T22:31:00Z",
    aggiornato: "2026-12-07T22:40:00Z",
    stato: "fatto",
    chi: "tech",
    squadra: false,
    testo: "Trova la causa del bug del carrello",
    esito: "Trovata: il prezzo arrotondato. Dettagli…",
    // Dal 10/12 anche una risposta corta arriva intera, con i suoi a capo: la chat la formatta (collaudo del 10/12).
    risposta: "Trovata: il prezzo arrotondato.\n\nDettagli…",
    chat: null,
  });
  const st = preparaCompito({ stanza: "Bandi", testo: "Bandi aperti" }, SQUADRA, ADESSO);
  assert.ok(st.ok);
  if (st.ok) assert.deepEqual([leggiCompito({ ...riga, richiesta: st.richiesta, risultato: null })?.chi, leggiCompito({ ...riga, richiesta: st.richiesta })?.squadra], ["Bandi", true]);
  assert.equal(leggiCompito({ ...riga, richiesta: "Giro di perlustrazione" }), null);
  assert.equal(leggiCompito({ ...riga, richiesta: null }), null);
  // testo ed esito lunghi si accorciano
  const lungo = leggiCompito({ ...riga, richiesta: p.richiesta.replace(/Trova la causa.*$/, "parola ".repeat(80)), risultato: "esito ".repeat(100) });
  assert.ok(lungo && lungo.testo.length <= 280 && lungo.testo.endsWith("…") && (lungo.esito ?? "").length <= 400);
  // ma la risposta intera dell'AD resta leggibile, con gli a capo
  assert.equal(lungo?.risposta, "esito ".repeat(100).trim());

  // Una risposta oltre il tetto si taglia, ma lo dice: prima a 8.000 caratteri e in silenzio (9/12/2026).
  const enorme = "parola ".repeat(3000).trim(); // 20.999 caratteri, come la risposta sul SEO del 9/12
  const vista = leggiCompito({ ...riga, richiesta: p.richiesta, risultato: enorme })?.risposta ?? "";
  assert.ok(vista.startsWith(enorme.slice(0, TETTO_RISPOSTA)), "la parte sotto il tetto deve arrivare intera");
  assert.ok(vista.endsWith(NOTA_TAGLIO), "il taglio deve dirlo a Nicola");
  assert.ok(TETTO_RISPOSTA > 12_000, "il tetto deve stare sopra la lunghezza che COME_SCRIVI chiede");
  // Una risposta da 9.000 caratteri, che prima perdeva la coda, ora arriva intera.
  const media = "parola ".repeat(1300).trim();
  assert.equal(leggiCompito({ ...riga, richiesta: p.richiesta, risultato: media })?.risposta, media);
});

test("il testo per una sessione porta lo stesso compito, con chi è e dove sono le regole", () => {
  const t = testoPerSessione("[ufficio] Compito di Nicola per «tech»");
  assert.ok(t.startsWith("Sei l'AD digitale di MyCity"));
  assert.ok(t.endsWith("[ufficio] Compito di Nicola per «tech»"));
});

test("i compiti pronti del profilo: i modelli si fermano al segnaposto, una parola sola chiede il resto", () => {
  assert.deepEqual(
    ideePronte(["posizionamento per [categoria] a [zona]", "accordo con [partner]", "crea/aggiusta l'endpoint X", "chi si prende il rischio se…", "RLS", "trova la causa di questo bug", "funziona X?"]),
    [
      { etichetta: "posizionamento per … a …", testo: "Posizionamento per ", completa: false },
      { etichetta: "accordo con …", testo: "Accordo con ", completa: false },
      { etichetta: "crea/aggiusta l'endpoint …", testo: "Crea/aggiusta l'endpoint ", completa: false },
      { etichetta: "chi si prende il rischio se…", testo: "Chi si prende il rischio se ", completa: false },
      { etichetta: "RLS", testo: "RLS: ", completa: false },
    ],
  );
  // «X?» da solo non dice niente e si salta; le frasi intere restano intere, e una ripetuta conta una volta.
  assert.deepEqual(ideePronte(["X?", "funziona X?", "trova la causa di questo bug", "Trova la causa di questo bug"]), [
    { etichetta: "funziona …?", testo: "Funziona ", completa: false },
    { etichetta: "trova la causa di questo bug", testo: "Trova la causa di questo bug", completa: true },
  ]);
  // Nella squadra vera nessun compito pronto porta un segnaposto dentro la casella.
  const vera = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "ufficio", "squadra.json"), "utf8"));
  const sporchi = vera.stanze
    .flatMap((st: { membri: { richieste?: string[] }[] }) => st.membri)
    .flatMap((m: { richieste?: string[] }) => ideePronte(m.richieste ?? [], 99))
    .filter((i: { testo: string }) => /\[|\]|…|(?<![\p{L}\d])X(?![\p{L}\d])/u.test(i.testo));
  assert.deepEqual(sporchi, []);
});

test("un compito pronto lasciato a metà non si può mandare; finito sì", () => {
  const idee = ideePronte(["accordo con [partner]", "SEO", "trova la causa di questo bug"]);
  assert.equal(compitoDaFinire("Accordo con ", idee), true);
  assert.equal(compitoDaFinire("SEO: ", idee), true);
  assert.equal(compitoDaFinire("SEO", idee), true);
  assert.equal(compitoDaFinire("Accordo con Stripe per i rimborsi", idee), false);
  assert.equal(compitoDaFinire("SEO: la pagina del fornaio", idee), false);
  assert.equal(compitoDaFinire("Trova la causa di questo bug", idee), false); // una frase intera parte
});

test("un segno o una lettera sola dopo l'inizio non finiscono la frase (terzo collaudo, 8/12/2026)", () => {
  const idee = ideePronte(["migliora il prompt di [senior]", "RLS"]);
  for (const b of ["Migliora il prompt di.", "Migliora il prompt di …?", "Migliora il prompt di -", "Migliora il prompt di x", "RLS::", "RLS: …", "rls"])
    assert.equal(compitoDaFinire(b, idee), true, b);
  assert.equal(compitoDaFinire("Migliora il prompt di seo", idee), false);
  assert.equal(compitoDaFinire("RLS: la tabella ordini", idee), false);
});

test("l'API rifiuta il compito a metà come la pagina: chi la chiama a mano non manda «SEO: »", () => {
  for (const testo of ["SEO: ", "Posizionamento per ", "Posizionamento per …"]) {
    const r = preparaCompito({ senior: "seo", testo }, SQUADRA, ADESSO);
    assert.equal(r.ok, false, testo);
    if (!r.ok) assert.match(r.errore, /a metà/);
  }
  assert.equal(preparaCompito({ senior: "seo", testo: "Posizionamento per panifici a Piacenza" }, SQUADRA, ADESSO).ok, true);
  assert.equal(preparaCompito({ senior: "seo", testo: "Come ci troviamo su Google" }, SQUADRA, ADESSO).ok, true);
});

test("dopo un salto della pagina i tocchi aspettano un attimo, poi tornano a valere", () => {
  const t0 = 1_000_000;
  assert.equal(toccoInPausa(t0 + 50, t0), true); // il secondo tocco di un tocco doppio
  assert.equal(toccoInPausa(t0 + PAUSA_TOCCHI_MS - 1, t0), true);
  assert.equal(toccoInPausa(t0 + PAUSA_TOCCHI_MS, t0), false); // chi ha guardato e poi tocca
  assert.equal(toccoInPausa(t0, 0), false); // nessun salto: nessuna pausa
  assert.ok(PAUSA_TOCCHI_MS >= 400 && PAUSA_TOCCHI_MS <= 1000, "abbastanza per un tocco doppio, non tanto da sentirlo");
});

test("anche il turno e la sveglia, che vanno all'AD, chiedono la riga «Timbro:» (quinto collaudo dell'11/12)", async () => {
  const { preparaTurno } = await import("./ufficio/turno.ts");
  const { preparaSveglia } = await import("./ufficio/sveglia.ts");
  assert.ok(preparaTurno(4, [], ADESSO).includes(RIGA_TIMBRO), "il turno non chiede la riga «Timbro:»");
  assert.ok(preparaSveglia([], ADESSO, []).includes(RIGA_TIMBRO), "la sveglia non chiede la riga «Timbro:»");
});
