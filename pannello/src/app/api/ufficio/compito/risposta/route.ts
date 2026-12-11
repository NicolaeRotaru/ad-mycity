import { NextRequest, NextResponse } from "next/server";
import { leggiRigaCompitoUfficio } from "@/lib/store";
import { leggiCompito } from "@/lib/ufficio/compito";
import { senzaLogin } from "@/lib/accesso-rotta";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// LA RISPOSTA INTERA DI UN COMPITO (Nicola, 9/12/2026: il lettore dell'Ufficio). L'elenco dei compiti porta le risposte
// tagliate a 8000 lettere; il lettore chiede qui quella che Nicola apre, intera. Solo col login, solo righe «[ufficio]».

/** GET ?id=<uuid>: { compito, risposta } con la risposta intera; 404 se non è un compito dell'ufficio, 503 se la memoria tace. */
export async function GET(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  const id = String(req.nextUrl.searchParams.get("id") ?? "").trim();
  // Un id che non è un compito non chiede niente alla memoria: è un 404 anche quando la memoria è spenta.
  if (!UUID.test(id)) return NextResponse.json({ ok: false, error: "Questo compito non c'è più nella coda dell'ufficio." }, { status: 404 });
  const riga = await leggiRigaCompitoUfficio(id);
  if (riga === null) return NextResponse.json({ ok: false, error: "La memoria del Pannello non risponde: riprova fra poco." }, { status: 503 });
  const compito = riga ? leggiCompito(riga) : null;
  if (!riga || !compito) return NextResponse.json({ ok: false, error: "Questo compito non c'è più nella coda dell'ufficio." }, { status: 404 });
  return NextResponse.json(
    { ok: true, compito, risposta: riga.risultato ? String(riga.risultato) : null },
    { headers: { "Cache-Control": "private, no-cache" } },
  );
}
