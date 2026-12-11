// Parser condiviso della coda "AZIONI-IN-ATTESA.md".
// Il giro/i senior accodano le azioni 🟡/🔴 in DUE formati che convivono nel file:
//   1) righe-tabella a 8 colonne  | # | Data e ora | Reparto | Azione | Colore | Contenuto | Canale | Stato |
//   2) blocchi sezione ## / ###   (heading con data·@reparto·titolo + corpo con 🔴/🟡 e "IN ATTESA DI FIRMA")
// Questo parser li copre ENTRAMBI, così "Da firmare" (Plancia) e "Da fare" (corsia Azioni) leggono
// l'unica fonte reale e nessuna azione resta invisibile.

// Import relativo e non `@/lib/format`: l'alias lo risolve solo Next, quindi finché c'era questo
// file — 300 righe che decidono cosa Nicola vede nella coda — non poteva avere UNA prova. È così
// che il difetto della mezza emoji è vissuto indisturbato. Stessa forma di `lavori-gruppo.ts`.
// L'estensione è esplicita di proposito: è così che un test di `cervello/test/` può caricare questo
// modulo con Node senza compilarlo prima. Senza, il filtro dei titoli resta una cosa che solo il
// sito sa eseguire — e nessuna prova può toccarlo. (È la convenzione già seguita da nav.ts,
// salto-azione.ts, freschezza-intelligence.ts.)
import { comeTesto } from "./format.ts";
// AR-411 — l'identità della card (id stabile, codice pronunciabile, lettura dell'intestazione) vive in
// UN modulo solo, lo stesso che importa l'esecutore in cervello/consenso-azione.mjs. Prima erano due
// copie tenute uguali a mano, e l'id nasceva dal testo del titolo: un ritocco e la card diventava
// un'altra, con la firma di Nicola rimasta appesa al vecchio id.
import { DATA_RE, cartelliniDoppi, celleCard, codiceAzione, idCard, parseHeading } from "./identita-card.mjs";
export { codiceAzione };

export type AzioneAttesa = {
  numero: string;
  // 🔢 Il numero FISSO della card, chiesto da Nicola (13/8): scritto nel file come «#41 — Titolo»,
  // assegnato per ordine di nascita e mai riusato. È l'identificatore che Nicola legge e pronuncia
  // («ok 41»). Vuoto per le card vecchie non ancora numerate: lì la UI ripiega sul codice #A42.
  cartellino: string;
  data: string;
  reparto: string;
  azione: string;
  colore: string;
  livello: "verde" | "giallo" | "rosso" | "?";
  contenuto: string;
  canale: string;
  stato: string;
  inAttesa: boolean;
  // Spiegazione specifica scritta dal senior (opzionale): cosa cambia nel mondo reale
  // e cosa succede dopo se va bene. Se vuote, il Pannello usa i testi per-reparto.
  cambia: string;
  seguito: string;
  // 🔗 Origine: la casella DA CUI è nata l'azione (es. "difetto:AR-001", "domanda:<id>",
  // "sentinella:<id>", "mossa:<n>"). Il giro la scrive come tag {origine:TIPO:ID} nell'azione.
  // Vuota se l'azione non dichiara un'origine.
  origine: string;
};

export function livelloDi(c: string): AzioneAttesa["livello"] {
  // Nel dubbio sale di colore: il più restrittivo presente vince (regola d'oro).
  if (c.includes("🔴")) return "rosso";
  if (c.includes("🟡")) return "giallo";
  if (c.includes("🟢")) return "verde";
  return "?";
}

// Tag {origine:TIPO:ID} che il giro mette nell'azione per legarla alla casella d'origine.
const ORIGINE_RE = /\{\s*origine\s*:\s*([^}]+?)\s*\}/i;
export function estraiOrigine(s: string): string {
  const m = (s || "").match(ORIGINE_RE);
  return m ? m[1].trim() : "";
}
function senzaOrigine(s: string): string {
  return (s || "")
    .replace(ORIGINE_RE, "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[^\S\n]{2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ✍️ Pulizia UMANA del titolo mostrato (regola cervello/scrittura-umana.md, mossa 2): toglie dal
// TITOLO le sigle interne (AR-004, #59/#16.2), gli ID tecnici (phc_…, chiavi Stripe, numeri-ordine
// lunghi), i path di file (…​.mjs/.env) e i numeri-comando (SQL 107). NON tocca: prezzi, %, telefoni,
// date, nomi, né il codice-casella #A42 (lettera+cifre, che il Pannello mostra apposta). È SOLO per
// la visualizzazione: l'identità della card la decide `idCard` (identita-card.mjs) — dal numero fisso
// per le card nuove, dal titolo grezzo per quelle nate prima — e il "Contenuto" coi dettagli tecnici
// precisi resta intatto per chi esegue.
// Slug interni accodati dal worker (#ritiro-pq-vp17-checkin, #burn-mensile-runway…).
// NON tocca i codici-casella del Pannello (#A42 = lettera maiuscola + 2 cifre).
const SLUG_INTERNO_RE = /#(?=[a-z])[a-z0-9-]+\b/gi;

export function pulisciTitolo(s: string): string {
  let t = s || "";
  // Via il carattere di sostituzione U+FFFD («�»): mojibake da emoji corrotte in
  // memoria (es. «🟢�» in AZIONI-IN-ATTESA). Prima di tutto, così non resta orfano.
  t = t.replace(/�/g, "");
  t = t.replace(/^[\s🟢🟡🔴🩻🛡️🔎📣🚀🚨🐙✍️💶🧾⏳◇◈]*\s*/u, "");
  // Formato worker «#slug-interno — Titolo umano · meta»: tieni solo la parte umana.
  const dopoSlug = t.match(/^#\S+\s*[—–-]\s*(.+)$/);
  if (dopoSlug) t = dopoSlug[1];
  t = t.replace(/\b(?:phc|phx|pi|cs|re|ch|cus|sub|acct|evt|prod|price|seti|pm)_[A-Za-z0-9]{6,}\b/g, "");
  t = t.replace(/\bSQL\s?\d+\b/gi, "");
  t = t.replace(/\bAR-\d+\b/g, "");
  t = t.replace(/#\d+(?:\.\d+)?\b/g, ""); // #59, #16.2 sì; #A42 (lettera dopo #) NO
  t = t.replace(SLUG_INTERNO_RE, "");
  t = t.replace(/\b[\w./@-]+\.(?:mjs|tsx?|jsx?|sh|json|env|sql|md|css|patch|png|webp)(?::\d+)?\b/gi, "");
  t = t.replace(/\b(?:cervello|pannello|consegne|creativi|src|MyCity-Vault)\/[\w./@-]+/g, "");
  t = t.replace(/\b\d{7,}\b/g, ""); // ID/ordini lunghi, non prezzi/telefoni
  // Meta di coda («⏳ accodata 2026-07-14 11:07») non va nel titolo visibile.
  t = t.replace(/[·|]\s*⏳?\s*accod(?:at[oa]|ata)\s+\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?/gi, "");
  t = t.replace(/\s*=\s*(?=[·,;:)\]]|$)/g, ""); // "= " orfano dopo un codice tolto
  t = t.replace(/\(\s*[·,;:\-–—.]*\s*\)/g, "");
  t = t.replace(/\[\s*\]/g, "");
  t = t.replace(/\s*·\s*(?=·|$)/g, " ");
  t = t.replace(/\s{2,}/g, " ");
  t = t.replace(/^\s*[·|:\-–—]+\s*/, "");
  t = t.replace(/\s*[·|:\-–—]+\s*$/, "");
  return t.trim() || (s || "").trim(); // se per assurdo svuota tutto, tieni l'originale
}

// Gergo da NON mostrare a Nicola nell'anteprima sotto il titolo (resta nel testo completo).
const GERGO_ANTEPRIMA_RE =
  /\b(?:anti-?churn|scan REST|REST\s*→|playbook|sentinella|north\s*star|0→1|payout-test|\.mjs\b|consegne\/|creativi\/|MyCity-Vault\/|phc_|report:\s*[`']?\S+\/)/i;

function soloRiferimentoFile(s: string): boolean {
  return /^(consegne|creativi)\/\S+(\s*\([^)]*\))?$/.test(s.trim());
}

/** Anteprima leggibile sotto il titolo: se il corpo è gergo tecnico, mostra «Cosa cambia». */
// `unknown` come nella radiografia: questi campi li scrive un agente, non un form. Un elenco al
// posto di una frase faceva esplodere `.replace`/`.trim` e spegneva la sezione (27/07/2026).
export function anteprimaAzione(opts: { perche?: unknown; cambia?: unknown; seguito?: unknown }): string | null {
  const p = comeTesto(opts.perche).replace(/^>\s*/, "").trim();
  if (!p || soloRiferimentoFile(p)) return null;
  const cambia = comeTesto(opts.cambia).trim();
  if (GERGO_ANTEPRIMA_RE.test(p)) return cambia || null;
  // Prima frase utile, senza path/backtick residui.
  const pulito = p
    .replace(/\b[\w./@-]+\.(?:mjs|tsx?|jsx?|sh|json|env|sql|md|css)(?::\d+)?\b/gi, "")
    .replace(/\b(?:consegne|creativi|MyCity-Vault)\/[\w./@-]+/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (!pulito || GERGO_ANTEPRIMA_RE.test(pulito)) return cambia || null;
  const frase = pulito.split(/(?<=[.!?])\s+/)[0] || pulito;
  return frase.length > 280 ? frase.slice(0, 277) + "…" : frase;
}

// Etichetta completa «#codice — nome» richiesta da Nicola: codice e nome SEMPRE insieme, mai il
// solo codice. Usala dove serve una stringa unica (es. testo parlato, tooltip); nella UI le due
// parti si stilizzano separate ma restano sulla stessa riga.
export function etichettaCasella(id: string, nome: string): string {
  return `${codiceAzione(id)} — ${nome}`.trim();
}

// 🔢 Il numero che Nicola VEDE sulla card (13/8: «cambia il codice con il numero semplice»).
// Le card numerate mostrano il loro «#41»; le poche senza numero ripiegano sul codice #A42,
// così nessuna casella resta senza nome pronunciabile.
export function numeroCard(a: Pick<AzioneAttesa, "cartellino" | "numero">): string {
  return a.cartellino ? `#${a.cartellino}` : codiceAzione(a.numero);
}

// 📅 Le card in ordine: numero più alto (= più recente) in alto. Le card senza numero scendono
// sotto, ordinate per data quando c'è. Copia ordinata, non muta l'input.
export function ordinaCoda<T extends Pick<AzioneAttesa, "cartellino" | "data">>(azioni: T[]): T[] {
  return [...azioni].sort((a, b) => {
    const na = a.cartellino ? Number(a.cartellino) : NaN;
    const nb = b.cartellino ? Number(b.cartellino) : NaN;
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return nb - na;
    if (!Number.isNaN(na)) return -1;
    if (!Number.isNaN(nb)) return 1;
    return (b.data || "").localeCompare(a.data || "");
  });
}

// Una heading `##`/`###` è PURA DOCUMENTAZIONE (NON un'azione) se non porta alcun segnale d'azione:
//   • nell'heading: una data, un @reparto o un semaforo 🟢🟡🔴, OPPURE
//   • nel corpo: un campo Stato:/Colore:, "in attesa", "via libera", "data proposta", "pronto"
//     o una checkbox 🔴/🟡 da firmare.
// Le sezioni-manuale della coda ("## Come approvare", "## Coda") non hanno né l'uno né l'altro:
// così NON diventano più card fantasma con "Canale non indicato". Le azioni vere (heading con
// data/@reparto/semaforo, o corpo con Stato:/Colore:/"in attesa") restano tutte.
function isSezioneDocumentazione(heading: string, blocco: string): boolean {
  const h = heading.replace(/^#{2,3}\s+/, "");
  const headingHaSegnale = DATA_RE.test(h) || /@[a-z0-9-]/i.test(h) || /[🟢🟡🔴]/.test(h);
  const corpoHaSegnale =
    /\b(in attesa|via libera|data proposta|pronto)\b/i.test(blocco) ||
    /^[\s>*\-]*\*{0,2}(stato|colore)\*{0,2}\s*:/im.test(blocco) ||
    /\[\s*\]\s*[🔴🟡🟢]/.test(blocco);
  return !headingHaSegnale && !corpoHaSegnale;
}

// Una sezione conta come "in attesa" se contiene 🟡/🔴 e NON è dichiarata FATTA.
// IMPORTANTE: una ✅ nel CORPO (spunta di una pre-condizione) NON deve scartare l'azione: conta lo STATO
// esplicito. Se c'è "in attesa (di firma)" → è in attesa; "fatta" solo se una riga Stato: lo dichiara.
function inAttesaSezione(blocco: string): boolean {
  if (!/🟡|🔴/.test(blocco)) return false;
  if (/in attesa( di firma)?/i.test(blocco)) return true;
  const fatta = blocco
    .split("\n")
    .some((r) => /^[\s>*\-]*\*{0,2}stato\*{0,2}\s*:.*(✅|\bFATTO\b|\bMERGED\b)/i.test(r));
  return !fatta;
}

// Estrae da un blocco-sezione il valore di un campo etichettato (es. "Cosa cambia: ...").
// Accetta le righe anche con prefissi markdown (- , >, **) e si ferma alla prima riga utile.
function campo(blocco: string, etichette: string[]): string {
  for (const raw of blocco.split("\n")) {
    const line = raw.replace(/^[\s>*\-]+/, "").replace(/\*\*/g, "").trim();
    for (const et of etichette) {
      const m = line.match(new RegExp("^" + et + "\\s*:\\s*(.+)$", "i"));
      if (m && m[1].trim()) return m[1].trim();
    }
  }
  return "";
}

// Le righe-tabella: 8 colonne obbligatorie + 2 OPZIONALI (Cosa cambia · Se va bene).
function parseTabella(md: string, doppi: Set<string>): AzioneAttesa[] {
  const out: AzioneAttesa[] = [];
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    // Stessa regola del modulo d'identità: 8 celle e un numero in testa (salta intestazione e separatori).
    const cells = celleCard(line);
    if (!cells) continue;
    const rigaNum = cells[0];
    const stato = cells[7];
    const origine = estraiOrigine(line);
    const data = cells[1];
    const reparto = cells[2];
    const azioneRaw = senzaOrigine(cells[3]);
    // BUG #6 (radiografia 2026-07-03): la chiave decisione `azione:<id>` deve agganciarsi al
    // CONTENUTO, non al numero di riga posizionale (che il giro rinumera). Usa lo stesso id STABILE
    // delle sezioni così un'azione nuova non eredita lo stato «fatta/rifiutata» di una vecchia.
    // AR-411: l'id lo decide `idCard` — dal numero della prima colonna per le card nuove, dal titolo
    // GREZZO per quelle nate prima del ponte; il display è ripulito.
    out.push({
      numero: idCard({ data, reparto, titolo: azioneRaw, cartellino: rigaNum }, doppi),
      // La prima colonna È il numero della card, nello stesso spazio dei blocchi `###`:
      // due card diverse non possono portare lo stesso numero, o «ok 20» diventa ambiguo.
      cartellino: rigaNum,
      data,
      reparto,
      azione: pulisciTitolo(azioneRaw),
      colore: cells[4],
      livello: livelloDi(cells[4]),
      contenuto: senzaOrigine(cells[5]),
      canale: cells[6],
      stato,
      inAttesa: /attesa/i.test(stato),
      cambia: cells[8] || "",
      seguito: cells[9] || "",
      origine,
    });
  }
  return out;
}

// I blocchi sezione ## / ### (formato libero dei senior).
function parseSezioni(md: string, doppi: Set<string>): AzioneAttesa[] {
  const out: AzioneAttesa[] = [];
  const righe = md.split("\n");
  let cur: { heading: string; corpo: string[] } | null = null;
  const chiudi = () => {
    if (!cur) return;
    const blocco = cur.heading + "\n" + cur.corpo.join("\n");
    if (inAttesaSezione(blocco) && !isSezioneDocumentazione(cur.heading, blocco)) {
      const { data, reparto, titolo, cartellino } = parseHeading(cur.heading);
      const colore = /🔴/.test(blocco) ? "🔴" : "🟡";
      const origine = estraiOrigine(blocco) || campo(blocco, ["origine", "nato da"]);
      out.push({
        numero: idCard({ data, reparto, titolo, cartellino }, doppi),
        cartellino,
        data,
        reparto,
        azione: pulisciTitolo(senzaOrigine(titolo)),
        colore,
        livello: livelloDi(colore),
        // Corpo completo della sezione (non solo la prima riga): serve il quadro intero in card.
        contenuto: senzaOrigine(cur.corpo.join("\n").trim()),
        canale: campo(blocco, ["canale", "mani"]),
        stato: "in attesa",
        inAttesa: true,
        cambia: campo(blocco, ["cosa cambia", "cambia", "conseguenza", "effetto atteso", "effetto atteso kpi"]),
        seguito: campo(blocco, ["se va bene", "seguito", "via libera"]),
        origine,
      });
    }
    cur = null;
  };
  for (const raw of righe) {
    if (/^#{2,3}\s+/.test(raw)) {
      chiudi();
      cur = { heading: raw, corpo: [] };
    } else if (cur && !/^\s*\|/.test(raw)) {
      // Le righe-tabella (|…|) sono già gestite da parseTabella: non le lasciamo
      // assorbire da una sezione, altrimenti "## Coda" ingoia l'intera tabella e
      // diventa una card fantasma piena di 🟡/🔴 e "in attesa".
      cur.corpo.push(raw);
    }
  }
  chiudi();
  return out;
}

/** Parsa l'intera coda: righe-tabella + sezioni ##/###. */
export function parseAzioniAttesa(md: string): AzioneAttesa[] {
  // Via i commenti HTML (contengono righe-esempio che non sono azioni vere).
  const pulito = md.replace(/<!--[\s\S]*?-->/g, "");
  // I numeri doppi si contano sul file INTERO (card chiuse comprese), come fa l'esecutore: così le
  // due metà arrivano allo stesso id anche se non scartano le stesse card.
  const doppi = cartelliniDoppi(md);
  const tabella = parseTabella(pulito, doppi);
  const sezioni = parseSezioni(pulito, doppi);
  return [...tabella, ...sezioni];
}
