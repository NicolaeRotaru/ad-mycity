import { NextRequest, NextResponse } from "next/server";
import { cambiaCompitoUfficioSeStato, creaLavoroEsito, leggiRigheCompitiUfficio } from "@/lib/store";
import squadra from "@/lib/ufficio/squadra.json";
import { leggiCompito, preparaCompito, type CompitoUfficio } from "@/lib/ufficio/compito";
import { corpoPerN8n, mandaCompito, NOTA_IN_CORSO, scegliVia } from "@/lib/ufficio/via-ad";
import { conContesto, contestoChat } from "@/lib/ufficio/chat";
import { leggiScrivania } from "@/lib/ufficio/caccia-server";
import { contestoScrivania } from "@/lib/ufficio/scrivania";

/** La scrivania non deve far perdere il compito: se non arriva in 4 secondi, il compito parte senza. */
const ATTESA_SCRIVANIA_MS = 4_000;
async function scrivaniaPerCompito(senior: string): Promise<string> {
  let ferma: ReturnType<typeof setTimeout> | undefined;
  const tempo = new Promise<string>((ok) => (ferma = setTimeout(() => ok(""), ATTESA_SCRIVANIA_MS)));
  const lettura = leggiScrivania(senior).then(contestoScrivania).catch(() => "");
  try {
    return await Promise.race([lettura, tempo]);
  } finally {
    clearTimeout(ferma);
  }
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
// La scrittura nella coda usa fino a ~8 s e l'invio a n8n fino a 10 s: 30 s lasciano tornare l'errore vero.
export const maxDuration = 30;

// I COMPITI DATI DALL'UFFICIO (Nicola, 7/12/2026). Il testo e le regole sono in @/lib/ufficio/compito
// (provati da lib/ufficio-compito.test.mts); qui la lettura e la scrittura della coda vera.
// Dall'8/12/2026 il compito parte anche verso n8n («28 · Compito dall'Ufficio» → «90b · Chiedi all'AD per
// l'Ufficio», o «90 · Chiedi all'AD» finché il 90b non è pronto; piano Max): il server dell'AD è spento per sempre. Le regole della strada sono in @/lib/ufficio/via-ad.

/** GET: gli ultimi compiti dati dall'ufficio. `compiti: null` = la coda non si legge, non «nessun compito». */
export async function GET() {
  const righe = await leggiRigheCompitiUfficio(120); // le chat dell'ufficio hanno bisogno della loro storia
  const compiti = righe == null ? null : righe.map(leggiCompito).filter((c): c is CompitoUfficio => c != null);
  return NextResponse.json({ compiti });
}

/** POST {senior | stanza, testo}: mette il compito in coda. Lo stesso controllo d'ingresso di ogni API (middleware). */
export async function POST(req: NextRequest) {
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
  const chat = pronto.chat ? contestoChat((await leggiRigheCompitiUfficio(120)) ?? [], pronto.chat, lavoro.id) : "";
  // Un compito a un senior gli porta anche la sua scrivania (Nicola, 9/12/2026: «veri senior»). Solo a n8n, non nella
  // coda: la coda tiene il compito di Nicola com'era, la scrivania si rilegge fresca a ogni invio.
  const scrivania = pronto.esperto ? await scrivaniaPerCompito(pronto.esperto) : "";
  const contesto = [chat, scrivania].filter(Boolean).join("\n\n");
  const invio = await mandaCompito(
    strada,
    corpoPerN8n({ id: lavoro.id, chi: pronto.chi, esperto: pronto.esperto, squadra: pronto.squadra, richiesta: conContesto(pronto.richiesta, contesto), origine: req.nextUrl.origin }),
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
