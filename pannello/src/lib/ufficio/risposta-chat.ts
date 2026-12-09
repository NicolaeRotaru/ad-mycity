/**
 * COME SI MOSTRA UNA RISPOSTA NELLA CHAT DELL'UFFICIO (Nicola, 9/12/2026: «vorrei che venga migliorato il modo
 * in cui viene scritto»).
 *
 * Prima la risposta andava a schermo così com'era: i «##» e i «**» si vedevano come simboli, e una risposta di
 * 20.000 caratteri (il lavoro dei dieci senior sul SEO, 9/12 alle 22:47) era un muro da scorrere. Qui la si
 * divide in sezioni ai titoli: il punto e «Cosa non ho verificato» restano sempre aperti, il resto di una
 * risposta lunga parte chiuso e Nicola apre solo quello che gli serve. Le righe «Chi ci ha lavorato» e
 * «Colleghi sentiti» vanno in fondo, sempre visibili, ovunque l'AD le abbia scritte; l'avviso del taglio
 * (NOTA_TAGLIO) pure, fuori da ogni sezione.
 *
 * Regge anche le risposte scritte prima della regola: un blocco noto senza «##» («Il punto adesso» da solo su una
 * riga) conta come titolo; le righe di separazione («────») spariscono.
 *
 * La regola che tiene (collaudo del 10/12/2026): NIENTE SI PERDE. Ogni riga che non è un separatore, un titolo o una
 * riga del piede finisce in `inizio` o nel corpo di una sezione, e un titolo resta anche senza niente sotto. Per
 * questo le righe in maiuscolo NON sono titoli: «ATTENZIONE: SOLDI VERI», «FIRMA IL CONTRATTO» o la testata di una
 * tabella sparivano dentro una sezione chiusa. Funzione pura: la prova è lib/ufficio-risposta-chat.test.mts.
 */
import { NOTA_TAGLIO } from "./compito";

export type SezioneRisposta = { titolo: string; corpo: string; aperta: boolean };
export type RispostaDivisa = {
  /** Il testo prima del primo titolo (in una risposta corta, spesso è tutto). */
  inizio: string;
  sezioni: SezioneRisposta[];
  /** «Chi ci ha lavorato: …», «Colleghi sentiti: …»: in fondo, sempre visibili. */
  piede: string[];
  /** true = le sezioni con un corpo, non sempre aperte, partono chiuse. */
  lunga: boolean;
  /** true = la risposta è stata tagliata (finiva con NOTA_TAGLIO): l'avviso si mostra a parte. */
  tagliata: boolean;
};

/** I blocchi che la regola di scrittura mette in cima (cervello/scrittura-umana.md): mai chiusi. */
export const TITOLI_APERTI = ["Il punto adesso", "Cosa non ho verificato", "In parole semplici", "Cosa cambia per te", "Cosa devi fare", "Avvisi dell'AD"];
/** Le sezioni che la chat sa riconoscere anche senza «##» davanti. «Avvisi dell'AD:» lo attacca il Pannello in fondo alla
 *  risposta (via-ad.ts, leggiEsito): sezione sua e aperta, sennò finiva dentro «Dettagli tecnici», chiusa. */
const TITOLI_NOTI = [...TITOLI_APERTI, "Dettagli tecnici"];

/** Sopra questa lunghezza la risposta si mostra a sezioni chiuse (basta una: anche i soli dettagli tecnici, lunghi, nascondevano il resto). */
export const SOGLIA_LUNGA = 1800;

const RECINTO = /^\s*(```|~~~)/;
const TITOLO_MD = /^\s{0,3}#{1,4}\s+(.+?)\s*#*\s*$/;
// Una riga fatta solo di trattini, linee o uguali: in Markdown «Testo\n---» trasformerebbe «Testo» in un titolo.
const SEPARATORE = /^\s*[─━—–═=_*~·-]{3,}\s*$/;
const PIEDE = /^\s*(?:[-*]\s+)?\**\s*(chi ci ha lavorato|colleghi sentiti)\s*\**\s*:\s*\**\s*(.*?)\s*$/i;
const VOCE = /^\s*[-*+]\s+(.+?)\s*$/;
const PAROLA_PIEDE: Record<string, string> = { "chi ci ha lavorato": "Chi ci ha lavorato", "colleghi sentiti": "Colleghi sentiti" };

const pulisciTitolo = (t: string) =>
  t
    .replace(/\*\*|__/g, "")
    .replace(/\s*:\s*$/, "")
    .trim();
const normale = (t: string) => t.replace(/^\d+(?:\.\d+)*\s*[.)|:-]?\s*/, "").trim().toLowerCase();

/** Un blocco noto scritto senza «##», da solo sulla riga: «Il punto adesso», «Cosa non ho verificato:». */
function bloccoNoto(riga: string): string | null {
  const t = pulisciTitolo(riga);
  return t && TITOLI_NOTI.some((x) => x.toLowerCase() === normale(t)) ? t : null;
}

export const sezioneAperta = (titolo: string) => {
  const n = normale(titolo);
  return TITOLI_APERTI.some((x) => n === x.toLowerCase() || n.startsWith(x.toLowerCase() + " "));
};

export function dividiRisposta(testo: string): RispostaDivisa {
  let tutto = String(testo ?? "").replace(/\r\n?/g, "\n");
  const tagliata = tutto.endsWith(NOTA_TAGLIO);
  if (tagliata) tutto = tutto.slice(0, -NOTA_TAGLIO.length);
  const piede: string[] = [];
  const blocchi: { titolo: string | null; righe: string[] }[] = [{ titolo: null, righe: [] }];
  let recinto = false;
  // «Chi ci ha lavorato:» da solo, con i nomi in un elenco sotto: le voci vanno con lui, nel piede.
  let piedeInAttesa: { parola: string; voci: string[] } | null = null;
  const chiudiPiede = () => {
    if (piedeInAttesa?.voci.length) piede.push(`${piedeInAttesa.parola}: ${piedeInAttesa.voci.join(", ")}`);
    piedeInAttesa = null;
  };
  for (const riga of tutto.split("\n")) {
    const blocco = blocchi[blocchi.length - 1];
    if (RECINTO.test(riga)) {
      chiudiPiede();
      recinto = !recinto;
      blocco.righe.push(riga);
      continue;
    }
    if (recinto) {
      blocco.righe.push(riga);
      continue;
    }
    if (piedeInAttesa) {
      const v = VOCE.exec(riga);
      if (v) {
        piedeInAttesa.voci.push(v[1].replace(/\*\*/g, "").trim());
        continue;
      }
      if (!riga.trim() && piedeInAttesa.voci.length === 0) continue;
      chiudiPiede();
    }
    if (SEPARATORE.test(riga)) continue;
    const p = PIEDE.exec(riga);
    if (p) {
      const parola = PAROLA_PIEDE[p[1].toLowerCase()];
      const resto = p[2].replace(/\*\*/g, "").trim();
      if (resto) piede.push(`${parola}: ${resto}`);
      else piedeInAttesa = { parola, voci: [] };
      continue;
    }
    const md = TITOLO_MD.exec(riga);
    const titolo = md ? pulisciTitolo(md[1]) : bloccoNoto(riga);
    if (titolo) {
      blocchi.push({ titolo, righe: [] });
      continue;
    }
    blocco.righe.push(riga);
  }
  chiudiPiede();
  const corpo = (r: string[]) => r.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  // Un titolo senza niente sotto resta: è testo anche lui (collaudo del 10/12: prima si scartava).
  const sezioni = blocchi.slice(1).map((b) => ({ titolo: b.titolo as string, corpo: corpo(b.righe), aperta: sezioneAperta(b.titolo as string) }));
  const daChiudere = sezioni.filter((s) => !s.aperta && s.corpo).length;
  return { inizio: corpo(blocchi[0].righe), sezioni, piede, lunga: tutto.length > SOGLIA_LUNGA && daChiudere >= 1, tagliata };
}
