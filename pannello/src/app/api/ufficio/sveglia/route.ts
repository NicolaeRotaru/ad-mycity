import { NextRequest, NextResponse } from "next/server";
import { difesaEsitoCompito } from "@/lib/serratura";
import { cambiaCompitoUfficioSeStato, creaLavoroEsito, leggiCompitiUfficioColSegno } from "@/lib/store";
import { leggiCaccia } from "@/lib/ufficio/caccia-server";
import { readVaultFile } from "@/lib/vault";
import squadra from "@/lib/ufficio/squadra.json";
import sveglie from "@/lib/ufficio/sveglie.json";
import {
  INIZIO_NON_PARTITA,
  LIMITE_RIGHE,
  PERCORSO_GIRI_NOTIZIA,
  SEGNO_SVEGLIA,
  candidatiSveglia,
  inizioFinestraSveglia,
  leggiGiriNotizia,
  leggiRichiestaSveglia,
  preparaSveglia,
  scegliSveglie,
  sveglieNellaCoda,
  type VoceRegistro,
} from "@/lib/ufficio/sveglia";
import { corpoPerN8n, mandaCompito, NOTA_IN_CORSO, scegliVia } from "@/lib/ufficio/via-ad";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
// La caccia e i giri della notizia si leggono al massimo in 8 s, la coda scrive fino a ~8 s e l'invio a n8n aspetta fino a 10 s.
export const maxDuration = 30;

// LA SVEGLIA DEI SENIOR (Nicola, 10/12/2026: «voglio che siano proprio tutti i senior che da soli si accendono, si
// svegliano, vedono se il lavoro che possono fare lo possono fare adesso»). La chiamano il flusso n8n «28c · Sveglia dei
// senior» ogni 15 minuti e il «21 · Sentinella dei dati» quando un segnale scatta: è esente dal login (n8n non è un
// browser) e la difende il segreto dei compiti, controllato qui per prima cosa. Chi svegliare lo decidono le regole pure
// di @/lib/ufficio/sveglia; qui solo il leggere (coda, caccia) e lo scrivere: UN compito per l'AD nella coda, mandato al
// flusso 28 come un compito dato a mano, con la fonte «sveglia».

const ROSTER = new Set(squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome)));
const REGISTRO = sveglie.senior as VoceRegistro[];
const ATTESA_CACCIA_MS = 8_000;

/** Una lettura, ma non oltre `ms`: una lettura lenta non deve far scadere la rotta a metà scrittura. Scaduta = null. */
async function entro<T>(ms: number, lettura: Promise<T | null>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const scaduta = new Promise<null>((ok) => {
    timer = setTimeout(() => ok(null), ms);
  });
  try {
    return await Promise.race([lettura.catch(() => null), scaduta]);
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: NextRequest) {
  const porta = difesaEsitoCompito({
    segreto: process.env.N8N_COMPITI_SEGRETO,
    header: { "x-mycity-segreto": req.headers.get("x-mycity-segreto") },
  });
  if (!porta.ammessa) return NextResponse.json({ ok: false, error: porta.motivo }, { status: porta.status });

  const testo = await req.text().catch(() => "");
  let corpo: unknown = null;
  if (testo.trim()) {
    try {
      corpo = JSON.parse(testo);
    } catch {
      return NextResponse.json({ ok: false, error: "corpo non leggibile" }, { status: 400 });
    }
  }
  const r = leggiRichiestaSveglia(corpo, ROSTER);
  if (!r.ok) return NextResponse.json({ ok: false, error: r.errore }, { status: 400 });

  const adesso = new Date();
  // I conti si fanno sulle sveglie già date: senza sapere quante ce ne sono state, non si sveglia nessuno.
  const righe = await leggiCompitiUfficioColSegno(SEGNO_SVEGLIA, inizioFinestraSveglia(adesso), LIMITE_RIGHE, true);
  if (righe == null) return NextResponse.json({ ok: false, error: "la coda dell'ufficio non si legge: nessuna sveglia, riprova" }, { status: 503 });
  // Più righe di quante se ne leggono vuol dire che i conti non sono interi: meglio nessuna sveglia che una di troppo.
  if (righe.length >= LIMITE_RIGHE) {
    return NextResponse.json({ ok: false, error: `nella coda ci sono almeno ${LIMITE_RIGHE} sveglie dell'ultimo giorno: i conti non sono interi, nessuna sveglia` }, { status: 503 });
  }

  // La caccia e i giri della notizia, insieme e al massimo in 8 secondi. Un verbale della notizia che non si legge non
  // frena nessuno (giunta 3b del contratto, accordo con la sessione della notizia del 10/12).
  const [caccia, giriNotizia] = await Promise.all([
    entro(ATTESA_CACCIA_MS, leggiCaccia(adesso.getTime())),
    entro(ATTESA_CACCIA_MS, readVaultFile(PERCORSO_GIRI_NOTIZIA)),
  ]);
  const { candidati, scartati: primi, avvisi } = candidatiSveglia({ segnali: r.segnali, caccia, registro: REGISTRO, adesso });
  const scelta = scegliSveglie({ candidati, passate: sveglieNellaCoda(righe), adesso, gruppo: r.gruppo, notizie: leggiGiriNotizia(giriNotizia) });
  const base = {
    prova: r.prova,
    gruppo: r.chi,
    scelti: scelta.scelti.map((s) => ({ senior: s.senior, chiave: s.chiave, colore: s.colore, motivo: s.motivo })),
    scartati: [...primi, ...scelta.scartati],
    conti: scelta.conti,
    avvisi,
  };
  const strada = scegliVia({ url: process.env.N8N_COMPITI_URL, segreto: process.env.N8N_COMPITI_SEGRETO });

  if (r.prova) {
    return NextResponse.json({ ok: true, ...base, strada: strada.via, richiesta: scelta.scelti.length ? preparaSveglia(scelta.scelti, adesso, REGISTRO) : null });
  }
  if (!scelta.scelti.length) return NextResponse.json({ ok: true, niente: true, ...base });
  if (strada.via === "coda") return NextResponse.json({ ok: false, error: `la sveglia non parte: ${strada.motivo}`, ...base }, { status: 503 });

  const richiesta = preparaSveglia(scelta.scelti, adesso, REGISTRO);
  const esito = await creaLavoroEsito(richiesta, "analisi");
  if (!esito.ok) return NextResponse.json({ ok: false, error: `la coda dell'ufficio non ha preso la sveglia (${esito.motivo})`, ...base }, { status: 502 });
  const lavoro = esito.lavoro;

  const invio = await mandaCompito(
    strada,
    corpoPerN8n({ id: lavoro.id, chi: "AD", esperto: "", squadra: false, richiesta, origine: req.nextUrl.origin, fonte: "sveglia" }),
  );
  if (invio.preso) {
    await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "in_corso", risultato: NOTA_IN_CORSO });
    return NextResponse.json({ ok: true, ...base, via: "ad", id: lavoro.id });
  }
  if (invio.certo) {
    // Queste prime parole tolgono la riga dai tetti e dalla dedup (lib/ufficio/sveglia, `nonPartita`): non cambiarle da sole.
    await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "errore", risultato: `${INIZIO_NON_PARTITA}: ${invio.motivo}.` });
    return NextResponse.json({ ok: false, error: `la sveglia non è partita: ${invio.motivo}`, ...base, id: lavoro.id }, { status: 502 });
  }
  // Non si sa: n8n può averlo preso. La riga resta in coda e conta nei tetti; la chiude n8n con la risposta, o il giro
  // degli orfani dopo un'ora.
  return NextResponse.json({ ok: true, ...base, via: "incerto", id: lavoro.id, motivo: invio.motivo });
}
