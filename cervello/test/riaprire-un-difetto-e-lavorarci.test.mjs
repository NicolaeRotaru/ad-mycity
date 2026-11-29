#!/usr/bin/env node
// 🔁 Riaprire un difetto è lavorarci: il cancello deve accorgersene.
//
// LA RADICE. `difettiToccati` in `cervello/cancello-lotto.mjs` guardava un campo solo — `verifica` —
// perché per molti lotti un lotto si riconosceva dalle prove che scriveva. Poi il lotto 44 ha fatto
// la cosa più onesta che si potesse fare: ha RIAPERTO due difetti che dopo il merge si erano chiusi
// da soli (AR-693 e AR-684), mettendoci sopra `chiusura: "bloccata"` col motivo scritto. Le loro
// prove andavano bene e non sono state toccate.
//
// Risultato: «zero difetti toccati» mentre il cantiere era cambiato → il cancello si dichiarava
// cieco sul passo delle mutazioni → exit 2 → in CI il 2 blocca. Cioè il lavoro più onesto del lotto
// era esattamente quello che non riusciva a passare, e il messaggio dava la colpa a un «clone
// superficiale» che non c'entrava niente (`fetch-depth: 0` era già impostato da mesi).
//
// LA CURA: l'impronta di una scheda sono i tre campi che un lotto può cambiare — `verifica`,
// `stato`, `chiusura`. Non è un elenco più lungo per sicurezza: sono le tre cose che significano
// «ho lavorato su questa scheda», e ognuna ha il suo caso qui sotto.
//
// NON-VACUITÀ (eseguita): riportando `CAMPI_DEL_LOTTO` a `["verifica"]`, i casi ② e ③ diventano
// ROSSI — che è precisamente il buco per cui la CI della PR #738 era rossa.

import assert from "node:assert/strict";

import { difettiToccati, proveScritteDalLotto } from "../cancello-lotto.mjs";

const casi = [];
const prova = (nome, fn) => {
  try {
    fn();
    casi.push({ nome, ok: true });
  } catch (e) {
    casi.push({ nome, ok: false, err: (e.message || String(e)).split("\n")[0] });
  }
};

const prima = {
  difetti: [
    { id: "AR-1", stato: "chiuso", verifica: { tipo: "comando", comando: "node x.mjs" } },
    { id: "AR-2", stato: "aperto", verifica: { tipo: "umano" } },
    { id: "AR-3", stato: "chiuso", verifica: { tipo: "comando", comando: "node y.mjs" } },
  ],
};
const conModifica = (id, campi) => ({
  difetti: prima.difetti.map((d) => (d.id === id ? { ...d, ...campi } : { ...d })),
});

prova("① una prova cambiata è ancora un difetto toccato (quello che il metro già vedeva)", () => {
  const t = difettiToccati(conModifica("AR-1", { verifica: { tipo: "comando", comando: "node z.mjs" } }), prima);
  assert.deepEqual(t, ["AR-1"]);
});

prova("② RIAPRIRE un difetto è lavorarci, anche se la prova resta quella", () => {
  const t = difettiToccati(conModifica("AR-1", { stato: "aperto" }), prima);
  assert.deepEqual(t, ["AR-1"], "e' il caso di AR-693 e AR-684: prova intatta, difetto riaperto");
});

prova("③ BLOCCARE la chiusura è lavorarci: è una decisione, non un dettaglio", () => {
  const t = difettiToccati(conModifica("AR-2", { chiusura: "bloccata" }), prima);
  assert.deepEqual(t, ["AR-2"]);
});

prova("③bis DICHIARARE UN SINTOMO è lavorarci: è la prima volta che qualcuno chiede a quella scheda se è ancora vera", () => {
  // 16/8, lotto 45, TERZA volta che questa stessa forma torna. Quattro schede hanno ricevuto la
  // misura che dice se il difetto si riproduce ancora; nessuna `verifica` toccata, perché quelle
  // restavano com'erano. Di nuovo «zero difetti toccati» col cantiere cambiato, di nuovo ⚪, di
  // nuovo exit 2 e CI rossa sulla PR #742 — e di nuovo col messaggio che dava la colpa al clone
  // superficiale, che non c'entrava niente nemmeno stavolta.
  const t = difettiToccati(
    conModifica("AR-2", { sintomo: { misura: "node cervello/salute.mjs --conta", rotto_se: { ">=": 1 }, alla_nascita: 3 } }),
    prima,
  );
  assert.deepEqual(t, ["AR-2"], "un sintomo dichiarato è lavoro sulla scheda: senza, il banco delle mutazioni si acceca");
});

prova("④ una scheda NUOVA risulta toccata", () => {
  const dopo = { difetti: [...prima.difetti.map((d) => ({ ...d })), { id: "AR-9", stato: "aperto" }] };
  assert.deepEqual(difettiToccati(dopo, prima), ["AR-9"]);
});

prova("⑤ se non è cambiato niente, non è toccato niente: il metro non grida a vuoto", () => {
  assert.deepEqual(difettiToccati({ difetti: prima.difetti.map((d) => ({ ...d })) }, prima), []);
});

prova("⑥ un campo che NON è del lotto non fa scattare niente (la nota, il titolo)", () => {
  const t = difettiToccati(conModifica("AR-3", { nota_fix: "riscritta", titolo: "altro titolo" }), prima);
  assert.deepEqual(t, [], "altrimenti ogni ritocco di prosa entrerebbe nel banco delle mutazioni");
});

prova("⑪ un campo di lavoro NATO DOPO è visibile da subito: il rinvio tolto, l'indirizzo scritto (AR-756)", () => {
  // 29/11, quarta volta della stessa forma: Nicola fa togliere il rinvio del 5/11 da 123 schede e
  // scrivere dove stanno 20 voci. Nessuno dei quattro campi dell'elenco chiuso cambia, quindi il
  // metro di prima vedeva «zero difetti toccati» col cantiere cambiato, e la CI usciva 2.
  const conRinvio = { difetti: prima.difetti.map((d) => (d.id === "AR-2" ? { ...d, ripresa: "rimandato da Nicola" } : { ...d })) };
  const tolto = { difetti: conRinvio.difetti.map((d) => (d.id === "AR-2" ? { ...prima.difetti[1], ripresa_tolta: { era: d.ripresa } } : { ...d })) };
  assert.deepEqual(difettiToccati(tolto, conRinvio), ["AR-2"], "togliere un rinvio è riaprire il lavoro su quella scheda");
  assert.deepEqual(difettiToccati(conModifica("AR-3", { dove: "cervello/x.mjs" }), prima), ["AR-3"], "dire dove sta un difetto è lavorarci");
  assert.deepEqual(difettiToccati(conModifica("AR-1", { campo_di_domani: 1 }), prima), ["AR-1"], "un campo che ancora non esiste non deve aspettare che qualcuno lo aggiunga a un elenco");
});

prova("⑫ ma i campi di prosa restano fuori: note, timbri e fonti non sono lavoro sulla scheda", () => {
  const t = difettiToccati(conModifica("AR-3", { nota: "x", nota_timbro: "y", impatto_crescita_nota: "z", chiuso_il_fonte: "w", lezione: "v", timbro_ricostruito: true }), prima);
  assert.deepEqual(t, [], "altrimenti il server, che riscrive le note a ogni giro, accenderebbe il banco delle mutazioni su tutto");
});

prova("⑦ senza un termine di paragone il metro dice «non lo so», non «niente»", () => {
  assert.equal(difettiToccati(prima, null), null, "un vuoto qui verrebbe letto come «nessun difetto toccato»");
});

// ── ⑧-⑩ «ci ho lavorato» e «ho scritto io questa prova» sono due domande diverse ──
//
// 16/8, mezz'ora dopo aver aggiunto `sintomo` ai campi del lotto: il metro ha ricominciato a vedere
// le schede toccate, e la regola del blocco duro `prova-con-or` è scattata su AR-190 e AR-192
// dicendo «una prova NUOVA con un OR dentro». Quelle due prove erano identiche a origin/main,
// carattere per carattere. Il lotto aveva dichiarato il loro SINTOMO, non riscritto la loro prova —
// e si è visto imputare il debito di qualcun altro, di mesi prima.

prova("⑧ dichiarare un sintomo NON rende tua la prova che trovi su quella scheda", () => {
  const dopo = conModifica("AR-1", { sintomo: { misura: "node x.mjs", rotto_se: { ">=": 1 }, alla_nascita: 2 } });
  assert.deepEqual(difettiToccati(dopo, prima), ["AR-1"], "ci hai lavorato: le mutazioni devono girare");
  assert.deepEqual(proveScritteDalLotto(dopo, prima), [], "ma la prova è di chi l'ha scritta, e non sei tu");
});

prova("⑨ se invece la prova l'hai cambiata davvero, è tua e la rispondi", () => {
  const dopo = conModifica("AR-1", { verifica: { tipo: "comando", comando: "node nuovo.mjs" } });
  assert.deepEqual(proveScritteDalLotto(dopo, prima), ["AR-1"]);
});

prova("⑩ e una scheda NUOVA porta con sé la sua prova", () => {
  const dopo = { difetti: [...prima.difetti, { id: "AR-9", stato: "aperto", verifica: { tipo: "umano" } }] };
  assert.deepEqual(proveScritteDalLotto(dopo, prima), ["AR-9"]);
  assert.equal(proveScritteDalLotto(prima, null), null, "senza paragone si dice «non lo so», non «nessuna»");
});

let falliti = 0;
for (const c of casi) {
  console.log(`${c.ok ? "  ok" : "not ok"} - ${c.nome}${c.ok ? "" : `\n      ${c.err}`}`);
  if (!c.ok) falliti++;
}
console.log(`# pass ${casi.length - falliti}\n# fail ${falliti}`);
process.exit(falliti ? 1 : 0);
