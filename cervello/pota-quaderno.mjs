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
import { radiceRepo, ultimoEsito as ultimoPerTurno } from "./prompt-senior.mjs";
import { ultimoEsito as ultimoPerStampo } from "./stampo-metro.mjs";

export const GIORNI_VIVI = 30;
export const MINIMO_VIVI = 20;
export const SOGLIA_KB = 20;
/** Il segno del rimando: una riga che resta sempre nel quaderno e non viene mai presa come esito. */
export const SEGNO_RIMANDO = "> 📦 Storia archiviata:";

// Un esito si apre con: un punto elenco che comincia con la data, anche in grassetto e senza «·»
// («- **2026-07-02 08:17** — …», «- 2026-12-08 — …»: lo stampo e la sonda li contano, collaudo del 9/12);
// una riga che comincia con data e «·» senza trattino (qa-designer); un titolo «# ESITO — … — data».
const RE_ESITO_PUNTO = /^\s*[-*]\s+\**(\d{4}-\d{2}-\d{2})(?:[ T]+(\d{2}:\d{2}))?/;
const RE_ESITO_NUDO = /^(\d{4}-\d{2}-\d{2})(?:\s+(\d{2}:\d{2}))?\s*·/;
const RE_ESITO_TITOLO = /^#{1,6}\s*ESITO\b.*?(\d{4}-\d{2}-\d{2})(?:[ T]+(\d{2}:\d{2}))?/;
const RE_SEZIONE_ESITI = /^##\s*Esiti/;

/** La data se la riga apre un esito, altrimenti null. */
export function dataEsito(riga) {
  const m = String(riga).match(RE_ESITO_PUNTO) || String(riga).match(RE_ESITO_NUDO) || String(riga).match(RE_ESITO_TITOLO);
  return m ? m[1] : null;
}

/** «AAAA-MM-GG HH:MM» se la riga apre un esito (ora 00:00 se manca), altrimenti null: serve per ordinare. */
export function momentoEsito(riga) {
  const m = String(riga).match(RE_ESITO_PUNTO) || String(riga).match(RE_ESITO_NUDO) || String(riga).match(RE_ESITO_TITOLO);
  return m ? `${m[1]} ${m[2] || "00:00"}` : null;
}

/**
 * I tre lettori dell'ultimo esito che girano davvero sui quaderni: il turno e la pagella (prompt-senior),
 * lo stampo (stampo-metro) e la sonda di chiusura-loop (copiata qui: lì non è esportata). La potatura non
 * deve mai cambiare la data che uno di loro legge (collaudo del 9/12: qa-designer e devops-sre).
 */
export function ultimoPerSonda(testo) {
  const date = [];
  for (const riga of String(testo || "").split("\n")) {
    const t = riga.trim();
    if (!t.startsWith("- ") || /ancora vuoto|placeholder/i.test(t)) continue;
    const m = t.match(/(\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2})?)/);
    if (m) date.push(m[1]);
  }
  date.sort();
  return date.length ? date[date.length - 1] : null;
}
export const LETTORI = { turno: ultimoPerTurno, stampo: ultimoPerStampo, sonda: ultimoPerSonda };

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
      corrente = { tipo: "esito", data, momento: momentoEsito(r), titolo: RE_ESITO_TITOLO.test(r), righe: [r], pos: pezzi.length };
      pezzi.push(corrente);
      continue;
    }
    if (/^#{1,2}\s/.test(r)) break; // sezione nuova senza data: fine della zona esiti
    if (r.startsWith(SEGNO_RIMANDO)) {
      corrente = null;
      pezzi.push({ tipo: "fisso", righe: [r], pos: pezzi.length });
      continue;
    }
    // Sotto un esito a punto elenco continuano solo le righe rientrate e quelle vuote. Una riga a
    // margine senza data (una nota, una «regola permanente», un «### Lezioni») è un'altra cosa e resta
    // nel quaderno (collaudo del 9/12). Sotto un titolo «# ESITO» invece il blocco continua intero.
    const continua = corrente && (corrente.titolo || r.trim() === "" || /^\s/.test(r));
    if (continua) corrente.righe.push(r);
    else {
      corrente = null;
      pezzi.push({ tipo: "fisso", righe: [r], pos: pezzi.length });
    }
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
  // Il più recente per primo, con l'ora; a parità di momento, quello che sta più in alto.
  const ordinati = [...esiti].sort((a, b) => (a.momento < b.momento ? 1 : a.momento > b.momento ? -1 : a.pos - b.pos));
  const nelMese = ordinati.filter((p) => p.data >= limite).length;
  const quanti = Math.max(minimo, nelMese);
  const tenuti = new Set(ordinati.slice(0, quanti));
  // Nessun lettore deve vedere la data tornare indietro: il pezzo che porta il suo ultimo esito resta.
  for (const leggi of Object.values(LETTORI)) {
    const ultimo = leggi(testo);
    if (!ultimo) continue;
    for (const p of esiti) if (!tenuti.has(p) && leggi(p.righe.join("\n")) === ultimo) tenuti.add(p);
  }
  // Due esiti uguali in ogni carattere (lo stesso esito registrato due volte) restano insieme: se uno
  // resta, resta anche l'altro. Così finiscono nello stesso archivio, e la guardia anti-doppioni li conta
  // tutti e due (terzo collaudo del 9/12: divisi fra due potature, il secondo spariva).
  const chiaviTenute = new Set([...tenuti].map(chiavePezzo));
  for (const p of esiti) if (!tenuti.has(p) && chiaviTenute.has(chiavePezzo(p))) tenuti.add(p);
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
  return { cambiato: true, ...piano, pezziVanno: piano.pezzi.filter((p) => vanno.has(p)), file, rimando, quando, dal, al, nuovo, storia };
}

/** Rifà la riga «esiti: N» dell'intestazione contando gli esiti che l'archivio contiene davvero. */
export function aggiornaContoArchivio(testo) {
  const n = String(testo).split("\n").filter((r) => dataEsito(r)).length;
  return String(testo).replace(/^esiti: \d+$/m, `esiti: ${n}`);
}

const RE_COMMENTO_POTATURA = /^<!-- potatura del .* -->$/;

/** Gli archivi di un senior, in ordine di nome (quindi di data). */
export function archiviDi(dirArchivio, nome) {
  if (!existsSync(dirArchivio)) return [];
  return readdirSync(dirArchivio)
    .filter((f) => f.startsWith(`${nome}-fino-al-`) && f.endsWith(".md"))
    .sort();
}

/** Un esito come testo intero, senza le righe vuote in fondo: la chiave per dire «c'è già». */
export const chiavePezzo = (p) => p.righe.join("\n").replace(/\s+$/, "");

/**
 * Gli esiti di tutti gli archivi di un senior, contati: lo stesso esito scritto due volte vale due.
 * Si legge il corpo dopo l'intestazione con le stesse regole del quaderno, così un esito su più righe
 * resta un pezzo solo.
 */
export function esitiArchiviati(dirArchivio, nome) {
  const conta = new Map();
  for (const f of archiviDi(dirArchivio, nome)) {
    const righe = readFileSync(join(dirArchivio, f), "utf8").split("\n");
    // Il commento «<!-- potatura del … -->» lo scrive questo programma fra una potatura e l'altra: sotto un
    // blocco «# ESITO» si attaccava al blocco e lo rendeva irriconoscibile (terzo collaudo del 9/12).
    const corpo = righe.slice(righe.findIndex((r) => r.startsWith("# 📦 ")) + 1).filter((r) => !RE_COMMENTO_POTATURA.test(r)).join("\n");
    for (const p of dividiQuaderno(`## Esiti\n${corpo}`).pezzi) {
      if (p.tipo !== "esito") continue;
      const k = chiavePezzo(p);
      conta.set(k, (conta.get(k) || 0) + 1);
    }
  }
  return conta;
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
  // Prima l'archivio, poi il quaderno: se qualcosa si rompe a metà, la storia esiste in due posti, mai in zero.
  // Un quaderno tornato com'era (un crash a metà, un merge all'indietro) non deve doppiare gli archivi:
  // un esito che c'è già, in QUALUNQUE archivio di questo senior, non si riscrive. Il confronto è fra esiti
  // interi, contati: «lavoro 2» non è «già archiviato» perché esiste «lavoro 21» (secondo collaudo del 9/12).
  // Limite noto (terzo collaudo del 9/12, minore 2b): dopo un quaderno tornato com'era, gli esiti ancora
  // dentro la finestra restano nel quaderno anche se una copia è già in archivio. Sono doppi, mai persi.
  const gia = esitiArchiviati(dirArchivio, nome);
  const nuovi = r.pezziVanno.filter((p) => {
    const k = chiavePezzo(p);
    const n = gia.get(k) || 0;
    if (n) gia.set(k, n - 1);
    return !n;
  });
  let quaderno = r.nuovo;
  if (nuovi.length < r.pezziVanno.length) {
    const doppi = r.pezziVanno.length - nuovi.length;
    // Se nessuno è nuovo, l'archivio del nome del rimando non nasce: il rimando dice dove stanno davvero
    // (terzo collaudo del 9/12: puntava a un file che non esisteva).
    const rimando = nuovi.length
      ? `${r.rimando} Di questi, ${doppi} erano già in archivio e non sono stati riscritti.`
      : `${SEGNO_RIMANDO} ${doppi} esiti dal ${r.dal} al ${r.al} erano già in archivio (${archiviDi(dirArchivio, nome).map((f) => `\`memoria-squadra/archivio/${f}\``).join(", ")}) e non sono stati riscritti (potatura del ${r.quando}). Non si cancella niente: si archivia.`;
    quaderno = quaderno.replace(r.rimando, rimando);
  }
  if (nuovi.length && existsSync(pArchivio)) {
    const prima = readFileSync(pArchivio, "utf8");
    const corpo = nuovi.flatMap((p) => p.righe).join("\n").replace(/\n*$/, "\n");
    const testo = `${prima.replace(/\n*$/, "\n")}\n<!-- potatura del ${r.quando}: altri ${nuovi.length} esiti -->\n${corpo}`;
    writeFileSync(pArchivio, aggiornaContoArchivio(testo));
  } else if (nuovi.length) {
    const date = nuovi.map((p) => p.data).sort();
    const corpo = nuovi.flatMap((p) => p.righe).join("\n").replace(/\n*$/, "\n");
    writeFileSync(pArchivio, `${testaArchivio({ nome, quando: r.quando, n: nuovi.length, dal: date[0], al: r.al })}${corpo}`);
  }
  writeFileSync(percorso, quaderno);
  return { ...esito, giaInArchivio: r.pezziVanno.length - nuovi.length };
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
  // Un valore che non è un numero ferma tutto prima di scrivere (collaudo del 9/12: «--minimo --scrivi»
  // dava NaN, e il minimo saltava in silenzio spostando anche gli esiti di questa settimana).
  // Vale anche la forma --minimo=50 (terzo collaudo del 9/12: prima era ignorata in silenzio).
  const valore = (nome, def) => {
    const i = argv.findIndex((x) => x === nome || x.startsWith(`${nome}=`));
    if (i < 0) return def;
    const testo = argv[i].includes("=") ? argv[i].slice(nome.length + 1) : argv[i + 1];
    const n = Number(testo);
    if (!/^\d+$/.test(String(testo ?? "")) || !Number.isFinite(n)) {
      console.error(`⛔ ${nome} vuole un numero intero, non «${testo ?? ""}»: non ho scritto niente.`);
      process.exit(2);
    }
    return n;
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
