#!/usr/bin/env node
/**
 * Recupero dei difetti visti dai collaudi K04, K05 e K06 del 4/12 (campo «difetti_nuovi_visti», che nessun
 * programma leggeva). Scritto il 2026-12-06.
 *
 * Il conto vero, riletto il 6/12 sul registro e su mycity main c7737203 (2026-12-05 22:39):
 *   - 13 su 18 erano già nel registro: la regia li ha ricopiati a mano il 5/12 (PR #1216);
 *   - 2 sono veri sul sito e mancavano (K05.1, K05.4): questo programma li scrive come voci nuove;
 *   - 1 è la voce di R13-001 stessa, ancora aperta (K06.1);
 *   - 2 erano rotture del tentativo bocciato di R13-001 e R13-002, mai arrivato sul sito (K06.0, K06.3).
 *   K06.0, K06.1 e K06.3 non diventano voci: si aggiungono come avvertenza alla descrizione delle voci aperte
 *   di R13-001 e R13-002, perché chi le riprende sappia cosa il tentativo del 4/12 rompeva e cosa lasciava passare.
 *
 * Idempotente: una voce già scritta (stessa chiave) e un'avvertenza già presente non si riscrivono.
 * Uso: node consegne/audit/2026-12-05-lezioni-duecento/recupera-nati.mjs [--prova]
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chiaveProblema, REPARTI_MARKETPLACE } from "../../../cervello/referti-sito.mjs";
import { scriviJsonAtomico } from "../../../cervello/scrivi-json.mjs";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const REGISTRO = join(RADICE, "MyCity-Vault/90-Memoria-AI/auto-coscienza/radiografia-marketplace.json");
const COLLAUDI = join(RADICE, "consegne/riparazioni/2026-12-04-duecento/collaudi");
const PROVA = process.argv.includes("--prova");
const RILETTO = "riletto il 2026-12-06 su mycity main c7737203 (2026-12-05 22:39)";

const visto = (k, i) => JSON.parse(readFileSync(join(COLLAUDI, `${k}.json`), "utf8")).difetti_nuovi_visti[i];
const k05 = (i) => visto("K05", i);
const k06 = (i) => visto("K06", i);

const NUOVE = [
  {
    da: k05(1), sessione: "K05", dimensione: "pagamenti-stripe", severita: "grave",
    titolo: "Chi cancella l'account mentre sta pagando con la carta viene addebitato, ma l'ordine non nasce",
    impatto: "Soldi presi senza ordine, senza rimborso automatico e senza un recapito per restituirli.",
    fix: "La guardia della cancellazione conta anche i carrelli in pagamento (pending_checkouts PENDING non scaduti), oppure la cassa con carta rifiuta chi ha chiesto la cancellazione (deletion_requested_at).",
    riletto: `${RILETTO}: lib/account/cancellazione.ts non legge pending_checkouts, app/api/stripe/checkout/route.ts non guarda deletion_requested_at, migrations/042_multi_seller_checkout.sql:30 ha buyer_id ON DELETE CASCADE, lib/stripe/webhook/ordini.ts:109 lancia «pending_checkout non trovato».`,
  },
  {
    da: k05(4), sessione: "K05", dimensione: "qa-flussi", severita: "minore",
    titolo: "Un ordine in contanti fatto proprio mentre l'account si cancella perde l'indirizzo di consegna",
    impatto: "Il fattorino non sa dove portare quell'ordine. Succede solo in una finestra di pochi secondi.",
    fix: "Controllo degli ordini aperti e azzeramento dei dati di consegna nella stessa transazione, con la funzione SQL proposta nella voce «Chi chiede di cancellare l'account resta col profilo svuotato e l'account ancora vivo».",
    riletto: `${RILETTO}: la lettura degli ordini aperti (①bis R15-002, lib/account/cancellazione.ts:1451) e la scrittura che azzera i dati di consegna sono due passi separati.`,
  },
];

const AVVERTENZE = [
  {
    titolo: "Un voto detto senza la parola «Google» passa il controllo comune delle frasi",
    segno: "Collaudo del 4/12 (K06)",
    testo: `Collaudo del 4/12 (K06), sul tentativo di R13 bocciato e mai arrivato sul sito (${RILETTO}: in lib/agenzia/rapporto.ts non c'è SEGNALE_DI_VOTO). Da non ripetere: ${k06(0).testo} Lasciava ancora passare: ${k06(1).testo}`,
  },
  {
    titolo: "Il nome del locale si toglie anche dentro altre parole prima del controllo dei nomi di persona",
    segno: "Collaudo del 4/12 (K06)",
    testo: `Collaudo del 4/12 (K06), sul tentativo di R13 bocciato e mai arrivato sul sito (${RILETTO}: lib/agenzia/nomi-di-persona.ts è fermo al 28/11). Da non ripetere: ${k06(3).testo}`,
  },
];

const CONTATORE = { bloccante: "bloccanti", grave: "gravi", minore: "minori" };
const reg = JSON.parse(readFileSync(REGISTRO, "utf8"));
const perChiave = new Set(reg.problemi.map((v) => chiaveProblema(v)));
const esito = { scritte: [], gia_presenti: [], avvertenze: [], avvertenze_gia_presenti: [], mancanti: [] };

for (const n of NUOVE) {
  const voce = {
    dimensione: n.dimensione,
    reparto: REPARTI_MARKETPLACE[n.dimensione],
    titolo: n.titolo,
    severita: n.severita,
    file: n.da.file,
    descrizione: n.da.testo,
    impatto: n.impatto,
    fix: n.fix,
    fonte: `nato dal collaudo 2026-12-04-duecento · ${n.sessione} (${n.da.nato_come}; ${n.da.nato_da}) · recuperato il 2026-12-06 dal campo «difetti_nuovi_visti»`,
    stato: "aperto",
    riverifica_06_12: n.riletto,
  };
  const k = chiaveProblema(voce);
  if (perChiave.has(k)) { esito.gia_presenti.push(n.titolo); continue; }
  reg.problemi.push(voce);
  perChiave.add(k);
  reg.meta.findings = (reg.meta.findings ?? 0) + 1;
  reg.meta[CONTATORE[n.severita]] = (reg.meta[CONTATORE[n.severita]] ?? 0) + 1;
  esito.scritte.push(`${n.severita} · ${n.titolo}`);
}

for (const a of AVVERTENZE) {
  const v = reg.problemi.find((x) => x.titolo === a.titolo && x.stato === "aperto");
  if (!v) { esito.mancanti.push(a.titolo); continue; }
  if ((v.descrizione ?? "").includes(a.segno)) { esito.avvertenze_gia_presenti.push(a.titolo); continue; }
  v.descrizione = `${(v.descrizione ?? "").trimEnd()}\n\n${a.testo}`;
  esito.avvertenze.push(a.titolo);
}

if (esito.scritte.length || esito.avvertenze.length) {
  reg.meta.aggiornato = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short" }).format(new Date());
  if (!PROVA && !scriviJsonAtomico(REGISTRO, reg)) { console.error("❌ il registro non è stato scritto (freno della memoria o guardia della copertura)"); process.exit(1); }
}
console.log(JSON.stringify({ prova: PROVA, ...esito, meta: reg.meta, voci: reg.problemi.length }, null, 1));
if (esito.mancanti.length) process.exit(1);
