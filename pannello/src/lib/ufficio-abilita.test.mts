/**
 * «Chi lo sa fare?»: dalla richiesta di Nicola ai senior giusti. Esegui:
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-abilita.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chiSaFare, radice, radici, tocca, type ProfiloSenior } from "./ufficio/abilita.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const squadra = JSON.parse(readFileSync(join(QUI, "ufficio", "squadra.json"), "utf8"));
const tutti: ProfiloSenior[] = squadra.stanze.flatMap((s: { membri: ProfiloSenior[] }) => s.membri);
const primi = (q: string, n = 5) => chiSaFare(q, tutti, n).map((c) => c.nome);

test("la radice toglie la desinenza: singolare e plurale si trovano, parole diverse no", () => {
  assert.equal(radice("negozio"), radice("negozi"));
  assert.equal(radice("bando"), radice("bandi"));
  assert.equal(radice("fornaio"), radice("fornai"));
  assert.equal(radice("Città"), "citt");
  assert.notEqual(radice("fornaio"), radice("fornitore"));
  assert.equal(radice("re"), "re"); // sotto le 3 lettere resta intera
  // le parole vuote non contano
  assert.deepEqual(radici("fammi il QR per la vetrina"), ["qr", "vetrin"]);
});

test("l'inizio di una parola più lunga vale solo da 6 lettere", () => {
  assert.ok(tocca("fattur", "fatturazion"));
  assert.ok(!tocca("comun", "comunicat"));
  assert.ok(tocca("comun", "comun"));
});

test("su dati finti: vince chi ha la frase nelle richieste, poi le competenze, poi la descrizione", () => {
  const finti: ProfiloSenior[] = [
    { nome: "descrive", descrizione: "Parla anche di volantini.", richieste: [], sa_fare: [] },
    { nome: "competente", descrizione: "Grafica.", sa_fare: ["volantini"], richieste: [] },
    { nome: "richiesto", descrizione: "Grafica.", sa_fare: [], richieste: ["fammi il volantino"] },
    { nome: "estraneo", descrizione: "Contratti.", sa_fare: ["contratti"], richieste: ["negozia il contratto"] },
  ];
  const r = chiSaFare("un volantino per il fornaio", finti);
  assert.deepEqual(
    r.map((c) => c.nome),
    ["richiesto", "competente", "descrive"],
  );
  assert.equal(r[0].perche, "fammi il volantino"); // il perché è la frase del suo mansionario
  assert.ok(r[0].punti > r[1].punti && r[1].punti > r[2].punti);
  assert.deepEqual(chiSaFare("   ", finti), []);
  assert.deepEqual(chiSaFare("il di per", finti), []); // solo parole vuote: nessuno
  assert.equal(chiSaFare("volantino", finti, 1).length, 1);
});

test("una parola rara pesa più di una che dicono tutti", () => {
  const finti: ProfiloSenior[] = [
    { nome: "a", descrizione: "x", richieste: ["quanto costa"], sa_fare: [] },
    { nome: "b", descrizione: "x", richieste: ["quanto vale"], sa_fare: [] },
    { nome: "c", descrizione: "x", richieste: ["quanto rende"], sa_fare: ["reel"] },
    { nome: "d", descrizione: "x", richieste: ["un reel"], sa_fare: [] },
  ];
  // «quanto» lo dicono in tre, «reel» in due: d (solo reel, nelle richieste) batte a e b (solo quanto)
  const r = chiSaFare("quanto un reel", finti);
  assert.equal(r[0].nome, "c");
  assert.ok(r.findIndex((x) => x.nome === "d") < r.findIndex((x) => x.nome === "a"));
});

test("sulla squadra vera le richieste di tutti i giorni arrivano al senior giusto", () => {
  assert.equal(primi("fammi il QR per la vetrina")[0], "designer");
  assert.equal(primi("trova la causa di questo bug")[0], "tech");
  assert.equal(primi("negozia il contratto con un fornitore")[0], "legale-contrattualista");
  assert.ok(primi("scrivi la domanda del bando").includes("grant-writer"));
  assert.ok(primi("un reel per Pane Quotidiano").includes("ai-video"));
  assert.ok(primi("vendite").includes("vendite")); // anche il nome da solo
});

// Le richieste su cui i due collaudi del 7/12/2026 hanno visto sbagliare la ricerca, quelle del mandato, e
// due serie scritte da me. Per ognuna: chi deve stare fra i primi 5 (almeno uno dei nomi dell'elenco).
// ⚠️ Queste richieste sono servite anche a TARARE la ricerca: passarle dice che non è tornata indietro, non
// quanto indovina su una frase nuova. Misurata una volta su 12 richieste mai viste prima: 10 giuste.
const CASI_VERI: [string, string[]][] = [
  ["devo fare la fattura", ["contabilita"]],
  ["devi preparare il bilancio", ["commercialista"]],
  ["devo scrivere un post", ["content-social"]],
  ["il sito è lento", ["devops-sre", "tech"]],
  ["il sito non si apre dal telefono", ["tech", "devops-sre", "mobile-app", "frontend-dev"]],
  ["trovami nuovi negozi da far entrare", ["vendite"]],
  ["voglio aprire una srl", ["notaio"]],
  ["pagare meno tasse", ["commercialista"]],
  ["un bando per le botteghe", ["grant-writer"]],
  ["un contratto con un fornitore", ["legale-contrattualista"]],
  ["mi servono rider", ["courier-acquisition"]],
  ["la privacy è a posto?", ["dpo"]],
  ["i prezzi delle consegne", ["pricing-scientist"]],
  ["un post su Instagram", ["content-social"]],
  ["un reel per il fornaio", ["ai-video"]],
  ["un QR code per la vetrina", ["designer"]],
  ["c'è un bug nel carrello", ["tech"]],
  ["i numeri della settimana", ["analista"]],
  // secondo collaudo
  ["un negozio non ha ricevuto i soldi", ["marketplace-payments", "finanza", "contabilita"]],
  ["ci serve un logo nuovo", ["designer", "ai-designer"]],
  ["voglio aprire una ditta individuale", ["registro-imprese", "commercialista", "notaio"]],
  ["il sito ci mette tanto a caricare", ["devops-sre", "frontend-dev", "platform-infra"]],
  ["chiama i negozi per convincerli", ["vendite"]],
  ["quanti ordini abbiamo fatto ieri", ["analista", "bi-lead"]],
  ["un negoziante vuole andarsene", ["account-negozi"]],
  ["i numeri di telefono dei clienti sono al sicuro?", ["legale-privacy", "dpo", "security"]],
  // le mie due serie
  ["prepara la locandina per Natale", ["designer"]],
  ["un cliente vuole il rimborso", ["supporto", "reverse-logistics"]],
  ["scrivi una email ai clienti che non comprano da un mese", ["crm-lifecycle"]],
  ["il pagamento con carta non va", ["marketplace-payments", "tech"]],
  ["serve un'assicurazione per i fattorini", ["broker-assicurativo"]],
  ["come andiamo su Google Maps", ["seo"]],
  ["un comunicato per il giornale di Piacenza", ["pr-stampa"]],
  ["il negozio vende prodotti scaduti", ["food-safety", "seller-standards", "trust-safety"]],
  ["chi ci presta i soldi per partire", ["credito-impresa", "cfo", "consulente-bancario"]],
  ["qualcuno ha rubato l'account di un cliente", ["account-security"]],
  ["una recensione falsa sul negozio", ["trust-safety"]],
  ["il menu del sito non si vede bene", ["frontend-dev", "ux-designer", "tech"]],
  ["un influencer di Piacenza per il lancio", ["influencer-partnership"]],
  ["contratto di lavoro per il primo dipendente", ["consulente-lavoro"]],
  ["registra il marchio MyCity", ["avvocato-ip"]],
  ["un fattorino è caduto in bici", ["rspp", "broker-assicurativo", "medico-competente", "operations", "live-ops"]],
  ["traduci il sito in inglese", ["localization"]],
  ["un hacker ha attaccato il sito", ["infosec-soc", "security"]],
  ["trova un bando della Regione Emilia-Romagna", ["grant-writer", "finanza-agevolata"]],
];

// Il vocabolario non deve inventare un guasto del sito o un cellulare dove non ce n'è.
const PRIMI_SBAGLIATI: [string, string][] = [
  ["quando apre il nuovo negozio di via Roma", "devops-sre"],
  ["il fornaio apre un secondo punto vendita", "devops-sre"],
  ["il telefono del negozio non risponde", "mobile-app"],
];

test("le richieste vere trovano il senior giusto fra i primi 5, e i verbi di chi chiede non contano", () => {
  const profili: ProfiloSenior[] = squadra.stanze.flatMap((s: { membri: ProfiloSenior[] }) => s.membri);
  const sbagliate = CASI_VERI.flatMap(([r, attesi]) => {
    const primi = chiSaFare(r, profili, 5).map((c) => c.nome);
    return attesi.some((a) => primi.includes(a)) ? [] : [`«${r}» → ${primi.join(", ") || "nessuno"} (atteso ${attesi.join(" o ")})`];
  });
  assert.deepEqual(sbagliate, []);
  // «devo» non è più il nome di backend-dev; «a posto» non è un post Instagram.
  for (const r of ["devo fare la fattura", "devo chiamare un negozio", "devo scrivere un post"])
    assert.ok(!chiSaFare(r, profili, 5).some((c) => /-dev$/.test(c.nome)), r);
  assert.ok(!chiSaFare("la privacy è a posto?", profili, 5).some((c) => c.nome === "content-social"));
  for (const [r, no] of PRIMI_SBAGLIATI) assert.notEqual(chiSaFare(r, profili, 1)[0]?.nome, no, r);
});

// Terzo collaudo (8/12/2026): «non parte», «è caduto», «scaduto», «menu», «caricare» spostavano frasi di tutti i
// giorni sul senior sbagliato, qualunque fosse il soggetto. Ognuna di queste aveva il primo nome giusto prima del
// vocabolario, e sbagliato dopo. Il primo nome conta: è quello acceso sulla mappa.
const PRIMO_GIUSTO: [string, string[]][] = [
  ["il sito è caduto stanotte", ["devops-sre", "tech"]],
  ["è caduto il server", ["devops-sre", "backend-dev", "tech"]],
  ["il contratto col fornaio è scaduto", ["legale-contrattualista"]],
  ["la polizza dei rider è scaduta", ["broker-assicurativo"]],
  ["metti online il menu della pizzeria", ["onboarding-negozi"]],
  ["devo caricare il catalogo del fruttivendolo", ["ai-copywriter", "onboarding-negozi", "category-manager"]],
  ["il negozio non va bene, vende poco", ["account-negozi"]],
  ["il rider non parte", ["rider-fleet", "dispatch", "operations", "live-ops"]],
  ["la campagna su facebook non parte", ["ads-performance"]],
];

test("una parola che cambia senso secondo il soggetto non sposta la frase sul senior sbagliato", () => {
  const profili: ProfiloSenior[] = squadra.stanze.flatMap((s: { membri: ProfiloSenior[] }) => s.membri);
  const sbagliate = PRIMO_GIUSTO.flatMap(([r, attesi]) => {
    const primo = chiSaFare(r, profili, 1)[0]?.nome ?? "nessuno";
    return attesi.includes(primo) ? [] : [`«${r}» → ${primo} (atteso ${attesi.join(" o ")})`];
  });
  assert.deepEqual(sbagliate, []);
  // «il dominio è scaduto» non è roba da buttare: niente sicurezza alimentare.
  assert.ok(!chiSaFare("il dominio è scaduto", profili, 5).some((c) => c.nome === "food-safety"));
});

test("la radice: un pronome attaccato al verbo torna all'infinito, e una radice corta ricorda la vocale", () => {
  assert.equal(radice("convincerli"), radice("convincere"));
  assert.ok(tocca(radice("convincerli"), radice("convinco")));
  assert.notEqual(radice("logo"), radice("log")); // un logo non è «controlla i log»
  assert.notEqual(radice("devo"), radice("dev")); // «devo» non è backend-dev
  assert.equal(radice("sito"), radice("siti"));
  // Un pronome di 2 lettere si toglie solo da un verbo vero: queste sono parole intere.
  for (const [a, b] of [["esperti", "esperto"], ["aperti", "aperto"], ["merci", "merce"], ["carne", "carni"], ["parti", "parte"]])
    assert.equal(radice(a), radice(b), `${a} / ${b}`);
  assert.equal(radice("caricarlo"), radice("caricare"));
  assert.equal(radice("andarsene"), radice("andare"));
});
