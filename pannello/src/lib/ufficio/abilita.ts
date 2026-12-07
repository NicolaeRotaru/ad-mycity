/**
 * CHI LO SA FARE? (Nicola, 7/12/2026: «migliora l'efficienza con cui posso usare questo team»).
 *
 * Nicola scrive cosa gli serve («un reel per il fornaio», «il bando del Comune») e l'ufficio gli dice a
 * quali senior darlo, perché, e li accende sulla mappa. Funzione pura: niente rete, niente AI, si prova
 * con `node --test` (lib/ufficio-abilita.test.mts).
 *
 * Il metodo è volutamente semplice e prevedibile: le parole della richiesta si confrontano con il nome,
 * le richieste tipiche, le competenze e la descrizione di ogni senior. Le parole si riducono alla radice
 * togliendo la desinenza, così «bando» trova «bandi» e «negozio» trova «negozi». Ogni campo pesa
 * diverso: chi ha nel mansionario la frase giusta viene prima di chi la nomina solo nella descrizione.
 * E ogni parola pesa quanto è rara nella squadra: «reel» lo dicono in pochi e conta molto, «quanto» lo
 * dicono in tanti e conta poco.
 */

export type ProfiloSenior = {
  nome: string;
  descrizione: string;
  sa_fare?: string[];
  richieste?: string[];
};

export type Candidato = { nome: string; punti: number; perche: string };

/** Parole che non dicono niente su CHI serve: articoli, preposizioni, e i verbi di chi chiede. */
const VUOTE = new Set(
  (
    "il lo la i gli le un uno una di da del dello della dei degli delle al allo alla ai agli alle dal dalla dai " +
    "nel nella nei nelle sul sulla sui sulle con per tra fra che chi cosa come e ed o od ma se non mi ti ci vi si " +
    "mio mia tuo tua suo sua nostro nostra questo questa quello quella fai fare fammi faccia voglio vorrei serve " +
    "servono ho hai abbiamo dammi trova trovami prepara preparami scrivi scrivimi aiuto aiutami qualcosa tutto tutti " +
    // I verbi di chi chiede. «devo» diventava «dev», cioè il nome di backend-dev e frontend-dev, che pesa
    // più di tutto: «devo fare la fattura» dava loro due per primi (collaudo del 7/12/2026).
    "devo devi deve dobbiamo dovete devono dovrei dovere posso puoi puo possiamo potete vuoi vuole vogliamo volete " +
    "sono sei siamo era c ce mi serve servirebbe bisogna occorre far " +
    // Gli ausiliari e le parole di quantità o di tempo che si dicono di tutto (secondo collaudo, 7/12/2026:
    // «ha» lasciato dentro faceva vincere chi ha «ha» nelle sue frasi).
    "ha hanno avete essere avere stato stata fatto fatta fatti tanto molto poco troppo bene male quando dove " +
    "perche qualcuno ancora gia sempre mai partire " +
    // «a posto» diventava «post», e portava i senior dei post Instagram nella privacy.
    "posto"
  ).split(" "),
);

/**
 * Modi di dire che valgono come altre parole, letti PRIMA di spezzare la frase. Vanno qui e non fra le
 * parole singole perché la parola da sola significa altro: «apre» in «non si apre» è un guasto, in «apre il
 * nuovo negozio» no; «telefono» in «dal telefono» è il cellulare di chi naviga, in «il telefono del negozio»
 * no; «numeri di telefono» sono dati personali, non i numeri della settimana.
 */
const MODI_DI_DIRE: [RegExp, string][] = [
  [/\bnon si apre\b|\bnon (?:va|funziona|parte)\b/g, " giu errori bug "],
  [/\b(?:dal|sul|col|dallo|sullo) (?:telefono|cellulare|telefonino|smartphone)\b/g, " mobile smartphone "],
  [/\bnumer[oi] di telefono\b/g, " dati personali contatti "],
  [/\bci mette (?:tanto|molto|troppo)\b/g, " lento "],
  [/\bditta individuale\b/g, " impresa registro imprese regime fiscale partita iva "],
  [/\bpunto vendita\b/g, " negozio "],
  [/\bnon si vede\b|\bsi vede male\b/g, " interfaccia schermo "],
];

/**
 * Parole che il mansionario dice in un altro modo. La parola di Nicola si sostituisce con queste prima di
 * cercare: «srl» non c'è in nessun mansionario, «società» e «statuto» sì; «tasse» avrebbe la stessa
 * radice di «tasso» (credito), «lento» quella del «ritmo lento» dei video. È un vocabolario, non
 * un'intelligenza: ogni voce viene da una richiesta vera che sbagliava, e la prova misura anche richieste
 * che non sono servite a scriverlo.
 */
const LENTO = ["prestazioni", "affidabilita", "giu"]; // non «performance»: è nel nome di ads-performance
const ALTRE_PAROLE: Record<string, string[]> = {
  srl: ["societa", "costituire", "statuto"],
  spa: ["societa", "costituire", "statuto"],
  snc: ["societa", "costituire", "statuto"],
  tasse: ["fiscale", "fisco", "imposte", "tributi", "dichiarazione"],
  tassa: ["fiscale", "fisco", "imposte", "tributi", "dichiarazione"],
  lento: LENTO,
  lenta: LENTO,
  lentezza: LENTO,
  caricare: LENTO,
  caricamento: LENTO,
  numeri: ["numeri", "kpi", "analisi"],
  quanti: ["quanti", "numeri", "analisi"],
  quante: ["quante", "numeri", "analisi"],
  soldi: ["soldi", "payout", "incassi", "pagamenti"],
  logo: ["logo", "grafica", "grafiche", "marchio"],
  sicuro: ["sicurezza", "protezione", "privacy"],
  sicuri: ["sicurezza", "protezione", "privacy"],
  sicura: ["sicurezza", "protezione", "privacy"],
  andarsene: ["churn", "abbandono", "retention", "calo"],
  negoziante: ["negoziante", "negozio"],
  negozianti: ["negozianti", "negozi"],
  assicurazione: ["assicurazione", "polizza", "polizze", "assicurativo"],
  assicurazioni: ["assicurazioni", "polizza", "polizze", "assicurativo"],
  presta: ["prestito", "credito", "finanziamento", "mutuo"],
  prestito: ["prestito", "credito", "finanziamento", "mutuo"],
  prestiti: ["prestiti", "credito", "finanziamento", "mutuo"],
  scaduto: ["scaduto", "alimentare", "haccp"],
  scaduti: ["scaduti", "alimentare", "haccp"],
  scaduta: ["scaduta", "alimentare", "haccp"],
  scadute: ["scadute", "alimentare", "haccp"],
  menu: ["menu", "interfaccia", "pagine", "componenti"],
  hacker: ["hacker", "attacco", "incidenti", "sicurezza"],
  attaccato: ["attacco", "incidenti", "sicurezza"],
  caduto: ["infortunio", "incidente", "sicurezza", "infortuni"],
  caduta: ["infortunio", "incidente", "sicurezza", "infortuni"],
};

/**
 * La radice: si toglie la desinenza. «Negozi», «negozio» → «negoz»; «bando», «bandi» → «band».
 *
 * Due regole in più, dal secondo collaudo del 7/12/2026:
 *  · un verbo con un pronome attaccato torna all'infinito: «convincerli» → «convincere», così trova
 *    «convinco»; «andarsene» → «andare»;
 *  · una radice di 3 lettere ricorda se la parola finiva in vocale: «logo» → «log~», «log» → «log». Senza,
 *    un logo nuovo andava a chi «controlla i log», e «devo» a backend-dev. «sito» e «siti» restano uguali.
 */
export function radice(parola: string): string {
  const p = parola
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/(ar|er|ir)(?:sene|sela|selo|celo|cela|gli|li|lo|la|le|ne|mi|ti|ci|si|vi)$/, "$1e");
  const r = p.replace(/[aeiou]+$/, "");
  if (r.length >= 4) return r;
  if (r.length === 3) return r === p ? r : `${r}~`;
  return p;
}

/** Le radici in ordine, ripetizioni comprese: servono a riconoscere due parole che stanno vicine. */
export function radiciInFila(testo: string, conAltreParole = false): string[] {
  let t = String(testo || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  if (conAltreParole) for (const [re, al] of MODI_DI_DIRE) t = t.replace(re, al);
  const parole = t
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !VUOTE.has(w))
    .flatMap((w) => (conAltreParole && ALTRE_PAROLE[w]) || [w]);
  return parole.map(radice);
}

export function radici(testo: string): string[] {
  return [...new Set(radiciInFila(testo))];
}

/**
 * Una radice della richiesta tocca una radice del testo: uguale, o (da 6 lettere) l'inizio di una più
 * lunga, così «fattura» trova «fatturazione». Sotto le 6 lettere solo uguale: «comune» non deve trovare
 * «comunicato».
 */
export function tocca(q: string, t: string): boolean {
  // Anche al contrario, da 6 lettere: «convincer» (convincerli) trova «convinc» (convinco).
  return q === t || (q.length >= 6 && t.startsWith(q)) || (t.length >= 6 && q.startsWith(t));
}

// «titolo» è la descrizione fino al trattino lungo: «Usa per il lato rider — reclutamento, …». È la riga che
// dice di cosa si occupa il senior, e pesa come le sue richieste tipiche; il resto della descrizione pesa 1.
const PESI = { nome: 5, titolo: 3, richieste: 3, sa_fare: 2, descrizione: 1 } as const;

function titoloDi(descrizione: string): string {
  const d = String(descrizione || "");
  const i = d.indexOf(" — ");
  return i > 0 ? d.slice(0, i) : "";
}

/**
 * I senior che sanno fare quello che Nicola ha scritto, dal più adatto. Ognuno con «perché»: la frase del
 * suo mansionario che ha fatto centro, da mostrare accanto al nome. Richiesta vuota: nessuno.
 */
export function chiSaFare(richiesta: string, squadra: ProfiloSenior[], quanti = 5): Candidato[] {
  const inFila = radiciInFila(richiesta, true);
  const q = [...new Set(inFila)];
  if (!q.length) return [];
  // Le coppie di parole vicine nella richiesta («nuovi negozi»): chi le ha vicine anche lui prende di più.
  // «nuovi» e «negozi» da sole le dicono in tanti; insieme le dicono vendite e onboarding-negozi.
  const coppie = inFila.slice(1).map((b, i) => [inFila[i], b] as const).filter(([a, b]) => a !== b);
  const schede = squadra.map((s) => ({
    s,
    campi: [
      { peso: PESI.nome, frasi: [s.nome.replace(/-/g, " ")] },
      { peso: PESI.titolo, frasi: [titoloDi(s.descrizione)].filter(Boolean) },
      { peso: PESI.richieste, frasi: s.richieste ?? [] },
      { peso: PESI.sa_fare, frasi: s.sa_fare ?? [] },
      { peso: PESI.descrizione, frasi: [s.descrizione] },
    ].map((c) => ({ ...c, rad: c.frasi.map(radici), fila: c.frasi.map((f) => radiciInFila(f)) })),
  }));
  // Quanto è rara ogni parola: in quanti senior compare (in qualunque campo).
  const rara = new Map<string, number>();
  for (const radQ of q) {
    const df = schede.filter((x) => x.campi.some((c) => c.rad.some((r) => r.some((t) => tocca(radQ, t))))).length;
    rara.set(radQ, df ? Math.log(1 + squadra.length / df) : 0);
  }
  const out: Candidato[] = [];
  for (const { s, campi } of schede) {
    let punti = 0;
    let perche = "";
    let pesoPerche = 0;
    for (const radQ of q) {
      // Ogni parola della richiesta conta una volta sola, nel campo che pesa di più.
      let migliore = 0;
      let tutti = 0;
      for (const c of campi) {
        let qui = false;
        for (const [i, frase] of c.frasi.entries()) {
          if (!c.rad[i].some((t) => tocca(radQ, t))) continue;
          qui = true;
          if (c.peso > migliore) migliore = c.peso;
          if (c.peso > pesoPerche && c !== campi[0]) {
            pesoPerche = c.peso;
            perche = frase;
          }
        }
        if (qui) tutti += c.peso;
      }
      // Conta il campo migliore; gli altri campi che la dicono anche loro aggiungono poco, ma rompono i
      // pari: chi ha «rider» nel mansionario E nella descrizione viene prima di chi lo ha una volta sola.
      punti += (migliore + 0.15 * (tutti - migliore)) * (rara.get(radQ) ?? 0);
    }
    for (const [a, b] of coppie) {
      let migliore = 0;
      for (const c of campi) {
        if (c.peso <= migliore) continue;
        if (c.fila.some((f) => f.some((t, i) => i > 0 && tocca(a, f[i - 1]) && tocca(b, t)))) migliore = c.peso;
      }
      punti += (migliore * ((rara.get(a) ?? 0) + (rara.get(b) ?? 0))) / 2;
    }
    if (punti > 0) out.push({ nome: s.nome, punti: Math.round(punti * 100) / 100, perche: perche || s.descrizione });
  }
  return out.sort((a, b) => b.punti - a.punti || a.nome.localeCompare(b.nome)).slice(0, quanti);
}
