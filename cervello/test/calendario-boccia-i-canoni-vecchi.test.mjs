// Il controllo dei calendari social boccia i canoni del listino vecchio (05/12/2026).
// Nicola, 05/12/2026: i servizi sono gratis con un limite al mese, e c'è un abbonamento solo da 100 € al mese
// (fatto `pricing.abbonamento`). Fino a stasera `creativi/studio-social/controlla-calendario.mjs` lasciava passare
// 50, 150, 200 e 300 €: un post con «Business 200 €» sarebbe uscito verde. Questa prova diventa rossa se quei
// prezzi tornano nella lista dei prezzi ammessi.
//
// Collaudo del 05/12/2026: passavano ancora il simbolo davanti («€ 300 al mese», «€300»), il prezzo al giorno
// («100 € al giorno»: 100 è un numero ammesso, ma al mese), il primo mese a metà in parole («a metà prezzo», «al
// 50%»), le tre fasce col loro articolo («il Business») e il nome di prima dell'agenzia («scattiDG»). Le prove
// verdi guardano anche che il controllo esca 0: una prova verde che non guarda l'uscita passa anche se il
// calendario è rosso per un altro motivo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RADICE = fileURLToPath(new URL("../..", import.meta.url));
const CONTROLLO = join(RADICE, "creativi", "studio-social", "controlla-calendario.mjs");
const CALENDARIO_VERDE = join(RADICE, "consegne", "social", "sdg", "calendario-gennaio-2027.json");
const ERRORE = "prezzo non del listino dei servizi";

function controllaConDidascalia(testo) {
  const pezzi = JSON.parse(readFileSync(CALENDARIO_VERDE, "utf8"));
  const pezzo = pezzi.find((p) => typeof p.didascalia === "string" && p.didascalia.length > 0);
  assert.ok(pezzo, "nel calendario di gennaio di SDG serve almeno un pezzo con la didascalia");
  pezzo.didascalia = `${pezzo.didascalia}\n\n${testo}`;
  const cartella = mkdtempSync(join(tmpdir(), "calendario-"));
  const file = join(cartella, "calendario.json");
  writeFileSync(file, JSON.stringify(pezzi));
  const r = spawnSync(process.execPath, [CONTROLLO, file], { encoding: "utf8" });
  return { uscita: `${r.stdout}\n${r.stderr}`, stato: r.status };
}

test("il calendario di base è verde: senza questo le prove rosse non dicono niente", () => {
  const r = spawnSync(process.execPath, [CONTROLLO, CALENDARIO_VERDE], { encoding: "utf8" });
  assert.equal(r.status, 0, `consegne/social/sdg/calendario-gennaio-2027.json non passa più il controllo:\n${r.stdout}${r.stderr}`);
});

test("un canone del listino vecchio nella didascalia ferma il calendario", () => {
  for (const vecchio of ["Business 200 €", "Premium 300 €", "primo mese 50 €", "primo mese 150 €"]) {
    const { uscita, stato } = controllaConDidascalia(vecchio);
    assert.match(uscita, new RegExp(ERRORE), `«${vecchio}» doveva essere bocciato`);
    assert.equal(stato, 1, `«${vecchio}»: il controllo doveva uscire 1`);
  }
});

test("i prezzi scritti alla buona fermano il calendario (collaudo del 05/12)", () => {
  // «Le torte da €30.»: il prezzo di un prodotto col simbolo davanti, che prima non si vedeva.
  for (const vecchio of ["€ 300 al mese", "Con l'abbonamento, €300.", "Le torte da €30.", "100 € al giorno", "L'abbonamento costa 100 euro e il primo mese 50."]) {
    const { uscita, stato } = controllaConDidascalia(vecchio);
    assert.match(uscita, new RegExp(ERRORE), `«${vecchio}» doveva essere bocciato`);
    assert.equal(stato, 1, `«${vecchio}»: il controllo doveva uscire 1`);
  }
});

test("il primo mese a metà, le tre fasce con l'articolo e «scattiDG» fermano il calendario (collaudo del 05/12)", () => {
  const casi = [
    ["Il primo mese a metà prezzo.", /primo mese a metà/],
    ["Primo mese al 50%.", /primo mese a metà/],
    ["Scegli il Business per avere i video.", /fascia di prima/],
    ["Con il Premium hai tutto.", /fascia di prima/],
    ["Parti dal Base.", /fascia di prima/],
    ["Le foto le fa scattiDG.", /scattiDG/],
  ];
  for (const [testo, errore] of casi) {
    const { uscita, stato } = controllaConDidascalia(testo);
    assert.match(uscita, errore, `«${testo}» doveva essere bocciato`);
    assert.equal(stato, 1, `«${testo}»: il controllo doveva uscire 1`);
  }
});

test("il canone dell'abbonamento di oggi, 100 € al mese, passa, ed esce 0", () => {
  for (const giusto of [
    "L'abbonamento costa 100 € al mese, 10 volte la versione gratis.",
    "Il primo mese dell'abbonamento è gratis, poi 100 € al mese.",
    "Sistemiamo la scheda Google Business della tua attività.",
    "Le foto le fa SDG, sul posto.",
  ]) {
    const { uscita, stato } = controllaConDidascalia(giusto);
    assert.doesNotMatch(uscita, new RegExp(ERRORE), giusto);
    assert.equal(stato, 0, `«${giusto}» è giusto, il controllo doveva uscire 0:\n${uscita}`);
  }
});

// Terza passata (06/12/2026), nuovo 5 e 6 del secondo collaudo: passavano con uscita 0 le fasce senza articolo, il
// canone senza il simbolo, «foto illimitate» detto della versione gratis, «infiniti» e una percentuale diversa da
// quella del registro. Il canone e la percentuale adesso il controllo li legge dal registro dei fatti.
test("fasce senza articolo, canone senza €, «illimitate» nella versione gratis e percentuali sbagliate fermano il calendario (terza passata)", () => {
  const casi = [
    ["Con la fascia Business hai i video.", /fascia di prima/],
    ["Scegli l'abbonamento Business.", /fascia di prima/],
    ["L'abbonamento Premium a 300 al mese.", /fascia di prima/],
    ["L'abbonamento costa 300 al mese.", new RegExp(ERRORE)],
    ["La versione gratis ha foto illimitate.", /la versione gratis ha un limite al mese/],
    ["Con la versione gratis i post sono infiniti.", /la versione gratis ha un limite al mese/],
    ["Si parte senza abbonamento: foto e video illimitati.", /la versione gratis ha un limite al mese/],
    ["Il 15% su quello che vendi.", /percentuale sbagliata/],
  ];
  for (const [testo, errore] of casi) {
    const { uscita, stato } = controllaConDidascalia(testo);
    assert.match(uscita, errore, `«${testo}» doveva essere bocciato`);
    assert.equal(stato, 1, `«${testo}»: il controllo doveva uscire 1`);
  }
});

test("le frasi giuste sulla versione gratis, l'abbonamento e il 10% restano verdi (terza passata)", () => {
  for (const giusto of [
    "Gratis per sempre, o 10 volte tanto a 100 € al mese.",
    "Gratis per sempre, oppure l'abbonamento: 10 volte la versione gratis. Il primo mese è gratis.",
    "L'abbonamento non è illimitato: vale 10 volte la versione gratis, e il primo mese è gratis.",
    "Con l'abbonamento fino a 300 foto e 100 video al mese.",
    "Stare su MyCity è gratis: carica prodotti senza limiti.",
    "Ritiro in negozio gratis, senza limiti di orario.",
    "Con Glovo Prime le consegne sono illimitate, con l'abbonamento hai 150 contenuti.",
    "Il 10% solo sui prodotti venduti tramite MyCity.",
    "Glovo prende il 30% su ogni ordine.",
    "Colleghiamo la pagina a Meta Business Suite.",
  ]) {
    const { uscita, stato } = controllaConDidascalia(giusto);
    assert.equal(stato, 0, `«${giusto}» è giusto, il controllo doveva uscire 0:\n${uscita}`);
  }
});

// La tabella dei limiti (Nicola, 06/12/2026 alle 23:05): l'abbonamento non è più «tutto illimitato», vale 10 volte la
// versione gratis. Fino a quel giorno le tre frasi qui sotto erano nella lista delle VERDI (prova di sopra): adesso il
// controllo le deve fermare, con uscita 1, e dire che l'abbonamento ha un limite al mese.
test("«tutto illimitato» detto dell'abbonamento ferma il calendario (tabella dei limiti del 06/12/2026)", () => {
  const casi = [
    "Gratis per sempre, o tutto illimitato a 100 € al mese.",
    "Gratis per sempre, oppure tutto illimitato. Il primo mese è gratis.",
    "L'abbonamento è tutto illimitato, e il primo mese è gratis.",
    "L'abbonamento costa 100 € al mese, tutto illimitato.",
    "Con l'abbonamento video senza limiti.",
    "Non c'è nessun limite con l'abbonamento.",
  ];
  for (const testo of casi) {
    const { uscita, stato } = controllaConDidascalia(testo);
    assert.match(uscita, /l’abbonamento ha un limite al mese/, `«${testo}» doveva essere bocciato`);
    assert.equal(stato, 1, `«${testo}»: il controllo doveva uscire 1`);
  }
});
