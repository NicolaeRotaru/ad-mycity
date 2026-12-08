// 🧾 LE PROVE DEL FOGLIO DELLA VISITA — nate dal collaudo della squadra conquista negozi, 3/12/2026.
//
// IL DIFETTO CHE DIFENDONO. Il collaudatore ha preparato una visita vera, a una macelleria storica di
// Stradone Farnese, seguendo i mansionari in modo normale. Il foglio stava per dire al banco tre cose
// false. Un contributo dello Stato chiuso a luglio. Una garanzia «primo ordine in 72 ore» che nessuno
// ha firmato. Le prenotazioni di Natale, che la prima ondata non ha. Le frasi venivano dal materiale più
// comodo da copiare: il kit di vendite di giugno e la stampa tascabile di luglio.
//
// LE PROVE CHE CONTANO sono le frasi VERE di quei file, copiate come sono: è la variante che capita da
// sola. Se una di queste torna verde, il foglio può di nuovo portare al banco un fatto vecchio.
// Le frasi giuste devono restare verdi: un freno che suona su «nessun bando è aperto» si impara a
// ignorare in due giorni.
//
// IL LISTINO DEL 05/12/2026. Nicola ha tolto le tre fasce: ci sono la versione gratis, per sempre, con un
// limite al mese, e l'abbonamento unico da 100 euro al mese col primo mese gratis. Le prove sotto
// difendono il listino nuovo: rimettendo nel controllo le tre fasce o il «primo mese a metà», diventano rosse.
//
// LA TABELLA DEI LIMITI DEL 06/12/2026 (23:05, firmata da Nicola). L'abbonamento non è più «tutto illimitato»:
// vale 10 volte la versione gratis. «Se vuole i servizi senza limiti, l'abbonamento costa 100 euro al mese» fino a
// quel giorno era una frase giusta, e stava fra le verdi: adesso è rossa (regola ⑨, «limite»). Il registro finto
// qui sotto ha la forma di quello vero del 06/12.

import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, mkdtempSync, readdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dataUltimoCambio, difettiKitVisita, fattiDalRegistro, fogliDaGiudicare, testoDaHtml } from "../kit-visita-check.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = resolve(QUI, "../..");
const REGISTRO_VERO = JSON.parse(readFileSync(join(RADICE, "MyCity-Vault/90-Memoria-AI/registro-fatti.json"), "utf8"));

// Un registro finto con la stessa forma di quello vero (05/12/2026), così le prove non dipendono dal listino di oggi.
// Dentro ci sono apposta i pezzi che non vanno letti come listino: le tre fasce di prima tra parentesi e il
// passaggio a 100 euro di chi era già abbonato. Il canone si legge da DUE fatti, sdg.abbonamenti e
// pricing.abbonamento (collaudo del 05/12/2026): se non dicono la stessa cosa, il controllo è cieco.
const ABBONAMENTI = "I servizi di MyCity realizzati da SDG hanno due livelli dal 05/12/2026 (Nicola): la versione GRATIS, per sempre, con un limite al mese (una storia al giorno, 15 contenuti al mese, 30 foto e 10 video al mese fatti da SDG sul posto) e l'ABBONAMENTO unico da 100 euro al mese, con 10 volte i limiti della versione gratis (tabella firmata il 06/12/2026), col primo mese gratis. Condizioni: nessun vincolo di durata, disdetta con 30 giorni di preavviso.";
const FINTO = {
  fatti: [
    { id: "pricing.commissione", valore: "10% sul venduto tramite la piattaforma, su TUTTI gli ordini." },
    { id: "pricing.abbonamento", valore: "Dal 06/12/2026 alle 23:05 (tabella dei limiti firmata da Nicola) il listino di MyCity ha due livelli, con limiti al mese. ① GRATIS, per sempre: SDG passa 1 volta e fa 30 foto e 10 video; 30 storie, una al giorno; 15 contenuti (post, caroselli, reel) su Instagram e Facebook; Google con risposte a 10 recensioni e 1 aggiornamento della scheda; sito web fino a 5 pagine con 2 modifiche; analisi di mercato e di business con 1 rapporto, 6 concorrenti e 1 domanda. ② L'ABBONAMENTO, uno solo: 100 euro al mese, 10 volte la versione gratis: SDG passa 2 volte e fa 300 foto e 100 video; 300 storie, fino a 10 al giorno; 150 contenuti su Instagram, Facebook, TikTok e Google; Google con risposte a 100 recensioni e 10 aggiornamenti; sito fino a 7 pagine con 20 modifiche; analisi con 1 rapporto a settimana, 8 concorrenti e 10 domande. Il primo mese dell'abbonamento è gratis, una volta sola per attività; si può disdire anche nel mese gratis. Le tre fasce di prima (Base, Business, Premium) non si vendono più. Gli abbonamenti già attivi passano a 100 euro dal mese dopo. Nessun vincolo, disdetta con 30 giorni di preavviso." },
    { id: "sdg.abbonamenti", valore: ABBONAMENTI },
    { id: "negozi.prima-ondata", valore: "Fuori dalla prima ondata: caparra, prenotazioni. Contributi: oggi nessun bando è aperto." },
    { id: "pricing.mycity_gratuita", valore: "MyCity è gratuita per i negozi: entrare e stare su MyCity non costa niente." },
    { id: "consegna.promessa", valore: "Consegna: 3 euro di base per tutto il carrello. Si aggiunge 1 euro per ogni negozio in più nel carrello." },
    { id: "consegna.raggio", valore: "Si consegna fino a 5 km dal negozio, misurati sul percorso di strada." },
  ],
};
const F = fattiDalRegistro(FINTO);
const regole = (testo) => difettiKitVisita(testo, F).map((d) => d.regola);

// Il listino di prima (02/12/2026), copiato dal registro: tre fasce e primo mese a metà.
const VECCHIO = {
  fatti: FINTO.fatti.map((f) =>
    f.id === "pricing.abbonamento"
      ? { ...f, valore: "Il listino di MyCity sono tre abbonamenti mensili: Base 100 euro, Business 200 euro, Premium 300 euro (Nicola, 02/12/2026). Primo mese a metà prezzo (50, 100 e 150 euro), nessun vincolo, disdetta con 30 giorni di preavviso." }
      : f,
  ),
};

test("il registro finto si legge: 10%, la versione gratis e l'abbonamento da 100, primo mese gratis — le fasce vecchie e i 100 euro degli abbonati restano fuori", () => {
  assert.equal(F.commissione, 10);
  assert.deepEqual(F.livelli, { gratis: 0, abbonamento: 100 });
  assert.deepEqual(F.canoni, [0, 100]);
  assert.equal(F.primoMeseGratis, true);
  assert.equal(F.nessunBando, true);
});

test("il listino a tre fasce non si legge più: il controllo diventa cieco invece di giudicare col listino vecchio", () => {
  const v = fattiDalRegistro(VECCHIO);
  assert.deepEqual(v.livelli, {}, "dal listino di prima non deve uscire nessun livello");
  assert.equal(v.primoMeseGratis, false);
  // Senza il canone dell'abbonamento la regola del canone non giudica niente: è la riga di comando a uscire 2.
  assert.deepEqual(difettiKitVisita("Il Base costa 300 euro al mese.", v).map((d) => d.regola), []);
});

test("il canone si legge da sdg.abbonamenti E da pricing.abbonamento: se non coincidono, o uno non lo dice, il controllo è cieco (collaudo del 05/12)", () => {
  const con = (valore) => ({ fatti: FINTO.fatti.map((f) => (f.id === "sdg.abbonamenti" ? { ...f, valore } : f)) });
  const diverso = con(ABBONAMENTI.replace("unico da 100 euro al mese", "unico da 120 euro al mese"));
  const d = fattiDalRegistro(diverso);
  assert.equal(d.livelli.abbonamento, undefined, "con due canoni diversi non si sceglie: nessun canone");
  assert.ok(d.problemi.some((p) => /non coincidono/.test(p)), d.problemi.join(" | "));
  const muto = fattiDalRegistro(con(ABBONAMENTI.replace("unico da 100 euro al mese", "unico")));
  assert.equal(muto.livelli.abbonamento, undefined);
  assert.ok(muto.problemi.some((p) => /sdg\.abbonamenti non dice/.test(p)), muto.problemi.join(" | "));
  const primo = fattiDalRegistro(con(ABBONAMENTI.replace("col primo mese gratis", "col primo mese a metà prezzo")));
  assert.ok(primo.problemi.some((p) => /primo mese gratis/.test(p)), primo.problemi.join(" | "));
  assert.deepEqual(F.problemi, [], "il registro finto, uguale in tutti e due i fatti, non ha problemi");
  // Da riga di comando: cieco, exit 2, e lo dice.
  const dir = mkdtempSync(join(tmpdir(), "kit-visita-diverso-"));
  const registro = join(dir, "registro-fatti.json");
  const pulito = join(dir, "2026-12-06-kit-visita-pulito.md");
  writeFileSync(registro, JSON.stringify(diverso));
  writeFileSync(pulito, "# Kit visita\n\n## Il conto\nStare su MyCity è gratis; MyCity prende il 10% sul venduto.\n");
  const r = spawnSync(process.execPath, [join(RADICE, "cervello/kit-visita-check.mjs"), pulito], { encoding: "utf8", env: { ...process.env, KIT_VISITA_REGISTRO: registro } });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /cieco/);
  assert.match(r.stderr, /non coincidono/);
  // Lo stesso canone ma il primo mese diverso fra i due fatti: cieco anche così, mai un verde.
  writeFileSync(registro, JSON.stringify(con(ABBONAMENTI.replace("col primo mese gratis", "col primo mese a metà prezzo"))));
  const rp = spawnSync(process.execPath, [join(RADICE, "cervello/kit-visita-check.mjs"), pulito], { encoding: "utf8", env: { ...process.env, KIT_VISITA_REGISTRO: registro } });
  assert.equal(rp.status, 2, rp.stdout + rp.stderr);
  assert.match(rp.stderr, /primo mese gratis/);
});

test("il registro VERO si legge: se cambia forma, il controllo diventa cieco e questa prova lo dice", () => {
  const vero = fattiDalRegistro(REGISTRO_VERO);
  assert.ok(Number.isInteger(vero.commissione), "pricing.commissione non dà più una percentuale");
  assert.ok(Number.isInteger(vero.livelli.abbonamento), "pricing.abbonamento non dice più quanto costa l'abbonamento unico");
  assert.equal(vero.livelli.gratis, 0, "pricing.abbonamento non dice più che c'è la versione gratis, per sempre");
  assert.equal(vero.primoMeseGratis, true, "pricing.abbonamento non dice più che il primo mese è gratis");
  assert.ok(Number.isInteger(vero.raggioKm), "consegna.raggio non dice più fino a quanti km si consegna");
  assert.equal(vero.consegnaPerCarrello, true, "consegna.promessa non dice più che la consegna si paga per tutto il carrello");
});

test("le frasi vere del kit di vendite di giugno diventano rosse", () => {
  assert.deepEqual(regole("È gratis iniziare, e c'è pure un contributo dello Stato se vuole."), ["bando"]);
  assert.deepEqual(regole("E le dico una cosa onesta: il contributo dello Stato chiude il 21 luglio, dopo si fa a spese sue."), ["bando"]);
  assert.deepEqual(regole("La differenza è che io non sparisco dopo la firma: le garantisco il primo ordine in 72 ore e se non arriva esce senza vincoli."), ["garanzia"]);
  assert.deepEqual(regole("Glovo prende il 30%, noi arriviamo alla sua bottega prendendo 10-15%."), ["percentuale"]);
});

test("la stampa tascabile di luglio diventa rossa: canone vecchio e percentuale vecchia", () => {
  assert.deepEqual(regole("Abbonamento 50€/mese, commissione solo sul venduto."), ["canone"]);
  assert.deepEqual(regole("MyCity trattiene il 12% sul venduto."), ["percentuale"]);
});

test("la proposta fuori dalla prima ondata diventa rossa", () => {
  assert.deepEqual(regole("Proponi la prenotazione dei tagli di Natale: è il dolore di dicembre."), ["prima-ondata"]);
  assert.deepEqual(regole("Con MyCity può chiedere la caparra sugli ordini grandi."), ["prima-ondata"]);
});

test("una negazione in coda non salva una garanzia", () => {
  assert.deepEqual(regole("Le garantisco il primo ordine in 72 ore, non si preoccupi."), ["garanzia"]);
});

test("le frasi giuste restano verdi", () => {
  const giuste = [
    "Stare su MyCity non costa niente: MyCity prende il 10% su tutti gli ordini che passano dal sito.",
    "Oggi nessun bando è aperto.",
    "Glovo le toglie il 30% su ogni consegna.",
    "Se vuole di più, l'abbonamento costa 100 euro al mese e vale 10 volte la versione gratis.",
    "Le prenotazioni non ci sono ancora: si parte dal ritiro in negozio.",
    "Una garanzia la può dare solo Nicola con la sua firma (🔴): oggi non è autorizzata.",
    "Non le garantisco ordini: le prometto che tra tre settimane guardiamo i numeri insieme.",
    "Non promettere neanche le prenotazioni di Natale, perché non fanno parte della prima ondata.",
    "- **Stare su MyCity:** 0 € al mese, nessun costo fisso.",
  ];
  for (const g of giuste) assert.deepEqual(regole(g), [], g);
});

test("da riga di comando: un foglio con un prezzo vecchio esce 1, uno pulito esce 0", () => {
  const dir = mkdtempSync(join(tmpdir(), "kit-visita-"));
  const sporco = join(dir, "2026-12-03-kit-visita-prova.md");
  const pulito = join(dir, "2026-12-03-kit-visita-pulito.md");
  const meta = join(dir, "2026-12-06-kit-visita-meta.md");
  writeFileSync(sporco, "# Kit visita\n\n## Il conto\nAbbonamento 50€/mese e il 10% sul venduto.\n");
  writeFileSync(pulito, "# Kit visita\n\n## Il conto\nStare su MyCity è gratis; MyCity prende il 10% sul venduto. L'abbonamento costa 100 euro al mese, e il primo mese è gratis.\n");
  writeFileSync(meta, "# Kit visita\n\n## Il conto\nUn mese alla volta, disdice quando vuole. Il primo mese costa la metà.\n");
  const script = join(RADICE, "cervello/kit-visita-check.mjs");
  const r1 = spawnSync(process.execPath, [script, sporco], { encoding: "utf8" });
  const r0 = spawnSync(process.execPath, [script, pulito], { encoding: "utf8" });
  const rm = spawnSync(process.execPath, [script, meta], { encoding: "utf8" });
  assert.equal(r1.status, 1, r1.stdout + r1.stderr);
  assert.match(r1.stdout, /canone/);
  assert.equal(r0.status, 0, r0.stdout + r0.stderr);
  assert.equal(rm.status, 1, "la frase della scheda del 26/11 «il primo mese costa la metà» deve uscire 1: " + rm.stdout + rm.stderr);
});

test("da riga di comando: col registro nella forma di prima il controllo è cieco ed esce 2, anche su un foglio pulito", () => {
  const dir = mkdtempSync(join(tmpdir(), "kit-visita-cieco-"));
  const registro = join(dir, "registro-fatti.json");
  const pulito = join(dir, "2026-12-06-kit-visita-pulito.md");
  writeFileSync(registro, JSON.stringify(VECCHIO));
  writeFileSync(pulito, "# Kit visita\n\n## Il conto\nStare su MyCity è gratis; MyCity prende il 10% sul venduto.\n");
  const script = join(RADICE, "cervello/kit-visita-check.mjs");
  const r = spawnSync(process.execPath, [script, pulito], { encoding: "utf8", env: { ...process.env, KIT_VISITA_REGISTRO: registro } });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /cieco/);
  assert.match(r.stderr, /registro alternativo/, "il registro delle prove deve dichiararsi");
  const ok = spawnSync(process.execPath, [script, pulito], { encoding: "utf8", env: { ...process.env, KIT_VISITA_REGISTRO: join(dir, "finto.json") } });
  assert.notEqual(ok.status, 0, "un registro che non c'è non può uscire verde");
});

test("i fogli più vecchi dell'ultimo cambio dei fatti sono storia: non si giudicano col listino nuovo", () => {
  const { giudicati, storia } = fogliDaGiudicare(
    ["2026-11-20-kit-visita-a.md", "2026-12-03-kit-visita-b.md", "2026-12-04-kit-visita-c.md", "2026-12-04-scheda.md"],
    "2026-12-03",
  );
  assert.deepEqual(giudicati, ["2026-12-03-kit-visita-b.md", "2026-12-04-kit-visita-c.md"]);
  assert.deepEqual(storia, ["2026-11-20-kit-visita-a.md"]);
  assert.match(String(dataUltimoCambio(REGISTRO_VERO)), /^\d{4}-\d{2}-\d{2}$/, "il registro vero non dà più la data dell'ultimo cambio");
});

test("SUL REPO VERO: ogni foglio della visita nato dopo l'ultimo cambio dei fatti dice solo il vero", (t) => {
  // È la guardia vera: un foglio con un prezzo, un bando o una garanzia vecchi non entra nel repo.
  const cartella = join(RADICE, "consegne/vendite");
  const nomi = existsSync(cartella) ? readdirSync(cartella) : [];
  const { giudicati } = fogliDaGiudicare(nomi, dataUltimoCambio(REGISTRO_VERO));
  if (!giudicati.length) {
    // Zero fogli guardati è ⚪, non un verde: la prova lo dice invece di passare muta.
    t.skip("nessun foglio della visita nato dopo l'ultimo cambio dei fatti: niente da guardare oggi");
    return;
  }
  const fatti = fattiDalRegistro(REGISTRO_VERO);
  const sbagliati = giudicati.flatMap((n) =>
    difettiKitVisita(readFileSync(join(cartella, n), "utf8"), fatti).map((d) => `${n} riga ${d.riga} (${d.regola}): «${d.frase}»`),
  );
  assert.deepEqual(sbagliati, [], `fogli della visita con fatti che non tornano col registro (${giudicati.length} guardati)`);
});

// ─── IL SECONDO COLLAUDO (3/12/2026, un forno di Piazza Borgo) ───────────────────────────────
// Il collaudatore ha scritto un foglio con 14 frasi sbagliate e la prima versione ne vedeva una. Sono
// copiate esatte dai file vecchi del repo (checklist e dossier di luglio, scheda del 26/11, kit di giugno)
// o scritte come le scrive chiunque, senza malafede.

const contiene = (testo, regola) => assert.ok(regole(testo).includes(regola), `«${testo}» doveva essere rosso per ${regola}, è ${JSON.stringify(regole(testo))}`);

test("le percentuali vecchie diventano rosse anche dopo una freccia, un «vs» o i due punti", () => {
  contiene("Confronto choc: **Glovo/Deliveroo 25-30% → MyCity 12%.**", "percentuale");
  contiene("| ☐ | Spiegato: 12% solo su ordini consegnati | |", "percentuale");
  contiene('pitch "10-15% vs 30% + ti porto clienti"', "percentuale");
  contiene("Si paga solo una piccola commissione quando arriva un ordine — cioè solo se le porto clienti.", "percentuale");
  contiene("Zero commissioni sullo scontrino esistente.", "percentuale");
});

test("il listino del 05/12: le tre fasce, il primo mese a metà e un canone diverso da 0 e 100 diventano rossi", () => {
  // Erano frasi giuste fino al 05/12/2026 (stavano nelle liste verdi qui sotto): col listino nuovo sono vecchie.
  contiene("Se vuole i servizi, il Base costa 100 euro al mese.", "canone");
  contiene("Se prende il Base, il primo mese 50 euro al mese, poi 100 euro al mese.", "canone");
  // Dalla scheda della visita del 26/11, copiate come sono.
  contiene("Il primo mese costa la metà.", "canone");
  contiene("Il Base costa circa 10 € al giorno: l'incasso di 4 colazioni. E il primo mese costa la metà.", "canone");
  contiene("Chi vuole tutto fatto, con una persona di riferimento: Premium.", "canone");
  contiene("Il Business costa 200 euro al mese.", "canone");
  contiene("La versione gratis costa 50 euro al mese.", "canone");
  // 100 è un canone vero, ma non della versione gratis.
  contiene("La versione gratis costa 100 euro al mese.", "canone");
  contiene("L'abbonamento costa 200 euro al mese.", "canone");
});

test("il listino del 05/12: i prezzi scritti alla buona diventano rossi (collaudo del 05/12)", () => {
  for (const t of [
    "Business 200 €",
    "Con Business 200 € avete anche i video.",
    "L'abbonamento costa 120 euro.",
    "Il primo mese costa 50 euro.",
    "Primo mese 50 €",
    "100 € al giorno",
    "| Al mese | 0 € | 120 € |",
    "| Primo mese | 0 € | 50 € |",
    "L'abbonamento costa 100 euro e il primo mese 50.",
    "€ 300 al mese",
  ]) contiene(t, "canone");
});

test("il listino del 05/12: le frasi giuste restano verdi", () => {
  const giuste = [
    "L'abbonamento costa 100 euro al mese, e il primo mese è gratis.",
    "La versione gratis costa 0 euro al mese, per sempre.",
    "Le tre fasce di prima (Base, Business, Premium) non si vendono più.",
    "Il primo mese dell'abbonamento è gratis, poi 100 € al mese.",
    "La scheda Google Business la sistemiamo noi, anche con la versione gratis.",
    "La scheda Google My Business la sistemiamo noi, anche con la versione gratis.",
    "| Primo mese | 0 € | gratis |",
    "| Al mese | 0 € | 100 € |",
  ];
  for (const g of giuste) assert.deepEqual(regole(g), [], g);
});

test("i canoni al giorno, del livello sbagliato o «solo se paga» diventano rossi", () => {
  contiene("Sono 10 € al giorno, e il primo mese 5", "canone");
  contiene("Il Base costa circa 10 € al giorno", "canone");
  contiene("Il Base costa 300 euro al mese.", "canone");
  contiene("Oggi un'attività nuova esce dalla prova solo se paga un abbonamento, cioè almeno 100 € al mese", "gratuita");
  contiene("Senza abbonamento la vetrina non si vede sul marketplace.", "gratuita");
});

test("rimborsi dello Stato, garanzie dette come fatti e ordinazioni diventano rossi", () => {
  contiene("non solo costo zero: lo Stato ti rimborsa il 40%, ma chiude il 21 luglio", "bando");
  contiene("Nessun bando adesso, ma c'è il contributo dello Stato.", "bando");
  contiene("Nessun negozio resta a 0 ordini la prima settimana.", "garanzia");
  contiene("Il primo ordine arriva entro 72h.", "garanzia");
  contiene("Per stare dentro non paga niente, e le garantisco il primo ordine entro la settimana.", "garanzia");
  contiene("| novembre-dicembre | panetterie, pasticcerie | ordinazioni e regali delle feste |", "prima-ondata");
  contiene("Proporre per primo: le torte su ordinazione con ritiro.", "prima-ondata");
  contiene("I clienti possono prenotare il panettone per la vigilia", "prima-ondata");
  contiene("Chi telefona per mettere da parte qualcosa può farlo dal sito.", "prima-ondata");
});

test("la consegna: «per negozio», «gratis» e oltre il raggio diventano rossi", () => {
  contiene("La consegna costa 3 euro per negozio.", "consegna");
  contiene("La consegna è gratis per i suoi clienti.", "consegna");
  contiene("Consegniamo in tutta la provincia.", "consegna");
  contiene("Le consegne arrivano fino a 10 km dal forno.", "consegna");
});

test("le frasi giuste del secondo collaudo restano verdi, anche andate a capo", () => {
  const giuste = [
    "Se prende l'abbonamento, il primo mese è gratis, poi 100 euro al mese.",
    "Proporre per primo: gli ordini dal sito col ritiro in negozio. Non promettere: le prenotazioni dei tagli con data e la caparra (non ci sono\nancora), consegne senza catena del freddo.",
    "Oggi nessun\nbando è aperto, e i contributi non si promettono.",
    "La consegna costa 3 euro per tutto il carrello, più 1 euro per ogni negozio in più.",
    "Si consegna fino a 5 km dal negozio; il ritiro in negozio è gratis per il cliente.",
    "Se arrivano tre ordini da 15 euro, sono 45 euro al giorno di incasso in più.",
    "Il 60% dei clienti chiede se fa consegne.",
    "Il suo ricarico sul pane è del 40%, da confermare col titolare.",
    "Non deve pagare niente per stare su MyCity.",
    "Il fattorino è assicurato all'INAIL prima della prima consegna.",
    "Con Glovo quanto le tolgono, il 30%?",
    "TIPO PROBABILE: scottato — confidenza 60% — lo smentirebbe: se chiede subito dei prezzi.",
    "Parole sue: il banco, il retrobottega, le prenotazioni di Natale (non proporle: non ci sono ancora).",
    "- Leve fuori listino (sconti, mesi gratis, garanzie): nessuna è autorizzata, non si nominano.",
    "- **Sconti, mesi gratis, garanzie:** non si offrono.",
  ];
  for (const g of giuste) assert.deepEqual(regole(g), [], g);
});

test("la riga del difetto è quella dove comincia la frase, anche in un paragrafo andato a capo", () => {
  const d = difettiKitVisita("# Foglio\n\nPrima riga del paragrafo senza niente.\nSeconda riga: le garantisco\nil primo ordine.\n", F);
  assert.equal(d.length, 1);
  assert.equal(d[0].regola, "garanzia");
  assert.equal(d[0].riga, 4);
});

test("da riga di comando: zero fogli guardati non è un verde", () => {
  const vuota = mkdtempSync(join(tmpdir(), "kit-visita-vuota-"));
  const r = spawnSync(process.execPath, [join(RADICE, "cervello/kit-visita-check.mjs"), join(vuota, "non-esiste-kit-visita.md")], { encoding: "utf8" });
  assert.notEqual(r.status, 0, "un file che non c'è non può uscire verde");
});

// ─── LA SCHEDA DELLA VISITA E IL LINK D'ISCRIZIONE (terza passata sul listino, 06/12/2026) ────────────────────
// Il difetto che tengono (grave, «chiuso male» due volte): la scheda della visita (consegne/vendite/2026-11-26-
// scheda-visita.html, il .md e il .pdf) chiudeva con «Iscrizione insieme, dal suo telefono: mycity-marketplace.com/sell»
// anche per chi voleva i servizi. Chi si iscrive da lì finisce sulla pagina dell'abbonamento del sito, che mostra ancora
// le tre fasce di prima. Per i servizi il titolare dice sì a chi gli porta la proposta; /sell resta solo per la vetrina
// «Solo MyCity», e la frase lo dice. Rimettendo nella scheda la chiusura di prima, queste prove diventano rosse.
const SCHEDA = join(RADICE, "consegne/vendite/2026-11-26-scheda-visita");
const linkServizi = (testo) => difettiKitVisita(testo, fattiDalRegistro(REGISTRO_VERO)).filter((d) => d.regola === "link-servizi");
// La chiusura di prima, copiata com'era nella scheda fino al 06/12/2026 (commit 0781a2acd).
const CHIUSURA_DI_PRIMA = '<li><span><b>Iscrizione insieme, dal suo telefono:</b> <span class="indirizzo">mycity-marketplace.com/sell</span>. Servono tipo di attività, nome, indirizzo, partita IVA e telefono. Subito dopo, i dati di chi firma. Iscriversi è gratis.</span></li>';

test("SUL REPO VERO: la scheda della visita non manda a /sell chi vuole i servizi, e il link lo dà solo per la vetrina", () => {
  const html = readFileSync(`${SCHEDA}.html`, "utf8");
  const testo = testoDaHtml(html);
  assert.deepEqual(linkServizi(testo).map((d) => d.frase), [], "la scheda manda a /sell senza dire che è solo per la vetrina «Solo MyCity»");
  assert.match(testo, /mycity-marketplace\.com\/sell/, "la vetrina «Solo MyCity» deve avere ancora il suo link nella scheda");
  // La chiusura è una sequenza vera (<ol class="passi">): la prova guarda proprio quella.
  const chiusura = html.match(/<section id="chiudere">[\s\S]*?<\/section>/);
  assert.ok(chiusura, "la scheda non ha più la sezione «Come chiudere»: la prova non sa dove guardare");
  assert.deepEqual(linkServizi(testoDaHtml(chiusura[0])), []);
  assert.deepEqual(linkServizi(readFileSync(`${SCHEDA}.md`, "utf8")), [], "la nota della scheda manda a /sell chi vuole i servizi");
});

test("la chiusura di prima, rimessa nella scheda della visita, fa diventare rossa la prova", () => {
  const html = readFileSync(`${SCHEDA}.html`, "utf8");
  const rotta = html.replace(/(<section id="chiudere">[\s\S]*?<ol class="passi">)/, `$1\n          ${CHIUSURA_DI_PRIMA}`);
  assert.notEqual(rotta, html, "non trovo la lista dei passi per chiudere: la prova va riletta");
  assert.ok(linkServizi(testoDaHtml(rotta)).length > 0, "col link /sell come chiusura per tutti la prova doveva diventare rossa");
  // E anche una frase che lo dà per la vetrina e per i servizi insieme.
  assert.ok(linkServizi("Per la vetrina e per i servizi: mycity-marketplace.com/sell.").length > 0);
});

test("SUL REPO VERO: il PDF della scheda della visita dice la stessa chiusura della pagina", (t) => {
  const prova = spawnSync("pdftotext", ["-v"], { encoding: "utf8" });
  if (prova.error) {
    t.skip("pdftotext non c'è su questa macchina: il PDF non si legge da qui (la pagina sì, nella prova sopra)");
    return;
  }
  const r = spawnSync("pdftotext", ["-layout", `${SCHEDA}.pdf`, "-"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  // pdftotext va a capo dentro le frasi, anche subito dopo un trattino («mycity-» a fine riga): si rimettono insieme
  // le righe di uno stesso blocco, e la parola spezzata dopo il trattino.
  const testo = r.stdout.replace(/-[ \t]*\n[ \t]*(?=\S)/g, "-").split(/\n\s*\n/).map((b) => b.replace(/\s+/g, " ").trim()).join("\n\n");
  assert.deepEqual(linkServizi(testo).map((d) => d.frase), [], "il PDF manda a /sell chi vuole i servizi: va rifatto dalla pagina");
  assert.match(testo, /mycity-marketplace\.com\/sell/);
});

test("una pagina con tanti «<» senza chiusura si legge in fretta (AR-1432)", () => {
  // Il difetto che tiene (minore, trovato dalla radiografia del perimetro il 06/12/2026): `testoDaHtml` toglieva i
  // tag con /<[^>]+>/, che su un «<» mai chiuso riparte da ogni «<» e legge tutto il resto del testo. Con 50.000
  // «<» ci metteva 2,7 secondi (misurati il 06/12), e il tempo cresce col quadrato del testo: il controllo della
  // scheda poteva restare appeso su una pagina rotta.
  // Con /<[^<>]+>/ la ricerca si ferma al «<» dopo: 50.000 «<» in pochi millisecondi.
  const t0 = performance.now();
  // Senza nessun «>» in tutto il testo: con un «>» in fondo la ricerca vecchia trovava il tag al primo colpo.
  testoDaHtml("<".repeat(50000) + " fine");
  const ms = performance.now() - t0;
  assert.ok(ms < 500, `50.000 «<» letti in ${Math.round(ms)} ms: la ricerca dei tag riparte da capo a ogni «<»`);
  assert.equal(testoDaHtml("a <b>b</b> < c"), "a b < c", "un «<» da solo, in mezzo al testo, resta");
});

// ─── ⑨ NESSUN LIVELLO È «ILLIMITATO» (tabella dei limiti del 06/12/2026) ──────────────────────────────────────────
// Il difetto che tengono: fino al 06/12 la scheda della visita diceva «Se vuole tutto senza limiti, l'abbonamento
// costa 100 € al mese», e il controllo non aveva una regola per dirlo. Adesso l'abbonamento vale 10 volte la versione
// gratis, con un limite al mese. Le frasi rosse sono quelle vere della scheda di prima, copiate come erano.
test("⑨ «senza limiti» detto di un livello diventa rosso, anche con le frasi vere della scheda di prima", () => {
  const rosse = [
    "Si parte gratis, per sempre, con un limite al mese. Se vuole tutto senza limiti, l'abbonamento costa 100 € al mese, e il primo mese è gratis.",
    "Quale proporre: si parte dalla versione gratis. L'abbonamento a chi vuole tutto senza limiti, per esempio più storie o più video di quelli del mese.",
    "Se vuole i servizi senza limiti, l'abbonamento costa 100 euro al mese.",
    "Gratis per sempre, o tutto illimitato a 100 € al mese.",
    "Con la versione gratis foto e video illimitati.",
  ];
  for (const r of rosse) assert.ok(regole(r).includes("limite"), r);
  const [d] = difettiKitVisita("L'abbonamento è tutto illimitato.", F).filter((x) => x.regola === "limite");
  assert.match(d.messaggio ?? d.perche ?? JSON.stringify(d), /10 volte la versione gratis/, "il messaggio dice quanto vale l'abbonamento, letto dal registro");
});

// La tabella del listino della scheda di prima, copiata com'era (righe dalla 308 alla 313 dell'html, commit f03693a6a).
// Le celle «Senza limite» non nominano un livello: lo dice la colonna. Lette come frasi erano verdi.
const TABELLA_DI_PRIMA = [
  "| Listino | Versione gratis | Abbonamento |",
  "| --- | --- | --- |",
  "| Al mese | 0 € | 100 € |",
  "| Storie | Una al giorno, circa 30 al mese | Senza limite |",
  "| Post | 15 al mese, circa 4 a settimana | Senza limite |",
  "| Foto e video | 30 foto e 10 video al mese, SDG viene sul posto | Senza limite |",
  "| Il resto | Tutti gli altri servizi, con un limite al mese | Tutto illimitato, sempre a disposizione |",
  "| Stare su MyCity | Gratis | Gratis |",
].join("\n");

test("⑨ nelle tabelle del listino la colonna dice il livello: «Senza limite» sotto «Abbonamento» è rosso", () => {
  const righe = difettiKitVisita(TABELLA_DI_PRIMA, F).filter((d) => d.regola === "limite").map((d) => d.riga);
  assert.deepEqual(righe, [4, 5, 6, 7], "le quattro righe con «Senza limite» o «Tutto illimitato» nella colonna dell'abbonamento");
  // La stessa tabella letta dalla pagina html, con la riga vuota dopo ogni riga.
  const html = `<table><tr><th>Listino</th><th>Versione gratis</th><th>Abbonamento</th></tr><tr><th>Storie</th><td>Una al giorno</td><td>Senza limite</td></tr></table>`;
  assert.ok(difettiKitVisita(testoDaHtml(html), F).some((d) => d.regola === "limite"), testoDaHtml(html));
  // Le righe giuste di oggi restano verdi, e così una tabella che non è il listino o una cella del concorrente.
  const giusta = [
    "| Listino | Versione gratis | Abbonamento |",
    "| Foto e video | SDG passa 1 volta al mese: 30 foto e 10 video | SDG passa 2 volte al mese: fino a 300 foto e 100 video |",
    "| Storie | 30 al mese, una al giorno | Fino a 300 al mese, fino a 10 al giorno, non illimitate |",
    "",
    "| Servizio | Glovo | Noi |",
    "| Consegne | illimitate con Glovo Prime | 3 € per carrello |",
    "",
    "| Cosa | Oggi | Con MyCity |",
    "| --- | --- | --- |",
    "| Prodotti in vetrina | 12 | senza limiti |",
  ].join("\n");
  assert.deepEqual(difettiKitVisita(giusta, F).filter((d) => d.regola === "limite"), []);
});

test("⑨ «senza limiti» negato, o detto d'altro, resta verde", () => {
  const verdi = [
    "L'abbonamento non è illimitato: vale 10 volte la versione gratis.",
    "Stare su MyCity è gratis: carica prodotti senza limiti.",
    "Ritiro in negozio gratis, senza limiti di orario.",
    "Con Glovo Prime le consegne sono illimitate, con l'abbonamento hai 150 contenuti.",
    "Si parte gratis, per sempre, con un limite al mese. Se vuole di più, l'abbonamento costa 100 € al mese e le dà 10 volte tanto.",
  ];
  for (const v of verdi) assert.deepEqual(regole(v).filter((x) => x === "limite"), [], v);
});

test("⑨ da riga di comando: un foglio che promette l'abbonamento «tutto illimitato» esce 1", () => {
  const dir = mkdtempSync(join(tmpdir(), "kit-visita-illimitato-"));
  const registro = join(dir, "registro-fatti.json");
  writeFileSync(registro, JSON.stringify(FINTO));
  const rosso = join(dir, "2026-12-07-kit-visita-rosso.md");
  writeFileSync(rosso, "# Kit visita\n\n## I prezzi\nSi parte gratis. Se vuole tutto senza limiti, l'abbonamento costa 100 € al mese.\n");
  const r = spawnSync(process.execPath, [join(RADICE, "cervello/kit-visita-check.mjs"), rosso], { encoding: "utf8", env: { ...process.env, KIT_VISITA_REGISTRO: registro } });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /limite/);
  const verde = join(dir, "2026-12-07-kit-visita-verde.md");
  writeFileSync(verde, "# Kit visita\n\n## I prezzi\nSi parte gratis. Se vuole di più, l'abbonamento costa 100 € al mese e vale 10 volte la versione gratis.\n");
  const v = spawnSync(process.execPath, [join(RADICE, "cervello/kit-visita-check.mjs"), verde], { encoding: "utf8", env: { ...process.env, KIT_VISITA_REGISTRO: registro } });
  assert.equal(v.status, 0, v.stdout + v.stderr);
});

test("⑨ SUL REPO VERO: la scheda della visita e la sua nota non promettono niente «senza limiti»", () => {
  const vero = fattiDalRegistro(REGISTRO_VERO);
  for (const [nome, testo] of [["pagina", testoDaHtml(readFileSync(`${SCHEDA}.html`, "utf8"))], ["nota", readFileSync(`${SCHEDA}.md`, "utf8")]]) {
    const d = difettiKitVisita(testo, vero).filter((x) => x.regola === "limite");
    assert.deepEqual(d.map((x) => x.frase ?? x), [], `la ${nome} della scheda della visita promette un livello senza limiti`);
  }
  // La scheda di prima, con la frase «Se vuole tutto senza limiti», diventa rossa: la prova non è vuota.
  const prima = readFileSync(`${SCHEDA}.html`, "utf8").replace(/<p class="dire">[^<]*<\/p>/, '<p class="dire">Si parte gratis, per sempre, con un limite al mese. Se vuole tutto senza limiti, l\'abbonamento costa 100 € al mese, e il primo mese è gratis.</p>');
  assert.ok(difettiKitVisita(testoDaHtml(prima), vero).some((x) => x.regola === "limite"));
});
