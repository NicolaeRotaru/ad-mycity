import { NextRequest, NextResponse } from "next/server";
import { cambiaCompitoUfficioSeStato, getLavoroById } from "@/lib/store";
import { senzaLogin } from "@/lib/accesso-rotta";
import { leggiCompito } from "@/lib/ufficio/compito";
import { idDaFermare, notaFermato, rispostaFermaMancata, STATI_FERMABILI } from "@/lib/ufficio/ferma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 20;

// FERMA UN MESSAGGIO GIÀ MANDATO DALL'UFFICIO (Nicola, 10/12/2026). Le regole e cosa NON fa sono in
// @/lib/ufficio/ferma (provate da lib/ufficio-ferma.test.mts). Solo col login: la chiede il middleware
// (ROTTE_CON_LOGIN = /api/ufficio) e la richiede di nuovo la rotta.

/** POST {id}: la riga passa ad «annullato» solo se è ancora in coda o in corso, e solo se è dell'ufficio. */
export async function POST(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  let corpo: unknown = null;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Richiesta non leggibile." }, { status: 400 });
  }
  const id = idDaFermare(corpo);
  if (!id) return NextResponse.json({ ok: false, error: "Manca il messaggio da fermare." }, { status: 400 });

  const riga = await cambiaCompitoUfficioSeStato(id, [...STATI_FERMABILI], { stato: "annullato", risultato: notaFermato(new Date()) });
  if (riga === "non_collegata")
    return NextResponse.json({ ok: false, error: "La memoria del Pannello non risponde: il messaggio NON è fermato. Riprova fra poco." }, { status: 503 });
  if (riga) return NextResponse.json({ ok: true, stato: "annullato", compito: leggiCompito(riga) });

  // Niente è cambiato: si rilegge la riga per dire il perché vero (già fermato, risposta appena arrivata, non c'è).
  const ora = await getLavoroById(id).catch(() => null);
  const { status, corpo: fuoriCorpo } = rispostaFermaMancata(ora);
  return NextResponse.json(fuoriCorpo, { status });
}
