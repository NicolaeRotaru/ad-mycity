/**
 * Il turno dei senior e i compiti orfani, chiamati da n8n (Nicola, 9/12/2026: «costruisci la seconda strada»).
 * Qui le regole; le due rotte montate davvero, con un database e un n8n finti, stanno in
 * cervello/test/porte-n8n-dell-ufficio.test.mjs.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-turno.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  MAX_CONVOCATI,
  MINUTI_ORFANO,
  ORE_FRA_DUE_TURNI,
  QUANTI_DI_SERIE,
  QUANTI_MAX,
  compitoTurno,
  eTurno,
  inizioFinestraTurno,
  leggiRichiestaTurno,
  motivoOrfano,
  INIZIO_MOTIVO_ORFANO,
  orfani,
  preparaTurno,
  turnoRecente,
} from "./ufficio/turno.ts";
import { CACCIA, compitoCaccia, trovatiNellaRisposta } from "./ufficio/caccia.ts";
import { leggiCompito, preparaCompito } from "./ufficio/compito.ts";
import { corpoPerN8n } from "./ufficio/via-ad.ts";
import { ESENTI, decidiAccesso, richiedeLogin } from "./serratura.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const ROSTER = new Set(["seo", "tech", "growth-monetizzazione", "ads-performance", "vendite"]);
// 14 dicembre 2026, 06:43 UTC = 7:43 a Piacenza: il primo lunedì del turno
const ADESSO = new Date("2026-12-14T06:43:00Z");
const MIN = 60_000;
const iso = (ms: number) => new Date(ms).toISOString();

test("un corpo vuoto è il turno di serie, in prova: quattro senior, nessuno per nome, niente scritto", () => {
  for (const corpo of [null, undefined, {}]) {
    const r = leggiRichiestaTurno(corpo, ROSTER);
    assert.deepEqual(r, { ok: true, quanti: QUANTI_DI_SERIE, convoca: [], prova: true });
  }
  assert.deepEqual(leggiRichiestaTurno({ prova: false }, ROSTER), { ok: true, quanti: QUANTI_DI_SERIE, convoca: [], prova: false });
  assert.equal(QUANTI_DI_SERIE, 4);
});

test("quanti: un intero da 1 a 6, anche scritto come testo da n8n; il resto si rifiuta", () => {
  const q = (v: unknown) => leggiRichiestaTurno({ quanti: v }, ROSTER);
  assert.deepEqual(q(6), { ok: true, quanti: 6, convoca: [], prova: true });
  assert.deepEqual(q("2"), { ok: true, quanti: 2, convoca: [], prova: true });
  assert.deepEqual(q(" 1 "), { ok: true, quanti: 1, convoca: [], prova: true });
  for (const v of [0, 7, -1, 2.5, "tanti", true, [3], QUANTI_MAX + 1]) assert.equal(q(v).ok, false, `quanti=${JSON.stringify(v)} doveva essere rifiutato`);
});

test("convoca: solo senior veri della squadra, al massimo tre, mai più di quelli in turno", () => {
  const c = (convoca: unknown, quanti?: number) => leggiRichiestaTurno({ convoca, quanti }, ROSTER);
  assert.deepEqual(c(["Growth-Monetizzazione", "ads-performance", "ads-performance"]), {
    ok: true,
    quanti: 4,
    convoca: ["growth-monetizzazione", "ads-performance"],
    prova: true,
  });
  assert.deepEqual(c("seo, tech"), { ok: true, quanti: 4, convoca: ["seo", "tech"], prova: true });
  const inventato = c(["seo", "fornaio-di-fiducia"]);
  assert.equal(inventato.ok, false);
  assert.match(!inventato.ok ? inventato.errore : "", /fornaio-di-fiducia/);
  // un nome con caratteri strani non entra nel comando che l'AD lancia, anche se qualcuno lo mettesse nella squadra
  assert.equal(leggiRichiestaTurno({ convoca: ["seo;rm -rf"] }, new Set(["seo;rm -rf"])).ok, false);
  assert.equal(c(["seo", "tech", "vendite", "ads-performance"], 6).ok, false, `oltre ${MAX_CONVOCATI} per nome`);
  assert.equal(c(["seo", "tech"], 1).ok, false, "due per nome in un turno da uno");
  assert.equal(c({ seo: true }).ok, false);
  assert.equal(leggiRichiestaTurno([], ROSTER).ok, false);
  assert.equal(leggiRichiestaTurno("turno", ROSTER).ok, false);
});

test("si scrive davvero solo col booleano false; «false» scritto come testo, 0 o niente restano una prova", () => {
  assert.equal((leggiRichiestaTurno({ prova: false }, ROSTER) as { prova: boolean }).prova, false);
  for (const v of [true, "true", "false", 0, "", null, undefined]) {
    assert.equal((leggiRichiestaTurno({ prova: v }, ROSTER) as { prova: boolean }).prova, true, `prova=${JSON.stringify(v)} non deve scrivere`);
  }
});

test("il compito del turno: lo script sceglie chi lavora, la caccia è quella del tasto, niente si esegue", () => {
  const t = compitoTurno(4, ["growth-monetizzazione", "ads-performance"]);
  assert.ok(t.includes("`node cervello/turno-senior.mjs --json --quanti 4 --convoca growth-monetizzazione,ads-performance`"));
  assert.ok(compitoTurno(3, []).includes("`node cervello/turno-senior.mjs --json --quanti 3`"));
  assert.ok(t.includes(CACCIA), "la caccia è lo stesso testo del tasto «Trova lavoro da solo»");
  assert.equal(compitoCaccia("seo"), CACCIA, "il tasto del senior non è cambiato");
  assert.ok(compitoCaccia("AD").startsWith(CACCIA) && compitoCaccia("AD").includes("@seo"), "il tasto dell'AD chiede il nome davanti");
  assert.match(t, /non si eseguono/);
  assert.match(t, /strumento Task/);
  assert.match(t, /TROVATO: @nome/);
  assert.match(t, /25 minuti/);
});

test("la richiesta intera è un compito dell'ufficio per l'AD: il Pannello lo mostra e la caccia legge la risposta", () => {
  const r = preparaTurno(4, [], ADESSO);
  assert.ok(eTurno(r));
  assert.ok(r.split("\n", 1)[0].includes("14/12/2026 alle 07:43"), "l'ora è quella di Piacenza");
  const c = leggiCompito({ id: "t1", created_at: iso(ADESSO.getTime()), updated_at: iso(ADESSO.getTime()), stato: "in_corso", richiesta: r });
  assert.ok(c, "leggiCompito deve riconoscerlo, o il turno sparisce dall'ufficio");
  assert.equal(c?.chi, "AD");
  assert.equal(c?.squadra, false);
  assert.ok(c?.testo.startsWith("Il turno dei senior"), "il testo del compito è il turno, non le regole");
  // La risposta dell'AD, con le righe dei senior, arriva nella casella col nome giusto.
  const risposta = [
    "Fatto il turno.",
    "TROVATO: @growth-monetizzazione · giallo · Rifai le due card col listino del 6/12 — il listino è cambiato il 6/12 e le card citano ancora 79 euro",
    "TROVATO: @seo · niente — il campo è fermo",
  ].join("\n");
  const trovati = trovatiNellaRisposta({ ...c!, risposta, esito: null, aggiornato: iso(ADESSO.getTime()) }, ROSTER);
  assert.equal(trovati.length, 1);
  assert.equal(trovati[0].senior, "growth-monetizzazione");
  assert.equal(trovati[0].colore, "giallo");
});

test("un compito dato a mano non è un turno, neanche se dentro c'è scritto come la testa del turno", () => {
  const squadra = { stanze: [{ titolo: "Vendite", membri: [{ nome: "vendite" }] }] };
  const furbo = preparaCompito({ senior: "AD", testo: "[ufficio] Compito di Nicola per «AD» · turno dei senior partito da solo da n8n il 14/12" }, squadra, ADESSO);
  assert.ok(furbo.ok);
  assert.equal(eTurno(furbo.ok ? furbo.richiesta : ""), false);
  assert.equal(eTurno(""), false);
  assert.equal(eTurno(null), false);
  assert.equal(eTurno("turno dei senior partito da solo da n8n"), false);
});

const riga = (o: Partial<{ id: string; created_at: string; updated_at: string; stato: string; richiesta: string }>) => ({
  id: "x",
  created_at: iso(ADESSO.getTime()),
  stato: "fatto",
  richiesta: preparaTurno(4, [], ADESSO),
  ...o,
});

test("un turno già dato nelle ultime 20 ore ferma il secondo; uno finito in errore, o più vecchio, no", () => {
  const ora = ADESSO.getTime();
  assert.equal(inizioFinestraTurno(ADESSO), iso(ora - ORE_FRA_DUE_TURNI * 3_600_000), "la rotta legge la coda da 20 ore fa");
  assert.equal(ORE_FRA_DUE_TURNI, 20);
  assert.equal(turnoRecente([riga({ id: "a", created_at: iso(ora - 3 * 3_600_000) })], ADESSO)?.id, "a");
  assert.equal(turnoRecente([riga({ id: "a", stato: "in_corso", created_at: iso(ora - 60 * MIN) })], ADESSO)?.id, "a");
  assert.equal(turnoRecente([riga({ stato: "errore", created_at: iso(ora - 60 * MIN) })], ADESSO), null);
  assert.equal(turnoRecente([riga({ stato: "annullato" })], ADESSO), null);
  assert.equal(turnoRecente([riga({ created_at: iso(ora - (ORE_FRA_DUE_TURNI + 1) * 3_600_000) })], ADESSO), null);
  // un compito qualunque all'AD non conta come turno
  assert.equal(turnoRecente([riga({ richiesta: "[ufficio] Compito di Nicola per «AD» · dato dall'ufficio del Pannello il 14/12/2026 alle 07:00." })], ADESSO), null);
  // una data che non si legge non scagiona: niente secondo turno
  assert.equal(turnoRecente([riga({ id: "b", created_at: "ieri" })], ADESSO)?.id, "b");
});

test("orfano = compito dell'ufficio aperto e fermo da almeno un'ora, contata dall'ultimo cambio", () => {
  const ora = ADESSO.getTime();
  const compito = "[ufficio] Compito di Nicola per «seo» (stanza Engineering) · dato dall'ufficio del Pannello il 14/12/2026 alle 06:00.\n\nIl compito:\nfai x";
  const righe = [
    { id: "vecchio", stato: "in_corso", created_at: iso(ora - 300 * MIN), updated_at: iso(ora - 61 * MIN), richiesta: compito },
    { id: "giusto-sotto", stato: "in_corso", created_at: iso(ora - 300 * MIN), updated_at: iso(ora - (MINUTI_ORFANO - 1) * MIN), richiesta: compito },
    { id: "in-coda", stato: "in_attesa", created_at: iso(ora - 90 * MIN), updated_at: iso(ora - 90 * MIN), richiesta: compito },
    { id: "finito", stato: "fatto", created_at: iso(ora - 900 * MIN), updated_at: iso(ora - 900 * MIN), richiesta: compito },
    { id: "non-ufficio", stato: "in_attesa", created_at: iso(ora - 900 * MIN), updated_at: iso(ora - 900 * MIN), richiesta: "PLAYBOOK Recensioni: …" },
    { id: "data-storta", stato: "in_corso", created_at: "boh", updated_at: "boh", richiesta: compito },
  ];
  const o = orfani(righe, ADESSO);
  assert.deepEqual(
    o.map((x) => x.id),
    ["vecchio", "in-coda"],
  );
  assert.equal(o[0].chi, "seo");
  assert.equal(o[0].minuti, 61);
  assert.equal(orfani([{ ...righe[0], updated_at: undefined as unknown as string }], ADESSO)[0]?.minuti, 300, "senza updated_at conta la nascita");
});

test("il motivo dice cosa è successo e cosa fare, con le ore quando sono tante", () => {
  assert.match(motivoOrfano(61), /61 minuti/);
  assert.match(motivoOrfano(61), /ridallo dall'ufficio/);
  // Non dà la colpa all'AD: il 9/12 l'AD aveva risposto e il ritorno era caduto. E non dice che n8n l'ha avuto: una riga
  // rimasta «in coda» può non essere mai arrivata a n8n (secondo collaudo del 10/12).
  assert.match(motivoOrfano(61), /non è arrivato all'AD/);
  assert.match(motivoOrfano(61), /si è persa per strada/);
  assert.doesNotMatch(motivoOrfano(61), /L'AD non ha mai risposto|9\/12|guasto di rete/);
  assert.match(motivoOrfano(240), /4 ore/);
  // Il segno che il battito dell'Ufficio cerca: parole esatte, all'inizio, seguite da uno spazio.
  assert.equal(INIZIO_MOTIVO_ORFANO, "Chiuso dal giro degli orfani.");
  for (const m of [61, 90, 240]) assert.ok(motivoOrfano(m).startsWith(INIZIO_MOTIVO_ORFANO + " Il compito"), `${m} minuti`);
  assert.doesNotMatch(motivoOrfano(240), /AR-|n8n\/|`/);
});

test("il turno viaggia verso n8n con la fonte «turno»; tutto il resto resta «pannello»", () => {
  const base = { id: "3f2b8c1e-0a4d-4e5f-9a7b-1c2d3e4f5a6b", chi: "AD", esperto: "", squadra: false, richiesta: "[ufficio] x", origine: "https://pannello.esempio" };
  assert.equal(corpoPerN8n({ ...base, fonte: "turno" }).fonte, "turno");
  assert.equal(corpoPerN8n(base).fonte, "pannello");
  assert.equal(corpoPerN8n({ ...base, fonte: "altro" as "turno" }).fonte, "pannello");
});

test("le due porte di n8n: senza login, ma chiuse a chi non ha il segreto dei compiti", () => {
  for (const path of ["/api/ufficio/turno", "/api/ufficio/orfani"]) {
    const e = ESENTI.find((x) => x.path === path);
    assert.ok(e, `${path} deve stare fra le rotte esenti, con la sua difesa`);
    assert.equal(richiedeLogin(path), false);
    const senza = e!.difesa({ segreto: "", header: { "x-mycity-segreto": "x".repeat(40) } });
    assert.equal(senza.ammessa, false, "senza segreto configurato la porta non esiste");
    const sbagliato = e!.difesa({ segreto: "s".repeat(40), header: { "x-mycity-segreto": "t".repeat(40) } });
    assert.equal(sbagliato.ammessa, false);
    assert.equal(e!.difesa({ segreto: "s".repeat(40), header: {} }).ammessa, false);
    assert.equal(e!.difesa({ segreto: "s".repeat(40), header: { "x-mycity-segreto": "s".repeat(40) } }).ammessa, true);
    // un giro con «..» non salta il login della rotta dei compiti
    assert.equal(richiedeLogin(`${path}/../compito`), true);
  }
  assert.equal(typeof decidiAccesso, "function");
});

test("le rotte usano la difesa vera, la leggono per prima cosa e scrivono il turno come un compito per l'AD", () => {
  const turno = readFileSync(join(QUI, "../app/api/ufficio/turno/route.ts"), "utf8");
  const orfaniSrc = readFileSync(join(QUI, "../app/api/ufficio/orfani/route.ts"), "utf8");
  for (const src of [turno, orfaniSrc]) {
    // Con una regola e non col testo intero: la prova del perimetro (porta-di-servizio-della-firma) cerca quel testo
    // fuori da app/api e lo troverebbe qui (collaudo del 10/12).
    const inizio = /export\s+async\s+function\s+POST\(/.exec(src);
    assert.ok(inizio, "la rotta deve avere il suo POST");
    const corpo = src.slice(inizio!.index);
    const primaRiga = corpo.split("\n").slice(1).find((l) => l.trim());
    assert.match(primaRiga ?? "", /difesaEsitoCompito\(/, "la porta si controlla prima di leggere il corpo");
    assert.doesNotMatch(src, /export async function GET/, "niente lettura aperta senza login");
  }
  assert.match(turno, /fonte: "turno"/);
  assert.match(turno, /turnoRecente\(/);
  assert.match(orfaniSrc, /cambiaCompitoUfficioSeStato\(.*, fermaDa\);/);
});
