/**
 * La sveglia dei senior (Nicola, 10/12/2026: «voglio che siano proprio tutti i senior che da soli si accendono, si
 * svegliano, vedono se il lavoro che possono fare lo possono fare adesso»). Qui le regole pure, con i 14 casi del
 * contratto (consegne/automazioni/2026-12-10-sveglia-dei-senior/SPEC.md); la rotta montata davvero, con un database e
 * un n8n finti, sta in cervello/test/porte-n8n-dell-ufficio.test.mjs.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-sveglia.test.mts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  AVVISO,
  INIZIO_NON_PARTITA,
  MINUTI_DOPO_NON_PARTITA,
  MINUTI_ROSSO_DOPO_5XX,
  MOTIVO,
  PILOTA,
  RIGA_CHIAVI,
  SEGNO_SVEGLIA,
  TESTA_SVEGLIA,
  TETTI,
  TETTO_GIORNO,
  TETTO_GIORNO_MASSIMO,
  TETTO_ORA,
  candidatiSveglia,
  eTracciaProva,
  guastoAperto,
  MARCA_PROVA,
  paroleNonPartita,
  preparaTracciaProva,
  promessaDaSveglia,
  RIGA_AVREI,
  tracceProva,
  ultimeProve,
  perChiTrovato,
  trovatoreDi,
  TROVATORE_DATI,
  SEGNO_CODA_SVEGLIA,
  chiaveSegnale,
  conti,
  diNotte,
  eSveglia,
  hashCorto,
  inizioFinestraSveglia,
  istanteRoma,
  leggiChiavi,
  leggiGiriNotizia,
  leggiRichiestaSveglia,
  leggiSeniorSveglia,
  nonPartita,
  preparaSveglia,
  priorita,
  scegliSveglie,
  sveglieNellaCoda,
  sveglieNonPartite,
  ultimeSveglie,
  type Candidato,
  type RigaCoda,
  type Scelto,
  type Tetti,
  type VoceRegistro,
} from "./ufficio/sveglia.ts";
import { cacciaLavori, rigaTrovato, trovatiNeiDati, type Caccia, type LavoroTrovato, type Marketplace } from "./ufficio/caccia.ts";
import { leggiRispostaInvio } from "./ufficio/via-ad.ts";
import { compitoPerCaccia, preparaCompito } from "./ufficio/compito.ts";

const QUI = dirname(fileURLToPath(import.meta.url));
const squadra = JSON.parse(readFileSync(join(QUI, "ufficio/squadra.json"), "utf8")) as { stanze: { titolo: string; membri: { nome: string }[] }[] };
const ROSTER = new Set(squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome)));
const REGISTRO = (JSON.parse(readFileSync(join(QUI, "ufficio/sveglie.json"), "utf8")) as { senior: VoceRegistro[] }).senior;

// Dicembre: Piacenza è un'ora avanti rispetto a Greenwich.
const roma = (giornoOra: string) => new Date(`${giornoOra.replace(" ", "T")}:00+01:00`);
const F1 = "ordini-fermi:ordine-101";
const F2 = "ordini-fermi:ordine-101|ordine-102";

type Segnalino = { id: string; colore: string; firma: string; titolo?: string; cosa_fare?: string };
function segnali(...s: Segnalino[]) {
  const r = leggiRichiestaSveglia({ segnali: s.map((x) => ({ titolo: `Segnale ${x.id}`, ...x })) }, ROSTER);
  assert.ok(r.ok, !r.ok ? r.errore : "");
  return r.ok ? r.segnali : [];
}

type Giro = { scelti: Scelto[]; scartati: { chiave: string; senior?: string; motivo: string }[]; avvisi: string[]; richiesta: string | null; conti: ReturnType<typeof conti> };
/** Un giro intero della sveglia, come lo fa la rotta: candidati, controlli, compito. */
function giro(o: { segnali?: Segnalino[]; caccia?: Pick<Caccia, "lavori" | "fonti"> | null; righe?: RigaCoda[]; adesso: Date; gruppo?: readonly string[]; tetti?: Tetti; notizia?: string }): Giro {
  const c = candidatiSveglia({ segnali: o.segnali ? segnali(...o.segnali) : [], caccia: o.caccia === undefined ? cacciaVuota() : o.caccia, registro: REGISTRO, adesso: o.adesso });
  const s = scegliSveglie({ candidati: c.candidati, passate: sveglieNellaCoda(o.righe ?? []), nonPartite: sveglieNonPartite(o.righe ?? []), adesso: o.adesso, gruppo: o.gruppo ?? PILOTA, tetti: o.tetti, notizie: leggiGiriNotizia(o.notizia) });
  return { scelti: s.scelti, scartati: [...c.scartati, ...s.scartati], avvisi: c.avvisi, richiesta: s.scelti.length ? preparaSveglia(s.scelti, o.adesso, REGISTRO) : null, conti: s.conti };
}
const motivoDi = (g: Giro, chiave: string) => g.scartati.find((x) => x.chiave === chiave)?.motivo;

let n = 0;
/** La riga che una sveglia lascia nella coda. */
function riga(g: Giro, adesso: Date, stato = "fatto", risultato: string | null = null): RigaCoda {
  assert.ok(g.richiesta, "una riga si scrive solo se qualcuno si è svegliato");
  return { id: `sveglia-${++n}`, created_at: adesso.toISOString(), updated_at: adesso.toISOString(), stato, richiesta: g.richiesta, risultato };
}
/** Una sveglia passata scritta a mano: chi si è svegliato, con che colore, con quali chiavi. */
function rigaFinta(adesso: Date, senior: { senior: string; colore: "rosso" | "giallo" | "verde"; chiave: string }[], stato = "fatto"): RigaCoda {
  const scelti = senior.map(
    (s): Scelto => ({
      ...s,
      origine: "segnale",
      quando: adesso.getTime(),
      titolo: "una sveglia di prima",
      perche: "scritta dalla prova",
      fonte: "la prova",
      segno: null,
      radice: s.chiave.startsWith("s:") ? s.chiave.slice(0, s.chiave.lastIndexOf(":")) : null,
      sveglia: { id: "passaggio", fonte: "passaggio" },
      motivo: "prova",
    }),
  );
  return { id: `finta-${++n}`, created_at: adesso.toISOString(), updated_at: adesso.toISOString(), stato, richiesta: preparaSveglia(scelti, adesso, REGISTRO) };
}

function cacciaVuota(marketplace: boolean | null = true): Pick<Caccia, "lavori" | "fonti"> {
  return { lavori: [], fonti: { registro: true, sala: true, compiti: true, marketplace } };
}
function lavoro(o: Partial<LavoroTrovato> & Pick<LavoroTrovato, "id" | "senior">): LavoroTrovato {
  return {
    da: null,
    titolo: `Lavoro ${o.id}`,
    perche: "Il motivo, con un numero (fonte di prova).",
    cambia: "",
    colore: "giallo",
    fonte: "senior",
    quando: "2026-12-09T08:00:00.000Z",
    stato: "nuovo",
    compito: "",
    esito: null,
    promessa: null,
    promessaNonValida: null,
    ...o,
  };
}
const caccia = (...lavori: LavoroTrovato[]): Pick<Caccia, "lavori" | "fonti"> => ({ ...cacciaVuota(), lavori });

// ─────────────────────────────────────────────────────────────────────────────
// I 14 CASI DEL CONTRATTO
// ─────────────────────────────────────────────────────────────────────────────

test("1 · ordini-fermi rosso alle 10:30, nessuna sveglia prima: si sveglia operations, con la chiave della firma", () => {
  const g = giro({ segnali: [{ id: "ordini-fermi", colore: "🔴", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(
    g.scelti.map((s) => [s.senior, s.chiave, s.colore]),
    [["operations", `s:ordini-fermi:${hashCorto(F1)}`, "rosso"]],
  );
  assert.match(hashCorto(F1), /^[0-9a-f]{8}$/);
  assert.ok(g.richiesta?.endsWith(`${RIGA_CHIAVI} s:ordini-fermi:${hashCorto(F1)}`), "la riga delle chiavi chiude il compito");
  assert.deepEqual(g.conti, { ultime_24_ore: 0, rossi_24_ore: 0, ultima_ora: 0 });
});

test("2 · la stessa firma alle 10:45: già svegliato per lo stesso problema", () => {
  const prima = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  const righe = [riga(prima, roma("2026-12-10 10:30"))];
  const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe, adesso: roma("2026-12-10 10:45") });
  assert.equal(g.scelti.length, 0);
  assert.equal(motivoDi(g, chiaveSegnale("ordini-fermi", F1)), MOTIVO.stessoProblema);
  assert.equal(MOTIVO.stessoProblema, "già svegliato per lo stesso problema");
  // la stessa chiave dopo 24 ore si risveglia (con il segnale ancora acceso il giorno dopo)
  const dopo = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe, adesso: roma("2026-12-11 10:31") });
  assert.equal(dopo.scelti.length, 1, "dopo 24 ore lo stesso problema ancora aperto sveglia di nuovo");
});

test("3 · una firma nuova alle 11:00: stesso segnale meno di 2 ore fa; alle 12:31 si sveglia", () => {
  const prima = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  const righe = [riga(prima, roma("2026-12-10 10:30"))];
  const alle11 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F2 }], righe, adesso: roma("2026-12-10 11:00") });
  assert.equal(alle11.scelti.length, 0);
  assert.equal(motivoDi(alle11, chiaveSegnale("ordini-fermi", F2)), "stesso segnale meno di 2 ore fa");
  // B3 del collaudo: il freno è di 2 ore, non di una. Un'ora e mezza dopo, e a 2 ore meno un minuto, è ancora fermo.
  for (const ora of ["12:00", "12:29"]) {
    const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F2 }], righe, adesso: roma(`2026-12-10 ${ora}`) });
    assert.equal(motivoDi(g, chiaveSegnale("ordini-fermi", F2)), "stesso segnale meno di 2 ore fa", `alle ${ora}`);
  }
  const alle1231 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F2 }], righe, adesso: roma("2026-12-10 12:31") });
  assert.deepEqual(alle1231.scelti.map((s) => s.chiave), [chiaveSegnale("ordini-fermi", F2)]);
  // un altro segnale dello stesso senior non è «lo stesso segnale»
  const altro = giro({ segnali: [{ id: "consegne-in-ritardo", colore: "giallo", firma: "consegne:2" }], righe, adesso: roma("2026-12-10 11:00") });
  assert.equal(altro.scelti.length, 1);
});

test("3b · svegliato da una notizia meno di 6 ore fa: passa solo il rosso (giunta del 10/12 17:56)", () => {
  // Il verbale come lo scrive cervello/notizia.mjs: l'ora è quella di Piacenza, non ISO. Contano solo gli «svegliati».
  const verbale = JSON.stringify({
    _cosa_e: "i giri della notizia",
    giri: [
      { quando: "2026-12-10 10:00", notizia: "n-1", svegliati: [{ senior: "operations", gruppo: "responsabile" }], mancati: [{ senior: "crm-lifecycle" }], da_chiedere_a_nicola: [{ senior: "customer-success" }] },
    ],
  });
  assert.deepEqual(leggiGiriNotizia(verbale), [{ senior: "operations", ms: Date.parse("2026-12-10T09:00:00Z") }]);
  const giallo = { id: "consegne-in-ritardo", colore: "giallo", firma: "c:n" };
  const alle1559 = giro({ segnali: [giallo], notizia: verbale, adesso: roma("2026-12-10 15:59") });
  assert.equal(motivoDi(alle1559, chiaveSegnale("consegne-in-ritardo", "c:n")), "già svegliato da una notizia meno di 6 ore fa");
  assert.equal(giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], notizia: verbale, adesso: roma("2026-12-10 15:59") }).scelti.length, 1, "il rosso passa");
  assert.equal(giro({ segnali: [giallo], notizia: verbale, adesso: roma("2026-12-10 16:01") }).scelti.length, 1, "dopo 6 ore il giallo passa");
  // chi era fra i mancati o da chiedere a Nicola non è stato svegliato: niente freno
  assert.equal(giro({ segnali: [{ id: "carrelli", colore: "giallo", firma: "k:n" }], notizia: verbale, adesso: roma("2026-12-10 11:00") }).scelti.length, 1);
  // il file che non c'è, non si legge o non ha i giri non frena nessuno
  for (const t of [null, "", "{rotto", "[]", JSON.stringify({ giri: "tanti" }), JSON.stringify({ altro: [] })]) {
    assert.deepEqual(leggiGiriNotizia(t), [], String(t));
    assert.equal(giro({ segnali: [giallo], notizia: t ?? undefined, adesso: roma("2026-12-10 11:00") }).scelti.length, 1);
  }
  // un giro con l'ora che non si legge frena: nel dubbio si sveglia di meno
  const storto = JSON.stringify({ giri: [{ quando: "ieri sera", svegliati: [{ senior: "operations" }] }] });
  assert.equal(motivoDi(giro({ segnali: [giallo], notizia: storto, adesso: roma("2026-12-10 11:00") }), chiaveSegnale("consegne-in-ritardo", "c:n")), "già svegliato da una notizia meno di 6 ore fa");
  // l'ora di Piacenza, anche col cambio d'ora
  assert.equal(new Date(istanteRoma("2026-12-10 14:01")).toISOString(), "2026-12-10T13:01:00.000Z");
  assert.equal(new Date(istanteRoma("2026-07-10 14:01")).toISOString(), "2026-07-10T12:01:00.000Z");
  assert.equal(new Date(istanteRoma("2026-10-25 01:30")).toISOString(), "2026-10-24T23:30:00.000Z");
  assert.equal(new Date(istanteRoma("2026-10-25 12:00")).toISOString(), "2026-10-25T11:00:00.000Z");
  assert.equal(new Date(istanteRoma("2026-03-29 12:00")).toISOString(), "2026-03-29T10:00:00.000Z");
  assert.ok(Number.isNaN(istanteRoma("2026-12-10T13:01:00Z")), "un ISO non è un'ora di Piacenza: non si indovina");
});

test("4 · alle 23:10 il giallo resta in silenzio, il rosso sveglia; il silenzio va dalle 22:00 alle 6:59 di Piacenza", () => {
  const giallo = giro({ segnali: [{ id: "ordini-fermi", colore: "🟡", firma: F1 }], adesso: roma("2026-12-10 23:10") });
  assert.equal(giallo.scelti.length, 0);
  assert.equal(motivoDi(giallo, chiaveSegnale("ordini-fermi", F1)), "silenzio di notte: passa solo il rosso");
  const rosso = giro({ segnali: [{ id: "ordini-fermi", colore: "🔴", firma: F1 }], adesso: roma("2026-12-10 23:10") });
  assert.equal(rosso.scelti.length, 1);
  for (const [ora, notte] of [["21:59", false], ["22:00", true], ["03:00", true], ["06:59", true], ["07:00", false]] as const) {
    assert.equal(diNotte(roma(`2026-12-10 ${ora}`)), notte, `alle ${ora}`);
    const g = giro({ segnali: [{ id: "consegne-in-ritardo", colore: "giallo", firma: `c:${ora}` }], adesso: roma(`2026-12-10 ${ora}`) });
    assert.equal(g.scelti.length, notte ? 0 : 1, `un giallo alle ${ora}`);
  }
});

test("4 bis · il cambio d'ora: la notte e il giorno sono sempre quelli di Piacenza", () => {
  // 29/3/2026: alle 2 si passa all'ora legale. 05:30 di Greenwich sono le 7:30 a Piacenza (non le 6:30).
  assert.equal(diNotte(new Date("2026-03-29T05:30:00Z")), false);
  assert.equal(diNotte(new Date("2026-03-29T04:59:00Z")), true, "6:59 a Piacenza");
  // 25/10/2026: alle 3 si torna all'ora solare. 05:30 di Greenwich sono le 6:30 a Piacenza (non le 7:30).
  assert.equal(diNotte(new Date("2026-10-25T05:30:00Z")), true);
  assert.equal(diNotte(new Date("2026-10-25T06:00:00Z")), false, "7:00 a Piacenza");
  // I tetti e la finestra sono 24 ore mobili (M2 del collaudo): anche il giorno da 25 ore e quello da 23 contano 24 ore.
  assert.equal(inizioFinestraSveglia(new Date("2026-10-25T22:30:00Z")), "2026-10-24T22:30:00.000Z");
  assert.equal(inizioFinestraSveglia(new Date("2026-03-29T21:30:00Z")), "2026-03-28T21:30:00.000Z");
  assert.equal(inizioFinestraSveglia(roma("2026-12-10 10:30")), "2026-12-09T09:30:00.000Z");
  const sera = new Date("2026-10-25T22:30:00Z");
  const righe = [
    rigaFinta(new Date("2026-10-24T22:31:00Z"), [{ senior: "operations", colore: "rosso", chiave: "s:ordini-fermi:00000001" }]),
    rigaFinta(new Date("2026-10-24T22:30:00Z"), [{ senior: "operations", colore: "rosso", chiave: "s:ordini-fermi:00000002" }]),
  ];
  assert.deepEqual(conti(sveglieNellaCoda(righe), sera), { ultime_24_ore: 1, rossi_24_ore: 1, ultima_ora: 0 });
});

test("5 · dopo 3 gialli in 24 ore il quarto si ferma; un rosso passa fino a 7 in tutto; l'ottavo no", () => {
  assert.equal(TETTO_GIORNO, 3);
  assert.equal(TETTO_GIORNO_MASSIMO, 7);
  const righe = [8, 10, 12].map((h) => rigaFinta(roma(`2026-12-10 ${String(h).padStart(2, "0")}:00`), [{ senior: "crm-lifecycle", colore: "giallo", chiave: `s:carrelli:0000000${h % 10}` }]));
  const quarto = giro({ segnali: [{ id: "consegne-in-ritardo", colore: "giallo", firma: "c:4" }], righe, adesso: roma("2026-12-10 13:30") });
  assert.equal(quarto.scelti.length, 0);
  assert.equal(motivoDi(quarto, chiaveSegnale("consegne-in-ritardo", "c:4")), "tetto delle 24 ore");
  // i rossi, uno ogni due ore e mezza: il 4°, 5°, 6° e 7° risveglio passano
  const ore = ["13:30", "16:00", "18:30", "21:00"];
  for (const [i, ora] of ore.entries()) {
    const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: `of:${i}` }], righe, adesso: roma(`2026-12-10 ${ora}`) });
    assert.equal(g.scelti.length, 1, `il rosso delle ${ora} (risveglio n. ${4 + i}) doveva passare: ${JSON.stringify(g.scartati)}`);
    righe.push(riga(g, roma(`2026-12-10 ${ora}`)));
  }
  assert.equal(conti(sveglieNellaCoda(righe), roma("2026-12-10 21:50")).ultime_24_ore, 7);
  assert.equal(conti(sveglieNellaCoda(righe), roma("2026-12-10 21:50")).rossi_24_ore, 4);
  // l'ottavo, da un'altra sentinella così che non lo fermi il controllo delle 2 ore
  const ottavo = giro({ segnali: [{ id: "payout-fermo", colore: "rosso", firma: "p:1" }], righe, adesso: roma("2026-12-10 21:50"), gruppo: [...PILOTA, "finanza"] });
  assert.equal(ottavo.scelti.length, 0);
  assert.equal(motivoDi(ottavo, chiaveSegnale("payout-fermo", "p:1")), "tetto massimo delle 24 ore");
  // dopo la mezzanotte i conti NON ripartono: alle 7:59 del giorno dopo le 7 sveglie sono ancora nelle ultime 24 ore
  const notte = giro({ segnali: [{ id: "payout-fermo", colore: "rosso", firma: "p:1" }], righe, adesso: roma("2026-12-11 07:59"), gruppo: [...PILOTA, "finanza"] });
  assert.equal(motivoDi(notte, chiaveSegnale("payout-fermo", "p:1")), "tetto massimo delle 24 ore");
  // alle 8:01 la prima (8:00 di ieri) è uscita dalle 24 ore: c'è un posto
  const domani = giro({ segnali: [{ id: "payout-fermo", colore: "rosso", firma: "p:1" }], righe, adesso: roma("2026-12-11 08:01"), gruppo: [...PILOTA, "finanza"] });
  assert.equal(domani.scelti.length, 1);
});

test("6 · il terzo risveglio nella stessa ora si ferma: tetto dell'ora (anche dentro la stessa sveglia)", () => {
  assert.equal(TETTO_ORA, 2);
  const righe = [
    rigaFinta(roma("2026-12-10 10:00"), [{ senior: "crm-lifecycle", colore: "rosso", chiave: "s:carrelli:00000001" }]),
    rigaFinta(roma("2026-12-10 10:20"), [{ senior: "customer-success", colore: "rosso", chiave: "s:recensione-bassa:00000001" }]),
  ];
  const terzo = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe, adesso: roma("2026-12-10 10:40") });
  assert.equal(motivoDi(terzo, chiaveSegnale("ordini-fermi", F1)), "tetto dell'ora");
  assert.equal(terzo.conti.ultima_ora, 2);
  // passata l'ora, passa
  const dopo = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe, adesso: roma("2026-12-10 11:01") });
  assert.equal(dopo.scelti.length, 1);
  // tre rossi insieme, nessuno prima: ne partono due
  const insieme = giro({
    segnali: [
      { id: "ordini-fermi", colore: "rosso", firma: F1 },
      { id: "carrelli", colore: "rosso", firma: "k:1" },
      { id: "recensione-bassa", colore: "rosso", firma: "r:1" },
    ],
    adesso: roma("2026-12-10 10:40"),
  });
  assert.deepEqual(insieme.scelti.map((s) => s.senior), ["operations", "crm-lifecycle"]);
  assert.equal(motivoDi(insieme, chiaveSegnale("recensione-bassa", "r:1")), "tetto dell'ora");
  // una riga di sveglia senza la riga dei senior conta come il massimo: nel dubbio si conta di più
  const muta = { ...rigaFinta(roma("2026-12-10 10:30"), [{ senior: "operations", colore: "giallo", chiave: "s:carrelli:00000009" }]) };
  muta.richiesta = String(muta.richiesta).replace(/\nSenior della sveglia: .*/, "");
  assert.equal(leggiSeniorSveglia(muta.richiesta), null);
  assert.equal(conti(sveglieNellaCoda([muta]), roma("2026-12-10 10:40")).ultima_ora, 3);
});

test("7 · payout-fermo: fuori dal gruppo di prova di serie; con senior «tutti» si sveglia finanza", () => {
  const serie = giro({ segnali: [{ id: "payout-fermo", colore: "🔴", firma: "p:3" }], adesso: roma("2026-12-10 10:30") });
  assert.equal(serie.scelti.length, 0);
  assert.equal(motivoDi(serie, chiaveSegnale("payout-fermo", "p:3")), "fuori dal gruppo di prova");
  const r = leggiRichiestaSveglia({ senior: "tutti", segnali: [{ id: "payout-fermo", colore: "🔴", firma: "p:3", titolo: "3 ordini pagati senza payout" }] }, ROSTER);
  assert.ok(r.ok);
  assert.equal(r.ok && r.chi, "tutti");
  assert.equal(r.ok && r.gruppo.length, ROSTER.size);
  const tutti = giro({ segnali: [{ id: "payout-fermo", colore: "🔴", firma: "p:3" }], adesso: roma("2026-12-10 10:30"), gruppo: r.ok ? r.gruppo : [] });
  assert.deepEqual(tutti.scelti.map((s) => s.senior), ["finanza"]);
  assert.deepEqual([...PILOTA], ["operations", "customer-success", "account-negozi", "onboarding-negozi", "crm-lifecycle"]);
});

test("8 · caccia: affidato e fatto mai; nuovo verde resta nella casella; nuovo giallo dei dati sveglia account-negozi col segno", () => {
  const c = caccia(
    lavoro({ id: "t-aaaaa1", senior: "account-negozi", fonte: "marketplace", stato: "affidato" }),
    lavoro({ id: "t-aaaaa2", senior: "account-negozi", fonte: "marketplace", stato: "fatto" }),
    lavoro({ id: "t-aaaaa3", senior: "operations", fonte: "marketplace", stato: "nuovo", colore: "verde" }),
    lavoro({ id: "t-aaaaa4", senior: "account-negozi", fonte: "marketplace", stato: "nuovo", colore: "giallo", titolo: "Fai il check-in con 2 negozi fermi da più di 14 giorni" }),
    lavoro({ id: "t-aaaaa5", senior: "operations", fonte: "senior", stato: "chiuso" }),
  );
  const g = giro({ caccia: c, adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(g.scelti.map((s) => [s.senior, s.chiave, s.origine]), [["account-negozi", "t:t-aaaaa4", "dati"]]);
  assert.deepEqual(g.scartati, [{ chiave: "t:t-aaaaa3", senior: "operations", motivo: "il verde non sveglia: resta nella casella" }], "affidato, fatto e chiuso non entrano nemmeno negli scartati");
  assert.match(String(g.richiesta), /\(lavoro trovato t-aaaaa4\)/);
});

test("8 bis · il segno in chiaro fa passare il lavoro della caccia ad «affidato» finché il compito è aperto", () => {
  const adesso = roma("2026-12-10 10:30");
  const marketplace: Marketplace = {
    negozi: [{ nome: "Bottega Uno", stato: "rosso", motivo: "fermo da 20 giorni", ultimo_ordine_giorni: 20, ordini_30g: 0, trend_pct: -100, recensione_media: 0 }],
    scorteZero: [],
  };
  const base = { roster: [...ROSTER], registro: "", sala: [], marketplace, aIso: (v: string) => v, adesso: adesso.getTime() };
  const prima = cacciaLavori({ ...base, compiti: [] });
  const g = giro({ caccia: prima, adesso });
  assert.equal(g.scelti.length, 1);
  const [scelto] = g.scelti;
  assert.equal(scelto.senior, "account-negozi");
  const compito = compitoPerCaccia({ id: "c-1", created_at: adesso.toISOString(), updated_at: adesso.toISOString(), stato: "in_corso", richiesta: g.richiesta, risultato: null });
  assert.ok(compito);
  const dopo = cacciaLavori({ ...base, compiti: [compito!] });
  assert.equal(dopo.lavori.find((l) => l.id === scelto.segno)?.stato, "affidato", "la casella vede il lavoro affidato alla sveglia");
  // e il giro dopo non lo risveglia: un lavoro affidato non è un candidato
  assert.equal(giro({ caccia: dopo, adesso: roma("2026-12-10 10:45") }).scelti.length, 0);
});

test("9 · preso con 2 giorni di ritardo: sveglia per promessa scaduta, la chiave porta la data promessa", () => {
  const promessa = { entro: "2026-12-08", chi: "onboarding-negozi", quando: "2026-12-01T09:00:00.000Z", motivo: null, spostata: 0, saltate: 0, ritardo: 2 };
  // un lavoro dei dati del marketplace (non l'ha trovato lui), preso con una promessa scaduta
  const g = giro({ caccia: caccia(lavoro({ id: "t-bbbbb1", senior: "onboarding-negozi", fonte: "marketplace", stato: "preso", promessa })), adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(g.scelti.map((s) => [s.senior, s.chiave, s.motivo]), [["onboarding-negozi", "p:t-bbbbb1:2026-12-08", "promessa scaduta"]]);
  assert.match(String(g.richiesta), /in ritardo di 2 giorni/);
  // in tempo non è un problema: resta fuori, anche dagli scartati
  const inTempo = giro({ caccia: caccia(lavoro({ id: "t-bbbbb2", senior: "onboarding-negozi", fonte: "marketplace", stato: "preso", promessa: { ...promessa, ritardo: 0 } })), adesso: roma("2026-12-10 10:30") });
  assert.deepEqual([inTempo.scelti.length, inTempo.scartati.length], [0, 0]);
  // Il dubbio 2 del secondo giro: la promessa scaduta sveglia chi l'ha promessa, chiunque abbia trovato il lavoro, anche
  // lui stesso (riga del registro col suo nome). La frena lo stop di 24 ore sulla stessa chiave.
  const suo = giro({ caccia: caccia(lavoro({ id: "t-bbbbb3", senior: "onboarding-negozi", fonte: "senior", stato: "preso", promessa })), adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(suo.scelti.map((s) => [s.senior, s.chiave, s.motivo]), [["onboarding-negozi", "p:t-bbbbb3:2026-12-08", "promessa scaduta"]]);
  const dopoUnOra = giro({ caccia: caccia(lavoro({ id: "t-bbbbb3", senior: "onboarding-negozi", fonte: "senior", stato: "preso", promessa })), righe: [riga(suo, roma("2026-12-10 10:30"))], adesso: roma("2026-12-10 11:45") });
  assert.equal(motivoDi(dopoUnOra, "p:t-bbbbb3:2026-12-08"), MOTIVO.stessoProblema);
  const delCollega = giro({ caccia: caccia(lavoro({ id: "t-bbbbb4", senior: "onboarding-negozi", fonte: "senior", stato: "preso", promessa: { ...promessa, chi: "account-negozi" } })), adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(delCollega.scelti.map((s) => [s.senior, s.chiave]), [["account-negozi", "p:t-bbbbb4:2026-12-08"]]);
});

test("10 · marketplace non letto e nessun segnale: nessuna sveglia dai dati, e l'avviso lo dice", () => {
  const g = giro({ caccia: cacciaVuota(null), adesso: roma("2026-12-10 10:30") });
  assert.equal(g.scelti.length, 0);
  assert.deepEqual(g.avvisi, ["dati del marketplace non letti"]);
  assert.equal(AVVISO.marketplaceNonLetto, "dati del marketplace non letti");
  // con un segnale l'avviso non serve: la sentinella ha letto i dati
  assert.deepEqual(giro({ caccia: cacciaVuota(null), segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") }).avvisi, []);
  // la caccia che non ha letto i compiti non sveglia: non sa quali lavori sono già affidati
  const cieca = giro({ caccia: { lavori: [lavoro({ id: "t-ccccc1", senior: "operations", colore: "rosso" })], fonti: { registro: true, sala: true, compiti: null, marketplace: true } }, adesso: roma("2026-12-10 10:30") });
  assert.equal(cieca.scelti.length, 0);
  assert.ok(cieca.avvisi.includes(AVVISO.compitiNonLetti));
  assert.ok(giro({ caccia: null, adesso: roma("2026-12-10 10:30") }).avvisi.includes(AVVISO.cacciaNonLetta));
});

test("11 · cinque senior candidati: si sceglie per priorità; con i tetti di serie ne partono 2, con l'ora più larga 3 e 2 rimandati", () => {
  const promessa = { entro: "2026-12-08", chi: "account-negozi", quando: "2026-12-01T09:00:00.000Z", motivo: null, spostata: 0, saltate: 0, ritardo: 2 };
  const o = {
    segnali: [
      { id: "carrelli", colore: "giallo", firma: "k:5" },
      { id: "ordini-fermi", colore: "rosso", firma: F1 },
    ],
    caccia: caccia(
      lavoro({ id: "t-ddddd1", senior: "onboarding-negozi", fonte: "passaggio", da: "vendite", colore: "giallo" }),
      lavoro({ id: "t-ddddd2", senior: "account-negozi", fonte: "marketplace", stato: "preso", promessa }),
      lavoro({ id: "t-ddddd3", senior: "customer-success", fonte: "marketplace", colore: "rosso" }),
    ),
    adesso: roma("2026-12-10 10:30"),
  };
  // L'ordine: rosso da segnale > rosso dalla caccia > giallo da segnale > promessa scaduta > passaggio > altro giallo.
  const serie = giro(o);
  assert.deepEqual(serie.scelti.map((s) => s.senior), ["operations", "customer-success"]);
  assert.deepEqual(
    serie.scartati.map((s) => [s.senior, s.motivo]),
    [
      ["crm-lifecycle", "tetto dell'ora"],
      ["account-negozi", "tetto dell'ora"],
      ["onboarding-negozi", "tetto dell'ora"],
    ],
  );
  const larghi = giro({ ...o, tetti: { ...TETTI, ora: 5, giorno: 5 } });
  assert.deepEqual(larghi.scelti.map((s) => s.senior), ["operations", "customer-success", "crm-lifecycle"]);
  assert.deepEqual(
    larghi.scartati.map((s) => [s.senior, s.motivo]),
    [
      ["account-negozi", "rimandato al prossimo giro"],
      ["onboarding-negozi", "rimandato al prossimo giro"],
    ],
  );
  assert.deepEqual(
    [
      { origine: "segnale", colore: "rosso" },
      { origine: "dati", colore: "rosso" },
      { origine: "segnale", colore: "giallo" },
      { origine: "promessa", colore: "giallo" },
      { origine: "passaggio", colore: "giallo" },
      { origine: "lavoro-trovato", colore: "giallo" },
    ].map((c) => priorita(c as Pick<Candidato, "origine" | "colore">)),
    [0, 1, 2, 3, 4, 5],
  );
  // a parità di priorità passa il più vecchio
  const vecchi = giro({
    caccia: caccia(
      lavoro({ id: "t-eeeee1", senior: "customer-success", fonte: "marketplace", quando: "2026-12-09T10:00:00.000Z" }),
      lavoro({ id: "t-eeeee2", senior: "account-negozi", fonte: "marketplace", quando: "2026-12-05T10:00:00.000Z" }),
      lavoro({ id: "t-eeeee3", senior: "operations", fonte: "marketplace", quando: "2026-12-07T10:00:00.000Z" }),
    ),
    adesso: roma("2026-12-10 10:30"),
  });
  assert.deepEqual(vecchi.scelti.map((s) => s.senior), ["account-negozi", "operations"]);
  // due lavori per senior al massimo, e il secondo non è un risveglio in più
  const tre = giro({
    segnali: [
      { id: "ordini-fermi", colore: "rosso", firma: F1 },
      { id: "consegne-in-ritardo", colore: "giallo", firma: "c:9" },
    ],
    caccia: caccia(lavoro({ id: "t-fffff1", senior: "operations", fonte: "marketplace" })),
    adesso: roma("2026-12-10 10:30"),
  });
  // a parità di colore il segnale di adesso passa prima del lavoro della caccia, anche se il lavoro è più vecchio (G1)
  assert.deepEqual(tre.scelti.map((s) => s.chiave), [chiaveSegnale("ordini-fermi", F1), chiaveSegnale("consegne-in-ritardo", "c:9")]);
  assert.equal(motivoDi(tre, "t:t-fffff1"), "rimandato al prossimo giro");
  assert.equal(leggiSeniorSveglia(tre.richiesta)?.length, 1, "un senior con due lavori è un risveglio solo");
});

test("12 · un id sconosciuto è un segnale senza senior; 21 segnali o un colore strano si rifiutano", () => {
  const g = giro({ segnali: [{ id: "segnale-inventato", colore: "rosso", firma: "x" }], adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(g.scartati, [{ chiave: chiaveSegnale("segnale-inventato", "x"), motivo: "segnale senza senior" }]);
  const s = (o: Record<string, unknown>) => ({ id: "ordini-fermi", colore: "rosso", firma: "f", titolo: "t", ...o });
  const no = (corpo: unknown) => assert.equal(leggiRichiestaSveglia(corpo, ROSTER).ok, false, JSON.stringify(corpo).slice(0, 120));
  no({ segnali: Array.from({ length: 21 }, (_, i) => s({ firma: `f${i}` })) });
  assert.equal(leggiRichiestaSveglia({ segnali: Array.from({ length: 20 }, (_, i) => s({ firma: `f${i}` })) }, ROSTER).ok, true, "venti si accettano");
  for (const colore of ["blu", "", "🟠", null, 1]) no({ segnali: [s({ colore })] });
  for (const id of ["A", "x", "Ordini-Fermi", "ordini fermi", "a".repeat(41), 7]) no({ segnali: [s({ id })] });
  for (const firma of ["", "   ", "f".repeat(501), null]) no({ segnali: [s({ firma })] });
  for (const titolo of ["", null]) no({ segnali: [s({ titolo })] });
  no({ segnali: [s({ cosa_fare: 3 })] });
  no({ segnali: "ordini-fermi" });
  no({ segnali: [null] });
  no({ senior: ["operations", "fornaio-di-fiducia"] });
  no({ senior: { operations: true } });
  no([]);
  no("sveglia");
  // il titolo lungo si taglia, non si rifiuta; i colori a parole e a pallini valgono uguali
  const lungo = leggiRichiestaSveglia({ segnali: [s({ titolo: "parola ".repeat(200), colore: "Giallo" })] }, ROSTER);
  assert.ok(lungo.ok && Array.from(lungo.segnali[0].titolo).length <= 600 && lungo.segnali[0].colore === "giallo");
  for (const [c, atteso] of [["🔴", "rosso"], ["🟡", "giallo"], ["🟢", "verde"], ["verde", "verde"]] as const) {
    const r = leggiRichiestaSveglia({ segnali: [s({ colore: c })] }, ROSTER);
    assert.equal(r.ok && r.segnali[0].colore, atteso);
  }
  // corpo vuoto o storto nel campo prova: resta una prova. Solo il booleano false scrive.
  for (const corpo of [null, undefined, {}, { prova: true }, { prova: "false" }, { prova: 0 }, { prova: null }]) {
    const r = leggiRichiestaSveglia(corpo, ROSTER);
    assert.equal(r.ok && r.prova, true, JSON.stringify(corpo));
    assert.deepEqual(r.ok && r.gruppo, [...PILOTA]);
  }
  assert.equal((leggiRichiestaSveglia({ prova: false }, ROSTER) as { prova: boolean }).prova, false);
  assert.deepEqual((leggiRichiestaSveglia({ senior: "operations, Finanza" }, ROSTER) as { gruppo: string[] }).gruppo, ["operations", "finanza"]);
});

test("13 · una sveglia rifiutata da n8n («La sveglia non è partita…») non conta nei tetti, e ferma lo stesso problema per un'ora", () => {
  assert.equal(MINUTI_DOPO_NON_PARTITA, 60);
  const prima = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  const rifiutata = riga(prima, roma("2026-12-10 10:30"), "errore", `${INIZIO_NON_PARTITA}: n8n ha risposto 404.`);
  // D2 del collaudo: un quarto d'ora dopo la stessa chiave è ferma (prima si riscriveva una riga a ogni giro)...
  const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe: [rifiutata], adesso: roma("2026-12-10 10:45") });
  assert.equal(g.scelti.length, 0);
  assert.equal(motivoDi(g, chiaveSegnale("ordini-fermi", F1)), MOTIVO.nonPartitaDaPoco);
  assert.deepEqual(g.conti, { ultime_24_ore: 0, rossi_24_ore: 0, ultima_ora: 0 }, "la riga rifiutata non conta nei tetti");
  // ...anche con una firma nuova dello stesso segnale, e fino a 59 minuti
  const nuovaFirma = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F2 }], righe: [rifiutata], adesso: roma("2026-12-10 11:29") });
  assert.equal(motivoDi(nuovaFirma, chiaveSegnale("ordini-fermi", F2)), MOTIVO.nonPartitaDaPoco);
  // un altro problema non è fermato
  assert.equal(giro({ segnali: [{ id: "carrelli", colore: "rosso", firma: "k:1" }], righe: [rifiutata], adesso: roma("2026-12-10 10:45") }).scelti.length, 1);
  // passata l'ora si riprova, e i tetti sono ancora vuoti
  const dopo = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe: [rifiutata], adesso: roma("2026-12-10 11:31") });
  assert.equal(dopo.scelti.length, 1);
  assert.equal(dopo.conti.ultime_24_ore, 0);
  // il motivo di n8n si rilegge senza le parole fisse, dalla più recente
  const rifiutata2 = riga(prima, roma("2026-12-10 10:40"), "errore", `${INIZIO_NON_PARTITA}: n8n ha risposto 502.`);
  assert.deepEqual(sveglieNonPartite([rifiutata, rifiutata2]).map((x) => x.motivo), ["n8n ha risposto 502", "n8n ha risposto 404"]);
  // una rifiutata con la data che non si legge ferma (vale «adesso»)
  const senzaData = { ...rifiutata, id: "senza-data", created_at: "non è una data" };
  assert.equal(motivoDi(giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe: [senzaData], adesso: roma("2026-12-11 18:00") }), chiaveSegnale("ordini-fermi", F1)), MOTIVO.nonPartitaDaPoco);
  // una sveglia chiusa dal giro degli orfani invece può essere arrivata all'AD: conta e blocca
  const orfana = riga(prima, roma("2026-12-10 10:30"), "errore", "Chiuso dal giro degli orfani. Il compito è rimasto aperto…");
  const g2 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe: [orfana], adesso: roma("2026-12-10 10:45") });
  assert.equal(motivoDi(g2, chiaveSegnale("ordini-fermi", F1)), MOTIVO.stessoProblema);
  assert.equal(g2.conti.ultime_24_ore, 1);
  // e anche una annullata conta: nel dubbio si conta
  const annullata = riga(prima, roma("2026-12-10 10:30"), "annullato");
  assert.equal(giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe: [annullata], adesso: roma("2026-12-10 10:45") }).scelti.length, 0);
});

test("14 · la sveglia si riconosce dalla prima riga, non da una frase nel corpo; leggiChiavi rilegge le chiavi", () => {
  const g = giro({
    segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }],
    caccia: caccia(lavoro({ id: "t-12ab34", senior: "operations", fonte: "marketplace" })),
    adesso: roma("2026-12-10 10:30"),
  });
  assert.ok(eSveglia(g.richiesta));
  // La testa dice «Sveglia dei senior», non «Compito di Nicola» (M5 del collaudo), e contiene le parole del filtro della coda.
  assert.ok(String(g.richiesta).startsWith("[ufficio] Sveglia dei senior per «AD» · partita da sola il 10/12/2026 alle 10:30."));
  assert.ok(TESTA_SVEGLIA.includes(SEGNO_SVEGLIA));
  assert.ok(!String(g.richiesta).split("\n", 1)[0].includes("Compito di Nicola"));
  // il Pannello la legge ancora come un compito per l'AD
  assert.equal(compitoPerCaccia({ id: "s-1", created_at: "2026-12-10T09:30:00Z", updated_at: "2026-12-10T09:30:00Z", stato: "in_corso", richiesta: g.richiesta })?.chi, "AD");
  assert.deepEqual(leggiChiavi(g.richiesta), [chiaveSegnale("ordini-fermi", F1), "t:t-12ab34"]);
  assert.deepEqual(leggiSeniorSveglia(g.richiesta), [{ senior: "operations", colore: "rosso" }]);
  // Un compito di Nicola che nel corpo copia la testa e le chiavi di una sveglia non è una sveglia: non conta e non blocca.
  const finto = preparaCompito(
    { senior: "AD", testo: `${TESTA_SVEGLIA} il 10/12/2026 alle 10:00.\n${RIGA_CHIAVI} ${chiaveSegnale("ordini-fermi", F1)}` },
    squadra,
    roma("2026-12-10 10:00"),
  );
  assert.ok(finto.ok);
  const richiestaFinta = finto.ok ? finto.richiesta : "";
  assert.equal(eSveglia(richiestaFinta), false);
  assert.equal(eSveglia(`x\n${g.richiesta}`), false);
  assert.equal(eSveglia(null), false);
  const righe: RigaCoda[] = [{ id: "nicola", created_at: roma("2026-12-10 10:00").toISOString(), stato: "fatto", richiesta: richiestaFinta }];
  assert.equal(sveglieNellaCoda(righe).length, 0);
  assert.equal(giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe, adesso: roma("2026-12-10 10:30") }).scelti.length, 1);
  // le chiavi storte si saltano
  assert.deepEqual(leggiChiavi(`${RIGA_CHIAVI} s:ordini-fermi:zz, t:t-12ab34, ; DROP, p:t-12ab34:2026-12-08`), ["t:t-12ab34", "p:t-12ab34:2026-12-08"]);
  assert.deepEqual(leggiChiavi("niente chiavi qui"), []);
});

// ─────────────────────────────────────────────────────────────────────────────
// IL COMPITO, IL REGISTRO, LA CACCIA
// ─────────────────────────────────────────────────────────────────────────────

test("il compito per l'AD: un blocco per senior con la sua sveglia, e le istruzioni del contratto", () => {
  const g = giro({
    segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1, titolo: "2 ordini fermi da più di 3 ore", cosa_fare: "Chiama il negozio." }],
    caccia: caccia(lavoro({ id: "t-99aa00", senior: "customer-success", fonte: "marketplace", colore: "giallo", titolo: "Recupera i clienti scontenti" })),
    adesso: roma("2026-12-10 10:30"),
  });
  const r = String(g.richiesta);
  assert.match(r, /\n\nIl compito:\nLa sveglia dei senior ha svegliato operations, customer-success/);
  assert.match(r, /1\. @operations\n- È scattato: 2 ordini fermi da più di 3 ore/);
  assert.match(r, /Perché: Chiama il negozio\. Firma del segnale: ordini-fermi:ordine-101\./);
  assert.match(r, /La sua sveglia: chiama il negozio/);
  assert.match(r, /2\. @customer-success\n- È scattato: Recupera i clienti scontenti\n {2}\(lavoro trovato t-99aa00\)/);
  for (const parola of ["strumento Task", "in parallelo", "ricontrolla che il motivo sia ancora vero", "DA FIRMARE:", "negozi veri", "PRESO: @nome", "CHIUSO: @nome", "TROVATO:", "non sveglia nessuno", "25 minuti"]) {
    assert.ok(r.includes(parola), `il compito deve dire «${parola}»`);
  }
  assert.match(r, /\nSenior della sveglia: operations=rosso, customer-success=giallo\nChiavi della sveglia: s:ordini-fermi:[0-9a-f]{8}, t:t-99aa00$/);
});

test("il registro: 201 senior, tre sveglie attive per tutti, i segnali del 21 sui senior del contratto", () => {
  assert.equal(REGISTRO.length, ROSTER.size);
  assert.equal(REGISTRO.length, 201);
  assert.deepEqual(new Set(REGISTRO.map((v) => v.senior)), ROSTER);
  for (const v of REGISTRO) {
    for (const fonte of ["passaggio", "lavoro-trovato", "promessa-scaduta"]) {
      assert.ok(v.sveglie.some((s) => s.fonte === fonte && s.stato === "attiva"), `${v.senior} deve avere la sveglia «${fonte}»`);
    }
    for (const s of v.sveglie) assert.ok(s.stato === "attiva" || s.fonte === "scritta", `${v.senior}/${s.id}: solo le scritte non svegliano`);
  }
  const ascolta = Object.fromEntries(REGISTRO.flatMap((v) => v.sveglie.filter((s) => s.fonte === "sentinella" && s.stato === "attiva").map((s) => [s.id, v.senior])));
  assert.deepEqual(ascolta, {
    "ordini-fermi": "operations",
    "consegne-in-ritardo": "operations",
    carrelli: "crm-lifecycle",
    "recensione-bassa": "customer-success",
    "negozio-fermo": "account-negozi",
    "payout-fermo": "finanza",
    "calo-ordini": "analista",
    "marketplace-fermo": "marketing",
  });
  // una sveglia scritta non sveglia: un segnale con il suo id resta senza senior
  const scritta = REGISTRO.flatMap((v) => v.sveglie.filter((s) => s.stato === "scritta"))[0];
  assert.ok(scritta);
  const g = giro({ segnali: [{ id: scritta.id.slice(0, 40), colore: "rosso", firma: "s" }], adesso: roma("2026-12-10 10:30"), gruppo: [...ROSTER] });
  assert.equal(g.scelti.length, 0);
});

test("ogni senior che la caccia trova nei dati del marketplace ha nel registro una sveglia «dati»", () => {
  // Dati finti che accendono tutte le famiglie della caccia: fermi, mai un ordine, calo, voti bassi, scorte a zero.
  const m: Marketplace = {
    negozi: [
      { nome: "Bottega Uno", stato: "rosso", motivo: "fermo da 20 giorni", ultimo_ordine_giorni: 20, ordini_30g: 0, trend_pct: -100, recensione_media: 0 },
      { nome: "Bottega Due", stato: "giallo", motivo: "mai un ordine", ultimo_ordine_giorni: null, ordini_30g: 0, trend_pct: 0, recensione_media: 0 },
      { nome: "Bottega Tre", stato: "giallo", motivo: "ordini -50%", ultimo_ordine_giorni: 2, ordini_30g: 4, trend_pct: -50, recensione_media: 4.6 },
      { nome: "Bottega Quattro", stato: "verde", motivo: "ok", ultimo_ordine_giorni: 1, ordini_30g: 12, trend_pct: 5, recensione_media: 2.8 },
    ],
    scorteZero: [{ nome: "Farina" }],
    scorteTotale: 1,
  };
  const trovati = trovatiNeiDati(m);
  assert.equal(trovati.length, 5, "ogni famiglia della caccia deve accendersi: se ne nasce una nuova, aggiungila qui e al registro");
  const senior = [...new Set(trovati.map((t) => t.senior))].sort();
  assert.deepEqual(senior, ["account-negozi", "customer-success", "onboarding-negozi", "operations"]);
  for (const s of senior) {
    const voce = REGISTRO.find((v) => v.senior === s);
    assert.ok(voce?.sveglie.some((x) => x.fonte === "dati" && x.stato === "attiva"), `${s} esce dalla caccia ma nel registro non ha una sveglia «dati»`);
  }
  // e il generatore la pensa allo stesso modo (stesso gruppo di prova, stessi senior dei dati)
  return import(pathToFileURL(join(QUI, "../../../cervello/sveglie-senior.mjs")).href).then((gen: { PILOTA: string[]; DAI_DATI: { senior: string }[] }) => {
    assert.deepEqual(gen.PILOTA, [...PILOTA]);
    assert.deepEqual(gen.DAI_DATI.map((d) => d.senior).sort(), senior);
  });
});

test("la pagina: le ultime sveglie dalla più recente, con chi e se è partita", () => {
  const a = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  const b = giro({ segnali: [{ id: "carrelli", colore: "giallo", firma: "k:1" }], adesso: roma("2026-12-10 11:30") });
  const righe = [riga(a, roma("2026-12-10 10:30"), "fatto"), riga(b, roma("2026-12-10 11:30"), "errore", `${INIZIO_NON_PARTITA}: no.`)];
  const u = ultimeSveglie(righe);
  assert.deepEqual(
    u.map((x) => [x.senior, x.ora, x.partita]),
    [
      [["crm-lifecycle"], "10/12/2026 alle 11:30", false],
      [["operations"], "10/12/2026 alle 10:30", true],
    ],
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// LE RIPARAZIONI DEL COLLAUDO DEL 10/12/2026 (consegne/audit/2026-12-10-collaudo-sveglia/)
// ─────────────────────────────────────────────────────────────────────────────

test("G1 · due giri con la risposta in mezzo: il TROVATO di una sveglia non sveglia nessuno, il segnale vero dopo passa", () => {
  const base = { roster: [...ROSTER], registro: "", sala: [], marketplace: null, aIso: (v: string) => v };
  // Giro 1: un segnale vero sveglia operations.
  const alle1030 = roma("2026-12-10 10:30");
  const g1 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: alle1030 });
  assert.deepEqual(g1.scelti.map((s) => s.senior), ["operations"]);
  const righe = [riga(g1, alle1030)];
  // In mezzo: l'AD risponde e, come chiede la Carta, chiude con un TROVATO col nome del senior.
  const risposta = [
    "## Fatto",
    "Ho ricontrollato i 2 ordini fermi: il negozio li ha già spediti.",
    "TROVATO: @operations · giallo · Ricontrolla le consegne del sabato — 3 ordini su 12 consegnati dopo le 20 (registro ordini di novembre)",
  ].join("\n");
  const compito = compitoPerCaccia({ id: righe[0].id, created_at: righe[0].created_at, updated_at: roma("2026-12-10 10:50").toISOString(), stato: "fatto", richiesta: righe[0].richiesta, risultato: risposta });
  assert.ok(compito, "la sveglia si legge come un compito dell'ufficio");
  const dopo = cacciaLavori({ ...base, compiti: [compito!], adesso: roma("2026-12-10 11:00").getTime() });
  const trovato = dopo.lavori.find((l) => l.fonte === "compito");
  assert.ok(trovato, "la caccia vede il TROVATO: resta nella casella per il giro e per Nicola");
  assert.deepEqual([trovato!.senior, trovato!.stato, trovato!.colore], ["operations", "nuovo", "giallo"]);
  assert.ok(trovato!.origine?.primaRiga.startsWith(TESTA_SVEGLIA), "il lavoro ricorda il compito da cui nasce");
  // Giro 2, un quarto d'ora dopo: nessuna sveglia da quel TROVATO.
  const g2 = giro({ caccia: dopo, righe, adesso: roma("2026-12-10 11:05") });
  assert.equal(g2.scelti.length, 0);
  assert.equal(motivoDi(g2, `t:${trovato!.id}`), MOTIVO.trovatoDaSveglia);
  // Nemmeno ore dopo, a tetti vuoti: non sveglia MAI.
  assert.equal(motivoDi(giro({ caccia: dopo, adesso: roma("2026-12-11 15:00") }), `t:${trovato!.id}`), MOTIVO.trovatoDaSveglia);
  // Un segnale vero che arriva dopo passa.
  const g3 = giro({ caccia: dopo, segnali: [{ id: "carrelli", colore: "giallo", firma: "k:7" }], righe, adesso: roma("2026-12-10 11:20") });
  assert.deepEqual(g3.scelti.map((s) => [s.senior, s.chiave]), [["crm-lifecycle", chiaveSegnale("carrelli", "k:7")]]);
  // Lo stesso TROVATO nella risposta di un compito che Nicola ha dato all'AD: dal terzo collaudo (m-B, m1) chi l'ha
  // trovato non si sa, perché l'AD ricopia il TROVATO del senior col suo nome. Nel dubbio non sveglia.
  const diNicola = preparaCompito({ senior: "AD", testo: "Guarda le consegne di dicembre." }, squadra, roma("2026-12-10 09:00"));
  assert.ok(diNicola.ok);
  const suo = compitoPerCaccia({ id: "nicola-1", created_at: roma("2026-12-10 09:00").toISOString(), updated_at: roma("2026-12-10 10:50").toISOString(), stato: "fatto", richiesta: diNicola.ok ? diNicola.richiesta : "", risultato: risposta });
  const daNicola = cacciaLavori({ ...base, compiti: [suo!], adesso: roma("2026-12-10 11:00").getTime() });
  const g4 = giro({ caccia: daNicola, adesso: roma("2026-12-10 11:05") });
  const suoTrovato = daNicola.lavori.find((l) => l.fonte === "compito");
  assert.equal(g4.scelti.length, 0);
  assert.equal(motivoDi(g4, `t:${suoTrovato!.id}`), MOTIVO.trovatoreIgnoto);
});

test("G1 · un lavoro nato da un compito di cui non si legge l'origine: nel dubbio non sveglia (nemmeno se è una promessa scaduta)", () => {
  const senza = giro({ caccia: caccia(lavoro({ id: "t-0a0a01", senior: "operations", fonte: "compito", colore: "rosso" })), adesso: roma("2026-12-10 10:30") });
  assert.equal(senza.scelti.length, 0);
  assert.equal(motivoDi(senza, "t:t-0a0a01"), MOTIVO.origineIgnota);
  const vuota = giro({ caccia: caccia(lavoro({ id: "t-0a0a02", senior: "operations", fonte: "compito", origine: { compito: "x", primaRiga: "" } })), adesso: roma("2026-12-10 10:30") });
  assert.equal(motivoDi(vuota, "t:t-0a0a02"), MOTIVO.origineIgnota);
  const promessa = { entro: "2026-12-08", chi: "operations", quando: "2026-12-01T09:00:00.000Z", motivo: null, spostata: 0, saltate: 0, ritardo: 2 };
  const daSveglia = { compito: "s-1", primaRiga: `${TESTA_SVEGLIA} il 10/12/2026 alle 08:00.` };
  const preso = giro({ caccia: caccia(lavoro({ id: "t-0a0a03", senior: "operations", fonte: "compito", stato: "preso", promessa, origine: daSveglia })), adesso: roma("2026-12-10 10:30") });
  assert.equal(motivoDi(preso, "p:t-0a0a03:2026-12-08"), MOTIVO.trovatoDaSveglia);
});

test("M2 e B7 · la sveglia delle 23:50 di ieri vale ancora alle 00:10: stessa chiave ferma, tetti delle 24 ore pieni", () => {
  const ieri = roma("2026-12-09 23:50");
  const adesso = roma("2026-12-10 00:10");
  // la rotta legge la coda dalle 00:10 di ieri: la riga delle 23:50 c'è
  assert.ok(inizioFinestraSveglia(adesso) <= ieri.toISOString());
  assert.equal(inizioFinestraSveglia(adesso), "2026-12-08T23:10:00.000Z");
  const g1 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: ieri });
  const righe = [riga(g1, ieri)];
  const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe, adesso });
  assert.equal(motivoDi(g, chiaveSegnale("ordini-fermi", F1)), MOTIVO.stessoProblema);
  assert.deepEqual(g.conti, { ultime_24_ore: 1, rossi_24_ore: 1, ultima_ora: 1 });
  // sette rossi fra le 19:30 e le 23:05 di ieri (nessuno nell'ultima ora): alle 00:10 l'ottavo rosso non passa
  // (prima, col giorno di calendario, i conti ripartivano a mezzanotte e passava)
  const sette = ["19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "23:05"].map((h, i) =>
    rigaFinta(roma(`2026-12-09 ${h}`), [{ senior: "operations", colore: "rosso", chiave: `s:ordini-fermi:0000000${i}` }]),
  );
  const ottavo = giro({ segnali: [{ id: "carrelli", colore: "rosso", firma: "k:8" }], righe: sette, adesso });
  assert.equal(ottavo.conti.ultime_24_ore, 7);
  assert.equal(motivoDi(ottavo, chiaveSegnale("carrelli", "k:8")), MOTIVO.tettoMassimo);
  assert.equal(MOTIVO.tettoMassimo, "tetto massimo delle 24 ore");
});

test("B1 e B2 · una riga «fatto» che comincia come un rifiuto conta; una riga con la data che non si legge conta", () => {
  const prima = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  // B1: solo lo stato «errore» insieme alle parole del rifiuto toglie la riga dai conti. Un «fatto» è arrivato all'AD.
  const fatta = riga(prima, roma("2026-12-10 10:30"), "fatto", `${INIZIO_NON_PARTITA}: ma poi l'AD l'ha fatta lo stesso.`);
  assert.equal(nonPartita(fatta), false);
  assert.equal(nonPartita({ stato: "errore", risultato: `${INIZIO_NON_PARTITA}: no.` }), true);
  const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe: [fatta], adesso: roma("2026-12-10 10:45") });
  assert.equal(motivoDi(g, chiaveSegnale("ordini-fermi", F1)), MOTIVO.stessoProblema);
  assert.deepEqual(g.conti, { ultime_24_ore: 1, rossi_24_ore: 1, ultima_ora: 1 });
  assert.equal(sveglieNonPartite([fatta]).length, 0);
  // B2: una data che non si legge vale «adesso»: conta nell'ora, nelle 24 ore, e ferma la chiave anche giorni dopo.
  const senzaData = { ...riga(prima, roma("2026-12-10 10:30")), created_at: "ieri, più o meno" };
  const g2 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe: [senzaData], adesso: roma("2026-12-14 10:45") });
  assert.equal(motivoDi(g2, chiaveSegnale("ordini-fermi", F1)), MOTIVO.stessoProblema);
  assert.deepEqual(g2.conti, { ultime_24_ore: 1, rossi_24_ore: 1, ultima_ora: 1 });
});

test("B4 e B5 · un lavoro senza la sveglia di quel tipo non sveglia; un segnale verde non sveglia", () => {
  // crm-lifecycle è nel gruppo di prova, ma non ha la sveglia «dati»: un lavoro dei dati del marketplace per lui resta nella casella.
  assert.ok(!REGISTRO.find((v) => v.senior === "crm-lifecycle")?.sveglie.some((s) => s.fonte === "dati" && s.stato === "attiva"));
  const g = giro({ caccia: caccia(lavoro({ id: "t-0b0b01", senior: "crm-lifecycle", fonte: "marketplace", colore: "rosso" })), adesso: roma("2026-12-10 10:30") });
  assert.equal(g.scelti.length, 0);
  assert.equal(motivoDi(g, "t:t-0b0b01"), MOTIVO.senzaSveglia);
  // e un lavoro per un nome che il registro non ha (l'AD) neppure
  assert.equal(motivoDi(giro({ caccia: caccia(lavoro({ id: "t-0b0b02", senior: "AD", fonte: "marketplace", colore: "rosso" })), adesso: roma("2026-12-10 10:30") }), "t:t-0b0b02"), MOTIVO.senzaSveglia);
  // B5: il verde di un segnale resta nell'avviso della sentinella, anche con tutti i senior nel gruppo
  const verde = giro({ segnali: [{ id: "calo-ordini", colore: "🟢", firma: "calo:-30" }, { id: "ordini-fermi", colore: "verde", firma: F1 }], adesso: roma("2026-12-10 10:30"), gruppo: [...ROSTER] });
  assert.equal(verde.scelti.length, 0);
  assert.equal(motivoDi(verde, chiaveSegnale("calo-ordini", "calo:-30")), MOTIVO.verdeSegnale);
  assert.equal(motivoDi(verde, chiaveSegnale("ordini-fermi", F1)), MOTIVO.verdeSegnale);
});

// ─────────────────────────────────────────────────────────────────────────────
// IL SECONDO GIRO DI RIPARAZIONE (RICOLLAUDO DEL 10/12/2026)
// ─────────────────────────────────────────────────────────────────────────────

/** «AAAA-MM-GG HH:MM» all'ora di Piacenza → ISO: come il Pannello legge le date del registro. */
const daRoma = (v: string) => new Date(istanteRoma(v)).toISOString();

test("G1-bis · chi ha trovato il lavoro: TROVATO di un compito normale = il senior del compito; registro = sconosciuto; passaggio = chi l'ha scritto; dati = la caccia", () => {
  const per = (chi: string) => ({ compito: "c", primaRiga: `[ufficio] Compito di Nicola per «${chi}» (stanza Operazioni) · dato dall'ufficio` });
  assert.deepEqual(trovatoreDi({ fonte: "compito", senior: "crm-lifecycle", da: null, origine: per("operations") }), { chi: "operations", daSveglia: false, origineIgnota: false });
  assert.equal(trovatoreDi({ fonte: "compito", senior: "operations", da: null, origine: { compito: "c", primaRiga: "[ufficio] Compito di Nicola per «AD» · dato" } }).chi, null, "un compito all'AD: non si sa chi l'ha trovato (terzo collaudo, m-B)");
  assert.equal(trovatoreDi({ fonte: "compito", senior: "operations", da: null, origine: { compito: "t", primaRiga: "[ufficio] Compito di Nicola per «AD» · turno dei senior partito da solo da n8n il 7/12/2026 alle 07:43." } }).chi, null, "il turno del lunedì è un compito all'AD");
  assert.equal(trovatoreDi({ fonte: "compito", senior: "operations", da: null, origine: { compito: "c", primaRiga: "[ufficio] Compito di Nicola per la squadra «Operazioni» · dato" } }).chi, null, "una stanza intera: l'ha trovato uno dei membri, non si sa chi");
  assert.equal(trovatoreDi({ fonte: "compito", senior: "operations", da: null, origine: { compito: "s", primaRiga: `${TESTA_SVEGLIA} il 10/12/2026 alle 08:00.` } }).daSveglia, true);
  assert.equal(trovatoreDi({ fonte: "compito", senior: "operations", da: null }).origineIgnota, true);
  assert.equal(trovatoreDi({ fonte: "senior", senior: "operations", da: null }).chi, null, "la riga del registro non dice chi l'ha scritta");
  assert.equal(trovatoreDi({ fonte: "passaggio", senior: "customer-success", da: "operations" }).chi, "operations");
  assert.equal(trovatoreDi({ fonte: "passaggio", senior: "customer-success", da: null }).chi, null);
  assert.equal(trovatoreDi({ fonte: "marketplace", senior: "operations", da: TROVATORE_DATI }).chi, TROVATORE_DATI);
  // la regola: sveglia solo se una fonte nomina un trovatore conosciuto e diverso, e nessuna viene da una sveglia
  assert.equal(perChiTrovato({ fonte: "senior", senior: "operations", da: null }, "operations"), MOTIVO.trovatoreIgnoto);
  assert.equal(perChiTrovato({ fonte: "compito", senior: "operations", da: null, origine: per("operations") }, "operations"), MOTIVO.trovatoDaLui);
  assert.equal(perChiTrovato({ fonte: "compito", senior: "crm-lifecycle", da: null, origine: per("operations") }, "crm-lifecycle"), null);
  const dueFonti = { fonte: "senior" as const, senior: "crm-lifecycle", da: null, provenienze: [{ fonte: "senior" as const, senior: "crm-lifecycle", da: null }, { fonte: "compito" as const, senior: "crm-lifecycle", da: null, origine: per("operations") }] };
  assert.equal(perChiTrovato(dueFonti, "crm-lifecycle"), null, "basta una fonte con un trovatore conosciuto e diverso");
  const conSveglia = { ...dueFonti, provenienze: [...dueFonti.provenienze, { fonte: "compito" as const, senior: "crm-lifecycle", da: null, origine: { compito: "s", primaRiga: `${TESTA_SVEGLIA} il 10/12/2026 alle 08:00.` } }] };
  assert.equal(perChiTrovato(conSveglia, "crm-lifecycle"), MOTIVO.trovatoDaSveglia, "una fonte nata in una sveglia ferma tutto");
  assert.equal(giro({ caccia: caccia(lavoro({ id: "t-1b1b02", senior: "operations", fonte: "marketplace" })), adesso: roma("2026-12-10 10:30") }).scelti.length, 1);
});

test("G1-bis · un compito normale di operations: «TROVATO @crm-lifecycle» sveglia crm-lifecycle (anche con la riga del registro uguale); «TROVATO @operations» non sveglia operations", () => {
  const base = { roster: [...ROSTER], sala: [], marketplace: null, aIso: daRoma };
  const dato = preparaCompito({ senior: "operations", testo: "Guarda le consegne di dicembre." }, squadra, roma("2026-12-10 09:00"));
  assert.ok(dato.ok);
  const titolo = "Prepara il messaggio per i clienti del carrello fermo";
  const perche = "3 carrelli fermi da ieri (database del sito, letto il 10/12)";
  const compitoCon = (chi: string) =>
    compitoPerCaccia({ id: `op-${chi}`, created_at: roma("2026-12-10 09:00").toISOString(), updated_at: roma("2026-12-10 10:00").toISOString(), stato: "fatto", richiesta: dato.ok ? dato.richiesta : "", risultato: `Fatto.\nTROVATO: @${chi} · giallo · ${titolo} — ${perche}` })!;
  // per crm-lifecycle, trovato da operations: sveglia crm-lifecycle
  const alCollega = cacciaLavori({ ...base, registro: null, compiti: [compitoCon("crm-lifecycle")], adesso: roma("2026-12-10 10:20").getTime() });
  const g1 = giro({ caccia: alCollega, adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(g1.scelti.map((s) => s.senior), ["crm-lifecycle"]);
  // anche con la riga del registro uguale, più vecchia (vince lei nella casella, ma la fonte del compito resta)
  const reg = rigaTrovato({ senior: "crm-lifecycle", titolo, perche, colore: "giallo", quando: "2026-12-10 09:30", roster: ROSTER });
  const conRegistro = cacciaLavori({ ...base, registro: `# Lavori trovati\n\n${reg.riga}\n`, compiti: [compitoCon("crm-lifecycle")], adesso: roma("2026-12-10 10:20").getTime() });
  const l = conRegistro.lavori.find((x) => x.id === reg.id)!;
  assert.deepEqual([l.fonte, l.provenienze?.map((p) => p.fonte)], ["senior", ["senior", "compito"]]);
  assert.deepEqual(giro({ caccia: conRegistro, adesso: roma("2026-12-10 10:30") }).scelti.map((s) => [s.senior, s.chiave]), [["crm-lifecycle", `t:${reg.id}`]]);
  // la sola riga del registro: non si sa chi l'ha trovato
  const soloRegistro = cacciaLavori({ ...base, registro: `# Lavori trovati\n\n${reg.riga}\n`, compiti: [], adesso: roma("2026-12-10 10:20").getTime() });
  assert.equal(motivoDi(giro({ caccia: soloRegistro, adesso: roma("2026-12-10 10:30") }), `t:${reg.id}`), MOTIVO.trovatoreIgnoto);
  // per operations, trovato da operations: resta nella casella
  const suo = cacciaLavori({ ...base, registro: null, compiti: [compitoCon("operations")], adesso: roma("2026-12-10 10:20").getTime() });
  const g2 = giro({ caccia: suo, adesso: roma("2026-12-10 10:30") });
  assert.equal(g2.scelti.length, 0);
  assert.equal(motivoDi(g2, `t:${suo.lavori[0].id}`), MOTIVO.trovatoDaLui);
});

test("G1-bis · lo scenario A3: la riga del registro scritta dal senior durante la sveglia, unita, non lo risveglia; il segnale giallo vero dopo passa", () => {
  const base = { roster: [...ROSTER], sala: [], marketplace: null, aIso: daRoma };
  // Giro 1, 10:30: un segnale vero sveglia operations. La sveglia resta aperta fino alle 10:50.
  const alle1030 = roma("2026-12-10 10:30");
  const g1 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: alle1030 });
  assert.deepEqual(g1.scelti.map((s) => s.senior), ["operations"]);
  const righe = [riga(g1, alle1030)];
  // Durante la sveglia, alle 10:35, operations registra il suo lavoro con lavori-trovati.mjs (lo dice il suo mansionario),
  // e la risposta delle 10:50 ricopia lo stesso TROVATO.
  const titolo = "Controlla gli altri ordini di Pane Quotidiano";
  const perche = "2 ordini di ieri senza conferma di consegna (database del sito, letto il 10/12)";
  const registrata = rigaTrovato({ senior: "operations", titolo, perche, colore: "giallo", quando: "2026-12-10 10:35", roster: ROSTER });
  Object.assign(righe[0], { stato: "fatto", updated_at: roma("2026-12-10 10:50").toISOString(), risultato: `Fatto.\nTROVATO: @operations · giallo · ${titolo} — ${perche}` });
  const compito = compitoPerCaccia({ ...righe[0], updated_at: righe[0].updated_at ?? righe[0].created_at });
  // Nicola unisce la PR: la riga arriva nel registro.
  const unita = cacciaLavori({ ...base, registro: `# Lavori trovati\n\n${registrata.riga}\n`, compiti: [compito!], adesso: roma("2026-12-10 11:45").getTime() });
  const lavoroY = unita.lavori.find((l) => l.id === registrata.id);
  assert.ok(lavoroY, "la casella vede il lavoro: resta lì, per il giro e per Nicola");
  assert.deepEqual([lavoroY!.fonte, lavoroY!.stato, lavoroY!.senior], ["senior", "nuovo", "operations"], "vince la riga del registro, più vecchia della risposta");
  assert.deepEqual(lavoroY!.provenienze?.map((p) => p.fonte), ["senior", "compito"], "ma la fonte della sveglia non si perde");
  // Giro dopo, 11:45: niente.
  const g2 = giro({ caccia: unita, righe, adesso: roma("2026-12-10 11:45") });
  assert.equal(g2.scelti.length, 0);
  assert.equal(motivoDi(g2, `t:${registrata.id}`), MOTIVO.trovatoDaSveglia);
  // E senza la risposta della sveglia (il TROVATO solo nel registro): non si sa chi l'ha trovato, niente lo stesso.
  const soloRegistro = cacciaLavori({ ...base, registro: `# Lavori trovati\n\n${registrata.riga}\n`, compiti: [], adesso: roma("2026-12-10 11:45").getTime() });
  assert.equal(motivoDi(giro({ caccia: soloRegistro, righe, adesso: roma("2026-12-10 11:45") }), `t:${registrata.id}`), MOTIVO.trovatoreIgnoto);
  // Un segnale giallo vero che arriva dopo passa.
  const g3 = giro({ caccia: unita, righe, segnali: [{ id: "consegne-in-ritardo", colore: "giallo", firma: "consegne:2" }], adesso: roma("2026-12-10 11:50") });
  assert.deepEqual(g3.scelti.map((s) => [s.senior, s.chiave]), [["operations", chiaveSegnale("consegne-in-ritardo", "consegne:2")]]);
  assert.equal(motivoDi(g3, `t:${registrata.id}`), MOTIVO.trovatoDaSveglia);
});

test("m1 · un passaggio scritto durante una sveglia sveglia chi lo riceve una volta sola in 24 ore", () => {
  const passaggio = lavoro({ id: "t-2c2c01", senior: "customer-success", da: "operations", fonte: "passaggio", titolo: "Raccogli il lavoro che ti ha passato operations" });
  const g1 = giro({ caccia: caccia(passaggio), adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(g1.scelti.map((s) => [s.senior, s.origine]), [["customer-success", "passaggio"]], "il collega non l'ha trovato lui: si sveglia");
  const righe = [riga(g1, roma("2026-12-10 10:30"))];
  // Anche se la sua sveglia si chiude e il passaggio resta nel vuoto, nelle 24 ore non lo risveglia.
  for (const ora of ["2026-12-10 12:30", "2026-12-11 10:29"]) {
    assert.equal(motivoDi(giro({ caccia: caccia(passaggio), righe, adesso: roma(ora) }), "t:t-2c2c01"), MOTIVO.stessoProblema, ora);
  }
  assert.equal(giro({ caccia: caccia(passaggio), righe, adesso: roma("2026-12-11 10:31") }).scelti.length, 1, "dopo 24 ore, se è ancora lì, una volta ancora");
  // il passaggio che il senior si passa da solo non esiste, ma nel dubbio non lo sveglia
  assert.equal(motivoDi(giro({ caccia: caccia({ ...passaggio, id: "t-2c2c02", da: "customer-success" }), adesso: roma("2026-12-10 10:30") }), "t:t-2c2c02"), MOTIVO.trovatoDaLui);
});

test("m2 · dopo un guasto di n8n (5xx) un rosso resta fermo un giro solo; il giallo, e il rosso dopo un 404, un'ora", () => {
  assert.equal(MINUTI_ROSSO_DOPO_5XX, 14);
  const prima = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  // il motivo come lo scrive davvero la rotta, con le parole di via-ad.ts
  const rifiuto = (status: number) => {
    const e = leggiRispostaInvio(status, { errore: "intoppo" });
    assert.ok(!e.preso && e.certo, `${status} è un rifiuto certo`);
    return riga(prima, roma("2026-12-10 10:30"), "errore", `${INIZIO_NON_PARTITA}: ${!e.preso ? e.motivo : ""}.`);
  };
  const r502 = rifiuto(502);
  const r404 = rifiuto(404);
  assert.deepEqual(sveglieNonPartite([r502, r404]).map((x) => x.errore5xx).sort(), [false, true]);
  for (const st of [500, 503, 504]) assert.equal(sveglieNonPartite([rifiuto(st)])[0].errore5xx, true, String(st));
  for (const st of [400, 401, 403]) assert.equal(sveglieNonPartite([rifiuto(st)])[0].errore5xx, false, String(st));
  const rosso = (adesso: Date, righe: RigaCoda[]) => giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], righe, adesso });
  // 10 minuti dopo un 502: il rosso è fermo fino alle 10:44
  const presto = rosso(roma("2026-12-10 10:40"), [r502]);
  const fermo = presto.scartati.find((x) => x.chiave === chiaveSegnale("ordini-fermi", F1));
  assert.equal(fermo?.motivo, MOTIVO.nonPartitaDaPoco);
  assert.equal(fermo?.fino, "2026-12-10T09:44:00.000Z");
  // al giro dopo, 15 minuti più tardi (anche qualche secondo prima), passa
  assert.equal(rosso(new Date("2026-12-10T10:44:30+01:00"), [r502]).scelti.length, 1);
  assert.equal(rosso(roma("2026-12-10 10:45"), [r502]).scelti.length, 1);
  // il giallo dello stesso segnale resta fermo l'ora intera
  const giallo = giro({ segnali: [{ id: "ordini-fermi", colore: "giallo", firma: F2 }], righe: [r502], adesso: roma("2026-12-10 10:45") });
  assert.equal(motivoDi(giallo, chiaveSegnale("ordini-fermi", F2)), MOTIVO.nonPartitaDaPoco);
  // dopo un 404 (il flusso spento) anche il rosso aspetta l'ora intera
  const dopo404 = rosso(roma("2026-12-10 10:45"), [r404]);
  assert.equal(dopo404.scartati.find((x) => x.chiave === chiaveSegnale("ordini-fermi", F1))?.fino, "2026-12-10T10:30:00.000Z");
  assert.equal(rosso(roma("2026-12-10 11:31"), [r404]).scelti.length, 1);
  // un 502 e un 404 insieme: vale il più prudente
  assert.equal(motivoDi(rosso(roma("2026-12-10 10:50"), [r502, r404]), chiaveSegnale("ordini-fermi", F1)), MOTIVO.nonPartitaDaPoco);
});

test("m2 della seconda lente · il segno della coda è la testa intera, non le prime tre parole", () => {
  assert.equal(SEGNO_SVEGLIA, "Sveglia dei senior per «AD» · partita da sola");
  assert.equal(TESTA_SVEGLIA, `[ufficio] ${SEGNO_SVEGLIA}`);
  // Nel filtro della coda vanno solo parole ASCII: niente «, » e · (terzo ritocco)
  assert.equal(SEGNO_CODA_SVEGLIA, "Sveglia dei senior per AD partita da sola");
  assert.match(SEGNO_CODA_SVEGLIA, /^[A-Za-z0-9 ]+$/);
  const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 10:30") });
  assert.ok(String(g.richiesta).startsWith(`${TESTA_SVEGLIA} il `));
});

// Il tipo Candidato resta usato anche fuori dai giri: la prova del compito lo costruisce a mano.
export type _Candidato = Candidato;

test("m-A · la promessa scaduta guarda tutte le fonti e la riga PRESO: nata in una sveglia non sveglia; fatta in un compito normale sì; P3: compito illeggibile no", () => {
  const base = { roster: [...ROSTER], sala: [], marketplace: null, aIso: daRoma };
  const titolo = "Controlla gli altri ordini di Pane Quotidiano";
  const perche = "2 ordini senza conferma di consegna (database del sito, letto il 4/12)";
  const reg = rigaTrovato({ senior: "operations", titolo, perche, colore: "giallo", quando: "2026-12-04 11:05", roster: ROSTER });
  const registro = `# Lavori trovati\n\n${reg.riga}\n`;
  const compito = (id: string, richiesta: string, risultato: string) =>
    compitoPerCaccia({ id, created_at: roma("2026-12-04 11:00").toISOString(), updated_at: roma("2026-12-04 11:20").toISOString(), stato: "fatto", richiesta, risultato })!;
  const sveglia = (risultato: string) => compito("sv-1", `${TESTA_SVEGLIA} il 04/12/2026 alle 11:00.\n\nIl compito:\nx`, risultato);
  const normale = (risultato: string) => compito("nc-1", "[ufficio] Compito di Nicola per «operations» (stanza Operazioni) · dato dall'ufficio del Pannello il 04/12/2026 alle 11:00.\n\nIl compito:\nx", risultato);
  const preso = `PRESO: @operations · ${reg.id} entro 2026-12-05 · lo finisco domani`;
  const adesso = roma("2026-12-10 10:30");
  const giroCon = (compiti: NonNullable<ReturnType<typeof compitoPerCaccia>>[]) => {
    const c = cacciaLavori({ ...base, registro, compiti, adesso: adesso.getTime() });
    const l = c.lavori.find((x) => x.id === reg.id)!;
    assert.equal(l.stato, "preso");
    return { l, g: giro({ caccia: c, adesso }) };
  };
  const chiave = `p:${reg.id}:2026-12-05`;
  // B: riga nel registro e PRESO nella risposta di una sveglia (la catena del referto): non sveglia
  const b = giroCon([sveglia(`Fatto.\n${preso}`)]);
  assert.ok(b.l.promessa?.primaRiga?.startsWith(TESTA_SVEGLIA), "la promessa ricorda il compito dove è scritta");
  assert.equal(motivoDi(b.g, chiave), MOTIVO.trovatoDaSveglia);
  // D: il TROVATO anche nella risposta della sveglia, il PRESO in un compito normale: lo ferma la fonte della sveglia
  const d = giroCon([sveglia(`Fatto.\nTROVATO: @operations · giallo · ${titolo} — ${perche}`), normale(`Fatto.\n${preso}`)]);
  assert.deepEqual(d.l.provenienze?.map((p) => p.fonte), ["senior", "compito"]);
  assert.equal(motivoDi(d.g, chiave), MOTIVO.trovatoDaSveglia);
  // la stessa promessa fatta in un compito normale, senza sveglie fra le fonti: sveglia chi l'ha promessa
  const n2 = giroCon([normale(`Fatto.\n${preso}`)]);
  assert.deepEqual(n2.g.scelti.map((s) => [s.senior, s.chiave, s.motivo]), [["operations", chiave, "promessa scaduta"]]);
  // P3 (m-E): una promessa su un lavoro nato da un compito che non si legge, senza altre fonti: non sveglia
  const promessa = { entro: "2026-12-08", chi: "operations", quando: "2026-12-01T09:00:00.000Z", motivo: null, spostata: 0, saltate: 0, ritardo: 2 };
  const p3 = giro({ caccia: caccia(lavoro({ id: "t-0a0a04", senior: "operations", fonte: "compito", stato: "preso", promessa, origine: { compito: "x", primaRiga: "" } })), adesso });
  assert.equal(p3.scelti.length, 0);
  assert.equal(motivoDi(p3, "p:t-0a0a04:2026-12-08"), MOTIVO.origineIgnota);
  assert.equal(promessaDaSveglia({ fonte: "senior", senior: "operations", da: null, promessa: { ...promessa, primaRiga: "" } }), MOTIVO.origineIgnota);
  assert.equal(promessaDaSveglia({ fonte: "senior", senior: "operations", da: null, promessa }), null, "la sola riga del registro non la ferma (limite noto)");
});

test("G2 della lente B · il guasto aperto: l'ultima sveglia vera non è partita e dopo non ne è partita nessuna; da = la prima rifiutata, motivo = le parole del 502", () => {
  const testa = (ora: string) => `${TESTA_SVEGLIA} il 10/12/2026 alle ${ora}.\n\nIl compito:\nx\n\nSenior della sveglia: operations=rosso\n${RIGA_CHIAVI} s:ordini-fermi:0000abcd`;
  const r = (ora: string, stato: string, risultato: string | null = null): RigaCoda => ({ id: `g-${ora}`, created_at: roma(`2026-12-10 ${ora}`).toISOString(), stato, richiesta: testa(ora), risultato });
  const no = (ora: string, codice: number) => r(ora, "errore", `${INIZIO_NON_PARTITA}: n8n ha risposto ${codice}.`);
  assert.equal(guastoAperto([]), null);
  assert.equal(guastoAperto([r("08:00", "fatto")]), null);
  const aperto = [r("08:00", "fatto"), no("09:00", 404), r("09:15", "in_attesa"), no("09:30", 500)];
  assert.deepEqual(guastoAperto(aperto), { da: roma("2026-12-10 09:00").toISOString(), motivo: paroleNonPartita("n8n ha risposto 500") });
  assert.equal(paroleNonPartita("n8n ha risposto 500"), "la sveglia non è partita: n8n ha risposto 500", "le parole del 502 della porta");
  // la sveglia in coda (incerto), quella chiusa dagli orfani e una traccia della prova non chiudono il guasto
  const orfana = r("09:40", "errore", "Chiuso dal giro degli orfani. Il compito è rimasto aperto per 61 minuti");
  const traccia: RigaCoda = { id: "p-1", created_at: roma("2026-12-10 09:50").toISOString(), stato: "annullato", richiesta: preparaTracciaProva(giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: roma("2026-12-10 09:50") }).scelti, roma("2026-12-10 09:50")).richiesta, risultato: "x" };
  const annullata = r("09:42", "annullato", "Annullata a mano.");
  assert.equal(guastoAperto([...aperto, orfana, annullata, traccia])?.da, roma("2026-12-10 09:00").toISOString(), "né la chiusa dagli orfani, né l'annullata, né la traccia chiudono il guasto");
  // una sveglia partita lo chiude: in corso, fatta, o finita in errore per una risposta dell'AD
  for (const chiusa of [r("09:45", "in_corso"), r("09:45", "fatto"), r("09:45", "errore", "L'AD ha risposto: non riesco a leggere il file.")]) {
    assert.equal(guastoAperto([...aperto, chiusa]), null, chiusa.stato);
  }
  // senza nessuna partita nella finestra: aperto dalla rifiutata più vecchia
  assert.equal(guastoAperto([no("07:00", 404), no("08:00", 404)])?.da, roma("2026-12-10 07:00").toISOString());
});

test("G1 della lente B · la traccia della prova: riga sua, mai una sveglia né un compito; contata solo in prova; il riquadro la legge", () => {
  const adesso = roma("2026-12-10 10:30");
  const g = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1, titolo: "1 ordine fermo da 3 ore" }], adesso });
  const t = preparaTracciaProva(g.scelti, adesso);
  assert.ok(t.richiesta.startsWith(`${MARCA_PROVA} `));
  assert.match(MARCA_PROVA, /^[\x21-\x7e]+$/, "la marca è il filtro like: solo ASCII");
  assert.ok(eTracciaProva(t.richiesta));
  assert.equal(eSveglia(t.richiesta), false, "non è una sveglia: non conta nei tetti veri e non apre guasti");
  assert.equal(compitoPerCaccia({ id: "p", created_at: adesso.toISOString(), updated_at: adesso.toISOString(), stato: "annullato", richiesta: t.richiesta, risultato: t.risultato }), null, "non è un compito dell'ufficio");
  assert.ok(!t.richiesta.startsWith("[ufficio]"), "fuori dai filtri dei compiti e delle sveglie");
  assert.equal(t.risultato.split("\n")[0], `${RIGA_AVREI} operations (rosso): segnale della sentinella, «1 ordine fermo da 3 ore».`);
  const riga: RigaCoda = { id: "p-1", created_at: adesso.toISOString(), stato: "annullato", richiesta: t.richiesta, risultato: t.risultato };
  // in prova conta: la stessa decisione al giro dopo è ferma (una traccia per decisione diversa)
  const [passata] = tracceProva([riga]);
  assert.deepEqual([passata.chiavi, passata.senior], [[chiaveSegnale("ordini-fermi", F1)], [{ senior: "operations", colore: "rosso" }]]);
  const dopo = scegliSveglie({ candidati: candidatiSveglia({ segnali: segnali({ id: "ordini-fermi", colore: "rosso", firma: F1 }), caccia: cacciaVuota(), registro: REGISTRO, adesso }).candidati, passate: tracceProva([riga]), nonPartite: [], adesso, gruppo: PILOTA });
  assert.equal(dopo.scartati[0]?.motivo, MOTIVO.stessoProblema);
  // in vero non si leggono: sveglieNellaCoda non le prende
  assert.deepEqual(sveglieNellaCoda([riga]), []);
  assert.deepEqual(ultimeProve([riga]).map((p) => p.righe), [[`${RIGA_AVREI} operations (rosso): segnale della sentinella, «1 ordine fermo da 3 ore».`]]);
  assert.deepEqual(ultimeSveglie([riga]), []);
});

test("m-C · la lettura dei compiti arrivata al limite: i lavori trovati non svegliano e l'avviso lo dice; i segnali sì", () => {
  const adesso = roma("2026-12-10 10:30");
  const lavori = caccia(lavoro({ id: "t-3d3d01", senior: "account-negozi", fonte: "marketplace", colore: "giallo" }));
  const pieno = candidatiSveglia({ segnali: segnali({ id: "ordini-fermi", colore: "rosso", firma: F1 }), caccia: lavori, registro: REGISTRO, adesso, compitiAlLimite: true });
  assert.ok(pieno.avvisi.includes(AVVISO.compitiAlLimite));
  assert.deepEqual(pieno.candidati.map((c) => c.senior), ["operations"]);
  const normale = candidatiSveglia({ segnali: [], caccia: lavori, registro: REGISTRO, adesso });
  assert.deepEqual(normale.candidati.map((c) => c.senior), ["account-negozi"]);
});

test("m2 della lente B · la sveglia «lavoro-trovato» del registro dice il vero: è il lavoro che un collega ha trovato per te", () => {
  const testi = REGISTRO.flatMap((v) => v.sveglie.filter((x) => x.fonte === "lavoro-trovato").map((x) => x.segnale));
  assert.equal(testi.length, REGISTRO.length);
  for (const t of testi) {
    assert.match(t, /un collega ha trovato per te/);
    assert.doesNotMatch(t, /hai trovato tu/);
  }
});
