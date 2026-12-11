#!/usr/bin/env node
// AR-617 — CENTOQUATTORDICI SENIOR PROMETTEVANO SOLA LETTURA, E NESSUN FRENO GLIELO IMPONEVA.
//
// Nei mansionari in `.claude/agents/` 114 file su 120 dichiarano un mandato in SOLA LETTURA: il QA
// sul codice del marketplace, l'analista sui dati, i professionali sui documenti. Ma nessuno dei
// 120 frontmatter aveva il campo `tools:` — l'unico posto in cui il runtime dei sotto-agenti limita
// DAVVERO gli strumenti. Ogni senior ereditava quindi tutto ciò che ha la sessione che lo lancia,
// compresi gli strumenti collegati che scrivono su sistemi esterni: SQL arbitrario sul database del
// sito, unione di una richiesta su GitHub, rilascio in produzione.
// La sola lettura viveva soltanto nella prosa del mansionario — cioè in una promessa scritta.
//
// ── COSA FA QUESTO GUARDIANO ────────────────────────────────────────────────
// Confronta la PROMESSA scritta nel corpo con gli STRUMENTI concessi nel frontmatter, e fallisce
// se la seconda non regge la prima. Tre modi di non reggerla:
//   ① il campo `tools:` non c'è → la promessa non ha nessun attuatore;
//   ② fra gli strumenti ce n'è uno che SCRIVE su un sistema esterno (classificato dal nome, non da
//      una lista nera: `permessi-strumenti.mjs`, AR-273) → la promessa è contraddetta;
//   ③ c'è `Task` o `Agent` senza squadra → un senior che può lanciare QUALSIASI senior esce dai propri
//      limiti dal giro dopo. `Task` è il nome vecchio di `Agent` (Claude Code li accetta tutti e due): fino
//      all'11/12/2026 qui si guardava solo `Task`, e `Agent` passava muto;
//   ④ c'è `Agent(a, b)` — la squadra che il senior può chiamare quando parte in cima
//      (`node cervello/colleghi.mjs capo`) — ma dentro c'è un collega che NON è dentro i limiti (niente
//      campo `tools:`, uno strumento che scrive fuori, o `Agent` senza squadra). Chiamarlo sarebbe
//      la stessa uscita del ③ fatta da un'altra porta. Nicola, 11/12/2026: «il senior deve davvero essere
//      in grado di chiedere ad altri senior» — sì, ma solo a colleghi che restano nei suoi limiti.
//
// ── COSA NON FA, E VA DETTO ─────────────────────────────────────────────────
// Il kit qui sotto tiene `Bash`, `Write` e `Edit`: i senior DEVONO poter consegnare in `consegne/`
// e far girare gli script del cervello (è il «doer mode» del mansionario dell'AD). Il freno che si
// stringe qui è quello sugli strumenti collegati, che è dove sta il danno irreversibile. Sui file
// il perimetro resta quello dei permessi di sessione, che non è di questa corsia.
//
// Uso:
//   node cervello/senior-sola-lettura.mjs           -> report
//   node cervello/senior-sola-lettura.mjs --json    -> JSON
//   node cervello/senior-sola-lettura.mjs --applica -> scrive il campo tools: dove manca
// Exit: 0 = ogni promessa ha il suo freno · 1 = almeno una promessa scoperta

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { classificaStrumento, eStrumentoCollegato } from "./permessi-strumenti.mjs";
import { leggiPerimetro } from "./perimetro.mjs";

const QUI = fileURLToPath(new URL(".", import.meta.url));
export const CARTELLA_AGENTI = process.env.AGENTI_DIR || join(QUI, "..", ".claude", "agents");

/**
 * Il kit di chi lavora in sola lettura sulle FONTI dichiarate.
 * Ogni voce collegata (`mcp__…`) qui dentro deve classificarsi come lettura: il test lo verifica,
 * così questo elenco non può allargarsi in silenzio.
 */
export const KIT_SOLA_LETTURA = [
  "Read",
  "Grep",
  "Glob",
  "Bash",
  "Write",
  "Edit",
  "WebSearch",
  "WebFetch",
  "TodoWrite",
  "mcp__supabase-marketplace__list_tables",
  "mcp__supabase-marketplace__get_logs",
  "mcp__supabase-memoria__list_tables",
  "mcp__github__list_pull_requests",
  "mcp__github__pull_request_read",
  "mcp__github__list_commits",
  "mcp__github__get_commit",
  "mcp__github__actions_list",
];

/** Gli strumenti che un senior non può avere, qualunque sia il suo mandato: lanciare un senior QUALSIASI.
 *  `Task` è il nome vecchio di `Agent`: Claude Code li accetta tutti e due, quindi qui si vietano tutti e due. */
export const MAI = new Set(["Task", "Agent"]);

/** `Agent(a, b)` o `Task(a, b)`: lo strumento ristretto a una squadra. `null` se lo strumento non ha quella forma. */
export function squadraDichiarata(t) {
  const m = /^(?:Agent|Task)\s*\(([^()]*)\)$/.exec(String(t ?? "").trim());
  if (!m) return null;
  return m[1].split(",").map((s) => s.trim()).filter(Boolean);
}

/** Spezza un mansionario in frontmatter e corpo. `fm: null` = nessun frontmatter. */
export function separaFrontmatter(testo) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(String(testo || ""));
  if (!m) return { fm: null, corpo: String(testo || ""), lunghezzaFm: 0 };
  return { fm: m[1], corpo: String(testo).slice(m[0].length), lunghezzaFm: m[0].length };
}

/** Gli strumenti dichiarati nel frontmatter. `null` = il campo non c'è (che è il difetto). */
export function strumentiDichiarati(fm) {
  const c = campoTools(fm);
  return c ? c.voci : null;
}

/** Spezza sulle virgole che NON stanno dentro una parentesi: `Agent(a, b), Read` sono due voci, non tre. */
function spezzaFuoriParentesi(testo) {
  const voci = [];
  let prof = 0;
  let pezzo = "";
  for (const ch of testo) {
    if (ch === "(") prof++;
    if (ch === ")") prof = Math.max(0, prof - 1);
    if (ch === "," && prof === 0) {
      voci.push(pezzo);
      pezzo = "";
    } else pezzo += ch;
  }
  voci.push(pezzo);
  return voci;
}

/**
 * Il campo `tools:` in tutte le forme che YAML ammette, non solo la riga sola: la riga lunga mandata a capo
 * (`Read,\n  Agent`), la lista `- Agent` sotto, le parentesi quadre `[Read, Agent]`, le virgolette.
 * Fino al collaudo dell'11/12/2026 si leggeva solo la prima riga, e un `Agent` nudo scritto a capo passava muto.
 * `da`/`a` sono le righe del frontmatter che il campo occupa (per chi lo deve riscrivere). null se il campo non c'è.
 * @returns {{da:number, a:number, voci:string[]}|null}
 */
export function campoTools(fm) {
  if (fm == null) return null;
  // Un commento YAML (« # …» dopo uno spazio) non è uno strumento, ma può nascondere quello prima: si toglie.
  const righe = fm.split("\n").map((r) => r.replace(/\s+#.*$/, ""));
  const da = righe.findIndex((r) => /^tools\s*:/.test(r));
  if (da < 0) return null;
  let a = da;
  while (a + 1 < righe.length && (/^\s+\S/.test(righe[a + 1]) || /^-\s/.test(righe[a + 1]))) a++;
  const testa = righe[da].replace(/^tools\s*:\s*/, "").trim();
  const seguito = righe.slice(da + 1, a + 1).map((r) => r.trim());
  let voci;
  if (!testa && seguito.length && seguito.every((r) => r.startsWith("-"))) voci = seguito;
  else {
    let tutto = [testa, ...seguito].join(" ").trim();
    const virgolette = /^(["'])(.*)\1$/.exec(tutto);
    if (virgolette) tutto = virgolette[2];
    if (tutto.startsWith("[")) tutto = tutto.replace(/^\[/, "").replace(/\]\s*$/, "");
    voci = spezzaFuoriParentesi(tutto);
  }
  voci = voci
    .map((v) => v.trim().replace(/^-\s*/, "").replace(/^(["'])(.*)\1$/, "$2").trim())
    .filter(Boolean);
  return { da, a, voci };
}

/**
 * Un collega è «dentro i limiti» se chiamarlo non allarga quello che può fare chi lo chiama: ha il campo
 * `tools:`, nessuno strumento collegato che scrive fuori o che non si sa classificare, e nessun `Agent`
 * senza squadra. Il suo `Agent(…)` non conta: un senior chiamato da un altro non può lanciare nessuno.
 */
export function dentroILimiti(testo) {
  const tools = strumentiDichiarati(separaFrontmatter(testo).fm);
  if (tools == null) return { ok: false, motivo: "non ha il campo tools: (ha tutti gli strumenti, anche quelli che scrivono fuori)" };
  for (const t of tools) {
    if (MAI.has(t)) return { ok: false, motivo: `ha «${t}» senza squadra` };
    if (!eStrumentoCollegato(t)) continue;
    const c = classificaStrumento(t);
    if (c.tipo === "scrittura" || c.tipo === "sconosciuto") return { ok: false, motivo: `ha «${t}» (${c.motivo})` };
  }
  return { ok: true, motivo: "" };
}

/** Il nome con cui Claude Code chiama un senior: il `name:` del frontmatter, altrimenti il nome del file. */
export function nomeDelSenior(file, testo) {
  const m = /^name:\s*(\S+)\s*$/m.exec(separaFrontmatter(testo).fm || "");
  return m ? m[1] : String(file).split("/").pop().replace(/\.md$/, "");
}

/**
 * Il parco dei senior come lo vede Claude Code: ogni `.md` sotto la cartella, sottocartelle comprese
 * (perimetro misurato con `perimetro.mjs`, non dedotto dai file di oggi). nome → { file, testo }.
 * `null` se la cartella non si legge: «non ho potuto guardare» non è «non c'è nessuno».
 */
export function parcoSenior(dir = CARTELLA_AGENTI) {
  const voci = leggiPerimetro(dir, { estensioni: [".md"] });
  if (voci == null) return null;
  const mappa = new Map();
  for (const { file, testo } of voci) mappa.set(nomeDelSenior(file, testo), { file: join(dir, file), testo });
  return mappa;
}

let _colleghiDalDisco = null;
/** nome → testo di ogni mansionario. Letto una volta sola. */
export function colleghiDalDisco(dir = CARTELLA_AGENTI) {
  if (_colleghiDalDisco && _colleghiDalDisco.dir === dir) return _colleghiDalDisco.mappa;
  const mappa = new Map([...(parcoSenior(dir) || new Map())].map(([n, v]) => [n, v.testo]));
  _colleghiDalDisco = { dir, mappa };
  return mappa;
}

/** Il mansionario promette di lavorare in sola lettura da qualche parte? */
export function prometteSolaLettura(testo) {
  return /SOLA LETTURA/i.test(String(testo || ""));
}

/**
 * Il verdetto su UN mansionario. Pura quando riceve `colleghi` (nome → testo); senza, per controllare una
 * squadra `Agent(…)` legge una volta la cartella vera dei mansionari.
 * @returns {{nome:string, promette:boolean, tools:string[]|null, ok:boolean, guai:string[]}}
 */
export function verdettoAgente(nome, testo, colleghi = null) {
  const { fm } = separaFrontmatter(testo);
  const tools = strumentiDichiarati(fm);
  const promette = prometteSolaLettura(testo);
  const guai = [];
  if (!promette) return { nome, promette, tools, ok: true, guai };
  if (tools == null) {
    guai.push("dichiara SOLA LETTURA ma non ha il campo `tools:`: la promessa non ha nessun freno tecnico");
    return { nome, promette, tools, ok: false, guai };
  }
  for (const t of tools) {
    if (MAI.has(t)) {
      guai.push(`ha «${t}» senza squadra: può lanciare qualsiasi senior, e da lì i suoi limiti non valgono più`);
      continue;
    }
    const squadra = squadraDichiarata(t);
    if (squadra) {
      const io = String(nome).replace(/\.md$/, "");
      const mappa = colleghi ?? colleghiDalDisco();
      if (!squadra.length) guai.push(`ha «${t}»: la squadra è vuota, scrivi i colleghi o togli lo strumento`);
      for (const c of squadra) {
        if (c === io) { guai.push(`«${t}» chiama se stesso`); continue; }
        const testoC = mappa.get(c);
        if (testoC == null) { guai.push(`«${t}» nomina «${c}», che non è un senior (manca .claude/agents/${c}.md)`); continue; }
        const d = dentroILimiti(testoC);
        if (!d.ok) guai.push(`può chiamare «${c}», che ${d.motivo}: da lì i suoi limiti non valgono più`);
      }
      continue;
    }
    if (!eStrumentoCollegato(t)) continue;
    const c = classificaStrumento(t);
    if (c.tipo === "scrittura" || c.tipo === "sconosciuto") {
      guai.push(`ha «${t}» (${c.motivo}): contraddice la sola lettura che promette nel corpo`);
    }
  }
  return { nome, promette, tools, ok: guai.length === 0, guai };
}

/** Il testo del mansionario con il campo `tools:` scritto (o riscritto, tutte le sue righe) nel frontmatter. */
export function conStrumenti(testo, tools = KIT_SOLA_LETTURA) {
  const { fm, corpo } = separaFrontmatter(testo);
  const riga = `tools: ${tools.join(", ")}`;
  if (fm == null) return `---\n${riga}\n---\n${testo}`;
  const campo = campoTools(fm);
  if (!campo) return `---\n${fm}\n${riga}\n---\n${corpo}`;
  const righe = fm.split("\n");
  righe.splice(campo.da, campo.a - campo.da + 1, riga);
  return `---\n${righe.join("\n")}\n---\n${corpo}`;
}

/**
 * Gli strumenti con cui `--applica` ripara un senior bocciato: il kit della sola lettura, PIÙ la sua squadra
 * `Agent(…)` ristretta ai colleghi che restano dentro i limiti. Prima dell'11/12 il kit la cancellava, e il
 * senior riparato non poteva più chiamare nessuno da capo (collaudo lente B). Pura quando riceve `colleghi`.
 */
export function strumentiRiparati(nome, testo, colleghi = null) {
  const io = String(nome).replace(/\.md$/, "");
  const mappa = colleghi ?? colleghiDalDisco();
  const vecchia = (strumentiDichiarati(separaFrontmatter(testo).fm) || []).map(squadraDichiarata).find((x) => x) || [];
  const tenuta = vecchia.filter((c) => c !== io && mappa.has(c) && dentroILimiti(mappa.get(c)).ok);
  return tenuta.length ? [...KIT_SOLA_LETTURA, `Agent(${tenuta.join(", ")})`] : [...KIT_SOLA_LETTURA];
}

function leggiAgenti(dir = CARTELLA_AGENTI) {
  if (!existsSync(dir)) return null;
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({ nome: f, percorso: join(dir, f), testo: readFileSync(join(dir, f), "utf8") }));
}

function main() {
  const agenti = leggiAgenti();
  if (agenti == null) {
    console.error(`⚪ cartella dei mansionari non trovata (${CARTELLA_AGENTI}): non ho potuto misurare.`);
    process.exit(2);
  }
  if (process.argv.includes("--applica")) {
    let scritti = 0;
    for (const a of agenti) {
      const v = verdettoAgente(a.nome, a.testo);
      if (v.ok) continue;
      writeFileSync(a.percorso, conStrumenti(a.testo, strumentiRiparati(a.nome, a.testo)));
      scritti++;
    }
    console.log(`✍️  scritto il campo tools: in ${scritti} mansionari.`);
  }

  const rifatti = leggiAgenti();
  const verdetti = rifatti.map((a) => verdettoAgente(a.nome, a.testo));
  const promettono = verdetti.filter((v) => v.promette);
  const scoperti = verdetti.filter((v) => !v.ok);

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ totale: verdetti.length, promettono: promettono.length, scoperti: scoperti.map((v) => ({ nome: v.nome, guai: v.guai })) }, null, 2));
    process.exit(scoperti.length ? 1 : 0);
  }

  console.log(`\n🔒 SENIOR IN SOLA LETTURA — ${verdetti.length} mansionari, ${promettono.length} promettono sola lettura`);
  if (!scoperti.length) {
    console.log(`✅ ogni promessa ha il suo freno: il campo tools: c'è e non contiene strumenti che scrivono fuori.`);
    process.exit(0);
  }
  console.log(`\n❌ ${scoperti.length} promessa/e senza freno:`);
  for (const v of scoperti) for (const g of v.guai) console.log(`  • ${v.nome} — ${g}`);
  console.log(`\n→ Si rimedia con: node cervello/senior-sola-lettura.mjs --applica`);
  process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
