#!/usr/bin/env node
/**
 * IL REGISTRO DELLE SVEGLIE DEI SENIOR (Nicola, 10/12/2026: «voglio che siano proprio tutti i senior che da soli si
 * accendono, si svegliano, vedono se il lavoro che possono fare lo possono fare adesso»).
 *
 * Per ognuno dei senior della squadra scrive quando si sveglia da solo: è il file che la porta
 * POST /api/ufficio/sveglia del Pannello legge per decidere chi svegliare (le regole: pannello/src/lib/ufficio/sveglia.ts).
 * Legge tre fonti e non ne inventa una quarta:
 *   - `pannello/src/lib/ufficio/squadra.json` → chi c'è (i 201 senior);
 *   - `cervello/sentinelle.md`, la tabella «Segnale | Soglia | Reparto | Azione | Colore» → le regole scritte;
 *   - le mappe qui sotto → i sensori che esistono davvero (i segnali del flusso 21 e i dati della caccia).
 *
 * Ogni senior ha tre sveglie attive: un passaggio caduto nel vuoto, un lavoro giallo o rosso trovato da lui e mai
 * preso, una promessa scaduta. In più, chi ha un sensore vero ha la sua sveglia sul segnale. Una riga della tabella
 * senza sensore diventa una sveglia «scritta»: la regola c'è, ma non sveglia nessuno finché il sensore non arriva.
 *
 * Il file esce sempre uguale (ordinato per nome, nessuna data dentro): due esecuzioni danno gli stessi byte, e
 * `--check` dice se il file nel repo è rimasto indietro rispetto alla squadra, alla tabella o alle mappe.
 *
 * Uso:  node cervello/sveglie-senior.mjs --scrivi      → scrive pannello/src/lib/ufficio/sveglie.json
 *       node cervello/sveglie-senior.mjs --check       → exit 1 se il file non è allineato (o non si genera)
 *       node cervello/sveglie-senior.mjs --riassunto   → in parole: quanti senior, quante sveglie, chi ha i segnali
 *       --file=<percorso>  confronta o scrive un altro file (serve alle prove)
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scriviTestoAtomico } from "./scrivi-json.mjs";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
export const PERCORSO_REGISTRO = "pannello/src/lib/ufficio/sveglie.json";
const PERCORSO_SQUADRA = "pannello/src/lib/ufficio/squadra.json";
const PERCORSO_SENTINELLE = "cervello/sentinelle.md";

/** Il gruppo di prova: lo stesso di PILOTA in pannello/src/lib/ufficio/sveglia.ts (la prova controlla che coincidano). */
export const PILOTA = ["operations", "customer-success", "account-negozi", "onboarding-negozi", "crm-lifecycle", "operatore-automazioni", "release-manager"];

const TESTI_COLORE = {
  verde: { da_solo: "lo fa e scrive com'è andata.", per_firma: "niente, finché resta un lavoro che si può disfare." },
  giallo: { da_solo: "lo fa e lo dice subito nella risposta.", per_firma: "quello che tocca clienti, negozi, soldi o legale." },
  rosso: { da_solo: "analisi, bozze e proposte.", per_firma: "l'azione stessa: la prepara completa e aspetta la firma." },
};

/**
 * Le tre sveglie che ha ogni senior. Il colore qui è il minimo che sveglia: il colore vero è quello del lavoro.
 */
export const PER_TUTTI = [
  {
    id: "passaggio",
    fonte: "passaggio",
    colore: "giallo",
    segnale: "un collega ti ha passato un lavoro nel registro della squadra e da allora nessuno l'ha raccolto",
    fa: "raccoglie il lavoro passato e lo porta avanti.",
    da_solo: "rilegge il passaggio, fa analisi e bozze, scrive nel registro che l'ha raccolto.",
    per_firma: "quello che tocca clienti, negozi, soldi o legale.",
  },
  {
    id: "lavoro-trovato",
    fonte: "lavoro-trovato",
    colore: "giallo",
    segnale: "un lavoro giallo o rosso che hai trovato tu e che nessuno ha preso",
    fa: "fa il lavoro trovato, oppure dice perché non vale più.",
    da_solo: "analisi, bozze e proposte, consegnate finite.",
    per_firma: "quello che tocca clienti, negozi, soldi o legale.",
  },
  {
    id: "promessa-scaduta",
    fonte: "promessa-scaduta",
    colore: "giallo",
    segnale: "la data che hai promesso per un lavoro preso è passata e il lavoro non è chiuso",
    fa: "chiude il lavoro, oppure sposta la data dicendo perché.",
    da_solo: "finisce la parte che si può disfare e scrive la riga PRESO o CHIUSO.",
    per_firma: "quello che tocca clienti, negozi, soldi o legale.",
  },
];

/**
 * I segnali del flusso n8n «21 · Sentinella dei dati» (codice/valuta-sentinelle.js nel deposito N8N): un id, un senior.
 * Il colore è quello con cui il 21 li manda. `copre`: la riga della tabella di sentinelle.md che questo sensore rende
 * vera (null se la tabella non ce l'ha): quella riga non diventa una sveglia «scritta».
 */
export const DAI_SEGNALI = [
  {
    id: "ordini-fermi",
    senior: "operations",
    colore: "rosso",
    copre: null,
    segnale: "un ordine è fermo da troppe ore nello stesso stato (sentinella dei dati, flusso 21)",
    fa: "chiama il negozio, o il fattorino se l'ordine gli è già stato affidato, e fa ripartire l'ordine.",
    da_solo: "controlla l'ordine nei dati e prepara la telefonata e il messaggio al cliente.",
    per_firma: "il messaggio al cliente e ogni rimborso, preparati completi sotto «DA FIRMARE:».",
  },
  {
    id: "consegne-in-ritardo",
    senior: "operations",
    colore: "giallo",
    copre: "Ordine in ritardo / slot scaduto",
    segnale: "ordini oltre lo slot promesso e non ancora consegnati (sentinella dei dati, flusso 21)",
    fa: "sente il negozio o il fattorino e prepara l'avviso al cliente.",
    da_solo: "controlla gli ordini in ritardo nei dati e scrive le bozze.",
    per_firma: "l'avviso al cliente: tocca un cliente vero.",
  },
  {
    id: "carrelli",
    senior: "crm-lifecycle",
    colore: "giallo",
    copre: "Carrello abbandonato",
    segnale: "carrelli abbandonati da ore senza email di recupero (sentinella dei dati, flusso 21)",
    fa: "prepara l'email di recupero per i carrelli abbandonati.",
    da_solo: "legge i carrelli e scrive le bozze delle email.",
    per_firma: "l'invio delle email: tocca clienti veri.",
  },
  {
    id: "recensione-bassa",
    senior: "customer-success",
    colore: "giallo",
    copre: "Nuova recensione",
    segnale: "recensioni nuove con 1 o 2 stelle (sentinella dei dati, flusso 21)",
    fa: "prepara la risposta alla recensione e il recupero del cliente.",
    da_solo: "legge la recensione e l'ordine, scrive la bozza della risposta.",
    per_firma: "la risposta pubblica e il contatto col cliente.",
  },
  {
    id: "negozio-fermo",
    senior: "account-negozi",
    colore: "giallo",
    copre: "Negozio attivo in calo",
    segnale: "negozi approvati senza ordini da giorni (sentinella dei dati, flusso 21)",
    fa: "prepara una telefonata di controllo prima che il negozio molli.",
    da_solo: "guarda i numeri del negozio e scrive la traccia della telefonata.",
    per_firma: "il contatto col negozio.",
  },
  {
    id: "payout-fermo",
    senior: "finanza",
    colore: "rosso",
    copre: "Ordine pagato senza payout / payout fallito",
    segnale: "ordini pagati con carta e il negozio non ha ancora ricevuto i soldi (sentinella dei dati, flusso 21)",
    fa: "controlla i payout fermi e prepara la proposta di pagamento.",
    da_solo: "legge ordini e payout e scrive la proposta con importi e negozi.",
    per_firma: "il pagamento: lo firma Nicola.",
  },
  {
    id: "calo-ordini",
    senior: "analista",
    colore: "verde",
    copre: "Ordini oggi vs media 7g",
    segnale: "ordini delle ultime 24 ore molto sotto la media della settimana prima (sentinella dei dati, flusso 21)",
    fa: "cerca la causa del calo e scrive un mini-briefing.",
    da_solo: "tutta l'analisi.",
    per_firma: "niente: è un'analisi.",
  },
  {
    id: "marketplace-fermo",
    senior: "marketing",
    colore: "giallo",
    copre: null,
    segnale: "nessun ordine nuovo nel marketplace da giorni, a traguardi di 3, 7, 14 e 30 giorni (sentinella dei dati, flusso 21)",
    fa: "prepara una mossa a costo zero per arrivare al primo ordine pagato.",
    da_solo: "analisi e bozze della mossa.",
    per_firma: "ogni spesa e ogni messaggio pubblico.",
  },
  // L'INGRESSO UNICO (Nicola, 11/12/2026: «così è sicuro che ogni cosa che cambia viene subito notata»): due cambiamenti
  // che prima non guardava nessuno. Il primo lo manda il 28c, il secondo lo costruisce la rotta della sveglia.
  {
    id: "flusso-in-errore",
    senior: "operatore-automazioni",
    colore: "giallo",
    copre: "Flusso n8n finito in errore",
    segnale: "un flusso n8n ha un'esecuzione nuova finita in errore (28c, che legge le esecuzioni con la chiave di lettura)",
    fa: "guarda l'errore, dice cosa si è fermato e se si può riprendere senza rischi, e prepara la riparazione.",
    da_solo: "legge le esecuzioni e i flussi, scrive la diagnosi e la riparazione in un ramo.",
    per_firma: "ogni ricarica o riaccensione di un flusso vero, e ogni ripresa che rimanda messaggi o soldi.",
  },
  {
    id: "sito-cambiato",
    senior: "release-manager",
    colore: "giallo",
    copre: "Cambio entrato nel sito vero",
    segnale: "sono entrati nel sito vero dei cambi nuovi, una volta al giorno (la rotta della sveglia legge il ramo main di mycity su GitHub)",
    fa: "scrive le note di versione dei cambi entrati e controlla che si possa tornare indietro; il giro della notizia lo dice ai senior che c'entrano.",
    da_solo: "legge i cambi su GitHub, scrive le note e il piano per tornare indietro.",
    per_firma: "ogni ritorno indietro o pubblicazione: li fa Nicola.",
  },
];

/**
 * I senior che la caccia ai lavori sveglia dai dati del marketplace (`trovatiNeiDati` in lib/ufficio/caccia.ts).
 * La prova `lib/ufficio-sveglia.test.mts` fa girare la caccia con dati finti e controlla che ogni senior che esce
 * sia qui: se la caccia cambia senior, la prova diventa rossa.
 */
export const DAI_DATI = [
  {
    senior: "account-negozi",
    colore: "giallo",
    copre: null,
    segnale: "negozi fermi da almeno 14 giorni, o con gli ordini in calo di almeno il 40% sul mese prima (caccia ai lavori, dati del marketplace)",
    fa: "fa il check-in con i negozi fermi o in calo e ne capisce il perché.",
    da_solo: "guarda i numeri dei negozi e scrive la traccia del check-in.",
    per_firma: "il contatto coi negozi.",
  },
  {
    senior: "onboarding-negozi",
    colore: "giallo",
    copre: null,
    segnale: "negozi iscritti che non hanno mai ricevuto un ordine (caccia ai lavori, dati del marketplace)",
    fa: "capisce cosa manca alla vetrina e porta il negozio al primo ordine.",
    da_solo: "controlla la vetrina e scrive la lista di cosa manca.",
    per_firma: "il contatto col negozio.",
  },
  {
    senior: "customer-success",
    colore: "giallo",
    copre: null,
    segnale: "negozi con il voto medio delle recensioni sotto 3,5 su 5 (caccia ai lavori, dati del marketplace)",
    fa: "capisce cosa non è andato e prepara il recupero dei clienti scontenti.",
    da_solo: "legge le recensioni e scrive le bozze.",
    per_firma: "le risposte pubbliche e il contatto coi clienti.",
  },
  {
    senior: "operations",
    colore: "verde",
    copre: "Stock prodotto fresco",
    segnale: "prodotti a scorta zero nel catalogo (caccia ai lavori, dati del marketplace)",
    fa: "controlla i prodotti finiti e propone di nasconderli dalla vetrina.",
    da_solo: "la lista dei prodotti da nascondere.",
    per_firma: "niente: è una proposta.",
  },
];

const ORDINE_FONTE = { sentinella: 0, dati: 1, passaggio: 2, "lavoro-trovato": 3, "promessa-scaduta": 4, scritta: 5 };
const ORDINE_COLORE = { rosso: 0, giallo: 1, verde: 2 };

/** Toglie il markdown che in un file JSON non serve: grassetti e apici di codice. */
const pulito = (s) => String(s ?? "").replace(/\*\*/g, "").replace(/`/g, "").replace(/\s+/g, " ").trim();

/** «Ordini oggi vs media 7g» → «ordini-oggi-vs-media-7g», senza le parentesi, al massimo 40 caratteri. */
export function slug(s) {
  return pulito(s)
    // Le parentesi sono dettagli (il file che misura, l'esempio): nell'id non servono.
    .replace(/\([^()]*\)/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

/** Il colore più alto scritto in una cella: «🟢 pagella · 🟡 turno» → giallo. */
function coloreDellaCella(cella) {
  const t = String(cella ?? "");
  if (/🔴|\brosso\b/i.test(t)) return "rosso";
  if (/🟡|\bgiallo\b/i.test(t)) return "giallo";
  if (/🟢|\bverde\b/i.test(t)) return "verde";
  return null;
}

/**
 * Le righe della tabella «Segnale | Soglia | Reparto | Azione | Colore» di sentinelle.md. Le altre tabelle del file
 * (quelle nelle citazioni «>») non contano. Una riga che non ha cinque colonne o un colore è un errore: il generatore
 * si ferma invece di indovinare.
 */
export function leggiTabella(testo) {
  const righe = String(testo ?? "").split("\n");
  const inizio = righe.findIndex((r) => /^\|\s*Segnale\s*\|\s*Soglia\s*\|\s*Reparto\s*\|\s*Azione\s*\|\s*Colore\s*\|\s*$/.test(r.trim()));
  if (inizio < 0) throw new Error(`in ${PERCORSO_SENTINELLE} non trovo la tabella «Segnale | Soglia | Reparto | Azione | Colore»`);
  const fuori = [];
  for (let i = inizio + 2; i < righe.length; i++) {
    const r = righe[i].trim();
    if (!r.startsWith("|")) break;
    const celle = r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    if (celle.length !== 5) throw new Error(`${PERCORSO_SENTINELLE}, riga ${i + 1}: la tabella deve avere 5 colonne, qui ne ha ${celle.length}`);
    const [segnale, soglia, reparto, azione, cella] = celle;
    const colore = coloreDellaCella(cella);
    if (!colore) throw new Error(`${PERCORSO_SENTINELLE}, riga ${i + 1}: il colore «${cella}» non è rosso, giallo o verde`);
    const reparti = reparto
      .split("/")
      .map((x) => pulito(x).toLowerCase())
      .filter(Boolean);
    fuori.push({ riga: i + 1, segnale: pulito(segnale), soglia: pulito(soglia), reparti, azione: pulito(azione), colore });
  }
  if (!fuori.length) throw new Error(`la tabella di ${PERCORSO_SENTINELLE} è vuota`);
  return fuori;
}

/** I nomi della squadra, da squadra.json. */
export function leggiRoster(squadra) {
  const nomi = (squadra?.stanze ?? []).flatMap((s) => (s.membri ?? []).map((m) => m.nome));
  if (!nomi.length) throw new Error(`${PERCORSO_SQUADRA} non ha senior`);
  return [...new Set(nomi)].sort();
}

/**
 * Il registro: per ogni senior le sue sveglie, ordinate. Puro: riceve il roster e le righe della tabella.
 * Si ferma (eccezione) se una mappa cita un senior che non c'è, un id doppio, o una riga della tabella che non esiste più.
 */
export function generaRegistro({ roster, tabella }) {
  const squadra = new Set(roster);
  const errori = [];
  const ids = new Set();
  for (const s of DAI_SEGNALI) {
    if (!squadra.has(s.senior)) errori.push(`il segnale «${s.id}» va a «${s.senior}», che non è nella squadra`);
    if (ids.has(s.id)) errori.push(`il segnale «${s.id}» è scritto due volte nella mappa`);
    ids.add(s.id);
  }
  for (const d of DAI_DATI) if (!squadra.has(d.senior)) errori.push(`i dati della caccia vanno a «${d.senior}», che non è nella squadra`);
  // Le righe coperte da un sensore vero: devono esistere nella tabella e nominare lo stesso senior.
  const coperte = new Set();
  for (const m of [...DAI_SEGNALI, ...DAI_DATI].filter((x) => x.copre)) {
    const r = tabella.find((t) => t.segnale.startsWith(m.copre));
    if (!r) errori.push(`la mappa dice che «${m.id ?? m.senior}» copre la riga «${m.copre}», ma in ${PERCORSO_SENTINELLE} non c'è più`);
    else if (!r.reparti.includes(m.senior)) errori.push(`la riga «${m.copre}» di ${PERCORSO_SENTINELLE} è di «${r.reparti.join("/")}», non di «${m.senior}»`);
    else coperte.add(r.riga);
  }
  if (errori.length) throw new Error(errori.join("\n"));

  const voci = new Map(roster.map((n) => [n, []]));
  for (const n of roster) for (const p of PER_TUTTI) voci.get(n).push({ ...p, stato: "attiva" });
  for (const s of DAI_SEGNALI)
    voci.get(s.senior).push({ id: s.id, fonte: "sentinella", segnale: s.segnale, colore: s.colore, fa: s.fa, da_solo: s.da_solo, per_firma: s.per_firma, stato: "attiva" });
  for (const d of DAI_DATI)
    voci.get(d.senior).push({ id: "dati-marketplace", fonte: "dati", segnale: d.segnale, colore: d.colore, fa: d.fa, da_solo: d.da_solo, per_firma: d.per_firma, stato: "attiva" });
  const nonSenior = new Set();
  for (const r of tabella) {
    if (coperte.has(r.riga)) continue;
    for (const nome of r.reparti) {
      if (!squadra.has(nome)) {
        nonSenior.add(nome);
        continue;
      }
      const lista = voci.get(nome);
      let id = slug(r.segnale) || `riga-${r.riga}`;
      for (let k = 2; lista.some((x) => x.id === id); k++) id = `${slug(r.segnale).slice(0, 37)}-${k}`;
      lista.push({
        id,
        fonte: "scritta",
        segnale: `${r.segnale} (soglia: ${r.soglia})`,
        colore: r.colore,
        fa: `${r.azione.replace(/[.\s]+$/, "")}.`,
        ...TESTI_COLORE[r.colore],
        stato: "scritta",
      });
    }
  }
  const senior = roster.map((nome) => ({
    senior: nome,
    sveglie: voci
      .get(nome)
      .slice()
      .sort((a, b) => ORDINE_FONTE[a.fonte] - ORDINE_FONTE[b.fonte] || ORDINE_COLORE[a.colore] - ORDINE_COLORE[b.colore] || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map((s) => ({ id: s.id, fonte: s.fonte, segnale: s.segnale, colore: s.colore, fa: s.fa, da_solo: s.da_solo, per_firma: s.per_firma, stato: s.stato })),
  }));
  const tutte = senior.flatMap((v) => v.sveglie);
  return {
    registro: {
      _cosa_e:
        "Il registro delle sveglie dei senior: quando ognuno si sveglia da solo (regole in lib/ufficio/sveglia.ts). " +
        "Generato da cervello/sveglie-senior.mjs da squadra.json, dalla tabella di cervello/sentinelle.md e dalle mappe del generatore: non modificare a mano.",
      totale: senior.length,
      attive: tutte.filter((s) => s.stato === "attiva").length,
      scritte: tutte.filter((s) => s.stato === "scritta").length,
      senior,
    },
    nonSenior: [...nonSenior].sort(),
  };
}

/** Il testo del file: due esecuzioni danno gli stessi byte. */
export const testoRegistro = (registro) => `${JSON.stringify(registro, null, 2)}\n`;

/** Legge le fonti dal disco e genera. */
export function generaDaDisco(radice = RADICE) {
  const squadra = JSON.parse(readFileSync(join(radice, PERCORSO_SQUADRA), "utf8"));
  const tabella = leggiTabella(readFileSync(join(radice, PERCORSO_SENTINELLE), "utf8"));
  return generaRegistro({ roster: leggiRoster(squadra), tabella });
}

/** Il confronto col file: null se allineato, altrimenti il motivo in parole. */
export function confronta(atteso, presente) {
  if (presente == null) return "il file non c'è";
  if (presente === atteso) return null;
  let j = null;
  try {
    j = JSON.parse(presente);
  } catch {
    return "il file non è un JSON leggibile";
  }
  const a = JSON.parse(atteso);
  const nomiA = new Set(a.senior.map((v) => v.senior));
  const nomiP = new Set((j.senior ?? []).map((v) => v.senior));
  const mancano = [...nomiA].filter((n) => !nomiP.has(n));
  const inPiu = [...nomiP].filter((n) => !nomiA.has(n));
  if (mancano.length) return `mancano ${mancano.length} senior (per esempio ${mancano.slice(0, 3).join(", ")})`;
  if (inPiu.length) return `ci sono ${inPiu.length} senior che non sono nella squadra (per esempio ${inPiu.slice(0, 3).join(", ")})`;
  const diverso = a.senior.find((v, i) => JSON.stringify(v) !== JSON.stringify(j.senior[i]));
  return diverso ? `le sveglie di «${diverso.senior}» sono cambiate` : "il file è scritto in un'altra forma (spazi o ordine)";
}

export function riassunto({ registro, nonSenior }) {
  const tutte = registro.senior.flatMap((v) => v.sveglie.map((s) => ({ ...s, senior: v.senior })));
  const di = (fonte) => tutte.filter((s) => s.fonte === fonte && s.stato === "attiva");
  const segnali = di("sentinella");
  const dati = di("dati");
  const chiScritte = new Set(tutte.filter((s) => s.stato === "scritta").map((s) => s.senior));
  return [
    `La sveglia dei senior: ${registro.totale} senior nel registro.`,
    `Sveglie attive: ${registro.attive}. Sono le tre di tutti (passaggio, lavoro trovato, promessa scaduta: ${registro.totale * PER_TUTTI.length}), ` +
      `${segnali.length} sui segnali della sentinella e ${dati.length} sui dati della caccia.`,
    `Sveglie scritte: ${registro.scritte}, di ${chiScritte.size} senior. La regola c'è in ${PERCORSO_SENTINELLE}, il sensore no: non svegliano nessuno.`,
    `Chi si sveglia dai segnali della sentinella: ${segnali.map((s) => `${s.senior} (${s.id}, ${s.colore})`).join(", ")}.`,
    `Chi si sveglia dai dati del marketplace: ${dati.map((s) => `${s.senior} (${s.colore})`).join(", ")}.`,
    `Il gruppo di prova, l'unico che si sveglia finché n8n non chiama altri per nome: ${PILOTA.join(", ")}.`,
    nonSenior.length ? `Reparti della tabella che non sono senior della squadra, e quindi non hanno una sveglia: ${nonSenior.join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function main() {
  const argv = process.argv.slice(2);
  const fileArg = argv.find((a) => a.startsWith("--file="));
  const file = fileArg ? resolve(fileArg.slice("--file=".length)) : join(RADICE, PERCORSO_REGISTRO);
  let gen;
  try {
    gen = generaDaDisco();
  } catch (e) {
    console.error(`❌ Il registro delle sveglie non si genera:\n${e.message}`);
    process.exit(1);
  }
  const testo = testoRegistro(gen.registro);
  if (argv.includes("--scrivi")) {
    scriviTestoAtomico(file, testo);
    console.log(`✅ Scritto ${fileArg ? file : PERCORSO_REGISTRO}: ${gen.registro.totale} senior, ${gen.registro.attive} sveglie attive, ${gen.registro.scritte} scritte.`);
    return;
  }
  if (argv.includes("--check")) {
    const presente = existsSync(file) ? readFileSync(file, "utf8") : null;
    const motivo = confronta(testo, presente);
    if (motivo) {
      console.error(`❌ Il registro delle sveglie non è allineato: ${motivo}.\n   Rigeneralo con: node cervello/sveglie-senior.mjs --scrivi`);
      process.exit(1);
    }
    console.log(`✅ Il registro delle sveglie è allineato: ${gen.registro.totale} senior, ${gen.registro.attive} sveglie attive, ${gen.registro.scritte} scritte.`);
    return;
  }
  console.log(riassunto(gen));
}

/**
 * «Sono io il programma lanciato?» (D6 del collaudo): si confrontano i percorsi veri, risolti i link. Prima si confrontava
 * il testo: lanciato da un percorso con un link (o con spazi, che nell'URL diventano %20), il programma usciva 0 senza fare
 * niente, e un `--check` rosso passava per verde.
 */
function sonoIoIlLanciato() {
  if (!process.argv[1]) return false;
  // Un percorso che non si risolve (non dovrebbe capitare: Node l'ha appena aperto) si confronta così com'è, risolto.
  const vero = (p) => {
    try {
      return realpathSync(p);
    } catch {
      return resolve(p);
    }
  };
  return vero(process.argv[1]) === vero(fileURLToPath(import.meta.url));
}

if (sonoIoIlLanciato()) main();
