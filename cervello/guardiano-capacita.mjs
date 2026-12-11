#!/usr/bin/env node
// Guardiano deterministico delle CAPACITÀ — confronta i workflow reali `.claude/workflows/*.js`
// (e le skill `.claude/skills/*`) con gli elenchi umani (COMANDI.md, CLAUDE.md) e segnala il DRIFT.
// 🟢 Sola lettura: NON scrive nel vault, NON fa git. Legge e stampa un report (+ opzionale --json).
//
// Perché esiste: `agent-registry-check.mjs` copre i SENIOR (quanti sono lo dice lui, contando i file
// in `.claude/agents/` — qui non si ricopia il numero: AR-347), ma NON i WORKFLOW. Una capacità potente
// (es. il workflow `audit-pannello`) può esistere sul disco senza NESSUN comando che la evochi: è come
// avere un senior che nessuno sa chiamare. Nicola non la troverà mai, e la macchina non è "cosciente" di
// avercela. Questo guardiano rende quel drift misurabile a ogni giro, invece di scoprirlo a mano.
//
// Cosa controlla:
//   1) ORFANI: workflow reali (`.claude/workflows/X.js`) NON citati né in COMANDI.md né in CLAUDE.md
//      → capacità senza porta d'ingresso (l'utente non la può invocare).
//   2) SKILL ORFANE: cartelle skill `.claude/skills/*` non citate in COMANDI.md/CLAUDE.md (best-effort:
//      se la cartella skills non esiste, il controllo si spegne da solo).
//   3) COMANDI ROTTI: riferimenti `.claude/workflows/NOME.js` scritti nei doc che NON esistono sul disco
//      (il contrario: un comando che punta a un workflow cancellato/rinominato).
//
// Uso:
//   node cervello/guardiano-capacita.mjs           -> report leggibile
//   node cervello/guardiano-capacita.mjs --json      -> output JSON (per gate / sentinelle)
//
// Exit (contratto guardiani, AR-322): 0 = nessun drift · 1 = drift presente (così fa da cancello nel
// giro, come agent-registry-check) · 2 = CIECO, cioè non ho potuto misurare — e cieco non è verde.
//
// Il 2 è arrivato con AR-682: `elencaWorkflow` torna un elenco vuoto anche quando la cartella dei
// workflow non c'è, e zero capacità guardate producevano «✅ nessun drift» con uscita 0. Un guardiano
// che non ha aperto niente si dichiarava pulito. Stessa cosa per i due registri: se COMANDI.md e
// CLAUDE.md non si leggono, «nessun comando evoca questa capacità» è vero per costruzione — sarebbe
// un rosso finto invece di un verde finto, ed è comunque un verdetto che non ho misurato.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { AD_ROOT, nowPiacenza, stampSegnale } from "./git-github.mjs";
import { ciecoPerDatoIllegibile, ciecoSeNienteMisurato, codiceDiUscita } from "./esito-guardiano.mjs";
import { percorsiDaGit } from "./percorsi-git.mjs";

const JSON_MODE = process.argv.includes("--json");

const WORKFLOWS_DIR = join(AD_ROOT, ".claude/workflows");
const SKILLS_DIR = join(AD_ROOT, ".claude/skills");

/**
 * Il referto in JSON, con le STESSE CHIAVI qualunque sia il verdetto (AR-711, stessa malattia).
 *
 * Pura: entrano i numeri e il verdetto, esce l'involucro. Serve perché il referto del cieco non
 * cambi forma: chi legge `dati.drift_totale` deve trovare il campo anche quando non abbiamo potuto
 * guardare, e capire dal `verdetto` che quello zero non è un verde.
 */
export function refertoCapacita({ quando, verdetto, misura = null }) {
  return {
    quando,
    misurato: misura !== null,
    verdetto,
    n_workflow: misura?.workflow?.length ?? null,
    n_skill: misura?.skill?.length ?? null,
    // AR-729 — il numero sopra risponde a «quante skill dichiara il repo». Queste tre dicono a quale
    // domanda NON risponde, così chi legge «16» non deve dedurre perché sul disco ce ne sono 81.
    n_skill_sul_disco: misura?.skillDichiarazione?.n_disco ?? null,
    skill_fuori_dal_repo: misura?.skillDichiarazione?.fuori?.length ?? null,
    nota_skill: misura?.skillDichiarazione?.nota ?? null,
    workflow_orfani: misura?.workflowOrfani ?? [],
    skill_orfane: misura?.skillOrfane ?? [],
    comandi_rotti: misura?.comandiRotti ?? [],
    drift_totale: misura?.drift ?? null,
  };
}

/**
 * QUANTE SKILL, E RISPETTO A COSA (AR-729). Pura.
 *
 * Il conto delle skill guarda solo ciò che il repo dichiara in git (AR-701): giusto, perché il
 * verdetto non deve dipendere dalla macchina su cui gira. Ma `.gitignore` esclude `.claude/skills/*`
 * tranne poche eccezioni, e su una sessione cloud il disco ne ha molte di più. Un «16» secco è un
 * verde che risponde a una domanda diversa da quella che il lettore si fa. Qui la differenza si
 * DICE: quante ne dichiara il repo, quante ne stanno sul disco, e che le altre non appartengono al
 * repo. Il disco serve solo a questa frase: il verdetto e il drift restano sul repo.
 *
 * @param {{tracciate: string[], sulDisco: string[]|null}} ing
 */
export function dichiarazioneSkill({ tracciate = [], sulDisco = null } = {}) {
  const repo = new Set(tracciate);
  if (!Array.isArray(sulDisco)) {
    return {
      n_repo: repo.size,
      n_disco: null,
      fuori: [],
      nota: `${repo.size} skill dichiarate dal repo; la cartella sul disco non si è letta, quindi non so quante altre ce ne siano su questa macchina`,
    };
  }
  const fuori = sulDisco.filter((n) => !repo.has(n)).sort();
  const totale = new Set([...repo, ...sulDisco]).size;
  const nota = fuori.length
    ? `${repo.size} su ${totale}: le altre ${fuori.length} stanno sul disco di questa macchina ma non appartengono al repo ` +
      "(.gitignore esclude .claude/skills/* tranne le eccezioni). Se devono stare in git è una scelta di Nicola."
    : `${repo.size} skill, tutte dichiarate dal repo: sul disco non ce n'è nessuna in più`;
  return { n_repo: repo.size, n_disco: sulDisco.length, fuori, nota };
}

/** Le cartelle-skill sul disco. Serve SOLO alla dichiarazione, mai al verdetto. null = illeggibile. */
function cartelleSulDisco(dir) {
  if (!existsSync(dir)) return [];
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch {
    return null;
  }
}

/** Legge un file registro relativo alla radice AD; se manca torna "" (→ il drift emerge, non crasha). */
function leggiTesto(rel) {
  const p = join(AD_ROOT, rel);
  return existsSync(p) ? readFileSync(p, "utf8") : "";
}

/**
 * Il verdetto, tirato fuori dal corpo del guardiano perché una prova lo possa ESEGUIRE (AR-682).
 * Tre risposte, quelle di casa: verde · rosso · ⚪ non l'ho potuto misurare.
 */
export function verdettoCapacita({ workflow = 0, registri = 0, drift = 0 } = {}) {
  // Nessuna capacità aperta: non è «nessun drift», è un guardiano che non ha guardato niente.
  const nienteDaGuardare = ciecoSeNienteMisurato(workflow, "workflow");
  if (nienteDaGuardare) return nienteDaGuardare;
  // Nessun registro leggibile: «nessun comando lo evoca» sarebbe vero per costruzione su tutti.
  if (!registri)
    return ciecoPerDatoIllegibile("né COMANDI.md né CLAUDE.md si sono letti", {
      cosa: "senza i registri ogni capacità risulterebbe orfana per costruzione",
    });
  if (drift > 0) return { stato: "rosso", motivo: `${drift} voci di drift`, codice: 1 };
  return { stato: "verde", motivo: "ogni capacità ha un comando, ogni comando punta a un workflow reale", codice: 0 };
}

/**
 * I percorsi che il REPO DICHIARA dentro una cartella — cioè quelli tracciati in git, non quelli
 * che si trovano sul disco. Relativi alla cartella. `null` = git non ha risposto.
 *
 * AR-701 + AR-710. Prima si leggeva la cartella con `readdirSync`, e il verdetto dipendeva da DOVE
 * girava invece che da com'è la macchina: su una sessione cloud l'ambiente ha depositato 67
 * cartelle-skill che nessun commit ha mai aggiunto — 72 sul disco contro le 5 vere — e il divario
 * passava da 2 a 55 senza che nessuno avesse toccato niente. Su una postazione rosso, sul server
 * verde, e nessuno dei due sapeva perché.
 *
 * Un guardiano il cui rosso non appartiene a chi lo vede è un guardiano che si impara a ignorare, e
 * porta con sé tutti gli altri.
 *
 * AR-701 aveva curato le SKILL e lasciato i WORKFLOW al `readdirSync`: stessa malattia, stessa
 * riga di riassunto (`drift_totale`), porta automatica rimasta aperta. Adesso la fonte è UNA, e i
 * due elenchi la chiamano. Chi vorrà contare una terza cosa la troverà già qui.
 *
 * Se git non risponde NON si ripiega sul disco: si torna `null`, e chi chiama dichiara che non ha
 * potuto guardare. Un elenco più povero preso da un'altra fonte sarebbe una misura diversa con la
 * faccia della stessa.
 */
function tracciatiDaGit(dir) {
  if (!existsSync(dir)) return [];
  const rel = dir.replace(`${AD_ROOT}/`, "");
  let tracciati;
  try {
    tracciati = percorsiDaGit(["ls-files", "--", rel], { cwd: AD_ROOT });
  } catch {
    return null; // cieco: non è un elenco vuoto, ed è chi chiama a doverlo dire
  }
  // Git ha risposto, ma ha risposto NIENTE su una cartella che sul disco ha dei file: non stiamo
  // leggendo il repo (checkout strano, sottomodulo, cartella copiata fuori da git). Zero capacità
  // dichiarate sarebbe un numero, e sarebbe falso: qui è una cecità.
  if (!tracciati.length && existsSync(dir) && readdirSync(dir).length) return null;
  return tracciati.map((f) => f.slice(rel.length).replace(/^\//, "")).filter(Boolean);
}

/** I workflow che il repo dichiara: un `.js`/`.mjs` in cima a `.claude/workflows`. null = cieco. */
function elencaWorkflow(dir) {
  const dentro = tracciatiDaGit(dir);
  if (dentro === null) return null;
  const nomi = new Set();
  for (const f of dentro) {
    if (f.includes("/")) continue; // un file annidato non è un workflow evocabile
    if (!/\.(js|mjs)$/.test(f)) continue;
    nomi.add(f.replace(/\.(js|mjs)$/, ""));
  }
  return [...nomi].sort();
}

/** Le skill che il repo dichiara: una skill = una cartella tracciata con dentro dei file. null = cieco. */
function elencaSkill(dir) {
  const dentro = tracciatiDaGit(dir);
  if (dentro === null) return null;
  const nomi = new Set();
  for (const f of dentro) {
    if (!f.includes("/")) continue;
    nomi.add(f.split("/")[0]);
  }
  return [...nomi].sort();
}

async function main() {
  const quando = nowPiacenza();

  const workflowReali = elencaWorkflow(WORKFLOWS_DIR);
  const skillReali = elencaSkill(SKILLS_DIR);
  // AR-701 + AR-710 — se git non risponde NON si ripiega sul disco: quell'elenco misurerebbe la
  // macchina su cui giriamo invece del progetto, ed è il difetto stesso. Cieco è uscita 2, e non è
  // mai un verde. La domanda si fa UNA volta sui due elenchi: era già capitato di curare la skill e
  // lasciare il workflow, ed è così che un difetto torna da solo.
  const cieche = [
    [".claude/workflows", workflowReali],
    [".claude/skills", skillReali],
  ]
    .filter(([, elenco]) => elenco === null)
    .map(([nome]) => nome);
  if (cieche.length) {
    const c = ciecoPerDatoIllegibile(new Error(`git non elenca i file tracciati sotto ${cieche.join(" e ")}`));
    if (JSON_MODE) {
      console.log(JSON.stringify(refertoCapacita({ quando, verdetto: c }), null, 2));
    } else {
      console.log(`⚪ ${c.motivo}`);
      console.log("   Senza git non so quali capacità appartengano al progetto: contarle dal disco direbbe");
      console.log("   quante ne ha questa macchina, che è un'altra domanda.");
    }
    await stampSegnale("guardiano-capacita", "warn", `cieco: git non elenca ${cieche.join(" e ")}`);
    process.exit(codiceDiUscita(c));
  }

  const comandi = leggiTesto("COMANDI.md");
  const claude = leggiTesto("CLAUDE.md");
  const doc = comandi + "\n" + claude;

  // 1) Workflow ORFANI: né il nome (`audit-pannello`) né il file (`audit-pannello.js`) compaiono nei doc.
  const workflowOrfani = workflowReali.filter(
    (n) => !doc.includes(n) && !doc.includes(`${n}.js`)
  );

  // 2) Skill orfane (best-effort: solo se la cartella skills esiste).
  const skillOrfane = skillReali.filter((n) => !doc.includes(n));

  // 3) Comandi rotti: riferimenti `.claude/workflows/NOME.js` nei doc che NON esistono sul disco.
  const riferiti = new Set();
  for (const m of doc.matchAll(/\.claude\/workflows\/([\w-]+)\.js/g)) riferiti.add(m[1]);
  const setReali = new Set(workflowReali);
  const comandiRotti = [...riferiti].filter((n) => !setReali.has(n)).sort();

  const driftTotale = workflowOrfani.length + skillOrfane.length + comandiRotti.length;
  const skillDichiarazione = dichiarazioneSkill({ tracciate: skillReali, sulDisco: cartelleSulDisco(SKILLS_DIR) });
  const v = verdettoCapacita({
    workflow: workflowReali.length,
    registri: [comandi, claude].filter((t) => t.trim()).length,
    drift: driftTotale,
  });

  await stampSegnale(
    "guardiano-capacita",
    v.stato === "verde" ? "ok" : v.stato === "cieco" ? "cieco" : "warn",
    `${workflowOrfani.length} workflow orfani · ${comandiRotti.length} comandi rotti · ${quando}`
  );

  if (JSON_MODE) {
    console.log(
      JSON.stringify(
        refertoCapacita({
          quando,
          verdetto: v,
          misura: {
            workflow: workflowReali,
            skill: skillReali,
            skillDichiarazione,
            workflowOrfani,
            skillOrfane,
            comandiRotti,
            drift: driftTotale,
          },
        }),
        null,
        2
      )
    );
  } else {
    console.log(`\n🧭 GUARDIANO CAPACITÀ (workflow ↔ comandi) — ${quando}\n`);
    console.log(`Workflow reali (.claude/workflows/*.js): ${workflowReali.length}`);
    console.log(`Skill del repo (.claude/skills/*):       ${skillDichiarazione.nota}`);

    if (v.stato === "cieco") {
      console.log(`\n⚪ ${v.motivo}`);
    } else if (driftTotale === 0) {
      console.log(`\n✅ nessun drift: ogni capacità ha un comando, ogni comando punta a un workflow reale.`);
    } else {
      if (workflowOrfani.length) {
        console.log(`\n❌ ${workflowOrfani.length} WORKFLOW ORFANI (nessun comando in COMANDI.md/CLAUDE.md li evoca):`);
        for (const n of workflowOrfani) console.log(`  • ${n}  → aggiungi un comando in COMANDI.md`);
      }
      if (skillOrfane.length) {
        console.log(`\n⚠️  ${skillOrfane.length} skill non citate nei doc:`);
        for (const n of skillOrfane) console.log(`  • ${n}`);
      }
      if (comandiRotti.length) {
        console.log(`\n🔗 ${comandiRotti.length} COMANDI ROTTI (puntano a un workflow che non esiste più):`);
        for (const n of comandiRotti) console.log(`  • .claude/workflows/${n}.js`);
      }
    }
    console.log(`\nDrift totale: ${driftTotale}`);
  }

  process.exit(codiceDiUscita(v));
}

// Il guardiano parte solo se questo file è LANCIATO: un test che importa `verdettoCapacita` non deve
// far girare la scansione né chiudere il processo (malattia «programma-che-parte-importando»).
if (import.meta.url === `file://${process.argv[1]}`)
  main().catch(async (e) => {
  // Anche morendo il referto parla la stessa lingua (AR-711): chi legge in `--json` deve trovare un
  // oggetto che conosce, non un errore in prosa su un canale che non stava leggendo.
  const morto = ciecoPerDatoIllegibile(e, { cosa: "il guardiano delle capacità è morto a metà" });
  if (JSON_MODE) console.log(JSON.stringify(refertoCapacita({ quando: nowPiacenza(), verdetto: morto }), null, 2));
  else console.error("ERRORE guardiano-capacita:", e.message || e);
  await stampSegnale(
    "guardiano-capacita",
    "errore",
    `crash: ${(e.message || e).toString().slice(0, 200)}`
  );
  // Un guardiano che muore non ha «trovato drift»: non ha misurato. Uscire 1 metteva un crash e un
  // risultato vero nella stessa casella, e chi legge l'esito non poteva più distinguerli.
  process.exit(codiceDiUscita(ciecoPerDatoIllegibile(e, { cosa: "il guardiano delle capacità è morto a metà" })));
});
