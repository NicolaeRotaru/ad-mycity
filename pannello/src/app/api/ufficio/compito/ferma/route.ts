import { NextRequest, NextResponse } from "next/server";
import { cambiaCompitoUfficioSeStato, getLavoroById, type Lavoro } from "@/lib/store";
import { senzaLogin } from "@/lib/accesso-rotta";
import { leggiCompito } from "@/lib/ufficio/compito";
import { fermaMessaggio } from "@/lib/ufficio/ferma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 20;

// FERMA UN MESSAGGIO GIÀ MANDATO DALL'UFFICIO (Nicola, 10/12/2026). Le regole, cosa NON fa e tutto il lavoro sono in
// @/lib/ufficio/ferma (fermaMessaggio, provata da lib/ufficio-ferma.test.mts): qui solo il login e le mani vere sul
// database. Il login lo chiede il middleware (ROTTE_CON_LOGIN = /api/ufficio) e lo richiede di nuovo la rotta.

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
  const esito = await fermaMessaggio(corpo, { cambia: cambiaCompitoUfficioSeStato, leggi: getLavoroById, adesso: () => new Date() });
  const { riga, ...resto } = esito.corpo;
  return NextResponse.json(riga ? { ...resto, compito: leggiCompito(riga as Lavoro) } : resto, { status: esito.status });
}
