// 💳 AR-128 — LA SENTINELLA DELLE CONTESTAZIONI CARTA (dispute Stripe).
//
// Una contestazione carta (chargeback) ha una scadenza rigida: se il venditore non risponde entro la
// data che fissa Stripe, perde i soldi per decorrenza dei termini, anche quando aveva ragione. La
// macchina aveva l'agente che sa rispondere (`.claude/agents/dispute.md`) ma nessun occhio che lo
// svegliasse: le sentinelle erano nate su ordini, payout, recensioni e carrelli.
//
// Cosa fa questo modulo, e cosa NON fa:
//   · con la chiave Stripe legge le contestazioni che aspettano una risposta e prepara l'evento che
//     la sentinella dei dati ACCODA all'agente dispute (lavoro di analisi: dossier prove + bozza);
//   · senza chiave dice «non configurato». Mai «sano»: zero contestazioni lette non è zero
//     contestazioni esistenti, è nessuno che ha guardato;
//   · con la chiave ma Stripe che non risponde dice «cieco», e anche quello è un evento;
//   · NON risponde mai a Stripe da solo. Rispondere a una contestazione è irreversibile: lo firma Nicola.
//
// 🟢 Sola lettura (una GET su /v1/disputes). La rete si passa da fuori (`fetchFn`), così la prova la
// esegue su una risposta finta e nessun test chiama Stripe davvero.

export const STATO_DISPUTE = {
  NON_CONFIGURATO: "non_configurato",
  SANO: "sano",
  ALLERTA: "allerta",
  CIECO: "cieco",
};

/** Gli stati Stripe in cui il venditore DEVE ancora rispondere: sono quelli con la scadenza. */
export const STATI_DA_RISPONDERE = new Set(["needs_response", "warning_needs_response"]);

/** Sotto questi giorni alla scadenza la contestazione è urgente e l'evento si riaccende una volta. */
export const GIORNI_URGENTE = 3;

const PAGINE_MAX = 5; // 5 × 100: oltre, la lettura è incompleta e non si può dire «nessuna aperta»

/**
 * Legge le contestazioni da Stripe. Torna sempre un oggetto, mai un'eccezione: chi chiama deve
 * poter distinguere «non configurato», «non ha risposto» e «ha risposto».
 */
export async function leggiDisputeStripe({ chiave, fetchFn = globalThis.fetch, timeoutMs = 10_000 } = {}) {
  const k = String(chiave ?? "").trim();
  if (!k) return { configurato: false };
  const tutte = [];
  let dopo = null;
  try {
    for (let pagina = 0; pagina < PAGINE_MAX; pagina++) {
      const url = `https://api.stripe.com/v1/disputes?limit=100${dopo ? `&starting_after=${encodeURIComponent(dopo)}` : ""}`;
      const r = await fetchFn(url, {
        headers: { Authorization: `Bearer ${k}` },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!r.ok) return { configurato: true, ok: false, errore: `HTTP ${r.status}` };
      const j = await r.json();
      if (!Array.isArray(j?.data)) return { configurato: true, ok: false, errore: "la risposta non porta l'elenco delle contestazioni" };
      tutte.push(...j.data);
      if (!j.has_more || j.data.length === 0) return { configurato: true, ok: true, dispute: tutte, incompleta: false };
      dopo = j.data[j.data.length - 1]?.id;
    }
    return { configurato: true, ok: true, dispute: tutte, incompleta: true };
  } catch (e) {
    return { configurato: true, ok: false, errore: String(e?.name || e?.message || e) };
  }
}

const dataIso = (sec) => (Number.isFinite(Number(sec)) && Number(sec) > 0 ? new Date(Number(sec) * 1000).toISOString().slice(0, 16).replace("T", " ") : null);

/**
 * LA DECISIONE. Pura: entra la lettura, esce lo stato con le contestazioni da rispondere.
 *
 * @param {{configurato?: boolean, ok?: boolean, errore?: string, dispute?: object[], incompleta?: boolean}} lettura
 */
export function statoDispute(lettura, { adessoMs = Date.now() } = {}) {
  if (!lettura || lettura.configurato !== true) {
    return {
      stato: STATO_DISPUTE.NON_CONFIGURATO,
      aperte: [],
      perche: "STRIPE_SECRET_KEY assente: le contestazioni carta non si possono leggere da qui. Non vuol dire «nessuna contestazione»: vuol dire che nessuno ha guardato.",
    };
  }
  if (lettura.ok !== true || !Array.isArray(lettura.dispute)) {
    return { stato: STATO_DISPUTE.CIECO, aperte: [], perche: `la chiave Stripe c'è ma la lettura delle contestazioni non è riuscita (${lettura.errore || "motivo non dichiarato"})` };
  }
  const aperte = lettura.dispute
    .filter((d) => STATI_DA_RISPONDERE.has(String(d?.status)))
    .map((d) => {
      const dueSec = Number(d?.evidence_details?.due_by);
      const giorni = Number.isFinite(dueSec) && dueSec > 0 ? Math.floor((dueSec * 1000 - adessoMs) / 86_400_000) : null;
      return {
        id: String(d?.id || "?"),
        importo_eur: Number.isFinite(Number(d?.amount)) ? Math.round(Number(d.amount)) / 100 : null,
        valuta: String(d?.currency || "eur").toUpperCase(),
        motivo: String(d?.reason || "non dichiarato"),
        scade: dataIso(dueSec),
        giorni_alla_scadenza: giorni,
        scaduta: Boolean(d?.evidence_details?.past_due) || (giorni !== null && giorni < 0),
        pagamento: d?.payment_intent || d?.charge || null,
      };
    })
    .sort((a, b) => (a.giorni_alla_scadenza ?? 9999) - (b.giorni_alla_scadenza ?? 9999));

  if (aperte.length) {
    return { stato: STATO_DISPUTE.ALLERTA, aperte, lette: lettura.dispute.length, perche: `${aperte.length} contestazioni carta aspettano una risposta` };
  }
  if (lettura.incompleta) {
    // Più contestazioni di quante ne legga in un colpo: fra quelle non lette ce ne può essere una
    // aperta. Dire «nessuna» sarebbe un verde comprato col limite di pagine.
    return { stato: STATO_DISPUTE.CIECO, aperte: [], perche: `ho letto ${lettura.dispute.length} contestazioni e Stripe dice che ce ne sono altre: non posso dire che nessuna aspetti una risposta` };
  }
  return { stato: STATO_DISPUTE.SANO, aperte: [], lette: lettura.dispute.length, perche: `${lettura.dispute.length} contestazioni lette su Stripe, nessuna aspetta una risposta` };
}

const giorniAVoce = (g) => (g === null ? "scadenza non letta" : g < 0 ? "scaduta" : g === 0 ? "scade oggi" : g === 1 ? "scade domani" : `mancano ${g} giorni`);

/**
 * Gli eventi per la sentinella dei dati. L'evento delle contestazioni aperte va all'agente
 * `dispute` come lavoro di ANALISI (mai un'azione), ed è rosso: soldi con una scadenza.
 * `ancheCard` chiede alla sentinella di metterlo anche in coda, perché la coda dei lavori senza un
 * esecutore acceso non è un canale che arrivi a Nicola.
 */
export function eventiDispute(stato) {
  if (!stato || typeof stato !== "object") return [];
  if (stato.stato === STATO_DISPUTE.ALLERTA && Array.isArray(stato.aperte) && stato.aperte.length) {
    const prima = stato.aperte[0];
    const urgente = stato.aperte.some((d) => d.giorni_alla_scadenza !== null && d.giorni_alla_scadenza <= GIORNI_URGENTE);
    const elenco = stato.aperte
      .map((d) => `${d.id}: ${d.importo_eur ?? "?"} ${d.valuta}, motivo «${d.motivo}», risposta entro il ${d.scade || "?"} (${giorniAVoce(d.giorni_alla_scadenza)})`)
      .join(" · ");
    const chi = stato.aperte.length === 1 ? "Un cliente contesta un pagamento con carta" : `${stato.aperte.length} clienti contestano un pagamento con carta`;
    return [
      {
        ambito: "azioni",
        chiave: "contestazione_carta",
        colore: "🔴",
        reparto: "dispute",
        dedupPersistente: true,
        ancheCard: true,
        titolo: `${chi}: si risponde entro il ${(prima.scade || "?").slice(0, 10)}`,
        // Stesse contestazioni = stesso evento. Quando una diventa urgente la firma cambia una volta
        // sola, così l'avviso torna quando mancano pochi giorni invece di tacere fino alla scadenza.
        firma: `${stato.aperte.map((d) => d.id).sort().join(",")}${urgente ? "|urgente" : ""}`,
        prompt: `Sentinella azioni 💼 — CONTESTAZIONE CARTA: ${elenco}. Per ognuna prepara il dossier delle prove (ordine, consegna, messaggi col cliente, ricevuta) e la bozza di risposta, e accodali in AZIONI-IN-ATTESA per la firma di Nicola PRIMA della scadenza. NON inviare niente a Stripe da solo: la risposta a una contestazione è irreversibile.`,
      },
    ];
  }
  if (stato.stato === STATO_DISPUTE.CIECO) {
    return [
      {
        ambito: "azioni",
        chiave: "dispute_cieco",
        colore: "🟡",
        reparto: "finanza",
        cooldownOre: 24,
        dedupPersistente: true,
        titolo: "Non riesco a leggere le contestazioni carta su Stripe",
        firma: "cieco",
        prompt: `Sentinella azioni 💼 — CONTESTAZIONI CIECHE: ${stato.perche}. Finché è così una contestazione può scadere senza che nessuno la veda. Controlla la chiave Stripe (permesso di lettura sulle dispute) e rilancia node cervello/sentinella-dati.mjs.`,
      },
    ];
  }
  return [];
}

// ─────────────────────────────────────────────────────────────────────────────
// IL PUNTO VIVO (collaudo dell'11/12, lente B). La sentinella dei dati la lanciava solo il timer del
// server, spento per sempre dal 24/11, e senza le chiavi della memoria esce prima di guardare Stripe:
// il sensore esisteva come codice ma non girava da nessuna parte. Adesso si lancia da solo, con
// un'uscita onesta anche senza chiavi, e lo esegue la visita della salute (cervello/salute.mjs,
// controllo «sensori.contestazioni»), che oggi gira nelle sessioni.
//
//   node cervello/dispute-stripe.mjs            → rapporto a voce
//   node cervello/dispute-stripe.mjs --json     → lo stato in JSON
//   node cervello/dispute-stripe.mjs --accoda   → se ci sono contestazioni aperte, la card in coda
//
// Uscita (AR-322): 0 = letto, nessuna aperta · 1 = contestazioni da rispondere · 2 = non ho potuto
// guardare (chiave assente o Stripe muto). Il 2 non è mai un verde.
// ─────────────────────────────────────────────────────────────────────────────

/** La marca che dice «questa card parla di queste contestazioni». */
export const marcaContestazioni = (firma) => `<!-- contestazione-carta:${String(firma).replace(/[^a-z0-9_,|-]/gi, "")} -->`;

/** Il codice d'uscita del comando, dallo stato. PURA. */
export function codiceDispute(stato) {
  if (stato?.stato === STATO_DISPUTE.SANO) return 0;
  if (stato?.stato === STATO_DISPUTE.ALLERTA) return 1;
  return 2;
}

/**
 * La coda con la card delle contestazioni. PURA: entra il testo della coda, esce il testo nuovo.
 * Una card per insieme di contestazioni (la firma dell'evento): se c'è già, non se ne scrive un'altra.
 * @returns {{ testo: string, azione: "nuova"|"invariata"|"niente" }}
 */
export function codaConContestazioni(testoCoda, stato, { numero, adesso = "" } = {}) {
  const coda = String(testoCoda || "");
  const [ev] = eventiDispute(stato).filter((e) => e.chiave === "contestazione_carta");
  if (!ev) return { testo: coda, azione: "niente" };
  const marca = marcaContestazioni(ev.firma);
  if (coda.includes(marca)) return { testo: coda, azione: "invariata" };
  const elenco = stato.aperte
    .map((d) => `- ${d.importo_eur ?? "?"} ${d.valuta}, motivo «${d.motivo}», da rispondere entro il ${d.scade || "?"} (${giorniAVoce(d.giorni_alla_scadenza)}). Riferimento Stripe: ${d.id}.`)
    .join("\n");
  const card = [
    marca,
    "",
    `### 🔴 #${numero} — ${ev.titolo} · ⏳ accodata ${adesso}`,
    "",
    `**Cosa cambia:** un cliente ha contestato il pagamento con la banca. Se non si risponde entro la data scritta sotto, i soldi tornano al cliente da soli, anche quando il negozio aveva ragione.`,
    "",
    elenco,
    "",
    `**Se va bene:** il senior dispute prepara per ognuna le prove (ordine, consegna, messaggi col cliente, ricevuta) e la bozza della risposta, e te le porta qui da firmare prima della scadenza. Nessuna risposta parte verso Stripe senza la tua firma.`,
    "",
    "**Nota tecnica:** difetto AR-128. La scrive `node cervello/dispute-stripe.mjs --accoda`, lanciato dalla visita della salute. Una card per gruppo di contestazioni: torna una seconda volta solo quando mancano 3 giorni o meno.",
    "- **Colore:** 🔴 (soldi con una scadenza)",
    "- **Reparto:** dispute",
    "- **Origine:** `{origine:dispute-stripe, difetti:AR-128}`",
    "",
    "---",
    "",
  ].join("\n");
  const punto = coda.indexOf("\n### ");
  const testo = punto < 0 ? `${coda}\n${card}` : `${coda.slice(0, punto)}\n${card}${coda.slice(punto)}`;
  return { testo, azione: "nuova" };
}

async function main(argv = process.argv.slice(2)) {
  const JSON_MODE = argv.includes("--json");
  // La chiave si legge dall'ambiente; sul server la porta cervello/vps/.env, che git-github.mjs carica.
  // Pigro apposta (AR-962): chi importa questo file per le funzioni pure non si trascina le chiavi.
  let chiaviServer = null;
  if (!process.env.STRIPE_SECRET_KEY) {
    try {
      await import("./git-github.mjs");
    } catch (e) {
      // Non è un verde: si dice, e lo stato resta quello che la chiave (assente) permette.
      chiaviServer = `il file delle chiavi del server non si è potuto caricare (${e?.message || e})`;
    }
  }
  const stato = statoDispute(await leggiDisputeStripe({ chiave: process.env.STRIPE_SECRET_KEY }));
  const out = { ...stato, coda: null, ...(chiaviServer ? { chiavi_server: chiaviServer } : {}) };
  if (chiaviServer) console.error(`⚠️  ${chiaviServer}`);

  if (argv.includes("--accoda") && stato.stato === STATO_DISPUTE.ALLERTA) {
    const { existsSync, readFileSync } = await import("node:fs");
    const { fileMemoria, fileMemoriaDaLeggere } = await import("./casa-memoria.mjs");
    const { scriviTestoAtomico } = await import("./scrivi-json.mjs");
    const { prossimoNumero } = await import("./pausa-coda.mjs");
    const { testoArchivioDi } = await import("./coda-e-archivio.mjs");
    const rel = process.env.DISPUTE_CODA_FILE || "MyCity-Vault/90-Memoria-AI/AZIONI-IN-ATTESA.md";
    const daLeggere = fileMemoriaDaLeggere(rel, { env: process.env, esiste: existsSync });
    const testoCoda = existsSync(daLeggere) ? readFileSync(daLeggere, "utf8") : "";
    let archivio;
    try {
      archivio = testoArchivioDi(daLeggere);
    } catch (e) {
      out.coda = `non scritta: l'archivio delle card non si legge (${e?.code ?? e?.message})`;
    }
    if (archivio !== undefined) {
      const adesso = new Date().toLocaleString("sv-SE", { timeZone: "Europe/Rome" }).slice(0, 16);
      const { testo, azione } = codaConContestazioni(testoCoda, stato, { numero: prossimoNumero(testoCoda, archivio), adesso });
      out.coda = azione === "nuova" ? (scriviTestoAtomico(fileMemoria(rel, { env: process.env }), testo) ? "nuova" : "non scritta: memoria in sola lettura") : azione;
    }
  }

  if (JSON_MODE) console.log(JSON.stringify(out, null, 2));
  else {
    const segno = { sano: "✅", allerta: "🔴", cieco: "⚪", non_configurato: "⚪" }[stato.stato] || "⚪";
    console.log(`${segno} contestazioni carta: ${stato.stato.replace("_", " ")} — ${stato.perche}`);
    for (const d of stato.aperte) console.log(`   · ${d.id}: ${d.importo_eur} ${d.valuta}, ${d.motivo}, entro il ${d.scade} (${giorniAVoce(d.giorni_alla_scadenza)})`);
    if (out.coda) console.log(`   card in coda: ${out.coda}`);
  }
  return codiceDispute(stato);
}

const lanciato = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (lanciato) main().then((c) => process.exit(c)).catch((e) => {
  console.error(`⚪ contestazioni carta: il controllo non è partito (${e?.message || e})`);
  process.exit(2);
});
