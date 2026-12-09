#!/usr/bin/env node
// ✂️ POTA UN QUADERNO — la storia va in archivio parola per parola, nel quaderno restano gli esiti vivi.
//
// PERCHÉ ESISTE (Nicola, 9/12/2026: «risolvi tutte le undici cose che oggi non fanno i senior», la nona).
//
// All'inizio di ogni lavoro un senior rilegge il suo quaderno. Il 9/12 quello di tech pesava 138 KB,
// circa 35 mila token a ogni chiamata, e dentro c'erano 302 esiti: 248 più vecchi di un mese. Poi
// devops-sre 96 KB, l'AD 88 KB, frontend-dev 85 KB, builder-automazioni 50 KB. La regola di potarli
// c'era nel mansionario del capo del personale, ma non c'era la mano che lo facesse senza rischi.
//
// La regola base di MyCity è «non si cancella mai niente, si archivia». Qui vuol dire tre cose:
//   ① si spostano SOLO gli esiti datati (una riga «- AAAA-MM-GG · …», una riga «AAAA-MM-GG HH:MM · …»
//      o un blocco «# ESITO — … — AAAA-MM-GG»), con le righe che li seguono;
//   ② restano tutti gli esiti dell'ultimo mese e comunque almeno i più recenti (il minimo), così la
//      data dell'ultimo esito non cambia e chi misura «chi ha lavorato negli ultimi 30 giorni» non
//      perde niente;
//   ③ tutto il resto del quaderno (intestazione, lezioni, note senza data) resta dov'è, e nel punto
//      dove stava la storia resta un rimando all'archivio.
//
// Uso:
//   node cervello/pota-quaderno.mjs <senior>                 # a secco: dice cosa sposterebbe
//   node cervello/pota-quaderno.mjs <senior> --scrivi        # sposta davvero
//   node cervello/pota-quaderno.mjs --grandi [--soglia-kb 20] [--scrivi]   # tutti quelli sopra soglia
//   opzioni: --giorni 30 (la finestra che resta) · --minimo 20 (quanti esiti restano comunque)

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { radiceRepo } from "./prompt-senior.mjs";

export const GIORNI_VIVI = 30;
export const MINIMO_VIVI = 20;
export const SOGLIA_KB = 20;
/** Il segno del rimando: una riga che resta sempre nel quaderno e non viene mai presa come esito. */
export const SEGNO_RIMANDO = "> 📦 Storia archiviata:";

const RE_ESITO_PUNTO = /^\s*[-*]\s+(\d{4}-\d{2}-\d{2})(?:\s+\d{2}:\d{2})?\s*·/;
const RE_ESITO_NUDO = /^(\d{4}-\d{2}-\d{2})(?:\s+\d{2}:\d{2})?\s*·/;
const RE_ESITO_TITOLO = /^#{1,6}\s*ESITO\b.*?(\d{4}-\d{2}-\d{2})/;
const RE_SEZIONE_ESITI = /^##\s*Esiti/;

/** La data se la riga apre un esito, altrimenti null. */
export function dataEsito(riga) {
  const m = String(riga).match(RE_ESITO_PUNTO) || String(riga).match(RE_ESITO_NUDO) || String(riga).match(RE_ESITO_TITOLO);
  return m ? m[1] : null;
}

/**
 * Divide un quaderno in testa, pezzi della zona esiti e coda.
 * Un pezzo è un blocco-esito (la riga datata e quelle che la seguono fino al prossimo esito) oppure
 * una riga fissa (un rimando di una potatura precedente). Una sezione nuova (`#` o `##` senza data)
 * chiude la zona esiti: quello che viene dopo è coda e non si tocca.
 * @param {string} testo
 */
export function dividiQuaderno(testo) {
  const righe = String(testo ?? "").split("\n");
  const h = righe.findIndex((r) => RE_SEZIONE_ESITI.test(r));
  const inizio = h + 1; // senza «## Esiti» la zona parte dall'inizio
  const testa = righe.slice(0, inizio);
  const pezzi = [];
  let corrente = null;
  let i = inizio;
  for (; i < righe.length; i++) {
    const r = righe[i];
    const data = dataEsito(r);
    if (data) {
      corrente = { tipo: "esito", data, righe: [r], pos: pezzi.length };
      pezzi.push(corrente);
      continue;
    }
    if (/^#{1,2}\s/.test(r)) break; // sezione nuova senza data: fine della zona esiti
    if (r.startsWith(SEGNO_RIMANDO)) {
      corrente = null;
      pezzi.push({ tipo: "fisso", righe: [r], pos: pezzi.length });
      continue;
    }
    if (corrente) corrente.righe.push(r);
    else pezzi.push({ tipo: "fisso", righe: [r], pos: pezzi.length }); // righe prima del primo esito
  }
  return { testa, pezzi, coda: righe.slice(i) };
}

/** AAAA-MM-GG meno n giorni. */
export function menoGiorni(oggi, n) {
  const t = Date.parse(`${oggi}T00:00:00Z`) - n * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

/**
 * Decide cosa resta e cosa va in archivio, senza scrivere niente.
 * @param {string} testo
 * @param {{oggi:string, giorni?:number, minimo?:number}} opz
 * @returns {{restano:object[], vanno:object[], testa:string[], pezzi:object[], coda:string[]}}
 */
export function pianoPotatura(testo, opz) {
  const giorni = opz.giorni ?? GIORNI_VIVI;
  const minimo = opz.minimo ?? MINIMO_VIVI;
  const limite = menoGiorni(opz.oggi, giorni);
  const { testa, pezzi, coda } = dividiQuaderno(testo);
  const esiti = pezzi.filter((p) => p.tipo === "esito");
  // Il più recente per primo; a parità di data, quello che sta più in alto.
  const ordinati = [...esiti].sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : a.pos - b.pos));
  const nelMese = ordinati.filter((p) => p.data >= limite).length;
  const quanti = Math.max(minimo, nelMese);
  const tenuti = new Set(ordinati.slice(0, quanti));
  return {
    testa,
    pezzi,
    coda,
    restano: esiti.filter((p) => tenuti.has(p)),
    vanno: esiti.filter((p) => !tenuti.has(p)),
  };
}

/** Ora di Piacenza, AAAA-MM-GG HH:MM. */
export function adessoPiacenza(d = new Date()) {
  const f = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  return f.format(d).replace(",", "");
}

/**
 * Il quaderno potato e il testo dell'archivio. Funzione pura: nessun file letto o scritto.
 * @param {string} testo
 * @param {{nome:string, oggi:string, quando?:string, giorni?:number, minimo?:number}} opz
 */
export function potatura(testo, opz) {
  const piano = pianoPotatura(testo, opz);
  if (!piano.vanno.length) return { cambiato: false, ...piano };
  const date = piano.vanno.map((p) => p.data).sort();
  const dal = date[0];
  const al = date[date.length - 1];
  const quando = opz.quando || adessoPiacenza();
  const file = `${opz.nome}-fino-al-${al}.md`;
  const rimando = `${SEGNO_RIMANDO} ${piano.vanno.length} esiti dal ${dal} al ${al} in \`memoria-squadra/archivio/${file}\` (potatura del ${quando}). Non si cancella niente: si archivia.`;
  const vanno = new Set(piano.vanno);
  const primo = piano.pezzi.findIndex((p) => vanno.has(p));
  const zona = [];
  piano.pezzi.forEach((p, i) => {
    if (i === primo) zona.push(rimando);
    if (!vanno.has(p)) zona.push(...p.righe);
  });
  const nuovo = [...piano.testa, ...zona, ...piano.coda].join("\n").replace(/\n*$/, "\n");
  const storia = piano.pezzi.filter((p) => vanno.has(p)).flatMap((p) => p.righe);
  return { cambiato: true, ...piano, file, rimando, quando, dal, al, nuovo, storia };
}

/** L'intestazione di un archivio nuovo. */
export function testaArchivio({ nome, quando, n, dal, al }) {
  return [
    "---",
    "tipo: archivio-quaderno",
    `reparto: ${nome}`,
    `archiviato: ${quando}`,
    `esiti: ${n}`,
    `dal: ${dal}`,
    `al: ${al}`,
    "---",
    "",
    `# 📦 Storia del quaderno di ${nome}, fino al ${al}`,
    `> Spostata dal quaderno vivo il ${quando} da \`node cervello/pota-quaderno.mjs\`. Parola per parola e nell'ordine in cui stava: non si cancella niente.`,
    "",
  ].join("\n");
}

/**
 * Pota un quaderno sul disco. A secco se `scrivi` è falso.
 * L'archivio non si sovrascrive mai: se esiste già (stessa data finale), la storia nuova si aggiunge in fondo.
 */
export function potaSulDisco(nome, opz = {}) {
  const radice = opz.radice || radiceRepo();
  const oggi = opz.oggi || adessoPiacenza().slice(0, 10);
  // Solo nomi di senior: un «../qualcosa» farebbe potare un file fuori dai quaderni (radiografia del 9/12).
  if (!/^[a-z0-9][a-z0-9-]*$/.test(String(nome))) return { nome, errore: `«${nome}» non è il nome di un senior` };
  const percorso = join(radice, "memoria-squadra", `${nome}.md`);
  if (!existsSync(percorso)) return { nome, errore: `nessun quaderno in memoria-squadra/${nome}.md` };
  const testo = readFileSync(percorso, "utf8");
  const r = potatura(testo, { ...opz, nome, oggi });
  const prima = Buffer.byteLength(testo);
  const esito = { nome, cambiato: r.cambiato, restano: r.restano.length, vanno: r.vanno.length, kbPrima: Math.round(prima / 1024) };
  if (!r.cambiato) return { ...esito, kbDopo: esito.kbPrima };
  esito.kbDopo = Math.round(Buffer.byteLength(r.nuovo) / 1024);
  esito.archivio = `memoria-squadra/archivio/${r.file}`;
  if (!opz.scrivi) return esito;
  const dirArchivio = join(radice, "memoria-squadra", "archivio");
  mkdirSync(dirArchivio, { recursive: true });
  const pArchivio = join(dirArchivio, r.file);
  const corpo = r.storia.join("\n").replace(/\n*$/, "\n");
  // Prima l'archivio, poi il quaderno: se qualcosa si rompe a metà, la storia esiste in due posti, mai in zero.
  if (existsSync(pArchivio)) appendFileSync(pArchivio, `\n<!-- potatura del ${r.quando}: altri ${r.vanno.length} esiti -->\n${corpo}`);
  else writeFileSync(pArchivio, `${testaArchivio({ nome, quando: r.quando, n: r.vanno.length, dal: r.dal, al: r.al })}${corpo}`);
  writeFileSync(percorso, r.nuovo);
  return esito;
}

/** I quaderni sopra la soglia, il più grande per primo. */
export function quaderniGrandi(radice = radiceRepo(), sogliaKb = SOGLIA_KB) {
  const dir = join(radice, "memoria-squadra");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => ({ nome: f.slice(0, -3), kb: Math.round(statSync(join(dir, f)).size / 1024) }))
    .filter((q) => q.kb > sogliaKb)
    .sort((a, b) => b.kb - a.kb);
}

if (process.argv[1] && process.argv[1].endsWith("pota-quaderno.mjs")) {
  const argv = process.argv.slice(2);
  const valore = (nome, def) => {
    const i = argv.indexOf(nome);
    return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : def;
  };
  const opz = { scrivi: argv.includes("--scrivi"), giorni: valore("--giorni", GIORNI_VIVI), minimo: valore("--minimo", MINIMO_VIVI) };
  const nomi = argv.includes("--grandi")
    ? quaderniGrandi(radiceRepo(), valore("--soglia-kb", SOGLIA_KB)).map((q) => q.nome)
    : argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] || "").match(/^--(giorni|minimo|soglia-kb)$/));
  if (!nomi.length) {
    console.error("Uso: node cervello/pota-quaderno.mjs <senior> [--scrivi] · oppure --grandi [--soglia-kb 20] [--scrivi]");
    process.exit(2);
  }
  let errori = 0;
  for (const nome of nomi) {
    const e = potaSulDisco(nome, opz);
    if (e.errore) {
      errori++;
      console.error(`⛔ @${nome}: ${e.errore}`);
      continue;
    }
    if (!e.cambiato) {
      console.log(`· @${nome}: niente da spostare (${e.restano} esiti, tutti vivi o sotto il minimo) · ${e.kbPrima} KB`);
      continue;
    }
    const verbo = opz.scrivi ? "spostati" : "da spostare (a secco: aggiungi --scrivi)";
    console.log(`✂️ @${nome}: ${e.vanno} esiti ${verbo} in ${e.archivio} · restano ${e.restano} · ${e.kbPrima} KB → ${e.kbDopo} KB`);
  }
  process.exit(errori ? 1 : 0);
}
