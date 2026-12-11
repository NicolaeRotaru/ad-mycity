import { NextRequest, NextResponse } from "next/server";
import { senzaLogin } from "@/lib/accesso-rotta";
import { tempoDaCodice, URL_METEO, type Tempo } from "@/lib/ufficio/meteo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// IL TEMPO DI PIACENZA PER L'UFFICIO (9/12/2026). Lo chiede il Pannello a Open-Meteo, non il browser: così l'indirizzo
// di chi guarda non esce verso un servizio esterno, e se il servizio non risponde la pagina riceve `tempo: null` invece
// di un errore. Una lettura ogni 30 minuti, tenuta in memoria dal server.

let ultimo: { t: number; tempo: Tempo | null } | null = null;
const VALE_MS = 30 * 60_000;

export async function GET(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  if (!ultimo || Date.now() - ultimo.t > VALE_MS) {
    let tempo: Tempo | null = null;
    try {
      const r = await fetch(URL_METEO, { cache: "no-store", signal: AbortSignal.timeout(4_000) });
      if (r.ok) {
        const j = await r.json();
        // Number(null) vale 0: un campo vuoto diventava «sereno, 0 gradi», un tempo inventato (collaudo del 9/12).
        const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN);
        const codice = num(j?.current?.weather_code);
        const gradi = num(j?.current?.temperature_2m);
        if (Number.isFinite(codice)) tempo = { ...tempoDaCodice(codice), gradi: Number.isFinite(gradi) ? Math.round(gradi) : null, letto: String(j?.current?.time ?? "") };
      }
    } catch {
      /* il servizio non risponde: nessun tempo */
    }
    // Un fallimento si ricorda solo 5 minuti: poi si riprova.
    ultimo = { t: tempo ? Date.now() : Date.now() - VALE_MS + 5 * 60_000, tempo };
  }
  return NextResponse.json({ tempo: ultimo.tempo }, { headers: { "Cache-Control": "private, max-age=600" } });
}
