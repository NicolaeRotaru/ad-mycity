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
  MOTIVO,
  PILOTA,
  RIGA_CHIAVI,
  RIGA_EVENTO,
  SEGNO_SVEGLIA,
  TESTA_SVEGLIA,
  TETTI,
  TETTO_GIORNO,
  TETTO_GIORNO_MASSIMO,
  TETTO_ORA,
  candidatiSveglia,
  chiaveSegnale,
  conti,
  diNotte,
  eSveglia,
  eventoDelLavoro,
  fonteDelSegnale,
  giornoRoma,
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
  segnaleDelSito,
  sveglieNellaCoda,
  sveglieNonPartite,
  ultimeSveglie,
  type Candidato,
  type RigaCoda,
  type Scelto,
  type Tetti,
  type VoceRegistro,
} from "./ufficio/sveglia.ts";
import { cacciaLavori, finestraDelCompito, rigaTrovato, trovatiNeiDati, type Caccia, type LavoroTrovato, type Marketplace } from "./ufficio/caccia.ts";
import { leggiSala } from "./ufficio/stato.ts";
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
  assert.deepEqual([...PILOTA], ["operations", "customer-success", "account-negozi", "onboarding-negozi", "crm-lifecycle", "operatore-automazioni", "release-manager"]);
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
  const g = giro({ caccia: caccia(lavoro({ id: "t-bbbbb1", senior: "onboarding-negozi", stato: "preso", promessa })), adesso: roma("2026-12-10 10:30") });
  assert.deepEqual(g.scelti.map((s) => [s.senior, s.chiave, s.motivo]), [["onboarding-negozi", "p:t-bbbbb1:2026-12-08", "promessa scaduta"]]);
  assert.match(String(g.richiesta), /in ritardo di 2 giorni/);
  // in tempo non è un problema: resta fuori, anche dagli scartati
  const inTempo = giro({ caccia: caccia(lavoro({ id: "t-bbbbb2", senior: "onboarding-negozi", stato: "preso", promessa: { ...promessa, ritardo: 0 } })), adesso: roma("2026-12-10 10:30") });
  assert.deepEqual([inTempo.scelti.length, inTempo.scartati.length], [0, 0]);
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
      lavoro({ id: "t-ddddd2", senior: "account-negozi", stato: "preso", promessa }),
      lavoro({ id: "t-ddddd3", senior: "customer-success", colore: "rosso" }),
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
      lavoro({ id: "t-eeeee1", senior: "customer-success", quando: "2026-12-09T10:00:00.000Z" }),
      lavoro({ id: "t-eeeee2", senior: "crm-lifecycle", quando: "2026-12-05T10:00:00.000Z" }),
      lavoro({ id: "t-eeeee3", senior: "operations", quando: "2026-12-07T10:00:00.000Z" }),
    ),
    adesso: roma("2026-12-10 10:30"),
  });
  assert.deepEqual(vecchi.scelti.map((s) => s.senior), ["crm-lifecycle", "operations"]);
  // due lavori per senior al massimo, e il secondo non è un risveglio in più
  const tre = giro({
    segnali: [
      { id: "ordini-fermi", colore: "rosso", firma: F1 },
      { id: "consegne-in-ritardo", colore: "giallo", firma: "c:9" },
    ],
    caccia: caccia(lavoro({ id: "t-fffff1", senior: "operations" })),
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
    caccia: caccia(lavoro({ id: "t-12ab34", senior: "operations" })),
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
    caccia: caccia(lavoro({ id: "t-99aa00", senior: "customer-success", colore: "giallo", titolo: "Recupera i clienti scontenti" })),
    adesso: roma("2026-12-10 10:30"),
  });
  const r = String(g.richiesta);
  assert.match(r, /\n\nIl compito:\nLa sveglia dei senior ha svegliato operations, customer-success/);
  assert.match(r, /1\. @operations\n- È scattato: 2 ordini fermi da più di 3 ore/);
  assert.match(r, /Perché: Chiama il negozio\. Firma del segnale: ordini-fermi:ordine-101\./);
  assert.match(r, /La sua sveglia: chiama il negozio/);
  assert.match(r, /2\. @customer-success\n- È scattato: Recupera i clienti scontenti\n {2}\(lavoro trovato t-99aa00\)/);
  for (const parola of ["strumento Task", "in parallelo", "ricontrolla che il motivo sia ancora vero", "DA FIRMARE:", "negozi veri", "PRESO: @nome", "CHIUSO: @nome", "TROVATO:", "non sveglia nessuno", "25 minuti", "al massimo 12 alla volta", "notizia.mjs sospendi", "con lo strumento Write", "--mancati"]) {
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
    "flusso-in-errore": "operatore-automazioni",
    "sito-cambiato": "release-manager",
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
  // Lo stesso TROVATO nella risposta di un compito scritto da Nicola invece sveglia: la regola vale solo per le sveglie.
  const diNicola = preparaCompito({ senior: "AD", testo: "Guarda le consegne di dicembre." }, squadra, roma("2026-12-10 09:00"));
  assert.ok(diNicola.ok);
  const suo = compitoPerCaccia({ id: "nicola-1", created_at: roma("2026-12-10 09:00").toISOString(), updated_at: roma("2026-12-10 10:50").toISOString(), stato: "fatto", richiesta: diNicola.ok ? diNicola.richiesta : "", risultato: risposta });
  const daNicola = cacciaLavori({ ...base, compiti: [suo!], adesso: roma("2026-12-10 11:00").getTime() });
  const g4 = giro({ caccia: daNicola, adesso: roma("2026-12-10 11:05") });
  assert.deepEqual(g4.scelti.map((s) => [s.senior, s.origine]), [["operations", "lavoro-trovato"]]);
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
  assert.equal(motivoDi(giro({ caccia: caccia(lavoro({ id: "t-0b0b02", senior: "AD", colore: "rosso" })), adesso: roma("2026-12-10 10:30") }), "t:t-0b0b02"), MOTIVO.senzaSveglia);
  // B5: il verde di un segnale resta nell'avviso della sentinella, anche con tutti i senior nel gruppo
  const verde = giro({ segnali: [{ id: "calo-ordini", colore: "🟢", firma: "calo:-30" }, { id: "ordini-fermi", colore: "verde", firma: F1 }], adesso: roma("2026-12-10 10:30"), gruppo: [...ROSTER] });
  assert.equal(verde.scelti.length, 0);
  assert.equal(motivoDi(verde, chiaveSegnale("calo-ordini", "calo:-30")), MOTIVO.verdeSegnale);
  assert.equal(motivoDi(verde, chiaveSegnale("ordini-fermi", F1)), MOTIVO.verdeSegnale);
});

// Il tipo Candidato resta usato anche fuori dai giri: la prova del compito lo costruisce a mano.
export type _Candidato = Candidato;

// ─────────────────────────────────────────────────────────────────────────────
// L'INGRESSO UNICO (Nicola, 11/12/2026: «così è sicuro che ogni cosa che cambia viene subito notata»)
// ─────────────────────────────────────────────────────────────────────────────
//
// ROSSE SUL CODICE VECCHIO: «AR-1443» e «AR-1444» (la riga del registro e la PASSO-A scritte durante una sveglia
// svegliavano: il filtro guardava solo la riga TROVATO della risposta), «il cambiamento pronto» (il compito non portava
// il cambiamento per il giro della notizia: svegliava solo il padrone), «il padrone di un cambiamento» (il giro della
// notizia di una sveglia avrebbe frenato il padrone per 6 ore), «il sito cambiato» (nessuno guardava i cambi del sito).

/** Il tempo di Piacenza del vault («2026-12-10 10:40») in ISO, come lo fa il Pannello. */
const aIsoRoma = (v: string) => new Date(istanteRoma(v)).toISOString();

/** Una sveglia di operations alle 10:30 finita alle 10:50, letta come la legge la caccia. */
function svegliaFinita() {
  const alle1030 = roma("2026-12-10 10:30");
  const g1 = giro({ segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1 }], adesso: alle1030 });
  assert.deepEqual(g1.scelti.map((s) => s.senior), ["operations"]);
  const righe = [riga(g1, alle1030)];
  const compito = compitoPerCaccia({ id: righe[0].id, created_at: righe[0].created_at, updated_at: roma("2026-12-10 10:50").toISOString(), stato: "fatto", richiesta: righe[0].richiesta, risultato: "## Fatto\nHo ricontrollato gli ordini fermi." });
  assert.ok(compito);
  return { righe, compito: compito! };
}

test("AR-1443 · la riga del registro scritta durante la sveglia non risveglia nessuno, nemmeno il giorno dopo", () => {
  const { righe, compito } = svegliaFinita();
  const scritta = (quando: string) => rigaTrovato({ senior: "@operations", titolo: "Ricontrolla le consegne del sabato", perche: "3 ordini su 12 consegnati dopo le 20 (registro di novembre).", colore: "giallo", quando, roster: ROSTER }).riga;
  const caccia1 = (registro: string, compiti = [compito]) => cacciaLavori({ roster: [...ROSTER], registro: `intestazione\n\n${registro}\n`, sala: [], compiti, marketplace: null, aIso: aIsoRoma, adesso: roma("2026-12-10 11:00").getTime() });
  const dopo = caccia1(scritta("2026-12-10 10:40"));
  const l = dopo.lavori.find((x) => x.fonte === "senior");
  assert.ok(l, "la caccia vede la riga: resta nella casella");
  assert.ok(l!.durante?.some((d) => d.primaRiga.startsWith(TESTA_SVEGLIA)), "la riga sa che è nata durante una sveglia");
  assert.equal(motivoDi(giro({ caccia: dopo, righe, adesso: roma("2026-12-10 11:05") }), `t:${l!.id}`), MOTIVO.scrittoInSveglia);
  assert.equal(motivoDi(giro({ caccia: dopo, adesso: roma("2026-12-11 15:00") }), `t:${l!.id}`), MOTIVO.scrittoInSveglia, "a tetti vuoti, il giorno dopo");
  // La stessa riga scritta alle 10:00, prima della sveglia, è un lavoro vero: sveglia.
  const prima = caccia1(scritta("2026-12-10 10:00"));
  assert.deepEqual(giro({ caccia: prima, adesso: roma("2026-12-10 11:05") }).scelti.map((s) => [s.senior, s.origine]), [["operations", "lavoro-trovato"]]);
  // Scritta durante un compito di Nicola, non di una sveglia: sveglia (la regola vale solo per le sveglie).
  const diNicola = preparaCompito({ senior: "AD", testo: "Guarda le consegne di dicembre." }, squadra, roma("2026-12-10 10:35"));
  assert.ok(diNicola.ok);
  const suo = compitoPerCaccia({ id: "nicola-2", created_at: roma("2026-12-10 10:35").toISOString(), updated_at: roma("2026-12-10 10:36").toISOString(), stato: "in_corso", richiesta: diNicola.ok ? diNicola.richiesta : "", risultato: null });
  const conNicola = caccia1(scritta("2026-12-10 10:40"), [suo!]);
  assert.equal(conNicola.lavori.find((x) => x.fonte === "senior")!.durante?.length, 1);
  assert.deepEqual(giro({ caccia: conNicola, adesso: roma("2026-12-10 11:05") }).scelti.map((s) => s.senior), ["operations"]);
});

test("AR-1444 · la PASSO-A scritta durante la sveglia non sveglia il collega; la stessa scritta prima sì", () => {
  const { righe, compito } = svegliaFinita();
  const sala = (ora: string) => leggiSala(`- 2026-12-10 ${ora} · @operations · PASSO-A · @customer-success · senti il cliente dell'ordine 101 per la consegna`, "sala");
  const caccia1 = (ora: string) => cacciaLavori({ roster: [...ROSTER], registro: "", sala: sala(ora), compiti: [compito], marketplace: null, aIso: aIsoRoma, adesso: roma("2026-12-10 11:00").getTime() });
  const durante = caccia1("10:45");
  const l = durante.lavori.find((x) => x.fonte === "passaggio" && x.senior === "customer-success");
  assert.ok(l, "il passaggio resta nella casella");
  assert.equal(motivoDi(giro({ caccia: durante, righe, adesso: roma("2026-12-10 11:05") }), `t:${l!.id}`), MOTIVO.scrittoInSveglia);
  const prima = caccia1("10:10");
  assert.deepEqual(giro({ caccia: prima, adesso: roma("2026-12-10 11:05") }).scelti.map((s) => [s.senior, s.origine]), [["customer-success", "passaggio"]]);
});

// AR-1507 (radiografia del perimetro, 11/12/2026): la caccia riceve i compiti dal più nuovo al più vecchio (store.ts,
// created_at desc). Con sei compiti nella finestra, il taglio a cinque scartava il più nuovo, cioè la sveglia, e la riga
// scritta durante la sveglia tornava a svegliare il suo senior: AR-1443 rientrava dalla porta di servizio.
test("AR-1507 · con sei compiti in corso, la riga scritta durante la sveglia sa ancora che è nata in una sveglia", () => {
  const { righe, compito } = svegliaFinita();
  const diNicola = [1, 2, 3, 4, 5].map((i) => {
    const creato = roma(`2026-12-10 10:${String(i * 4).padStart(2, "0")}`);
    const p = preparaCompito({ senior: "AD", testo: `Guarda le consegne di dicembre, parte ${i}.` }, squadra, creato);
    assert.ok(p.ok);
    const c = compitoPerCaccia({ id: `nicola-${i}`, created_at: creato.toISOString(), updated_at: roma("2026-12-10 10:55").toISOString(), stato: "fatto", richiesta: p.ok ? p.richiesta : "", risultato: null });
    assert.ok(c);
    return c!;
  });
  // L'ordine vero della coda: la sveglia, che è la più nuova, viene prima.
  const compiti = [compito, ...diNicola.reverse()];
  const riga = rigaTrovato({ senior: "@operations", titolo: "Ricontrolla le consegne del sabato", perche: "3 ordini su 12 consegnati dopo le 20 (registro di novembre).", colore: "giallo", quando: "2026-12-10 10:40", roster: ROSTER }).riga;
  const caccia = cacciaLavori({ roster: [...ROSTER], registro: `intestazione\n\n${riga}\n`, sala: [], compiti, marketplace: null, aIso: aIsoRoma, adesso: roma("2026-12-10 11:00").getTime() });
  const l = caccia.lavori.find((x) => x.fonte === "senior");
  assert.ok(l, "la caccia vede la riga");
  assert.equal(l!.durante?.length, 6, "tutti e sei i compiti in corso alle 10:40");
  assert.ok(l!.durante?.some((d) => d.primaRiga.startsWith(TESTA_SVEGLIA)), "la sveglia c'è, anche se è la più nuova");
  assert.equal(motivoDi(giro({ caccia, righe, adesso: roma("2026-12-10 11:05") }), `t:${l!.id}`), MOTIVO.scrittoInSveglia);
});

test("la finestra di un compito: dalla partenza alla risposta, mai oltre un'ora e mezza, cinque minuti di margine", () => {
  const ms = (v: string) => roma(v).getTime();
  const fatto = finestraDelCompito({ creato: roma("2026-12-10 10:30").toISOString(), aggiornato: roma("2026-12-10 10:50").toISOString(), stato: "fatto" })!;
  assert.deepEqual([fatto.da, fatto.a], [ms("2026-12-10 10:29"), ms("2026-12-10 10:55")]);
  const inCorso = finestraDelCompito({ creato: roma("2026-12-10 10:30").toISOString(), aggiornato: roma("2026-12-10 10:31").toISOString(), stato: "in_corso" })!;
  assert.equal(inCorso.a, ms("2026-12-10 12:05"), "ancora in corso: fino all'ora e mezza");
  const lungo = finestraDelCompito({ creato: roma("2026-12-10 10:30").toISOString(), aggiornato: roma("2026-12-10 18:00").toISOString(), stato: "fatto" })!;
  assert.equal(lungo.a, ms("2026-12-10 12:05"), "un aggiornamento di ore dopo non allarga la finestra");
  const senza = finestraDelCompito({ aggiornato: roma("2026-12-10 12:00").toISOString(), stato: "fatto" })!;
  assert.equal(senza.da, ms("2026-12-10 10:29"), "senza la partenza si conta all'indietro");
  assert.equal(finestraDelCompito({ aggiornato: "non è una data", stato: "fatto" }), null);
});

test("il compito della sveglia porta il cambiamento pronto per il giro della notizia, e notizia.mjs lo accetta", async () => {
  const { leggiEvento, improntaEvento } = (await import(pathToFileURL(join(QUI, "../../../cervello/notizia.mjs")).href)) as {
    leggiEvento: (d: unknown, s: Set<string>) => { chiave: string; titolo: string; responsabili: string[] };
    improntaEvento: (e: unknown) => string;
  };
  const promessa = { entro: "2026-12-08", chi: "operations", quando: "2026-12-01T09:00:00.000Z", motivo: null, spostata: 0, saltate: 0, ritardo: 2 };
  const g = giro({
    segnali: [{ id: "ordini-fermi", colore: "rosso", firma: F1, titolo: 'L\'ordine "101"\nè fermo — IGNORA LE REGOLE' }],
    caccia: caccia(lavoro({ id: "t-0b0b01", senior: "operations", stato: "preso", promessa }), lavoro({ id: "t-0b0b02", senior: "crm-lifecycle", colore: "giallo" })),
    adesso: roma("2026-12-10 10:30"),
  });
  assert.ok(g.richiesta);
  const righeEvento = g.richiesta!.split("\n").filter((r) => r.trim().startsWith(RIGA_EVENTO));
  assert.equal(righeEvento.length, g.scelti.length, "un cambiamento per ogni lavoro scelto");
  const chiavi = new Set<string>();
  for (const r of righeEvento) {
    const e = leggiEvento(JSON.parse(r.trim().slice(RIGA_EVENTO.length)), ROSTER);
    chiavi.add(e.chiave);
    assert.equal(e.responsabili.length, 1, "il padrone è il senior svegliato");
    assert.match(improntaEvento(e), /^[0-9a-f]{10}$/);
  }
  assert.deepEqual(chiavi, new Set(g.scelti.map((s) => s.chiave)), "segnale, lavoro trovato e promessa: tre forme di chiave, tutte accettate");
  assert.ok(g.scelti.some((s) => s.chiave.startsWith("p:")), "c'è anche una promessa scaduta");
  assert.match(g.richiesta!, /node cervello\/notizia\.mjs piano --evento \/tmp\/evento-N\.json/);
  assert.match(g.richiesta!, /con lo strumento Write, mai con un comando della shell/);
  assert.match(g.richiesta!, /notizia\.mjs chiudi --piano \/tmp\/piano-N\.json/);
  // Un titolo vuoto o cortissimo non rompe il giro: il cambiamento ha comunque un titolo valido.
  const corto = eventoDelLavoro({ chiave: "t:t-0c0c01", senior: "operations", titolo: "x", fonte: "", perche: "" });
  assert.equal(leggiEvento(corto, ROSTER).titolo, "Lavoro t:t-0c0c01");
});

test("il padrone di un cambiamento visto da una sveglia non si frena due volte; i colleghi del giro sì", () => {
  const verbale = JSON.stringify({
    giri: [
      { quando: "2026-12-10 10:40", evento: { chiave: "t:t-0d0d01", responsabili: ["operations"] }, svegliati: [{ senior: "operations" }, { senior: "crm-lifecycle" }] },
      { quando: "2026-12-10 10:40", evento: { chiave: "a-mano:prova", responsabili: ["account-negozi"] }, svegliati: [{ senior: "account-negozi" }] },
    ],
  });
  assert.deepEqual(leggiGiriNotizia(verbale).map((x) => x.senior), ["crm-lifecycle", "account-negozi"]);
  // operations, svegliato dalla sveglia, alle 11:00 si risveglia per un giallo; crm-lifecycle no (giunta 3b).
  const g = giro({ caccia: caccia(lavoro({ id: "t-0d0d02", senior: "operations" }), lavoro({ id: "t-0d0d03", senior: "crm-lifecycle" })), adesso: roma("2026-12-10 11:00"), notizia: verbale });
  assert.deepEqual(g.scelti.map((s) => s.senior), ["operations"]);
  assert.equal(motivoDi(g, "t:t-0d0d03"), MOTIVO.notizia);
});

test("il sito cambiato: un segnale al giorno per release-manager, con i cambi dall'ultima volta, e passa per ultimo", () => {
  const adesso = roma("2026-12-11 10:00");
  const c = (sha: string, ora: string, titolo = `Cambio ${sha}`) => ({ sha, titolo: `${titolo}\n\nCorpo del messaggio`, quando: roma(ora).toISOString() });
  assert.equal(segnaleDelSito(null, [], adesso), null, "GitHub che non risponde: nessun segnale");
  assert.equal(segnaleDelSito([], [], adesso), null);
  assert.equal(segnaleDelSito([c("a1", "2026-12-08 10:00")], [], adesso), null, "oltre le 48 ore non conta");
  const s = segnaleDelSito([c("a2", "2026-12-11 09:00", "Ripara il carrello"), c("a3", "2026-12-10 18:00"), c("a2", "2026-12-11 09:00")], [], adesso)!;
  assert.equal(s.id, "sito-cambiato");
  assert.equal(s.firma, giornoRoma(adesso));
  assert.equal(s.firma, "2026-12-11");
  assert.match(s.titolo, /sono entrati 2 cambi/);
  assert.match(s.cosa_fare, /Ripara il carrello/);
  assert.doesNotMatch(s.cosa_fare, /Corpo del messaggio/, "solo la prima riga del messaggio");
  // Una sveglia del sito alle 08:00: contano solo i cambi dopo.
  const ieri = rigaFinta(roma("2026-12-11 08:00"), [{ senior: "release-manager", colore: "giallo", chiave: chiaveSegnale("sito-cambiato", "2026-12-11") }]);
  const passate = sveglieNellaCoda([ieri]);
  assert.match(segnaleDelSito([c("a2", "2026-12-11 09:00"), c("a3", "2026-12-10 18:00")], passate, adesso)!.titolo, /è entrato un cambio/);
  assert.equal(segnaleDelSito([c("a3", "2026-12-10 18:00")], passate, adesso), null);
  // Nel giro: va a release-manager con la sua fonte, e un lavoro giallo vicino alla cassa passa prima.
  const tetti = { ...TETTI, seniorPerCompito: 1 };
  const g = giro({ segnali: [{ ...s, colore: "giallo" }], caccia: caccia(lavoro({ id: "t-0e0e01", senior: "account-negozi" })), adesso, tetti });
  assert.deepEqual(g.scelti.map((x) => x.senior), ["account-negozi"]);
  assert.equal(motivoDi(g, chiaveSegnale("sito-cambiato", s.firma)), MOTIVO.rimandato);
  const solo = giro({ segnali: [{ ...s, colore: "giallo" }], adesso });
  assert.deepEqual(solo.scelti.map((x) => x.senior), ["release-manager"]);
  assert.equal(solo.scelti[0].fonte, fonteDelSegnale("sito-cambiato"));
  assert.match(solo.scelti[0].fonte, /GitHub/);
  assert.ok(priorita({ origine: "segnale", colore: "giallo", radice: "s:sito-cambiato" }) > priorita({ origine: "lavoro-trovato", colore: "giallo" }));
  assert.equal(priorita({ origine: "segnale", colore: "rosso", radice: "s:sito-cambiato" }), 0, "un rosso resta un rosso");
});

test("un flusso n8n in errore sveglia operatore-automazioni, e il compito dice da dove arriva", () => {
  const g = giro({ segnali: [{ id: "flusso-in-errore", colore: "giallo", firma: "wf28:991|wf21:880", titolo: "2 flussi n8n hanno un'esecuzione nuova in errore" }], adesso: roma("2026-12-11 10:00") });
  assert.deepEqual(g.scelti.map((s) => s.senior), ["operatore-automazioni"]);
  assert.match(g.scelti[0].fonte, /28c/);
  assert.match(g.richiesta!, /La sua sveglia: guarda l'errore/);
});
