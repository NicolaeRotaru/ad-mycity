#!/usr/bin/env node
/**
 * 🤝 I SENIOR CHIAMANO I COLLEGHI — Nicola, 11/12/2026: «il senior deve davvero essere in grado di chiedere ad altri
 * senior di fare un lavoro, tipo il senior che genera video ai deve chiedere aiuto a chiunque c'entra con questo
 * lavoro… fai tutte le correzioni necessarie affinché ciò sia possibile».
 *
 * IL LIMITE VERO (provato l'11/12/2026 17:00): un senior lanciato come aiutante (lo strumento Agent dell'AD) NON ha lo
 * strumento per lanciarne un altro: Claude Code lo toglie a ogni sotto-agente, anche a chi ha «tutti gli strumenti».
 * Ce l'ha solo la sessione in cima. Prima di questo file il senior poteva solo scrivere nella Sala «@reparto: mi serve…»
 * e aspettare l'AD: 6 passaggi su 7 non li ha mai raccolti nessuno (`turno-senior.mjs --handoff`).
 *
 * DUE STRADE, una per caso:
 *   A. IL CAPO IN CIMA (lavori grossi, più mestieri: un reel, una settimana di contenuti, un kit per un negozio).
 *      `node cervello/colleghi.mjs capo <senior> "<lavoro>"` fa partire il senior come sessione principale
 *      (`claude --agent <senior>`). Lì ha lo strumento e chiama da solo i colleghi. Chi può chiamare:
 *        · un senior con la lista fissa di strumenti → solo la squadra scritta in `Agent(…)` nel suo frontmatter;
 *          Claude Code rifiuta gli altri da sé («Agent type '…' not found», provato l'11/12);
 *        · un senior con tutti gli strumenti (ai-video, content-social, …) → chiunque.
 *      Il TETTO per lavoro sta nel registro dei fatti (`squadra.tetto-colleghi`, «fino a N colleghi»). Lo fa
 *      rispettare il comando `freno`, montato dal lanciatore come controllo PreToolUse: alla chiamata N+1 lo
 *      strumento risponde «no» e il capo chiude con quello che ha.
 *   B. L'AIUTANTE CHE CHIEDE (il senior gira come aiutante dell'AD). Chiude con una riga per collega:
 *        🤝 CHIEDO A: @collega · cosa serve · dove consegnarlo
 *      e l'AD, nello stesso lavoro, passa la risposta a `node cervello/colleghi.mjs estrai --da <senior> <file|->`:
 *      nomi veri, niente se stesso, niente doppioni, il tetto. Poi sveglia i colleghi e riprende il senior con
 *      SendMessage. Questa metà è SOLO TESTO per l'AD: nessun freno controlla che l'AD lo faccia davvero.
 *
 * COMANDI
 *   squadre [--json]                 la squadra di ogni senior, calcolata dal suo mansionario (@nome, **nome**)
 *   squadre --applica                scrive `Agent(<squadra>)` nel campo tools: di chi ha la lista fissa
 *   carta [--applica]                le due righe della carta (come chiedi a un collega · 🤝 CHIEDO A nella chiusura)
 *                                    in ogni mansionario: senza --applica controlla, exit 1 se ne manca una
 *   capo <senior> "<lavoro>" [--stampa] [--modello m] [--tetto n] [--minuti n]
 *                                    --stampa: mostra comando e testo senza far partire niente
 *                                    --tetto: solo PIÙ BASSO di quello del registro, mai più alto
 *   estrai --da <senior> [file|-] [--json]
 *   freno                            lo chiama Claude Code prima di ogni Agent/Task/Bash: tace se non c'è MYCITY_CAPO
 *
 * Exit: 0 fatto · 1 qualcosa da sistemare (carta mancante, richieste scartate, capo finito male) · 2 uso sbagliato
 *       o cieco (registro senza il tetto: mai un numero inventato).
 */
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PERCORSO_REGISTRO_FATTI } from "./coerenza-fatti.mjs";
import { testoDelCapo } from "./colleghi-testo-capo.mjs";
import { CARTELLA_AGENTI, campoTools, dentroILimiti, parcoSenior, separaFrontmatter, squadraDichiarata, strumentiDichiarati } from "./senior-sola-lettura.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
export const RADICE = resolve(QUI, "..");
export const TETTO_ID = "squadra.tetto-colleghi";
/** Oltre questo numero il registro non si crede: un refuso («50») non diventa un permesso. */
export const TETTO_MASSIMO = 12;
// Il registro dei fatti lo SCRIVE solo coerenza-fatti.mjs: da lì si prende anche il percorso, qui si legge e basta.
const REGISTRO = () => PERCORSO_REGISTRO_FATTI;

class ErroreUso extends Error {}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// IL TETTO
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/** «fino a N colleghi» nel valore del fatto. null se il fatto manca o il numero non si legge. */
export function tettoDalRegistro(registro) {
  const v = (registro?.fatti || []).find((x) => x?.id === TETTO_ID)?.valore;
  const m = String(v ?? "").match(/fino a (\d+) colleghi/i);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= TETTO_MASSIMO ? n : null;
}

function leggiTetto() {
  let reg = null;
  try { reg = JSON.parse(readFileSync(REGISTRO(), "utf8")); } catch { reg = null; }
  const t = tettoDalRegistro(reg);
  if (t == null) throw new ErroreUso(`il tetto non si legge: il fatto «${TETTO_ID}» del registro deve dire «fino a N colleghi» (N da 1 a ${TETTO_MASSIMO})`);
  return t;
}

/** Il tetto chiesto da riga di comando vale solo se abbassa quello del registro (il tetto non risale). */
export function tettoEffettivo(registro, chiesto) {
  if (chiesto == null) return registro;
  const n = Number(chiesto);
  if (!Number.isInteger(n) || n < 1) throw new ErroreUso(`--tetto «${chiesto}» non è un numero intero da 1 in su`);
  if (n > registro) throw new ErroreUso(`--tetto ${n} è più alto del registro (${registro}): il tetto lo alza solo Nicola, nel registro dei fatti`);
  return n;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// LE SQUADRE
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * nome → testo di ogni mansionario, col perimetro di Claude Code (sottocartelle comprese: `parcoSenior`).
 * Il file di ognuno sta in `parco.file`, per chi deve riscriverlo. Vuoto se la cartella non si legge.
 */
export function leggiParco(dir = CARTELLA_AGENTI) {
  const p = parcoSenior(dir) || new Map();
  const mappa = new Map([...p].map(([n, v]) => [n, v.testo]));
  mappa.file = new Map([...p].map(([n, v]) => [n, v.file]));
  return mappa;
}

/** I colleghi che il mansionario nomina: `@nome` e `**nome**`, solo se sono senior veri e non se stesso. */
export function colleghiNominati(nome, testo, parco) {
  const visti = new Set();
  const t = String(testo || "");
  for (const m of t.matchAll(/@([a-z0-9][a-z0-9-]*[a-z0-9])/g)) visti.add(m[1]);
  for (const m of t.matchAll(/\*\*([a-z0-9][a-z0-9-]*[a-z0-9])\*\*/g)) visti.add(m[1]);
  return [...visti].filter((c) => c !== nome && parco.has(c)).sort();
}

/**
 * La squadra di un senior.
 *  · lista fissa di strumenti → i colleghi nominati che sono DENTRO I LIMITI (stessa regola del guardiano
 *    della sola lettura: chiamare un collega con poteri più larghi sarebbe uscire dai propri);
 *  · tutti gli strumenti (niente `tools:`) → può chiamare chiunque; `nominati` resta come elenco del mestiere.
 */
export function squadraDi(nome, parco) {
  const testo = parco.get(nome);
  const tools = strumentiDichiarati(separaFrontmatter(testo).fm);
  const nominati = colleghiNominati(nome, testo, parco);
  if (tools == null) return { nome, tutti: true, squadra: nominati, fuori: [] };
  const squadra = [];
  const fuori = [];
  for (const c of nominati) {
    const d = dentroILimiti(parco.get(c));
    if (d.ok) squadra.push(c);
    else fuori.push({ collega: c, motivo: d.motivo });
  }
  return { nome, tutti: false, squadra, fuori };
}

/** Il testo con `Agent(<squadra>)` in fondo al campo tools: (sostituisce quello di prima). Invariato se tutti gli strumenti. */
export function conSquadra(testo, squadra) {
  const { fm, corpo } = separaFrontmatter(testo);
  const campo = campoTools(fm);
  if (fm == null || campo == null) return testo;
  const senza = campo.voci.filter((t) => squadraDichiarata(t) == null && t !== "Agent" && t !== "Task");
  const nuovi = squadra.length ? [...senza, `Agent(${squadra.join(", ")})`] : senza;
  // Tutte le righe del campo, non solo la prima: un campo scritto a capo lascerebbe sotto le voci vecchie.
  const righe = fm.split("\n");
  righe.splice(campo.da, campo.a - campo.da + 1, `tools: ${nuovi.join(", ")}`);
  return `---\n${righe.join("\n")}\n---\n${corpo}`;
}

/** La squadra scritta oggi nel frontmatter (null se tutti gli strumenti o niente Agent(…)). */
export function squadraScritta(testo) {
  const tools = strumentiDichiarati(separaFrontmatter(testo).fm);
  if (tools == null) return null;
  for (const t of tools) {
    const s = squadraDichiarata(t);
    if (s) return s;
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// LA CARTA: le due righe che ogni mansionario deve avere
// ─────────────────────────────────────────────────────────────────────────────────────────────────

export const SEGNO_CHIAMA = "- **Chiami un collega davvero**";
export const RIGA_CHIAMA = [
  "- **Chiami un collega davvero** (Nicola, 11/12/2026): il pezzo di un altro mestiere lo fa il collega di quel mestiere.",
  "  Se sei la sessione in cima (hai lo strumento Agent) lo chiami tu: obiettivo, dati di partenza, file dove",
  "  consegnare; più colleghi insieme se i pezzi sono indipendenti; al massimo il tetto `squadra.tetto-colleghi`.",
  "  Se sei un aiutante (lo strumento non c'è), chiudi con una riga `🤝 CHIEDO A:` per collega e scrivi nella Sala",
  "  `PASSO-A @collega: …`: l'AD lo sveglia nello stesso lavoro e ti riporta il pezzo. Come: `node cervello/colleghi.mjs`.",
].join("\n");
const VECCHIA_CHIEDI = "- **Chiedi aiuto** fuori dalla tua competenza: scrivi nella Sala `@reparto: mi serve …` e segnala all'AD\n  di coinvolgere quel senior. Meglio il collega giusto che un tuo lavoro mediocre.";
const NUOVA_CHIEDI = "- **Chiedi aiuto** fuori dalla tua competenza: meglio il collega giusto che un tuo lavoro mediocre.";
export const RIGA_CHIEDO = "  🤝 CHIEDO A: @<collega> · <cosa serve> · <dove consegnarlo> (una riga per collega che ti serve e non hai potuto chiamare, oppure «nessuno»)";

/** Le due righe ci sono? */
export function cartaPresente(testo) {
  const t = String(testo || "");
  return { chiama: t.includes(SEGNO_CHIAMA), chiedo: t.split("\n").some((r) => r.startsWith("  🤝 CHIEDO A:")) };
}

/** Il mansionario con le due righe messe al loro posto. Lancia se non trova dove metterle. */
export function conCarta(nome, testo) {
  let t = String(testo);
  const p = cartaPresente(t);
  if (!p.chiama) {
    if (t.includes(VECCHIA_CHIEDI)) t = t.replace(VECCHIA_CHIEDI, `${NUOVA_CHIEDI}\n${RIGA_CHIAMA}`);
    else {
      const m = /^## 🤝 Come COLLABORI[^\n]*\n/m.exec(t) || /^## 🤝[^\n]*\n/m.exec(t);
      if (!m) {
        // Chi non ha il blocco della squadra (i due cancelli creativi) lo prende, corto, prima della Carta.
        const carta = /^## 🧬 Carta del Dipendente/m.exec(t);
        if (!carta) throw new Error(`${nome}: non trovo né «## 🤝 Come COLLABORI» né «## 🧬 Carta del Dipendente» dove mettere la regola`);
        t = `${t.slice(0, carta.index)}## 🤝 Come COLLABORI\n${RIGA_CHIAMA}\n\n${t.slice(carta.index)}`;
        return conCarta(nome, t);
      }
      const dopo = m.index + m[0].length;
      // La regola va dopo la prima frase del blocco, se è una riga di testo e non un elenco.
      const resto = t.slice(dopo);
      const primaRiga = /^([^\n-][^\n]*\n)/.exec(resto);
      const punto = primaRiga ? dopo + primaRiga[0].length : dopo;
      t = `${t.slice(0, punto)}${RIGA_CHIAMA}\n${t.slice(punto)}`;
    }
  }
  if (!p.chiedo) {
    const righe = t.split("\n");
    const j = righe.findIndex((r) => r.startsWith("  🙋 SERVE DA NICOLA:"));
    if (j < 0) throw new Error(`${nome}: non trovo la riga «🙋 SERVE DA NICOLA» del formato di chiusura`);
    righe.splice(j, 0, RIGA_CHIEDO);
    t = righe.join("\n");
  }
  return t;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// B. L'AIUTANTE CHE CHIEDE: estrai le richieste dalla sua risposta
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Le righe `🤝 CHIEDO A: @x · cosa · dove` di una risposta. Pura.
 * Legge anche le forme che un senior scrive davvero: il grassetto (`🤝 **CHIEDO A:**`, la forma della prima
 * corsa vera dell'11/12), l'elenco numerato, il trattino lungo al posto del punto, due richieste sulla stessa
 * riga separate da `;`. Una riga che nomina «CHIEDO A» e non si sa leggere finisce fra le SCARTATE con il
 * motivo: mai persa in silenzio (il collaudo dell'11/12 l'ha bocciata proprio per questo).
 * @returns {{valide: {senior:string, cosa:string, consegna:string, prompt:string}[], scartate: {riga:string, motivo:string}[], tetto:number}}
 */
export function estraiRichieste(testo, { da, parco, tetto }) {
  const valide = [];
  const scartate = [];
  const righe = String(testo || "").split("\n");
  const VOCE = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/; // una voce d'elenco: «- …», «* …», «1. …», «2) …»
  const nessuno = (t) => /^[(«]?\s*(?:nessun[oa]?|niente)\b/i.test(t) || /^[—–-]+$/.test(t);
  const leggiPezzo = (pezzo, riga) => {
    const sep = pezzo.includes("·") ? "·" : /\s[—–]\s/.test(pezzo) ? /\s[—–]\s/ : "·";
    const parti = pezzo.split(sep).map((x) => x.trim());
    const chi = /^@?([a-z0-9][a-z0-9-]*[a-z0-9])$/i.exec(parti[0] || "");
    if (!chi) return scartate.push({ riga, motivo: "manca il collega nella forma @nome" });
    const senior = chi[1].toLowerCase();
    const cosa = parti[1] || "";
    const consegna = parti.slice(2).join(" · ");
    if (!parco.has(senior)) return scartate.push({ riga, motivo: `«${senior}» non è un senior (manca .claude/agents/${senior}.md)` });
    if (senior === da) return scartate.push({ riga, motivo: "chiede a se stesso" });
    if (!cosa) return scartate.push({ riga, motivo: "manca cosa serve" });
    if (valide.some((v) => v.senior === senior)) return scartate.push({ riga, motivo: `«${senior}» è già chiesto in una riga sopra: una richiesta per collega` });
    if (valide.length >= tetto) return scartate.push({ riga, motivo: `oltre il tetto di ${tetto} colleghi per lavoro: chiedi a Nicola` });
    const prompt = [
      `Il collega @${da} sta facendo un lavoro e ti chiede un pezzo del tuo mestiere.`,
      `COSA SERVE: ${cosa}`,
      `DOVE CONSEGNARLO: ${consegna || "rispondi qui, l'AD lo riporta al collega"}`,
      "Fallo come dice il tuo mansionario e chiudi col suo formato.",
    ].join("\n");
    valide.push({ senior, cosa, consegna, prompt });
  };
  for (let i = 0; i < righe.length; i++) {
    const riga = righe[i];
    if (!/CHIEDO\s+A\b/i.test(riga)) continue;
    const pulita = riga.replace(/\*\*|__/g, "");
    // La prosa («chiedo a Nicola di firmare») non è una richiesta: lo è la riga col segno 🤝, o «CHIEDO A:» / «CHIEDO A @».
    if (!/🤝/.test(pulita) && !/CHIEDO\s+A\s*[:@]/i.test(pulita)) continue;
    if (/@<collega>/.test(pulita)) continue; // la riga-modello del formato, non una richiesta
    if (/^\s*>/.test(pulita)) { scartate.push({ riga: riga.trim(), motivo: "è una citazione (riga che inizia con >): se è una richiesta vera, riscrivila senza >" }); continue; }
    const m = /^\s*(?:(?:[-*+]|\d+[.)])\s*)?(?:🤝\s*)?CHIEDO\s+A\s*:\s*(.*)$/i.exec(pulita);
    if (!m) { scartate.push({ riga: riga.trim(), motivo: "nomina «CHIEDO A» in una forma che non so leggere: scrivila «🤝 CHIEDO A: @collega · cosa serve · dove consegnarlo»" }); continue; }
    const corpo = m[1].trim();
    if (corpo && nessuno(corpo)) continue;
    if (corpo) {
      for (const pezzo of corpo.split(/;\s*(?=@)/)) leggiPezzo(pezzo, riga.trim());
      continue;
    }
    // «🤝 CHIEDO A:» con l'elenco sotto: la forma di chi chiede a più colleghi (collaudo dell'11/12).
    let voci = 0;
    while (i + 1 < righe.length) {
      const v = VOCE.exec(righe[i + 1].replace(/\*\*|__/g, ""));
      if (!v) break;
      i++;
      voci++;
      const t = v[1].trim();
      if (nessuno(t)) continue;
      for (const pezzo of t.split(/;\s*(?=@)/)) leggiPezzo(pezzo, righe[i].trim());
    }
    if (!voci) scartate.push({ riga: riga.trim(), motivo: "«CHIEDO A:» senza nessuno dopo e senza elenco sotto: scrivi i colleghi o «nessuno»" });
  }
  return { valide, scartate, tetto };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// A. IL CAPO IN CIMA
// ─────────────────────────────────────────────────────────────────────────────────────────────────

// Il testo del capo sta in un file suo, che non scrive niente: qui restano le mani (processi e file).
export { testoDelCapo };

/** Il comando che fa partire il capo. Puro: niente processi. */
export function comandoDelCapo({ senior, prompt, modello, impostazioni }) {
  const argv = ["--agent", senior, "-p", prompt, "--permission-mode", "acceptEdits", "--output-format", "stream-json", "--verbose", "--settings", impostazioni];
  if (modello) argv.push("--model", modello);
  return { cmd: "claude", argv };
}

/** Le impostazioni che montano il freno: un controllo prima di ogni Agent/Task (il tetto) e di ogni Bash (niente capo dentro un capo). */
export function impostazioniFreno(percorsoScript = join(QUI, "colleghi.mjs")) {
  // Se il programma non parte (un modulo importato rotto, node che manca) esce diverso da 0 senza dire niente, e
  // Claude Code lascerebbe passare la chiamata. Il «||» stampa il rifiuto al suo posto: nel dubbio si nega anche lì.
  const rifiuto = JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "Il freno non è partito (errore nel programma): per sicurezza la chiamata non parte. Avvisa Nicola." } });
  return { hooks: { PreToolUse: [{ matcher: "Agent|Task|Bash", hooks: [{ type: "command", command: `node ${JSON.stringify(percorsoScript)} freno || echo '${rifiuto}'` }] }] } };
}

/**
 * Il resoconto della corsa di un capo, in `consegne/capo-reparto/`. Sopra la riga «Dettagli tecnici» sta solo
 * il riassunto scritto dalla macchina, in parole semplici; sotto, i colleghi coi motivi del freno, i costi e la
 * risposta del capo così come l'ha scritta (è una traccia: i lavori veri il capo li consegna nella sua cartella,
 * e quelli passano il controllo dei testi come ogni consegna). Puro.
 */
export function resocontoCapo({ timbro, senior, tetto, lavoro, r, log }) {
  const partite = r.chiamate.filter((c) => c.esito === "partita").length;
  const fermate = r.chiamate.length - partite;
  const euro = r.costo.toFixed(2).replace(".", ",");
  return [
    "---", `data: ${timbro}`, `capo: ${senior}`, `tetto: ${tetto}`, "---", "",
    `# Il lavoro di @${senior} da capo reparto`, "",
    `Questo è il resoconto di una corsa da capo reparto: cosa ha fatto il capo e quanto è costato.`,
    `Il capo ha chiamato ${partite} ${partite === 1 ? "collega" : "colleghi"}, su ${tetto} permessi.${fermate ? ` Il freno ha fermato ${fermate === 1 ? "un'altra chiamata" : `altre ${fermate} chiamate`}.` : ""}`,
    `In tutto è costato ${euro} dollari, capo e colleghi insieme.`,
    `Esito: ${r.ok ? "chiuso" : "non chiuso, da guardare"}.`, "",
    "---", "", "**Dettagli tecnici**", "",
    `- Il lavoro chiesto: ${lavoro}`,
    ...(r.chiamate.length ? r.chiamate.map((c) => `- @${c.collega} — ${c.esito}${c.cosa ? ` · ${c.cosa}` : ""}${c.motivo ? ` · ${c.motivo}` : ""}`) : ["- nessun collega chiamato"]),
    `- ${Math.round(r.token / 1000)} mila token (modelli: ${r.modelli.join(", ") || "?"}). Traccia: ${log} (cartella temporanea: sparisce al riavvio).`,
    "", "Risposta del capo, così come l'ha scritta:", "", "```text", r.testo || "(nessun testo finale)", "```", "",
  ].join("\n");
}

/** Riassunto di una corsa del capo dal suo flusso stream-json. Pura. */
export function riassuntoCorsa(righe) {
  const chiamate = new Map();
  const turni = [];
  let testo = "";
  for (const l of righe) {
    let j;
    try { j = JSON.parse(l); } catch { continue; }
    if (j.type === "assistant" && !j.parent_tool_use_id) {
      for (const c of j.message?.content || []) {
        if (c.type === "tool_use" && (c.name === "Agent" || c.name === "Task")) chiamate.set(c.id, { collega: c.input?.subagent_type || "?", cosa: c.input?.description || "", esito: "in corso" });
      }
    }
    if (j.type === "user" && !j.parent_tool_use_id) {
      for (const c of j.message?.content || []) {
        if (c.type !== "tool_result" || !chiamate.has(c.tool_use_id)) continue;
        const r = typeof c.content === "string" ? c.content : JSON.stringify(c.content || "");
        const ch = chiamate.get(c.tool_use_id);
        if (c.is_error || /not found|denied|tetto|negat|blocked/i.test(r)) { ch.esito = "rifiutata"; ch.motivo = r.slice(0, 240); }
        else ch.esito = "partita";
      }
    }
    if (j.type === "result") {
      // `total_cost_usd` e `modelUsage` sono CUMULATIVI sulla sessione e contano anche i colleghi (misurato l'11/12:
      // 0,13 $ = 0,01 del capo sul modello piccolo + 0,12 del collega sul grande). Vale l'ultimo, non la somma.
      const tokenModelli = Object.entries(j.modelUsage || {}).map(([m, u]) => [m, (u.inputTokens || 0) + (u.outputTokens || 0) + (u.cacheReadInputTokens || 0) + (u.cacheCreationInputTokens || 0)]);
      turni.push({ costo: Number(j.total_cost_usd) || 0, token: tokenModelli.reduce((n, [, t]) => n + t, 0), modelli: tokenModelli.map(([m]) => m), giri: j.num_turns || 0, esito: j.subtype });
      if (typeof j.result === "string" && j.result.trim()) testo = j.result;
    }
  }
  const ultimo = turni[turni.length - 1] || { costo: 0, token: 0, modelli: [] };
  return { chiamate: [...chiamate.values()], turni, testo, costo: ultimo.costo, token: ultimo.token, modelli: ultimo.modelli, ok: turni.length > 0 && turni.every((t) => t.esito === "success") };
}

async function corriCapo({ senior, lavoro, modello, tetto, minuti, stampa }) {
  // Un capo lanciato da dentro un altro capo ripartirebbe con un tetto nuovo e una sessione nuova: il tetto
  // scavalcato da una porta laterale (collaudo dell'11/12). La porta qui; il freno chiude anche il Bash.
  if (process.env.MYCITY_CAPO) throw new ErroreUso(`sei già dentro il lavoro di @${process.env.MYCITY_CAPO} da capo reparto: un capo non ne lancia un altro (scavalcherebbe il tetto di ${process.env.MYCITY_TETTO_COLLEGHI || "?"} colleghi). Scrivi in «SERVE DA NICOLA» chi altro serve.`);
  const parco = leggiParco();
  if (!parco.has(senior)) throw new ErroreUso(`«${senior}» non è un senior (manca .claude/agents/${senior}.md)`);
  const squadra = squadraDi(senior, parco);
  if (!squadra.tutti) {
    const scritta = squadraScritta(parco.get(senior));
    if (!scritta || !scritta.length) throw new ErroreUso(`@${senior} non ha una squadra nel frontmatter: da capo non potrebbe chiamare nessuno. Prima: node cervello/colleghi.mjs squadre --applica`);
    squadra.squadra = scritta;
  }
  const prompt = testoDelCapo({ senior, lavoro, tetto, squadra });
  const cartella = join(tmpdir(), "mycity-capo");
  mkdirSync(cartella, { recursive: true });
  const fileImpostazioni = join(cartella, "impostazioni-freno.json");
  writeFileSync(fileImpostazioni, JSON.stringify(impostazioniFreno()));
  const { cmd, argv } = comandoDelCapo({ senior, prompt, modello, impostazioni: fileImpostazioni });
  if (stampa) {
    console.log(`MYCITY_CAPO=${senior} MYCITY_TETTO_COLLEGHI=${tetto} ${cmd} ${argv.map((a) => (/[\s"'$`\\]/.test(a) ? JSON.stringify(a) : a)).join(" ")} < /dev/null`);
    return 0;
  }
  const { timbroOra } = await import("./ora-piacenza.mjs");
  const timbro = timbroOra();
  const nomeFile = `${timbro.replace(/[ :]/g, "-")}-${senior}`;
  const log = join(cartella, `${nomeFile}.jsonl`);
  console.log(`▶ parte @${senior} da capo reparto · tetto ${tetto} colleghi · squadra: ${squadra.tutti ? "tutti" : squadra.squadra.join(", ")}`);
  const righe = await new Promise((ok, ko) => {
    const p = spawn(cmd, argv, { cwd: RADICE, env: { ...process.env, MYCITY_CAPO: senior, MYCITY_TETTO_COLLEGHI: String(tetto), MYCITY_CORSA: `${nomeFile}-${process.pid}` }, stdio: ["ignore", "pipe", "pipe"] });
    let buf = "";
    const tutte = [];
    const orologio = setTimeout(() => p.kill("SIGTERM"), minuti * 60_000);
    p.stdout.on("data", (d) => {
      buf += d;
      const pezzi = buf.split("\n");
      buf = pezzi.pop();
      tutte.push(...pezzi.filter(Boolean));
    });
    p.stderr.on("data", () => {});
    p.on("error", ko);
    p.on("close", () => {
      clearTimeout(orologio);
      if (buf.trim()) tutte.push(buf);
      ok(tutte);
    });
  });
  writeFileSync(log, righe.join("\n"));
  const r = riassuntoCorsa(righe);
  const consegna = join(RADICE, "consegne", "capo-reparto", `${nomeFile}.md`);
  mkdirSync(dirname(consegna), { recursive: true });
  writeFileSync(consegna, resocontoCapo({ timbro, senior, tetto, lavoro, r, log }));
  console.log(`${r.ok ? "✅" : "❌"} fine · colleghi chiamati: ${r.chiamate.map((c) => `@${c.collega} (${c.esito})`).join(", ") || "nessuno"} · ${r.costo.toFixed(2)} $ · ${Math.round(r.token / 1000)} mila token`);
  console.log(`   consegna: ${consegna}`);
  return r.ok ? 0 : 1;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// IL FRENO (PreToolUse): il tetto delle chiamate per lavoro
// ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Un comando Bash che lancerebbe un altro capo o un'altra sessione di Claude Code (il tetto scavalcato di lato). */
export const LANCIA_UN_CAPO = /colleghi\.mjs["']?\s+capo\b|(?:^|[\s;&|(`$])claude\s+(?:[^\n]*\s)?(?:--agent|-p|--print)\b/;

/**
 * La decisione del freno. Pura tranne `prendiPosto(tetto, chiave)`, che prende un posto libero in modo atomico
 * (le chiamate in parallelo arrivano insieme: due controlli che leggono «2» e scrivono «3» farebbero passare il quarto).
 * Nel dubbio nega: tetto illeggibile, corsa senza nome, errore nel contare. Un freno che si apre quando si
 * rompe non è un freno (collaudo dell'11/12: l'errore del disco usciva 1, e un hook che esce 1 lascia passare).
 * @param {{env:object, ingresso:object, prendiPosto:Function, tettoRegistro:number|null}} a
 * @returns {{nega:boolean, motivo?:string}}
 */
export function decisioneFreno({ env, ingresso, prendiPosto, tettoRegistro }) {
  const capo = env.MYCITY_CAPO;
  if (!capo) return { nega: false };
  const strumento = ingresso?.tool_name;
  if (strumento === "Bash") {
    const comando = String(ingresso?.tool_input?.command ?? "");
    if (LANCIA_UN_CAPO.test(comando)) return { nega: true, motivo: `Sei dentro il lavoro di @${capo} da capo reparto: da qui non parte un altro capo né un'altra sessione di Claude Code (scavalcherebbe il tetto). Scrivi in «SERVE DA NICOLA» chi altro serve.` };
    return { nega: false };
  }
  if (strumento && strumento !== "Agent" && strumento !== "Task") return { nega: false };
  const chiesto = Number(env.MYCITY_TETTO_COLLEGHI);
  if (!Number.isInteger(chiesto) || chiesto < 1 || chiesto > TETTO_MASSIMO) return { nega: true, motivo: "Il tetto dei colleghi non si legge (MYCITY_TETTO_COLLEGHI): per sicurezza non parte nessuna chiamata. Avvisa Nicola." };
  if (!Number.isInteger(tettoRegistro) || tettoRegistro < 1) return { nega: true, motivo: `Il tetto del registro dei fatti (${TETTO_ID}) non si legge: per sicurezza non parte nessuna chiamata. Avvisa Nicola.` };
  const tetto = Math.min(chiesto, tettoRegistro); // il tetto non risale: vale il più basso fra la corsa e il registro
  const collega = ingresso?.tool_input?.subagent_type;
  if (collega && collega === capo) return { nega: true, motivo: "Non chiami te stesso: il lavoro del tuo mestiere lo fai tu." };
  const chiave = env.MYCITY_CORSA || ingresso?.session_id;
  if (!chiave) return { nega: true, motivo: "Il freno non sa a quale lavoro contare questa chiamata (né MYCITY_CORSA né session_id): per sicurezza non parte. Avvisa Nicola." };
  let preso;
  try { preso = prendiPosto(tetto, String(chiave)); }
  catch (e) { return { nega: true, motivo: `Il freno non è riuscito a contare le chiamate (${e.code || e.message}): per sicurezza non parte. Avvisa Nicola.` }; }
  if (!preso) return { nega: true, motivo: `Hai già chiamato ${tetto} colleghi: è il tetto per un lavoro (registro dei fatti, ${TETTO_ID}). Chiudi con quello che hai e scrivi in «SERVE DA NICOLA» chi altro serviva e perché.` };
  return { nega: false };
}

function prendiPostoSuDisco(tetto, chiave) {
  const dir = join(tmpdir(), "mycity-colleghi", chiave.replace(/[^a-zA-Z0-9-]/g, "_"));
  mkdirSync(dir, { recursive: true });
  for (let i = 1; i <= tetto; i++) {
    try {
      writeFileSync(join(dir, String(i)), new Date().toISOString(), { flag: "wx" });
      return true;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
  }
  return false;
}

function tettoDelRegistroONull() {
  try { return leggiTetto(); } catch { return null; }
}

const RIFIUTO = (motivo) => JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: motivo } });

/**
 * La risposta del freno a Claude Code, dato il testo che arriva sullo stdin: il rifiuto in JSON, o "" (via libera).
 * Qualunque cosa si rompa qui dentro diventa un rifiuto, mai un via libera. `decidi` si cambia solo nelle prove.
 */
export function rispostaFreno(dati, { env, prendiPosto, tettoRegistro, decidi = decisioneFreno }) {
  try {
    let ingresso = {};
    try { ingresso = JSON.parse(dati || "{}"); } catch { ingresso = {}; }
    const d = decidi({ env, ingresso, prendiPosto, tettoRegistro });
    return d.nega ? RIFIUTO(d.motivo) : "";
  } catch (e) {
    return RIFIUTO(`Il freno si è rotto (${e.message}): per sicurezza la chiamata non parte. Avvisa Nicola.`);
  }
}

async function freno() {
  if (!process.env.MYCITY_CAPO) return 0;
  let dati = "";
  try { for await (const pezzo of process.stdin) dati += pezzo; } catch { dati = ""; }
  const r = rispostaFreno(dati, { env: process.env, prendiPosto: prendiPostoSuDisco, tettoRegistro: tettoDelRegistroONull() });
  if (r) console.log(r);
  return 0;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// RIGA DI COMANDO
// ─────────────────────────────────────────────────────────────────────────────────────────────────

function opzioni(argv) {
  const pos = [];
  const fl = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const v = argv[i + 1];
      if (v != null && !v.startsWith("--") && !["json", "applica", "stampa"].includes(k)) { fl[k] = v; i++; } else fl[k] = true;
    } else pos.push(a);
  }
  return { pos, fl };
}

async function main(argv) {
  const [comando, ...resto] = argv;
  const { pos, fl } = opzioni(resto);

  if (comando === "freno") return freno();

  if (comando === "squadre") {
    const parco = leggiParco();
    if (!parco.size) { console.error(`⚪ cartella dei mansionari vuota o assente (${CARTELLA_AGENTI})`); return 2; }
    const tutte = [...parco.keys()].map((n) => squadraDi(n, parco));
    if (fl.applica) {
      let scritti = 0;
      for (const s of tutte) {
        if (s.tutti) continue;
        const prima = parco.get(s.nome);
        const dopo = conSquadra(prima, s.squadra);
        if (dopo !== prima) { writeFileSync(parco.file.get(s.nome), dopo); scritti++; }
      }
      console.log(`✍️  squadra scritta in ${scritti} mansionari.`);
    }
    if (fl.json) { console.log(JSON.stringify(tutte, null, 2)); return 0; }
    const conSq = tutte.filter((s) => !s.tutti && s.squadra.length);
    const senza = tutte.filter((s) => !s.tutti && !s.squadra.length);
    const liberi = tutte.filter((s) => s.tutti);
    const fuori = tutte.reduce((n, s) => n + s.fuori.length, 0);
    console.log(`🤝 SQUADRE — ${tutte.length} senior`);
    console.log(`   ${conSq.length} con una squadra da chiamare quando partono in cima (media ${(conSq.reduce((n, s) => n + s.squadra.length, 0) / Math.max(1, conSq.length)).toFixed(1)} colleghi)`);
    console.log(`   ${liberi.length} con tutti gli strumenti, possono chiamare chiunque: ${liberi.map((s) => s.nome).join(", ")}`);
    console.log(`   ${senza.length} senza colleghi nominati nel mansionario${senza.length ? `: ${senza.map((s) => s.nome).join(", ")}` : ""}`);
    console.log(`   ${fuori} legami tolti perché il collega ha poteri più larghi (lo chiedono all'AD con 🤝 CHIEDO A)`);
    // Avviso, non rosso: un mansionario ritoccato da un'altra sessione (una riga «chiedi a @seo») non deve
    // fermare la suite di tutti. La squadra scritta resta sicura comunque: la controlla il guardiano.
    const storte = tutte.filter((s) => !s.tutti && (squadraScritta(parco.get(s.nome)) || []).join(",") !== s.squadra.join(","));
    console.log(`   ${storte.length} da riallineare (la squadra scritta non è quella che il mansionario nomina oggi)${storte.length ? `: ${storte.slice(0, 8).map((s) => s.nome).join(", ")}${storte.length > 8 ? " …" : ""} → node cervello/colleghi.mjs squadre --applica` : ""}`);
    return 0;
  }

  if (comando === "carta") {
    const parco = leggiParco();
    if (!parco.size) { console.error(`⚪ cartella dei mansionari vuota o assente (${CARTELLA_AGENTI})`); return 2; }
    if (fl.applica) {
      // Prima si prepara tutto, poi si scrive: un mansionario senza posto per la regola non lascia il parco a metà.
      const nuovi = [...parco].map(([n, t]) => [n, t, conCarta(n, t)]);
      let scritti = 0;
      for (const [n, t, dopo] of nuovi) {
        if (dopo !== t) { writeFileSync(parco.file.get(n), dopo); scritti++; }
      }
      console.log(`✍️  carta scritta in ${scritti} mansionari.`);
    }
    const mancano = [...leggiParco()].map(([n, t]) => ({ n, p: cartaPresente(t) })).filter((x) => !x.p.chiama || !x.p.chiedo);
    if (!mancano.length) { console.log(`✅ ${parco.size} mansionari su ${parco.size} sanno chiamare un collega e chiudono con la riga 🤝 CHIEDO A.`); return 0; }
    for (const x of mancano) {
      const cosa = [];
      if (!x.p.chiama) cosa.push("manca la regola «Chiami un collega davvero»");
      if (!x.p.chiedo) cosa.push("manca la riga 🤝 CHIEDO A nella chiusura");
      console.log(`  • ${x.n} — ${cosa.join(" · ")}`);
    }
    console.log(`\n❌ ${mancano.length} mansionari da sistemare → node cervello/colleghi.mjs carta --applica`);
    return 1;
  }

  if (comando === "estrai") {
    if (!fl.da || fl.da === true) throw new ErroreUso("serve --da <senior>: chi ha scritto la risposta");
    const parco = leggiParco();
    const sorgente = pos[0] && pos[0] !== "-" ? readFileSync(pos[0], "utf8") : await (async () => { let d = ""; for await (const p of process.stdin) d += p; return d; })();
    const r = estraiRichieste(sorgente, { da: fl.da, parco, tetto: leggiTetto() });
    if (fl.json) { console.log(JSON.stringify(r, null, 2)); return r.scartate.length ? 1 : 0; }
    if (!r.valide.length && !r.scartate.length) { console.log(`⚪ @${fl.da} non chiede niente a nessuno.`); return 0; }
    for (const v of r.valide) console.log(`✅ @${v.senior} — ${v.cosa}${v.consegna ? ` · consegna: ${v.consegna}` : ""}`);
    for (const s of r.scartate) console.log(`❌ ${s.motivo}\n     ${s.riga}`);
    console.log(`\n${r.valide.length} da svegliare (tetto ${r.tetto}). Con --json hai il testo pronto per ognuno.`);
    return r.scartate.length ? 1 : 0;
  }

  if (comando === "capo") {
    const [senior, lavoro] = pos;
    if (!senior || !lavoro) throw new ErroreUso('uso: capo <senior> "<lavoro>" [--stampa] [--modello m] [--tetto n] [--minuti n]');
    const tetto = tettoEffettivo(leggiTetto(), fl.tetto === true ? undefined : fl.tetto);
    const minuti = fl.minuti && fl.minuti !== true ? Number(fl.minuti) : 60;
    return corriCapo({ senior, lavoro, modello: fl.modello && fl.modello !== true ? fl.modello : null, tetto, minuti, stampa: !!fl.stampa });
  }

  throw new ErroreUso("comandi: squadre · carta · capo · estrai · freno (vedi la testa del file)");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).then(
    (c) => process.exit(c ?? 0),
    (e) => {
      console.error(`⛔ ${e.message}`);
      process.exit(e instanceof ErroreUso ? 2 : 1);
    },
  );
}
