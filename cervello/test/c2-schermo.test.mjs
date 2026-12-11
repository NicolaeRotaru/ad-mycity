// AR-244 · AR-225 · AR-417 — LA PROVA SULLO SCHERMO: il Pannello vero, guidato da un browser vero.
//
// Perché a runtime e non solo con una funzione pura. Tre di questi difetti finiscono in pixel e in
// un indirizzo, cioè in cose che si vedono solo facendo girare l'app:
//  · AR-417 — la protezione per la barra del gesto dell'iPhone era scritta in quattro punti e non
//    faceva niente perché mancava una riga nella dichiarazione del viewport. La scheda lo dice
//    chiaro: «verificarlo per osservazione, non rileggendo il file» — era stata chiusa a occhio.
//  · AR-225 — la tabella dei numeri non ci sta in un telefono: la colonna «30 giorni» finiva fuori.
//    La cura è di forma (una scheda per KPI sotto `sm`), quindi la prova onesta è guardare lo
//    schermo largo 375 punti e misurare se qualcosa sborda.
//  · AR-244 — che l'indirizzo sappia nominare un posto lo prova `c2-indirizzo.test.mjs`; qui si
//    prova l'altra metà: che il Pannello lo LEGGA all'avvio e lo SCRIVA quando ci si sposta.
//
// Come si esegue: `node cervello/test/c2-schermo.test.mjs`. Se un Pannello gira già, lo usa
// (`PANNELLO_URL`); altrimenti se lo avvia da solo e alla fine lo spegne.
//
// ⚠️ Se il Pannello non parte, questo test è ROSSO — non verde con una scusa. «Non l'ho potuto
// vedere da qui» non è una prova che il difetto è chiuso.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { existsSync } from "node:fs";
import { avviaPannello, spegniPannello } from "./aiuto-pannello.mjs";
import { possoGuidareIlPannello, rigaSalto } from "../ambiente-prova.mjs";

// Il percorso era scritto a mano — `/opt/node22/lib/node_modules/` — cioè la cartella di UNA
// macchina sola: la mia. In CI non esiste, quindi Playwright non si trovava e la prova moriva
// dicendo «rotto» quando il vero problema era «non ho potuto guardare». È la stessa forma di AR-329,
// il percorso finto dato per buono. Adesso si parte da questo file e si lascia decidere a Node.
const require = createRequire(import.meta.url);
const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, "..", "..");
const PORTA = Number(process.env.PANNELLO_PORT || 3939);
const URL_BASE = (process.env.PANNELLO_URL || `http://127.0.0.1:${PORTA}`).replace(/\/+$/, "");
// La password del login dell'Ufficio per il Pannello di prova: quella dell'ambiente se c'è (un Pannello già
// acceso la usa), altrimenti una finta lunga abbastanza (almeno 16 caratteri, come vuole il login vero).
const PASSWORD_PROVA = process.env.PANNELLO_PASSWORD || "prova-schermo-ufficio-2026-12-09";
// Telefono: è lì che questi tre difetti si vedono (safe-area, colonna fuori schermo, link ricevuto).
const TELEFONO = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true };

let server = null;
let browser = null;

/**
 * C'è un browser da guidare, qui? In CI no: non c'è Playwright e non c'è il Pannello acceso.
 *
 * Lì la risposta onesta non è «rotto» — manderebbe a cercare un bug che non c'è — e nemmeno «a
 * posto», che dichiarerebbe provato ciò che nessuno ha guardato. È **⚪ non l'ho potuto vedere**, e
 * si dichiara uscendo con `1..0 # SKIP <perché>`, che il banco conta a parte e non come verde.
 * Dove il browser c'è (questa macchina, il VPS) il test gira per intero e un fallimento resta ROSSO.
 */
function browserDisponibile() {
  return Boolean(risolviPlaywright());
}

/**
 * Playwright può stare in tre case diverse: accanto al repo, dentro il Pannello, o installato per
 * tutta la macchina. Il percorso scritto a mano ne conosceva UNA — la terza, su questo contenitore —
 * e cercare solo lì o solo nelle prime due dà lo stesso errore da lati opposti. Le si prova tutte.
 */
function risolviPlaywright() {
  const case_ = [
    import.meta.url,
    join(RADICE, "pannello", "package.json"),
    join(RADICE, "package.json"),
    process.env.NODE_PATH || "",
    "/opt/node22/lib/node_modules/",
  ].filter(Boolean);
  for (const dove of case_) {
    try {
      return createRequire(dove)("playwright");
    } catch {
      /* la casa dopo */
    }
  }
  return null;
}

async function raggiungibile() {
  try {
    const r = await fetch(URL_BASE + "/", { signal: AbortSignal.timeout(4000) });
    return r.status === 200;
  } catch {
    return false;
  }
}

// Prima di qualunque cosa: se non c'è niente da guidare, si dichiara e si esce. Va fatto QUI, prima
// che `node:test` registri i casi — altrimenti il TAP contiene già dei test e il salto non si legge.
// Prima di qualunque cosa: gli strumenti per guardare ci sono, su questa macchina?
//
// La domanda era UNA SOLA — «c'è Playwright?» — e le cose da avere sono DUE: il browser da guidare
// e `pannello/node_modules`, senza cui `npm run dev` esce subito con `next: not found`. Chi non
// aveva il browser saltava in un secondo dichiarando ⚪; chi aveva il browser ma non il Pannello
// installabile aspettava che il server morisse e usciva ROSSO — stessa cecità, due colori diversi,
// e il secondo bloccava il cancello di tutti (AR-437). Adesso la domanda è una e sta in
// `cervello/ambiente-prova.mjs`, dove la leggono anche il cancello e il banco.
const possibile = possoGuidareIlPannello({
  esisteInPannello: (f) => existsSync(join(RADICE, "pannello", f)),
  playwright: browserDisponibile(),
});
if (!possibile.puoi) {
  console.log("TAP version 13");
  console.log(rigaSalto({ motivo: possibile.motivo, comando: possibile.comando, difetti: ["AR-225", "AR-417", "AR-244"] }));
  process.exit(0);
}

before(async () => {
  // L'avvio sta in `aiuto-pannello.mjs`, in un posto solo: prima questo blocco era copiato identico
  // anche in `c4-schermo-coda`, e nessuna delle due copie si accorgeva se «npm run dev» moriva
  // subito — aspettavano tre minuti a testa un server già morto, e da sole sfondavano il tetto di
  // tempo dell'intera suite del cervello.
  // Dal 9/12/2026 l'Ufficio si apre solo col login (pannello/src/lib/accesso.ts): il Pannello di prova parte
  // con una password finta, e le prove dell'Ufficio entrano dalla porta vera (apriUfficio, sotto).
  process.env.PANNELLO_PASSWORD = PASSWORD_PROVA;
  ({ server } = await avviaPannello({ radice: RADICE, porta: PORTA, urlBase: URL_BASE }));
  const { chromium } = risolviPlaywright();
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  if (browser) await browser.close();
  spegniPannello(server);
});

/** Apre una pagina e restituisce {p, errori} — un errore in console È un risultato. */
async function apri(percorso, formato = TELEFONO) {
  const p = await browser.newPage(formato);
  const errori = [];
  p.on("pageerror", (e) => errori.push("PAGEERROR: " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errori.push("CONSOLE: " + m.text().slice(0, 160)); });
  await p.goto(URL_BASE + percorso, { waitUntil: "networkidle", timeout: 90000 });
  await p.waitForTimeout(2000);
  return { p, errori };
}

/** Il tocco della barra laterale ha bisogno di spazio: sul telefono è dietro il menù a panino. */
const SCRIVANIA = { viewport: { width: 1280, height: 900 } };
/** La scheda accesa si riconosce dal fondo colorato del marchio. */
const attiva = (p, nome) => p.locator(`button.bg-brand:has-text("${nome}")`);

test("AR-417 · la pagina servita dichiara viewport-fit=cover (senza, la safe-area vale zero)", async () => {
  const { p } = await apri("/");
  const contenuto = await p.getAttribute('meta[name="viewport"]', "content");
  assert.ok(
    /viewport-fit\s*=\s*cover/.test(contenuto || ""),
    `il meta viewport servito è «${contenuto}»: senza viewport-fit=cover, su iPhone env(safe-area-inset-bottom) resta 0 e le quattro protezioni del Pannello sono inerti`,
  );
  await p.close();
});

test("AR-244 · un link con ?a=…&s=… atterra sull'area giusta, non sull'ultima visitata", async () => {
  const { p, errori } = await apri("/?a=numeri");
  // Il posto in cui deve atterrare: l'area Numeri, con il suo titolo a video.
  await p.waitForSelector("text=I numeri dell'azienda", { timeout: 20000 });
  assert.ok(p.url().includes("a=numeri"), `l'indirizzo non regge il caricamento: ${p.url()}`);
  assert.deepEqual(errori.filter((e) => e.startsWith("PAGEERROR")), []);
  await p.close();
});

test("AR-244 · IL DIFETTO: il link «approva dal Pannello» apre la coda da firmare", async () => {
  // È il caso vero della scheda: il messaggio Telegram porta a `<pannello>?a=azioni&s=approvare` e
  // Nicola deve trovarsi sulla coda da firmare, non sulla scheda di default dopo altri tre tocchi.
  const { p } = await apri("/?a=azioni&s=approvare", SCRIVANIA);
  await p.waitForSelector('button:has-text("Da approvare")', { timeout: 30000 });
  await p.waitForTimeout(2500);
  assert.equal(
    await attiva(p, "Da approvare").count(),
    1,
    "il link atterra sull'area ma non sulla scheda: la coda da firmare resta a tre tocchi di distanza",
  );
  assert.equal(await attiva(p, "Mosse di Nicola").count(), 0, "è rimasta aperta la scheda di default");
  // E l'indirizzo non si cancella da solo: il passaggio a quest'area non deve mangiarsi la scheda.
  assert.ok(p.url().includes("s=approvare"), `l'indirizzo si è auto-smontato: ${p.url()}`);
  await p.close();
});

test("AR-244 · spostandosi nel Pannello, l'indirizzo dice DOVE sei (prima restava com'era)", async () => {
  const { p } = await apri("/?a=numeri", SCRIVANIA);
  await p.waitForSelector("text=I numeri dell'azienda", { timeout: 30000 });
  // Vado altrove dal menù: l'indirizzo deve cambiare da solo. È l'esatto contrario del difetto,
  // dove ogni timbro riscriveva `pathname + search`, cioè lasciava l'indirizzo identico.
  await p.getByRole("button", { name: /^Azioni$/ }).first().click();
  await p.waitForFunction(() => window.location.search.includes("a=azioni"), null, { timeout: 20000 });
  // E anche la SCHEDA finisce nell'indirizzo: è la metà che rende il link incollabile.
  await p.waitForSelector('button:has-text("Da approvare")', { timeout: 30000 });
  await p.locator('button:has-text("Da approvare")').first().click();
  await p.waitForFunction(() => window.location.search.includes("s=approvare"), null, { timeout: 20000 });
  assert.ok(p.url().includes("a=azioni") && p.url().includes("s=approvare"), `indirizzo finale: ${p.url()}`);
  await p.close();
});

// «AR-248 · il cassetto chiuso non esiste nella pagina» apriva `/?a=assistente` e guardava il cassetto
// delle conversazioni del Worker: la chat del Worker è stata tolta dal Pannello il 9/12/2026, e il
// cassetto con lei. Al suo posto, la prova a schermo che la chat non c'è più e che un vecchio
// «assistente» — nell'indirizzo, in cronologia o in un evento di navigazione — porta alla Home.
test("9/12/2026 · la chat del Worker non c'è più, e un vecchio «assistente» porta alla Home", async () => {
  const { p, errori } = await apri("/?a=assistente");
  const home = p.getByText("🏠 Cosa conta ora");
  await home.first().waitFor({ state: "visible", timeout: 30000 });
  assert.equal(await p.locator('button[aria-label="Apri il Worker"]').count(), 0, "il bottone «Apri il Worker» è tornato");
  // Un evento di navigazione verso «assistente» (com'erano i vecchi link interni) non apre niente.
  await p.evaluate(() => window.dispatchEvent(new CustomEvent("mycity:vai", { detail: { vista: "azioni" } })));
  await p.waitForFunction(() => window.location.search.includes("a=azioni"), null, { timeout: 20000 });
  await p.evaluate(() => window.dispatchEvent(new CustomEvent("mycity:vai", { detail: { vista: "assistente" } })));
  await home.first().waitFor({ state: "visible", timeout: 20000 });
  // Una voce di cronologia rimasta con «assistente» (history.state sopravvive al ricaricamento).
  await p.evaluate(() => window.dispatchEvent(new CustomEvent("mycity:vai", { detail: { vista: "azioni" } })));
  await p.waitForFunction(() => window.location.search.includes("a=azioni"), null, { timeout: 20000 });
  assert.equal(await home.count(), 0, "sull'area Azioni la Home non deve essere a schermo");
  await p.evaluate(() => {
    window.history.pushState({ vista: "assistente" }, "", window.location.pathname);
    window.history.pushState({ vista: "azioni" }, "", window.location.pathname);
  });
  await p.goBack({ waitUntil: "commit" }).catch(() => {});
  await home.first().waitFor({ state: "visible", timeout: 20000 });
  assert.deepEqual(errori.filter((e) => e.startsWith("PAGEERROR")), []);
  await p.close();
});

test("AR-225 · su un telefono da 375 punti nessun numero resta fuori dallo schermo", async () => {
  const { p } = await apri("/?a=numeri");
  await p.waitForSelector("text=I numeri dell'azienda", { timeout: 20000 });
  // Apro una categoria a finestre (oggi/7g/30g): è quella che prima diventava una tabella da 420px.
  await p.getByRole("button", { name: /Marketplace/ }).first().click();
  await p.waitForTimeout(600);

  const schede = p.locator('[data-test="numeri-schede"]').first();
  await schede.waitFor({ state: "visible", timeout: 15000 });

  // 1) L'etichetta «30 giorni» — la colonna che restava fuori — adesso si vede.
  const eti = schede.getByText("30 giorni").first();
  await eti.waitFor({ state: "visible", timeout: 10000 });
  const box = await eti.boundingBox();
  assert.ok(box, "l'etichetta «30 giorni» non è disegnata");
  assert.ok(
    box.x >= 0 && box.x + box.width <= 375,
    `«30 giorni» sta fuori dallo schermo: da ${Math.round(box.x)} a ${Math.round(box.x + box.width)} su 375`,
  );

  // 2) La pagina non scorre di lato. Era il difetto: il dato c'era, dentro uno scorrimento
  //    orizzontale che su telefono non si vede nemmeno (la barra non si disegna).
  const misure = await p.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  assert.ok(
    misure.sw <= misure.cw + 1,
    `la pagina sborda di lato: ${misure.sw}px di contenuto in ${misure.cw}px di schermo`,
  );

  // 3) La tabella da 420px non è più quella che si vede sul telefono.
  const tabella = p.locator("table").first();
  if (await tabella.count()) {
    assert.equal(await tabella.isVisible(), false, "sul telefono deve comandare la lista a schede, non la tabella a 4 colonne");
  }
  await p.close();
});

// ─── L'UFFICIO (terzo collaudo, 8/12/2026) ───────────────────────────────────────────────────────────────
// Sul telefono, toccando un omino la pagina salta al suo profilo e sotto il dito arriva un compito pronto.
// Tre tocchi veloci sullo stesso punto mettevano in coda un compito che Nicola non aveva né scritto né letto.
// Qui si fa la stessa cosa nella pagina vera. I compiti mandati si contano e NON partono: la richiesta alla
// coda la intercetta il browser e risponde lui, quindi nessun database viene toccato.
const TELEFONO_UFFICIO = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" };

async function apriUfficio(formato = TELEFONO_UFFICIO, prima = null) {
  const { p, errori } = await apri("/ufficio", formato);
  // La porta (9/12/2026): senza login la pagina mostra la scheda della password, non l'ufficio.
  assert.equal(await p.locator("canvas").count(), 0, "senza login l'ufficio non deve vedersi");
  assert.equal(await p.locator('input[type="password"]').count(), 1, "senza login deve esserci la scheda della password");
  // Si entra come entra Nicola: la password va a /api/accesso dalla pagina stessa, e il server mette il cookie.
  const entrato = await p.evaluate(async (password) => {
    const r = await fetch("/api/accesso", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
    return r.status;
  }, PASSWORD_PROVA);
  assert.equal(entrato, 200, `il login di prova non è entrato (risposta ${entrato}): il Pannello acceso ha un'altra PANNELLO_PASSWORD?`);
  if (prima) await prima(p); // per le prove che cambiano i dati che l'ufficio legge (chi lavora, chi dorme)
  await p.reload({ waitUntil: "networkidle", timeout: 90000 });
  await p.waitForTimeout(2000);
  const inviati = [];
  await p.route("**/api/ufficio/compito", (r) => {
    if (r.request().method() !== "POST") return r.fallback();
    inviati.push(r.request().postDataJSON());
    return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, compito: null, richiesta: "[ufficio] prova" }) });
  });
  await p.waitForSelector("canvas", { timeout: 60000 });
  return { p, errori, inviati };
}

/** Apre il profilo come lo apre Nicola (la pagina salta lì) e, subito dopo, fa qualcosa sul profilo. */
async function apriEFai(p, nome, dopo) {
  return p.evaluate(
    async ([nome, dopo]) => {
      const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
      const cerca = document.querySelector('input[type="search"]');
      const imposta = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      imposta.call(cerca, nome);
      cerca.dispatchEvent(new Event("input", { bubbles: true }));
      await raf();
      cerca.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      for (let i = 0; i < 4; i++) await raf();
      const chip = document.querySelector('[aria-label^="Compiti pronti"] button');
      const casella = document.querySelector("#ufficio-compito");
      if (!chip || !casella) return { errore: `il profilo di ${nome} non si è aperto` };
      const prima = casella.value;
      if (dopo === "tocca-pronto") chip.click();
      for (let i = 0; i < 2; i++) await raf();
      return { prima, dopo: casella.value, pronto: chip.textContent };
    },
    [nome, dopo],
  );
}

test("UFFICIO · sul telefono, il tocco che arriva sul profilo appena aperto non scrive un compito", async () => {
  const { p, errori, inviati } = await apriUfficio();
  const r = await apriEFai(p, "seo", "tocca-pronto");
  assert.equal(r.errore, undefined, r.errore);
  assert.equal(r.dopo, r.prima, `il tocco doppio ha messo «${r.dopo}» nella casella: era per la mappa, non per il profilo`);
  assert.equal(inviati.length, 0);
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · un compito pronto appena toccato non parte col tocco dopo; letto, sì", async () => {
  const { p, errori, inviati } = await apriUfficio();
  const r = await apriEFai(p, "seo", "niente");
  assert.equal(r.errore, undefined, r.errore);
  await p.waitForTimeout(900); // Nicola guarda il profilo, poi tocca
  const form = p.locator("form:has(#ufficio-compito)");
  const affida = form.locator('button[type="submit"]');
  const pronti = form.locator('[aria-label^="Compiti pronti"] button');
  // Il primo compito pronto di seo è una frase intera: si potrebbe mandare così com'è.
  const testoPronto = await pronti.first().textContent();
  const subito = await p.evaluate(async () => {
    const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
    const f = document.querySelector("#ufficio-compito").form;
    f.querySelector('[aria-label^="Compiti pronti"] button').click();
    await raf();
    const b = f.querySelector('button[type="submit"]');
    const spento = b.disabled;
    b.click(); // il tocco veloce dopo: deve andare a vuoto
    f.requestSubmit(); // e anche l'invio del modulo
    return { spento, valore: f.querySelector("#ufficio-compito").value };
  });
  assert.equal(subito.spento, true, "«Affida» è acceso appena il compito pronto è entrato nella casella");
  await p.waitForTimeout(300);
  assert.equal(inviati.length, 0, `è partito un compito non letto: ${JSON.stringify(inviati)}`);
  // Quello che c'era nella casella (la ricerca «seo») non è perso: si riprende con un tocco.
  if (r.prima.trim()) {
    const rimetti = form.locator("button", { hasText: "Rimetti quello che avevi scritto" });
    assert.equal(await rimetti.count(), 1, "il testo di prima è sparso senza modo di riaverlo");
  }
  // Dopo averlo letto, il tocco vale: parte uno, per seo, col testo del compito pronto.
  await p.waitForTimeout(900);
  const box = await affida.boundingBox();
  await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForTimeout(500);
  assert.equal(inviati.length, 1, "il tocco su «Affida», dopo averlo letto, non ha mandato il compito");
  assert.equal(inviati[0].senior, "seo");
  assert.equal(inviati[0].testo.toLowerCase(), subito.valore.trim().toLowerCase());
  assert.equal(subito.valore.trim().toLowerCase(), String(testoPronto).trim().toLowerCase());
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · un compito pronto a metà tiene «Affida» spento finché la frase non è finita", async () => {
  const { p, errori, inviati } = await apriUfficio();
  await apriEFai(p, "seo", "niente");
  await p.waitForTimeout(900);
  const form = p.locator("form:has(#ufficio-compito)");
  const affida = form.locator('button[type="submit"]');
  await form.locator('[aria-label^="Compiti pronti"] button', { hasText: "…" }).first().click();
  await p.waitForTimeout(900);
  assert.equal(await affida.isDisabled(), true, "«Affida» è acceso con una frase a metà");
  await p.keyboard.type(".");
  assert.equal(await affida.isDisabled(), true, "un punto in fondo ha riacceso «Affida»");
  await p.keyboard.press("Backspace");
  await p.keyboard.type("panifici a Piacenza");
  assert.equal(await affida.isDisabled(), false, "la frase è finita ma «Affida» resta spento");
  assert.equal(inviati.length, 0);
  assert.deepEqual(errori, []);
  await p.close();
});

// ─── L'UFFICIO SUL TELEFONO (9/12/2026) ──────────────────────────────────────────────────────────────────
// Nicola: «mi è difficile muovermi per uffici, leggere i nomi che sono scritti e selezionare un dipendente».
// Sul telefono la pianta intera stava in una fascia stretta, le targhe erano tagliate e le persone erano
// puntini di 5 punti da centrare col dito. Queste due prove rifanno i suoi gesti nella pagina vera.
test("UFFICIO · sul telefono ogni ufficio si apre dal suo nome intero, e chi c'è si sceglie con un pulsante da dito", async () => {
  const { p, errori, inviati } = await apriUfficio();
  const striscia = p.locator('nav[aria-label="Gli uffici"] button');
  const nomi = await striscia.allTextContents();
  assert.ok(nomi.length >= 10, `sul telefono mancano gli uffici da toccare: ne trovo ${nomi.length}`);
  assert.deepEqual(nomi.filter((n) => n.includes("…")), [], "un nome di ufficio nella striscia è tagliato");
  // Un ufficio di squadra (ha il conto «svegli/tutti») si apre dal suo nome.
  const squadra = striscia.filter({ hasText: /\d+\/\d+/ }).first();
  const nomeSquadra = (await squadra.textContent()).replace(/\d+\/\d+$/, "").trim();
  await squadra.click();
  await p.waitForTimeout(600);
  assert.equal(await squadra.getAttribute("aria-pressed"), "true", `toccato «${nomeSquadra}», ma l'ufficio non risulta aperto`);
  const titolo = p.getByRole("heading", { name: `Chi c'è in ${nomeSquadra}` });
  assert.equal(await titolo.count(), 1, `aperto «${nomeSquadra}», ma sotto la pianta manca l'elenco di chi c'è`);
  const persone = titolo.locator("xpath=following-sibling::div[1]").locator("button");
  const quante = await persone.count();
  assert.ok(quante >= 1, "l'elenco di chi c'è è vuoto");
  for (let i = 0; i < quante; i++) {
    const box = await persone.nth(i).boundingBox();
    assert.ok(box && box.height >= 44 && box.width >= 44, `il pulsante n. ${i + 1} è troppo piccolo per un dito: ${box && Math.round(box.width)}×${box && Math.round(box.height)} punti`);
  }
  // Il nome si legge intero e, toccato, apre la scheda di quella persona.
  const primo = (await persone.first().locator("span span").first().textContent()).trim();
  assert.ok(!primo.includes("…"), `il nome «${primo}» è tagliato`);
  await persone.first().click();
  await p.waitForTimeout(600);
  assert.equal(await p.locator(`[aria-label="La scheda di ${primo}"]`).count(), 1, `toccato «${primo}», ma la sua scheda non si è aperta`);
  assert.equal(inviati.length, 0);
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · sul telefono la pianta riempie la sua altezza, e il dito la sposta di lato senza aprire niente", async () => {
  const { p, errori, inviati } = await apriUfficio();
  await p.waitForTimeout(600);
  // Prima la pianta intera lasciava una fascia vuota sopra e sotto: lì il disegno era trasparente.
  const fasce = await p.evaluate(() => {
    const c = document.querySelector("canvas");
    const g = c.getContext("2d");
    const riga = (y) => {
      const d = g.getImageData(0, y, c.width, 1).data;
      let piene = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 0) piene++;
      return piene / (d.length / 4);
    };
    return { alto: riga(Math.round(c.height * 0.05)), basso: riga(Math.round(c.height * 0.95)) };
  });
  assert.ok(fasce.alto > 0.9 && fasce.basso > 0.9, `la pianta non riempie la sua altezza: in alto è disegnato il ${Math.round(fasce.alto * 100)}% della riga, in basso il ${Math.round(fasce.basso * 100)}%`);
  const impronta = () => p.evaluate(() => {
    const c = document.querySelector("canvas");
    const d = c.getContext("2d").getImageData(0, Math.round(c.height / 2), c.width, 1).data;
    let h = 0;
    for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] + d[i + 1] * 7 + d[i + 2] * 13) % 1000000007;
    return h;
  });
  const prima = await impronta();
  const box = await p.locator("canvas").boundingBox();
  const cdp = await p.context().newCDPSession(p);
  const dito = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
  const y = box.y + box.height / 2;
  await dito("touchStart", box.x + 300, y);
  for (let i = 1; i <= 10; i++) {
    await dito("touchMove", box.x + 300 - i * 21, y);
    await p.waitForTimeout(21);
  }
  await dito("touchEnd");
  await p.waitForTimeout(600);
  assert.notEqual(await impronta(), prima, "trascinato col dito di lato, ma la pianta non si è spostata");
  const aperto = async () => (await p.locator('nav[aria-label="Gli uffici"] button[aria-pressed="true"]').textContent()).trim();
  assert.equal(await aperto(), "Tutta la pianta", `il trascinamento ha aperto «${await aperto()}»: doveva solo spostare la pianta`);
  // Un trascinamento corto, partito proprio sopra un ufficio: il browser manda comunque il clic, e non deve aprire niente.
  const centro = await p.evaluate(() => {
    const c = document.querySelector("canvas");
    const v = c.__pianta;
    const r = c.getBoundingClientRect();
    const st = v.stanze.find((s) => s[1] === "s" && v.cam.ox + (s[2] + s[4] / 2) * v.cam.k > 40 && v.cam.ox + (s[2] + s[4] / 2) * v.cam.k < r.width - 40);
    return { x: r.left + v.cam.ox + (st[2] + st[4] / 2) * v.cam.k, y: r.top + v.cam.oy + (st[3] + st[5] / 2) * v.cam.k, nome: st[0] };
  });
  await dito("touchStart", centro.x, centro.y);
  for (let i = 1; i <= 4; i++) {
    await dito("touchMove", centro.x - i * 3, centro.y);
    await p.waitForTimeout(21);
  }
  await dito("touchEnd");
  await p.waitForTimeout(600);
  assert.equal(await aperto(), "Tutta la pianta", `un trascinamento di 12 punti sopra «${centro.nome}» l'ha aperto: doveva solo spostare la pianta`);
  // Un dito che sale, partito dalla pianta, scorre la pagina e non sposta la pianta. Si prova in un ufficio
  // aperto: sulla pianta intera in verticale non c'è niente da spostare, e la prova non vedrebbe il difetto.
  await p.locator('nav[aria-label="Gli uffici"] button').filter({ hasText: /\d+\/\d+/ }).first().click();
  await p.waitForTimeout(900);
  const primaSu = await impronta();
  await dito("touchStart", box.x + 180, y + 100);
  for (let i = 1; i <= 10; i++) {
    await dito("touchMove", box.x + 180, y + 100 - i * 21);
    await p.waitForTimeout(21);
  }
  await dito("touchEnd");
  await p.waitForTimeout(700);
  const scesa = await p.evaluate(() => window.scrollY);
  assert.ok(scesa > 34, `un dito che sale sulla pianta non ha fatto scorrere la pagina (è scesa di ${scesa} punti)`);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(300);
  assert.equal(await impronta(), primaSu, "un dito che sale ha spostato anche la pianta, invece di lasciarla ferma");
  assert.equal(inviati.length, 0);
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · toccando un nome scritto sulla pianta si apre la scheda di quella persona, non del vicino", async () => {
  const { p, errori, inviati } = await apriUfficio();
  // Con «riduci movimento» (TELEFONO_UFFICIO) l'ufficio scelto deve comparire lo stesso sulla pianta.
  const k0 = await p.evaluate(() => document.querySelector("canvas").__pianta.cam.k);
  const squadra = p.locator('nav[aria-label="Gli uffici"] button').filter({ hasText: /\d+\/\d+/ }).first();
  const nomeSquadra = (await squadra.textContent()).replace(/\d+\/\d+$/, "").trim();
  await squadra.click();
  let v = null;
  for (let i = 0; i < 21 && !(v && v.nomi.length); i++) {
    await p.waitForTimeout(144);
    v = await p.evaluate(() => document.querySelector("canvas").__pianta);
  }
  assert.ok(v.cam.k > k0 * 1.5, `aperto «${nomeSquadra}» con «riduci movimento», ma la pianta è rimasta intera (ingrandimento ${k0.toFixed(1)} → ${v.cam.k.toFixed(1)})`);
  assert.ok(v.nomi.length >= 2, `nella stanza aperta mancano i nomi scritti: ne trovo ${v.nomi.length}`);
  // Nessun nome copre un altro nome.
  for (let i = 0; i < v.nomi.length; i++)
    for (let j = i + 1; j < v.nomi.length; j++) {
      const [a, b] = [v.nomi[i], v.nomi[j]];
      const tocca = a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
      assert.ok(!tocca, `i nomi «${a[4]}» e «${b[4]}» sono scritti uno sopra l'altro`);
    }
  // Ogni nome scritto, toccato nel suo centro, apre la scheda di chi porta quel nome.
  for (const [x0, y0, w, h, nome] of v.nomi.slice(0, 8)) {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(144);
    const r = await p.locator("canvas").first().boundingBox(); // dopo la prima scheda c'è anche il canvas della faccia
    if (y0 + h / 2 < 8 || y0 + h / 2 > r.height - 8) continue;
    await p.touchscreen.tap(r.x + x0 + w / 2, r.y + y0 + h / 2);
    await p.waitForTimeout(377);
    const aperta = await p.evaluate(() => document.querySelector('[aria-label^="La scheda di "]')?.getAttribute("aria-label") ?? "nessuna scheda");
    assert.equal(aperta, `La scheda di ${nome}`, `toccata la scritta «${nome}», si è aperta «${aperta}»`);
    // Il nome di chi è scelto resta scritto una volta sola: al suo posto, senza un cartellino uguale sopra.
    // La scheda aperta fa scorrere la pagina e la pianta fuori dallo schermo non si ridisegna: si torna su.
    await p.evaluate(() => window.scrollTo(0, 0));
    let dopo = null;
    for (let i = 0; i < 8 && !(dopo && dopo.scelto === nome); i++) {
      await p.waitForTimeout(111);
      dopo = await p.evaluate(() => document.querySelector("canvas").__pianta);
    }
    assert.equal(dopo.nomi.filter((n) => n[4] === nome).length, 1, `scelto «${nome}», il suo nome non è più scritto sotto di lui`);
    assert.equal(dopo.scelto, nome, `scelto «${nome}», il nome colorato sopra l'anello non è il suo`);
    const [ax, ay, aw, ah] = dopo.nomi.find((n) => n[4] === nome);
    const sopra = dopo.cartellini.filter(([x, y, w, h]) => x < ax + aw && x + w > ax && y < ay + ah && y + h > ay).map((c) => c[4]);
    assert.deepEqual(sopra, [], `scelto «${nome}», il suo nome arancio è coperto dal cartellino di ${sopra.join(", ")}`);
    // I colleghi a cui passa il lavoro tengono il cartellino attaccato al loro anello, anche se hanno la scritta.
    const colleghi = await p.evaluate(() => [...document.querySelectorAll('[aria-label^="La scheda di "] button')].filter((b) => b.textContent.includes("→")).map((b) => b.querySelector("strong")?.textContent).filter(Boolean));
    const senza = colleghi.filter((c) => !dopo.cartellini.some((t) => t[4] === c));
    assert.deepEqual(senza, [], `scelto «${nome}», sulla pianta manca il cartellino dei colleghi ${senza.join(", ")}`);
    assert.deepEqual(dopo.cartellini.filter((c) => c[4] === nome), [], `scelto «${nome}», il suo nome compare due volte: scritto e su un cartellino`);
  }
  assert.equal(inviati.length, 0);
  assert.deepEqual(errori, []);
  await p.close();
});

// Nicola, 9/12/2026 22:19, con la foto dal computer: «non riesco più a tornare sulla pianta dell'ufficio grande, si
// buga quando si seleziona l'ufficio». Con «riduci movimento» acceso (Windows lo accende spesso) la pianta si
// ridisegnava solo se cambiava il mouse sopra una persona: aperto «Ufficio di Nicola» restava intera, e una volta
// entrata non tornava indietro con «Tutta la pianta». Qui il mouse non passa su nessuno: deve bastare il clic.
test("UFFICIO · sul computer con «riduci movimento» l'ufficio di Nicola si apre col clic e «Tutta la pianta» riporta alla pianta intera", async () => {
  const { p, errori } = await apri("/ufficio", { viewport: { width: 1920, height: 1080 }, reducedMotion: "reduce" });
  await p.evaluate(async (password) => (await fetch("/api/accesso", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) })).status, PASSWORD_PROVA);
  await p.reload({ waitUntil: "networkidle", timeout: 90000 });
  await p.waitForSelector("canvas", { timeout: 90000 });
  await p.waitForTimeout(1000);
  const leggi = () => p.evaluate(() => document.querySelector("canvas").__pianta);
  const aspetta = async (va) => { let v = await leggi(); for (let i = 0; i < 21 && !va(v); i++) { await p.waitForTimeout(111); v = await leggi(); } return v; };
  const v0 = await leggi();
  const n = v0.stanze.find((r) => r[1] === "n");
  assert.ok(n, "sulla pianta non trovo l'ufficio di Nicola");
  const r = await p.locator("canvas").first().boundingBox();
  await p.mouse.click(r.x + v0.cam.ox + (n[2] + n[4] / 2) * v0.cam.k, r.y + v0.cam.oy + (n[3] + n[5] / 2) * v0.cam.k);
  const dentro = await aspetta((v) => v.cam.k > v0.cam.k * 2);
  assert.ok(dentro.cam.k > v0.cam.k * 2, `cliccato «${n[0]}» con «riduci movimento», ma la pianta è rimasta intera (ingrandimento ${v0.cam.k.toFixed(1)} → ${dentro.cam.k.toFixed(1)})`);
  await p.getByRole("button", { name: /Tutta la pianta/ }).first().click();
  const fuori = await aspetta((v) => Math.abs(v.cam.k - v0.cam.k) < 0.01);
  assert.ok(Math.abs(fuori.cam.k - v0.cam.k) < 0.01, `premuto «Tutta la pianta», ma la pianta è rimasta ingrandita (${dentro.cam.k.toFixed(1)} invece di ${v0.cam.k.toFixed(1)})`);
  assert.equal(await p.getByRole("button", { name: /Tutta la pianta/ }).count(), 0, "dopo «Tutta la pianta» il tasto per tornare indietro è ancora lì");
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · con una finestra larga 960 punti la pianta resta intera, come sul computer", async () => {
  const { p, errori } = await apri("/ufficio", { viewport: { width: 960, height: 1000 } });
  await p.evaluate(async (password) => (await fetch("/api/accesso", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) })).status, PASSWORD_PROVA);
  await p.reload({ waitUntil: "networkidle", timeout: 90000 });
  await p.waitForSelector("canvas", { timeout: 60000 });
  await p.waitForTimeout(1500);
  const v = await p.evaluate(() => {
    const c = document.querySelector("canvas");
    return { ...c.__pianta, cw: c.clientWidth, ch: c.clientHeight };
  });
  assert.equal(v.compatto, false, "a 960 punti la pianta si comporta da telefono, ma la striscia degli uffici non c'è");
  assert.ok(v.w * v.cam.k <= v.cw + 0.5 && v.h * v.cam.k <= v.ch + 0.5, `a 960 punti la pianta è tagliata: larga ${Math.round(v.w * v.cam.k)} punti su ${v.cw}, alta ${Math.round(v.h * v.cam.k)} su ${v.ch}`);
  assert.equal(await p.locator('nav[aria-label="Gli uffici"]').isVisible(), false, "a 960 punti compare la striscia del telefono");
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · sul telefono il pizzico ingrandisce anche a dita sfalsate, non lascia bordi vuoti, e la vista si rimette se la finestra cambia", async () => {
  const { p, errori } = await apriUfficio();
  await p.waitForTimeout(600);
  const cdp = await p.context().newCDPSession(p);
  const dita = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const vista = () => p.evaluate(() => {
    const c = document.querySelector("canvas");
    return { ...c.__pianta.cam, cw: c.clientWidth, ch: c.clientHeight, w: c.__pianta.w, h: c.__pianta.h };
  });
  const box = await p.locator("canvas").first().boundingBox();
  const mx = box.x + box.width / 2;
  const my = box.y + box.height / 2;
  // 1. Il primo dito scende di 12 punti (trema), poi arriva il secondo e le due dita si allargano: è un pizzico.
  const k0 = (await vista()).k;
  await dita("touchStart", [[mx - 21, my]]);
  await dita("touchMove", [[mx - 21, my + 12]]);
  await dita("touchStart", [[mx - 21, my + 12], [mx + 21, my]]);
  for (let i = 1; i <= 13; i++) {
    await dita("touchMove", [[mx - 21 - i * 8, my + 12], [mx + 21 + i * 8, my]]);
    await p.waitForTimeout(21);
  }
  await dita("touchEnd", []);
  await p.waitForTimeout(600);
  const k1 = (await vista()).k;
  assert.ok(k1 > k0 * 1.5, `un pizzico iniziato con un dito che trema non ha ingrandito (ingrandimento ${k0.toFixed(1)} → ${k1.toFixed(1)})`);
  // 2. Nella stanza aperta, rimpicciolendo molto col pizzico, la pianta copre ancora tutto il palco. Si usa
  // la squadra più in alto a sinistra: la vista automatica di una stanza sul bordo mostra un margine fuori pianta.
  const inAlto = await p.evaluate(() => document.querySelector("canvas").__pianta.stanze.filter((r) => r[1] === "s").sort((a, b) => a[3] - b[3] || a[2] - b[2])[0][0]);
  await p.locator('nav[aria-label="Gli uffici"] button', { hasText: inAlto }).first().click();
  await p.waitForTimeout(900);
  await dita("touchStart", [[mx - 144, my], [mx + 144, my]]);
  for (let i = 1; i <= 13; i++) {
    await dita("touchMove", [[mx - 144 + i * 10, my], [mx + 144 - i * 10, my]]);
    await p.waitForTimeout(21);
  }
  await dita("touchEnd", []);
  await p.waitForTimeout(600);
  const v = await vista();
  const fuori = { sinistra: v.ox, sopra: v.oy, destra: v.cw - (v.ox + v.w * v.k), sotto: v.ch - (v.oy + v.h * v.k) };
  for (const [lato, px] of Object.entries(fuori)) assert.ok(px <= 1, `rimpicciolendo la stanza resta una fascia vuota a ${lato}: ${Math.round(px)} punti`);
  // 3. Un tocco col dito che trema di 10 punti sopra un ufficio è ancora un tocco: l'ufficio si apre.
  await p.locator('nav[aria-label="Gli uffici"] button', { hasText: "Tutta la pianta" }).click();
  await p.waitForTimeout(600);
  const su = await p.evaluate(() => {
    const c = document.querySelector("canvas");
    const v = c.__pianta;
    const r = c.getBoundingClientRect();
    const st = v.stanze.find((s) => s[1] === "s" && v.cam.ox + (s[2] + s[4] / 2) * v.cam.k > 40 && v.cam.ox + (s[2] + s[4] / 2) * v.cam.k < r.width - 40);
    return { x: r.left + v.cam.ox + (st[2] + st[4] / 2) * v.cam.k, y: r.top + v.cam.oy + (st[3] + st[5] / 2) * v.cam.k, nome: st[0] };
  });
  await dita("touchStart", [[su.x, su.y]]);
  await dita("touchMove", [[su.x, su.y + 5]]);
  await dita("touchMove", [[su.x, su.y + 10]]);
  await dita("touchEnd", []);
  await p.waitForTimeout(600);
  const apertoOra = (await p.locator('nav[aria-label="Gli uffici"] button[aria-pressed="true"]').textContent()).trim();
  assert.ok(apertoOra.startsWith(su.nome), `un tocco col dito che trema di 10 punti sopra «${su.nome}» non l'ha aperto (aperto: «${apertoOra}»)`);
  // 4. Spostata a mano, se la finestra cambia misura la vista torna quella automatica (pianta centrata).
  await p.locator('nav[aria-label="Gli uffici"] button', { hasText: "Tutta la pianta" }).click();
  await p.waitForTimeout(600);
  await dita("touchStart", [[mx + 89, my]]);
  for (let i = 1; i <= 8; i++) {
    await dita("touchMove", [[mx + 89 - i * 21, my]]);
    await p.waitForTimeout(21);
  }
  await dita("touchEnd", []);
  await p.waitForTimeout(400);
  await p.setViewportSize({ width: 400, height: 866 });
  await p.waitForTimeout(900);
  const r = await vista();
  const centrata = (r.cw - r.w * r.k) / 2;
  assert.ok(Math.abs(r.ox - centrata) <= 1, `cambiata la finestra, la pianta è rimasta dove l'aveva lasciata il dito (spostata di ${Math.round(r.ox - centrata)} punti dal centro)`);
  assert.deepEqual(errori, []);
  await p.close();
});

test("UFFICIO · col telefono in orizzontale, dove la pianta ci sta tutta, il suggerimento non dice di trascinare", async () => {
  const { p, errori } = await apri("/ufficio", { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await p.evaluate(async (password) => (await fetch("/api/accesso", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) })).status, PASSWORD_PROVA);
  await p.reload({ waitUntil: "networkidle", timeout: 90000 });
  await p.waitForSelector("canvas", { timeout: 60000 });
  await p.waitForTimeout(1500);
  const v = await p.evaluate(() => {
    const c = document.querySelector("canvas");
    return { ...c.__pianta, cw: c.clientWidth };
  });
  const nota = (await p.locator('[role="note"]').textContent()).trim();
  if (v.w * v.cam.k <= v.cw + 0.5) assert.ok(!/trascina/i.test(nota), `la pianta ci sta tutta, ma il suggerimento dice «${nota}»`);
  else assert.ok(/trascina/i.test(nota), `la pianta è più larga dello schermo, ma il suggerimento non dice di trascinare: «${nota}»`);
  assert.deepEqual(errori, []);
  await p.close();
});

// 9/12/2026 — Nicola, davanti alla pianta intera di notte: «non riesco a capire chi sta lavorando in questo
// momento, mettigli un segnalino per identificarlo». Da lontano una persona è di 5 punti: chi lavora deve
// portare sopra la testa un segno che si vede, col suo nome, e quel segno deve aprire la sua scheda.
// La prova è sullo schermo largo (è lì che Nicola guardava): due senior messi «al lavoro» nei dati, tutti
// gli altri svegli. ROSSA sul codice di prima: lì il segnalino non esisteva.
test("UFFICIO · chi lavora porta un segnalino col nome sopra la testa, solo lui, e toccarlo apre la sua scheda", async () => {
  const AL_LAVORO = ["finanza", "seo"];
  const { p, errori } = await apriUfficio({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" }, (pg) =>
    pg.route("**/api/ufficio", async (r) => {
      const risposta = await r.fetch();
      if (risposta.status() !== 200) return r.fulfill({ response: risposta });
      const j = await risposta.json();
      for (const s of j.senior) s.stato = AL_LAVORO.includes(s.nome) ? "lavora" : "sveglio";
      return r.fulfill({ response: risposta, json: j });
    }),
  );
  await p.waitForTimeout(1200);
  const pianta = await p.evaluate(() => {
    const c = document.querySelector("canvas");
    const info = c.__pianta || {};
    const dpr = c.width / c.getBoundingClientRect().width;
    const g = c.getContext("2d");
    // Il colore dentro ogni segnalino, nel margine destro della pillola (dopo il nome) o nella testa della goccia.
    const colori = (info.segnalini || []).map(([x, y, w, h, nome]) => {
      const px = h === 21 ? [x + w - 4, y + h / 2] : [x + w / 2, y + 3.5];
      const d = g.getImageData(Math.round(px[0] * dpr), Math.round(px[1] * dpr), 1, 1).data;
      return { nome, rgb: [d[0], d[1], d[2]], pillola: h === 21 };
    });
    return { segnalini: info.segnalini ? info.segnalini.map((s) => s[4]) : null, colori };
  });
  assert.ok(Array.isArray(pianta.segnalini), "la pianta non disegna nessun segnalino: chi lavora non si distingue da chi è sveglio");
  assert.deepEqual([...pianta.segnalini].sort(), [...AL_LAVORO].sort(), `il segnalino deve stare solo su chi lavora: lo trovo su ${JSON.stringify(pianta.segnalini)}`);
  for (const c of pianta.colori) {
    assert.ok(c.pillola, `in due al lavoro il segnalino di «${c.nome}» deve portare il nome scritto`);
    const [r, g, b] = c.rgb;
    // Il colore «al lavoro» (#3cc0b0): verde acqua, ben diverso dal blu degli svegli e dal buio della notte.
    assert.ok(Math.abs(r - 60) < 30 && Math.abs(g - 192) < 30 && Math.abs(b - 176) < 30, `il segnalino di «${c.nome}» non si vede: lì la pianta è rgb(${c.rgb.join(",")})`);
  }
  // Toccato il segnalino, si apre la scheda di quella persona.
  const [x, y, w, h] = await p.evaluate(() => document.querySelector("canvas").__pianta.segnalini.find((s) => s[4] === "finanza"));
  const box = await p.locator("canvas").boundingBox();
  await p.mouse.click(box.x + x + w / 2, box.y + y + h / 2);
  await p.waitForTimeout(600);
  assert.equal(await p.locator('[aria-label="La scheda di finanza"]').count(), 1, "toccato il segnalino di «finanza», ma la sua scheda non si è aperta");
  assert.deepEqual(errori, []);
  await p.close();
});

// ─── LA POSTA E I FUMETTI NON ESCONO E NON COPRONO (collaudo del 10/12/2026) ─────────────────────────────
// Il secondo collaudo ha trovato due cose che le prove qui sopra non vedevano: la busta delle risposte da leggere,
// spostandosi a destra di etichetta in etichetta, usciva dalla pianta su quasi ogni schermo; e sul telefono il fumetto
// di un compito in coda, per un senior della prima fila senza segnalino, copriva il nome della stanza.
const adesso = () => Date.now();
const isoFa = (min) => new Date(adesso() - min * 60000).toISOString();
const compitoFinto = (id, chi, stato, minFa) => ({ id, chi, squadra: false, stato, testo: "Un compito di prova", creato: isoFa(minFa + 5), aggiornato: isoFa(minFa), esito: stato === "fatto" ? "Fatto: provato." : stato === "errore" ? "Invalid bearer token" : null, risposta: null, chat: null });
const sovrapposti = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + (b[3] ?? 22) && b[1] < a[1] + (a[3] ?? 22);

test("UFFICIO · la busta delle risposte da leggere sta accanto a «Nicola», dentro la pianta, su ogni schermo", async () => {
  const quattro = ["seo", "tech", "finanza", "vendite"].map((chi, i) => compitoFinto(`eeeeeeee-0000-4000-8000-00000000000${i}`, chi, "fatto", 20 + i));
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1280, height: 800 }, { width: 1024, height: 768 }]) {
    const { p, errori } = await apriUfficio({ viewport, reducedMotion: "reduce" }, async (pg) => {
      // Le risposte risultano da leggere: la prima visita è «vecchia», e nessuna è stata aperta.
      await pg.addInitScript(() => localStorage.setItem("ufficio.letti.base", "2026-01-01T00:00:00.000Z"));
      await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti: quattro }) }) : r.fallback()));
    });
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const c = document.querySelector("canvas");
      const P = c.__pianta || {};
      return { posta: P.posta, larga: c.getBoundingClientRect().width, alta: c.getBoundingClientRect().height, targhe: P.targhe || [] };
    });
    const dove = `${viewport.width}×${viewport.height}`;
    assert.ok(m.posta, `${dove}: con quattro risposte da leggere la busta non c'è`);
    const [x, y, w, h] = m.posta;
    assert.ok(x >= 0 && y >= 0 && x + w <= m.larga && y + h <= m.alta, `${dove}: la busta esce dalla pianta (${[x, y, w, h].map(Math.round)} su ${Math.round(m.larga)}×${Math.round(m.alta)})`);
    const coperte = m.targhe.filter((t) => sovrapposti(m.posta, t)).map((t) => t[4]);
    assert.deepEqual(coperte, [], `${dove}: la busta copre il nome di ${coperte.join(", ")}`);
    const nicola = m.targhe.find((t) => t[4] === "Nicola");
    assert.ok(nicola, `${dove}: non trovo il nome «Nicola» sulla pianta`);
    const distanza = Math.hypot(x + w / 2 - (nicola[0] + nicola[2] / 2), y + h / 2 - (nicola[1] + nicola[3] / 2));
    assert.ok(distanza < 120, `${dove}: la busta è a ${Math.round(distanza)} punti da «Nicola», non sulla sua scrivania`);
    assert.deepEqual(errori, []);
    await p.close();
  }
});

test("UFFICIO · sul telefono il fumetto di un compito in coda o in errore non copre il nome di una stanza", async () => {
  for (const viewport of [{ width: 375, height: 812 }, { width: 360, height: 740 }]) {
    for (const stato of ["in_attesa", "errore"]) {
      const compiti = ["seo", "marketing"].map((chi, i) => compitoFinto(`ffffffff-0000-4000-8000-00000000000${i}`, chi, stato, 2 + i));
      const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport }, (pg) =>
        pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback())),
      );
      await p.locator("canvas").scrollIntoViewIfNeeded();
      await p.waitForTimeout(1500);
      const m = await p.evaluate(() => {
        const P = document.querySelector("canvas").__pianta || {};
        return { fumetti: P.fumetti || [], targhe: P.targhe || [] };
      });
      const dove = `${viewport.width}×${viewport.height}, ${stato}`;
      assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), ["marketing", "seo"], `${dove}: i fumetti dei due compiti non ci sono`);
      for (const f of m.fumetti) {
        const coperte = m.targhe.filter((t) => sovrapposti(f, t)).map((t) => t[4]);
        assert.deepEqual(coperte, [], `${dove}: il fumetto di ${f[4]} copre il nome di ${coperte.join(", ")}`);
      }
      assert.deepEqual(errori, []);
      await p.close();
    }
  }
});

// Terzo collaudo del 10/12: sul telefono, scelta una voce in «Il punto», il fumetto di un compito nella prima fila
// saltava in cima alla pianta, sopra il nome di una stanza e sotto il tasto «Vedi solo». Lo spazio tenuto libero per
// il tasto era misurato sul computer e copriva tutta la prima fila: nessun posto restava libero, e il fumetto saliva.
// ROSSA sul codice di prima (marketing a 375 e a 360, il «!» di fraud-risk sopra «Sicu…»).
test("UFFICIO · sul telefono, con una voce scelta, il fumetto non copre il nome di una stanza né il tasto «Vedi solo»", async () => {
  const CONSEGNATO = ["contabilita", "designer"];
  for (const viewport of [{ width: 375, height: 812 }, { width: 360, height: 740 }]) {
    const compiti = [compitoFinto("ffffffff-0000-4000-8000-0000000000a1", "marketing", "in_corso", 7), compitoFinto("ffffffff-0000-4000-8000-0000000000a2", "fraud-risk", "errore", 9), compitoFinto("ffffffff-0000-4000-8000-0000000000a3", "seo", "in_attesa", 3)];
    const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport }, async (pg) => {
      await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback()));
      await pg.route("**/api/ufficio", async (r) => {
        const risposta = await r.fetch();
        if (risposta.status() !== 200) return r.fulfill({ response: risposta });
        const j = await risposta.json();
        for (const s of j.senior) s.stato = CONSEGNATO.includes(s.nome) ? "consegnato" : "sveglio";
        return r.fulfill({ response: risposta, json: j });
      });
    });
    await p.getByRole("button", { name: /Ha consegnato/ }).first().click();
    await p.locator("canvas").scrollIntoViewIfNeeded();
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const c = document.querySelector("canvas");
      const P = c.__pianta || {};
      const cr = c.getBoundingClientRect();
      const t = [...document.querySelectorAll("button")].find((b) => /Vedi solo/.test(b.textContent || ""));
      const r = t?.getBoundingClientRect();
      return { fumetti: P.fumetti || [], targhe: P.targhe || [], tasto: r ? [r.left - cr.left, r.top - cr.top, r.width, r.height] : null, w: cr.width, h: cr.height };
    });
    const dove = `${viewport.width}×${viewport.height}`;
    assert.ok(m.tasto, `${dove}: il tasto «Vedi solo» non c'è`);
    assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), ["fraud-risk", "marketing", "seo"], `${dove}: i fumetti dei tre compiti non ci sono`);
    for (const f of m.fumetti) {
      const coperte = m.targhe.filter((t) => sovrapposti(f, t)).map((t) => t[4]);
      assert.deepEqual(coperte, [], `${dove}: il fumetto di ${f[4]} (${f.slice(0, 4).map(Math.round)}) copre il nome di ${coperte.join(", ")}`);
      assert.ok(!sovrapposti(f, m.tasto), `${dove}: il fumetto di ${f[4]} (${f.slice(0, 4).map(Math.round)}) sta sotto il tasto «Vedi solo» (${m.tasto.map(Math.round)})`);
      assert.ok(f[0] >= 0 && f[1] >= 0 && f[0] + f[2] <= m.w && f[1] + f[3] <= m.h, `${dove}: il fumetto di ${f[4]} esce dalla pianta`);
    }
    assert.deepEqual(errori, []);
    await p.close();
  }
});

// 10/12/2026 — quarto collaudo del fumetto: quando due o tre vicini hanno un compito a testa, i loro fumetti finivano
// uno sopra l'altro (17 coppie di scrivanie vicine su 70 a 375 punti), il «!» rosso spariva sotto un altro fumetto e il
// tocco sul fumetto che si vede apriva la scheda del vicino. Gruppi presi dal collaudo: AI Lab, Prodotto & Design con un
// errore, Engineering nell'ultima fila (sotto non c'è spazio), e la prima fila con una voce scelta.
// ROSSA sul codice del commit 5975de50c: lì i fumetti di AI Lab stavano a [275,313] e [288,313].
test("UFFICIO · sul telefono i fumetti di vicini con un compito a testa non si coprono, e il tocco apre la scheda giusta", async () => {
  const CONSEGNATO = ["frontend-dev", "qa"];
  const gruppi = [
    { casi: [["prompt-engineer", "in_corso"], ["ai-video", "in_corso"]] },
    { casi: [["product-manager", "in_corso"], ["designer", "errore"], ["qa-designer", "in_corso"]] },
    { casi: [["tech", "in_corso"], ["backend-dev", "in_corso"], ["devops-sre", "in_corso"]] },
    { casi: [["fraud-risk", "in_corso"], ["brand-protection", "errore"], ["account-security", "in_corso"]], voce: /Ha consegnato/ },
  ];
  const leggi = (pg) => pg.evaluate(() => {
    const c = document.querySelector(".uf-stage canvas");
    const P = c.__pianta || {};
    const cr = c.getBoundingClientRect();
    const t = document.querySelector("[data-tasto-filtro]")?.getBoundingClientRect();
    return { fumetti: P.fumetti || [], targhe: P.targhe || [], tasto: t ? [t.left - cr.left, t.top - cr.top, t.width, t.height] : null, w: cr.width, h: cr.height };
  });
  for (const viewport of [{ width: 375, height: 812 }, { width: 360, height: 740 }]) {
    for (const gr of gruppi) {
      const compiti = gr.casi.map(([chi, stato], i) => compitoFinto(`ffffffff-1000-4000-8000-00000000000${i}`, chi, stato, 7 + i));
      const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport }, async (pg) => {
        await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback()));
        await pg.route("**/api/ufficio", async (r) => {
          const risposta = await r.fetch();
          if (risposta.status() !== 200) return r.fulfill({ response: risposta });
          const j = await risposta.json();
          for (const s of j.senior) s.stato = CONSEGNATO.includes(s.nome) ? "consegnato" : "sveglio";
          return r.fulfill({ response: risposta, json: j });
        });
      });
      if (gr.voce) await p.getByRole("button", { name: gr.voce }).first().click();
      await p.locator(".uf-stage canvas").scrollIntoViewIfNeeded();
      await p.waitForTimeout(1500);
      const dove = `${viewport.width}×${viewport.height}, ${gr.casi.map((c) => c[0]).join(" + ")}${gr.voce ? " con la voce scelta" : ""}`;
      const m = await leggi(p);
      assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), gr.casi.map((c) => c[0]).sort(), `${dove}: i fumetti dei compiti non ci sono tutti`);
      for (let i = 0; i < m.fumetti.length; i++) {
        const f = m.fumetti[i];
        for (let k = i + 1; k < m.fumetti.length; k++) {
          const g = m.fumetti[k];
          assert.ok(!sovrapposti(f, g), `${dove}: il fumetto di ${f[4]} (${f.slice(0, 4).map(Math.round)}) e quello di ${g[4]} (${g.slice(0, 4).map(Math.round)}) si coprono`);
        }
        const coperte = m.targhe.filter((t) => sovrapposti(f, t)).map((t) => t[4]);
        assert.deepEqual(coperte, [], `${dove}: il fumetto di ${f[4]} copre il nome di ${coperte.join(", ")}`);
        if (m.tasto) assert.ok(!sovrapposti(f, m.tasto), `${dove}: il fumetto di ${f[4]} sta sotto il tasto «Vedi solo»`);
        assert.ok(f[0] >= 0 && f[1] >= 0 && f[0] + f[2] <= m.w && f[1] + f[3] <= m.h, `${dove}: il fumetto di ${f[4]} esce dalla pianta`);
      }
      // Il tocco al centro di ogni fumetto apre la scheda di chi lo porta. La pianta si rilegge a ogni tocco: la persona
      // scelta cambia i posti liberi.
      for (const [chi] of gr.casi) {
        await p.locator(".uf-stage canvas").scrollIntoViewIfNeeded();
        await p.waitForTimeout(400);
        const f = (await leggi(p)).fumetti.find((x) => x[4] === chi);
        const box = await p.locator(".uf-stage canvas").boundingBox();
        await p.mouse.click(box.x + f[0] + f[2] / 2, box.y + f[1] + f[3] / 2);
        await p.waitForTimeout(600);
        assert.equal(await p.locator(`[aria-label="La scheda di ${chi}"]`).count(), 1, `${dove}: toccato il fumetto di ${chi} (${f.slice(0, 4).map(Math.round)}), ma la sua scheda non si è aperta`);
      }
      assert.deepEqual(errori, []);
      await p.close();
    }
  }
});

// 10/12/2026 — quinto e sesto collaudo del fumetto: sul telefono la pianta non entra tutta nello schermo (a 375 punti
// restano fuori 70 senior su 202) e il fumetto di chi sta fuori veniva tirato dentro, posato sul bordo sopra un'altra
// persona o un'altra stanza; con un ufficio aperto entravano i fumetti delle altre stanze. Il sesto collaudo ha trovato
// la fascia appena oltre il bordo (fino a 13 punti): lì la persona non si vede già più, ma la cura la contava «a cavallo»
// e la prova di allora la saltava, perché decideva chi è invisibile con la stessa regola del codice.
// 11/12/2026 — settimo collaudo: col pizzico la persona è larga 35 punti, e chi aveva il centro appena oltre il bordo
// ne mostrava ancora metà, ma il fumetto spariva. Qui la prova decide da sola guardando il corpo intero alla scala di
// adesso (seduta, da 1,1 caselle sopra il centro a 1,03 sotto, 0,53 per lato), con un margine che non è quello del codice:
// invisibile è chi ha tutto il corpo più di 1 punto oltre il bordo, e allora nessun pezzo del suo fumetto resta dentro;
// visibile è chi mostra almeno 3 punti per 3 di corpo, e allora almeno 4 punti per 4 del suo fumetto stanno dentro.
// ROSSA sul commit 648994386 (cfo a 396,24 col fumetto dentro a 296,42), sul 22d667ae8 (vendite a 360: centro a 345,
// tela larga 332, il «!» dentro Prodotto & Design a 304,225) e sul 6063bdf65 (col pizzico, chi è tagliato dal bordo
// resta senza fumetto).
const CORPO = { lato: 0.53, sopra: 1.1, sotto: 1.03 };
function guardaFumetti(fumetti, k, w, h) {
  const fuori = [], visti = [], tagliati = [];
  for (const f of fumetti) {
    const [x0, x1, y0, y1] = [f[5] - CORPO.lato * k, f[5] + CORPO.lato * k, f[6] - CORPO.sopra * k, f[6] + CORPO.sotto * k];
    const oltre = Math.max(-x1, x0 - w, -y1, y0 - h);
    const vede = Math.min(x1, w) - Math.max(x0, 0) >= 3 && Math.min(y1, h) - Math.max(y0, 0) >= 3;
    const pezzo = [Math.min(f[0] + f[2], w) - Math.max(f[0], 0), Math.min(f[1] + f[3], h) - Math.max(f[1], 0)];
    if (oltre > 1) fuori.push({ f, oltre, dentro: pezzo[0] > 0 && pezzo[1] > 0 });
    else if (vede) {
      visti.push({ f, dentro: pezzo[0] >= 4 && pezzo[1] >= 4 });
      if (f[5] < 0 || f[5] > w || f[6] < 0 || f[6] > h) tagliati.push(f[4]);
    }
  }
  return { fuori, visti, tagliati };
}
const scriviF = (f) => `${f[4]} a ${f[5]},${f[6]} col fumetto a (${f.slice(0, 4).map(Math.round)})`;

test("UFFICIO · sul telefono il fumetto di chi è fuori dallo schermo resta fuori con lui, anche appena oltre il bordo e con un ufficio aperto", async () => {
  const CONSEGNATO = ["frontend-dev", "qa"];
  const T375 = { width: 375, height: 812 }, T360 = { width: 360, height: 740 };
  const TRE = [["cfo", "in_corso"], ["vendite", "errore"], ["legale-privacy", "in_corso"]];
  const SICUREZZA = [["marketing", "in_corso"], ["seo", "errore"], ["dpo", "in_corso"], ["commercialista", "in_corso"]];
  const casi = [
    { vp: T375, compiti: TRE },
    { vp: T360, compiti: TRE },
    { vp: T375, compiti: [["segreteria-ea", "in_corso"]] },
    // al lavoro porta il cartellino col nome, che resta dentro il bordo: il fumetto non gli si attacca accanto
    { vp: T375, compiti: [["segreteria-ea", "in_corso"]], lavora: true },
    // il dito porta la pianta al suo inizio a sinistra, come suggerisce la pianta stessa
    { vp: T375, compiti: [["marketing", "in_corso"]], trascina: true },
    { vp: T375, compiti: SICUREZZA, ufficio: /Sicurezza/ },
    { vp: T360, compiti: SICUREZZA, ufficio: /Sicurezza/ },
    // la fascia appena oltre il bordo: a 375 punti questi tre hanno il centro da 4 a 8 punti oltre il bordo sinistro
    { vp: T375, compiti: [["search-reco-scientist", "in_corso"], ["q-commerce-ops", "errore"], ["account-servizi", "in_corso"]], banda: true },
  ];
  for (const caso of casi) {
    const compiti = caso.compiti.map(([chi, stato], i) => compitoFinto(`ffffffff-2000-4000-8000-00000000000${i}`, chi, stato, 7 + i));
    const chi = new Set(caso.compiti.map((c) => c[0]));
    const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport: caso.vp }, async (pg) => {
      await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback()));
      await pg.route("**/api/ufficio", async (r) => {
        const risposta = await r.fetch();
        if (risposta.status() !== 200) return r.fulfill({ response: risposta });
        const j = await risposta.json();
        for (const s of j.senior) s.stato = caso.lavora && chi.has(s.nome) ? "lavora" : CONSEGNATO.includes(s.nome) ? "consegnato" : "sveglio";
        return r.fulfill({ response: risposta, json: j });
      });
    });
    const dove = `${caso.vp.width}×${caso.vp.height}, ${[...chi].join(" + ")}${caso.lavora ? " al lavoro" : ""}${caso.trascina ? " dopo il trascinamento" : ""}${caso.ufficio ? " con Sicurezza aperta" : ""}`;
    if (caso.ufficio) {
      const tasto = p.locator('nav[aria-label="Gli uffici"] button').filter({ hasText: caso.ufficio }).first();
      await tasto.click();
      await p.waitForTimeout(1200);
      assert.equal(await tasto.getAttribute("aria-pressed"), "true", `${dove}: l'ufficio non si è aperto`);
    }
    await p.locator(".uf-stage canvas").scrollIntoViewIfNeeded();
    if (caso.trascina) {
      const box = await p.locator(".uf-stage canvas").boundingBox();
      const cdp = await p.context().newCDPSession(p);
      const dito = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
      for (let volta = 0; volta < 2; volta++) {
        const y = box.y + 300;
        await dito("touchStart", box.x + 30, y);
        for (let i = 1; i <= 12; i++) await dito("touchMove", box.x + 30 + i * 22, y);
        await dito("touchEnd");
        await p.waitForTimeout(500);
      }
    }
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => {
      const c = document.querySelector(".uf-stage canvas");
      const r = c.getBoundingClientRect();
      const P = c.__pianta || {};
      return { fumetti: P.fumetti || [], k: P.cam ? P.cam.k : 0, w: r.width, h: r.height };
    });
    assert.deepEqual(m.fumetti.map((f) => f[4]).sort(), [...chi].sort(), `${dove}: i fumetti dei compiti non ci sono tutti`);
    assert.ok(m.k > 0, `${dove}: la pianta non dice a che scala è disegnata`);
    // Dopo il nome, ogni fumetto porta dove sta la sua persona sullo schermo.
    const { fuori, visti } = guardaFumetti(m.fumetti, m.k, m.w, m.h);
    assert.ok(fuori.length >= 1, `${dove}: nessuna di queste persone è fuori dallo schermo, la prova non guarda niente (${m.fumetti.map(scriviF).join("; ")})`);
    if (caso.banda) assert.ok(fuori.some((x) => x.oltre <= 6), `${dove}: nessuno sta appena oltre il bordo, la fascia non è guardata (${fuori.map((x) => `${x.f[4]} oltre di ${x.oltre.toFixed(1)}`).join("; ")})`);
    for (const x of fuori) assert.ok(!x.dentro, `${dove}: ${x.f[4]} non si vede (il corpo è ${x.oltre.toFixed(1)} punti oltre il bordo di una pianta ${Math.round(m.w)}×${Math.round(m.h)}), ma il fumetto è dentro: ${scriviF(x.f)}`);
    for (const x of visti) assert.ok(x.dentro, `${dove}: ${x.f[4]} si vede, ma il fumetto non è sullo schermo: ${scriviF(x.f)}`);
    assert.deepEqual(errori, []);
    await p.close();
  }
});

// 11/12/2026 — settimo collaudo: ingrandita col pizzico, la pianta passa sotto il dito a passi di 40 punti. A ogni passo
// chi è tagliato a metà dal bordo tiene il fumetto sullo schermo, e chi è sparito oltre il bordo lo porta via con sé.
test("UFFICIO · col pizzico, chi è tagliato dal bordo tiene il fumetto e chi è sparito lo porta fuori con sé", async () => {
  const VENTIQUATTRO = "marketing:in_corso,ux-designer:in_corso,ai-designer:errore,backend-dev:in_corso,qa:in_corso,influencer-partnership:errore,traffic-manager:in_corso,copywriter-campagne:in_corso,formazione-negozianti:errore,bandi-per-negozi:in_corso,rete-vendita-esterna:in_corso,punti-ritiro:errore,geomarketing:in_corso,release-manager:in_corso,qualita-schede:errore,fraud-risk:in_corso,authentication-prodotti:in_corso,enterprise-risk:errore,corporate-strategy:in_corso,people-talent:in_corso,search-relevance:errore,courier-acquisition:in_corso,consulente-lavoro:in_corso,avvocato-lavoro:errore"
    .split(",").map((x) => x.split(":"));
  const compiti = VENTIQUATTRO.map(([chi, stato], i) => compitoFinto(`ffffffff-3000-4000-8000-${String(i).padStart(12, "0")}`, chi, stato, 7 + i));
  const { p, errori } = await apriUfficio({ ...TELEFONO_UFFICIO, viewport: { width: 375, height: 812 } }, async (pg) => {
    await pg.route("**/api/ufficio/compito", (r) => (r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ compiti }) }) : r.fallback()));
  });
  const tela = p.locator(".uf-stage canvas");
  await tela.scrollIntoViewIfNeeded();
  const box = await tela.boundingBox();
  const cdp = await p.context().newCDPSession(p);
  const tocca = (type, punti) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: punti });
  // il pizzico: due dita che si allargano da 30 a 180 punti attorno a 170,250
  const cx = box.x + 170, cy = box.y + 250, due = (d) => [{ x: cx - d / 2, y: cy, id: 1 }, { x: cx + d / 2, y: cy, id: 2 }];
  await tocca("touchStart", due(30));
  for (let i = 1; i <= 12; i++) { await tocca("touchMove", due(30 + (150 * i) / 12)); await p.waitForTimeout(16); }
  await tocca("touchEnd", []);
  await p.waitForTimeout(600);
  const misura = () => p.evaluate(() => {
    const c = document.querySelector(".uf-stage canvas");
    const r = c.getBoundingClientRect();
    const P = c.__pianta || {};
    return { fumetti: P.fumetti || [], k: P.cam ? P.cam.k : 0, cam: P.cam ? [Math.round(P.cam.ox), Math.round(P.cam.oy)] : null, w: r.width, h: r.height };
  });
  const primo = await misura();
  assert.ok(primo.k >= 20, `il pizzico non ha ingrandito la pianta (scala ${primo.k})`);
  const sbagli = [], tagliati = new Set();
  let fuoriVisti = 0, ultimo = primo;
  // Passi di 23 e 29 punti, non tondi: le scrivanie stanno a distanze regolari, e con un passo tondo le persone
  // arriverebbero al bordo sempre nello stesso punto, mai a metà. Il dito in verticale fa scorrere la pagina, quindi la
  // pianta si sposta col mouse, che la trascina in tutte e due le direzioni.
  const passi = [...Array(26).fill([-23, 0]), ...Array(14).fill([0, -29]), ...Array(17).fill([23, 0])];
  for (let n = 0; n < passi.length; n++) {
    const [dx, dy] = passi[n], x0 = box.x + box.width / 2, y0 = box.y + Math.min(box.height / 2, 300);
    await p.mouse.move(x0, y0);
    await p.mouse.down();
    for (let j = 1; j <= 4; j++) await p.mouse.move(x0 + (dx * j) / 4, y0 + (dy * j) / 4);
    await p.mouse.up();
    await p.waitForTimeout(250);
    const m = await misura();
    ultimo = m;
    const g = guardaFumetti(m.fumetti, m.k, m.w, m.h);
    fuoriVisti += g.fuori.length;
    for (const t of g.tagliati) tagliati.add(t);
    for (const x of g.fuori) if (x.dentro) sbagli.push(`passo ${n + 1}: ${x.f[4]} non si vede (corpo ${x.oltre.toFixed(1)} punti oltre il bordo), ma il fumetto è dentro: ${scriviF(x.f)}`);
    for (const x of g.visti) if (!x.dentro) sbagli.push(`passo ${n + 1}: ${x.f[4]} si vede, ma il fumetto non è sullo schermo: ${scriviF(x.f)}`);
  }
  assert.ok(tagliati.size >= 1, `in ${passi.length} passi nessuno è rimasto tagliato a metà dal bordo: la prova non guarda il caso del settimo collaudo (la pianta è passata da ${primo.cam} a ${ultimo.cam}, scala ${primo.k}; alla fine: ${ultimo.fumetti.map(scriviF).join("; ")})`);
  assert.ok(fuoriVisti >= 1, `in ${passi.length} passi nessuno è sparito oltre il bordo: la prova non guarda niente`);
  assert.deepEqual(sbagli, [], `su una pianta ingrandita (scala ${primo.k.toFixed(1)}), ${sbagli.length} fumetti al posto sbagliato`);
  assert.deepEqual(errori, []);
  await p.close();
});

// 9/12/2026 alle 23:55 — Nicola, dopo il segnalino: «quelli che hanno consegnato faccio ancora fatica a distinguerli
// da quelli che non c'entrano, si deve distinguere molto meglio il soggetto, nel momento in cui schiaccio sulla voce
// specifica». Con una voce scelta: il segnalino passa a chi è di quella voce, nel suo colore; il resto della pianta
// si scurisce mentre attorno a loro resta luce; e la legenda, che copriva l'ultima fila di uffici, si toglie.
// ROSSA sul codice di prima: lì la voce scelta faceva solo più trasparenti gli altri, e il segnalino restava su chi lavora.
test("UFFICIO · scelta una voce in «Il punto», chi è di quella voce ha il segnalino nel suo colore e il resto si scurisce", async () => {
  const CONSEGNATO = ["contabilita", "designer"];
  const { p, errori } = await apriUfficio({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" }, (pg) =>
    pg.route("**/api/ufficio", async (r) => {
      const risposta = await r.fetch();
      if (risposta.status() !== 200) return r.fulfill({ response: risposta });
      const j = await risposta.json();
      for (const s of j.senior) s.stato = CONSEGNATO.includes(s.nome) ? "consegnato" : s.nome === "finanza" ? "lavora" : "sveglio";
      return r.fulfill({ response: risposta, json: j });
    }),
  );
  await p.waitForTimeout(1200);
  // Quanto è chiara la pianta: tutta, e in un quadratino attorno a ognuno di quelli segnati.
  const luce = (punti) => p.evaluate((punti) => {
    const c = document.querySelector("canvas");
    const dpr = c.width / c.getBoundingClientRect().width;
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    const lum = (i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    let tot = 0, n = 0;
    for (let i = 0; i < d.length; i += 4 * 7) { tot += lum(i); n++; }
    const vicino = punti.map(([x, y]) => {
      let s = 0, m = 0;
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { s += lum((Math.round((y + dy) * dpr) * c.width + Math.round((x + dx) * dpr)) * 4); m++; }
      return s / m;
    });
    const legenda = [...document.querySelectorAll("span")].filter((e) => e.textContent === "Dorme: scrivania vuota" && e.offsetParent !== null).length;
    return { tutta: tot / n, vicino, legenda };
  }, punti);
  const voce = p.getByRole("button", { name: /Ha consegnato/ }).first();
  await voce.click();
  await p.waitForTimeout(900);
  const segnati = await p.evaluate(() => {
    const c = document.querySelector("canvas");
    const dpr = c.width / c.getBoundingClientRect().width;
    const g = c.getContext("2d");
    return (c.__pianta.segnalini || []).map(([x, y, w, h, nome, px, py]) => {
      const q = h === 21 ? [x + w - 4, y + h / 2] : [x + w / 2, y + 3.5];
      const d = g.getImageData(Math.round(q[0] * dpr), Math.round(q[1] * dpr), 1, 1).data;
      return { nome, rgb: [d[0], d[1], d[2]], persona: [px, py] };
    });
  });
  assert.deepEqual(segnati.map((s) => s.nome).sort(), [...CONSEGNATO].sort(), `scelto «Ha consegnato», il segnalino deve stare solo su chi ha consegnato: lo trovo su ${JSON.stringify(segnati.map((s) => s.nome))}`);
  for (const s of segnati) {
    const [r, g, b] = s.rgb;
    // Il colore di «Ha consegnato» (#6cc17a): verde, non il verde acqua di chi lavora.
    assert.ok(Math.abs(r - 108) < 30 && Math.abs(g - 193) < 30 && Math.abs(b - 122) < 30, `il segnalino di «${s.nome}» non è verde «consegnato»: è rgb(${s.rgb.join(",")})`);
  }
  const conVoce = await luce(segnati.map((s) => s.persona));
  await voce.click(); // si spegne la voce: torna la pianta di sempre
  await p.waitForTimeout(900);
  const senza = await luce(segnati.map((s) => s.persona));
  assert.ok(conVoce.tutta < senza.tutta * 0.75, `con la voce scelta il resto della pianta deve scurirsi: luce media ${conVoce.tutta.toFixed(1)} contro ${senza.tutta.toFixed(1)} senza voce`);
  // Quello che conta è quanto risalta: la luce attorno a chi è segnato divisa per la luce media della pianta.
  // Di notte anche attorno a lui cala un po' (i vicini svegli non fanno più luce): per questo non si guarda il valore da solo.
  conVoce.vicino.forEach((v, i) => {
    const prima = senza.vicino[i] / senza.tutta, dopo = v / conVoce.tutta;
    assert.ok(dopo > prima * 1.5, `«${segnati[i].nome}» deve risaltare almeno una volta e mezzo di più: risalto ${dopo.toFixed(2)} con la voce, ${prima.toFixed(2)} senza (luce ${v.toFixed(1)} su ${conVoce.tutta.toFixed(1)}, prima ${senza.vicino[i].toFixed(1)} su ${senza.tutta.toFixed(1)})`);
  });
  // Dal 10/12/2026 alle 00:50 la legenda non c'è più nemmeno senza voce scelta: Nicola l'ha fatta togliere dalla pianta.
  assert.equal(conVoce.legenda, 0, "con una voce scelta la legenda non deve esserci: copriva l'ultima fila di uffici");
  assert.equal(senza.legenda, 0, "la legenda è stata tolta dalla pianta (Nicola, 10/12/2026): non deve tornare");
  assert.deepEqual(errori, []);
  await p.close();
});
