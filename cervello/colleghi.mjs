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
 *      strumento risponde «no» e il capo chiude con quello che ha. Lavora un capo alla volta su questa macchina
 *      (`prendiIlPostoDelCapo`), e dentro un capo i controlli di sessione lasciano stare lo stato della sessione
 *      che l'ha lanciato (`dentro-un-capo.mjs`).
 *   B. L'AIUTANTE CHE CHIEDE (il senior gira come aiutante dell'AD). Chiude con una riga per collega:
 *        🤝 CHIEDO A: @collega · cosa serve · dove consegnarlo
 *      e l'AD, nello stesso lavoro, passa la risposta a `node cervello/colleghi.mjs estrai --da <senior> <file|->`:
 *      nomi veri, niente se stesso, niente doppioni, il tetto, e la rete (un collega nominato e non letto è uno
 *      scarto col motivo, mai un silenzio). Poi sveglia i colleghi e riprende il senior con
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
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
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
 *
 * SI LEGGE SOLO LA RIGA DEL MODELLO (Nicola, 11/12/2026: «vedi tu qual è la scelta migliore, basta che risolvi
 * tutti i problemi»). Il lettore che provava a capire elenchi, sotto-voci e titoletti è stato bocciato sette
 * volte di fila: ogni forma letta svegliava qualcuno per sbaglio («non serve nessuno, ho già sentito:» con
 * l'elenco sotto), ogni forma chiusa ne perdeva un altro. Adesso si legge quello che il modello dei 201 senior
 * chiede già: UNA RIGA PER COLLEGA, «🤝 CHIEDO A: @collega · cosa serve · dove consegnarlo» (o col trattino lungo
 * al posto del punto), col collega per primo. Niente di quello che sta sotto, sopra o in mezzo sveglia mai
 * nessuno. Una riga «CHIEDO A» con «nessuno» o «niente» e senza @collega in testa non sveglia nessuno.
 *
 * GLI AVVISI, uno per riga, mai uno per nome (settimo collaudo: un collega citato sopra faceva sparire la sua
 * richiesta vera più sotto). Il nome conta anche scritto storpiato dopo la @ («@<finanza>», «@ finanza»,
 * «@[finanza]»): non si legge mai, ma si vede. Diventa un avviso col motivo:
 *   · la riga «CHIEDO A» che non è nella forma (vuota, nome senza @, la @ staccata o fra parentesi, collega non
 *     per primo, due punti…); «nessuno» conta solo prima del primo separatore;
 *   · ogni altro senior sulla riga «CHIEDO A», oltre a quello chiesto: con la @, o senza @ nella forma del modello
 *     dopo «;» o «,». Il lavoro del primo finisce dove comincia la richiesta dell'altro, anche dopo «e» o «poi»;
 *   · sotto la riga «CHIEDO A», fino alla fine della chiusura, ogni riga che nomina un senior con la @, e ogni
 *     riga che comincia col nome di un senior senza @ seguito da «·», un trattino, i due punti o una freccia;
 *   · in tutto il testo, ogni riga non letta che comincia con @collega, o col nome di un senior senza @ seguito da
 *     «·», o che contiene «@collega ·», «@collega —» o «@collega:»;
 *   · la riga «CHIEDO A» dentro un blocco di codice (fra ``` o ~~~): è un esempio, non si legge.
 * Il prezzo, dichiarato: una nota sotto la richiesta che nomina un collega («Già consultati: - @finanza · ok»,
 * «Prenotazioni: 12» quando c'è un senior che si chiama così) dà un avviso in più, da leggere e ignorare.
 * Il buco opposto, dichiarato: fuori dalla chiusura, una citazione in prosa («serve anche @finanza per il margine»)
 * o un'etichetta col nome senza @ («finanza: margine») resta senza avviso; servono due errori insieme.
 * @returns {{valide: {senior:string, cosa:string, consegna:string, prompt:string}[], scartate: {riga:string, motivo:string}[], tetto:number}}
 */
export function estraiRichieste(testo, { da, parco, tetto }) {
  const valide = [];
  const scartate = [];
  // Gli a-capo di Windows («\r\n») non devono rendere illeggibile una riga giusta.
  const righe = String(testo || "").split("\n").map((r) => r.replace(/\r$/, ""));
  // Il nome dopo la @, anche storpiato: «@<finanza>» (il modello riempito senza togliere le parentesi), «@ finanza»,
  // «@[finanza]», «@`finanza`», «@_finanza_». Storpiato non si legge mai, ma si vede: è un avviso, non un silenzio
  // (ottavo collaudo: «@<finanza>» faceva crollare il lettore e con lui la richiesta giusta della riga sopra).
  const DOPO_AT = String.raw`(?:[ \t]+|[<\[(\x60_*«]+[ \t]*)?([a-z0-9][a-z0-9-]*[a-z0-9])(?![a-z0-9-])`;
  const NOME = new RegExp(String.raw`(?<![\w@.\/-])@${DOPO_AT}`, "gi");
  const IN_TESTA = new RegExp(String.raw`^@${DOPO_AT}`, "i");
  // La forma del modello in mezzo a una riga: «@collega ·» o «@collega —».
  const FORMA = new RegExp(String.raw`(?<![\w@.\/-])@${DOPO_AT}[>\])\x60_*»]*[.,;!?)\]]*\s*(?:·|[—–](?=\s))`, "gi");
  // Il grassetto e il corsivo intorno al nome («**@x**», «_@x_») non cambiano chi è.
  const senzaSegni = (r) => r.replace(/\*\*|__/g, "").replace(/(^|[\s(|])[_*](?=@)/g, "$1").replace(/(@[a-z0-9][a-z0-9-]*[a-z0-9])[_*](?![\w*])/gi, "$1");
  const margine = (r) => /^[ \t]*/.exec(r)[0].replace(/\t/g, "    ").length;
  const testa = (r) => senzaSegni(r).replace(/^\s*(?:>\s*)?(?:(?:[-*+•]|\d+[.)])\s+)?/, "").trim();
  const senzaSimbolo = (t) => t.replace(/^(?:✅|📈|🧠|⏳|🔎|🙋|🤝)️?\s*/u, "");
  const veri = (nomi) => [...new Set(nomi.map((n) => n.toLowerCase()))].filter((n) => parco.has(n) && n !== da);
  const nomiIn = (r) => veri([...senzaSegni(r).matchAll(NOME)].map((m) => m[1]));
  const formeIn = (r) => veri([...senzaSegni(r).matchAll(FORMA)].map((m) => m[1]));
  const apre = (r) => {
    const p = senzaSegni(r);
    if (/@<collega>/.test(p)) return false; // la riga-modello del formato, non una richiesta
    // La prosa («chiedo a Nicola di firmare») non apre: la apre la riga col segno 🤝, o «CHIEDO A:» / «CHIEDO A @».
    return (/CHIEDO\s+A\b/i.test(p) && (/🤝/.test(p) || /CHIEDO\s+A\s*[:@]/i.test(p))) || /^🤝/u.test(testa(r));
  };
  const RIGA_CHIEDO = /^\s*(?:(?:[-*+•]|\d+[.)])\s*)?(?:🤝️?\s*)?CHIEDO\s+A\s*(?::|：|\s[—–])\s*(.*)$/iu;
  const RICHIESTA = /^@([a-z0-9][a-z0-9-]*[a-z0-9])[.,;!?)\]]*\s*(·|[—–](?=\s))\s*(.*)$/i;
  // «nessuno», «per ora nessuno», «non serve nessuno, ho già sentito:», «niente», «—»: senza @collega in testa.
  // «nessuno» conta prima del primo separatore: «inventato — nessuno sconto oltre il 10%» è una richiesta storta, non un
  // «nessuno» (trovato dal fuzz che sa cosa ha scritto, ottavo giro).
  // Il trattino in testa non conta («— nessuno»), e valgono anche «no», «none», «n/a», «non serve» (nono collaudo),
  // «nulla», «nope», «n.a.» (decimo).
  const primoPezzo = (c) => c.replace(/^[(\[\s—–-]+/, "").split(/[·—–:,;()\[\]]|\s-\s/)[0];
  const corpoNessuno = (c) => !c.startsWith("@") && (/(?:^|[^\p{L}])(?:nessun[oa]?|niente|nulla|non\s+serve)(?!\p{L})/iu.test(primoPezzo(c))
    || /^(?:no|nope|none|n\/a|n\.\s?a)[.!]?$/i.test(primoPezzo(c).trim()) || /^[—–-]+$/.test(c));
  // Il nome di un senior senza @ in testa a una riga, seguito da un separatore: una richiesta scritta male.
  const SENZA_AT = /^([a-z0-9][a-z0-9-]*[a-z0-9])[.,;!?)\]]*\s*(?:·|[—–-]|:|→|->|>|$)/i;
  const senzaChiocciola = (t) => { const n = SENZA_AT.exec(t)?.[1]?.toLowerCase(); return n && parco.has(n) && n !== da ? n : null; };
  const lette = new Set(); // le righe da cui è nata una richiesta valida
  const avvisate = new Set(); // le righe che hanno già il loro avviso
  const avvisa = (k, motivo) => { if (avvisate.has(k)) return; avvisate.add(k); scartate.push({ riga: righe[k].trim(), motivo }); };
  const elenco = (nomi) => nomi.map((n) => `@${n}`).join(", ");
  const COME = "«🤝 CHIEDO A: @collega · cosa serve · dove consegnarlo», una riga per collega";

  // Dove comincia, sulla stessa riga, la richiesta di un altro collega. Lì finisce il lavoro del primo.
  // · una @senior dopo un segno forte («; @x», «· @x», « — @x»). Dopo una parola che unisce («e», «o», «poi») o
  //   una virgola taglia solo se è nella forma del modello («… e @finanza · margine»), e non se dopo c'è solo la
  //   consegna della riga («… a @legale-privacy e @dpo · consegne/v.md»): due colleghi in prosa («da far vedere a
  //   @legale-privacy e @claim-pubblicitari entro venerdì») restano nel lavoro, che arriva intero, con l'avviso
  //   (decimo collaudo: la «e» tagliava, e l'incarico arrivava a metà con la consegna vuota). Dentro il testo
  //   («fallo vedere a @legale-privacy · consegne/v.md») resta nel lavoro anche lui;
  // · una @ che non è un senior, solo se è insieme dopo un separatore e nella forma del modello («; @lgale · rivedi»):
  //   è un collega scritto male, e si avvisa. Altrove è testo: «passalo a @ad · consegne/x.md», «il profilo
  //   @mycity054 · …» restano nel lavoro intero (nono collaudo: il taglio guardava ogni @, l'avviso solo i senior, e
  //   l'incarico arrivava a metà in silenzio);
  // · il nome di un senior senza @ nella forma del modello dopo un punto e virgola («; finanza · margine»). Dopo una
  //   virgola non taglia («orari, prezzi, prenotazioni · …» è un elenco): resta un avviso.
  const SENZA_AT_FORMA = /^([a-z0-9][a-z0-9-]*[a-z0-9])[.,;!?)\]]*\s*(?:·|[—–](?=\s))/i;
  const SEP_PRIMA = /(?:[;,·]|\s[—–]|(?:^|\s)(?:e|ed|poi|and|oppure|o|più|\+|&))\s*$/i;
  const SEGNO_FORTE = /(?:[;·]|\s[—–])\s*$/;
  // Dopo «@x ·» c'è solo un campo, ed è un percorso («consegne/v.md», «creativi/c.png»), fino alla fine o a un «;» che
  // apre un'altra richiesta: è la consegna della riga, non il lavoro di un secondo collega.
  const SOLO_CONSEGNA = /^\s*[^\s·;]*(?:\/[^\s·;]*|\.[a-z0-9]{1,5})[)\]]*\s*(?:;|$)/i;
  const FORMA_QUI = new RegExp(FORMA.source, "iy");
  const formaQui = (t, i) => { FORMA_QUI.lastIndex = i; return FORMA_QUI.test(t); };
  const unAltro = (tutto) => {
    let fine = tutto.length;
    const ignoti = [];
    for (const m of tutto.matchAll(NOME)) {
      if (m.index === 0) continue;
      const n = m[1].toLowerCase();
      const prima = tutto.slice(0, m.index);
      const forte = SEGNO_FORTE.test(prima);
      const forma = formaQui(tutto, m.index);
      const soloConsegna = forma && SOLO_CONSEGNA.test(tutto.slice(FORMA_QUI.lastIndex));
      const taglia = forte ? parco.has(n) || forma : SEP_PRIMA.test(prima) && forma && !soloConsegna;
      if (taglia) { fine = m.index; if (!parco.has(n)) ignoti.push(n); break; }
    }
    const tagliati = [];
    const citati = [];
    for (const m of tutto.matchAll(/[;,]\s*/g)) {
      const n = SENZA_AT_FORMA.exec(senzaSegni(tutto.slice(m.index + m[0].length)))?.[1]?.toLowerCase();
      if (!n || !parco.has(n) || n === da) continue;
      if (m[0].startsWith(";")) { tagliati.push(n); fine = Math.min(fine, m.index); } else citati.push(n);
    }
    const pezzo = tutto.slice(0, fine).replace(/(?:\s+(?:e|ed|poi|and|oppure|o|più|\+|&))+\s*$/i, "").replace(/[\s;,·—–]+$/, "");
    return { pezzo, tagliati, citati: citati.filter((n) => !tagliati.includes(n)), ignoti };
  };

  // La riga «CHIEDO A» con @collega per primo: si legge il primo collega, il resto della riga è il suo lavoro.
  const leggiRiga = (k, corpo) => {
    const tra = /^[(\[]/.test(corpo); // «(@x · cosa · dove)»: la parentesi chiusa in fondo non è della consegna
    const letto = unAltro(corpo.replace(/^[(\[]+/, ""));
    const { tagliati, citati, ignoti } = letto;
    const pezzo = tra ? letto.pezzo.replace(/[)\]]+$/, "") : letto.pezzo;
    const m = RICHIESTA.exec(pezzo);
    if (!m) {
      const chi = IN_TESTA.exec(pezzo)?.[1]?.toLowerCase();
      if (!chi) return avvisa(k, `dopo la @ manca il nome del collega: ${COME}`);
      if (!/^@[a-z0-9]/i.test(pezzo)) return avvisa(k, `la @ va attaccata al nome, senza spazi né parentesi: @${chi}. Non la leggo; se ti serve, scrivi ${COME}`);
      return avvisa(k, `la riga di @${chi} non è nella forma ${COME}: non la leggo; se ti serve, riscrivila così`);
    }
    const senior = m[1].toLowerCase();
    const parti = (m[3].includes("·") ? m[3].split("·") : /[—–]/.test(m[2]) ? m[3].split(/\s[—–]\s/) : [m[3]]).map((x) => x.trim());
    const cosa = parti[0] || "";
    const consegna = parti.slice(1).join(" · ");
    if (!parco.has(senior)) return avvisa(k, `«${senior}» non è un senior (manca .claude/agents/${senior}.md)`);
    if (senior === da) return avvisa(k, "chiede a se stesso");
    if (!cosa) return avvisa(k, `a @${senior} manca cosa serve: ${COME}`);
    if (valide.some((v) => v.senior === senior)) return avvisa(k, `«${senior}» è già chiesto in una riga sopra: una richiesta per collega; se serve anche questo, mettilo nella stessa riga`);
    if (valide.length >= tetto) return avvisa(k, `oltre il tetto di ${tetto} colleghi per lavoro: chiedi a Nicola`);
    const prompt = [
      `Il collega @${da} sta facendo un lavoro e ti chiede un pezzo del tuo mestiere.`,
      `COSA SERVE: ${cosa}`,
      `DOVE CONSEGNARLO: ${consegna || "rispondi qui, l'AD lo riporta al collega"}`,
      "Fallo come dice il tuo mansionario e chiudi col suo formato.",
    ].join("\n");
    valide.push({ senior, cosa, consegna, prompt });
    lette.add(k);
    // Gli altri nomi sulla stessa riga: un secondo collega chiesto lì, uno scritto male, o una citazione.
    const chiesti = [...new Set([...formeIn(righe[k]), ...tagliati])].filter((n) => n !== senior);
    const virgola = citati.filter((n) => n !== senior && !chiesti.includes(n));
    const altri = [...new Set(nomiIn(righe[k]))].filter((n) => n !== senior && !chiesti.includes(n) && !virgola.includes(n));
    const motivi = [];
    if (chiesti.length) motivi.push(`una riga per collega: ${elenco(chiesti)} sta sulla riga di @${senior} e non lo sveglio; se ti serve, dagli una riga sua ${COME}`);
    if (virgola.length) motivi.push(`${elenco(virgola)} sta sulla riga di @${senior} dopo una virgola: non lo sveglio e lo lascio nel lavoro di @${senior}; se è un secondo collega, dagli una riga sua ${COME}`);
    if (ignoti.length) motivi.push(`${elenco(ignoti)} sta sulla riga di @${senior} come una richiesta, ma non è un senior: non lo sveglio; se è un collega, scrivi il suo nome giusto su una riga sua`);
    if (altri.length && !motivi.length) motivi.push(`${elenco(altri)} è nominato sulla riga di @${senior} ma non è chiesto: se ti serve, dagli una riga sua ${COME}; se è solo citato, questo avviso si ignora`);
    if (!motivi.length) return;
    scartate.push({ riga: righe[k].trim(), motivo: motivi.join(" · ") });
    avvisate.add(k);
  };

  // La fine della chiusura sotto una riga «CHIEDO A», per gli avvisi: un'altra richiesta, o, non più rientrata della
  // riga «CHIEDO A», una riga della chiusura, un titolo, una riga di separazione, un titolo in grassetto, o un
  // paragrafo di prosa al margine dopo una riga vuota. Serve SOLO agli avvisi: sotto la riga non si legge niente.
  const chiudeLaZona = (r, margineChiedo) => {
    if (apre(r)) return true;
    if (margine(r) > margineChiedo) return false;
    const t = testa(r);
    const grezza = r.trim();
    return /^(?:✅|📈|🧠|⏳|🔎|🙋)(?![️\s]*@)/u.test(t) || /^#{1,6}\s/.test(grezza) || /^(?:-{3,}|\*{3,}|_{3,})$/.test(grezza)
      || /^\*\*[^*]+\*\*:?$/.test(grezza) || /^(?:COSA HO FATTO|FATTO|KPI|IMPARATO|COSA HO ACCODATO|ACCODATO|TROVATO|COSA SERVE DA NICOLA|SERVE DA NICOLA)\b/.test(t);
  };

  // Le righe dentro un blocco di codice (fra ``` o ~~~) sono esempi: una guida che mostra la riga «CHIEDO A» non
  // chiede niente (ottavo collaudo: l'esempio svegliava il collega). Non si leggono; la riga «CHIEDO A» lì dentro è
  // un avviso, nel caso sia una richiesta vera finita nel blocco per sbaglio.
  const inCodice = [];
  // Come il markdown (CommonMark): il recinto si chiude solo con lo stesso segno, lungo almeno quanto l'apertura e
  // senza altro sulla riga; «```node x.mjs```» su una riga sola non apre niente (nono collaudo, m1 e m2).
  { let aperto = null; for (const r of righe) {
    const f = /^\s*(`{3,}|~{3,})(.*)$/.exec(r);
    const recinto = f && !(f[1][0] === "`" && f[2].includes("`")) ? f : null;
    if (aperto) { inCodice.push(true); if (recinto && recinto[1][0] === aperto[0] && recinto[1].length >= aperto.length && !recinto[2].trim()) aperto = null; }
    else { inCodice.push(!!recinto); if (recinto) aperto = recinto[1]; }
  } }

  for (let k = 0; k < righe.length; k++) {
    if (!apre(righe[k])) continue;
    const prima = righe[k];
    const pulita = senzaSegni(prima);
    const m = RIGA_CHIEDO.exec(pulita);
    const corpo = m ? m[1].trim() : null;
    if (inCodice[k]) avvisa(k, "è dentro un blocco di codice: è un esempio e non la leggo; se è una richiesta vera, scrivila fuori dal blocco");
    else if (/^\s*>/.test(pulita)) avvisa(k, "è una citazione (riga che inizia con >): se è una richiesta vera, riscrivila senza >");
    else if (!m) {
      // Una riga col 🤝 che non è «CHIEDO A:» conta solo se nomina un collega vero (sennò è prosa della chiusura).
      if (/CHIEDO\s+A\b/i.test(pulita) || nomiIn(prima).length) avvisa(k, `nomina «CHIEDO A» o un collega in una forma che non so leggere: scrivila ${COME}`);
    } else if (corpo === "") avvisa(k, `«CHIEDO A:» vuoto: i colleghi si scrivono sulla riga stessa, ${COME}, oppure «nessuno»`);
    else if (/^[(\[]*@/.test(corpo)) leggiRiga(k, corpo);
    // Il nome senza @ si guarda PRIMA di «nessuno»: «finanza · controlla che non ci sia nessuno sconto» è una
    // richiesta scritta male, non un «nessuno» (trovato dal fuzz che sa cosa ha scritto, 11/12).
    else if (senzaChiocciola(corpo)) avvisa(k, `«${senzaChiocciola(corpo)}» senza @ non lo leggo: se ti serve, scrivi ${COME}`);
    else if (corpoNessuno(corpo)) {
      const citati = nomiIn(prima);
      if (citati.length) avvisa(k, `la riga dice «nessuno» e nomina ${elenco(citati)}: non lo sveglio; se ti serve, dagli una riga sua ${COME}`);
    } else avvisa(k, nomiIn(prima).length ? `il collega va scritto per primo dopo «CHIEDO A:»: ${COME}` : `manca il collega nella forma @nome: ${COME}, oppure «nessuno»`);
    // Sotto la riga, fino alla fine della chiusura: ogni senior vero nominato e ogni nome di senior senza @ in testa.
    const margineChiedo = margine(prima);
    let colleghiSotto = Boolean(corpo); // una riga già piena ha i suoi colleghi: un paragrafo dopo il vuoto chiude
    let vuoto = false;
    for (let j = k + 1; j < righe.length; j++) {
      const r = righe[j];
      if (!r.trim()) { vuoto = true; continue; }
      if (chiudeLaZona(r, margineChiedo)) break;
      const t = senzaSimbolo(testa(r));
      const nominati = nomiIn(r);
      const senzaAt = senzaChiocciola(t);
      if (vuoto && colleghiSotto && !nominati.length && !senzaAt && margine(r) <= margineChiedo && !/^\s*(?:[-*+•]|\d+[.)])\s/.test(senzaSegni(r))) break;
      vuoto = false;
      if (nominati.length) {
        colleghiSotto = true;
        avvisa(j, `${elenco(nominati)} sta sotto la riga «CHIEDO A» e non lo sveglio: sotto non si legge niente. Se ti serve, dagli una riga sua ${COME}; se è una nota, questo avviso si ignora`);
      } else if (senzaAt) {
        colleghiSotto = true;
        avvisa(j, `«${senzaAt}» senza @ sotto la riga «CHIEDO A» non lo sveglio: se ti serve, scrivi ${COME}; se è un'etichetta, questo avviso si ignora`);
      }
    }
  }
  // In tutto il testo: ogni riga non letta che comincia con @collega, o col nome di un senior senza @ nella forma del
  // modello («finanza · margine»), o che contiene «@collega ·», «@collega —» o «@collega:» (ottavo collaudo: dopo i
  // «Dettagli tecnici» «serve anche @finanza: controlla il margine» era un silenzio). Una citazione in prosa («ne ho
  // parlato con @finanza») resta senza avviso: è il prezzo opposto, dichiarato.
  const AL_COLLEGA = new RegExp(String.raw`(?<![\w@.\/-])@${DOPO_AT}[>\])\x60_*»]*\s*:(?!\/)`, "gi");
  for (let k = 0; k < righe.length; k++) {
    if (lette.has(k) || avvisate.has(k)) continue;
    const t = senzaSimbolo(testa(righe[k]));
    const inTesta = veri([IN_TESTA.exec(t)?.[1] ?? ""].filter(Boolean));
    const alCollega = veri([...senzaSegni(righe[k]).matchAll(AL_COLLEGA)].map((x) => x[1]));
    const nominati = [...new Set([...inTesta, ...formeIn(righe[k]), ...alCollega])];
    // il nome senza @ col punto del modello («- finanza · margine»): col trattino lungo è quasi sempre un'etichetta
    const nudo = veri([/^([a-z0-9][a-z0-9-]*[a-z0-9])[.,;!?)\]]*\s*·/i.exec(t)?.[1] ?? ""].filter(Boolean))[0];
    if (!nominati.length && nudo) avvisa(k, `«${nudo}» senza @ è scritto come una richiesta ma fuori dalla riga «CHIEDO A», e non lo sveglio: se ti serve, scrivi ${COME}; se è un'etichetta, questo avviso si ignora`);
    if (nominati.length) avvisa(k, `${elenco(nominati)} è scritto come una richiesta ma fuori dalla riga «CHIEDO A», e non lo sveglio: se ti serve, scrivi ${COME}; se è una nota, questo avviso si ignora`);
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

/**
 * UN CAPO ALLA VOLTA su questa macchina (Nicola, 11/12/2026 19:55: «vedi tu qual è la scelta migliore»). Due capi
 * insieme raddoppiano la spesa senza un tetto comune (ognuno conta solo i suoi colleghi) e scrivono negli stessi file
 * della stessa cartella. Il posto è un file creato in modo atomico: chi arriva secondo trova il nome del primo.
 * Se il capo di prima è morto senza liberare il posto (processo che non c'è più, o file illeggibile da più di un
 * minuto), il posto vecchio si mette da parte con un altro nome e si riprende, uno sgombero alla volta (la chiave
 * `.sgombero`). Buco dichiarato: una chiave ferma più di 10 secondi si considera di uno morto a metà; un capo
 * bloccato proprio lì per più di 10 secondi potrebbe far partire un secondo capo. `vivo` si cambia solo nelle prove.
 * @returns {{preso: boolean, chi?: {pid:number, senior:string, da:string}|null}}
 */
export function prendiIlPostoDelCapo(file, senior, { vivo = processoVivo, ora = Date.now } = {}) {
  // Un posto lasciato da un capo morto lo sgombera UNO alla volta: chi prende la chiave dello sgombero riguarda il
  // posto e lo mette da parte solo se è ancora quello che aveva visto morto. Senza la chiave, due capi che vedono lo
  // stesso posto lasciato si spostavano a vicenda il posto vivo e partivano tutti e due (collaudo dell'11/12).
  const sgombero = `${file}.sgombero`;
  const daParte = (f) => { try { renameSync(f, `${f}.lasciato-${Math.round(ora())}-${process.pid}-${++progressivoPosto}`); } catch { /* già messo da parte */ } };
  let sgomberando = false;
  for (let tentativo = 0; tentativo < 50; tentativo++) {
    try {
      writeFileSync(file, JSON.stringify({ pid: process.pid, senior, da: new Date(ora()).toISOString() }), { flag: "wx" });
      return { preso: true };
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
    let grezzo = null;
    let chi = null;
    try { grezzo = readFileSync(file, "utf8"); chi = JSON.parse(grezzo); } catch { chi = null; }
    let eta = 0;
    try { eta = ora() - statSync(file).mtimeMs; } catch { continue; } // sparito intanto: si riprova
    // Vivo se è vivo il lanciatore O la sessione del capo che ha lanciato: un lanciatore ucciso lascia il capo orfano al lavoro.
    const morto = chi ? ![chi.pid, chi.figlio].some((x) => Number.isInteger(x) && vivo(x)) : eta > 60_000;
    if (!morto) return { preso: false, chi };
    const mio = `${process.pid}-${++progressivoPosto}`;
    try {
      writeFileSync(sgombero, mio, { flag: "wx" });
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      sgomberando = true;
      // Sta sgomberando un altro. Una chiave ferma da più di 10 secondi è di uno morto a metà: si mette da parte.
      try { if (Date.now() - statSync(sgombero).mtimeMs > 10_000) daParte(sgombero); } catch { /* già libera */ }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
      continue;
    }
    try {
      let adesso = null;
      try { adesso = readFileSync(file, "utf8"); } catch { adesso = null; }
      if (adesso !== null && adesso === grezzo) daParte(file);
    } finally {
      try { if (readFileSync(sgombero, "utf8") === mio) rmSync(sgombero, { force: true }); } catch { /* già libera */ }
    }
  }
  return { preso: false, chi: null, sgomberando };
}

let progressivoPosto = 0;

export function processoVivo(pid) {
  try { process.kill(pid, 0); } catch (e) { return e.code === "EPERM"; }
  // Un processo finito che nessuno ha raccolto (zombie) risponde ancora a kill 0. Succede ai capi rimasti orfani dove
  // il primo processo della macchina non raccoglie i figli (in questo contenitore, misurato l'11/12): conta come finito,
  // sennò terrebbe il posto per sempre. Dove /proc non c'è (Mac), resta la risposta di kill.
  let stato = "";
  try { stato = readFileSync(`/proc/${pid}/status`, "utf8"); } catch { stato = ""; } // senza /proc lo stato non si legge: vale kill
  return !/^State:\s*Z/m.test(stato);
}

/** Scrive sul posto (solo se è il nostro) il processo del capo lanciato, così un capo orfano tiene il posto. */
export function segnaIlCapoSulPosto(file, figlio) {
  try {
    const chi = JSON.parse(readFileSync(file, "utf8"));
    if (chi.pid !== process.pid || !Number.isInteger(figlio)) return;
    const via = `${file}.nuovo-${process.pid}`;
    writeFileSync(via, JSON.stringify({ ...chi, figlio }));
    renameSync(via, file);
  } catch { /* posto già perso: niente da segnare */ }
}

/** Libera il posto, ma solo se è ancora il nostro. È un segnaposto della macchina in una cartella temporanea, non un dato. */
export function liberaIlPostoDelCapo(file) {
  try { if (JSON.parse(readFileSync(file, "utf8")).pid === process.pid) rmSync(file, { force: true }); } catch { /* già libero */ }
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
  // Un file per copia del repo: col nome unico, una seconda copia lo riscriveva e il freno puntava al suo script (collaudo dell'11/12).
  const fileImpostazioni = join(cartella, `impostazioni-freno-${createHash("sha1").update(RADICE).digest("hex").slice(0, 10)}.json`);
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
  const posto = join(cartella, "capo-al-lavoro.json");
  const p = prendiIlPostoDelCapo(posto, senior);
  if (!p.preso && p.sgomberando) throw new ErroreUso("un altro capo sta riprendendo il posto lasciato da un capo finito male (la chiave .sgombero, che scade da sola in 10 secondi): riprova fra qualche secondo.");
  if (!p.preso) throw new ErroreUso(`c'è già un capo al lavoro su questa macchina${p.chi ? `: @${p.chi.senior}, partito ${p.chi.da}` : ""}. Lavora un capo alla volta: riprova quando ha finito.`);
  try {
    return await corriCapoAlPosto({ senior, lavoro, tetto, minuti, cmd, argv, timbro, nomeFile, log, squadra, posto });
  } finally {
    liberaIlPostoDelCapo(posto);
  }
}

async function corriCapoAlPosto({ senior, lavoro, tetto, minuti, cmd, argv, timbro, nomeFile, log, squadra, posto }) {
  console.log(`▶ parte @${senior} da capo reparto · tetto ${tetto} colleghi · squadra: ${squadra.tutti ? "tutti" : squadra.squadra.join(", ")}`);
  const righe = await new Promise((ok, ko) => {
    let buf = "";
    const tutte = [];
    // Se il lanciatore viene fermato (Ctrl-C, il Bash che scade, la finestra chiusa), ferma anche il capo invece di
    // lasciarlo orfano. I gestori si montano PRIMA di far partire il capo: senza un gestore il segnale uccide il
    // lanciatore all'istante, e un capo appena nato resterebbe acceso da solo (nono collaudo: dopo il posto; decimo:
    // fra spawn() e i gestori). Con il gestore montato, il segnale aspetta che spawn() e il posto siano fatti.
    let p = null;
    const fermaAnche = (segnale) => { try { p?.kill("SIGTERM"); } catch { /* già finito */ } liberaIlPostoDelCapo(posto); process.exit(segnale === "SIGINT" ? 130 : 143); };
    const smonta = () => { for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.off(s, fermaAnche); };
    for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(s, fermaAnche);
    try {
      p = spawn(cmd, argv, { cwd: RADICE, env: { ...process.env, MYCITY_CAPO: senior, MYCITY_TETTO_COLLEGHI: String(tetto), MYCITY_CORSA: `${nomeFile}-${process.pid}` }, stdio: ["ignore", "pipe", "pipe"] });
    } catch (e) { smonta(); throw e; }
    segnaIlCapoSulPosto(posto, p.pid);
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
      smonta();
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

/**
 * Il comando con il testo citato tolto: restano solo le parti che la shell ESEGUE. Pura.
 * Una frase fra virgolette è testo («grep "colleghi.mjs capo"», il messaggio di un commit) e sparisce; una parola
 * sola fra virgolette resta parola (`node "x/colleghi.mjs" capo`). Restano codice: il contenuto di «bash -c '…'» e
 * di eval, i `$(…)` e gli apici inversi dentro le doppie virgolette, il corpo di un heredoc dato a una shell
 * («bash <<EOF», «cat <<EOF | sh»). Il corpo di ogni altro heredoc è testo: un file che si scrive, non comandi.
 */
export function partiEseguite(comando) {
  // I programmi che eseguono come comando il testo fra virgolette che gli si passa (settimo collaudo).
  // Il testo fra virgolette è codice solo nel posto del comando di quel programma: dopo le sue opzioni (watch -n 60,
  // screen -dmS nome, tmux new -d), dopo -c (su, flock) o dopo il file di flock. Le parole non scavalcano ; & | (
  // (ottavo collaudo: «screen -ls; grep "claude -p"» e «watch -n 5 pgrep -af "claude -p"» erano fermati a torto).
  const P = String.raw`[^\s;&|()]`;
  const S = String.raw`[ \t]`; // lo spazio fra le parole di un comando: non scavalca l'a-capo (la riga continuata con «\» è già diventata uno spazio, qui sotto)
  const A_UN_PROGRAMMA = new RegExp(String.raw`(?:^|[;&|(\n])\s*(?:(?:sudo|doas|nohup|setsid(?:\s+-\S+)*|exec)\s+)?(?:` +
    String.raw`watch(?:\s+(?:-n\s*${P}+|--interval[= ]${P}+|-${P}+))*` +
    String.raw`|su(?:\s+${P}+)*?\s+(?:-[a-z]*c|--command=?)` +
    String.raw`|tmux\s+(?:new(?:-session|-window)?|neww|split-window|splitw|respawn-pane|respawnp|send-keys|send)(?:\s+(?:-[a-zA-Z]*[stncFeEtTx]\s+[^\s;&|()\-]${P}*|-${P}+))*` +
    String.raw`|screen(?:\s+(?:-[a-zA-Z]*[SLcpTerx]\s+[^\s;&|()\-]${P}*|-${P}+))*(?:\s+stuff)?` +
    String.raw`|flock(?:${S}+(?:-[wE]${S}*${P}+|--(?:timeout|wait|conflict-exit-code)[= ]${P}+|-${P}+))*?(?:${S}+[^\s;&|()\-]${P}*)?${S}+(?:-c|--command=?)` +
    String.raw`|flock(?:${S}+(?:-[wE]${S}*${P}+|--(?:timeout|wait|conflict-exit-code)[= ]${P}+|-${P}+))*${S}+[^\s;&|()\-]${P}*` +
    String.raw`)\s*\$?$`); // «$'…'»: il testo con «\n» dentro, il modo comune di mandare l'invio a screen
  const UNA_SHELL = /(?:^|[\s;&|(])(?:(?:ba|z|da|k)?sh|eval)(?:\s+-[a-z]+)*\s*$/;
  const senzaHeredoc = String(comando ?? "").replace(/<<-?\s*(['"]?)([A-Za-z_][\w.-]*)\1([^\n]*)\n([\s\S]*?)(?:\n[ \t]*\2[ \t]*(?=\n|$)|$)/g, (tutto, _q, _fine, resto, corpo, pos, intero) => {
    const prima = intero.slice(intero.lastIndexOf("\n", pos) + 1, pos);
    const aUnaShell = UNA_SHELL.test(prima) || /\|\s*(?:(?:ba|z|da|k)?sh|eval)\b/.test(resto);
    if (aUnaShell) return `<< ${resto}\n${corpo}`;
    // Senza virgolette sul segno di fine, la shell esegue $( … ) e `…` dentro il testo: quelli contano.
    const eseguiti = _q ? [] : [...corpo.matchAll(/\$\(([^()]*)\)|`([^`]*)`/g)].map((m) => `;${m[1] ?? m[2]};`);
    return `<< ${resto}${eseguiti.length ? `\n${eseguiti.join("\n")}` : ""}`;
  });
  const s = senzaHeredoc;
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    // Un carattere protetto è una lettera, mai un separatore: «\;» non chiude il comando; «\claude» è claude.
    if (c === "\\") { out += s[i + 1] === "\n" ? " " : /[A-Za-z0-9_]/.test(s[i + 1] ?? "") ? s[i + 1] : " x"; i++; continue; }
    if (c !== "'" && c !== '"') { out += c; continue; }
    let j = i + 1;
    while (j < s.length && s[j] !== c) { if (c === '"' && s[j] === "\\") j++; j++; }
    const dentro = s.slice(i + 1, j);
    if (/(?:\b(?:(?:ba|z|da|k)?sh|script)(?:\s+-[a-z]+)*\s+-[a-z]*c|\beval)\s*\$?$/.test(out) || A_UN_PROGRAMMA.test(out)) out += `;${partiEseguite(dentro)};`;
    // «"$(which claude)"» fra virgolette resta il nome del comando: la shell lo sostituisce col percorso.
    else if (/^(?:\$\([^()]*\)|`[^`]*`)$/.test(dentro)) out += dentro;
    else {
      out += /\s/.test(dentro) ? " " : dentro;
      if (c === '"') for (const m of dentro.matchAll(/\$\(([^()]*)\)|`([^`]*)`/g)) out += `;${partiEseguite(m[1] ?? m[2])};`;
    }
    out += " ";
    i = j;
  }
  return out;
}

/**
 * Un comando Bash che lancerebbe un altro capo o un'altra sessione di Claude Code (il tetto scavalcato di lato).
 * Guarda solo la POSIZIONE DI COMANDO delle parti eseguite: l'inizio, dopo ; & | ( $( ` o un a-capo, dopo le
 * assegnazioni FOO=x e i prefissi (env, exec, nohup, sudo, timeout N, xargs, npx…). Prima guardava la parola
 * ovunque e fermava «grep "colleghi.mjs capo"», «git log --author claude -p», un heredoc che scrive una nota
 * (collaudo dell'11/12, AR-1517). Conosce le parole della shell davanti a un comando (if, then, do, else, {, !, i
 * rami di case), i prefissi rari (env -u, /usr/bin/env, sudo -u, nice -10, timeout -k, watch -n, exec -a, ionice -c,
 * flock FILE, screen, tmux new, bunx/pnpx/pnpm dlx/npm exec) e i $( ) e i backtick di un heredoc senza virgolette,
 * che la shell esegue davvero. Il testo fra virgolette dato a watch, su -c, tmux, screen e flock è codice, non
 * testo, ma solo nel posto del comando di quel programma (dopo le sue opzioni, dopo -c, dopo il file di flock), e le
 * parole non scavalcano ; & | ( (ottavo collaudo); «"$(which claude)"» fra virgolette resta il nome del comando;
 * «\claude» è claude (settimo collaudo, 11/12). Conosce anche flock -w, doas, taskset, runuser e find -exec.
 * Buchi dichiarati: un lancio costruito a pezzi in
 * una variabile («$CMD»), e i programmi della macchina che aprono Claude da sé (`cervello/motore-ai.sh`,
 * `cervello/prova-trigger.mjs`): il freno vede il comando, non cosa fa il programma che lancia.
 */
const POSIZIONE = String.raw`(?:^|[;&|(\n\x60]|\$\(|\s-(?:exec|execdir|ok|okdir)\s)\s*(?:(?:[A-Za-z_]\w*=\S*|if|elif|while|until|do|then|else|!|\{|case\s[^;&|\n]*\)|[^\s;&|()]+\)|(?:\S*\/)?env(?:\s+(?:-[uSC]\s*\S+|-\S+|[A-Za-z_]\w*=\S*))*|exec(?:\s+(?:-a\s*\S+|-\S+))*|nohup|setsid(?:\s+-\S+)*|(?:sudo|doas)(?:\s+(?:-[ugpCDhrt]\s*\S+|-\S+))*|watch(?:\s+(?:-n\s*\S+|--interval[= ]\S+|-\S+))*|command|time|nice(?:\s+-n\s*\S+|\s+-\d+)?|ionice(?:\s+(?:-[cnpP]\s*\S+|-\S+))*|flock(?:\s+(?:-[wE]\s*\S+|--(?:timeout|wait|conflict-exit-code)[= ]\S+|-\S+))*\s+\S+|taskset(?:\s+-\S+)*\s+\S+|runuser(?:\s+(?:-[ugl]\s*\S+|-\S+))*|screen(?:\s+(?:-[a-zA-Z]*[SLcpTe]\s*\S+|-\S+))*|tmux\s+(?:new(?:-session|-window)?|neww|split-window|splitw)(?:\s+(?:-[a-zA-Z]*[stncF]\s*\S+|-\S+))*|chrt(?:\s+-\S+)*(?:\s+\d+)?|stdbuf(?:\s+-\S+)*|xargs(?:\s+-\S+)*|parallel(?:\s+-\S+)*|timeout(?:\s+(?:-[ks]\s*\S+|-\S+))*\s+\S+|(?:npx|bunx|pnpx|(?:pnpm|yarn)\s+dlx|npm\s+(?:exec|x))(?:\s+-\S+)*)\s+)*`;
export const LANCIA_UN_CAPO = new RegExp(
  `${POSIZIONE}(?:(?:node|bun|deno)\\s+(?:run\\s+)?(?:--?\\S+\\s+)*)?(?:\\S*\\/)?colleghi\\.mjs\\s+capo\\b` +
  // Il nome del comando può essere anche «$(which claude)» o «`command -v claude`»: la shell lo sostituisce col percorso.
  `|${POSIZIONE}(?:(?:\\S*\\/)?claude(?:-code)?(?:@\\S*)?|\\$\\((?:which|command\\s+-v|type\\s+-[pP])\\s+claude(?:-code)?\\)|\\x60(?:which|command\\s+-v|type\\s+-[pP])\\s+claude(?:-code)?\\x60)` +
  `\\s+(?:[^\\n;&|]*\\s)?(?:--agent|--print|-[A-Za-z]*p[A-Za-z]*)\\b`,
);
/** Il comando lancerebbe un altro capo? Guarda le sole parti eseguite. Pura. */
export function lanciaUnCapo(comando) {
  return LANCIA_UN_CAPO.test(partiEseguite(comando));
}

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
    if (lanciaUnCapo(comando)) return { nega: true, motivo: `Sei dentro il lavoro di @${capo} da capo reparto: da qui non parte un altro capo né un'altra sessione di Claude Code (scavalcherebbe il tetto). Scrivi in «SERVE DA NICOLA» chi altro serve.` };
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
