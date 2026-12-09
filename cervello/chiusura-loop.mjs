#!/usr/bin/env node
// 🔁 SENTINELLA CHIUSURA-LOOP (AR-009) — rende VIVO il loop di apprendimento di tutti i senior.
// 🟢 Sola lettura + scrittura sui quaderni memoria-squadra/<ruolo>.md (memoria dell'AD).
//
// Problema (AR-009): i vettori/carte-dipendente sono nei prompt, ma i quaderni scorecard su tutti
// i quaderni restano VUOTI se nessuno registra ESITO+scorecard dopo un
// lavoro. Lo strato di metacognizione resta decorativo → il loop non si chiude, l'azienda non impara.
//
// Questo file è la forcing-function, in due parti:
//   A) `registra` — la MANO che chiude il loop: dopo ogni lavoro 🟡/🔴 il senior/AD appende una riga
//      ESITO al quaderno del reparto, con SCORECARD e il numero ATTESO→REALE (la calibrazione).
//   B) `--sonda`  — il CONTROLLO settimanale/di-giro: scansiona tutti i quaderni (da roster 201 agenti), trova quelli
//      FERMI (vuoti o senza un ESITO fresco) e li segnala alla Cabina (stampSegnale + stato file),
//      così l'AD è OBBLIGATO a riempirli (non resta decorativo).
//
// Uso:
//   node cervello/chiusura-loop.mjs registra <reparto> "<contesto>" "<scorecard>" "<atteso>" "<reale>" ["#tag..."]
//        es: node cervello/chiusura-loop.mjs registra vendite "pitch Casa Linda" "8/10 chiuso in 20min" "1 negozio LIVE" "1 negozio LIVE" "#onboarding"
//   node cervello/chiusura-loop.mjs --sonda [--json]      -> report quaderni fermi (per giro.sh / Cabina)
//   node cervello/chiusura-loop.mjs --lista               -> stato di tutti i quaderni
//
// Env (per la sonda, opzionale): CHIUSURA_LOOP_GIORNI (default 7) = un quaderno è "fermo" se l'ultimo
//   ESITO è più vecchio di N giorni (o se è ancora vuoto).

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { spawnSync } from "node:child_process";
import { scriviJsonAtomico } from "./scrivi-json.mjs";
import { AD_ROOT, nowPiacenza, stampSegnale } from "./git-github.mjs";
import { msDaTimbro } from "./ora-piacenza.mjs";
// AR-348 — la normalizzazione del nome sta nel modulo puro della corsia: «due nomi che indicano la
// stessa cosa devono cadere nello stesso secchio» è la stessa domanda che lì si fa sul tempo e sul
// perimetro, applicata all'identità.
import { chiaviDoppie, chiaveCanonica, chiaveNormalizzata } from "./finestra-misura.mjs";
// AR-288 — il voto di fine lavoro deve essere confrontabile, o non è un voto: è prosa.
import { avvisoImpatto, comeSiScrive, leggiScorecard } from "./scorecard-rubrica.mjs";
// AR-621 · AR-622 — il canale di squadra non aveva nessun sensore addosso: chi lavora senza scrivere
// lì resta invisibile, e una richiesta di revisione senza risposta non la contava nessuno.
import { concentrazioneVoci, repartiMuti, revisioniTraPari, righeFresche, righeSala } from "./sala-regole.mjs";
// AR-859 — «l'elenco dei reparti non c'è» (⚪ 2) non è «l'elenco è vuoto» (❌ 1).
import { rigaReferto, verdettoPostoVuoto } from "./posto-o-contenuto.mjs";
// 9/12/2026 — la riga di nascita di un senior non è un esito di lavoro: la regola è la stessa della pagella.
import { righeDiEsito } from "./esiti-quaderno.mjs";

const SQUADRA_DIR = join(AD_ROOT, "memoria-squadra");
const AGENTS_DIR = join(AD_ROOT, ".claude/agents");

/** Elenco reparti dalla fonte di verità (.claude/agents/), non solo i quaderni già creati. */
function rosterReparti() {
  if (!existsSync(AGENTS_DIR)) return [];
  return readdirSync(AGENTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => basename(f, ".md"))
    .sort();
}
const SALA_PATH = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md");
const VAULT = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza");
const STATE_PATH = join(VAULT, "chiusura-loop.json");
const GIORNI_STALLO = Number(process.env.CHIUSURA_LOOP_GIORNI || 7);

const JSON_MODE = process.argv.includes("--json");

function readJson(path, fallback = {}) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fallback;
  }
}

// AR-296 — la scrittura passa dal writer atomico condiviso: `writeFileSync` non è atomico, e un
// processo che muore a metà (kill del servizio, riavvio del VPS) lascia sul disco un JSON troncato che
// al giro dopo non si parsa più — «memoria bloccata da un file rotto». Questa funzione era
// copiaincollata in cinque file; ora è una sola, in cervello/scrivi-json.mjs.
function writeJson(path, data) {
  scriviJsonAtomico(path, data);
}

// ─────────────────────────────────────────────────────────────────────────────
// AR-348 — DUE QUADERNI PER L'AD, SPACCATI DA UNA MAIUSCOLA
// ─────────────────────────────────────────────────────────────────────────────
// `registra` accettava qualunque nome e ne ricavava un percorso: `AD` → `memoria-squadra/AD.md`,
// `ad` → `memoria-squadra/ad.md`. Due file, due storie, e il lavoro più grosso finito nella metà
// che nessun lettore apre — perché tutti i lettori a valle partono dal roster, e un file in più
// non fa rumore da nessuna parte. Un dato scritto col nome sbagliato non è un dato mancante: è un
// dato che esiste, sembra vero e non troverà mai nessuno.
//
// La causa di sistema: qui si validano le USCITE (contratti JSON, guardiani, gate) e mai gli
// INGRESSI che la macchina scrive da sé. La cura è NORMALIZZARE ALL'INGRESSO — non aggiungere un
// alias in fondo, che lascerebbe in piedi la possibilità di crearne un terzo.
//
// Deroghe dichiarate: nomi legittimi che non sono file in `.claude/agents/`.
//   · `ad` — l'AD non è un agente, è il direttore: il suo quaderno esiste ma non ha un mansionario.
//   · `supervisione` — quaderno di processo già in uso, nato prima del roster.
export const DEROGHE_REPARTO = ["ad", "supervisione"];
// Le fixture delle prove: `prova-…` non è un reparto ed è riconoscibile a colpo d'occhio. Serve
// perché le prove del ciclo previsione→esito lavorano su un reparto finto e devono poterlo fare
// senza disattivare il cancello vero (stesso schema di `LETARGO_AC_DIR`, che esiste solo per i test).
// La sonda le elenca comunque fra i quaderni fuori roster: sono ammesse, non invisibili.
const PREFISSO_FIXTURE = /^prova-/;

/**
 * I quaderni che stanno DAVVERO sul disco. Chi è un quaderno lo dichiara il file stesso nel suo
 * frontmatter (`tipo: quaderno-memoria`), non un elenco di nomi da saltare: un perimetro scritto a
 * mano non può accorgersi di ciò che è fuori (è la malattia «perimetro dedotto», lotto 33).
 */
function quaderniSulDisco(dir = SQUADRA_DIR) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const f of readdirSync(dir)) {
    if (!f.endsWith(".md")) continue;
    let testa = "";
    try {
      testa = readFileSync(join(dir, f), "utf8").slice(0, 400);
    } catch {
      continue;
    }
    if (/^tipo:\s*quaderno-memoria\s*$/m.test(testa) || /^##\s*Esiti/m.test(testa)) out.push(basename(f, ".md"));
  }
  return out;
}

/**
 * Il quaderno di un reparto, con il nome riportato alla sua forma canonica.
 * `ok:false` = nome fuori dal roster: chi chiama deve rifiutare, non creare un file nuovo.
 */
function quadernoPath(reparto, roster = rosterReparti()) {
  const scelta = chiaveCanonica(reparto, roster, DEROGHE_REPARTO);
  const fixture = !scelta.ok && PREFISSO_FIXTURE.test(chiaveNormalizzata(reparto));
  // Anche una fixture passa dalla NORMALIZZAZIONE: il nome sul disco è sempre quello minuscolo.
  const nome = scelta.canonico || (fixture ? chiaveNormalizzata(reparto) : String(reparto || "").replace(/^@/, "").trim());
  return {
    nome,
    path: join(SQUADRA_DIR, `${nome}.md`),
    ok: scelta.ok || fixture,
    fixture,
    simili: scelta.simili,
    motivo: scelta.motivo,
    deroga: scelta.deroga,
  };
}

// Data (AAAA-MM-GG, con o senza ora) → giorni fa. Infinity se non parsabile.
function giorniFa(dataStr) {
  if (!dataStr) return Infinity;
  const m = String(dataStr).match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (!m) return Infinity;
  const [, y, mo, d, h = "12", mi = "00"] = m;
  // AR-666 — l'offset era scritto a mano (`+02:00`): giusto d'estate, falso di un'ora da fine
  // ottobre a fine marzo. Un quaderno fermo da 30 giorni ne dichiarava 30,04 d'estate e 29,96
  // d'inverno, e su una soglia a giorni interi quella differenza cambia il verdetto.
  const t = msDaTimbro(`${y}-${mo}-${d} ${h}:${mi}`);
  return t === null ? Infinity : (Date.now() - t) / 86400000;
}

// Legge un quaderno e trova la data dell'ultimo ESITO di LAVORO (righe "- AAAA-MM-GG …" sotto ## Esiti).
//
// 9/12/2026 — LA RIGA DI NASCITA NON È UN LAVORO. Ogni senior nuovo nasce con una riga «Nascita del
// senior …» (tag `#assunzione-AAAA-MM-GG`), e qui si contava come un esito qualunque: il roster diceva
// 141 quaderni con un esito, quelli con un lavoro vero erano 63 su 201 senior. Adesso la nascita va in un
// campo suo: `righe`, `ultimo` e `vuoto` parlano solo del lavoro, così un senior appena nato non risulta
// né «con esito» né «non fermo». La regola che riconosce la nascita è in `esiti-quaderno.mjs`.
function analizzaQuaderno(path) {
  if (!existsSync(path)) return { esiste: false, righe: 0, righe_archivio: 0, righe_nascita: 0, nascita: false, tag_assunzione_su_lavoro: 0, ultimo: null, vuoto: true };
  const { lavoro, nascite, dubbie } = righeDiEsito(readFileSync(path, "utf8"));
  lavoro.sort();
  const ultimo = lavoro.length ? lavoro[lavoro.length - 1] : null;
  // Gli esiti potati stanno in memoria-squadra/archivio/<reparto>-fino-al-<data>.md: contano anche loro,
  // se no il Pannello vede tech passare da 302 a 54 esiti dopo la potatura (collaudo del 9/12).
  const archivio = righeArchiviate(path);
  const nateTutte = nascite.length + archivio.nascite;
  return {
    esiste: true,
    righe: lavoro.length + archivio.lavoro,
    righe_archivio: archivio.lavoro,
    righe_nascita: nateTutte,
    nascita: nateTutte > 0,
    // Controprova: righe col tag #assunzione-… contate come lavoro. Nel quaderno di un senior sono una
    // nascita scritta con parole che la regola non riconosce; in quello dell'AD sono il lavoro di assumere.
    tag_assunzione_su_lavoro: dubbie.length + archivio.dubbie,
    ultimo,
    vuoto: lavoro.length === 0 && archivio.lavoro === 0,
  };
}

/** Le righe-esito degli archivi di un quaderno (stessa regola della sonda), divise in lavoro e nascite. */
function righeArchiviate(pathQuaderno) {
  const conto = { lavoro: 0, nascite: 0, dubbie: 0 };
  const dir = join(pathQuaderno, "..", "archivio");
  if (!existsSync(dir)) return conto;
  const prefisso = `${basename(pathQuaderno, ".md")}-fino-al-`;
  for (const f of readdirSync(dir)) {
    if (!f.startsWith(prefisso) || !f.endsWith(".md")) continue;
    const { lavoro, nascite, dubbie } = righeDiEsito(readFileSync(join(dir, f), "utf8"));
    conto.lavoro += lavoro.length;
    conto.nascite += nascite.length;
    conto.dubbie += dubbie.length;
  }
  return conto;
}

// --- A) REGISTRA: appende una riga ESITO al quaderno del reparto (chiude il loop di un lavoro). ---
function registra(args) {
  const [reparto, contesto, scorecard, atteso, reale, ...tags] = args;
  if (!reparto || !contesto) {
    console.error(
      'Uso: node cervello/chiusura-loop.mjs registra <reparto> "<contesto>" "<scorecard>" "<atteso>" "<reale>" ["#tag"]'
    );
    process.exit(2);
  }
  // AR-348 — il cancello all'INGRESSO: un nome fuori dal roster non crea più un quaderno nuovo.
  const q = quadernoPath(reparto);
  if (!q.ok) {
    console.error(`⛔ AR-348: «${reparto}» non è un reparto: ${q.motivo}.`);
    if (q.simili.length) console.error(`   Forse intendevi: ${q.simili.join(" · ")}`);
    console.error(`   (I nomi validi sono i file di .claude/agents/, più le deroghe dichiarate: ${DEROGHE_REPARTO.join(", ")}.)`);
    console.error("   Un ESITO scritto col nome sbagliato non è un ESITO mancante: è un ESITO che esiste e che nessuno leggerà.");
    process.exit(2);
  }
  const { nome, path } = q;
  const quando = nowPiacenza();

  // AR-288 — IL VOTO DEVE ESSERE CONFRONTABILE, O NON È UN VOTO.
  //
  // Il campo `scorecard` era testo libero opzionale: «9/10», «cancello verde, 9 min», «8/10 chiuso in
  // 20min». Nessuna di queste righe si mette in fila con quella del mese scorso, quindi il
  // livellamento dei senior è rimasto un giudizio a impressione — mentre tutti e centoventi i
  // mansionari promettevano una scorecard. Un dato raccolto in prosa non è un dato.
  //
  // Deroga dichiarata: i reparti-fixture (`prova-…`) passano. Esistono solo perché le prove del ciclo
  // previsione→esito lavorino su un reparto finto, e chiedere loro un voto vero vorrebbe dire
  // disattivare il cancello per tutti pur di far girare un test.
  const voto = leggiScorecard(scorecard);
  if (!voto.ok && !q.fixture) {
    console.error(`⛔ AR-288: il voto «${scorecard ?? ""}» non si può confrontare con nessun altro.`);
    console.error(`   ${voto.motivo}`);
    console.error(comeSiScrive().split("\n").map((r) => `   ${r}`).join("\n"));
    console.error("   Serve a decidere chi far crescere e su cosa: un numero che decide non si raccoglie in prosa.");
    process.exit(2);
  }

  // Riga canonica (formato memoria-squadra/README): data · contesto · scorecard · atteso→reale · #tag
  const scoreTxt = voto.ok ? ` · ${voto.canonico} (media ${voto.media})` : scorecard ? ` · ${scorecard}` : "";
  const num = atteso || reale ? ` · atteso ${atteso || "?"} → reale ${reale || "?"}` : "";
  const tagTxt = tags.length ? ` · ${tags.map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ")}` : "";
  const riga = `- ${quando} · ${contesto}${scoreTxt}${num}${tagTxt}`;

  let testo;
  if (existsSync(path)) {
    testo = readFileSync(path, "utf8");
    // Rimuovi il placeholder "(ancora vuoto…)" se presente (prima riga-esito vera).
    testo = testo.replace(/^- \(ancora vuoto[^\n]*\n?/m, "");
    if (/^##\s*Esiti/m.test(testo)) {
      testo = testo.replace(/(^##\s*Esiti[^\n]*\n)/m, `$1${riga}\n`);
    } else {
      testo = testo.trimEnd() + `\n\n## Esiti\n${riga}\n`;
    }
  } else {
    // Quaderno nuovo: crea lo scheletro standard.
    testo = `---
tipo: quaderno-memoria
reparto: ${nome}
---

# 🧠 Quaderno di ${nome}
> Cosa ho imparato. Leggi all'inizio, aggiungi un ESITO alla fine di ogni lavoro.
> Formato: AAAA-MM-GG · contesto · cosa ha funzionato o no · numero · lezione · #tag

## Esiti
${riga}
`;
  }
  mkdirSync(SQUADRA_DIR, { recursive: true });
  writeFileSync(path, testo, "utf8");
  console.log(`🔁 ESITO registrato nel quaderno di @${nome}:`);
  console.log(`   ${riga}`);
  console.log(`   → ${path}`);

  // 9/12/2026 — IL NUMERO CHE SI SPOSTA. L'asse più basso di tutta la squadra era «impatto
  // dichiarato» (3,26 su 5): quasi nessuno scriveva «questo lavoro porta X ordini» o «fa risparmiare
  // Y». La riga resta scritta (un esito senza numero vale più di nessun esito), ma chi la scrive lo
  // sa subito, e la pagella del capo del personale la conta come «impatto non dichiarato».
  if (!q.fixture) for (const riga of avvisoImpatto(atteso)) console.warn(riga);

  // Ponte verso calibrazione.mjs (atteso→reale strutturato, non solo markdown).
  if (atteso || reale) {
    const calib = join(AD_ROOT, "cervello/calibrazione.mjs");

    // AR-168 — se per questo reparto esiste una previsione APERTA, questo è il suo secondo momento:
    // la si chiude col numero vero. È la differenza fra misurare e verbalizzare. Solo quando non ce
    // n'è nessuna si scende al ponte, che ora scrive un'osservazione e non una previsione.
    const aperta = previsioneApertaPer(nome);
    if (aperta) {
      // AR-062/AR-171 — chi chiude una previsione deve dire DA DOVE viene il numero. «chiusura-loop
      // ESITO» non è più una fonte ammessa, ed è giusto così: leggere il proprio quaderno non è
      // misurare la realtà, è la macchina che si dà ragione da sola. Senza la fonte la previsione
      // resta APERTA — non la chiudo con una misura che non esiste.
      const fonte = (process.argv.find((a) => a.startsWith("--fonte=")) || "").slice(8);
      if (!fonte) {
        console.warn(`⚠️  C'è una previsione aperta per @${nome} [${aperta.id}] e non l'ho chiusa: manca la fonte del numero.`);
        console.warn("   Il reale dev'essere misurato da qualcosa, non riletto dal quaderno che sto scrivendo.");
        console.warn(`   node cervello/chiusura-loop.mjs registra … --fonte="Supabase MCP"   (o Stripe MCP · PostHog · documento firmato · conferma di Nicola #card)`);
        return;
      }
      const r = spawnSync(
        "node",
        [calib, "esito", `--id=${aperta.id}`, `--reale=${reale}`, `--fonte=${fonte}`],
        { encoding: "utf8" }
      );
      const out = `${r.stdout || ""}${r.stderr || ""}`.trim();
      if (r.status === 0) {
        console.log(`🎯 Chiusa la previsione aperta [${aperta.id}] col reale ${reale}: questa CONTA nel punteggio.`);
        if (out) console.log(`   ${out.split("\n")[0]}`);
        return;
      }
      console.warn(`⚠️  Non ho potuto chiudere [${aperta.id}]: ${out.split("\n")[0]}`);
      console.warn("   La riga ESITO resta nel quaderno; la previsione resta aperta e va chiusa a mano.");
      return;
    }

    const args = [
      calib,
      "da-loop",
      `--reparto=@${nome}`,
      `--azione=${contesto}`,
      `--atteso=${atteso || ""}`,
      `--reale=${reale || ""}`,
    ];
    const r = spawnSync("node", args, { encoding: "utf8" });
    // AR-168 — il messaggio del ponte NON si ingoia. Prima si stampava solo in caso di errore, quindi
    // chi scriveva un ESITO non scopriva mai che quella riga non era diventata una previsione: la
    // distinzione fra «osservazione» e «previsione che conta» restava un dettaglio interno, e la
    // lezione — aprila PRIMA del lavoro — non arrivava a nessuno.
    const detto = `${r.stdout || ""}`.trim();
    if (detto) console.log(detto.split("\n").map((l) => `   ${l.trim()}`).join("\n"));
    if (r.status !== 0 && r.status !== null) {
      console.warn(`⚠️  calibrazione.mjs da-loop non riuscito (rc=${r.status}): ${(r.stderr || r.stdout || "").trim().slice(0, 200)}`);
    }
  }
}

// --- B) SONDA: trova i quaderni fermi (vuoti o senza ESITO fresco) e li segnala. ---
async function sonda() {
  const quando = nowPiacenza();
  mkdirSync(SQUADRA_DIR, { recursive: true });
  // AR-859 — «NON HO L'ELENCO DEI REPARTI» E «NON C'È NESSUN REPARTO» SONO DUE NOTIZIE DIVERSE.
  //
  // Qui si usciva 1 in tutt'e due i casi, cioè con lo stesso codice con cui il gate (in fondo a
  // questo file) dice «ho incrociato Sala e quaderni e questi reparti non hanno chiuso il loop».
  // La riga diceva addirittura «impossibile sondare» — la parola del cieco — e usciva col numero
  // del reperto. Adesso i due casi si separano, e la decisione la prende una funzione pura:
  //   · `.claude/agents/` non c'è  → ⚪ 2: non ho aperto niente, non ho nessun reperto;
  //   · c'è ed è vuota             → ❌ 1: ho contato, zero reparti, e QUELLO è il reperto.
  //
  // Chi legge il codice d'uscita della sonda: `cervello/giro.sh` riga ~513, che la lancia con
  // `| esito_righe 4 || true` — informativa, l'esito non lo guarda nessuno. Il gate (--gate), che
  // invece è letto sul serio, passa da `vincolo_da_rc` in giro-esito.sh, che il 2 lo traduce già
  // in ⚪ «guardiano cieco»: il lettore era pronto, mancava lo strumento.
  const postoRoster = existsSync(AGENTS_DIR);
  const reparti = rosterReparti();
  const vRoster = verdettoPostoVuoto({
    postoCe: postoRoster,
    trovati: postoRoster ? reparti.length : null,
    dove: ".claude/agents",
    cerco: "i reparti da sondare",
    reperto: "Roster agenti vuoto: la cartella .claude/agents c'è ma non contiene nessun reparto — i quaderni non si possono sondare.",
  });
  if (vRoster.codice !== 0) {
    console.error(rigaReferto(vRoster));
    process.exit(vRoster.codice);
  }

  // AR-623 — IL CONTATORE DEI QUADERNI VIVI NON CONTAVA IL QUADERNO DEL DIRETTORE.
  //
  // La sonda partiva dal roster dei centoventi agenti. `ad` e `supervisione` sono deroghe dichiarate (l'AD
  // non è un agente, è il direttore) e quindi non stavano nel roster; e siccome sono deroghe, la
  // lista dei «fuori roster» le saltava apposta. Risultato: il quaderno con più esiti di tutti —
  // quello dove finisce il lavoro del direttore — non compariva in nessuno dei due conti. Non era
  // vuoto: era invisibile, che in un contatore è peggio.
  //
  // Entrano solo le deroghe che un quaderno ce l'hanno davvero: creare una riga per un file che non
  // esiste trasformerebbe «non conto il direttore» in «mi manca un quaderno», che è un'altra bugia.
  const derogheConQuaderno = DEROGHE_REPARTO.filter((n) => existsSync(join(SQUADRA_DIR, `${n}.md`)));
  const daContare = [...reparti, ...derogheConQuaderno];

  const quaderni = daContare.map((reparto) => {
    const path = join(SQUADRA_DIR, `${reparto}.md`);
    const a = analizzaQuaderno(path);
    const mancante = !a.esiste;
    const gg = a.ultimo ? giorniFa(a.ultimo) : Infinity;
    const fermo = mancante || a.vuoto || gg > GIORNI_STALLO;
    return {
      reparto,
      deroga: derogheConQuaderno.includes(reparto), // AR-623: non è uno dei senior, ma il suo lavoro conta
      esiste: a.esiste,
      mancante,
      righe_esito: a.righe, // solo il lavoro: la riga di nascita sta in `nascita` (9/12/2026)
      righe_archivio: a.righe_archivio || 0,
      righe_nascita: a.righe_nascita || 0,
      nascita: a.nascita === true,
      tag_assunzione_su_lavoro: a.tag_assunzione_su_lavoro || 0,
      ultimo_esito: a.ultimo,
      giorni_fa: Number.isFinite(gg) ? Math.round(gg) : null,
      vuoto: a.vuoto,
      fermo,
    };
  });

  const fermi = quaderni.filter((q) => q.fermo);
  const vuoti = quaderni.filter((q) => q.vuoto || q.mancante);
  // Nati e mai al lavoro: dentro i vuoti, contati a parte perché è una notizia diversa dal quaderno bianco.
  const soloNascita = quaderni.filter((q) => q.nascita && q.righe_esito === 0);
  // La controprova della regola: nel quaderno di un SENIOR (non dell'AD) una riga col tag #assunzione-…
  // che la regola conta come lavoro è una nascita che la regola non ha riconosciuto.
  const nasciteDaControllare = quaderni.filter((q) => !q.deroga && q.tag_assunzione_su_lavoro > 0).map((q) => q.reparto);
  const mancanti = quaderni.filter((q) => q.mancante);
  const totale = quaderni.length;

  // AR-348 (c) — DUE QUADERNI CHE IN MINUSCOLO COINCIDONO SONO LO STESSO QUADERNO IN DUE CASE.
  // La sonda partiva dal roster, quindi un file in più non faceva rumore da nessuna parte: `AD.md`
  // conteneva sette esiti, fra cui la radiografia degli organi, e non lo leggeva nessuno. Il metro
  // di AR-342 valeva fra cartelle diverse; qui vale anche dentro la stessa cartella.
  // Chi è un quaderno lo dice il CONTENUTO (`tipo: quaderno-memoria`), non un elenco di nomi da
  // escludere a mano: un perimetro scritto a mano nasce verde e resta verde su ciò che è fuori.
  const fileQuaderni = quaderniSulDisco();
  const doppi = chiaviDoppie(fileQuaderni);
  const fuoriRoster = fileQuaderni.filter(
    (n) => !reparti.some((r) => chiaveNormalizzata(r) === chiaveNormalizzata(n)) && !DEROGHE_REPARTO.includes(chiaveNormalizzata(n))
  );

  // ─── AR-621 · AR-622 — il canale di squadra, misurato invece che raccontato ───
  //
  // Un ESITO fresco nel quaderno prova che quel reparto ha lavorato. Se nella stessa finestra non ha
  // UNA riga in Sala Operativa, ha lavorato di nascosto: nessuno può aiutarlo né riusare quello che
  // ha fatto. E una `RIVEDI` a cui nessuno risponde è una revisione fra pari che esiste solo sulla
  // carta. Qui i due diventano numeri; il verdetto resta informativo, come i tetti ereditati.
  let sala = { misurabile: false, motivo: "SALA-OPERATIVA.md non trovata" };
  if (existsSync(SALA_PATH)) {
    const tutte = righeSala(readFileSync(SALA_PATH, "utf8"));
    const fresche = righeFresche(tutte, GIORNI_STALLO);
    const conEsitoFresco = quaderni.filter((q) => !q.fermo).map((q) => q.reparto);
    const muti = repartiMuti(fresche, conEsitoFresco);
    const voci = concentrazioneVoci(fresche);
    const peer = revisioniTraPari(tutte);
    sala = {
      misurabile: true,
      finestra_giorni: GIORNI_STALLO,
      righe_totali: tutte.length,
      righe_nella_finestra: fresche.length,
      voci_diverse: voci.voci,
      voce_dominante: voci.dominante,
      quota_voce_dominante: voci.quota,
      reparti_muti: muti,                       // AR-621: hanno lavorato e non l'hanno detto a nessuno
      reparti_muti_conteggio: muti.length,
      peer_review: peer,                        // AR-622: richieste di revisione e risposte vere
      _cosa_significa:
        "un reparto «muto» ha un ESITO fresco nel suo quaderno e nessuna riga in Sala nella stessa finestra: ha lavorato, e per la squadra non è successo niente (AR-621). Le richieste di revisione senza risposta sono peer review solo sulla carta (AR-622).",
    };
  }

  const state = {
    _cosa_e:
      "🔁 CHIUSURA-LOOP (AR-009): stato di copertura e freschezza dei quaderni memoria-squadra (roster da .claude/agents/). La sonda flagga mancanti/fermi/vuoti così il loop di apprendimento non resta decorativo. Scritto da cervello/chiusura-loop.mjs.",
    // AR-287 — un verde va letto per quello che vale, non per quello che sembra.
    _cosa_conta:
      "Conta solo le righe di LAVORO. La riga di nascita di un senior («Nascita del senior …», tag #assunzione-…) sta nel campo `nascita` e non entra in `righe_esito`, `ultimo_esito`, `vuoto`, `fermo` né `vivi`: un senior appena nato è vuoto e fermo finché non lavora (9/12/2026).",
    _cosa_NON_prova:
      "Non prova che un ESITO sia VERO. Conta righe e date: se un reparto scrive «atteso 10 → reale 12» senza aver misurato niente, qui risulta vivo e puntuale. La verità del numero la giudica la calibrazione (che pretende una fonte esterna al quaderno), non questo conteggio.",
    aggiornato: quando,
    soglia_giorni: GIORNI_STALLO,
    totale,
    mancanti: mancanti.length,
    vuoti: vuoti.length,
    solo_nascita: soloNascita.length,
    nascite_da_controllare: nasciteDaControllare,
    fermi: fermi.length,
    vivi: totale - fermi.length,
    reparti_fermi: fermi.map((q) => q.reparto),
    // AR-348: quaderni che nessun lettore apre — perché sono lo stesso nome in due case, o perché
    // non corrispondono a nessun reparto. Non sono file mancanti: sono file che esistono, sembrano
    // veri e non troveranno nessuno.
    quaderni_doppi: doppi,
    quaderni_fuori_roster: fuoriRoster,
    sala_operativa: sala,
    quaderni,
  };
  writeJson(STATE_PATH, state);

  const mutiTxt = sala.misurabile ? ` · ${sala.reparti_muti_conteggio} muti in Sala` : " · Sala non misurabile";
  const sintesi = `${state.vivi}/${totale} quaderni vivi · ${mancanti.length} mancanti · ${vuoti.length} vuoti (${soloNascita.length} con la sola riga di nascita) · ${fermi.length} fermi (>${GIORNI_STALLO}gg)${mutiTxt}`;
  await stampSegnale("chiusura-loop", fermi.length > totale / 2 ? "warn" : "ok", `${sintesi} · ${quando}`);

  if (JSON_MODE) {
    console.log(JSON.stringify({ quando, sintesi, ...state }, null, 2));
  } else {
    console.log(`\n🔁 CHIUSURA-LOOP — ${quando}`);
    console.log(`   ${sintesi}`);
    if (fermi.length) {
      console.log(`\n   Quaderni FERMI (loop non chiuso — l'AD deve lasciare un ESITO):`);
      for (const q of fermi.slice(0, 45)) {
        const stato = q.mancante ? "MANCANTE" : q.vuoto ? (q.nascita ? "SOLO NASCITA" : "VUOTO") : `ultimo ${q.giorni_fa}gg fa`;
        console.log(`   • @${q.reparto.padEnd(22)} ${stato}`);
      }
      console.log(
        `\n   → Dopo ogni lavoro 🟡/🔴: node cervello/chiusura-loop.mjs registra <reparto> "<contesto>" "<scorecard>" "<atteso>" "<reale>"`
      );
    } else {
      console.log("   ✅ Tutti i quaderni sono vivi.");
    }
    if (doppi.length) {
      console.log(`\n   🪞 STESSO QUADERNO IN DUE CASE (AR-348) — metà degli esiti finisce dove non guarda nessuno:`);
      for (const d of doppi) console.log(`   • ${d.varianti.join("  ↔  ")}  →  vale «${d.normalizzato}»`);
      console.log(`     Vanno fusi a mano conservando date e testo (la storia non si riscrive), lasciando un rimando nel file vecchio.`);
    }
    if (fuoriRoster.length) {
      console.log(`\n   ❓ quaderni che non corrispondono a nessun reparto: ${fuoriRoster.join(", ")}`);
    }
    if (nasciteDaControllare.length) {
      console.log(`\n   🐣 righe col tag #assunzione contate come LAVORO nel quaderno di un senior (nascita scritta con parole nuove?): ${nasciteDaControllare.join(", ")}`);
      console.log(`     Se è la nascita, riscrivila con «Nascita del senior …»; se è lavoro vero (per esempio di chi assume), va bene così.`);
    }
  }
  // Exit 0 sempre (la sonda informa, non blocca il giro).
  process.exit(0);
}

function lista() {
  const reparti = rosterReparti();
  console.log(`\n🔁 Quaderni memoria-squadra (${reparti.length} reparti nel roster):\n`);
  for (const reparto of reparti) {
    const a = analizzaQuaderno(join(SQUADRA_DIR, `${reparto}.md`));
    const stato = !a.esiste ? "MANCANTE" : a.vuoto ? (a.nascita ? "SOLO NASCITA" : "VUOTO") : `${a.righe} esiti · ultimo ${a.ultimo}`;
    console.log(`  @${reparto.padEnd(22)} ${stato}`);
  }
}

// --- C) GATE (PZ-008, piano "chiudi i loop"): FORCING-FUNCTION del giro. ---
// La sonda (B) informa; il gate PRETENDE: incrocia la SALA-OPERATIVA di OGGI con i quaderni.
// Un reparto che oggi ha scritto `FATTO` in Sala DEVE avere un ESITO fresco (oggi/ieri) nel suo
// quaderno — altrimenti il loop atteso→reale resta decorativo (il difetto-radice AR-009).
// Exit 1 + elenco dei reparti inadempienti: giro.sh lo trasforma in VINCOLO HARD per il motore
// ("registra gli ESITI prima di chiudere il giro"), come già fa con sensori e allocazione.
async function gate() {
  const quando = nowPiacenza();
  const oggi = quando.slice(0, 10);
  const salaPath = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md");
  // AR-880 — UN CIECO CHE USCIVA VERDE, ED È LA VESTE PEGGIORE DELLA MALATTIA DI AR-859.
  //
  // Qui c'era `console.log("SALA-OPERATIVA.md assente — niente da verificare"); process.exit(0)`.
  // AR-859 era un ⚪ travestito da ❌: un falso allarme, fastidioso ma rumoroso. Questo era un ⚪
  // travestito da ✅: silenzioso, e chi lo legge conclude che è tutto a posto. Lo legge `giro.sh`
  // (riga ~518) sul serio, con `vincolo_da_rc`: con lo 0 il giro non riceveva NIENTE da un controllo
  // che non aveva aperto un solo file.
  //
  // PERCHÉ 2 E NON 1 — la clausola che salta sempre, decisa guardando CHI LEGGE e non a naso.
  // A rc=1 `giro.sh` dà al motore questo testo: «reparti con FATTO in SALA-OPERATIVA oggi ma SENZA
  // riga ESITO nel loro quaderno → registra l'ESITO per ognuno». Senza la Sala quei reparti non
  // esistono: sarebbe un ordine impossibile da eseguire e una bugia sul contenuto (è esattamente il
  // difetto AR-881, un file più in là). La domanda di questo gate è «chi ha detto FATTO ha
  // registrato l'ESITO?»: senza la Sala non ho l'elenco, quindi non ho incrociato niente → ⚪ 2.
  //
  // E IL ROVESCIO, perché curare un falso allarme col silenzio sarebbe peggio: «la Sala c'è e
  // nessuno ha scritto FATTO oggi» resta ✅ 0 — ho guardato e non deve l'ESITO nessuno. Il reperto
  // «la squadra non si parla» ha un altro padrone, ed è già al suo posto: `repartiMuti` /
  // `righeFresche` di `sala-regole.mjs`, dentro la sonda (B).
  //
  // La decisione non la prende un `if` scritto a mano ma `verdettoPostoVuoto`, dove una prova la può
  // eseguire senza far partire tutto il programma.
  const postoCe = existsSync(salaPath);
  let testoSala = null;
  if (postoCe) {
    // Il posto c'è ma non riesco a leggerlo (permessi, è una cartella, I/O): sono cieca lo stesso.
    // Prima questa riga era nuda: `readFileSync` sarebbe esploso e il processo sarebbe uscito 1 —
    // di nuovo il codice del reperto per una cosa che non ho misurato.
    try { testoSala = readFileSync(salaPath, "utf8"); } catch { testoSala = null; }
  }
  const vSala = verdettoPostoVuoto({
    postoCe,
    // `null` = non ho potuto leggere → ⚪. Con la lettura riuscita il conto è sempre ≥ 1 (`split`
    // restituisce almeno una riga anche su un file vuoto), quindi il ramo «zero è il reperto» della
    // funzione non si apre qui: per questo gate lo zero-di-FATTO non è un reperto, vedi sopra.
    trovati: testoSala === null ? null : testoSala.split("\n").length,
    dove: "MyCity-Vault/90-Memoria-AI/SALA-OPERATIVA.md",
    cerco: "le righe della Sala Operativa da incrociare coi quaderni",
  });
  if (vSala.codice !== 0) {
    console.error(rigaReferto(vSala));
    process.exit(vSala.codice);
  }
  // Righe canoniche di oggi con FATTO: `- AAAA-MM-GG HH:MM · @reparto · FATTO · msg`
  const attiviOggi = new Set();
  for (const riga of testoSala.split("\n")) {
    const m = riga.match(/^-\s*(\d{4}-\d{2}-\d{2})[^·]*·\s*@([a-z0-9-]+)\s*·\s*FATTO\b/i);
    if (m && m[1] === oggi) attiviOggi.add(m[2].toLowerCase());
  }
  const inadempienti = [];
  for (const reparto of [...attiviOggi].sort()) {
    const { path } = quadernoPath(reparto);
    const a = analizzaQuaderno(path);
    // ESITO "fresco" = datato oggi o ieri (il lavoro può chiudersi a cavallo di mezzanotte).
    const fresco = a.ultimo && giorniFa(a.ultimo) <= 1.5;
    if (!fresco) inadempienti.push({ reparto, ultimo_esito: a.ultimo || "mai" });
  }
  const out = { quando, oggi, attivi_oggi: [...attiviOggi].sort(), inadempienti };
  await stampSegnale(
    "chiusura-loop-gate",
    inadempienti.length ? "warn" : "ok",
    `${attiviOggi.size} reparti FATTO oggi · ${inadempienti.length} senza ESITO · ${quando}`
  );
  if (JSON_MODE) {
    console.log(JSON.stringify(out, null, 2));
  } else if (inadempienti.length) {
    console.log(`\n🔁 GATE CHIUSURA-LOOP — ${inadempienti.length} reparti con FATTO in Sala OGGI ma SENZA ESITO nel quaderno:`);
    for (const q of inadempienti) console.log(`   • @${q.reparto} (ultimo esito: ${q.ultimo_esito})`);
    console.log(`   → registra ORA: node cervello/chiusura-loop.mjs registra <reparto> "<contesto>" "<scorecard>" "<atteso>" "<reale>"`);
  } else {
    console.log(`✅ gate chiusura-loop: tutti i reparti attivi oggi (${attiviOggi.size}) hanno l'ESITO nel quaderno.`);
  }
  process.exit(inadempienti.length ? 1 : 0);
}

/**
 * AR-168 — c'è una previsione aperta per questo reparto?
 *
 * Legge il registro senza passare da calibrazione.mjs (che scriverebbe): serve solo sapere se il
 * primo momento è già avvenuto. Se ce ne fosse più d'una prende la più vecchia, che è quella che
 * rischia di scadere prima.
 */
function previsioneApertaPer(nome) {
  try {
    const P = join(AD_ROOT, "MyCity-Vault/90-Memoria-AI/auto-coscienza/calibrazione.json");
    const reg = JSON.parse(readFileSync(P, "utf8")).registro || [];
    const mie = reg
      .filter((e) => e.stato === "aperta" && String(e.reparto || "").replace(/^@/, "").toLowerCase() === String(nome).toLowerCase())
      .sort((a, b) => String(a.creato).localeCompare(String(b.creato)));
    return mie[0] || null;
  } catch {
    return null;
  }
}

// --- C) PREVEDI: apre una previsione PRIMA del lavoro. È il momento che mancava (AR-168). ---
//
// Il rituale ESITO chiude un lavoro, e per definizione lo si scrive quando il lavoro è finito: chi
// scrive quella riga conosce già il risultato. Finché la previsione nasceva da lì, nasceva vinta o
// persa in partenza — 37 voci su 42 avevano `creato` e `chiuso_il` nello stesso giorno.
//
// Questo comando esiste perché i due momenti siano DUE. Si chiama prima di cominciare, dichiara
// quanto vale la metrica adesso (`baseline`) e quanto ci si aspetta che valga entro quando. Poi il
// lavoro. Poi `registra`, che va a chiudere QUELLA previsione con il numero vero.
//
//   node cervello/chiusura-loop.mjs prevedi @vendite "pitch a 3 botteghe" prospect_con_esito 2 0 2026-08-04
function prevedi(args) {
  const [reparto, azione, metrica, atteso, baseline, entro] = args;
  if (!reparto || !azione || !metrica || atteso == null || baseline == null) {
    console.error(
      'Uso: node cervello/chiusura-loop.mjs prevedi <reparto> "<azione>" <metrica> <atteso> <baseline> [<entro AAAA-MM-GG>]\n' +
        "  · <baseline> = quanto vale la metrica ADESSO. Serve a distinguere una previsione da una foto\n" +
        "    del presente: senza, «prevedo 0 ordini» e «prevedo che gli zero restino zero» sono uguali.\n" +
        "  · <entro>    = la finestra. Misurare dopo non vale come centro (AR-173)."
    );
    process.exit(2);
  }
  const { nome } = quadernoPath(reparto);
  const calib = join(AD_ROOT, "cervello/calibrazione.mjs");
  const cmdArgs = [
    calib,
    "prevedi",
    `--reparto=@${nome}`,
    `--azione=${azione}`,
    `--metrica=${metrica}`,
    `--atteso=${atteso}`,
    `--baseline=${baseline}`,
  ];
  if (entro) cmdArgs.push(`--entro=${entro}`);
  const r = spawnSync("node", cmdArgs, { encoding: "utf8", stdio: "inherit" });
  process.exit(r.status ?? 0);
}

const cmd = process.argv[2];
const posizionali = process.argv.slice(3).filter((a) => !a.startsWith("--"));
if (cmd === "prevedi") {
  prevedi(posizionali);
} else if (cmd === "registra") {
  registra(posizionali);
} else if (process.argv.includes("--sonda")) {
  await sonda();
} else if (process.argv.includes("--gate")) {
  await gate();
} else if (process.argv.includes("--lista")) {
  lista();
} else {
  console.error(
    'Uso:\n  node cervello/chiusura-loop.mjs prevedi <reparto> "<azione>" <metrica> <atteso> <baseline> [<entro>]   ← PRIMA del lavoro\n  node cervello/chiusura-loop.mjs registra <reparto> "<contesto>" "<scorecard>" "<atteso>" "<reale>" ["#tag"]  ← DOPO\n  node cervello/chiusura-loop.mjs --sonda [--json]\n  node cervello/chiusura-loop.mjs --gate [--json]\n  node cervello/chiusura-loop.mjs --lista'
  );
  process.exit(2);
}
