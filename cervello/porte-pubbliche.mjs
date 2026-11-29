// porte-pubbliche.mjs — l'elenco, in UN posto solo, delle porte da cui un testo esce verso il pubblico
// e delle guardie che ognuna deve avere. Se una porta ne è priva, `node cervello/porte-pubbliche.mjs`
// esce con codice 1.
//
// Perché esiste: il controllo d'onestà sorvegliava la porta del Pannello e non quella dell'autopilota
// (due porte, una guardia sola). Nessuno teneva l'elenco «quali porte toccano il pubblico e quali
// guardie hanno»: ora c'è, ed è anche quello che l'autopilota consulta per sapere quali guardie
// applicare, quindi togliere una guardia dall'elenco la toglie davvero.
import { fileURLToPath } from "node:url";
import { giudica } from "./onesta-check.mjs";

// Le guardie che UNA porta verso il pubblico deve avere sempre.
export const GUARDIE_RICHIESTE = Object.freeze(["onesta", "consenso"]);

// Le guardie eseguibili da questa parte (le altre sono dichiarate dalla porta che le esegue).
export const GUARDIE_ESEGUIBILI = Object.freeze({
  // Il testo che sta per uscire passa dal controllo d'onestà. → { ok, motivo }
  onesta(voce) {
    const nome = `autopilot/${voce?.canale || "canale"}`;
    // L'oggetto EFFETTIVO, come lo calcola il publisher email: `subject`, e se manca il titolo della
    // voce. Prima la guardia guardava solo `subject`, e un titolo con un numero inventato usciva come
    // oggetto dell'email senza passare da qui. Solo per l'email: gli altri canali il titolo non lo
    // mandano fuori (è un'etichetta interna, «Post 2 di 10»), e controllarlo bloccherebbe per numeri
    // che nel post non ci sono.
    const email = String(voce?.canale || "").trim().toLowerCase() === "email";
    const oggetto = voce?.subject || (email ? voce?.titolo : "");
    const testo = [oggetto, voce?.testo].filter(Boolean).join("\n");
    const r = giudica(nome, testo);
    if (!r.violazioni.length) return { ok: true, motivo: "" };
    const motivo = r.violazioni.map((v) => `${v.tipo} (${(v.esempi || []).join(", ")})`).join("; ");
    return { ok: false, motivo: `controllo onestà: ${motivo}` };
  },
});

export const PORTE = Object.freeze([
  {
    id: "autopilot-publisher",
    descrizione: "lo scheduler dei contenuti (cervello/autopilot.mjs) che chiama i publisher dei canali",
    guardie: ["onesta", "consenso"],
  },
  {
    id: "pannello-mani",
    descrizione: "le azioni firmate dal Pannello (pannello/src/lib/mani.ts): email e canali esterni",
    guardie: ["onesta", "consenso"],
  },
]);

// Le porte che mancano di almeno una guardia richiesta: [{porta, mancano:[…]}].
export function porteSenzaGuardia(porte = PORTE, richieste = GUARDIE_RICHIESTE) {
  return porte
    .map((p) => ({ porta: p.id, mancano: richieste.filter((g) => !(p.guardie || []).includes(g)) }))
    .filter((x) => x.mancano.length);
}

// Applica alla voce le guardie ESEGUIBILI che la porta dichiara. Si ferma alla prima che nega.
export function applicaGuardie(idPorta, voce, porte = PORTE) {
  const porta = porte.find((p) => p.id === idPorta);
  if (!porta) return { ok: false, motivo: `porta sconosciuta "${idPorta}": fail-closed` };
  for (const g of porta.guardie || []) {
    const f = GUARDIE_ESEGUIBILI[g];
    if (!f) continue;
    const r = f(voce);
    if (!r.ok) return { ok: false, guardia: g, motivo: r.motivo };
  }
  return { ok: true, motivo: "" };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const male = porteSenzaGuardia();
  if (male.length) {
    for (const m of male) console.log(`ROSSO porta "${m.porta}": mancano le guardie ${m.mancano.join(", ")}`);
    process.exit(1);
  }
  console.log(`VERDE: ${PORTE.length} porte verso il pubblico, tutte con le guardie ${GUARDIE_RICHIESTE.join(" + ")}.`);
}
