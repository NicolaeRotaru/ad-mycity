/**
 * Il file scelto sul telefono (o incollato, o trascinato) diventa un allegato pronto da mandare (lib/ufficio/allegati).
 *
 * - La foto si rimpicciolisce a JPEG, lato lungo al massimo 1.600 pixel: una foto del telefono pesa 3-6 MB e l'AD ne
 *   legge benissimo una da 300 KB. Va bene anche la foto HEIC dell'iPhone, quando il browser la sa aprire (Safari sì).
 * - Il PDF passa così com'è, fino a 2,5 MB.
 * - Il file di testo (txt, csv, md, json, tsv) si legge come testo.
 * Gira solo nel browser: usa canvas e FileReader. I controlli veri li rifà il server (controllaAllegati).
 */
import { controllaAllegati, MAX_DOCUMENTO, MAX_IMMAGINE, MAX_TESTO_ALLEGATO, nomePulito, pesoLeggibile, type AllegatoInviato } from "./allegati";

export type FilePronto = { ok: true; allegato: AllegatoInviato; anteprima: string | null; byte: number } | { ok: false; errore: string };

const LATO = 1600;
const ESTENSIONI_TESTO = /\.(txt|csv|tsv|md|markdown|json|log)$/i;

/** Cosa si può scegliere dal selettore dei file del telefono. */
export const ACCETTA = "image/*,application/pdf,.pdf,.txt,.csv,.tsv,.md,.json,text/plain,text/csv";

function base64Da(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}

async function apriImmagine(file: File): Promise<{ disegna: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; w: number; h: number; chiudi: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
      return { w: bmp.width, h: bmp.height, disegna: (ctx, w, h) => ctx.drawImage(bmp, 0, 0, w, h), chiudi: () => bmp.close() };
    } catch {
      /* alcuni browser non aprono così l'HEIC: si prova con un'immagine normale */
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("illeggibile");
  }
  return { w: img.naturalWidth, h: img.naturalHeight, disegna: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h), chiudi: () => URL.revokeObjectURL(url) };
}

function inJpeg(canvas: HTMLCanvasElement, qualita: number): Promise<Blob | null> {
  return new Promise((ok) => canvas.toBlob(ok, "image/jpeg", qualita));
}

async function preparaFoto(file: File, nome: string): Promise<FilePronto> {
  let foto;
  try {
    foto = await apriImmagine(file);
  } catch {
    return { ok: false, errore: `«${nome}»: questo telefono non riesce ad aprire la foto. Prova a mandarla come JPEG (o fai uno screenshot).` };
  }
  try {
    // Due tentativi: 1.600 pixel a qualità 0,82; se pesa ancora troppo, 1.280 a 0,7.
    for (const [lato, qualita] of [
      [LATO, 0.82],
      [1280, 0.7],
    ] as const) {
      const scala = Math.min(1, lato / Math.max(foto.w, foto.h));
      const w = Math.max(1, Math.round(foto.w * scala));
      const h = Math.max(1, Math.round(foto.h * scala));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#fff"; // la trasparenza di un PNG diventa bianco, non nero
      ctx.fillRect(0, 0, w, h);
      foto.disegna(ctx, w, h);
      const blob = await inJpeg(canvas, qualita);
      if (blob && blob.size <= MAX_IMMAGINE) {
        const base64 = base64Da(await blob.arrayBuffer());
        const nomeJpg = /\.(jpe?g)$/i.test(nome) ? nome : `${nome.replace(/\.[A-Za-z0-9]{1,5}$/, "")}.jpg`;
        return { ok: true, allegato: { nome: nomeJpg, tipo: "immagine", mime: "image/jpeg", base64 }, anteprima: `data:image/jpeg;base64,${base64}`, byte: blob.size };
      }
    }
    return { ok: false, errore: `«${nome}» resta troppo grande anche rimpicciolita.` };
  } finally {
    foto.chiudi();
  }
}

/**
 * Prepara un file per la chat. Non lancia mai: ogni problema torna come frase per Nicola. Il file pronto passa subito
 * dagli stessi controlli della rotta: un PNG rinominato «.pdf» si ferma quando lo alleghi, non quando premi Manda
 * (collaudo del 10/12/2026: prima il messaggio intero non partiva).
 */
export async function preparaFile(file: File): Promise<FilePronto> {
  const nome = nomePulito(file.name) || (file.type.startsWith("image/") ? "foto.jpg" : "file");
  const p = await prepara(file, nome);
  if (!p.ok) return p;
  const c = controllaAllegati([p.allegato]);
  return c.ok ? p : { ok: false, errore: c.errore };
}

async function prepara(file: File, nome: string): Promise<FilePronto> {
  try {
    if (file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name)) return await preparaFoto(file, nome);
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      if (file.size > MAX_DOCUMENTO) return { ok: false, errore: `«${nome}» è troppo grande (${pesoLeggibile(file.size)}): il massimo per un PDF è ${pesoLeggibile(MAX_DOCUMENTO)}.` };
      return { ok: true, allegato: { nome, tipo: "documento", mime: "application/pdf", base64: base64Da(await file.arrayBuffer()) }, anteprima: null, byte: file.size };
    }
    if (file.type.startsWith("text/") || file.type === "application/json" || ESTENSIONI_TESTO.test(file.name)) {
      if (file.size > MAX_TESTO_ALLEGATO) return { ok: false, errore: `«${nome}» è troppo lungo (${pesoLeggibile(file.size)}): il massimo per un file di testo è ${pesoLeggibile(MAX_TESTO_ALLEGATO)}.` };
      const contenuto = await file.text();
      if (!contenuto.trim()) return { ok: false, errore: `«${nome}» è vuoto.` };
      return { ok: true, allegato: { nome, tipo: "testo", contenuto }, anteprima: null, byte: file.size };
    }
    return { ok: false, errore: `«${nome}»: questo tipo di file non passa. Puoi allegare foto, PDF e file di testo (txt, csv).` };
  } catch {
    return { ok: false, errore: `«${nome}» non si legge: riprova ad allegarlo.` };
  }
}
