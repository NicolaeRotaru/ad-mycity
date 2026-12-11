import { NextRequest, NextResponse } from "next/server";
import { difesaEsitoCompito } from "@/lib/serratura";
import { cambiaCompitoUfficioSeStato, creaLavoroEsito, leggiCompitiUfficioColSegno } from "@/lib/store";
import squadra from "@/lib/ufficio/squadra.json";
import { inizioFinestraTurno, leggiRichiestaTurno, preparaTurno, SEGNO_TURNO, turnoRecente } from "@/lib/ufficio/turno";
import { corpoPerN8n, mandaCompito, NOTA_IN_CORSO, scegliVia } from "@/lib/ufficio/via-ad";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
// La scrittura nella coda usa fino a ~8 s e l'invio a n8n fino a 10 s, come i compiti dati a mano.
export const maxDuration = 30;

// IL TURNO DEI SENIOR (Nicola, 9/12/2026: «costruisci la seconda strada»). La chiama solo il flusso n8n «28b · Turno
// dei senior», a orario: è esente dal login (non è un browser) e la difende lo stesso segreto dei compiti, controllato
// qui per prima cosa. Scrive UN compito per l'AD nella coda dell'ufficio e lo manda al flusso 28, come un compito dato
// a mano. Chi va in turno lo decide l'AD con cervello/turno-senior.mjs: le regole sono in @/lib/ufficio/turno.

const ROSTER = new Set(squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome)));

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
  const r = leggiRichiestaTurno(corpo, ROSTER);
  if (!r.ok) return NextResponse.json({ ok: false, error: r.errore }, { status: 400 });

  const adesso = new Date();
  const richiesta = preparaTurno(r.quanti, r.convoca, adesso);
  const strada = scegliVia({ url: process.env.N8N_COMPITI_URL, segreto: process.env.N8N_COMPITI_SEGRETO });

  // Due turni non partono a meno di 20 ore: se n8n riprova, il lavoro dell'AD non raddoppia. Si leggono i turni delle
  // ultime 20 ore, non le ultime righe qualunque. Una coda che non si legge ferma il turno: senza sapere se c'è già, è
  // meglio non darne un secondo.
  const righe = await leggiCompitiUfficioColSegno(SEGNO_TURNO, inizioFinestraTurno(adesso), 20);
  if (righe == null) return NextResponse.json({ ok: false, error: "la coda dell'ufficio non si legge: il turno non parte, riprova" }, { status: 503 });
  const gia = turnoRecente(righe, adesso);
  if (gia) return NextResponse.json({ ok: true, gia: true, id: gia.id, stato: gia.stato, prova: r.prova });

  if (r.prova) {
    return NextResponse.json({ ok: true, prova: true, quanti: r.quanti, convoca: r.convoca, strada: strada.via, richiesta });
  }
  if (strada.via === "coda") return NextResponse.json({ ok: false, error: `il turno non parte: ${strada.motivo}` }, { status: 503 });

  const esito = await creaLavoroEsito(richiesta, "analisi");
  if (!esito.ok) return NextResponse.json({ ok: false, error: `la coda dell'ufficio non ha preso il turno (${esito.motivo})` }, { status: 502 });
  const lavoro = esito.lavoro;

  const invio = await mandaCompito(
    strada,
    corpoPerN8n({ id: lavoro.id, chi: "AD", esperto: "", squadra: false, richiesta, origine: req.nextUrl.origin, fonte: "turno" }),
  );
  if (invio.preso) {
    await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "in_corso", risultato: NOTA_IN_CORSO });
    return NextResponse.json({ ok: true, via: "ad", id: lavoro.id, quanti: r.quanti, convoca: r.convoca });
  }
  if (invio.certo) {
    await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "errore", risultato: `Il turno dei senior non è partito: ${invio.motivo}.` });
    return NextResponse.json({ ok: false, error: `il turno non è partito: ${invio.motivo}` }, { status: 502 });
  }
  // Non si sa: n8n può averlo preso. La riga resta in coda; la chiude n8n con la risposta, o il giro degli orfani dopo un'ora.
  return NextResponse.json({ ok: true, via: "incerto", id: lavoro.id, motivo: invio.motivo });
}
