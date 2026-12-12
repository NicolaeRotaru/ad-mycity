#!/usr/bin/env node
/**
 * 🔎 I LAVORI CHE I SENIOR TROVANO DA SOLI — Nicola, 9/12/2026: «rendi i senior più intelligenti, che si trovano da
 * soli i lavori da fare, e crea una casella nella pagina dell'ufficio con tutti i lavori che hanno trovato».
 *
 * Un senior che lavora in una sessione col repository registra qui quello che ha visto da fare e nessuno gli ha
 * chiesto. La riga finisce in `MyCity-Vault/90-Memoria-AI/LAVORI-TROVATI.md`, e la pagina Ufficio del Pannello la
 * mostra nella casella «Lavori trovati», accanto a quelli che la caccia trova da sola nei dati (passaggi caduti nel
 * vuoto, negozi fermi, righe TROVATO nelle risposte dei compiti). Si aggiunge solo in fondo: niente si cancella,
 * un lavoro si chiude con una riga CHIUSO.
 *
 * Le regole (chi può scrivere, il colore, il titolo a voce, la prova obbligatoria) e la lettura sono UNA sola:
 * `pannello/src/lib/ufficio/caccia.ts`, la stessa che usa il Pannello e che prova `ufficio-caccia.test.mts`.
 *
 * Uso:
 *   node cervello/lavori-trovati.mjs                       # i lavori aperti, di tutta la squadra
 *   node cervello/lavori-trovati.mjs --senior seo          # solo quelli di un senior (il suo rituale d'inizio)
 *   node cervello/lavori-trovati.mjs --tutti               # anche quelli fatti e chiusi
 *   node cervello/lavori-trovati.mjs --json
 *   node cervello/lavori-trovati.mjs trova <senior> "<titolo con un verbo>" --perche "<prova: numero e fonte>" [--cambia "<cosa guadagna MyCity se si fa>"] [--semplice "<il problema detto a voce. Perché conta. Propongo: cosa fare>"] [--colore verde|giallo|rosso]
 *   node cervello/lavori-trovati.mjs chiudi <t-xxxxxx> "<fatto: …, oppure perché non va più fatto>" [--senior <chi chiude>] [--dal-compito]
 *   node cervello/lavori-trovati.mjs prendo <t-xxxxxx> --entro 2026-12-12|+3 [--motivo "<perché la data cambia>"] [--senior <chi>]
 *
 * «prendo» è la parola data di un senior vero: prende il lavoro e promette un giorno. Se la data slitta si scrive
 * di nuovo, col motivo, PRIMA della scadenza: la casella e la scrivania (cervello/scrivania.mjs) contano le volte
 * che una data è stata spostata e i giorni di ritardo.
 *
 * Un lavoro trovato e preso dentro un compito dell'ufficio sta nel database, non qui: da qui non si vede. Per
 * chiuderlo da riga di comando si dice che arriva da lì con «--dal-compito --senior <chi>»; dentro un compito basta la
 * riga «CHIUSO: @nome · t-xxxxxx · com'è finita» in fondo alla risposta (collaudo del 9/12).
 *
 * Da qui si leggono il registro dei lavori trovati, il registro della squadra e il cartellino. I compiti
 * dell'ufficio e i dati del marketplace stanno nel database: li legge solo il Pannello, e qui si dice.
 *
 * Exit: 0 fatto · 2 richiesta sbagliata (il motivo è scritto) · 3 memoria in sola lettura, non scritto · 4 cieco.
 */
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { aggiungiRiga } from "./scrivi-json.mjs";
import { oraPiacenza, squadra } from "./timbra.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, "..");
const MEMORIA = join(RADICE, "MyCity-Vault", "90-Memoria-AI");
export const FILE = process.env.LAVORI_TROVATI_FILE || join(MEMORIA, "LAVORI-TROVATI.md");

export const INTESTAZIONE = `---
tipo: lavori-trovati
fonte: cervello/lavori-trovati.mjs
---

# I lavori che i senior hanno trovato da fare

## In parole semplici

Qui i senior scrivono i lavori che hanno visto da fare e che nessuno gli aveva chiesto. Una riga per lavoro, con il colore, il perché e un segno che lo ritrova.

## Cosa cambia per te

Nella pagina Ufficio del Pannello c'è la casella «Lavori trovati». Lì vedi questi lavori, insieme a quelli che la caccia trova da sola nei dati. Esempio: un collega passa un lavoro al seo, e il seo per giorni non scrive niente. Da un tocco lo affidi.

## Cosa devi fare

Niente qui. Le righe le scrivono i senior con \`node cervello/lavori-trovati.mjs trova\`. Si aggiunge solo in fondo, non si cancella niente: un lavoro finito si chiude con una riga CHIUSO.

## Cosa non ho verificato

Un lavoro trovato è una proposta del senior, non un fatto controllato. Prima di farlo, il senior ricontrolla che il motivo sia ancora vero.

## I lavori trovati

`;

// Node avvisa che i .ts del Pannello non dichiarano il tipo di modulo: è vero e innocuo (Next li compila da sé),
// ma l'avviso copriva l'elenco. Si tace solo quello; ogni altro avviso passa come prima.
process.removeAllListeners("warning");
process.on("warning", (w) => {
  if (w?.code !== "MODULE_TYPELESS_PACKAGE_JSON") console.error(`${w.name}: ${w.message}`);
});

/** Il lettore del Pannello, caricato una volta: lo stesso codice, le stesse regole. */
let modulo;
async function caccia() {
  if (modulo) return modulo;
  if (process.features?.typescript !== "strip" && process.features?.typescript !== "transform") {
    throw new Error(`questo Node (${process.version}) non sa togliere i tipi dai .ts: non posso caricare il lettore del Pannello`);
  }
  const { register } = await import("node:module");
  // L'avviso nasce nel filo che carica i moduli, che legge l'ambiente quando parte: va detto prima di registrarlo.
  process.env.NODE_NO_WARNINGS = "1";
  register("./test/risolvi-ts.mjs", pathToFileURL(join(QUI, "/")));
  const [c, f] = await Promise.all([
    import(pathToFileURL(join(RADICE, "pannello/src/lib/ufficio/caccia.ts")).href),
    import(pathToFileURL(join(RADICE, "pannello/src/lib/format.ts")).href),
  ]);
  const [s, sc] = await Promise.all([
    import(pathToFileURL(join(RADICE, "pannello/src/lib/ufficio/stato.ts")).href),
    import(pathToFileURL(join(RADICE, "pannello/src/lib/ufficio/scrivania.ts")).href),
  ]);
  modulo = { ...c, ...sc, vaultToIso: f.vaultToIso, leggiSala: s.leggiSala };
  return modulo;
}
/** Il lettore del Pannello (caccia, scrivania, date), per gli altri programmi della macchina. */
export const moduli = caccia;

const leggi = (p) => (existsSync(p) ? readFileSync(p, "utf8") : null);

/** Il valore di `--nome valore` (o `--nome=valore`), e gli argomenti rimasti. */
export function opzioni(argv) {
  const opz = {};
  const resto = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const m = a.match(/^--([a-z-]+)(?:=(.*))?$/);
    if (!m) {
      resto.push(a);
      continue;
    }
    if (m[2] !== undefined) opz[m[1]] = m[2];
    else if (["perche", "cambia", "colore", "senior", "entro", "motivo"].includes(m[1]) && i + 1 < argv.length) opz[m[1]] = argv[++i];
    else opz[m[1]] = true;
  }
  return { opz, resto };
}

/** Le promesse scritte nel registro per un segno, anche quando il lavoro da qui non si vede (arriva da un compito). */
async function promesseNelRegistro(id, file = FILE) {
  const c = await caccia();
  const roster = new Set([...squadra()].filter((n) => n !== "AD"));
  return c.leggiRegistro(leggi(file), roster, c.vaultToIso).presi.filter((p) => p.id === id);
}

/** La caccia sui file locali: registro dei lavori trovati, registro della squadra, cartellino. */
export async function cacciaLocale({ adesso = Date.now(), file = FILE } = {}) {
  const c = await caccia();
  const roster = [...squadra()].filter((n) => n !== "AD");
  const sala = leggi(join(MEMORIA, "SALA-OPERATIVA.md"));
  const cartellino = leggi(join(MEMORIA, "CARTELLINO.md"));
  return c.cacciaLavori({
    roster,
    // Il registro che non c'è ancora è vuoto, non illeggibile: nessun senior ha ancora scritto.
    registro: leggi(file) ?? "",
    sala: sala == null && cartellino == null ? null : [...c.leggiSala(sala), ...c.leggiSala(cartellino, "cartellino")],
    compiti: null,
    marketplace: null,
    aIso: c.vaultToIso,
    adesso,
  });
}

const PAROLA_STATO = { nuovo: "da fare", preso: "preso", affidato: "affidato", fatto: "fatto", chiuso: "chiuso" };

function stampa(r, { senior, tutti, c }) {
  const lista = r.lavori.filter((l) => (!senior || l.senior === senior) && (tutti || c.aperto(l)));
  const chi = senior ? `per @${senior}` : "per la squadra";
  if (!lista.length) {
    console.log(`Nessun lavoro trovato ${chi}${tutti ? "" : " ancora aperto"}.`);
  } else {
    console.log(`🔎 ${lista.length} lavori trovati ${chi}:\n`);
    for (const l of lista) {
      console.log(`  [${l.colore}] ${l.titolo}  — @${l.senior} · ${PAROLA_STATO[l.stato]} · ${l.id}`);
      if (l.perche) console.log(`        ${l.perche}`);
      if (l.cambia) console.log(`        Cosa cambia: ${l.cambia}`);
      if (l.promessa) console.log(`        ${c.parolePromessa(l)}`);
      if (l.esito) console.log(`        esito: ${l.esito}`);
    }
  }
  console.log("\n(Da qui non leggo i compiti dell'ufficio né i dati del marketplace: quelli li vede la pagina Ufficio del Pannello.)");
}

async function main(argv) {
  const { opz, resto } = opzioni(argv);
  const [comando, ...args] = resto;
  const c = await caccia();
  const nomi = squadra();
  const roster = new Set([...nomi].filter((n) => n !== "AD"));

  if (comando === "trova") {
    const [senior, ...titolo] = args;
    const { riga, id } = c.rigaTrovato({
      senior,
      titolo: titolo.join(" "),
      perche: String(opz.perche ?? ""),
      cambia: String(opz.cambia ?? ""),
      semplice: String(opz.semplice ?? ""),
      colore: String(opz.colore ?? "giallo"),
      quando: oraPiacenza(),
      roster,
    });
    // Lo stesso lavoro già aperto non si riscrive: si dice dov'è.
    const gia = (await cacciaLocale()).lavori.find((l) => l.id === id && l.stato !== "chiuso");
    if (gia) {
      console.log(`Già trovato (${id}): «${gia.titolo}», ${PAROLA_STATO[gia.stato]}. Non lo riscrivo.`);
      return 0;
    }
    const scritto = aggiungiRiga(FILE, riga, process.env, { intestazione: INTESTAZIONE });
    if (scritto == null) {
      console.error("lavori-trovati: memoria in sola lettura, il lavoro NON è stato scritto.");
      return 3;
    }
    console.log(riga);
    console.log(`Segno ${id}: compare nella casella «Lavori trovati» della pagina Ufficio quando la memoria è pubblicata.`);
    return 0;
  }

  if (comando === "chiudi") {
    const [id, ...esito] = args;
    const r = await cacciaLocale();
    const l = r.lavori.find((x) => x.id === id);
    // Si chiude un lavoro scritto nel registro, o uno preso con una promessa (anche se arriva da un compito): chi ha
    // promesso deve poter chiudere. Quelli trovati nei dati e mai presi spariscono da soli quando il dato cambia.
    const promesse = await promesseNelRegistro(id);
    const dalCompito = Boolean(opz["dal-compito"]);
    if (!(l && l.fonte === "senior") && !(l?.promessa || promesse.length) && !dalCompito)
      throw new Error(
        `nessun lavoro scritto o preso nel registro ha il segno «${id}». Se l'hai trovato o preso in un compito dell'ufficio, da qui non si vede: aggiungi --dal-compito --senior <chi chiude>, oppure scrivi in fondo alla risposta «CHIUSO: @nome · ${id} · com'è finita»`,
      );
    if (dalCompito && !l && !opz.senior) throw new Error("con --dal-compito dì chi chiude: --senior <nome>");
    if (l?.stato === "chiuso") {
      console.log(`Già chiuso (${id}): ${l.esito ?? ""}`);
      return 0;
    }
    const chiChiude = String(opz.senior ?? l?.senior ?? promesse[promesse.length - 1]?.chi ?? "").replace(/^@/, "");
    if (chiChiude && !nomi.has(chiChiude)) throw new Error(`«${chiChiude}» non è nella squadra (.claude/agents)`);
    const riga = c.rigaChiuso({ senior: chiChiude, id, esito: esito.join(" "), quando: oraPiacenza() });
    const scritto = aggiungiRiga(FILE, riga, process.env, { intestazione: INTESTAZIONE });
    if (scritto == null) {
      console.error("lavori-trovati: memoria in sola lettura, la chiusura NON è stata scritta.");
      return 3;
    }
    console.log(riga);
    if (!l && !promesse.length)
      console.log("Attenzione: questo segno non lo vedo da qui. La chiusura vale se il segno è giusto: controllalo nella casella dell'ufficio.");
    console.log(`Se questa sessione non pubblica la memoria, scrivi anche in fondo alla risposta: CHIUSO: @${chiChiude} · ${id} · ${esito.join(" ")}`);
    return 0;
  }

  if (comando === "prendo") {
    const [id] = args;
    const adesso = Date.now();
    const oggi = c.giornoRoma(adesso);
    // «+3» = fra tre giorni: il senior pensa in giorni di lavoro, non in date.
    const e = String(opz.entro ?? "").trim();
    if (!e) throw new Error("manca la data: --entro 2026-12-12, oppure --entro +3 (fra tre giorni)");
    const entro = /^\+\d{1,3}$/.test(e) ? c.giornoRoma(Date.parse(`${oggi}T12:00:00Z`) + Number(e.slice(1)) * 86_400_000) : e;
    const r = await cacciaLocale({ adesso });
    const l = r.lavori.find((x) => x.id === id);
    if (l && !c.aperto(l)) throw new Error(`«${l.titolo}» è già ${PAROLA_STATO[l.stato]}: non si promette un lavoro finito`);
    const senior = String(opz.senior ?? l?.senior ?? "").replace(/^@/, "");
    if (!senior) throw new Error(`«${id}» non lo vedo da qui (sta nei compiti o nei dati del marketplace): dì chi lo prende con --senior <nome>`);
    // Lo prende chi lo deve fare. Per darlo a un collega si passa dal registro della squadra, non da qui.
    if (l && senior !== l.senior && senior !== "AD") throw new Error(`«${l.titolo}» è di ${l.senior}: lo prende lui. Per passarlo a un collega usa il registro della squadra`);
    // La promessa di prima si cerca anche nel registro: un lavoro arrivato da un compito da qui non si vede.
    const gia = l?.promessa ?? (await promesseNelRegistro(id)).at(-1) ?? null;
    if (gia && !opz.motivo) throw new Error(`hai già promesso il ${c.giornoCorto(gia.entro)}: se la data cambia, dì perché con --motivo "…"`);
    const riga = c.rigaPreso({ senior, id, entro, quando: oraPiacenza(), oggi, motivo: opz.motivo ? String(opz.motivo) : null, roster });
    const scritto = aggiungiRiga(FILE, riga, process.env, { intestazione: INTESTAZIONE });
    if (scritto == null) {
      console.error("lavori-trovati: memoria in sola lettura, la promessa NON è stata scritta.");
      return 3;
    }
    console.log(riga);
    if (gia && c.giorniTra(gia.entro, oggi) > 0)
      console.log(`Attenzione: la data di prima (${c.giornoCorto(gia.entro)}) era già passata. Resta scritta come data mancata: la promessa nuova non la cancella.`);
    if (!l) console.log("Attenzione: questo segno non lo vedo da qui. La promessa vale se il segno è giusto: controllalo nella casella dell'ufficio.");
    // Le promesse fatte in un compito stanno nel database: da qui non si vedono, e la seconda senza motivo passerebbe.
    if (!gia)
      console.log("Se questo lavoro l'avevi già promesso in un compito dell'ufficio, da qui non lo vedo: senza motivo la data nuova non vale. Riscrivi con --motivo \"…\", oppure controlla nella casella dell'ufficio.");
    // Dove la memoria non si pubblica (un compito dell'ufficio, una routine senza push) la riga qui sopra resta su questo
    // disco: la casella la vede solo se la scrivi anche nella risposta.
    console.log(`Se questa sessione non pubblica la memoria, scrivi anche in fondo alla risposta: PRESO: @${senior} · ${id} entro ${entro}${opz.motivo ? ` · ${String(opz.motivo)}` : ""}`);
    return 0;
  }

  if (comando) throw new Error(`comando «${comando}» sconosciuto: usa trova, chiudi, prendo, oppure niente per l'elenco`);
  const senior = opz.senior ? String(opz.senior).replace(/^@/, "") : null;
  if (senior && !nomi.has(senior)) throw new Error(`«${senior}» non è nella squadra (.claude/agents)`);
  const r = await cacciaLocale();
  if (opz.json) {
    console.log(JSON.stringify({ ...r, lavori: senior ? r.lavori.filter((l) => l.senior === senior) : r.lavori }, null, 2));
    return 0;
  }
  stampa(r, { senior, tutti: Boolean(opz.tutti), c });
  return 0;
}

const stesso = (a, b) => {
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return a === b;
  }
};
if (process.argv[1] && stesso(fileURLToPath(import.meta.url), process.argv[1])) {
  main(process.argv.slice(2))
    .then((codice) => process.exit(codice))
    .catch((e) => {
      const cieco = /non sa togliere i tipi|Cannot find module|ERR_MODULE_NOT_FOUND/.test(String(e?.message));
      console.error(`lavori-trovati: ${e?.message ?? e}`);
      process.exit(cieco ? 4 : 2);
    });
}
