/**
 * L'UFFICIO deve dire la verità: un omino si muove solo se una fonte vera dice che è successo qualcosa.
 *
 * Esegui:  node --test pannello/src/lib/ufficio-stato.test.mts
 *
 * Ogni caso è «dato → atteso» con orari veri del registro: se la regola si rompe (un senior mai usato
 * che risulta al lavoro, una domanda a Nicola che non si vede, un processo della macchina che diventa
 * un dipendente inventato), la prova diventa rossa.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { battitoWorker, calcolaUfficio, colleghiInPianta, filiDi, leggiSala, letturaRiuscita, sezioniFili, normalizzaChi, osservazioni, statoWorker, FILI_IN_PIANTA, GIORNI_FILI, MOSSE_DA_RIVEDERE } from "./ufficio/stato.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
// Nel test le date del vault si leggono in UTC: basta che siano coerenti fra loro.
const aIso = (s: string) => s.replace(" ", "T") + ":00Z";
const adesso = Date.parse("2026-11-16T12:00:00Z");
const roster = ["tech", "operations", "analista", "vendite", "dpo"];

function stato(nome: string, u: ReturnType<typeof calcolaUfficio>) {
  return u.senior.find((s) => s.nome === nome);
}

test("chi non ha nessuna traccia resta «mai usato», non finge di lavorare", () => {
  const u = calcolaUfficio({ roster, sala: [], lavori: [], quaderni: [], aIso, adesso });
  assert.equal(stato("dpo", u)?.stato, "mai");
  assert.equal(stato("dpo", u)?.ultima, null);
});

test("PASSO-A Nicola diventa una domanda per Nicola, con la porta giusta", () => {
  const sala = leggiSala(
    "<!-- La squadra scrive qui sotto -->\n- 2026-11-16 01:41 · @operations · PASSO-A · Nicola · card #259: l'ordine del 13/11 è una prova?\n",
  );
  const u = calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso });
  const op = stato("operations", u)!;
  assert.equal(op.stato, "aspetta-te");
  assert.equal(op.verso, "nicola");
  assert.match(op.ultima!.cosa, /card #259/);
  assert.equal(u.eventi[0].tipo, "chiede");
});

test("FACCIO vale «al lavoro» solo per 6 ore, poi l'omino si siede tranquillo", () => {
  const fresco = [{ ts: "2026-11-16 09:00", reparto: "@tech", tipo: "FACCIO", msg: "riparo il carrello" }];
  const vecchio = [{ ts: "2026-11-15 20:00", reparto: "@tech", tipo: "FACCIO", msg: "riparo il carrello" }];
  assert.equal(stato("tech", calcolaUfficio({ roster, sala: fresco, lavori: [], quaderni: [], aIso, adesso }))?.stato, "lavora");
  assert.equal(stato("tech", calcolaUfficio({ roster, sala: vecchio, lavori: [], quaderni: [], aIso, adesso }))?.stato, "sveglio");
});

test("FACCIO seguito da FATTO non resta «al lavoro»", () => {
  const sala = [
    { ts: "2026-11-16 09:00", reparto: "@tech", tipo: "FACCIO", msg: "riparo il carrello" },
    { ts: "2026-11-16 10:00", reparto: "@tech", tipo: "FATTO", msg: "carrello riparato" },
  ];
  const t = stato("tech", calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso }))!;
  assert.equal(t.stato, "consegnato");
  assert.equal(t.ultima?.cosa, "carrello riparato");
});

test("un lavoro in corso nella coda vince su tutto; esperto vuoto è l'AD", () => {
  const lavori = [
    { created_at: "2026-11-16T11:00:00Z", updated_at: "2026-11-16T11:30:00Z", stato: "in_corso", tipo: "giro", esperto: "" },
    { created_at: "2026-11-16T11:10:00Z", updated_at: "2026-11-16T11:10:00Z", stato: "in_attesa", tipo: "playbook", esperto: "" },
  ];
  const u = calcolaUfficio({ roster, sala: [], lavori, quaderni: [], aIso, adesso });
  assert.equal(stato("AD", u)?.stato, "lavora");
  assert.deepEqual(u.coda, { in_attesa: 1, in_corso: 1, errore: 0, fatti_7g: null, annullati_7g: null });
});

test("i processi della macchina non diventano dipendenti inventati", () => {
  const s = new Set(roster);
  assert.equal(normalizzaChi("metabolizzazione", s), "AD");
  assert.equal(normalizzaChi("@tech (×3, sfondo)", s), "tech");
  assert.equal(normalizzaChi("@ad", s), "AD");
  const lavori = [{ created_at: "2026-08-04T18:00:00Z", updated_at: "2026-08-04T18:16:00Z", stato: "fatto", tipo: "metab", esperto: "metabolizzazione" }];
  const u = calcolaUfficio({ roster, sala: [], lavori, quaderni: [], aIso, adesso });
  assert.equal(u.senior.length, roster.length + 1, "solo la squadra vera più l'AD");
  assert.equal(stato("AD", u)?.stato, "dorme");
});

test("un annullamento si vede nella riproduzione ma non sveglia nessuno", () => {
  const lavori = [{ created_at: "2026-11-16T09:00:00Z", updated_at: "2026-11-16T09:01:00Z", stato: "annullato", tipo: "playbook", esperto: "vendite" }];
  const u = calcolaUfficio({ roster, sala: [], lavori, quaderni: [], aIso, adesso });
  assert.equal(stato("vendite", u)?.stato, "mai");
  assert.deepEqual(u.eventi.map((e) => e.tipo), ["in-coda", "annullato"]);
});

test("l'esito nel quaderno tiene sveglio chi ha lavorato in settimana, e dorme chi è fermo da mesi", () => {
  const quaderni = [
    { reparto: "analista", righe_esito: 9, ultimo_esito: "2026-11-14 10:00" },
    { reparto: "vendite", righe_esito: 48, ultimo_esito: "2026-09-01 11:21" },
    { reparto: "non-esiste", righe_esito: 3, ultimo_esito: "2026-11-16 10:00" },
  ];
  const u = calcolaUfficio({ roster, sala: [], lavori: [], quaderni, aIso, adesso });
  assert.equal(stato("analista", u)?.stato, "sveglio");
  assert.equal(stato("analista", u)?.esiti, 9);
  assert.equal(stato("vendite", u)?.stato, "dorme");
  assert.equal(stato("AD", u)?.stato, "mai", "un quaderno senza senior non finisce sulla scrivania dell'AD");
});

test("la riproduzione tiene solo le ultime mosse, in ordine di tempo", () => {
  const sala = Array.from({ length: 30 }, (_, i) => ({
    ts: `2026-11-15 ${String(i % 24).padStart(2, "0")}:${String(i).padStart(2, "0")}`,
    reparto: "@analista",
    tipo: "FATTO",
    msg: `mossa ${i}`,
  }));
  const u = calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso });
  assert.equal(u.eventi.length, MOSSE_DA_RIVEDERE);
  const tempi = u.eventi.map((e) => Date.parse(e.quando));
  assert.deepEqual(tempi, [...tempi].sort((a, b) => a - b));
});

test("fonte spenta ≠ fonte vuota: il Pannello deve poter dire «non collegato»", () => {
  const u = calcolaUfficio({ roster, sala: null, lavori: null, quaderni: [], aIso, adesso });
  assert.deepEqual(u.fonti, { sala: false, lavori: false, quaderni: true, cartellino: true });
});

test("il file della squadra contiene i 131 senior veri, ognuno una volta sola", () => {
  const j = JSON.parse(readFileSync(join(QUI, "ufficio", "squadra.json"), "utf8"));
  const nomi = j.stanze.flatMap((s: { membri: { nome: string }[] }) => s.membri.map((m) => m.nome));
  assert.equal(nomi.length, j.totale);
  assert.equal(new Set(nomi).size, nomi.length, "nessun senior in due stanze");
  const agenti = join(QUI, "..", "..", "..", ".claude", "agents");
  // Fuori dal monorepo (Vercel con radice pannello/) la cartella non c'è: lì basta il controllo sopra.
  const veri = existsSync(agenti) ? readdirSync(agenti).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)) : [];
  assert.ok(veri.length > 0 || !existsSync(join(QUI, "..", "..", "..", "cervello")), "nel monorepo la squadra vera deve essere letta");
  if (veri.length) assert.deepEqual([...nomi].sort(), veri.sort(), "squadra.json non segue .claude/agents: rigenera");
});

test("l'ufficio dice che il lavoro è fermo solo se lo ha contato, e chi aspetta te", () => {
  const sala = [{ ts: "2026-11-16 01:41", reparto: "@operations", tipo: "PASSO-A", msg: "Nicola · card #259" }];
  const fermo = calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso, conteggi: { in_attesa: 16, fatti_7g: 0, annullati_7g: 30 } });
  const o = osservazioni(fermo, [{ titolo: "Legale", membri: ["dpo"] }], adesso);
  assert.ok(o.some((x) => x.tono === "allarme" && /16 lavori in coda/.test(x.titolo) && /annullati 30/.test(x.dettaglio)));
  assert.ok(o.some((x) => x.tono === "agisci" && /operations/.test(x.dettaglio)));
  assert.ok(o.some((x) => /1 stanze non hanno mai lavorato/.test(x.titolo) && /Legale/.test(x.dettaglio)));
  // non letto ≠ zero: senza conteggi niente allarme
  const cieco = calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso, conteggi: { in_attesa: 16, fatti_7g: null, annullati_7g: null } });
  assert.ok(!osservazioni(cieco, [], adesso).some((x) => x.tono === "allarme"));
  // coda spenta: nessuna frase sulla coda
  const spenta = calcolaUfficio({ roster, sala, lavori: null, quaderni: [], aIso, adesso });
  assert.ok(!osservazioni(spenta, [], adesso).some((x) => /lavori/.test(x.titolo) && /finit/.test(x.titolo)));
});

test("il registro conta chi scrive, e l'ufficio lo dice quando lo segna quasi solo l'AD", () => {
  const sala = [
    ...Array.from({ length: 9 }, (_, i) => ({ ts: `2026-11-1${i % 6} 10:00`, reparto: "@AD", tipo: "FATTO", msg: "x" })),
    { ts: "2026-11-10 11:00", reparto: "@tech", tipo: "FATTO", msg: "y" },
  ];
  const u = calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso });
  assert.equal(u.registro.righe, 10);
  assert.equal(u.registro.perChi.AD, 9);
  const o = osservazioni(u, [], adesso);
  assert.ok(o.some((x) => /quasi solo l.AD: 9 righe su 10/.test(x.titolo)));
  // l'ultima riga è del 15/11 10:00 e «adesso» è il 16/11: meno di 3 giorni, niente allarme sul silenzio
  assert.ok(!o.some((x) => /Nessuno scrive nel registro/.test(x.titolo)));
  const tardi = osservazioni(calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso: adesso + 20 * 86_400_000 }), [], adesso + 20 * 86_400_000);
  assert.ok(tardi.some((x) => /Nessuno scrive nel registro da 2[01] giorni/.test(x.titolo)));
});

test("chi timbra nel cartellino si accende: FACCIO fresco = al lavoro, FATTO = ha consegnato", () => {
  const cart = leggiSala(
    "- 2026-11-16 10:00 · @dpo · FACCIO · registro dei trattamenti\n- 2026-11-16 11:00 · @vendite · FACCIO · lista negozi\n- 2026-11-16 11:30 · @vendite · FATTO · lista negozi pronta\n",
    "cartellino",
  );
  const u = calcolaUfficio({ roster, sala: cart, lavori: [], quaderni: [], aIso, adesso });
  assert.equal(stato("dpo", u)?.stato, "lavora");
  assert.equal(stato("dpo", u)?.ultima?.fonte, "cartellino");
  assert.equal(stato("vendite", u)?.stato, "consegnato");
  assert.ok(u.eventi.every((e) => e.fonte === "cartellino"));
});

// ── Le prove nate dal collaudo del 6/12 (ogni rottura che il collaudatore aveva fatto passare) ──────────

const cart = (righe: string) => leggiSala(righe, "cartellino");

test("FACCIO e FATTO nello stesso minuto: vince la riga scritta dopo, non resta «al lavoro» per 6 ore", () => {
  const u = calcolaUfficio({ roster, sala: cart("- 2026-11-16 11:00 · @dpo · FACCIO · x\n- 2026-11-16 11:00 · @dpo · FATTO · x pronto\n"), lavori: [], quaderni: [], aIso, adesso });
  assert.equal(stato("dpo", u)?.stato, "consegnato");
  assert.deepEqual(u.eventi.map((e) => e.tipo), ["inizia", "consegna"]);
});

test("SERVE e RIVEDI mettono in fila da Nicola solo se è a lui che si chiede", () => {
  const sala = leggiSala(
    "- 2026-11-16 09:00 · @tech · SERVE · 🔴 Nicola — firma la PR\n" +
      "- 2026-11-16 09:00 · @vendite · SERVE · A tutti i reparti: questa linea non si tocca\n" +
      "- 2026-11-16 09:00 · @analista · RIVEDI · @dpo — controlla il registro\n" +
      "- 2026-11-16 09:00 · @operations · PASSO-A · @vendite · la lista dei negozi\n",
  );
  const u = calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso });
  assert.equal(stato("tech", u)?.stato, "aspetta-te");
  assert.notEqual(stato("vendite", u)?.stato, "aspetta-te");
  assert.notEqual(stato("analista", u)?.stato, "aspetta-te");
  assert.notEqual(stato("operations", u)?.stato, "aspetta-te");
  const rivedi = u.eventi.find((e) => e.chi === "analista")!;
  assert.equal(rivedi.verso, "dpo"); // nella riproduzione va alla scrivania del collega
  assert.equal(osservazioni(u, [], adesso).filter((o) => o.tono === "agisci").length, 1);
});

test("la domanda a Nicola scade dopo 3 giorni, l'errore dopo 24 ore", () => {
  const sala = leggiSala("- 2026-11-12 09:00 · @tech · PASSO-A · Nicola · vecchia domanda\n- 2026-11-14 09:00 · @dpo · PASSO-A · Nicola · domanda di 2 giorni\n");
  const lavori = [
    { created_at: "2026-11-14T09:00:00Z", updated_at: "2026-11-14T10:00:00Z", stato: "errore", tipo: "giro", esperto: "analista" },
    { created_at: "2026-11-16T09:00:00Z", updated_at: "2026-11-16T10:00:00Z", stato: "errore", tipo: "giro", esperto: "vendite" },
  ];
  const u = calcolaUfficio({ roster, sala, lavori, quaderni: [], aIso, adesso });
  assert.notEqual(stato("tech", u)?.stato, "aspetta-te");
  assert.equal(stato("dpo", u)?.stato, "aspetta-te");
  assert.notEqual(stato("analista", u)?.stato, "errore");
  assert.equal(stato("vendite", u)?.stato, "errore");
});

test("un lavoro «in corso» orfano da giorni e un FACCIO con data futura non fanno lavorare nessuno", () => {
  const lavori = [{ created_at: "2026-10-12T09:00:00Z", updated_at: "2026-10-12T09:00:00Z", stato: "in_corso", tipo: "giro", esperto: "tech" }];
  const u = calcolaUfficio({ roster, sala: cart("- 2026-12-01 09:00 · @dpo · FACCIO · dal futuro\n"), lavori, quaderni: [], aIso, adesso });
  assert.notEqual(stato("tech", u)?.stato, "lavora");
  assert.notEqual(stato("dpo", u)?.stato, "lavora");
});

test("un segnaposto dentro una timbratura non nasconde le righe di prima; nella Sala sì, ma solo a inizio riga", () => {
  const righe = cart("- 2026-11-16 09:00 · @tech · FATTO · a\n- 2026-11-16 09:01 · @dpo · FATTO · <!-- La squadra scrive qui sotto\n");
  assert.equal(righe.length, 2);
  const sala = leggiSala("- 2026-11-16 08:00 · @tech · FATTO · esempio vecchio\n<!-- La squadra scrive qui sotto -->\n- 2026-11-16 09:00 · @dpo · FATTO · vero\n");
  assert.deepEqual(sala.map((r) => r.reparto), ["@dpo"]);
  assert.equal(leggiSala("- `2026-11-16 09:00 · @tech · FATTO · esempio in backtick`\n").length, 0);
});

test("fonti mute: i quaderni null restano null, il conteggio non letto resta «non so», Nicola non è un senior", () => {
  const sala = leggiSala("- 2026-11-16 09:00 · @Nicola · FATTO · ho firmato\n- 2026-11-16 09:00 · @AD · FATTO · a\n- 2026-11-16 09:00 · @AD · FATTO · b\n- 2026-11-16 09:00 · @AD · FATTO · c\n");
  const u = calcolaUfficio({
    roster,
    sala,
    lavori: [{ created_at: "2026-11-16T09:00:00Z", updated_at: "2026-11-16T09:00:00Z", stato: "in_attesa", tipo: "x", esperto: "" }],
    quaderni: null,
    conteggi: { in_attesa: null, fatti_7g: 0, annullati_7g: 0 },
    aIso,
    adesso,
  });
  assert.equal(u.fonti.quaderni, false);
  assert.equal(u.coda.in_attesa, null);
  assert.ok(!u.senior.some((s) => s.nome === "nicola"));
  const o = osservazioni(u, [], adesso);
  assert.ok(!o.some((x) => /lavoro è fermo/.test(x.titolo)), "con la coda non contata non si dice «fermo con N in coda»");
  const reg = o.find((x) => /quasi solo l.AD/.test(x.titolo));
  assert.match(reg!.dettaglio, /almeno una volta 0 senior su 5/);
});

test("il worker: vivo se ha battuto negli ultimi 6 minuti, spento se no, «non so» se la memoria non risponde", () => {
  const adesso = Date.parse("2026-12-07T22:30:00Z");
  assert.deepEqual(statoWorker("2026-12-07T23:26:00+01:00", adesso, true), { ultimo: "2026-12-07T22:26:00.000Z", vivo: true });
  assert.deepEqual(statoWorker("2026-12-07T22:24:00Z", adesso, true), { ultimo: "2026-12-07T22:24:00.000Z", vivo: true }); // 6 minuti: ancora vivo
  assert.equal(statoWorker("2026-12-07T22:23:59Z", adesso, true).vivo, false);
  // il caso vero del 7/12: ultimo battito il 7 ottobre
  assert.deepEqual(statoWorker("2026-10-07T15:37:09+02:00", adesso, true), { ultimo: "2026-10-07T13:37:09.000Z", vivo: false });
  assert.deepEqual(statoWorker(null, adesso, true), { ultimo: null, vivo: false }); // mai battuto
  assert.deepEqual(statoWorker(null, adesso, false), { ultimo: null, vivo: null }); // memoria muta: non so
  assert.deepEqual(statoWorker("non è una data", adesso, true), { ultimo: null, vivo: false });
});

test("il worker si dice acceso solo se batte la corsia che prende i lavori, e «non so» se le impostazioni non si leggono", async () => {
  const adesso = Date.parse("2026-12-07T22:30:00Z");
  // Il caso del 18-20/8: la chat batte (worker:ultimo fresco), la corsia dei lavori è ferma dal 1/12.
  const impostazioni: Record<string, string> = { "worker:ultimo": "2026-12-07T22:29:00Z", "worker:ultimo:all": "2026-12-01T10:00:00Z" };
  const chieste: string[] = [];
  const leggi = async (k: string) => {
    chieste.push(k);
    return { letto: true, valore: impostazioni[k] ?? null };
  };
  assert.deepEqual(await battitoWorker(leggi, adesso), { ultimo: "2026-12-01T10:00:00.000Z", vivo: false });
  assert.deepEqual(chieste, ["worker:ultimo:all"]);
  // La corsia dei lavori batte: acceso.
  impostazioni["worker:ultimo:all"] = "2026-12-07T22:28:00Z";
  assert.equal((await battitoWorker(leggi, adesso)).vivo, true);
  // Le impostazioni non rispondono (anche se la coda si leggesse): non so, non «spento».
  assert.deepEqual(await battitoWorker(async () => ({ letto: false, valore: null }), adesso), { ultimo: null, vivo: null });
  assert.deepEqual(await battitoWorker(async () => { throw new Error("rete"); }, adesso), { ultimo: null, vivo: null });
});

// ── I FILI: chi ha chiesto lavoro a chi (Nicola, 11/12/2026) ──────────────────────────────────────────────
// La forma delle righe è quella che scrivono davvero timbra.mjs e la guardia di prima della mossa.

test("i fili vengono dal lavoro chiesto davvero: affidi, passaggi e richieste a un collega, dal più recente", () => {
  const cartellino = leggiSala(
    [
      "- 2026-11-10 09:00 · @AD · AFFIDA-A · @tech · Collaudo dei fili",
      "- 2026-11-15 21:30 · @AD · AFFIDA-A · @tech · Ricollaudo",
      "- 2026-11-14 10:00 · @AD · AFFIDA-A · @dpo · Registro dei trattamenti",
      "- 2026-11-12 08:00 · @vendite · PASSO-A · @analista · i numeri del pitch",
    ].join("\n"),
    "cartellino",
  );
  const sala = leggiSala(
    "<!-- La squadra scrive qui sotto -->\n- 2026-11-13 11:00 · @operations · SERVE · @dpo — posso tenere i numeri di telefono?\n",
  );
  const u = calcolaUfficio({ roster, sala: [...sala, ...cartellino], lavori: [], quaderni: [], aIso, adesso });
  assert.deepEqual(u.fili.AD, [
    { a: "tech", volte: 2, ultima: aIso("2026-11-15 21:30") },
    { a: "dpo", volte: 1, ultima: aIso("2026-11-14 10:00") },
  ]);
  assert.deepEqual(u.fili.vendite, [{ a: "analista", volte: 1, ultima: aIso("2026-11-12 08:00") }]);
  assert.deepEqual(u.fili.operations, [{ a: "dpo", volte: 1, ultima: aIso("2026-11-13 11:00") }]);
  assert.deepEqual(Object.keys(u.fili).sort(), ["AD", "operations", "vendite"], "nessun filo inventato per chi non ha chiesto niente");
});

test("non sono fili: le domande a Nicola, sé stessi, un nome fuori squadra, le note e il lavoro di più di un mese fa", () => {
  const vecchio = new Date(adesso - (GIORNI_FILI + 1) * 86_400_000).toISOString().slice(0, 16).replace("T", " ");
  const cartellino = leggiSala(
    [
      "- 2026-11-15 10:00 · @tech · PASSO-A · Nicola · serve la firma",
      "- 2026-11-15 10:01 · @tech · PASSO-A · @tech · a me stesso",
      "- 2026-11-15 10:02 · @tech · PASSO-A · @inventato · un collega che non c'è",
      "- 2026-11-15 10:03 · @tech · SERVE · aiuto, ma senza dire a chi",
      "- 2026-11-15 10:04 · @tech · FATTO · consegnato",
      `- ${vecchio} · @AD · AFFIDA-A · @dpo · troppo tempo fa`,
    ].join("\n"),
    "cartellino",
  );
  const u = calcolaUfficio({ roster, sala: cartellino, lavori: [], quaderni: [], aIso, adesso });
  assert.deepEqual(u.fili, {});
});

test("un passaggio scritto all'AD è un filo verso l'AD", () => {
  const cartellino = leggiSala("- 2026-11-15 10:00 · @tech · PASSO-A · @AD · decidi tu la priorità", "cartellino");
  const u = calcolaUfficio({ roster, sala: cartellino, lavori: [], quaderni: [], aIso, adesso });
  assert.deepEqual(u.fili.tech, [{ a: "AD", volte: 1, ultima: aIso("2026-11-15 10:00") }]);
});

test("un affido dell'AD si vede nelle ultime mosse col suo tipo, e non fa dire all'AD «ha consegnato»", () => {
  const cartellino = leggiSala("- 2026-11-16 11:30 · @AD · AFFIDA-A · @dpo · Registro dei trattamenti", "cartellino");
  const u = calcolaUfficio({ roster, sala: cartellino, lavori: [], quaderni: [], aIso, adesso });
  const e = u.eventi.at(-1)!;
  assert.deepEqual([e.chi, e.tipo, e.verso, e.testo], ["AD", "affida", "dpo", "Registro dei trattamenti"]);
  // Collaudo dell'11/12: letto come «passa», l'AD restava «ha consegnato» per 24 ore dopo ogni chiamata.
  assert.equal(stato("AD", u)?.stato, "sveglio");
  // Lo stesso minuto, scritto come PASSO-A, resta un passaggio: la prova guarda davvero il tipo.
  const passo = calcolaUfficio({ roster, sala: leggiSala("- 2026-11-16 11:30 · @AD · PASSO-A · @dpo · x", "cartellino"), lavori: [], quaderni: [], aIso, adesso });
  assert.equal(stato("AD", passo)?.stato, "consegnato");
});

test("le righe della guardia non contano come righe scritte nel registro: l'ufficio non accusa i senior per loro", () => {
  // Collaudo dell'11/12, catalogo I-36: con le chiamate dell'AD contate come sue righe, bastavano una quarantina di
  // chiamate perché la pagina dicesse «il lavoro lo segna quasi solo l'AD».
  const sala = [
    { ts: "2026-11-10 10:00", reparto: "@AD", tipo: "FATTO", msg: "x" },
    { ts: "2026-11-10 11:00", reparto: "@tech", tipo: "FATTO", msg: "y" },
    { ts: "2026-11-11 11:00", reparto: "@dpo", tipo: "FATTO", msg: "z" },
    ...Array.from({ length: 40 }, (_, i) => ({ ts: `2026-11-1${i % 6} 12:00`, reparto: "@AD", tipo: "AFFIDA-A", msg: "@tech · chiamata", fonte: "cartellino" as const })),
  ];
  const u = calcolaUfficio({ roster, sala, lavori: [], quaderni: [], aIso, adesso });
  assert.equal(u.registro.righe, 3);
  assert.equal(u.registro.perChi.AD, 1);
  assert.equal(u.registro.ultima, aIso("2026-11-11 11:00"), "l'ultima riga scritta da qualcuno, non dalla guardia");
  assert.ok(!osservazioni(u, [], adesso).some((x) => /quasi solo l.AD/.test(x.titolo)));
  assert.equal(u.fili.AD?.[0].volte, 40, "le stesse righe restano fili");
});

test("la scheda legge i fili nei due versi, e tace se il dato non arriva", () => {
  const fili = {
    AD: [
      { a: "dpo", volte: 3, ultima: "2026-11-15T10:00:00Z" },
      { a: "tech", volte: 1, ultima: "2026-11-14T10:00:00Z" },
    ],
    vendite: [{ a: "dpo", volte: 1, ultima: "2026-11-16T09:00:00Z" }],
  };
  assert.deepEqual(filiDi(fili, "dpo"), {
    chiesti: [],
    daChi: [
      { a: "vendite", volte: 1, ultima: "2026-11-16T09:00:00Z" },
      { a: "AD", volte: 3, ultima: "2026-11-15T10:00:00Z" },
    ],
  });
  assert.deepEqual(filiDi(fili, "AD")?.chiesti.map((f) => f.a), ["dpo", "tech"]);
  assert.equal(filiDi(undefined, "dpo"), null, "senza dati la scheda non dice «nessuno»");
});

// Tre giri di collaudo (11/12): ogni frase negativa sulla scheda («non ha chiesto lavoro a nessun collega», «nessuna
// chiamata annotata finora») ha trovato un caso in cui mentiva: registro appena nato, sessioni che non annotano,
// cartellino non letto. Nicola, 12/12/2026 00:57: «Togli la frase». La scheda scrive solo gli elenchi pieni.
test("la scheda scrive solo gli elenchi pieni, e con il registro o il cartellino non letti tace", () => {
  const cart = (t: string) => leggiSala(t, "cartellino");
  // Lavori dei senior e nessuna chiamata annotata: nessuna sezione, quindi nessun negativo inventato.
  const lavori = cart(["tech", "dpo", "analista"].map((s, i) => `- 2026-11-1${i} 10:00 · @${s} · FACCIO · un lavoro`).join("\n") + "\n");
  const senza = calcolaUfficio({ roster, sala: lavori, lavori: [], quaderni: [], aIso, adesso });
  assert.deepEqual(filiDi(senza.fili, "AD"), { chiesti: [], daChi: [] });
  assert.deepEqual(sezioniFili(filiDi(senza.fili, "AD")), []);

  // Le chiamate ci sono: elenchi pieni, col titolo della finestra vera.
  const affidi = cart(
    "- 2026-11-14 09:00 · @AD · AFFIDA-A · @tech · uno\n- 2026-11-15 09:00 · @AD · AFFIDA-A · @tech · due\n- 2026-11-15 10:00 · @AD · AFFIDA-A · @dpo · tre\n",
  );
  const letto = calcolaUfficio({ roster, sala: affidi, lavori: [], quaderni: [], aIso, adesso });
  assert.equal(letto.fonti.cartellino, true, "un cartellino letto (o che non esiste ancora) è una fonte accesa");
  assert.deepEqual(sezioniFili(filiDi(letto.fili, "AD")), [
    {
      titolo: `Ha chiesto lavoro a · ultimi ${GIORNI_FILI} giorni`,
      lista: [
        { a: "dpo", volte: 1, ultima: aIso("2026-11-15 10:00") },
        { a: "tech", volte: 2, ultima: aIso("2026-11-15 09:00") },
      ],
    },
  ]);
  assert.deepEqual(sezioniFili(filiDi(letto.fili, "tech")), [
    { titolo: `Gli hanno chiesto lavoro · ultimi ${GIORNI_FILI} giorni`, lista: [{ a: "AD", volte: 2, ultima: aIso("2026-11-15 09:00") }] },
  ]);

  // Cartellino non letto (GitHub giù, token scaduto): le stesse righe non arrivano, e la scheda non conta a metà.
  const cieco = calcolaUfficio({ roster, sala: affidi, lavori: [], quaderni: [], aIso, adesso, cartellinoLetto: false });
  assert.equal(cieco.fili, null, "con il cartellino non letto i fili non si calcolano");
  assert.equal(cieco.fonti.cartellino, false, "la testata deve poter dire «non leggo: cartellino»");
  assert.equal(filiDi(cieco.fili, "AD"), null);
  assert.deepEqual(sezioniFili(filiDi(cieco.fili, "AD")), []);
  assert.deepEqual(colleghiInPianta(filiDi(cieco.fili, "AD")), [], "e la pianta non disegna fili");

  // Registro non letto e cartellino sì: le righe sono solo quelle del cartellino, e i fili sarebbero a metà.
  const salaCieca = calcolaUfficio({ roster, sala: affidi, lavori: [], quaderni: [], aIso, adesso, salaLetta: false });
  assert.equal(salaCieca.fili, null, "con il registro non letto i fili non si calcolano");
  assert.deepEqual(sezioniFili(filiDi(salaCieca.fili, "AD")), []);

  // Né registro né cartellino: stesso silenzio.
  const spento = calcolaUfficio({ roster, sala: null, lavori: [], quaderni: [], aIso, adesso });
  assert.equal(spento.fili, null);
  assert.deepEqual(sezioniFili(filiDi(spento.fili, "AD")), []);
  assert.deepEqual(sezioniFili(null), []);
  // La rotta decide «letto» con letturaRiuscita: un cartellino che non c'è ancora è letto, uno che non risponde no.
  assert.deepEqual(
    ["ok", "assente", "github-giu", "auth", "troppo-grande", undefined].map(letturaRiuscita),
    [true, true, false, false, false, false],
  );
});

// Collaudo lente A (M18): le righe vere arrivano fuori ordine (l'11/12: 12:14 e poi 12:03). L'ultima volta resta la più recente.
test("una riga più vecchia scritta dopo non sposta indietro l'ultima volta del filo", () => {
  const u = calcolaUfficio({
    roster,
    sala: leggiSala("- 2026-11-15 12:14 · @AD · AFFIDA-A · @tech · dopo\n- 2026-11-15 12:03 · @AD · AFFIDA-A · @tech · prima\n", "cartellino"),
    lavori: [],
    quaderni: [],
    aIso,
    adesso,
  });
  assert.deepEqual(u.fili.AD, [{ a: "tech", volte: 2, ultima: aIso("2026-11-15 12:14") }]);
});

test("la pianta disegna al massimo FILI_IN_PIANTA fili, i più recenti", () => {
  const chiesti = Array.from({ length: FILI_IN_PIANTA + 3 }, (_, i) => ({ a: `s${i}`, volte: 1, ultima: "2026-11-15T10:00:00Z" }));
  assert.deepEqual(colleghiInPianta({ chiesti }), chiesti.slice(0, FILI_IN_PIANTA).map((f) => f.a));
  assert.deepEqual(colleghiInPianta(null), []);
});
