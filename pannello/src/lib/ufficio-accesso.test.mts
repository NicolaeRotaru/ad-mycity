/**
 * Il login dell'Ufficio (Nicola, 9/12/2026): le rotte dell'Ufficio chiedono il login vero, per leggere e per
 * scrivere, e un'intestazione che il client sceglie non basta più. L'esito dei compiti resta di n8n.
 *   node --import ./cervello/test/hook-ts.mjs --test pannello/src/lib/ufficio-accesso.test.mts
 *
 * Si esegue la serratura VERA (lib/serratura.ts) e il login VERO (lib/accesso.ts), con richieste finte.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import * as serratura from "./serratura.ts";
import { creaSessione, leggiPassword, passwordGiusta, sessioneValida, DURATA_ACCESSO_S, PASSWORD_MINIMA } from "./accesso.ts";

const { decidiAccesso, difesaEsitoCompito } = serratura;
const richiedeLogin = (serratura as Record<string, unknown>).richiedeLogin as ((p: string) => boolean) | undefined;

const PASSWORD = "una-password-lunga-abbastanza-2026";
const ADESSO = Date.UTC(2026, 11, 9, 2, 0, 0);
const UFFICIO = ["/api/ufficio", "/api/ufficio/compito"];

/** Le intestazioni che un programma qualunque può scrivere per sembrare il Pannello. */
const FINTE: Record<string, Record<string, string>>[] = [
  { nessuna: {} },
  { "sec-fetch-site": { "sec-fetch-site": "same-origin" } },
  { "sec-fetch-site none": { "sec-fetch-site": "none" } },
  { "origin uguale all'host": { origin: "https://pannello.test", host: "pannello.test" } },
  { "token macchina giusto": { authorization: "Bearer token-macchina" } },
];

const passa = (metodo: string, percorso: string, header: Record<string, string>, loggato?: boolean) =>
  decidiAccesso({ metodo, percorso, header, tokenAtteso: "token-macchina", loggato }).ammessa;

test("il caso che ha rotto: senza login nessuno legge né scrive l'ufficio, neanche fingendosi il Pannello", () => {
  const entrati: string[] = [];
  for (const percorso of UFFICIO) {
    for (const metodo of ["GET", "HEAD", "POST", "PATCH", "DELETE"]) {
      for (const voce of FINTE) {
        const [nome, header] = Object.entries(voce)[0];
        if (passa(metodo, percorso, header)) entrati.push(`${metodo} ${percorso} con ${nome}`);
      }
    }
  }
  assert.deepEqual(entrati, [], `entrati senza login: ${entrati.join(" · ")}`);
});

test("il rifiuto dice che serve il login, così la pagina sa cosa mostrare", () => {
  const v = decidiAccesso({ metodo: "GET", percorso: "/api/ufficio/compito", header: { "sec-fetch-site": "same-origin" } });
  assert.equal(v.ammessa, false);
  assert.equal(!v.ammessa && "login" in v && v.login, true);
  assert.match(!v.ammessa ? v.motivo : "", /login/);
});

test("il percorso scritto in un altro modo chiede lo stesso login", () => {
  assert.equal(typeof richiedeLogin, "function", "la serratura deve dire quali rotte chiedono il login");
  if (!richiedeLogin) return;
  for (const p of ["/api/ufficio/", "/api//ufficio/compito", "/api/uffici%6F/compito", "/API/Ufficio/Compito/"]) {
    assert.equal(richiedeLogin(p), true, p);
    assert.equal(passa("GET", p, { "sec-fetch-site": "same-origin" }), false, p);
  }
  // Un percorso che sembra l'esito ma risale con «..» non salta il login.
  for (const p of ["/api/ufficio/compito/esito/..", "/api/ufficio/compito/esito/%2e%2e", "/api/ufficio/compito/esito/./"]) {
    assert.equal(richiedeLogin(p), true, p);
  }
  // Una rotta che comincia con le stesse lettere ma è un'altra non è l'ufficio.
  assert.equal(richiedeLogin("/api/ufficiosi"), false);
});

test("col login vero si entra, per leggere e per scrivere", () => {
  for (const percorso of UFFICIO) {
    for (const metodo of ["GET", "POST"]) {
      assert.equal(passa(metodo, percorso, { "sec-fetch-site": "same-origin" }, true), true, `${metodo} ${percorso}`);
    }
  }
});

test("col login, una scrittura che arriva da un altro sito resta fuori", () => {
  // SameSite=Strict già tiene il cookie lontano da un altro sito; questo è il secondo battente.
  assert.equal(passa("POST", "/api/ufficio/compito", { "sec-fetch-site": "cross-site" }, true), false);
  assert.equal(passa("POST", "/api/ufficio/compito", { "sec-fetch-site": "same-site" }, true), false, "nemmeno da un sottodominio");
  assert.equal(passa("POST", "/api/ufficio/compito", { origin: "https://altro.test", host: "pannello.test" }, true), false);
  assert.equal(passa("GET", "/api/ufficio/compito", { "sec-fetch-site": "cross-site" }, true), true, "leggere col login resta permesso");
});

test("l'esito dei compiti resta di n8n: niente login, lo difende il suo segreto", () => {
  assert.equal(richiedeLogin?.("/api/ufficio/compito/esito"), false);
  assert.equal(passa("POST", "/api/ufficio/compito/esito", {}), true, "passa la serratura: la difesa la esegue la rotta");
  const segreto = "s".repeat(40);
  assert.equal(difesaEsitoCompito({ segreto, header: {} }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto, header: { "sec-fetch-site": "same-origin" } }).ammessa, false);
  assert.equal(difesaEsitoCompito({ segreto, header: { "x-mycity-segreto": segreto } }).ammessa, true);
});

test("le altre rotte del Pannello non cambiano", () => {
  assert.equal(passa("GET", "/api/lavori", {}), true, "le letture vere restano libere");
  assert.equal(passa("POST", "/api/lavori", { "sec-fetch-site": "same-origin" }), true, "la UI continua a scrivere");
  assert.equal(passa("POST", "/api/lavori", {}), false, "e uno sconosciuto continua a non scrivere");
});

test("la sessione: vale solo firmata con la password di adesso e non scaduta", async () => {
  const s = await creaSessione(PASSWORD, ADESSO);
  assert.equal(await sessioneValida(s, PASSWORD, ADESSO), true);
  assert.equal(await sessioneValida(s, PASSWORD, ADESSO + (DURATA_ACCESSO_S - 60) * 1000), true, "vale per tutta la durata");
  assert.equal(await sessioneValida(s, PASSWORD, ADESSO + (DURATA_ACCESSO_S + 1) * 1000), false, "scaduta");
  assert.equal(await sessioneValida(s, "un'altra-password-lunga-abbastanza", ADESSO), false, "cambiare la password fa uscire tutti");

  const [, scade, firma] = s.split(".");
  assert.equal(await sessioneValida(`v1.${Number(scade) + 86400 * 365}.${firma}`, PASSWORD, ADESSO), false, "allungare la scadenza rompe la firma");
  assert.equal(await sessioneValida(`v1.${scade}.${"0".repeat(64)}`, PASSWORD, ADESSO), false, "una firma inventata non vale");
  for (const storto of ["", "1", "v1..", `v2.${scade}.${firma}`, `${s} `.repeat(2), "true", "loggato"]) {
    assert.equal(await sessioneValida(storto, PASSWORD, ADESSO), false, JSON.stringify(storto));
  }
});

test("senza password lunga il login non esiste: nessuno entra, nemmeno con una firma giusta", async () => {
  const corta = "x".repeat(PASSWORD_MINIMA - 1);
  const firmataCorta = await creaSessione(corta, ADESSO);
  assert.equal(await sessioneValida(firmataCorta, corta, ADESSO), false);
  assert.equal(await sessioneValida(await creaSessione(PASSWORD, ADESSO), undefined, ADESSO), false);
  assert.equal(await passwordGiusta(corta, corta), false);
  const manca = leggiPassword(undefined);
  assert.equal(manca.ok, false);
  assert.match(!manca.ok ? manca.motivo : "", /PANNELLO_PASSWORD/);
  assert.equal(leggiPassword(corta).ok, false);
  assert.equal(leggiPassword(`  ${PASSWORD}  `).ok, true);
});

test("la password: entra solo quella giusta", async () => {
  assert.equal(await passwordGiusta(PASSWORD, PASSWORD), true);
  assert.equal(await passwordGiusta(` ${PASSWORD} `, PASSWORD), true, "gli spazi incollati per sbaglio non contano");
  assert.equal(await passwordGiusta(PASSWORD.slice(0, -1), PASSWORD), false);
  assert.equal(await passwordGiusta("", PASSWORD), false);
  assert.equal(await passwordGiusta(undefined, PASSWORD), false);
  assert.equal(await passwordGiusta({ password: PASSWORD }, PASSWORD), false);
});

test("anche dentro le rotte dell'ufficio ogni GET e POST chiede il login per prima cosa", () => {
  // Il secondo battente: se il middleware un giorno non guardasse più queste rotte, il login resta.
  // Guarda TUTTE le rotte sotto /api/ufficio, anche quelle che nasceranno dopo: una rotta nuova
  // senza il login fa diventare rossa questa prova. Fanno eccezione solo le porte di n8n elencate fra le rotte esenti
  // della serratura (l'esito, il turno e il battito): per quelle la prima cosa è la loro difesa, il segreto dei compiti.
  const radice = new URL("../app/api/ufficio/", import.meta.url);
  const esenti = new Map(
    serratura.ESENTI.filter((e) => e.path.startsWith("/api/ufficio/")).map((e) => [`${e.path.slice("/api/ufficio/".length)}/route.ts`, e.difesa.name]),
  );
  assert.ok(esenti.has("compito/esito/route.ts"), "l'esito dei compiti deve restare fra le porte esenti");
  const tutte = (readdirSync(radice, { recursive: true }) as string[])
    .map((f) => f.split("\\").join("/"))
    .filter((f) => f === "route.ts" || f.endsWith("/route.ts"));
  for (const [file, difesa] of esenti) {
    assert.ok(tutte.includes(file), `${file}: la porta esente non ha la sua rotta`);
    const testo = readFileSync(new URL(file, radice), "utf8");
    const handler = [...testo.matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)\(([^)]*)\)\s*\{([\s\S]*?)\n\}/g)];
    assert.ok(handler.length > 0, `${file}: nessun handler trovato`);
    for (const [, metodo, , corpo] of handler) {
      const prima = corpo.split("\n").filter((r) => r.trim() && !r.trim().startsWith("//"))[0] ?? "";
      assert.match(prima, new RegExp(`=\\s*${difesa}\\(`), `${file} ${metodo}: la sua difesa (${difesa}) non è la prima cosa`);
    }
  }
  const rotte = tutte.filter((f) => !esenti.has(f));
  assert.ok(rotte.includes("route.ts") && rotte.includes("compito/route.ts"), `rotte trovate: ${rotte.join(", ")}`);
  for (const file of rotte) {
    const testo = readFileSync(new URL(file, radice), "utf8");
    const handler = [...testo.matchAll(/export async function (GET|POST|PUT|PATCH|DELETE)\(([^)]*)\)\s*\{([\s\S]*?)\n\}/g)];
    assert.ok(handler.length > 0, `${file}: nessun handler trovato, la prova non prova niente`);
    // Un handler scritto in un'altra forma (senza async, o come costante) sfuggirebbe alla ricerca.
    const esportati = testo.match(/export\s+(?:const|let|var|async\s+function|function)\s+(?:GET|POST|PUT|PATCH|DELETE)\b/g) ?? [];
    assert.equal(esportati.length, handler.length, `${file}: un handler non è scritto come «export async function»`);
    for (const [, metodo, , corpo] of handler) {
      const prime = corpo.split("\n").filter((r) => r.trim() && !r.trim().startsWith("//")).slice(0, 2).join("\n");
      assert.match(prime, /await senzaLogin\(req\)/, `${file} ${metodo}: il login non è la prima cosa`);
    }
  }
});
