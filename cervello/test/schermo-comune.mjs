// LA PARTE COMUNE DELLE PROVE SULLO SCHERMO — il Pannello vero, guidato da un browser vero.
//
// Fino all'11/12/2026 tutto stava in `c2-schermo.test.mjs`. Con le prove dei fumetti dell'Ufficio quel file era
// arrivato a 413 secondi su questa macchina, e il banco ne concede 280 a file: su GitHub veniva ucciso a metà.
// Le prove adesso stanno in quattro file, e quello che serve a tutti sta qui, in un posto solo, come l'avvio
// del Pannello sta in `aiuto-pannello.mjs`. Il browser però lo lancia ogni file di prova da sé: il banco
// riconosce dal gesto chi avvia un browser (`chromium.launch(`) e lo fa girare da solo, non in corsia.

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
export const QUI = dirname(fileURLToPath(import.meta.url));
export const RADICE = join(QUI, "..", "..");
export const PORTA = Number(process.env.PANNELLO_PORT || 3939);
export const URL_BASE = (process.env.PANNELLO_URL || `http://127.0.0.1:${PORTA}`).replace(/\/+$/, "");
// La password del login dell'Ufficio per il Pannello di prova: quella dell'ambiente se c'è (un Pannello già
// acceso la usa), altrimenti una finta lunga abbastanza (almeno 16 caratteri, come vuole il login vero).
export const PASSWORD_PROVA = process.env.PANNELLO_PASSWORD || "prova-schermo-ufficio-2026-12-09";
// Telefono: è lì che questi tre difetti si vedono (safe-area, colonna fuori schermo, link ricevuto).
export const TELEFONO = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true };

let server = null;
export let browser = null;

/**
 * C'è un browser da guidare, qui? In CI no: non c'è Playwright e non c'è il Pannello acceso.
 *
 * Lì la risposta onesta non è «rotto» — manderebbe a cercare un bug che non c'è — e nemmeno «a
 * posto», che dichiarerebbe provato ciò che nessuno ha guardato. È **⚪ non l'ho potuto vedere**, e
 * si dichiara uscendo con `1..0 # SKIP <perché>`, che il banco conta a parte e non come verde.
 * Dove il browser c'è (questa macchina, il VPS) il test gira per intero e un fallimento resta ROSSO.
 */
export function browserDisponibile() {
  return Boolean(risolviPlaywright());
}

/**
 * Playwright può stare in tre case diverse: accanto al repo, dentro il Pannello, o installato per
 * tutta la macchina. Il percorso scritto a mano ne conosceva UNA — la terza, su questo contenitore —
 * e cercare solo lì o solo nelle prime due dà lo stesso errore da lati opposti. Le si prova tutte.
 */
export function risolviPlaywright() {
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

export async function raggiungibile() {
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
// Da chiamare in cima a ogni file di prova, prima di registrare i casi.
export function saltaSeNonSiPuo(difetti = []) {
  const possibile = possoGuidareIlPannello({
    esisteInPannello: (f) => existsSync(join(RADICE, "pannello", f)),
    playwright: browserDisponibile(),
  });
  if (!possibile.puoi) {
    console.log("TAP version 13");
    console.log(rigaSalto({ motivo: possibile.motivo, comando: possibile.comando, difetti }));
    process.exit(0);
  }
}

/** Accende il Pannello di prova e il browser che il file di prova lancia: `lancia` riceve Playwright. */
export async function accendi(lancia) {
  // L'avvio sta in `aiuto-pannello.mjs`, in un posto solo: prima questo blocco era copiato identico
  // anche in `c4-schermo-coda`, e nessuna delle due copie si accorgeva se «npm run dev» moriva
  // subito — aspettavano tre minuti a testa un server già morto, e da sole sfondavano il tetto di
  // tempo dell'intera suite del cervello.
  // Dal 9/12/2026 l'Ufficio si apre solo col login (pannello/src/lib/accesso.ts): il Pannello di prova parte
  // con una password finta, e le prove dell'Ufficio entrano dalla porta vera (apriUfficio, sotto).
  process.env.PANNELLO_PASSWORD = PASSWORD_PROVA;
  ({ server } = await avviaPannello({ radice: RADICE, porta: PORTA, urlBase: URL_BASE }));
  browser = await lancia(risolviPlaywright());
}

export async function spegni() {
  if (browser) await browser.close();
  spegniPannello(server);
}

// ─── IL METEO E L'ORA DELLE PROVE (11/12/2026) ──────────────────────────────────────────────────────────
// Dalle 17:04 dell'11/12 cinque prove dell'Ufficio erano rosse su ogni richiesta, con le pagine giuste. A Piacenza era
// arrivato il brutto tempo vero: con nebbia, pioggia o neve l'Ufficio stende un velo, cioè una seconda tela sopra la
// pianta, e `locator("canvas")` ne trovava due e si fermava. Le prove dipendevano dal tempo che fa a Piacenza.
// Adesso il tempo lo decide la prova: `/api/ufficio/meteo` risponde quello che dice `tempo` (di base «nessun tempo»,
// come quando il servizio non risponde), e `ora` porta l'orologio del browser all'ora di Piacenza scelta, oggi: da lì
// il tempo scorre (`setSystemTime`), perché con l'orologio fermo le pause dei tocchi non finirebbero mai.
// La pianta si cerca per quello che è, mai come «la prima tela»: dopo una scheda c'è anche la tela della faccia.
export const PIANTA = '.uf-stage canvas[role="img"]';
/** Quante volte la pagina ha chiesto il meteo e ha avuto la risposta della prova, per pagina aperta. */
export const meteoRisposto = new WeakMap();

/** L'istante di oggi in cui a Piacenza sono le `ora` ("HH:MM"), con l'ora legale giusta. */
export function istanteDiPiacenza(ora, oggi = Date.now()) {
  const data = new Date(oggi).toLocaleDateString("en-CA", { timeZone: "Europe/Rome" });
  const prova = Date.parse(`${data}T${ora}:00Z`);
  const muro = new Date(prova).toLocaleString("sv-SE", { timeZone: "Europe/Rome" }).replace(" ", "T") + "Z";
  return prova - (Date.parse(muro) - prova);
}

/** Apre una pagina e restituisce {p, errori} — un errore in console È un risultato. */
export async function apri(percorso, formato = TELEFONO, { tempo = null, ora = null } = {}) {
  const p = await browser.newPage(formato);
  if (ora) await p.clock.setSystemTime(new Date(istanteDiPiacenza(ora)));
  meteoRisposto.set(p, 0);
  await p.route("**/api/ufficio/meteo", (r) => {
    meteoRisposto.set(p, meteoRisposto.get(p) + 1);
    return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ tempo }) });
  });
  const errori = [];
  p.on("pageerror", (e) => errori.push("PAGEERROR: " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errori.push("CONSOLE: " + m.text().slice(0, 160)); });
  await p.goto(URL_BASE + percorso, { waitUntil: "networkidle", timeout: 90000 });
  await p.waitForTimeout(2000);
  return { p, errori };
}

/** Il tocco della barra laterale ha bisogno di spazio: sul telefono è dietro il menù a panino. */
export const SCRIVANIA = { viewport: { width: 1280, height: 900 } };
/** La scheda accesa si riconosce dal fondo colorato del marchio. */
export const attiva = (p, nome) => p.locator(`button.bg-brand:has-text("${nome}")`);

// ─── L'UFFICIO ──────────────────────────────────────────────────────────────────────────────────────────
export const TELEFONO_UFFICIO = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" };

export async function apriUfficio(formato = TELEFONO_UFFICIO, prima = null, cielo = {}) {
  const { p, errori } = await apri("/ufficio", formato, cielo);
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
  await p.waitForSelector(PIANTA, { timeout: 60000 });
  return { p, errori, inviati };
}

/** Apre il profilo come lo apre Nicola (la pagina salta lì) e, subito dopo, fa qualcosa sul profilo. */
export async function apriEFai(p, nome, dopo) {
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

// ─── LA POSTA E I FUMETTI NON ESCONO E NON COPRONO (collaudo del 10/12/2026) ─────────────────────────────
// Il secondo collaudo ha trovato due cose che le prove qui sopra non vedevano: la busta delle risposte da leggere,
// spostandosi a destra di etichetta in etichetta, usciva dalla pianta su quasi ogni schermo; e sul telefono il fumetto
// di un compito in coda, per un senior della prima fila senza segnalino, copriva il nome della stanza.
export const adesso = () => Date.now();
// `base`: l'adesso del browser, quando la prova gli porta l'orologio a un'altra ora (vedi `apri`, opzione `ora`).
export const isoFa = (min, base = adesso()) => new Date(base - min * 60000).toISOString();
export const compitoFinto = (id, chi, stato, minFa, base = adesso()) => ({ id, chi, squadra: false, stato, testo: "Un compito di prova", creato: isoFa(minFa + 5, base), aggiornato: isoFa(minFa, base), esito: stato === "fatto" ? "Fatto: provato." : stato === "errore" ? "Invalid bearer token" : null, risposta: null, chat: null });
export const sovrapposti = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + (b[3] ?? 22) && b[1] < a[1] + (a[3] ?? 22);

// Il corpo di una persona seduta sulla pianta, in caselle dal suo centro: la prova del bordo e quella del pizzico
// decidono da qui chi si vede, con margini loro (vedi `c2-schermo-bordo.test.mjs`).
export const CORPO = { lato: 0.53, sopra: 1.1, sotto: 1.03 };
export function guardaFumetti(fumetti, k, w, h) {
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
export const scriviF = (f) => `${f[4]} a ${f[5]},${f[6]} col fumetto a (${f.slice(0, 4).map(Math.round)})`;
