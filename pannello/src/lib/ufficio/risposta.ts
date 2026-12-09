/**
 * COME SI MOSTRA UNA RISPOSTA NELLA CHAT DELL'UFFICIO (Nicola, 9/12/2026: «vorrei che venga migliorato il modo
 * in cui viene scritto»).
 *
 * Prima la risposta andava a schermo così com'era: i «##» e i «**» si vedevano come simboli, e una risposta di
 * 20.000 caratteri (il lavoro dei dieci senior sul SEO, 9/12 alle 22:47) era un muro da scorrere. Qui la si
 * divide in sezioni ai titoli: il punto e «Cosa non ho verificato» restano sempre aperti, il resto di una
 * risposta lunga parte chiuso e Nicola apre solo quello che gli serve. Le righe «Chi ci ha lavorato» e
 * «Colleghi sentiti» vanno in fondo, sempre visibili, ovunque l'AD le abbia scritte.
 *
 * Regge anche le risposte scritte prima della regola: un titolo senza «##» («Il punto adesso» da solo su una
 * riga) o tutto in maiuscolo («2. COSA PUÒ ANDARE IN PRIMA PAGINA») conta come titolo; le righe di separazione
 * («────») spariscono. Funzione pura: la prova è lib/ufficio-risposta.test.mts.
 */

export type SezioneRisposta = { titolo: string; corpo: string; aperta: boolean };
export type RispostaDivisa = {
  /** Il testo prima del primo titolo (in una risposta corta, spesso è tutto). */
  inizio: string;
  sezioni: SezioneRisposta[];
  /** «Chi ci ha lavorato: …», «Colleghi sentiti: …»: in fondo, sempre visibili. */
  piede: string[];
  /** true = le sezioni non sempre aperte partono chiuse. */
  lunga: boolean;
};

/** I blocchi che la regola di scrittura mette in cima (cervello/scrittura-umana.md): mai chiusi. */
export const TITOLI_APERTI = ["Il punto adesso", "Cosa non ho verificato", "In parole semplici", "Cosa cambia per te", "Cosa devi fare"];
/** Le sezioni che la chat sa riconoscere anche senza «##» davanti. */
const TITOLI_NOTI = [...TITOLI_APERTI, "Dettagli tecnici"];

/** Sopra questa lunghezza, con almeno due sezioni da chiudere, la risposta si mostra a sezioni chiuse. */
export const SOGLIA_LUNGA = 1800;

const RECINTO = /^\s*(```|~~~)/;
const TITOLO_MD = /^\s{0,3}#{1,4}\s+(.+?)\s*#*\s*$/;
// Una riga fatta solo di trattini, linee o uguali: in Markdown «Testo\n---» trasformerebbe «Testo» in un titolo.
const SEPARATORE = /^\s*[─━—–═=_*~·-]{3,}\s*$/;
const PIEDE = /^\s*(?:[-*]\s+)?\**\s*(chi ci ha lavorato|colleghi sentiti)\s*\**\s*:\s*\**\s*(.*?)\s*$/i;
const PAROLA_PIEDE: Record<string, string> = { "chi ci ha lavorato": "Chi ci ha lavorato", "colleghi sentiti": "Colleghi sentiti" };

const pulisciTitolo = (t: string) =>
  t
    .replace(/\*\*|__/g, "")
    .replace(/\s*:\s*$/, "")
    .trim();
const senzaNumero = (t: string) => t.replace(/^\d+(?:\.\d+)*\s*[.)|:-]?\s*/, "").trim();
const normale = (t: string) => senzaNumero(t).toLowerCase();

/** Un titolo scritto senza «##»: un blocco noto da solo sulla riga, o una riga tutta in maiuscolo. */
function titoloSenzaCancelletto(riga: string, primaVuota: boolean): string | null {
  const t = pulisciTitolo(riga);
  if (!t || t.length > 90) return null;
  const n = normale(t);
  if (TITOLI_NOTI.some((x) => x.toLowerCase() === n)) return t;
  // Tutta in maiuscolo, dopo una riga vuota: «2. COSA PUÒ ANDARE IN PRIMA PAGINA, E QUANDO». Almeno 10 lettere,
  // così «SEO» o «OK» da soli restano testo.
  const lettere = t.replace(/[^\p{L}]/gu, "");
  if (primaVuota && lettere.length >= 10 && lettere === lettere.toUpperCase() && lettere !== lettere.toLowerCase() && !/^[-*+]\s/.test(t)) return t;
  return null;
}

export const sezioneAperta = (titolo: string) => {
  const n = normale(titolo);
  return TITOLI_APERTI.some((x) => n === x.toLowerCase() || n.startsWith(x.toLowerCase() + " "));
};

export function dividiRisposta(testo: string): RispostaDivisa {
  const righe = String(testo ?? "").replace(/\r\n?/g, "\n").split("\n");
  const piede: string[] = [];
  const blocchi: { titolo: string | null; righe: string[] }[] = [{ titolo: null, righe: [] }];
  let recinto = false;
  let primaVuota = true;
  for (const riga of righe) {
    const blocco = blocchi[blocchi.length - 1];
    if (RECINTO.test(riga)) {
      recinto = !recinto;
      blocco.righe.push(riga);
      primaVuota = false;
      continue;
    }
    if (recinto) {
      blocco.righe.push(riga);
      continue;
    }
    if (SEPARATORE.test(riga)) continue;
    const p = PIEDE.exec(riga);
    if (p) {
      const resto = p[2].replace(/\*\*/g, "").trim();
      if (resto) piede.push(`${PAROLA_PIEDE[p[1].toLowerCase()]}: ${resto}`);
      continue;
    }
    const md = TITOLO_MD.exec(riga);
    const titolo = md ? pulisciTitolo(md[1]) : titoloSenzaCancelletto(riga, primaVuota);
    if (titolo) {
      blocchi.push({ titolo, righe: [] });
      primaVuota = true;
      continue;
    }
    blocco.righe.push(riga);
    primaVuota = riga.trim() === "";
  }
  const corpo = (r: string[]) => r.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const sezioni = blocchi
    .slice(1)
    .map((b) => ({ titolo: b.titolo as string, corpo: corpo(b.righe), aperta: sezioneAperta(b.titolo as string) }))
    // Un titolo senza niente sotto (per esempio «Dettagli tecnici» e poi solo le righe del piede) non serve.
    .filter((s) => s.corpo || s.aperta);
  const daChiudere = sezioni.filter((s) => !s.aperta).length;
  return { inizio: corpo(blocchi[0].righe), sezioni, piede, lunga: String(testo ?? "").length > SOGLIA_LUNGA && daChiudere >= 2 };
}
