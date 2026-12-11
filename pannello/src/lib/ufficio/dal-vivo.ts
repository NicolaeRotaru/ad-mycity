/**
 * DAL VIVO — trasforma la risposta di /api/ufficio nella forma che il disegno della pianta legge
 * (la stessa del prototipo approvato: S stati a una lettera, P profili corti, E eventi a tupla).
 *
 * Funzione pura. Niente numeri inventati: il battito dei 60 giorni (B) e la striscia di 30 giorni di
 * ogni senior (H) arrivano solo se la risposta li porta; altrimenti restano vuoti e la pagina scrive
 * «da collegare».
 */
import type { StatoSenior, Ufficio } from "./stato";

export type Lettera = "L" | "A" | "C" | "E" | "S" | "D" | "M";
export const LETTERA: Record<StatoSenior, Lettera> = {
  lavora: "L",
  "aspetta-te": "A",
  consegnato: "C",
  errore: "E",
  sveglio: "S",
  dorme: "D",
  mai: "M",
};

/** Un membro di squadra.json, quanto basta. */
export type MembroSquadra = {
  nome: string;
  descrizione?: string;
  sa_fare?: string[];
  richieste?: string[];
  rimanda?: { per?: string; a?: string }[];
  modello?: string | null;
};
export type StanzaSquadra = { titolo: string; membri: MembroSquadra[] };

/** Il profilo corto di un senior, con gli stessi campi del prototipo. */
export type ProfiloCorto = {
  st: string; // stanza
  de: string; // descrizione
  sa: string[]; // cosa sa fare
  re: string[]; // compiti pronti
  ri: [per: string, a: string][]; // passa il lavoro a
  mo: string | null; // modello
  q: string | null; // quando, l'ultima traccia
  c: string; // cosa, l'ultima traccia
  es: number | null; // esiti
};

/** Il battito, se la risposta lo porta: un numero di esiti per giorno, dal più vecchio a oggi. */
export type Battito = { giorni: string[]; totale: number[]; perChi: Record<string, number[]> };

export type DatiPianta = {
  S: Record<string, Lettera>;
  P: Record<string, ProfiloCorto>;
  E: [quando: string, chi: string, verso: string | null, testo: string, tipo: string, fonte: string][];
  G: string[];
  B: number[];
  H: Record<string, number[]>;
  coda: Ufficio["coda"] | null;
  wk: { vivo: boolean | null } | null;
  ora: string | null;
};

export const PROFILO_AD: Omit<ProfiloCorto, "q" | "c" | "es"> = {
  st: "Direzione",
  de: "L'AD digitale: dirige la squadra, sceglie a chi dare ogni lavoro e ti porta le decisioni da firmare.",
  sa: ["scegliere il senior giusto per ogni lavoro", "dividere un lavoro grande fra più senior", "controllare i risultati e riportarteli"],
  re: ["fai un giro e dimmi cosa resta da fare", "non so a chi darlo: scegli tu"],
  ri: [],
  mo: null,
};

/** I profili dai mansionari veri (squadra.json), senza la parte viva. */
export function profiliDa(stanze: StanzaSquadra[]): Record<string, Omit<ProfiloCorto, "q" | "c" | "es">> {
  const P: Record<string, Omit<ProfiloCorto, "q" | "c" | "es">> = { AD: PROFILO_AD };
  for (const s of stanze)
    for (const m of s.membri)
      P[m.nome] = {
        st: s.titolo,
        de: m.descrizione || "",
        sa: m.sa_fare || [],
        re: m.richieste || [],
        // Tutta la rubrica (fino a 8, il tetto di genera-squadra-ufficio): senza i fili sulla pianta non c'è più un
        // disegno da tenere sgombro, e un collega che manca è un collega che Nicola non trova (11/12/2026).
        ri: (m.rimanda || []).filter((r) => r.a).map((r) => [r.per || "", r.a as string]),
        mo: m.modello ?? null,
      };
  return P;
}

function battitoValido(b: unknown): b is Battito {
  if (!b || typeof b !== "object") return false;
  const x = b as Battito;
  return Array.isArray(x.giorni) && Array.isArray(x.totale) && x.giorni.length === x.totale.length && x.totale.every((n) => Number.isFinite(n)) && !!x.perChi && typeof x.perChi === "object";
}

export function datiPianta(
  dati: (Ufficio & { worker?: { vivo: boolean | null } | null; battito?: unknown }) | null,
  profili: Record<string, Omit<ProfiloCorto, "q" | "c" | "es">>,
): DatiPianta {
  const S: Record<string, Lettera> = {};
  const P: Record<string, ProfiloCorto> = {};
  const vivi = new Map((dati?.senior ?? []).map((s) => [s.nome, s]));
  for (const [nome, base] of Object.entries(profili)) {
    const s = vivi.get(nome);
    S[nome] = s ? LETTERA[s.stato] ?? "M" : "M";
    P[nome] = { ...base, q: s?.ultima?.quando ?? null, c: (s?.ultima?.cosa ?? "").slice(0, 120), es: s?.esiti ?? null };
  }
  const b = battitoValido(dati?.battito) ? (dati!.battito as Battito) : null;
  return {
    S,
    P,
    E: (dati?.eventi ?? []).map((e) => [e.quando, e.chi, e.verso, e.testo.slice(0, 140), e.tipo, e.fonte]),
    G: b ? b.giorni : [],
    B: b ? b.totale : [],
    H: b ? b.perChi : {},
    coda: dati?.coda ?? null,
    wk: dati ? { vivo: dati.worker?.vivo ?? null } : null,
    ora: dati?.ora ?? null,
  };
}
