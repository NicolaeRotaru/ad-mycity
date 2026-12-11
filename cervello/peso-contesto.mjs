#!/usr/bin/env node
// AR-199 — il costo del contesto diventa un numero sorvegliato.
//
// La causa-radice del difetto, alla quinta domanda: «la macchina ha un contratto sul CONTENUTO della
// memoria e nessuno sul suo COSTO — la dimensione del contesto non è di nessuno». `vault-sanita`
// controlla che i file siano leggibili, non che siano sostenibili.
//
// Questo guardiano misura i byte dei file VIVI — quelli che il giro ha l'ordine di leggere
// (`cervello/giro.md`) e che la Cabina spedisce al browser — e fallisce quando uno **cresce** oltre
// il tetto dichiarato in `cervello/peso-contesto.json`.
//
// Il tetto SCENDE, non si alza: è la stessa regola di `malattie.json`. Dopo una potatura
// (`node cervello/pota-memoria.mjs --applica`) si rigenera con `--aggiorna` e il nuovo livello, più
// basso, diventa il nuovo massimo. Alzarlo è una decisione visibile, non un effetto collaterale.
//
// 🟢 Sola lettura, tranne `--ruota` (sposta il vecchio in Storico/, non cancella) e `--aggiorna` (tetti).
// Uso: node cervello/peso-contesto.mjs [--json] [--aggiorna] [--scoperti] [--ruota [--dry-run]]
// Exit (AR-322): 0 = sotto i tetti · 1 = un file è cresciuto · 2 = non ho potuto misurare.
//
// AR-561 (seconda metà) · AR-808 — LA ROTAZIONE. Fino all'11/12 qui si misurava e basta: la potatura
// era un comando a parte (`pota-memoria.mjs`) che nessun processo lanciava, e lo spostamento automatico
// di STATO (`housekeeping-stato.mjs`) guardava solo «## Passaggi precedenti», mentre le note nuove si
// scrivono IN CIMA: l'11/12 diceva «✅ sposto 0 voci» con il file a 199.497 caratteri. Così i file che
// si accumulano tornavano sopra il tetto un lotto dopo l'altro. `--ruota` è la regola «ogni blocco che
// entra fa uscire il vecchio»: sopra SOGLIA_RUOTA byte i blocchi più vecchi vanno in Storico/, con un
// rimando nel file vivo, finché il file torna a BERSAGLIO_RUOTA. Niente si cancella: `integro()` deve
// ritrovare ogni riga in uno dei due file, o non si scrive niente.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { integro } from "./archivio-memoria.mjs";
import { perimetroScoperto } from "./finestra-misura.mjs";
import { mesePiacenza, timbroOra } from "./ora-piacenza.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = process.env.PESO_REPO || join(QUI, "..");
const TETTI = process.env.PESO_TETTI || join(QUI, "peso-contesto.json");
const JSON_MODE = process.argv.includes("--json");
const AGGIORNA = process.argv.includes("--aggiorna");
const RUOTA = process.argv.includes("--ruota");
// AR-747 — il metro che un cancello può agganciare: esce 1 SOLO se un file entra nel contesto senza tetto.
// Il verdetto pieno resta rosso anche per la coda (card aperte, decisione di Nicola): un cancello
// agganciato a quello si fermerebbe per un debito che nessun lotto può pagare.
const SCOPERTI = process.argv.includes("--scoperti");
const SECCO = process.argv.includes("--dry-run");

// ─────────────────────────────────────────────────────────────────────────────
// AR-425 — IL PERIMETRO SI MISURA, NON SI DICHIARA
// ─────────────────────────────────────────────────────────────────────────────
// Fino a oggi l'elenco dei file da pesare e l'elenco dei tetti erano LA STESSA LISTA, scritta a
// mano: quattro file. Chi non aveva un tetto non veniva nemmeno misurato — e i file più grossi che
// il giro rilegge a ogni passata (`registro-fatti.json`, `AUTO-ANALISI.md`, i JSON che la Cabina
// spedisce al browser) non ne avevano. Il guardiano dichiarava una copertura che coincideva con la
// propria configurazione, quindi non poteva accorgersi di ciò che era fuori: stesso difetto di
// forma di AR-339 (lo scanner che dichiarava 2040 file su 2014 letti).
//
// Adesso il perimetro si DERIVA dalle due fonti che decidono davvero cosa entra nel contesto:
//   ① `cervello/giro.md` — l'ordine scritto di quali file rileggere a ogni giro;
//   ② `pannello/src/**` — ciò che la Cabina spedisce al browser.
// I tetti restano il cricchetto che scende, ma non decidono più CHI viene pesato.
const FONTI_PERIMETRO = [
  { rel: "cervello/giro.md", perche: "il giro ha l'ordine di rileggerlo a ogni passata" },
  { rel: "pannello/src", perche: "la Cabina lo spedisce al browser" },
];

/**
 * I file di memoria citati in un testo, in forma canonica (`MyCity-Vault/90-Memoria-AI/…`).
 * Pura: le si passa il testo, non il percorso — così un test la prova senza toccare il disco.
 */
export function percorsiCitati(testo) {
  const re = /(?:MyCity-Vault\/)?(90-Memoria-AI\/[A-Za-z0-9._/-]+\.(?:md|json))/g;
  const out = new Set();
  let m;
  while ((m = re.exec(String(testo ?? ""))) !== null) out.add(`MyCity-Vault/${m[1]}`);
  return [...out];
}

/** Tutti i file sotto una cartella (ricorsivo, con un tetto di sicurezza sulla profondità). */
function fileSotto(abs, ext = /\.(ts|tsx|js|jsx|mjs|md)$/) {
  const out = [];
  const stack = [abs];
  while (stack.length) {
    const dir = stack.pop();
    let voci;
    try {
      voci = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const v of voci) {
      const p = join(dir, v.name);
      if (v.isDirectory()) {
        if (v.name === "node_modules" || v.name === ".next" || v.name.startsWith(".")) continue;
        stack.push(p);
      } else if (ext.test(v.name)) out.push(p);
    }
  }
  return out;
}

/** Il perimetro vero: i file di memoria citati dalle fonti, che esistono davvero sul disco. */
function perimetroVero(repo = REPO) {
  const citati = new Set();
  const fontiLette = [];
  for (const f of FONTI_PERIMETRO) {
    const abs = join(repo, f.rel);
    if (!existsSync(abs)) continue;
    const files = statSync(abs).isDirectory() ? fileSotto(abs) : [abs];
    let visti = 0;
    for (const file of files) {
      try {
        for (const c of percorsiCitati(readFileSync(file, "utf8"))) citati.add(c);
        visti++;
      } catch {
        /* file illeggibile: non lo si può citare come letto */
      }
    }
    fontiLette.push({ fonte: f.rel, perche: f.perche, file_letti: visti });
  }
  const esistenti = [...citati].filter((rel) => existsSync(join(repo, rel))).sort();
  return { perimetro: esistenti, citati_assenti: [...citati].filter((rel) => !existsSync(join(repo, rel))).sort(), fonti: fontiLette };
}

/** Il verdetto, puro: quali file hanno superato il proprio tetto. */
export function sforamenti(misure = {}, tetti = {}) {
  const fuori = [];
  for (const [file, byte] of Object.entries(misure)) {
    const tetto = tetti[file];
    if (!Number.isFinite(tetto)) {
      fuori.push({ file, byte, tetto: null, motivo: "nessun tetto dichiarato: un file che entra nel contesto senza un massimo è la curva silenziosa che stiamo curando" });
      continue;
    }
    if (byte > tetto) fuori.push({ file, byte, tetto, motivo: `${(byte - tetto).toLocaleString("it-IT")} byte sopra il tetto` });
  }
  return fuori;
}

/** Contratto dei guardiani (AR-322): 0 · 1 · 2, e il cieco vince. */
export function codiceUscita({ cieco = 0, fuori = 0 } = {}) {
  if (cieco > 0) return 2;
  return fuori > 0 ? 1 : 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-561 (seconda metà) · AR-808 · AR-747 — LA ROTAZIONE E I TETTI CHE NASCONO DOPO
// ─────────────────────────────────────────────────────────────────────────────
// I file che si accumulano, con la loro FORMA: dice dove sta il vecchio. Elenco scritto apposta e non
// dedotto: la rotazione SCRIVE, e chi sposta testo dagli occhi di Nicola deve sapere esattamente su
// quali file lo fa. LAVORO-APERTO o la coda non sono diari: ruotarli toglierebbe lavoro vivo.
//   · «note-in-cima»    → STATO: la nota nuova si scrive in cima, le vecchie stanno in fondo alle note.
//   · «diario-in-fondo» → SALA, RITMO: il blocco nuovo si aggiunge in fondo, i vecchi stanno in cima.
export const ROTAZIONE = {
  "MyCity-Vault/90-Memoria-AI/STATO.md": "note-in-cima",
  "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md": "diario-in-fondo",
  "MyCity-Vault/90-Memoria-AI/RITMO.md": "diario-in-fondo",
};

/** Sopra questi byte si ruota: metà del campo visivo del cancello (200.000 caratteri). */
export const SOGLIA_RUOTA = 100_000;
/** Dove si mira: abbastanza sotto da non dover ruotare di nuovo al lotto dopo. */
export const BERSAGLIO_RUOTA = 60_000;
/** Un file di memoria che resta senza i suoi passaggi recenti non è pulito: ha perso il contenuto. */
export const MINIMO_BLOCCHI = 10;
/** Il respiro sopra il peso misurato, lo stesso dichiarato in peso-contesto.json («_margine»). */
export const MARGINE = 0.25;
/** Il rimando si riconosce da questa marca e si rigenera a ogni rotazione: non si accumula (AR-850). */
export const MARCA_RIMANDO = "<!-- ruotato da peso-contesto -->";

const byte = (s) => Buffer.byteLength(String(s ?? ""), "utf8");

const APRE = {
  // Un blocco del diario comincia con un titolo datato: «## Piano del mattino · 2026-07-01 11:18»,
  // «### 2026-08-04 11:30 — …». Le voci «- 2026-… · @x · TIPO» stanno dentro il loro titolo.
  "diario-in-fondo": (r) => /^#{2,3}\s.*\b\d{4}-\d{2}-\d{2}\b/.test(r),
  // Una nota di STATO comincia con emoji e data in grassetto: «> 🟢 **2026-12-11 00:04 — …».
  "note-in-cima": (r) => /^>\s*\p{Extended_Pictographic}️?\s*\*\*\d{4}-\d{2}-\d{2}/u.test(r),
};

/**
 * Spacca un file in testa · blocchi datati · coda. Pura. Le righe vuote e i `---` fra due blocchi
 * viaggiano col blocco che li precede. Per le note di STATO la zona finisce al primo titolo `#`:
 * lì cominciano «I numeri chiave», che tre controlli leggono e che non si toccano mai.
 */
export function spaccaInBlocchi(testo = "", forma = "") {
  const apre = APRE[forma];
  if (!apre) return { leggibile: false, motivo: `forma sconosciuta «${forma}»: non tocco niente` };
  const righe = String(testo ?? "").split("\n");
  const primo = righe.findIndex(apre);
  if (primo < 0) return { leggibile: false, motivo: "nessun blocco datato riconosciuto: non tocco niente" };
  let fine = righe.length;
  if (forma === "note-in-cima") {
    for (let i = primo + 1; i < righe.length; i++) if (/^#{1,3}\s/.test(righe[i])) { fine = i; break; }
  }
  const blocchi = [];
  for (let i = primo; i < fine; i++) {
    if (apre(righe[i])) blocchi.push([righe[i]]);
    else blocchi[blocchi.length - 1].push(righe[i]);
  }
  return { leggibile: true, motivo: null, testa: righe.slice(0, primo), blocchi, coda: righe.slice(fine) };
}

/**
 * SALA: una richiesta di revisione senza risposta non è chiusa, quindi non va in archivio (AR-622).
 * Pura: riceve le righe già lette del blocco e l'elenco «quando chi→…» delle richieste aperte.
 */
export function rivediAperta(righeDelBlocco = [], aperte = []) {
  return righeDelBlocco.some((r) => r?.tipo === "RIVEDI" && aperte.some((a) => String(a).startsWith(`${r.quando} ${r.chi}→`)));
}

/**
 * LA ROTAZIONE, pura: riceve il testo, torna il file vivo nuovo e lo storico da accodare.
 * Si spostano i blocchi più vecchi, uno alla volta, finché il file torna sotto `bersaglio`.
 * Restano sempre almeno `minimo` blocchi, e restano al loro posto quelli che `trattieni` vuole vivi.
 * Se `integro()` trova una riga persa o doppia, non si sposta niente.
 */
export function ruota(testo = "", forma = "", opzioni = {}) {
  const { soglia = SOGLIA_RUOTA, bersaglio = BERSAGLIO_RUOTA, minimo = MINIMO_BLOCCHI, trattieni = () => false, destinazione = "Storico/" } = opzioni;
  const originale = String(testo ?? "");
  const prima = byte(originale);
  const fermo = (motivo, altro = {}) => ({ vivo: originale, storico: "", spostati: 0, prima, dopo: prima, motivo, leggibile: true, ...altro });
  if (prima <= soglia) return fermo(`${prima} byte, sotto la soglia di ${soglia}: non sposto niente`);
  const pulito = originale.split("\n").filter((r) => !r.includes(MARCA_RIMANDO)).join("\n");
  const p = spaccaInBlocchi(pulito, forma);
  if (!p.leggibile) return fermo(p.motivo, { leggibile: false });
  const n = p.blocchi.length;
  const cosa = forma === "note-in-cima" ? "note" : "voci";
  const rimando = `> 📦 **Le ${cosa} più vecchie stanno in \`MyCity-Vault/90-Memoria-AI/Storico/\`**, l'ultima volta in \`${destinazione}\`: spostate, non cancellate, da \`node cervello/peso-contesto.mjs --ruota\`. ${MARCA_RIMANDO}`;
  const esce = new Set();
  const componi = () => {
    const tenuti = p.blocchi.filter((_, i) => !esce.has(i)).flat();
    const r = esce.size ? [rimando, ""] : [];
    const righe = forma === "note-in-cima" ? [...p.testa, ...tenuti, ...r, ...p.coda] : [...p.testa, ...r, ...tenuti, ...p.coda];
    return righe.join("\n");
  };
  // Il conto si fa coi byte dei blocchi, non ricomponendo il file a ogni passo (500 blocchi × 200 KB).
  const pesi = p.blocchi.map((b) => byte(b.join("\n")) + 1);
  let stima = byte(pulito) + byte(rimando) + 2;
  const vecchiPrima = forma === "note-in-cima" ? [...Array(n).keys()].reverse() : [...Array(n).keys()];
  for (const i of vecchiPrima) {
    if (stima <= bersaglio) break;
    if (n - esce.size <= minimo) break;
    if (trattieni(p.blocchi[i].join("\n"))) continue;
    esce.add(i);
    stima -= pesi[i];
  }
  if (!esce.size) return fermo(`${prima} byte sopra la soglia di ${soglia}, ma non c'è nessun blocco che possa uscire (minimo ${minimo}, o trattenuti)`, { bloccato: true });
  const vivo = componi();
  const storico = p.blocchi.filter((_, i) => esce.has(i)).map((b) => b.join("\n")).join("\n");
  const g = integro(pulito, vivo.split("\n").filter((r) => !r.includes(MARCA_RIMANDO)).join("\n"), storico);
  if (!g.ok) return fermo(`⛔ non sposto: ${g.perse.length} righe si perderebbero, ${g.duplicate.length} si duplicherebbero`, { bloccato: true });
  const dopo = byte(vivo);
  return { vivo, storico, spostati: esce.size, prima, dopo, leggibile: true, motivo: `${esce.size} blocchi su ${n} in Storico: ${prima} → ${dopo} byte` };
}

/**
 * AR-747 — i tetti nascono DOPO la potatura, e con il respiro dichiarato. Pura.
 *
 * Prima `--aggiorna` metteva il tetto ESATTO al peso del momento: dopo una potatura la nota successiva
 * lo sfondava, e un guardiano che suona a ogni scrittura legittima si spegne entro la settimana (lo
 * dice `_margine` in peso-contesto.json). Adesso il tetto è il peso più il margine, e per un file che
 * ruota mai sotto la soglia della rotazione più il margine: lì il file respira fino alla prossima
 * rotazione. IL TETTO NON SALE MAI: un file che ne ha già uno lo tiene, a meno che il nuovo sia più basso.
 */
export function tettiAggiornati(misure = {}, tetti = {}, { margine = MARGINE, ruotati = Object.keys(ROTAZIONE), soglia = SOGLIA_RUOTA } = {}) {
  const nuovi = { ...tetti };
  const nati = [];
  const scesi = [];
  for (const [f, b] of Object.entries(misure)) {
    if (!Number.isFinite(b)) continue;
    const base = Math.max(b, ruotati.includes(f) ? soglia : 0);
    const obiettivo = Math.ceil(base * (1 + margine));
    const vecchio = tetti[f];
    if (!Number.isFinite(vecchio)) { nuovi[f] = obiettivo; nati.push(f); }
    else if (obiettivo < vecchio) { nuovi[f] = obiettivo; scesi.push(f); }
  }
  return { tetti: nuovi, nati, scesi };
}

/** `--ruota`: la rotazione su disco. Scrive prima lo storico, poi il vivo: se si ferma a metà, doppio, mai perso. */
async function ruotaTutto(repo = REPO) {
  const mese = process.env.PESO_MESE || mesePiacenza();
  let codice = 0;
  console.log(`\n🔄 ROTAZIONE DELLA MEMORIA${SECCO ? " (prova: non scrivo niente)" : ""} — sopra ${SOGLIA_RUOTA} byte il vecchio va in Storico/`);
  for (const [rel, forma] of Object.entries(ROTAZIONE)) {
    const abs = join(repo, rel);
    const nome = rel.split("/").pop();
    if (!existsSync(abs)) { console.log(`   ⚪ ${nome}: non c'è`); continue; }
    const testo = readFileSync(abs, "utf8");
    let trattieni = () => false;
    if (nome === "SALA-OPERATIVA.md") {
      const { righeSala, revisioniTraPari } = await import("./sala-regole.mjs");
      const aperte = revisioniTraPari(righeSala(testo)).elenco_senza_risposta;
      trattieni = (blocco) => rivediAperta(righeSala(blocco), aperte);
    }
    const base = nome.replace(/\.md$/, "");
    const destinazione = `Storico/${base}-${mese}.md`;
    const r = ruota(testo, forma, { trattieni, destinazione });
    if (!r.leggibile || r.bloccato) { codice = 2; console.log(`   ⚪ ${nome}: ${r.motivo}`); continue; }
    if (!r.spostati) { console.log(`   ✅ ${nome}: ${r.motivo}`); continue; }
    console.log(`   ${SECCO ? "○" : "🔄"} ${nome}: ${r.motivo} → ${destinazione}`);
    if (SECCO) continue;
    const dest = join(dirname(abs), destinazione);
    mkdirSync(dirname(dest), { recursive: true });
    const gia = existsSync(dest) ? readFileSync(dest, "utf8") : "";
    const testaStorico =
      `---\ntipo: storico\nfonte: ${nome}\nruotato: ${timbroOra()}\n---\n\n` +
      `> 📦 Storico di **${nome}** (${mese}). Spostato qui da \`node cervello/peso-contesto.mjs --ruota\`, perché il file vivo\n` +
      `> si rilegge a ogni giro e si spedisce alla Cabina. **Niente è stato cancellato.**\n\n`;
    writeFileSync(dest, gia ? `${gia.replace(/\n*$/, "\n")}\n${r.storico}\n` : `${testaStorico}${r.storico}\n`);
    writeFileSync(abs, r.vivo);
  }
  return codice;
}

function main() {
  let tetti;
  try {
    tetti = JSON.parse(readFileSync(TETTI, "utf8"));
  } catch {
    console.error(`⛔ PESO-CONTESTO CIECO: non ho potuto leggere i tetti (${TETTI}) — non è un verde.`);
    process.exit(2);
  }

  // AR-425 — il perimetro arriva dalle FONTI, non dai tetti. Ai file citati dal giro e dalla Cabina
  // si aggiungono quelli che un tetto ce l'hanno già: un tetto dichiarato non si perde mai di vista,
  // nemmeno se la citazione sparisce da giro.md.
  const { perimetro, citati_assenti, fonti } = perimetroVero(REPO);
  const daTetti = Object.keys(tetti.tetti || {});
  const tutti = [...new Set([...perimetro, ...daTetti])].sort();

  const misure = {};
  const mancanti = [];
  for (const rel of tutti) {
    const p = join(REPO, rel);
    if (!existsSync(p)) { mancanti.push(rel); continue; }
    misure[rel] = statSync(p).size;
  }
  if (!Object.keys(misure).length) {
    console.error("⛔ PESO-CONTESTO CIECO: nessun file misurabile.");
    process.exit(2);
  }
  // Chi entra nel contesto e non ha un tetto è SCOPERTO: oggi non veniva nemmeno misurato.
  const copertura = perimetroScoperto(perimetro, daTetti);

  if (AGGIORNA) {
    const t = tettiAggiornati(misure, tetti.tetti || {});
    const nuovo = { ...tetti, aggiornato: new Date().toISOString().slice(0, 10), tetti: t.tetti };
    writeFileSync(TETTI, JSON.stringify(nuovo, null, 2) + "\n");
    console.log(
      `📉 Tetti aggiornati: ${t.nati.length} nati, ${t.scesi.length} scesi (peso + ${Math.round(MARGINE * 100)}%). ` +
        `Il tetto scende, non si alza: i file cresciuti restano fuori.`,
    );
    process.exit(0);
  }

  const fuori = sforamenti(misure, tetti.tetti || {});
  if (SCOPERTI) {
    const senza = fuori.filter((f) => !Number.isFinite(f.tetto)).map((f) => f.file);
    if (!perimetro.length) { console.error("⚪ perimetro non derivabile: non so dire se manca un tetto"); process.exit(2); }
    if (senza.length) console.log(`❓ ${senza.length} file nel contesto senza tetto: ${senza.join(", ")}\n   Dopo la potatura: node cervello/peso-contesto.mjs --aggiorna`);
    else console.log(`✅ tutti i ${perimetro.length} file del contesto hanno un tetto`);
    process.exit(senza.length ? 1 : 0);
  }
  const totale = Object.values(misure).reduce((a, b) => a + b, 0);
  // AR-425 — un perimetro NON DERIVABILE rende cieco solo il VERDE, non il rosso.
  // Se le fonti (giro.md, pannello/src) non si trovano non so cosa altro dovrei pesare, quindi non
  // posso dire «va tutto bene»: quello sarebbe di nuovo il difetto, cioè una copertura che coincide
  // con la propria configurazione. Ma se qualcosa ha GIÀ sfondato il tetto, quel rosso l'ho visto
  // davvero e nasconderlo dietro un «non ho potuto misurare» sarebbe la bugia opposta.
  const perimetroCieco = perimetro.length === 0;
  const rc = perimetroCieco && fuori.length === 0 ? 2 : codiceUscita({ fuori: fuori.length });

  if (JSON_MODE) {
    console.log(
      JSON.stringify(
        { misure, tetti: tetti.tetti, fuori, totale, mancanti, perimetro: { fonti, misurati: perimetro.length, scoperti: copertura.scoperti, citati_assenti, copertura_pct: copertura.copertura_pct } },
        null,
        2
      )
    );
  } else {
    console.log(`\n⚖️  PESO DEL CONTESTO — ${Math.round(totale / 1024)} KB nei file che il giro rilegge a ogni passata`);
    console.log(
      perimetroCieco
        ? "   ⚪ PERIMETRO NON DERIVABILE: non ho trovato le fonti (cervello/giro.md, pannello/src). Peso solo i file già dichiarati — e questo non basta per dire «va tutto bene»."
        : `   Perimetro derivato da ${fonti.map((f) => f.fonte).join(" + ")}: ${perimetro.length} file · con un tetto ${copertura.copertura_pct ?? "n/d"}%`
    );
    for (const [f, b] of Object.entries(misure).sort((a, b) => b[1] - a[1])) {
      const t = (tetti.tetti || {})[f];
      const segno = !Number.isFinite(t) ? "❓" : b > t ? "⛔" : "✅";
      console.log(`   ${segno} ${f.replace("MyCity-Vault/90-Memoria-AI/", "")}: ${b.toLocaleString("it-IT")} B${Number.isFinite(t) ? ` (tetto ${t.toLocaleString("it-IT")})` : " — senza tetto"}`);
    }
    if (mancanti.length) console.log(`   ⚠️  dichiarati ma assenti: ${mancanti.join(", ")}`);
    // Due elenchi separati: «è cresciuto oltre il suo massimo» e «non ha mai avuto un massimo» sono
    // due problemi diversi e si riparano con due mosse diverse. Metterli insieme era il modo più
    // rapido per rendere illeggibile — e quindi ignorabile — il secondo.
    const cresciuti = fuori.filter((f) => Number.isFinite(f.tetto));
    const scoperti = fuori.filter((f) => !Number.isFinite(f.tetto));
    if (cresciuti.length) {
      console.log(`\n   ⛔ ${cresciuti.length} CRESCIUTI oltre il tetto:`);
      for (const f of cresciuti) console.log(`   • ${f.file}: ${f.motivo}`);
      // Il rimedio giusto per ogni file: chi ruota si ruota, la coda si alleggerisce solo delle card chiuse
      // (quelle aperte sono di Nicola), e un tetto si riabbassa solo DOPO il taglio (AR-747).
      console.log(`   Ruota: node cervello/peso-contesto.mjs --ruota (${Object.keys(ROTAZIONE).map((r) => r.split("/").pop()).join(", ")})`);
      console.log(`   La coda: node cervello/housekeeping-azioni.mjs sposta solo le card chiuse · poi node cervello/peso-contesto.mjs --aggiorna`);
    }
    if (scoperti.length) {
      console.log(`\n   ❓ ${scoperti.length} SCOPERTI (nel contesto, senza nessun massimo — AR-425):`);
      for (const f of scoperti) console.log(`   • ${f.file}: ${(f.byte / 1024).toFixed(0)} KB, ${f.motivo}`);
      console.log(`   Dai loro un tetto al peso di oggi: node cervello/peso-contesto.mjs --aggiorna (poi il tetto può solo scendere).`);
    }
  }
  process.exit(rc);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (RUOTA) ruotaTutto().then((c) => process.exit(c), (e) => { console.error(`⛔ rotazione fermata: ${e?.message || e}`); process.exit(2); });
  else main();
}
