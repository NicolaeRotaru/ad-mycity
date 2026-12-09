import { NextRequest, NextResponse } from "next/server";
import { difesaMessaggioNegozio } from "@/lib/serratura";
import { cambiaCompitoUfficioSeStato, creaLavoroEsito, leggiRigheCompitiUfficio } from "@/lib/store";
import { quandoRoma } from "@/lib/ufficio/compito";
import { dentroIlTetto, preparaMessaggioNegozio, TETTO_AL_GIORNO, TETTO_PER_NEGOZIO } from "@/lib/ufficio/dal-negozio";
import { corpoPerN8n, mandaCompito, NOTA_IN_CORSO, scegliVia } from "@/lib/ufficio/via-ad";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
// Lettura della coda (~5 s), scrittura (fino a ~8 s) e invio a n8n (fino a 10 s): 30 s lasciano tornare l'errore vero.
export const maxDuration = 30;

// I MESSAGGI DEI NEGOZI ALL'AD (Nicola, 9/12/2026: «Arriva a te nell'Ufficio»). La chiama solo il server del sito
// MyCity, dalla pagina «Scrivi all'AD» del pannello del negozio. È esente dalla serratura perché il sito non ha il
// login del Pannello: la sua difesa è `difesaMessaggioNegozio`, eseguita qui per prima cosa.
// Il messaggio diventa un compito dell'Ufficio per l'AD (piano Max, via n8n come gli altri compiti): l'AD prepara la
// bozza, Nicola la legge nell'Ufficio e la manda lui su WhatsApp. Le regole sono in @/lib/ufficio/dal-negozio.

const errore = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: NextRequest) {
  const porta = difesaMessaggioNegozio({
    segreto: process.env.NEGOZI_AD_SEGRETO,
    header: { "x-mycity-segreto": req.headers.get("x-mycity-segreto") },
  });
  if (!porta.ammessa) return errore(porta.status, porta.motivo);

  let corpo: unknown = null;
  try {
    corpo = await req.json();
  } catch {
    return errore(400, "Richiesta non leggibile.");
  }
  const adesso = new Date();
  const pronto = preparaMessaggioNegozio(corpo, quandoRoma(adesso));
  if (!pronto.ok) return errore(400, pronto.errore);

  // Ogni messaggio è una corsa della routine sul piano Max: il tetto si conta sulla coda vera, non nel sito.
  // Una coda che non si legge non vale «zero messaggi oggi»: si ferma qui.
  const righe = await leggiRigheCompitiUfficio(120);
  if (righe == null) return errore(503, "La memoria del Pannello non risponde: il messaggio non è partito. Riprova fra poco.");
  const tetto = dentroIlTetto(righe, pronto.negozio.id, adesso);
  if (!tetto.ok) {
    return errore(
      429,
      tetto.motivo === "negozio"
        ? `Oggi hai già mandato ${TETTO_PER_NEGOZIO} messaggi all'AD: il prossimo da domani. Per una cosa urgente scrivici su WhatsApp.`
        : `Oggi l'AD ha già ricevuto ${TETTO_AL_GIORNO} messaggi dai negozi: il tuo da domani. Per una cosa urgente scrivici su WhatsApp.`,
    );
  }

  const esito = await creaLavoroEsito(pronto.richiesta, "analisi");
  if (!esito.ok) {
    return errore(esito.motivo === "config" ? 503 : 502, "La memoria del Pannello non ha preso il messaggio: non è partito. Riprova fra poco.");
  }
  const lavoro = esito.lavoro;

  const strada = scegliVia({ url: process.env.N8N_COMPITI_URL, segreto: process.env.N8N_COMPITI_SEGRETO });
  // Senza la strada verso l'AD il messaggio resta nella coda: Nicola lo vede nell'Ufficio, senza bozza.
  if (strada.via === "coda") return NextResponse.json({ ok: true, id: lavoro.id, via: "coda" });

  // Verso n8n: come ordine SOLO la parte scritta dal codice; il negozio e il suo messaggio come materiale.
  const invio = await mandaCompito(
    strada,
    corpoPerN8n({ id: lavoro.id, chi: "AD", esperto: "", squadra: false, richiesta: pronto.ordine, conversazione: pronto.dati, origine: req.nextUrl.origin }),
  );
  if (invio.preso) {
    await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "in_corso", risultato: NOTA_IN_CORSO });
    return NextResponse.json({ ok: true, id: lavoro.id, via: "ad" });
  }
  if (invio.certo) {
    // Di sicuro non è partito verso l'AD, ma il messaggio è nella coda: Nicola lo vede lo stesso nell'Ufficio.
    await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "errore", risultato: `La bozza dell'AD non è partita: ${invio.motivo}. Il messaggio del negozio è qui sopra.` });
    return NextResponse.json({ ok: true, id: lavoro.id, via: "coda" });
  }
  return NextResponse.json({ ok: true, id: lavoro.id, via: "incerto" });
}
