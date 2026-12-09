// La chat del «Worker» è tolta dal Pannello per sempre (node --test, nessuna rete).
//
// Perché: Nicola, 9/12/2026 — «elimina per sempre la chat del worker dal pannello». Il server del
// worker è spento per sempre dal 24/11/2026 (DECISIONI.md, voce 2026-11-24 21:19): la chat mandava
// lavori che nessuno eseguiva, e il bottone «Worker» restava lì a promettere una risposta che non
// sarebbe mai arrivata.
//
// Questa prova diventa ROSSA se la chat torna: il bottone flottante, la voce del menù, la barra di
// scrittura, l'area «assistente» nella navigazione. E prova anche il pezzo che deve restare vivo:
// un vecchio link o una vecchia cronologia che nomina «assistente» non deve aprire niente né
// lasciare la pagina vuota — porta alla Home.
//
// Non tocca: «Parla con questa casella» (ParlaCasella), la chat delle caselle in Lavori
// (ChatCasella) e la pillola di stato «Worker ON / Worker spento» in testata, che è lo stato del
// server e non la chat.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const QUI = dirname(fileURLToPath(import.meta.url));
const SRC = join(QUI, "..", "..", "pannello", "src");
const leggi = (rel) => readFileSync(join(SRC, rel), "utf8");
const PAGINA = leggi("app/page.tsx");

/** Tutti i sorgenti del Pannello (.ts/.tsx), per cercare chi importa ancora la barra della chat. */
function sorgenti(dir = SRC) {
  const out = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) out.push(...sorgenti(p));
    else if (/\.(ts|tsx)$/.test(nome)) out.push(p);
  }
  return out;
}

test("il bottone flottante «Apri il Worker» non esiste più", () => {
  assert.doesNotMatch(PAGINA, /aria-label="Apri il Worker"/, "il bottone in basso a destra è tornato");
});

test("nel menù laterale non c'è una voce con id «assistente»", () => {
  assert.doesNotMatch(PAGINA, /\{\s*id:\s*"assistente"/, "la voce «Worker» del menù è tornata");
  assert.doesNotMatch(PAGINA, /\|\s*"assistente"/, "il tipo delle viste della pagina conosce ancora «assistente»");
  assert.doesNotMatch(PAGINA, /vista === "assistente"/, "la vista intera della chat è tornata");
});

test("la barra di scrittura della chat è sparita: niente file, niente import", () => {
  assert.equal(existsSync(join(SRC, "components", "BarraScritturaChat.tsx")), false, "components/BarraScritturaChat.tsx esiste di nuovo");
  assert.doesNotMatch(PAGINA, /BarraScritturaChat/, "page.tsx importa ancora la barra della chat");
  const chiImporta = sorgenti()
    .filter((p) => /from\s+["']@\/components\/BarraScritturaChat["']/.test(readFileSync(p, "utf8")))
    .map((p) => p.slice(SRC.length + 1));
  assert.deepEqual(chiImporta, [], `qualcuno importa ancora la barra della chat: ${chiImporta.join(", ")}`);
});

test("la navigazione non conosce più l'area «assistente» (lib/nav.ts)", async () => {
  const nav = leggi("lib/nav.ts");
  assert.doesNotMatch(nav, /assistente/, "lib/nav.ts nomina ancora «assistente»");
  // Il comportamento, non solo il testo: un link `#assistente` o `?a=assistente` non porta da
  // nessuna parte riconoscibile, quindi il Pannello non muove niente.
  const N = await import(join(SRC, "lib", "nav.ts"));
  assert.equal(N.AREE_NOTE.assistente, undefined, "AREE_NOTE ha ancora la voce «assistente»");
  assert.equal(N.destinazioneDaHash("#assistente"), null, "un vecchio link #assistente porta ancora da qualche parte");
  assert.equal(N.destinazioneDaHash("assistente/chat"), null, "un vecchio link assistente/chat porta ancora da qualche parte");
  assert.ok(N.destinazioneDaHash("#lavori"), "controprova: un'area vera continua ad atterrare");
});

test("una vista sconosciuta (un vecchio «assistente») porta alla Home invece di aprire la chat", () => {
  // Da cronologia, da localStorage o da un evento «mycity:vai»: le due porte d'ingresso devono
  // avere la rete che manda alla Home, e nessuna deve aprire niente.
  const reti = PAGINA.match(/!AREE_NOTE\[(?:v|det\.vista)\]\)\s*\{?\s*setVista\("plancia"\)/g) || [];
  assert.equal(reti.length, 2, `servono due reti verso la Home (ripristino + evento), trovate ${reti.length}`);
  assert.doesNotMatch(PAGINA, /apriWorkerPopup|chiudiWorker|workerFull|chatFluttuante/, "resta un pezzo della chat del Worker");
});

test("nessuna scritta a schermo promette l'elenco «Conversazioni», che stava nella chat tolta (AR-1437)", () => {
  // La chat dentro le caselle diceva «salvata in Conversazioni» dopo l'invio: l'unico elenco con quel
  // nome era nella chat del Worker. Si guardano i testi fra i tag (quello che Nicola legge), non i
  // commenti: un commento vecchio non promette niente a nessuno.
  const senzaCommenti = (s) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const promesse = sorgenti()
    .filter((p) => p.endsWith(".tsx"))
    .filter((p) => />[^<>{}]*\bin Conversazioni\b[^<>{}]*</.test(senzaCommenti(readFileSync(p, "utf8"))))
    .map((p) => p.slice(SRC.length + 1));
  assert.deepEqual(promesse, [], `promettono ancora l'elenco Conversazioni: ${promesse.join(", ")}`);
});
