import { NextRequest, NextResponse } from "next/server";
import { difesaEsitoCompito } from "@/lib/serratura";
import { cambiaCompitoUfficioSeStato } from "@/lib/store";
import { leggiEsito } from "@/lib/ufficio/via-ad";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 20;

// LA RISPOSTA DELL'AD A UN COMPITO DELL'UFFICIO (Nicola, 8/12/2026). La chiama solo il flusso n8n
// «28 · Compito dall'Ufficio», dopo «90b · Chiedi all'AD per l'Ufficio» (o «90 · Chiedi all'AD»). La rotta è esente dalla serratura perché n8n
// non è un browser: la sua difesa è `difesaEsitoCompito`, eseguita qui per prima cosa.
// Cambia solo una riga della coda che comincia con «[ufficio]» ed è ancora «in coda» o «in corso».

export async function POST(req: NextRequest) {
  const porta = difesaEsitoCompito({
    segreto: process.env.N8N_COMPITI_SEGRETO,
    header: { "x-mycity-segreto": req.headers.get("x-mycity-segreto") },
  });
  if (!porta.ammessa) return NextResponse.json({ ok: false, error: porta.motivo }, { status: porta.status });

  let corpo: unknown = null;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "corpo non leggibile" }, { status: 400 });
  }
  const esito = leggiEsito(corpo);
  if (!esito.ok) return NextResponse.json({ ok: false, error: esito.errore }, { status: 400 });

  const riga = await cambiaCompitoUfficioSeStato(esito.id, ["in_attesa", "in_corso"], { stato: esito.stato, risultato: esito.risultato });
  if (riga === "non_collegata") return NextResponse.json({ ok: false, error: "la memoria del Pannello non risponde: riprova" }, { status: 503 });
  if (!riga) return NextResponse.json({ ok: false, error: "nessun compito dell'ufficio aperto con questo id" }, { status: 409 });
  return NextResponse.json({ ok: true, stato: esito.stato });
}
