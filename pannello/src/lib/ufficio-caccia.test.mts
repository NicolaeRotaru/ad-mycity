/**
 * LA CACCIA AL LAVORO deve trovare solo lavori veri, ognuno col suo senior e il suo perché.
 *
 * Esegui:  node --test pannello/src/lib/ufficio-caccia.test.mts
 *
 * Ogni caso è «dato → atteso». Se la regola si rompe la prova diventa rossa: un passaggio già raccolto che
 * torna fra i lavori, un negozio di prova che diventa lavoro, un senior inventato che scrive nel registro,
 * un lavoro affidato che resta «nuovo», una fonte non letta che passa per «niente da fare».
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { leggiSala } from "./ufficio/stato.ts";
import {
  cacciaLavori,
  compitoCaccia,
  compitoPer,
  leggiRegistro,
  passaggiNelVuoto,
  rigaChiuso,
  rigaTrovato,
  segnoDi,
  trovatiNeiDati,
  trovatiNellaRisposta,
  type CompitoMinimo,
  type NegozioSalute,
} from "./ufficio/caccia.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const aIso = (s: string) => s.replace(" ", "T") + ":00Z";
const adesso = Date.parse("2026-12-09T12:00:00Z");
const ROSTER = ["seo", "tech", "finanza", "account-negozi", "onboarding-negozi", "customer-success", "operations", "vendite"];
const roster = new Set(ROSTER);

const compito = (x: Partial<CompitoMinimo>): CompitoMinimo => ({
  id: "c1",
  aggiornato: "2026-12-09T10:00:00Z",
  stato: "fatto",
  chi: "seo",
  squadra: false,
  testo: "fai qualcosa",
  esito: null,
  risposta: null,
  ...x,
});

test("la riga scritta da un senior si rilegge uguale, col suo segno", () => {
  const { riga, id } = rigaTrovato({
    senior: "@seo",
    titolo: "Completa la scheda Google di Pane Quotidiano",
    perche: "Sulla scheda Maps mancano orari e foto (vista il 9/12 alle 10:40).",
    colore: "verde",
    quando: "2026-12-09 10:41",
    roster,
  });
  assert.match(riga, /^- 2026-12-09 10:41 · @seo · TROVATO · verde · Completa la scheda/);
  assert.equal(id, segnoDi("seo", "Completa la scheda Google di Pane Quotidiano"));
  const { trovati } = leggiRegistro(`intestazione\n\n${riga}\n`, roster, aIso);
  assert.equal(trovati.length, 1);
  assert.deepEqual(
    { id: trovati[0].id, senior: trovati[0].senior, colore: trovati[0].colore, titolo: trovati[0].titolo },
    { id, senior: "seo", colore: "verde", titolo: "Completa la scheda Google di Pane Quotidiano" },
  );
  assert.match(trovati[0].perche, /mancano orari e foto/);
});

test("il registro rifiuta un senior inventato, un colore sbagliato, un titolo con sigle e un lavoro senza prova", () => {
  const base = { senior: "seo", titolo: "Completa la scheda Google", perche: "mancano orari e foto, vista il 9/12", colore: "giallo", quando: "2026-12-09 10:41", roster };
  assert.throws(() => rigaTrovato({ ...base, senior: "mago-merlino" }), /non è nella squadra/);
  assert.throws(() => rigaTrovato({ ...base, colore: "blu" }), /colore/);
  assert.throws(() => rigaTrovato({ ...base, titolo: "Ripara AR-1234 subito" }), /a voce/);
  assert.throws(() => rigaTrovato({ ...base, perche: "perché sì" }), /perché/);
  // Un «·» nel testo non deve creare colonne false: si sostituisce.
  const { riga } = rigaTrovato({ ...base, titolo: "Completa la scheda · Google" });
  assert.equal(riga.split(" · ").length, 6);
});

test("una chiusura nel registro chiude il lavoro, e il resto resta nuovo", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google", perche: "mancano orari e foto, vista il 9/12", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const b = rigaTrovato({ senior: "tech", titolo: "Togli la pagina rotta del carrello", perche: "risponde 500 dal 7/12, visto nei log", colore: "rosso", quando: "2026-12-08 11:00", roster });
  const chiuso = rigaChiuso({ senior: "seo", id: a.id, esito: "fatto: orari e 5 foto caricati", quando: "2026-12-09 09:00" });
  const c = cacciaLavori({ roster: ROSTER, registro: [a.riga, b.riga, chiuso].join("\n"), sala: [], compiti: [], marketplace: null, aIso, adesso });
  const perId = new Map(c.lavori.map((l) => [l.id, l]));
  assert.equal(perId.get(a.id)?.stato, "chiuso");
  assert.match(perId.get(a.id)?.esito ?? "", /5 foto/);
  assert.equal(perId.get(b.id)?.stato, "nuovo");
  // Il nuovo e rosso viene prima del chiuso.
  assert.equal(c.lavori[0].id, b.id);
  assert.equal(c.conteggi.nuovi, 1);
  assert.equal(c.conteggi.chiusi, 1);
  assert.throws(() => rigaChiuso({ senior: "seo", id: "t-12", esito: "fatto", quando: "2026-12-09 09:00" }), /segno/);
});

test("le righe TROVATO nella risposta di un compito diventano lavori del senior che ha risposto", () => {
  const c = compito({
    risposta:
      "✅ FATTO: scheda pronta\n🔎 TROVATO: giallo · Aggiungi gli orari di Natale sulla scheda di Pane Quotidiano — il 24 e il 31/12 chiude alle 13, la scheda dice 19\n" +
      "- TROVATO: @tech · rosso · Ripara il link rotto della vetrina — risponde 404 da ieri, provato alle 9:10\n" +
      "TROVATO: niente altro\nTROVATO: corto",
  });
  const t = trovatiNellaRisposta(c, roster);
  assert.equal(t.length, 2);
  assert.deepEqual(
    t.map((x) => [x.senior, x.colore, x.titolo]),
    [
      ["seo", "giallo", "Aggiungi gli orari di Natale sulla scheda di Pane Quotidiano"],
      ["tech", "rosso", "Ripara il link rotto della vetrina"],
    ],
  );
  assert.match(t[0].perche, /chiude alle 13/);
  // Un compito dato a una stanza intera: senza @senior il lavoro va all'AD, che sceglie lui.
  const s = trovatiNellaRisposta(compito({ squadra: true, chi: "Vendite", risposta: "TROVATO: verde · Prepara il giro dei forni — 3 forni a 200 metri" }), roster);
  assert.equal(s[0].senior, "AD");
});

test("un passaggio a un collega che non si è più fatto vivo è un lavoro trovato; uno raccolto no", () => {
  const sala = leggiSala(
    [
      "- 2026-12-01 10:00 · @seo · PASSO-A · @tech · sistemare il titolo della home, troppo lungo per Google",
      "- 2026-12-02 10:00 · @finanza · PASSO-A · @vendite · il conto del forno è pronto, portalo alla visita",
      "- 2026-12-03 09:00 · @vendite · FACCIO · preparo la visita al forno",
      "- 2026-12-04 10:00 · @operations · PASSO-A · Nicola · l'ordine del 13/11 è una prova?",
      "- 2026-12-05 10:00 · @seo · RIVEDI · @finanza — controlla i numeri del preventivo, cita anche @tech",
      "- 2026-10-01 10:00 · @seo · PASSO-A · @customer-success · troppo vecchio, è storia",
    ].join("\n"),
    "cartellino",
  );
  const p = passaggiNelVuoto(sala, roster, aIso, adesso);
  const coppie = p.map((x) => `${x.da}→${x.a}`).sort();
  // vendite ha scritto dopo il passaggio di finanza: raccolto. Nicola non è un collega. Il @tech citato nel testo
  // della RIVEDI non è il destinatario. Il passaggio di ottobre è oltre i 34 giorni.
  assert.deepEqual(coppie, ["seo→finanza", "seo→tech"]);
  const tech = p.find((x) => x.a === "tech")!;
  assert.equal(tech.testo, "sistemare il titolo della home, troppo lungo per Google");
  const c = cacciaLavori({ roster: ROSTER, registro: "", sala, compiti: [], marketplace: null, aIso, adesso });
  const l = c.lavori.find((x) => x.senior === "tech")!;
  assert.equal(l.fonte, "passaggio");
  assert.equal(l.da, "seo");
  assert.match(l.titolo, /Raccogli il lavoro che ti ha passato seo/);
  assert.match(l.perche, /1\/12.*troppo lungo per Google/);
});

test("i dati del marketplace diventano un lavoro per famiglia, col senior giusto, senza i negozi di prova", () => {
  const n = (x: Partial<NegozioSalute>): NegozioSalute => ({ nome: "X", stato: "verde", motivo: "attivo", ultimo_ordine_giorni: 1, ordini_30g: 3, trend_pct: 0, recensione_media: 0, ...x });
  const negozi = [
    n({ nome: "Pane Quotidiano", stato: "rosso", motivo: "fermo da 20g", ultimo_ordine_giorni: 20 }),
    n({ nome: "La Ragazzetta", stato: "rosso", motivo: "mai un ordine", ultimo_ordine_giorni: null, ordini_30g: 0 }),
    n({ nome: "PROVA - Raquel Cafè", stato: "rosso", motivo: "mai un ordine", ultimo_ordine_giorni: null, ordini_30g: 0 }),
    n({ nome: "Fiori di Maria", stato: "giallo", motivo: "ordini −50% vs mese prima", trend_pct: -50 }),
    n({ nome: "Bottega Verde", recensione_media: 2.8 }),
    n({ nome: "Sano", stato: "verde" }),
  ];
  const d = trovatiNeiDati({ negozi, scorteZero: [{ nome: "Tortelli di zucca" }] });
  assert.deepEqual(
    d.map((x) => [x.senior, x.colore]),
    [
      ["account-negozi", "giallo"],
      ["onboarding-negozi", "giallo"],
      ["account-negozi", "giallo"],
      ["customer-success", "giallo"],
      ["operations", "verde"],
    ],
  );
  assert.match(d[0].titolo, /Pane Quotidiano, fermo da 20 giorni/);
  assert.match(d[1].titolo, /Porta La Ragazzetta al suo primo ordine/);
  assert.ok(!d.some((x) => /Raquel/.test(x.perche)), "un negozio di prova non è lavoro");
  // Se cambiano i negozi coinvolti, cambia il segno: è un lavoro nuovo.
  const d2 = trovatiNeiDati({ negozi: [...negozi, n({ nome: "Forno Nuovo", stato: "rosso", motivo: "mai un ordine", ultimo_ordine_giorni: null })], scorteZero: [] });
  assert.notEqual(d2.find((x) => x.senior === "onboarding-negozi")!.id, d[1].id);
  assert.match(d2.find((x) => x.senior === "onboarding-negozi")!.titolo, /i 2 negozi/);
  // Nessun dato, nessun lavoro.
  assert.deepEqual(trovatiNeiDati({ negozi: [], scorteZero: [] }), []);
});

test("un lavoro affidato dall'ufficio porta il segno: affidato mentre gira, fatto quando finisce", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google", perche: "mancano orari e foto, vista il 9/12", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  assert.equal(l0.stato, "nuovo");
  assert.ok(l0.compito.includes(`(lavoro trovato ${a.id})`), "il testo da affidare porta il segno");
  const inCorso = compito({ testo: l0.compito, stato: "in_corso", aggiornato: "2026-12-09T09:00:00Z" });
  assert.equal(cacciaLavori({ ...base, compiti: [inCorso] }).lavori[0].stato, "affidato");
  const finito = compito({ id: "c2", testo: l0.compito, stato: "fatto", esito: "fatto: orari caricati", aggiornato: "2026-12-09T11:00:00Z" });
  const l2 = cacciaLavori({ ...base, compiti: [inCorso, finito] }).lavori[0];
  assert.equal(l2.stato, "fatto");
  assert.equal(l2.esito, "fatto: orari caricati");
  // Un compito annullato non lo tiene «affidato»: torna nuovo.
  assert.equal(cacciaLavori({ ...base, compiti: [compito({ testo: l0.compito, stato: "annullato" })] }).lavori[0].stato, "nuovo");
});

test("lo stesso lavoro trovato due volte non si doppia", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google", perche: "mancano orari e foto, vista il 9/12", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const c = compito({ risposta: "TROVATO: giallo · Completa la scheda Google — mancano ancora gli orari" });
  const r = cacciaLavori({ roster: ROSTER, registro: a.riga, sala: [], compiti: [c], marketplace: null, aIso, adesso });
  assert.equal(r.lavori.length, 1);
  assert.equal(r.lavori[0].fonte, "senior", "resta la prima volta che è stato visto");
});

test("una fonte non letta resta «non letta», non diventa «niente da fare»", () => {
  const r = cacciaLavori({ roster: ROSTER, registro: null, sala: null, compiti: null, marketplace: null, aIso, adesso });
  assert.deepEqual(r.fonti, { registro: null, sala: null, compiti: null, marketplace: null });
  const v = cacciaLavori({ roster: ROSTER, registro: "", sala: [], compiti: [], marketplace: { negozi: [], scorteZero: [] }, aIso, adesso });
  assert.deepEqual(v.fonti, { registro: true, sala: true, compiti: true, marketplace: true });
  assert.equal(v.lavori.length, 0);
});

test("il compito di caccia chiede righe TROVATO che il lettore sa rileggere", () => {
  const testo = compitoCaccia("seo");
  assert.match(testo, /TROVATO: giallo · /);
  // L'esempio del compito, scritto come risposta, si rilegge davvero.
  const esempio = testo.match(/«(TROVATO: [^»]+)»/)![1];
  const t = trovatiNellaRisposta(compito({ risposta: esempio }), roster);
  assert.equal(t.length, 1);
  assert.equal(t[0].colore, "giallo");
  assert.match(compitoCaccia("AD"), /@seo · verde/);
  assert.match(compitoPer({ id: "t-abcdef", titolo: "Fai X", perche: "Y", da: null, fonte: "senior", senior: "seo" }), /\(lavoro trovato t-abcdef\)$/);
});

test("la Carta del Dipendente insegna a chiudere con la riga TROVATO che il lettore sa rileggere", () => {
  // La riga del formato di chiusura sta in ogni mansionario: se cambia forma, il lettore smette di vederla.
  const carta = readFileSync(join(QUI, "../../../.claude/agents/seo.md"), "utf8");
  const riga = carta.split("\n").find((r) => r.includes("TROVATO:"));
  assert.ok(riga, "la Carta del seo non ha la riga TROVATO nel formato di chiusura");
  const esempio = riga!.replace(/<colore>/, "verde").replace(/<[^>]+>/g, "Completa la scheda Google di Pane Quotidiano").replace(/\(.*$/, "");
  const t = trovatiNellaRisposta(compito({ risposta: esempio }), roster);
  assert.equal(t.length, 1, `la riga della Carta non si rilegge: «${esempio}»`);
});
