/**
 * GLI ALLEGATI DELLA CHAT DELL'UFFICIO (Nicola, 10/12/2026: «aggiungi anche la possibilità di allegare foto o file,
 * così sono più veloce»).
 *
 * Il viaggio: il telefono prepara il file (la foto rimpicciolita a JPEG, il testo letto, il PDF così com'è), il
 * Pannello lo controlla qui e lo passa a n8n insieme al compito («28 · Compito dall'Ufficio» → «90b · Chiedi all'AD»),
 * n8n lo salva nella sua tabella «Allegati per l'AD» e l'AD lo scarica con un gettone. Nella coda (la tabella `lavori`)
 * va SOLO il nome del file, in una riga prima del compito: mai il contenuto.
 *
 * I tetti stanno sotto quelli di n8n (flussi/chiedi-all-ad/codice/allegati-lavoro.js) e sotto i 4,5 MB che Vercel
 * accetta in una richiesta: sopra, il compito non partirebbe e Nicola non saprebbe perché. Funzioni pure, provate in
 * lib/ufficio-allegati.test.mts.
 */

export type AllegatoInviato =
  | { nome: string; tipo: "immagine"; mime: "image/jpeg" | "image/png" | "image/webp"; base64: string }
  | { nome: string; tipo: "documento"; mime: "application/pdf"; base64: string }
  | { nome: string; tipo: "testo"; contenuto: string };

export const MAX_ALLEGATI = 4;
/** byte di una foto dopo averla decodificata: n8n ne accetta fino a 1.536 KB */
export const MAX_IMMAGINE = 1_500 * 1024;
/** byte di un PDF: n8n (dal 10/12/2026) ne accetta fino a 2.560 KB */
export const MAX_DOCUMENTO = 2_500 * 1024;
/** byte di un file di testo: n8n ne accetta fino a 512 KB */
export const MAX_TESTO_ALLEGATO = 200 * 1024;
/** caratteri di tutti gli allegati insieme (base64 e testo): resta spazio per il compito sotto i 4,5 MB di Vercel */
export const MAX_TOTALE = 3_600 * 1024;
export const MAX_NOME = 80;

/** La riga, prima del compito, che dice quali file ha allegato Nicola. Solo i nomi. */
export const RIGA_ALLEGATI = "Allegati di Nicola: ";
const SEPARA_NOMI = " · ";

const MIME_IMMAGINE = ["image/jpeg", "image/png", "image/webp"] as const;
// I primi byte dicono che cosa è davvero il file, come in n8n: un «png» deve cominciare come un png.
const FIRME: Record<string, number[]> = {
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  "image/webp": [0x52, 0x49, 0x46, 0x46],
  "application/pdf": [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
};
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

const byteUtf8 = (s: string) => new TextEncoder().encode(s).length;
const byteDaBase64 = (b: string) => Math.floor((b.length * 3) / 4) - (b.endsWith("==") ? 2 : b.endsWith("=") ? 1 : 0);

function primiByte(b64: string): number[] {
  const pezzo = b64.slice(0, 24);
  const bin = typeof atob === "function" ? atob(pezzo) : Buffer.from(pezzo, "base64").toString("binary");
  return Array.from(bin, (c) => c.charCodeAt(0));
}

function eDelTipo(b64: string, mime: string): boolean {
  const b = primiByte(b64);
  const firma = FIRME[mime];
  if (!firma || !firma.every((x, i) => b[i] === x)) return false;
  return mime !== "image/webp" || String.fromCharCode(...b.slice(8, 12)) === "WEBP";
}

/**
 * Il nome come lo vedono l'AD e la chat: una riga sola, senza caratteri di controllo né il separatore dei nomi,
 * al massimo MAX_NOME lettere (l'estensione resta).
 */
export function nomePulito(grezzo: unknown): string {
  const s = String(grezzo ?? "")
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, " ")
    .replace(/[·«»]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  const lettere = Array.from(s);
  if (lettere.length <= MAX_NOME) return s;
  const est = /\.[A-Za-z0-9]{1,5}$/.exec(s)?.[0] ?? "";
  return lettere.slice(0, MAX_NOME - est.length - 1).join("").trimEnd() + "…" + est;
}

export type ControlloAllegati = { ok: true; allegati: AllegatoInviato[] } | { ok: false; errore: string };

/**
 * Controlla gli allegati arrivati dal telefono. Niente si tronca in silenzio: sopra un tetto il compito non parte
 * e il motivo è scritto in parole. `undefined`/`null`/[] = nessun allegato.
 */
export function controllaAllegati(grezzi: unknown): ControlloAllegati {
  if (grezzi == null) return { ok: true, allegati: [] };
  if (!Array.isArray(grezzi)) return { ok: false, errore: "Gli allegati non sono leggibili: riprova ad allegarli." };
  if (grezzi.length > MAX_ALLEGATI) return { ok: false, errore: `Puoi allegare al massimo ${MAX_ALLEGATI} file per messaggio: ne hai messi ${grezzi.length}.` };
  const allegati: AllegatoInviato[] = [];
  let totale = 0;
  const nomi = new Set<string>();
  for (const g of grezzi) {
    const a = (g && typeof g === "object" ? g : {}) as Record<string, unknown>;
    const base = nomePulito(a.nome);
    if (!base) return { ok: false, errore: "Un allegato non ha il nome: riprova ad allegarlo." };
    // Due file con lo stesso nome (due foto «image.jpg» dal telefono): l'AD li deve poter distinguere. Il numero va sul
    // nome già pulito: rifare il taglio potrebbe toglierlo, e il giro non finirebbe più.
    let nome = base;
    for (let n = 2; nomi.has(nome); n++) nome = base.replace(/(\.[A-Za-z0-9]{1,5})?$/, ` (${n})$1`);
    nomi.add(nome);
    if (a.tipo === "testo") {
      const contenuto = typeof a.contenuto === "string" ? a.contenuto : "";
      if (!contenuto.trim()) return { ok: false, errore: `«${nome}» è vuoto.` };
      const byte = byteUtf8(contenuto);
      if (byte > MAX_TESTO_ALLEGATO) return { ok: false, errore: `«${nome}» è troppo lungo (${Math.ceil(byte / 1024)} KB): il massimo per un file di testo è ${MAX_TESTO_ALLEGATO / 1024} KB.` };
      totale += contenuto.length;
      allegati.push({ nome, tipo: "testo", contenuto });
      continue;
    }
    if (a.tipo !== "immagine" && a.tipo !== "documento") return { ok: false, errore: `«${nome}»: questo tipo di file non passa. Puoi allegare foto, PDF e file di testo.` };
    const base64 = typeof a.base64 === "string" ? a.base64.replace(/\s+/g, "") : "";
    const mime = String(a.mime ?? "").toLowerCase();
    if (!base64 || base64.length % 4 !== 0 || !BASE64.test(base64)) return { ok: false, errore: `«${nome}» non si legge: riprova ad allegarlo.` };
    const byte = byteDaBase64(base64);
    if (a.tipo === "immagine") {
      if (!(MIME_IMMAGINE as readonly string[]).includes(mime)) return { ok: false, errore: `«${nome}»: le foto passano in JPEG, PNG o WebP.` };
      if (byte > MAX_IMMAGINE) return { ok: false, errore: `«${nome}» è troppo grande (${Math.ceil(byte / 1024)} KB): il massimo per una foto è ${MAX_IMMAGINE / 1024} KB.` };
    } else {
      if (mime !== "application/pdf") return { ok: false, errore: `«${nome}»: dei documenti passano solo i PDF.` };
      if (byte > MAX_DOCUMENTO) return { ok: false, errore: `«${nome}» è troppo grande (${(byte / 1024 / 1024).toFixed(1)} MB): il massimo per un PDF è ${(MAX_DOCUMENTO / 1024 / 1024).toFixed(1)} MB.` };
    }
    if (!eDelTipo(base64, mime)) return { ok: false, errore: `«${nome}» non è davvero ${a.tipo === "immagine" ? "una foto" : "un PDF"}: riprova con un altro file.` };
    totale += base64.length;
    allegati.push(a.tipo === "immagine" ? { nome, tipo: "immagine", mime: mime as (typeof MIME_IMMAGINE)[number], base64 } : { nome, tipo: "documento", mime: "application/pdf", base64 });
  }
  if (totale > MAX_TOTALE) return { ok: false, errore: `Gli allegati insieme sono troppo grandi (${(totale / 1024 / 1024).toFixed(1)} MB): il massimo è ${(MAX_TOTALE / 1024 / 1024).toFixed(1)} MB. Togline uno.` };
  return { ok: true, allegati };
}

/** La riga dei nomi, da mettere nella testa della richiesta (prima di «Il compito:»). */
export const rigaAllegati = (nomi: readonly string[]): string => (nomi.length ? `${RIGA_ALLEGATI}${nomi.join(SEPARA_NOMI)}` : "");

/** I nomi degli allegati scritti nella testa di una richiesta. Il testo di Nicola, dopo «Il compito:», non conta. */
export function allegatiDi(richiesta: string): string[] {
  const i = richiesta.indexOf("\n\nIl compito:\n");
  const testa = i >= 0 ? richiesta.slice(0, i) : richiesta;
  const m = new RegExp(`\\n${RIGA_ALLEGATI}([^\\n]+)(?:\\n|$)`).exec(testa);
  return m ? m[1].split(SEPARA_NOMI).map((s) => s.trim()).filter(Boolean) : [];
}

/**
 * Un flusso 28 di prima del 10/12/2026 prende il compito ma lascia cadere gli allegati senza dirlo. Se n8n non conferma
 * di averli passati tutti, la chat lo scrive: Nicola non deve credere che la foto sia arrivata. Vuoto = tutto a posto.
 */
export function avvisoAllegatiPersi(mandati: number, confermati: number | null): string {
  if (mandati <= 0 || confermati === mandati) return "";
  return confermati == null || confermati === 0
    ? "Gli allegati non sono arrivati all'AD: il flusso di n8n non è ancora aggiornato. Lavora solo sul testo."
    : `All'AD sono arrivati ${confermati} allegati su ${mandati}: il flusso di n8n ne ha lasciato cadere qualcuno.`;
}
