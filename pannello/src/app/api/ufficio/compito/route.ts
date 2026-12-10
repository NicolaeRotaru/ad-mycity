import { NextRequest, NextResponse } from "next/server";
import { cambiaCompitoUfficioSeStato, creaLavoroEsito, leggiRigheCompitiUfficio, leggiStatiCompitiUfficio } from "@/lib/store";
import squadra from "@/lib/ufficio/squadra.json";
import { aggiungiInTesta, leggiCompito, preparaCompito, type CompitoUfficio } from "@/lib/ufficio/compito";
import { avvisoAllegatiPersi, controllaAllegati, rigaAllegati } from "@/lib/ufficio/allegati";
import { CACHE_UFFICIO, giaVisto, impronta } from "@/lib/ufficio/etag";
import { mandaCompito, NOTA_IN_CORSO, scegliVia } from "@/lib/ufficio/via-ad";
import { corpoDelCompito } from "@/lib/ufficio/chat";
import { senzaLogin } from "@/lib/accesso-rotta";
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

/** GET: gli ultimi compiti dati dall'ufficio, solo col login. `compiti: null` = la coda non si legge, non «nessun compito». */
export async function GET(req: NextRequest) {
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  // ?stati=id1,id2: solo lo stato di quei compiti (al massimo 10). La chat lo chiede spesso mentre aspetta una
  // risposta, e rilegge tutto solo quando uno stato è cambiato (Nicola, 10/12/2026: «le migliori performance»).
  const chiesti = req.nextUrl.searchParams.get("stati");
  if (chiesti !== null) {
    const ids = [...new Set(chiesti.split(",").map((x) => x.trim().toLowerCase()))].filter((x) => UUID.test(x)).slice(0, 10);
    const righe = await leggiStatiCompitiUfficio(ids);
    const stati = righe == null ? null : Object.fromEntries(righe.map((r) => [r.id, `${r.stato}|${r.updated_at}`]));
    return NextResponse.json({ stati }, { headers: { "Cache-Control": CACHE_UFFICIO } });
  }
  const righe = await leggiRigheCompitiUfficio(120); // le chat dell'ufficio hanno bisogno della loro storia
  const compiti = righe == null ? null : righe.map(leggiCompito).filter((c): c is CompitoUfficio => c != null);
  // Con l'impronta (ETag), come /api/ufficio: se la pagina ha già questi compiti, 304 e niente corpo. Prima ogni minuto
  // tornavano circa 450 KB di risposte anche quando non era cambiato niente.
  const corpo = { compiti };
  const etag = impronta(corpo);
  const intestazioni = { ETag: etag, "Cache-Control": CACHE_UFFICIO };
  if (compiti != null && giaVisto(req.headers.get("if-none-match"), etag)) return new NextResponse(null, { status: 304, headers: intestazioni });
  return NextResponse.json(corpo, { headers: intestazioni });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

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
  // Le foto e i file (Nicola, 10/12/2026): si controllano PRIMA di scrivere nella coda, così un file sbagliato non
  // lascia un compito a metà. Viaggiano solo verso n8n; nella coda resta la riga coi loro nomi.
  const controllo = controllaAllegati((corpo as { allegati?: unknown } | null)?.allegati);
  if (!controllo.ok) return NextResponse.json({ ok: false, error: controllo.errore }, { status: 400 });
  const allegati = controllo.allegati;
  const strada = scegliVia({ url: process.env.N8N_COMPITI_URL, segreto: process.env.N8N_COMPITI_SEGRETO });
  if (allegati.length && strada.via !== "ad")
    return NextResponse.json(
      { ok: false, error: `Gli allegati arrivano all'AD solo dalla strada di n8n, che adesso è spenta (${strada.motivo}). Manda il messaggio senza allegati, o descrivi il file a parole.` },
      { status: 400 },
    );
  const richiesta = aggiungiInTesta(pronto.richiesta, rigaAllegati(allegati.map((a) => a.nome)));

  const esito = await creaLavoroEsito(richiesta, "analisi", undefined, undefined, pronto.esperto || undefined);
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
    NextResponse.json({ ok: true, via, compito: leggiCompito({ ...riga, richiesta }), richiesta, ...extra });

  if (strada.via === "coda") return risposta("coda", { motivo: strada.motivo });

  // In una chat l'AD riceve anche gli ultimi scambi, così «approfondisci il punto 2» si capisce. La coda tiene
  // solo il messaggio nuovo: la conversazione si ricostruisce ogni volta dalle righe della stessa chat.
  // Dal 9/12/2026 viaggia in un campo suo, `conversazione`, che n8n mette nei «dati» della routine: il campo
  // «compito» è l'ordine di Nicola e porta solo il messaggio nuovo. Le risposte passate sono materiale.
  const righe = pronto.chat ? ((await leggiRigheCompitiUfficio(120)) ?? []) : [];
  // Un compito a un senior gli porta anche la sua scrivania (Nicola, 9/12/2026: «veri senior»). È materiale, non un
  // ordine: va in fondo alla conversazione, mai nel compito. Solo a n8n: la coda tiene il compito di Nicola com'era.
  const scrivania = pronto.esperto ? await scrivaniaPerCompito(pronto.esperto) : "";
  const invio = await mandaCompito(
    strada,
    corpoDelCompito({ id: lavoro.id, chi: pronto.chi, esperto: pronto.esperto, squadra: pronto.squadra, richiesta, chat: pronto.chat, righe, scrivania, origine: req.nextUrl.origin, allegati }),
  );
  if (invio.preso) {
    // Un flusso 28 di prima del 10/12/2026 prende il compito ma lascia cadere gli allegati senza dirlo: l'AD lavora solo
    // sul testo. Lo si scrive nella chat, invece di far credere a Nicola che la foto sia arrivata.
    const avviso = avvisoAllegatiPersi(allegati.length, invio.allegati);
    // Se l'AD ha già risposto (risposta dalla memoria di n8n), la riga non è più «in coda» e questo non la tocca.
    const riga = await cambiaCompitoUfficioSeStato(lavoro.id, ["in_attesa"], { stato: "in_corso", risultato: avviso ? `${NOTA_IN_CORSO} ${avviso}` : NOTA_IN_CORSO });
    return risposta("ad", avviso ? { avviso } : {}, riga && riga !== "non_collegata" ? riga : lavoro);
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
