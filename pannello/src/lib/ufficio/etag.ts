/**
 * L'ETAG DELL'UFFICIO — la pagina rilegge /api/ufficio una volta al minuto; se niente è cambiato, la rotta
 * risponde 304 senza corpo e la pagina non ricalcola niente.
 *
 * L'impronta si calcola sui dati SENZA il campo `ora` (che cambia a ogni lettura): altrimenti ogni risposta
 * sarebbe diversa e il 304 non arriverebbe mai. Funzione pura, provata in ufficio-etag.test.mts.
 * Va chiamata solo DOPO il login (route.ts): chi non ha il login non deve poter sapere se i dati sono cambiati.
 */
import { createHash } from "node:crypto";

/** Dietro il login: nessuna copia nella rete di Vercel, e il browser chiede sempre prima di riusare. */
export const CACHE_UFFICIO = "private, no-cache";

export function impronta(dati: Record<string, unknown>): string {
  // Fuori anche worker.ultimo: il worker batte ogni 20 secondi, e l'impronta cambierebbe a ogni lettura
  // (collaudo del 9/12/2026). Conta solo se è vivo o no: «spento dal …» non cambia mentre è spento.
  const { ora: _ora, worker, ...resto } = dati;
  if (worker && typeof worker === "object") (resto as Record<string, unknown>).worker = { vivo: (worker as { vivo?: unknown }).vivo ?? null };
  return `"${createHash("sha1").update(JSON.stringify(resto)).digest("base64url")}"`;
}

/** true se il browser ha già questa versione (If-None-Match può portare più impronte, o «*»). */
export function giaVisto(ifNoneMatch: string | null | undefined, etag: string): boolean {
  if (!ifNoneMatch) return false;
  const pulito = (s: string) => s.trim().replace(/^W\//, "");
  return ifNoneMatch.split(",").some((x) => pulito(x) === "*" || pulito(x) === etag);
}
