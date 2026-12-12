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
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { leggiSala } from "./ufficio/stato.ts";
import { compitoPerCaccia, MAX_TESTO, preparaCompito, REGOLE } from "./ufficio/compito.ts";
import { motivoOrfano } from "./ufficio/turno.ts";
import {
  cacciaLavori,
  chiusiNellaRisposta,
  compitoCaccia,
  compitoPer,
  E_DI_PROVA,
  leggiEntro,
  leggiRegistro,
  ordinePerData,
  passaggiNelVuoto,
  presiNellaRisposta,
  pulisci,
  promesseDellaRisposta,
  rigaChiuso,
  rigaPreso,
  rigaTrovato,
  aspettaNicola,
  pulisciPerche,
  separaCambia,
  seLoAffidi,
  spiegaLavoro,
  filtraTrovati,
  fraseQuadro,
  quadroTrovati,
  seLoAffidiBreve,
  STANZA_AD,
  rispostaPer,
  rispostaVuota,
  MAX_RISPOSTA,
  TETTO_COMPITO,
  segnoDi,
  trovatiNeiDati,
  trovatiNellaRisposta,
  unisciCompiti,
  applicaSemplici,
  CACCIA,
  leggiSemplici,
  sempliciDaTesto,
  staccaSemplice,
  testoSemplice,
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
  // Il segno sta in testa: il lettore della coda taglia il testo a 280 lettere.
  assert.match(compitoPer({ id: "t-abcdef", titolo: "Fai X", perche: "Y", da: null, fonte: "senior", senior: "seo" }), /^\(lavoro trovato t-abcdef\) /);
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

test("ogni senior della squadra ha la caccia, la riga TROVATO, la scrivania e la parola data nella sua Carta", () => {
  // Un senior nuovo nasce copiando un mansionario: se la copia è di prima del 9/12, non cerca lavoro da solo.
  const cartella = join(QUI, "../../../.claude/agents");
  const senza: string[] = [];
  const nomi = readdirSync(cartella).filter((f) => f.endsWith(".md"));
  for (const f of nomi) {
    const t = readFileSync(join(cartella, f), "utf8");
    const caccia = (t.match(/node cervello\/lavori-trovati\.mjs trova/g) ?? []).length;
    const riga = (t.match(/^ {2}🔎 TROVATO:/gm) ?? []).length;
    // E la scrivania, con la parola data (9/12): il rituale che apre la giornata di un senior vero.
    const scrivania = (t.match(/node cervello\/scrivania\.mjs <tuo-nome>/g) ?? []).length;
    const promessa = (t.match(/node cervello\/lavori-trovati\.mjs prendo <t-id> --entro/g) ?? []).length;
    // E la promessa e la chiusura scritte nella risposta, per i compiti dell'ufficio dove la memoria non si pubblica
    // (collaudi del 9/12): col nome davanti, che nelle stanze decide di chi è la promessa.
    const presoInRisposta = (t.match(/«PRESO: @<tuo-nome> · t-xxxxxx entro AAAA-MM-GG · perché», con un giorno vero da oggi a due mesi/g) ?? []).length;
    const chiusoInRisposta = (t.match(/«CHIUSO: @<tuo-nome> · t-xxxxxx · com'è finita»/g) ?? []).length;
    if (caccia !== 1 || riga !== 1 || scrivania !== 1 || promessa !== 1 || presoInRisposta !== 1 || chiusoInRisposta !== 1)
      senza.push(`${f} (caccia ${caccia}, riga ${riga}, scrivania ${scrivania}, promessa ${promessa}, PRESO ${presoInRisposta}, CHIUSO ${chiusoInRisposta})`);
  }
  assert.ok(nomi.length >= 100, `la squadra ha solo ${nomi.length} mansionari: la cartella è quella giusta?`);
  assert.deepEqual(senza, [], `senior senza la caccia al lavoro: ${senza.join(", ")}`);
});

// ─── Le prove del collaudo del 9/12: le strade vere, passando dal lettore della coda ───

const SQUADRA = { stanze: [{ titolo: "Crescita", membri: ROSTER.map((nome) => ({ nome })) }] };
/** La riga della coda come la scrive il Pannello e la rilegge la rotta: preparaCompito → riga → compitoPerCaccia. */
function rigaDellaCoda(senior: string, testo: string, x: { stato?: string; risultato?: string | null; aggiornato?: string } = {}): CompitoMinimo {
  const pronto = preparaCompito({ senior, testo }, SQUADRA, new Date("2026-12-09T09:00:00Z"));
  assert.ok(pronto.ok, "il compito di prova non è partito");
  const quando = x.aggiornato ?? "2026-12-09T09:30:00Z";
  const c = compitoPerCaccia({ id: "r1", created_at: "2026-12-09T09:00:00Z", updated_at: quando, stato: x.stato ?? "in_attesa", richiesta: pronto.richiesta, risultato: x.risultato ?? null });
  assert.ok(c, "la riga non si rilegge come compito dell'ufficio");
  return c!;
}

test("un lavoro lungo affidato dall'ufficio risulta affidato, anche passando dal lettore vero della coda", () => {
  const perche = "Voto medio delle recensioni sotto 3,5 su 5: Pane Quotidiano (3,2), Bottega Rossi (3,1), Fiori di Lu (3,4). Il dato è del 9/12, letto dal marketplace.";
  const a = rigaTrovato({ senior: "customer-success", titolo: "Recupera i clienti scontenti di tre negozi del centro", perche, colore: "giallo", quando: "2026-12-08 10:00", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  assert.ok(l0.compito.length > 280, "la prova deve usare un testo più lungo del taglio del lettore");
  // Appena mandato il compito è «in_attesa»: già lì non si deve poter affidare una seconda volta.
  assert.equal(cacciaLavori({ ...base, compiti: [rigaDellaCoda("customer-success", l0.compito)] }).lavori[0].stato, "affidato");
  assert.equal(cacciaLavori({ ...base, compiti: [rigaDellaCoda("customer-success", l0.compito, { stato: "in_corso" })] }).lavori[0].stato, "affidato");
});

test("una risposta corta con due righe TROVATO dà due lavori, anche passando dal lettore vero della coda", () => {
  const risultato = "TROVATO: giallo · Chiama il fornaio per confermare l'ordine — ordine fermo da 3 giorni nel database\nTROVATO: verde · Aggiorna gli orari di Natale sulla vetrina — mancano dal 1/12, visti oggi\nChi ci ha lavorato: seo";
  assert.ok(risultato.length < 400, "la prova deve usare una risposta sotto i 400 caratteri");
  const c = rigaDellaCoda("seo", "cerca lavoro", { stato: "fatto", risultato });
  const t = trovatiNellaRisposta(c, roster);
  assert.equal(t.length, 2);
  assert.deepEqual(t.map((x) => x.colore), ["giallo", "verde"]);
  assert.ok(!t[0].perche.includes("TROVATO"), "le due righe non si fondono");
});

test("un lavoro chiuso e poi ritrovato si riapre", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Rispondi alle recensioni nuove", perche: "3 recensioni senza risposta su Google, viste l'1/12", colore: "verde", quando: "2026-12-01 10:00", roster });
  const chiuso = rigaChiuso({ senior: "seo", id: a.id, esito: "fatto: risposte scritte", quando: "2026-12-02 10:00" });
  const b = rigaTrovato({ senior: "seo", titolo: "Rispondi alle recensioni nuove", perche: "2 recensioni nuove senza risposta, viste l'8/12", colore: "verde", quando: "2026-12-08 10:00", roster });
  assert.equal(a.id, b.id, "stesso lavoro, stesso segno");
  const solo = cacciaLavori({ roster: ROSTER, registro: [a.riga, chiuso].join("\n"), sala: [], compiti: [], marketplace: null, aIso, adesso });
  assert.equal(solo.lavori[0].stato, "chiuso");
  const r = cacciaLavori({ roster: ROSTER, registro: [a.riga, chiuso, b.riga].join("\n"), sala: [], compiti: [], marketplace: null, aIso, adesso });
  assert.equal(r.lavori[0].stato, "nuovo");
  assert.equal(Date.parse(r.lavori[0].quando), Date.parse(aIso("2026-12-08 10:00")), "è trovato da quando è ricomparso");
  assert.match(r.lavori[0].perche, /2 recensioni nuove/, "il perché è quello nuovo, non quello già chiuso");
  // Tutto nello stesso minuto (trova, chiudi, ritrova dal programma): vale l'ordine delle righe.
  const svelto = rigaChiuso({ senior: "seo", id: a.id, esito: "fatto", quando: "2026-12-01 10:00" });
  assert.equal(cacciaLavori({ roster: ROSTER, registro: [a.riga, svelto, a.riga].join("\n"), sala: [], compiti: [], marketplace: null, aIso, adesso }).lavori[0].stato, "nuovo");
  assert.equal(cacciaLavori({ roster: ROSTER, registro: [a.riga, svelto].join("\n"), sala: [], compiti: [], marketplace: null, aIso, adesso }).lavori[0].stato, "chiuso");
  // Il compito che lo aveva fatto PRIMA della chiusura non lo segna «fatto» di nuovo.
  const vecchio = compito({ testo: compitoPer({ ...r.lavori[0] }), stato: "fatto", esito: "fatto", aggiornato: "2026-12-01T18:00:00Z" });
  assert.equal(cacciaLavori({ roster: ROSTER, registro: [a.riga, chiuso, b.riga].join("\n"), sala: [], compiti: [vecchio], marketplace: null, aIso, adesso }).lavori[0].stato, "nuovo");
});

test("un negozio di prova resta fuori anche quando la parola è in fondo al nome", () => {
  for (const n of ["PROVA - Raquel Cafè", "Panificio Demo", "Bar Test", "negozio (prova)"]) assert.ok(E_DI_PROVA(n), n);
  for (const n of ["Testoni Pasticceria", "Improvviso Bistrot", "Pane Quotidiano", "Demolizioni Rossi"]) assert.ok(!E_DI_PROVA(n), n);
});

test("le righe TROVATO si leggono in tutte le forme vere, e «niente» non è un lavoro", () => {
  const leggi = (risposta: string) => trovatiNellaRisposta(compito({ risposta }), roster);
  for (const r of ["🔎 TROVATO: «niente»", "TROVATO: (niente)", 'TROVATO: "niente"', "TROVATO: non ho trovato niente che valga", "TROVATO: niente — il campo è in ordine"]) assert.equal(leggi(r).length, 0, r);
  const numerata = leggi("1. TROVATO: giallo · Chiama il fornaio per l'ordine — fermo da 3 giorni nel database");
  assert.equal(numerata.length, 1, "la riga numerata si legge");
  const emoji = leggi("TROVATO: 🟡 giallo · Chiama il fornaio per l'ordine — fermo da 3 giorni nel database");
  assert.equal(emoji[0].colore, "giallo");
  assert.ok(!/giallo|🟡/.test(emoji[0].titolo), `il colore non resta nel titolo: «${emoji[0].titolo}»`);
  // Senza colore è giallo; senza perché non è un lavoro trovato (le stesse soglie del registro).
  assert.equal(leggi("TROVATO: Chiama il fornaio per l'ordine — fermo da 3 giorni nel database")[0].colore, "giallo");
  assert.equal(leggi("TROVATO: verde · Chiama il fornaio per l'ordine").length, 0);
  // Un @nome fuori squadra non diventa un senior: il lavoro resta a chi ha risposto.
  assert.equal(leggi("TROVATO: @mago · verde · Chiama il fornaio per l'ordine — fermo da 3 giorni nel database")[0].senior, "seo");
});

test("il registro rifiuta i percorsi nel titolo, anche di script e pagine", () => {
  for (const titolo of ["Sistema cervello/giro.sh che si ferma", "Rifai la pagina /negozi/pane del sito", "Apri https://mycity.it per vedere"])
    assert.throws(() => rigaTrovato({ senior: "seo", titolo, perche: "visto il 9/12 nei log del sito", colore: "verde", quando: "2026-12-09 10:00", roster }), /a voce/, titolo);
});

test("i conti per colore contano solo i lavori da affidare, e un passaggio a se stessi o nel futuro non conta", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google", perche: "mancano orari e foto, vista il 9/12", colore: "rosso", quando: "2026-12-08 10:00", roster });
  const chiuso = rigaChiuso({ senior: "seo", id: a.id, esito: "fatto", quando: "2026-12-09 09:00" });
  const r = cacciaLavori({ roster: ROSTER, registro: [a.riga, chiuso].join("\n"), sala: [], compiti: [], marketplace: null, aIso, adesso });
  assert.deepEqual(r.conteggi.perColore, { rosso: 0, giallo: 0, verde: 0 });
  const sala = leggiSala(
    ["- 2026-12-05 10:00 · @seo · PASSO-A · @seo · promemoria per me stesso", "- 2026-12-20 10:00 · @seo · PASSO-A · @tech · scritto con la data sbagliata"].join("\n"),
    "cartellino",
  );
  assert.equal(passaggiNelVuoto(sala, roster, aIso, adesso).length, 0);
});

// ─── Le prove del secondo collaudo (9/12) ───

test("i compiti per un senior, per l'AD e per una stanza chiedono di ricopiare le righe TROVATO e PRESO", () => {
  const stanza = SQUADRA.stanze[0].titolo;
  for (const corpo of [{ senior: "seo", testo: "guarda le schede" }, { senior: "AD", testo: "guarda le schede" }, { stanza, testo: "guarda le schede" }]) {
    const p = preparaCompito(corpo, SQUADRA, new Date("2026-12-09T09:00:00Z"));
    assert.ok(p.ok, `il compito ${JSON.stringify(corpo)} non è partito`);
    assert.match(p.richiesta, /«TROVATO: …», «PRESO: …» o «CHIUSO: …», ricopiale tali e quali/, JSON.stringify(corpo));
    assert.match(p.richiesta, /col nome del senior dopo i due punti se manca/, JSON.stringify(corpo));
    assert.match(p.richiesta, /«CHIUSO: @seo · …»/, JSON.stringify(corpo));
    assert.match(p.richiesta, /PRESO: @nome · t-xxxxxx entro AAAA-MM-GG · perché», con un giorno vero da oggi a due mesi/, JSON.stringify(corpo));
    assert.match(p.richiesta, /CHIUSO: @nome · t-xxxxxx · com'è finita/, JSON.stringify(corpo));
  }
});

test("una promessa scritta nella risposta di un compito arriva nella casella, con le regole del comando", () => {
  const t = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "visto il 1/12 sui dati veri, 3 casi", colore: "giallo", quando: "2026-12-01 10:00", roster });
  const risposta = (r: string, x: Partial<CompitoMinimo> = {}) => compito({ id: "c9", aggiornato: "2026-12-08T10:00:00Z", testo: "cerca lavoro", risposta: r, ...x });
  const giro = (c: CompitoMinimo) => cacciaLavori({ roster: ROSTER, registro: t.riga, sala: [], compiti: [c], marketplace: null, aIso, adesso }).lavori[0];
  const l = giro(risposta(`Fatto il giro.\nPRESO: ${t.id} entro 2026-12-20 · aspetto le foto del forno`));
  assert.equal(l.stato, "preso");
  assert.deepEqual([l.promessa?.entro, l.promessa?.chi, l.promessa?.motivo], ["2026-12-20", "seo", "aspetto le foto del forno"]);
  // Anche in grassetto, numerata o con il nome davanti.
  assert.equal(presiNellaRisposta(risposta(`1. **PRESO:** @seo · ${t.id} · entro 2026-12-20`), roster).length, 1);
  // Le regole di `prendo`, contate dal giorno della risposta (8/12): passato, oltre 60 giorni, giorno inesistente, segno sbagliato.
  for (const r of [`PRESO: ${t.id} entro 2026-12-07`, `PRESO: ${t.id} entro 2027-02-07`, `PRESO: ${t.id} entro 2026-02-30`, "PRESO: t-12 entro 2026-12-20", "PRESO: t-xxxxxx entro AAAA-MM-GG · perché"])
    assert.equal(presiNellaRisposta(risposta(r), roster).length, 0, r);
  // Un compito affidato (porta il segno) che risponde «PRESO» ha preso il lavoro, non l'ha fatto.
  const affidato = giro(risposta(`PRESO: ${t.id} entro 2026-12-20 · serve la foto`, { testo: compitoPer({ ...t, senior: "seo", titolo: "Completa la scheda Google del forno", perche: "x", da: null, fonte: "senior" }) }));
  assert.equal(affidato.stato, "preso");
  // Senza la riga PRESO, lo stesso compito finito resta «fatto».
  assert.equal(giro(risposta("Fatto, scheda completata.", { testo: compitoPer({ id: t.id, senior: "seo", titolo: "Completa la scheda Google del forno", perche: "x", da: null, fonte: "senior" }) })).stato, "fatto");
  // E passa dal lettore vero della coda.
  const vero = rigaDellaCoda("seo", "guarda le schede", { stato: "fatto", risultato: `Ecco.\nPRESO: ${t.id} entro 2026-12-20 · aspetto le foto`, aggiornato: "2026-12-09T09:30:00Z" });
  assert.equal(presiNellaRisposta(vero, roster)[0]?.entro, "2026-12-20");
  assert.ok(rigaPreso, "il comando e la risposta usano le stesse regole");
});

test("«nessuna novità», «nessun nuovo lavoro» e la riga modello ricopiata non sono lavori", () => {
  const r = [
    "TROVATO: nessuna novità — oggi i numeri del mio campo sono fermi come ieri",
    "TROVATO: Nessun nuovo lavoro — ho guardato le sentinelle e sono tutte verdi",
    "  🔎 TROVATO: <colore> · <un lavoro che hai visto da fare e nessuno ti ha chiesto, con un verbo> — <perché, con un numero e la fonte> (una riga per lavoro, oppure «niente»)",
  ].join("\n");
  assert.deepEqual(trovatiNellaRisposta(compito({ risposta: r }), roster), []);
});

test("oltre i 15 prodotti elencati, il conto delle scorte a zero viene dal totale", () => {
  const scorteZero = Array.from({ length: 15 }, (_, i) => ({ nome: `Prodotto ${i + 1}` }));
  const d = trovatiNeiDati({ negozi: [], scorteZero, scorteTotale: 22 });
  const s = d.find((x) => /scort|finit|magazzino/i.test(x.titolo + x.perche));
  assert.ok(s, "nessun lavoro sulle scorte");
  assert.match(s!.titolo + " " + s!.perche, /22/);
  assert.match(s!.perche, /e altri 17\./, "5 nomi mostrati su 22");
});

test("una riga del registro senza colore è gialla", () => {
  const r = leggiRegistro("- 2026-12-01 10:00 · @seo · TROVATO · Completa la scheda Google del forno — visto il 1/12 sui dati veri, 3 casi", roster, aIso);
  assert.equal(r.trovati[0]?.colore, "giallo");
});

// ─── Le prove del terzo collaudo (9/12): le promesse scritte dentro i compiti ───

const T = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "visto il 2/12 sui dati veri, 3 campi vuoti", colore: "giallo", quando: "2026-12-02 10:00", roster });
const AFFIDO = compitoPer({ id: T.id, senior: "seo", titolo: "Completa la scheda Google del forno", perche: "x", da: null, fonte: "senior" });
/** Un compito partito `creato`, finito mezz'ora dopo, con la risposta `r`. */
const nelCompito = (id: string, creato: string, r: string, x: Partial<CompitoMinimo> = {}) =>
  compito({ id, creato, aggiornato: new Date(Date.parse(creato) + 30 * 60_000).toISOString(), testo: "cerca lavoro", risposta: r, ...x });
const giroDel = (compiti: CompitoMinimo[], quando = adesso, registro = T.riga) =>
  cacciaLavori({ roster: ROSTER, registro, sala: [], compiti, marketplace: null, aIso, adesso: quando });

test("la data della riga PRESO si legge come la scrive una persona: «entro il», 20/12, «20 dicembre», e l'anno dopo", () => {
  const oggi = "2026-12-08";
  const casi: [string, string | null][] = [
    ["t-6f152d entro 2026-12-20 · aspetto le foto", "2026-12-20"],
    ["t-6f152d entro il 2026-12-20 · aspetto le foto", "2026-12-20"],
    ["t-6f152d entro: 20/12", "2026-12-20"],
    ["t-6f152d entro il 20/12/2026", "2026-12-20"],
    ["t-6f152d entro 20/12/26", "2026-12-20"],
    ["t-6f152d entro il 20 dicembre", "2026-12-20"],
    ["t-6f152d entro il 5 gennaio · dopo le feste", "2027-01-05"],
    ["t-6f152d entro 5/1", "2027-01-05"],
    ["t-6f152d entro 30/02", null],
    ["t-6f152d entro domani", null],
  ];
  for (const [r, atteso] of casi) assert.equal(leggiEntro(r, oggi).entro, atteso, r);
  assert.deepEqual(leggiEntro("t-6f152d · aspetto le foto", oggi), { entro: null, scritto: null });
  assert.equal(leggiEntro("t-6f152d entro domani · x", oggi).scritto, "domani");
  // Un giorno di novembre scritto a dicembre è passato, non «l'anno prossimo»: oltre i 60 giorni resta quest'anno.
  assert.equal(leggiEntro("t-6f152d entro 5/11", oggi).entro, "2026-11-05");
});

test("una riga PRESO col segno non porta mai il lavoro affidato a «fatto», anche quando la sua data non vale", () => {
  const affidato = (id: string, creato: string, r: string) => nelCompito(id, creato, r, { testo: AFFIDO });
  const casi: [string, string, RegExp | null][] = [
    [`PRESO: ${T.id} entro il 2026-12-20 · aspetto le foto`, "2026-12-08T09:00:00Z", null],
    [`PRESO: ${T.id} entro 20/12 · aspetto le foto`, "2026-12-08T09:00:00Z", null],
    [`PRESO: ${T.id} entro 2027-02-15 · rifaccio il catalogo`, "2026-12-08T09:00:00Z", /troppi/],
    // Partito alle 00:10 del 10/12 a Piacenza: il 9/12 è già passato.
    [`PRESO: ${T.id} entro 2026-12-09`, "2026-12-09T23:10:00Z", /passato/],
    [`seo: PRESO: ${T.id} entro 2027-02-15`, "2026-12-08T09:00:00Z", /troppi/],
    ["`PRESO: " + T.id + " entro 2027-02-15`", "2026-12-08T09:00:00Z", /troppi/],
    [`PRESO: ${T.id.toUpperCase()} entro 2027-02-15`, "2026-12-08T09:00:00Z", /troppi/],
    [`PRESO: ${T.id} entro domani`, "2026-12-08T09:00:00Z", /non si legge/],
    [`PRESO: ${T.id} · aspetto le foto`, "2026-12-08T09:00:00Z", /manca la data/],
  ];
  for (const [r, creato, rifiuto] of casi) {
    const l = giroDel([affidato("a1", creato, r)], Date.parse("2026-12-10T12:00:00Z")).lavori[0];
    assert.equal(l.stato, "preso", r);
    if (rifiuto) {
      assert.equal(l.promessa, null, r);
      assert.match(l.promessaNonValida?.perche ?? "", rifiuto, r);
      assert.equal(l.promessaNonValida?.chi, "seo", r);
    } else {
      assert.equal(l.promessa?.entro, "2026-12-20", r);
      assert.equal(l.promessaNonValida, null, r);
    }
  }
  const c = giroDel([affidato("a1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2027-02-15`)], Date.parse("2026-12-10T12:00:00Z"));
  assert.equal(c.conteggi.presi, 1);
  assert.equal(c.conteggi.fatti, 0);
  // Le rifiutate escono con il perché; le valide restano quelle di prima.
  const { valide, rifiutate } = promesseDellaRisposta(affidato("a1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2027-02-15`), roster);
  assert.deepEqual([valide.length, rifiutate.length, rifiutate[0]?.id], [0, 1, T.id]);
});

test("un lavoro preso in un compito si chiude con la riga CHIUSO, anche continuando la stessa chat", () => {
  // 2/12 trovato (nel registro), 8/12 affidato e preso per il 12/12, 11/12 la chat continua: il compito non porta il segno.
  const preso = nelCompito("c1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-12 · aspetto le foto`, { testo: AFFIDO });
  const quattordici = Date.parse("2026-12-14T12:00:00Z");
  const senza = giroDel([preso, nelCompito("c2", "2026-12-11T09:00:00Z", "Fatto: scheda Google completata.")], quattordici);
  assert.deepEqual([senza.lavori[0].stato, senza.lavori[0].promessa?.ritardo, senza.conteggi.inRitardo], ["preso", 2, 1]);
  const col = giroDel([preso, nelCompito("c2", "2026-12-11T09:00:00Z", `Fatto.\n**CHIUSO:** @seo · ${T.id} · scheda Google completata`)], quattordici);
  const l = col.lavori[0];
  assert.deepEqual([l.stato, l.esito, l.promessa?.ritardo, col.conteggi.inRitardo], ["chiuso", "scheda Google completata", 0, 0]);
  // Chiuso dopo la data: il ritardo si conta dal giorno della chiusura.
  const tardi = giroDel([preso, nelCompito("c3", "2026-12-14T09:00:00Z", `CHIUSO: ${T.id}`)], quattordici).lavori[0];
  assert.deepEqual([tardi.stato, tardi.promessa?.ritardo, tardi.esito], ["chiuso", 2, "chiuso nel compito, senza dire com'è finita"]);
  // La riga modello ricopiata non chiude niente.
  assert.deepEqual(chiusiNellaRisposta(nelCompito("c4", "2026-12-11T09:00:00Z", "CHIUSO: @nome · t-xxxxxx · com'è finita")), []);
  // Ritrovato dopo la chiusura, si riapre come prima.
  const ancora = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "di nuovo 2 campi vuoti il 13/12", colore: "giallo", quando: "2026-12-13 10:00", roster });
  assert.equal(giroDel([preso, nelCompito("c2", "2026-12-11T09:00:00Z", `CHIUSO: ${T.id} · fatto`)], quattordici, [T.riga, ancora.riga].join("\n")).lavori[0].stato, "nuovo");
});

test("nelle stanze e nei compiti all'AD la promessa va al senior col nome davanti; senza nome, a chi deve fare il lavoro", () => {
  const r = (chi: string, squadra: boolean, riga: string) => giroDel([nelCompito("s1", "2026-12-08T09:00:00Z", riga, { chi, squadra })]).lavori[0].promessa?.chi;
  assert.equal(r("Crescita", true, `PRESO: @tech · ${T.id} entro 2026-12-20 · lo faccio io`), "tech");
  assert.equal(r("AD", false, `PRESO: @tech · ${T.id} entro 2026-12-20`), "tech");
  assert.equal(r("AD", false, `tech: PRESO: ${T.id} entro 2026-12-20`), "tech");
  // Senza nome, in una stanza o all'AD, è di chi deve fare il lavoro (il seo), non dell'AD.
  assert.equal(r("Crescita", true, `PRESO: ${T.id} entro 2026-12-20`), "seo");
  assert.equal(r("AD", false, `PRESO: ${T.id} entro 2026-12-20`), "seo");
  // In un compito a un senior, il nome davanti vince sul senior del compito.
  assert.equal(r("seo", false, `PRESO: @tech · ${T.id} entro 2026-12-20`), "tech");
  assert.equal(r("seo", false, `PRESO: ${T.id} entro 2026-12-20`), "seo");
  // Un nome che non è della squadra non conta.
  assert.equal(r("AD", false, `PRESO: @mago · ${T.id} entro 2026-12-20`), "seo");
});

test("due righe PRESO nella stessa risposta non spostano la data; una data cambiata senza motivo non vale", () => {
  const due = giroDel([nelCompito("d1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-15\nPRESO: ${T.id} entro 2026-12-18 · meglio dopo il fornaio`)]).lavori[0];
  assert.deepEqual([due.promessa?.entro, due.promessa?.spostata], ["2026-12-18", 0]);
  const prima = nelCompito("d1", "2026-12-05T09:00:00Z", `PRESO: ${T.id} entro 2026-12-15 · aspetto le foto`);
  const senzaMotivo = giroDel([prima, nelCompito("d2", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-22`)]).lavori[0];
  assert.deepEqual([senzaMotivo.promessa?.entro, senzaMotivo.promessa?.spostata], ["2026-12-15", 0]);
  assert.match(senzaMotivo.promessaNonValida?.perche ?? "", /hai spostato la data dal 15\/12 al 22\/12 senza dire perché/);
  const conMotivo = giroDel([prima, nelCompito("d2", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-22 · il fornaio rientra il 20`)]).lavori[0];
  assert.deepEqual([conMotivo.promessa?.entro, conMotivo.promessa?.spostata, conMotivo.promessaNonValida], ["2026-12-22", 1, null]);
  // La stessa data ripetuta non è uno spostamento, e non serve il motivo.
  const uguale = giroDel([prima, nelCompito("d2", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-15`)]).lavori[0];
  assert.deepEqual([uguale.promessa?.spostata, uguale.promessaNonValida], [0, null]);
  // Vale anche per il registro: `prendo` non vede la promessa del compito, la seconda senza motivo non sposta la data.
  const daRiga = rigaPreso({ senior: "seo", id: T.id, entro: "2026-12-22", quando: "2026-12-08 10:00", oggi: "2026-12-08", roster });
  const mista = giroDel([prima], adesso, [T.riga, daRiga].join("\n")).lavori[0];
  assert.deepEqual([mista.promessa?.entro, Boolean(mista.promessaNonValida)], ["2026-12-15", true]);
});

test("una data spostata il giorno stesso della scadenza non è mancata; quella spostata il giorno dopo sì, a Piacenza", () => {
  const prima = nelCompito("g1", "2026-12-05T09:00:00Z", `PRESO: ${T.id} entro 2026-12-12 · aspetto le foto`);
  // Il nuovo compito parte alle 23:30 del 12/12 a Piacenza: è ancora il 12.
  const stessoGiorno = giroDel([prima, nelCompito("g2", "2026-12-12T22:30:00Z", `PRESO: ${T.id} entro 2026-12-16 · il fornaio è chiuso`)], Date.parse("2026-12-13T12:00:00Z")).lavori[0];
  assert.equal(stessoGiorno.promessa?.saltate, 0);
  // Alle 00:30 del 13/12 a Piacenza (23:30 del 12 a Londra) la data è già passata.
  const giornoDopo = giroDel([prima, nelCompito("g2", "2026-12-12T23:30:00Z", `PRESO: ${T.id} entro 2026-12-16 · il fornaio è chiuso`)], Date.parse("2026-12-13T12:00:00Z")).lavori[0];
  assert.equal(giornoDopo.promessa?.saltate, 1);
});

test("«nessuna opportunità nuova», «tutto in ordine» e le altre frasi del niente non sono lavori; un lavoro vero sì", () => {
  const r = [
    "TROVATO: Nessuna opportunità nuova — il campo è fermo",
    "TROVATO: Nessun intervento necessario — le schede sono complete",
    "TROVATO: Non c'è niente da segnalare — ho guardato tutto",
    "TROVATO: Tutto in ordine nel mio campo — le sentinelle sono verdi",
    "TROVATO: giallo · Rifai le foto di Natale di Pane Quotidiano — 0 su 12 prodotti hanno la foto, catalogo del 9/12",
  ].join("\n");
  const t = trovatiNellaRisposta(compito({ risposta: r }), roster);
  assert.deepEqual(t.map((x) => x.titolo), ["Rifai le foto di Natale di Pane Quotidiano"]);
});

test("la riga PRESO e la riga CHIUSO della Carta, ricopiate in una risposta, si rileggono", () => {
  const carta = readFileSync(join(QUI, "../../../.claude/agents/seo.md"), "utf8");
  const preso = carta.match(/«(PRESO: @<tuo-nome> · t-xxxxxx entro AAAA-MM-GG · perché)»/)?.[1];
  const chiuso = carta.match(/«(CHIUSO: @<tuo-nome> · t-xxxxxx · com'è finita)»/)?.[1];
  assert.ok(preso && chiuso, "la Carta del seo non ha le righe PRESO e CHIUSO col nome");
  const vero = (x: string) => x.replace("<tuo-nome>", "seo").replace("t-xxxxxx", T.id).replace("AAAA-MM-GG", "2026-12-20").replace("perché", "aspetto le foto").replace("com'è finita", "scheda completata");
  const c = nelCompito("v1", "2026-12-08T09:00:00Z", `${vero(preso!)}\n`, { chi: "AD" });
  assert.deepEqual(presiNellaRisposta(c, roster).map((p) => [p.chi, p.entro, p.motivo]), [["seo", "2026-12-20", "aspetto le foto"]]);
  assert.equal(chiusiNellaRisposta(nelCompito("v2", "2026-12-10T09:00:00Z", vero(chiuso!)))[0]?.esito, "scheda completata");
});

test("una riga PRESO con un'emoji, un titolo o il nome in grassetto davanti si legge; una che non si legge non porta mai a «fatto»", () => {
  const affidato = (r: string, x: Partial<CompitoMinimo> = {}) => nelCompito("e1", "2026-12-08T09:00:00Z", r, { testo: AFFIDO, ...x });
  const giro = (r: string, x: Partial<CompitoMinimo> = {}) => giroDel([affidato(r, x)], Date.parse("2026-12-10T12:00:00Z"));
  // La Carta chiude ogni risposta con righe che hanno un'emoji davanti: il modello la mette anche davanti a PRESO.
  const leggibili = [
    `📌 PRESO: ${T.id} entro 2026-12-20 · aspetto le foto`,
    `🤝 PRESO: @seo · ${T.id} entro 2026-12-20`,
    `⏳ PRESO: ${T.id} entro 2026-12-20`,
    `- ✅ PRESO: ${T.id} entro 2026-12-20`,
    `### PRESO: ${T.id} entro 2026-12-20`,
    `**seo**: PRESO: ${T.id} entro 2026-12-20`,
    `PRESO ${T.id} entro 2026-12-20`,
    `PRESO — ${T.id} entro 2026-12-20`,
    `_PRESO_: ${T.id} entro 2026-12-20`,
    `PRESA: ${T.id} entro 2026-12-20`,
    `Preso: ${T.id} entro 2026-12-20`,
    `| PRESO | ${T.id} | entro 2026-12-20 |`,
  ];
  for (const r of leggibili) {
    const c = giro(r);
    assert.deepEqual([c.lavori[0].stato, c.lavori[0].promessa?.entro, c.lavori[0].promessa?.chi, c.conteggi.fatti], ["preso", "2026-12-20", "seo", 0], r);
  }
  // Le forme che il lettore non sa leggere: il lavoro resta preso, con la riga da riscrivere, mai «fatto».
  const illeggibili = [`Ho preso ${T.id}: lo finisco entro il 20/12`, `| seo | PRESO | ${T.id} | entro 2026-12-20 |`, `Il lavoro ${T.id} l'ho PRESO io, entro venerdì`, `Presa in carico: ${T.id} entro 2026-12-20`, `Ho preso ${T.id.toUpperCase()}: lo finisco entro il 20/12`];
  for (const r of illeggibili) {
    const c = giro(r);
    const l = c.lavori[0];
    assert.deepEqual([l.stato, l.promessa, c.conteggi.fatti], ["preso", null, 0], r);
    assert.match(l.promessaNonValida?.perche ?? "", /scrivila come «PRESO: @nome · t-[0-9a-f]{6} entro/, r);
    assert.equal(l.promessaNonValida?.chi, "seo", r);
  }
  // Una risposta che non parla di prenderlo resta «fatto», come prima.
  assert.equal(giro("Fatto: scheda completata, 3 campi su 3.").lavori[0].stato, "fatto");
});

test("una riga CHIUSO con un'emoji o il grassetto davanti chiude; la parola «preso» dentro una chiusura non la rovina", () => {
  const preso = nelCompito("c1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-12 · aspetto le foto`, { testo: AFFIDO });
  const quattordici = Date.parse("2026-12-14T12:00:00Z");
  for (const r of [`✅ CHIUSO: @seo · ${T.id} · scheda completata`, `- ✅ CHIUSO: @seo · ${T.id} · scheda completata`, `**CHIUSO** ${T.id} · scheda completata`, `Chiuso: ${T.id} · scheda completata`, `🏁 CHIUSA: @seo · ${T.id} · scheda completata`]) {
    const l = giroDel([preso, nelCompito("c2", "2026-12-11T09:00:00Z", r)], quattordici).lavori[0];
    assert.deepEqual([l.stato, l.esito, l.promessa?.ritardo], ["chiuso", "scheda completata", 0], r);
  }
  const conParola = giroDel([preso, nelCompito("c2", "2026-12-11T09:00:00Z", `CHIUSO: @seo · ${T.id} · preso e finito in due giorni`)], quattordici).lavori[0];
  assert.deepEqual([conParola.stato, conParola.promessaNonValida], ["chiuso", null]);
});

test("una seconda promessa con «· entro» e senza motivo è una data spostata senza dire perché", () => {
  const prima = nelCompito("d1", "2026-12-05T09:00:00Z", `PRESO: ${T.id} entro 2026-12-15 · aspetto le foto`);
  const l = giroDel([prima, nelCompito("d2", "2026-12-08T09:00:00Z", `PRESO: ${T.id} · entro 2026-12-22`)]).lavori[0];
  assert.deepEqual([l.promessa?.entro, l.promessa?.spostata], ["2026-12-15", 0]);
  assert.match(l.promessaNonValida?.perche ?? "", /senza dire perché/);
});

test("la riga da riscrivere sparisce quando il lavoro si chiude, e non torna quando il lavoro si riapre", () => {
  const male = nelCompito("m1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2027-03-01 · rifaccio tutto`, { testo: AFFIDO });
  const chiude = nelCompito("m2", "2026-12-11T09:00:00Z", `CHIUSO: @seo · ${T.id} · fatto`);
  const quattordici = Date.parse("2026-12-14T12:00:00Z");
  assert.ok(giroDel([male], quattordici).lavori[0].promessaNonValida, "prima della chiusura la riga va riscritta");
  const chiuso = giroDel([male, chiude], quattordici).lavori[0];
  assert.deepEqual([chiuso.stato, chiuso.promessaNonValida], ["chiuso", null]);
  const ancora = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "di nuovo 2 campi vuoti il 13/12", colore: "giallo", quando: "2026-12-13 10:00", roster });
  const riaperto = giroDel([male, chiude], quattordici, [T.riga, ancora.riga].join("\n")).lavori[0];
  assert.deepEqual([riaperto.stato, riaperto.promessaNonValida], ["nuovo", null]);
});

test("in una stanza, la riga da riscrivere senza nome va a chi deve fare il lavoro, non sparisce", () => {
  const l = giroDel([nelCompito("s1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2027-03-01`, { chi: "Crescita", squadra: true })]).lavori[0];
  assert.equal(l.promessaNonValida?.chi, "seo");
});

// ─── Le prove del quinto collaudo (9/12): la rete scambiava una frase normale per una promessa ───

const T2 = rigaTrovato({ senior: "seo", titolo: "Rifai le foto dei dolci di Natale", perche: "0 foto di stagione su 12 prodotti, catalogo del 2/12", colore: "verde", quando: "2026-12-02 11:00", roster });
const DUE = [T.riga, T2.riga].join("\n");
const lavoroDi = (k: ReturnType<typeof giroDel>, id: string) => k.lavori.find((l) => l.id === id)!;

test("un compito affidato e finito resta «fatto» anche se la risposta dice «preso» in una frase qualunque", () => {
  const frasi = [
    `Ho preso in carico il lavoro ${T.id} e l'ho completato: la scheda ora ha orari e 6 foto.`,
    `Scheda completata.\n\n✅ FATTO: ${T.id} preso e completato — scheda Google aggiornata con orari e 6 foto`,
    `Lavoro ${T.id}: preso e chiuso, scheda completata.`,
    `Ho preso le 6 foto dal profilo Instagram del forno e le ho messe sulla scheda (${T.id}). Fatto.`,
    `Presa visione del lavoro ${T.id}: completato, scheda con orari e 6 foto.`,
    `Il seo ha preso il lavoro trovato ${T.id} e l'ha finito oggi: scheda con orari e 6 foto.`,
    `Il lavoro ${T.id} non l'ho preso io: l'ha finito il tech, entro ieri sera era pronto.`,
    `Scheda completata.\n🔎 TROVATO: verde · Aggiungi i prodotti di Natale — dal lavoro ${T.id} preso l'8/12, entro gennaio servono 12 prodotti di stagione`,
  ];
  for (const r of frasi) {
    const l = lavoroDi(giroDel([nelCompito("a1", "2026-12-08T10:00:00Z", r, { testo: AFFIDO })]), T.id);
    assert.deepEqual([l.stato, l.promessaNonValida], ["fatto", null], r);
  }
});

test("un lavoro mai preso resta nuovo quando una risposta dice che non l'ha preso, e la spiegazione non accende il rosso", () => {
  const frasi: [string, Partial<CompitoMinimo>][] = [
    [`Non riscrivo ${T2.id}: è già nella mia scrivania, non ancora preso.\nTROVATO: niente — il campo è fermo`, { testo: compitoCaccia("seo") }],
    [`Fatto il report SEO di dicembre.\nIl lavoro ${T2.id} non l'ho preso: tocca al reparto foto, entro domani lo passo.`, { testo: "Fai il report SEO di dicembre" }],
    [`Il gruppo ha diviso il lavoro.\nNota: ${T2.id} non è ancora stato preso da nessuno.`, { chi: "Crescita", squadra: true, testo: "Fate il punto sui lavori aperti" }],
    [`Non ho mai preso ${T2.id}: non c'è nessuna promessa da riscrivere, entro oggi ve lo confermo.`, { testo: "La scrivania dice di riscrivere la promessa: perché?" }],
    // Senza il segno nel compito, nemmeno una frase con «preso» ed «entro» diventa una promessa da riscrivere.
    [`Promessa aperta: ${T2.id} preso, entro il 20/12.`, { testo: "Fai il report SEO di dicembre" }],
  ];
  for (const [r, x] of frasi) {
    const k = giroDel([nelCompito("b1", "2026-12-08T10:00:00Z", r, x)], adesso, DUE);
    const l = lavoroDi(k, T2.id);
    assert.deepEqual([l.stato, l.promessaNonValida, k.conteggi.presi], ["nuovo", null, 0], r);
  }
});

test("una promessa valida citata in prosa in un altro compito resta valida, senza riga da riscrivere", () => {
  const p = nelCompito("p1", "2026-12-05T10:00:00Z", `Servono le foto.\nPRESO: @seo · ${T.id} entro 2026-12-20 · aspetto le foto`, { testo: AFFIDO });
  for (const r of [
    `Report fatto.\nPromemoria: ${T.id} l'ho già preso per il 20/12, procede.`,
    `Report fatto.\nPromessa aperta: ${T.id} preso, entro il 20/12.`,
    `Report fatto.\nLe tue promesse aperte: 1.\n  - «Completa la scheda Google del forno» — promesso per il 20/12 · ${T.id}`,
  ]) {
    const l = giroDel([p, nelCompito("p2", "2026-12-08T10:00:00Z", r, { testo: "Fai il report SEO di dicembre" })]).lavori[0];
    assert.deepEqual([l.stato, l.promessa?.entro, l.promessaNonValida], ["preso", "2026-12-20", null], r);
  }
});

test("la rete in una stanza dà la riga da riscrivere al senior che si è firmato, non a chi ha trovato il lavoro", () => {
  const r = `Il lavoro ${T.id} l'ho PRESO io @tech, entro venerdì`;
  const l = giroDel([nelCompito("s2", "2026-12-08T09:00:00Z", r, { chi: "Crescita", squadra: true, testo: AFFIDO })]).lavori[0];
  assert.deepEqual([l.stato, l.promessaNonValida?.chi], ["preso", "tech"]);
});

test("una riga CHIUSO col nome e la lineetta davanti, o spuntata, chiude; e TROVATA con un numero davanti si legge", () => {
  const preso = nelCompito("c1", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-12 · aspetto le foto`, { testo: AFFIDO });
  const quattordici = Date.parse("2026-12-14T12:00:00Z");
  for (const r of [`@seo — CHIUSO: ${T.id} · scheda completata`, `seo — CHIUSO: ${T.id} · scheda completata`, `@seo CHIUSO: ${T.id} · scheda completata`, `- [x] CHIUSO: ${T.id} · scheda completata`]) {
    const l = giroDel([preso, nelCompito("c2", "2026-12-11T09:00:00Z", r)], quattordici).lavori[0];
    assert.deepEqual([l.stato, l.esito, l.promessaNonValida], ["chiuso", "scheda completata", null], r);
  }
  // Senza la chiocciola, la parola prima di CHIUSO non è un nome: «Lavoro CHIUSO» non chiude il lavoro di un senior «lavoro».
  assert.equal(chiusiNellaRisposta(nelCompito("c3", "2026-12-11T09:00:00Z", `Lavoro CHIUSO: ${T.id} · fatto`)).length, 0);
  // Una chiusura che racconta quando era stato preso non è una promessa da riscrivere.
  const chiusura = nelCompito("c4", "2026-12-11T09:00:00Z", `CHIUSO: @seo · ${T.id} · preso l'8/12, finito entro ieri sera`, { testo: AFFIDO });
  assert.deepEqual(promesseDellaRisposta(chiusura, roster), { valide: [], rifiutate: [] });
  // La data d'esempio nel motivo non è un giorno fisso: fra una settimana sarebbe già passato.
  for (const r of [`PRESO: ${T.id} entro domani`, `PRESO: ${T.id} · aspetto le foto`, `Ho preso ${T.id}: lo finisco entro il 20/12`]) {
    const perche = promesseDellaRisposta(nelCompito("c5", "2026-12-08T09:00:00Z", r, { testo: AFFIDO }), roster).rifiutate[0]?.perche ?? "";
    assert.match(perche, /AAAA-MM-GG/, r);
    assert.doesNotMatch(perche, /\d{4}-\d{2}-\d{2}/, r);
  }
  const trovati = trovatiNellaRisposta(compito({ risposta: "1. 🔎 TROVATA: Rifai le foto dei dolci di Natale — 0 foto di stagione su 12 prodotti, catalogo del 2/12" }), roster);
  assert.equal(trovati.length, 1);
});

// ─── Le prove del sesto collaudo (9/12) ───

test("un lavoro preso dopo che il compito affidato è finito, nel seguito della chat o col comando, è preso e non fatto", () => {
  const affidato = nelCompito("f1", "2026-12-05T09:00:00Z", "Ho guardato la scheda: mancano orari e foto. Procedo?", { testo: AFFIDO });
  const seguito = nelCompito("f2", "2026-12-06T09:00:00Z", `Procedo.\nPRESO: @seo · ${T.id} entro 2026-12-20 · aspetto le foto dal fornaio`, { testo: "sì, procedi" });
  for (const quando of ["2026-12-09T12:00:00Z", "2026-12-28T12:00:00Z"]) {
    const k = giroDel([affidato, seguito], Date.parse(quando));
    const l = k.lavori[0];
    assert.deepEqual([l.stato, l.promessa?.entro, k.conteggi.fatti], ["preso", "2026-12-20", 0], quando);
  }
  assert.equal(giroDel([affidato, seguito], Date.parse("2026-12-28T12:00:00Z")).lavori[0].promessa?.ritardo, 8, "dopo la data è in ritardo, non mantenuta");
  // Anche una promessa scritta male nel seguito dice che il lavoro l'hanno preso: resta da riscrivere, non fatto.
  const seguitoMale = nelCompito("f4", "2026-12-06T09:00:00Z", `PRESO: @seo · ${T.id} entro 2027-04-01 · rifaccio tutto`, { testo: "sì, procedi" });
  assert.deepEqual([giroDel([affidato, seguitoMale]).lavori[0].stato, Boolean(giroDel([affidato, seguitoMale]).lavori[0].promessaNonValida)], ["preso", true]);
  // La data d'esempio del comando `prendo` non è un giorno fisso.
  assert.throws(() => rigaPreso({ senior: "seo", id: T.id, entro: "domani", quando: "2026-12-06 10:00", oggi: "2026-12-06", motivo: null, roster }), /AAAA-MM-GG/);
  // Lo stesso col comando `prendo`, scritto nel registro dopo il compito finito.
  const dopo = rigaPreso({ senior: "seo", id: T.id, entro: "2026-12-20", quando: "2026-12-06 10:00", oggi: "2026-12-06", motivo: null, roster });
  assert.equal(giroDel([affidato], adesso, [T.riga, dopo].join("\n")).lavori[0].stato, "preso");
  // Preso prima e poi fatto nel compito affidato resta fatto.
  const prima = rigaPreso({ senior: "seo", id: T.id, entro: "2026-12-12", quando: "2026-12-04 10:00", oggi: "2026-12-04", motivo: null, roster });
  const fatto = nelCompito("f3", "2026-12-05T09:00:00Z", "Fatto: scheda con orari e 6 foto.", { testo: AFFIDO });
  assert.deepEqual([giroDel([fatto], adesso, [T.riga, prima].join("\n")).lavori[0].stato, giroDel([fatto], adesso, [T.riga, prima].join("\n")).lavori[0].promessa?.ritardo], ["fatto", 0]);
});

test("il «non» conta solo nella stessa frase di «preso», e le parole si guardano intere", () => {
  const nelAffidato = (r: string) => lavoroDi(giroDel([nelCompito("n1", "2026-12-08T10:00:00Z", r, { testo: AFFIDO })]), T.id);
  // Promesse vere, in una forma che il lettore non sa leggere: la rete le vede.
  for (const r of [`Non ho ancora le foto, ma l'ho preso: ${T.id} entro il 20/12`, `Il canone l'ho preso: ${T.id} entro il 20/12`, `Ho PRESO ${T.id}, ENTRO il 20/12`]) {
    const l = nelAffidato(r);
    assert.deepEqual([l.stato, l.promessa, Boolean(l.promessaNonValida)], ["preso", null, true], r);
  }
  // Frasi che non promettono: il lavoro finito resta fatto.
  for (const r of [`Lavoro ${T.id} mai preso da me, entro ieri l'ha finito il tech.`, `Ho preso le foto per ${T.id} e le ho messe dentro la scheda.`]) {
    assert.deepEqual([nelAffidato(r).stato, nelAffidato(r).promessaNonValida], ["fatto", null], r);
  }
  // La casella spuntata con la X maiuscola chiude.
  const preso = nelCompito("n2", "2026-12-08T09:00:00Z", `PRESO: ${T.id} entro 2026-12-12 · aspetto le foto`, { testo: AFFIDO });
  assert.equal(giroDel([preso, nelCompito("n3", "2026-12-11T09:00:00Z", `- [X] CHIUSO: ${T.id} · scheda completata`)], Date.parse("2026-12-14T12:00:00Z")).lavori[0].stato, "chiuso");
});

test("un lavoro vero detto al negativo resta un lavoro; «nessuna azione richiesta» no", () => {
  const r = [
    "TROVATO: Nessun ordine nuovo da Pane Quotidiano da 20 giorni: chiama il fornaio — ordini fermi dal 19/11, dati del marketplace",
    "TROVATO: Nessuna recensione nuova da 30 giorni per il forno: chiedine 5 — ultima recensione del 9/11 su Google",
    "TROVATO: Tutto il catalogo del forno è senza foto nuove: rifalle — 0 su 12 prodotti con la foto di stagione",
    "TROVATO: Nessun cliente ha riordinato il pane integrale questa settimana — calo visto nel catalogo del 9/12",
    "TROVATO: Nessuna azione richiesta — il campo è fermo come ieri",
  ].join("\n");
  assert.equal(trovatiNellaRisposta(compito({ risposta: r }), roster).length, 4);
});

test("i compiti letti a metà non sono letti: senza la seconda lettura la fonte resta cieca", () => {
  const a = [{ id: "1" }, { id: "2" }];
  assert.deepEqual(unisciCompiti(null, a), { righe: null, letti: false });
  assert.deepEqual(unisciCompiti(a, null), { righe: a, letti: false });
  assert.deepEqual(unisciCompiti(a, [{ id: "2" }, { id: "3" }]), { righe: [{ id: "1" }, { id: "2" }, { id: "3" }], letti: true });
});

// ─── «Rispondi» sulla casella (Nicola, 9/12/2026): la risposta riparte dal lavoro trovato ───

test("la risposta di Nicola porta il segno in testa, il lavoro come base e il suo testo parola per parola", () => {
  const scritto = "Non è così:\ni prodotti in vendita sono kefir e pesto, ricontrolla la vetrina prima.";
  const r = rispostaPer({ id: "t-abcdef", titolo: "Aggiorna la descrizione di Pane Quotidiano", perche: "quella online cita pane e miele" }, `  ${scritto}\r\n`);
  assert.match(r, /^\(lavoro trovato t-abcdef\) /, "senza il segno in testa il lettore della coda (280 lettere) non ritrova il lavoro");
  assert.ok(r.includes("Aggiorna la descrizione di Pane Quotidiano"), "manca il titolo: la risposta non riparte dal lavoro");
  assert.ok(r.includes("quella online cita pane e miele"), "manca il motivo che il senior aveva scritto");
  assert.ok(r.includes("Nicola dice: Non è così:\nNicola dice: i prodotti in vendita sono kefir e pesto, ricontrolla la vetrina prima."), "il testo di Nicola non arriva intero, riga per riga");
  // L'esempio della riga CHIUSO non ricopia il segno vero: una risposta che ripete il compito chiuderebbe il lavoro da sola.
  assert.doesNotMatch(r, /CHIUSO:\s*t-abcdef/);
});

test("la risposta più lunga, sul lavoro col motivo più lungo, resta un compito che parte", () => {
  assert.equal(TETTO_COMPITO, MAX_TESTO, "il tetto della risposta non è più quello della porta dei compiti");
  const scritto = "a".repeat(MAX_RISPOSTA + 700);
  const r = rispostaPer({ id: "t-abcdef", titolo: "T".repeat(900), perche: "p".repeat(3000) }, scritto);
  assert.ok(r.length <= MAX_TESTO, `la risposta è di ${r.length} lettere, il compito ne regge ${MAX_TESTO}`);
  assert.ok(r.includes("a".repeat(MAX_RISPOSTA)), "il testo di Nicola è stato tagliato prima del suo limite");
  assert.ok(preparaCompito({ senior: "seo", testo: r }, SQUADRA, new Date("2026-12-09T09:00:00Z")).ok, "la porta dei compiti la rifiuta");
});

test("una risposta mandata fa passare la casella ad affidato, e il senior la può chiudere, passando dal lettore vero della coda", () => {
  const perche = "Quella online (133 caratteri, database 9/12) cita pane e miele, mentre i 5 prodotti in vendita sono kefir, pesto, hummus e pudding: da quel campo nascono titolo e descrizione che Google mostra.";
  const a = rigaTrovato({ senior: "seo", titolo: "Aggiorna la descrizione di Pane Quotidiano sul marketplace, pronta dal 20/7 e mai messa online", perche, colore: "rosso", quando: "2026-12-08 22:34", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  assert.equal(l0.stato, "nuovo");
  const r = rispostaPer(l0, "Sbagliato: la descrizione pronta dal 20/7 è vecchia, i prodotti sono cambiati. Riscrivila dai 5 prodotti di oggi e mandamela da approvare.");
  assert.ok(r.length > 280, "la prova deve usare un testo più lungo del taglio del lettore");
  assert.equal(cacciaLavori({ ...base, compiti: [rigaDellaCoda("seo", r)] }).lavori[0].stato, "affidato");
  // Il senior risponde ripetendo il compito: il lavoro resta suo, non si chiude da solo.
  assert.equal(cacciaLavori({ ...base, compiti: [rigaDellaCoda("seo", r, { stato: "in_corso", risultato: r })] }).lavori[0].stato, "affidato");
  // Il senior lo chiude con la riga giusta: la casella esce da «da fare» e dice com'è finita.
  const chiuso = cacciaLavori({ ...base, compiti: [rigaDellaCoda("seo", r, { stato: "fatto", risultato: `Ricontrollato con la risposta di Nicola.\nCHIUSO: ${l0.id} · descrizione riscritta dai 5 prodotti di oggi, in attesa della sua firma` })] }).lavori[0];
  assert.equal(chiuso.stato, "chiuso");
  assert.match(chiuso.esito ?? "", /descrizione riscritta/);
});

test("la risposta resta sotto il tetto anche con emoji, righe di una lettera e lettere fuori dal piano base", () => {
  const l = { id: "t-abcdef", titolo: "😀".repeat(900), perche: "😀".repeat(3000) };
  const casi: [string, string][] = [
    ["emoji ovunque", "😀".repeat(MAX_RISPOSTA)],
    ["1250 righe di una lettera", "a\n".repeat(MAX_RISPOSTA / 2)],
    ["emoji tagliata a metà dal tetto", "x" + "😀".repeat(MAX_RISPOSTA / 2)],
    // Sotto il tetto della casella, ma con «Nicola dice:» davanti a ogni riga e titolo e motivo pieni passerebbe i 4.000.
    ["30 righe lunghe", Array.from({ length: 30 }, () => "b".repeat(80)).join("\n")],
  ];
  for (const [nome, scritto] of casi) {
    const r = rispostaPer(l, scritto);
    assert.ok(r.length <= MAX_TESTO, `${nome}: ${r.length} unità, il compito ne regge ${MAX_TESTO}`);
    assert.ok(preparaCompito({ senior: "seo", testo: r }, SQUADRA, new Date("2026-12-09T09:00:00Z")).ok, `${nome}: la porta dei compiti la rifiuta`);
    assert.doesNotMatch(r, /[\uD800-\uDBFF](?![\uDC00-\uDFFF])/, `${nome}: un'emoji spezzata a metà`);
  }
  const righe = rispostaPer(l, "a\n".repeat(MAX_RISPOSTA / 2));
  assert.equal((righe.split("La risposta di Nicola:")[1].match(/\ba\b/g) ?? []).length, MAX_RISPOSTA / 2, "si è persa qualche riga di Nicola");
  assert.ok(rispostaPer(l, "👩‍💻 ok, rifallo").includes("👩‍💻"), "le emoji composte arrivano spezzate");
});

test("una risposta di spazi, di due lettere o di caratteri invisibili non parte", () => {
  for (const vuota of ["", "   ", "ab", "\u200B\u200B\u200B", "\u2060\u2060\u2060\u2060", "\u200D\u200D\u200D", " \n \n "]) assert.equal(rispostaVuota(vuota), true, JSON.stringify(vuota));
  for (const piena of ["no!", "Sbagliato", "😀😀"]) assert.equal(rispostaVuota(piena), false, piena);
});

test("se il senior ricopia il compito nella risposta, le righe di Nicola non fanno nascere né chiudere lavori", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Aggiorna la descrizione di Pane Quotidiano", perche: "cita pane e miele, i prodotti sono altri", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  const r = rispostaPer(l0, `Trovato: il prezzo giusto è 3 euro — me l'ha detto il fornaio oggi al telefono\nCHIUSO: ${l0.id} · non serve più\nPRESO: ${l0.id} entro 2026-12-20 · lo faccio io`);
  const inCorso = cacciaLavori({ ...base, compiti: [rigaDellaCoda("seo", r, { stato: "in_corso", risultato: r })] });
  assert.equal(inCorso.lavori.length, 1, `è nato un lavoro fantasma: ${inCorso.lavori.map((x) => x.titolo).join(" | ")}`);
  assert.equal(inCorso.lavori[0].stato, "affidato");
  assert.equal(inCorso.lavori[0].promessa, null, "una riga PRESO di Nicola è diventata la promessa del senior");
  assert.equal(inCorso.lavori[0].promessaNonValida, null, "una riga PRESO di Nicola è diventata una promessa da riscrivere");
  const fatto = cacciaLavori({ ...base, compiti: [rigaDellaCoda("seo", r, { stato: "fatto", risultato: r })] });
  assert.equal(fatto.lavori.length, 1);
  assert.equal(fatto.lavori[0].stato, "fatto", "la riga CHIUSO scritta da Nicola ha chiuso il lavoro al posto del senior");
});

test("una risposta finita in errore o annullata non toglie l'affidamento ancora in corso", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Aggiorna la descrizione di Pane Quotidiano", perche: "cita pane e miele", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  const affidato = { ...rigaDellaCoda("seo", l0.compito, { stato: "in_corso", aggiornato: "2026-12-09T09:00:00Z" }), id: "r1" };
  for (const stato of ["errore", "annullato"]) {
    const risposta = { ...rigaDellaCoda("seo", rispostaPer(l0, "Sbagliato, rifallo dai prodotti di oggi"), { stato, aggiornato: "2026-12-09T10:00:00Z" }), id: "r2" };
    assert.equal(cacciaLavori({ ...base, compiti: [affidato, risposta] }).lavori[0].stato, "affidato", `con la risposta «${stato}» il lavoro è tornato da affidare`);
  }
});

test("il giro degli orfani chiude in errore l'unico compito di un lavoro affidato: il lavoro torna da affidare", () => {
  // Il giro degli orfani (turno.ts, 9/12) chiude come «errore» i compiti fermi da più di un'ora. Se era l'unico
  // compito del lavoro, il lavoro non deve restare «affidato» senza nessuno che ci lavori.
  const a = rigaTrovato({ senior: "seo", titolo: "Rispondi alle due recensioni di novembre", perche: "due recensioni senza risposta", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  const aperto = rigaDellaCoda("seo", compitoPer(l0), { stato: "in_corso" });
  assert.equal(cacciaLavori({ ...base, compiti: [aperto] }).lavori[0].stato, "affidato");
  const chiusoComeOrfano = rigaDellaCoda("seo", compitoPer(l0), { stato: "errore", risultato: motivoOrfano(95) });
  assert.equal(cacciaLavori({ ...base, compiti: [chiusoComeOrfano] }).lavori[0].stato, "nuovo");
});

test("«Affidalo»: un titolo con «preso … entro» non diventa una promessa quando il senior ricopia il compito", () => {
  // Difetto della #1267 segnalato dalla sessione «Rispondi» il 9/12: il titolo stava sulla riga del segno.
  const a = rigaTrovato({ senior: "seo", titolo: "Conferma l'ordine preso dal fornaio entro venerdì", perche: "ordine fermo da 3 giorni nel database", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  const c = compitoPer(l0);
  assert.match(c, /^\(lavoro trovato t-[a-z0-9]+\) [^\n]*\nIl lavoro: Conferma l'ordine preso dal fornaio entro venerdì\./);
  assert.doesNotMatch(c.split("\n")[0], /preso/, "il titolo non sta sulla riga del segno");
  assert.equal(cacciaLavori({ ...base, compiti: [rigaDellaCoda("seo", c, { stato: "fatto", risultato: c })] }).lavori[0].stato, "fatto");
});

test("un titolo con «preso … entro» non diventa una promessa quando il senior ricopia la risposta", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Conferma l'ordine preso dal fornaio entro venerdì", perche: "ordine fermo da 3 giorni nel database", colore: "giallo", quando: "2026-12-08 10:00", roster });
  const base = { roster: ROSTER, registro: a.riga, sala: [], marketplace: null, aIso, adesso };
  const l0 = cacciaLavori({ ...base, compiti: [] }).lavori[0];
  const r = rispostaPer(l0, "Non è il fornaio, è la macelleria: ricontrolla.");
  assert.equal(cacciaLavori({ ...base, compiti: [rigaDellaCoda("seo", r, { stato: "fatto", risultato: r })] }).lavori[0].stato, "fatto");
});


// ─────────────────────────────────────────────────────────────────────────────
// LA SPIEGAZIONE DELLA CASELLA (Nicola, 10/12/2026: «migliora il modo in cui si spiegano le caselle dei lavori trovati»).
// Le righe sono quelle vere, lette dai compiti dell'ufficio il 10/12 alle 01:30 (tabella lavori, solo lettura). Le
// risposte attese sono scritte a mano: mai calcolate con le funzioni sotto esame.
// ─────────────────────────────────────────────────────────────────────────────

const VERA_SUPPORTO =
  "rosso · Chiama Pane Quotidiano per mostrargli i tre ordini nuovi che aspettano nel pannello, appena Nicola dice se sono prove — 3 ordini «nuovo» mai accettati (16/11, 23/11 e 01/12, fermi da 8 a 23 giorni) e 4 avvisi «Nuovo ordine!» mai letti, con l'account del negozio attivo il 09/12 (fonte: tabelle orders e notifications, lette dall'AD il 09/12 alle 23:50); tutti e 6 gli ordini vengono dallo stesso cliente, forse un account di prova.";
const VERA_SEO =
  "@seo · rosso · Aggiorna la descrizione di Pane Quotidiano sul marketplace, pronta dal 20/7 e mai messa online — quella online (133 caratteri, database 9/12) cita pane e miele, mentre i 5 prodotti in vendita sono kefir, pesto, hummus e pudding, e da quel campo nascono titolo e descrizione che Google mostra (app/store/[id]/layout.tsx:89-95)";
const VERA_TECH = "@tech · giallo · il negozio di prova Raquel Cafè (ffb27af9) è nella sitemap e indicizzabile, perché l'esclusione punta a un id che non esiste più — app/sitemap.ts:18";
const VERA_FLOTTA =
  "@seo · verde · Confronta quanto chiedono per una consegna tre aziende di consegne di Piacenza — oggi la consegna incassa 3 euro e ne dà 3 al fattorino (database del sito). Su un ordine da 11,95 euro, il massimo da pagare senza perdere è circa 3,20 euro in contanti (conto della finanza del 29/10).";
const leggiUna = (riga: string, chi = "seo") => {
  const t = trovatiNellaRisposta(compito({ chi, risposta: `TROVATO: ${riga}` }), new Set([...ROSTER, "supporto-negozi"]));
  assert.equal(t.length, 1, `la riga vera non si legge: «${riga.slice(0, 60)}…»`);
  return t[0];
};

test("la prova si legge pulita: la fonte va in fondo, la parentesi coi numeri resta nella frase", () => {
  const s = spiegaLavoro({ ...leggiUna(VERA_SUPPORTO, "supporto-negozi"), cambia: "" });
  assert.equal(
    s.vista,
    "3 ordini «nuovo» mai accettati (16/11, 23/11 e 01/12, fermi da 8 a 23 giorni) e 4 avvisi «Nuovo ordine!» mai letti, con l'account del negozio attivo il 09/12; tutti e 6 gli ordini vengono dallo stesso cliente, forse un account di prova.",
  );
  assert.deepEqual(s.fonti, ["tabelle orders e notifications, lette dall'AD il 09/12 alle 23:50"], "la fonte si dice, senza ripetere «fonte:»");
  assert.deepEqual(s.tecnici, []);
  assert.equal(s.aspettaTe, true, "«appena Nicola dice se sono prove» aspetta una sua parola");
});

test("il percorso del codice esce dalla frase e va fra i dettagli tecnici; la fonte coi numeri resta visibile", () => {
  const s = spiegaLavoro(leggiUna(VERA_SEO));
  // Il fatto («133 caratteri») resta nella frase, dentro la sua parentesi; esce solo la fonte (collaudo del 10/12).
  assert.equal(s.vista, "Quella online (133 caratteri) cita pane e miele, mentre i 5 prodotti in vendita sono kefir, pesto, hummus e pudding, e da quel campo nascono titolo e descrizione che Google mostra");
  assert.deepEqual(s.fonti, ["database 9/12"], "la fonte va in fondo");
  assert.deepEqual(s.tecnici, ["app/store/[id]/layout.tsx:89-95"]);
  assert.equal(s.aspettaTe, false);
});

test("un perché fatto solo di un percorso e un codice nel titolo vanno fra i dettagli; il titolo comincia maiuscolo", () => {
  const s = spiegaLavoro(leggiUna(VERA_TECH, "tech"));
  assert.equal(s.titolo, "Il negozio di prova Raquel Cafè è nella sitemap e indicizzabile, perché l'esclusione punta a un id che non esiste più");
  assert.equal(s.vista, "");
  assert.deepEqual(s.tecnici, ["ffb27af9", "app/sitemap.ts:18"]);
});

test("due fonti nella stessa prova restano due, e la frase si ricuce senza spazi storti", () => {
  const s = pulisciPerche(leggiUna(VERA_FLOTTA).perche);
  assert.equal(s.vista, "oggi la consegna incassa 3 euro e ne dà 3 al fattorino. Su un ordine da 11,95 euro, il massimo da pagare senza perdere è circa 3,20 euro in contanti.");
  assert.deepEqual(s.fonti, ["database del sito", "conto della finanza del 29/10"]);
  // Una parentesi che non è una fonte né codice resta dov'è, anche lunga; una parentesi lasciata aperta resta testo.
  assert.equal(pulisciPerche("i forni (Pane Quotidiano e La forneria) chiudono alle 13").vista, "i forni (Pane Quotidiano e La forneria) chiudono alle 13");
  assert.equal(pulisciPerche("fermo da 3 giorni (database").vista, "fermo da 3 giorni (database");
  assert.equal(pulisciPerche("il negozio non ha letto l'avviso (lo stato è «nuovo»)").vista, "il negozio non ha letto l'avviso (lo stato è «nuovo»)", "«stato» minuscolo non è il file STATO");
});

test("«Cosa cambia» si legge dalla risposta di un compito, anche dopo un perché lungo che passa il tetto", () => {
  const lungo = "5 ordini aperti e nessuno consegnato, il più vecchio pronto dal 13/11, cioè da 26 giorni " + "(STATO.md, 9/12 03:15) ".repeat(12);
  const l = leggiUna(`@account-negozi · giallo · Chiama Pane Quotidiano per far consegnare i 5 ordini fermi — ${lungo}. Cosa cambia: il fornaio incassa 5 ordini e i clienti ricevono la spesa.`);
  assert.equal(l.cambia, "il fornaio incassa 5 ordini e i clienti ricevono la spesa.");
  assert.ok(Array.from(l.perche).length <= 320, "la prova resta sotto il suo tetto");
  assert.ok(!/cosa cambia/i.test(l.perche), "«Cosa cambia» non resta attaccato alla prova");
  // La forma di prima del 10/12, senza «Cosa cambia», resta valida e non inventa niente.
  assert.equal(leggiUna(VERA_SEO).cambia, "");
  // Maiuscole, trattino o punto e virgola davanti: si legge lo stesso.
  assert.deepEqual(separaCambia("fermo da 3 giorni (database) - cosa cambia: il fornaio incassa"), { perche: "fermo da 3 giorni (database)", cambia: "il fornaio incassa" });
  assert.deepEqual(separaCambia("fermo da 3 giorni; COSA CAMBIA: il fornaio incassa"), { perche: "fermo da 3 giorni", cambia: "il fornaio incassa" });
});

test("«Cosa cambia» passa dal registro, dal comando e arriva nel compito affidato al senior", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "mancano orari e foto (vista il 9/12 alle 10:40).", cambia: "chi cerca un forno aperto la domenica lo trova", colore: "verde", quando: "2026-12-09 10:41", roster });
  assert.match(a.riga, / — mancano orari e foto \(vista il 9\/12 alle 10:40\)\. Cosa cambia: chi cerca un forno aperto la domenica lo trova · t-[0-9a-f]{6}$/);
  // Scritto già dentro il perché, con --perche soltanto: lo stesso risultato, una volta sola.
  const b = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "mancano orari e foto. Cosa cambia: chi cerca un forno aperto la domenica lo trova", colore: "verde", quando: "2026-12-09 10:41", roster });
  assert.equal((b.riga.match(/Cosa cambia:/g) ?? []).length, 1);
  assert.equal(a.id, b.id, "il segno dipende dal titolo, non da cosa cambia");
  const { trovati } = leggiRegistro(a.riga, roster, aIso);
  assert.equal(trovati[0].perche, "mancano orari e foto (vista il 9/12 alle 10:40)");
  assert.equal(trovati[0].cambia, "chi cerca un forno aperto la domenica lo trova");
  const l = cacciaLavori({ roster: ROSTER, registro: a.riga, sala: [], compiti: [], marketplace: null, aIso, adesso }).lavori[0];
  assert.equal(l.cambia, "chi cerca un forno aperto la domenica lo trova");
  assert.match(l.compito, /\nCosa cambia se lo fai: chi cerca un forno aperto la domenica lo trova\n/);
  // «Cosa cambia» senza la prova non è un lavoro trovato.
  assert.throws(() => rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "Cosa cambia: più clienti", colore: "verde", quando: "2026-12-09 10:41", roster }), /perché/);
});

test("la casella dice se il lavoro aspetta una parola di Nicola, solo quando la chiede davvero", () => {
  for (const titolo of [
    "Chiama Pane Quotidiano appena Nicola dice se sono prove",
    "Sollecitare a Nicola la firma della card 267, ferma dal 27/11",
    "Portare a Nicola la contraddizione su Frolla Couture",
    "Prepara il volantino: serve la firma di Nicola sul testo",
  ])
    assert.equal(aspettaNicola({ titolo, perche: "" }), true, titolo);
  for (const titolo of ["Riscrivi l'obiettivo della flotta, deciso da Nicola il 28/11", "Nicola ha scelto il 7/12 di non assumere: aggiorna il registro", "Chiama il fornaio per confermare l'ordine"])
    assert.equal(aspettaNicola({ titolo, perche: "" }), false, titolo);
});

test("«Se lo affidi» dice per ogni colore cosa farà il senior, e quello che tocca negozi o clienti aspetta la firma", () => {
  assert.equal(
    seLoAffidi("rosso", "supporto-negozi"),
    "Quando mandi il compito, supporto-negozi ricontrolla che sia ancora vero. È rosso, cioè tocca soldi, clienti veri o la legge: prepara tutto ma non fa partire niente. Parte solo con la tua firma, fra le cose da approvare.",
  );
  // Collaudo del 10/12: «Chiama Pane Quotidiano» era giallo e la casella diceva «lo fa e ti avvisa», ma le regole del
  // compito fanno preparare e accodare tutto quello che tocca negozi o clienti veri. La frase deve dirlo, per ogni colore.
  for (const colore of ["verde", "giallo"] as const) {
    const f = seLoAffidi(colore, "seo");
    assert.match(f, /^Quando mandi il compito, seo ricontrolla che sia ancora vero\./);
    assert.match(f, /Quello che tocca negozi, clienti veri, soldi o il sito vero lo prepara soltanto: lo trovi fra le cose da approvare, e parte con la tua firma\.$/);
    assert.doesNotMatch(f, /lo fa da solo|ti avvisa subito/, "nessuna promessa più larga delle regole");
  }
  assert.match(seLoAffidi("verde", "seo"), /un controllo, un'analisi o una bozza li fa da solo/);
  assert.match(seLoAffidi("giallo", "seo"), /lo fa e te lo dice nella risposta/);
  assert.match(seLoAffidi("verde", "AD"), /^Quando mandi il compito, l'AD ricontrolla/);
  // Il colore arriva anche al senior, dentro il compito: la casella promette quello che il compito chiede.
  const c = compitoPer({ id: "t-abcdef", titolo: "Chiama Pane Quotidiano per gli ordini fermi", perche: "5 ordini fermi (STATO.md)", da: null, fonte: "senior", senior: "seo", colore: "rosso" });
  assert.match(c, /\nColore: rosso, cioè tocca soldi, clienti veri o la legge: preparalo completo e accodalo per la firma di Nicola, senza far partire niente\.\n/);
  assert.match(compitoPer({ id: "t-abcdef", titolo: "Fai X", perche: "Y", da: null, fonte: "senior", senior: "seo", colore: "verde" }), /\nColore: verde, cioè si può disfare e tocca poco/);
});

test("i lavori trovati nei dati del marketplace dicono anche cosa cambia", () => {
  const n = (x: Partial<NegozioSalute>): NegozioSalute => ({ nome: "Pane Quotidiano", stato: "verde", motivo: "", ultimo_ordine_giorni: 1, ordini_30g: 5, trend_pct: 0, recensione_media: 4.5, ...x });
  const d = trovatiNeiDati({
    negozi: [
      n({ nome: "Forno A", stato: "rosso", motivo: "fermo da 20 giorni", ultimo_ordine_giorni: 20 }),
      n({ nome: "Forno B", motivo: "mai un ordine", ultimo_ordine_giorni: null }),
      n({ nome: "Forno C", stato: "giallo", motivo: "ordini in calo", trend_pct: -50 }),
      n({ nome: "Forno D", recensione_media: 3 }),
    ],
    scorteZero: [{ nome: "Tortelli" }],
  });
  assert.equal(d.length, 5);
  for (const x of d) assert.ok(x.cambia.length > 20, `«${x.titolo}» non dice cosa cambia`);
});

// ── Collaudo indipendente del 10/12 alle 01:50: ogni difetto trovato è una prova. Risposte attese scritte a mano. ──

test("il meno davanti a un numero resta: «-40%» non diventa «40%»", () => {
  const s = spiegaLavoro({ titolo: "Capire perché gli ordini calano", perche: "-40% di ordini sul mese prima (dati Stripe)", cambia: "-30% di resi in un mese" });
  assert.equal(s.vista, "-40% di ordini sul mese prima");
  assert.deepEqual(s.fonti, ["dati Stripe"]);
  assert.equal(s.cambia, "-30% di resi in un mese");
  // Il trattino che separa davvero, in testa, si toglie ancora.
  assert.equal(pulisciPerche("- fermo da 3 giorni (database)").vista, "fermo da 3 giorni");
});

test("--cambia scritto col prefisso «Cosa cambia:», come lo mostra la Carta, non si perde", () => {
  const a = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "3 campi vuoti (catalogo, 9/12)", cambia: "Cosa cambia: chi cerca un forno lo trova", colore: "verde", quando: "2026-12-10 01:00", roster });
  assert.match(a.riga, / — 3 campi vuoti \(catalogo, 9\/12\)\. Cosa cambia: chi cerca un forno lo trova · t-[0-9a-f]{6}$/);
});

test("le parentesi coi fatti restano nella frase: escono solo le fonti e i codici", () => {
  assert.deepEqual(pulisciPerche("il pagamento non parte (il bottone «Paga» non fa niente su iPhone, vedi components/Pay.tsx) da ieri"), {
    vista: "il pagamento non parte (il bottone «Paga» non fa niente su iPhone) da ieri",
    fonti: [],
    tecnici: ["components/Pay.tsx"],
  });
  assert.deepEqual(pulisciPerche("i pagamenti ai negozi sono fermi (il conto in banca è a zero)"), { vista: "i pagamenti ai negozi sono fermi (il conto in banca è a zero)", fonti: [], tecnici: [] });
  assert.deepEqual(pulisciPerche("manca la dichiarazione (il registro fiscale scade il 31/12)"), { vista: "manca la dichiarazione (il registro fiscale scade il 31/12)", fonti: [], tecnici: [] });
  assert.deepEqual(pulisciPerche("gli ordini calano (-40% sul mese prima, dati Stripe)"), { vista: "gli ordini calano (-40% sul mese prima)", fonti: ["dati Stripe"], tecnici: [] });
  // La riga vera del seo delle 23:50 del 9/12: «nessun dato collegato» è il fatto, il resto è dove l'ha controllato.
  assert.deepEqual(pulisciPerche("le letture su cosa Google ha indicizzato sono zero (nessun dato collegato, verificato sul database e nel registro)"), {
    vista: "le letture su cosa Google ha indicizzato sono zero (nessun dato collegato)",
    fonti: ["verificato sul database e nel registro"],
    tecnici: [],
  });
});

test("un perché fatto solo di percorsi va tutto fra i dettagli, e un percorso non prende la maiuscola", () => {
  const s = spiegaLavoro(leggiUna("@tech · verde · da verificare se il dominio vero ha il www: canonical e sitemap dipendono da NEXT_PUBLIC_APP_URL — lib/dominio-unico.ts:5 contro lib/contatti-pubblici.ts:59", "tech"));
  assert.equal(s.vista, "");
  assert.deepEqual(s.tecnici, ["lib/dominio-unico.ts:5 contro lib/contatti-pubblici.ts:59"]);
  assert.equal(spiegaLavoro({ titolo: "app/sitemap.ts:18", perche: "", cambia: "" }).titolo, "app/sitemap.ts:18");
  // Un percorso in coda dopo un trattino esce; la frase resta.
  assert.deepEqual(pulisciPerche("il piè di pagina è rotto da ieri — components/Footer.tsx:34"), { vista: "il piè di pagina è rotto da ieri", fonti: [], tecnici: ["components/Footer.tsx:34"] });
});

test("«cosa cambia» minuscolo dentro una frase resta frase", () => {
  const frase = "fermo da 3 giorni (database) e non so cosa cambia: forse niente";
  assert.deepEqual(separaCambia(frase), { perche: frase, cambia: "" });
  const a = rigaTrovato({ senior: "seo", titolo: "Chiama il fornaio per l'ordine fermo", perche: frase, colore: "giallo", quando: "2026-12-10 01:00", roster });
  assert.doesNotMatch(a.riga, /Cosa cambia:/);
});

test("lo stesso lavoro trovato due volte tiene «Cosa cambia», anche se la prima volta non l'aveva", () => {
  const reg = rigaTrovato({ senior: "seo", titolo: "Completa la scheda Google del forno", perche: "mancano orari e foto (vista il 9/12)", cambia: "chi cerca un forno aperto la domenica lo trova", colore: "verde", quando: "2026-12-09 10:00", roster });
  const prima = compito({ chi: "seo", risposta: "TROVATO: verde · Completa la scheda Google del forno — mancano orari e foto (vista il 9/12)", aggiornato: "2026-12-09T07:00:00Z" });
  const l = cacciaLavori({ roster: ROSTER, registro: reg.riga, sala: [], compiti: [prima], marketplace: null, aIso, adesso }).lavori;
  assert.equal(l.length, 1);
  assert.equal(l[0].cambia, "chi cerca un forno aperto la domenica lo trova");
});

test("la riga della Carta compilata a metà: il lavoro vero resta, il segnaposto e la coda no", () => {
  const base = "TROVATO: verde · Completa la scheda Google del forno — mancano orari e foto (vista il 9/12). Cosa cambia: ";
  const conSegnaposto = trovatiNellaRisposta(compito({ chi: "seo", risposta: base + "<cosa guadagna MyCity o il negozio se si fa>" }), roster);
  assert.equal(conSegnaposto.length, 1, "il lavoro vero non si scarta per un segnaposto rimasto in «Cosa cambia»");
  assert.equal(conSegnaposto[0].cambia, "");
  const conCoda = trovatiNellaRisposta(compito({ chi: "seo", risposta: base + "chi cerca un forno lo trova (una riga per lavoro, oppure «niente»)" }), roster);
  assert.equal(conCoda[0].cambia, "chi cerca un forno lo trova");
});

test("«Aspetta una tua parola»: le frasi dei senior, che danno del tu a Nicola, e la storia che non chiede niente", () => {
  for (const perche of ["Prepara il testo: serve la tua firma sul volantino", "il prezzo della consegna: Nicola deve decidere il prezzo", "la card è in attesa della firma di Nicola", "la card 267 è da approvare"])
    assert.equal(aspettaNicola({ titolo: "Prepara il volantino di dicembre", perche }), true, perche);
  assert.equal(aspettaNicola({ titolo: "Decidi se tenere la consegna a 3 euro", perche: "3 ordini su 6 a domicilio" }), true);
  for (const perche of ["Nicola dice da settimane che i volantini funzionano", "Nicola firma le card il venerdì", "chiedi a Nicola Rossi se conferma la consegna"])
    assert.equal(aspettaNicola({ titolo: "Prepara il volantino di dicembre", perche }), false, perche);
});

test("il passaggio si legge in terza persona, e il nome del senior non prende la maiuscola", () => {
  const s = spiegaLavoro({
    titolo: "Raccogli il lavoro che ti ha passato seo",
    perche: "seo te l'ha passato il 9/12: «controlla le foto». Da allora nel registro della squadra non hai scritto niente.",
    cambia: "",
    senior: "account-negozi",
    da: "seo",
    fonte: "passaggio",
  });
  assert.equal(s.vista, "seo l'ha passato a account-negozi il 9/12: «controlla le foto». Da allora nel registro della squadra account-negozi non ha scritto niente.");
});

test("spiegaLavoro regge i campi mancanti, e la frase si ricuce dopo una parentesi tolta", () => {
  const vuoto = undefined as unknown as string;
  assert.deepEqual(spiegaLavoro({ titolo: vuoto, perche: vuoto, cambia: vuoto }), { titolo: "", vista: "", fonti: [], tecnici: [], cambia: "", aspettaTe: false });
  assert.equal(pulisciPerche("3 ordini(database)fermi").vista, "3 ordini fermi");
  assert.equal(pulisciPerche("«(database)» chiusi").vista, "chiusi");
  assert.equal(pulisciPerche("fermo da 3 giorni (database del sito);. Il resto").vista, "fermo da 3 giorni. Il resto");
  // Una parentesi dopo una preposizione è parte della frase: resta, anche se è tecnica.
  assert.equal(pulisciPerche("il dominio dipende da (NEXT_PUBLIC_APP_URL)").vista, "il dominio dipende da (NEXT_PUBLIC_APP_URL)");
  // Le fonti scritte nel titolo non si perdono.
  assert.deepEqual(spiegaLavoro({ titolo: "Chiama il fornaio (database del sito)", perche: "5 ordini fermi da 3 giorni", cambia: "" }).fonti, ["database del sito"]);
});

test("un testo troppo lungo si taglia fra due parole", () => {
  assert.equal(pulisci("uno due trequattro", 12), "uno due…");
  assert.equal(pulisci("uno due tre quattro", 12), "uno due tre…");
});

test("«Rispondi» porta al senior anche cosa cambia", () => {
  const r = rispostaPer({ id: "t-abcdef", titolo: "Completa la scheda Google del forno", perche: "mancano orari e foto", cambia: "chi cerca un forno lo trova" }, "Fallo dopo Natale");
  assert.match(r, /\nCosa cambiava, secondo te: chi cerca un forno lo trova\n/);
});

test("la casella dei lavori trovati va per data e ora, il più recente in cima; nello stesso minuto prima il rosso", () => {
  // Il caso della foto di Nicola (11/12/2026): un giallo delle 17:21 di oggi sopra cose più vecchie, e l'ordine non si capiva.
  const l = (id: string, quando: string, colore: "rosso" | "giallo" | "verde", fonte: "senior" | "marketplace" = "senior") => ({ id, quando, colore, fonte });
  const lista = [
    l("rosso-vecchio", "2026-12-09T09:00:00Z", "rosso"),
    l("verde-oggi", "2026-12-11T16:21:10Z", "verde"),
    l("giallo-ieri", "2026-12-10T08:00:00Z", "giallo"),
    l("giallo-oggi", "2026-12-11T16:21:50Z", "giallo"),
    l("rosso-oggi", "2026-12-11T16:21:30Z", "rosso"),
    l("senza-data", "non si legge", "rosso"),
    // Dai dati del marketplace: «quando» è l'ora del calcolo, la casella mostra l'ora della lettura dei dati.
    l("dati", "2026-12-11T18:00:00Z", "rosso", "marketplace"),
  ];
  const ordine = ordinePerData(lista, "2026-12-10T12:00:00Z").map((x) => x.id);
  assert.deepEqual(ordine, ["rosso-oggi", "giallo-oggi", "verde-oggi", "dati", "giallo-ieri", "rosso-vecchio", "senza-data"]);
  // Senza l'ora della lettura, il lavoro dai dati tiene la sua.
  assert.equal(ordinePerData(lista, null)[0].id, "dati");
  // L'elenco di partenza non si tocca: la caccia tiene il suo ordine per la scrivania.
  assert.equal(lista[0].id, "rosso-vecchio");
});


// ─────────────────────────────────────────────────────────────────────────────
// IL QUADRO DELLA CASELLA (Nicola, 11/12/2026: «rendile più da leggere per me e poter capire velocemente il quadro della
// situazione»). Le righe sono vere, lette dai compiti dell'ufficio l'11/12 (tabella lavori, solo lettura). I conti attesi
// sono fatti a mano, riga per riga: mai calcolati con le funzioni sotto esame.
// ─────────────────────────────────────────────────────────────────────────────

const VERA_DPO = "@dpo · verde · Scrivere una scadenza per coda email, notifiche e schede SDG — 12 email, 47 notifiche, 12 schede senza un tempo di cancellazione trovato nel codice di cancellazione notturna.";
const VERA_FIRMA =
  "@operatore-automazioni · giallo · Sollecitare a Nicola la firma della card 267, ferma dal 27/11 alle 15:21 — un solo tocco su Approva può far uscire due volte un post già pubblicato sulle pagine vere di un cliente (fonte: AZIONI-IN-ATTESA.md, card 267, e LAVORO-APERTO.md, voce del 27/11 alle 15:21)";
const STANZE_PROVA: Record<string, string> = {
  "supporto-negozi": "Squadra cura dei negozianti",
  seo: "Marketing & Growth",
  tech: "Engineering",
  dpo: "Sicurezza, trust & rischio",
};
const stanzaProva = (s: string) => STANZE_PROVA[s];
const nelQuadro = () => {
  const roster = new Set([...ROSTER, "supporto-negozi", "dpo", "operatore-automazioni"]);
  const una = (riga: string, chi: string) => {
    const t = trovatiNellaRisposta(compito({ chi, risposta: `TROVATO: ${riga}` }), roster);
    assert.equal(t.length, 1, `la riga vera non si legge: «${riga.slice(0, 60)}…»`);
    return { ...t[0], stato: "nuovo" as const, promessa: null as null | { ritardo: number } };
  };
  return [
    { ...una(VERA_SUPPORTO, "supporto-negozi"), k: "supporto" }, // rosso · aspetta Nicola («appena Nicola dice»)
    { ...una(VERA_SEO, "seo"), k: "seo" }, // rosso
    { ...una(VERA_TECH, "tech"), k: "tech" }, // giallo
    { ...una(VERA_DPO, "dpo"), k: "dpo" }, // verde
    { ...una(VERA_FIRMA, "seo"), k: "firma" }, // giallo · aspetta Nicola («Sollecitare a Nicola») · senza stanza → Direzione
    // Preso da tech con la data già passata da 2 giorni.
    { ...una("@tech · verde · Riparare la prova dell'alt vuoto — passa anche con alt=\"\"", "tech"), k: "preso", stato: "preso" as const, promessa: { ritardo: 2 } },
    // Un lavoro che va all'AD.
    { ...una("@seo · giallo · Riscrivere il titolo della home — dice ancora «marketplace» (app/page.tsx)", "seo"), senior: "AD", k: "ad" },
  ];
};

test("il quadro conta per colore, per chi aspetta Nicola, per promesse scadute e per stanza", () => {
  const lista = nelQuadro();
  assert.equal(lista.find((x) => x.k === "dpo")?.senior, "dpo", "la riga vera del dpo va al dpo");
  assert.equal(lista.find((x) => x.k === "firma")?.senior, "operatore-automazioni");
  const q = quadroTrovati(lista as never, stanzaProva);
  assert.equal(q.totale, 7);
  assert.deepEqual(q.perColore, { rosso: 2, giallo: 3, verde: 2 });
  assert.equal(q.aspettanoTe, 2, "supporto («appena Nicola dice») e firma («Sollecitare a Nicola»)");
  assert.equal(q.daAffidare, 6);
  assert.equal(q.inCorso, 1);
  assert.equal(q.scaduti, 1);
  // Engineering 2 (tech, preso) · Direzione 2 (firma senza stanza, AD) · tre stanze da 1: prima quelle col rosso, poi per nome.
  assert.deepEqual(q.stanze, [
    { stanza: "Direzione", n: 2, rossi: 0 },
    { stanza: "Engineering", n: 2, rossi: 0 },
    { stanza: "Marketing & Growth", n: 1, rossi: 1 },
    { stanza: "Squadra cura dei negozianti", n: 1, rossi: 1 },
    { stanza: "Sicurezza, trust & rischio", n: 1, rossi: 0 },
  ]);
  assert.equal(STANZA_AD, "Direzione");
  // Un colore fuori dai tre resta nel totale e non sporca i conti dei colori.
  const storto = quadroTrovati([{ ...lista[3], colore: "GIALLO" }] as never, stanzaProva);
  assert.deepEqual(storto.perColore, { rosso: 0, giallo: 0, verde: 0 });
  assert.equal(storto.totale, 1);
});

test("ogni numero del quadro è un filtro: colore, aspetta te, stanza, anche insieme; l'ordine non cambia", () => {
  const lista = nelQuadro();
  const k = (xs: { k: string }[]) => xs.map((x) => x.k);
  assert.deepEqual(k(filtraTrovati(lista, {}, stanzaProva)), ["supporto", "seo", "tech", "dpo", "firma", "preso", "ad"]);
  assert.deepEqual(k(filtraTrovati(lista, { colore: "rosso" }, stanzaProva)), ["supporto", "seo"]);
  assert.deepEqual(k(filtraTrovati(lista, { aspettaTe: true }, stanzaProva)), ["supporto", "firma"]);
  assert.deepEqual(k(filtraTrovati(lista, { stanza: "Direzione" }, stanzaProva)), ["firma", "ad"]);
  assert.deepEqual(k(filtraTrovati(lista, { stanza: "Direzione", colore: "giallo", aspettaTe: true }, stanzaProva)), ["firma"]);
  assert.deepEqual(k(filtraTrovati(lista, { colore: null, stanza: null, aspettaTe: false }, stanzaProva)).length, 7, "null vale «tutti»");
});

test("il quadro si dice in due frasi; i singolari tornano e un colore a zero non si nomina", () => {
  const q = quadroTrovati(nelQuadro() as never, stanzaProva);
  assert.equal(fraseQuadro(q), "7 lavori da fare: 2 rossi, 3 gialli, 2 verdi. 2 aspettano una tua parola, 1 è in ritardo sul giorno promesso.");
  const uno = quadroTrovati([nelQuadro()[1]] as never, stanzaProva);
  assert.equal(fraseQuadro(uno), "1 lavoro da fare: 1 rosso.");
  const zero = quadroTrovati([], stanzaProva);
  assert.equal(fraseQuadro(zero), "Nessun lavoro da fare.");
  assert.deepEqual(zero.stanze, []);
});

test("la riga corta di «Se lo affidi» non promette più della frase intera", () => {
  // Il collaudo del 10/12: «lo fa da solo» sopra un lavoro che toccava un negozio. Il verde e il giallo lo dicono.
  for (const c of ["verde", "giallo"] as const) assert.match(seLoAffidiBreve(c), /negozi, clienti veri o soldi aspetta la tua firma/);
  assert.match(seLoAffidiBreve("rosso"), /parte solo con la tua firma/);
});

// ─────────────────────────────────────────────────────────────────────────────
// IN PAROLE SEMPLICI (Nicola, 11/12/2026: «parla una lingua diversa dalla mia, … che sia più semplice per capire»)
// ─────────────────────────────────────────────────────────────────────────────

const CODA_SEMPLICE =
  " In parole semplici: Alcuni dati dei clienti non si cancellano mai. Abbiamo salvati 12 email, 47 avvisi e 12 schede che restano lì per sempre. La legge sulla privacy chiede di tenerli solo per il tempo che serve. Propongo: decidere dopo quanto tempo si cancellano da soli.";

test("la frase semplice in fondo alla riga si stacca in titolo, spiegazione e proposta, e la riga resta quella di prima", () => {
  const { resto, semplice } = staccaSemplice(VERA_DPO + CODA_SEMPLICE);
  assert.equal(resto, VERA_DPO);
  assert.deepEqual(semplice, {
    titolo: "Alcuni dati dei clienti non si cancellano mai",
    spiega: "Abbiamo salvati 12 email, 47 avvisi e 12 schede che restano lì per sempre. La legge sulla privacy chiede di tenerli solo per il tempo che serve.",
    propone: "Decidere dopo quanto tempo si cancellano da soli.",
  });
  // Senza «Propongo» la proposta è vuota, il resto regge.
  assert.equal(staccaSemplice("x — y. In parole semplici: Un ordine è fermo da 3 giorni. Il cliente aspetta la spesa.").semplice?.propone, "");
  // Detta dentro la prova, in minuscolo e senza un segno davanti, è prova: non si stacca.
  const dentro = "Scrivi la guida — detto in parole semplici: la cassa non torna (quaderno)";
  assert.deepEqual(staccaSemplice(dentro), { resto: dentro, semplice: null });
  // Una frase semplice che non dice niente (un «ok») o che è ancora il modello della Carta non vale: la riga resta com'era.
  assert.equal(staccaSemplice("x — y. In parole semplici: ok. Propongo: ok").semplice, null);
  assert.equal(staccaSemplice("x — y. In parole semplici: <il problema in una frase>. <perché conta>. Propongo: <cosa fare>").semplice, null);
  // Quello che si scrive si rilegge uguale.
  const s = staccaSemplice(VERA_DPO + CODA_SEMPLICE).semplice!;
  assert.deepEqual(staccaSemplice(`x — y. ${testoSemplice(s)}`).semplice, s);
});

test("la riga TROVATO di un compito porta la sua frase semplice, e il resto del lavoro non cambia", () => {
  const roster = new Set([...ROSTER, "dpo"]);
  const senza = trovatiNellaRisposta(compito({ risposta: `Fatto.\nTROVATO: ${VERA_DPO}` }), roster)[0];
  const con = trovatiNellaRisposta(compito({ risposta: `Fatto.\nTROVATO: ${VERA_DPO}${CODA_SEMPLICE}` }), roster)[0];
  assert.equal(senza.semplice, null);
  assert.equal(con.semplice?.titolo, "Alcuni dati dei clienti non si cancellano mai");
  // Stesso segno, stesso titolo, stesso perché: la frase semplice non finisce dentro la prova né dentro «Cosa cambia».
  assert.deepEqual({ ...con, semplice: null }, senza);
  // Anche dopo «Cosa cambia»: le due parti si dividono giuste.
  const conCambia = trovatiNellaRisposta(compito({ risposta: `TROVATO: ${VERA_DPO} Cosa cambia: nessun dato resta oltre il dovuto.${CODA_SEMPLICE}` }), roster)[0];
  assert.equal(conCambia.cambia, "nessun dato resta oltre il dovuto.");
  assert.equal(conCambia.semplice?.propone, "Decidere dopo quanto tempo si cancellano da soli.");
});

test("il registro scrive e rilegge la frase semplice, e la casella la tiene anche se la prima volta mancava", () => {
  const base = { senior: "seo", titolo: "Completa la scheda Google", perche: "mancano orari e foto, vista il 9/12", colore: "giallo", roster };
  const a = rigaTrovato({ ...base, quando: "2026-12-08 10:00" });
  const b = rigaTrovato({ ...base, quando: "2026-12-08 11:00", semplice: "La nostra scheda su Google è incompleta. Chi ci cerca non trova orari né foto. Propongo: aggiungere orari e foto." });
  assert.equal(a.id, b.id);
  assert.match(b.riga, / — mancano orari e foto, vista il 9\/12\. In parole semplici: La nostra scheda su Google è incompleta\. /);
  assert.equal(b.riga.split(" · ").length, 6);
  const [riletto] = leggiRegistro(b.riga, roster, aIso).trovati;
  assert.equal(riletto.perche, "mancano orari e foto, vista il 9/12.");
  assert.equal(riletto.semplice?.titolo, "La nostra scheda su Google è incompleta");
  // Trovato due volte, la prima senza: resta la prima volta (la data), ma la frase semplice non si perde.
  const c = cacciaLavori({ roster: ROSTER, registro: [a.riga, b.riga].join("\n"), sala: [], compiti: [], marketplace: null, aIso, adesso });
  assert.equal(c.lavori.length, 1);
  assert.equal(c.lavori[0].quando, aIso("2026-12-08 10:00"));
  assert.equal(c.lavori[0].semplice?.propone, "Aggiungere orari e foto.");
  // Una frase semplice data a parte che non regge si ferma con un errore che dice come scriverla.
  assert.throws(() => rigaTrovato({ ...base, quando: "2026-12-08 12:00", semplice: "boh" }), /parole semplici non reggono/);
});

test("il file delle frasi semplici vince sulla riga, e quello che non regge si salta senza far cadere il resto", () => {
  const voci = leggiSemplici({
    voci: [
      { id: "t-aaaaaa", titolo: "Un ordine è fermo da tre giorni", spiega: "Il cliente aspetta la spesa da sabato.", propone: "chiamare il fornaio" },
      { id: "t-bbbbbb", titolo: "corto", spiega: "Questa spiegazione è lunga abbastanza.", propone: "" },
      { id: "non-un-segno", titolo: "Un titolo abbastanza lungo", spiega: "Una spiegazione abbastanza lunga.", propone: "" },
      null,
      { id: "t-aaaaaa", titolo: "Un ordine del fornaio è fermo", spiega: "Il cliente aspetta la spesa da sabato.", propone: "chiamare il fornaio" },
    ],
  });
  assert.deepEqual([...voci.keys()], ["t-aaaaaa"]);
  assert.equal(voci.get("t-aaaaaa")?.titolo, "Un ordine del fornaio è fermo");
  assert.equal(voci.get("t-aaaaaa")?.propone, "Chiamare il fornaio");
  const lavori = [
    { id: "t-aaaaaa", semplice: { titolo: "Dalla riga del senior", spiega: "Scritta in fondo alla riga TROVATO.", propone: "" } },
    { id: "t-cccccc", semplice: null },
  ];
  const fuori = applicaSemplici(lavori, voci);
  assert.equal(fuori[0].semplice?.titolo, "Un ordine del fornaio è fermo");
  assert.equal(fuori[1].semplice, null);
  // Il file che manca, vuoto o rotto non ferma la casella: niente frasi semplici, e basta.
  assert.equal(sempliciDaTesto(null).size, 0);
  assert.equal(sempliciDaTesto("{ non è json").size, 0);
  assert.equal(sempliciDaTesto("[]").size, 0);
});

test("la caccia, il turno e ogni compito dell'ufficio chiedono ai senior anche la frase semplice", () => {
  assert.match(CACCIA, /In parole semplici:/);
  assert.match(CACCIA, /Propongo:/);
  assert.match(REGOLE, /In parole semplici:/);
  // L'esempio della caccia si legge con le stesse regole della casella: titolo, spiegazione e proposta.
  const esempio = CACCIA.match(/«TROVATO: ([^»]+)»/)?.[1] ?? "";
  const [l] = trovatiNellaRisposta(compito({ risposta: `TROVATO: ${esempio}` }), roster);
  assert.equal(l.semplice?.titolo, "Un ordine del fornaio è fermo da 3 giorni");
  assert.equal(l.semplice?.propone, "Chiamare il fornaio per farlo confermare.");
});

test("il file delle frasi semplici nella memoria si legge tutto, e ogni frase è di un lavoro vero", () => {
  const testo = readFileSync(join(QUI, "../../../MyCity-Vault/90-Memoria-AI/lavori-trovati-semplici.json"), "utf8");
  const dati = JSON.parse(testo) as { voci: { id: string; originale: string; scritto: string }[] };
  const lette = sempliciDaTesto(testo);
  assert.ok(dati.voci.length >= 100, `${dati.voci.length} voci: ne aspettavo almeno 100`);
  // Nessuna voce si perde in lettura: una che non regge sparirebbe in silenzio dalla casella.
  assert.equal(lette.size, new Set(dati.voci.map((v) => v.id)).size);
  for (const v of dati.voci) {
    assert.match(v.scritto, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/, `${v.id}: «scritto» va con data e ora`);
    assert.ok(v.originale.length >= 8, `${v.id}: manca il titolo originale del senior`);
    const s = lette.get(v.id)!;
    // Sopra la riga «Dettagli» niente sigle, percorsi o parole tecniche (cervello/scrittura-umana.md).
    for (const t of [s.titolo, s.spiega, s.propone])
      assert.doesNotMatch(t, /\bAR-\d|\bt-[0-9a-f]{6}\b|\.(?:ts|tsx|mjs|md|json|sql)\b|\bUTC\b|\bGDPR\b|\bRLS\b|\bAPI\b|\bPR\b/, `${v.id}: «${t}»`);
  }
});

test("una chiamata dell'AD (AFFIDA-A) non diventa mai un passaggio caduto nel vuoto", () => {
  // Dall'11/12/2026 la guardia di prima della mossa scrive una riga AFFIDA-A ogni volta che l'AD chiama un senior. Il
  // senior lavora subito e quasi mai timbra: se la caccia la leggesse come un PASSO-A, ogni chiamata diventerebbe un
  // falso «lavoro mai preso» nella lista di Nicola. Il PASSO-A accanto resta un passaggio, per provare che la caccia guarda.
  const sala = leggiSala(
    [
      "- 2026-12-05 10:00 · @AD · AFFIDA-A · @tech · Collaudo dei fili",
      "- 2026-12-05 10:01 · @AD · AFFIDA-A · @finanza · Conto del forno",
      "- 2026-12-05 10:02 · @seo · PASSO-A · @vendite · il titolo della home",
    ].join("\n"),
    "cartellino",
  );
  assert.deepEqual(passaggiNelVuoto(sala, roster, aIso, adesso).map((x) => `${x.da}→${x.a}`), ["seo→vendite"]);
  const c = cacciaLavori({ roster: ROSTER, registro: "", sala, compiti: [], marketplace: null, aIso, adesso });
  assert.deepEqual(c.lavori.filter((l) => l.fonte === "passaggio").map((l) => l.senior), ["vendite"]);
});
