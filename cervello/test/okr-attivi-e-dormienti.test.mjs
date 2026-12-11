// AR-160 — il file delle priorità assegnava un obiettivo a più di cento reparti mentre l'azienda ha un
// negozio e zero ordini: con duecento priorità la regola del ritorno non scartava più niente.
//
// Adesso OKR-Squadra ha tre parti: «dove NON giochiamo», i numeri ATTIVI (al massimo cinque, tutti
// legati al primo ordine) e i DORMIENTI, con `nessuno finché <condizione>`. Questa prova legge il file
// vero e ne controlla la FORMA — quante righe hanno un obiettivo e quante no — e rifà il controllo del
// guardiano del registro (ogni agente deve avere la sua riga) per provare che «dormiente» lo soddisfa.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OKR = readFileSync(join(REPO, "MyCity-Vault/05-Soldi-Rischi/OKR-Squadra.md"), "utf8");

/** Le sezioni «## …» del file, con le righe-tabella (celle) e i punti elenco di ciascuna. */
function sezioni(md) {
  const out = [];
  let cur = { titolo: "(testa)", righe: [], punti: [] };
  for (const r of md.split("\n")) {
    if (/^##\s/.test(r)) {
      out.push(cur);
      cur = { titolo: r.replace(/^##\s+/, ""), righe: [], punti: [] };
      continue;
    }
    if (/^- /.test(r)) cur.punti.push(r);
    if (!r.startsWith("|")) continue;
    const c = r.split("|").slice(1, -1).map((x) => x.trim());
    if (c.length < 4 || c[0] === "Senior" || /^-+$/.test(c[0])) continue;
    cur.righe.push(c);
  }
  out.push(cur);
  return out;
}

const S = sezioni(OKR);
const trova = (re) => S.find((s) => re.test(s.titolo));

test("i numeri ATTIVI sono al massimo cinque, e ognuno ha un obiettivo vero", () => {
  const attivi = trova(/^✅ ATTIVI/);
  assert.ok(attivi, "manca la sezione degli attivi");
  const obiettivi = attivi.righe.filter((c) => !/^AD \(su sé stessa\)/.test(c[0].replace(/^[^\w(]+/, "")));
  assert.ok(obiettivi.length >= 3 && obiettivi.length <= 5, `gli attivi devono essere 3-5, sono ${obiettivi.length}`);
  for (const c of obiettivi) assert.doesNotMatch(c[2], /^nessuno/i, `${c[0]} è fra gli attivi ma non ha un obiettivo`);
});

test("ogni altro reparto è dormiente: niente obiettivo finché una condizione non si avvera", () => {
  const dormienti = trova(/^💤 DORMIENTI/);
  assert.ok(dormienti && dormienti.righe.length > 100, "i dormienti devono esserci tutti");
  for (const c of dormienti.righe) assert.match(c[2], /^nessuno finché /, `${c[0]}: un dormiente con un obiettivo è una priorità travestita`);
  // Nessuna riga con un obiettivo fuori dalle due sezioni: è lì che rinascerebbero le duecento priorità.
  const fuori = S.filter((s) => !/^✅ ATTIVI|^💤 DORMIENTI/.test(s.titolo)).flatMap((s) => s.righe);
  assert.deepEqual(fuori.map((c) => c[0]), [], "righe con un obiettivo fuori dalle sezioni ATTIVI e DORMIENTI");
});

test("c'è la riga di quello che NON facciamo, e la proposta non decisa è dichiarata come tale", () => {
  const no = trova(/Dove NON giochiamo/);
  assert.ok(no && no.punti.length >= 3, "una strategia che non rifiuta niente non è una strategia");
  assert.ok(no.punti.some((p) => /PROPOSTA/.test(p)), "la scelta che non è in registro-fatti né in DECISIONI va dichiarata proposta");
});

test("«dormiente» soddisfa il guardiano del registro: ogni agente ha ancora la sua riga", () => {
  // La stessa regola di cervello/agent-registry-check.mjs (copertura KPI): il nome dell'agente, come
  // parola intera, da qualche parte nel file. L'AD è in deroga anche lì.
  // Gli agenti dell'ultimo commit: uno aggiunto adesso da un'altra corsia, senza la sua riga, è un
  // rosso del guardiano vero, non di questa prova (scorciatoia 17: non accusare i fratelli del lotto).
  let nomi;
  try {
    nomi = execFileSync("git", ["ls-tree", "--name-only", "HEAD", ".claude/agents/"], { cwd: REPO, encoding: "utf8" }).split("\n");
  } catch {
    nomi = readdirSync(join(REPO, ".claude/agents")).map((f) => `.claude/agents/${f}`);
  }
  const agenti = nomi.filter((f) => f.endsWith(".md")).map((f) => f.replace(/^.*\//, "").replace(/\.md$/, ""));
  assert.ok(agenti.length > 100, "la squadra si deve leggere");
  const senza = agenti.filter((n) => n !== "ad" && !new RegExp("\\b" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(OKR));
  assert.deepEqual(senza, [], "un reparto dormiente deve avere ancora la sua riga: il guardiano la pretende");
});
