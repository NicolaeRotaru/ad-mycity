#!/usr/bin/env node
// 🔎 COLLAUDO — il ricontrollo del lavoro FINITO, prima che il mio «fatto» arrivi a Nicola.
//
// PERCHÉ ESISTE (Nicola, 4/8): «ogni volta che finisci un lavoro e ti chiedo di ricontrollare,
// trovi sempre cose che non hai fatto o problemi che non hai visto. Ho bisogno che il sorvegliante,
// o chi è incaricato, ricontrolli il lavoro fatto, lo analizzi più e più volte e lo completi al
// 100% — così non devo dirtelo io, tantissime volte di fila.»
//
// Aveva ragione, e la prova è nell'architettura. La revisione esisteva in tre momenti, e nessuno è
// quello in cui il suo «ricontrolla» trova le cose:
//   · mentre lavoro     → sorvegliante.mjs: guarda il DELTA dell'ultima modifica, mai il lavoro intero.
//   · quando dico fatto → cancello-stop.mjs: guarda cosa sto LASCIANDO INDIETRO (esiti, allarmi,
//     testi difficili) — non rilegge il lavoro.
//   · in CI             → cancello-lotto.mjs: prove e guardiani, quando la PR è già scritta.
//
// Il «ricontrolla» che Nicola fa a mano — rileggere TUTTO il lavoro finito e confrontarlo con la
// richiesta — non lo faceva nessuna guardia. E funziona proprio perché arriva a lavoro finito: il
// pezzo MAI scritto non compare in nessun diff incrementale, lo vede solo uno sguardo fresco sul
// tutto. Per questo qui il ricontrollo non è un consiglio: è un cancello.
//
// COME FUNZIONA. Al momento dello «fatto» (hook Stop), se in questo turno c'è del lavoro:
//   ① la prima volta il cancello NON mi lascia chiudere: mi obbliga al giro di collaudo — rileggere
//      la richiesta, rileggere il diff intero file per file, eseguire le prove — e mi consegna il
//      verdetto del sorvegliante calcolato sull'INTERO perimetro del lavoro, non sull'ultima modifica.
//   ② se il giro di collaudo non cambia niente, il lavoro è confermato: si chiude, e la stessa
//      impronta non viene più richiesta (un freno che richiede all'infinito la stessa cosa viene
//      spento in una settimana).
//   ③ se il giro TROVA e corregge, l'impronta del lavoro cambia: al prossimo «fatto» il collaudo
//      riparte da capo, sul lavoro nuovo, dallo STESSO punto di partenza (il perimetro resta quello
//      del primo giro, memorizzato nel registro — senza, le correzioni committate sparirebbero dal
//      diff e il secondo giro guarderebbe il nulla). È il «più e più volte» chiesto da Nicola: si
//      ripete finché un giro esce a mani vuote — mai due volte sullo stesso stato.
//   ④ E HA UN TETTO (AR-1018): al TERZO giro che cambia ancora lo stesso lavoro non ne parte un
//      quarto. Il cancello ferma una volta sola per dire «la scelta passa a Nicola», poi tace su
//      quel pezzo. È la regola «Quando fermarsi» della skill cantiere, che prima stava solo scritta.
//      Il rosso si conta quando il giro chiesto TORNA col lavoro cambiato, mai al «fatto» dopo: lì
//      il cambiamento può essere una richiesta nuova, e una richiesta nuova è un altro pezzo.
//
// LA BASE (AR-560): il diff si misura dal punto memorizzato, ma solo se l'antenato comune con
// origin/main ci sta dentro. Se main è entrato nel ramo dopo quel punto (fusione, reset, rebase), il
// lavoro arrivato da main non entra come mio: la base diventa l'antenato comune, e il referto lo dice.
//
// L'IMPRONTA. Il lavoro è «lo stesso» quando niente si è mosso: il commit in testa, il contenuto
// delle modifiche non committate, i file nuovi (nome, dimensione, ora). Una qualunque di queste
// cose cambia → l'impronta cambia → il collaudo torna dovuto.
//
// TARATURE DICHIARATE, cioè i motivi per cui questa guardia può sopravvivere:
//   · vale SOLO dentro l'hook Stop: fuori (CI, comando a mano) non c'è nessun modello a cui chiedere
//     il ricontrollo, e un cancello rosso per costruzione in CI si impara a ignorare in tre giorni.
//   · rispetta la valvola anti-cappio dello Stop: se il turno è già stato fermato una volta, non
//     riferma — il lavoro cambiato si ricollauda al turno dopo, non in un cappio adesso.
//   · un turno senza lavoro (solo letture, solo chat) passa senza una parola.
//
// COSA NON FA, e va detto: non sa se il lavoro è GIUSTO nel merito — quello lo dicono le prove con
// un fallimento vero, e alla fine Nicola. Questa guardia obbliga il ricontrollo e porta i fatti
// misurabili; la rilettura vera la fa il modello, che è l'unico a conoscere la richiesta del turno.
//
// Uso:
//   node cervello/collaudo.mjs             # stato: un collaudo è dovuto o no, e perché (sola lettura)
//   node cervello/collaudo.mjs --registro  # l'ultimo registro scritto
// Exit: 0 = niente di dovuto (o già collaudato) · 1 = un collaudo è dovuto · 2 = non ho potuto misurare
//
// 🟢 Sola lettura sul repo. L'UNICA scrittura è il registro in `cervello/_tmp_collaudo.json`, fuori
//    da git — come il battito del sorvegliante e l'ancora dello Stop, per lo stesso motivo:
//    verificare non deve costare un diff (AR-464).

import { createHash } from "node:crypto";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { verdettoDelDelta } from "./sorvegliante.mjs";
import { percorsiDaGit } from "./percorsi-git.mjs";
import { gitEsegui } from "./git-github.mjs";
import { CARTELLINO_REL } from "./timbra.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = dirname(QUI);

/** Il registro vive fuori da git, come il battito del sorvegliante e per lo stesso motivo. */
export const REGISTRO_COLLAUDO = "cervello/_tmp_collaudo.json";

// ─────────────────────────────────────────────────────────────────────────────
// IL CUORE — funzioni pure. Nessun I/O, nessun git: una prova le esegue su stati finti, e il
// mutante può renderla rossa (skill cantiere ③: la logica che decide sta dove un test la ESEGUE).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * L'impronta del lavoro: cambia se qualunque cosa del lavoro si muove.
 *
 * `testa` = il commit in testa (copre tutto il lavoro committato) · `diff` = il contenuto delle
 * modifiche non committate (i NOMI non bastano: correggere una riga in un file già modificato non
 * cambia l'elenco dei nomi, e l'impronta direbbe «uguale» su un lavoro diverso) · `nuovi` = i file
 * che git non conosce ancora, con dimensione e ora (il contenuto costerebbe una lettura per file a
 * ogni chiusura; dimensione+ora cambiano a ogni salvataggio, ed è quello che serve).
 */
export function improntaLavoro({ testa = "", diff = "", nuovi = [] } = {}) {
  const h = createHash("sha256");
  h.update(String(testa));
  h.update("\n");
  h.update(String(diff));
  h.update("\n");
  for (const f of nuovi) h.update(`${f.file}·${f.dim}·${f.quando}\n`);
  return h.digest("hex").slice(0, 16);
}

/**
 * La decisione: cosa fa il collaudo a questo «fatto».
 *
 * Quattro esiti, e il perché di ognuno:
 *   `chiedi`   — c'è lavoro non ancora collaudato: il cancello ferma e obbliga il giro di collaudo.
 *   `promuovi` — il giro di collaudo appena fatto non ha cambiato niente (stessa impronta al
 *                secondo stop): il lavoro è confermato, si scrive «pulito» e non si richiede più.
 *   `rimanda`  — il giro di collaudo ha CAMBIATO il lavoro, ma il turno è già stato fermato una
 *                volta: non si incappia adesso — il registro resta «chiesto» e il prossimo «fatto»
 *                ricomincia da capo sul lavoro nuovo.
 *   `niente`   — nessun lavoro, o lavoro già collaudato pulito e mai più toccato.
 *
 * `pendente` è la ragione per cui `lavoro` da solo non basta: se il giro di collaudo committa le
 * correzioni e l'ancora dello Stop si sposta, il diff del turno dopo è vuoto — ma il registro
 * «chiesto» ricorda che quel lavoro non è mai uscito pulito, e il ricontrollo resta dovuto.
 */
/**
 * Il tetto dei giri che cambiano ancora lo stesso lavoro (AR-1018). Tre, come la skill cantiere
 * («al terzo rosso sullo stesso pezzo non riparte da solo, la scelta passa a Nicola»).
 */
export const TETTO_GIRI_ROSSI = 3;

/**
 * Quanti giri di questo pezzo hanno già CAMBIATO il lavoro. Pura, e separata perché è il conto su
 * cui scatta il tetto. Un registro scritto prima del tetto non ha il campo `rossi`, e lì il conto
 * riparte da zero: il numero del giro non dice se un giro era interrotto o aveva corretto, e un tetto
 * che scatta su un conto ricostruito a occhio è un'accusa non misurata. Il prezzo è dichiarato: un
 * pezzo già lungo può fare al massimo tre giri in più, una volta sola.
 */
export function rossiGiaContati(registro = null) {
  if (!registro) return 0;
  return Number.isInteger(registro.rossi) && registro.rossi >= 0 ? registro.rossi : 0;
}

export function verdettoCollaudo({ lavoro = false, impronta = "", registro = null, giaBloccato = false, headUgualeABase = false } = {}) {
  // 🔁 IL GEMELLO DEL CICLO DI `scegliPerimetro` (AR-819), sull'altra metà del sistema.
  //
  // Un registro rimasto «chiesto» sul disco da una sessione passata non muore da solo: il suo `da`
  // resta un antenato di ogni HEAD futuro — è storia vera — quindi `baseDelCollaudo` lo ripesca
  // ogni volta e il collaudo torna dovuto su lavoro che nessuna sessione nuova ha mai aperto.
  // Quel registro esiste per portare il collaudo attraverso più «fatto» dello STESSO turno, non
  // per sopravvivere al turno che l'ha scritto.
  //
  // ⚠️ AR-820 — E QUI IL PRIMO FIX ERA TROPPO LARGO, trovato riguardando questo file prima di
  // consegnare. Diceva: «HEAD pubblicato → niente da ricollaudare», e basta. Ma HEAD può essere
  // uguale a origin/main mentre sul disco c'è lavoro NON committato — cioè lavoro non pubblicato
  // eccome. Con quella riga il collaudo si sarebbe spento proprio nel turno che ne ha bisogno, e
  // il freno sarebbe diventato più debole di prima nel nome di ripararlo.
  //
  // Quello che va spento è solo il REGISTRO VECCHIO: se HEAD è pubblicato, un «chiesto» rimasto
  // sul disco è di un turno che non esiste più. Il lavoro vero, se c'è, si ricollauda dal giro 1.
  //
  // E la riga basta da sola: con `pendente` spento, il caso «HEAD pubblicato e disco pulito» cade
  // nel `!lavoro && !pendente` della riga dopo, che c'era già. Una seconda uscita esplicita sarebbe
  // stata codice morto — l'ho scritta, la mutazione l'ha dimostrata inutile (restava verde
  // rompendola) e l'ho tolta: è la domanda ④ del collaudo, «il codice aggiunto è davvero usato?».
  const pendente = registro?.esito === "chiesto" && !headUgualeABase;
  const stessa = Boolean(registro) && registro.impronta === impronta;
  // 🧱 AR-1018 — IL PEZZO GIÀ PASSATO A NICOLA NON SI RICHIEDE, MA SOLO LUI. Il registro «tetto»
  // tace finché il lavoro è quello (stessa impronta). Qualunque cambiamento dopo è lavoro nuovo, e
  // riparte dal giro 1. Al primo giro c'era anche «stessa base»: con il lavoro non committato la base
  // non si muove mai, e il tetto spegneva il collaudo di ogni richiesta successiva (collaudo B, 11/12).
  const fermo = registro?.esito === "tetto" && !headUgualeABase && stessa;
  if (fermo) return { azione: "niente" };
  if (!lavoro && !pendente) return { azione: "niente" };
  if (stessa && registro.esito === "pulito") return { azione: "niente" };
  // `attesa` = il cancello ha appena chiesto un giro e aspetta che torni. Un registro scritto prima
  // di questo campo vale «in attesa», che era il comportamento di prima.
  const inAttesa = pendente && registro.attesa !== false;
  if (giaBloccato) {
    if (stessa && inAttesa) return { azione: "promuovi", giro: registro.giro || 1 };
    // IL ROSSO SI MISURA QUI, E SOLO QUI: è l'unico momento in cui il cambiamento è sicuramente del
    // giro di collaudo (il cancello l'ha chiesto e il turno torna con il lavoro diverso). Contarlo al
    // «fatto» dopo, come al primo giro, metteva nel conto anche il lavoro di una richiesta nuova.
    if (inAttesa) return { azione: "rimanda", rosso: true, rossi: rossiGiaContati(registro) + 1 };
    return { azione: "rimanda" };
  }
  // Dopo un giro che ha corretto, il registro tiene l'impronta CORRETTA. Se al «fatto» dopo il lavoro
  // è ancora quello, il giro nuovo è sullo stesso pezzo e il conto dei rossi continua. Se è cambiato,
  // è arrivato lavoro nuovo (una richiesta nuova): è un altro pezzo, e il conto riparte da zero.
  const pezzoNuovo = pendente && !inAttesa && !stessa;
  const rossi = pendente && !pezzoNuovo ? rossiGiaContati(registro) : 0;
  if (rossi >= TETTO_GIRI_ROSSI) return { azione: "tetto", giro: registro.giro || rossi, rossi };
  if (pezzoNuovo) return { azione: "chiedi", giro: 1 };
  if (rossi) return { azione: "chiedi", giro: (registro.giro || 0) + 1, rossi };
  return { azione: "chiedi", giro: pendente ? (registro.giro || 0) + 1 : 1 };
}

/**
 * 🧭 AR-560 — LA BASE CHE SI SPOSTA SOTTO I PIEDI. Pura: la decisione, senza git.
 *
 * Il punto di partenza memorizzato al primo giro va bene finché il ramo resta fermo. Ma quando il
 * lavoro di main ENTRA nel ramo dopo quel punto, `git diff <punto>` lo mette dentro come lavoro mio.
 * Succede in due modi, e il primo giro ne curava uno solo:
 *   · il ramo riportato su un main più nuovo (reset, rebase): il punto vecchio sta PRIMA del comune;
 *   · main FUSO dentro il ramo (`git merge origin/main`), il caso normale qui: 294 fusioni da
 *     ottobre. Il punto vecchio e il comune stanno su due linee diverse, nessuno contiene l'altro.
 * Successo davvero: base del 4/8, main del 10/8, sei giorni di commit del server presentati come
 * lavoro mio da ricontrollare.
 *
 * La domanda giusta è «il comune è dentro la scelta?». Se sì (l'ancora di un turno sta più avanti
 * del comune), la scelta è più stretta e giusta, e resta lei. Se no, dopo la scelta nel ramo è entrato
 * main, per una strada o per l'altra: la base diventa il comune, e si dichiara.
 *
 * @param scelta la base che il collaudo avrebbe usato (memorizzata, ancora del turno, o HEAD)
 * @param comune l'antenato comune fra HEAD e origin/main, o `null` se git non l'ha saputo dire
 * @param comuneDentroLaScelta `true` se `comune` è un antenato di `scelta`
 * @param rif il nome del ramo pubblicato da cui viene `comune` (solo per il testo)
 * @returns {{base: string|null, nota: string|null}}
 */
export function ancoraAllaBaseVera({ scelta = null, comune = null, comuneDentroLaScelta = true, rif = "origin/main" } = {}) {
  if (!scelta) return { base: scelta, nota: null };
  if (!comune) {
    return {
      base: scelta,
      nota: `non ho potuto calcolare l'antenato comune con ${rif}: misuro dal punto di partenza memorizzato, e se il ramo è stato riportato su un main più nuovo qui dentro può esserci lavoro di main (AR-560).`,
    };
  }
  if (scelta === comune || comuneDentroLaScelta) return { base: scelta, nota: null };
  return {
    base: comune,
    nota: `la base si è mossa: dopo il punto di partenza memorizzato (${String(scelta).slice(0, 9)}) nel ramo è entrato lavoro di ${rif} (un'unione, o il ramo riportato su un main più nuovo). Misuro dall'antenato comune ${String(comune).slice(0, 9)}: il lavoro arrivato da main non è tuo e non entra nel collaudo. Dopo un'unione nel diff può comparire anche lavoro tuo di turni passati su questo ramo (AR-560).`,
  };
}

/**
 * Le istruzioni del giro di collaudo: il testo che il cancello dello Stop mi mette davanti.
 *
 * Aprono con ❌ per due motivi che non sono estetica: nel verdetto dello Stop una riga ❌ blocca la
 * chiusura, e tiene ferma l'ancora del turno — così il perimetro non scivola sotto i piedi del
 * giro di collaudo. I quattro passi sono il «ricontrolla» di Nicola trascritto: la richiesta prima
 * del diff, il diff vero prima della memoria, le prove prima dei ricordi.
 */
export function righeCollaudo({ giro = 1, nFile = 0, da = null, voci = [], notaBase = null } = {}) {
  const comando = `git diff ${da || "HEAD"}`;
  const righe = [
    `❌ COLLAUDO DEL LAVORO FINITO — giro ${giro}, ${nFile} file toccati: prima di dire «fatto», questo lavoro va ricontrollato TUTTO (AR-532)` +
      `\n   → ① rileggi la RICHIESTA di Nicola di questo turno e fai l'elenco di OGNI cosa chiesta: per ognuna scrivi FATTA (e dove si vede), MANCANTE (falla adesso) o NON FATTA APPOSTA (col perché).` +
      `\n   → ② rileggi il lavoro INTERO, file per file, dal diff vero — non a memoria: \`${comando}\` e \`git status --short\`.` +
      `\n   → ③ esegui le prove che toccano i file cambiati e guarda i RISULTATI, non i ricordi.` +
      `\n   → ④ l'asticella: hai considerato almeno un'altra strada? dichiara quale e perché hai scelto questa — se non ne esiste nemmeno una, ti sei fermato alla prima cosa che funziona.` +
      `\n   → ⑤ sistemato ciò che trovi, chiudi dichiarando cosa hai verificato e cosa NON hai potuto verificare.` +
      `\n   → se correggi qualcosa l'impronta del lavoro cambia e il collaudo riparte al prossimo «fatto»: si ripete finché un giro esce a mani vuote, o fino al terzo giro che corregge ancora (poi la scelta passa a Nicola).` +
      (notaBase ? `\n   → ℹ️ ${notaBase}` : ""),
  ];
  const rosse = voci.filter((v) => v.gravita === "grave").slice(0, 5);
  const gialle = voci.filter((v) => v.gravita === "media").slice(0, 3);
  if (rosse.length || gialle.length) {
    righe.push(
      `❌ e il giro del sorvegliante sull'INTERO lavoro (non solo l'ultima modifica) trova già questo:` +
        [...rosse, ...gialle]
          .map((v) => `\n   → ${v.gravita === "grave" ? "❌" : "⚠️"} ${v.classe} · ${v.file}${v.riga ? ":" + v.riga : ""} — ${v.cosa}`)
          .join(""),
    );
  }
  return righe;
}

/**
 * Il messaggio del tetto (AR-1018): UNA riga che ferma una volta sola, e non è un altro giro.
 *
 * Apre con ❌ perché è l'unico modo in cui il cancello dello Stop si fa leggere: una nota a uscita 0
 * non la vede nessuno, e «la scelta passa a Nicola» detto a nessuno è un tetto finto. Le voci gravi
 * del sorvegliante sull'intero lavoro entrano nel messaggio: Nicola sceglie sapendo cosa resta.
 */
export function righeTetto({ giro = TETTO_GIRI_ROSSI, rossi = TETTO_GIRI_ROSSI, voci = [] } = {}) {
  const gravi = voci.filter((v) => v.gravita === "grave");
  return [
    `❌ COLLAUDO — TETTO RAGGIUNTO: ${rossi} giri di fila hanno cambiato ancora questo lavoro (ultimo giro: ${giro}). Un altro giro non parte da solo: la scelta passa a Nicola (AR-1018, skill cantiere «Quando fermarsi»).` +
      `\n   → NON rifare il collaudo da capo: scrivi a Nicola, nel messaggio finale, cosa hanno corretto i giri e cosa NON hai potuto verificare.` +
      `\n   → chiedigli se vuole un altro giro. Su questo pezzo il cancello non lo richiede più.` +
      (gravi.length
        ? `\n   → il sorvegliante vede ancora ${gravi.length} voci gravi sull'intero lavoro, e vanno dette a Nicola:` +
          gravi
            .slice(0, 5)
            .map((v) => `\n     ❌ ${v.classe} · ${v.file}${v.riga ? ":" + v.riga : ""} — ${v.cosa}`)
            .join("")
        : `\n   → il sorvegliante non vede voci gravi sull'intero lavoro.`),
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// LO STRATO I/O — git, registro, il giro completo del sorvegliante. Sottile: decide il cuore.
// `cwd` è una porta per le prove: di norma è il repo, in una prova è un deposito finto.
// ─────────────────────────────────────────────────────────────────────────────

// L'esecutore unico di git (malattia `git-letto-senza-tetto`): `grezzo` tiene l'uscita intera, senza
// il .trim(), così l'impronta del diff resta quella di prima e nessun registro vecchio si invalida.
const git = (args, cwd = REPO) => gitEsegui(args, cwd, {}, { grezzo: true }).toString("utf8");

/**
 * I file che non sono lavoro da collaudare. Il cartellino: ci scrive da sola la guardia di prima della mossa a ogni
 * chiamata di un senior (dall'11/12/2026), e ci timbrano i senior. Contato come lavoro, ogni turno in cui l'AD
 * consulta un senior che non scrive niente chiedeva un collaudo, e la chiamata del collaudatore cambiava l'impronta:
 * il collaudo non risultava mai superato (collaudo dell'11/12/2026, lente B).
 */
export const FUORI_DAL_LAVORO = [CARTELLINO_REL];
const ESCLUSI = [":(top)", ...FUORI_DAL_LAVORO.map((p) => `:(top,exclude)${p}`)];
const dentroIlLavoro = (f) => !FUORI_DAL_LAVORO.includes(String(f).replace(/\\/g, "/"));

/**
 * Lo stato del lavoro rispetto a un punto di partenza. `null` = git non risponde: cieco, non verde.
 */
export function statoDelLavoro(da = null, cwd = REPO) {
  let testa;
  let nonCommittato;
  try {
    testa = git(["rev-parse", "HEAD"], cwd).trim();
    // Senza file esclusi cambiati, l'uscita è identica a `git diff HEAD`: le impronte già scritte restano valide.
    nonCommittato = git(["diff", "HEAD", "--", ...ESCLUSI], cwd);
  } catch {
    return null;
  }
  let nomi = [];
  try {
    nomi = percorsiDaGit(["diff", da || "HEAD", "--name-only"], { cwd }).filter(dentroIlLavoro);
  } catch {
    // Il punto di partenza può non esistere più (rebase): il lavoro lo raccontano comunque il
    // diff non committato e i file nuovi — un perimetro più stretto dichiarato, non un errore.
    nomi = [];
  }
  let nuovi = [];
  try {
    nuovi = percorsiDaGit(["ls-files", "--others", "--exclude-standard"], { cwd }).filter(dentroIlLavoro).map((f) => {
      try {
        const s = statSync(join(cwd, f));
        return { file: f, dim: s.size, quando: Math.round(s.mtimeMs) };
      } catch {
        return { file: f, dim: 0, quando: 0 };
      }
    });
  } catch {
    nuovi = [];
  }
  const lavoro = nomi.length > 0 || nuovi.length > 0;
  return { lavoro, impronta: improntaLavoro({ testa, diff: nonCommittato, nuovi }), nFile: nomi.length + nuovi.length };
}

function leggiRegistro(cwd = REPO) {
  try {
    return JSON.parse(readFileSync(join(cwd, REGISTRO_COLLAUDO), "utf8"));
  } catch {
    return null; // mai collaudato qui, o registro illeggibile: si riparte da capo, che è l'esito onesto
  }
}

function scriviRegistro(voce, cwd = REPO) {
  try {
    writeFileSync(join(cwd, REGISTRO_COLLAUDO), JSON.stringify({ ...voce, quando: new Date().toISOString() }));
  } catch {
    // Un registro che non si scrive non ferma la chiusura: al prossimo giro il collaudo verrà
    // richiesto di nuovo — un ricontrollo in più, mai uno in meno.
  }
}

/**
 * Il punto di partenza del giro: quello memorizzato al primo giro, finché è ancora un antenato.
 *
 * E quando l'ancora del turno NON c'è (prima chiusura di una sessione, container fresco), il ramo
 * intero non è «questo lavoro»: provato sul campo alla prima esecuzione — 211 file di sessioni
 * passate presentati come lavoro da ricollaudare, cioè l'accusa su lavoro non tuo che questa casa
 * ha già pagato con AR-507. Lì il punto di partenza si FISSA su HEAD adesso: copre il lavoro non
 * committato di questo turno, e — memorizzato nel registro — tiene nel diff dei giri successivi le
 * correzioni che il giro di collaudo committa. Limite dichiarato: ciò che un turno senza ancora ha
 * committato PRIMA del suo primo «fatto» resta fuori dal primo giro.
 */
function sceltaDellaBase(registro, da, turno, headUgualeABase, cwd) {
  // HEAD già pubblicato: il punto di partenza è HEAD stesso, non un `da` memorizzato giorni fa
  // (AR-819). Senza questa riga il verdetto sarebbe giusto e la base no, e le istruzioni del
  // collaudo mostrerebbero comunque il diff sbagliato.
  if (headUgualeABase) {
    try {
      return git(["rev-parse", "HEAD"], cwd).trim();
    } catch {
      return da;
    }
  }
  const memorizzata = registro?.esito === "chiesto" ? registro.da : null;
  if (memorizzata) {
    try {
      git(["merge-base", "--is-ancestor", memorizzata, "HEAD"], cwd);
      return memorizzata;
    } catch {
      // rebase o reset: il punto memorizzato non racconta più questo ramo — si sceglie di nuovo
    }
  }
  if (turno && da) return da;
  try {
    return git(["rev-parse", "HEAD"], cwd).trim();
  } catch {
    return da;
  }
}

/** L'antenato comune fra HEAD e il ramo pubblicato: origin/main, se no main. `null` = git non sa. */
function antenatoComune(cwd) {
  for (const rif of ["origin/main", "main"]) {
    try {
      const sha = git(["merge-base", "HEAD", rif], cwd).trim();
      if (sha) return { sha, rif };
    } catch {
      // provo il ramo successivo
    }
  }
  return null;
}

/**
 * Il punto di partenza, e cosa dichiarare. Ogni strada che porta al diff del collaudo passa da qui:
 * il punto memorizzato, l'ancora del turno e HEAD vengono tutti confrontati con l'antenato comune
 * (AR-560). Il fetch NON si fa qui: l'hook ha 20 secondi e la rete può mancare. E non serve per
 * il caso vero: chi riporta il ramo su main ha appena aggiornato origin/main per farlo.
 */
export function baseDelCollaudo(registro, da, turno, headUgualeABase = false, cwd = REPO) {
  const scelta = sceltaDellaBase(registro, da, turno, headUgualeABase, cwd);
  const comune = antenatoComune(cwd);
  let comuneDentroLaScelta = true;
  if (scelta && comune && scelta !== comune.sha) {
    try {
      git(["merge-base", "--is-ancestor", comune.sha, scelta], cwd);
      comuneDentroLaScelta = true; // l'ancora sta più avanti del comune: è più stretta, resta lei
    } catch {
      // Il comune NON è dentro la scelta: main è entrato nel ramo dopo (fusione, reset, rebase).
      // Anche un errore di git cade qui, e sceglie il comune: misurare da lì non accusa nessuno.
      comuneDentroLaScelta = false;
    }
  }
  return ancoraAllaBaseVera({ scelta, comune: comune?.sha || null, comuneDentroLaScelta, rif: comune?.rif || "origin/main" });
}

/**
 * L'ingresso che usa il cancello dello Stop. Torna righe (bloccano), note (si leggono) e ciechi
 * (⚪, «non ho potuto misurare»), già nelle tre forme che il verdetto dello Stop conosce.
 */
export function collaudoAlloStop({ da = null, turno = false, giaBloccato = false, headUgualeABase = false, cwd = REPO, delta = verdettoDelDelta } = {}) {
  const registro = leggiRegistro(cwd);
  const { base, nota: notaBase } = baseDelCollaudo(registro, da, turno, headUgualeABase, cwd);
  const stato = statoDelLavoro(base, cwd);
  if (!stato) {
    return { righe: [], note: [], ciechi: ["il collaudo non ha potuto leggere git: non so se il lavoro finito sia stato ricontrollato."] };
  }
  const v = verdettoCollaudo({ lavoro: stato.lavoro, impronta: stato.impronta, registro, giaBloccato, headUgualeABase });
  // Il registro avvelenato si PULISCE, non si scavalca soltanto (AR-819): senza questa riga il
  // prossimo turno che trova il ramo davvero sporco leggerebbe ancora un `registro.da` vecchio di
  // giorni, e il ciclo ripartirebbe dal primo turno con del lavoro vero.
  if (v.azione === "niente" && headUgualeABase && (registro?.esito === "chiesto" || registro?.esito === "tetto")) {
    scriviRegistro({ impronta: stato.impronta, esito: "pulito", giro: registro.giro || 0 }, cwd);
  }
  if (v.azione === "promuovi") {
    scriviRegistro({ impronta: stato.impronta, esito: "pulito", giro: v.giro }, cwd);
    return { righe: [], note: [`collaudo superato al giro ${v.giro}: lavoro ricontrollato per intero, niente da cambiare — confermato.`], ciechi: [] };
  }
  if (v.azione === "rimanda") {
    // AR-1018: il giro chiesto è tornato col lavoro cambiato. Il rosso si scrive ADESSO, con
    // l'impronta corretta: al «fatto» dopo, lo stesso lavoro continua il conto, un lavoro nuovo no.
    if (v.rosso) scriviRegistro({ impronta: stato.impronta, esito: "chiesto", giro: registro.giro || 1, rossi: v.rossi, attesa: false, da: base }, cwd);
    return { righe: [], note: ["il giro di collaudo ha cambiato il lavoro: al prossimo «fatto» il ricontrollo riparte sull'impronta nuova."], ciechi: [] };
  }
  if (v.azione !== "chiedi" && v.azione !== "tetto") return { righe: [], note: [], ciechi: [] };
  let voci = [];
  try {
    // `senzaRaggio`: qui servono solo le voci gravi/medie — il raggio è un quadro informativo che
    // nelle istruzioni non entra, e la sua scansione dell'intero repo a ogni «fatto» è costo puro.
    voci = delta({ da: base, senzaRaggio: true }).esito.voci;
  } catch {
    voci = []; // il giro meccanico non è riuscito: restano i passi del ricontrollo, che sono la parte che conta
  }
  if (v.azione === "tetto") {
    // AR-1018: il pezzo passa a Nicola. Il registro ricorda la sua impronta: finché il lavoro è
    // quello il cancello tace, al primo cambiamento riparte dal giro 1.
    scriviRegistro({ impronta: stato.impronta, esito: "tetto", giro: v.giro, rossi: v.rossi, da: base }, cwd);
    return { righe: righeTetto({ giro: v.giro, rossi: v.rossi, voci }), note: notaBase ? [notaBase] : [], ciechi: [] };
  }
  scriviRegistro({ impronta: stato.impronta, esito: "chiesto", giro: v.giro, rossi: v.rossi, attesa: true, da: base }, cwd);
  return { righe: righeCollaudo({ giro: v.giro, nFile: stato.nFile, da: base, voci, notaBase }), note: [], ciechi: [] };
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.includes("--registro")) {
    const r = leggiRegistro();
    console.log(r ? JSON.stringify(r, null, 2) : "⚪ nessun registro: qui non è mai stato chiesto un collaudo.");
    process.exit(0);
  }
  const registro = leggiRegistro();
  const { base, nota } = baseDelCollaudo(registro, null, false);
  const stato = statoDelLavoro(base);
  if (!stato) {
    console.error("⚪ non ho potuto leggere git: non so se ci sia lavoro da collaudare.");
    process.exit(2);
  }
  if (nota) console.log(`ℹ️ ${nota}`);
  const v = verdettoCollaudo({ lavoro: stato.lavoro, impronta: stato.impronta, registro, giaBloccato: false });
  if (v.azione === "chiedi") {
    console.log(`🔎 un collaudo è dovuto (giro ${v.giro}, ${stato.nFile} file): al prossimo «fatto» il cancello dello Stop lo chiederà.`);
    process.exit(1);
  }
  if (v.azione === "tetto") {
    console.log(`🧱 tetto raggiunto: ${v.rossi} giri hanno cambiato ancora questo lavoro. Al prossimo «fatto» il cancello non chiede un altro giro: dice che la scelta passa a Nicola.`);
    process.exit(0);
  }
  console.log(
    registro?.esito === "pulito" && registro.impronta === stato.impronta
      ? `✅ lavoro già collaudato pulito (giro ${registro.giro || 1}) e mai più toccato.`
      : "✅ nessun lavoro da collaudare.",
  );
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
