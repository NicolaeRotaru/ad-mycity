import { NextRequest, NextResponse } from "next/server";
import { difesaEsitoCompito } from "@/lib/serratura";
import { cambiaCompitoUfficioSeStato, getLavoroById, leggiImpostazione, setImpostazione } from "@/lib/store";
import { leggiEsito } from "@/lib/ufficio/via-ad";
import { rispostaEsito } from "@/lib/ufficio/ferma";
import { CHIAVE_CARTELLINO_COMPITI, timbratureCompito, unisciTimbrature } from "@/lib/ufficio/timbra-compito";
import squadra from "@/lib/ufficio/squadra.json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const maxDuration = 20;

// LA RISPOSTA DELL'AD A UN COMPITO DELL'UFFICIO (Nicola, 8/12/2026). La chiama solo il flusso n8n
// «28 · Compito dall'Ufficio», dopo «90b · Chiedi all'AD per l'Ufficio» (o «90 · Chiedi all'AD»). La rotta è esente dalla serratura perché n8n
// non è un browser: la sua difesa è `difesaEsitoCompito`, eseguita qui per prima cosa.
// Cambia solo una riga della coda che comincia con «[ufficio]» ed è ancora «in coda» o «in corso».
// Se Nicola l'ha fermata (10/12/2026, @/lib/ufficio/ferma), la risposta si riceve e si scarta: 200 con
// «ignorato», così il flusso 28 non ritenta e non suona l'allarme di flusso rotto.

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
  // Il cartellino lo timbra il Pannello: la routine che ha fatto il lavoro non conserva file né timbrature
  // (lib/ufficio/timbra-compito.ts). Si legge la risposta intera, prima del taglio, perché la riga «Chi ci ha
  // lavorato» sta in fondo. Solo sulla riga cambiata adesso: una risposta scartata o ripetuta non timbra.
  if (riga && riga !== "non_collegata" && esito.stato === "fatto") {
    const grezzo = (corpo as { risultato?: unknown }).risultato;
    await timbraCartellino(esito.id, riga.esperto ?? null, typeof grezzo === "string" ? grezzo : esito.risultato);
  }
  const fuori = await rispostaEsito(riga, esito.stato, () => getLavoroById(esito.id));
  return NextResponse.json(fuori.corpo, { status: fuori.status });
}

const ROSTER = squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome));

/** Quanto può durare la timbratura: la rotta ha 20 secondi in tutto, e la riga del compito ne usa fino a 8. */
const TETTO_TIMBRO_MS = 6_000;

/**
 * Scrive le timbrature nella memoria. Se la memoria non risponde, o non risponde in tempo, il compito resta fatto lo
 * stesso: si perde solo la timbratura. Una lettura fallita non vale «vuoto»: riscriverebbe la chiave con le sole
 * timbrature nuove e cancellerebbe le vecchie (collaudo dell'11/12), quindi in quel caso non si scrive niente.
 * Due risposte nello stesso istante possono ancora perdere una timbratura: leggi e scrivi sono due passi.
 */
async function timbraCartellino(id: string, esperto: string | null, risultato: string): Promise<void> {
  const lavoro = (async () => {
    const nuove = timbratureCompito({ id, esperto, risultato, quando: new Date(), roster: ROSTER });
    if (!nuove.length) return;
    const vecchio = await leggiImpostazione(CHIAVE_CARTELLINO_COMPITI);
    if (!vecchio.letto) throw new Error("memoria non letta, timbrature vecchie lasciate come sono");
    if (!(await setImpostazione(CHIAVE_CARTELLINO_COMPITI, unisciTimbrature(vecchio.valore, nuove))))
      throw new Error("la memoria ha rifiutato la scrittura");
  })().catch((e) => {
    // La risposta di Nicola conta più della timbratura: niente errore verso n8n, che altrimenti ritenterebbe.
    // Resta la riga nei registri di Vercel, così una timbratura persa si vede.
    console.error(`[ufficio] cartellino del compito ${id} non timbrato: ${e instanceof Error ? e.message : String(e)}`);
  });
  let tetto: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([lavoro, new Promise<void>((ok) => (tetto = setTimeout(ok, TETTO_TIMBRO_MS)))]);
  clearTimeout(tetto);
}
