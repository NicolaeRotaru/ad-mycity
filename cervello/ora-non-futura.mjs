#!/usr/bin/env node
// ⏰ ORA-NON-FUTURA — un documento non può dire di essere stato scritto dopo l'ora in cui esiste.
//
// PERCHÉ ESISTE (5/12/2026, sessione del reel «Piacenza resta accesa»). Nello stesso pomeriggio ho
// scritto nel frontmatter un'ora più avanti di quella vera, cinque volte: SINTESI «20:05» scritta alle
// 19:24, psicologo «19:50» alle 19:22, vendite «19:40» alle 19:22, SCALETTA «17:45» alle 17:40; poi,
// dopo averle corrette, di nuovo voce.md «19:50» scritto alle 19:36. La regola dell'orario dice che
// Nicola deve sapere al minuto quando è apparso un dato: un'ora inventata in avanti è una bugia che il
// Pannello gli mostra. La causa: l'ora la stimavo a memoria invece di leggerla (`TZ=Europe/Rome date`).
// Una frase nella memoria non l'aveva fermato: serve un controllo che diventa rosso.
//
// COSA CONTROLLA. Ogni .md con un frontmatter che dichiara `data: AAAA-MM-GG HH:MM` (ora di Piacenza:
// in questa casa `data` è sempre l'ora in cui il file è stato scritto; il 5/12 su 648 file nessuno la
// usava per una data futura voluta). È rosso se l'ora dichiarata supera di oltre TOLLERANZA_MIN minuti:
//   ① adesso — il file dice di venire dal futuro;
//   ② l'ultima modifica del file — il file dice di essere stato scritto dopo l'ultima volta che è stato
//      toccato. È questa che lo prende anche quando l'ora inventata è ormai passata.
// In un clone nuovo l'ultima modifica è l'ora del clone, quindi niente falsi allarmi; una modifica
// successiva sposta l'ultima modifica in avanti e può solo nascondere un errore, mai inventarlo.
//
// 🟢 Sola lettura.
//
// QUANDO SI LANCIA. Oggi a mano, prima di salvare il lavoro: `node cervello/ora-non-futura.mjs`. Serve nella copia
// dove il file è stato scritto, prima di un pull o di un checkout (che spostano l'ultima modifica). Collegarlo al
// controllo prima del commit è una modifica alla macchina: aspetta la firma di Nicola (collaudo del 5/12, D4).
// LIMITI DICHIARATI: legge solo il campo `data` del frontmatter (non `aggiornato:` né le ore nel testo); ignora un
// fuso scritto nella data (`T19:00Z`); nella notte del cambio d'ora d'autunno un file scritto nella prima 02:30
// può risultare un'ora avanti finché qualcuno non lo tocca. Un frontmatter senza la riga di chiusura `---` non si
// legge; un'ora impossibile (`24:00`, mese 13) conta fra quelle con l'ora ma non dà rosso.
//
// Uso:
//   node cervello/ora-non-futura.mjs                  -> i file .md seguiti da git e quelli nuovi
//   node cervello/ora-non-futura.mjs <file|cartella>…  -> solo quelli
// Exit: 0 = nessuna ora nel futuro · 1 = almeno un file dichiara un'ora futura · 2 = non ho potuto misurare
//       (anche: nessun file con un'ora da controllare, perché zero file letti non è un verde)

import { readFileSync, statSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { gitEsegui } from "./git-github.mjs";
import { fileURLToPath } from "node:url";
import { msDaTimbro, timbroOra } from "./ora-piacenza.mjs";

export const TOLLERANZA_MIN = 3;
const NON_C_E = "non c'è nella copia di lavoro";
const DATA = /^data\s*:\s*["']?(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})/im;
const LETTI = 20000; // caratteri letti dalla testa del file: un frontmatter lungo non deve nascondere la data

/** Il timbro «AAAA-MM-GG HH:MM» dichiarato nel frontmatter, o null se il file non ne dichiara uno con l'ora. */
export function dataDichiarata(testo) {
  const s = String(testo ?? "").replace(/^\uFEFF/, "");
  if (!s.startsWith("---")) return null;
  const fine = s.indexOf("\n---", 3);
  const fronte = fine < 0 ? "" : s.slice(0, fine);
  const m = DATA.exec(fronte);
  return m ? `${m[1]} ${m[2].padStart(2, "0")}:${m[3]}` : null;
}

/**
 * null se il file è in regola; altrimenti { dichiarata, oltre: "adesso" | "ultima modifica", minuti }.
 * PURA: adesso e ultima modifica arrivano da fuori.
 */
export function oraNelFuturo({ testo, mtimeMs, adessoMs }) {
  const dichiarata = dataDichiarata(testo);
  if (!dichiarata) return null;
  const ms = msDaTimbro(dichiarata);
  if (!Number.isFinite(ms)) return null;
  const tetto = Number.isFinite(mtimeMs) ? Math.min(adessoMs, mtimeMs) : adessoMs;
  const limite = tetto + TOLLERANZA_MIN * 60000;
  if (ms > limite) return { dichiarata, oltre: tetto === adessoMs ? "adesso" : "ultima modifica", minuti: Math.round((ms - tetto) / 60000) };
  return null;
}

function fileMd(percorsi, radice) {
  if (!percorsi.length) {
    // -z: senza, git mette fra virgolette i nomi con lettere accentate e il file verrebbe saltato in silenzio (D1)
    // dall'esecutore unico (git-github.mjs): niente porta laterale con un tetto suo (malattia git-letto-senza-tetto)
    const out = gitEsegui(["ls-files", "-z", "-co", "--exclude-standard", "--", "*.md"], radice);
    return out.split("\0").filter(Boolean).map((f) => join(radice, f));
  }
  const tutti = [];
  const giu = (p) => {
    const st = statSync(p);
    if (st.isDirectory()) { for (const n of readdirSync(p)) if (!n.startsWith(".") && n !== "node_modules") giu(join(p, n)); }
    else if (p.endsWith(".md")) tutti.push(p);
  };
  for (const p of percorsi) giu(resolve(p));
  return tutti;
}

export function controlla(percorsi = [], { radice = process.cwd(), adessoMs = Date.now() } = {}) {
  const sbagliati = [], saltati = [];
  let letti = 0, conOra = 0;
  for (const f of fileMd(percorsi, radice)) {
    // un file seguito da git ma tolto dalla copia di lavoro non è un errore; uno che non si legge sì, e si dice (D1)
    if (!existsSync(f)) { saltati.push({ file: f, perche: NON_C_E }); continue; }
    let testo;
    try { testo = readFileSync(f, "utf8").slice(0, LETTI); } catch (e) { saltati.push({ file: f, perche: e.code || e.message }); continue; }
    letti++;
    if (!dataDichiarata(testo)) continue;
    conOra++;
    const r = oraNelFuturo({ testo, mtimeMs: statSync(f).mtimeMs, adessoMs });
    if (r) sbagliati.push({ file: f, ...r });
  }
  return { letti, conOra, misurati: conOra, sbagliati, saltati };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const radice = resolve(fileURLToPath(import.meta.url), "..", "..");
  let esito;
  try { esito = controlla(process.argv.slice(2), { radice }); }
  catch (e) { console.error(`⚪ non ho potuto misurare: ${e.message}`); process.exit(2); }
  const adesso = timbroOra();
  const conto = `${esito.conOra} con l'ora su ${esito.letti} file .md letti`;
  for (const s of esito.saltati) console.log(`   ⚪ saltato ${s.file.replace(radice + "/", "")}: ${s.perche}`);
  // un file che c'è ma non si legge può nascondere proprio un'ora sbagliata: non è un verde (secondo collaudo del 5/12)
  if (esito.saltati.some((s) => s.perche !== NON_C_E)) {
    console.log(`⚪ ora-non-futura: alcuni file ci sono ma non si leggono (${conto}): non posso dire che è tutto a posto.`);
    process.exit(2);
  }
  if (!esito.conOra) {
    console.log(`⚪ ora-non-futura: nessun file con un'ora da controllare (${conto}): non ho misurato niente, non è un verde.`);
    process.exit(2);
  }
  if (!esito.sbagliati.length) {
    console.log(`✅ ora-non-futura: ${conto}, nessuno dichiara un'ora più avanti di quella vera (adesso ${adesso}).`);
    process.exit(0);
  }
  console.log(`❌ ora-non-futura: ${esito.sbagliati.length} file dichiarano un'ora più avanti di quella vera (${conto}, adesso ${adesso}).`);
  for (const s of esito.sbagliati) console.log(`   ${s.file.replace(radice + "/", "")}: data ${s.dichiarata}, ${s.minuti} minuti oltre ${s.oltre}`);
  console.log("   L'ora si legge, non si stima: TZ=Europe/Rome date '+%Y-%m-%d %H:%M'.");
  process.exit(1);
}
