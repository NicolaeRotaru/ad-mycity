import { NextRequest, NextResponse } from "next/server";
import { cambiaCompitoUfficioSeStato, creaLavoroEsito, leggiRigheCompitiUfficio } from "@/lib/store";
import squadra from "@/lib/ufficio/squadra.json";
import { leggiCompito, preparaCompito, type CompitoUfficio } from "@/lib/ufficio/compito";
import { mandaCompito, NOTA_IN_CORSO, scegliVia } from "@/lib/ufficio/via-ad";
import { corpoDelCompito } from "@/lib/ufficio/chat";
import { senzaLogin } from "@/lib/accesso-rotta";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
// La scrittura nella coda usa fino a ~8 s e l'invio a n8n fino a 10 s: 30 s lasciano tornare l'errore vero.
export const maxDuration = 30;

// I COMPITI DATI DALL'UFFICIO (Nicola, 7/12/2026). Il testo e le regole sono in @/lib/ufficio/compito
// (provati da lib/ufficio-compito.test.mts); qui la lettura e la scrittura della coda vera.
// Dall'8/12/2026 il compito parte anche verso n8n («28 · Compito dall'Ufficio» → «90b · Chiedi all'AD per
// l'Ufficio», o «90 · Chiedi all'AD» finché il 90b non è pronto; piano Max): il server dell'AD è spento per sempre. Le regole della strada sono in @/lib/ufficio/via-ad.

/** GET: gli ultimi compiti dati dall'ufficio, solo col login. `compiti: null` = la coda non si legge, non «nessun compito». */
export async function GET(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  const righe = await leggiRigheCompitiUfficio(120); // le chat dell'ufficio hanno bisogno della loro storia
  const compiti = righe == null ? null : righe.map(leggiCompito).filter((c): c is CompitoUfficio => c != null);
  return NextResponse.json({ compiti });
}

/** POST {senior | stanza, testo}: mette il compito in coda. Solo col login: il middleware lo chiede, e lo richiede la rotta. */
export async function POST(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  let corpo: unknown = null;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Richiesta non leggibile." }, { status: 400 });
  }
  const pronto = preparaCompito(corpo, squadra, new Date());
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
  const lavoro = esito.lavoro;
  const risposta = (via: "ad" | "coda" | "incerto", extra: Record<string, unknown> = {}, riga = lavoro) =>
    NextResponse.json({ ok: true, via, compito: leggiCompito({ ...riga, richiesta: pronto.richiesta }), richiesta: pronto.richiesta, ...extra });

  const strada = scegliVia({ url: process.env.N8N_COMPITI_URL, segreto: process.env.N8N_COMPITI_SEGRETO });
  if (strada.via === "coda") return risposta("coda", { motivo: strada.motivo });

  // In una chat l'AD riceve anche gli ultimi scambi, così «approfondisci il punto 2» si capisce. La coda tiene
  // solo il messaggio nuovo: la conversazione si ricostruisce ogni volta dalle righe della stessa chat.
  // Dal 9/12/2026 viaggia in un campo suo, `conversazione`, che n8n mette nei «dati» della routine: il campo
  // «compito» è l'ordine di Nicola e porta solo il messaggio nuovo. Le risposte passate sono materiale.
  const righe = pronto.chat ? ((await leggiRigheCompitiUfficio(120)) ?? []) : [];
  const invio = await mandaCompito(
    strada,
    corpoDelCompito({ id: lavoro.id, chi: pronto.chi, esperto: pronto.esperto, squadra: pronto.squadra, richiesta: pronto.richiesta, chat: pronto.chat, righe, origine: req.nextUrl.origin }),
  );
  if (invio.preso) {
    // Se l'AD ha già risposto (risposta dalla memoria di n8n), la riga non è più «in coda» e questo non la tocca.
    const riga = await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "in_corso", risultato: NOTA_IN_CORSO });
    return risposta("ad", {}, riga && riga !== "non_collegata" ? riga : lavoro);
  }
  if (invio.certo) {
    // Di sicuro non è partito: la riga si chiude in «errore», così non resta in una coda che nessuno legge.
    await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "errore", risultato: `Non è partito: ${invio.motivo}.` });
    return NextResponse.json(
      { ok: false, error: `Il compito non è partito: ${invio.motivo}. Riprova fra poco; se si ripete, va controllato il flusso n8n «28 · Compito dall'Ufficio».` },
      { status: 502 },
    );
  }
  // Non si sa: n8n può averlo preso. La riga resta in coda; se la risposta arriva, la chiude n8n.
  return risposta("incerto", { motivo: invio.motivo });
}
