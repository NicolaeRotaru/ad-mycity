import { NextRequest, NextResponse } from "next/server";
import { senzaLogin } from "@/lib/accesso-rotta";
import { readVaultFile } from "@/lib/vault";
import { contaLavoriCon, leggiImpostazione, leggiLavoriOppureNull } from "@/lib/store";
import { vaultToIso } from "@/lib/format";
import squadra from "@/lib/ufficio/squadra.json";
import { scegliVia } from "@/lib/ufficio/via-ad";
import { CACHE_UFFICIO, giaVisto, impronta } from "@/lib/ufficio/etag";
import { battitoWorker, calcolaUfficio, leggiSala, type LavoroLeggero, type Quaderno } from "@/lib/ufficio/stato";
import { MARCA_PROVA } from "@/lib/ufficio/sveglia";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

// L'UFFICIO — chi fa cosa adesso, per la pagina /ufficio. Sola lettura, €0, solo col login.
// Le tre fonti e le regole sono in @/lib/ufficio/stato (provate da lib/ufficio-stato.test.mts, che gira nella CI con cervello/test-pannello.mjs).
// Una fonte che non risponde torna `null`, non `[]`: la pagina dice «non collegato» invece di mostrare
// un ufficio vuoto che sembra vero.
export async function GET(req: NextRequest) {
  // Dal 9/12/2026 l'ufficio si legge solo col login (il middleware lo chiede già: questo è il secondo battente).
  const fuori = await senzaLogin(req);
  if (fuori) return fuori;
  const roster = squadra.stanze.flatMap((s) => s.membri.map((m) => m.nome));

  const sette = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [salaRaw, cartellinoRaw, lavori, cl, inAttesa, fatti7, annullati7, worker] = await Promise.all([
    readVaultFile("90-Memoria-AI/SALA-OPERATIVA.md").catch(() => null),
    // Il cartellino (cervello/timbra.mjs): le timbrature dei senior. Se non c'è ancora, la Sala basta.
    readVaultFile("90-Memoria-AI/CARTELLINO.md").catch(() => null),
    (async (): Promise<LavoroLeggero[] | null> => {
      // 34 righe: abbastanza per le ultime mosse, leggero per un poll ogni minuto. Un errore torna null.
      // Le tracce della prova della sveglia (righe nate già chiuse, «[prova-sveglia] …») non sono lavoro: restano fuori
      // dalle ultime mosse e dal conto degli annullati. Si leggono nel riquadro della sveglia.
      const righe = await leggiLavoriOppureNull(34, MARCA_PROVA);
      return righe == null
        ? null
        : righe.map((l) => ({ created_at: l.created_at, updated_at: l.updated_at, stato: l.stato, tipo: l.tipo, esperto: l.esperto }));
    })(),
    readVaultFile("90-Memoria-AI/auto-coscienza/chiusura-loop.json").catch(() => null),
    // Conteggi esatti sulla tabella intera: le 34 righe sopra non bastano a dire «fermo da 7 giorni».
    contaLavoriCon({ stato: "eq.in_attesa" }),
    contaLavoriCon({ stato: "eq.fatto", updated_at: `gte.${sette}` }),
    contaLavoriCon({ stato: "eq.annullato", updated_at: `gte.${sette}`, richiesta: `not.like.${MARCA_PROVA}*` }),
    // L'ultimo battito della corsia che PRENDE i lavori (`worker:ultimo:all`), non `worker:ultimo`: quello
    // batte anche quando è viva solo la chat, e il 18-20/8 ha detto «vivo» con 16 lavori fermi (battito.ts).
    battitoWorker(leggiImpostazione, Date.now()),
  ]);

  let quaderni: Quaderno[] | null = null;
  let quaderniAggiornati: string | null = null;
  if (cl) {
    try {
      const j = JSON.parse(cl);
      quaderni = Array.isArray(j.quaderni) ? j.quaderni : [];
      quaderniAggiornati = j.aggiornato ?? null;
    } catch {
      quaderni = null;
    }
  }

  const ufficio = calcolaUfficio({
    roster,
    sala: salaRaw == null && cartellinoRaw == null ? null : [...leggiSala(salaRaw), ...leggiSala(cartellinoRaw, "cartellino")],
    lavori,
    quaderni,
    conteggi: lavori == null ? undefined : { in_attesa: inAttesa, fatti_7g: fatti7, annullati_7g: annullati7 },
    aIso: vaultToIso,
    adesso: Date.now(),
  });

  // Il registro vero è la SALA: se non si legge, lo si dice anche quando il cartellino risponde.
  ufficio.fonti.sala = salaRaw != null;
  // Da dove passano i compiti dati dall'ufficio: dall'AD sul piano Max (n8n) se il segreto c'è, altrimenti la coda.
  const compitiVia = scegliVia({ url: process.env.N8N_COMPITI_URL, segreto: process.env.N8N_COMPITI_SEGRETO }).via;
  const corpo = { ...ufficio, quaderni_aggiornati: quaderniAggiornati, worker, compiti_via: compitiVia };
  // Dal 9/12/2026 con l'impronta (ETag): se la pagina ha già questi dati, 304 e niente corpo.
  // Il confronto viene dopo il login (prima riga del GET): senza login si risponde 401 e basta.
  const etag = impronta(corpo);
  const intestazioni = { ETag: etag, "Cache-Control": CACHE_UFFICIO };
  if (giaVisto(req.headers.get("if-none-match"), etag)) return new NextResponse(null, { status: 304, headers: intestazioni });
  return NextResponse.json(corpo, { headers: intestazioni });
}
