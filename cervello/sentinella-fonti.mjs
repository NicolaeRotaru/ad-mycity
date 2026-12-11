#!/usr/bin/env node
// AR-036 — Sentinella deterministica delle FONTI WEB (radar-fonti.json).
// 🟢 Sola lettura verso l'esterno (solo HEAD/GET, nessuna scrittura sul mondo). Verifica che ogni
// fonte del radar sia VIVA o MORTA/STALE e scrive lo stato in cervello/fonti-salute.json.
//
// Perché (AR-036): i sensori sui dati interni hanno già un guardiano deterministico a costo zero
// (verifica-sensori/sentinella-dati); le fonti web NO. Così una fonte peso≥4 poteva morire (404/DNS)
// senza che nessun canale se ne accorgesse. Questa sentinella porta le due classi di sensori allo
// stesso standard di verificabilità e alza un evento 🟡 se una fonte pesante è morta da N controlli.
//
// Uso:
//   node cervello/sentinella-fonti.mjs           -> controlla e scrive fonti-salute.json
//   node cervello/sentinella-fonti.mjs --json     -> stampa il risultato in JSON
//
// Exit: 0 = nessuna fonte pesante morta · 1 = almeno una fonte peso≥4 morta (gate 🟡 nel giro)

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { AD_ROOT, nowPiacenza } from "./git-github.mjs";
import { scriviStatoSensore } from "./stato-sensori.mjs";
import { timbraReferto } from "./eta-referto.mjs"; // AR-286: chi ha scritto questa misura, e da dove

const JSON_MODE = process.argv.includes("--json");

// Fonte di verità: solo radar-fonti.json (il file «fattori» ha schema diverso, non va usato qui).
const RADAR_FONTI = join(AD_ROOT, "cervello/radar-fonti.json");
const OUT = join(AD_ROOT, "cervello/fonti-salute.json");
const SOGLIA_MORTA = 3; // dopo N controlli falliti consecutivi la fonte è "morta"
const PESO_CRITICO = 4;

function caricaRadar() {
  if (!existsSync(RADAR_FONTI)) return { file: null, fonti: [], errore: "radar-fonti.json assente" };
  try {
    const j = JSON.parse(readFileSync(RADAR_FONTI, "utf8"));
    if (!Array.isArray(j.fonti) || j.fonti.length === 0) {
      return { file: RADAR_FONTI, fonti: [], errore: "radar-fonti.json senza array fonti valido" };
    }
    return { file: RADAR_FONTI, fonti: j.fonti };
  } catch {
    return { file: RADAR_FONTI, fonti: [], errore: "radar-fonti.json illeggibile" };
  }
}

function caricaStoricoPrecedente() {
  if (!existsSync(OUT)) return {};
  try {
    const j = JSON.parse(readFileSync(OUT, "utf8"));
    const idx = {};
    for (const f of j.fonti || []) idx[f.id] = f;
    return idx;
  } catch {
    return {};
  }
}

// ═════════════════════════════════════════════════════════════
// AR-283 — UNA FONTE SALTATA NON È UNA FONTE VIVA
//
// Le quattro pagine che bloccano l'indirizzo del server con un 403 (Comune, Camera di commercio)
// portano `skip_check: true`. Fino a oggi il controllo le marcava `viva: true` senza guardarle: il
// verde «18/18 vive» era vero per definizione, e il 22% del radar non poteva generare nessun
// allarme — fra quelle, la pagina dei bandi camerali, la fonte di peso massimo.
//
// La regola che ne esce vale per ogni guardiano di questa casa: NON SI CONTA FRA I SANI CIÒ CHE NON
// SI È MISURATO. Quindi tre stati per l'esito di questo controllo:
//   · `viva`           — la pagina ha risposto bene, ed è ancora la pagina che ci aspettavamo
//   · `morta`          — la pagina ha risposto male (o ha portato altrove); `morta: true` a parte
//                        resta l'allarme vero, dopo SOGLIA_MORTA controlli falliti di fila
//   · `non_verificata` — la pagina non l'ho guardata: esce dal conteggio delle vive ed entra nel suo
// E per le non verificabili in diretta, un controllo alternativo (il feed RSS, quando c'è): così la
// sorveglianza esiste comunque, e un feed morto da tre controlli entra nell'allarme come una pagina.
// ═════════════════════════════════════════════════════════════

export const STATO_FONTE = { VIVA: "viva", MORTA: "morta", NON_VERIFICATA: "non_verificata" };

/**
 * L'indirizzo finale dopo i redirect è ancora la pagina che ci aspettavamo? PURA.
 * Si confrontano dominio (senza «www.») e percorso (senza la barra finale): http→https e la barra in
 * fondo non sono uno spostamento, un salto alla home o a un'altra sezione sì. Se l'indirizzo finale
 * non si conosce (`""`), non si inventa uno spostamento.
 */
export function stessaPagina(atteso, finale) {
  if (!finale) return true;
  const norma = (u) => {
    try {
      const x = new URL(u);
      return `${x.hostname.replace(/^www\./, "").toLowerCase()}${x.pathname.replace(/\/+$/, "") || "/"}`;
    } catch {
      return String(u);
    }
  };
  return norma(atteso) === norma(finale);
}

/**
 * Un controllo HTTP a basso costo: prima HEAD, GET se HEAD non è supportato. La rete si passa da
 * fuori (`fetchFn`), così una prova lo esegue su risposte finte e nessun test esce davvero in rete.
 * `viva` vuol dire due cose insieme: ha risposto bene E l'indirizzo finale è quello atteso.
 */
export async function controlla(url, { fetchFn = globalThis.fetch, timeoutMs = 12_000 } = {}) {
  const opt = (method) => ({
    method,
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
    headers: { "user-agent": "MyCity-sentinella-fonti/1.0" },
  });
  try {
    let r = await fetchFn(url, opt("HEAD"));
    if (r.status === 405 || r.status === 501) r = await fetchFn(url, opt("GET"));
    const risponde = Boolean(r.ok) || (r.status >= 200 && r.status < 400);
    const finale = typeof r.url === "string" ? r.url : "";
    const spostata = risponde && !stessaPagina(url, finale);
    return {
      viva: risponde && !spostata,
      status: r.status,
      ...(spostata ? { spostata_a: finale, errore: `la pagina porta altrove: ${finale}` } : {}),
    };
  } catch (e) {
    return { viva: false, status: 0, errore: String(e && e.name ? e.name : e) };
  }
}

/**
 * Il controllo alternativo di una fonte che non si può guardare in diretta. Il feed RSS si può
 * scaricare da qui; la ricerca web no (un motore di ricerca blocca i programmi): quella resta
 * dichiarata come «da fare in sessione», senza fingere di averla fatta.
 */
export async function controllaAlternativo(f, precedente, { fetchFn = globalThis.fetch } = {}) {
  if (f.rss_feed) {
    const m = await controlla(f.rss_feed, { fetchFn });
    const prec = Number(precedente?.alternativo?.falliti_consecutivi) || 0;
    const falliti = m.viva ? 0 : prec + 1;
    return {
      via: "rss_feed",
      url: f.rss_feed,
      stato: m.viva ? STATO_FONTE.VIVA : STATO_FONTE.MORTA,
      status: m.status,
      falliti_consecutivi: falliti,
      morta: falliti >= SOGLIA_MORTA,
      ...(m.errore ? { errore: m.errore } : {}),
    };
  }
  if (f.url_websearch) {
    return {
      via: "url_websearch",
      url: f.url_websearch,
      stato: STATO_FONTE.NON_VERIFICATA,
      nota: "una ricerca web non si scarica da un programma: si controlla dalla sessione con WebSearch",
    };
  }
  return null;
}

/**
 * IL GIUDIZIO SU UNA FONTE. Pura: entra la misura (o la sua assenza), esce la riga del referto.
 * È la funzione che decide chi è viva, quindi è quella che la prova esegue.
 */
export function giudicaFonte(f, { misura = null, precedente = null, alternativo = null, quando = null } = {}) {
  const base = { id: f.id, nome: f.nome, url: f.url, peso: f.peso || 0, ultimo_controllo: quando };
  if (f.skip_check || !misura) {
    // La pagina NON è stata guardata: niente «viva», e il contatore dei fallimenti della pagina resta
    // quello di prima (non l'ho misurata, quindi non lo azzero e non lo aumento).
    return {
      ...base,
      stato: STATO_FONTE.NON_VERIFICATA,
      viva: null,
      status: 0,
      falliti_consecutivi: Number(precedente?.falliti_consecutivi) || 0,
      morta: false,
      skip_check: Boolean(f.skip_check),
      nota_check: f.nota_blocco || "controllo saltato",
      alternativo: alternativo || null,
    };
  }
  const precFalliti = Number(precedente?.falliti_consecutivi) || 0;
  const falliti = misura.viva ? 0 : precFalliti + 1;
  return {
    ...base,
    stato: misura.viva ? STATO_FONTE.VIVA : STATO_FONTE.MORTA,
    viva: Boolean(misura.viva),
    status: misura.status,
    falliti_consecutivi: falliti,
    morta: falliti >= SOGLIA_MORTA,
    ...(misura.spostata_a ? { spostata_a: misura.spostata_a } : {}),
    ...(misura.errore ? { errore: misura.errore } : {}),
  };
}

/**
 * IL RIASSUNTO. Pura. Le vive sono SOLO quelle verificate; le non verificate hanno il loro conto e il
 * loro elenco, con la via alternativa che le sorveglia (o la dichiarazione che nessuna le sorveglia).
 */
export function riassuntoFonti(risultati) {
  const vive = risultati.filter((x) => x.stato === STATO_FONTE.VIVA);
  const nonVerificate = risultati.filter((x) => x.stato === STATO_FONTE.NON_VERIFICATA);
  const sorvegliate = nonVerificate.filter((x) => x.alternativo && x.alternativo.stato !== STATO_FONTE.NON_VERIFICATA);
  const morteCritiche = [
    ...risultati.filter((x) => x.morta && x.peso >= PESO_CRITICO).map((x) => ({ id: x.id, peso: x.peso, status: x.status })),
    // Un feed alternativo morto da SOGLIA_MORTA controlli è la sorveglianza che è saltata: allarme
    // come per la pagina, con scritto da dove viene.
    ...nonVerificate
      .filter((x) => x.alternativo?.morta && x.peso >= PESO_CRITICO)
      .map((x) => ({ id: x.id, peso: x.peso, status: x.alternativo.status, via: x.alternativo.via })),
  ];
  const totali = risultati.length;
  return {
    fonti_totali: totali,
    verificate: totali - nonVerificate.length,
    vive: vive.length,
    morte: risultati.filter((x) => x.morta).length,
    non_verificate: nonVerificate.length,
    non_verificate_sorvegliate: sorvegliate.length,
    non_verificate_elenco: nonVerificate.map((x) => ({ id: x.id, peso: x.peso, via_alternativa: x.alternativo?.via || null, stato_alternativo: x.alternativo?.stato || null })),
    allerta_peso_critico: morteCritiche,
    riassunto: `${totali} fonti: ${vive.length} verificate vive, ${nonVerificate.length} non verificate${nonVerificate.length ? ` (${sorvegliate.length} sorvegliate da un feed)` : ""}`,
  };
}

/** Il giro su tutte le fonti: misura, giudica, riassume. La rete passa da `fetchFn`. */
export async function valutaFonti(fonti, prima = {}, { fetchFn = globalThis.fetch, quando = null } = {}) {
  const risultati = [];
  for (const f of fonti) {
    const prec = prima[f.id] || null;
    if (f.skip_check) {
      const alternativo = await controllaAlternativo(f, prec, { fetchFn });
      risultati.push(giudicaFonte(f, { precedente: prec, alternativo, quando }));
    } else {
      const misura = await controlla(f.url, { fetchFn });
      risultati.push(giudicaFonte(f, { misura, precedente: prec, quando }));
    }
  }
  return { risultati, ...riassuntoFonti(risultati) };
}

async function main() {
  const quando = nowPiacenza();
  const { file, fonti, errore } = caricaRadar();
  if (!file || !fonti.length) {
    const out = { ok: false, quando, errore: errore || "radar-fonti.json non trovato o vuoto" };
    console.log(JSON_MODE ? JSON.stringify(out) : "⚪ radar-fonti.json non trovato: non ho potuto guardare nessuna fonte");
    writeFileSync(OUT, JSON.stringify(out, null, 2));
    // AR-859 — 2 = NON HO POTUTO MISURARE: senza l'elenco delle fonti non ne ho controllata nessuna,
    // che e' un'altra cosa dall'averle controllate e trovate morte.
    process.exit(2);
  }

  const prima = caricaStoricoPrecedente();
  const v = await valutaFonti(fonti, prima, { quando });
  const risultati = v.risultati;
  const morteCritiche = v.allerta_peso_critico;
  const out = {
    ok: morteCritiche.length === 0,
    quando,
    // AR-286 — «fonte morta» detto da una macchina senza rete e detto dal VPS sono due notizie
    // diverse, e fino a oggi il file le scriveva uguali. Il timbro dice da dove viene la misura e
    // per quanto vale; i nomi delle chiavi, mai i valori.
    timbro: timbraReferto({
      quando,
      scadenzaOre: 24,
      scrittoDa: "cervello/sentinella-fonti.mjs",
      env: process.env,
      chiavi: ["SUPABASE_URL", "MARKETPLACE_SUPABASE_URL"],
    }),
    radar: file.replace(AD_ROOT + "/", ""),
    // AR-283 — le vive sono solo le verificate: le non verificate hanno il loro conto e il loro elenco.
    fonti_totali: v.fonti_totali,
    verificate: v.verificate,
    vive: v.vive,
    morte: v.morte,
    non_verificate: v.non_verificate,
    non_verificate_sorvegliate: v.non_verificate_sorvegliate,
    non_verificate_elenco: v.non_verificate_elenco,
    riassunto: v.riassunto,
    allerta_peso_critico: morteCritiche,
    fonti: risultati,
  };

  // AR-281 — se NESSUNA fonte ha risposto (status 0 ovunque) non è il web a essere morto: è questa
  // macchina a non avere rete. Persistere quel verdetto azzera i contatori buoni del VPS e fa suonare
  // l'allarme «fonti critiche morte» per un guasto che sta tutto dentro l'ambiente che misura.
  // AR-283: una fonte saltata non ha risposto — non l'ho nemmeno chiamata. Contarla qui era il
  // secondo posto dove il non misurato passava per misurato.
  const almenoUnaHaRisposto = risultati.some((r) => r.status > 0);
  const esitoScrittura = scriviStatoSensore(OUT, out, {
    ambienteConfigurato: almenoUnaHaRisposto,
    motivo: `nessuna delle ${risultati.length} fonti ha risposto: rete assente in questo ambiente, non fonti morte`,
    // La copertura è quante fonti hanno DAVVERO risposto, non quante ne ho provate: è il numero che
    // il freno confronta, e contare i tentativi lo gonfierebbe proprio dove la rete è più povera.
    copertura: risultati.filter((r) => r.status > 0).length,
    scrittoDa: "sentinella-fonti.mjs",
  });
  if (!esitoScrittura.scritto) console.error(esitoScrittura.spiegazione);

  if (JSON_MODE) {
    console.log(JSON.stringify(out, null, 2));
  } else if (out.ok) {
    console.log(`✅ ${out.riassunto}; nessuna peso≥${PESO_CRITICO} morta — ${quando}`);
    if (out.non_verificate) console.log(`   ⚪ non verificate (non contate fra le vive): ${out.non_verificate_elenco.map((x) => `${x.id}${x.via_alternativa ? ` [${x.via_alternativa}: ${x.stato_alternativo}]` : " [nessuna via alternativa]"}`).join(", ")}`);
  } else {
    console.log(`🟡 fonti: ${morteCritiche.length} fonte/i peso≥${PESO_CRITICO} morte da ≥${SOGLIA_MORTA} controlli — ${quando}`);
    for (const m of morteCritiche) console.log(`  · ${m.id} (peso ${m.peso}, status ${m.status})`);
  }
  process.exit(out.ok ? 0 : 1);
}

// Il programma parte SOLO se qualcuno lancia questo file: importarlo per usarne una funzione non
// deve far girare la sentinella intera. Un modulo che si esegue all'import non e provabile.
const lanciatoDaRigaDiComando = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (lanciatoDaRigaDiComando) main();
