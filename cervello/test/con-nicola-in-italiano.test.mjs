#!/usr/bin/env node
// L-2026-1205-08 — con Nicola sempre in italiano. Freno firmato da Nicola il 5/12/2026 sera («Fai partire i 6 freni»).
//
// IL CASO VERO. Nella notte fra il 4 e il 5/12, durante il lancio delle clip video, i messaggi a Nicola
// sono usciti in inglese. Il 5/12 alle 07:39 gli è arrivato «Il punto adesso» scritto tutto in inglese
// (è il primo testo qui sotto, copiato dalla trascrizione). Alle 07:40 ha risposto «Parla in italiano».
// La causa: venivo da rapporti di agenti scritti in inglese, e la lingua si trascina.
//
// Il freno è la regola `inglese` di `si-capisce.mjs`. Questa prova diventa rossa se la regola sparisce,
// se smette di contare le paroline inglesi, o se comincia ad accusare l'italiano con dentro le parole
// tecniche che Nicola sta imparando: un freno che accusa a torto viene spento entro il giorno.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  misura,
  frasiInInglese,
  parteDiNicola,
  parolineDellaFrase,
  COPERTURA,
  PAROLINE_INGLESI,
  PAROLINE_ITALIANE,
  PAROLINE_INGLESI_ROSSO,
  INGLESI_PER_ITALIANA,
} from "../si-capisce.mjs";

const QUI = dirname(fileURLToPath(import.meta.url));
const REPO = join(QUI, "..", "..");

const casi = [];
const prova = (nome, fn) => {
  try {
    fn();
    casi.push({ nome, ok: true });
  } catch (e) {
    casi.push({ nome, ok: false, err: e.message });
  }
};
const inglese = (t) => misura(t).problemi.filter((p) => p.tipo === "inglese");

// ── I testi veri della sessione delle clip, copiati dalla trascrizione ───────────────────────────

/** 5/12 07:39 — il messaggio a cui Nicola ha risposto «Parla in italiano». */
const PUNTO_IN_INGLESE = `**Il punto adesso**

**Fatto.** I made half of it. The video for the shops with the most human voice has been finished since yesterday at 20:09, and I've just sent it to you again. It's made from still images that move, the way it was before.

**In corso.** Nothing. The version with the real clips (the video pieces generated on the rented card) doesn't exist yet. Last night the third attempt stopped after three minutes. The rented card was missing the compiler, the program that turns the code into instructions for the machine. I've prepared the fix, and an independent checker confirmed it holds.

**Tocca a te.** Tell me whether I should make the fourth attempt with the real clips. As I promised, I won't start again without your yes. If it stops right away, it costs about 5 cents. If it makes all the clips, it costs at most 2.55 $. So far I've spent 0.37 $ of your 3 $.

**Quando vuoi.** If the video you just received is enough, you can use it now and we'll do the real clips later.

**Cosa non ho verificato**

The fix hasn't been tried on a real card yet. I don't know how long the real-clip video takes until the card runs to the end.`;

/** 4/12 23:47 — il primo messaggio della notte uscito in inglese. */
const PRIMO_DELLA_NOTTE = "The CI red is closed and pushed. Now I'm reading the collaudo's exact recipe for the 0.20 $ test.";

/** 5/12 15:27 — sette ore dopo la richiesta: una riga inglese in cima, il resto in italiano. */
const MISTO = `Nicola, I've sent you the corrected video: 28.6 seconds. Only the delivery scene is left to redo, and for that I need your yes.

**Il punto adesso**

**Fatto.** I due giudici avevano bocciato il primo video. Ho corretto tutto quello che si sistemava col montaggio, senza spendere.`;

/** 4/12 12:35 — un messaggio italiano vero della stessa sessione, con commit, ramo, test e PR dentro. */
const ITALIANO_TECNICO = `Il lavoro è salvato in un commit sul ramo, ma non ancora spinto su GitHub. Mancano tre risposte che stanno arrivando da sole: tutti i test della macchina, il collaudo indipendente del programma che misura i reel e la ricerca sui generatori video migliori, come Higgsfield. Quando arrivano le metto dentro, apro la PR e ti scrivo il riepilogo.`;

// ── Il rosso: l'inglese vero ──────────────────────────────────────────────────────────────────────

prova("il «Il punto adesso» delle 07:39, quello del «Parla in italiano», è rosso", () => {
  const r = inglese(PUNTO_IN_INGLESE);
  assert.ok(r.length >= 5, `attese almeno 5 frasi inglesi, trovate ${r.length}`);
});

prova("il primo messaggio inglese della notte è rosso, anche se è di due righe", () => {
  assert.ok(inglese(PRIMO_DELLA_NOTTE).length >= 1, "una riga in inglese è già un messaggio in inglese");
});

prova("una sola riga inglese in cima a un messaggio italiano è rossa, ed è indicata quella", () => {
  const r = inglese(MISTO);
  assert.ok(r.length >= 1, "la prima riga è inglese");
  assert.ok(r.every((p) => p.riga === 1), `le accuse devono stare sulla riga 1, non sull'italiano: ${JSON.stringify(r.map((p) => p.riga))}`);
  assert.ok(r.some((p) => /I've sent you/.test(p.frase)), "il verdetto deve dire quale frase riscrivere");
});

prova("«I» a metà frase è inglese; «I» a inizio frase è l'articolo italiano", () => {
  assert.equal(parolineDellaFrase("Ieri sera tardi I went home").inglesi, 1, "la «I» a metà frase è «io»");
  assert.equal(parolineDellaFrase("I negozi aprono alle nove e chiudono tardi").inglesi, 0, "«I negozi» è italiano");
});

// ── Il verde: l'italiano con le parole tecniche, e quello che non è prosa ────────────────────────

prova("un messaggio italiano vero con commit, ramo, test, reel e PR passa: Nicola quelle parole le sta imparando", () => {
  assert.deepEqual(inglese(ITALIANO_TECNICO), []);
});

prova("le parole del glossario dentro una frase italiana non sono inglese", () => {
  const t = "Il deploy è partito dopo il merge del branch, il webhook ha risposto e il rollback non è servito: la pipeline è verde.";
  assert.deepEqual(inglese(t), []);
});

prova("un'espressione inglese dentro una frase italiana passa: «un nice to have di igiene»", () => {
  // Trovata nel corpus vero (Storico di AZIONI-IN-ATTESA): due paroline inglesi, quattro italiane.
  const t = "Il PAT read only dedicato resta un nice to have di igiene (least privilege), non un'urgenza.";
  assert.deepEqual(inglese(t), []);
});

// Ogni esclusione si prova DA SOLA, con frasi quasi senza paroline italiane: altrimenti la protezione la
// fa il rapporto con l'italiano, e togliere l'esclusione resterebbe verde (scorciatoie-note.md, n. 39).

prova("i nomi propri con la maiuscola a metà frase non sono frasi inglesi", () => {
  // Dalla Biblioteca del vault: il titolo di un libro, citato senza virgolette.
  const t = "Letto in biblioteca: Your Boss Is an Algorithm, Aloisi e De Stefano, Hart 2022.";
  assert.deepEqual(inglese(t), []);
});

prova("i domini non sono inglese: il «.it» di piacenzasera.it non è «it»", () => {
  assert.deepEqual(inglese("Fonti: comune.piacenza.it, piacenzasera.it, ilpiacenza.it, liberta.it."), []);
});

prova("i nomi di colonna non sono inglese: created_at non è «created at»", () => {
  assert.deepEqual(inglese("Colonne vuote: created_at, delivered_at, is_approved, paid_at."), []);
});

prova("le parole dell'SQL in maiuscolo non sono inglese", () => {
  assert.deepEqual(inglese("Filtro: WHERE max_uses IS NULL OR uses_count IS NOT NULL AND role = 1."), []);
});

prova("il codice fra apici non è inglese", () => {
  assert.deepEqual(inglese("Comando: `if this is the one then it will run`."), []);
});

prova("il codice, gli indirizzi, le citazioni e i dettagli tecnici restano fuori", () => {
  const t = [
    "Ho letto la guida e la regola regge.",
    "",
    "```",
    "The deploy is ready and the tests are green, we can merge it now.",
    "```",
    "",
    "Il comando è `if this is the one then it will run` e lo lancio io.",
    "La pagina https://example.com/the-way-it-is-and-will-be dice il resto.",
    "La guida scrive «The more high level you get the fewer tests you should have», e ha ragione.",
    "",
    "## Dettagli tecnici",
    "The fix is in the branch and it will be merged after the review is done.",
  ].join("\n");
  assert.deepEqual(inglese(t), []);
});

// ── Ogni esclusione con la sua prova (collaudo del 5/12: tre non ne avevano una) ─────────────────────

prova("un indirizzo da solo resta fuori, anche senza trattini e con un dominio che la regola non conosce", () => {
  // La frase deve avere almeno 4 parole fuori dall'indirizzo, altrimenti è scartata prima di contare.
  assert.deepEqual(inglese("Vedi la pagina https://example.fr/the/page/is/for/you/and/the/team per i dettagli."), []);
});

prova("una citazione fra virgolette dritte resta fuori", () => {
  assert.deepEqual(inglese('Lui ha scritto "the tests are green and the branch is ready for the merge" stamattina.'), []);
});

prova("una citazione fra caporali resta fuori", () => {
  assert.deepEqual(inglese("Lui ha scritto «the tests are green and the branch is ready for the merge» stamattina."), []);
});

prova("una citazione fra virgolette curve resta fuori", () => {
  assert.deepEqual(inglese("Lui ha scritto “the tests are green and the branch is ready for the merge” stamattina."), []);
});

prova("le parole col trattino sono un termine solo: «end-to-end», «out-of-the-box», «state-of-the-art»", () => {
  assert.deepEqual(inglese("Approccio end-to-end, out-of-the-box, state-of-the-art."), []);
});

prova("«**Dettagli tecnici**» in grassetto, da solo sulla riga, chiude la parte di Nicola come il titolo", () => {
  // 20 volte su 26 nella chat del 4-5/12 i dettagli tecnici cominciavano così.
  const sopra = ["**Fatto.** Il video del fornaio è pronto e te l'ho mandato su Telegram alle 21:40.", ""];
  const inglesi = "- Rapporto del collaudatore: all checks pass and the old judge is not used anymore.";
  assert.deepEqual(inglese([...sopra, "**Dettagli tecnici**", inglesi].join("\n")), []);
  assert.deepEqual(inglese([...sopra, "**Dettagli tecnici:**", inglesi].join("\n")), []);
  // In mezzo a una riga è prosa: sotto si misura ancora.
  assert.equal(inglese([...sopra, "**Dettagli tecnici.** The fix is in the branch and it will be merged after the review."].join("\n")).length, 1);
});

prova("sopra il grassetto, dollari e secondi sono fatti: niente «sostanza nascosta»; un orario da solo no", () => {
  // Il messaggio delle 21:15 del 4/12, accorciato. Col grassetto che vale come riga, la regola della
  // sostanza nascosta ha cominciato a guardare la chat, e non vedeva i dollari né i secondi.
  const t = [
    "**Fatto.** Ho misurato quanto è costato finora il video dei negozi.",
    "Il credito su vast.ai è 22,65 $, lo stesso delle 18:37. Il video dura 29 secondi.",
    "",
    "**Dettagli tecnici**",
    "- saldo letto dalla pagina del conto",
    "- nessuna scheda accesa",
    "- voci: credito finito",
    "- montaggio salvato",
  ].join("\n");
  assert.deepEqual(misura(t).problemi.filter((p) => p.tipo === "sostanza-nascosta"), []);
  // L'orario da solo invece no: quasi ogni messaggio ne ha uno (secondo collaudo, 6/12).
  const soloOrario = ["Fatto alle 21:30: ho sistemato tutto.", "", "**Dettagli tecnici**", "- uno", "- due", "- tre", "- quattro"].join("\n");
  assert.equal(misura(soloOrario).problemi.filter((p) => p.tipo === "sostanza-nascosta").length, 1);
});

prova("in un registro a voci il grassetto vale fino al titolo dopo, non fino in fondo al file", () => {
  // Il caso di RITMO.md: una voce per sera, ognuna coi suoi «**Dettagli tecnici**». Tagliare al primo
  // toglieva dal controllo tutte le voci dopo la prima.
  const t = [
    "## Report della sera · 2026-07-13 21:10",
    "La giornata è andata bene.",
    "**Dettagli tecnici**",
    "- The worker was restarted and the chat is back.",
    "## Report della sera · 2026-07-14 21:10",
    "Il forno era chiuso.",
    "The order was not delivered and the shop is closed.",
    "**Dettagli tecnici**",
    "- The fix is in the branch and it will be merged after the review.",
  ].join("\n");
  assert.deepEqual(frasiInInglese(t).map((e) => e.riga), [7]);
});

// ── Il rapporto con l'italiano e il numero di riga ───────────────────────────────────────────────

prova("una frase con 7 paroline inglesi e 3 italiane è inglese: il rapporto è 2, non di più", () => {
  const f = "Ho visto nel log che the tests are green and the branch is ready for the merge.";
  assert.deepEqual(parolineDellaFrase(f), { inglesi: 7, italiane: 3 });
  assert.equal(inglese(f).length, 1, "con un rapporto di 3 o 5 questa frase passerebbe");
});

prova("«e», «su», «tra», «o» contano fra le paroline italiane; «per» e «come» no, perché sono anche inglesi", () => {
  for (const p of ["e", "su", "tra", "o"]) assert.ok(PAROLINE_ITALIANE.has(p), p);
  // Le due frasi inglesi che passavano al secondo collaudo, quando «per» contava come italiana.
  assert.equal(inglese("The card is billed per hour, per scene and per attempt.").length, 1);
  assert.equal(inglese("Use the cheaper card, the one that is billed per hour.").length, 1);
});

prova("il numero di riga porta alla frase giusta, anche quando due frasi cominciano allo stesso modo", () => {
  const t = [
    "Titolo",
    "",
    "Riga tre italiana.",
    "",
    "Altro.",
    "The tests are green and the branch is ready for the review.",
    "",
    "Ancora.",
    "The tests are green and the branch is ready for the merge.",
  ].join("\n");
  assert.deepEqual(
    frasiInInglese(t).map((e) => e.riga),
    [6, 9],
  );
  const conRecinto = ["Prima.", "```", "codice", "```", "The tests are green and the branch is ready."].join("\n");
  assert.deepEqual(frasiInInglese(conRecinto).map((e) => e.riga), [5], "un recinto di codice non sposta la riga");
});

// ── La regola si vede e dichiara cosa non vede ───────────────────────────────────────────────────

prova("la regola dichiara cosa guarda e cosa NON può vedere", () => {
  assert.ok(COPERTURA.inglese?.unita && COPERTURA.inglese?.cieco, "manca la dichiarazione di copertura");
});

prova("le soglie sono quelle tarate il 5/12: abbassarle accusa l'italiano, alzarle lascia passare l'inglese", () => {
  // Tarate sulla chat vera (402 messaggi) e sui 1.390 testi del vault. Cambiarle è legittimo, ma
  // deve essere un gesto visibile: questa prova diventa rossa e chi la aggiorna lo scrive nel commit.
  assert.equal(PAROLINE_INGLESI_ROSSO, 3);
  assert.equal(INGLESI_PER_ITALIANA, 2);
  for (const p of ["the", "and", "is", "of", "to", "with", "that", "you", "i'm", "i've"]) {
    assert.ok(PAROLINE_INGLESI.has(p), `«${p}» tolta dalle paroline: l'elenco si svuota in silenzio`);
  }
});

prova("il caso peggiore resta veloce: 100 KB senza spazi non bloccano il controllo", () => {
  // La prima stesura cercava i domini con un'espressione sul testo intero: 100 KB di «a.a.a.» costavano
  // 20,5 secondi (misurato il 5/12). Dopo la cura stanno sotto i 120 millesimi. Il limite è largo
  // apposta, perché la CI può essere più lenta: serve a vedere il ritorno dell'errore, non a cronometrare.
  const inizio = Date.now();
  for (const t of ["a.".repeat(50000) + "!", "x_".repeat(50000), "a@".repeat(50000), "[".repeat(100000)]) frasiInInglese(t);
  const ms = Date.now() - inizio;
  assert.ok(ms < 3000, `quattro testi da 100 KB in ${ms} ms: un'espressione torna indietro un carattere alla volta`);
});

prova("il grassetto seguito da 100.000 spazi e 600 KB di inglese restano veloci", () => {
  // Secondo collaudo, 6/12: il grassetto con due `\s*` di fila costava 30 secondi, il numero di riga
  // contato da zero a ogni frase 12,7 secondi. Dopo stanno sotto i 250 millesimi.
  let inizio = Date.now();
  parteDiNicola("**Dettagli tecnici" + " ".repeat(100000) + "x");
  assert.ok(Date.now() - inizio < 3000, `grassetto più spazi in ${Date.now() - inizio} ms`);
  inizio = Date.now();
  frasiInInglese("The card is still loading the programs and the job is not ready yet. ".repeat(9000));
  assert.ok(Date.now() - inizio < 3000, `600 KB di inglese in ${Date.now() - inizio} ms: il numero di riga riparte da zero`);
});

prova("il comando stampa la regola ed esce 1 sul messaggio delle 07:39", () => {
  const dir = mkdtempSync(join(tmpdir(), "in-italiano-"));
  try {
    const f = join(dir, "messaggio.md");
    writeFileSync(f, PUNTO_IN_INGLESE);
    const r = spawnSync(process.execPath, [join(REPO, "cervello/si-capisce.mjs"), f], {
      encoding: "utf8",
      env: { ...process.env, RADICE_REPO: REPO },
    });
    assert.equal(r.status, 1, `atteso 1 (va riscritto), uscito ${r.status}\n${r.stdout}`);
    assert.match(r.stdout, /frasi in inglese/, "il rosso deve dire che è inglese, non un motivo qualsiasi");
    assert.match(r.stdout, /I made half of it|The video for the shops/, "deve indicare la frase");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const rotte = casi.filter((c) => !c.ok);
for (const c of casi) console.log(`${c.ok ? "✅" : "❌"} ${c.nome}${c.ok ? "" : `\n     ${c.err}`}`);
console.log(`\n${casi.length - rotte.length}/${casi.length} prove passate`);
process.exit(rotte.length ? 1 : 0);
