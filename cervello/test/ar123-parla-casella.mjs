// AR-123 — riproduzione REALE nel browser della casella «💬 Parla con questa casella».
//
// Non legge il codice: guida il Pannello vero (Chromium). Va nell'area Azioni, clicca «💬 Parla con
// questa casella» su una casella e guarda che il riquadro si apra davvero (campo di scrittura a
// schermo) senza errori di pagina.
//
// Storia: fino al 9/12/2026 questo driver apriva anche la chat del «Worker» per vedere se aprire una
// casella mai usata la svuotava (il bug AR-123, riprodotto il 25/7 e chiuso in
// pannello/src/lib/chat-unificata.ts con `nienteDaDire`). La chat del Worker è stata tolta dal
// Pannello per sempre (Nicola, 9/12/2026: il server del worker è spento dal 24/11/2026), quindi qui
// resta la parte della casella. Controlla anche che il bottone «Apri il Worker» non sia tornato.
// La rete anti-ritorno del protocollo resta pannello/src/lib/chat-unificata.test.mts.
//
// Uso:
//   npm --prefix pannello run dev &     (serve un Pannello vivo: qui si guarda la superficie vera)
//   SC=/tmp/pw PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node cervello/test/ar123-parla-casella.mjs http://localhost:3000/
import { createRequire } from "module";
import { mkdirSync } from "fs";
const require = createRequire("/opt/node22/lib/node_modules/");
const { chromium } = require("playwright");

const url = process.argv[2] || "http://localhost:3000/";
const SC = process.env.SC || "/tmp/pw";
mkdirSync(SC, { recursive: true });

const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const errori = [];
p.on("pageerror", (e) => errori.push("PAGEERROR: " + e.message));

await p.goto(url, { waitUntil: "networkidle", timeout: 45000 });
await p.waitForTimeout(2500);

// La chat del Worker non deve essere tornata.
const bottoneWorker = await p.locator('button[aria-label="Apri il Worker"]').count();

// Vado dove ci sono le caselle con «Parla con questa casella» (evento di navigazione dell'app).
await p.evaluate(() => window.dispatchEvent(new CustomEvent("mycity:vai", { detail: { vista: "azioni" } })));
await p.waitForTimeout(3000);

// ── clicco «Parla con questa casella» su una casella
const bottoni = p.locator('button:has-text("Parla con questa casella")');
const quanti = await bottoni.count();
const campiPrima = await p.locator("textarea").count();
let cliccato = false;
if (quanti > 0) {
  await bottoni.first().scrollIntoViewIfNeeded().catch(() => {});
  await bottoni.first().click({ timeout: 8000 }).catch(() => {});
  cliccato = true;
  await p.waitForTimeout(2500);
}
const campiDopo = await p.locator("textarea").count();
await p.screenshot({ path: `${SC}/ar123-casella-aperta.png` });
await b.close();

const riquadroAperto = campiDopo > campiPrima;

console.log(
  JSON.stringify(
    {
      bottone_worker: bottoneWorker,
      caselle_trovate: quanti,
      cliccato,
      campi_scrittura: { prima: campiPrima, dopo: campiDopo },
      verdetto: bottoneWorker > 0
        ? "ROSSO — il bottone «Apri il Worker» è tornato"
        : !cliccato
          ? "INCONCLUSIVO — nessuna casella da aprire"
          : !riquadroAperto
            ? "ROSSO — cliccata la casella, ma il riquadro con il campo di scrittura non si è aperto"
            : errori.length
              ? "ROSSO — il riquadro si apre ma la pagina ha dato errori"
              : "OK — la casella si apre e il Worker non c'è",
      errori,
      screenshot: [`${SC}/ar123-casella-aperta.png`],
    },
    null,
    1,
  ),
);
