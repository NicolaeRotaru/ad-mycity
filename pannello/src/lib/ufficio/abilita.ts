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
    "servono ho hai abbiamo dammi trova trovami prepara preparami scrivi scrivimi aiuto aiutami qualcosa tutto tutti"
  ).split(" "),
);

/** «Negozi», «negozio» → «negoz»; «bando», «bandi» → «band». Sotto le 3 lettere la parola resta intera. */
export function radice(parola: string): string {
  const p = parola
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  const r = p.replace(/[aeiou]+$/, "");
  return r.length >= 3 ? r : p;
}

export function radici(testo: string): string[] {
  const parole = String(testo || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !VUOTE.has(w));
  return [...new Set(parole.map(radice))];
}

/**
 * Una radice della richiesta tocca una radice del testo: uguale, o (da 6 lettere) l'inizio di una più
 * lunga, così «fattura» trova «fatturazione». Sotto le 6 lettere solo uguale: «comune» non deve trovare
 * «comunicato».
 */
export function tocca(q: string, t: string): boolean {
  return q === t || (q.length >= 6 && t.startsWith(q));
}

const PESI = { nome: 5, richieste: 3, sa_fare: 2, descrizione: 1 } as const;

/**
 * I senior che sanno fare quello che Nicola ha scritto, dal più adatto. Ognuno con «perché»: la frase del
 * suo mansionario che ha fatto centro, da mostrare accanto al nome. Richiesta vuota: nessuno.
 */
export function chiSaFare(richiesta: string, squadra: ProfiloSenior[], quanti = 5): Candidato[] {
  const q = radici(richiesta);
  if (!q.length) return [];
  const schede = squadra.map((s) => ({
    s,
    campi: [
      { peso: PESI.nome, frasi: [s.nome.replace(/-/g, " ")] },
      { peso: PESI.richieste, frasi: s.richieste ?? [] },
      { peso: PESI.sa_fare, frasi: s.sa_fare ?? [] },
      { peso: PESI.descrizione, frasi: [s.descrizione] },
    ].map((c) => ({ ...c, rad: c.frasi.map(radici) })),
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
      for (const c of campi) {
        for (const [i, frase] of c.frasi.entries()) {
          if (!c.rad[i].some((t) => tocca(radQ, t))) continue;
          if (c.peso > migliore) migliore = c.peso;
          if (c.peso > pesoPerche && c !== campi[0]) {
            pesoPerche = c.peso;
            perche = frase;
          }
        }
      }
      punti += migliore * (rara.get(radQ) ?? 0);
    }
    if (punti > 0) out.push({ nome: s.nome, punti: Math.round(punti * 100) / 100, perche: perche || s.descrizione });
  }
  return out.sort((a, b) => b.punti - a.punti || a.nome.localeCompare(b.nome)).slice(0, quanti);
}
