import { NextRequest, NextResponse } from "next/server";
import { creaLavoroEsito, leggiRigheCompitiUfficio } from "@/lib/store";
import squadra from "@/lib/ufficio/squadra.json";
import { leggiCompito, preparaCompito, type CompitoUfficio } from "@/lib/ufficio/compito";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
// Come /api/lavori: sopra il budget interno della scrittura (~8 s), così l'errore vero torna sempre.
export const maxDuration = 20;

// I COMPITI DATI DALL'UFFICIO (Nicola, 7/12/2026). Il testo e le regole sono in @/lib/ufficio/compito
// (provati da lib/ufficio-compito.test.mts); qui solo la lettura e la scrittura della coda vera.

/** GET: gli ultimi compiti dati dall'ufficio. `compiti: null` = la coda non si legge, non «nessun compito». */
export async function GET() {
  const righe = await leggiRigheCompitiUfficio(34);
  const compiti = righe == null ? null : righe.map(leggiCompito).filter((c): c is CompitoUfficio => c != null);
  return NextResponse.json({ compiti });
}

/** POST {senior | stanza, testo}: mette il compito in coda. Lo stesso controllo d'ingresso di ogni API (middleware). */
export async function POST(req: NextRequest) {
  let corpo: Record<string, unknown> = {};
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Richiesta non leggibile." }, { status: 400 });
  }
  const pronto = preparaCompito({ senior: corpo.senior, stanza: corpo.stanza, testo: corpo.testo }, squadra, new Date());
  if (!pronto.ok) return NextResponse.json({ ok: false, error: pronto.errore }, { status: 400 });

  const esito = await creaLavoroEsito(pronto.richiesta, "analisi", undefined, undefined, pronto.esperto || undefined);
  if (!esito.ok) {
    const parole = {
      config: "La memoria non è collegata al Pannello",
      timeout: "Il database della coda non ha risposto in tempo",
      rete: "Non sono riuscito a raggiungere il database della coda",
      rifiuto: "Il database della coda ha rifiutato il compito",
    }[esito.motivo];
    return NextResponse.json(
      {
        ok: false,
        error: `${parole}: il compito NON è partito. ${
          esito.motivo === "config" ? "Vanno collegate le chiavi della memoria su Vercel." : esito.motivo === "rifiuto" ? "Va sistemato, riprovare non basta." : "Riprova."
        }`,
      },
      { status: esito.motivo === "config" ? 503 : 502 },
    );
  }
  return NextResponse.json({
    ok: true,
    compito: leggiCompito({ ...esito.lavoro, richiesta: pronto.richiesta }),
    richiesta: pronto.richiesta,
  });
}
