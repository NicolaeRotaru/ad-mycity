import { aperto, giornoCorto, giornoRoma, giorniTra, pulisci, type Caccia, type Fonti, type LavoroTrovato } from "./caccia";

// ─────────────────────────────────────────────────────────────────────────────
// LA SCRIVANIA DI UN SENIOR (Nicola, 9/12/2026: «che siano dei veri senior di un'azienda multimilionaria e che si
// comportino come tali»). Un senior vero, la mattina, apre la scrivania: sa quale numero porta, cosa ha promesso e
// per quando, cosa gli hanno passato i colleghi, cosa ha trovato da fare, e da quanto non chiude un lavoro.
// I nostri senior ripartivano da zero a ogni chiamata: avevano solo il quaderno, che è la storia, non la giornata.
//
// Qui niente si inventa e niente si scrive: si leggono quattro cose che esistono già.
//   ① la sua riga in OKR-Squadra (il numero che possiede)
//   ② il suo quaderno in memoria-squadra (gli esiti, con la data)
//   ③ la caccia ai lavori (lib/ufficio/caccia): promesse, passaggi, lavori trovati, compiti affidati
//   ④ l'ora di adesso
// Una fonte non letta resta «non letta» (null), mai «niente».
// La giornata che ne segue è scritta una volta sola in cervello/giornata-senior.md.
// ─────────────────────────────────────────────────────────────────────────────

/** Oltre un mese senza un esito, la scrivania lo dice per primo: un senior che non chiude non sta lavorando. */
export const GIORNI_FERMO = 30;
/** Il foglio degli obiettivi più vecchio di così va riletto prima di fidarsi del target. */
export const GIORNI_OKR_VECCHIO = 45;
const MAX_VOCI = 5;

export type RigaOkr = { kpi: string; target: string; budget: string };
export type Okr = { aggiornato: string | null; righe: Map<string, RigaOkr[]> };
export type EsitoQuaderno = { quando: string; cosa: string };
export type Quaderno = { esiti: number; ultimi: EsitoQuaderno[] };

export type Scrivania = {
  senior: string;
  oggi: string;
  /** Il numero che possiede: [] = nessuna riga in OKR-Squadra; null = foglio non letto. */
  numero: RigaOkr[] | null;
  /** Quando è stato aggiornato il foglio degli obiettivi, e se è troppo vecchio per fidarsi. */
  okrAggiornato: string | null;
  okrVecchio: boolean;
  /** null = quaderno non letto. */
  esiti: number | null;
  ultimoEsito: (EsitoQuaderno & { giorni: number }) | null;
  /** Le promesse ancora aperte, la più in ritardo per prima. */
  promesse: LavoroTrovato[];
  /** I lavori presi con una riga PRESO che non vale (data che non si legge, oltre i 60 giorni, spostata senza motivo). */
  nonValide: LavoroTrovato[];
  inRitardo: number;
  /** I passaggi dei colleghi che non ha ancora raccolto. */
  passaggi: LavoroTrovato[];
  /** I lavori trovati per lui che nessuno ha ancora preso. */
  trovati: LavoroTrovato[];
  /** I lavori che gli sono stati affidati e stanno girando. */
  affidati: LavoroTrovato[];
  /**
   * La parola data, sui lavori finiti che avevano una data: quanti in tempo, quanti dopo. `mancate`: le date passate
   * senza il lavoro finito e spostate dopo, anche su lavori ancora aperti.
   */
  parola: { inTempo: number; inRitardo: number; mancate: number };
  /** La prima cosa da fare stamattina: una sola, decisa. */
  primaCosa: string;
  fonti: { okr: boolean | null; quaderno: boolean | null; caccia: Fonti | null };
  /** Quello che da qui non si legge, in parole. Vuoto = ha letto tutto. Con una fonte cieca non si dice mai «niente». */
  cieche: string[];
};

/**
 * Le fonti non lette, in parole: le stesse per il testo, per il programma e per il riquadro della pagina. Senza «tuo»
 * (il riquadro parla del senior in terza persona) e senza virgole dentro, così l'elenco si legge (collaudo del 9/12).
 */
export function fontiCieche(f: Scrivania["fonti"]): string[] {
  const c = f.caccia;
  return [
    f.okr == null ? "il foglio degli obiettivi" : null,
    f.quaderno == null ? "il quaderno" : null,
    c == null ? "i lavori trovati" : null,
    c && c.registro == null ? "il registro dei lavori trovati e delle promesse" : null,
    c && c.sala == null ? "il registro della squadra e dei passaggi" : null,
    c && c.compiti == null ? "i compiti dell'ufficio" : null,
    c && c.marketplace == null ? "i dati del marketplace" : null,
  ].filter((x): x is string => x != null);
}

/** «a», «a e b», «a, b e c». */
export function elencoParole(voci: string[]): string {
  return voci.length < 2 ? (voci[0] ?? "") : `${voci.slice(0, -1).join(", ")} e ${voci[voci.length - 1]}`;
}

/** Una riga PRESO che non vale, in parole: per la scrivania e per la casella. */
export function paroleNonValida(l: Pick<LavoroTrovato, "promessaNonValida">): string {
  return l.promessaNonValida ? `la riga PRESO non vale: ${l.promessaNonValida.perche}` : "";
}

/** «🧠 AD (su sé stessa)», «🤝 vendite», «**seo**» → il nome della squadra, se c'è. */
function nomeInCella(cella: string, roster: Set<string>): string | null {
  const parole = cella.replace(/[*_`]/g, " ").match(/[A-Za-z][A-Za-z0-9-]*/g) ?? [];
  for (const p of parole) {
    if (p === "AD") return "AD";
    if (roster.has(p.toLowerCase())) return p.toLowerCase();
  }
  return null;
}

/** Legge la tabella di OKR-Squadra: per ogni senior le righe KPI · target · budget. */
export function leggiOkr(testo: string | null, roster: Set<string>): Okr | null {
  if (testo == null) return null;
  const aggiornato = testo.match(/^aggiornato:\s*(\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2})?)/m)?.[1] ?? null;
  const righe = new Map<string, RigaOkr[]>();
  for (const riga of testo.split("\n")) {
    if (!riga.trim().startsWith("|")) continue;
    const celle = riga.split("|").slice(1, -1).map((c) => c.trim());
    if (celle.length < 3 || /^:?-{2,}/.test(celle[0]) || /^senior$/i.test(celle[0])) continue;
    const chi = nomeInCella(celle[0], roster);
    if (!chi) continue;
    const nudo = (x: string, max: number) => pulisci(x.replace(/\*\*|`/g, ""), max);
    righe.set(chi, [...(righe.get(chi) ?? []), { kpi: nudo(celle[1], 160), target: nudo(celle[2], 200), budget: nudo(celle[3] ?? "", 80) }]);
  }
  return { aggiornato, righe };
}

/** Gli esiti del quaderno: «- AAAA-MM-GG HH:MM · cosa · voti · atteso → reale · #tag». I più recenti per primi. */
export function leggiQuaderno(testo: string | null, aIso: (v: string) => string): Quaderno | null {
  if (testo == null) return null;
  const tutti: EsitoQuaderno[] = [];
  let archiviati = 0;
  for (const riga of testo.split("\n")) {
    // La potatura sposta gli esiti vecchi in archivio e lascia una riga che li conta: senza, «in tutto»
    // diceva 20 a un senior che ne aveva chiusi 49. Gli esiti che erano già in archivio non si ricontano.
    const rimando = riga.match(/^> 📦 Storia archiviata: (\d+) esiti\b/u);
    if (rimando) {
      if (!/^[^`]*erano già in archivio/u.test(riga)) {
        const doppi = Number(riga.match(/Di questi, (\d+) erano già in archivio/u)?.[1] ?? 0);
        archiviati += Math.max(0, Number(rimando[1]) - doppi);
      }
      continue;
    }
    const m = riga.match(/^- (\d{4}-\d{2}-\d{2}(?: \d{2}:\d{2})?)\s+·\s+(.+)$/);
    if (!m) continue;
    const iso = aIso(m[1].length === 10 ? `${m[1]} 12:00` : m[1]);
    if (!Number.isFinite(Date.parse(iso))) continue;
    tutti.push({ quando: iso, cosa: pulisci(m[2].split(" · ")[0].replace(/\*\*|`/g, ""), 110) });
  }
  tutti.sort((a, b) => Date.parse(b.quando) - Date.parse(a.quando));
  return { esiti: tutti.length + archiviati, ultimi: tutti.slice(0, 3) };
}

const daFare = (l: LavoroTrovato) => aperto(l);

/** La scrivania di un senior, messa insieme dalle fonti già lette. */
export function scrivaniaDi(input: { senior: string; okr: Okr | null; quaderno: Quaderno | null; caccia: Caccia | null; adesso: number }): Scrivania {
  const { senior, okr, quaderno, caccia, adesso } = input;
  const oggi = giornoRoma(adesso);
  // Un lavoro è di chi lo deve fare; una promessa è di chi l'ha fatta (l'AD che prende un lavoro del seo
  // risponde lui della data, non il seo — collaudo del 9/12).
  // Lo stesso per una riga PRESO che non vale: il lavoro è di chi l'ha scritta, che la deve riscrivere.
  const suoi = (caccia?.lavori ?? []).filter((l) => (l.promessa?.chi ?? l.promessaNonValida?.chi ?? l.senior) === senior);
  const promesse = suoi
    .filter((l) => daFare(l) && l.promessa)
    .sort((a, b) => (b.promessa!.ritardo - a.promessa!.ritardo) || a.promessa!.entro.localeCompare(b.promessa!.entro));
  const inRitardo = promesse.filter((l) => l.promessa!.ritardo > 0).length;
  const nonValide = suoi.filter((l) => daFare(l) && l.promessaNonValida);
  const passaggi = suoi.filter((l) => l.stato === "nuovo" && l.fonte === "passaggio");
  const trovati = suoi.filter((l) => l.stato === "nuovo" && l.fonte !== "passaggio");
  const affidati = suoi.filter((l) => l.stato === "affidato" && !l.promessa);
  const finiti = suoi.filter((l) => (l.stato === "fatto" || l.stato === "chiuso") && l.promessa);
  const parola = {
    inTempo: finiti.filter((l) => l.promessa!.ritardo === 0 && !l.promessa!.saltate).length,
    inRitardo: finiti.filter((l) => l.promessa!.ritardo > 0 || l.promessa!.saltate > 0).length,
    mancate: suoi.reduce((n, l) => n + (l.promessa?.saltate ?? 0), 0),
  };

  const ultimo = quaderno?.ultimi[0] ?? null;
  // Giorni di calendario a Piacenza, come le promesse: chiuso alle 23:50 di ieri è «ieri», non «oggi».
  const ultimoEsito = ultimo ? { ...ultimo, giorni: Math.max(0, giorniTra(giornoRoma(Date.parse(ultimo.quando)), oggi) || 0) } : null;
  const okrGiorni = okr?.aggiornato ? giorniTra(okr.aggiornato.slice(0, 10), oggi) : NaN;
  const numero = okr ? okr.righe.get(senior) ?? [] : null;
  const fonti = { okr: okr == null ? null : true, quaderno: quaderno == null ? null : true, caccia: caccia ? caccia.fonti : null };
  const cieche = fontiCieche(fonti);
  // Le promesse stanno nel registro (e quelle fatte dentro un compito, nella sua risposta). Senza il registro la scrivania
  // non le vede: lo dice per prima cosa. Senza i compiti lo dice in fondo, fra le fonti non lette.
  const promesseCieche = !caccia || caccia.fonti.registro == null;

  const primaCosa = (() => {
    const tardi = promesse.find((l) => l.promessa!.ritardo > 0);
    if (tardi) {
      const p = tardi.promessa!;
      return `Prima la promessa scaduta: «${tardi.titolo}», promessa per il ${giornoCorto(p.entro)}, in ritardo di ${p.ritardo} ${p.ritardo === 1 ? "giorno" : "giorni"}. Chiudila oggi, oppure sposta la data e scrivi perché.`;
    }
    // Una promessa scritta male non si vede da nessuna parte come data: va riscritta prima di tutto il resto.
    const sbagliata = nonValide[0];
    if (sbagliata) {
      const parole = paroleNonValida(sbagliata);
      // Il motivo «la forma non si legge» dice già come riscriverla: la stessa forma due volte confonde.
      const come = /scrivila come «PRESO/.test(parole) ? "" : ` Scrivi di nuovo «PRESO: @${senior} · ${sbagliata.id} entro AAAA-MM-GG · perché», con un giorno vero entro due mesi.`;
      return `Riscrivi la promessa per «${sbagliata.titolo}»: ${parole}.${come}`;
    }
    if (promesseCieche)
      return `Non vedo le tue promesse: da qui non si legge ${!caccia ? "la caccia ai lavori" : "il registro dei lavori trovati"}. Prima di scegliere, guarda cosa hai promesso e per quando.`;
    if (passaggi.length) return `Raccogli il passaggio di ${passaggi[0].da}: un collega aspetta da te. ${passaggi[0].perche}`;
    const vicina = promesse[0];
    if (vicina) return `Porta avanti «${vicina.titolo}»: l'hai promesso per il ${giornoCorto(vicina.promessa!.entro)}.`;
    if (trovati.length) return `Prendi «${trovati[0].titolo}» e prometti una data: è il lavoro trovato per te che pesa di più.`;
    if (ultimoEsito && ultimoEsito.giorni > GIORNI_FERMO)
      return `Non chiudi un lavoro da ${ultimoEsito.giorni} giorni. Guarda il tuo numero e i dati veri del tuo campo, e trova un lavoro che lo sposti.`;
    if (quaderno && quaderno.esiti === 0) return "Non hai ancora chiuso nessun lavoro. Guarda il tuo numero e i dati veri del tuo campo, e trova il primo.";
    if (numero && numero.length === 0) return "Non possiedi nessun numero nel foglio degli obiettivi: chiedi all'AD quale numero porti, prima di scegliere il lavoro.";
    if (cieche.length) return `Da qui non vedo ${elencoParole(cieche)}: non posso dire che non hai niente in sospeso. Guardali prima di scegliere.`;
    return "Niente in sospeso: cerca il lavoro che nessuno ti ha chiesto e che sposta il tuo numero.";
  })();

  return {
    senior,
    oggi,
    numero,
    okrAggiornato: okr?.aggiornato ?? null,
    okrVecchio: Number.isFinite(okrGiorni) && okrGiorni > GIORNI_OKR_VECCHIO,
    esiti: quaderno ? quaderno.esiti : null,
    ultimoEsito,
    promesse,
    nonValide,
    inRitardo,
    passaggi,
    trovati,
    affidati,
    parola,
    primaCosa,
    fonti,
    cieche,
  };
}

/** «oggi», «ieri», «3 giorni fa». */
export function quantoFa(giorni: number): string {
  return giorni <= 0 ? "oggi" : giorni === 1 ? "ieri" : `${giorni} giorni fa`;
}

function elencoVoci(voci: LavoroTrovato[], riga: (l: LavoroTrovato) => string): string[] {
  const fuori = voci.slice(0, MAX_VOCI).map((l) => `  - ${riga(l)}`);
  if (voci.length > MAX_VOCI) fuori.push(`  - e altri ${voci.length - MAX_VOCI}`);
  return fuori;
}

export function parolePromessa(l: LavoroTrovato): string {
  const p = l.promessa;
  if (!p) return "";
  const spostata =
    (p.spostata ? `, data spostata ${p.spostata} ${p.spostata === 1 ? "volta" : "volte"}` : "") +
    (p.saltate ? ` (${p.saltate === 1 ? "una data era già passata" : `${p.saltate} date erano già passate`} quando è stata spostata)` : "");
  if (!aperto(l)) return p.ritardo ? `finito ${p.ritardo} ${p.ritardo === 1 ? "giorno" : "giorni"} dopo la data promessa${spostata}` : `promessa mantenuta${spostata}`;
  return p.ritardo
    ? `in ritardo di ${p.ritardo} ${p.ritardo === 1 ? "giorno" : "giorni"}: era promesso per il ${giornoCorto(p.entro)}${spostata}`
    : `promesso per il ${giornoCorto(p.entro)}${spostata}`;
}

/** La scrivania in parole, per il programma, per il compito affidato dall'ufficio e per il prompt dei senior. */
export function testoScrivania(s: Scrivania): string {
  const r: string[] = [`LA TUA SCRIVANIA — ${s.senior}, ${giornoCorto(s.oggi)}`];
  if (s.numero == null) r.push("Il tuo numero: il foglio degli obiettivi non si legge da qui.");
  else if (s.numero.length === 0) r.push("Il tuo numero: nessuna riga per te nel foglio degli obiettivi.");
  else for (const n of s.numero) r.push(`Il tuo numero: ${n.kpi}. Obiettivo: ${n.target}.`);
  if (s.okrVecchio && s.okrAggiornato) r.push(`  (il foglio degli obiettivi è fermo dal ${giornoCorto(s.okrAggiornato.slice(0, 10))}: controlla che l'obiettivo valga ancora)`);
  if (s.esiti == null) r.push("Il tuo quaderno non si legge da qui.");
  else if (!s.ultimoEsito) r.push("Nel tuo quaderno non c'è ancora nessun lavoro chiuso.");
  else r.push(`Ultimo lavoro chiuso: ${quantoFa(s.ultimoEsito.giorni)}, «${s.ultimoEsito.cosa}». In tutto ${s.esiti}.`);
  if (s.promesse.length) {
    r.push(`Le tue promesse aperte: ${s.promesse.length}${s.inRitardo ? `, ${s.inRitardo} in ritardo` : ""}.`);
    r.push(...elencoVoci(s.promesse, (l) => `«${l.titolo}» — ${parolePromessa(l)} · ${l.id}`));
  }
  if (s.nonValide.length) {
    r.push(`Promesse scritte male, da riscrivere: ${s.nonValide.length}.`);
    r.push(...elencoVoci(s.nonValide, (l) => `«${l.titolo}» — ${paroleNonValida(l)} · ${l.id}`));
  }
  if (s.passaggi.length) {
    r.push(`Passaggi dei colleghi da raccogliere: ${s.passaggi.length}.`);
    r.push(...elencoVoci(s.passaggi, (l) => `da ${l.da}: ${l.perche} · ${l.id}`));
  }
  if (s.affidati.length) {
    r.push(`Lavori che ti hanno affidato e stanno girando: ${s.affidati.length}.`);
    r.push(...elencoVoci(s.affidati, (l) => `«${l.titolo}» · ${l.id}`));
  }
  if (s.trovati.length) {
    r.push(`Lavori trovati per te, non ancora presi: ${s.trovati.length}.`);
    r.push(...elencoVoci(s.trovati, (l) => `[${l.colore}] «${l.titolo}» — ${l.perche} · ${l.id}`));
  }
  if (s.parola.inTempo + s.parola.inRitardo + s.parola.mancate > 0)
    r.push(
      `La tua parola: ${s.parola.inTempo} promesse mantenute in tempo, ${s.parola.inRitardo} finite dopo la data` +
        (s.parola.mancate ? `, ${s.parola.mancate} ${s.parola.mancate === 1 ? "data mancata" : "date mancate"} e poi spostata.` : "."),
    );
  r.push(`Prima cosa da fare: ${s.primaCosa}`);
  // Se la prima cosa è già «da qui non vedo…», l'elenco non si ripete in fondo (collaudo del 9/12: due volte uguale).
  const cieche = elencoParole(s.cieche);
  if (s.cieche.length && !s.primaCosa.includes(cieche)) r.push(`(Da qui non vedo ${cieche}: se servono, guardali prima di scegliere.)`);
  return r.join("\n");
}

/**
 * La scrivania dentro il compito affidato dall'ufficio: il senior la riceve insieme al compito, anche quando la corsa
 * non ha il repository per aprirla da sé (i compiti dell'ufficio girano sul piano Max, lontani dai file).
 */
export function contestoScrivania(s: Scrivania): string {
  return (
    `La scrivania di ${s.senior}, letta dal Pannello quando il compito è partito. Passala al senior insieme al compito: ` +
    `parte sapendo il numero che porta, cosa ha promesso e cosa gli hanno passato. Non è un ordine in più.\n` +
    testoScrivania(s)
  );
}
