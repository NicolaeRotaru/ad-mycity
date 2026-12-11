import { NextRequest, NextResponse } from "next/server";
import { difesaEsitoCompito } from "@/lib/serratura";
import { cambiaCompitoUfficioSeStato, leggiCompitiUfficioAperti } from "@/lib/store";
import { MINUTI_ORFANO, motivoOrfano, orfani } from "@/lib/ufficio/turno";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 30;

// I COMPITI ORFANI DELL'UFFICIO (Nicola, 9/12/2026: «fai fare a n8n tutto quello che fa il server»). La chiama
// solo il flusso n8n «28b · Turno dei senior», ogni 15 minuti: esente dal login, difesa dal segreto dei compiti. Il
// server chiudeva da solo i lavori rimasti appesi; da quando è spento un compito senza risposta restava «in corso» per
// sempre. Qui si chiude in «errore», col motivo, solo se nessuno l'ha toccato nell'ultima ora. Le regole: @/lib/ufficio/turno.

/** Quanti compiti aperti guarda un giro: bastano, e un giro non deve durare più di qualche secondo. */
const QUANTI_APERTI = 50;

export async function POST(req: NextRequest) {
  const porta = difesaEsitoCompito({
    segreto: process.env.N8N_COMPITI_SEGRETO,
    header: { "x-mycity-segreto": req.headers.get("x-mycity-segreto") },
  });
  if (!porta.ammessa) return NextResponse.json({ ok: false, error: porta.motivo }, { status: porta.status });

  const testo = await req.text().catch(() => "");
  // Si chiude davvero solo se n8n dice `prova: false` (lo dice il 28b in MODALITA vero): un corpo vuoto o storto è una prova.
  let prova = true;
  if (testo.trim()) {
    try {
      const c = JSON.parse(testo) as { prova?: unknown } | null;
      prova = !(!!c && typeof c === "object" && c.prova === false);
    } catch {
      return NextResponse.json({ ok: false, error: "corpo non leggibile" }, { status: 400 });
    }
  }

  const aperti = await leggiCompitiUfficioAperti(QUANTI_APERTI);
  if (aperti == null) return NextResponse.json({ ok: false, error: "la coda dell'ufficio non si legge" }, { status: 503 });

  const adesso = new Date();
  const trovati = orfani(aperti, adesso);
  if (prova) return NextResponse.json({ ok: true, prova: true, aperti: aperti.length, orfani: trovati });

  // La soglia va anche nella scrittura: se la risposta dell'AD arriva proprio adesso, la riga è cambiata e resta sua.
  const fermaDa = new Date(adesso.getTime() - MINUTI_ORFANO * 60_000).toISOString();
  const chiusi: typeof trovati = [];
  let nonScritti = 0;
  for (const o of trovati) {
    const riga = await cambiaCompitoUfficioSeStato(o.id, ["in_attesa", "in_corso"], { stato: "errore", risultato: motivoOrfano(o.minuti) }, fermaDa);
    if (riga === "non_collegata") nonScritti++;
    else if (riga) chiusi.push(o);
  }
  return NextResponse.json({ ok: nonScritti === 0, aperti: aperti.length, chiusi, ...(nonScritti ? { error: `${nonScritti} compiti orfani non si sono potuti chiudere: riprovo al prossimo giro` } : {}) });
}
