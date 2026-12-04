#!/usr/bin/env node
// 🧪 IL VOLANO, I SENSORI E LA STELLA POLARE — sedici schede del 3 luglio, verificate su oggi.
//
// Tre famiglie che rispondono a tre domande diverse della stessa specie: la macchina sa dire se sta
// imparando? sa dire cosa NON vede? sa dire se sta andando dove deve?
//
//   IL VOLANO (sto imparando?)
//   AR-046  lo storico salute registrava un numero di chiusure diverso da quello vero
//   AR-048  il voto in cima al referto divergeva dalla sonda, col verdetto fuori dai valori ammessi
//   AR-050  il conteggio delle lezioni attive era gonfiato rispetto a quelle davvero attive
//   AR-051  il tasso di applicazione era scritto a mano: la metrica che governa il volano, auto-dichiarata
//   AR-052  la prova di chiusura usava contatori di sempre, mai la recency: restava vera per sempre
//   AR-053  nessuno spazzava le previsioni scadute: marcivano aperte contando come «in corso»
//   AR-054  gli esperimenti erano un elenco senza schema né ciclo di vita
//   AR-055  le proposte di auto-riscrittura non avevano stato: la lista conteneva cose già chiuse
//
//   I SENSORI (cosa non vedo?)
//   AR-067  nessun sensore diceva se il sito era irraggiungibile: la macchina era cieca sugli ordini
//   AR-068  i rischi di compliance non avevano né owner né monitor
//   AR-069  le proposte di pezzi nuovi non avevano un cantiere con chiusura
//   AR-070  il funnel di checkout era senza sensore
//   AR-071  la puntualità delle consegne — la promessa del modello — senza sensore
//
//   LA STELLA (vado dove devo?)
//   AR-079  il silo di allocazione era conclamato e mai corretto
//   AR-080  la North Star viveva come prosa: nessuno script la misurava
//   AR-081  il pre-mortem cross-silo era un rituale manuale senza forcing-function

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");
const leggi = (p) => readFileSync(join(REPO, p), "utf8");
const json = (p) => JSON.parse(leggi(p));

const { lezioniVive } = await import(join(REPO, "cervello/misura-parziale.mjs"));
const { senzaCommenti } = await import(join(REPO, "cervello/prove-regole.mjs"));

// ── IL VOLANO ────────────────────────────────────────────────────────────────────────────────────

test("AR-046 / AR-784 · «quanti chiusi» vuol dire la stessa cosa chiunque lo scriva", () => {
  const serie = json("MyCity-Vault/90-Memoria-AI/auto-coscienza/storico-salute.json").serie;
  const cantiere = json("MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json").difetti;
  const chiusiVeri = cantiere.filter((d) => d.stato === "chiuso").length;

  // ⚠️ I PUNTI VECCHI SONO AMBIGUI, e non li riscrivo: la storia non si riscrive. Fino al 22/8 la
  // sonda scriveva in `difetti_chiusi` il TOTALE e auto-fix ci scriveva quanti ne aveva chiusi in
  // quella passata (600, 606, 608… poi 50). Chi leggeva la serie come un andamento vedeva un crollo
  // di 558 chiusure mai avvenuto — ed è la serie che disegna il grafico in Cabina.
  //
  // Un punto scritto DOPO la cura si riconosce da sé: porta il campo del flusso col suo nome.
  const nonAmbiguo = (x) => x.tipo !== "auto-fix" || x.chiusi_in_questa_passata !== undefined;
  const ultimo = [...serie].reverse().find(nonAmbiguo);
  assert.ok(ultimo, "deve esistere almeno un punto leggibile senza indovinare");
  assert.ok(Number.isFinite(ultimo.difetti_chiusi), "il punto deve portare il numero, o non è una serie");

  // ⚠️ QUI PRIMA C'ERA UN CONFRONTO NUMERICO col cantiere di adesso, e non era una proprietà: era una
  // fotografia. Basta una chiusura in blocco — cinquanta il 22/8 — e la sonda che non ha ancora
  // rigirato per farlo diventare rosso senza che nulla sia rotto. Una prova che dipende da CHI ha
  // girato per ultimo misura la fortuna, non la cura.
  //
  // L'invariante vero di uno stock è che non torna indietro: i chiusi non si "s-chiudono". È questo
  // che AR-046 violava — la serie raccontava MENO chiusure di quante ce ne fossero.
  // IL TAGLIO, e il perché — stessa regola di `INVARIANTE_DAL` in calibrazione.mjs. La storia prima
  // del 15/8 è esente e dichiarata tale: senza il taglio questa prova nasce rossa su un fatto che
  // nessuno può più riparare, e una prova che non può diventare verde si impara ad aggirare.
  //
  // ⚠️ COSA C'È NELLA PARTE ESENTE, perché esentare non vuol dire tacere: il 14/8 il totale scende
  // da 424 a 422 fra due punti della sonda nello stesso giorno. Due chiusure sparite. Non so dire da
  // qui se sia una carta riaperta, un ripristino o una scrittura persa — e inventare quale sarebbe
  // peggio del non saperlo. Da oggi in avanti un caso così fa rossa questa prova nel momento in cui
  // accade, invece di essere trovato sette giorni dopo.
  const DAL = "2026-08-15";
  const stock = serie.filter(nonAmbiguo).filter((x) => String(x.data || "") >= DAL).map((x) => x.difetti_chiusi).filter(Number.isFinite);
  const scesi = stock.map((n, i) => (i > 0 && n < stock[i - 1] ? `${stock[i - 1]} → ${n}` : null)).filter(Boolean);
  assert.deepEqual(scesi, [], "un totale di chiusi che scende: o è un altro significato, o è una perdita");
  assert.ok(ultimo.difetti_chiusi <= chiusiVeri,
    `storico dice ${ultimo.difetti_chiusi} e il cantiere ne ha ${chiusiVeri}: la serie non può contarne PIÙ del vero`);

  // E dentro la singola riga: uno stock non può stare sotto il flusso di una sola passata.
  for (const x of serie.filter((y) => Number.isFinite(y.chiusi_in_questa_passata))) {
    assert.ok(x.difetti_chiusi >= x.chiusi_in_questa_passata,
      `punto ${x.data}: totale ${x.difetti_chiusi} sotto la passata ${x.chiusi_in_questa_passata} — sono due unità di misura diverse`);
  }

  // E la cura di AR-784, sul CODICE: chi scrive quel campo ci mette uno stock, e il flusso ha un nome
  // suo. Se torna `difetti_chiusi: chiusiOra`, la serie ricomincia a mescolare due unità di misura.
  // ⚠️ Guardato SENZA COMMENTI, e il motivo è divertente: la prima versione cercava la vecchia riga
  // nel file intero e la trovava — dentro il commento che spiega perché è stata tolta. È AR-355, la
  // frase scambiata per la cura, dentro la prova del lotto che cura le copie. Qui si usa proprio la
  // funzione che quel difetto ha prodotto.
  const af = senzaCommenti(leggi("cervello/auto-fix.mjs"));
  assert.match(af, /chiusi_in_questa_passata: chiusiOra/, "il flusso deve avere un nome tutto suo");
  assert.doesNotMatch(af, /difetti_chiusi: chiusiOra/, "e non deve più occupare il campo dello stock");
});

test("AR-050 · «attive» e «vive» non sono più sinonimi a caso, e il conto QUADRA", () => {
  const dati = json("MyCity-Vault/90-Memoria-AI/auto-coscienza/apprendimento.json");
  // Il difetto: un solo numero con due significati, scritto da due script a turno.
  assert.ok(dati.meta.lezioni_per_stato, "accanto al numero deve viaggiare la partizione, o torna l'ambiguità");
  assert.equal(dati.meta.lezioni_conteggio_quadra, true, "se la somma non torna, un pezzo è sparito");

  // E la definizione è UNA, eseguibile: due copie diverse davano 471 e 381 sullo stesso file.
  const p = lezioniVive(dati);
  assert.equal(p.quadra, true, "il modulo stesso deve dichiarare che la somma torna");
  assert.ok(p.vive >= p.per_stato.attiva, "«vive» include le attive più i principi: sono due cose, e si vede");
  assert.notEqual(p.vive, p.per_stato.attiva, "…e non sono lo stesso numero: era esattamente l'ambiguità");
  // Il conto misurato: 512 vive contro 407 attive. Prima quello scarto era un numero solo, scritto
  // da due script con due significati, e la Cabina mostrava quello di chi aveva girato per ultimo.
  assert.ok(p.totale >= p.vive, "il totale non può essere minore delle vive");
});

test("AR-051 · il tasso di applicazione è CALCOLATO, non scritto a mano", () => {
  // Prima questo caso leggeva il file GIÀ SCRITTO e cercava una parola nel sorgente. Nessuna delle
  // due cose poteva fallire: togliendo dal codice la riga che scrive l'istante, il file su disco lo
  // conteneva lo stesso — restava il numero di ieri. Adesso il comando VERO gira su una copia sua
  // (`TASSO_LEZIONI_VAULT`, lo stesso idioma di COSTO_AI_FILE) e si guarda cosa ha scritto lui.
  const dir = mkdtempSync(join(tmpdir(), "tasso-lezioni-"));
  mkdirSync(join(dir, "auto-coscienza"), { recursive: true });
  // La copia parte SENZA i tre campi: se restassero, il caso resterebbe verde anche con il
  // produttore rotto — leggerebbe il valore di ieri invece di quello appena calcolato. È il motivo
  // per cui prima non mordeva.
  const partenza = JSON.parse(
    readFileSync(join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/apprendimento.json"), "utf8"),
  );
  for (const k of ["tasso_applicazione", "tasso_calcolato_il", "tasso_finestra_giorni"]) delete partenza.meta?.[k];
  writeFileSync(join(dir, "auto-coscienza/apprendimento.json"), JSON.stringify(partenza), "utf8");
  spawnSync("node", ["cervello/tasso-lezioni.mjs"], {
    cwd: REPO,
    env: { ...process.env, TASSO_LEZIONI_VAULT: dir },
    encoding: "utf8",
  });
  const dati = JSON.parse(readFileSync(join(dir, "auto-coscienza/apprendimento.json"), "utf8"));
  assert.ok(Number.isFinite(dati.meta.tasso_applicazione), "il numero dev'esserci…");
  assert.ok(dati.meta.tasso_calcolato_il, "…con l'istante in cui è stato calcolato, o è di nuovo un'opinione");
  assert.ok(Number.isFinite(dati.meta.tasso_finestra_giorni), "e con la finestra su cui è stato misurato");
});

test("AR-052 · la prova di chiusura guarda la RECENCY, non i contatori di sempre", () => {
  const src = leggi("cervello/sonda-volano.mjs");
  assert.match(src, /oreFinestra/, "senza una finestra, «il loop chiude» resta vero per sempre");
  assert.match(src, /oreFa\(d\.chiuso_il\) <= oreFinestra/, "si contano le chiusure RECENTI, non quelle di sempre");
});

test("AR-053 · le previsioni scadute vengono spazzate da un comando, a ogni giro", () => {
  const giro = leggi("cervello/giro.sh");
  assert.match(giro, /calibrazione\.mjs scadute/, "senza lo sweep marciscono aperte contando come «in corso»");
  assert.match(giro, /AR-053/, "il perché sta accanto alla cura");
});

test("AR-054 · gli esperimenti hanno uno schema e un ciclo di vita dichiarato", () => {
  const doc = leggi("cervello/auto-coscienza.md");
  // Il campo si cerca DENTRO lo schema degli esperimenti, non in tutto il file: la parola compare anche
  // nella spiegazione sotto, e togliere il campo dallo schema lasciava la prova verde (mutazione del
  // lotto del 3/12/2026).
  assert.match(doc, /"esperimenti":\[\{[^\n]*"data_misura":"AAAA-MM-GG"/, "un esperimento che non dice QUANDO è stato misurato non si chiude mai");
  assert.match(doc, /aperto\|misurato\|chiuso/, "gli stati ammessi devono essere un elenco, non testo libero");
});

test("AR-055 · le proposte di auto-riscrittura hanno uno stato, quindi possono chiudersi", () => {
  const doc = leggi("cervello/auto-coscienza.md");
  assert.match(doc, /proposte_auto_riscrittura[\s\S]{0,200}stato/, "senza stato la lista contiene cose già chiuse");
  assert.match(doc, /proposta\|firmata\|implementata\|rifiutata/, "gli stati devono essere dichiarati");
});

// ── I SENSORI ────────────────────────────────────────────────────────────────────────────────────

test("AR-067 · esiste un sensore che dice se il sito è irraggiungibile", async () => {
  // Prima questo caso cercava la parola `sito_uptime` nel testo del file. Non poteva fallire: quel
  // nome lì dentro compare cinque volte, quindi togliere la riga che DICHIARA il sensore lo lasciava
  // verde. Adesso la mappa si importa e si guarda: se il sensore non è dichiarato, non c'è.
  const { SENSOR_CLASSE } = await import(join(REPO, "cervello/verifica-sensori.mjs"));
  assert.ok(Object.hasOwn(SENSOR_CLASSE, "sito_uptime"), "era il buco: se il marketplace è giù, la macchina è cieca sugli ordini");
  assert.equal(SENSOR_CLASSE.sito_uptime, "uptime", "dichiarato con la classe sbagliata: finirebbe fra i sensori di dati");
  const src = leggi("cervello/verifica-sensori.mjs");
  assert.match(src, /MARKETPLACE_SITE_URL/, "e deve bussare a un indirizzo vero, non a una costante");
});

// ⚠️ AR-070 RESTA APERTO, e questa prova serve a impedire che si chiuda per sbaglio.
//
// La prima versione di questo caso cercava /posthog|checkout/ dentro sentinella-dati.mjs e passava
// — ma quello che trovava era la parola «checkout» dentro un commento su `git checkout`. Il mio
// stesso metro stava comprando il verde: la malattia che questo cantiere cura, dentro la prova che
// la cura. Verificato dopo: in sentinella-dati.mjs non c'è nessun sensore di funnel.
//
// Il motivo per cui non c'è NON è lavoro mancante: PostHog è stato SPENTO da Nicola il 5/7 («togli
// PostHog»), e il sensore è dichiarato `optional`. Finché è spento un sensore di funnel non può
// esistere, e fingere il contrario sarebbe peggio del buco.
//
// Quello che si può difendere oggi, e che si difende qui: uno spento deve leggersi come SPENTO, mai
// come verde. Un sensore che tace e uno che dice «tutto bene» sono la stessa riga solo per chi non
// guarda, e questa macchina ha già pagato quella confusione.
test("uno spento si legge come SPENTO, mai come verde (il buco di AR-070 resta aperto)", () => {
  const src = leggi("cervello/verifica-sensori.mjs");
  assert.match(src, /posthog_api: "optional"/, "dev'essere dichiarato facoltativo, non dato per scontato");
  assert.match(src, /non_configurato/, "spento ≠ ok: un sensore che tace non deve comprare il verde");
  assert.match(src, /togli PostHog/, "la decisione di Nicola dev'essere citata accanto allo spegnimento");

  // E il buco resta un buco: nessuno ha scritto un sensore di funnel altrove di nascosto.
  const sent = leggi("cervello/sentinella-dati.mjs");
  assert.doesNotMatch(sent, /checkout_start|funnel_drop|tasso_conversione/,
    "se un giorno arriva davvero, questa riga cade e AR-070 va richiuso con la sua prova vera");
});

test("AR-071 · la puntualità delle consegne ha il suo sensore, ed è la promessa del modello", async () => {
  // Prima questo caso cercava tre parole nel sorgente di `sentinella-dati.mjs`. Lì dentro il nome
  // del sensore compare sette volte, quindi la mutazione che lo spegneva ne cambiava una e il caso
  // restava verde. Adesso la domanda al database la COSTRUISCE una funzione pura, e qui si esegue.
  const { queryOrdiniInRitardo, SENSORE_RITARDO } = await import(join(REPO, "cervello/ordini-in-ritardo.mjs"));
  const q = queryOrdiniInRitardo("2026-08-26T23:00:00.000Z");

  // Servono TUTTE E DUE le condizioni: solo la prima conterebbe anche gli ordini consegnati in
  // tempo ieri, solo la seconda quelli che devono ancora arrivare e sono in orario.
  assert.match(q, /expected_delivery=lt\.2026-08-26T23:00:00\.000Z/, "lo slot dev'essere già passato");
  assert.match(q, /delivered_at=is\.null/, "e la consegna non ancora avvenuta");
  assert.match(q, /^orders\?/, "si guardano gli ordini, non un'altra tabella");
  assert.equal(SENSORE_RITARDO, "ordini_slot_scaduto", "il nome del sensore ha una casa sola");

  // Un istante storto NON entra in una query: una `&` aggiungerebbe un parametro alla domanda, e il
  // sensore conterebbe un'altra cosa credendo di contare i ritardi.
  for (const storto of ["", "   ", "ieri", "2026-08-26", "2026-08-26T23:00:00.000Z&limit=1"]) {
    assert.throws(() => queryOrdiniInRitardo(storto), `«${storto}» è finito dentro la query`);
  }

  // E il sensore la usa davvero: la chiamata, non il nome.
  const src = leggi("cervello/sentinella-dati.mjs");
  assert.match(src, /queryOrdiniInRitardo\(/, "il sensore deve chiedere la domanda a chi la sa costruire");
});

test("AR-068 · ogni rischio di compliance ha un owner, e vive in una casa sola", () => {
  const reg = json("MyCity-Vault/05-Soldi-Rischi/REGISTRO-RISCHI.json").rischi;
  assert.ok(reg.length >= 14);
  const senzaOwner = reg.filter((r) => !String(r.owner || "").trim());
  assert.deepEqual(senzaOwner.map((r) => r.id), [], "un rischio senza owner è un rischio di nessuno");
  const puntatore = json("MyCity-Vault/90-Memoria-AI/auto-coscienza/registro-rischi.json");
  assert.ok(puntatore._canonico, "l'altro file dev'essere un puntatore, o sono due registri che divergono");
});

test("AR-069 · le proposte di pezzi nuovi hanno un cantiere con lo stato, come i difetti", () => {
  const p = join(REPO, "MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-pezzi.json");
  assert.ok(existsSync(p), "«aggiustarsi» aveva un contratto di chiusura, «crescere» era un elenco");
  const pezzi = json("MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-pezzi.json");
  const lista = pezzi.pezzi || pezzi;
  assert.ok(Array.isArray(lista) && lista.length > 0);
  assert.deepEqual(lista.filter((x) => !x.stato).map((x) => x.id), [], "un pezzo senza stato non si può chiudere");
});

// ── LA STELLA ────────────────────────────────────────────────────────────────────────────────────

test("AR-080 · la North Star è un motore che gira e dà un numero, non prosa in un documento", () => {
  const r = spawnSync(process.execPath, [join(REPO, "cervello/north-star-check.mjs")], { encoding: "utf8" });
  const out = `${r.stdout || ""}${r.stderr || ""}`;
  assert.match(out, /Ordini pagati/, "la stella polare dev'essere un numero che qualcuno stampa");
  assert.match(out, /Fonte del numero/, "…e con la sua fonte, o è un numero orfano");
});

// AR-079 e AR-081 — il silo di allocazione misurato a ogni giro, e il suo verdetto che diventa un
// vincolo per il motore — stavano qui come due ricerche di parole dentro `giro.sh`, e nessuna delle
// due poteva diventare rossa:
//   · AR-079 cercava `_alloc_rc=$?`, cioè un idioma. Cambiare idioma la rompeva anche MIGLIORANDO il
//     codice, e togliere il vincolo la lasciava verde: guardava la forma, non l'effetto.
//   · AR-081 cercava `ALLOC_VINCOLO`, che in `giro.sh` compare cinque volte. La mutazione registrata
//     per rimettere il difetto ne rinominava una in `ALLOC_VINCOLO_SPENTO` — che contiene ancora,
//     lettera per lettera, la parola cercata.
// Le due prove sono state SOSTITUITE, non tolte: adesso vivono in
// `cervello/test/il-verdetto-che-non-arriva-al-motore.test.mjs`, che ritaglia da `giro.sh` i tratti
// veri, li esegue con un guardiano finto a 0/1/2 e guarda il prompt che arriva al motore. Da 2 casi
// che non potevano fallire a 15 che si eseguono (27/8, AR-840).
