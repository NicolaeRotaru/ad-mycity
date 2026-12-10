/**
 * LE RISPOSTE DELLA SQUADRA, LETTE DA UNA MACCHINA — cosa c'è dentro una risposta, senza leggerla tutta.
 *
 * Nicola, 9/12/2026: «migliora l'ufficio… devo poter fare cose magiche». Le risposte dei compiti sono lunghe
 * (da 8.000 a 20.000 caratteri il 9/12) e seguono quasi sempre lo stesso schema, «Il punto adesso»: Fatto · In corso ·
 * Tocca a te · Quando vuoi, a volte con un «In breve:» in testa. La pagina mostrava il primo pezzo del testo, cioè
 * l'intestazione («IL PUNTO ADESSO Fatto:»), e diceva «Fatto» anche quando dentro c'era una decisione per Nicola
 * (radiografia del 9/12, migliorie 2 e 3). Qui:
 *   - `leggiPunto`: i quattro blocchi, in qualunque forma li scriva l'AD («Fatto:», «Fatto.», «- Fatto:», «**Fatto**:»);
 *   - `esitoDi`: «Tocca a te» quando la risposta chiede qualcosa a Nicola, «Fatto» quando no;
 *   - `anteprima`: la frase che conta, non l'intestazione;
 *   - `risposteSuggerite`: le frasi che la risposta chiede di scrivere («scrivi «ok giri 10 negozi nuovi»»),
 *     da mettere nella casella con un tocco. Nessuna parte da sola: la manda Nicola, dopo averla letta;
 *   - `paroleErrore`: l'errore tecnico detto in parole («Invalid bearer token» → la chiave non è valida).
 *
 * Funzioni pure: la prova è lib/ufficio-risposta.test.mts.
 */

export type Punto = { inBreve: string | null; fatto: string | null; inCorso: string | null; toccaATe: string | null; quandoVuoi: string | null };
type Chiave = keyof Punto;

const ETICHETTE: [RegExp, Chiave][] = [
  [/^in breve$/i, "inBreve"],
  [/^fatto$/i, "fatto"],
  [/^in corso$/i, "inCorso"],
  [/^tocca a te$/i, "toccaATe"],
  [/^quando vuoi$/i, "quandoVuoi"],
];
// «- **Fatto**: …», «Fatto. …», «## Tocca a te», «TOCCA A TE: …»
// «**Tocca a te:**» chiude il grassetto DOPO i due punti: senza il secondo `(?:\*\*|__)?` il «**» finiva nel testo del
// blocco, la riga vuota dopo lo chiudeva vuoto, e la richiesta diventava «Fatto» (collaudo del 10/12).
const RIGA_ETICHETTA = /^(?:[-*•>]\s*)?(?:#{1,6}\s*)?(?:\*\*|__)?\s*(in breve|fatto|in corso|tocca a te|quando vuoi)\s*(?:\*\*|__)?\s*(?:[:.—–-]\s*(?:\*\*|__)?\s*|$)(.*)$/i;
const MAX_BLOCCO = 700;

function pulisci(s: string): string {
  return s
    .replace(/\*\*|__|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** I quattro blocchi del «punto adesso» (più «In breve»), o null dove mancano. */
export function leggiPunto(testo: string | null | undefined): Punto {
  const out: Punto = { inBreve: null, fatto: null, inCorso: null, toccaATe: null, quandoVuoi: null };
  if (!testo) return out;
  const righe = String(testo).replace(/\r\n/g, "\n").split("\n");
  let aperto: Chiave | null = null;
  let pezzi: string[] = [];
  const chiudi = () => {
    if (aperto && out[aperto] == null) {
      const t = pulisci(pezzi.join(" "));
      if (t) out[aperto] = t.length > MAX_BLOCCO ? t.slice(0, MAX_BLOCCO - 1).replace(/\s+\S*$/, "") + "…" : t;
    }
    aperto = null;
    pezzi = [];
  };
  for (const grezza of righe) {
    const riga = grezza.trim();
    const m = RIGA_ETICHETTA.exec(riga);
    const chiave = m ? ETICHETTE.find(([re]) => re.test(m[1].trim()))?.[1] ?? null : null;
    if (chiave) {
      chiudi();
      aperto = chiave;
      if (pulisci(m![2] ?? "")) pezzi.push(m![2]);
      continue;
    }
    if (!aperto) continue;
    // Il blocco finisce a una riga vuota (se ha già un testo), a un titolo o a un separatore.
    if (!riga) {
      if (pezzi.length) chiudi();
      continue;
    }
    if (/^#{1,6}\s/.test(riga) || /^(=|-|_){3,}$/.test(riga) || /^cosa non ho verificato/i.test(riga) || /^dettagli tecnici/i.test(riga)) {
      chiudi();
      continue;
    }
    pezzi.push(riga);
  }
  chiudi();
  return out;
}

/** «Tocca a te: niente.» non è una decisione per Nicola. */
// «niente», «per ora nulla», «zero.», «niente di urgente. Se vuoi…», «non c'è niente da firmare», «—». La parola del
// «niente» deve chiudere la frase (punto, virgola, due punti, fine) o reggere solo un complemento come «di urgente»:
// «non devi fare altro che firmare» e «zero dubbi: firma tu» chiedono qualcosa (collaudo del 10/12: la prima versione
// guardava solo l'inizio e ne nascondeva sei). Il confine della parola è scritto a mano con /u: `\b` non scatta dopo
// una lettera accentata. Nel dubbio vince «chiede qualcosa»: una richiesta nascosta costa più di una vista per niente.
const NIENTE_PER_TE =
  /^(?:(?:per ora|per adesso|per il momento|al momento|adesso|oggi|ancora)[,:]?\s+)?(?:niente|nulla|nessun[oa]?|no|zero|n\/a|non (?:ti )?serve(?: (?:altro|niente|nulla))?|non c['’]è (?:niente|nulla)|non devi fare (?:niente|nulla)|non ti serve fare (?:niente|nulla)|non ti chiedo (?:niente|nulla)|non ho bisogno di (?:niente|nulla))(?:\s+(?:nuova|nuove|decisione|azione|richiesta|richiesto|risposta|firma|domanda|scelta|intervento|problema|altro|di urgente|di bloccante|da fare|da firmare|da decidere|da prendere|da segnalare|da approvare|da unire|in sospeso|per te|per ora|per adesso|per oggi|oggi|adesso|ora|da parte tua|di nuovo))*\s*(?:[.,;:!…—–»"”)]|$)/iu;
// Due misure del «niente» (quarto controllo del 10/12). Quella larga («nessun problema», «niente oggi», «niente di
// bloccante») vale solo se la frase finisce lì. Se dopo c'è altro, vale quella stretta, e il resto si guarda coi verbi:
// allargata a tutto, faceva passare a «Fatto» richieste come «Niente oggi, domani carica le foto».
const NIENTE_STRETTO =
  /^(?:(?:per ora|per adesso|per il momento|al momento|adesso|oggi|ancora)[,:]?\s+)?(?:niente|nulla|nessuna|no|zero|n\/a|non (?:ti )?serve(?: (?:altro|niente|nulla))?|non c['’]è (?:niente|nulla)|non devi fare (?:niente|nulla)|non ti chiedo (?:niente|nulla)|non ho bisogno di (?:niente|nulla))(?:\s+(?:decisione|azione|richiesta|firma|domanda|scelta|di urgente|da fare|da firmare|da decidere|per te|per ora|per adesso|da parte tua|di nuovo))*\s*(?:[.,;:!…—–»"”)]|$)/iu;
// Dopo il «niente», un verbo di richiesta riapre la domanda: «oggi niente, domani firma il contratto».
// I verbi di chi chiede, nelle forme che chiedono: imperativo, infinito, col pronome («firmala», «sistemarla»). Non le
// forme che raccontano («ho sistemato», «n8n la accende», «lo inserirò io»): misurato sulle frasi del collaudo.
const VERBO_RICHIESTA =
  /(?:^|[^\p{L}])(?:firm\p{L}*|approv\p{L}*|scegli\p{L}*|rispond\p{L}*|scriv(?:i|ere)(?:mi|lo|la)?|decid\p{L}*|unisci\p{L}*|unir(?:e|l[ao])|guard\p{L}*|mand\p{L}*|conferm\p{L}*|chiam\p{L}*|pag(?:a|are)(?:lo|la)?|dimmi|dirmi|dammi|darmi|controll\p{L}*|apri(?:re|rlo|rla)?|clicca(?:re)?|incolla(?:re)?|mett(?:i|ere|il[aoei]|erl[aoei])|prova(?:re|l[aoei])?|carica(?:re|l[aoei])?|verifica(?:re|l[aoei])?|attiva(?:re|l[aoei])?|telefona(?:re|gli)?|rinnova(?:re|l[aoei])?|leggi(?:l[aoei])?|invia(?:re|l[aoei])?|inseris(?:ci|cil[aoei])|inserir(?:e|l[aoei])|sistemar(?:e|l[aoei])|sistemal[aoei]|entra(?:re)?|accendi(?:l[aoei])?|accender(?:e|l[aoei])|fammi sapere|un (?:tuo )?[«"“]?(?:sì|si|ok|via)|serve (?:solo |soltanto )?il tuo|dare l['’]ok|va (?:accesa|acceso|attivata|attivato))(?=$|[^\p{L}])/iu;
export function chiedeQualcosa(toccaATe: string | null): boolean {
  if (!toccaATe) return false;
  const t = toccaATe.replace(/^[«"“(]/, "").trim();
  if (/^[—–-]+\.?$/.test(t)) return false;
  const largo = NIENTE_PER_TE.exec(t);
  if (largo && !t.slice(largo[0].length).trim()) return false; // «Niente oggi.», «Nessun intervento.»: finisce lì
  const m = NIENTE_STRETTO.exec(t);
  if (!m) return true;
  return VERBO_RICHIESTA.test(t.slice(m[0].length));
}

export type EsitoParola = { parola: string; colore: string; tono: "attesa" | "lavoro" | "fatto" | "tocca" | "errore" | "spento" };

const ESITI: Record<string, EsitoParola> = {
  in_attesa: { parola: "In coda", colore: "#f0b04f", tono: "attesa" },
  in_corso: { parola: "Ci sta lavorando", colore: "#3cc0b0", tono: "lavoro" },
  fatto: { parola: "Fatto", colore: "#6cc17a", tono: "fatto" },
  tocca: { parola: "Tocca a te", colore: "#f4c25b", tono: "tocca" },
  errore: { parola: "Errore", colore: "#ef6b7d", tono: "errore" },
  annullato: { parola: "Annullato", colore: "#9a9aa6", tono: "spento" },
};

/** La parola dello stato: «Tocca a te» se la risposta chiede una decisione a Nicola, invece di un «Fatto» che la nasconde. */
export function esitoDi(c: { stato: string; esito?: string | null; risposta?: string | null }): EsitoParola {
  if (c.stato === "fatto") return chiedeQualcosa(leggiPunto(c.risposta || c.esito).toccaATe) ? ESITI.tocca : ESITI.fatto;
  return ESITI[c.stato] ?? { parola: c.stato, colore: "#9a9aa6", tono: "spento" };
}

const INTESTAZIONE = /^(il punto adesso|cosa ho fatto|cosa ho accodato|cosa serve da nicola|in parole semplici|cosa cambia per te|cosa devi fare|riepilogo)\s*[:.]?$/i;

/** La frase che conta, per l'anteprima: «Tocca a te: …», poi «In breve», poi «Fatto», poi la prima frase vera. */
export function anteprima(c: { stato: string; esito?: string | null; risposta?: string | null }, max = 220): string {
  const testo = c.risposta || c.esito || "";
  const taglia = (s: string) => (s.length > max ? s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : s);
  if (c.stato === "errore") return taglia(paroleErrore(testo));
  const p = leggiPunto(testo);
  if (c.stato === "fatto" && chiedeQualcosa(p.toccaATe)) return taglia(`Tocca a te: ${p.toccaATe}`);
  const prima = p.inBreve ?? p.fatto;
  if (prima) return taglia(prima);
  for (const grezza of testo.split("\n")) {
    const r = pulisci(grezza.replace(/^#{1,6}\s*/, "").replace(/^[-*•]\s*/, ""));
    if (!r || INTESTAZIONE.test(r) || /^(=|-|_){3,}$/.test(r)) continue;
    return taglia(r);
  }
  return taglia(pulisci(testo));
}

/**
 * Le risposte che la squadra chiede di scrivere: «scrivi «ok giri 10 negozi nuovi»», «rispondi "sì"». Al massimo 3,
 * senza doppioni. Diventano bottoni che mettono la frase nella casella della stessa chat: la manda Nicola.
 */
export function risposteSuggerite(testo: string | null | undefined, max = 3): string[] {
  if (!testo) return [];
  const re = /(?:scrivi(?:mi)?|rispondi(?:mi)?|mandami|dimmi|basta scrivere|basta un)\s+(?:qui\s+|pure\s+|solo\s+|anche\s+|soltanto\s+)?(?:«([^»\n]{2,80})»|"([^"\n]{2,80})"|“([^”\n]{2,80})”)/gi;
  // Nella stessa frase, dopo la prima, contano anche le alternative: «scrivi «ok giri», oppure «aspetta» se…».
  const altra = /^[^.!?\n«"“]{0,120}?\b(?:oppure|o)\s+(?:«([^»\n]{2,80})»|"([^"\n]{2,80})"|“([^”\n]{2,80})”)/i;
  const out: string[] = [];
  const metti = (grezza: string | undefined) => {
    const frase = (grezza ?? "").trim();
    // Un segnaposto («ok [n]», «<nome>») non è una frase da mandare così.
    if (!frase || /[[\]<>]|\.\.\.|…/.test(frase)) return;
    if (out.length < max && !out.some((x) => x.toLowerCase() === frase.toLowerCase())) out.push(frase);
  };
  const t = String(testo);
  for (const m of t.matchAll(re)) {
    metti(m[1] ?? m[2] ?? m[3]);
    let dopo = t.slice((m.index ?? 0) + m[0].length);
    for (let k = 0, a = altra.exec(dopo); a && k < 3; k++, a = altra.exec(dopo)) {
      metti(a[1] ?? a[2] ?? a[3]);
      dopo = dopo.slice(a.index + a[0].length);
    }
    if (out.length >= max) break;
  }
  return out;
}

/** L'errore tecnico detto in parole (radiografia del 9/12, miglioria 1). */
export function paroleErrore(testo: string | null | undefined): string {
  const t = String(testo ?? "").trim();
  if (/invalid bearer token|codice 401|\b401\b/i.test(t)) return "La chiave della routine dei compiti non è valida: il compito non è partito. Va rimessa la chiave nella credenziale del flusso n8n.";
  if (/non ha risposto in tempo|timeout|timed out/i.test(t)) return "L'AD non ha risposto in tempo: il compito non è stato consegnato. Puoi ridarlo.";
  if (/\b(403|forbidden)\b/i.test(t)) return "Il flusso n8n ha rifiutato il compito (codice 403): il segreto fra Pannello e n8n non combacia.";
  if (/\b(404|not found)\b/i.test(t)) return "Il flusso n8n dei compiti non risponde (codice 404): probabilmente è in pausa.";
  return t || "Il compito si è fermato con un errore, senza dire perché.";
}

/** I titoli della risposta («## …»), per saltare a un punto: al massimo 12. */
export function titoliDi(testo: string | null | undefined): string[] {
  if (!testo) return [];
  const out: string[] = [];
  for (const r of String(testo).split("\n")) {
    const m = /^#{1,3}\s+(.+?)\s*#*$/.exec(r.trim());
    if (m) out.push(pulisci(m[1]));
    if (out.length >= 12) break;
  }
  return out;
}

// ── la posta: le risposte nuove, non ancora aperte ─────────────────────────────────────────────────────────────
/** Un compito che ha una risposta da leggere: finito, o finito in errore. */
export const haRisposta = (c: { stato: string }) => c.stato === "fatto" || c.stato === "errore";

/**
 * Le risposte arrivate e non ancora aperte. `base` è il momento della prima visita con la posta: tutto quello che era
 * già finito prima non conta come nuovo, altrimenti alla prima apertura la pagina direbbe «120 risposte da leggere».
 */
export function nonLette<T extends { id: string; stato: string; aggiornato: string }>(compiti: readonly T[], letti: ReadonlySet<string>, base: string | null): T[] {
  const tBase = base ? Date.parse(base) : NaN;
  return compiti.filter((c) => haRisposta(c) && !letti.has(c.id) && (!Number.isFinite(tBase) || Date.parse(c.aggiornato) > tBase));
}

/**
 * La risposta aperta nel lettore da segnare come letta, o null. Solo quando la risposta c'è: un compito aperto mentre è
 * ancora in viaggio non ha niente da leggere, e segnarlo letto lì faceva arrivare la risposta senza numero, senza busta
 * e senza «(1)» nel titolo (collaudo del 9/12). Se la risposta arriva col lettore aperto su quel compito, la si sta
 * leggendo: allora sì.
 */
export function daSegnareLetta(aperto: string | null, compiti: readonly { id: string; stato: string }[] | null | undefined, letti: ReadonlySet<string>): string | null {
  if (!aperto || letti.has(aperto)) return null;
  const c = (compiti ?? []).find((x) => x.id === aperto);
  return c && haRisposta(c) ? aperto : null;
}

/** I compiti che sono appena passati a «risposta arrivata» fra due letture. */
export function appenaArrivate<T extends { id: string; stato: string }>(prima: readonly T[] | null | undefined, dopo: readonly T[]): T[] {
  if (!prima) return [];
  const vecchi = new Map(prima.map((c) => [c.id, c.stato]));
  return dopo.filter((c) => haRisposta(c) && vecchi.has(c.id) && !haRisposta({ stato: vecchi.get(c.id)! }));
}

/** Quanto ci ha messo, in parole: «in 9 minuti», «in un'ora e 5 minuti». */
export function durata(da: string, a: string): string | null {
  const ms = Date.parse(a) - Date.parse(da);
  if (!Number.isFinite(ms) || ms < 0) return null;
  const min = Math.round(ms / 60_000);
  if (min < 1) return "in meno di un minuto";
  if (min < 60) return min === 1 ? "in un minuto" : `in ${min} minuti`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  const ore = h === 1 ? "un'ora" : `${h} ore`;
  return r ? `in ${ore} e ${r} minut${r === 1 ? "o" : "i"}` : `in ${ore}`;
}
