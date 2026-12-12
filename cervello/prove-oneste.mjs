#!/usr/bin/env node
// 🛡️ PROVE-ONESTE — il guardiano che impedisce a un difetto di nascere già chiuso (AR-330).
//
// 🟢 Sola lettura: legge il cantiere e la storia di git, non scrive niente.
//
// Cosa controlla: per ogni difetto NON chiuso con una prova file+pattern, ricostruisce il file
// com'era alla data di nascita del difetto e verifica se la prova era GIÀ soddisfatta allora.
// Se lo era, quella riga descrive il sintomo, non la cura: il difetto potrebbe chiudersi da solo
// senza che nessuno abbia riparato niente. È successo il 27/7 alle 12:15 con 91 difetti su 173.
//
// Uso:
//   node cervello/prove-oneste.mjs            # verdetto + elenco delle prove sospette
//   node cervello/prove-oneste.mjs --elenco   # solo gli id, uno per riga (per gli script)
//
// Uscita (contratto guardiani, AR-322):
//   0 = tutte le prove controllabili sono oneste
//   1 = almeno una prova era già soddisfatta alla nascita  → violazione di dominio
//   2 = non ho potuto misurare (cantiere illeggibile, git muto) → cieco, non «verde»

import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { AD_ROOT } from "./git-github.mjs";
import { istanteNascita, nataGiaSoddisfatta, provaControllabile } from "./prove-regole.mjs";
import { storiaDelRepoCurata } from "./storia-git.mjs";
import { verdettoCopertura } from "./misura-parziale.mjs";

const CANTIERE = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json");

function git(args) {
  const r = spawnSync("git", args, { cwd: AD_ROOT, encoding: "utf8", timeout: 20000, maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? String(r.stdout) : null;
}

/**
 * Il file com'era alla data di nascita del difetto.
 *
 * `--before` su una data secca prende l'ultimo commit PRIMA di quel momento: è la fotografia che
 * l'autore della radiografia aveva davanti quando ha scritto la prova. Se il file a quel commit non
 * esisteva ancora, torna null → il guardiano dirà «cieco» su quel difetto, non «sospetto».
 *
 * AR-419 — la cecità c'era già ma era MUTA. Con una storia troncata `rev-list --before` di una data
 * anteriore al taglio non trova niente, questa funzione tornava null e il guardiano stampava
 * «impossibile ricostruire il file alla data di nascita»: vero, ma chi legge capisce «file nato
 * dopo», non «in questa sessione non posso ricostruire NIENTE». Sono due frasi che portano a due
 * decisioni diverse, e la seconda è quella giusta. Ora la storia si chiede prima e il motivo si
 * dice, che è tutta la differenza fra essere ciechi e saperlo.
 */
export function testoAllaNascita(file, nato, run = git, storia = null) {
  const s = storia || storiaDelRepoCurata(AD_ROOT);
  if (!s.intera) return null;
  const istante = istanteNascita(nato);
  if (!file || !istante) return null;
  // L'istante DEVE essere completo: con una data secca l'approxidate di git riempie l'ora con quella
  // corrente e la «fotografia alla nascita» diventa il file di adesso. Vedi istanteNascita().
  const sha = run(["rev-list", "-1", `--before=${istante}`, "HEAD"]);
  if (!sha || !sha.trim()) return null;
  return run(["show", `${sha.trim()}:${file}`]);
}

/** Il percorso del cantiere, relativo alla radice: è quello che git vuole dopo `sha:` e dopo `--`. */
const CANTIERE_NEL_REPO = "MyCity-Vault/90-Memoria-AI/auto-coscienza/cantiere-difetti.json";

/**
 * Su quale file puntava la prova di ogni scheda il giorno in cui la scheda è entrata nel cantiere.
 *
 * PERCHÉ ESISTE (11/12/2026). Il cancello usciva 2 su ogni richiesta, con la storia INTERA sul
 * runner: l'unica prova a pattern rimasta aperta, AR-352, nata il 29/7, punta a
 * `cervello/MANUALE-AD.md`, che è nato il 5/11 (#930). Quel giorno le regole dell'AD sono passate da
 * CLAUDE.md al manuale, e la prova è stata spostata insieme al testo. Il file di adesso alla nascita
 * non c'era: nessun fetch lo farà comparire, e il guardiano restava cieco per sempre.
 *
 * Ma il cantiere è sotto git anche lui: la riga che ha portato la scheda dice su quale file la prova
 * guardava quando è nata. Non è una dichiarazione da fidarsi: è la fotografia scritta quel giorno, e
 * qui si legge, non si chiede.
 *
 * Il legame con la scheda è per uguaglianza sull'id (catalogo, voce 22): `-S` trova solo i commit
 * in cui il numero di righe `"id": "<id>"` cambia, poi la scheda si cerca nel JSON con `d.id === id`.
 *
 * UNA scansione per tutte le schede, non una per scheda: ogni `log -S` rilegge le 1.307 versioni del
 * cantiere (circa 1,8 s misurati l'11/12); una per scheda, con le 16 prove a pattern che c'erano il
 * 10/12, avrebbe fatto mezzo minuto (catalogo, voce 20: si misura il caso peggiore).
 *
 * @returns {Map<string, {file:string|null, sha:string}>} solo le schede che la storia sa datare;
 *   `file: null` = entrata nel cantiere senza una prova a file. Chi manca resta cieco, come prima.
 */
export function fileDelleProveAllaNascita(ids, run = git) {
  const cercati = [...new Set((ids || []).filter((x) => typeof x === "string" && x))];
  const trovati = new Map();
  if (!cercati.length) return trovati;
  const alternative = cercati.map((id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const commit = run([
    "log",
    "--reverse",
    "--format=%H",
    "--pickaxe-regex",
    `-S"id":[[:space:]]*"(${alternative})"`,
    "HEAD",
    "--",
    CANTIERE_NEL_REPO,
  ]);
  const elenco = String(commit || "").split("\n").map((r) => r.trim()).filter(Boolean);
  for (const sha of elenco) {
    if (trovati.size === cercati.length) break;
    const testo = run(["show", `${sha}:${CANTIERE_NEL_REPO}`]);
    if (!testo) continue;
    let cantiere;
    try {
      cantiere = JSON.parse(testo);
    } catch {
      continue;
    }
    for (const d of cantiere?.difetti || []) {
      if (!d || !cercati.includes(d.id) || trovati.has(d.id)) continue;
      const file = d.verifica?.file;
      trovati.set(d.id, { file: typeof file === "string" && file.trim() ? file.trim() : null, sha });
    }
  }
  return trovati;
}

/**
 * Il testo su cui si misura la prova di una scheda alla sua nascita, e da dove viene.
 *
 * Prima strada: il file che la prova nomina adesso, com'era alla nascita (quella di sempre).
 * Seconda strada, SOLO se la storia è intera e il file di adesso alla nascita non c'era: il file su cui
 * la prova puntava quando la scheda è entrata nel cantiere, com'era alla nascita. Si misura lì la prova
 * di ADESSO (pattern e verso di oggi): la domanda resta «questa prova era già vera quel giorno?», solo
 * guardata nel posto dove il testo stava allora.
 *
 * Se il file di allora è lo stesso di adesso, o non c'era nemmeno lui, la scheda resta cieca.
 *
 * `allora` è la mappa di `fileDelleProveAllaNascita`, già calcolata per tutte le schede; senza, la
 * chiede per questa scheda sola.
 *
 * @returns {{testo:string|null, file:string|null, spostato:boolean}}
 */
export function testoDaMisurare(d, run = git, storia = null, allora = null) {
  const s = storia || storiaDelRepoCurata(AD_ROOT);
  const file = d?.verifica?.file || null;
  const qui = testoAllaNascita(file, d?.nato, run, s);
  if (qui != null || !s.intera) return { testo: qui, file, spostato: false };
  const prima = (allora || fileDelleProveAllaNascita([d?.id], run)).get(d?.id);
  if (!prima?.file || prima.file === file) return { testo: null, file, spostato: false };
  const testoAllora = testoAllaNascita(prima.file, d?.nato, run, s);
  return testoAllora == null ? { testo: null, file, spostato: false } : { testo: testoAllora, file: prima.file, spostato: true };
}

/** Dove sta la scelta che manca: la si nomina, così chi legge l'uscita la trova senza cercarla. */
const SCELTA_DI_NICOLA =
  "Cosa debba dire il guardiano quando le prove a pattern sono finite lo sceglie Nicola: LAVORO-APERTO.md, sezione «La macchina», voce «Il cancello torna a misurare»";
/** Cosa succede chiudendo le ultime prove a pattern: al singolare per una, al plurale per più. */
function ultimeProve(n) {
  const la = n === 1 ? "Chiuderla o cambiarla" : "Chiuderle o cambiarle";
  return `${la} in un comando lascia il guardiano senza niente da misurare, e il cancello esce 2 su ogni richiesta. ${SCELTA_DI_NICOLA}.`;
}
const conta = (n, una, tante) => `${n} ${n === 1 ? una : tante}`;

/**
 * Il consiglio quando il verdetto è cieco, scelto dalla causa MISURATA (AR-1515, collaudo del 12/12).
 *
 * Prima il consiglio era uno solo per tutti i ciechi. Su main diceva `git fetch --unshallow` anche con la
 * storia intera, e dopo la prima cura diceva «file nato dopo» anche con zero prove da guardare: due
 * diagnosi mai misurate. Nel caso «zero prove» il secondo consiglio prescriveva proprio il gesto (cambiare
 * l'ultima prova in un comando) che porta a quel caso. Qui ogni causa ha la sua frase.
 */
export function consiglioDelCieco({ controllate = 0, intera = false, ciechi = [] } = {}) {
  if (controllate === 0) {
    return `Non c'è nessuna prova a pattern aperta, quindi non c'è niente da misurare: né un fetch né una prova comportamentale cambiano questa uscita. ${SCELTA_DI_NICOLA}.`;
  }
  if (!intera) return "La storia di git qui è tagliata: per misurare serve quella intera (git fetch --unshallow, o fetch-depth: 0 nel checkout).";
  const nascita = ciechi.filter((c) => c.causa === "nascita").length;
  const file = ciechi.length - nascita;
  const frasi = ["La storia è intera, quindi un fetch non aiuta."];
  if (nascita) {
    frasi.push(`${conta(nascita, "scheda non ha", "schede non hanno")} una nascita leggibile: il campo «nato» vuole una data vera nella forma "AAAA-MM-GG HH:MM".`);
  }
  if (file) {
    frasi.push(
      `${conta(file, "prova punta", "prove puntano")} a un file che alla nascita della scheda non c'era, e la storia del cantiere non dice dove guardava quel giorno. Si cura con una prova comportamentale, {"comando": …}.`,
    );
    if (file === controllate) frasi.push(`Attenzione: ${file === 1 ? "è l'unica prova a pattern aperta" : "sono tutte le prove a pattern aperte"}. ${ultimeProve(file)}`);
  }
  return frasi.join(" ");
}

/**
 * L'avviso prima di chiudere (AR-1515, collaudi del 12/12). Se chiudere UNA delle prove misurate basta a rendere
 * cieco il guardiano, lo si dice qui, col verde e col rosso: è l'uscita che legge chi sta per chiuderla.
 * Prima guardava solo «una prova controllata»: con una misurata e una cieca (50%) taceva, e chiudendo la misurata
 * il cancello andava a 2. La regola è quella del verdetto (verdettoCopertura): nessuna soglia ripetuta a mano.
 */
export function avvisoPrimaDiChiudere({ controllate = 0, misurate = [] } = {}) {
  if (!misurate.length) return "";
  const dopo = verdettoCopertura({ controllate: controllate - 1, misurate: misurate.length - 1, violazioni: 0 });
  if (dopo.esito !== "cieco") return "";
  if (controllate === 1) return `${misurate[0]} è l'ultima prova a pattern aperta. ${ultimeProve(1)}`;
  const quali = misurate.length === 1 ? `${misurate[0]} è l'unica prova misurata` : `${misurate.join(", ")} sono le sole prove misurate`;
  return `${quali} su ${controllate}: chiuderne una o cambiarla in un comando lascia il guardiano sotto la metà, e il cancello esce 2 su ogni richiesta. ${SCELTA_DI_NICOLA}.`;
}

function main() {
  if (!existsSync(CANTIERE)) {
    console.error("prove-oneste: cantiere-difetti.json assente → non posso misurare");
    process.exit(2);
  }
  let cantiere;
  try {
    cantiere = JSON.parse(readFileSync(CANTIERE, "utf8"));
  } catch (e) {
    console.error(`prove-oneste: cantiere illeggibile (${e.message}) → non posso misurare`);
    process.exit(2);
  }

  // Una volta sola per esecuzione: la risposta non cambia dentro un giro, e chiederla per ognuno
  // dei ~200 difetti significherebbe lanciare git 200 volte per sapere la stessa cosa.
  const storia = storiaDelRepoCurata(AD_ROOT);

  const aperti = (cantiere.difetti || []).filter((d) => d && d.stato !== "chiuso");
  const sospette = [];
  const ciechi = [];
  const spostate = [];
  let controllate = 0;

  const daMisurare = aperti.filter((d) => provaControllabile(d.verifica));
  // Le schede il cui file di adesso alla nascita non c'era: per loro sole, una scansione sola del
  // cantiere nella storia (fileDelleProveAllaNascita). Con la storia troncata non si cerca niente.
  const senzaFileAllaNascita = storia.intera
    ? daMisurare.filter((d) => testoAllaNascita(d.verifica.file, d.nato, git, storia) == null).map((d) => d.id)
    : [];
  const allora = fileDelleProveAllaNascita(senzaFileAllaNascita, git);

  for (const d of daMisurare) {
    controllate++;
    const m = testoDaMisurare(d, git, storia, allora);
    // Misurata nel posto dove il testo stava alla nascita: il motivo deve nominare QUEL file, non
    // quello di adesso, o chi legge va a cercare il pattern dove alla nascita non poteva esserci.
    const verifica = m.spostato ? { ...d.verifica, file: m.file } : d.verifica;
    const r = nataGiaSoddisfatta(verifica, m.testo);
    if (m.spostato && r.esito !== "cieco") spostate.push({ d, file: m.file });
    if (r.esito === "sospetta") sospette.push({ d, motivo: r.motivo });
    else if (r.esito === "cieco") ciechi.push({ d, motivo: r.motivo, causa: istanteNascita(d.nato) ? "file" : "nascita" });
  }

  const soloElenco = process.argv.includes("--elenco");
  if (soloElenco) {
    for (const s of sospette) console.log(s.d.id);
    // AR-353: anche qui un elenco vuoto può voler dire «niente da segnalare» oppure «non ho
    // guardato». Chi consuma questo output negli script deve poter distinguere i due casi.
    process.exit(verdettoCopertura({ controllate, misurate: controllate - ciechi.length, violazioni: sospette.length }).codice);
  }

  // AR-353 — il verdetto NON guarda più solo `sospette.length`.
  //
  // Il difetto, misurato il 29/7 in questa stessa sessione: 145 prove controllate, ZERO misurate
  // (clone superficiale: il passato non c'è), e questa riga stampava «✅ nessuna era già soddisfatta
  // alla nascita» uscendo 0. «Non ho trovato niente» e «non ho potuto guardare» producevano la stessa
  // frase e lo stesso codice d'uscita — quindi il vincolo di cecità già scritto in giro.sh (che
  // scatta su rc≥2) non si alzava mai, e il giro riceveva un verde per una misura mai fatta.
  //
  // La decisione sta in `verdettoCopertura` (misura-parziale.mjs), fuori di qui e pura: tre esiti,
  // 0 misurato e pulito · 1 violazione · 2 cieco, secondo il contratto dei guardiani (AR-322).
  const misurate = controllate - ciechi.length;
  const verdetto = verdettoCopertura({ controllate, misurate, violazioni: sospette.length });

  // Contratto AR-307: prima riga = verdetto in una riga, poi il dettaglio.
  if (verdetto.esito === "violazione") {
    console.log(
      `❌ PROVE DISONESTE: ${sospette.length} difetti su ${misurate} misurati (di ${controllate} controllati) hanno una prova già soddisfatta alla nascita — si chiuderebbero da soli senza che nessuno ripari niente (AR-330).`,
    );
  } else if (verdetto.esito === "cieco") {
    console.log(`⚪ PROVE NON MISURATE: ${verdetto.motivo} — questo NON è un verde (AR-353).`);
  } else {
    console.log(`✅ Prove oneste: ${misurate} prove misurate su ${controllate} controllate, nessuna era già soddisfatta alla nascita.`);
  }
  for (const s of sospette) {
    console.log(`  · ${s.d.id} [${s.d.gravita}] ${String(s.d.titolo).slice(0, 80)}`);
    console.log(`      ${s.motivo}`);
  }
  if (spostate.length) {
    console.log(`\n↪️  ${spostate.length} misurate sul file a cui puntavano il giorno in cui sono nate (quello di adesso alla nascita non c'era):`);
    for (const x of spostate.slice(0, 5)) console.log(`  · ${x.d.id}: ${x.d.verifica.file} → misurata su ${x.file}`);
    if (spostate.length > 5) console.log(`  · …e altre ${spostate.length - 5}`);
  }
  if (!storia.intera && controllate > 0) {
    // Con zero prove la storia non c'entra: dirlo farebbe cercare la cura in un fetch (AR-1515, collaudo del 12/12).
    // AR-419: dirlo UNA volta, in cima all'elenco dei ciechi, invece di lasciare che ogni riga
    // suggerisca «file nato dopo». Il motivo cambia cosa deve fare chi legge.
    console.log(`\n⚪ NESSUNA prova è ricostruibile in questa sessione — ${storia.motivo}.`);
    console.log(`   Non è che i file siano nati dopo: è che il passato non c'è.`);
  }
  if (ciechi.length) {
    console.log(`\n👁️  ${ciechi.length} non misurabili (file nato dopo, o storia non ricostruibile): non contano come verdi né come rossi.`);
    for (const c of ciechi.slice(0, 5)) console.log(`  · ${c.d.id}: ${c.motivo}`);
    if (ciechi.length > 5) console.log(`  · …e altri ${ciechi.length - 5}`);
  }
  if (sospette.length) {
    console.log(
      `\n→ Come si ripara: la prova deve citare qualcosa che esisterà SOLO col fix installato. Meglio ancora, sostituiscila con una prova comportamentale: {"comando":"node cervello/test/<nome>.test.mjs"}.`,
    );
  }
  if (verdetto.esito === "cieco") {
    console.log(`\n→ Copertura ${Math.round(verdetto.copertura * 100)}%: esco 2 (cieco), non 0. ${consiglioDelCieco({ controllate, intera: storia.intera, ciechi })}`);
  } else {
    // AR-1515, collaudi del 12/12: la trappola va detta dove agisce chi chiude, non solo nella memoria.
    const cieche = new Set(ciechi.map((c) => c.d.id));
    const avviso = avvisoPrimaDiChiudere({ controllate, misurate: daMisurare.map((d) => d.id).filter((id) => !cieche.has(id)) });
    if (avviso) console.log(`\n⚠️  ${avviso}`);
  }
  process.exit(verdetto.codice);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
