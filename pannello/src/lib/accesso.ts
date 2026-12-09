/**
 * IL LOGIN DEL PANNELLO (Nicola, 9/12/2026) — come funzione pura, senza import di Next.
 *
 * Una password sola, `PANNELLO_PASSWORD` su Vercel, e un cookie firmato dal server. Il cookie non si
 * può scrivere a mano: porta una scadenza e una firma HMAC-SHA256 fatta con la password, e il server
 * rifà la firma a ogni richiesta. Un'intestazione che il client sceglie (Origin, Sec-Fetch-Site) qui
 * non conta niente: conta solo sapere la password.
 *
 * Sta qui e non nel middleware per lo stesso motivo della serratura: `next/server` non si importa fuori
 * da Next, e una regola di sicurezza che non si può eseguire in un test si può solo rileggere.
 * Usa Web Crypto (`crypto.subtle`), che c'è sia nel middleware sia in Node 22: nessun import.
 *
 * Fail-closed: senza password, o con una più corta di PASSWORD_MINIMA, nessuno entra e il messaggio
 * dice cosa manca. Cambiare la password fa uscire tutti, perché le firme vecchie non tornano più.
 */

/** Il nome del cookie della sessione. HttpOnly: il JavaScript della pagina non lo legge. */
export const COOKIE_ACCESSO = "mycity_accesso";

/** Quanto dura un login: 30 giorni, poi la password si rimette. */
export const DURATA_ACCESSO_S = 30 * 24 * 3600;

/** Sotto questa lunghezza la password si indovina provando: la porta resta chiusa a tutti. */
export const PASSWORD_MINIMA = 16;

export type PasswordLetta = { ok: true; password: string } | { ok: false; motivo: string };

/** Legge la password configurata. Corta o assente = login non configurato, e nessuno entra. */
export function leggiPassword(valore?: string | null): PasswordLetta {
  const password = (valore || "").trim();
  if (!password) {
    return {
      ok: false,
      motivo: "Il login del Pannello non è configurato: manca PANNELLO_PASSWORD su Vercel. Finché manca, l'Ufficio non si apre a nessuno.",
    };
  }
  if (password.length < PASSWORD_MINIMA) {
    return {
      ok: false,
      motivo: `Il login del Pannello non è configurato bene: PANNELLO_PASSWORD è più corta di ${PASSWORD_MINIMA} caratteri, quindi si indovina. Mettine una più lunga su Vercel.`,
    };
  }
  return { ok: true, password };
}

const testo = new TextEncoder();

async function firma(password: string, messaggio: string): Promise<string> {
  const chiave = await crypto.subtle.importKey(
    "raw",
    testo.encode(`mycity-pannello-accesso-v1\u0000${password}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const firmato = new Uint8Array(await crypto.subtle.sign("HMAC", chiave, testo.encode(messaggio)));
  return Array.from(firmato, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Confronto a tempo costante: non far trapelare quanto della firma era giusto. */
function uguali(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Il valore del cookie dopo un login riuscito: `v1.<scadenza in secondi>.<firma>`. */
export async function creaSessione(password: string, adessoMs: number, durataS = DURATA_ACCESSO_S): Promise<string> {
  const scade = Math.floor(adessoMs / 1000) + durataS;
  return `v1.${scade}.${await firma(password, `sessione:v1.${scade}`)}`;
}

/** Il cookie è una sessione vera, firmata con la password di adesso e non scaduta? */
export async function sessioneValida(valore: string | null | undefined, password: string | null | undefined, adessoMs: number): Promise<boolean> {
  const letta = leggiPassword(password);
  if (!letta.ok) return false;
  const m = /^v1\.(\d{1,12})\.([0-9a-f]{64})$/.exec((valore || "").trim());
  if (!m) return false;
  if (Number(m[1]) * 1000 <= adessoMs) return false;
  return uguali(await firma(letta.password, `sessione:v1.${m[1]}`), m[2]);
}

/** La password scritta da Nicola è quella giusta? Confronta le firme, non i testi, così le lunghezze non contano. */
export async function passwordGiusta(inviata: unknown, password: string | null | undefined): Promise<boolean> {
  const letta = leggiPassword(password);
  if (!letta.ok || typeof inviata !== "string" || !inviata.trim()) return false;
  const [a, b] = await Promise.all([firma(letta.password, `password:${inviata.trim()}`), firma(letta.password, `password:${letta.password}`)]);
  return uguali(a, b);
}

/** Scorciatoia per chi ha in mano solo il valore del cookie: legge la password dall'ambiente del server. */
export function loggatoDalCookie(valore: string | null | undefined, adessoMs = Date.now()): Promise<boolean> {
  return sessioneValida(valore, process.env.PANNELLO_PASSWORD, adessoMs);
}
