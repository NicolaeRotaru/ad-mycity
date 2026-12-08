#!/usr/bin/env node
/**
 * L'ELENCO DELLA SQUADRA PER L'UFFICIO DEL PANNELLO (Nicola, 6/12/2026: «un sito dentro il quale si vedono
 * i dipendenti al lavoro dentro la simulazione di un ufficio»).
 *
 * Legge le due fonti vere della squadra e scrive un file solo, che la pagina /ufficio usa per disegnare le
 * stanze e le scrivanie:
 *   - `.claude/agents/*.md`            → chi esiste davvero (nome e descrizione del frontmatter);
 *   - `MyCity-Vault/07-Agenti/AGENTI.md` → in quale squadra sta (l'organigramma per team).
 *
 * Un senior che c'è in `.claude/agents` ma non nell'organigramma NON sparisce: finisce nella stanza
 * «Senza squadra», così il buco si vede invece di nascondersi. Un nome dell'organigramma che non ha un
 * file non diventa una scrivania: un dipendente inventato sarebbe una bugia disegnata.
 *
 * Gira da solo prima di ogni build del Pannello (`prebuild`), quindi l'ufficio segue la squadra vera.
 * Il file scritto è anche nel repo: se la build non trova le fonti, resta l'ultimo elenco buono.
 *
 * Uso:  node cervello/genera-squadra-ufficio.mjs            → scrive il file
 *       node cervello/genera-squadra-ufficio.mjs --check    → exit 1 se il file nel repo è vecchio
 */
import { readFileSync, readdirSync, existsSync, realpathSync } from "node:fs";
import { scriviTestoAtomico } from "./scrivi-json.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RADICE = join(dirname(fileURLToPath(import.meta.url)), "..");
const AGENTI_DIR = join(RADICE, ".claude", "agents");
const ORGANIGRAMMA = join(RADICE, "MyCity-Vault", "07-Agenti", "AGENTI.md");
const USCITA = join(RADICE, "pannello", "src", "lib", "ufficio", "squadra.json");

/** Toglie emoji, parentesi e due punti finali da un titolo di squadra: «💶 **Finanza:**» → «Finanza». */
export function pulisciTitolo(t) {
  return t
    .replace(/\(.*?\)/g, "")
    .replace(/[^\p{L}\p{N}&,'’\- ]/gu, "")
    .replace(/\s+/g, " ")
    .replace(/[:\s]+$/, "")
    .trim();
}

/** Prima frase utile della descrizione: si ferma ai rimandi «(→ …)» e resta sotto i 170 caratteri. */
export function descrizioneCorta(d) {
  let s = String(d || "").replace(/\s+/g, " ").trim();
  const rimando = s.indexOf(" (→");
  if (rimando > 0) s = s.slice(0, rimando);
  if (s.length > 170) s = s.slice(0, 167).replace(/\s+\S*$/, "") + "…";
  return s;
}

/**
 * COSA SA FARE (Nicola, 7/12/2026: «avere la lista delle cose che sa fare ogni dipendente dentro il
 * profilo»). Tre liste, prese dal mansionario vero e mai scritte a mano:
 *   - competenze: dalla descrizione, dopo il trattino lungo («Usa per bandi — stesura della domanda,
 *     business plan di progetto, …»);
 *   - richieste tipiche: le frasi che il mansionario dice di mandargli («Delega qui per «scrivi la
 *     domanda del bando / siamo ammissibili»»). Nell'ufficio diventano i compiti pronti da affidare;
 *   - rimandi: per cosa NON è lui, e a chi chiedere («(→ trovare bandi = **relazioni-istituzionali**)»).
 * Un mansionario scritto in un'altra forma dà una lista vuota, non una lista inventata.
 */
const CAP = 8;

function pulisciVoce(s) {
  return String(s || "")
    .replace(/\*\*/g, "")
    .replace(/^[\s:·,;—-]+|[\s.;,:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function senzaDoppi(lista) {
  const visti = new Set();
  return lista.filter((x) => {
    const k = x.toLowerCase();
    if (visti.has(k)) return false;
    visti.add(k);
    return true;
  });
}

/**
 * Spezza alle virgole e ai punti e virgola, ma non dentro parentesi o virgolette: «test dei flussi
 * (onboarding, catalogo, consegna)» resta UNA voce. Prima diventava «test dei flussi (onboarding» e
 * «consegna)», 32 voci rotte in 13 profili (collaudo del 7/12/2026).
 */
export function spezzaFuoriParentesi(testo) {
  const voci = [];
  let prof = 0;
  let voce = "";
  const t = String(testo || "");
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === "(" || ch === "«" || ch === "[") prof++;
    else if ((ch === ")" || ch === "»" || ch === "]") && prof > 0) prof--;
    if (prof === 0 && (ch === "," || ch === ";") && /\s/.test(t[i + 1] ?? "")) {
      voci.push(voce);
      voce = "";
      continue;
    }
    voce += ch;
  }
  voci.push(voce);
  return voci;
}

/** Le competenze della descrizione: «Usa per X — a, b, c (→ …)» → [a, b, c]. Senza trattino lungo: []. */
export function competenzeDa(descrizione) {
  const d = String(descrizione || "").replace(/\s+/g, " ");
  const i = d.indexOf(" — ");
  if (i < 0) return [];
  const coda = d.slice(i + 3).split(/\s\(→|Delega qui/)[0];
  return senzaDoppi(
    spezzaFuoriParentesi(coda)
      .map(pulisciVoce)
      // Una voce con la sua parentesi intera può superare i 90 caratteri: 160 la tiene, una frase intera no.
      .filter((s) => s.length >= 3 && s.length <= 160),
  ).slice(0, CAP);
}

/** I primi due paragrafi della sezione «🚪 Quando chiamarmi»: dove il mansionario dice cosa mandargli e cosa no. */
export function sezioneSmistamento(testo) {
  const dopo = String(testo || "").split(/^## 🚪 Quando chiamarmi[^\n]*\n/m)[1];
  if (!dopo) return "";
  return dopo.split(/^## /m)[0].trim().split(/\n\s*\n/).slice(0, 2).join("\n");
}

/** «Delega qui per «a / b / c»» (o fra virgolette dritte) → [a, b, c]. */
export function richiesteDa(sezione) {
  const m = /Delega qui[^«"“\n]*[«"“]([^»"”]+)[»"”]/.exec(String(sezione || ""));
  if (!m) return [];
  return senzaDoppi(
    m[1]
      .split(/\s+\/\s+/)
      .map(pulisciVoce)
      .filter((s) => s.length >= 3 && s.length <= 90),
  ).slice(0, CAP);
}

/**
 * Per cosa mandare da un collega: «etichetta = **nome**» e «etichetta → nome». Tiene solo i colleghi che
 * esistono davvero (`nomi`), mai sé stesso, uno per collega, e scarta le etichette vuote.
 */
export function rimandiDa(sezione, nomi, se = "") {
  // «0→1» è un modo di dire, non un rimando: senza questo l'etichetta nasceva «1 su tecnologie nuove».
  const s = String(sezione || "").replace(/(\d)\s*→\s*(\d)/g, "$1-$2");
  // Le virgole stanno DENTRO l'etichetta («montaggio, suoni, sottotitoli = **montatore-video**»): a
  // tagliarle si leggeva solo l'ultimo pezzo, «dei componenti e della scheda prodotto».
  const trovati = [
    ...[...s.matchAll(/([^;()→·\n]+?)\s*=\s*\*\*([a-z0-9-]+)\*\*/g)].map((m) => [m[1], m[2]]),
    ...[...s.matchAll(/([^;()·\n]+?)\s*→\s*@?\*{0,2}([a-z0-9-]{3,})\*{0,2}/g)].map((m) => [m[1], m[2]]),
  ];
  const visti = new Set();
  const out = [];
  for (const [grezza, a] of trovati) {
    if (!nomi.has(a) || a === se || visti.has(a)) continue;
    const per = pulisciVoce(grezza.replace(/^.*\):\s*/, "").replace(/^Deferral[^:]*:\s*/i, ""));
    if (per.length < 3 || per.length > 90) continue;
    visti.add(a);
    out.push({ per, a });
  }
  return out.slice(0, CAP);
}

/** Frontmatter minimo: name e description su una riga ciascuno (il formato di `.claude/agents`). */
export function leggiFrontmatter(testo) {
  const m = testo.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  for (const riga of m[1].split("\n")) {
    const kv = riga.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

/**
 * Le squadre dell'organigramma, nell'ordine in cui sono scritte.
 * Due forme nel file:
 *   ① «**💰 Motori di soldi & crescita (marketplace):**» e sotto «- **retail-media** — …»
 *   ② «- 🤖 **AI Lab:** prompt-engineer · ai-designer · …» (anche con «(capofila …):» dopo il titolo)
 */
export function leggiOrganigramma(testo) {
  const squadre = [];
  let corrente = null;
  const inizio = testo.indexOf("## 🗂️ Organigramma");
  const fine = testo.indexOf("## Dettaglio nucleo");
  const pezzo = testo.slice(inizio >= 0 ? inizio : 0, fine > inizio ? fine : undefined);
  for (const rigaGrezza of pezzo.split("\n")) {
    const riga = rigaGrezza.replace(/<!--.*?-->/g, "").trim();
    const testata = riga.match(/^\*\*(.+?)\*\*\s*$/);
    if (testata) {
      corrente = { titolo: pulisciTitolo(testata[1]), membri: [] };
      squadre.push(corrente);
      continue;
    }
    const membro = riga.match(/^- \*\*([a-z0-9-]+)\*\* —/);
    if (membro && corrente) {
      corrente.membri.push(membro[1]);
      continue;
    }
    const inLinea = riga.match(/^- \S+\s+\*\*([^*]+)\*\*(.*)$/);
    if (inLinea) {
      const resto = inLinea[2];
      const due = inLinea[1].endsWith(":") ? 0 : resto.indexOf(":");
      if (due < 0) continue;
      const elenco = (inLinea[1].endsWith(":") ? resto : resto.slice(due + 1)).split(" — ")[0];
      const membri = elenco
        .split("·")
        .map((x) => x.trim())
        .filter((x) => /^[a-z0-9-]+$/.test(x) || x === "AD");
      if (membri.length) squadre.push({ titolo: pulisciTitolo(inLinea[1]), membri, nucleo: true });
      corrente = null;
    }
  }
  return squadre;
}

export function costruisciSquadra({ agenti, organigramma }) {
  const perNome = new Map(agenti.map((a) => [a.nome, a]));
  const messi = new Set();
  const stanze = [];
  // Il nucleo (la squadra di tutti i giorni) va per primo: nell'ufficio sta vicino all'AD e a Nicola.
  const ordinate = [...organigramma.filter((s) => s.nucleo), ...organigramma.filter((s) => !s.nucleo)];
  for (const s of ordinate) {
    const membri = [];
    for (const nome of s.membri) {
      if (nome === "AD") continue; // l'AD ha la sua stanza al centro, la disegna la pagina
      if (!perNome.has(nome) || messi.has(nome)) continue;
      messi.add(nome);
      membri.push(perNome.get(nome));
    }
    if (membri.length) stanze.push({ titolo: s.titolo, nucleo: Boolean(s.nucleo), membri });
  }
  const senza = agenti.filter((a) => !messi.has(a.nome));
  if (senza.length) stanze.push({ titolo: "Senza squadra", nucleo: false, membri: senza });
  const fantasmi = [...new Set(organigramma.flatMap((s) => s.membri))].filter(
    (n) => n !== "AD" && !perNome.has(n),
  );
  return {
    _cosa_e:
      "La squadra disegnata nell'ufficio del Pannello (/ufficio). Generato da cervello/genera-squadra-ufficio.mjs: non modificare a mano.",
    totale: agenti.length,
    stanze: stanze.map((s) => ({
      titolo: s.titolo,
      nucleo: s.nucleo,
      membri: s.membri.map((a) => ({
        nome: a.nome,
        descrizione: a.descrizione,
        modello: a.modello ?? null,
        sa_fare: a.sa_fare ?? [],
        richieste: a.richieste ?? [],
        rimanda: a.rimanda ?? [],
      })),
    })),
    nell_organigramma_ma_senza_file: fantasmi,
  };
}

/**
 * Il nome di un senior è il nome del suo file, lo stesso che usa cervello/timbra.mjs. Se il `name` del
 * frontmatter dice un'altra cosa, si ferma: le timbrature finirebbero a un omino diverso da chi lavora.
 * Una cartella vuota è un errore, non una squadra di zero persone.
 */
export function genera(dir = AGENTI_DIR, organigrammaFile = ORGANIGRAMMA) {
  const file = readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort();
  if (!file.length) throw new Error(`nessun senior in ${dir}: resta il file già nel repo`);
  const nomi = new Set(file.map((f) => f.replace(/\.md$/, "")));
  const agenti = file.map((f) => {
    const nome = f.replace(/\.md$/, "");
    const testo = readFileSync(join(dir, f), "utf8");
    const fm = leggiFrontmatter(testo);
    if (fm.name && fm.name !== nome) throw new Error(`${f}: il name del frontmatter è «${fm.name}», il file si chiama «${nome}»`);
    const smistamento = sezioneSmistamento(testo);
    return {
      nome,
      descrizione: descrizioneCorta(fm.description),
      modello: fm.model || null,
      sa_fare: competenzeDa(fm.description),
      richieste: richiesteDa(smistamento),
      rimanda: rimandiDa(smistamento, nomi, nome),
    };
  });
  const organigramma = leggiOrganigramma(readFileSync(organigrammaFile, "utf8"));
  return costruisciSquadra({ agenti, organigramma });
}

// Anche lanciato da un collegamento (symlink): altrimenti uscirebbe con 0 senza aver generato niente.
const stesso = (a, b) => {
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return a === b;
  }
};
const eseguito = process.argv[1] && stesso(fileURLToPath(import.meta.url), process.argv[1]);
if (eseguito) {
  if (!existsSync(AGENTI_DIR) || !existsSync(ORGANIGRAMMA)) {
    console.error("genera-squadra-ufficio: fonti non trovate, resta il file già nel repo.");
    process.exit(0);
  }
  let squadraNuova;
  try {
    squadraNuova = genera();
  } catch (e) {
    console.error(`genera-squadra-ufficio: ${e.message}`);
    process.exit(1);
  }
  const testo = JSON.stringify(squadraNuova, null, 2) + "\n";
  if (process.argv.includes("--check")) {
    const ora = existsSync(USCITA) ? readFileSync(USCITA, "utf8") : "";
    if (ora !== testo) {
      console.error("genera-squadra-ufficio: squadra.json è vecchio. Rigenera con: node cervello/genera-squadra-ufficio.mjs");
      process.exit(1);
    }
    console.log("genera-squadra-ufficio: squadra.json allineato.");
    process.exit(0);
  }
  scriviTestoAtomico(USCITA, testo);
  const j = JSON.parse(testo);
  console.log(
    `genera-squadra-ufficio: ${j.totale} senior in ${j.stanze.length} stanze` +
      (j.nell_organigramma_ma_senza_file.length ? ` · senza file: ${j.nell_organigramma_ma_senza_file.join(", ")}` : ""),
  );
}
